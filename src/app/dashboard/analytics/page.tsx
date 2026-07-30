'use client'

import { useEffect, useState, useCallback } from 'react'
import {
  Eye,
  Music,
  Users,
  User,
  ShieldAlert,
  Copy,
  MessageSquare,
  TrendingUp,
  RefreshCw,
  Bot,
  RotateCcw,
  Calendar,
  BarChart,
  Wifi,
} from 'lucide-react'

interface TopSong {
  id: number
  title: string
  slug: string
  viewCount: number
  delta?: number
  artist: { name: string; slug: string }
}

interface AnalyticsData {
  totalViews: number
  totalSongs: number
  totalArtists: number
  totalUsers: number
  totalBotBlocks: number
  totalComments: number
  pendingComments: number
  copyAttempts: number
  viewsToday: number
  baselineAt: string | null
  topSongs: TopSong[]
  topSongsToday: TopSong[]
  recentBotBlocks: { ipAddress: string | null; reason: string | null; createdAt: string }[]
  timestamp: string
}

interface TimelineData {
  summary: { today: number; yesterday: number; thisWeek: number; thisMonth: number }
  daily: { labels: string[]; values: number[] }
  weekly: { labels: string[]; values: number[] }
  monthly: { labels: string[]; values: number[] }
  yearly: { labels: string[]; values: number[] }
  timestamp: string
}

function formatNumber(num: number): string {
  if (num >= 1_000_000) return (num / 1_000_000).toFixed(1) + 'Jt'
  if (num >= 1_000) return (num / 1_000).toFixed(1) + 'Rb'
  return num.toLocaleString()
}

function timeAgo(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime()
  const mins = Math.floor(diff / 60000)
  if (mins < 1) return 'baru saja'
  if (mins < 60) return `${mins}m lalu`
  const hours = Math.floor(mins / 60)
  if (hours < 24) return `${hours}j lalu`
  return `${Math.floor(hours / 24)}h lalu`
}

function formatDate(dateStr: string): string {
  const d = new Date(dateStr)
  return d.toLocaleDateString('id-ID', {
    day: 'numeric', month: 'short', year: 'numeric',
    hour: '2-digit', minute: '2-digit',
    timeZone: 'Asia/Jakarta',
  })
}

interface OnlineData {
  realUsersOnline: number
  recentSessions: { ip: string; path: string; lastSeen: string }[]
  timestamp: string
}

function formatLabel(label: string): string {
  const d = new Date(label + 'T00:00:00')
  return d.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', timeZone: 'UTC' })
}

function BarChartView({ labels, values, color, maxBar }: {
  labels: string[]
  values: number[]
  color: string
  maxBar?: number
}) {
  const max = maxBar ?? Math.max(...values, 1)
  if (values.length === 0) {
    return <div className="text-center text-gray-400 py-8">Belum ada data.</div>
  }
  return (
    <div className="flex items-end gap-1 h-32">
      {values.map((v, i) => {
        const h = Math.max((v / max) * 100, 2)
        return (
          <div key={i} className="flex-1 flex flex-col items-center gap-1 group relative">
            <div className="absolute -top-6 text-xs text-gray-500 opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
              {v}
            </div>
            <div
              className="w-full rounded-t transition-all hover:opacity-80"
              style={{ height: `${h}%`, backgroundColor: color, minHeight: '2px' }}
            />
            <span className="text-[10px] text-gray-400 -rotate-45 origin-left whitespace-nowrap mt-1">
              {labels.length > 30 ? labels[i].slice(5) : labels[i]}
            </span>
          </div>
        )
      })}
    </div>
  )
}

type TimeRange = 'daily' | 'weekly' | 'monthly' | 'yearly'

