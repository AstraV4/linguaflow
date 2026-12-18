"""Génère les voix du site avec Kokoro (modèle open source, licence Apache 2.0) via kokoro-onnx.

  node scripts/audio/texts.mjs                       # liste des textes
  python scripts/audio/generate.py MODELE.onnx VOIX.bin

Écrit public/audio/<clé>.mp3 et public/audio/manifest.json (liste des clés disponibles).
Incrémental : ne produit que les fichiers manquants et supprime ceux qui ne servent plus.
"""
import json, os, subprocess, sys, time
import numpy as np
from kokoro_onnx import Kokoro

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
OUT = os.path.join(ROOT, "public", "audio")
SPEED = 0.95  # légèrement posé, pour des apprenants
items = json.load(open(os.path.join(ROOT, "scripts", "audio", "texts.json"), encoding="utf-8"))
os.makedirs(OUT, exist_ok=True)

wanted = {it["key"] for it in items}
for f in os.listdir(OUT):
    if f.endswith(".mp3") and f[:-4] not in wanted:
        os.remove(os.path.join(OUT, f))

todo = [it for it in items if not os.path.exists(os.path.join(OUT, it["key"] + ".mp3"))]
print(f"{len(items)} enregistrements, {len(todo)} à produire.", flush=True)
if todo:
    kokoro = Kokoro(sys.argv[1], sys.argv[2])
    t0 = time.time()
    for n, it in enumerate(todo, 1):
        if it["lang"] == "es":
            # Espagnol d'Espagne : espeak lit « ll » [ʎ] ; on applique le yéisme, majoritaire en Espagne
            # aujourd'hui (« calle » [ˈkaʝe]), comme l'API affichée sur le site.
            ph = kokoro.tokenizer.phonemize(it["text"], "es").replace("ʎ", "ʝ")
            samples, sr = kokoro.create(ph, voice=it["voice"], speed=SPEED, lang="es", is_phonemes=True)
        else:
            samples, sr = kokoro.create(it["text"], voice=it["voice"], speed=SPEED, lang=it["lang"])
        samples = np.clip(np.asarray(samples, dtype=np.float32), -1, 1)
        # 80 ms de silence au début : évite que la première syllabe soit coupée au démarrage de la lecture.
        samples = np.concatenate([np.zeros(int(sr * 0.08), dtype=np.float32), samples])
        pcm = (samples * 32767).astype("<i2").tobytes()
        dest = os.path.join(OUT, it["key"] + ".mp3")
        subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-f", "s16le", "-ar", str(sr), "-ac", "1", "-i", "-",
                        "-codec:a", "libmp3lame", "-b:a", "48k", "-ar", "24000", dest + ".tmp.mp3"], input=pcm, check=True)
        os.replace(dest + ".tmp.mp3", dest)
        if n % 50 == 0 or n == len(todo):
            el = time.time() - t0
            print(f"  {n}/{len(todo)} ({el:.0f} s, reste ≈ {el / n * (len(todo) - n):.0f} s)", flush=True)

keys = sorted(k for k in wanted if os.path.exists(os.path.join(OUT, k + ".mp3")))
json.dump(keys, open(os.path.join(OUT, "manifest.json"), "w"), separators=(",", ":"))
size = sum(os.path.getsize(os.path.join(OUT, k + ".mp3")) for k in keys)
print(f"Terminé : {len(keys)} fichiers, {size / 1048576:.1f} Mo, manifest.json écrit.", flush=True)
