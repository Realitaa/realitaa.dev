import type { Locale } from '../i18n/config';

interface Entry {
  title: string;
  /** Period or status, set at the end of the title line. */
  aside: string;
  detail: string;
  url?: string;
}

interface Resume {
  summary: string;
  headings: Record<'projects' | 'experience' | 'education' | 'certificates' | 'skills', string>;
  projects: Entry[];
  experience: Entry[];
  education: Entry[];
  certificates: Entry[];
  skills: { label: string; items: string }[];
}

const url = {
  maganghub: 'https://maganghub.csunimed.com',
  processqueue: 'https://processqueue.realitaa.dev',
  ytdp: 'https://github.com/Realitaa/YouTubeDiscordPresence',
  floodevac: 'https://github.com/Realitaa/floodevac',
  dicodingExpert: 'https://www.dicoding.com/certificates/JMZVV5DYRZN9',
  dicodingAws: 'https://www.dicoding.com/certificates/4EXG3YG2QZRL',
  awsAcademy: 'https://drive.google.com/file/d/1x_-7siixeNyy1oxCZ4bdTBiEtJkrM6KD/view',
  worldskills: 'https://drive.google.com/file/d/1lrrhPHrqfQhJg5yLpKqrdOKRoDGexOae/view',
};

export const resume: Record<Locale, Resume> = {
  en: {
    summary:
      'Full-stack web developer studying Computer Science, in a program focused on artificial intelligence. Built the internship platform that the program uses today.',
    headings: {
      projects: 'Projects',
      experience: 'Experience',
      education: 'Education',
      certificates: 'Certificates and competitions',
      skills: 'Skills',
    },
    projects: [
      {
        title: 'MagangHub',
        aside: '2026, in use',
        url: url.maganghub,
        detail:
          'Internship platform for the Computer Science program at Universitas Negeri Medan, from group formation to certificates. Sole developer: data model, workflow, interface, tests, and deployment. Laravel, Vue, TypeScript, Inertia.js.',
      },
      {
        title: 'ProcessQueue Scheduler',
        aside: '2026, online',
        url: url.processqueue,
        detail:
          'CPU scheduling playground that animates seven algorithms and explains each decision. The scheduling logic is separate from the interface and covered by unit tests. Vue, TypeScript, Vitest.',
      },
      {
        title: 'YouTubeDiscordPresence (fork)',
        aside: '2026, open source',
        url: url.ytdp,
        detail:
          'Rust native messaging host for an existing browser extension that supported only Windows. Verified on Linux, with CI builds for macOS and Windows.',
      },
      {
        title: 'FloodEvac',
        aside: '2026, prototype',
        url: url.floodevac,
        detail:
          'Evacuation routing around simulated floods on a road network of 40,509 nodes. Python, NetworkX, GeoPandas, Rasterio.',
      },
    ],
    experience: [
      {
        title: 'Internship, PMI Kota Medan',
        aside: 'late 2024 to early 2025',
        detail: 'Worked on an attendance website built with CodeIgniter 4.',
      },
    ],
    education: [
      {
        title: 'Universitas Negeri Medan',
        aside: '2025 to present',
        detail: 'Undergraduate study in Computer Science, focused on artificial intelligence.',
      },
      {
        title: 'SMK Negeri 9 Medan',
        aside: '2022 to 2025',
        detail: 'Vocational high school, Software Engineering.',
      },
    ],
    certificates: [
      {
        title: 'AWS Back-End Academy 2025, expert level',
        aside: 'Dicoding',
        url: url.awsAcademy,
        detail: '',
      },
      {
        title: 'Become an Expert Back-End Developer with JavaScript',
        aside: 'Dicoding',
        url: url.dicodingExpert,
        detail: '',
      },
      { title: 'Architecting on AWS', aside: 'Dicoding', url: url.dicodingAws, detail: '' },
      {
        title: 'WorldSkills Indonesia 2024, ITSSB, participant',
        aside: 'WorldSkills Indonesia',
        url: url.worldskills,
        detail: '',
      },
    ],
    skills: [
      { label: 'Languages', items: 'TypeScript, JavaScript, PHP, Python, Rust' },
      {
        label: 'Web',
        items: 'Laravel, Vue, Nuxt, Inertia.js, Express, hapi, Django, Tailwind CSS',
      },
      { label: 'Data and services', items: 'PostgreSQL, Redis, RabbitMQ, AWS, Cloudflare' },
      { label: 'Learning now', items: 'artificial intelligence, systems programming' },
    ],
  },
  id: {
    summary:
      'Full-stack web developer yang sedang kuliah Ilmu Komputer, pada program studi yang berfokus pada kecerdasan buatan. Membangun platform magang yang kini dipakai program studi tersebut.',
    headings: {
      projects: 'Proyek',
      experience: 'Pengalaman',
      education: 'Pendidikan',
      certificates: 'Sertifikat dan kompetisi',
      skills: 'Keahlian',
    },
    projects: [
      {
        title: 'MagangHub',
        aside: '2026, digunakan',
        url: url.maganghub,
        detail:
          'Platform magang Program Studi Ilmu Komputer Universitas Negeri Medan, dari pembentukan kelompok sampai sertifikat. Pengembang tunggal: model data, alur kerja, antarmuka, pengujian, dan deployment. Laravel, Vue, TypeScript, Inertia.js.',
      },
      {
        title: 'ProcessQueue Scheduler',
        aside: '2026, daring',
        url: url.processqueue,
        detail:
          'Simulator penjadwalan CPU yang menganimasikan tujuh algoritma dan menjelaskan setiap keputusannya. Logika penjadwalan terpisah dari antarmuka dan diuji dengan unit test. Vue, TypeScript, Vitest.',
      },
      {
        title: 'YouTubeDiscordPresence (fork)',
        aside: '2026, open source',
        url: url.ytdp,
        detail:
          'Host native messaging dalam Rust untuk ekstensi browser yang sebelumnya hanya mendukung Windows. Teruji di Linux, dengan build CI untuk macOS dan Windows.',
      },
      {
        title: 'FloodEvac',
        aside: '2026, prototipe',
        url: url.floodevac,
        detail:
          'Pencarian rute evakuasi di tengah simulasi banjir pada jaringan jalan berisi 40.509 titik. Python, NetworkX, GeoPandas, Rasterio.',
      },
    ],
    experience: [
      {
        title: 'Praktik Kerja Lapangan, PMI Kota Medan',
        aside: 'akhir 2024 sampai awal 2025',
        detail: 'Mengerjakan situs absensi dengan CodeIgniter 4.',
      },
    ],
    education: [
      {
        title: 'Universitas Negeri Medan',
        aside: '2025 sampai sekarang',
        detail: 'Program studi Ilmu Komputer, berfokus pada kecerdasan buatan.',
      },
      {
        title: 'SMK Negeri 9 Medan',
        aside: '2022 sampai 2025',
        detail: 'Jurusan Rekayasa Perangkat Lunak.',
      },
    ],
    certificates: [
      {
        title: 'AWS Back-End Academy 2025, level mahir',
        aside: 'Dicoding',
        url: url.awsAcademy,
        detail: '',
      },
      {
        title: 'Menjadi Back-End Developer Expert dengan JavaScript',
        aside: 'Dicoding',
        url: url.dicodingExpert,
        detail: '',
      },
      { title: 'Architecting on AWS', aside: 'Dicoding', url: url.dicodingAws, detail: '' },
      {
        title: 'WorldSkills Indonesia 2024, ITSSB, peserta',
        aside: 'WorldSkills Indonesia',
        url: url.worldskills,
        detail: '',
      },
    ],
    skills: [
      { label: 'Bahasa pemrograman', items: 'TypeScript, JavaScript, PHP, Python, Rust' },
      {
        label: 'Web',
        items: 'Laravel, Vue, Nuxt, Inertia.js, Express, hapi, Django, Tailwind CSS',
      },
      { label: 'Data dan layanan', items: 'PostgreSQL, Redis, RabbitMQ, AWS, Cloudflare' },
      { label: 'Sedang dipelajari', items: 'kecerdasan buatan, pemrograman sistem' },
    ],
  },
};
