import { NextResponse } from 'next/server'
import prisma from '@/lib/db'
import { SongStatus } from '@prisma/client'
import { getCurrentUser } from '@/lib/auth'
import { pingIndexNow, songUrl } from '@/lib/indexnow'

// ==============================
// POST /api/chords/bulk
// Ubah status banyak chord sekaligus (publish/draft/archive massal)
// Body: { ids: number[], status: SongStatus }
// ==============================
export async function POST(request: Request) {
  try {
    const user = await getCurrentUser()
    if (!user || !['SUPER_ADMIN', 'ADMIN', 'EDITOR'].includes(user.role)) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const { ids, status } = body

    if (!Array.isArray(ids) || ids.length === 0) {
      return NextResponse.json(
        { error: 'ids wajib diisi (array angka)' },
        { status: 400 }
      )
    }

    const validStatuses: SongStatus[] = [
      SongStatus.DRAFT,
      SongStatus.PUBLISHED,
      SongStatus.ARCHIVED,
    ]
    if (!validStatuses.includes(status)) {
      return NextResponse.json(
        { error: `status tidak valid, gunakan: ${validStatuses.join(', ')}` },
        { status: 400 }
      )
    }

    const numericIds = ids
      .map((id: unknown) => Number(id))
      .filter((id: number) => Number.isInteger(id) && id > 0)

    if (numericIds.length === 0) {
      return NextResponse.json(
        { error: 'tidak ada id valid' },
        { status: 400 }
      )
    }

    const result = await prisma.song.updateMany({
      where: {
        id: { in: numericIds },
      },
      data: {
        status,
        updatedById: user.id,
      },
    })

    // Auto-ping IndexNow untuk semua lagu yang baru di-publish massal
    if (status === SongStatus.PUBLISHED) {
      const publishedSongs = await prisma.song.findMany({
        where: { id: { in: numericIds } },
        select: { slug: true, artist: { select: { slug: true } } },
      })
      const urls = publishedSongs.map((s) => songUrl(s.artist?.slug, s.slug))
      pingIndexNow(urls)
    }

    return NextResponse.json({
      success: true,
      count: result.count,
      status,
    })
  } catch (error) {
    console.error('Bulk update chords error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
