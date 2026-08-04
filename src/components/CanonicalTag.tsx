'use client'

import { usePathname } from 'next/navigation'

const SITE_URL = 'https://chordtale.my.id'

// Merender <link rel="canonical"> yang otomatis di-hoist Next.js ke <head>.
// Menggunakan usePathname agar canonical selalu mengikuti URL halaman saat ini
// (termasuk halaman dinamis seperti /chord/[artist]/[song]).
export default function CanonicalTag() {
  const pathname = usePathname()
  const canonical = `${SITE_URL}${pathname}`
  return <link rel="canonical" href={canonical} />
}
