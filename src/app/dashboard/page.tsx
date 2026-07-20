import Link from 'next/link'
import { redirect } from 'next/navigation'
import { getCurrentUser } from '@/lib/auth'
import prisma from '@/lib/db'
import { Music, Users, Tag, Eye, ShieldAlert, Copy, TrendingUp, ArrowRight } from 'lucide-react'

export default async function DashboardPage() {
  const user = await getCurrentUser()
  
  if (!user) {
    redirect('/login')
  }

  // Get statistics
  const totalUsers = await prisma.user.count()
  const totalChords = await prisma.song.count({ where: { status: 'PUBLISHED' } })
  const totalArtists = await prisma.artist.count()
  const totalGenres = await prisma.genre.count()
  const totalViews = await prisma.song.aggregate({ _sum: { viewCount: true } })
  
  // Get popular songs
  const popularSongs = await prisma.song.findMany({
    where: { status: 'PUBLISHED' },
    include: { artist: true },
    orderBy: { viewCount: 'desc' },
    take: 5,
  })

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-800">Dashboard</h1>
        <p className="text-gray-600">Ringkasan aktivitas Chordbase.</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Total Chord */}
        <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500 uppercase tracking-wide">Total Chord</p>
              <p className="text-3xl font-bold text-gray-900 mt-2">{totalChords}</p>
            </div>
            <div className="p-3 bg-cyan-100 rounded-full">
              <Music className="h-6 w-6 text-cyan-600" />
            </div>
          </div>
        </div>

        {/* Total Artis */}
        <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500 uppercase tracking-wide">Total Artis</p>
              <p className="text-3xl font-bold text-gray-900 mt-2">{totalArtists}</p>
            </div>
            <div className="p-3 bg-cyan-100 rounded-full">
              <Users className="h-6 w-6 text-cyan-600" />
            </div>
          </div>
        </div>

        {/* Total Genre */}
        <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500 uppercase tracking-wide">Total Genre</p>
              <p className="text-3xl font-bold text-gray-900 mt-2">{totalGenres}</p>
            </div>
            <div className="p-3 bg-cyan-100 rounded-full">
              <Tag className="h-6 w-6 text-cyan-600" />
            </div>
          </div>
        </div>

        {/* Total User */}
        <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500 uppercase tracking-wide">Total User</p>
              <p className="text-3xl font-bold text-gray-900 mt-2">{totalUsers}</p>
            </div>
            <div className="p-3 bg-cyan-100 rounded-full">
              <Users className="h-6 w-6 text-cyan-600" />
            </div>
          </div>
        </div>

        {/* Total Views */}
        <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500 uppercase tracking-wide">Total Views</p>
              <p className="text-3xl font-bold text-gray-900 mt-2">{(totalViews._sum.viewCount || 0)}</p>
            </div>
            <div className="p-3 bg-cyan-100 rounded-full">
              <Eye className="h-6 w-6 text-cyan-600" />
            </div>
          </div>
        </div>

        {/* Bot Diblokir */}
        <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500 uppercase tracking-wide">Bot Diblokir</p>
              <p className="text-3xl font-bold text-gray-900 mt-2">0</p>
            </div>
            <div className="p-3 bg-red-100 rounded-full">
              <ShieldAlert className="h-6 w-6 text-red-600" />
            </div>
          </div>
        </div>

        {/* Percobaan Copy */}
        <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500 uppercase tracking-wide">Percobaan Copy</p>
              <p className="text-3xl font-bold text-gray-900 mt-2">0</p>
            </div>
            <div className="p-3 bg-red-100 rounded-full">
              <Copy className="h-6 w-6 text-red-600" />
            </div>
          </div>
        </div>

        {/* Trending */}
        <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500 uppercase tracking-wide">Trending</p>
              <Link href="/dashboard/chords" className="text-2xl font-bold text-teal-700 mt-2 flex items-center gap-1 hover:gap-2 transition-all">
                Kelola <ArrowRight className="h-5 w-5" />
              </Link>
            </div>
            <div className="p-3 bg-cyan-100 rounded-full">
              <TrendingUp className="h-6 w-6 text-cyan-600" />
            </div>
          </div>
        </div>
      </div>

      {/* Popular Chords */}
      <div className="bg-white rounded-3xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="p-6 border-b border-gray-200">
          <h2 className="text-xl font-semibold text-gray-900">Chord Paling Populer</h2>
        </div>
        <div className="divide-y divide-gray-200">
          {popularSongs.map((song) => (
            <div key={song.id} className="p-6 flex items-center justify-between hover:bg-gray-50">
              <div>
                <p className="font-semibold text-gray-900 text-lg">{song.title}</p>
                <p className="text-sm text-gray-500">{song.artist?.name}</p>
              </div>
              <div className="text-right">
                <p className="text-sm text-gray-500">{song.viewCount.toLocaleString()} views</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
