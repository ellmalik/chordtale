interface ChordData {
  name: string
  guitar: number[]
  ukulele: number[]
  piano: string[]
}

const allChords: ChordData[] = [
  { name: 'C', guitar: [0, 2, 3, 2, 1, 0], ukulele: [0, 0, 0, 3], piano: ['C', 'E', 'G'] },
  { name: 'D', guitar: [-1, -1, 0, 2, 3, 2], ukulele: [2, 2, 2, 0], piano: ['D', 'F#', 'A'] },
  { name: 'E', guitar: [0, 2, 2, 1, 0, 0], ukulele: [0, 4, 3, 2], piano: ['E', 'G#', 'B'] },
  { name: 'F', guitar: [1, 3, 3, 2, 1, 1], ukulele: [2, 0, 1, 0], piano: ['F', 'A', 'C'] },
  { name: 'G', guitar: [3, 2, 0, 0, 0, 3], ukulele: [0, 2, 3, 2], piano: ['G', 'B', 'D'] },
  { name: 'A', guitar: [-1, 0, 2, 2, 2, 0], ukulele: [2, 1, 0, 0], piano: ['A', 'C#', 'E'] },
  { name: 'B', guitar: [-1, -1, 2, 4, 3, 2], ukulele: [4, 3, 2, 2], piano: ['B', 'D#', 'F#'] },
  { name: 'Cm', guitar: [-1, -1, 0, 2, 3, 1], ukulele: [2, 2, 1, 0], piano: ['C', 'Eb', 'G'] },
  { name: 'Dm', guitar: [-1, -1, 0, 2, 3, 1], ukulele: [2, 2, 1, 0], piano: ['D', 'F', 'A'] },
  { name: 'Em', guitar: [0, 2, 2, 0, 0, 0], ukulele: [0, 4, 3, 2], piano: ['E', 'G', 'B'] },
  { name: 'Fm', guitar: [1, 3, 3, 1, 1, 1], ukulele: [1, 0, 1, 3], piano: ['F', 'Ab', 'C'] },
  { name: 'Gm', guitar: [3, 5, 5, 3, 3, 3], ukulele: [3, 1, 3, 3], piano: ['G', 'Bb', 'D'] },
  { name: 'Am', guitar: [-1, 0, 2, 2, 1, 0], ukulele: [2, 0, 0, 0], piano: ['A', 'C', 'E'] },
  { name: 'Bbm', guitar: [-1, -1, 3, 3, 2, 1], ukulele: [3, 3, 2, 1], piano: ['Bb', 'Db', 'F'] },
  { name: 'Bm', guitar: [-1, -1, 2, 4, 2, 2], ukulele: [4, 2, 2, 2], piano: ['B', 'D', 'F#'] },
  { name: 'C7', guitar: [0, 2, 0, 1, 0, 0], ukulele: [0, 0, 0, 1], piano: ['C', 'E', 'G', 'Bb'] },
  { name: 'G7', guitar: [3, 2, 3, 0, 0, 0], ukulele: [0, 2, 1, 2], piano: ['G', 'B', 'D', 'F'] },
  { name: 'D7', guitar: [-1, -1, 0, 2, 1, 2], ukulele: [2, 2, 2, 3], piano: ['D', 'F#', 'A', 'C'] },
  { name: 'A7', guitar: [-1, 0, 2, 0, 2, 0], ukulele: [0, 1, 0, 0], piano: ['A', 'C#', 'E', 'G'] },
  { name: 'E7', guitar: [0, 2, 0, 1, 0, 0], ukulele: [1, 0, 2, 0], piano: ['E', 'G#', 'B', 'D'] },
  { name: 'B7', guitar: [-1, -1, 2, 1, 2, 0], ukulele: [2, 1, 2, 0], piano: ['B', 'D#', 'F#', 'A'] },
  { name: 'Cmaj7', guitar: [-1, 3, 2, 0, 0, 0], ukulele: [0, 0, 0, 2], piano: ['C', 'E', 'G', 'B'] },
  { name: 'Dmaj7', guitar: [-1, -1, 0, 2, 2, 2], ukulele: [2, 2, 2, 2], piano: ['D', 'F#', 'A', 'C#'] },
  { name: 'Fmaj7', guitar: [1, 3, 3, 2, 1, 0], ukulele: [2, 0, 1, 0], piano: ['F', 'A', 'C', 'E'] },
  { name: 'Gmaj7', guitar: [3, 2, 0, 0, 0, 2], ukulele: [0, 2, 2, 2], piano: ['G', 'B', 'D', 'F#'] },
  { name: 'Amaj7', guitar: [-1, 0, 2, 1, 2, 0], ukulele: [2, 1, 1, 0], piano: ['A', 'C#', 'E', 'G#'] },
  { name: 'Emaj7', guitar: [0, 2, 1, 1, 0, 0], ukulele: [1, 3, 2, 4], piano: ['E', 'G#', 'B', 'D#'] },
  { name: 'Bmaj7', guitar: [-1, -1, 2, 4, 3, 4], ukulele: [4, 3, 2, 4], piano: ['B', 'D#', 'F#', 'A#'] },
  { name: 'F7', guitar: [1, 3, 1, 2, 1, 1], ukulele: [2, 3, 1, 3], piano: ['F', 'A', 'C', 'Eb'] },
]

export { allChords };
export type { ChordData };
