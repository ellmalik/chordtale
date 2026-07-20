'use client'

import Link from 'next/link'
import { useState, useEffect } from 'react'
import { usePathname, useRouter } from 'next/navigation'
import { Menu, X, Search, Music, User, LogOut, LayoutDashboard } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'

interface User {
  id: number
  name: string
  email: string
  role: string
}

export function Navbar() {
  const router = useRouter()
  const pathname = usePathname()
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [user, setUser] = useState<User | null>(null)
  const [siteTitle, setSiteTitle] = useState('Chordtale')

  useEffect(() => {
    checkSession()
    loadSiteSettings()
  }, [pathname])

  const checkSession = async () => {
    try {
      const res = await fetch('/api/auth/session', {
        cache: 'no-store',
        credentials: 'same-origin',
      })
      if (res.ok) {
        const data = await res.json()
        setUser(data.user)
      } else {
        setUser(null)
      }
    } catch (error) {
      console.error('Error checking session:', error)
      setUser(null)
    }
  }

  const loadSiteSettings = async () => {
    try {
      const res = await fetch('/api/public-settings')
      if (res.ok) {
        const data = await res.json()
        setSiteTitle(data.settings?.siteTitle || 'Chordtale')
      }
    } catch (error) {
      console.error('Error loading site settings:', error)
    }
  }

  const handleLogout = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' })
      setUser(null)
      router.push('/')
      router.refresh()
    } catch (error) {
      console.error('Error logging out:', error)
    }
  }

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    if (searchQuery.trim()) {
      window.location.href = `/chord?search=${encodeURIComponent(searchQuery)}`
    }
  }

  return (
    <nav className="sticky top-0 z-50 bg-white border-b shadow-sm">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          <Link href="/" className="flex items-center gap-2">
            <Music className="h-8 w-8 text-[#186F65]" />
            <span className="text-xl font-bold text-gray-800">{siteTitle}</span>
          </Link>

          <div className="hidden md:flex items-center gap-8">
            <Link href="/" className="text-gray-700 hover:text-[#186F65] transition-colors">
              Home
            </Link>
            <Link href="/chord" className="text-gray-700 hover:text-[#186F65] transition-colors">
              Chord
            </Link>
            <Link href="/artis" className="text-gray-700 hover:text-[#186F65] transition-colors">
              Artis
            </Link>
            <Link href="/genre" className="text-gray-700 hover:text-[#186F65] transition-colors">
              Genre
            </Link>
            <Link href="/chord-diagrams" className="text-[#186F65] font-semibold hover:text-[#0f4c44] transition-colors">
              Diagram Chord
            </Link>
          </div>

          <div className="hidden md:flex items-center gap-4">
            <form onSubmit={handleSearch} className="flex items-center gap-2">
              <Input
                type="search"
                placeholder="Cari chord lagu..."
                className="w-64"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              <Button type="submit" size="icon" className="bg-[#186F65] hover:bg-[#0f4c44]">
                <Search className="h-4 w-4" />
              </Button>
            </form>
            
            {user ? (
              <div className="flex items-center gap-3">
                <Link href="/dashboard">
                  <Button variant="outline" size="sm" className="border-[#186F65] text-[#186F65] hover:bg-[#186F65] hover:text-white">
                    <LayoutDashboard className="h-4 w-4 mr-2" />
                    Dashboard
                  </Button>
                </Link>
                <Button variant="outline" size="sm" onClick={handleLogout} className="border-gray-300 text-gray-700 hover:bg-gray-100">
                  <LogOut className="h-4 w-4 mr-2" />
                  Keluar
                </Button>
              </div>
            ) : (
              <Link href="/login">
                <Button variant="outline" size="sm" className="border-[#186F65] text-[#186F65] hover:bg-[#186F65] hover:text-white">
                  <User className="h-4 w-4 mr-2" />
                  Login
                </Button>
              </Link>
            )}
          </div>

          <button
            className="md:hidden"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
          >
            {isMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>

        {isMenuOpen && (
          <div className="md:hidden py-4 space-y-4 border-t">
            <Link
              href="/"
              className="block text-gray-700 hover:text-[#186F65]"
              onClick={() => setIsMenuOpen(false)}
            >
              Home
            </Link>
            <Link
              href="/chord"
              className="block text-gray-700 hover:text-[#186F65]"
              onClick={() => setIsMenuOpen(false)}
            >
              Chord
            </Link>
            <Link
              href="/artis"
              className="block text-gray-700 hover:text-[#186F65]"
              onClick={() => setIsMenuOpen(false)}
            >
              Artis
            </Link>
            <Link
              href="/genre"
              className="block text-gray-700 hover:text-[#186F65]"
              onClick={() => setIsMenuOpen(false)}
            >
              Genre
            </Link>
            <Link
              href="/chord-diagrams"
              className="block text-[#186F65] font-semibold hover:text-[#0f4c44]"
              onClick={() => setIsMenuOpen(false)}
            >
              Diagram Chord
            </Link>
            <form onSubmit={handleSearch} className="flex gap-2">
              <Input
                type="search"
                placeholder="Cari chord..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              <Button type="submit" size="icon" className="bg-[#186F65] hover:bg-[#0f4c44]">
                <Search className="h-4 w-4" />
              </Button>
            </form>
            
            {user ? (
              <div className="space-y-2">
                <div className="text-sm text-gray-600">
                  Masuk sebagai: {user.name}
                </div>
                <Link href="/dashboard" onClick={() => setIsMenuOpen(false)}>
                  <Button className="w-full bg-[#186F65] hover:bg-[#0f4c44]">Dashboard</Button>
                </Link>
                <Button variant="outline" className="w-full" onClick={handleLogout}>
                  Keluar
                </Button>
              </div>
            ) : (
              <Link href="/login" onClick={() => setIsMenuOpen(false)}>
                <Button className="w-full bg-[#186F65] hover:bg-[#0f4c44]">Login</Button>
              </Link>
            )}
          </div>
        )}
      </div>
    </nav>
  )
}
