import { NextResponse } from 'next/server'
import prisma from '@/lib/db'

export const dynamic = 'force-dynamic'

export async function GET() {
  try {
    const now = new Date()
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())

    // --- Daily breakdown (30 hari terakhir) ---
    const thirtyDaysAgo = new Date(today)
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 29)

    const dailyRaw = await prisma.$queryRawUnsafe<Array<{ date: string; total: bigint }>>(
      `SELECT DATE(createdAt) as date, COUNT(*) as total
       FROM PageView
       WHERE createdAt >= ?
       GROUP BY DATE(createdAt)
       ORDER BY date ASC`,
      thirtyDaysAgo
    )

    // Fill missing days with 0
    const dailyMap = new Map<string, number>()
    for (const row of dailyRaw) {
      dailyMap.set(row.date, Number(row.total))
    }
    const dailyLabels: string[] = []
    const dailyValues: number[] = []
    for (let i = 0; i < 30; i++) {
      const d = new Date(today)
      d.setDate(d.getDate() - (29 - i))
      const key = d.toISOString().split('T')[0]
      dailyLabels.push(key)
      dailyValues.push(dailyMap.get(key) || 0)
    }

    // --- Weekly breakdown (12 minggu terakhir) ---
    const weeklyRaw = await prisma.$queryRawUnsafe<Array<{ year: number; week: number; total: bigint }>>(
      `SELECT YEAR(createdAt) as year, WEEK(createdAt, 1) as week, COUNT(*) as total
       FROM PageView
       WHERE createdAt >= DATE_SUB(CURDATE(), INTERVAL 12 WEEK)
       GROUP BY YEAR(createdAt), WEEK(createdAt, 1)
       ORDER BY year ASC, week ASC`
    )

    const weeklyLabels: string[] = []
    const weeklyValues: number[] = []
    for (const row of weeklyRaw) {
      weeklyLabels.push(`W${row.week}`)
      weeklyValues.push(Number(row.total))
    }

    // --- Monthly breakdown (12 bulan terakhir) ---
    const monthlyRaw = await prisma.$queryRawUnsafe<Array<{ year: number; month: number; total: bigint }>>(
      `SELECT YEAR(createdAt) as year, MONTH(createdAt) as month, COUNT(*) as total
       FROM PageView
       WHERE createdAt >= DATE_SUB(CURDATE(), INTERVAL 12 MONTH)
       GROUP BY YEAR(createdAt), MONTH(createdAt)
       ORDER BY year ASC, month ASC`
    )

    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des']
    const monthlyLabels: string[] = []
    const monthlyValues: number[] = []
    for (const row of monthlyRaw) {
      monthlyLabels.push(`${monthNames[row.month - 1]} ${row.year}`)
      monthlyValues.push(Number(row.total))
    }

    // --- Yearly breakdown ---
    const yearlyRaw = await prisma.$queryRawUnsafe<Array<{ year: number; total: bigint }>>(
      `SELECT YEAR(createdAt) as year, COUNT(*) as total
       FROM PageView
       GROUP BY YEAR(createdAt)
       ORDER BY year ASC`
    )

    const yearlyLabels: string[] = []
    const yearlyValues: number[] = []
    for (const row of yearlyRaw) {
      yearlyLabels.push(String(row.year))
      yearlyValues.push(Number(row.total))
    }

    // --- Summary stats ---
    const todayTotal = dailyMap.get(today.toISOString().split('T')[0]) || 0
    const yesterday = new Date(today)
    yesterday.setDate(yesterday.getDate() - 1)
    const yesterdayTotal = dailyMap.get(yesterday.toISOString().split('T')[0]) || 0

    const thisWeekStart = new Date(today)
    thisWeekStart.setDate(thisWeekStart.getDate() - thisWeekStart.getDay() + 1)
    let thisWeekTotal = 0
    for (const [dateKey, val] of dailyMap) {
      const d = new Date(dateKey)
      if (d >= thisWeekStart) thisWeekTotal += val
    }

    const thisMonthTotal = monthlyValues.length > 0 ? monthlyValues[monthlyValues.length - 1] : 0

    return NextResponse.json({
      success: true,
      data: {
        summary: {
          today: todayTotal,
          yesterday: yesterdayTotal,
          thisWeek: thisWeekTotal,
          thisMonth: thisMonthTotal,
        },
        daily: { labels: dailyLabels, values: dailyValues },
        weekly: { labels: weeklyLabels, values: weeklyValues },
        monthly: { labels: monthlyLabels, values: monthlyValues },
        yearly: { labels: yearlyLabels, values: yearlyValues },
        timestamp: now.toISOString(),
      },
    })
  } catch (error) {
    console.error('Timeline error:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to fetch timeline' },
      { status: 500 }
    )
  }
}
