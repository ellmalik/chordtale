'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'

export default function ChordRedirect({ params }: { params: { slug: string } }) {
  const router = useRouter()

  useEffect(() => {
    fetch(`/api/chords/${params.slug}`)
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
  }, [params.slug, router])

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="text-center">
        <p>Redirecting...</p>
      </div>
    </div>
  )
}
