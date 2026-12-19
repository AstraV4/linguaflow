// Parcours LinguaFlow : niveaux → unités → séances, puis examen de fin de niveau.
// Conception propre à LinguaFlow (Flo, couleurs et formes du site).
import { useEffect, useMemo, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Lock, Check, Star, BookOpen, Heart, Flag, Play, Dumbbell, ChevronDown, GraduationCap, Timer } from 'lucide-react'
import Mascot from './Mascot.jsx'
import { Button, Sheet } from './ui.jsx'
import SessionPlayer from './SessionPlayer.jsx'
import StoryPlayer from './StoryPlayer.jsx'
import { useApp } from '../lib/store.jsx'
import { content } from '../data/index.js'
import { canRecognize } from '../lib/listen.js'
import { PATH_LEVELS, SESSIONS_PER_UNIT, STORY_AFTER, storiesOf, buildMock, MOCK_MINUTES, EXAM_PASS, EXAM_SIZE, levelState, unlockedLevel, nextSession, buildSession, buildExam, buildPractice, readHearts, writeHearts, MAX_HEARTS } from '../lib/path.js'
import { floSay } from '../lib/flo.js'

function StoryCard({ story, done, unlocked, onOpen }) {
  return (
    <div className="mb-10 -mt-4 flex justify-center">
      <button type="button" onClick={onOpen} disabled={!unlocked} data-story-card={story.id}
        className={`flex w-full max-w-sm items-center gap-3 rounded-3xl border-2 p-4 text-left ${unlocked ? 'border-amber-400/50 bg-gradient-to-br from-amber-400/15 to-rose-500/10 hover:border-amber-400' : 'border-dashed border-line/15 opacity-70'}`}>
        <span className="text-4xl" aria-hidden>{story.icon}</span>
        <span className="min-w-0 flex-1">
          <span className="block text-xs font-bold uppercase tracking-wide text-amber-600 dark:text-amber-300">Histoire {done ? '· lue ✓' : ''}</span>
          <span className="block font-display text-lg font-extrabold">{story.title}</span>
          <span className="block text-xs text-muted">{unlocked ? 'Écoute l’histoire, puis réponds à 3 questions.' : 'Termine l’unité au-dessus pour l’ouvrir.'}</span>
        </span>
        {!unlocked ? <Lock size={20} className="text-muted" /> : <BookOpen size={20} className="text-amber-500" />}
      </button>
    </div>
  )
}

const SESSION_NAMES = ['Découverte', 'Entraînement', 'Approfondissement', 'Maîtrise', 'Révision de l’unité']

function useHearts() {
  const [h, setH] = useState(() => readHearts())
  useEffect(() => {
    const f = () => setH(readHearts())
    const t = setInterval(f, 30000)
    window.addEventListener('lf:hearts', f)
    return () => { clearInterval(t); window.removeEventListener('lf:hearts', f) }
  }, [])
  return h
}

/* Pastille d'une séance sur le chemin. */
function Node({ state, index, onClick, label, color }) {
  const offsets = [0, 34, 48, 34, 0, -34, -48, -34]
  const x = offsets[index % offsets.length]
  const isCurrent = state === 'current'
  return (
    <div className="relative flex justify-center" style={{ transform: `translateX(${x}px)` }}>
      {isCurrent && (
        <motion.span initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="absolute -top-9 z-10 whitespace-nowrap rounded-xl border border-line/15 bg-bg px-3 py-1 text-xs font-extrabold uppercase tracking-wide text-indigo-600 shadow-lg dark:text-indigo-300">
          Commencer
        </motion.span>
      )}
      <button type="button" onClick={onClick} disabled={state === 'locked'} aria-label={label} data-node={state}
        className={`relative flex h-[68px] w-[68px] items-center justify-center rounded-[22px] text-white transition-transform active:translate-y-1 ${
          state === 'locked' ? 'bg-line/15 text-muted shadow-[0_6px_0_rgba(0,0,0,.18)]' : 'shadow-[0_6px_0_rgba(0,0,0,.25)]'}`}
        style={state === 'locked' ? undefined : { background: state === 'done' ? `linear-gradient(135deg, ${color}, #6366F1)` : `linear-gradient(135deg, #6366F1, #06B6D4)` }}>
        {isCurrent && <span className="absolute -inset-2 animate-ping rounded-[26px] border-2 border-indigo-400/50" aria-hidden />}
        {state === 'done' ? <Check size={30} strokeWidth={3} /> : state === 'locked' ? <Lock size={24} /> : index === SESSIONS_PER_UNIT - 1 ? <Dumbbell size={28} /> : <Star size={28} fill="currentColor" />}
      </button>
    </div>
  )
}

