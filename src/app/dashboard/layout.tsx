import Link from 'next/link'
import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { getCurrentUser } from '@/lib/auth'
import ScheduledSongPublisher from '@/components/ScheduledSongPublisher'
import { getPublicSiteSettings } from '@/lib/site-settings'

// Halaman dashboard/auth tidak boleh terindeks oleh mesin pencari
export const metadata: Metadata = {
  robots: {
    index: false,
    follow: false,
  },
}
import {
  LayoutDashboard,
  Users,
  Music,
  Settings,
  LogOut,
  Shield,
  UserCircle,
  Music2,
  Upload,
  User,
  Disc,
  Tag,
  FileText,
  MessageSquare,
  ShieldAlert,
  Search,
  Bot,
  Cog,
  BarChart,
} from 'lucide-react'

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const user = await getCurrentUser()
  const { siteTitle } = await getPublicSiteSettings()

  if (!user) {
    redirect('/a8x-masuk')
  }

  const menuItems = [
    {
      href: '/dashboard',
      label: 'Dashboard',
      icon: LayoutDashboard,
      roles: ['SUPER_ADMIN', 'ADMIN', 'EDITOR', 'USER', 'READER'],
    },
    {
      href: '/dashboard/chords',
      label: 'Chord',
      icon: Music2,
      roles: ['SUPER_ADMIN', 'ADMIN', 'EDITOR'],
    },
    {
      href: '/dashboard/import-chords',
      label: 'Import Chord',
      icon: Upload,
      roles: ['SUPER_ADMIN', 'ADMIN', 'EDITOR'],
    },
    {
      href: '/dashboard/import-artists',
      label: 'Import Artis',
      icon: Upload,
      roles: ['SUPER_ADMIN', 'ADMIN', 'EDITOR'],
    },
    {
      href: '/dashboard/artists',
      label: 'Artis',
      icon: User,
      roles: ['SUPER_ADMIN', 'ADMIN', 'EDITOR'],
    },
    {
      href: '/dashboard/albums',
      label: 'Album',
      icon: Disc,
      roles: ['SUPER_ADMIN', 'ADMIN', 'EDITOR'],
    },
    {
      href: '/dashboard/genres',
      label: 'Genre',
      icon: Tag,
      roles: ['SUPER_ADMIN', 'ADMIN', 'EDITOR'],
    },
    {
      href: '/dashboard/blog',
      label: 'Blog',
      icon: FileText,
      roles: ['SUPER_ADMIN', 'ADMIN', 'EDITOR'],
    },
    {
      href: '/dashboard/comments',
      label: 'Komentar',
      icon: MessageSquare,
      roles: ['SUPER_ADMIN', 'ADMIN', 'EDITOR'],
    },
    {
      href: '/dashboard/users',
      label: 'User',
      icon: Users,
      roles: ['SUPER_ADMIN'],
    },
    {
      href: '/dashboard/content-reports',
      label: 'Laporan Konten',
      icon: ShieldAlert,
      roles: ['SUPER_ADMIN', 'ADMIN'],
    },
    {
      href: '/dashboard/seo-manager',
      label: 'SEO Manager',
      icon: Search,
      roles: ['SUPER_ADMIN', 'ADMIN'],
    },
    {
      href: '/dashboard/bot-protection',
      label: 'Bot Protection',
      icon: Bot,
      roles: ['SUPER_ADMIN', 'ADMIN'],
    },
    {
      href: '/dashboard/settings',
      label: 'Settings',
      icon: Cog,
      roles: ['SUPER_ADMIN', 'ADMIN'],
    },
    {
      href: '/dashboard/analytics',
      label: 'Analytics',
      icon: BarChart,
      roles: ['SUPER_ADMIN', 'ADMIN'],
    },
  ]

  const filteredMenuItems = menuItems.filter((item) =>
    item.roles.includes(user.role)
  )

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="flex">
        <aside className="w-64 bg-white border-r border-gray-200 min-h-screen">
          <div className="p-6 border-b border-gray-200">
            <Link href="/dashboard" className="flex items-center gap-3">
              <Shield className="h-8 w-8 text-teal-600" />
              <span className="text-xl font-bold text-gray-800">
                {siteTitle} Admin
              </span>
            </Link>
          </div>

          <nav className="p-4 space-y-2">
            {filteredMenuItems.map((item) => {
              const Icon = item.icon
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className="flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-teal-50 hover:text-teal-600 transition-colors text-gray-700"
                >
                  <Icon className="h-5 w-5" />
                  <span className="font-medium">{item.label}</span>
                </Link>
              )
            })}
          </nav>

          <div className="p-4 border-t border-gray-200">
            <form action="/api/auth/logout" method="POST">
              <button
                type="submit"
                className="flex items-center gap-3 w-full px-4 py-3 rounded-lg hover:bg-red-50 hover:text-red-600 transition-colors text-gray-700"
              >
                <LogOut className="h-5 w-5" />
                <span className="font-medium">Keluar</span>
              </button>
            </form>
          </div>
        </aside>

        <main className="flex-1">
          <header className="bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-3">
                <UserCircle className="h-10 w-10 text-gray-400" />
                <div>
                  <p className="font-semibold text-gray-800">{user.name}</p>
                  <p className="text-sm text-gray-500">{user.email}</p>
                </div>
              </div>
              <span
                className={`px-3 py-1 rounded-full text-xs font-medium
                  ${user.role === 'SUPER_ADMIN' ? 'bg-purple-100 text-purple-800'
                  : user.role === 'ADMIN' ? 'bg-teal-100 text-teal-800'
                  : user.role === 'EDITOR' ? 'bg-green-100 text-green-800'
                  : user.role === 'USER' ? 'bg-yellow-100 text-yellow-800'
                  : 'bg-gray-100 text-gray-800'
                  }`}
              >
                {user.role}
              </span>
            </div>

            <Link href="/" className="text-sm text-gray-600 hover:text-teal-600">
              ← Kembali ke Beranda
            </Link>
          </header>

          <div className="p-6">
            <ScheduledSongPublisher />
            {children}
          </div>
        </main>
      </div>
    </div>
  )
}
