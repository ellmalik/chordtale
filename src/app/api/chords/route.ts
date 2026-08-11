import { NextResponse } from 'next/server'
import prisma from '@/lib/db'
import { SongStatus } from '@prisma/client'
import { getCurrentUser } from '@/lib/auth'
import { extractFirstChord } from '@/lib/chord-extract'
import { pingIndexNow, songUrl } from '@/lib/indexnow'

// Fungsi untuk membuat slug
function generateSlug(title: string): string {
  return title
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-+|-+$/g, '')
}

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser()
    if (!user || !['SUPER_ADMIN', 'ADMIN', 'EDITOR'].includes(user.role)) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const data = await request.json()
    let slug = generateSlug(data.title)

    // Cek apakah slug sudah ada, tambahkan angka jika perlu
    let existingSong = await prisma.song.findUnique({ where: { slug } })
    let counter = 1
    while (existingSong) {
      slug = `${generateSlug(data.title)}-${counter}`
      existingSong = await prisma.song.findUnique({ where: { slug } })
      counter++
    }

    const song = await prisma.song.create({
        data: {
          title: data.title,
          slug,
          artistId: parseInt(data.artistId),
          albumId: data.albumId ? parseInt(data.albumId) : null,
          genreId: data.genreId ? parseInt(data.genreId) : null,
          originalKey: data.originalKey || extractFirstChord(data.chordContent) || null,
          capo: data.capo ? parseInt(data.capo) : null,
          bpm: data.bpm ? parseInt(data.bpm) : null,
          difficulty: data.difficulty || null,
          releaseYear: data.releaseYear ? parseInt(data.releaseYear) : null,
          description: data.description || null,
          chordContent: data.chordContent,
          status: data.status as SongStatus,
          isTrending: data.isTrending || false,
          isFeatured: data.isFeatured || false,
          metaTitle: data.metaTitle || null,
          metaDescription: data.metaDescription || null,
          seoKeywords: data.seoKeywords || null,
          youtubeVideoId: data.youtubeVideoId || null,
          createdById: user.id,
          updatedById: user.id,
          scheduledAt: data.scheduledAt ? new Date(data.scheduledAt) : null,
        },
      })

    // Auto-ping IndexNow jika lagu langsung di-publish
    if (song.status === SongStatus.PUBLISHED) {
      const artist = await prisma.artist.findUnique({
        where: { id: song.artistId },
        select: { slug: true },
      })
      pingIndexNow([songUrl(artist?.slug, song.slug)])
    }

    return NextResponse.json(song)
  } catch (error) {
    console.error('Create chord error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const search = searchParams.get('search') || ''
    const artistId = searchParams.get('artistId')
    const artistSlug = searchParams.get('artistSlug')
    const genreId = searchParams.get('genreId')
    const key = searchParams.get('key')
    const difficulty = searchParams.get('difficulty')
    const sort = searchParams.get('sort') || 'newest'
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '12')
    const allStatus = searchParams.get('allStatus') === 'true'
    // Konten berat (chordContent, description, dll) hanya dikirim kalau diminta eksplisit,
    // supaya daftar chord (dashboard & publik) tetap cepat walau jumlah lagu banyak.
    const withContent = searchParams.get('withContent') === 'true'

    const skip = (page - 1) * limit

    let where: any = {}
    if (!allStatus) {
      where.status = SongStatus.PUBLISHED
    }

    if (search) {
      where.OR = [
        { title: { contains: search } },
        { artist: { name: { contains: search } } },
      ]
    }

    if (artistId) {
      where.artistId = parseInt(artistId)
    }
    
    if (artistSlug) {
      where.artist = {
        slug: artistSlug
      }
    }

    if (genreId) {
      where.genreId = parseInt(genreId)
    }

    if (key) {
      where.originalKey = key
    }

    if (difficulty) {
      where.difficulty = difficulty
    }

    let orderBy: any = { createdAt: 'desc' }

    switch (sort) {
      case 'popular':
        orderBy = { viewCount: 'desc' }
        break
      case 'alphabetical':
        orderBy = { title: 'asc' }
        break
      case 'newest':
      default:
        orderBy = { createdAt: 'desc' }
        break
    }

    // Select ringan untuk daftar; hindari bawa chordContent (Text besar) per lagu.
    const listSelect = {
      id: true,
      title: true,
      slug: true,
      artistId: true,
      albumId: true,
      genreId: true,
      originalKey: true,
      capo: true,
      bpm: true,
      difficulty: true,
      releaseYear: true,
      status: true,
      isTrending: true,
      isFeatured: true,
      viewCount: true,
      youtubeVideoId: true,
      createdAt: true,
      updatedAt: true,
      scheduledAt: true,
      artist: { select: { id: true, name: true, slug: true } },
      genre: { select: { id: true, name: true, slug: true } },
    } as const

    const findManyArgs: any = {
      where,
      orderBy,
      skip,
      take: limit,
    }
    if (withContent) {
      findManyArgs.include = {
        artist: { select: { id: true, name: true, slug: true } },
        genre: { select: { id: true, name: true, slug: true } },
      }
    } else {
      findManyArgs.select = listSelect
    }

    const [songs, total] = await Promise.all([
      prisma.song.findMany(findManyArgs),
      prisma.song.count({ where }),
    ])

    return NextResponse.json({
      songs,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    })
  } catch (error) {
    console.error('Get chords error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}