function UnitBlock({ unit, number, level, color, onStart, onGrammar }) {
  const current = unit.unlocked && !unit.complete ? unit.done : -1
  return (
    <section className="mb-10" data-unit={unit.id}>
      <div className="flex items-center gap-3 rounded-3xl p-4 text-white shadow-lg" style={{ background: unit.unlocked ? `linear-gradient(135deg, ${color}, #4F46E5)` : undefined }}>
        <div className={`min-w-0 flex-1 ${unit.unlocked ? '' : 'text-muted'}`}>
          <p className="text-xs font-bold uppercase tracking-wide opacity-80">{level} · Unité {number}</p>
          <p className="font-display text-xl font-extrabold">{unit.icon} {unit.title}</p>
          <p className="text-xs opacity-80">{unit.done}/{SESSIONS_PER_UNIT} séances</p>
        </div>
        <button type="button" onClick={() => onGrammar(unit)} className={`flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-2xl px-3 text-sm font-bold ${unit.unlocked ? 'bg-white/20 hover:bg-white/30' : 'border border-line/15 text-muted'}`}>
          <BookOpen size={16} />Fiche
        </button>
      </div>
      <div className={`mt-12 grid gap-6 ${unit.unlocked ? '' : 'opacity-70'}`}>
        {Array.from({ length: SESSIONS_PER_UNIT }, (_, i) => {
          const state = i < unit.done ? 'done' : i === current ? 'current' : 'locked'
          return <Node key={i} index={i} state={state} color={color} label={`${unit.title} · séance ${i + 1} : ${SESSION_NAMES[i]}${state === 'done' ? ' (terminée)' : state === 'locked' ? ' (verrouillée)' : ''}`}
            onClick={() => onStart(unit, i)} />
        })}
      </div>
    </section>
  )
}

