'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { Music } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import Breadcrumbs from '@/components/Breadcrumbs'

interface Genre {
  id: number
  name: string
  slug: string
  description: string | null
  _count: { songs: number }
}

export default function GenreList() {
  const [genres, setGenres] = useState<Genre[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadGenres()
  }, [])

  const loadGenres = async () => {
    try {
      const res = await fetch('/api/genres')
      const data = await res.json()
      setGenres(data.genres)
    } catch (error) {
      console.error('Error loading genres:', error)
    } finally {
      setLoading(false)
    }
  }

  const colors = [
    'from-blue-400 to-blue-600',
    'from-purple-400 to-purple-600',
    'from-pink-400 to-pink-600',
    'from-red-400 to-red-600',
    'from-orange-400 to-orange-600',
    'from-yellow-400 to-yellow-600',
    'from-green-400 to-green-600',
    'from-teal-400 to-teal-600',
    'from-indigo-400 to-indigo-600',
  ]

  return (
    <div className="container mx-auto px-4 py-8">
      <Breadcrumbs items={[{ label: 'Genre' }]} className="mb-6" />
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-800 mb-2 flex items-center gap-2">
          <Music className="h-8 w-8" />
          Genre Musik
        </h1>
        <p className="text-gray-600">Jelajahi chord berdasarkan genre musik</p>
      </div>

      {loading ? (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-6">
          {[...Array(10)].map((_, i) => (
            <Card key={i}>
              <CardContent className="pt-6 text-center">
                <div className="h-24 bg-gray-200 rounded mb-4"></div>
                <div className="h-5 bg-gray-200 rounded w-3/4 mx-auto mb-2"></div>
                <div className="h-4 bg-gray-200 rounded w-1/2 mx-auto"></div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-6">
          {genres.map((genre, index) => (
            <Link key={genre.id} href={`/genre/${genre.slug}`}>
              <Card className="text-center hover:shadow-lg transition-all hover:-translate-y-1 overflow-hidden">
                <div className={`h-24 bg-gradient-to-br ${colors[index % colors.length]} flex items-center justify-center`}>
                  <Music className="h-12 w-12 text-white opacity-80" />
                </div>
                <CardContent className="pt-4">
                  <h3 className="font-semibold text-gray-800">{genre.name}</h3>
                  <p className="text-sm text-gray-500">{genre._count.songs} chord</p>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}