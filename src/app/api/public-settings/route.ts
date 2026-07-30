import { NextResponse } from 'next/server'
import { getPublicSiteSettings } from '@/lib/site-settings'

export const dynamic = 'force-dynamic'

export async function GET() {
  try {
    const settings = await getPublicSiteSettings()
    return NextResponse.json({ settings })
  } catch (error) {
    console.error('Get public settings error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
