---
title: ClassTime
slug: classtime
translationKey: classtime
locale: id
summary: 'Jadwal kuliah satu kelas yang tetap benar saat kuliah dipindah, ditiadakan, atau menjadi daring.'
problem: 'Jadwal mingguan yang tetap langsung salah begitu satu kuliah pindah, padahal perubahan seperti itu sering terjadi dalam satu semester.'
contribution: 'Saya membangunnya sendiri: model data, logika jadwal, antarmuka, pengujian, dan deployment.'
category: 'Aplikasi web'
technologies:
  [
    'Nuxt',
    'Vue',
    'TypeScript',
    'Tailwind CSS',
    'Cloudflare Workers',
    'Cloudflare D1',
    'Cloudflare R2',
    'Drizzle ORM',
    'Firebase',
    'WebAssembly',
  ]
featured: true
draft: false
role: 'Pengembang tunggal'
status: 'Digunakan'
startDate: 2026-08-15
repositoryUrl: https://github.com/Realitaa/classtime
liveUrl: https://classtime.realitaa.dev
coverImage: ../../../assets/projects/classtime/landing.webp
order: 3
---

## Gambaran umum

ClassTime adalah situs jadwal kuliah untuk satu kelas, PSIK25B. Judul besar di berandanya adalah kuliah berikutnya, lengkap dengan jam dan ruangnya. Di bawahnya ada perubahan untuk minggu ini dan minggu depan, lalu jadwalnya sendiri. Mahasiswa tidak perlu akun, dan notifikasi bisa dinyalakan di setiap perangkat.

Pengurus kelas memperbarui datanya: jadwal, tugas, event, hari libur, dan kontak dosen. Mereka juga bisa mengubah rekaman kuliah menjadi teks, lalu mengambil tugas dan event dari sana.

## Masalah

**Jadwal resminya memuat semua orang.** Jadwal dibagikan sebagai satu spreadsheet untuk seluruh program studi, dengan semua kelas dari setiap angkatan berjajar ke samping. Saya dan teman sekelas hanya membutuhkan kolom milik kelas kami.

![Spreadsheet yang sangat lebar. Hari dan jam tersusun ke bawah, sedangkan mata kuliah, dosen, dan ruang lebih dari sepuluh kelas berjajar ke samping.](../../../assets/projects/classtime/raw-class-schedule.png 'Jadwal seperti yang kami terima. Kelas kami, 25B, hanya tiga dari semua kolom ini.')

**Solusi pertama saya adalah spreadsheet yang lebih kecil.** Jadwal kelas kami saya salin ke spreadsheet bersama, dengan warna untuk kuliah yang daring, tertunda, atau sudah berakhir, dan satu kolom keterangan.

![Spreadsheet bersama berisi jadwal satu kelas, keterangan warna, dan kolom keterangan yang kosong.](../../../assets/projects/classtime/spreadsheet-class-schedule.png 'Spreadsheet yang saya buat untuk PSIK25B. Setiap perubahan jadwal harus dimasukkan manual.')

Jadwalnya jadi lebih mudah dibaca, tetapi terus berubah. Dosen bisa meminta ganti jadwal, memindahkan satu pertemuan, atau mengadakannya secara daring, dan setiap kali itu saya harus memperbarui spreadsheet-nya sendiri. Melelahkan. Kolom keterangannya juga tidak cukup untuk hal lain yang dimiliki setiap mata kuliah, seperti tugas, kegiatan, dan pengumuman. Semua itu dibagikan di grup WhatsApp, lalu tercecer dan tenggelam oleh pesan yang lebih baru.

**Versi pertama ClassTime masih menganggap setiap minggu sama.** Spreadsheet-nya sudah berganti menjadi situs, tetapi semester yang sebenarnya tidak muat dalam jadwal mingguan yang tetap:

- Ada dua blok, dan beberapa mata kuliah masih berjalan satu atau dua pertemuan setelah bloknya berakhir, atau justru selesai lebih cepat.
- Satu mata kuliah bisa punya dua atau tiga pertemuan seminggu.
- Ada kuliah yang pindah seterusnya. Ada juga yang pindah untuk satu pertemuan saja, kadang ke waktu yang lebih awal.

