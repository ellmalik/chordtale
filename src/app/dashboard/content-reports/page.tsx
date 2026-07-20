'use client'

import { useEffect, useState } from 'react'
import { FileWarning, Filter, Copy, Eye, Printer } from 'lucide-react'
import { redirect } from 'next/navigation'

interface User {
  id: number
  name: string
  email: string
}

interface Song {
  id: number
  title: string
  slug: string
}

interface CopyAttempt {
  id: number
  userId: number | null
  songId: number | null
  ipAddress: string | null
  userAgent: string | null
  actionType: 'COPY_ATTEMPT' | 'SELECT_ATTEMPT' | 'PRINT_ATTEMPT'
  createdAt: string
  user: User | null
  song: Song | null
}

interface Stat {
  actionType: string
  _count: { id: number }
}

export default function ContentReportsPage() {
  const [attempts, setAttempts] = useState<CopyAttempt[]>([])
  const [filteredAttempts, setFilteredAttempts] = useState<CopyAttempt[]>([])
  const [stats, setStats] = useState<Stat[]>([])
  const [filter, setFilter] = useState<string>('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadReports()
  }, [])

  useEffect(() => {
    if (filter) {
      setFilteredAttempts(attempts.filter(a => a.actionType === filter))
    } else {
      setFilteredAttempts(attempts)
    }
  }, [filter, attempts])

  const loadReports = async () => {
    try {
      const userRes = await fetch('/api/auth/session')
      const userData = await userRes.json()
      
      if (!userData.user || !['SUPER_ADMIN', 'ADMIN', 'EDITOR'].includes(userData.user.role)) {
        redirect('/dashboard')
      }

      const res = await fetch('/api/content-reports?limit=100')
      const data = await res.json()
      setAttempts(data.copyAttempts)
      setFilteredAttempts(data.copyAttempts)
      setStats(data.stats)
    } catch (error) {
      console.error('Error loading reports:', error)
    } finally {
      setLoading(false)
    }
  }

  const getActionIcon = (type: string) => {
    switch (type) {
      case 'COPY_ATTEMPT':
        return <Copy className="h-5 w-5 text-blue-600" />
      case 'SELECT_ATTEMPT':
        return <Eye className="h-5 w-5 text-purple-600" />
      case 'PRINT_ATTEMPT':
        return <Printer className="h-5 w-5 text-orange-600" />
      default:
        return <FileWarning className="h-5 w-5 text-gray-600" />
    }
  }

  const getActionText = (type: string) => {
    switch (type) {
      case 'COPY_ATTEMPT':
        return 'Mencoba Menyalin'
      case 'SELECT_ATTEMPT':
        return 'Memilih Teks'
      case 'PRINT_ATTEMPT':
        return 'Mencoba Mencetak'
      default:
        return type
    }
  }

  const getStatCount = (type: string) => {
    const stat = stats.find(s => s.actionType === type)
    return stat?._count.id || 0
  }

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-2">
          <FileWarning className="h-8 w-8 text-teal-600" />
          Laporan Konten
        </h1>
        <p className="text-gray-600 mt-1">Laporan aktivitas terkait konten chord</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white p-6 rounded-3xl border border-gray-200">
          <div className="flex items-center gap-3">
            <Copy className="h-8 w-8 text-blue-600" />
            <div>
              <p className="text-sm text-gray-600">Mencoba Menyalin</p>
              <p className="text-2xl font-bold text-gray-900">{getStatCount('COPY_ATTEMPT')}</p>
            </div>
          </div>
        </div>
        <div className="bg-white p-6 rounded-3xl border border-gray-200">
          <div className="flex items-center gap-3">
            <Eye className="h-8 w-8 text-purple-600" />
            <div>
              <p className="text-sm text-gray-600">Memilih Teks</p>
              <p className="text-2xl font-bold text-gray-900">{getStatCount('SELECT_ATTEMPT')}</p>
            </div>
          </div>
        </div>
        <div className="bg-white p-6 rounded-3xl border border-gray-200">
          <div className="flex items-center gap-3">
            <Printer className="h-8 w-8 text-orange-600" />
            <div>
              <p className="text-sm text-gray-600">Mencoba Mencetak</p>
              <p className="text-2xl font-bold text-gray-900">{getStatCount('PRINT_ATTEMPT')}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <Filter className="h-5 w-5 text-gray-500" />
        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className="px-4 py-2 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500"
        >
          <option value="">Semua Aktivitas</option>
          <option value="COPY_ATTEMPT">Mencoba Menyalin</option>
          <option value="SELECT_ATTEMPT">Memilih Teks</option>
          <option value="PRINT_ATTEMPT">Mencoba Mencetak</option>
        </select>
      </div>

      {loading ? (
        <div className="space-y-4">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="bg-white p-6 rounded-3xl border border-gray-200 animate-pulse">
              <div className="h-6 bg-gray-200 rounded w-1/4 mb-4"></div>
              <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
              <div className="h-4 bg-gray-200 rounded w-1/2"></div>
            </div>
          ))}
        </div>
      ) : filteredAttempts.length === 0 ? (
        <div className="bg-white p-12 rounded-3xl border border-gray-200 text-center">
          <FileWarning className="h-16 w-16 mx-auto text-gray-300 mb-4" />
          <h3 className="text-xl font-semibold text-gray-800 mb-2">Tidak ada laporan</h3>
          <p className="text-gray-500">Belum ada aktivitas yang tercatat</p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredAttempts.map((attempt) => (
            <div key={attempt.id} className="bg-white p-6 rounded-3xl border border-gray-200">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    {getActionIcon(attempt.actionType)}
                    <h3 className="font-semibold text-gray-900">{getActionText(attempt.actionType)}</h3>
                  </div>
                  {attempt.user && (
                    <p className="text-gray-600 mb-1">
                      Pengguna: {attempt.user.name} ({attempt.user.email})
                    </p>
                  )}
                  {attempt.song && (
                    <p className="text-gray-600 mb-1">
                      Chord: {attempt.song.title}
                    </p>
                  )}
                  <div className="flex items-center gap-4 text-sm text-gray-500">
                    {attempt.ipAddress && <span>IP: {attempt.ipAddress}</span>}
                    <span>{new Date(attempt.createdAt).toLocaleString('id-ID')}</span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
