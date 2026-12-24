---
title: YouTubeDiscordPresence
slug: youtube-discord-presence
translationKey: ytdp
locale: id
summary: 'Program Rust yang membuat ekstensi browser yang sudah ada bisa menampilkan tontonan YouTube sebagai aktivitas Discord, kini juga di Linux.'
problem: 'Proyek aslinya, buatan XFG16, hanya mendukung Windows. Fork ini membuat ekstensi yang sama berjalan di Linux tanpa mengubahnya.'
contribution: 'Di fork ini saya menulis host Rust, pengujiannya, installer, dan build rilisnya. Ekstensi browsernya adalah karya proyek asli.'
category: 'Pemrograman sistem'
technologies: ['Rust', 'Native Messaging', 'Discord IPC', 'GitHub Actions']
featured: true
draft: false
role: 'Penulis host Rust pada sebuah fork'
status: 'Teruji di Linux'
startDate: 2026-12-06
repositoryUrl: https://github.com/Realitaa/YouTubeDiscordPresence
order: 4
---

## Gambaran umum

YouTubeDiscordPresence adalah proyek open source buatan <a href="https://github.com/XFG16/YouTubeDiscordPresence" target="_blank">XFG16</a>. Ekstensi browser membaca video yang sedang diputar, lalu program kecil di desktop meneruskannya ke Discord. Fork saya mengganti program desktop itu dengan versi yang ditulis dalam Rust.

## Peran dan kontribusi

Saya menulis host-nya, pengujiannya, installer untuk Linux, macOS, dan Windows, serta build di CI. Ekstensinya bukan buatan saya, dan jumlah penggunanya di toko ekstensi adalah milik proyek asli.

## Arsitektur

Browser menjalankan host dan berkomunikasi lewat standard input dan output. Setiap pesan berupa JSON yang didahului panjang pesan sebesar empat byte. Host mengubahnya menjadi aktivitas Discord, lalu mengirimnya lewat socket lokal, atau named pipe di Windows. Saat browser menutup koneksi, host menghapus aktivitas itu dan berhenti.

## Keputusan teknis

**Ekstensi diperlakukan sebagai kontrak tetap.** Saya memeriksa kodenya dan mencatat setiap pesan yang dikirim serta balasan yang diharapkan. Host harus mengikuti semuanya, termasuk timestamp yang datang dalam pecahan milidetik.

**Semua klien Discord menerima pembaruan.** Di Linux, Discord bisa terpasang sebagai paket biasa, Flatpak, atau Snap, dan letak socket-nya berbeda-beda. Host mencari di semuanya.

**Koneksi dikerjakan di latar belakang.** Klien Discord yang tidak menjawab tidak boleh menahan pesan dari browser, jadi pencarian dan koneksi berjalan di thread terpisah.

## Tantangan

Versi pertama rusak setiap kali Discord dimulai ulang. Host menyimpan koneksi yang sudah mati dan menganggap socket-nya masih dikenal, sehingga tidak pernah mencobanya lagi. Sekarang koneksi mati dibuang, dan aktivitas terakhir dikirim ulang begitu Discord kembali. Kasus ini diuji dengan server Discord tiruan.

## Hasil

Versi Linux sudah berjalan. CI juga membuat paket macOS dan Windows, tetapi keduanya belum saya uji dari awal sampai akhir di perangkat sungguhan.
