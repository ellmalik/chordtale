'use client'

import React, { useState, useEffect, Suspense } from 'react'
import { useSearchParams } from 'next/navigation'
import GuitarFretboard from '@/components/chord-diagrams/GuitarFretboard'
import UkuleleFretboard from '@/components/chord-diagrams/UkuleleFretboard'
import PianoKeyboard from '@/components/chord-diagrams/PianoKeyboard'
import Link from 'next/link'
import { Guitar, Music2, Piano } from 'lucide-react'
import Breadcrumbs from '@/components/Breadcrumbs'

interface ChordData {
  name: string
  guitar: number[]
  ukulele: number[]
  piano: string[]
}

const chordLibrary: ChordData[] = [
  { name: 'C', guitar: [0, 2, 3, 2, 1, 0], ukulele: [0, 0, 0, 3], piano: ['C', 'E', 'G'] },
  { name: 'G', guitar: [3, 2, 0, 0, 0, 3], ukulele: [0, 2, 3, 2], piano: ['G', 'B', 'D'] },
  { name: 'D', guitar: [-1, -1, 0, 2, 3, 2], ukulele: [2, 2, 2, 0], piano: ['D', 'F#', 'A'] },
  { name: 'Em', guitar: [0, 2, 2, 0, 0, 0], ukulele: [0, 4, 3, 2], piano: ['E', 'G', 'B'] },
  { name: 'Am', guitar: [-1, 0, 2, 2, 1, 0], ukulele: [2, 0, 0, 0], piano: ['A', 'C', 'E'] },
  { name: 'F', guitar: [1, 3, 3, 2, 1, 1], ukulele: [2, 0, 1, 0], piano: ['F', 'A', 'C'] },
]

const getInstrumentInfo = (instrument: string | null) => {
  switch (instrument) {
    case 'gitar':
      return {
        title: 'Kunci Gitar',
        desc: 'Belajar kunci gitar dengan diagram yang mudah dipahami untuk pemula.',
        color: 'from-orange-500 to-red-700'
      }
    case 'ukulele':
      return {
        title: 'Kunci Ukulele',
        desc: 'Belajar kunci ukulele dengan mudah dan menyenangkan.',
        color: 'from-teal-500 to-cyan-700'
      }
    case 'piano':
      return {
        title: 'Kunci Piano',
        desc: 'Pelajari dasar chord piano dengan keyboard yang jelas.',
        color: 'from-purple-500 to-indigo-700'
      }
    default:
      return null
  }
}

const allGuitarChords: ChordData[] = [
  { name: 'C', guitar: [0, 2, 3, 2, 1, 0], ukulele: [0, 0, 0, 3], piano: ['C', 'E', 'G'] },
  { name: 'D', guitar: [-1, -1, 0, 2, 3, 2], ukulele: [2, 2, 2, 0], piano: ['D', 'F#', 'A'] },
  { name: 'E', guitar: [0, 2, 2, 1, 0, 0], ukulele: [0, 4, 3, 2], piano: ['E', 'G#', 'B'] },
  { name: 'F', guitar: [1, 3, 3, 2, 1, 1], ukulele: [2, 0, 1, 0], piano: ['F', 'A', 'C'] },
  { name: 'G', guitar: [3, 2, 0, 0, 0, 3], ukulele: [0, 2, 3, 2], piano: ['G', 'B', 'D'] },
  { name: 'A', guitar: [-1, 0, 2, 2, 2, 0], ukulele: [2, 1, 0, 0], piano: ['A', 'C#', 'E'] },
  { name: 'B', guitar: [-1, -1, 2, 4, 3, 2], ukulele: [4, 3, 2, 2], piano: ['B', 'D#', 'F#'] },
  { name: 'Am', guitar: [-1, 0, 2, 2, 1, 0], ukulele: [2, 0, 0, 0], piano: ['A', 'C', 'E'] },
  { name: 'Dm', guitar: [-1, -1, 0, 2, 3, 1], ukulele: [2, 2, 1, 0], piano: ['D', 'F', 'A'] },
  { name: 'Em', guitar: [0, 2, 2, 0, 0, 0], ukulele: [0, 4, 3, 2], piano: ['E', 'G', 'B'] },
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
]

