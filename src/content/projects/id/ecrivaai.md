---
title: EcrivaAI
slug: ecrivaai
translationKey: ecrivaai
locale: id
summary: 'Platform penilaian esai: AI memberi umpan balik awal, lalu dosen menambahkan nilainya sendiri.'
problem: 'Esai membaik lewat revisi, tetapi umpan balik rinci untuk setiap draf menyita banyak waktu dosen.'
contribution: 'Saya membangun seluruh aplikasinya, sebagai bagian dari penelitian dosen Universitas Negeri Medan.'
category: 'Aplikasi web'
technologies: ['Laravel', 'PHP', 'Vue', 'TypeScript', 'Inertia.js', 'Tailwind CSS', 'Gemini API']
featured: true
draft: false
role: 'Pengembang tunggal dalam tim riset'
status: 'Uji coba penelitian'
startDate: 2026-04-15
liveUrl: https://ecrivai.csunimed.com
coverImage: ../../../assets/projects/ecrivaai/landing.webp
order: 2
---

## Gambaran umum

Di EcrivaAI, dosen membuka kelas dan memberi tugas esai dengan rubrik penilaiannya sendiri. Mahasiswa mengirim esai beserta berkasnya, yang bisa berupa foto tulisan tangan, membaca umpan baliknya, lalu boleh mengirim revisi sampai tenggat. Admin mengelola akun. Kode sumbernya tidak dibuka.

## Masalah

Esai menjadi lebih baik setelah beberapa kali ditulis ulang, padahal sering kali baru dinilai sekali, di akhir. Mengomentari setiap draf dari setiap mahasiswa terlalu berat untuk satu dosen.

## Peran dan kontribusi

Saya satu-satunya pengembang. Para dosen memimpin penelitiannya, sedangkan saya membangun aplikasi yang dipakai di dalamnya, dari model data sampai antarmuka dan pengujian.

## Arsitektur

Aplikasinya berupa monolit Laravel dengan antarmuka Vue yang dihubungkan Inertia.js. Kiriman disimpan lebih dulu, lalu sebuah job di antrean mengirimnya ke Gemini bersama tugas dan rubriknya. Mahasiswa melihat status pemrosesan sampai hasilnya tersimpan.

## Keputusan teknis

**Nilai AI dan nilai dosen disimpan terpisah.** Setiap kriteria rubrik punya nilai dan komentar dari AI, serta nilai dan komentar dari dosen. Dosen bisa tidak setuju tanpa menghapus pendapat AI.

**Jawaban AI punya struktur tetap.** Model harus mengembalikan umpan balik, nilai total, dan nilai per kriteria sebagai data terstruktur. Aplikasi tidak perlu mencari angka di tengah paragraf.

**Setiap kiriman menjadi versi baru.** Draf lama tetap ada di riwayat. Draf terakhir yang sudah dinilai ikut dikirim pada permintaan berikutnya, sehingga umpan baliknya bisa menyebut apakah esainya membaik.

![Halaman penugasan dengan rubrik penilaian dan kesempatan percobaan lebih dari satu kali](../../../assets/projects/ecrivaai/assignment.png 'Setiap kiriman memiliki skor dan umpan baliknya sendiri, dengan skor terpisah untuk setiap kriteria rubrik.')

## Tantangan

Bagian tersulit adalah menyusun alur kerja di sekitar AI, karena jawabannya butuh waktu dan bisa gagal.

**Pengguna tidak menunggu di satu request.** Kalau halaman memanggil Gemini secara langsung, mahasiswa akan tertahan sampai jawabannya datang. Karena itu, request selesai begitu kiriman tersimpan dan job-nya masuk antrean. Setelah itu halaman memeriksa perubahan setiap lima detik dan menampilkan umpan balik saat sudah siap, tanpa perlu dimuat ulang.

**Satu draf dalam satu waktu.** Selama umpan balik belum muncul, orang mudah tergoda menekan tombol kirim lagi, padahal setiap kiriman berarti satu permintaan baru ke AI. Tombol kirim dinonaktifkan saat formulir sedang dikirim dan selama masih ada draf yang diproses. Server juga memeriksa apakah ada draf yang belum selesai, karena tombol yang nonaktif tidak mencegah kiriman dari tab lain.

**Jawaban yang gagal dicoba lagi.** Setiap job punya maksimal tiga percobaan, masing-masing dibatasi 120 detik. Umpan balik, nilai rubrik, dan status "sudah dinilai" disimpan dalam satu transaksi, sehingga kegagalan di tengah jalan tidak meninggalkan nilai yang setengah jadi. Setelah percobaan terakhir, kiriman ditandai gagal dan mahasiswa bisa mengirim lagi selama tenggat belum lewat.

## Hasil

Pada uji fungsional untuk penelitian ini, 289 tes lulus dan 16 dilewati karena menguji fitur yang dimatikan. Artinya alur kerjanya berjalan sesuai rancangan. Angka itu tidak menunjukkan seberapa baik penilaian AI, yang masih perlu diteliti tersendiri.
