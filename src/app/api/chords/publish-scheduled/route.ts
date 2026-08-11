import { NextResponse } from 'next/server'
import prisma from '@/lib/db'
import { SongStatus } from '@prisma/client'
import { pingIndexNow, songUrl } from '@/lib/indexnow'

export async function POST() {
  try {
    const now = new Date()

    // Cari dulu lagu yang akan di-publish (untuk IndexNow)
    const dueSongs = await prisma.song.findMany({
      where: {
        scheduledAt: {
          lte: now,
          not: null,
        },
        status: SongStatus.DRAFT,
      },
      select: {
        slug: true,
        artist: { select: { slug: true } },
      },
    })

    const updatedSongs = await prisma.song.updateMany({
      where: {
        scheduledAt: {
          lte: now,
          not: null,
        },
        status: SongStatus.DRAFT,
      },
      data: {
        status: SongStatus.PUBLISHED,
        scheduledAt: null, // Clear scheduledAt after publishing
      },
    })

    // Auto-ping IndexNow untuk lagu yang baru di-publish terjadwal
    if (dueSongs.length > 0) {
      const urls = dueSongs.map((s) => songUrl(s.artist?.slug, s.slug))
      pingIndexNow(urls)
    }

    return NextResponse.json({ success: true, publishedCount: updatedSongs.count })
  } catch (error) {
    console.error('Publish scheduled songs error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
