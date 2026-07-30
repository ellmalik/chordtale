'use client'

import { useState, useEffect, Suspense } from 'react'
import { useRouter, useParams } from 'next/navigation'
import { ArrowLeft, Save, Trash2 } from 'lucide-react'
import Link from 'next/link'

// Define types
interface Artist { id: number; name: string }
interface Genre { id: number; name: string }
interface Album { id: number; title: string; artistId: number }
interface Song {
  id: number
  title: string
  slug: string
  artistId: number | null
  albumId: number | null
  genreId: number | null
  originalKey: string | null
  capo: number | null
  bpm: number | null
  difficulty: string | null
  releaseYear: number | null
  description: string | null
  chordContent: string
  status: string
  isTrending: boolean
  isFeatured: boolean
  metaTitle: string | null
  metaDescription: string | null
  seoKeywords: string | null
  youtubeVideoId: string | null
}

function EditChordContent() {
  const router = useRouter()
  const params = useParams()
  const slug = params.slug as string

  const [formData, setFormData] = useState({
    title: '',
    artistId: '',
    albumId: '',
    genreId: '',
    originalKey: '',
    capo: '',
    bpm: '',
    difficulty: '',
    releaseYear: '',
    description: '',
    chordContent: '',
    status: 'DRAFT',
    isTrending: false,
    isFeatured: false,
    metaTitle: '',
    metaDescription: '',
    seoKeywords: '',
    youtubeVideoId: '',
    scheduledAt: '',
  })

  const [artists, setArtists] = useState<Artist[]>([])
  const [genres, setGenres] = useState<Genre[]>([])
  const [albums, setAlbums] = useState<Album[]>([])
  const [filteredAlbums, setFilteredAlbums] = useState<Album[]>([])
  const [loading, setLoading] = useState(true)
  const [song, setSong] = useState<Song | null>(null)

  // Load initial data and song
  useEffect(() => {
    const fetchData = async () => {
      try {
        const [artistsRes, genresRes, albumsRes, songRes] = await Promise.all([
          fetch('/api/artists'),
          fetch('/api/genres'),
          fetch('/api/albums'),
          fetch(`/api/chords/${slug}`)
        ])
        
        if (artistsRes.ok) {
          const data = await artistsRes.json()
          setArtists(data.artists || data)
        }
        if (genresRes.ok) {
          const data = await genresRes.json()
          setGenres(data.genres || data)
        }
        if (albumsRes.ok) setAlbums(await albumsRes.json())
        if (songRes.ok) {
          const data = await songRes.json()
          setSong(data.song)
          // Populate form with song data
          // Format scheduledAt for datetime-local input (YYYY-MM-DDTHH:MM)
          const formatDateTime = (date: Date | string | null) => {
            if (!date) return ''
            const d = new Date(date)
            const year = d.getFullYear()
            const month = String(d.getMonth() + 1).padStart(2, '0')
            const day = String(d.getDate()).padStart(2, '0')
            const hours = String(d.getHours()).padStart(2, '0')
            const minutes = String(d.getMinutes()).padStart(2, '0')
            return `${year}-${month}-${day}T${hours}:${minutes}`
          }
          
          setFormData({
            title: data.song.title || '',
            artistId: data.song.artistId ? data.song.artistId.toString() : '',
            albumId: data.song.albumId ? data.song.albumId.toString() : '',
            genreId: data.song.genreId ? data.song.genreId.toString() : '',
            originalKey: data.song.originalKey || '',
            capo: data.song.capo ? data.song.capo.toString() : '',
            bpm: data.song.bpm ? data.song.bpm.toString() : '',
            difficulty: data.song.difficulty || '',
            releaseYear: data.song.releaseYear ? data.song.releaseYear.toString() : '',
            description: data.song.description || '',
            chordContent: data.song.chordContent || '',
            status: data.song.status || 'DRAFT',
            isTrending: data.song.isTrending || false,
            isFeatured: data.song.isFeatured || false,
            metaTitle: data.song.metaTitle || '',
            metaDescription: data.song.metaDescription || '',
            seoKeywords: data.song.seoKeywords || '',
            youtubeVideoId: data.song.youtubeVideoId || '',
            scheduledAt: formatDateTime(data.song.scheduledAt),
          })
        }
      } catch (error) {
        console.error('Error fetching data:', error)
      } finally {
        setLoading(false)
      }
    }
    fetchData()
  }, [slug])

  // Filter albums when artist changes
  useEffect(() => {
    if (formData.artistId) {
      setFilteredAlbums(albums.filter(album => album.artistId === parseInt(formData.artistId)))
    } else {
      setFilteredAlbums([])
    }
  }, [formData.artistId, albums])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      const response = await fetch(`/api/chords/${slug}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      })

      if (response.ok) {
        router.push('/dashboard/chords')
      } else {
        alert('Gagal memperbarui chord')
      }
    } catch (error) {
      console.error(error)
      alert('Terjadi kesalahan')
    }
  }

  const handleDelete = async () => {
    if (!confirm('Apakah Anda yakin ingin menghapus chord ini?')) return
    try {
      const response = await fetch(`/api/chords/${slug}`, {
        method: 'DELETE',
      })

      if (response.ok) {
        router.push('/dashboard/chords')
      } else {
        alert('Gagal menghapus chord')
      }
    } catch (error) {
      console.error(error)
      alert('Terjadi kesalahan')
    }
  }

  if (loading) {
    return (
      <div className="p-6">
        <p className="text-gray-600">Memuat...</p>
      </div>
    )
  }

  if (!song) {
    return (
      <div className="p-6">
        <p className="text-gray-600">Chord tidak ditemukan</p>
        <Link href="/dashboard/chords" className="text-teal-600 hover:underline mt-2 inline-block">
          Kembali ke daftar chord
        </Link>
      </div>
    )
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/dashboard/chords" className="text-gray-600 hover:text-gray-900">
          <ArrowLeft className="h-6 w-6" />
        </Link>
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Edit Chord</h1>
          <p className="text-gray-600 mt-1">Edit detail chord di bawah ini.</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Left Column - Basic Info */}
          <div className="space-y-6">
            <div className="bg-white rounded-3xl shadow-sm border border-gray-200 p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-6">Informasi Dasar</h2>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Judul Lagu</label>
                  <input
                    type="text"
                    required
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500"
                    placeholder="Masukkan judul lagu..."
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Artis</label>
                  <select
                    required
                    value={formData.artistId}
                    onChange={(e) => setFormData({ ...formData, artistId: e.target.value })}
                    className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500"
                  >
                    <option value="">Pilih Artis</option>
                    {artists.map((artist) => (
                      <option key={artist.id} value={artist.id}>
                        {artist.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Album (Opsional)</label>
                  <select
                    value={formData.albumId}
                    onChange={(e) => setFormData({ ...formData, albumId: e.target.value })}
                    className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500"
                    disabled={!formData.artistId}
                  >
                    <option value="">Pilih Album</option>
                    {filteredAlbums.map((album) => (
                      <option key={album.id} value={album.id}>
                        {album.title}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Genre (Opsional)</label>
                  <select
                    value={formData.genreId}
                    onChange={(e) => setFormData({ ...formData, genreId: e.target.value })}
                    className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500"
                  >
                    <option value="">Pilih Genre</option>
                    {genres.map((genre) => (
                      <option key={genre.id} value={genre.id}>
                        {genre.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Original Key</label>
                    <input
                      type="text"
                      value={formData.originalKey}
                      onChange={(e) => setFormData({ ...formData, originalKey: e.target.value })}
                      className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500"
                      placeholder="C, G, D, dll."
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Capo</label>
                    <input
                      type="number"
                      value={formData.capo}
                      onChange={(e) => setFormData({ ...formData, capo: e.target.value })}
                      className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500"
                      placeholder="0"
                      min="0"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">BPM</label>
                    <input
                      type="number"
                      value={formData.bpm}
                      onChange={(e) => setFormData({ ...formData, bpm: e.target.value })}
                      className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500"
                      placeholder="120"
                      min="0"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Tingkat Kesulitan</label>
                    <select
                      value={formData.difficulty}
                      onChange={(e) => setFormData({ ...formData, difficulty: e.target.value })}
                      className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500"
                    >
                      <option value="">Pilih</option>
                      <option value="beginner">Pemula</option>
                      <option value="intermediate">Menengah</option>
                      <option value="advanced">Lanjut</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Tahun Rilis (Opsional)</label>
                  <input
                    type="number"
                    value={formData.releaseYear}
                    onChange={(e) => setFormData({ ...formData, releaseYear: e.target.value })}
                    className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500"
                    placeholder="2024"
                    min="1900"
                    max="2100"
                  />
                </div>
              </div>
            </div>

            <div className="bg-white rounded-3xl shadow-sm border border-gray-200 p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-6">Status & Pengaturan</h2>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Status</label>
                  <select
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                    className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500"
                  >
                    <option value="DRAFT">Draf</option>
                    <option value="PUBLISHED">Diterbitkan</option>
                    <option value="ARCHIVED">Diarsipkan</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Jadwalkan Publikasi (opsional)</label>
                  <input
                    type="datetime-local"
                    value={formData.scheduledAt}
                    onChange={(e) => setFormData({ ...formData, scheduledAt: e.target.value })}
                    className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500"
                  />
                </div>

                <div className="flex items-center gap-4">
                  <label className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={formData.isTrending}
                      onChange={(e) => setFormData({ ...formData, isTrending: e.target.checked })}
                      className="w-4 h-4 text-teal-600 rounded focus:ring-teal-500"
                    />
                    <span className="text-sm text-gray-700">Trending</span>
                  </label>

                  <label className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={formData.isFeatured}
                      onChange={(e) => setFormData({ ...formData, isFeatured: e.target.checked })}
                      className="w-4 h-4 text-teal-600 rounded focus:ring-teal-500"
                    />
                    <span className="text-sm text-gray-700">Featured</span>
                  </label>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column - Chord Content & SEO */}
          <div className="space-y-6">
            <div className="bg-white rounded-3xl shadow-sm border border-gray-200 p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-6">Konten Chord</h2>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Deskripsi (Opsional)</label>
                  <textarea
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500"
                    rows={3}
                    placeholder="Deskripsi singkat tentang lagu ini..."
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Chord dan Lirik</label>
                  <textarea
                    required
                    value={formData.chordContent}
                    onChange={(e) => setFormData({ ...formData, chordContent: e.target.value })}
                    className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500 font-mono text-sm"
                    rows={12}
                    placeholder={`Contoh:
[Verse 1]
C       G       Am       F
Lirik lagu di sini...`}
                  />
                </div>
              </div>
            </div>

            <div className="bg-white rounded-3xl shadow-sm border border-gray-200 p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-6">SEO</h2>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Meta Title (Opsional)</label>
                  <input
                    type="text"
                    value={formData.metaTitle}
                    onChange={(e) => setFormData({ ...formData, metaTitle: e.target.value })}
                    className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500"
                    placeholder="Judul SEO..."
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Meta Description (Opsional)</label>
                  <textarea
                    value={formData.metaDescription}
                    onChange={(e) => setFormData({ ...formData, metaDescription: e.target.value })}
                    className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500"
                    rows={3}
                    placeholder="Deskripsi SEO..."
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Keywords (Opsional)</label>
                  <input
                    type="text"
                    value={formData.seoKeywords}
                    onChange={(e) => setFormData({ ...formData, seoKeywords: e.target.value })}
                    className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500"
                    placeholder="keyword1, keyword2, keyword3"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">YouTube Video (Opsional)</label>
                  <input
                    type="url"
                    value={formData.youtubeVideoId}
                    onChange={(e) => setFormData({ ...formData, youtubeVideoId: e.target.value })}
                    className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500"
                    placeholder="https://www.youtube.com/watch?v=... atau ID video"
                  />
                  {formData.youtubeVideoId && (() => {
                    const v = formData.youtubeVideoId
                    const m = v.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([a-zA-Z0-9_-]{11})/)
                    const id = m ? m[1] : v.length < 20 ? v : null
                    return id ? (
                      <div className="mt-2 text-xs text-green-600 flex items-center gap-1">
                        ✓ {v.includes('youtube') ? 'Video ID terdeteksi' : 'ID: ' + id}
                      </div>
                    ) : null
                  })()}
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="flex justify-between gap-4">
          <button
            type="button"
            onClick={handleDelete}
            className="flex items-center gap-2 bg-red-600 hover:bg-red-700 text-white px-6 py-3 rounded-xl font-medium transition-colors"
          >
            <Trash2 className="h-5 w-5" />
            Hapus Chord
          </button>
          <div className="flex gap-4">
            <Link
              href="/dashboard/chords"
              className="px-6 py-3 border border-gray-300 text-gray-700 rounded-xl font-medium hover:bg-gray-50 transition-colors"
            >
              Batal
            </Link>
            <button
              type="submit"
              className="flex items-center gap-2 bg-teal-700 hover:bg-teal-800 text-white px-6 py-3 rounded-xl font-medium transition-colors"
            >
              <Save className="h-5 w-5" />
              Simpan Perubahan
            </button>
          </div>
        </div>
      </form>
    </div>
  )
}

export default function EditChordPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-gray-50 flex items-center justify-center"><div className="text-2xl text-gray-600">Loading...</div></div>}>
      <EditChordContent />
    </Suspense>
  )
}
