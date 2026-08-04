import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

// Common chord patterns (major, minor, 7th, etc.)
const CHORD_RE = /\b([A-G][#b]?(?:m|min|maj|dim|aug|sus[24]?|add[0-9]?|[0-9])?)\b/

function extractFirstChord(text: string): string | null {
  if (!text) return null
  
  // Remove section headers like [Intro], [Verse], etc.
  const cleanText = text.replace(/\[.*?\]/g, ' ').replace(/\n/g, ' ')
  
  // Try to find the first valid chord
  // Chords start with A-G optionally followed by # or b, then optional suffix
  // Filter out common words that look like chords
  const skipWords = new Set(['A', 'I', 'AN', 'AM', 'AS', 'AT', 'BE', 'BY', 'DO', 'ED', 'EM', 'GO', 'IF', 'IN', 'IS', 'IT', 'ME', 'MY', 'NO', 'OF', 'ON', 'OR', 'SO', 'TO', 'UP', 'US', 'WE'])
  
  const words = cleanText.split(/\s+/)
  for (const word of words) {
    const match = word.match(CHORD_RE)
    if (match) {
      const chord = match[1]
      const root = chord.replace(/[#bm].*$/, '').toUpperCase()
      // Skip if it's a common word, not a chord
      if (!skipWords.has(root)) {
        return chord
      }
    }
  }
  
  return null
}

async function main() {
  console.log('Mencari lagu tanpa originalKey...')
  
  const songs = await prisma.song.findMany({
    where: {
      OR: [
        { originalKey: null },
        { originalKey: '' },
      ],
    },
    select: {
      id: true,
      title: true,
      chordContent: true,
      originalKey: true,
    },
  })
  
  console.log(`Ditemukan ${songs.length} lagu tanpa originalKey\n`)
  
  let updated = 0
  let skipped = 0
  
  for (const song of songs) {
    const key = extractFirstChord(song.chordContent)
    
    if (key) {
      await prisma.song.update({
        where: { id: song.id },
        data: { originalKey: key },
      })
      console.log(`✅ ${song.title} → Kunci ${key}`)
      updated++
    } else {
      console.log(`❌ ${song.title} → Tidak bisa deteksi chord`)
      skipped++
    }
  }
  
  console.log(`\nSelesai! ${updated} lagu di-update, ${skipped} dilewati.`)
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect())
