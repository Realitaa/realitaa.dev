import type { Locale } from './config';

const en = {
  'site.description':
    'Realitaa is a software engineer interested in backend, system design, AI, and how computers work underneath.',

  'nav.label': 'Primary',
  'nav.skip': 'Skip to content',
  'nav.menu': 'Menu',
  'nav.work': 'Work',
  'nav.writing': 'Writing',
  'nav.credentials': 'Credentials',
  'nav.about': 'About',
  'nav.contact': 'Contact',
  'footer.nav': 'Footer',
  'footer.top': 'Back to top',
  'theme.toDark': 'Switch to dark theme',
  'theme.toLight': 'Switch to light theme',
  'lang.label': 'Language',

  'sample.label': 'Sample',
  'sample.page': 'This page is a sample. It shows the layout until real content replaces it.',
  'sample.image': 'Project image',

  'hero.title': 'Exploring ideas. Building what comes next.',
  'hero.lede':
    "I'm Realitaa, a software engineer. I like to find out how things work, why someone built them that way, and whether there is a better way to do it.",
  'hero.work': 'View my work',
  'hero.contact': 'Get in touch',
  'hero.throw': 'Throw it',

  'home.work.title': "Things I've built",
  'home.work.lede': 'Each one started as a question and had to land somewhere.',
  'home.work.all': 'View all projects',
  'home.domains.title': 'Areas I explore',
  'home.domains.lede':
    'I do not follow one straight line. These are the directions I keep returning to.',
  'home.tech.title': 'Tools in orbit',
  'home.tech.lede':
    'What I build with. Languages and styling fly closest to the airplane, then frameworks, then the services and tools around them.',
  'home.writing.title': 'Recent writing',
  'home.writing.all': 'Read all articles',
  'home.credentials.title': 'Education and credentials',
  'home.credentials.lede': 'The early folds. Everything after depends on them.',
  'home.credentials.all': 'View all credentials',

  'contact.title': 'Have something interesting to build?',
  'contact.lede':
    'I like hearing about hard engineering problems and from people who enjoy making things. Write to me about either.',
  'contact.email': 'Email',
  'contact.resume': 'Resume',
  'contact.missing': 'Not added yet',

  'work.title': 'Work',
  'work.lede': 'Projects as case studies: the problem, what I built, and what it cost.',
  'work.empty': 'No project is published yet.',
  'work.back': 'Back to work',
  'work.filter': 'Filter by category',
  'work.filter.all': 'All',
  'work.problem': 'Problem',
  'work.contribution': 'What I did',
  'work.technologies': 'Built with',
  'work.repository': 'View source code',
  'work.live': 'Open the live project',

  'writing.title': 'Writing',
  'writing.lede': 'Experiments, explanations, and things I had to learn twice.',
  'writing.empty': 'No article is published yet.',
  'writing.back': 'Back to writing',
  'writing.minutes': 'min read',
  'writing.contents': 'On this page',
  'writing.updated': 'Updated',

  'credentials.title': 'Credentials',
  'credentials.lede': 'Where I studied, what I completed, and how to check it.',
  'credentials.empty': 'No credential is published yet.',
  'credentials.back': 'Back to credentials',
  'credentials.education': 'Education',
  'credentials.certification': 'Certifications',
  'credentials.achievement': 'Achievements',
  'credentials.issuer': 'Issued by',
  'credentials.date': 'Date',
  'credentials.id': 'Credential ID',
  'credentials.verify': 'Verify this credential',
  'credentials.exploring': 'In progress',

  'about.title': 'About',
  'about.lede':
    'A paper airplane is a flat sheet with a few decisions folded into it. I think about my work in much the same way.',
  'about.how.title': 'How I work',
  'about.how.1':
    "I'm rarely satisfied when something simply works. I want to open it up and see why it was designed that way. That habit takes me past web development, down into backend systems, operating systems, and the code underneath them.",
  'about.how.2':
    'I learn by building. I try something, find out where it breaks, and try again with a better idea of the problem. Knowing a framework matters less to me than knowing what it is doing on my behalf.',
  'about.direction.title': 'Where I am heading',
  'about.direction.1':
    'My path has not been a straight line, and I do not expect it to become one. I have a direction: deeper into systems, architecture, and AI. I do not need the whole route before I start.',
  'about.values.title': 'What I hold on to',
  'about.values.curiosity': 'Curiosity',
  'about.values.curiosity.text': 'Ask one more question after the answer seems good enough.',
  'about.values.experimentation': 'Experimentation',
  'about.values.experimentation.text':
    'Build the small version, test it, and let the failure teach something.',
  'about.values.direction': 'Direction',
  'about.values.direction.text': 'Know roughly where to go. Correct the course on the way.',
  'about.values.creation': 'Creation',
  'about.values.creation.text': 'An idea counts once someone can use it.',
  'about.tagline': 'Stay curious. Keep exploring. Build what you imagine.',

  'notFound.title': 'This page flew off somewhere',
  'notFound.lede': 'The address does not match any page on this site.',
  'notFound.home': 'Go to the homepage',
} as const;

