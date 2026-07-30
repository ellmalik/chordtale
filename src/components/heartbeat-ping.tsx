'use client'

import { useEffect, useRef } from 'react'

export default function HeartbeatPing() {
  const sessionId = useRef<string>('')

  useEffect(() => {
    // Generate atau ambil sessionId dari localStorage
    let sid = localStorage.getItem('hb_session_id')
    if (!sid) {
      sid = 'hb_' + crypto.randomUUID()
      localStorage.setItem('hb_session_id', sid)
    }
    sessionId.current = sid

    const ping = () => {
      fetch('/api/analytics/ping', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sessionId: sid,
          path: window.location.pathname,
        }),
        // Keep alive — jangan timeout
        signal: AbortSignal.timeout(5000),
      }).catch(() => {
        // Silent fail — jangan ganggu user
      })
    }

    // Ping pertama segera
    ping()

    // Ping setiap 30 detik
    const interval = setInterval(ping, 30_000)

    // Ping saat user pindah tab (visibilitas)
    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        ping()
      }
    }
    document.addEventListener('visibilitychange', handleVisibility)

    // Ping saat user navigasi (popstate untuk SPA-like)
    const handlePopState = () => ping()
    window.addEventListener('popstate', handlePopState)

    // Ping saat sebelum unload (best effort — browser bisa ignore)
    const handleBeforeUnload = () => {
      navigator.sendBeacon('/api/analytics/ping', JSON.stringify({
        sessionId: sid,
        path: window.location.pathname,
      }))
    }
    window.addEventListener('beforeunload', handleBeforeUnload)

    return () => {
      clearInterval(interval)
      document.removeEventListener('visibilitychange', handleVisibility)
      window.removeEventListener('popstate', handlePopState)
      window.removeEventListener('beforeunload', handleBeforeUnload)
    }
  }, [])

  // Komponen invisible — cuma background logic
  return null
}
