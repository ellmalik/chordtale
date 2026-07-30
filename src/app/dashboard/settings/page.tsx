import { redirect } from 'next/navigation'
import { getCurrentUser } from '@/lib/auth'
import prisma from '@/lib/db'
import SettingsClient from './page.client'

const defaultSettings = [
  { key: 'site_title', value: 'Chordtale' },
  { key: 'site_description', value: 'Koleksi chord gitar terlengkap' },
  { key: 'site_keywords', value: 'chord, gitar, kunci gitar' },
  { key: 'contact_email', value: 'admin@chordtale.com' },
  { key: 'max_chord_views_per_day', value: '100' },
  { key: 'enable_copy_protection', value: 'true' },
  { key: 'ads_home_sidebar', value: '' },
  { key: 'ads_artist_sidebar', value: '' },
  { key: 'ads_chord_detail', value: '' },
]

export default async function SettingsPage() {
  const user = await getCurrentUser()
  
  if (!user || !['SUPER_ADMIN', 'ADMIN'].includes(user.role)) {
    redirect('/dashboard')
  }

  // Ensure default settings exist
  for (const defaultSetting of defaultSettings) {
    const exists = await prisma.siteSetting.findUnique({ where: { key: defaultSetting.key } })
    if (!exists) {
      await prisma.siteSetting.create({ 
        data: { 
          key: defaultSetting.key, 
          value: defaultSetting.value 
        } 
      })
    }
  }

  const settings = await prisma.siteSetting.findMany({
    where: {
      key: {
        not: {
          contains: 'ads',
        },
      },
    },
  })

  // Convert Date objects to ISO strings for client component
  const serializedSettings = settings.map(setting => ({
    ...setting,
    createdAt: setting.createdAt.toISOString(),
    updatedAt: setting.updatedAt.toISOString()
  }))

  return (
    <SettingsClient
      initialSettings={serializedSettings}
      pageTitle="Pengaturan"
      pageDescription="Kelola konfigurasi aplikasi"
      activeTab="general"
    />
  )
}
