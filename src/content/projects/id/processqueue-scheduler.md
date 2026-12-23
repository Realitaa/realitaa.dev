---
title: ProcessQueue Scheduler
slug: processqueue-scheduler
translationKey: processqueue
locale: id
summary: 'Simulator penjadwalan CPU yang menganimasikan tujuh algoritma dan menjelaskan setiap keputusan penjadwalnya.'
problem: 'Gantt chart yang sudah jadi menunjukkan proses mana yang berjalan dan kapan. Alasan penjadwal memilih proses itu tidak terlihat.'
contribution: 'Saya membangunnya sendiri, dari algoritma penjadwalan dan pengujiannya sampai animasi dan penjelasannya.'
category: 'Simulasi interaktif'
technologies: ['Vue', 'TypeScript', 'Vite', 'Vitest']
featured: true
draft: false
role: 'Pengembang tunggal'
status: 'Daring'
startDate: 2026-12-02
repositoryUrl: https://github.com/Realitaa/processqueue-scheduler
liveUrl: https://processqueue.realitaa.dev
coverImage: ../../../assets/projects/processqueue.png
order: 2
---

## Gambaran umum

Anda menyiapkan tiga sampai sepuluh proses, memilih algoritma, lalu melihat linimasa CPU dan ready queue bergerak langkah demi langkah. Algoritmanya FCFS, SJF, SRTF, priority dengan dan tanpa preemption, round robin, dan HRN. Antarmukanya tersedia dalam bahasa Inggris dan Indonesia.

## Masalah

Penjadwalan biasanya diajarkan lewat diagram yang sudah selesai. Bagian terpentingnya justru tersembunyi: proses apa saja yang menunggu, nilai apa yang dibandingkan, dan mengapa salah satunya terpilih.

## Arsitektur

Kodenya berlapis supaya logika penjadwalan tidak bergantung pada tampilan. Fungsi murni menerima daftar proses dan mengembalikan linimasa beserta metriknya. Lapisan berikutnya mengubah linimasa itu menjadi langkah animasi, baru kemudian Vue menggambarnya. Algoritmanya bisa diuji tanpa browser.

## Keputusan teknis

**Penjadwal mencatat alasannya.** Setiap pilihan disimpan bersama nilai yang dibandingkan. Panel "Mengapa proses ini?" dan Mode Prediksi, tempat Anda menebak proses berikutnya, membaca catatan yang sama.

**Nilai seri punya aturan tetap.** Nilai yang sama diputuskan lewat urutan kedatangan, lalu urutan input, dan tidak pernah menyela proses yang sedang berjalan. Pada round robin, proses yang datang tepat saat quantum habis masuk antrean lebih dulu daripada proses yang baru disela. Buku teks bisa berbeda soal ini, jadi aturannya saya dokumentasikan.

**Impor diterima utuh atau ditolak utuh.** Berkas CSV dengan header atau nilai yang salah ditolak seluruhnya, dan data yang sedang dipakai tidak berubah.

## Tantangan

Kasus batas round robin tadi sempat salah di versi awal: proses yang disela masuk antrean mendahului proses yang baru datang. Urutannya saya perbaiki bersama rumus response time.

## Hasil

Aplikasinya sudah daring dan kodenya terbuka. Di dalamnya ada studi kasus seperti convoy effect dan starvation, serta perbandingan ketujuh algoritma pada input yang sama.