const allUkuleleChords: ChordData[] = [
  { name: 'C', guitar: [0, 2, 3, 2, 1, 0], ukulele: [0, 0, 0, 3], piano: ['C', 'E', 'G'] },
  { name: 'D', guitar: [-1, -1, 0, 2, 3, 2], ukulele: [2, 2, 2, 0], piano: ['D', 'F#', 'A'] },
  { name: 'E', guitar: [0, 2, 2, 1, 0, 0], ukulele: [0, 4, 3, 2], piano: ['E', 'G#', 'B'] },
  { name: 'F', guitar: [1, 3, 3, 2, 1, 1], ukulele: [2, 0, 1, 0], piano: ['F', 'A', 'C'] },
  { name: 'G', guitar: [3, 2, 0, 0, 0, 3], ukulele: [0, 2, 3, 2], piano: ['G', 'B', 'D'] },
  { name: 'A', guitar: [-1, 0, 2, 2, 2, 0], ukulele: [2, 1, 0, 0], piano: ['A', 'C#', 'E'] },
  { name: 'B', guitar: [-1, -1, 2, 4, 3, 2], ukulele: [4, 3, 2, 2], piano: ['B', 'D#', 'F#'] },
  { name: 'Am', guitar: [-1, 0, 2, 2, 1, 0], ukulele: [2, 0, 0, 0], piano: ['A', 'C', 'E'] },
  { name: 'Dm', guitar: [-1, -1, 0, 2, 3, 1], ukulele: [2, 2, 1, 0], piano: ['D', 'F', 'A'] },
  { name: 'Em', guitar: [0, 2, 2, 0, 0, 0], ukulele: [0, 4, 3, 2], piano: ['E', 'G', 'B'] },
  { name: 'Bm', guitar: [-1, -1, 2, 4, 2, 2], ukulele: [4, 2, 2, 2], piano: ['B', 'D', 'F#'] },
  { name: 'C7', guitar: [0, 2, 0, 1, 0, 0], ukulele: [0, 0, 0, 1], piano: ['C', 'E', 'G', 'Bb'] },
  { name: 'G7', guitar: [3, 2, 3, 0, 0, 0], ukulele: [0, 2, 1, 2], piano: ['G', 'B', 'D', 'F'] },
  { name: 'D7', guitar: [-1, -1, 0, 2, 1, 2], ukulele: [2, 2, 2, 3], piano: ['D', 'F#', 'A', 'C'] },
  { name: 'A7', guitar: [-1, 0, 2, 0, 2, 0], ukulele: [0, 1, 0, 0], piano: ['A', 'C#', 'E', 'G'] },
  { name: 'E7', guitar: [0, 2, 0, 1, 0, 0], ukulele: [1, 0, 2, 0], piano: ['E', 'G#', 'B', 'D'] },
  { name: 'Cmaj7', guitar: [-1, 3, 2, 0, 0, 0], ukulele: [0, 0, 0, 2], piano: ['C', 'E', 'G', 'B'] },
  { name: 'Dmaj7', guitar: [-1, -1, 0, 2, 2, 2], ukulele: [2, 2, 2, 2], piano: ['D', 'F#', 'A', 'C#'] },
  { name: 'Fmaj7', guitar: [1, 3, 3, 2, 1, 0], ukulele: [2, 0, 1, 0], piano: ['F', 'A', 'C', 'E'] },
  { name: 'Gmaj7', guitar: [3, 2, 0, 0, 0, 2], ukulele: [0, 2, 2, 2], piano: ['G', 'B', 'D', 'F#'] },
  { name: 'Amaj7', guitar: [-1, 0, 2, 1, 2, 0], ukulele: [2, 1, 1, 0], piano: ['A', 'C#', 'E', 'G#'] },
  { name: 'Emaj7', guitar: [0, 2, 1, 1, 0, 0], ukulele: [1, 3, 2, 4], piano: ['E', 'G#', 'B', 'D#'] },
]

const allPianoChords: ChordData[] = [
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
  { name: 'C7', guitar: [0, 2, 0, 1, 0, 0], ukulele: [0, 0, 0, 1], piano: ['C', 'E', 'G', 'Bb'] },
  { name: 'D7', guitar: [-1, -1, 0, 2, 1, 2], ukulele: [2, 2, 2, 3], piano: ['D', 'F#', 'A', 'C'] },
  { name: 'E7', guitar: [0, 2, 0, 1, 0, 0], ukulele: [1, 0, 2, 0], piano: ['E', 'G#', 'B', 'D'] },
  { name: 'F7', guitar: [1, 3, 1, 2, 1, 1], ukulele: [2, 3, 1, 3], piano: ['F', 'A', 'C', 'Eb'] },
  { name: 'G7', guitar: [3, 2, 3, 0, 0, 0], ukulele: [0, 2, 1, 2], piano: ['G', 'B', 'D', 'F'] },
  { name: 'A7', guitar: [-1, 0, 2, 0, 2, 0], ukulele: [0, 1, 0, 0], piano: ['A', 'C#', 'E', 'G'] },
  { name: 'B7', guitar: [-1, -1, 2, 1, 2, 0], ukulele: [2, 1, 2, 0], piano: ['B', 'D#', 'F#', 'A'] },
  { name: 'Cmaj7', guitar: [-1, 3, 2, 0, 0, 0], ukulele: [0, 0, 0, 2], piano: ['C', 'E', 'G', 'B'] },
  { name: 'Dmaj7', guitar: [-1, -1, 0, 2, 2, 2], ukulele: [2, 2, 2, 2], piano: ['D', 'F#', 'A', 'C#'] },
  { name: 'Fmaj7', guitar: [1, 3, 3, 2, 1, 0], ukulele: [2, 0, 1, 0], piano: ['F', 'A', 'C', 'E'] },
  { name: 'Gmaj7', guitar: [3, 2, 0, 0, 0, 2], ukulele: [0, 2, 2, 2], piano: ['G', 'B', 'D', 'F#'] },
  { name: 'Amaj7', guitar: [-1, 0, 2, 1, 2, 0], ukulele: [2, 1, 1, 0], piano: ['A', 'C#', 'E', 'G#'] },
  { name: 'Bmaj7', guitar: [-1, -1, 2, 4, 3, 4], ukulele: [4, 3, 2, 4], piano: ['B', 'D#', 'F#', 'A#'] },
]

