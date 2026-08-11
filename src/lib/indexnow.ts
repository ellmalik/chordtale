import { after } from 'next/server'

// ==============================
// IndexNow — auto-ping saat lagu di-publish
// Notifikasi instan ke Bing, Yandex, Seznam, Naver (via api.indexnow.org)
// ==============================

const INDEXNOW_KEY =
  process.env.INDEXNOW_KEY || '73bd4a5ac68593dd8857abf1ab9a6328'

const SITE_URL = 'https://chordtale.my.id'

/**
 * Bangun URL publik sebuah lagu.
 */
export function songUrl(
  artistSlug: string | null | undefined,
  songSlug: string
): string {
  return `${SITE_URL}/chord/${artistSlug || 'unknown'}/${songSlug}`
}

/**
 * Ping IndexNow untuk daftar URL (fire-and-forget via after()).
 * Tidak memblokir respons API.
 */
export function pingIndexNow(urls: string[]) {
  if (!urls || urls.length === 0) {
    return
  }

  const uniqueUrls = [...new Set(urls)]

  const payload = {
    host: 'chordtale.my.id',
    key: INDEXNOW_KEY,
    keyLocation: `${SITE_URL}/${INDEXNOW_KEY}.txt`,
    urlList: uniqueUrls,
  }

  after(() => {
    fetch('https://api.indexnow.org/indexnow', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
      },
      body: JSON.stringify(payload),
    }).catch((err) => {
      console.error('IndexNow ping error:', err)
    })
  })
}
