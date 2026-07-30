'use client'

import { useState } from 'react'
import { X, Guitar, Music2, Piano } from 'lucide-react'
import GuitarFretboard from './chord-diagrams/GuitarFretboard'
import UkuleleFretboard from './chord-diagrams/UkuleleFretboard'
import PianoKeyboard from './chord-diagrams/PianoKeyboard'
import { ChordData } from '@/lib/chordData'

type Instrument = 'gitar' | 'ukulele' | 'piano'

interface ChordDiagramModalProps {
  isOpen: boolean
  onClose: () => void
  chord: ChordData | null
}

export default function ChordDiagramModal({ isOpen, onClose, chord }: ChordDiagramModalProps) {
  const [activeInstrument, setActiveInstrument] = useState<Instrument>('gitar')

  if (!isOpen || !chord) return null

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4 z-50" onClick={onClose}>
      <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
        <div className="flex justify-between items-center p-6 border-b border-gray-200">
          <h2 className="text-2xl font-bold text-gray-900">Diagram Chord {chord.name}</h2>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700"
          >
            <X className="h-6 w-6" />
          </button>
        </div>
        
        <div className="p-6">
          {/* Icon/Tab Pilihan Instrumen */}
          <div className="flex justify-center gap-4 mb-6">
            <button
              onClick={() => setActiveInstrument('gitar')}
              className={`flex flex-col items-center gap-2 px-4 py-2 rounded-xl transition-all ${
                activeInstrument === 'gitar'
                  ? 'bg-orange-600 text-white shadow-lg'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              <Guitar className="h-6 w-6" />
              <span className="text-sm font-medium">Gitar</span>
            </button>
            
            <button
              onClick={() => setActiveInstrument('ukulele')}
              className={`flex flex-col items-center gap-2 px-4 py-2 rounded-xl transition-all ${
                activeInstrument === 'ukulele'
                  ? 'bg-teal-600 text-white shadow-lg'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              <Music2 className="h-6 w-6" />
              <span className="text-sm font-medium">Ukulele</span>
            </button>
            
            <button
              onClick={() => setActiveInstrument('piano')}
              className={`flex flex-col items-center gap-2 px-4 py-2 rounded-xl transition-all ${
                activeInstrument === 'piano'
                  ? 'bg-purple-600 text-white shadow-lg'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              <Piano className="h-6 w-6" />
              <span className="text-sm font-medium">Piano</span>
            </button>
          </div>

          {/* Tampilkan Diagram Berdasarkan Pilihan */}
          <div className="flex justify-center">
            <div className="w-full max-w-md">
              {activeInstrument === 'gitar' && (
                <div>
                  <h3 className="text-lg font-semibold text-gray-800 mb-3 text-center">Gitar</h3>
                  <GuitarFretboard chordName="" frets={chord.guitar} />
                </div>
              )}
              {activeInstrument === 'ukulele' && (
                <div>
                  <h3 className="text-lg font-semibold text-gray-800 mb-3 text-center">Ukulele</h3>
                  <UkuleleFretboard chordName="" frets={chord.ukulele} />
                </div>
              )}
              {activeInstrument === 'piano' && (
                <div>
                  <h3 className="text-lg font-semibold text-gray-800 mb-3 text-center">Piano</h3>
                  <PianoKeyboard chordName="" highlightedNotes={chord.piano} />
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
      </div>
  )
}
