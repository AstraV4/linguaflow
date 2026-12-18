// Alphabet phonétique international (API) : symboles utilisés dans les transcriptions du site,
// avec une approximation pour un francophone. Les transcriptions suivent l'anglais britannique
// standard, comme le Cambridge Dictionary (ex. « weather » /ˈweð.ə/, sans r final prononcé).
// Ordre : les symboles de plusieurs caractères d'abord, pour les reconnaître avant leurs parties.
export const IPA_SYMBOLS = [
  // Diphtongues (deux voyelles enchaînées)
  { s: 'eɪ', fr: '« eille » comme dans « abeille »', ex: 'day', kind: 'diphtongue' },
  { s: 'aɪ', fr: '« aïe »', ex: 'my', kind: 'diphtongue' },
  { s: 'ɔɪ', fr: '« oy » comme dans « cow-boy »', ex: 'boy', kind: 'diphtongue' },
  { s: 'əʊ', fr: '« eu » qui glisse vers « ou »', ex: 'go', kind: 'diphtongue' },
  { s: 'aʊ', fr: '« aou » comme dans « caoutchouc »', ex: 'now', kind: 'diphtongue' },
  { s: 'ɪə', fr: '« i » qui glisse vers un « e » neutre', ex: 'near', kind: 'diphtongue' },
  { s: 'eə', fr: '« è » qui glisse vers un « e » neutre', ex: 'hair', kind: 'diphtongue' },
  { s: 'ʊə', fr: '« ou » qui glisse vers un « e » neutre', ex: 'tour', kind: 'diphtongue' },
  // Voyelles longues
  { s: 'iː', fr: '« i » long', ex: 'see', kind: 'voyelle' },
  { s: 'uː', fr: '« ou » long', ex: 'food', kind: 'voyelle' },
  { s: 'ɑː', fr: '« a » long, au fond de la bouche', ex: 'car', kind: 'voyelle' },
  { s: 'ɔː', fr: '« o » long, comme dans « fort »', ex: 'door', kind: 'voyelle' },
  { s: 'ɜː', fr: '« eu » long, comme dans « heure »', ex: 'bird', kind: 'voyelle' },
  // Consonnes de deux symboles
  { s: 'tʃ', fr: '« tch » comme dans « tchèque »', ex: 'church', kind: 'consonne' },
  { s: 'dʒ', fr: '« dj » comme dans « djembé »', ex: 'job', kind: 'consonne' },
  // Voyelles courtes
  { s: 'ɪ', fr: '« i » court et relâché, presque « é »', ex: 'sit', kind: 'voyelle' },
  { s: 'e', fr: '« è » court', ex: 'bed', kind: 'voyelle' },
  { s: 'æ', fr: 'entre « a » et « è », bouche bien ouverte', ex: 'cat', kind: 'voyelle' },
  { s: 'ʌ', fr: '« a » bref, neutre', ex: 'cup', kind: 'voyelle' },
  { s: 'ɒ', fr: '« o » ouvert et bref, comme dans « bol »', ex: 'hot', kind: 'voyelle' },
  { s: 'ʊ', fr: '« ou » court et relâché', ex: 'book', kind: 'voyelle' },
  { s: 'ə', fr: '« e » neutre très bref (schwa), le son le plus fréquent de l’anglais', ex: 'about', kind: 'voyelle' },
  { s: 'i', fr: '« i » bref en fin de mot', ex: 'happy', kind: 'voyelle' },
  { s: 'u', fr: '« ou » bref', ex: 'situation', kind: 'voyelle' },
  // Consonnes difficiles pour un francophone
  { s: 'θ', fr: '« th » sourd : langue entre les dents, on souffle (pas de « s »)', ex: 'think', kind: 'consonne' },
  { s: 'ð', fr: '« th » sonore : langue entre les dents, avec vibration (pas de « z »)', ex: 'this', kind: 'consonne' },
  { s: 'ʃ', fr: '« ch » comme dans « chat »', ex: 'she', kind: 'consonne' },
  { s: 'ʒ', fr: '« j » comme dans « jour »', ex: 'vision', kind: 'consonne' },
  { s: 'ŋ', fr: '« ng » nasal, sans prononcer le « g »', ex: 'sing', kind: 'consonne' },
  { s: 'h', fr: '« h » expiré : on entend le souffle', ex: 'house', kind: 'consonne' },
  { s: 'r', fr: '« r » anglais : langue recourbée, sans toucher le palais', ex: 'red', kind: 'consonne' },
  { s: 'w', fr: '« ou » très bref, comme dans « oui »', ex: 'we', kind: 'consonne' },
  { s: 'j', fr: '« y » comme dans « yoyo »', ex: 'yes', kind: 'consonne' },
  { s: 'ɡ', fr: '« g » dur, comme dans « gare »', ex: 'go', kind: 'consonne' },
  { s: 'g', fr: '« g » dur, comme dans « gare »', ex: 'go', kind: 'consonne', hidden: true },
  // Signes
  { s: 'ˈ', fr: 'accent principal : la syllabe qui suit se prononce plus fort', ex: 'ˈwater', kind: 'signe' },
  { s: 'ˌ', fr: 'accent secondaire : syllabe un peu appuyée', ex: 'ˌunderˈstand', kind: 'signe' },
  { s: 'ː', fr: 'la voyelle précédente est longue', ex: 'iː', kind: 'signe' },
  { s: '.', fr: 'séparation entre deux syllabes', ex: 'ˈwɔː.tə', kind: 'signe' },
]

// Lettres prononcées comme en français : inutile de les détailler.
const PLAIN = new Set('bdfklmnpstvz'.split(''))

// Symboles présents dans une transcription, dans l'ordre d'apparition, sans doublon.
export function decodeIpa(ipa, symbols = IPA_SYMBOLS) {
  const text = String(ipa || '').replace(/[/[\]]/g, '')
  const found = []
  const seen = new Set()
  for (let i = 0; i < text.length;) {
    const hit = symbols.find((x) => text.startsWith(x.s, i))
    if (hit) {
      const key = hit.s === 'g' ? 'ɡ' : hit.s
      if (!seen.has(key)) { seen.add(key); const sym = symbols.find((x) => x.s === key); if (sym) found.push(sym) }
      i += hit.s.length
    } else i += 1
  }
  return found.filter((x) => !PLAIN.has(x.s))
}
