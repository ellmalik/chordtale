'use client'

import { useEffect, useState } from 'react'
import { Shield, Ban, CheckCircle2, FileWarning, User, Copy, Eye, Printer } from 'lucide-react'
import { redirect } from 'next/navigation'

interface BotLog {
  id: number
  ipAddress: string | null
  userAgent: string | null
  path: string | null
  method: string | null
  reason: string | null
  blocked: boolean
  createdAt: string
}

interface CopyAttempt {
  id: number
  userId: number | null
  songId: number | null
  ipAddress: string | null
  userAgent: string | null
  actionType: 'COPY_ATTEMPT' | 'SELECT_ATTEMPT' | 'PRINT_ATTEMPT'
  createdAt: string
  user?: { id: number; name: string; email: string } | null
  song?: { id: number; slug: string; title: string } | null
}

interface Stats {
  blockedCount: number
  uniqueUserAgentCount: number
  copyAttemptCount: number
}

export default function BotProtectionPage() {
  const [botLogs, setBotLogs] = useState<BotLog[]>([])
  const [copyAttempts, setCopyAttempts] = useState<CopyAttempt[]>([])
  const [stats, setStats] = useState<Stats | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    try {
      const userRes = await fetch('/api/auth/session')
      const userData = await userRes.json()
      
      if (!userData.user || !['SUPER_ADMIN', 'ADMIN'].includes(userData.user.role)) {
        redirect('/dashboard')
      }

      const res = await fetch('/api/bot-protection?limit=100')
      const data = await res.json()
      setBotLogs(data.botLogs)
      setCopyAttempts(data.copyAttempts)
      setStats(data.stats)
    } catch (error) {
      console.error('Error loading data:', error)
    } finally {
      setLoading(false)
    }
  }

  const toggleBlock = async (id: number, currentBlocked: boolean) => {
    try {
      await fetch('/api/bot-protection', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, blocked: !currentBlocked })
      })
      loadData()
    } catch (error) {
      console.error('Error updating:', error)
    }
  }

  const getActionIcon = (actionType: string) => {
    switch (actionType) {
      case 'COPY_ATTEMPT':
        return <Copy className="h-4 w-4" />
      case 'SELECT_ATTEMPT':
        return <Eye className="h-4 w-4" />
      case 'PRINT_ATTEMPT':
        return <Printer className="h-4 w-4" />
      default:
        return <FileWarning className="h-4 w-4" />
    }
  }

  const getActionText = (actionType: string) => {
    switch (actionType) {
      case 'COPY_ATTEMPT':
        return 'Copy'
      case 'SELECT_ATTEMPT':
        return 'Select'
      case 'PRINT_ATTEMPT':
        return 'Print'
      default:
        return actionType
    }
  }

  return (
    <div className="p-6 space-y-6" style={{ backgroundColor: '#f8f5f0' }}>
      <div>
        <h1 className="text-2xl font-bold text-gray-900">
          Bot Protection
        </h1>
        <p className="text-gray-600 text-sm mt-1">
          Monitor akses bot, scraper, dan percobaan copy konten.
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-3xl border border-gray-200">
          <div className="flex items-center gap-2 mb-1">
            <Ban className="h-5 w-5 text-red-600" />
            <p className="text-sm text-gray-700 font-medium">Bot diblokir</p>
          </div>
          <p className="text-3xl font-bold text-red-600">{stats?.blockedCount || 0}</p>
        </div>
        <div className="bg-white p-5 rounded-3xl border border-gray-200">
          <div className="flex items-center gap-2 mb-1">
            <User className="h-5 w-5 text-gray-700" />
            <p className="text-sm text-gray-700 font-medium">User-Agent unik</p>
          </div>
          <p className="text-3xl font-bold text-gray-900">{stats?.uniqueUserAgentCount || 0}</p>
        </div>
        <div className="bg-white p-5 rounded-3xl border border-gray-200">
          <div className="flex items-center gap-2 mb-1">
            <FileWarning className="h-5 w-5 text-teal-600" />
            <p className="text-sm text-gray-700 font-medium">Percobaan copy</p>
          </div>
          <p className="text-3xl font-bold text-teal-600">{stats?.copyAttemptCount || 0}</p>
        </div>
      </div>

      {/* Tabel Log Bot/Scraper */}
      <div className="bg-white rounded-3xl border border-gray-200 overflow-hidden">
        <div className="px-5 py-4 border-b border-gray-100 flex items-center gap-2">
          <Shield className="h-5 w-5 text-teal-600" />
          <h3 className="font-semibold text-gray-900">Log Bot / Scraper</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-5 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                  WAKTU
                </th>
                <th className="px-5 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                  PATH
                </th>
                <th className="px-5 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                  USER-AGENT
                </th>
                <th className="px-5 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                  ALASAN
                </th>
                <th className="px-5 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                  STATUS
                </th>
                <th className="px-5 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                  AKSI
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {loading ? (
                <tr>
                  <td colSpan={6} className="px-5 py-12 text-center text-gray-500">
                    Memuat...
                  </td>
                </tr>
              ) : botLogs.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-5 py-12 text-center text-gray-500">
                    Belum ada log.
                  </td>
                </tr>
              ) : (
                botLogs.map((log) => (
                  <tr key={log.id} className="hover:bg-gray-50">
                    <td className="px-5 py-4 text-sm text-gray-600 whitespace-nowrap">
                      {new Date(log.createdAt).toLocaleString('id-ID')}
                    </td>
                    <td className="px-5 py-4 text-sm text-gray-600 truncate max-w-xs">
                      {log.method && log.path ? `${log.method} ${log.path}` : log.path || '-'}
                    </td>
                    <td className="px-5 py-4 text-sm text-gray-600 truncate max-w-md">
                      {log.userAgent || '-'}
                    </td>
                    <td className="px-5 py-4 text-sm text-gray-600">
                      {log.reason || '-'}
                    </td>
                    <td className="px-5 py-4 text-sm">
                      <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${
                        log.blocked
                          ? 'bg-red-100 text-red-800'
                          : 'bg-green-100 text-green-800'
                      }`}>
                        {log.blocked ? 'Diblokir' : 'Diizinkan'}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-sm">
                      <button
                        onClick={() => toggleBlock(log.id, log.blocked)}
                        className={`px-3 py-1 rounded-lg text-xs font-medium transition-colors ${
                          log.blocked
                            ? 'bg-green-100 text-green-800 hover:bg-green-200'
                            : 'bg-red-100 text-red-800 hover:bg-red-200'
                        }`}
                      >
                        {log.blocked ? 'Izinkan' : 'Blokir'}
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Tabel Percobaan Copy Konten */}
      <div className="bg-white rounded-3xl border border-gray-200 overflow-hidden">
        <div className="px-5 py-4 border-b border-gray-100 flex items-center gap-2">
          <FileWarning className="h-5 w-5 text-teal-600" />
          <h3 className="font-semibold text-gray-900">Percobaan Copy Konten</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-5 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                  WAKTU
                </th>
                <th className="px-5 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                  SLUG
                </th>
                <th className="px-5 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                  AKSI
                </th>
                <th className="px-5 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                  USER-AGENT
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {loading ? (
                <tr>
                  <td colSpan={4} className="px-5 py-12 text-center text-gray-500">
                    Memuat...
                  </td>
                </tr>
              ) : copyAttempts.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-5 py-12 text-center text-gray-500">
                    Belum ada percobaan copy.
                  </td>
                </tr>
              ) : (
                copyAttempts.map((attempt) => (
                  <tr key={attempt.id} className="hover:bg-gray-50">
                    <td className="px-5 py-4 text-sm text-gray-600 whitespace-nowrap">
                      {new Date(attempt.createdAt).toLocaleString('id-ID')}
                    </td>
                    <td className="px-5 py-4 text-sm text-gray-600">
                      {attempt.song?.slug || '-'}
                    </td>
                    <td className="px-5 py-4 text-sm">
                      <span className="flex items-center gap-1 text-gray-600">
                        {getActionIcon(attempt.actionType)}
                        {getActionText(attempt.actionType)}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-sm text-gray-600 truncate max-w-md">
                      {attempt.userAgent || '-'}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
