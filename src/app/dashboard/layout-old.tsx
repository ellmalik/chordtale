import Link from 'next/link'
import { redirect } from 'next/navigation'
import { getCurrentUser } from '@/lib/auth'
import { LayoutDashboard, Users, Music, Settings, LogOut, Shield, UserCircle } from 'lucide-react'

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const user = await getCurrentUser()

  if (!user) {
    redirect('/login')
  }

  const menuItems = [
    { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard, roles: ['SUPER_ADMIN', 'ADMIN', 'EDITOR', 'USER', 'READER'] },
    { href: '/dashboard/users', label: 'Kelola Pengguna', icon: Users, roles: ['SUPER_ADMIN'] },
    { href: '/dashboard/songs', label: 'Kelola Lagu', icon: Music, roles: ['SUPER_ADMIN', 'ADMIN', 'EDITOR'] },
    { href: '/dashboard/settings', label: 'Pengaturan', icon: Settings, roles: ['SUPER_ADMIN', 'ADMIN'] },
  ]

  const filteredMenuItems = menuItems.filter(item => item.roles.includes(user.role))

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="flex">
        <aside className="w-64 bg-white border-r border-gray-200 min-h-screen">
          <div className="p-6 border-b border-gray-200">
            <Link href="/dashboard" className="flex items-center gap-3">
              <Shield className="h-8 w-8 text-blue-600" />
              <span className="text-xl font-bold text-gray-800">ChordHub Admin</span>
            </Link>
          </div>

          <nav className="p-4 space-y-2">
            {filteredMenuItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-blue-50 hover:text-blue-600 transition-colors text-gray-700"
              >
                <item.icon className="h-5 w-5" />
                <span className="font-medium">{item.label}</span>
              </Link>
            ))}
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
              <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                user.role === 'SUPER_ADMIN' ? 'bg-purple-100 text-purple-800' :
                user.role === 'ADMIN' ? 'bg-blue-100 text-blue-800' :
                user.role === 'EDITOR' ? 'bg-green-100 text-green-800' :
                user.role === 'USER' ? 'bg-yellow-100 text-yellow-800' :
                'bg-gray-100 text-gray-800'
              }`}>
                {user.role}
              </span>
            </div>

            <Link href="/" className="text-sm text-gray-600 hover:text-blue-600">
              ← Kembali ke Beranda
            </Link>
          </header>

          <div className="p-6">
            {children}
          </div>
        </main>
      </div>
    </div>
  )
}
