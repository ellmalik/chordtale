'use client'

import { ChordData } from '@/lib/chordData'

interface ChordContentProps {
  content: string
  fontSize: number
  isDark: boolean
  onChordClick: (chordName: string) => void
}

export default function ChordContent({ content, fontSize, isDark, onChordClick }: ChordContentProps) {
  // Function to parse content and separate chords from lyrics
  const parseContent = (text: string) => {
    // Regex to match chord patterns (e.g., C, G, Am, Fmaj7, C/G, etc.)
    const chordRegex = /\b([A-G][#b]?(?:m|maj|min|dim|aug|sus|add)?[0-9]?(?:\/[A-G][#b]?)?)\b/g
    const parts: JSX.Element[] = []
    let lastIndex = 0
    let match

    while ((match = chordRegex.exec(text)) !== null) {
      // Add text before chord
      if (match.index > lastIndex) {
        parts.push(<span key={`text-${lastIndex}`}>{text.slice(lastIndex, match.index)}</span>)
      }
      // Add chord as clickable button
      const chordName = match[0]
      parts.push(
        <button
          key={`chord-${match.index}`}
          onClick={() => onChordClick(chordName)}
          className={`inline-block px-2 py-0.5 rounded font-bold cursor-pointer transition-all ${
            isDark 
              ? 'bg-gradient-to-r from-teal-600 to-teal-700 text-white hover:from-teal-700 hover:to-teal-800 shadow-md' 
              : 'bg-gradient-to-r from-teal-100 to-teal-200 text-teal-800 hover:from-teal-200 hover:to-teal-300 shadow-sm'
          }`}
        >
          {chordName}
        </button>
      )
      lastIndex = match.index + match[0].length
    }
    // Add remaining text
    if (lastIndex < text.length) {
      parts.push(<span key={`text-${lastIndex}`}>{text.slice(lastIndex)}</span>)
    }
    return parts
  }

  // Split content into lines and parse each line
  const lines = content.split('\n')

  return (
    <div className={`whitespace-pre-wrap font-mono leading-relaxed ${isDark ? 'text-gray-200' : 'text-gray-800'}`} style={{ fontSize: `${fontSize}px` }}>
      {lines.map((line, index) => (
        <div key={index}>
          {parseContent(line)}
        </div>
      ))}
    </div>
  )
}
