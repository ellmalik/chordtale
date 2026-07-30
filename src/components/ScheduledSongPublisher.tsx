'use client'

import { useEffect } from 'react'

export default function ScheduledSongPublisher() {
  useEffect(() => {
    // Call the API immediately on mount
    const publishScheduled = async () => {
      try {
        await fetch('/api/chords/publish-scheduled', { method: 'POST' })
      } catch (error) {
        console.error('Error publishing scheduled songs:', error)
      }
    }

    publishScheduled()

    // Set up an interval to call the API every 60 seconds
    const interval = setInterval(publishScheduled, 60000)

    return () => clearInterval(interval)
  }, [])

  return null
}
