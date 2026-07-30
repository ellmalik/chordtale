import { NextResponse } from 'next/server'
import prisma from '@/lib/db'
import fs from 'fs'
import path from 'path'

export const dynamic = 'force-dynamic'

function getBaseline(): { baselineAt: string; totalViews: number } | null {
  try {
    const filePath = path.join(process.cwd(), 'view-baseline.json')
    if (!fs.existsSync(filePath)) return null
    const raw = JSON.parse(fs.readFileSync(filePath, 'utf-8'))
    const total = raw.songs?.reduce((s: number, x: { viewCount: number }) => s + x.viewCount, 0) ?? 0
    return { baselineAt: raw.baselineAt, totalViews: total }
  } catch {
    return null
  }
}

export async function GET() {
  try {
    // Total views dari semua song
    const totalViewsAgg = await prisma.song.aggregate({
      _sum: { viewCount: true },
    })
    const totalViews = totalViewsAgg._sum.viewCount || 0

    // Baseline
    const baseline = getBaseline()
    const viewsToday = baseline ? totalViews - baseline.totalViews : totalViews

    // Total published songs
    const totalSongs = await prisma.song.count({
      where: { status: 'PUBLISHED' },
    })

    // Top 10 songs by views today (since baseline)
    const allSongs = await prisma.song.findMany({
      where: { status: 'PUBLISHED' },
      select: {
        id: true,
        title: true,
        slug: true,
        viewCount: true,
        artist: { select: { name: true, slug: true } },
      },
      orderBy: { viewCount: 'desc' },
      take: 10,
    })

    // Top 10 by delta (if baseline exists)
    let topSongsToday = allSongs
    if (baseline) {
      const baselineMap = new Map<number, number>()
      try {
        const filePath = path.join(process.cwd(), 'view-baseline.json')
        const raw = JSON.parse(fs.readFileSync(filePath, 'utf-8'))
        for (const s of raw.songs) {
          baselineMap.set(s.id, s.viewCount)
        }
      } catch {}
      topSongsToday = allSongs
        .map((s) => ({
          ...s,
          delta: s.viewCount - (baselineMap.get(s.id) ?? 0),
        }))
        .filter((s) => s.delta > 0)
        .sort((a, b) => b.delta - a.delta)
        .slice(0, 10)
    }

    // Bot blocks count
    const totalBotBlocks = await prisma.botLog.count({
      where: { blocked: true },
    })

    // Total comments
    const totalComments = await prisma.comment.count()
    const pendingComments = await prisma.comment.count({
      where: { status: 'PENDING' },
    })

    // Total users
    const totalUsers = await prisma.user.count()

    // Total artists
    const totalArtists = await prisma.artist.count()

    // Copy attempts
    const copyAttempts = await prisma.copyAttemptLog.count()

    // Recent activity - last 5 bot blocks
    const recentBotBlocks = await prisma.botLog.findMany({
      where: { blocked: true },
      orderBy: { createdAt: 'desc' },
      take: 5,
      select: {
        ipAddress: true,
        reason: true,
        createdAt: true,
      },
    })

    return NextResponse.json({
      success: true,
      data: {
        totalViews,
        totalSongs,
        totalArtists,
        totalUsers,
        totalBotBlocks,
        totalComments,
        pendingComments,
        copyAttempts,
        viewsToday: Math.max(0, viewsToday),
        baselineAt: baseline?.baselineAt ?? null,
        topSongs: allSongs,
        topSongsToday,
        recentBotBlocks,
        timestamp: new Date().toISOString(),
      },
    })
  } catch (error) {
    console.error('Analytics error:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to fetch analytics' },
      { status: 500 }
    )
  }
}
