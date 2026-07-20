import { NextResponse } from 'next/server'
import prisma from '@/lib/db'
import { SongStatus } from '@prisma/client'
import { getCurrentUser } from '@/lib/auth'

// Fungsi untuk membuat slug
function generateSlug(title: string): string {
  return title
    .toLowerCase()
    .replace(/[^\w\s-]/g, '')
    .replace(/\s+/g, '-')
    .trim()
    .replace(/-+/g, '-')
}

export async function GET(
  request: Request,
  { params }: { params: { slug: string } }
) {
  try {
    const song = await prisma.song.findUnique({
      where: { slug: params.slug },
      include: {
        artist: true,
        album: true,
        genre: true,
      },
    })

    if (!song) {
      return NextResponse.json(
        { error: 'Song not found' },
        { status: 404 }
      )
    }

    // Increment view count only if not from admin (we can check later, but for now let's keep it as is)
    await prisma.song.update({
      where: { id: song.id },
      data: { viewCount: { increment: 1 } },
    })

    // Get related songs from same artist
    const relatedSongs = await prisma.song.findMany({
      where: {
        artistId: song.artistId,
        id: { not: song.id },
        status: song.status,
      },
      take: 5,
      include: { artist: { select: { name: true, slug: true } } },
    })

    return NextResponse.json({
      song,
      relatedSongs,
    })
  } catch (error) {
    console.error('Get song error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

export async function PUT(
  request: Request,
  { params }: { params: { slug: string } }
) {
  try {
    const user = await getCurrentUser()
    if (!user || !['SUPER_ADMIN', 'ADMIN', 'EDITOR'].includes(user.role)) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const data = await request.json()
    
    // Check if song exists
    const existingSong = await prisma.song.findUnique({
      where: { slug: params.slug }
    })
    
    if (!existingSong) {
      return NextResponse.json({ error: 'Song not found' }, { status: 404 })
    }

    // Handle slug if title changed
    let slug = existingSong.slug
    if (data.title && data.title !== existingSong.title) {
      slug = generateSlug(data.title)
      let counter = 1
      let existingSlugSong = await prisma.song.findUnique({ where: { slug } })
      while (existingSlugSong && existingSlugSong.id !== existingSong.id) {
        slug = `${generateSlug(data.title)}-${counter}`
        existingSlugSong = await prisma.song.findUnique({ where: { slug } })
        counter++
      }
    }

    const song = await prisma.song.update({
        where: { id: existingSong.id },
        data: {
          title: data.title || existingSong.title,
          slug,
          artistId: data.artistId ? parseInt(data.artistId) : existingSong.artistId,
          albumId: data.albumId ? parseInt(data.albumId) : data.albumId === '' ? null : existingSong.albumId,
          genreId: data.genreId ? parseInt(data.genreId) : data.genreId === '' ? null : existingSong.genreId,
          originalKey: data.originalKey || existingSong.originalKey,
          capo: data.capo ? parseInt(data.capo) : data.capo === '' ? null : existingSong.capo,
          bpm: data.bpm ? parseInt(data.bpm) : data.bpm === '' ? null : existingSong.bpm,
          difficulty: data.difficulty || existingSong.difficulty,
          releaseYear: data.releaseYear ? parseInt(data.releaseYear) : data.releaseYear === '' ? null : existingSong.releaseYear,
          description: data.description || existingSong.description,
          chordContent: data.chordContent || existingSong.chordContent,
          status: data.status as SongStatus || existingSong.status,
          isTrending: data.isTrending !== undefined ? data.isTrending : existingSong.isTrending,
          isFeatured: data.isFeatured !== undefined ? data.isFeatured : existingSong.isFeatured,
          metaTitle: data.metaTitle || existingSong.metaTitle,
          metaDescription: data.metaDescription || existingSong.metaDescription,
          seoKeywords: data.seoKeywords || existingSong.seoKeywords,
          updatedById: user.id,
          scheduledAt: data.scheduledAt ? new Date(data.scheduledAt) : data.scheduledAt === '' ? null : existingSong.scheduledAt,
        },
      })

    return NextResponse.json(song)
  } catch (error) {
    console.error('Update chord error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: { slug: string } }
) {
  try {
    const user = await getCurrentUser()
    if (!user || !['SUPER_ADMIN', 'ADMIN'].includes(user.role)) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const existingSong = await prisma.song.findUnique({
      where: { slug: params.slug }
    })
    
    if (!existingSong) {
      return NextResponse.json({ error: 'Song not found' }, { status: 404 })
    }

    await prisma.song.delete({
      where: { id: existingSong.id }
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Delete chord error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}