export default function Path({ app = false }) {
  const { lang, path, detected, completeSession, passExam, completeStory, saveMock } = useApp()
  const [story, setStory] = useState(null)
  const C = content(lang)
  const hearts = useHearts()
  const top = unlockedLevel(lang, path, detected)
  const [level, setLevel] = useState(top)
  const [play, setPlay] = useState(null) // { title, exercises, mode, onFinish }
  const [grammar, setGrammar] = useState(null)
  const [confirmExam, setConfirmExam] = useState(null)
  useEffect(() => { setLevel(top) }, [top])
  const st = levelState(lang, level, path, detected)
  const L = C.LEVELS.find((l) => l.id === level)
  const color = L?.color || '#6366F1'
  const speech = useMemo(() => canRecognize(), [])

  const startPractice = () => setPlay({
    title: 'Entraînement', mode: 'practice', exercises: buildPractice(lang, path.done),
    onFinish: () => writeHearts(readHearts().n + 1),
  })
  const startSession = (unit, n) => {
    if (n > unit.done) return
    if (readHearts().n <= 0) { setPlay({ outOfHearts: true }); return }
    setPlay({
      title: `${unit.title} · ${SESSION_NAMES[n]}`, mode: 'lesson',
      exercises: buildSession(unit, n, { speech, seed: n < unit.done ? Date.now() : '' }),
      onFinish: () => { if (n >= unit.done) completeSession(unit.id, n) },
    })
  }
  const startMock = (lvl) => setPlay({
    title: `Examen blanc ${lvl}`, mode: 'mock', minutes: MOCK_MINUTES, exercises: buildMock(lang, lvl),
    onFinish: (r) => saveMock(lang, lvl, r.score),
  })
  const startExam = (lvl) => setPlay({
    title: `Examen ${lvl}`, mode: 'exam', passMark: EXAM_PASS, exercises: buildExam(lang, lvl, Date.now()),
    onFinish: (r) => { if (r.passed) { passExam(lang, lvl); setTimeout(() => floSay('cheer', `Niveau ${lvl} validé ! Le niveau suivant est ouvert.`), 600) } },
  })
  // « Commencer ma première leçon » (accueil) : ouvre la prochaine séance.
  useEffect(() => {
    const f = () => {
      const nx = nextSession(lang, path, detected)
      if (nx && !nx.exam) startSession(nx.unit, nx.n)
    }
    window.addEventListener('lf:path-start', f); return () => window.removeEventListener('lf:path-start', f)
  })
  const close = (next) => { setPlay(null); if (next === 'practice') setTimeout(startPractice, 200) }

  const grammarLesson = grammar && (C.COURSE[grammar.level] || []).find((x) => x.title === grammar.grammar)
  const next = nextSession(lang, path, detected)

  return (
    // overflow-x: clip (et non hidden) : le zigzag des pastilles ne déborde jamais, et l'en-tête collant reste collant.
    <div data-path className="-mx-4 px-4 [overflow-x:clip]">
      {/* Choix du niveau et cœurs */}
      <div className={`sticky z-20 -mx-4 mb-6 border-b border-line/10 bg-bg/90 px-4 py-3 backdrop-blur ${app ? 'top-[calc(56px+env(safe-area-inset-top))]' : 'top-20'}`}>
        <div className="flex items-center gap-2">
          <div className="no-scrollbar flex flex-1 gap-1.5 overflow-x-auto" role="tablist" aria-label="Niveaux">
            {PATH_LEVELS.map((l) => {
              const s = levelState(lang, l, path, detected)
              return (
                <button key={l} type="button" role="tab" aria-selected={level === l} onClick={() => setLevel(l)}
                  className={`flex min-h-[40px] shrink-0 items-center gap-1 rounded-xl px-3 text-sm font-extrabold ${level === l ? 'bg-indigo-500 text-white' : s.open ? 'bg-line/5' : 'text-muted'}`}>
                  {s.examPassed ? <Check size={14} /> : !s.open ? <Lock size={13} /> : null}{l}
                </button>
              )
            })}
          </div>
          <span className="flex shrink-0 items-center gap-1 rounded-xl bg-rose-500/10 px-2.5 py-2 font-display font-extrabold text-rose-500" title="Cœurs" aria-label={`${hearts.n} cœurs sur ${MAX_HEARTS}`}><Heart size={18} fill="currentColor" />{hearts.n}</span>
        </div>
      </div>

      {/* En-tête du niveau */}
      <div className="glass mb-8 flex items-center gap-4 rounded-3xl p-5">
        <Mascot mood={st.allDone ? 'cheer' : 'happy'} className="h-24 w-20 shrink-0" title="Flo" />
        <div className="min-w-0 flex-1">
          <p className="text-xs font-bold uppercase tracking-wide text-muted">Niveau {level}</p>
          <p className="font-display text-2xl font-extrabold">{L?.name}</p>
          <p className="text-sm text-muted">{st.units.length ? `${st.sessions}/${st.total} séances · examen ${st.examPassed ? 'réussi' : 'à passer'}` : 'Ce niveau arrive bientôt dans le nouveau parcours.'}</p>
          {st.units.length > 0 && <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-line/10"><div className="h-full rounded-full" style={{ width: `${(st.sessions / st.total) * 100}%`, background: `linear-gradient(90deg, ${color}, #06B6D4)` }} /></div>}
        </div>
      </div>

      {!st.open ? (
        <div className="glass rounded-3xl p-6 text-center">
          <Lock className="mx-auto text-muted" />
          <p className="mt-2 font-display text-xl font-bold">Niveau {level} verrouillé</p>
          <p className="mx-auto mt-1 max-w-sm text-sm text-muted">Termine le niveau précédent et réussis son examen. Tu as déjà le niveau ? Passe directement l’examen du niveau précédent ({EXAM_PASS}/{EXAM_SIZE} pour réussir).</p>
          <Button onClick={() => setConfirmExam(PATH_LEVELS[PATH_LEVELS.indexOf(level) - 1])} className="mt-4"><GraduationCap size={17} />Passer l’examen {PATH_LEVELS[PATH_LEVELS.indexOf(level) - 1]}</Button>
        </div>
      ) : st.units.length === 0 ? (
        <div className="glass rounded-3xl p-6 text-center"><p className="font-display text-xl font-bold">Bientôt disponible</p><p className="mt-1 text-sm text-muted">Les unités de ce niveau sont en préparation. En attendant, les fiches de grammaire, le labo et les dialogues restent disponibles.</p></div>
      ) : (
        <>
          {next && next.level === level && !next.exam && (
            <Button onClick={() => startSession(next.unit, next.n)} className="mb-10 w-full !min-h-[56px] text-base" data-continue-path>
              <Play size={18} fill="currentColor" />Continuer : {next.unit.title} · {SESSION_NAMES[next.n]}
            </Button>
          )}
          {st.units.map((u, k) => {
            const si = STORY_AFTER.indexOf(k + 1)
            const sto = si >= 0 ? storiesOf(lang, level)[si] : null
            return (
              <div key={u.id}>
                <UnitBlock unit={u} number={k + 1} level={level} color={color} onStart={startSession} onGrammar={(x) => setGrammar({ ...x, level })} />
                {sto && <StoryCard story={sto} done={!!path.done[sto.id]} unlocked={u.complete} onOpen={() => setStory(sto)} />}
              </div>
            )
          })}

          {/* Examen blanc chronométré : s'entraîner à tout moment, sans enjeu */}
          <div className="glass mb-6 flex items-center gap-4 rounded-3xl p-5" data-mock>
            <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-cyan-500 to-emerald-500 text-white"><Timer size={26} /></span>
            <div className="min-w-0 flex-1">
              <p className="font-display text-lg font-extrabold">Examen blanc {level}</p>
              <p className="text-sm text-muted">{MOCK_MINUTES} minutes · écoute, lecture, grammaire · score sur 100{path.mocks[`${lang}-${level}`] != null ? ` · meilleur score : ${path.mocks[`${lang}-${level}`]}` : ''}</p>
            </div>
            <Button variant="ghost" onClick={() => startMock(level)} className="shrink-0 !px-4 !py-2.5 text-sm" data-mock-start>Commencer</Button>
          </div>

          {/* Examen de fin de niveau */}
          <div className="glass flex flex-col items-center rounded-3xl p-6 text-center" data-exam>
            <span className={`flex h-20 w-20 items-center justify-center rounded-[26px] text-white shadow-[0_6px_0_rgba(0,0,0,.25)] ${st.examPassed ? 'bg-gradient-to-br from-amber-400 to-rose-500' : st.allDone ? 'bg-gradient-to-br from-indigo-500 to-cyan-500' : 'bg-line/15 text-muted'}`}>
              {st.examPassed ? <Check size={34} strokeWidth={3} /> : <Flag size={32} />}
            </span>
            <p className="mt-3 font-display text-xl font-extrabold">Examen {level}</p>
            <p className="mt-1 max-w-sm text-sm text-muted">{st.examPassed ? 'Réussi : le niveau suivant est ouvert.' : `${EXAM_SIZE} questions sur tout le niveau, ${EXAM_PASS} bonnes réponses pour débloquer le niveau suivant.`}</p>
            <Button onClick={() => (st.allDone || st.examPassed ? startExam(level) : setConfirmExam(level))} variant={st.allDone ? 'primary' : 'ghost'} className="mt-4">
              <GraduationCap size={17} />{st.examPassed ? 'Repasser l’examen' : st.allDone ? 'Passer l’examen' : 'Tenter l’examen dès maintenant'}
            </Button>
          </div>
        </>
      )}

      <AnimatePresence>
        {grammar && (
          <Sheet key="g" title={`Fiche · ${grammar.title}`} onClose={() => setGrammar(null)}>
            {grammarLesson ? (
              <div>
                <p className="font-display text-xl font-extrabold">{grammarLesson.title}</p>
                <p className="mt-2 text-[15px] leading-relaxed">{grammarLesson.rule}</p>
                <ul className="mt-4 grid gap-2">{grammarLesson.examples.map(([en, fr]) => <li key={en} className="rounded-2xl bg-line/[0.04] px-4 py-2"><p className="font-semibold">{en}</p><p className="text-sm text-muted">{fr}</p></li>)}</ul>
                {grammarLesson.mistake && <p className="mt-4 rounded-2xl bg-amber-500/10 px-4 py-3 text-sm"><s className="text-rose-500">{grammarLesson.mistake[0]}</s> → <b>{grammarLesson.mistake[1]}</b></p>}
              </div>
            ) : <p className="text-muted">Fiche indisponible.</p>}
            <p className="mt-5 text-xs font-semibold uppercase tracking-wide text-muted">Vocabulaire de l’unité</p>
            <ul className="mt-2 grid grid-cols-2 gap-2">{grammar.words.map(([en, fr]) => <li key={en} className="rounded-xl border border-line/10 px-3 py-2 text-sm"><b>{en}</b><span className="block text-muted">{fr}</span></li>)}</ul>
          </Sheet>
        )}
        {confirmExam && (
          <Sheet key="c" title={`Examen ${confirmExam}`} onClose={() => setConfirmExam(null)}>
            <p className="text-[15px]">Tu réponds à {EXAM_SIZE} questions sur tout le niveau {confirmExam}, sans cœurs. Avec {EXAM_PASS} bonnes réponses, le niveau suivant s’ouvre et tu peux passer directement à la suite.</p>
            <Button onClick={() => { const l = confirmExam; setConfirmExam(null); startExam(l) }} className="mt-5 w-full"><GraduationCap size={17} />Commencer l’examen</Button>
          </Sheet>
        )}
      </AnimatePresence>

      {play && !play.outOfHearts && <SessionPlayer key={play.title} {...play} onClose={close} />}
      {story && <StoryPlayer key={story.id} story={story} onFinish={() => { completeStory(story.id) }} onClose={() => setStory(null)} />}
      {play?.outOfHearts && (
        <Sheet title="Plus de cœurs" onClose={() => setPlay(null)}>
          <p className="text-[15px]">Tu n’as plus de cœurs. Un cœur revient toutes les 30 minutes, ou fais une séance d’entraînement pour en regagner un tout de suite.</p>
          <Button onClick={() => { setPlay(null); setTimeout(startPractice, 200) }} className="mt-5 w-full"><Heart size={17} />S’entraîner (+1 cœur)</Button>
        </Sheet>
      )}
    </div>
  )
}
