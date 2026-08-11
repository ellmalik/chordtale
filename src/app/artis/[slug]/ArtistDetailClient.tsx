'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useParams } from 'next/navigation'
import { Music, ArrowLeft } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import Breadcrumbs from '@/components/Breadcrumbs'

interface Song {
  id: number
  title: string
  slug: string
  originalKey: string | null
  difficulty: string | null
  viewCount: number
}

interface Artist {
  id: number
  name: string
  slug: string
  bio: string | null
  image: string | null
}

interface ArtistDetailClientProps {
  initialArtist: Artist | null
  initialSongs: Song[]
}

export default function ArtistDetailClient({ initialArtist, initialSongs }: ArtistDetailClientProps) {
  const params = useParams()
  const slug = params.slug as string
  
  const [artist, setArtist] = useState<Artist | null>(initialArtist)
  const [songs, setSongs] = useState<Song[]>(initialSongs ?? [])
  const [loading, setLoading] = useState(!initialArtist)

  useEffect(() => {
    if (!initialArtist && slug) {
      loadArtistAndSongs()
    }
  }, [slug, initialArtist])

  const loadArtistAndSongs = async () => {
    try {
      // First, get all artists to find the right one (since we don't have a single artist API yet)
      const artistsRes = await fetch('/api/artists')
      const artistsData = await artistsRes.json()
      const foundArtist = artistsData.artists.find((a: Artist) => a.slug === slug)
      
      if (foundArtist) {
        setArtist(foundArtist)
        // Get all songs by this artist using the new artistSlug filter and high limit
        const songsRes = await fetch(`/api/chords?artistSlug=${slug}&limit=1000`)
        const songsData = await songsRes.json()
        setSongs(songsData.songs)
      }
    } catch (error) {
      console.error('Error loading artist:', error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <Breadcrumbs items={[{ label: 'Artis' }]} className="mb-6" />
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-48 mb-4"></div>
          <div className="h-6 bg-gray-200 rounded w-64 mb-8"></div>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="h-24 bg-gray-200 rounded-xl"></div>
            ))}
          </div>
        </div>
      </div>
    )
  }

  if (!artist) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-800 mb-2">Artis tidak ditemukan</h1>
          <Link href="/artis" className="text-[#186F65] hover:underline flex items-center gap-2 justify-center">
            <ArrowLeft className="w-4 h-4" /> Kembali ke daftar artis
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#F6F4F0]">
      {/* Header with transparent image container */}
      <div className="bg-gradient-to-br from-[#186F65] to-[#0f4c44] relative overflow-hidden">
        <div className="absolute inset-0 opacity-20">
          {/* Transparent background pattern/decoration */}
        </div>
        <div className="container mx-auto px-4 py-12 relative">
          <Breadcrumbs dark items={[{ label: 'Artis', href: '/artis' }, { label: artist.name }]} className="mb-6" />
          <Link href="/artis" className="text-white/80 hover:text-white flex items-center gap-2 mb-6">
            <ArrowLeft className="w-4 h-4" /> Kembali
          </Link>
          <div className="flex flex-col md:flex-row items-center gap-6">
            <div className="w-32 h-32 bg-gradient-to-br from-teal-400 to-teal-600 rounded-full flex items-center justify-center text-white text-5xl font-bold shadow-lg">
              {artist.name.charAt(0)}
            </div>
            <div className="text-center md:text-left">
              <h1 className="text-4xl font-bold text-white mb-2">{artist.name}</h1>
              <p className="text-white/80">{songs.length} chord lagu</p>
            </div>
          </div>
        </div>
      </div>

      {/* Tentang Artis Section */}
      <div className="container mx-auto px-4 py-8">
        <Card className="border border-gray-200 shadow-sm">
          <CardContent className="pt-8 pb-8">
            <h2 className="text-2xl font-bold text-gray-800 mb-4 flex items-center gap-2">
              <div className="w-8 h-8 bg-[#186F65] rounded-full flex items-center justify-center">
                <Music className="w-4 h-4 text-white" />
              </div>
              Tentang Artis
            </h2>
            {artist.bio ? (
              <p className="text-gray-700 leading-relaxed">{artist.bio}</p>
            ) : (
              <p className="text-gray-500 italic">
                {artist.name} adalah musisi yang telah menciptakan banyak lagu populer. 
                Jelajahi koleksi chord lagu {artist.name} di bawah ini.
              </p>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Songs list */}
      <div className="container mx-auto px-4 py-8">
        <h2 className="text-2xl font-bold text-gray-800 mb-6 flex items-center gap-2">
          <Music className="w-6 h-6 text-[#186F65]" />
          Chord Lagu {artist.name}
        </h2>
        {songs.length === 0 ? (
          <Card>
            <CardContent className="pt-12 pb-12 text-center">
              <Music className="h-16 w-16 mx-auto text-gray-300 mb-4" />
              <h3 className="text-xl font-semibold text-gray-600 mb-2">Belum ada chord</h3>
              <p className="text-gray-500">Chord untuk artis ini akan segera tersedia</p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {songs.map((song) => (
              <Link key={song.id} href={`/chord/${slug}/${song.slug}`}>
                <Card className="hover:shadow-lg hover:-translate-y-1 transition-all group border border-gray-200">
                  <CardContent className="p-5">
                    <h3 className="font-semibold text-gray-800 mb-2 group-hover:text-[#186F65]">{song.title}</h3>
                    <div className="flex items-center gap-3 text-sm text-gray-500">
                      {song.originalKey && (
                        <span className="px-2 py-1 bg-[#E8F5F2] text-[#186F65] rounded-full text-xs">
                          Kunci {song.originalKey}
                        </span>
                      )}
                      {song.difficulty && (
                        <span className="text-xs">{song.difficulty}</span>
                      )}
                      <span className="text-xs">{song.viewCount} dilihat</span>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
