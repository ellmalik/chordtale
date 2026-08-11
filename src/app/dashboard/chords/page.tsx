'use client'

import { useEffect, useState } from 'react'
import { Search, Plus, Trash2, Edit, CheckSquare, Send, FileText, Archive } from 'lucide-react'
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

type StatusFilter = 'ALL' | 'DRAFT' | 'PUBLISHED' | 'ARCHIVED'

const STATUS_LABEL: Record<string, string> = {
  DRAFT: 'Draft',
  PUBLISHED: 'Terbit',
  ARCHIVED: 'Arsip',
}

export default function ChordsPage() {
  const [chords, setChords] = useState<Chord[]>([])
  const [filteredChords, setFilteredChords] = useState<Chord[]>([])
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('ALL')
  const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set())
  const [bulkLoading, setBulkLoading] = useState(false)
  const [loading, setLoading] = useState(true)
  const [currentPage, setCurrentPage] = useState(1)
  const perPage = 50

  useEffect(() => {
    checkAuthAndLoad()
  }, [])

  useEffect(() => {
    let filtered = chords
    if (statusFilter !== 'ALL') {
      filtered = filtered.filter(chord => chord.status === statusFilter)
    }
    if (search.trim()) {
      filtered = filtered.filter(chord =>
        chord.title.toLowerCase().includes(search.toLowerCase()) ||
        (chord.artist && chord.artist.name.toLowerCase().includes(search.toLowerCase()))
      )
    }
    setFilteredChords(filtered)
    setCurrentPage(1)
  }, [search, statusFilter, chords])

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

  const pageChords = filteredChords.slice(
    (currentPage - 1) * perPage,
    (currentPage - 1) * perPage + perPage
  )
  const totalPages = Math.max(1, Math.ceil(filteredChords.length / perPage))

  // ===== Selection helpers =====
  const allPageSelected = pageChords.length > 0 && pageChords.every(c => selectedIds.has(c.id))

  const toggleSelectAll = () => {
    setSelectedIds(prev => {
      const next = new Set(prev)
      if (allPageSelected) {
        pageChords.forEach(c => next.delete(c.id))
      } else {
        pageChords.forEach(c => next.add(c.id))
      }
      return next
    })
  }

  const toggleSelect = (id: number) => {
    setSelectedIds(prev => {
      const next = new Set(prev)
      if (next.has(id)) {
        next.delete(id)
      } else {
        next.add(id)
      }
      return next
    })
  }

  const clearSelection = () => setSelectedIds(new Set())

  // ===== Bulk actions =====
  const bulkUpdateStatus = async (status: 'PUBLISHED' | 'DRAFT' | 'ARCHIVED') => {
    if (selectedIds.size === 0) return
    const label = STATUS_LABEL[status]
    if (!confirm(`Terbitkan ${selectedIds.size} chord sebagai "${label}"?`)) return

    setBulkLoading(true)
    try {
      const response = await fetch('/api/chords/bulk', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ids: Array.from(selectedIds),
          status,
        }),
      })
      const data = await response.json()
      if (!response.ok) {
        alert(`Gagal: ${data.error || 'terjadi kesalahan'}`)
        return
      }
      alert(`${data.count} chord berhasil diubah ke "${label}".`)
      setSelectedIds(new Set())
      checkAuthAndLoad()
    } catch (error) {
      console.error('Error bulk update:', error)
      alert('Terjadi kesalahan saat update massal.')
    } finally {
      setBulkLoading(false)
    }
  }

  const countByStatus = (s: StatusFilter) =>
    s === 'ALL' ? chords.length : chords.filter(c => c.status === s).length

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

      {/* Status filter */}
      <div className="flex flex-wrap items-center gap-2">
        {(['ALL', 'DRAFT', 'PUBLISHED', 'ARCHIVED'] as StatusFilter[]).map(s => (
          <button
            key={s}
            onClick={() => setStatusFilter(s)}
            className={`px-4 py-1.5 rounded-full text-sm font-medium transition-colors ${
              statusFilter === s
                ? 'bg-teal-700 text-white'
                : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'
            }`}
          >
            {s === 'ALL' ? 'Semua' : STATUS_LABEL[s]} ({countByStatus(s)})
          </button>
        ))}
      </div>

      {/* Bulk action bar */}
      {selectedIds.size > 0 && (
        <div className="flex flex-wrap items-center gap-3 bg-teal-50 border border-teal-200 rounded-2xl px-4 py-3">
          <span className="flex items-center gap-2 text-sm font-semibold text-teal-800">
            <CheckSquare className="h-4 w-4" />
            {selectedIds.size} chord dipilih
          </span>
          <div className="flex items-center gap-2 flex-wrap">
            <button
              onClick={() => bulkUpdateStatus('PUBLISHED')}
              disabled={bulkLoading}
              className="flex items-center gap-2 bg-teal-700 hover:bg-teal-800 disabled:opacity-50 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
            >
              <Send className="h-4 w-4" />
              Publish ({selectedIds.size})
            </button>
            <button
              onClick={() => bulkUpdateStatus('DRAFT')}
              disabled={bulkLoading}
              className="flex items-center gap-2 bg-gray-600 hover:bg-gray-700 disabled:opacity-50 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
            >
              <FileText className="h-4 w-4" />
              Jadikan Draft
            </button>
            <button
              onClick={() => bulkUpdateStatus('ARCHIVED')}
              disabled={bulkLoading}
              className="flex items-center gap-2 bg-amber-600 hover:bg-amber-700 disabled:opacity-50 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
            >
              <Archive className="h-4 w-4" />
              Arsipkan
            </button>
            <button
              onClick={clearSelection}
              disabled={bulkLoading}
              className="text-sm text-gray-500 hover:text-gray-700 underline"
            >
              Batal pilih
            </button>
          </div>
        </div>
      )}

      {/* Table */}
      <div className="bg-white rounded-3xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-4 w-10">
                  <input
                    type="checkbox"
                    checked={allPageSelected}
                    onChange={toggleSelectAll}
                    className="h-4 w-4 rounded border-gray-300 text-teal-700 focus:ring-teal-500 cursor-pointer"
                  />
                </th>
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
                  <td colSpan={7} className="px-6 py-12 text-center text-gray-500">
                    Memuat...
                  </td>
                </tr>
              ) : filteredChords.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-6 py-12 text-center text-gray-500">
                    Tidak ada chord ditemukan
                  </td>
                </tr>
              ) : pageChords.map((chord) => (
                  <tr key={chord.id} className={`hover:bg-gray-50 ${selectedIds.has(chord.id) ? 'bg-teal-50/60' : ''}`}>
                    <td className="px-6 py-4">
                      <input
                        type="checkbox"
                        checked={selectedIds.has(chord.id)}
                        onChange={() => toggleSelect(chord.id)}
                        className="h-4 w-4 rounded border-gray-300 text-teal-700 focus:ring-teal-500 cursor-pointer"
                      />
                    </td>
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
                          : chord.status === 'DRAFT'
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-gray-100 text-gray-800'
                      }`}>
                        {STATUS_LABEL[chord.status] || chord.status}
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
                ))}
            </tbody>
          </table>
        </div>
        
        {totalPages > 1 && (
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
        )}
      </div>
    </div>
  )
}
