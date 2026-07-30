import { redirect } from 'next/navigation'
import { getCurrentUser } from '@/lib/auth'
import prisma from '@/lib/db'
import SettingsClient from '../page.client'

const defaultAdsSettings = [
  { key: 'ads_home_sidebar', value: '' },
  { key: 'ads_artist_sidebar', value: '' },
  { key: 'ads_chord_detail', value: '' },
]

export default async function AdsSettingsPage() {
  const user = await getCurrentUser()

  if (!user || !['SUPER_ADMIN', 'ADMIN'].includes(user.role)) {
    redirect('/dashboard')
  }

  for (const defaultSetting of defaultAdsSettings) {
    const exists = await prisma.siteSetting.findUnique({
      where: { key: defaultSetting.key },
    })

    if (!exists) {
      await prisma.siteSetting.create({
        data: {
          key: defaultSetting.key,
          value: defaultSetting.value,
        },
      })
    }
  }

  const settings = await prisma.siteSetting.findMany({
    where: {
      key: {
        in: defaultAdsSettings.map((setting) => setting.key),
      },
    },
    orderBy: {
      key: 'asc',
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
      pageTitle="Ads"
      pageDescription="Atur placement dan kode iklan untuk setiap halaman"
      activeTab="ads"
    />
  )
}
