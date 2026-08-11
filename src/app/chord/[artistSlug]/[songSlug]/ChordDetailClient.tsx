'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useParams, notFound } from 'next/navigation'
import {
  ArrowLeft,
  Music,
  Minus,
  Plus,
  Play,
  Pause,
  Sun,
  Moon,
  Star,
  Type,
  Share2,
  ChevronUp,
  ChevronDown,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { ProtectedContent } from '@/components/protected-content'
import ChordContent from '@/components/ChordContent'
import ChordDiagramModal from '@/components/ChordDiagramModal'
import Breadcrumbs from '@/components/Breadcrumbs'
import { allChords, ChordData } from '@/lib/chordData'

interface Song {
  id: number
  title: string
  slug: string
  originalKey: string | null
  capo: number | null
  bpm: number | null
  difficulty: string | null
  releaseYear: number | null
  description: string | null
  chordContent: string
  viewCount: number
  isTrending: boolean
  isFeatured: boolean
  artist: { id: number; name: string; slug: string; bio: string | null } | null
  album: { id: number; title: string; slug: string } | null
  genre: { id: number; name: string; slug: string } | null
}

interface RelatedSong {
  id: number
  title: string
  slug: string
  artist: { name: string; slug: string } | null
}

interface ChordDetailClientProps {
  initialSong: Song | null
  initialRelatedSongs: RelatedSong[]
}

export default function ChordDetailClient({ initialSong, initialRelatedSongs }: ChordDetailClientProps) {
  const params = useParams()
  const artistSlug = params.artistSlug as string
  const songSlug = params.songSlug as string
  const [song, setSong] = useState<Song | null>(initialSong)
  const [relatedSongs, setRelatedSongs] = useState<RelatedSong[]>(initialRelatedSongs ?? [])
  const [loading, setLoading] = useState(!initialSong)
  const [transpose, setTranspose] = useState(0)
  const [fontSize, setFontSize] = useState(18)
  const [autoScroll, setAutoScroll] = useState(false)
  const [scrollSpeed, setScrollSpeed] = useState(1)
  const [isDark, setIsDark] = useState(false)
  const [favorited, setFavorited] = useState(false)
  const [modalOpen, setModalOpen] = useState(false)
  const [selectedChord, setSelectedChord] = useState<ChordData | null>(null)

  const findChord = (chordName: string): ChordData | null => {
    let chord = allChords.find((c: ChordData) => c.name === chordName)
    if (chord) return chord
    
    chord = allChords.find((c: ChordData) => c.name.toLowerCase() === chordName.toLowerCase())
    if (chord) return chord
    
    const rootNote = chordName.match(/^([A-G][#b]?)/)?.[1]
    if (rootNote) {
      chord = allChords.find((c: ChordData) => c.name === rootNote)
      if (chord) return chord
    }
    
    return null
  }

  const handleChordClick = (chordName: string) => {
    const chord = findChord(chordName)
    if (chord) {
      setSelectedChord(chord)
      setModalOpen(true)
    }
  }

  useEffect(() => {
    if (artistSlug && songSlug) loadSong()
  }, [artistSlug, songSlug])

  useEffect(() => {
    let interval: NodeJS.Timeout
    if (autoScroll) {
      interval = setInterval(() => {
        window.scrollBy({ top: scrollSpeed, behavior: 'smooth' })
      }, 50)
    }
    return () => clearInterval(interval)
  }, [autoScroll, scrollSpeed])

  const loadSong = async () => {
    try {
      const res = await fetch(`/api/chords/${songSlug}`)
      if (!res.ok) {
        if (res.status === 404) return notFound()
        throw new Error('Failed to load song')
      }
      const data = await res.json()
      
      if (data.song.artist && data.song.artist.slug !== artistSlug) {
        return notFound()
      }
      
      setSong(data.song)
      setRelatedSongs(data.relatedSongs)
    } catch (error) {
      console.error('Error loading song:', error)
    } finally {
      setLoading(false)
    }
  }

  const transposeChord = (chord: string, semitones: number): string => {
    if (semitones === 0) return chord
    
    const notes = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B']
    const notesFlat = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B']
    
    const chordMatch = chord.match(/^([A-G][#b]?)(.*)$/)
    if (!chordMatch) return chord
    
    const [, root, suffix] = chordMatch
    let noteIndex = notes.indexOf(root)
    if (noteIndex === -1) {
      noteIndex = notesFlat.indexOf(root)
    }
    if (noteIndex === -1) return chord
    
    const newIndex = (noteIndex + semitones + 12) % 12
    return notes[newIndex] + suffix
  }

  const parseAndTransposeChordContent = (content: string): string => {
    if (transpose === 0) return content
    
    return content.replace(/\[([^\]]+)\]|([A-G][#b]?)(m?|maj?|min?|dim?|aug?|sus?|add?|[0-9]|\/[A-G][#b]?)*/g, (match) => {
      if (match.startsWith('[')) return match
      
      if (match.includes('/')) {
        const [chord, bass] = match.split('/')
        return `${transposeChord(chord, transpose)}/${transposeChord(bass, transpose)}`
      }
      
      return transposeChord(match, transpose)
    })
  }

  const handleShare = () => {
    if (navigator.share && song) {
      navigator.share({
        title: song.title,
        text: `Chord ${song.title} oleh ${song.artist?.name}`,
        url: window.location.href,
      })
    } else if (navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href)
      alert('Link disalin ke clipboard!')
    }
  }

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <Breadcrumbs items={[{ label: 'Chord' }]} className="mb-6" />
        <div className="max-w-4xl mx-auto">
          <div className="h-8 bg-gray-200 rounded w-3/4 mb-4"></div>
          <div className="h-6 bg-gray-200 rounded w-1/2 mb-8"></div>
          <div className="h-64 bg-gray-200 rounded mb-8"></div>
        </div>
      </div>
    )
  }

  if (!song) {
    return notFound()
  }

  const processedContent = parseAndTransposeChordContent(song.chordContent)

  return (
    <div className={`min-h-screen ${isDark ? 'bg-gray-900 text-white' : 'bg-white'}`}>
      <div className="container mx-auto px-4 py-8">
        <Breadcrumbs
          dark={isDark}
          items={[
            { label: 'Chord', href: '/chord' },
            ...(song.artist ? [{ label: song.artist.name, href: `/artis/${song.artist.slug}` }] : []),
            { label: song.title },
          ]}
          className="mb-6"
        />
        <Link href="/chord" className={`inline-flex items-center gap-2 mb-6 ${isDark ? 'text-gray-300 hover:text-white' : 'text-gray-600 hover:text-gray-900'}`}>
          <ArrowLeft className="h-5 w-5" />
          Kembali ke Daftar Chord
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            <div className={`mb-8 ${isDark ? 'bg-gradient-to-r from-gray-800 to-gray-700' : 'bg-gradient-to-r from-teal-50 to-teal-100'} rounded-lg p-6`}>
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h1 className="text-3xl font-bold mb-2">{song.title}</h1>
                  {song.artist && (
                    <p className={`text-xl ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>
                      Oleh <Link href={`/artis/${song.artist.slug}`} className="text-teal-500 hover:underline">{song.artist.name}</Link>
                    </p>
                  )}
                </div>
                <div className="flex gap-2">
                  {song.isTrending && <Badge className="bg-red-500">Trending</Badge>}
                  {song.isFeatured && <Badge className="bg-yellow-500">Featured</Badge>}
                </div>
              </div>

              <div className="flex flex-wrap gap-4 text-sm">
                {song.genre && (
                  <span className={`flex items-center gap-1 ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                    <Music className="h-4 w-4" />
                    {song.genre.name}
                  </span>
                )}
                {song.originalKey && (
                  <span className={`flex items-center gap-1 ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                    🎸 Key: {transpose === 0 ? song.originalKey : transposeChord(song.originalKey, transpose)}
                  </span>
                )}
                {song.capo !== null && (
                  <span className={`flex items-center gap-1 ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                    Capo: {song.capo}
                  </span>
                )}
                {song.difficulty && (
                  <span className={`flex items-center gap-1 ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                    Tingkat: {song.difficulty}
                  </span>
                )}
                <span className={`flex items-center gap-1 ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                  👁️ {song.viewCount.toLocaleString()}
                </span>
              </div>
            </div>

            <Card className={`mb-6 ${isDark ? 'bg-gray-800 border-gray-700' : ''}`}>
              <CardContent className="pt-6">
                <div className="flex flex-wrap items-center gap-4">
                  <div className="flex items-center gap-2">
                    <span className={`text-sm font-medium ${isDark ? 'text-gray-200' : ''}`}>Transpose:</span>
                    <Button
                      size="icon"
                      variant="outline"
                      onClick={() => setTranspose(t => t - 1)}
                      className={isDark ? 'border-gray-600 text-gray-200 hover:bg-gray-700' : ''}
                    >
                      <Minus className="h-4 w-4" />
                    </Button>
                    <span className={`w-8 text-center font-semibold ${isDark ? 'text-gray-200' : ''}`}>{transpose}</span>
                    <Button
                      size="icon"
                      variant="outline"
                      onClick={() => setTranspose(t => t + 1)}
                      className={isDark ? 'border-gray-600 text-gray-200 hover:bg-gray-700' : ''}
                    >
                      <Plus className="h-4 w-4" />
                    </Button>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className={`text-sm font-medium ${isDark ? 'text-gray-200' : ''}`}>Auto Scroll:</span>
                    <Button
                      variant={autoScroll ? 'default' : 'outline'}
                      size="icon"
                      onClick={() => setAutoScroll(!autoScroll)}
                      className={isDark && !autoScroll ? 'border-gray-600 text-gray-200 hover:bg-gray-700' : ''}
                    >
                      {autoScroll ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                    </Button>
                    {autoScroll && (
                      <div className="flex items-center gap-1">
                        <Button
                          size="icon"
                          variant="outline"
                          onClick={() => setScrollSpeed(s => Math.max(0.5, s - 0.5))}
                          className={isDark ? 'border-gray-600 text-gray-200 hover:bg-gray-700' : ''}
                        >
                          <ChevronDown className="h-4 w-4" />
                        </Button>
                        <span className={`w-8 text-center text-sm ${isDark ? 'text-gray-200' : ''}`}>{scrollSpeed}x</span>
                        <Button
                          size="icon"
                          variant="outline"
                          onClick={() => setScrollSpeed(s => Math.min(3, s + 0.5))}
                          className={isDark ? 'border-gray-600 text-gray-200 hover:bg-gray-700' : ''}
                        >
                          <ChevronUp className="h-4 w-4" />
                        </Button>
                      </div>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    <span className={`text-sm font-medium ${isDark ? 'text-gray-200' : ''}`}>Font:</span>
                    <Button
                      size="icon"
                      variant="outline"
                      onClick={() => setFontSize(s => Math.max(12, s - 2))}
                      className={isDark ? 'border-gray-600 text-gray-200 hover:bg-gray-700' : ''}
                    >
                      <Type className="h-4 w-4" />
                    </Button>
                    <span className={`w-12 text-center text-sm ${isDark ? 'text-gray-200' : ''}`}>{fontSize}px</span>
                    <Button
                      size="icon"
                      variant="outline"
                      onClick={() => setFontSize(s => Math.min(28, s + 2))}
                      className={isDark ? 'border-gray-600 text-gray-200 hover:bg-gray-700' : ''}
                    >
                      <Type className="h-5 w-5" />
                    </Button>
                  </div>

                  <Button
                    variant="outline"
                    size="icon"
                    onClick={() => setIsDark(!isDark)}
                    className={isDark ? 'border-gray-600 text-gray-200 hover:bg-gray-700' : ''}
                  >
                    {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
                  </Button>

                  <Button
                    variant={favorited ? 'default' : 'outline'}
                    size="icon"
                    onClick={() => setFavorited(!favorited)}
                    className={isDark && !favorited ? 'border-gray-600 text-gray-200 hover:bg-gray-700' : ''}
                  >
                    <Star className={`h-4 w-4 ${favorited ? 'fill-current' : ''}`} />
                  </Button>

                  <Button
                    variant="outline"
                    size="icon"
                    onClick={handleShare}
                    className={isDark ? 'border-gray-600 text-gray-200 hover:bg-gray-700' : ''}
                  >
                    <Share2 className="h-4 w-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>

            {(() => {
              const raw = (song as any).youtubeVideoId
              if (!raw) return null
              const match = raw.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([a-zA-Z0-9_-]{11})/)
              const videoId = match ? match[1] : raw
              if (videoId.length !== 11) return null
              return (
                <div className="mb-4 max-w-sm mx-auto">
                  <div className={`flex items-center gap-1.5 mb-2 ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                    <svg className="h-3.5 w-3.5 text-red-500" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/>
                    </svg>
                    <span className="text-xs font-medium uppercase tracking-wide">Video Official</span>
                  </div>
                  <div className="relative w-full rounded-lg overflow-hidden shadow-sm" style={{ paddingBottom: '56.25%' }}>
                    <iframe
                      src={`https://www.youtube.com/embed/${videoId}`}
                      title="YouTube video player"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                      className="absolute top-0 left-0 w-full h-full"
                    />
                  </div>
                </div>
              )
            })()}

            <Card className={isDark ? 'bg-gray-800 border-gray-700' : ''}>
              <CardContent className="pt-6">
                <ProtectedContent songId={song.id}>
                  <ChordContent
                    content={processedContent}
                    fontSize={fontSize}
                    isDark={isDark}
                    onChordClick={handleChordClick}
                  />
                </ProtectedContent>
              </CardContent>
            </Card>
          </div>

          <div className="lg:col-span-1">
            {relatedSongs.length > 0 && (
              <Card className={`mb-6 ${isDark ? 'bg-gray-800 border-gray-700' : ''}`}>
                <CardHeader>
                  <CardTitle className={isDark ? 'text-white' : ''}>Chord Lainnya dari {song.artist?.name}</CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-3">
                    {relatedSongs.map((relatedSong) => (
                      <li key={relatedSong.id}>
                        <Link
                          href={relatedSong.artist ? `/chord/${relatedSong.artist.slug}/${relatedSong.slug}` : `/chord/${relatedSong.slug}`}
                          className={`block p-2 rounded hover:bg-gray-100 ${isDark ? 'hover:bg-gray-700 text-gray-200' : 'text-gray-800'}`}
                        >
                          {relatedSong.title}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            )}

            {song.artist && (
              <Card className={isDark ? 'bg-gray-800 border-gray-700' : ''}>
                <CardHeader>
                  <CardTitle className={isDark ? 'text-white' : ''}>Tentang Artis</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center gap-4 mb-4">
                    <div className="w-16 h-16 bg-gradient-to-br from-teal-400 to-teal-600 rounded-full flex items-center justify-center text-white text-2xl font-bold">
                      {song.artist.name.charAt(0)}
                    </div>
                    <div>
                      <h3 className={`font-semibold ${isDark ? 'text-white' : ''}`}>{song.artist.name}</h3>
                      <Link href={`/artis/${song.artist.slug}`} className="text-teal-500 text-sm hover:underline">
                        Lihat semua chord
                      </Link>
                    </div>
                  </div>
                  {song.artist.bio && (
                    <p className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                      {song.artist.bio}
                    </p>
                  )}
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>
      
      <ChordDiagramModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        chord={selectedChord}
      />
    </div>
  )
}
