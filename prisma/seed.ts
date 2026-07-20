import { PrismaClient, Role, SongStatus } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  console.log('🌱 Starting seeding...')

  // Create super admin
  const hashedPassword = await bcrypt.hash('admin123', 10)
  const superAdmin = await prisma.user.create({
    data: {
      name: 'Super Admin',
      email: 'admin@chordtale.com',
      passwordHash: hashedPassword,
      role: Role.SUPER_ADMIN,
      status: 'ACTIVE',
    },
  })
  console.log(`✅ Created super admin: ${superAdmin.email}`)

  // Create sample genres
  const genres = await Promise.all([
    prisma.genre.create({
      data: {
        name: 'Pop',
        slug: 'pop',
        description: 'Musik pop Indonesia dan mancanegara',
      },
    }),
    prisma.genre.create({
      data: {
        name: 'Rock',
        slug: 'rock',
        description: 'Musik rock dari berbagai era',
      },
    }),
    prisma.genre.create({
      data: {
        name: 'Dangdut',
        slug: 'dangdut',
        description: 'Musik dangdut tradisional dan modern',
      },
    }),
    prisma.genre.create({
      data: {
        name: 'Jazz',
        slug: 'jazz',
        description: 'Musik jazz dan improvisasi',
      },
    }),
    prisma.genre.create({
      data: {
        name: 'Keroncong',
        slug: 'keroncong',
        description: 'Musik keroncong tradisional Indonesia',
      },
    }),
  ])
  console.log(`✅ Created ${genres.length} genres`)

  // Create sample artists
  const artists = await Promise.all([
    prisma.artist.create({
      data: {
        name: 'Noah',
        slug: 'noah',
        bio: 'Band rock Indonesia yang sangat populer dengan lagu-lagu hits seperti Separuh Aku, Yang Terdalam, dan masih banyak lagi.',
        country: 'Indonesia',
        mainGenreId: genres[1].id,
      },
    }),
    prisma.artist.create({
      data: {
        name: 'Tulus',
        slug: 'tulus',
        bio: 'Penyanyi solo pop Indonesia dengan suara khas dan lagu-lagu seperti Sewindu, Pamit, dan Monokrom.',
        country: 'Indonesia',
        mainGenreId: genres[0].id,
      },
    }),
    prisma.artist.create({
      data: {
        name: 'Raisa',
        slug: 'raisa',
        bio: 'Penyanyi pop Indonesia dengan banyak lagu hits seperti Apalah (Arti Menunggu)',
        country: 'Indonesia',
        mainGenreId: genres[0].id,
      },
    }),
    prisma.artist.create({
      data: {
        name: 'Rhoma Irama',
        slug: 'rhoma-irama',
        bio: 'Raja Dangdut Indonesia dengan lagu-lagu legendaris',
        country: 'Indonesia',
        mainGenreId: genres[2].id,
      },
    }),
  ])
  console.log(`✅ Created ${artists.length} artists`)

  // Create sample album
  const album = await prisma.album.create({
    data: {
      title: 'Seperti Seharusnya',
      slug: 'seperti-seharusnya',
      artistId: artists[0].id,
      releaseYear: 2012,
    },
  })
  console.log(`✅ Created album: ${album.title}`)

  // Create sample songs
  const songs = await Promise.all([
    prisma.song.create({
      data: {
        title: 'Separuh Aku',
        slug: 'separuh-aku',
        artistId: artists[0].id,
        albumId: album.id,
        genreId: genres[1].id,
        originalKey: 'G',
        capo: 0,
        bpm: 120,
        difficulty: 'Easy',
        releaseYear: 2012,
        description: 'Chord lagu Separuh Aku dari Noah',
        chordContent: `[Intro]
G C D Em
G C D

[Verse 1]
G          C
Separuh aku, masih bersama
D          Em
Mempertahankan sisa rasa
G          C
Yang kau miliki, masih tersisa
D
Di dalam hatiku

[Pre-Chorus]
Em         C
Namun ku tahu, kau tak mampu
G          D
Bertahan seperti dulu
Em         C
Ku coba mengerti, tapi tak bisa
G          D
Menerima kenyataan

[Chorus]
G          C
Sampai kapan, harus bertahan
D          Em
Menunggu kau kembali
G          C
Sampai kapan, harus menahan
D
Rasa yang tak mungkin

[Verse 2]
G          C
Kita berdua, berbeda jalan
D          Em
Meski dulu satu tujuan
G          C
Kini kau pergi, tanpa pesan
D
Meninggalkanku

[Outro]
G C D Em
G C D G`,
        status: SongStatus.PUBLISHED,
        isTrending: true,
        isFeatured: true,
        viewCount: 15420,
        createdById: superAdmin.id,
        updatedById: superAdmin.id,
      },
    }),
    prisma.song.create({
      data: {
        title: 'Sewindu',
        slug: 'sewindu',
        artistId: artists[1].id,
        genreId: genres[0].id,
        originalKey: 'C',
        capo: 2,
        bpm: 100,
        difficulty: 'Medium',
        releaseYear: 2013,
        description: 'Chord lagu Sewindu dari Tulus',
        chordContent: `[Intro]
C F G Am
C F G C

[Verse 1]
C          F
Sewindu sudah, kita bersama
G          Am
Lewati suka dan duka
C          F
Sewindu sudah, kita berjalan
G
Menapaki hidup bersama

[Pre-Chorus]
Am         F
Kita telah lewati, musim hujan dan panas
C          G
Bersama tertawa, menangis dan berharap
Am         F
Semua yang kita, lalui bersama
C          G
Akan kuingat, selalu

[Chorus]
C          F
Terima kasih, untuk semuanya
G          Am
Untuk cinta yang tulus
C          F
Terima kasih, untuk semuanya
G          C
Untuk semua tentang kita

[Verse 2]
C          F
Masih ingatkah, saat pertama
G          Am
Kita bertemu di taman
C          F
Kamu tersenyum, membuatku
G
Terdiam dan terpana

[Outro]
C F G Am
C F G C`,
        status: SongStatus.PUBLISHED,
        isTrending: true,
        viewCount: 8750,
        createdById: superAdmin.id,
        updatedById: superAdmin.id,
      },
    }),
    prisma.song.create({
      data: {
        title: 'Yang Terdalam',
        slug: 'yang-terdalam',
        artistId: artists[0].id,
        genreId: genres[1].id,
        originalKey: 'D',
        capo: 0,
        bpm: 110,
        difficulty: 'Easy',
        releaseYear: 2005,
        description: 'Chord lagu Yang Terdalam dari Noah (Peterpan)',
        chordContent: `[Intro]
D A Bm G
D A G D

[Verse 1]
D          A
Kita terpisah, bukan karena
Bm         G
Tak ada cinta di antara kita
D          A
Hanya karena, kita berbeda
G          D
Dalam menjalani hidup ini

[Chorus]
D          A
Kau adalah, yang terdalam
Bm         G
Di hatiku, selalu
D          A
Meski kita, tak bersama
G          D
Kau tetap, milikku

[Outro]
D A Bm G
D A G D`,
        status: SongStatus.PUBLISHED,
        isTrending: false,
        viewCount: 12300,
        createdById: superAdmin.id,
        updatedById: superAdmin.id,
      },
    }),
  ])
  console.log(`✅ Created ${songs.length} songs`)

  // Create default site settings
  const settings = await Promise.all([
    prisma.siteSetting.createMany({
      data: [
        { key: 'site_title', value: 'Chordtale' },
        { key: 'site_description', value: 'Kumpulan chord lagu terlengkap' },
        { key: 'enable_copy_protection', value: 'true' },
        { key: 'enable_bot_protection', value: 'true' },
        { key: 'blocked_user_agents', value: 'jina,jina.ai,jinareader,reader,proxy,curl,wget,python-requests,aiohttp,httpx,scrapy,go-http-client,java,okhttp,playwright,puppeteer,selenium,headless,bot,crawler,spider,scraper' },
        { key: 'rate_limit_max_requests', value: '60' },
        { key: 'rate_limit_window_seconds', value: '60' },
        { key: 'block_duration_minutes', value: '15' },
      ],
    }),
  ])
  console.log('✅ Created default site settings')

  console.log('🎉 Seeding completed!')
  console.log('📧 Super Admin: admin@chordtale.com')
  console.log('🔑 Password: admin123')
}

main()
  .catch((e) => {
    console.error('❌ Error during seeding:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })