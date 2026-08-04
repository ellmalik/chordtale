import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

// Middleware untuk normalisasi URL:
// 1) Varian .html/.htm → URL bersih (301), mis. /about.html → /about
// 2) Slug rusak (dash di depan/belakang), mis. /chord/andra-the-backbone/-main-hati → /chord/andra-the-backbone/main-hati
export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl

  // Lewati file statis (ekstensi selain .html/.htm) — tidak perlu diproses
  if (/\.\w+$/.test(pathname) && !/\.html?$/i.test(pathname)) {
    return NextResponse.next()
  }

  let target = pathname

  // 1) Strip .html / .htm
  const htmlMatch = target.match(/^(.*)\.html?$/i)
  if (htmlMatch) {
    target = htmlMatch[1] || '/'
    if (target === '/index') target = '/'
  }

  // 2) Bersihkan slug chord yang dash-nya rusak
  const chordMatch = target.match(/^\/chord\/([^/]+)\/([^/]+)$/)
  if (chordMatch) {
    const [, artist, slug] = chordMatch
    const cleaned = slug.replace(/^-+|-+$/g, '')
    if (cleaned && cleaned !== slug) {
      target = `/chord/${artist}/${cleaned}`
    }
  }

  if (target !== pathname) {
    const url = request.nextUrl.clone()
    url.pathname = target
    return NextResponse.redirect(url, 301)
  }

  return NextResponse.next()
}

export const config = {
  // Semua path kecuali API dan aset Next.js
  matcher: ['/((?!api/|_next/).*)'],
}
