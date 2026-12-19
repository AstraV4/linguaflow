import { useId } from 'react'

/*
  Flo, la mascotte de LinguaFlow : un renardeau avec casque audio et écharpe aux couleurs du site.
  Illustration vectorielle originale. Humeurs : happy (sourire), wave (salue), think (réfléchit),
  cheer (fête une réussite), listen (écoute, casque allumé).
*/
const INK = '#1E1B2E'
const CREAM = '#FFF7ED'
// Pelages au choix (avatar du profil) : dégradé du pelage, pattes, bras, intérieur des oreilles.
export const FUR_STYLES = {
  orange: { label: 'Roux', stops: ['#FDBA74', '#FB923C', '#EA580C'], dark: '#C2410C', arm: '#F97316', ear: '#7C2D12' },
  arctic: { label: 'Arctique', stops: ['#F8FAFC', '#E2E8F0', '#CBD5E1'], dark: '#94A3B8', arm: '#E2E8F0', ear: '#64748B' },
  fennec: { label: 'Fennec', stops: ['#FDE68A', '#FCD34D', '#D97706'], dark: '#B45309', arm: '#FBBF24', ear: '#92400E' },
  night: { label: 'Nuit', stops: ['#A5B4FC', '#818CF8', '#4F46E5'], dark: '#3730A3', arm: '#6366F1', ear: '#312E81' },
  rose: { label: 'Rose', stops: ['#FBCFE8', '#F472B6', '#DB2777'], dark: '#9D174D', arm: '#EC4899', ear: '#831843' },
  mint: { label: 'Menthe', stops: ['#A7F3D0', '#34D399', '#059669'], dark: '#047857', arm: '#10B981', ear: '#065F46' },
  galaxy: { label: 'Galaxie', stops: ['#C4B5FD', '#7C3AED', '#1E1B4B'], dark: '#312E81', arm: '#6D28D9', ear: '#1E1B4B' },
}
// Tenues : couleur du corps, des bras (manches) et détails dessinés par-dessus.
export const OUTFITS = {
  hoodie: { body: '#64748B', arm: '#64748B' },
  sweater: { body: '#EC4899', arm: '#EC4899' },
  striped: { body: '#F8FAFC', arm: '#F8FAFC' },
  jersey: { body: '#DC2626', arm: null },
  raincoat: { body: '#FACC15', arm: '#FACC15' },
  tuxedo: { body: '#1F2937', arm: '#1F2937' },
  graduate: { body: '#1E293B', arm: '#1E293B' },
}
function OutfitDetails({ outfit }) {
  if (outfit === 'hoodie') return (
    <g>
      <path d="M78 186 Q100 194 122 186 L120 200 Q100 206 80 200 Z" fill="#475569" />
      <path d="M92 150 L90 172 M108 150 L110 172" stroke="#E2E8F0" strokeWidth="2.5" strokeLinecap="round" />
      <path d="M60 140 Q100 162 140 140 L136 152 Q100 172 64 152 Z" fill="#475569" />
    </g>
  )
  if (outfit === 'sweater') return <path d="M100 196 C 82 182 84 166 95 168 C 98 168 100 172 100 174 C 100 172 102 168 105 168 C 116 166 118 182 100 196 Z" fill="#fff" opacity=".9" />
  if (outfit === 'striped') return <g stroke="#1E3A8A" strokeWidth="5">{[146, 160, 174, 188, 202].map((y) => <path key={y} d={`M${y < 160 ? 62 : 57} ${y} H${y < 160 ? 138 : 143}`} />)}</g>
  if (outfit === 'jersey') return (
    <g>
      <path d="M86 140 L100 152 L114 140" fill="none" stroke="#fff" strokeWidth="4" strokeLinejoin="round" />
      <text x="100" y="190" textAnchor="middle" fontSize="28" fontWeight="900" fill="#fff" fontFamily="system-ui, sans-serif">10</text>
    </g>
  )
  if (outfit === 'raincoat') return (
    <g>
      <path d="M100 146 V208" stroke="#CA8A04" strokeWidth="2.5" />
      {[162, 178, 194].map((y) => <circle key={y} cx="106" cy={y} r="3" fill="#A16207" />)}
      <path d="M62 140 Q100 158 138 140 L134 150 Q100 166 66 150 Z" fill="#EAB308" />
    </g>
  )
  if (outfit === 'tuxedo') return (
    <g>
      <path d="M88 142 L100 200 L112 142 Z" fill="#fff" />
      <path d="M90 146 L100 152 L90 158 Z M110 146 L100 152 L110 158 Z" fill="#DC2626" />
      {[170, 184].map((y) => <circle key={y} cx="100" cy={y} r="2.2" fill="#1F2937" />)}
    </g>
  )
  if (outfit === 'graduate') return (
    <g>
      <path d="M84 140 L100 160 L116 140" fill="none" stroke="#FACC15" strokeWidth="5" strokeLinejoin="round" />
      <path d="M100 160 V206" stroke="#334155" strokeWidth="2" />
    </g>
  )
  return null
}
export const ACCESSORY_LABELS = { none: 'Aucun', glasses: 'Lunettes', crown: 'Couronne', bow: 'Nœud', beret: 'Béret' }

