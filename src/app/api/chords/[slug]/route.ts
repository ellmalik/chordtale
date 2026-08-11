import { NextResponse } from 'next/server'
import prisma from '@/lib/db'
import { SongStatus } from '@prisma/client'
import { getCurrentUser } from '@/lib/auth'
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

// ==============================
// GET
// ==============================
export async function GET(
  request: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params

    const song = await prisma.song.findUnique({
      where: { slug },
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

    // Tambah jumlah view + log ke PageView (jangan sampai gagal mematikan response)
    const ua = (request.headers.get('user-agent') || '').slice(0, 191) || null
    const ip = (request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 
               request.headers.get('x-real-ip') || 
               '127.0.0.1').slice(0, 45)

    try {
      await Promise.all([
        prisma.song.update({
          where: { id: song.id },
          data: { viewCount: { increment: 1 } },
        }),
        prisma.pageView.create({
          data: {
            songId: song.id,
            path: `/chord/${song.artist?.slug || ''}/${song.slug}`,
            ipAddress: ip,
            userAgent: ua,
          },
        }),
      ])
    } catch (logError) {
      console.error('Failed to log page view:', logError)
    }

    // Lagu terkait dari artis yang sama
    const relatedSongs = await prisma.song.findMany({
      where: {
        artistId: song.artistId,
        id: {
          not: song.id,
        },
        status: song.status,
      },
      take: 5,
      include: {
        artist: {
          select: {
            name: true,
            slug: true,
          },
        },
      },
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

// ==============================
// PUT
// ==============================
export async function PUT(
  request: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    // Ambil slug dari params yang berupa Promise
    const { slug: routeSlug } = await params

    const user = await getCurrentUser()

    if (
      !user ||
      !['SUPER_ADMIN', 'ADMIN', 'EDITOR'].includes(user.role)
    ) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    const data = await request.json()

    // Cari lagu berdasarkan slug URL
    const existingSong = await prisma.song.findUnique({
      where: {
        slug: routeSlug,
      },
    })

    if (!existingSong) {
      return NextResponse.json(
        { error: 'Song not found' },
        { status: 404 }
      )
    }

    // Slug default
    let slug = existingSong.slug

    // Jika judul berubah, buat slug baru
    if (
      data.title &&
      data.title !== existingSong.title
    ) {
      const baseSlug = generateSlug(data.title)

      slug = baseSlug

      let counter = 1

      let existingSlugSong =
        await prisma.song.findUnique({
          where: { slug },
        })

      while (
        existingSlugSong &&
        existingSlugSong.id !== existingSong.id
      ) {
        slug = `${baseSlug}-${counter}`

        existingSlugSong =
          await prisma.song.findUnique({
            where: { slug },
          })

        counter++
      }
    }

    const song = await prisma.song.update({
      where: {
        id: existingSong.id,
      },

      data: {
        title:
          data.title || existingSong.title,

        slug,

        artistId: data.artistId
          ? parseInt(data.artistId, 10)
          : existingSong.artistId,

        albumId: data.albumId
          ? parseInt(data.albumId, 10)
          : data.albumId === ''
            ? null
            : existingSong.albumId,

        genreId: data.genreId
          ? parseInt(data.genreId, 10)
          : data.genreId === ''
            ? null
            : existingSong.genreId,

        originalKey:
          data.originalKey ||
          existingSong.originalKey,

        capo: data.capo
          ? parseInt(data.capo, 10)
          : data.capo === ''
            ? null
            : existingSong.capo,

        bpm: data.bpm
          ? parseInt(data.bpm, 10)
          : data.bpm === ''
            ? null
            : existingSong.bpm,

        difficulty:
          data.difficulty ||
          existingSong.difficulty,

        releaseYear: data.releaseYear
          ? parseInt(data.releaseYear, 10)
          : data.releaseYear === ''
            ? null
            : existingSong.releaseYear,

        description:
          data.description ||
          existingSong.description,

        chordContent:
          data.chordContent ||
          existingSong.chordContent,

        status: data.status
          ? (data.status as SongStatus)
          : existingSong.status,

        isTrending:
          data.isTrending !== undefined
            ? data.isTrending
            : existingSong.isTrending,

        isFeatured:
          data.isFeatured !== undefined
            ? data.isFeatured
            : existingSong.isFeatured,

        metaTitle:
          data.metaTitle ||
          existingSong.metaTitle,

        metaDescription:
          data.metaDescription ||
          existingSong.metaDescription,

        seoKeywords:
          data.seoKeywords ||
          existingSong.seoKeywords,

        youtubeVideoId:
          data.youtubeVideoId !== undefined
            ? data.youtubeVideoId
            : existingSong.youtubeVideoId,

        updatedById: user.id,

        scheduledAt: data.scheduledAt
          ? new Date(data.scheduledAt)
          : data.scheduledAt === ''
            ? null
            : existingSong.scheduledAt,
      },
    })

    // Auto-ping IndexNow saat lagu berstatus PUBLISHED (publish / update konten)
    if (song.status === SongStatus.PUBLISHED) {
      const artist = await prisma.artist.findUnique({
        where: { id: song.artistId },
        select: { slug: true },
      })
      pingIndexNow([songUrl(artist?.slug, song.slug)])
    }

    return NextResponse.json(song)
  } catch (error) {
    console.error('Update chord error:', error)

    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

// ==============================
// DELETE
// ==============================
export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    // Ambil slug dari Promise
    const { slug: routeSlug } = await params

    const user = await getCurrentUser()

    if (
      !user ||
      !['SUPER_ADMIN', 'ADMIN'].includes(user.role)
    ) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    const existingSong = await prisma.song.findUnique({
      where: {
        slug: routeSlug,
      },
    })

    if (!existingSong) {
      return NextResponse.json(
        { error: 'Song not found' },
        { status: 404 }
      )
    }

    await prisma.song.delete({
      where: {
        id: existingSong.id,
      },
    })

    return NextResponse.json({
      success: true,
    })
  } catch (error) {
    console.error('Delete chord error:', error)

    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
