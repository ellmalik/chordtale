import { NextResponse } from 'next/server'
import prisma from '@/lib/db'
import { getCurrentUser } from '@/lib/auth'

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

export async function GET(request: Request) {
  try {
    const user = await getCurrentUser()
    if (!user || !['SUPER_ADMIN', 'ADMIN'].includes(user.role)) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    let settings = await prisma.siteSetting.findMany()
    
    // Create default settings if they don't exist
    for (const defaultSetting of defaultSettings) {
      const exists = settings.find(s => s.key === defaultSetting.key)
      if (!exists) {
        await prisma.siteSetting.create({
          data: {
            key: defaultSetting.key,
            value: defaultSetting.value
          }
        })
      }
    }
    
    // Refresh settings after creating defaults
    settings = await prisma.siteSetting.findMany()

    return NextResponse.json({ settings })
  } catch (error) {
    console.error('Get settings error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

export async function PATCH(request: Request) {
  try {
    const user = await getCurrentUser()
    if (!user || !['SUPER_ADMIN', 'ADMIN'].includes(user.role)) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const data = await request.json()
    const { settings } = data

    const updatedSettings = []
    for (const setting of settings) {
      const updated = await prisma.siteSetting.update({
        where: { key: setting.key },
        data: { value: setting.value }
      })
      updatedSettings.push(updated)
    }

    return NextResponse.json({ settings: updatedSettings })
  } catch (error) {
    console.error('Update settings error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