function Accessory({ acc }) {
  if (acc === 'glasses') return (
    <g fill="#ffffff" fillOpacity=".12" stroke={INK} strokeWidth="3.5">
      <circle cx="80" cy="91" r="15" /><circle cx="120" cy="91" r="15" />
      <path d="M95 89 Q100 85 105 89" fill="none" />
    </g>
  )
  if (acc === 'crown') return (
    <path d="M76 46 L80 20 L91 33 L100 14 L109 33 L120 20 L124 46 Z" fill="#FACC15" stroke="#CA8A04" strokeWidth="2.5" strokeLinejoin="round" />
  )
  if (acc === 'bow') return (
    <g transform="translate(70 50) rotate(-20)">
      <path d="M0 0 L-16 -10 L-16 10 Z M0 0 L16 -10 L16 10 Z" fill="#F43F5E" stroke="#BE123C" strokeWidth="2" strokeLinejoin="round" />
      <circle cx="0" cy="0" r="4.5" fill="#BE123C" />
    </g>
  )
  if (acc === 'cap') return (
    <g>
      <path d="M58 58 Q62 24 100 22 Q138 24 142 58 Q100 46 58 58 Z" fill="#2563EB" />
      <path d="M100 48 Q132 46 158 58 Q132 62 104 56 Z" fill="#1D4ED8" />
      <circle cx="100" cy="23" r="4" fill="#1D4ED8" />
    </g>
  )
  if (acc === 'beanie') return (
    <g>
      <path d="M56 60 Q58 18 100 16 Q142 18 144 60 Z" fill="#DC2626" />
      <rect x="54" y="52" width="92" height="14" rx="7" fill="#B91C1C" />
      <circle cx="100" cy="12" r="9" fill="#FCA5A5" />
    </g>
  )
  if (acc === 'cowboy') return (
    <g>
      <ellipse cx="100" cy="50" rx="66" ry="12" fill="#92400E" />
      <path d="M68 50 Q70 12 100 14 Q130 12 132 50 Z" fill="#B45309" />
      <rect x="68" y="40" width="64" height="7" fill="#78350F" />
    </g>
  )
  if (acc === 'flowers') return (
    <g>
      {[[62, 50, '#F472B6'], [80, 40, '#FACC15'], [100, 36, '#F472B6'], [120, 40, '#60A5FA'], [138, 50, '#FACC15']].map(([x, y, c], i) => (
        <g key={i}><circle cx={x} cy={y} r="8" fill={c} /><circle cx={x} cy={y} r="3" fill="#fff" /></g>
      ))}
      <path d="M60 54 Q100 34 140 54" fill="none" stroke="#16A34A" strokeWidth="3" />
    </g>
  )
  if (acc === 'party') return (
    <g>
      <path d="M86 46 L100 4 L114 46 Z" fill="#8B5CF6" />
      <path d="M90 34 L110 34 M94 22 L106 22" stroke="#FACC15" strokeWidth="3" />
      <circle cx="100" cy="4" r="5" fill="#FACC15" />
    </g>
  )
  if (acc === 'tophat') return (
    <g>
      <ellipse cx="100" cy="46" rx="44" ry="8" fill="#111827" />
      <rect x="74" y="0" width="52" height="44" rx="4" fill="#1F2937" />
      <rect x="74" y="32" width="52" height="7" fill="#DC2626" />
    </g>
  )
  if (acc === 'beret') return (
    <g>
      <path d="M58 52 Q62 26 100 24 Q140 26 146 50 Q120 42 100 43 Q78 44 58 52 Z" fill="#1E293B" />
      <circle cx="100" cy="22" r="4" fill="#1E293B" />
    </g>
  )
  return null
}

