'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Music, Mail, ArrowLeft } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

export default function LupaPassword() {
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [sent, setSent] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    // Simulasi kirim — cukup notifikasi ke admin
    await new Promise(r => setTimeout(r, 1000))
    setSent(true)
    setLoading(false)
  }

  if (sent) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-amber-50 to-amber-100 flex items-center justify-center py-12 px-4">
        <Card className="w-full max-w-md text-center">
          <CardContent className="pt-8 pb-8">
            <div className="text-5xl mb-4">📧</div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Permintaan Terkirim</h2>
            <p className="text-gray-600 mb-6">
              Permintaan reset password untuk <strong>{email}</strong> telah dikirim ke admin. Silakan hubungi admin untuk mereset password Anda.
            </p>
            <Link href="/login">
              <Button className="bg-[#186F65] hover:bg-[#0f4c44]">Kembali ke Login</Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 to-amber-100 flex items-center justify-center py-12 px-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="mx-auto mb-4">
            <Music className="h-12 w-12 text-[#186F65]" />
          </div>
          <CardTitle className="text-2xl">Lupa Password</CardTitle>
          <p className="text-gray-500 text-sm mt-2">
            Masukkan email Anda, admin akan mereset password Anda.
          </p>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Email</label>
              <div className="relative">
                <Mail className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
                <Input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="email@example.com"
                  className="pl-10"
                  required
                />
              </div>
            </div>

            <Button
              type="submit"
              className="w-full bg-amber-500 hover:bg-amber-600"
              disabled={loading}
            >
              {loading ? 'Mengirim...' : 'Kirim Permintaan'}
            </Button>

            <div className="text-center text-sm text-gray-600">
              <Link href="/login" className="flex items-center justify-center gap-1 text-[#186F65] hover:underline">
                <ArrowLeft className="h-3 w-3" />
                Kembali ke Login
              </Link>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
