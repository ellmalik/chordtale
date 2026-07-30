'use client'

import { useEffect, useState } from 'react'
import { Check, X, Trash2, MessageSquare, Filter } from 'lucide-react'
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

interface Comment {
  id: number
  userId: number
  songId: number
  comment: string
  status: 'PENDING' | 'APPROVED' | 'REJECTED'
  createdAt: string
  user: User
  song: Song
}

export default function CommentsPage() {
  const [comments, setComments] = useState<Comment[]>([])
  const [filteredComments, setFilteredComments] = useState<Comment[]>([])
  const [filter, setFilter] = useState<string>('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadComments()
  }, [])

  useEffect(() => {
    if (filter) {
      setFilteredComments(comments.filter(c => c.status === filter))
    } else {
      setFilteredComments(comments)
    }
  }, [filter, comments])

  const loadComments = async () => {
    try {
      const userRes = await fetch('/api/auth/session')
      const userData = await userRes.json()
      
      if (!userData.user || !['SUPER_ADMIN', 'ADMIN', 'EDITOR'].includes(userData.user.role)) {
        redirect('/dashboard')
      }

      const res = await fetch('/api/comments?limit=100')
      const data = await res.json()
      setComments(data.comments)
      setFilteredComments(data.comments)
    } catch (error) {
      console.error('Error loading comments:', error)
    } finally {
      setLoading(false)
    }
  }

  const updateStatus = async (id: number, status: string) => {
    try {
      await fetch('/api/comments', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, status })
      })
      loadComments()
    } catch (error) {
      console.error('Error updating comment:', error)
    }
  }

  const deleteComment = async (id: number) => {
    if (!confirm('Yakin ingin menghapus komentar ini?')) return
    try {
      await fetch(`/api/comments?id=${id}`, { method: 'DELETE' })
      loadComments()
    } catch (error) {
      console.error('Error deleting comment:', error)
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'APPROVED':
        return 'bg-green-100 text-green-800'
      case 'REJECTED':
        return 'bg-red-100 text-red-800'
      default:
        return 'bg-yellow-100 text-yellow-800'
    }
  }

  const getStatusText = (status: string) => {
    switch (status) {
      case 'APPROVED':
        return 'Disetujui'
      case 'REJECTED':
        return 'Ditolak'
      default:
        return 'Menunggu'
    }
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-2">
            <MessageSquare className="h-8 w-8 text-teal-600" />
            Komentar
          </h1>
          <p className="text-gray-600 mt-1">Kelola dan review komentar pengguna</p>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <Filter className="h-5 w-5 text-gray-500" />
        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className="px-4 py-2 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500"
        >
          <option value="">Semua Status</option>
          <option value="PENDING">Menunggu</option>
          <option value="APPROVED">Disetujui</option>
          <option value="REJECTED">Ditolak</option>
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
      ) : filteredComments.length === 0 ? (
        <div className="bg-white p-12 rounded-3xl border border-gray-200 text-center">
          <MessageSquare className="h-16 w-16 mx-auto text-gray-300 mb-4" />
          <h3 className="text-xl font-semibold text-gray-800 mb-2">Tidak ada komentar</h3>
          <p className="text-gray-500">Belum ada komentar untuk ditampilkan</p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredComments.map((comment) => (
            <div key={comment.id} className="bg-white p-6 rounded-3xl border border-gray-200">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <h3 className="font-semibold text-gray-900">{comment.user.name}</h3>
                    <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(comment.status)}`}>
                      {getStatusText(comment.status)}
                    </span>
                  </div>
                  <p className="text-gray-600 mb-2">{comment.comment}</p>
                  <div className="flex items-center gap-4 text-sm text-gray-500">
                    <span>Pada: {comment.song.title}</span>
                    <span>{new Date(comment.createdAt).toLocaleDateString('id-ID')}</span>
                  </div>
                </div>
                <div className="flex items-center gap-2 ml-4">
                  {comment.status === 'PENDING' && (
                    <>
                      <button
                        onClick={() => updateStatus(comment.id, 'APPROVED')}
                        className="p-2 text-green-600 hover:bg-green-50 rounded-xl transition-colors"
                        title="Setujui"
                      >
                        <Check className="h-5 w-5" />
                      </button>
                      <button
                        onClick={() => updateStatus(comment.id, 'REJECTED')}
                        className="p-2 text-red-600 hover:bg-red-50 rounded-xl transition-colors"
                        title="Tolak"
                      >
                        <X className="h-5 w-5" />
                      </button>
                    </>
                  )}
                  <button
                    onClick={() => deleteComment(comment.id)}
                    className="p-2 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-xl transition-colors"
                    title="Hapus"
                  >
                    <Trash2 className="h-5 w-5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
