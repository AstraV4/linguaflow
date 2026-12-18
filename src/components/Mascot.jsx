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
  if (acc === 'beret') return (
    <g>
      <path d="M58 52 Q62 26 100 24 Q140 26 146 50 Q120 42 100 43 Q78 44 58 52 Z" fill="#1E293B" />
      <circle cx="100" cy="22" r="4" fill="#1E293B" />
    </g>
  )
  return null
}

export default function Mascot({ mood = 'happy', className = 'h-40 w-40', animate = true, title = 'Flo, la mascotte de LinguaFlow', fur = 'orange', acc = 'none' }) {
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
        <ellipse cx="100" cy="180" rx="27" ry="28" fill={CREAM} />

        {/* Bras gauche */}
        <ellipse cx="62" cy="172" rx="10" ry="18" fill={F.arm} transform="rotate(18 62 172)" />

        {/* Bras droit au repos (les poses levées sont dessinées après la tête) */}
        {!wave && !think && <ellipse cx="138" cy="172" rx="10" ry="18" fill={F.arm} transform="rotate(-18 138 172)" />}

        {/* Écharpe */}
        <path d="M64 136 Q100 154 136 136 L139 149 Q100 169 61 149 Z" fill={`url(#${g('scarf')})`} />
        <path d="M110 152 L125 151 L131 186 L115 190 Z" fill="#4F46E5" style={anim('flo-sway', 117, 151, 2.2)} />
        <path d="M113 176 L130 173 M114 183 L131 180" stroke="#A5B4FC" strokeWidth="2" strokeLinecap="round" opacity=".7" />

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
            <ellipse cx="134" cy="174" rx="10" ry="19" fill={F.arm} />
            <circle cx="134" cy="191" r="8" fill={CREAM} />
          </g>
        )}
        {/* Bras droit sous le menton : réfléchit */}
        {think && (
          <g>
            <ellipse cx="128" cy="158" rx="9" ry="17" fill={F.arm} transform="rotate(-40 128 158)" />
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
