'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { FileText, FileJson, Upload, Download } from 'lucide-react'

interface ParsedChord {
  title: string
  artist: string
  genre?: string
  content: string
  originalKey?: string
  capo?: number
  difficulty?: string
}

export default function ImportChordsPage() {
  const router = useRouter()
  const [activeTab, setActiveTab] = useState<'txt' | 'json'>('txt')
  const [content, setContent] = useState('')
  const [parsedChords, setParsedChords] = useState<ParsedChord[]>([])
  const [parseError, setParseError] = useState<string | null>(null)
  const [rawCount, setRawCount] = useState(0)
  const [publishOption, setPublishOption] = useState<'draft' | 'publish' | 'schedule'>('draft')
  const [scheduledAt, setScheduledAt] = useState('')
  const [isImporting, setIsImporting] = useState(false)

  // Function to parse TXT format
  const parseTXT = (text: string): ParsedChord[] => {
    const chords: ParsedChord[] = []
    const blocks = text.split(/={40,}/).filter(block => block.trim())
    
    for (let i = 0; i < blocks.length; i++) {
      const block = blocks[i].trim()
      if (!block) continue
      
      let title = ''
      let artist = ''
      let genre = ''
      let content = ''
      
      const lines = block.split('\n').filter(line => line.trim())
      let contentStartIndex = 0
      
      for (let j = 0; j < lines.length; j++) {
        const line = lines[j].trim()
        if (line.toLowerCase().startsWith('judul:')) {
          title = line.substring(6).trim()
          contentStartIndex = j + 1
        } else if (line.toLowerCase().startsWith('artis:')) {
          artist = line.substring(6).trim()
          contentStartIndex = j + 1
        } else if (line.toLowerCase().startsWith('genre:')) {
          genre = line.substring(6).trim()
          contentStartIndex = j + 1
        }
      }
      
      if (!title && artist) {
        const firstLine = lines[0]
        const match = firstLine.match(/(.+?)\s*-\s*(.+)/)
        if (match) {
          artist = match[1].trim()
          title = match[2].trim()
          contentStartIndex = 1
        }
      }
      
      content = lines.slice(contentStartIndex).join('\n')
      
      if (title && artist && content) {
        chords.push({ title, artist, genre, content })
      }
    }
    
    return chords
  }

  // Function to parse JSON format — fleksibel: dukung array, objek pembungkus,
  // field bahasa Indonesia (judul/artis/isi), dan variasi key konten.
  const parseJSON = (text: string): { chords: ParsedChord[]; error: string | null; raw: number } => {
    let data: any
    try {
      data = JSON.parse(text)
    } catch (e) {
      return { chords: [], error: `JSON tidak valid: ${(e as Error).message}`, raw: 0 }
    }

    // Kalau root berupa objek, cari array di key yang umum
    if (data && !Array.isArray(data) && typeof data === 'object') {
      const containerKeys = ['chords', 'data', 'songs', 'items', 'results', 'lagu', 'daftar', 'koleksi', 'chord_koleksi']
      for (const key of containerKeys) {
        if (Array.isArray(data[key])) {
          data = data[key]
          break
        }
      }
    }

    if (!Array.isArray(data)) {
      return { chords: [], error: 'JSON harus berupa array (atau objek berisi array, mis. { "chords": [...] })', raw: 0 }
    }

    const raw = data.length
    const chords = data
      .map((item: any): ParsedChord | null => {
        if (item === null || typeof item !== 'object') return null

        const get = (...keys: string[]): any => {
          for (const k of keys) {
            if (item[k] !== undefined && item[k] !== null && item[k] !== '') return item[k]
          }
          return undefined
        }

        let content = get('content', 'chordContent', 'chord', 'isi', 'lirik', 'lyrics', 'text', 'konten', 'chords')
        if (Array.isArray(content)) content = content.join('\n')

        const title = get('title', 'judul', 'nama', 'name') || ''
        const artist = get('artist', 'artis', 'penyanyi', 'band', 'singer') || ''
        const genre = get('genre', 'genres') || ''
        const originalKey = get('originalKey', 'key', 'kunci', 'nadaDasar', 'nada') || ''
        const capoRaw = get('capo')
        const difficulty = get('difficulty', 'tingkatKesulitan', 'level') || ''

        if (!title || !artist || !content) return null

        return {
          title: String(title),
          artist: String(artist),
          genre: genre ? String(genre) : undefined,
          content: String(content),
          originalKey: originalKey ? String(originalKey) : undefined,
          capo: capoRaw !== undefined && capoRaw !== null && capoRaw !== '' ? parseInt(String(capoRaw), 10) : undefined,
          difficulty: difficulty ? String(difficulty) : undefined,
        }
      })
      .filter((c): c is ParsedChord => c !== null)

    if (chords.length === 0) {
      return {
        chords: [],
        error: `0 dari ${raw} item valid. Pastikan tiap item punya field judul/lagu + artis + isi chord (mis. title/judul, artist/artis, content/isi/lirik).`,
        raw,
      }
    }
    return { chords, error: null, raw }
  }

  // Handle content change and parse
  const handleContentChange = (text: string) => {
    setContent(text)
    if (activeTab === 'txt') {
      setParsedChords(parseTXT(text))
      setParseError(null)
      setRawCount(0)
    } else {
      const { chords, error, raw } = parseJSON(text)
      setParsedChords(chords)
      setParseError(error)
      setRawCount(raw)
    }
  }

  // Handle file upload
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    
    const reader = new FileReader()
    reader.onload = (event) => {
      const text = event.target?.result as string
      handleContentChange(text)
    }
    reader.readAsText(file)
  }

  // Load example
  const loadExample = () => {
    if (activeTab === 'txt') {
      handleContentChange(`============================================
Judul: Haruskah Ku Mati
Artis: Ada Band
Genre: Pop
============================================
[Intro]
Am  G  F  E
[Verse 1]
Am        G
Haruskah ku mati untukmu
F         E
Hanya untuk buktikan cintaku`)
    } else {
      handleContentChange(`[
  {
    "title": "Haruskah Ku Mati",
    "artist": "Ada Band",
    "genre": "Pop",
    "content": "[Intro]\\nAm  G  F  E\\n[Verse 1]\\nAm        G\\nHaruskah ku mati untukmu"
  }
]`)
    }
  }

  // Handle import
  const handleImport = async () => {
    if (parsedChords.length === 0) return
    if (publishOption === 'schedule' && !scheduledAt) {
      alert('Silakan pilih waktu publikasi!')
      return
    }
    
    setIsImporting(true)
    try {
      const response = await fetch('/api/chords/import', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          chords: parsedChords,
          publishOption,
          scheduledAt: publishOption === 'schedule' ? scheduledAt : null
        })
      })
      
      if (response.ok) {
        router.push('/dashboard/chords')
      } else {
        const errorData = await response.json()
        alert(`Gagal mengimpor chord: ${errorData.error}${errorData.details ? ` (${errorData.details})` : ''}`)
      }
    } catch (error) {
      console.error(error)
      alert('Terjadi kesalahan')
    } finally {
      setIsImporting(false)
    }
  }

  const validCount = parsedChords.length
  const totalDetected = parsedChords.length

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Import Chord</h1>
        <p className="text-gray-600 mt-1">Unggah banyak chord sekaligus dalam format TXT atau JSON.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column */}
        <div className="lg:col-span-2 space-y-6">
          {/* Tabs */}
          <div className="bg-white rounded-2xl border border-gray-200 inline-flex p-1">
            <button 
              onClick={() => {
                setActiveTab('txt')
                handleContentChange(content)
              }}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl font-medium transition-all ${
                activeTab === 'txt' 
                  ? 'bg-gradient-to-r from-teal-700 to-teal-800 text-white shadow-md' 
                  : 'text-gray-600 hover:bg-gray-50'
              }`}
            >
              <FileText className="h-5 w-5" />
              TXT
            </button>
            <button 
              onClick={() => {
                setActiveTab('json')
                handleContentChange(content)
              }}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl font-medium transition-all ${
                activeTab === 'json' 
                  ? 'bg-gradient-to-r from-teal-700 to-teal-800 text-white shadow-md' 
                  : 'text-gray-600 hover:bg-gray-50'
              }`}
            >
              <FileJson className="h-5 w-5" />
              JSON
            </button>
          </div>

          {/* Format Info */}
          <div className="bg-white p-6 rounded-3xl border border-gray-200 shadow-sm">
            <h3 className="text-lg font-semibold text-gray-900 mb-3">
              {activeTab === 'txt' ? 'Format TXT' : 'Format JSON'}
            </h3>

            {activeTab === 'txt' ? (
              <div className="space-y-3">
                <p className="text-gray-600">
                  Dua format didukung: <strong>Block</strong> (baris ==== mengapit Judul:, Artis:, Genre:) atau <strong>Inline</strong>.
                </p>
                <div className="bg-gray-50 p-4 rounded-xl font-mono text-sm text-gray-700 max-h-64 overflow-y-auto border border-dashed border-gray-300">
                  <p>============================================</p>
                  <p>Judul: Haruskah Ku Mati</p>
                  <p>Artis: Ada Band</p>
                  <p>Genre: Pop</p>
                  <p>============================================</p>
                  <p>[Intro]</p>
                  <p>Am  G  F  E</p>
                  <p>[Verse]</p>
                  <p>...</p>
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                <p className="text-gray-600">Format JSON array.</p>
                <div className="bg-gray-50 p-4 rounded-xl font-mono text-sm text-gray-700 max-h-64 overflow-y-auto border border-dashed border-gray-300">
                  <p>[</p>
                  <p>  {"{"}</p>
                  <p>    "title": "Haruskah Ku Mati",</p>
                  <p>    "artist": "Ada Band",</p>
                  <p>    "genre": "Pop",</p>
                  <p>    "content": "[Intro]\\nAm  G  F  E"</p>
                  <p>  {"}"}</p>
                  <p>]</p>
                </div>
              </div>
            )}
          </div>

          {/* Content Input */}
          <div className="bg-white p-6 rounded-3xl border border-gray-200 shadow-sm">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-lg font-semibold text-gray-900">Konten</h3>
              <div className="flex gap-2">
                <label htmlFor="chord-file-upload" className="flex items-center gap-2 px-4 py-2 border border-gray-200 rounded-xl font-medium text-gray-700 hover:bg-gray-50 transition-colors cursor-pointer">
                  <Upload className="h-4 w-4" />
                  Unggah file
                </label>
                <input
                  id="chord-file-upload"
                  type="file"
                  accept={activeTab === 'txt' ? '.txt' : '.json'}
                  className="hidden"
                  onChange={handleFileUpload}
                />
                <button 
                  onClick={loadExample}
                  className="px-4 py-2 text-gray-600 font-medium hover:text-gray-800"
                >
                  Muat contoh
                </button>
              </div>
            </div>
            <textarea
              value={content}
              onChange={(e) => handleContentChange(e.target.value)}
              placeholder={activeTab === 'txt' 
                ? "============================================\nArtist - Title\n============================================\n..." 
                : "[]"
              }
              className="w-full h-64 bg-gray-50 border border-dashed border-gray-300 rounded-xl p-4 font-mono text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
            />
          </div>

          {/* Preview */}
          {parseError && (
            <div className="bg-red-50 border border-red-200 rounded-2xl p-4 text-sm text-red-700">
              <strong>File tidak terbaca:</strong> {parseError}
            </div>
          )}
          {parsedChords.length > 0 && (
            <div className="bg-white p-6 rounded-3xl border border-gray-200 shadow-sm">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Preview ({parsedChords.length} lagu)</h3>
              <div className="space-y-3 max-h-96 overflow-y-auto">
                {parsedChords.map((chord, index) => (
                  <div key={index} className="p-4 bg-gray-50 rounded-xl border border-gray-200">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-medium text-gray-900">{chord.title}</p>
                        <p className="text-sm text-gray-600">{chord.artist} {chord.genre ? `• ${chord.genre}` : ''}</p>
                      </div>
                      <span className="px-2 py-1 bg-green-100 text-green-800 text-xs font-medium rounded-full">Valid</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right Column */}
        <div className="space-y-6">
          {/* Summary */}
          <div className="bg-white p-6 rounded-3xl border border-gray-200 shadow-sm">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Ringkasan</h3>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-gray-600">Terdeteksi</span>
                <span className="font-bold text-lg">{rawCount || totalDetected}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-green-600 font-medium">Valid</span>
                <span className="font-bold text-lg text-green-600">{validCount}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-red-600 font-medium">Bermasalah</span>
                <span className="font-bold text-lg text-red-600">0</span>
              </div>
            </div>
          </div>

          {/* Publish Options */}
          <div className="bg-white p-6 rounded-3xl border border-gray-200 shadow-sm">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Opsi Publikasi</h3>
            <div className="space-y-3">
              <label className="flex items-center gap-3 cursor-pointer">
                <input 
                  type="radio" 
                  name="publish" 
                  value="draft" 
                  checked={publishOption === 'draft'}
                  onChange={() => setPublishOption('draft')}
                  className="h-4 w-4 accent-teal-600" 
                />
                <span className="text-gray-700">Simpan sebagai Draft</span>
              </label>
              <label className="flex items-center gap-3 cursor-pointer">
                <input 
                  type="radio" 
                  name="publish" 
                  value="publish" 
                  checked={publishOption === 'publish'}
                  onChange={() => setPublishOption('publish')}
                  className="h-4 w-4 accent-teal-600" 
                />
                <span className="text-gray-700">Langsung Publikasikan</span>
              </label>
              <div className="space-y-2">
                <label className="flex items-center gap-3 cursor-pointer">
                  <input 
                    type="radio" 
                    name="publish" 
                    value="schedule" 
                    checked={publishOption === 'schedule'}
                    onChange={() => setPublishOption('schedule')}
                    className="h-4 w-4 accent-teal-600" 
                  />
                  <span className="text-gray-700">Jadwalkan Publikasi</span>
                </label>
                {publishOption === 'schedule' && (
                  <input
                    type="datetime-local"
                    value={scheduledAt}
                    onChange={(e) => setScheduledAt(e.target.value)}
                    className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500"
                  />
                )}
              </div>
            </div>
          </div>

          {/* Import Button */}
          <button 
            onClick={handleImport}
            disabled={parsedChords.length === 0 || isImporting}
            className={`w-full py-3 rounded-xl font-medium transition-colors ${
              parsedChords.length > 0 && !isImporting
                ? 'bg-teal-700 hover:bg-teal-800 text-white' 
                : 'bg-teal-700/50 text-white cursor-not-allowed'
            }`}
          >
            {isImporting ? 'Mengimpor...' : `Impor ${parsedChords.length} lagu`}
          </button>
        </div>
      </div>
    </div>
  )
}
