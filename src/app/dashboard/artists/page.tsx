'use client'

import { useEffect, useState } from 'react'
import { Trash2, Plus, Search, Edit, X } from 'lucide-react'
import { redirect } from 'next/navigation'

interface Artist {
  id: number
  name: string
  slug: string
  country: string | null
  bio: string | null
  image: string | null
  status: string
  createdAt: Date
  updatedAt: Date
}

export default function ArtistsPage() {
  const [artists, setArtists] = useState<Artist[]>([])
  const [filteredArtists, setFilteredArtists] = useState<Artist[]>([])
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [currentPage, setCurrentPage] = useState(1)
  const perPage = 30
  const [selectedArtist, setSelectedArtist] = useState<Artist | null>(null)
  const [formData, setFormData] = useState({
    name: '',
    slug: '',
    country: '',
    bio: ''
  })

  useEffect(() => {
    checkAuthAndLoad()
  }, [])

  useEffect(() => {
    if (search.trim()) {
      const filtered = artists.filter(artist =>
        artist.name.toLowerCase().includes(search.toLowerCase()) ||
        artist.slug.toLowerCase().includes(search.toLowerCase()) ||
        (artist.country && artist.country.toLowerCase().includes(search.toLowerCase()))
      )
      setFilteredArtists(filtered)
    } else {
      setFilteredArtists(artists)
    }
    setCurrentPage(1)
  }, [search, artists])

  useEffect(() => {
    if (selectedArtist) {
      setFormData({
        name: selectedArtist.name,
        slug: selectedArtist.slug,
        country: selectedArtist.country || '',
        bio: selectedArtist.bio || ''
      })
    } else {
      setFormData({
        name: '',
        slug: '',
        country: '',
        bio: ''
      })
    }
  }, [selectedArtist])

  const checkAuthAndLoad = async () => {
    try {
      const userRes = await fetch('/api/auth/session')
      const userData = await userRes.json()
      
      if (!userData.user || !['SUPER_ADMIN', 'ADMIN', 'EDITOR'].includes(userData.user.role)) {
        redirect('/dashboard')
      }

      await loadArtists()
    } catch (error) {
      console.error('Error:', error)
    } finally {
      setLoading(false)
    }
  }

  const loadArtists = async () => {
    const artistsRes = await fetch('/api/artists?limit=1000')
    const data = await artistsRes.json()
    setArtists(data.artists)
    setFilteredArtists(data.artists)
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
  }

  const handleAddArtist = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      const res = await fetch('/api/artists', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      })
      if (res.ok) {
        await loadArtists()
        setFormData({ name: '', slug: '', country: '', bio: '' })
      }
    } catch (error) {
      console.error('Add artist error:', error)
    }
  }

  const handleEditArtist = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedArtist) return
    try {
      const res = await fetch('/api/artists', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: selectedArtist.id, ...formData })
      })
      if (res.ok) {
        await loadArtists()
        setSelectedArtist(null)
      }
    } catch (error) {
      console.error('Edit artist error:', error)
    }
  }

  const handleDeleteArtist = async (artistId: number) => {
    if (!confirm('Apakah kamu yakin ingin menghapus artis ini?')) return
    try {
      const res = await fetch(`/api/artists?id=${artistId}`, {
        method: 'DELETE'
      })
      if (res.ok) {
        await loadArtists()
      }
    } catch (error) {
      console.error('Delete artist error:', error)
    }
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-gray-900">Artis</h1>
        {selectedArtist && (
          <button
            onClick={() => setSelectedArtist(null)}
            className="flex items-center gap-2 text-gray-600 hover:text-gray-800"
          >
            <X className="h-4 w-4" />
            Batal Edit
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Artists List */}
        <div className="lg:col-span-2">
          <div className="bg-white rounded-3xl shadow-sm border border-gray-200 overflow-hidden">
            {/* Search Bar */}
            <div className="p-6 border-b border-gray-200">
              <div className="relative">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="text"
                  placeholder="Cari nama artis, slug, atau negara..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full pl-11 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500 focus:bg-white"
                />
              </div>
            </div>
            
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                      Nama
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                      Slug
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                      Negara
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                      Aksi
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-100">
                  {loading ? (
                    <tr>
                      <td colSpan={4} className="px-6 py-12 text-center text-gray-500">
                        Memuat...
                      </td>
                    </tr>
                  ) : filteredArtists.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="px-6 py-12 text-center text-gray-500">
                        Tidak ada artis ditemukan
                      </td>
                    </tr>
                  ) : (() => {
                    const totalPages = Math.ceil(filteredArtists.length / perPage)
                    const start = (currentPage - 1) * perPage
                    const pageArtists = filteredArtists.slice(start, start + perPage)
                    return pageArtists.map((artist) => (
                      <tr key={artist.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                          {artist.name}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {artist.slug}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                          {artist.country}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm space-x-2">
                          <button
                            onClick={() => setSelectedArtist(artist)}
                            className="text-teal-600 hover:text-teal-800"
                          >
                            <Edit className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => handleDeleteArtist(artist.id)}
                            className="text-red-600 hover:text-red-800"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </td>
                      </tr>
                    ))
                  })()}
                </tbody>
              </table>
            </div>

            {(() => {
              const totalPages = Math.ceil(filteredArtists.length / perPage)
              if (totalPages <= 1) return null
              return (
                <div className="flex items-center justify-between px-6 py-4 border-t border-gray-100">
                  <span className="text-sm text-gray-500">
                    Menampilkan {(currentPage - 1) * perPage + 1}-{Math.min(currentPage * perPage, filteredArtists.length)} dari {filteredArtists.length} artis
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

        {/* Add/Edit Artist Form */}
        <div>
          <div className="bg-white p-6 rounded-3xl border border-gray-200 shadow-sm">
            <h3 className="text-xl font-semibold text-gray-900 mb-4">
              {selectedArtist ? 'Edit Artis' : 'Tambah Artis'}
            </h3>
            <form onSubmit={selectedArtist ? handleEditArtist : handleAddArtist} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Nama</label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  placeholder="Nama artis..."
                  className="w-full px-4 py-3 bg-white border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Slug</label>
                <input
                  type="text"
                  name="slug"
                  value={formData.slug}
                  onChange={handleInputChange}
                  placeholder="nama-artis..."
                  className="w-full px-4 py-3 bg-white border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Negara</label>
                <input
                  type="text"
                  name="country"
                  value={formData.country}
                  onChange={handleInputChange}
                  placeholder="Negara..."
                  className="w-full px-4 py-3 bg-white border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Tentang Artis (Bio)</label>
                <textarea
                  name="bio"
                  value={formData.bio}
                  onChange={handleInputChange}
                  placeholder="Biografi artis..."
                  rows={4}
                  className="w-full px-4 py-3 bg-white border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500"
                />
              </div>
              <button
                type="submit"
                className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-teal-700 to-teal-800 hover:from-teal-800 hover:to-teal-900 text-white px-6 py-3 rounded-xl font-medium transition-all"
              >
                {selectedArtist ? (
                  <>
                    <Edit className="h-5 w-5" />
                    Simpan Perubahan
                  </>
                ) : (
                  <>
                    <Plus className="h-5 w-5" />
                    Tambah
                  </>
                )}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  )
}