import type { Locale } from './config';

const en = {
  'work.back': 'Back to work',
  'writing.back': 'Back to writing',
  'nav.label': 'Primary',
  'nav.skip': 'Skip to content',
  'nav.home': 'Home',
  'nav.work': 'Work',
  'nav.writing': 'Writing',
  'work.title': 'Work',
  'work.lede': 'Projects published as case studies.',
  'work.empty':
    'No project is published yet. Set draft to false on a verified entry to publish it.',
  'writing.title': 'Writing',
  'writing.lede': 'Published articles.',
  'writing.empty':
    'No article is published yet. Set draft to false on a verified entry to publish it.',
  'index.kicker': 'Content layer',
  'index.title': 'Content structure is in place',
  'index.lede':
    'Projects, writing, and credentials load from Markdown collections and are validated with Zod at build time. Drafts never reach the output.',
  'index.collections': 'Collections',
  'index.entries': 'Entries',
  'index.published': 'Published',
  'index.drafts': 'Drafts',
  'index.locales': 'Supported locales',
  'index.publishedEntries': 'Published entries',
  'index.empty': 'Nothing is published yet. Set draft to false on a verified entry to publish it.',
  'index.placeholderNote':
    'Placeholder entries are marked draft: true and are excluded from the build.',
  'index.collection.projects': 'Projects',
  'index.collection.writing': 'Writing',
  'index.collection.credentials': 'Credentials',
} as const;

export type UiKey = keyof typeof en;

export const ui = {
  en,
  id: {
    'work.back': 'Kembali ke karya',
    'writing.back': 'Kembali ke tulisan',
    'nav.label': 'Utama',
    'nav.skip': 'Lewati ke konten',
    'nav.home': 'Beranda',
    'nav.work': 'Karya',
    'nav.writing': 'Tulisan',
    'work.title': 'Karya',
    'work.lede': 'Proyek yang diterbitkan sebagai studi kasus.',
    'work.empty':
      'Belum ada proyek yang terbit. Ubah draft menjadi false pada entri yang sudah terverifikasi untuk menerbitkannya.',
    'writing.title': 'Tulisan',
    'writing.lede': 'Artikel yang sudah terbit.',
    'writing.empty':
      'Belum ada artikel yang terbit. Ubah draft menjadi false pada entri yang sudah terverifikasi untuk menerbitkannya.',
    'index.kicker': 'Lapisan konten',
    'index.title': 'Struktur konten sudah siap',
    'index.lede':
      'Proyek, tulisan, dan kredensial dimuat dari koleksi Markdown dan divalidasi dengan Zod saat build. Draf tidak pernah masuk ke hasil build.',
    'index.collections': 'Koleksi',
    'index.entries': 'Entri',
    'index.published': 'Terbit',
    'index.drafts': 'Draf',
    'index.locales': 'Bahasa yang didukung',
    'index.publishedEntries': 'Entri yang terbit',
    'index.empty':
      'Belum ada yang terbit. Ubah draft menjadi false pada entri yang sudah terverifikasi untuk menerbitkannya.',
    'index.placeholderNote':
      'Entri placeholder diberi tanda draft: true dan dikecualikan dari build.',
    'index.collection.projects': 'Proyek',
    'index.collection.writing': 'Tulisan',
    'index.collection.credentials': 'Kredensial',
  },
} satisfies Record<Locale, Record<UiKey, string>>;
