import type { MetadataRoute } from 'next'

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: '*',
      // API publik wajib diizinkan karena halaman client-side butuh fetch
      // untuk render konten (kalau diblokir => soft 404 di Google)
      allow: [
        '/',
        '/api/chords',
        '/api/artists',
        '/api/genres',
        '/api/albums',
        '/api/comments',
        '/api/public-settings',
        '/api/seo',
      ],
      disallow: ['/dashboard/', '/api/'],
    },
    sitemap: 'https://chordtale.my.id/sitemap.xml',
  }
}
