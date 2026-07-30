'use client'

import { useEffect, useState, useCallback } from 'react'
import Link from 'next/link'
import { Music, Users, Tag, Eye, ShieldAlert, Copy, TrendingUp, ArrowRight, RefreshCw } from 'lucide-react'

interface DashboardData {
  totalViews: number
  totalSongs: number
  totalArtists: number
  totalUsers: number
  totalBotBlocks: number
  copyAttempts: number
  viewsToday: number
  topSongs: { id: number; title: string; slug: string; viewCount: number; artist: { name: string } }[]
  timestamp: string
}

export default function DashboardClient({ initialData }: { initialData: DashboardData }) {
  const [data, setData] = useState<DashboardData>(initialData)
  const [polling, setPolling] = useState(true)

  const fetchData = useCallback(async () => {
    try {
      const res = await fetch('/api/analytics/views')
      const json = await res.json()
      if (json.success) setData(json.data)
    } catch (err) {
      console.error('Dashboard fetch error:', err)
    }
  }, [])

  useEffect(() => {
    if (!polling) return
    const interval = setInterval(fetchData, 5000)
    return () => clearInterval(interval)
  }, [polling, fetchData])

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">Dashboard</h1>
          <p className="text-gray-600">Ringkasan aktivitas Chordtale.</p>
        </div>
        <div className="flex items-center gap-2 text-xs text-gray-400">
          <span className={`inline-block w-2 h-2 rounded-full ${polling ? 'bg-green-500 animate-pulse' : 'bg-gray-300'}`} />
          Auto-refresh 5 detik
          <button onClick={() => setPolling(!polling)} className="text-teal-600 hover:underline ml-1">
            {polling ? 'matikan' : 'hidupkan'}
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500 uppercase tracking-wide">Total Chord</p>
              <p className="text-3xl font-bold text-gray-900 mt-2 tabular-nums">{data.totalSongs}</p>
            </div>
            <div className="p-3 bg-cyan-100 rounded-full"><Music className="h-6 w-6 text-cyan-600" /></div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500 uppercase tracking-wide">Total Artis</p>
              <p className="text-3xl font-bold text-gray-900 mt-2 tabular-nums">{data.totalArtists}</p>
            </div>
            <div className="p-3 bg-cyan-100 rounded-full"><Users className="h-6 w-6 text-cyan-600" /></div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500 uppercase tracking-wide">Total Views</p>
              <p className="text-3xl font-bold text-gray-900 mt-2 tabular-nums">{data.totalViews.toLocaleString()}</p>
            </div>
            <div className="p-3 bg-cyan-100 rounded-full"><Eye className="h-6 w-6 text-cyan-600" /></div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500 uppercase tracking-wide">Views Hari Ini</p>
              <p className="text-3xl font-bold text-violet-700 mt-2 tabular-nums">{data.viewsToday.toLocaleString()}</p>
            </div>
            <div className="p-3 bg-violet-100 rounded-full"><TrendingUp className="h-6 w-6 text-violet-600" /></div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500 uppercase tracking-wide">Total User</p>
              <p className="text-3xl font-bold text-gray-900 mt-2 tabular-nums">{data.totalUsers}</p>
            </div>
            <div className="p-3 bg-cyan-100 rounded-full"><Users className="h-6 w-6 text-cyan-600" /></div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500 uppercase tracking-wide">Bot Diblokir</p>
              <p className="text-3xl font-bold text-gray-900 mt-2 tabular-nums">{data.totalBotBlocks}</p>
            </div>
            <div className="p-3 bg-red-100 rounded-full"><ShieldAlert className="h-6 w-6 text-red-600" /></div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500 uppercase tracking-wide">Copy Attempts</p>
              <p className="text-3xl font-bold text-gray-900 mt-2 tabular-nums">{data.copyAttempts}</p>
            </div>
            <div className="p-3 bg-red-100 rounded-full"><Copy className="h-6 w-6 text-red-600" /></div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500 uppercase tracking-wide">Trending</p>
              <Link href="/dashboard/chords" className="text-2xl font-bold text-teal-700 mt-2 flex items-center gap-1 hover:gap-2 transition-all">
                Kelola <ArrowRight className="h-5 w-5" />
              </Link>
            </div>
            <div className="p-3 bg-cyan-100 rounded-full"><TrendingUp className="h-6 w-6 text-cyan-600" /></div>
          </div>
        </div>
      </div>

      {/* Popular Chords */}
      <div className="bg-white rounded-3xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="p-6 border-b border-gray-200 flex items-center justify-between">
          <h2 className="text-xl font-semibold text-gray-900">Chord Paling Populer</h2>
          <span className="text-xs text-gray-400">Real-time</span>
        </div>
        <div className="divide-y divide-gray-200">
          {data.topSongs.map((song) => (
            <div key={song.id} className="p-6 flex items-center justify-between hover:bg-gray-50">
              <div>
                <p className="font-semibold text-gray-900 text-lg">{song.title}</p>
                <p className="text-sm text-gray-500">{song.artist?.name}</p>
              </div>
              <div className="text-right">
                <p className="text-sm font-medium text-gray-700 tabular-nums">{song.viewCount.toLocaleString()} views</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