export default function AnalyticsPage() {
  const [data, setData] = useState<AnalyticsData | null>(null)
  const [timeline, setTimeline] = useState<TimelineData | null>(null)
  const [loading, setLoading] = useState(true)
  const [resetting, setResetting] = useState(false)
  const [showAllTime, setShowAllTime] = useState(false)
  const [polling, setPolling] = useState(true)
  const [timeRange, setTimeRange] = useState<TimeRange>('daily')
  const [onlineUsers, setOnlineUsers] = useState<OnlineData | null>(null)

  const fetchData = useCallback(async () => {
    try {
      const [res, timelineRes, pingRes] = await Promise.all([
        fetch('/api/analytics/views'),
        fetch('/api/analytics/timeline'),
        fetch('/api/analytics/ping'),
      ])
      const json = await res.json()
      const timelineJson = await timelineRes.json()
      const pingJson = await pingRes.json()
      if (json.success) setData(json.data)
      if (timelineJson.success) setTimeline(timelineJson.data)
      if (pingJson.success) setOnlineUsers(pingJson.data)
    } catch (err) {
      console.error('Failed to fetch analytics:', err)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchData()
    if (!polling) return
    const interval = setInterval(fetchData, 5000)
    return () => clearInterval(interval)
  }, [polling, fetchData])

  const handleReset = async () => {
    setResetting(true)
    try {
      const res = await fetch('/api/analytics/baseline', { method: 'POST' })
      const json = await res.json()
      if (json.success) await fetchData()
    } catch (err) {
      console.error('Reset baseline failed:', err)
    } finally {
      setResetting(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <RefreshCw className="h-8 w-8 text-teal-500 animate-spin" />
      </div>
    )
  }

  const timelineData = {
    daily: timeline?.daily ?? { labels: [], values: [] },
    weekly: timeline?.weekly ?? { labels: [], values: [] },
    monthly: timeline?.monthly ?? { labels: [], values: [] },
    yearly: timeline?.yearly ?? { labels: [], values: [] },
  }

  const colorMap: Record<TimeRange, string> = {
    daily: '#0d9488',
    weekly: '#7c3aed',
    monthly: '#d97706',
    yearly: '#dc2626',
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">Analytics</h1>
          <p className="text-gray-500 text-sm mt-1">
            Auto-refresh setiap 5 detik &middot;{' '}
            {data?.timestamp
              ? new Date(data.timestamp).toLocaleTimeString('id-ID', {
                  hour: '2-digit', minute: '2-digit', second: '2-digit',
                  timeZone: 'Asia/Jakarta',
                })
              : '—'}
            {data?.baselineAt && (
              <> &middot; Baseline: {formatDate(data.baselineAt)}</>
            )}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={handleReset}
            disabled={resetting}
            className="flex items-center gap-2 px-4 py-2 bg-amber-500 text-white rounded-xl hover:bg-amber-600 disabled:opacity-50 transition-colors text-sm"
          >
            <RotateCcw className={`h-4 w-4 ${resetting ? 'animate-spin' : ''}`} />
            Reset Hari Ini
          </button>
          <button
            onClick={() => setShowAllTime(!showAllTime)}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl transition-colors text-sm border ${
              showAllTime
                ? 'bg-teal-50 border-teal-200 text-teal-700'
                : 'bg-white border-gray-200 text-gray-600 hover:bg-gray-50'
            }`}
          >
            <Calendar className="h-4 w-4" />
            All-time
          </button>
        </div>
      </div>

      {/* Hero Card */}
      {showAllTime ? (
        <div className="bg-gradient-to-br from-teal-500 to-teal-700 rounded-3xl p-8 text-white shadow-lg">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-teal-100 text-sm font-medium uppercase tracking-wider">Total Views &mdash; All-time</p>
              <p className="text-5xl font-bold mt-2 tabular-nums">{data ? formatNumber(data.totalViews) : '—'}</p>
            </div>
            <div className="p-4 bg-white/20 rounded-full"><Eye className="h-12 w-12" /></div>
          </div>
          <div className="mt-4 flex gap-4 text-sm text-teal-100">
            <span>{data?.totalSongs ?? 0} chord</span><span>&middot;</span>
            <span>{data?.totalArtists ?? 0} artis</span>
          </div>
        </div>
      ) : (
        <div className="bg-gradient-to-br from-violet-500 to-indigo-600 rounded-3xl p-8 text-white shadow-lg">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-violet-100 text-sm font-medium uppercase tracking-wider">Views Hari Ini &mdash; Sejak Baseline</p>
              <p className="text-6xl font-bold mt-2 tabular-nums">{data ? formatNumber(data.viewsToday) : '—'}</p>
              {data?.baselineAt && (
                <p className="text-violet-200 text-sm mt-2">Dari total {formatNumber(data.totalViews)} sepanjang masa</p>
              )}
            </div>
            <div className="p-4 bg-white/20 rounded-full"><TrendingUp className="h-12 w-12" /></div>
          </div>
        </div>
      )}

      {/* === REAL USERS ONLINE === */}
      <div className="bg-white rounded-3xl shadow-sm border border-gray-200 p-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="relative">
              <Wifi className="h-8 w-8 text-green-600" />
              <span className="absolute -top-1 -right-1 w-3 h-3 bg-green-500 rounded-full animate-ping" />
              <span className="absolute -top-1 -right-1 w-3 h-3 bg-green-500 rounded-full" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-gray-900">Online Sekarang</h2>
              <p className="text-sm text-gray-500">Pengunjung real (bukan bot)</p>
            </div>
          </div>
          <div className="text-right">
            <p className="text-4xl font-bold text-green-600 tabular-nums">
              {onlineUsers?.realUsersOnline ?? 0}
            </p>
            <p className="text-xs text-gray-400">user aktif</p>
          </div>
        </div>

        {/* Recent sessions */}
        {onlineUsers?.recentSessions && onlineUsers.recentSessions.length > 0 && (
          <div className="mt-4 pt-4 border-t border-gray-100">
            <p className="text-xs font-medium text-gray-500 uppercase mb-2">Aktivitas Terbaru</p>
            <div className="space-y-2">
              {onlineUsers.recentSessions.slice(0, 5).map((s, i) => (
                <div key={i} className="flex items-center justify-between text-sm">
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-green-400" />
                    <span className="text-gray-400 font-mono text-xs">{s.ip}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-gray-500 text-xs max-w-[200px] truncate">
                      {s.path || '/'}
                    </span>
                    <span className="text-gray-400 text-xs">{timeAgo(s.lastSeen)}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {(!onlineUsers?.recentSessions || onlineUsers.recentSessions.length === 0) && (
          <div className="mt-4 pt-4 border-t border-gray-100 text-center text-gray-400 text-sm">
            Belum ada pengunjung aktif saat ini.
          </div>
        )}
      </div>

      {/* === TIMELINE SECTION === */}
      <div className="bg-white rounded-3xl shadow-sm border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
            <BarChart className="h-5 w-5 text-teal-600" />
            Riwayat Views
          </h2>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <div className="bg-teal-50 rounded-xl p-4 text-center">
            <p className="text-xs font-medium text-teal-600 uppercase">Hari Ini</p>
            <p className="text-2xl font-bold text-teal-700 mt-1">{timeline?.summary.today ?? 0}</p>
          </div>
          <div className="bg-blue-50 rounded-xl p-4 text-center">
            <p className="text-xs font-medium text-blue-600 uppercase">Kemarin</p>
            <p className="text-2xl font-bold text-blue-700 mt-1">{timeline?.summary.yesterday ?? 0}</p>
          </div>
          <div className="bg-violet-50 rounded-xl p-4 text-center">
            <p className="text-xs font-medium text-violet-600 uppercase">Minggu Ini</p>
            <p className="text-2xl font-bold text-violet-700 mt-1">{timeline?.summary.thisWeek ?? 0}</p>
          </div>
          <div className="bg-amber-50 rounded-xl p-4 text-center">
            <p className="text-xs font-medium text-amber-600 uppercase">Bulan Ini</p>
            <p className="text-2xl font-bold text-amber-700 mt-1">{timeline?.summary.thisMonth ?? 0}</p>
          </div>
        </div>

        {/* Time Range Tabs */}
        <div className="flex gap-2 mb-4">
          {[
            { key: 'daily' as TimeRange, label: 'Harian', emoji: '📅' },
            { key: 'weekly' as TimeRange, label: 'Mingguan', emoji: '📊' },
            { key: 'monthly' as TimeRange, label: 'Bulanan', emoji: '📈' },
            { key: 'yearly' as TimeRange, label: 'Tahunan', emoji: '📆' },
          ].map((tab) => (
            <button
              key={tab.key}
              onClick={() => setTimeRange(tab.key)}
              className={`px-4 py-2 rounded-xl text-sm font-medium transition-colors ${
                timeRange === tab.key
                  ? 'bg-teal-100 text-teal-700'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              {tab.emoji} {tab.label}
            </button>
          ))}
        </div>

        {/* Chart */}
        <div className="pt-4">
          {timeRange === 'daily' && (
            <>
              <p className="text-sm text-gray-500 mb-3">30 hari terakhir</p>
              <BarChartView
                labels={timelineData.daily.labels}
                values={timelineData.daily.values}
                color={colorMap.daily}
              />
            </>
          )}
          {timeRange === 'weekly' && (
            <>
              <p className="text-sm text-gray-500 mb-3">12 minggu terakhir</p>
              <BarChartView
                labels={timelineData.weekly.labels}
                values={timelineData.weekly.values}
                color={colorMap.weekly}
              />
            </>
          )}
          {timeRange === 'monthly' && (
            <>
              <p className="text-sm text-gray-500 mb-3">12 bulan terakhir</p>
              <BarChartView
                labels={timelineData.monthly.labels}
                values={timelineData.monthly.values}
                color={colorMap.monthly}
              />
            </>
          )}
          {timeRange === 'yearly' && (
            <>
              <p className="text-sm text-gray-500 mb-3">Per tahun</p>
              <BarChartView
                labels={timelineData.yearly.labels}
                values={timelineData.yearly.values}
                color={colorMap.yearly}
              />
            </>
          )}
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-gray-500 uppercase">Chord</p>
              <p className="text-2xl font-bold text-gray-900 mt-1">{data?.totalSongs ?? 0}</p>
            </div>
            <Music className="h-8 w-8 text-cyan-500" />
          </div>
        </div>
        <div className="bg-white p-5 rounded-2xl shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-gray-500 uppercase">Artis</p>
              <p className="text-2xl font-bold text-gray-900 mt-1">{data?.totalArtists ?? 0}</p>
            </div>
            <Users className="h-8 w-8 text-violet-500" />
          </div>
        </div>
        <div className="bg-white p-5 rounded-2xl shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-gray-500 uppercase">User</p>
              <p className="text-2xl font-bold text-gray-900 mt-1">{data?.totalUsers ?? 0}</p>
            </div>
            <User className="h-8 w-8 text-blue-500" />
          </div>
        </div>
        <div className="bg-white p-5 rounded-2xl shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-gray-500 uppercase">Komentar</p>
              <p className="text-2xl font-bold text-gray-900 mt-1">{data?.totalComments ?? 0}</p>
            </div>
            <MessageSquare className="h-8 w-8 text-green-500" />
          </div>
        </div>
        <div className="bg-white p-5 rounded-2xl shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-gray-500 uppercase">Pending Komentar</p>
              <p className="text-2xl font-bold text-amber-600 mt-1">{data?.pendingComments ?? 0}</p>
            </div>
            <MessageSquare className="h-8 w-8 text-amber-500" />
          </div>
        </div>
        <div className="bg-white p-5 rounded-2xl shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-gray-500 uppercase">Bot Diblokir</p>
              <p className="text-2xl font-bold text-red-600 mt-1">{data?.totalBotBlocks ?? 0}</p>
            </div>
            <ShieldAlert className="h-8 w-8 text-red-500" />
          </div>
        </div>
        <div className="bg-white p-5 rounded-2xl shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-gray-500 uppercase">Copy Attempts</p>
              <p className="text-2xl font-bold text-orange-600 mt-1">{data?.copyAttempts ?? 0}</p>
            </div>
            <Copy className="h-8 w-8 text-orange-500" />
          </div>
        </div>
      </div>

      {/* Top Songs */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {!showAllTime && (
          <div className="bg-white rounded-3xl shadow-sm border border-gray-200 overflow-hidden">
            <div className="p-5 border-b border-gray-200 flex items-center justify-between">
              <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                <TrendingUp className="h-5 w-5 text-indigo-600" />
                Paling Populer Hari Ini
              </h2>
              <span className="text-xs text-gray-400">Sejak baseline</span>
            </div>
            <div className="divide-y divide-gray-100">
              {data?.topSongsToday && data.topSongsToday.length > 0 ? (
                data.topSongsToday.map((song, idx) => (
                  <div key={song.id} className="px-5 py-3 flex items-center gap-4 hover:bg-gray-50 transition-colors">
                    <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                      idx === 0 ? 'bg-yellow-100 text-yellow-700' :
                      idx === 1 ? 'bg-gray-200 text-gray-600' :
                      idx === 2 ? 'bg-amber-100 text-amber-700' :
                      'bg-gray-100 text-gray-500'
                    }`}>{idx + 1}</span>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-gray-900 truncate">{song.title}</p>
                      <p className="text-sm text-gray-500 truncate">{song.artist.name}</p>
                    </div>
                    <div className="flex items-center gap-1 text-sm font-semibold text-indigo-600 tabular-nums">
                      <Eye className="h-4 w-4" />+{song.delta?.toLocaleString() ?? 0}
                    </div>
                  </div>
                ))
              ) : (
                <div className="p-8 text-center text-gray-400">Belum ada views baru hari ini.</div>
              )}
            </div>
          </div>
        )}

        {showAllTime ? (
          <div className="bg-white rounded-3xl shadow-sm border border-gray-200 overflow-hidden">
            <div className="p-5 border-b border-gray-200 flex items-center justify-between">
              <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                <TrendingUp className="h-5 w-5 text-teal-600" />
                Chord Terpopuler
              </h2>
              <span className="text-xs text-gray-400">Semua waktu</span>
            </div>
            <div className="divide-y divide-gray-100">
              {data?.topSongs && data.topSongs.length > 0 ? (
                data.topSongs.map((song, idx) => (
                  <div key={song.id} className="px-5 py-3 flex items-center gap-4 hover:bg-gray-50 transition-colors">
                    <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                      idx === 0 ? 'bg-yellow-100 text-yellow-700' :
                      idx === 1 ? 'bg-gray-200 text-gray-600' :
                      idx === 2 ? 'bg-amber-100 text-amber-700' :
                      'bg-gray-100 text-gray-500'
                    }`}>{idx + 1}</span>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-gray-900 truncate">{song.title}</p>
                      <p className="text-sm text-gray-500 truncate">{song.artist.name}</p>
                    </div>
                    <div className="flex items-center gap-1 text-sm font-medium text-gray-700 tabular-nums">
                      <Eye className="h-4 w-4 text-gray-400" />{song.viewCount.toLocaleString()}
                    </div>
                  </div>
                ))
              ) : (
                <div className="p-8 text-center text-gray-400">Belum ada data chord.</div>
              )}
            </div>
          </div>
        ) : (
          <div className="bg-white rounded-3xl shadow-sm border border-gray-200 overflow-hidden">
            <div className="p-5 border-b border-gray-200 flex items-center justify-between">
              <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                <Bot className="h-5 w-5 text-red-500" />
                Bot Terbaru Diblokir
              </h2>
              <span className="text-xs text-gray-400">Real-time</span>
            </div>
            <div className="divide-y divide-gray-100">
              {data?.recentBotBlocks && data.recentBotBlocks.length > 0 ? (
                data.recentBotBlocks.map((block, idx) => (
                  <div key={idx} className="px-5 py-3 flex items-center justify-between hover:bg-gray-50">
                    <div className="min-w-0 flex-1">
                      <p className="font-mono text-sm text-gray-900 truncate">{block.ipAddress || 'Unknown IP'}</p>
                      <p className="text-xs text-gray-500 truncate">{block.reason || 'No reason'}</p>
                    </div>
                    <span className="text-xs text-gray-400 ml-3 whitespace-nowrap">{timeAgo(block.createdAt)}</span>
                  </div>
                ))
              ) : (
                <div className="p-8 text-center text-gray-400">Belum ada bot yang diblokir.</div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between text-xs text-gray-400">
        <div className="flex items-center gap-2">
          <span className={`inline-block w-2 h-2 rounded-full ${polling ? 'bg-green-500 animate-pulse' : 'bg-gray-300'}`} />
          Auto-refresh setiap 5 detik
          <button onClick={() => setPolling(!polling)} className="text-teal-600 hover:text-teal-700 underline ml-1">
            {polling ? 'matikan' : 'hidupkan'}
          </button>
        </div>
        {data?.baselineAt && <span>Reset terakhir: {formatDate(data.baselineAt)}</span>}
      </div>
    </div>
  )
}
