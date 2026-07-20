import prisma from '@/lib/db'

export async function getPublicSiteSettings() {
  const settings = await prisma.siteSetting.findMany({
    where: {
      key: {
        in: [
          'site_name',
          'site_title',
          'site_description',
          'site_keywords',
          'contact_email',
          'ads_home_sidebar',
          'ads_artist_sidebar',
          'ads_chord_detail',
        ],
      },
    },
  })

  const settingsMap = settings.reduce<Record<string, string>>((acc, setting) => {
    acc[setting.key] = setting.value || ''
    return acc
  }, {})

  return {
    siteName: settingsMap.site_name || '',
    siteTitle: settingsMap.site_title || 'Chordtale',
    siteDescription:
      settingsMap.site_description || 'Kumpulan chord gitar terlengkap',
    siteKeywords: settingsMap.site_keywords || 'chord, gitar, kunci gitar',
    contactEmail: settingsMap.contact_email || 'admin@chordtale.com',
    adsHomeSidebar: settingsMap.ads_home_sidebar || '',
    adsArtistSidebar: settingsMap.ads_artist_sidebar || '',
    adsChordDetail: settingsMap.ads_chord_detail || '',
  }
}
