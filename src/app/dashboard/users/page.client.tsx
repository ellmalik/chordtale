'use client'

import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Users, Edit2, UserCircle, Check, X, Clock, KeyRound } from 'lucide-react'

interface User {
  id: number
  name: string
  email: string
  role: 'SUPER_ADMIN' | 'ADMIN' | 'EDITOR' | 'USER' | 'READER' | string
  status: 'PENDING' | 'ACTIVE' | 'REJECTED' | string
  createdAt: string
}

export default function UsersPageClient({ initialUsers }: { initialUsers: User[] }) {
  const [users, setUsers] = useState<User[]>(initialUsers)
  const [editingUserId, setEditingUserId] = useState<number | null>(null)
  const [selectedRole, setSelectedRole] = useState<string>('')
  const [resettingUserId, setResettingUserId] = useState<number | null>(null)
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [resetError, setResetError] = useState('')
  const [resetSuccess, setResetSuccess] = useState('')
  const [activeTab, setActiveTab] = useState<'all' | 'pending'>('all')

  const handleUpdateRole = async (userId: number, newRole: string) => {
    try {
      const res = await fetch(`/api/users/${userId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ role: newRole }),
      })

      if (res.ok) {
        setUsers(users.map(u => u.id === userId ? { ...u, role: newRole as any } : u))
        setEditingUserId(null)
      }
    } catch (error) {
      console.error('Error updating role:', error)
    }
  }

  const handleApproveUser = async (userId: number) => {
    try {
      const res = await fetch(`/api/users/${userId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'ACTIVE' }),
      })

      if (res.ok) {
        setUsers(users.map(u => u.id === userId ? { ...u, status: 'ACTIVE' } : u))
      }
    } catch (error) {
      console.error('Error approving user:', error)
    }
  }

  const handleResetPassword = async (userId: number) => {
    if (!newPassword || newPassword.length < 6) {
      setResetError('Password minimal 6 karakter')
      return
    }
    if (newPassword !== confirmPassword) {
      setResetError('Password dan konfirmasi tidak cocok')
      return
    }
    setResetError('')
    setResetSuccess('')
    try {
      const res = await fetch(`/api/users/${userId}/reset-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ newPassword }),
      })
      const data = await res.json()
      if (res.ok) {
        setResetSuccess(data.message || 'Password berhasil direset')
        setNewPassword('')
        setConfirmPassword('')
        setTimeout(() => {
          setResettingUserId(null)
          setResetSuccess('')
        }, 2500)
      } else {
        setResetError(data.error || 'Gagal mereset password')
      }
    } catch (error) {
      setResetError('Terjadi kesalahan')
    }
  }

  const handleRejectUser = async (userId: number) => {
    try {
      const res = await fetch(`/api/users/${userId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'REJECTED' }),
      })

      if (res.ok) {
        setUsers(users.map(u => u.id === userId ? { ...u, status: 'REJECTED' } : u))
      }
    } catch (error) {
      console.error('Error rejecting user:', error)
    }
  }

  const getRoleColor = (role: string) => {
    switch (role) {
      case 'SUPER_ADMIN': return 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200'
      case 'ADMIN': return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200'
      case 'EDITOR': return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
      case 'USER': return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200'
      case 'READER': return 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200'
      default: return 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200'
    }
  }

  // Helper untuk normalisasi status
  const normalizeStatus = (status: string) => {
    const s = status.toUpperCase()
    if (['ACTIVE', 'PENDING', 'REJECTED'].includes(s)) return s as 'ACTIVE' | 'PENDING' | 'REJECTED'
    return 'ACTIVE' as const
  }

  const getStatusColor = (status: string) => {
    const s = normalizeStatus(status)
    switch (s) {
      case 'ACTIVE': return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
      case 'PENDING': return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200'
      case 'REJECTED': return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
      default: return 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200'
    }
  }

  const getStatusIcon = (status: string) => {
    const s = normalizeStatus(status)
    switch (s) {
      case 'PENDING': return <Clock className="h-3 w-3 mr-1" />
      case 'ACTIVE': return <Check className="h-3 w-3 mr-1" />
      case 'REJECTED': return <X className="h-3 w-3 mr-1" />
      default: return null
    }
  }

  const pendingCount = users.filter(u => normalizeStatus(u.status) === 'PENDING').length
  const filteredUsers = activeTab === 'pending' 
    ? users.filter(u => normalizeStatus(u.status) === 'PENDING')
    : users

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Kelola Pengguna</h1>
          <p className="text-gray-600 dark:text-gray-300">Kelola dan atur peran pengguna</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-4 border-b border-gray-200 dark:border-gray-700">
        <button
          onClick={() => setActiveTab('all')}
          className={`py-2 px-4 font-medium border-b-2 transition-colors ${
            activeTab === 'all'
              ? 'border-[#186F65] text-[#186F65]'
              : 'border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200'
          }`}
        >
          Semua Pengguna
        </button>
        <button
          onClick={() => setActiveTab('pending')}
          className={`py-2 px-4 font-medium border-b-2 transition-colors ${
            activeTab === 'pending'
              ? 'border-[#186F65] text-[#186F65]'
              : 'border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200'
          }`}
        >
          Permintaan Pending
          {pendingCount > 0 && (
            <span className="ml-2 bg-[#186F65] text-white text-xs px-2 py-0.5 rounded-full">
              {pendingCount}
            </span>
          )}
        </button>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Users className="h-5 w-5 text-gray-700 dark:text-gray-200" />
            <CardTitle className="text-gray-900 dark:text-white">{activeTab === 'pending' ? 'Permintaan Pending' : 'Daftar Pengguna'}</CardTitle>
          </div>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200 dark:border-gray-700">
                  <th className="text-left py-3 px-4 font-semibold text-gray-700 dark:text-gray-200">Pengguna</th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-700 dark:text-gray-200">Email</th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-700 dark:text-gray-200">Peran</th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-700 dark:text-gray-200">Status</th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-700 dark:text-gray-200">Tanggal Daftar</th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-700 dark:text-gray-200">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {filteredUsers.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-8 text-center text-gray-500 dark:text-gray-400">
                      {activeTab === 'pending' 
                        ? 'Tidak ada permintaan pending' 
                        : 'Tidak ada pengguna'}
                    </td>
                  </tr>
                ) : (
                  filteredUsers.map((user) => (
                    <tr key={user.id} className="border-b border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800">
                      <td className="py-4 px-4">
                        <div className="flex items-center gap-3">
                          <UserCircle className="h-10 w-10 text-gray-400 dark:text-gray-500" />
                          <span className="font-medium text-gray-800 dark:text-white">{user.name}</span>
                        </div>
                      </td>
                      <td className="py-4 px-4 text-gray-600 dark:text-gray-300">{user.email}</td>
                      <td className="py-4 px-4">
                        {editingUserId === user.id ? (
                          <div className="flex gap-2">
                            <select
                              value={selectedRole}
                              onChange={(e) => setSelectedRole(e.target.value)}
                              className="border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-white rounded px-2 py-1"
                            >
                              <option value="SUPER_ADMIN">Super Admin</option>
                              <option value="ADMIN">Admin</option>
                              <option value="EDITOR">Editor</option>
                              <option value="USER">User</option>
                              <option value="READER">Reader</option>
                            </select>
                            <Button
                              size="sm"
                              onClick={() => handleUpdateRole(user.id, selectedRole)}
                            >
                              Simpan
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => setEditingUserId(null)}
                            >
                              Batal
                            </Button>
                          </div>
                        ) : (
                          <span className={`px-3 py-1 rounded-full text-xs font-medium ${getRoleColor(user.role)}`}>
                            {user.role}
                          </span>
                        )}
                      </td>
                      <td className="py-4 px-4">
                        <span className={`px-3 py-1 rounded-full text-xs font-medium flex items-center w-fit ${getStatusColor(user.status)}`}>
                          {getStatusIcon(user.status)}
                          {normalizeStatus(user.status)}
                        </span>
                      </td>
                      <td className="py-4 px-4 text-gray-600 dark:text-gray-300 text-sm">
                        {new Date(user.createdAt).toLocaleDateString('id-ID')}
                      </td>
                      <td className="py-4 px-4">
                        <div className="flex gap-2">
                          {normalizeStatus(user.status) === 'PENDING' && (
                            <>
                              <Button
                                size="sm"
                                className="bg-green-600 hover:bg-green-700 dark:bg-green-700 dark:hover:bg-green-600 text-white"
                                onClick={() => handleApproveUser(user.id)}
                              >
                                <Check className="h-4 w-4 mr-1" />
                                Approve
                              </Button>
                              <Button
                                size="sm"
                                variant="outline"
                                className="text-red-600 border-red-200 hover:bg-red-50 dark:text-red-400 dark:border-red-800 dark:hover:bg-red-900"
                                onClick={() => handleRejectUser(user.id)}
                              >
                                <X className="h-4 w-4 mr-1" />
                                Reject
                              </Button>
                            </>
                          )}
                          {editingUserId !== user.id && normalizeStatus(user.status) !== 'PENDING' && (
                            <>
                              <Button
                                size="sm"
                                variant="outline"
                                className="border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800"
                                onClick={() => {
                                  setEditingUserId(user.id)
                                  setSelectedRole(user.role)
                                }}
                              >
                                <Edit2 className="h-4 w-4 mr-1" />
                                Ubah Peran
                              </Button>
                              <Button
                                size="sm"
                                variant="outline"
                                className="text-amber-600 border-amber-200 hover:bg-amber-50 dark:text-amber-400 dark:border-amber-800 dark:hover:bg-amber-900"
                                onClick={() => {
                                  setResettingUserId(user.id)
                                  setNewPassword('')
                                  setConfirmPassword('')
                                  setResetError('')
                                  setResetSuccess('')
                                }}
                              >
                                <KeyRound className="h-4 w-4 mr-1" />
                                Reset PW
                              </Button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Modal Reset Password */}
      {resettingUserId !== null && (
        <div
          className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 px-4"
          onClick={(e) => {
            // Klik backdrop = tutup modal
            if (e.target === e.currentTarget) {
              setResettingUserId(null)
              setNewPassword('')
              setConfirmPassword('')
              setResetError('')
              setResetSuccess('')
            }
          }}
          onKeyDown={(e) => {
            // Escape = tutup modal
            if (e.key === 'Escape') {
              setResettingUserId(null)
              setNewPassword('')
              setConfirmPassword('')
              setResetError('')
              setResetSuccess('')
            }
          }}
        >
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl max-w-md w-full p-6">
            <div className="flex items-center gap-3 mb-4">
              <KeyRound className="h-6 w-6 text-amber-500" />
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                Reset Password
              </h3>
            </div>
            <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
              Masukkan password baru untuk{' '}
              <strong>{users.find(u => u.id === resettingUserId)?.name}</strong>
            </p>

            {resetError && (
              <div className="bg-red-50 dark:bg-red-900/30 text-red-600 dark:text-red-400 p-3 rounded-lg text-sm mb-4">
                {resetError}
              </div>
            )}
            {resetSuccess && (
              <div className="bg-green-50 dark:bg-green-900/30 text-green-600 dark:text-green-400 p-3 rounded-lg text-sm mb-4">
                {resetSuccess}
              </div>
            )}

            <form
              onSubmit={(e) => {
                e.preventDefault()
                handleResetPassword(resettingUserId)
              }}
            >
              <Input
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Password baru (min. 6 karakter)"
                className="mb-3"
                autoFocus
              />
              <Input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Konfirmasi password baru"
                className="mb-4"
              />

              <div className="flex gap-2">
                <Button
                  type="submit"
                  className="flex-1 bg-amber-500 hover:bg-amber-600 text-white"
                  disabled={resetSuccess !== ''}
                >
                  {resetSuccess ? 'Berhasil ✓' : 'Reset Password'}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  className="flex-1"
                  onClick={() => {
                    setResettingUserId(null)
                    setNewPassword('')
                    setConfirmPassword('')
                    setResetError('')
                    setResetSuccess('')
                  }}
                >
                  Batal
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
