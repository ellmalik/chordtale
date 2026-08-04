'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { Search, Users, Filter } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import Breadcrumbs from '@/components/Breadcrumbs'

interface Artist {
  id: number
  name: string
  slug: string
  bio: string | null
  image: string | null
  country: string | null
  _count: { songs: number }
}

export default function ArtistList() {
  const [artists, setArtists] = useState<Artist[]>([])
  const [filteredArtists, setFilteredArtists] = useState<Artist[]>([])
  const [search, setSearch] = useState('')
  const [selectedLetter, setSelectedLetter] = useState('')
  const [loading, setLoading] = useState(true)

  // Generate alphabet
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('')

  useEffect(() => {
    loadArtists()
  }, [])

  useEffect(() => {
    let result = [...artists]

    if (search.trim()) {
      result = result.filter(artist =>
        artist.name.toLowerCase().includes(search.toLowerCase())
      )
    }

    if (selectedLetter) {
      result = result.filter(artist =>
        artist.name.charAt(0).toUpperCase() === selectedLetter
      )
    }

    setFilteredArtists(result)
  }, [search, selectedLetter, artists])

  const loadArtists = async () => {
    try {
      const res = await fetch('/api/artists?limit=1000')
      const data = await res.json()
      setArtists(data.artists)
      setFilteredArtists(data.artists)
    } catch (error) {
      console.error('Error loading artists:', error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-[#F6F4F0]">
      {/* Header Hero Section */}
      <section className="relative bg-gradient-to-br from-[#E8F5F2] to-white overflow-hidden">
        <div className="absolute inset-0 opacity-20">
          <div className="absolute top-0 left-0 w-64 h-64 bg-[#186F65] rounded-full blur-3xl"></div>
          <div className="absolute bottom-0 right-0 w-72 h-72 bg-[#0f4c44] rounded-full blur-3xl"></div>
        </div>

        <div className="container mx-auto px-4 py-12 relative z-10">
          <Breadcrumbs items={[{ label: 'Artis' }]} className="mb-6" />
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
            <div className="flex-1">
              <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-[#186F65]/10 text-[#186F65] rounded-full text-sm font-medium mb-4">
                <Filter className="w-4 h-4" />
                Direktori Artis
              </div>
              <h1 className="text-4xl font-bold text-gray-900 mb-3">
                Temukan Artis <span className="text-[#186F65]">Favoritmu</span>
              </h1>
              <p className="text-gray-600 max-w-xl">
                Jelajahi koleksi chord dari ribuan musisi Indonesia dan mancanegara.
              </p>

              <div className="flex flex-col sm:flex-row gap-3 mt-6 max-w-md">
                <div className="relative flex-1">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Cari nama artis..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="w-full pl-11 pr-4 py-3 border border-gray-200 rounded-full text-base focus:outline-none focus:ring-2 focus:ring-[#186F65]/20 focus:border-[#186F65] bg-white shadow-sm"
                  />
                </div>
                <Button className="bg-[#186F65] hover:bg-[#0f4c44] text-white px-6 py-3 rounded-full">
                  Cari
                </Button>
              </div>
            </div>
            <div className="flex-1 flex justify-center md:justify-end">
              <img 
                src="/artist-hero.png" 
                alt="Musician Illustration"
                className="max-w-[200px] md:max-w-[280px] lg:max-w-[320px] w-full h-auto"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Content Section */}
      <section className="container mx-auto px-4 py-8">
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Sidebar Filter */}
          <aside className="w-full lg:w-64 flex-shrink-0">
            <div className="sticky top-6 space-y-6">
              {/* Iklan */}
              <Card className="border border-gray-200 shadow-sm bg-gradient-to-br from-teal-50 to-teal-100">
                <CardContent className="pt-6 pb-6 text-center">
                  <span className="text-xs font-semibold text-teal-600 uppercase tracking-wider mb-2 block">Iklan</span>
                  <h3 className="text-lg font-bold text-gray-800 mb-2">Rekomendasi Terbaik!</h3>
                  <p className="text-sm text-gray-600 mb-4">Belajar chord lebih mudah dengan aplikasi premium kami.</p>
                  <button className="w-full bg-[#186F65] hover:bg-[#0f4c44] text-white px-4 py-2 rounded-xl font-medium transition-colors">
                    Pelajari Sekarang
                  </button>
                </CardContent>
              </Card>

              {/* Country Filter */}
              <Card className="border border-gray-200 shadow-sm">
                <CardContent className="pt-6">
                  <h3 className="font-semibold text-gray-800 mb-3 text-sm uppercase tracking-wider">Negara</h3>
                  <select className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#186F65]/20 focus:border-[#186F65]">
                    <option>Semua negara</option>
                    <option>Indonesia</option>
                    <option>Malaysia</option>
                    <option>Amerika Serikat</option>
                    <option>Inggris</option>
                  </select>
                </CardContent>
              </Card>

              {/* Alphabet Filter */}
              <Card className="border border-gray-200 shadow-sm">
                <CardContent className="pt-6">
                  <h3 className="font-semibold text-gray-800 mb-3 text-sm uppercase tracking-wider">Abjad</h3>
                  <div className="grid grid-cols-6 gap-1">
                    <button
                      onClick={() => setSelectedLetter('')}
                      className={`text-xs py-1.5 rounded-lg transition-colors ${selectedLetter === '' ? 'bg-[#186F65] text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}
                    >
                      Semua
                    </button>
                    {alphabet.map((letter) => (
                      <button
                        key={letter}
                        onClick={() => setSelectedLetter(letter)}
                        className={`text-xs py-1.5 rounded-lg transition-colors ${selectedLetter === letter ? 'bg-[#186F65] text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}
                      >
                        {letter}
                      </button>
                    ))}
                    <button
                      onClick={() => setSelectedLetter('#')}
                      className={`text-xs py-1.5 rounded-lg transition-colors ${selectedLetter === '#' ? 'bg-[#186F65] text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}
                    >
                      #
                    </button>
                  </div>
                </CardContent>
              </Card>
            </div>
          </aside>

          {/* Main Content - Artist Grid */}
          <div className="flex-1">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                <Users className="w-5 h-5 text-[#186F65]" />
                {filteredArtists.length} Artis
              </h2>
            </div>

            {loading ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
                {[...Array(10)].map((_, i) => (
                  <Card key={i} className="animate-pulse">
                    <CardContent className="pt-6 text-center">
                      <div className="w-16 h-16 bg-gray-200 rounded-full mx-auto mb-4"></div>
                      <div className="h-4 bg-gray-200 rounded w-3/4 mx-auto mb-2"></div>
                      <div className="h-3 bg-gray-200 rounded w-1/2 mx-auto"></div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : filteredArtists.length === 0 ? (
              <Card className="border border-gray-200">
                <CardContent className="pt-12 pb-12 text-center">
                  <Users className="h-16 w-16 mx-auto text-gray-300 mb-4" />
                  <h3 className="text-xl font-semibold text-gray-600 mb-2">Tidak ada artis ditemukan</h3>
                  <p className="text-gray-500">Coba gunakan kata kunci atau filter yang berbeda</p>
                </CardContent>
              </Card>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
                {filteredArtists.map((artist) => (
                  <Link key={artist.id} href={`/artis/${artist.slug}`}>
                    <Card className="border border-gray-200 hover:shadow-xl hover:border-[#186F65] transition-all group cursor-pointer">
                      <CardContent className="pt-6 pb-4 text-center">
                        <div className="w-20 h-20 bg-gradient-to-br from-[#186F65] to-[#0f4c44] rounded-full mx-auto mb-4 flex items-center justify-center text-white text-3xl font-bold shadow-xl">
                          {artist.name.charAt(0)}
                        </div>
                        <h3 className="font-bold text-gray-800 mb-1 truncate group-hover:text-[#186F65]">
                          {artist.name}
                        </h3>
                        <p className="text-sm text-gray-600">{artist.country || 'Indonesia'}</p>
                      </CardContent>
                    </Card>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  )
}
