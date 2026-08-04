'use client'

import { useEffect, useState, Suspense } from 'react'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { Search, Filter, Music, ArrowUpDown } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import Breadcrumbs from '@/components/Breadcrumbs'

interface Song {
  id: number
  title: string
  slug: string
  originalKey: string | null
  difficulty: string | null
  viewCount: number
  isTrending: boolean
  artist: { id: number; name: string; slug: string } | null
  genre: { id: number; name: string; slug: string } | null
}

interface Genre {
  id: number
  name: string
  slug: string
}

interface Artist {
  id: number
  name: string
  slug: string
}

function ChordListContent() {
  const searchParams = useSearchParams()
  const [songs, setSongs] = useState<Song[]>([])
  const [genres, setGenres] = useState<Genre[]>([])
  const [artists, setArtists] = useState<Artist[]>([])
  const [loading, setLoading] = useState(true)
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 })
  const [filters, setFilters] = useState({
    search: searchParams.get('search') || '',
    artistId: searchParams.get('artistId') || '',
    genreId: searchParams.get('genreId') || '',
    key: searchParams.get('key') || '',
    difficulty: searchParams.get('difficulty') || '',
    sort: searchParams.get('sort') || 'newest',
    page: 1,
  })

  useEffect(() => {
    loadData()
  }, [])

  useEffect(() => {
    loadSongs()
  }, [filters])

  const loadData = async () => {
    try {
      const [genresRes, artistsRes] = await Promise.all([
        fetch('/api/genres'),
        fetch('/api/artists'),
      ])
      const genresData = await genresRes.json()
      const artistsData = await artistsRes.json()
      setGenres(genresData.genres)
      setArtists(artistsData.artists)
    } catch (error) {
      console.error('Error loading data:', error)
    } finally {
      setLoading(false)
    }
  }

  const loadSongs = async () => {
    try {
      const params = new URLSearchParams()
      Object.entries(filters).forEach(([key, value]) => {
        if (value) params.set(key, String(value))
      })
      
      const res = await fetch(`/api/chords?${params.toString()}`)
      const data = await res.json()
      setSongs(data.songs)
      setPagination(data.pagination)
    } catch (error) {
      console.error('Error loading songs:', error)
    }
  }

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    setFilters(prev => ({ ...prev, page: 1 }))
  }

  const keys = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B']
  const difficulties = ['Easy', 'Medium', 'Hard']

  return (
    <div className="container mx-auto px-4 py-8">
      <Breadcrumbs items={[{ label: 'Chord' }]} className="mb-6" />
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-800 mb-2">Daftar Chord Lagu</h1>
        <p className="text-gray-600">Temukan chord gitar yang Anda cari</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Filters Sidebar */}
        <div className="lg:col-span-1">
          <Card>
            <CardContent className="pt-6">
              <h3 className="font-semibold mb-4 flex items-center gap-2">
                <Filter className="h-5 w-5" />
                Filter
              </h3>

              <form onSubmit={handleSearch} className="space-y-6">
                {/* Search */}
                <div>
                  <Input
                    type="search"
                    placeholder="Cari lagu..."
                    value={filters.search}
                    onChange={(e) => setFilters(prev => ({ ...prev, search: e.target.value }))}
                  />
                </div>

                {/* Genre */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Genre</label>
                  <select
                    className="w-full border rounded-md px-3 py-2"
                    value={filters.genreId}
                    onChange={(e) => setFilters(prev => ({ ...prev, genreId: e.target.value }))}
                  >
                    <option value="">Semua Genre</option>
                    {genres.map((genre) => (
                      <option key={genre.id} value={genre.id}>{genre.name}</option>
                    ))}
                  </select>
                </div>

                {/* Artist */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Artis</label>
                  <select
                    className="w-full border rounded-md px-3 py-2"
                    value={filters.artistId}
                    onChange={(e) => setFilters(prev => ({ ...prev, artistId: e.target.value }))}
                  >
                    <option value="">Semua Artis</option>
                    {artists.map((artist) => (
                      <option key={artist.id} value={artist.id}>{artist.name}</option>
                    ))}
                  </select>
                </div>

                {/* Key */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Key Dasar</label>
                  <select
                    className="w-full border rounded-md px-3 py-2"
                    value={filters.key}
                    onChange={(e) => setFilters(prev => ({ ...prev, key: e.target.value }))}
                  >
                    <option value="">Semua Key</option>
                    {keys.map((key) => (
                      <option key={key} value={key}>{key}</option>
                    ))}
                  </select>
                </div>

                {/* Difficulty */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Tingkat Kesulitan</label>
                  <select
                    className="w-full border rounded-md px-3 py-2"
                    value={filters.difficulty}
                    onChange={(e) => setFilters(prev => ({ ...prev, difficulty: e.target.value }))}
                  >
                    <option value="">Semua</option>
                    {difficulties.map((diff) => (
                      <option key={diff} value={diff}>{diff}</option>
                    ))}
                  </select>
                </div>

                {/* Sort */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Urutkan</label>
                  <select
                    className="w-full border rounded-md px-3 py-2"
                    value={filters.sort}
                    onChange={(e) => setFilters(prev => ({ ...prev, sort: e.target.value }))}
                  >
                    <option value="newest">Terbaru</option>
                    <option value="popular">Terpopuler</option>
                    <option value="alphabetical">A-Z</option>
                  </select>
                </div>

                <div className="flex gap-2">
                  <Button type="submit" className="flex-1">
                    <Search className="h-4 w-4 mr-2" />
                    Cari
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setFilters({ search: '', artistId: '', genreId: '', key: '', difficulty: '', sort: 'newest', page: 1 })}
                  >
                    Reset
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>

        {/* Songs List */}
        <div className="lg:col-span-3">
          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {[...Array(6)].map((_, i) => (
                <Card key={i}>
                  <CardContent className="pt-6">
                    <div className="h-6 bg-gray-200 rounded w-3/4 mb-2"></div>
                    <div className="h-4 bg-gray-200 rounded w-1/2 mb-4"></div>
                    <div className="h-4 bg-gray-200 rounded w-1/3"></div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : songs.length === 0 ? (
            <Card>
              <CardContent className="pt-12 pb-12 text-center">
                <Music className="h-16 w-16 mx-auto text-gray-300 mb-4" />
                <h3 className="text-xl font-semibold text-gray-600 mb-2">Tidak ada chord ditemukan</h3>
                <p className="text-gray-500">Coba gunakan kata kunci yang berbeda</p>
              </CardContent>
            </Card>
          ) : (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                {songs.map((song) => (
                  <Link key={song.id} href={song.artist ? `/chord/${song.artist.slug}/${song.slug}` : `/chord/${song.slug}`}>
                    <Card className="hover:shadow-lg transition-all hover:-translate-y-1">
                      <CardContent className="pt-6">
                        <div className="flex justify-between items-start mb-2">
                          <div>
                            <h3 className="text-xl font-semibold text-gray-800">{song.title}</h3>
                            <p className="text-gray-600">{song.artist?.name}</p>
                          </div>
                          {song.isTrending && <Badge className="bg-red-500">Trending</Badge>}
                        </div>
                        <div className="flex items-center gap-4 text-sm text-gray-500">
                          {song.genre && <span>🎵 {song.genre.name}</span>}
                          {song.originalKey && <span>🎸 {song.originalKey}</span>}
                          <span>👁️ {song.viewCount.toLocaleString()}</span>
                        </div>
                      </CardContent>
                    </Card>
                  </Link>
                ))}
              </div>

              {/* Pagination */}
              {pagination.totalPages > 1 && (
                <div className="flex justify-center gap-2">
                  <Button
                    variant="outline"
                    disabled={pagination.page === 1}
                    onClick={() => setFilters(prev => ({ ...prev, page: prev.page - 1 }))}
                  >
                    Sebelumnya
                  </Button>
                  <span className="flex items-center px-4">
                    Halaman {pagination.page} dari {pagination.totalPages}
                  </span>
                  <Button
                    variant="outline"
                    disabled={pagination.page === pagination.totalPages}
                    onClick={() => setFilters(prev => ({ ...prev, page: prev.page + 1 }))}
                  >
                    Selanjutnya
                  </Button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  )
}

export default function ChordList() {
  return (
    <Suspense fallback={
      <div className="container mx-auto px-4 py-8">
        <Breadcrumbs items={[{ label: 'Chord' }]} className="mb-6" />
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          <div className="lg:col-span-1">
            <Card><CardContent className="pt-6"><div className="h-96 bg-gray-100 rounded"></div></CardContent></Card>
          </div>
          <div className="lg:col-span-3">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {[...Array(6)].map((_, i) => (
                <Card key={i}><CardContent className="pt-6">
                  <div className="h-6 bg-gray-200 rounded w-3/4 mb-2"></div>
                  <div className="h-4 bg-gray-200 rounded w-1/2 mb-4"></div>
                  <div className="h-4 bg-gray-200 rounded w-1/3"></div>
                </CardContent></Card>
              ))}
            </div>
          </div>
        </div>
      </div>
    }>
      <ChordListContent />
    </Suspense>
  )
}