const getDisplayChords = (instrumentParam: string | null) => {
  switch (instrumentParam) {
    case 'gitar': return allGuitarChords
    case 'ukulele': return allUkuleleChords
    case 'piano': return allPianoChords
    default: return chordLibrary
  }
}

function ChordDiagramsContent() {
  const searchParams = useSearchParams()
  const instrumentParam = searchParams.get('instrument')
  const [selectedChord, setSelectedChord] = useState<ChordData>(chordLibrary[0])
  
  const instrumentInfo = getInstrumentInfo(instrumentParam)
  const showAll = !instrumentInfo
  const displayChords = getDisplayChords(instrumentParam)

  useEffect(() => {
    const chordsForInstrument = getDisplayChords(instrumentParam)
    if (chordsForInstrument.length > 0) {
      setSelectedChord(chordsForInstrument[0])
    }
  }, [instrumentParam])

  const handleSelectChord = (chord: ChordData) => {
    setSelectedChord(chord)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const renderIcon = () => {
    switch (instrumentParam) {
      case 'gitar': return <Guitar className="h-6 w-6 text-white" />
      case 'ukulele': return <Music2 className="h-6 w-6 text-white" />
      case 'piano': return <Piano className="h-6 w-6 text-white" />
      default: return null
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      {instrumentInfo ? (
        <section className={`bg-gradient-to-br ${instrumentInfo.color} py-10`}>
          <div className="container mx-auto px-4 text-center">
            <div className="flex items-center justify-center gap-3 mb-4">
              {renderIcon()}
              <h1 className="text-4xl font-bold text-white">{instrumentInfo.title}</h1>
            </div>
            <p className="text-white/80 mb-2">{instrumentInfo.desc}</p>
            <p className="text-white text-2xl font-bold">Kunci: {selectedChord.name}</p>
          </div>
        </section>
      ) : (
        <section className="py-10 container mx-auto px-4">
          <div className="text-center">
            <h1 className="text-4xl font-bold text-gray-900 mb-3">Diagram Chord Visual</h1>
            <p className="text-gray-600 text-lg mb-2">Pilih chord untuk melihat diagram visual pada gitar, ukulele, dan piano</p>
            <p className="text-teal-600 text-2xl font-bold">Kunci: {selectedChord.name}</p>
          </div>
        </section>
      )}

      <div className="container mx-auto px-4 py-6">
        <div className="flex flex-wrap justify-center gap-3 mb-8">
          <Link href="/chord-diagrams?instrument=gitar" className={`px-4 py-2 rounded-xl font-medium transition-all ${instrumentParam === 'gitar' ? 'bg-orange-600 text-white shadow-md' : 'bg-white text-gray-700 border border-gray-200 hover:border-orange-300'}`}>
            Gitar
          </Link>
          <Link href="/chord-diagrams?instrument=ukulele" className={`px-4 py-2 rounded-xl font-medium transition-all ${instrumentParam === 'ukulele' ? 'bg-teal-600 text-white shadow-md' : 'bg-white text-gray-700 border border-gray-200 hover:border-teal-300'}`}>
            Ukulele
          </Link>
          <Link href="/chord-diagrams?instrument=piano" className={`px-4 py-2 rounded-xl font-medium transition-all ${instrumentParam === 'piano' ? 'bg-purple-600 text-white shadow-md' : 'bg-white text-gray-700 border border-gray-200 hover:border-purple-300'}`}>
            Piano
          </Link>
          <Link href="/chord-diagrams" className={`px-4 py-2 rounded-xl font-medium transition-all ${showAll ? 'bg-teal-600 text-white shadow-md' : 'bg-white text-gray-700 border border-gray-200 hover:border-teal-300'}`}>
            Semua Instrumen
          </Link>
        </div>

        <div className="flex flex-wrap justify-center gap-3 mb-10">
          {displayChords.map((chord) => (
            <button
              key={chord.name}
              onClick={() => handleSelectChord(chord)}
              className={`px-6 py-3 rounded-xl font-semibold transition-all ${
                selectedChord.name === chord.name
                  ? (instrumentParam === 'gitar' ? 'bg-orange-600 text-white' :
                     instrumentParam === 'ukulele' ? 'bg-teal-600 text-white' :
                     instrumentParam === 'piano' ? 'bg-purple-600 text-white' :
                     'bg-teal-600 text-white') + ' shadow-lg transform scale-105'
                  : 'bg-white text-gray-700 border border-gray-200 hover:bg-gray-50 hover:border-teal-300'
              }`}
            >
              {chord.name}
            </button>
          ))}
        </div>

        {showAll ? (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <GuitarFretboard
              chordName={selectedChord.name}
              frets={selectedChord.guitar}
            />
            <UkuleleFretboard
              chordName={selectedChord.name}
              frets={selectedChord.ukulele}
            />
            <PianoKeyboard
              chordName={selectedChord.name}
              highlightedNotes={selectedChord.piano}
            />
          </div>
        ) : (
          <div className="flex justify-center">
            <div className="w-full max-w-md">
              {instrumentParam === 'gitar' && (
                <GuitarFretboard chordName={selectedChord.name} frets={selectedChord.guitar} />
              )}
              {instrumentParam === 'ukulele' && (
                <UkuleleFretboard chordName={selectedChord.name} frets={selectedChord.ukulele} />
              )}
              {instrumentParam === 'piano' && (
                <PianoKeyboard chordName={selectedChord.name} highlightedNotes={selectedChord.piano} />
              )}
            </div>
          </div>
        )}

        {instrumentInfo && (
          <div className="mt-12">
            <h2 className="text-2xl font-bold text-gray-900 mb-6 text-center">Semua Kunci {instrumentInfo.title.split(' ')[1]}</h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
              {displayChords.map((chord) => (
                <div key={chord.name} onClick={() => handleSelectChord(chord)} className="bg-white p-4 rounded-xl border border-gray-200 hover:border-gray-300 cursor-pointer transition-all hover:shadow-sm">
                  {instrumentParam === 'gitar' && <GuitarFretboard chordName="" frets={chord.guitar} compact />}
                  {instrumentParam === 'ukulele' && <UkuleleFretboard chordName="" frets={chord.ukulele} compact />}
                  {instrumentParam === 'piano' && <PianoKeyboard chordName="" highlightedNotes={chord.piano} compact />}
                  <p className="text-center font-semibold text-gray-800 mt-2">{chord.name}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="mt-10 bg-white p-6 rounded-2xl border border-gray-200">
          <h2 className="text-xl font-bold text-gray-800 mb-4">
            Cara Membaca Diagram
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div>
              <h3 className="font-semibold text-teal-700 mb-2">Gitar & Ukulele</h3>
              <ul className="space-y-1 text-gray-600">
                <li><span className="inline-block w-3 h-3 rounded-full bg-green-500 mr-2"></span>Lingkaran hijau = nada terbuka</li>
                <li><span className="inline-block w-3 h-3 rounded-full bg-blue-600 mr-2"></span>Lingkaran biru/ungu = nada yang ditekan</li>
                <li><span className="text-red-600 mr-2 font-bold">X</span>Tanda X = senar yang tidak dimainkan</li>
              </ul>
            </div>
            <div>
              <h3 className="font-semibold text-teal-700 mb-2">Piano</h3>
              <ul className="space-y-1 text-gray-600">
                <li><span className="inline-block w-6 h-4 bg-blue-500 rounded mr-2"></span>Tanda biru = nada yang dimainkan</li>
                <li>Putih = nada natural</li>
                <li>Hitam = nada kres/mol</li>
              </ul>
            </div>
            <div>
              <h3 className="font-semibold text-teal-700 mb-2">Tips</h3>
              <ul className="space-y-1 text-gray-600">
                <li>Mulai dengan chord dasar C, G, D</li>
                <li>Latih perpindahan antar chord</li>
                <li>Gunakan metronom untuk latihan ritme</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default function ChordDiagramsPage() {
  return (
    <>
      <div className="container mx-auto px-4 pt-6">
        <Breadcrumbs items={[{ label: 'Diagram Chord', href: '/chord-diagrams' }]} />
      </div>
      <Suspense fallback={<div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-purple-50 flex items-center justify-center"><div className="text-2xl text-gray-600">Loading...</div></div>}>
        <ChordDiagramsContent />
      </Suspense>
    </>
  )
}
