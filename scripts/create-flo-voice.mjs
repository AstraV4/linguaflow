// Crée (une seule fois) la voix de Flo sur ElevenLabs et affiche son identifiant.
// Utilisé automatiquement par le workflow « Déploiement du coach IA » quand le secret
// ELEVENLABS_API_KEY existe mais pas FLO_VOICE_ID. Réutilise la voix si elle existe déjà.
//
//   ELEVENLABS_API_KEY=… node scripts/create-flo-voice.mjs [dossier-des-extraits]
//
// Sortie : la dernière ligne est « FLO_VOICE_ID=<id> ». Les extraits proposés sont enregistrés
// en MP3 dans le dossier indiqué (artefact du workflow), pour pouvoir les écouter.
import { mkdirSync, writeFileSync, appendFileSync } from 'node:fs'
import { join } from 'node:path'

const KEY = (process.env.ELEVENLABS_API_KEY || '').trim()
const API = (process.env.ELEVENLABS_BASE_URL || 'https://api.elevenlabs.io').replace(/\/+$/, '')
const OUT = process.argv[2] || 'flo-voice-previews'
const NAME = 'Flo (LinguaFlow)'
const DESCRIPTION = 'A young, bright and bubbly cartoon fox character with a light British accent. High-pitched but clear and natural, playful and warm, speaking at a friendly, moderate pace with crisp articulation, like a cheerful animated sidekick helping people learn English. Studio quality, no background noise.'
// Texte d'essai : 100 à 1 000 caractères exigés par l'API.
const SAMPLE = "Hi, I'm Flo! Let's learn English together. Five minutes a day is all it takes, and I'll be right here to help you, one word at a time. Ready? Let's go!"

function fail(msg) { console.error(`✗ ${msg}`); process.exit(1) }
async function call(path, init = {}) {
  const r = await fetch(API + path, { ...init, headers: { 'xi-api-key': KEY, 'Content-Type': 'application/json', ...(init.headers || {}) } })
  const text = await r.text()
  let data = null
  try { data = JSON.parse(text) } catch { /* réponse non JSON */ }
  if (!r.ok) {
    const detail = typeof data?.detail === 'string' ? data.detail : data?.detail?.message || data?.detail?.status || text.slice(0, 300)
    const perm = /missing the permission (\w+)/.exec(detail)?.[1]
    if (perm) fail(`La clé ElevenLabs n’a pas la permission « ${perm} ». Dans ElevenLabs › Développeurs › Clés API, modifiez la clé et donnez l’accès « Voix » (lecture et écriture) et « Text to Speech ».`)
    if (r.status === 401) fail(`Clé ElevenLabs refusée (401). Vérifiez le secret ELEVENLABS_API_KEY. Détail : ${detail}`)
    fail(`ElevenLabs ${r.status} sur ${path} : ${detail}`)
  }
  return data
}

if (!KEY) fail('ELEVENLABS_API_KEY manquant.')
if (SAMPLE.length < 100 || SAMPLE.length > 1000) fail('Texte d’essai hors limites (100 à 1 000 caractères).')

// 1. Voix déjà créée ? On la réutilise : jamais de doublon.
const { voices = [] } = await call('/v1/voices')
// Voix créée par l'API (« Flo (LinguaFlow) ») ou à la main sur le site ElevenLabs (« Flo »).
let voice = voices.find((v) => v.name === NAME) || voices.find((v) => /^flo$/i.test((v.name || '').trim()))
if (voice) {
  console.log(`Voix « ${voice.name} » trouvée sur le compte : utilisée.`)
} else {
  // 2. Conception de la voix à partir de la description.
  console.log('Conception de la voix de Flo…')
  const design = await call('/v1/text-to-voice/design', {
    method: 'POST',
    body: JSON.stringify({ voice_description: DESCRIPTION, text: SAMPLE, output_format: 'mp3_44100_128' }),
  })
  const previews = design?.previews || []
  if (!previews.length) fail('Aucune proposition de voix reçue.')
  mkdirSync(OUT, { recursive: true })
  previews.forEach((p, i) => writeFileSync(join(OUT, `flo-proposition-${i + 1}.mp3`), Buffer.from(p.audio_base_64, 'base64')))
  console.log(`${previews.length} proposition(s) enregistrée(s) dans ${OUT}/.`)
  // 3. Enregistrement de la première proposition comme voix de Flo.
  const chosen = previews[0]
  voice = await call('/v1/text-to-voice', {
    method: 'POST',
    body: JSON.stringify({
      voice_name: NAME, voice_description: DESCRIPTION, generated_voice_id: chosen.generated_voice_id,
      played_not_selected_voice_ids: previews.slice(1).map((p) => p.generated_voice_id),
    }),
  })
  console.log(`Voix « ${NAME} » créée (proposition 1).`)
}
if (!voice?.voice_id) fail('Identifiant de voix absent de la réponse.')
if (process.env.GITHUB_OUTPUT) appendFileSync(process.env.GITHUB_OUTPUT, `voice_id=${voice.voice_id}\n`)
console.log(`FLO_VOICE_ID=${voice.voice_id}`)
