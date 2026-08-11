'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useParams } from 'next/navigation'
import { ArrowLeft, Music } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import Breadcrumbs from '@/components/Breadcrumbs'

interface Song {
  id: number
  title: string
  slug: string
  artist: { name: string; slug: string }
  status: string
  viewCount: number
}

interface Genre {
  id: number
  name: string
  slug: string
  description: string | null
  songs: Song[]
  _count: { songs: number }
}

interface GenreDetailClientProps {
  initialGenre: Genre | null
}

export default function GenreDetailClient({ initialGenre }: GenreDetailClientProps) {
  const params = useParams()
  const slug = params.slug as string
  const [genre, setGenre] = useState<Genre | null>(initialGenre)
  const [loading, setLoading] = useState(!initialGenre)

  useEffect(() => {
    if (!initialGenre && slug) loadGenre()
  }, [slug, initialGenre])

  const loadGenre = async () => {
    try {
      const res = await fetch(`/api/genres/${slug}`)
      if (!res.ok) throw new Error('Failed to load genre')
      const data = await res.json()
      setGenre(data.genre)
    } catch (error) {
      console.error('Error loading genre:', error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <Breadcrumbs items={[{ label: 'Genre' }]} className="mb-6" />
        <div className="animate-pulse space-y-6">
          <div className="h-10 bg-gray-200 rounded w-1/4"></div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {[...Array(6)].map((_, i) => (
              <Card key={i}>
                <CardContent className="pt-6">
                  <div className="h-6 bg-gray-200 rounded w-3/4 mb-2"></div>
                  <div className="h-4 bg-gray-200 rounded w-1/2"></div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </div>
    )
  }

  if (!genre) {
    return (
      <div className="container mx-auto px-4 py-8 text-center">
        <h2 className="text-2xl font-bold text-gray-800 mb-4">Genre tidak ditemukan</h2>
        <Link href="/genre" className="text-[#186F65] hover:underline">
          Kembali ke daftar genre
        </Link>
      </div>
    )
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <Breadcrumbs items={[{ label: 'Genre', href: '/genre' }, { label: genre.name }]} className="mb-6" />
      <Link href="/genre" className="inline-flex items-center gap-2 text-gray-600 hover:text-[#186F65] mb-6 transition-colors">
        <ArrowLeft className="h-4 w-4" />
        Kembali ke daftar genre
      </Link>

      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-800 mb-2 flex items-center gap-2">
          <Music className="h-8 w-8 text-[#186F65]" />
          {genre.name}
        </h1>
        <p className="text-gray-600">
          {genre.description || `Temukan ${genre._count.songs} chord di genre ini`}
        </p>
      </div>

      {genre.songs.length === 0 ? (
        <Card className="text-center">
          <CardContent className="pt-12 pb-12">
            <Music className="h-16 w-16 mx-auto text-gray-300 mb-4" />
            <h3 className="text-xl font-semibold text-gray-600 mb-2">
              Belum ada chord di genre ini
            </h3>
            <p className="text-gray-500">Silakan kembali nanti untuk update chord terbaru</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {genre.songs.map((song) => (
            <Link key={song.id} href={`/chord/${song.slug}`}>
              <Card className="border border-gray-200 hover:shadow-md hover:border-[#186F65]/30 transition-all group cursor-pointer">
                <CardContent className="pt-6 pb-4">
                  <h3 className="font-semibold text-gray-800 mb-1 truncate group-hover:text-[#186F65]">
                    {song.title}
                  </h3>
                  <p className="text-sm text-gray-500 truncate">
                    {song.artist?.name}
                  </p>
                  <p className="text-xs text-gray-400 mt-2">
                    {song.viewCount.toLocaleString()} views
                  </p>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
