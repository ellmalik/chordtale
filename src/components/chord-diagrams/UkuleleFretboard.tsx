'use client'

import React from 'react'

interface UkuleleFretboardProps {
  chordName?: string
  frets?: number[]
  strings?: string[]
  capo?: number
  compact?: boolean
}

const UkuleleFretboard: React.FC<UkuleleFretboardProps> = ({
  chordName = 'C',
  frets = [0, 0, 0, 3],
  strings = ['G', 'C', 'E', 'A'],
  capo = 0,
  compact = false,
}) => {
  const fretCount = 5
  const stringCount = 4
  const scale = compact ? 0.5 : 1
  const fretWidth = 60 * scale
  const fretHeight = 50 * scale
  const stringSpacing = 50 * scale
  const startX = 50 * scale
  const startY = 40 * scale
  const dotRadius = 10 * scale

  return (
    <div className={`flex flex-col items-center ${compact ? '' : 'space-y-4 bg-white p-6 rounded-2xl shadow-lg border border-gray-200'}`}>
      {chordName && !compact && (
        <h3 className="text-2xl font-bold text-gray-800">{chordName} (Ukulele)</h3>
      )}
      <svg width={startX * 2 + stringSpacing * (stringCount - 1)} height={startY * 2 + fretHeight * fretCount + (compact ? 10 : 20)}>
        {/* Fret lines */}
        {Array.from({ length: fretCount + 1 }).map((_, i) => (
          <line
            key={`fret-${i}`}
            x1={startX - 10 * scale}
            y1={startY + i * fretHeight}
            x2={startX + stringSpacing * (stringCount - 1) + 10 * scale}
            y2={startY + i * fretHeight}
            stroke={i === 0 ? '#333' : '#999'}
            strokeWidth={i === 0 ? 4 * scale : 2 * scale}
          />
        ))}

        {/* Strings */}
        {Array.from({ length: stringCount }).map((_, i) => (
          <g key={`string-${i}`}>
            <line
              x1={startX + i * stringSpacing}
              y1={startY}
              x2={startX + i * stringSpacing}
              y2={startY + fretHeight * fretCount}
              stroke="#666"
              strokeWidth={2 * scale}
            />
            {/* String name */}
            {!compact && (
              <text
                x={startX + i * stringSpacing}
                y={startY + fretHeight * fretCount + 20 * scale}
                textAnchor="middle"
                fontSize={14 * scale}
                fontWeight="bold"
                fill="#555"
              >
                {strings[i]}
              </text>
            )}
          </g>
        ))}

        {/* Capo indicator */}
        {capo > 0 && !compact && (
          <g>
            <rect
              x={startX - 15 * scale}
              y={startY + (capo - 1) * fretHeight - 15 * scale}
              width={stringSpacing * (stringCount - 1) + 30 * scale}
              height={25 * scale}
              fill="#ff9800"
              rx={5 * scale}
            />
            <text
              x={startX + stringSpacing * (stringCount - 1) / 2}
              y={startY + (capo - 1) * fretHeight}
              textAnchor="middle"
              fontSize={12 * scale}
              fontWeight="bold"
              fill="#fff"
            >
              Capo {capo}
            </text>
          </g>
        )}

        {/* Notes */}
        {frets.map((fret, stringIndex) => {
          const x = startX + stringIndex * stringSpacing
          const y = fret === 0
            ? startY - 15 * scale
            : startY + (fret - 0.5) * fretHeight

          if (fret === -1) {
            // Muted string (x)
            return (
              <g key={`note-${stringIndex}`}>
                <line x1={x - 6 * scale} y1={y - 6 * scale} x2={x + 6 * scale} y2={y + 6 * scale} stroke="#d32f2f" strokeWidth={3 * scale} />
                <line x1={x - 6 * scale} y1={y + 6 * scale} x2={x + 6 * scale} y2={y - 6 * scale} stroke="#d32f2f" strokeWidth={3 * scale} />
              </g>
            )
          }

          if (fret === 0) {
            // Open string (O)
            return (
              <circle
                key={`note-${stringIndex}`}
                cx={x}
                cy={y}
                r={8 * scale}
                fill="none"
                stroke="#4caf50"
                strokeWidth={3 * scale}
              />
            )
          }

          // Fretted note
          return (
            <circle
              key={`note-${stringIndex}`}
              cx={x}
              cy={y}
              r={dotRadius}
              fill="#e91e63"
            />
          )
        })}
      </svg>
    </div>
  )
}

export default UkuleleFretboard
