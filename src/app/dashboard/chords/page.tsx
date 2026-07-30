'use client'

import { useEffect, useState } from 'react'
import { Search, Plus, Trash2, Edit } from 'lucide-react'
import Link from 'next/link'
import { redirect } from 'next/navigation'

interface Artist {
  id: number
  name: string
}

interface Chord {
  id: number
  title: string
  slug: string
  artist: Artist | null
  status: string
  viewCount: number
  updatedAt: string
}

export default function ChordsPage() {
  const [chords, setChords] = useState<Chord[]>([])
  const [filteredChords, setFilteredChords] = useState<Chord[]>([])
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [currentPage, setCurrentPage] = useState(1)
  const perPage = 50

  useEffect(() => {
    checkAuthAndLoad()
  }, [])

  useEffect(() => {
    if (search.trim()) {
      const filtered = chords.filter(chord =>
        chord.title.toLowerCase().includes(search.toLowerCase()) ||
        (chord.artist && chord.artist.name.toLowerCase().includes(search.toLowerCase()))
      )
      setFilteredChords(filtered)
    } else {
      setFilteredChords(chords)
    }
    setCurrentPage(1)
  }, [search, chords])

  const checkAuthAndLoad = async () => {
    try {
      const userRes = await fetch('/api/auth/session')
      const userData = await userRes.json()
      
      if (!userData.user || !['SUPER_ADMIN', 'ADMIN', 'EDITOR'].includes(userData.user.role)) {
        redirect('/dashboard')
      }

      const chordsRes = await fetch('/api/chords?limit=1000&allStatus=true')
      const data = await chordsRes.json()
      setChords(data.songs)
      setFilteredChords(data.songs)
    } catch (error) {
      console.error('Error:', error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Chord</h1>
          <p className="text-gray-600 mt-1">Kelola semua chord.</p>
        </div>
        <Link href="/dashboard/chords/new" className="flex items-center gap-2 bg-teal-700 hover:bg-teal-800 text-white px-6 py-2 rounded-xl font-medium transition-colors">
          <Plus className="h-5 w-5" />
          Tambah Chord
        </Link>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 h-5 w-5" />
        <input 
          type="text" 
          placeholder="Cari judul atau nama artis..." 
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full pl-12 pr-4 py-3 bg-white border border-gray-200 rounded-xl shadow-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
        />
      </div>

      {/* Table */}
      <div className="bg-white rounded-3xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                  Judul
                </th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                  Artis
                </th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                  Views
                </th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                  Update
                </th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                  Aksi
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-100">
              {loading ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-gray-500">
                    Memuat...
                  </td>
                </tr>
              ) : filteredChords.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-gray-500">
                    Tidak ada chord ditemukan
                  </td>
                </tr>
              ) : (() => {
                const totalPages = Math.ceil(filteredChords.length / perPage)
                const start = (currentPage - 1) * perPage
                const pageChords = filteredChords.slice(start, start + perPage)
                return pageChords.map((chord) => (
                  <tr key={chord.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      {chord.title}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                      {chord.artist?.name}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${
                        chord.status === 'PUBLISHED' 
                          ? 'bg-green-100 text-green-800' 
                          : 'bg-gray-100 text-gray-800'
                      }`}>
                        {chord.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                      {chord.viewCount.toLocaleString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {new Date(chord.updatedAt).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                      <div className="flex gap-2">
                        <Link href={`/dashboard/chords/${chord.slug}/edit`} className="text-blue-600 hover:text-blue-800">
                          <Edit className="h-4 w-4" />
                        </Link>
                        <button className="text-red-600 hover:text-red-800" onClick={async () => {
                          if (!confirm('Apakah Anda yakin ingin menghapus chord ini?')) return
                          try {
                            const response = await fetch(`/api/chords/${chord.slug}`, {
                              method: 'DELETE'
                            })
                            if (response.ok) {
                              checkAuthAndLoad()
                            }
                          } catch (error) {
                            console.error('Error deleting chord:', error)
                          }
                        }}>
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              })()}
            </tbody>
          </table>
        </div>
        
        {(() => {
          const totalPages = Math.ceil(filteredChords.length / perPage)
          if (totalPages <= 1) return null
          return (
            <div className="flex items-center justify-between px-6 py-4 border-t border-gray-100">
              <span className="text-sm text-gray-500">
                Menampilkan {(currentPage - 1) * perPage + 1}-{Math.min(currentPage * perPage, filteredChords.length)} dari {filteredChords.length} chord
              </span>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                  disabled={currentPage === 1}
                  className="px-3 py-1.5 text-sm rounded-lg border border-gray-200 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                >
                  &laquo; Sebelumnya
                </button>
                {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => {
                  let pageNum: number
                  if (totalPages <= 5) {
                    pageNum = i + 1
                  } else if (currentPage <= 3) {
                    pageNum = i + 1
                  } else if (currentPage >= totalPages - 2) {
                    pageNum = totalPages - 4 + i
                  } else {
                    pageNum = currentPage - 2 + i
                  }
                  return (
                    <button
                      key={pageNum}
                      onClick={() => setCurrentPage(pageNum)}
                      className={`w-8 h-8 text-sm rounded-lg transition-colors ${
                        currentPage === pageNum
                          ? 'bg-teal-700 text-white'
                          : 'border border-gray-200 hover:bg-gray-50 text-gray-700'
                      }`}
                    >
                      {pageNum}
                    </button>
                  )
                })}
                <button
                  onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                  disabled={currentPage === totalPages}
                  className="px-3 py-1.5 text-sm rounded-lg border border-gray-200 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                >
                  Selanjutnya &raquo;
                </button>
              </div>
            </div>
          )
        })()}
      </div>
    </div>
  )
}