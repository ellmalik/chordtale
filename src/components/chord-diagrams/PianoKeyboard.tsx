'use client'

import React from 'react'

interface PianoKeyboardProps {
  chordName?: string
  highlightedNotes?: string[]
  octaves?: number
  compact?: boolean
}

const PianoKeyboard: React.FC<PianoKeyboardProps> = ({
  chordName = 'C',
  highlightedNotes = ['C', 'E', 'G'],
  octaves = 2,
  compact = false,
}) => {
  const scale = compact ? 0.3 : 1
  const whiteKeyWidth = 40 * scale
  const whiteKeyHeight = 150 * scale
  const blackKeyWidth = 25 * scale
  const blackKeyHeight = 100 * scale
  const startX = 30 * scale
  const startY = 30 * scale

  const notes = ['C', 'D', 'E', 'F', 'G', 'A', 'B']
  const accidentals = ['C#', 'D#', 'F#', 'G#', 'A#']
  const blackKeyPositions = [0.7, 1.7, 3.7, 4.7, 5.7] // position relative to white keys

  return (
    <div className={`flex flex-col items-center ${compact ? '' : 'space-y-4 bg-white p-6 rounded-2xl shadow-lg border border-gray-200'}`}>
      {chordName && !compact && (
        <h3 className="text-2xl font-bold text-gray-800">{chordName} (Piano)</h3>
      )}
      <svg 
        width={startX * 2 + whiteKeyWidth * 7 * octaves} 
        height={startY + whiteKeyHeight + (compact ? 0 : 30)}
      >
        {/* White keys */}
        {Array.from({ length: octaves * 7 }).map((_, i) => {
          const octave = Math.floor(i / 7)
          const noteIndex = i % 7
          const note = notes[noteIndex]
          const isHighlighted = highlightedNotes.includes(note)
          const x = startX + i * whiteKeyWidth

          return (
            <g key={`white-${i}`}>
              <rect
                x={x}
                y={startY}
                width={whiteKeyWidth - 1}
                height={whiteKeyHeight}
                fill={isHighlighted ? '#2196f3' : '#fff'}
                stroke='#333'
                strokeWidth={2 * scale}
                rx={2 * scale}
              />
              {/* Note label */}
              {!compact && (
                <text
                  x={x + whiteKeyWidth / 2}
                  y={startY + whiteKeyHeight - 15 * scale}
                  textAnchor="middle"
                  fontSize={12 * scale}
                  fontWeight="bold"
                  fill={isHighlighted ? '#fff' : '#666'}
                >
                  {note}
                </text>
              )}
            </g>
          )
        })}

        {/* Black keys */}
        {Array.from({ length: octaves }).map((_, octaveIndex) => (
          <g key={`octave-${octaveIndex}`}>
            {blackKeyPositions.map((pos, i) => {
              const note = accidentals[i]
              const isHighlighted = highlightedNotes.includes(note)
              const x = startX + octaveIndex * 7 * whiteKeyWidth + pos * whiteKeyWidth

              return (
                <rect
                  key={`black-${octaveIndex}-${i}`}
                  x={x}
                  y={startY}
                  width={blackKeyWidth}
                  height={blackKeyHeight}
                  fill={isHighlighted ? '#1976d2' : '#333'}
                  stroke='#222'
                  strokeWidth={1 * scale}
                  rx={2 * scale}
                />
              )
            })}
          </g>
        ))}
      </svg>
      {!compact && (
        <p className="text-sm text-gray-600">
          Catatan: {highlightedNotes.join(' - ')}
        </p>
      )}
    </div>
  )
}

export default PianoKeyboard
