'use client'

import { useEffect, useState } from 'react'
import { Search, Globe, Music, Users, Disc, Filter } from 'lucide-react'
import { redirect } from 'next/navigation'

interface SEOItem {
  id: number
  title?: string
  name?: string
  slug: string
  metaTitle: string | null
  metaDescription: string | null
  seoKeywords?: string | null
  status?: string
  viewCount?: number
}

export default function SEOManagerPage() {
  const [items, setItems] = useState<SEOItem[]>([])
  const [type, setType] = useState<string>('songs')
  const [editingId, setEditingId] = useState<number | null>(null)
  const [editForm, setEditForm] = useState({
    metaTitle: '',
    metaDescription: '',
    seoKeywords: ''
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadItems()
  }, [type])

  const loadItems = async () => {
    try {
      const userRes = await fetch('/api/auth/session')
      const userData = await userRes.json()
      
      if (!userData.user || !['SUPER_ADMIN', 'ADMIN', 'EDITOR'].includes(userData.user.role)) {
        redirect('/dashboard')
      }

      const res = await fetch(`/api/seo?type=${type}`)
      const data = await res.json()
      setItems(data.items)
    } catch (error) {
      console.error('Error loading items:', error)
    } finally {
      setLoading(false)
    }
  }

  const startEdit = (item: SEOItem) => {
    setEditingId(item.id)
    setEditForm({
      metaTitle: item.metaTitle || '',
      metaDescription: item.metaDescription || '',
      seoKeywords: item.seoKeywords || ''
    })
  }

  const cancelEdit = () => {
    setEditingId(null)
  }

  const saveEdit = async (item: SEOItem) => {
    try {
      await fetch('/api/seo', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: item.id,
          type,
          ...editForm
        })
      })
      loadItems()
      setEditingId(null)
    } catch (error) {
      console.error('Error saving:', error)
    }
  }

  const getTitle = (item: SEOItem) => {
    return item.title || item.name || 'Untitled'
  }

  const getTypeIcon = () => {
    switch (type) {
      case 'songs':
        return <Music className="h-5 w-5" />
      case 'artists':
        return <Users className="h-5 w-5" />
      case 'genres':
        return <Filter className="h-5 w-5" />
      case 'albums':
        return <Disc className="h-5 w-5" />
      default:
        return <Globe className="h-5 w-5" />
    }
  }

  const getTypeLabel = () => {
    switch (type) {
      case 'songs':
        return 'Chord'
      case 'artists':
        return 'Artis'
      case 'genres':
        return 'Genre'
      case 'albums':
        return 'Album'
      default:
        return 'Item'
    }
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-2">
            <Globe className="h-8 w-8 text-teal-600" />
            SEO Manager
          </h1>
          <p className="text-gray-600 mt-1">Kelola SEO untuk meningkatkan visibilitas di mesin pencari</p>
        </div>
      </div>

      <div className="flex items-center gap-2">
        {['songs', 'artists', 'genres', 'albums'].map((t) => (
          <button
            key={t}
            onClick={() => setType(t)}
            className={`px-4 py-2 rounded-xl font-medium transition-all ${
              type === t
                ? 'bg-teal-600 text-white'
                : 'bg-white border border-gray-200 text-gray-700 hover:bg-gray-50'
            }`}
          >
            {t === 'songs' ? 'Chord' : 
             t === 'artists' ? 'Artis' : 
             t === 'genres' ? 'Genre' : 'Album'}
          </button>
        ))}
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
      ) : items.length === 0 ? (
        <div className="bg-white p-12 rounded-3xl border border-gray-200 text-center">
          <Globe className="h-16 w-16 mx-auto text-gray-300 mb-4" />
          <h3 className="text-xl font-semibold text-gray-800 mb-2">Tidak ada {getTypeLabel()}</h3>
          <p className="text-gray-500">Belum ada {getTypeLabel()} untuk dikelola</p>
        </div>
      ) : (
        <div className="space-y-4">
          {items.map((item) => (
            <div key={item.id} className="bg-white p-6 rounded-3xl border border-gray-200">
              {editingId === item.id ? (
                <div className="space-y-4">
                  <h3 className="font-semibold text-gray-900">{getTitle(item)}</h3>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Meta Title</label>
                    <input
                      type="text"
                      value={editForm.metaTitle}
                      onChange={(e) => setEditForm({ ...editForm, metaTitle: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Meta Description</label>
                    <textarea
                      value={editForm.metaDescription}
                      onChange={(e) => setEditForm({ ...editForm, metaDescription: e.target.value })}
                      rows={3}
                      className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500"
                    />
                  </div>
                  {type === 'songs' && (
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">SEO Keywords</label>
                      <input
                        type="text"
                        value={editForm.seoKeywords}
                        onChange={(e) => setEditForm({ ...editForm, seoKeywords: e.target.value })}
                        className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500"
                      />
                    </div>
                  )}
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => saveEdit(item)}
                      className="px-4 py-2 bg-teal-600 text-white rounded-xl font-medium hover:bg-teal-700 transition-colors"
                    >
                      Simpan
                    </button>
                    <button
                      onClick={cancelEdit}
                      className="px-4 py-2 border border-gray-200 rounded-xl font-medium hover:bg-gray-50 transition-colors"
                    >
                      Batal
                    </button>
                  </div>
                </div>
              ) : (
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <h3 className="font-semibold text-gray-900 flex items-center gap-2">
                      {getTypeIcon()}
                      {getTitle(item)}
                    </h3>
                    <p className="text-sm text-gray-500 mb-2">/{item.slug}</p>
                    {item.metaTitle && (
                      <p className="text-sm text-gray-700 mb-1">
                        <span className="font-medium">Meta Title:</span> {item.metaTitle}
                      </p>
                    )}
                    {item.metaDescription && (
                      <p className="text-sm text-gray-700">
                        <span className="font-medium">Meta Description:</span> {item.metaDescription}
                      </p>
                    )}
                    {item.viewCount !== undefined && (
                      <p className="text-sm text-gray-500 mt-2">
                        {item.viewCount.toLocaleString()} views
                      </p>
                    )}
                  </div>
                  <button
                    onClick={() => startEdit(item)}
                    className="px-4 py-2 bg-teal-600 text-white rounded-xl font-medium hover:bg-teal-700 transition-colors"
                  >
                    Edit SEO
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
