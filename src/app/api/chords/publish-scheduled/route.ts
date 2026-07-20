import { NextResponse } from 'next/server'
import prisma from '@/lib/db'
import { SongStatus } from '@prisma/client'

export async function POST() {
  try {
    const now = new Date()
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

    return NextResponse.json({ success: true, publishedCount: updatedSongs.count })
  } catch (error) {
    console.error('Publish scheduled songs error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
