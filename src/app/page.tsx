import Link from 'next/link'
import { Search, TrendingUp, Star, Zap, Guitar, Music2, Piano, ChevronRight, Filter } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { getPublicSiteSettings } from '@/lib/site-settings'

export default async function Home() {
  const { siteTitle, adsHomeSidebar } = await getPublicSiteSettings()

  const stats = [
    { value: '400+', label: 'Chord Lagu' },
    { value: '400+', label: 'Artis' },
    { value: '12+', label: 'Genre' },
    { value: '1+', label: 'Pengunjung Aktif' },
  ]

  const featuredChords = [
    { title: 'Buka Hatiku', artist: 'Noah', key: 'C', views: '12.4K' },
    { title: 'Hanya Rindu', artist: 'Ndarboy Genk', key: 'G', views: '9.8K' },
    { title: 'Terlalu Alasan', artist: 'Judika', key: 'D', views: '8.5K' },
    { title: 'Yang Terdalam', artist: 'Noah', key: 'G', views: '7.2K' },
  ]

  const trendingChords = [
    { title: 'Sialan Hatiku', artist: 'Mahalini', key: 'A', views: '15.2K' },
    { title: 'Halusinasi', artist: 'Tiara Andini', key: 'F', views: '14.1K' },
    { title: 'Cinta Aku Tak Bisa', artist: 'Judika', key: 'C', views: '13.3K' },
    { title: 'Garis Tua', artist: 'Fabio Asher', key: 'G', views: '11.9K' },
    { title: 'Wajahmu Indah Dalam Dunia', artist: 'Via Vallen', key: 'D', views: '10.8K' },
    { title: 'Pernikah Jadi', artist: 'Tri Suaka', key: 'C', views: '10.1K' },
    { title: 'Jangan Pernah Pergi', artist: 'Ndarboy Genk', key: 'G', views: '9.5K' },
    { title: 'Sing For You', artist: 'Noah', key: 'F', views: '8.7K' },
  ]

  const instruments = [
    { title: 'Kunci Gitar', desc: 'Kunci gitar standar untuk pemula hingga mahir.', color: 'from-orange-500 to-red-700', image: '/gitar.jpg' },
    { title: 'Kunci Ukulele', desc: 'Belajar kunci ukulele dengan mudah dan menyenangkan.', color: 'from-teal-500 to-cyan-700', image: '/ukulele.jpg' },
    { title: 'Kunci Piano', desc: 'Pelajari dasar chord piano dengan ilustrasi jelas.', color: 'from-purple-500 to-indigo-700', image: '/piano.jpg' },
  ]

  const genres = ['Pop Indonesia', 'Kampus Galau', 'Pop', 'Gangsta-Rap', 'Religi', 'Hip-Hop/Rap', 'Jazz/Fusion', 'Rock', 'Metal', 'Punk']
  
  const popularArtists = ['Ari Lasso', 'Ariana Grande', 'Anji', 'Adera & The Rockies', 'Anggun', 'Anime', 'Anji', 'Ardhito Pramono']

  return (
    <div className="min-h-screen bg-[#F6F4F0]">
      {/* Hero Section with Music Studio Background */}
      <section className="relative overflow-hidden">
        {/* Background Image */}
        <div className="absolute inset-0">
          <img 
            src="/hero-music-studio.jpg" 
            alt="Cozy music studio" 
            className="w-full h-full object-cover"
          />
          {/* Dark overlay for text readability */}
          <div className="absolute inset-0 bg-black/50"></div>
        </div>
        

        
        <div className="container mx-auto px-4 py-24 relative z-10">
          {/* Logo */}
          <div className="flex items-center justify-center mb-10">
            <Link href="/" className="flex items-center gap-2">
              <div className="w-10 h-10 bg-[#186F65] rounded-xl flex items-center justify-center">
                <Music2 className="w-6 h-6 text-white" />
              </div>
              <span className="font-bold text-2xl text-white">{siteTitle}</span>
            </Link>
          </div>

          <div className="max-w-3xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-white/20 backdrop-blur-sm text-white rounded-full text-sm font-medium mb-6 border border-white/30">
              <Music2 className="w-4 h-4" />
              Website Chord Lagu Terlengkap
            </div>
            <h1 className="text-4xl md:text-6xl font-bold text-white mb-6 drop-shadow-lg">
              Temukan Chord Lagu Favoritmu
            </h1>
            <p className="text-lg text-white/90 mb-10 max-w-2xl mx-auto">
              Ribuan chord lagu Indonesia dan mancanegara. Mudah dimainkan, lengkap, dan selalu diperbarui.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center max-w-2xl mx-auto mb-8">
              <div className="relative flex-1 w-full">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  placeholder="Cari judul lagu atau artis..."
                  className="w-full pl-12 pr-4 py-4 border border-white/30 rounded-full text-base focus:outline-none focus:ring-2 focus:ring-white/50 bg-white/90 backdrop-blur-sm shadow-lg text-gray-800 placeholder-gray-500"
                />
              </div>
              <Button className="bg-[#186F65] hover:bg-[#0f4c44] text-white px-8 py-4 rounded-full text-base shadow-lg">
                Cari
              </Button>
            </div>

            <div className="flex items-center justify-center gap-6 text-sm text-white/90">
              <div className="flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-[#E8F5F2]" />
                Trending
              </div>
              <div className="flex items-center gap-2">
                <Star className="w-4 h-4 text-[#E8F5F2]" />
                Featured
              </div>
              <div className="flex items-center gap-2">
                <Zap className="w-4 h-4 text-[#E8F5F2]" />
                Update Terbaru
              </div>
            </div>
          </div>
        </div>
      </section>



      {/* Stats Bar */}
      <section className="bg-[#186F65] py-6">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center text-white">
            {stats.map((stat, idx) => (
              <div key={idx}>
                <div className="text-3xl font-bold">{stat.value}</div>
                <div className="text-sm text-[#A5D7CB] uppercase tracking-wider">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Main Content with Sidebar */}
      <section className="py-10 container mx-auto px-4">
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Sidebar Kiri */}
          <aside className="w-full lg:w-64 flex-shrink-0">
            <div className="sticky top-6 space-y-6">
              {/* Iklan */}
              {adsHomeSidebar ? (
                <Card className="border border-gray-200 shadow-sm overflow-hidden">
                  <CardContent className="pt-4 pb-4">
                    <span className="text-xs font-semibold text-teal-600 uppercase tracking-wider mb-3 block">Iklan</span>
                    <div dangerouslySetInnerHTML={{ __html: adsHomeSidebar }} />
                  </CardContent>
                </Card>
              ) : (
                <Card className="border border-gray-200 shadow-sm bg-gradient-to-br from-teal-50 to-teal-100">
                  <CardContent className="pt-6 pb-6 text-center">
                    <span className="text-xs font-semibold text-teal-600 uppercase tracking-wider mb-2 block">Iklan</span>
                    <h3 className="text-lg font-bold text-gray-800 mb-2">Rekomendasi Terbaik!</h3>
                    <p className="text-sm text-gray-600 mb-4">Belajar chord lebih mudah dengan aplikasi premium kami.</p>
                    <button className="w-full bg-[#186F65] hover:bg-[#0f4c44] text-white px-4 py-2 rounded-xl font-medium transition-colors">
                      Pelajari Sekarang
                    </button>
                  </CardContent>
                </Card>
              )}

              {/* Quick Links */}
              <Card className="border border-gray-200 shadow-sm">
                <CardContent className="pt-6">
                  <h3 className="font-semibold text-gray-800 mb-3 text-sm uppercase tracking-wider">Menu Cepat</h3>
                  <div className="space-y-2">
                    <Link href="/chord" className="flex items-center gap-2 text-sm text-gray-700 hover:text-[#186F65] transition-colors">
                      <Music2 className="w-4 h-4" />
                      Semua Chord
                    </Link>
                    <Link href="/artis" className="flex items-center gap-2 text-sm text-gray-700 hover:text-[#186F65] transition-colors">
                      <Guitar className="w-4 h-4" />
                      Direktori Artis
                    </Link>
                    <Link href="/chord-diagrams" className="flex items-center gap-2 text-sm text-gray-700 hover:text-[#186F65] transition-colors">
                      <Piano className="w-4 h-4" />
                      Diagram Chord
                    </Link>
                  </div>
                </CardContent>
              </Card>
            </div>
          </aside>

          {/* Main Content */}
          <div className="flex-1">
            {/* Featured Chords */}
            <section className="mb-10">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-2">
                  <Star className="w-5 h-5 text-yellow-500 fill-yellow-500" />
                  <h2 className="text-xl font-bold text-gray-800">Chord Pilihan</h2>
                </div>
                <Link href="/chord" className="text-sm text-[#186F65] font-medium hover:underline flex items-center gap-1">
                  Lihat Semua <ChevronRight className="w-4 h-4" />
                </Link>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {featuredChords.map((chord, idx) => (
                  <Link key={idx} href="/chord/example" className="bg-white p-4 rounded-xl border border-gray-200 hover:border-[#186F65]/30 hover:shadow-sm transition-all group">
                    <h3 className="font-semibold text-gray-800 mb-1 group-hover:text-[#186F65]">{chord.title}</h3>
                    <p className="text-sm text-gray-500 mb-3">{chord.artist}</p>
                    <div className="flex items-center gap-3">
                      <span className="px-2 py-1 bg-[#E8F5F2] text-[#186F65] text-xs rounded-full">Kunci {chord.key}</span>
                      <span className="text-xs text-gray-400">{chord.views} dilihat</span>
                    </div>
                  </Link>
                ))}
              </div>
            </section>

            {/* Trending Chords */}
            <section className="mb-10">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-2">
                  <TrendingUp className="w-5 h-5 text-orange-500" />
                  <h2 className="text-xl font-bold text-gray-800">Sedang Trending</h2>
                </div>
                <Link href="/chord?sort=popular" className="text-sm text-[#186F65] font-medium hover:underline flex items-center gap-1">
                  Lihat Semua <ChevronRight className="w-4 h-4" />
                </Link>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {trendingChords.map((chord, idx) => (
                  <Link key={idx} href="/chord/example" className="bg-white p-4 rounded-xl border border-gray-200 hover:border-[#186F65]/30 hover:shadow-sm transition-all group">
                    <h3 className="font-semibold text-gray-800 mb-1 group-hover:text-[#186F65]">{chord.title}</h3>
                    <p className="text-sm text-gray-500 mb-3">{chord.artist}</p>
                    <div className="flex items-center gap-3">
                      <span className="px-2 py-1 bg-[#E8F5F2] text-[#186F65] text-xs rounded-full">Kunci {chord.key}</span>
                      <span className="text-xs text-gray-400">{chord.views} dilihat</span>
                    </div>
                  </Link>
                ))}
              </div>
            </section>

            {/* Instruments Section */}
            <section className="mb-10">
              <div className="text-center mb-8">
                <h2 className="text-2xl font-bold text-gray-800 mb-2">Belajar Chord per Instrumen</h2>
                <p className="text-gray-500 text-sm">Pilih instrument favoritmu – gitar, ukulele, atau piano – dan mulai belajar chord dengan diagram gambar yang jelas!</p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {instruments.map((inst, idx) => {
                  const instrumentParam = inst.title.includes('Gitar') ? 'gitar' : 
                                         inst.title.includes('Ukulele') ? 'ukulele' : 'piano';
                  return (
                  <Link key={idx} href={`/chord-diagrams?instrument=${instrumentParam}`} className={`relative h-64 rounded-2xl overflow-hidden bg-gradient-to-br ${inst.color} group cursor-pointer block`}>
                    {/* Transparent Instrument Image */}
                    <div className="absolute inset-0">
                      <img 
                        src={inst.image} 
                        alt={inst.title} 
                        className="w-full h-full object-cover opacity-20"
                      />
                    </div>
                    <div className="absolute inset-0 p-6 flex flex-col justify-end relative z-10">
                      <h3 className="text-2xl font-bold text-white mb-2">{inst.title}</h3>
                      <p className="text-white/80 text-sm mb-4">{inst.desc}</p>
                      <Button className="w-fit bg-white/20 hover:bg-white/30 text-white border border-white/30">
                        Mulai Belajar
                      </Button>
                    </div>
                  </Link>
                );})}
              </div>
            </section>

            {/* Genres Section */}
            <section className="mb-10">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-2">
                  <Zap className="w-5 h-5 text-pink-500" />
                  <h2 className="text-xl font-bold text-gray-800">Genre Musik</h2>
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                {genres.map((genre, idx) => (
                  <Link key={idx} href={`/chord?genre=${genre}`} className="px-4 py-2 bg-white border border-gray-200 rounded-full text-sm text-gray-700 hover:border-[#186F65] hover:text-[#186F65] transition-colors">
                    {genre}
                  </Link>
                ))}
              </div>
            </section>

            {/* Popular Artists Section */}
            <section className="pb-16">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-2">
                  <div className="w-5 h-5 bg-gradient-to-br from-green-300 to-cyan-300 rounded-full flex items-center justify-center">
                    <Guitar className="w-3 h-3 text-white" />
                  </div>
                  <h2 className="text-xl font-bold text-gray-800">Artis Populer</h2>
                </div>
                <Link href="/artis" className="text-sm text-[#186F65] font-medium hover:underline flex items-center gap-1">
                  Lihat Semua <ChevronRight className="w-4 h-4" />
                </Link>
              </div>
              <div className="grid grid-cols-4 md:grid-cols-8 gap-4">
                {popularArtists.map((artist, idx) => (
                  <Link key={idx} href={`/artis/${artist.toLowerCase().replace(/\s+/g, '-')}`} className="text-center group">
                    <div className="w-16 h-16 bg-gradient-to-br from-[#186F65] to-[#0f4c44] rounded-full mx-auto mb-2 overflow-hidden border-2 border-transparent group-hover:border-[#186F65] transition-all shadow-lg">
                      <div className="w-full h-full flex items-center justify-center text-white text-xl font-bold">
                        {artist.charAt(0)}
                      </div>
                    </div>
                    <p className="text-sm font-medium text-gray-700 group-hover:text-[#186F65] truncate">{artist}</p>
                  </Link>
                ))}
              </div>
            </section>
          </div>
        </div>
      </section>
    </div>
  )
}