export default function Mascot({ mood = 'happy', className = 'h-40 w-40', animate = true, title = 'Flo, la mascotte de LinguaFlow', fur = 'orange', acc = 'none', outfit = 'none' }) {
  const O = OUTFITS[outfit]
  const F = FUR_STYLES[fur] || FUR_STYLES.orange
  const ORANGE_DARK = F.dark
  const id = useId().replace(/:/g, '')
  const g = (n) => `${id}-${n}`
  // Animation CSS dont le centre de rotation est exprimé dans les coordonnées du dessin (viewBox).
  const anim = (name, ox, oy, dur, delay = 0) => (animate
    ? { transformBox: 'view-box', transformOrigin: `${ox}px ${oy}px`, animation: `${name} ${dur}s ease-in-out ${delay}s infinite` }
    : undefined)
  const cheer = mood === 'cheer'
  const think = mood === 'think'
  const wave = mood === 'wave' || cheer

  return (
    <svg viewBox="0 0 200 230" className={`flo ${className}`} role="img" aria-label={title}>
      <defs>
        <linearGradient id={g('fur')} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={F.stops[0]} /><stop offset=".45" stopColor={F.stops[1]} /><stop offset="1" stopColor={F.stops[2]} />
        </linearGradient>
        <linearGradient id={g('scarf')} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#6366F1" /><stop offset="1" stopColor="#06B6D4" />
        </linearGradient>
        <linearGradient id={g('cup')} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#22D3EE" /><stop offset="1" stopColor="#6366F1" />
        </linearGradient>
        <radialGradient id={g('shine')} cx=".35" cy=".3" r=".7">
          <stop offset="0" stopColor="#fff" stopOpacity=".35" /><stop offset="1" stopColor="#fff" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Ombre au sol */}
      <ellipse cx="100" cy="220" rx="52" ry="6" fill="#000" opacity=".22" style={anim('flo-shadow', 100, 220, cheer ? .9 : 3)} />

      <g style={anim(cheer ? 'flo-jump' : 'flo-bob', 100, 120, cheer ? .9 : 3)}>
        {/* Queue */}
        <g style={anim(cheer ? 'flo-tail-fast' : 'flo-tail', 136, 186, cheer ? .6 : 2.4)}>
          <path d="M132 192 C 172 198 194 168 188 132 C 184 110 168 102 158 110 C 170 130 166 160 134 170 Z" fill={`url(#${g('fur')})`} />
          <path d="M188 132 C 184 110 168 102 158 110 C 165 116 171 125 174 139 C 179 137 184 135 188 132 Z" fill={CREAM} />
        </g>

        {/* Pieds */}
        <ellipse cx="78" cy="210" rx="17" ry="9" fill={ORANGE_DARK} />
        <ellipse cx="122" cy="210" rx="17" ry="9" fill={ORANGE_DARK} />

        {/* Corps et ventre */}
        <ellipse cx="100" cy="170" rx="45" ry="42" fill={`url(#${g('fur')})`} />
        {O ? <ellipse cx="100" cy="172" rx="44" ry="39" fill={O.body} /> : <ellipse cx="100" cy="180" rx="27" ry="28" fill={CREAM} />}
        {O && <OutfitDetails outfit={outfit} />}

        {/* Bras gauche */}
        <ellipse cx="62" cy="172" rx="10" ry="18" fill={O?.arm || F.arm} transform="rotate(18 62 172)" />

        {/* Bras droit au repos (les poses levées sont dessinées après la tête) */}
        {!wave && !think && <ellipse cx="138" cy="172" rx="10" ry="18" fill={O?.arm || F.arm} transform="rotate(-18 138 172)" />}

        {/* Écharpe (remplacée par la tenue choisie) */}
        {!O && (
          <>
            <path d="M64 136 Q100 154 136 136 L139 149 Q100 169 61 149 Z" fill={`url(#${g('scarf')})`} />
            <path d="M110 152 L125 151 L131 186 L115 190 Z" fill="#4F46E5" style={anim('flo-sway', 117, 151, 2.2)} />
            <path d="M113 176 L130 173 M114 183 L131 180" stroke="#A5B4FC" strokeWidth="2" strokeLinecap="round" opacity=".7" />
          </>
        )}

        {/* Tête */}
        <g transform={think ? 'rotate(-5 100 140)' : undefined}>
        <g style={anim('flo-head', 100, 140, 4)}>
          {/* Oreilles */}
          <g style={anim('flo-ear-l', 70, 62, 5)}>
            <path d="M56 74 Q44 30 50 16 Q66 22 94 50 Z" fill={`url(#${g('fur')})`} />
            <path d="M61 64 Q53 38 56 28 Q68 34 84 50 Z" fill={F.ear} />
          </g>
          <g style={anim('flo-ear-r', 130, 62, 5)}>
            <path d="M144 74 Q156 30 150 16 Q134 22 106 50 Z" fill={`url(#${g('fur')})`} />
            <path d="M139 64 Q147 38 144 28 Q132 34 116 50 Z" fill={F.ear} />
          </g>

          {/* Visage */}
          <path d="M100 40 C 133 40 157 62 161 90 C 164 108 159 121 147 129 C 133 139 117 143 100 143 C 83 143 67 139 53 129 C 41 121 36 108 39 90 C 43 62 67 40 100 40 Z" fill={`url(#${g('fur')})`} />
          <path d="M100 40 C 133 40 157 62 161 90 C 164 108 159 121 147 129 C 133 139 117 143 100 143 C 83 143 67 139 53 129 C 41 121 36 108 39 90 C 43 62 67 40 100 40 Z" fill={`url(#${g('shine')})`} />
          <path d="M100 93 C 112 93 122 101 135 104 C 151 108 160 114 157 121 C 146 137 122 143 100 143 C 78 143 54 137 43 121 C 40 114 49 108 65 104 C 78 101 88 93 100 93 Z" fill={CREAM} />

          {/* Casque audio */}
          <path d="M47 86 C 44 30 156 30 153 86" fill="none" stroke="#4F46E5" strokeWidth="9" strokeLinecap="round" />
          <rect x="31" y="74" width="20" height="34" rx="9" fill={`url(#${g('cup')})`} />
          <rect x="149" y="74" width="20" height="34" rx="9" fill={`url(#${g('cup')})`} />
          {mood === 'listen' && animate && [0, 1].map((k) => (
            <path key={k} d={k ? 'M176 80 Q184 91 176 102' : 'M24 80 Q16 91 24 102'} fill="none" stroke="#22D3EE" strokeWidth="3" strokeLinecap="round"
              style={anim('flo-pulse', 100, 91, 1.2, k * .3)} />
          ))}

          {/* Joues */}
          <ellipse cx="67" cy="113" rx="9" ry="5.5" fill="#FB7185" opacity=".45" />
          <ellipse cx="133" cy="113" rx="9" ry="5.5" fill="#FB7185" opacity=".45" />

          {/* Yeux */}
          {mood === 'happy' || cheer ? (
            <g fill="none" stroke={INK} strokeWidth="4.5" strokeLinecap="round">
              <path d="M70 92 Q80 81 90 92" /><path d="M110 92 Q120 81 130 92" />
            </g>
          ) : (
            <g style={anim('flo-blink', 100, 90, 4.2)}>
              {[80, 120].map((cx) => (
                <g key={cx}>
                  <ellipse cx={cx} cy={think ? 87 : 91} rx="9" ry="11" fill={INK} />
                  <circle cx={cx + 3} cy={think ? 82 : 86} r="3.4" fill="#fff" />
                  <circle cx={cx - 3} cy={think ? 91 : 95} r="1.5" fill="#fff" opacity=".8" />
                </g>
              ))}
            </g>
          )}

          {/* Museau */}
          <path d="M93 107 Q100 102 107 107 Q105 114 100 115 Q95 114 93 107 Z" fill={INK} />
          {cheer ? (
            <g>
              <path d="M88 119 Q100 138 112 119 Z" fill={INK} />
              <ellipse cx="100" cy="129" rx="6" ry="4" fill="#FB7185" />
            </g>
          ) : think ? (
            <path d="M93 123 Q100 120 107 123" fill="none" stroke={INK} strokeWidth="3" strokeLinecap="round" />
          ) : (
            <path d="M91 119 Q100 128 109 119" fill="none" stroke={INK} strokeWidth="3" strokeLinecap="round" />
          )}
          <Accessory acc={acc} />
        </g>
        </g>

        {/* Bras droit levé : salue / fête */}
        {wave && (
          <g transform={animate ? undefined : 'rotate(-160 134 152)'} style={anim(cheer ? 'flo-wave-fast' : 'flo-wave', 134, 152, cheer ? .45 : .7)}>
            <ellipse cx="134" cy="174" rx="10" ry="19" fill={O?.arm || F.arm} />
            <circle cx="134" cy="191" r="8" fill={CREAM} />
          </g>
        )}
        {/* Bras droit sous le menton : réfléchit */}
        {think && (
          <g>
            <ellipse cx="128" cy="158" rx="9" ry="17" fill={O?.arm || F.arm} transform="rotate(-40 128 158)" />
            <circle cx="117" cy="143" r="7.5" fill={CREAM} />
          </g>
        )}

        {/* Bulle de réflexion */}
        {think && (
          <g style={anim('flo-float', 176, 30, 2)}>
            <circle cx="166" cy="44" r="4" fill="#A5B4FC" />
            <circle cx="176" cy="30" r="6" fill="#A5B4FC" />
            <circle cx="186" cy="12" r="11" fill="#6366F1" />
            <text x="186" y="17" textAnchor="middle" fontSize="15" fontWeight="800" fill="#fff" fontFamily="system-ui, sans-serif">?</text>
          </g>
        )}
        {/* Étincelles de fête */}
        {cheer && animate && [[30, 40, '#FACC15'], [172, 52, '#22D3EE'], [20, 120, '#34D399'], [182, 112, '#F472B6']].map(([x, y, c], i) => (
          <path key={i} d={`M${x} ${y - 7} L${x + 2} ${y - 2} L${x + 7} ${y} L${x + 2} ${y + 2} L${x} ${y + 7} L${x - 2} ${y + 2} L${x - 7} ${y} L${x - 2} ${y - 2} Z`} fill={c}
            style={anim('flo-spark', x, y, 1.4, i * .25)} />
        ))}
      </g>
    </svg>
  )
}
