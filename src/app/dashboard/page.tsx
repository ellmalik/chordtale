import { redirect } from 'next/navigation'
import { getCurrentUser } from '@/lib/auth'
import prisma from '@/lib/db'
import DashboardClient from './DashboardClient'

export default async function DashboardPage() {
  const user = await getCurrentUser()
  
  if (!user) {
    redirect('/login')
  }

  // Initial data (akan di-refresh realtime oleh client component)
  const totalSongs = await prisma.song.count({ where: { status: 'PUBLISHED' } })
  const totalArtists = await prisma.artist.count()
  const totalUsers = await prisma.user.count()
  const totalViews = await prisma.song.aggregate({ _sum: { viewCount: true } })

  const topSongs = await prisma.song.findMany({
    where: { status: 'PUBLISHED' },
    include: { artist: { select: { name: true } } },
    orderBy: { viewCount: 'desc' },
    take: 5,
  })

  const initialData = {
    totalViews: totalViews._sum.viewCount || 0,
    totalSongs,
    totalArtists,
    totalUsers,
    totalBotBlocks: 0,
    copyAttempts: 0,
    viewsToday: 0,
    topSongs: topSongs.map(s => ({
      id: s.id,
      title: s.title,
      slug: s.slug,
      viewCount: s.viewCount,
      artist: { name: s.artist?.name || '' },
    })),
    timestamp: new Date().toISOString(),
  }

  return <DashboardClient initialData={initialData} />
}