Saya merancang ulang model datanya dan membangun kembali antarmukanya berdasarkan kasus-kasus itu. Mahasiswa cukup membuka situsnya sekali untuk tahu di mana kuliah berikutnya dan apa yang berbeda dari biasanya.

## Arsitektur

ClassTime adalah aplikasi Nuxt yang berjalan di Cloudflare Workers, dengan data di D1, database SQLite milik Cloudflare, dan gambar di R2. Aplikasinya bisa dipasang sebagai PWA dan menyimpan jadwal terakhir di perangkat untuk dipakai saat koneksi terputus.

Logika jadwalnya berupa kumpulan fungsi yang tidak bergantung pada database maupun antarmuka. Fungsi itu menerima jadwal rutin beserta perubahannya, lalu mengembalikan satu minggu yang sudah jadi. Beranda, pratinjau untuk pengurus, dan pemeriksaan bentrok di server memanggil fungsi yang sama, sehingga pratinjaunya sesuai dengan yang disimpan.

### Notifikasi

Jadwal yang berubah hanya berguna bagi mahasiswa yang membuka situsnya, jadi ClassTime juga mengirimkan perubahannya. Notifikasi dinyalakan per perangkat, dan isinya bisa dipilih: perubahan jadwal, tugas, event, dan info baru, pengingat 30 menit sebelum kuliah, serta pengingat pada sore hari sebelum tenggat.

Saat pengurus menyimpan perubahan, server menulis pesannya ke antrean di D1 dan mengirimnya lewat Firebase Cloud Messaging. Service worker di browser menampilkannya, bahkan saat situsnya tertutup. Mahasiswa tidak punya akun, jadi server hanya menyimpan ID perangkat dan topik yang dipilih.

### Dari rekaman menjadi tugas

Pengurus bisa memilih rekaman kuliah berupa audio atau video, dalam bahasa Indonesia atau Inggris, dan mendapatkan teksnya. Teks itu bisa dimasukkan sendiri ke mata kuliahnya, atau model AI menyarankan tugas, event, dan info yang disebut di dalamnya. Tidak ada yang tersimpan sebelum pengurus meninjau sarannya.

