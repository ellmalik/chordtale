import { NextResponse } from 'next/server'
import { logCopyAttempt } from '@/lib/bot-protection'

export async function POST(request: Request) {
  try {
    const { songId, actionType } = await request.json()
    
    const ip = request.headers.get('x-forwarded-for') || 'unknown'
    const userAgent = request.headers.get('user-agent')
    
    await logCopyAttempt(null, songId || null, ip, userAgent, actionType)
    
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Log copy attempt error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}