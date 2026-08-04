const CHORD_RE = /\b([A-G][#b]?(?:m|min|maj|dim|aug|sus[24]?|add[0-9]?|[0-9])?)\b/

const SKIP_WORDS = new Set([
  'A', 'I', 'AN', 'AM', 'AS', 'AT', 'BE', 'BY', 'DO', 'ED', 'EM', 
  'GO', 'IF', 'IN', 'IS', 'IT', 'ME', 'MY', 'NO', 'OF', 'ON', 'OR', 
  'SO', 'TO', 'UP', 'US', 'WE',
])

/**
 * Extract the first valid chord from chord text content.
 * Used to auto-fill originalKey when creating/importing songs.
 */
export function extractFirstChord(text: string): string | null {
  if (!text) return null

  // Remove section headers like [Intro], [Verse], etc.
  const cleanText = text.replace(/\[.*?\]/g, ' ').replace(/\n/g, ' ')

  const words = cleanText.split(/\s+/)
  for (const word of words) {
    const match = word.match(CHORD_RE)
    if (match) {
      const chord = match[1]
      const root = chord.replace(/[#bm].*$/, '').toUpperCase()
      if (!SKIP_WORDS.has(root)) {
        return chord
      }
    }
  }

  return null
}