export type UiKey = keyof typeof en;

export const ui = {
  en,
  id: {
    'site.description':
      'Realitaa adalah software engineer yang tertarik pada backend, desain sistem, AI, dan cara kerja komputer di lapisan bawah.',

    'nav.label': 'Utama',
    'nav.skip': 'Lewati ke konten',
    'nav.menu': 'Menu',
    'nav.work': 'Karya',
    'nav.writing': 'Tulisan',
    'nav.credentials': 'Kredensial',
    'nav.about': 'Tentang',
    'nav.contact': 'Kontak',
    'footer.nav': 'Kaki halaman',
    'footer.top': 'Kembali ke atas',
    'theme.toDark': 'Ganti ke tema gelap',
    'theme.toLight': 'Ganti ke tema terang',
    'lang.label': 'Bahasa',

    'sample.label': 'Contoh',
    'sample.page':
      'Halaman ini hanya contoh. Isinya menunjukkan tata letak sampai konten asli menggantikannya.',
    'sample.image': 'Gambar proyek',

    'hero.title': 'Menjelajahi ide. Membangun yang berikutnya.',
    'hero.lede':
      'Saya Realitaa, insinyur perangkat lunak. Saya suka mencari tahu cara kerja sesuatu, mengapa dibuat seperti itu, dan apakah ada cara yang lebih baik.',
    'hero.work': 'Lihat karya saya',
    'hero.contact': 'Hubungi saya',
    'hero.throw': 'Lempar',

    'home.work.title': 'Yang sudah saya bangun',
    'home.work.lede': 'Semuanya berawal dari pertanyaan dan harus mendarat di suatu tempat.',
    'home.work.all': 'Lihat semua proyek',
    'home.domains.title': 'Bidang yang saya jelajahi',
    'home.domains.lede':
      'Saya tidak mengikuti satu garis lurus. Inilah arah yang selalu saya datangi lagi.',
    'home.tech.title': 'Perkakas yang mengorbit',
    'home.tech.lede':
      'Yang saya pakai untuk membangun. Bahasa dan styling terbang paling dekat dengan pesawat, lalu framework, lalu layanan dan alat di sekitarnya.',
    'home.writing.title': 'Tulisan terbaru',
    'home.writing.all': 'Baca semua artikel',
    'home.credentials.title': 'Pendidikan dan kredensial',
    'home.credentials.lede': 'Lipatan-lipatan awal. Semua yang datang kemudian bertumpu di sini.',
    'home.credentials.all': 'Lihat semua kredensial',

    'contact.title': 'Punya sesuatu yang menarik untuk dibangun?',
    'contact.lede':
      'Saya senang mendengar masalah teknis yang sulit dan berkenalan dengan orang yang suka membuat sesuatu. Tulislah kepada saya tentang keduanya.',
    'contact.email': 'Surel',
    'contact.resume': 'CV',
    'contact.missing': 'Belum ditambahkan',

    'work.title': 'Karya',
    'work.lede':
      'Proyek dalam bentuk studi kasus: masalahnya, apa yang saya bangun, dan konsekuensinya.',
    'work.empty': 'Belum ada proyek yang terbit.',
    'work.back': 'Kembali ke karya',
    'work.filter': 'Saring menurut kategori',
    'work.filter.all': 'Semua',
    'work.problem': 'Masalah',
    'work.contribution': 'Yang saya kerjakan',
    'work.technologies': 'Dibuat dengan',
    'work.repository': 'Lihat kode sumber',
    'work.live': 'Buka proyeknya',

    'writing.title': 'Tulisan',
    'writing.lede': 'Eksperimen, penjelasan, dan hal yang harus saya pelajari dua kali.',
    'writing.empty': 'Belum ada artikel yang terbit.',
    'writing.back': 'Kembali ke tulisan',
    'writing.minutes': 'menit baca',
    'writing.contents': 'Di halaman ini',
    'writing.updated': 'Diperbarui',

    'credentials.title': 'Kredensial',
    'credentials.lede': 'Tempat saya belajar, apa yang saya selesaikan, dan cara memeriksanya.',
    'credentials.empty': 'Belum ada kredensial yang terbit.',
    'credentials.back': 'Kembali ke kredensial',
    'credentials.education': 'Pendidikan',
    'credentials.certification': 'Sertifikasi',
    'credentials.achievement': 'Pencapaian',
    'credentials.issuer': 'Diterbitkan oleh',
    'credentials.date': 'Tanggal',
    'credentials.id': 'ID kredensial',
    'credentials.verify': 'Verifikasi kredensial ini',
    'credentials.exploring': 'Sedang berjalan',

    'about.title': 'Tentang',
    'about.lede':
      'Pesawat kertas adalah selembar kertas datar dengan beberapa keputusan yang dilipat ke dalamnya. Saya memandang pekerjaan saya dengan cara yang mirip.',
    'about.how.title': 'Cara saya bekerja',
    'about.how.1':
      'Saya jarang puas ketika sesuatu sekadar berfungsi. Saya ingin membukanya dan melihat mengapa dirancang begitu. Kebiasaan itu membawa saya melewati pengembangan web, turun ke sistem backend, sistem operasi, dan kode di bawahnya.',
    'about.how.2':
      'Saya belajar dengan membangun. Saya mencoba, menemukan titik rusaknya, lalu mencoba lagi dengan pemahaman masalah yang lebih baik. Bagi saya, memahami apa yang dikerjakan sebuah framework lebih penting daripada sekadar menguasainya.',
    'about.direction.title': 'Arah saya',
    'about.direction.1':
      'Jalan saya tidak lurus, dan saya tidak berharap akan begitu. Arahnya ada: makin dalam ke sistem, arsitektur, dan AI. Saya tidak perlu tahu seluruh rutenya sebelum mulai.',
    'about.values.title': 'Yang saya pegang',
    'about.values.curiosity': 'Rasa ingin tahu',
    'about.values.curiosity.text': 'Ajukan satu pertanyaan lagi setelah jawabannya terasa cukup.',
    'about.values.experimentation': 'Eksperimen',
    'about.values.experimentation.text':
      'Buat versi kecilnya, uji, dan ambil pelajaran dari kegagalannya.',
    'about.values.direction': 'Arah',
    'about.values.direction.text': 'Tahu kira-kira ke mana. Perbaiki haluan di perjalanan.',
    'about.values.creation': 'Karya',
    'about.values.creation.text': 'Sebuah ide baru berarti setelah ada yang bisa memakainya.',
    'about.tagline': 'Tetap ingin tahu. Terus menjelajah. Bangun yang kamu bayangkan.',

    'notFound.title': 'Halaman ini terbang entah ke mana',
    'notFound.lede': 'Alamat ini tidak cocok dengan halaman mana pun di situs ini.',
    'notFound.home': 'Ke beranda',
  },
} satisfies Record<Locale, Record<UiKey, string>>;
