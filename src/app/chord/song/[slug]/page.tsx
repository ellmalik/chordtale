'use client'

import { useEffect } from 'react'
import { useRouter, useParams } from 'next/navigation'

export default function ChordRedirect() {
  const router = useRouter()
  const params = useParams()
  const slug = params.slug as string

  useEffect(() => {
    if (!slug) return
    fetch(`/api/chords/${slug}`)
      .then(res => {
        if (!res.ok) {
          router.push('/chord')
          return
        }
        return res.json()
      })
      .then(data => {
        if (data.song && data.song.artist) {
          router.replace(`/chord/${data.song.artist.slug}/${data.song.slug}`)
        } else {
          router.push('/chord')
        }
      })
      .catch(() => {
        router.push('/chord')
      })
  }, [slug, router])

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="text-center">
        <p>Redirecting...</p>
      </div>
    </div>
  )
}