Pengenalan suaranya berjalan di perangkat pengurus dengan [tinyasr](https://github.com/dkaraush/tinyasr), mesin open source yang dikompilasi ke WebAssembly. Model bahasanya sekitar 35 MB, diambil dari R2, dan tetap tersimpan di browser setelah unduhan pertama. Untuk sarannya, ClassTime bisa memakai layanan apa pun yang mengikuti format API OpenAI.

## Keputusan teknis

**Perubahan disimpan di samping jadwal, bukan menimpanya.** Kuliah rutin ada di satu tabel. Pertemuan yang dipindah, ditiadakan, atau ditambahkan ada di tabel lain, dan pertemuan yang dipindah atau ditiadakan menunjuk ke tanggal asalnya. Karena itu situs bisa menampilkan kedua sisi perpindahan: waktu lamanya dicoret, dan waktu barunya menyebut asalnya. Membatalkan perubahan berarti menghapus satu baris.

![Jadwal satu minggu. Kuliah Basis Data hari Kamis pukul 08.00 dicoret dengan label pindah ke Jumat 13.00, dan penggantinya di hari Jumat berlabel dari Kamis 08.00.](../../../assets/projects/classtime/week.webp 'Basis Data pindah dari Kamis ke Jumat. Label "Lanjutan Blok 1" menandai kuliah yang melewati akhir bloknya. Data pada gambar adalah data contoh.')

**Pindah seterusnya tidak mengubah minggu yang sudah lewat.** Kuliahnya memakai waktu baru mulai minggu yang dipilih, sedangkan salinan jadwal lama menyimpan minggu-minggu sebelumnya. Saat minggu lama dibuka lagi, yang terlihat tetap waktu kuliah yang sebenarnya.

**Server menolak jadwal bentrok, tetapi hanya yang baru.** Formulir memberi peringatan lebih awal, lalu server yang memutuskan. Server membandingkan bentrok sebelum dan sesudah perubahan, kemudian menolak yang sebelumnya tidak ada. Kalau semua bentrok ditolak, jadwal yang sudah telanjur bentrok tidak akan pernah bisa dibetulkan.

![Formulir ubah jadwal dengan hasil per minggu di sebelah kanan dan peringatan bahwa waktu barunya bertabrakan dengan dua kuliah lain.](../../../assets/projects/classtime/change-form.webp 'Pengurus melihat hasilnya untuk setiap minggu sebelum menyimpan. Di sini waktu barunya bentrok dengan dua kuliah lain. Data pada gambar adalah data contoh.')

**Setiap sinkronisasi hari libur ditinjau pengurus.** Data libur nasional dan cuti bersama berasal dari [Tanggal Merah](https://upset.dev/tanggalmerah), API gratis buatan upset.dev. ClassTime membandingkan daftarnya dengan yang tersimpan, lalu pengurus memilih perbedaan mana yang diterapkan. Hari libur yang ditambahkan sendiri oleh pengurus tidak ikut berubah.

**Rekaman tidak keluar dari perangkat.** Rekaman kuliah memuat suara dosen dan seisi kelas, dan ClassTime tidak pernah mengunggahnya. Hanya teksnya yang dikirim ke layanan AI, itu pun saat pengurus meminta saran.

**Saran AI harus menunjukkan sumbernya.** Setiap saran disertai kutipan dari transkrip, dan server menandai kutipan yang tidak ditemukan di sana. Tanggal yang tidak pernah disebut dibiarkan kosong dan tanggal yang tidak valid dihapus, supaya pengurus yang mengisinya. Model juga menerima daftar pertemuan berikutnya dan entri yang sudah ada, sehingga bisa mengartikan "Kamis depan" dan diminta tidak menyarankan tugas yang sama dua kali.

**Foto dibersihkan sebelum diunggah.** Foto di rincian tugas diperkecil dulu oleh browser, dan data lokasinya ikut terbuang. Sekali sehari, sebuah job menghapus gambar yang umurnya lebih dari seminggu dan sudah tidak dipakai.

## Tantangan

Logika jadwal baru separuh pekerjaan. Separuhnya lagi adalah bekerja di dalam batas: paket gratis Workers di server, dan memori ponsel di browser.

**Hashing password terlalu lama untuk server.** Paket gratis memberi waktu CPU 10 ms per request, sedangkan Argon2id dengan kekuatan yang aman butuh beberapa kali lipatnya. Hashing-nya saya pindahkan ke browser, jadi server tidak pernah melihat password dan hanya memeriksa kunci yang dibuat darinya. [Baca selengkapnya tentang cara login ini bekerja dan konsekuensinya](../../writing/hashing-password-di-browser/).

**Satu notifikasi berarti satu request per perangkat.** Firebase Cloud Messaging menerima setiap perangkat secara terpisah, sedangkan Workers membatasi jumlah request dalam sekali jalan. Karena itu pesan masuk dulu ke antrean di D1. Empat puluh perangkat pertama langsung dikirimi, lalu sebuah job yang berjalan setiap menit mengirim sisanya dan mencoba lagi yang gagal.

**Rekaman panjang tidak muat di memori sekaligus.** Audio yang sudah didekode jauh lebih besar daripada berkas asalnya. Karena itu ClassTime mendekode sebagian besar format dalam potongan lima detik, lalu mengirimnya satu per satu ke Web Worker. Potongan berikutnya menunggu yang sebelumnya selesai, dan halamannya tetap lancar selama teksnya bermunculan. Beberapa format yang hanya bisa didekode browser sekaligus tetap membutuhkan memori untuk seluruhnya.

## Hasil

PSIK25B memakai ClassTime untuk jadwal kuliahnya, dan kode sumbernya terbuka. Saya belum mengukur berapa banyak mahasiswa yang membukanya atau seberapa sering.

Aturan jadwal dan hari libur diuji dengan database SQLite sungguhan, bukan tiruan, karena kesalahan yang paling saya khawatirkan muncul di antara aturan dan data yang tersimpan.
