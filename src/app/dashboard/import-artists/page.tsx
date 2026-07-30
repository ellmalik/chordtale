'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { FileText, FileJson, FileSpreadsheet, Upload, Download } from 'lucide-react'
import * as XLSX from 'xlsx'

interface ParsedArtist {
  name: string
  country?: string
  genre?: string
  image?: string
  bio?: string
}

export default function ImportArtistsPage() {
  const router = useRouter()
  const [activeTab, setActiveTab] = useState<'txt' | 'json' | 'xlsx'>('xlsx')
  const [content, setContent] = useState('')
  const [parsedArtists, setParsedArtists] = useState<ParsedArtist[]>([])
  const [isImporting, setIsImporting] = useState(false)

  // Parse TXT format
  const parseTXT = (text: string): ParsedArtist[] => {
    return text.split('\n')
      .map(line => line.trim())
      .filter(line => line.length > 0)
      .map(name => ({ name }))
  }

  // Parse JSON format
  const parseJSON = (text: string): ParsedArtist[] => {
    try {
      const data = JSON.parse(text)
      if (Array.isArray(data)) {
        return data.map(item => ({
          name: item.name || '',
          country: item.country || '',
          genre: item.genre || '',
          image: item.image || item.image_url || '',
          bio: item.bio || ''
        })).filter(item => item.name)
      }
      return []
    } catch {
      return []
    }
  }

  // Parse XLSX format
  const parseXLSX = (file: File): Promise<ParsedArtist[]> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader()
      reader.onload = (e) => {
        try {
          const data = new Uint8Array(e.target?.result as ArrayBuffer)
          const workbook = XLSX.read(data, { type: 'array' })
          const firstSheetName = workbook.SheetNames[0]
          const worksheet = workbook.Sheets[firstSheetName]
          const jsonData = XLSX.utils.sheet_to_json(worksheet)
          
          const artists: ParsedArtist[] = jsonData.map((item: any) => ({
            name: item.name || item.Name || item.nama || '',
            country: item.country || item.Country || item.negara || '',
            genre: item.genre || item.Genre || '',
            image: item.image || item.Image || item.image_url || '',
            bio: item.bio || item.Bio || item.deskripsi || ''
          })).filter((a: ParsedArtist) => a.name)
          
          resolve(artists)
        } catch (err) {
          reject(err)
        }
      }
      reader.onerror = reject
      reader.readAsArrayBuffer(file)
    })
  }

  // Handle file upload
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    if (activeTab === 'xlsx') {
      try {
        const artists = await parseXLSX(file)
        setParsedArtists(artists)
      } catch (error) {
        console.error(error)
        alert('Gagal membaca file XLSX')
      }
    } else {
      const reader = new FileReader()
      reader.onload = (event) => {
        const text = event.target?.result as string
        setContent(text)
        if (activeTab === 'txt') {
          setParsedArtists(parseTXT(text))
        } else {
          setParsedArtists(parseJSON(text))
        }
      }
      reader.readAsText(file)
    }
  }

  // Handle content change
  const handleContentChange = (text: string) => {
    setContent(text)
    if (activeTab === 'txt') {
      setParsedArtists(parseTXT(text))
    } else {
      setParsedArtists(parseJSON(text))
    }
  }

  // Load example
  const loadExample = () => {
    if (activeTab === 'txt') {
      handleContentChange('Ada Band\nSheila on 7\nDewa 19')
    } else {
      handleContentChange(`[
  {"name": "Ada Band", "country": "Indonesia"},
  {"name": "Sheila on 7", "country": "Indonesia"}
]`)
    }
  }

  // Handle import
  const handleImport = async () => {
    if (parsedArtists.length === 0) return
    
    setIsImporting(true)
    try {
      const response = await fetch('/api/artists/import', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ artists: parsedArtists })
      })
      
      if (response.ok) {
        router.push('/dashboard/artists')
      } else {
        const errorData = await response.json()
        alert(`Gagal mengimpor artis: ${errorData.error}${errorData.details ? ` (${errorData.details})` : ''}`)
      }
    } catch (error) {
      console.error(error)
      alert('Terjadi kesalahan')
    } finally {
      setIsImporting(false)
    }
  }

  const validCount = parsedArtists.length
  const totalDetected = parsedArtists.length

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Import Artis</h1>
        <p className="text-gray-600 mt-1">Unggah banyak artis sekaligus dalam format TXT, JSON, atau XLSX.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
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
            <button 
              onClick={() => {
                setActiveTab('xlsx')
                setParsedArtists([])
              }}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl font-medium transition-all ${
                activeTab === 'xlsx' 
                  ? 'bg-gradient-to-r from-teal-700 to-teal-800 text-white shadow-md' 
                  : 'text-gray-600 hover:bg-gray-50'
              }`}
            >
              <FileSpreadsheet className="h-5 w-5" />
              XLSX
            </button>
          </div>

          {/* Format Info */}
          <div className="bg-white p-6 rounded-3xl border border-gray-200 shadow-sm">
            <h3 className="text-lg font-semibold text-gray-900 mb-3">
              Format {activeTab === 'xlsx' ? 'XLSX' : activeTab === 'json' ? 'JSON' : 'TXT'}
            </h3>
            {activeTab === 'xlsx' ? (
              <div className="space-y-3">
                <p className="text-gray-600">
                  Unggah file Excel (.xlsx / .xls). Baris pertama adalah header kolom. Kolom yang didukung: <code className="bg-gray-100 px-1.5 py-0.5 rounded">name</code> (wajib), country, genre, image_url, bio.
                </p>
              </div>
            ) : activeTab === 'json' ? (
              <div className="space-y-3">
                <p className="text-gray-600">Format JSON array.</p>
                <div className="bg-gray-50 p-4 rounded-xl font-mono text-sm text-gray-700 max-h-64 overflow-y-auto border border-dashed border-gray-300">
                  <p>[</p>
                  <p>  {"{"}</p>
                  <p>    "name": "Ada Band",</p>
                  <p>    "country": "Indonesia"</p>
                  <p>  {"}"}</p>
                  <p>]</p>
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                <p className="text-gray-600">Satu artis per baris.</p>
                <div className="bg-gray-50 p-4 rounded-xl font-mono text-sm text-gray-700 border border-dashed border-gray-300">
                  <p>Ada Band</p>
                  <p>Sheila on 7</p>
                  <p>Dewa 19</p>
                </div>
              </div>
            )}
          </div>

          {/* File Input / Content Input */}
          <div className="bg-white p-6 rounded-3xl border border-gray-200 shadow-sm">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-lg font-semibold text-gray-900">
                {activeTab === 'xlsx' ? 'File XLSX' : 'Konten'}
              </h3>
              <div className="flex gap-2">
                <label htmlFor="artist-file-upload" className="flex items-center gap-2 px-4 py-2 border border-gray-200 rounded-xl font-medium text-gray-700 hover:bg-gray-50 transition-colors cursor-pointer">
                  <Upload className="h-4 w-4" />
                  Unggah file
                </label>
                <input
                  id="artist-file-upload"
                  type="file"
                  accept={
                    activeTab === 'xlsx' 
                      ? '.xlsx,.xls' 
                      : activeTab === 'txt' 
                        ? '.txt' 
                        : '.json'
                  }
                  className="hidden"
                  onChange={handleFileUpload}
                />
                {activeTab !== 'xlsx' && (
                  <button 
                    onClick={loadExample}
                    className="px-4 py-2 text-gray-600 font-medium hover:text-gray-800"
                  >
                    Muat contoh
                  </button>
                )}
              </div>
            </div>
            
            {activeTab === 'xlsx' ? (
              <div className="flex items-center justify-center p-10 border-2 border-dashed border-gray-200 rounded-2xl bg-gray-50">
                <p className="text-gray-500">
                  {parsedArtists.length > 0 
                    ? `${parsedArtists.length} artis terdeteksi` 
                    : 'Belum ada file. Klik "Unggah file" untuk memilih .xlsx'
                  }
                </p>
              </div>
            ) : (
              <textarea
                value={content}
                onChange={(e) => handleContentChange(e.target.value)}
                placeholder={activeTab === 'txt' ? 'Ada Band\nSheila on 7' : '[]'}
                className="w-full h-64 bg-gray-50 border border-dashed border-gray-300 rounded-xl p-4 font-mono text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
              />
            )}
          </div>

          {/* Preview */}
          {parsedArtists.length > 0 && (
            <div className="bg-white p-6 rounded-3xl border border-gray-200 shadow-sm">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Preview ({parsedArtists.length} artis)</h3>
              <div className="space-y-3 max-h-96 overflow-y-auto">
                {parsedArtists.map((artist, index) => (
                  <div key={index} className="p-4 bg-gray-50 rounded-xl border border-gray-200">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-medium text-gray-900">{artist.name}</p>
                        <p className="text-sm text-gray-600">{artist.country || ''} {artist.genre ? `• ${artist.genre}` : ''}</p>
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
          <div className="bg-white p-6 rounded-3xl border border-gray-200 shadow-sm">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Ringkasan</h3>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-gray-600">Terdeteksi</span>
                <span className="font-bold text-lg">{totalDetected}</span>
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

          <button 
            onClick={handleImport}
            disabled={parsedArtists.length === 0 || isImporting}
            className={`w-full py-3 rounded-xl font-medium transition-colors ${
              parsedArtists.length > 0 && !isImporting
                ? 'bg-teal-700 hover:bg-teal-800 text-white' 
                : 'bg-teal-700/50 text-white cursor-not-allowed'
            }`}
          >
            {isImporting ? 'Mengimpor...' : `Impor ${parsedArtists.length} artis`}
          </button>
        </div>
      </div>
    </div>
  )
}
