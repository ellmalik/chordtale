import { NextResponse } from 'next/server'
import prisma from '@/lib/db'
import fs from 'fs'
import path from 'path'

export async function POST() {
  try {
    // Ambil semua viewCount dari database
    const songs = await prisma.song.findMany({
      select: { id: true, viewCount: true },
    })

    const baseline = {
      baselineAt: new Date().toISOString(),
      songs: songs.map((s) => ({ id: s.id, viewCount: s.viewCount })),
    }

    const filePath = path.join(process.cwd(), 'view-baseline.json')
    fs.writeFileSync(filePath, JSON.stringify(baseline, null, 2))

    const totalViews = songs.reduce((sum, s) => sum + s.viewCount, 0)

    return NextResponse.json({
      success: true,
      message: 'Baseline berhasil direset',
      baselineAt: baseline.baselineAt,
      totalViews,
    })
  } catch (error) {
    console.error('Reset baseline error:', error)
    return NextResponse.json(
      { success: false, error: 'Gagal mereset baseline' },
      { status: 500 }
    )
  }
}
