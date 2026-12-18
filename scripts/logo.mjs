// Génère le logo de LinguaFlow (tête de Flo) : src/assets/flo-mark.svg et public/favicon.svg.
// Lancer : node scripts/logo.mjs   (puis node scripts/icons.cjs pour les PNG)
import { writeFileSync } from 'node:fs'

// full : tuile carrée sans arrondi (icônes iOS/Android « maskable ») ; sinon tuile arrondie.
export function floMark({ full = false, scale = 2.9 } = {}) {
  const s = scale, tx = 256 - 100 * s, ty = 262 - 86 * s // centre visuel de la tête (100, 86) → (256, 262)
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
  <defs>
    <linearGradient id="fm-bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#5B5BF0"/><stop offset=".55" stop-color="#4F7CF6"/><stop offset="1" stop-color="#06B6D4"/></linearGradient>
    <radialGradient id="fm-hi" cx=".25" cy=".12" r=".75"><stop offset="0" stop-color="#fff" stop-opacity=".38"/><stop offset=".6" stop-color="#fff" stop-opacity="0"/></radialGradient>
    <linearGradient id="fm-fur" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FDBA74"/><stop offset=".5" stop-color="#FB923C"/><stop offset="1" stop-color="#EA580C"/></linearGradient>
    <linearGradient id="fm-cup" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#A5F3FC"/><stop offset="1" stop-color="#22D3EE"/></linearGradient>
    <filter id="fm-sh" x="-20%" y="-20%" width="140%" height="150%"><feDropShadow dx="0" dy="10" stdDeviation="12" flood-color="#1E1B4B" flood-opacity=".38"/></filter>
  </defs>
  <rect width="512" height="512" rx="${full ? 0 : 116}" fill="url(#fm-bg)"/>
  <rect width="512" height="512" rx="${full ? 0 : 116}" fill="url(#fm-hi)"/>
  <g transform="translate(${tx.toFixed(1)} ${ty.toFixed(1)}) scale(${s})" filter="url(#fm-sh)">
    <path d="M56 74 Q44 30 50 16 Q66 22 94 50 Z" fill="url(#fm-fur)"/>
    <path d="M61 64 Q53 38 56 28 Q68 34 84 50 Z" fill="#7C2D12"/>
    <path d="M144 74 Q156 30 150 16 Q134 22 106 50 Z" fill="url(#fm-fur)"/>
    <path d="M139 64 Q147 38 144 28 Q132 34 116 50 Z" fill="#7C2D12"/>
    <path d="M100 40 C 133 40 157 62 161 90 C 164 108 159 121 147 129 C 133 139 117 143 100 143 C 83 143 67 139 53 129 C 41 121 36 108 39 90 C 43 62 67 40 100 40 Z" fill="url(#fm-fur)"/>
    <path d="M100 93 C 112 93 122 101 135 104 C 151 108 160 114 157 121 C 146 137 122 143 100 143 C 78 143 54 137 43 121 C 40 114 49 108 65 104 C 78 101 88 93 100 93 Z" fill="#FFF7ED"/>
    <path d="M47 86 C 44 30 156 30 153 86" fill="none" stroke="#312E81" stroke-width="8.5" stroke-linecap="round"/>
    <rect x="30" y="73" width="21" height="36" rx="10" fill="url(#fm-cup)" stroke="#312E81" stroke-width="3"/>
    <rect x="149" y="73" width="21" height="36" rx="10" fill="url(#fm-cup)" stroke="#312E81" stroke-width="3"/>
    <ellipse cx="67" cy="113" rx="9" ry="5.5" fill="#FB7185" opacity=".5"/>
    <ellipse cx="133" cy="113" rx="9" ry="5.5" fill="#FB7185" opacity=".5"/>
    <ellipse cx="80" cy="91" rx="9.5" ry="11.5" fill="#1E1B2E"/><circle cx="83.5" cy="86" r="3.6" fill="#fff"/>
    <ellipse cx="120" cy="91" rx="9.5" ry="11.5" fill="#1E1B2E"/><circle cx="123.5" cy="86" r="3.6" fill="#fff"/>
    <path d="M93 107 Q100 102 107 107 Q105 114 100 115 Q95 114 93 107 Z" fill="#1E1B2E"/>
    <path d="M91 119 Q100 128 109 119" fill="none" stroke="#1E1B2E" stroke-width="3.2" stroke-linecap="round"/>
  </g>
</svg>
`
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const svg = floMark()
  writeFileSync(new URL('../src/assets/flo-mark.svg', import.meta.url), svg)
  writeFileSync(new URL('../public/favicon.svg', import.meta.url), svg)
  writeFileSync(new URL('../public/icon-full.svg', import.meta.url), floMark({ full: true, scale: 2.55 }))
  console.log('Logo écrit.')
}
