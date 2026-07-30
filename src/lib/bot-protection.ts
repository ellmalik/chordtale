import prisma from './db'

let blockedUserAgents: string[] = []
let rateLimitStore = new Map<string, { count: number; windowStart: number }>()

export async function loadSettings() {
  const settings = await prisma.siteSetting.findMany({
    where: {
      key: { in: ['blocked_user_agents', 'rate_limit_max_requests', 'rate_limit_window_seconds', 'block_duration_minutes', 'enable_bot_protection'] },
    },
  })

  const settingsMap = new Map(settings.map(s => [s.key, s.value]))

  blockedUserAgents = (settingsMap.get('blocked_user_agents') || '').toLowerCase().split(',').map(s => s.trim()).filter(Boolean)

  return {
    enableBotProtection: settingsMap.get('enable_bot_protection') !== 'false',
    maxRequests: parseInt(settingsMap.get('rate_limit_max_requests') || '60'),
    windowSeconds: parseInt(settingsMap.get('rate_limit_window_seconds') || '60'),
    blockDurationMinutes: parseInt(settingsMap.get('block_duration_minutes') || '15'),
  }
}

export function isBlockedUserAgent(userAgent: string | null): boolean {
  if (!userAgent) return true
  const uaLower = userAgent.toLowerCase()
  return blockedUserAgents.some(blocked => uaLower.includes(blocked))
}

export async function checkRateLimit(ip: string, maxRequests: number, windowSeconds: number): Promise<boolean> {
  const now = Date.now()
  const windowStart = now - (windowSeconds * 1000)
  
  let record = rateLimitStore.get(ip)
  
  if (!record || record.windowStart < windowStart) {
    record = { count: 1, windowStart: now }
    rateLimitStore.set(ip, record)
    return false
  }
  
  record.count++
  
  return record.count > maxRequests
}

export async function logBotActivity(ip: string | null, userAgent: string | null, path: string | null, method: string | null, reason: string, blocked: boolean) {
  try {
    await prisma.botLog.create({
      data: {
        ipAddress: ip,
        userAgent,
        path,
        method,
        reason,
        blocked,
      },
    })
  } catch (error) {
    console.error('Error logging bot activity:', error)
  }
}

export async function logCopyAttempt(userId: number | null, songId: number | null, ip: string | null, userAgent: string | null, actionType: string) {
  try {
    await prisma.copyAttemptLog.create({
      data: {
        userId,
        songId,
        ipAddress: ip,
        userAgent,
        actionType: actionType as any,
      },
    })
  } catch (error) {
    console.error('Error logging copy attempt:', error)
  }
}