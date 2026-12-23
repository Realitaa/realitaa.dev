---
title: Numerical Integration Lab
slug: numerical-integration-lab
translationKey: numerical-integration
locale: id
summary: 'Halaman interaktif untuk empat metode integrasi numerik, dengan perhitungan, grafik, dan kode yang berdampingan.'
problem: 'Rumus, contoh perhitungan, dan program untuk metode yang sama biasanya berada di tiga tempat berbeda.'
contribution: 'Saya membangun kalkulator, grafik, dan antarmukanya, serta menyusun contoh kodenya.'
category: 'Simulasi interaktif'
technologies: ['Svelte', 'TypeScript', 'Tailwind CSS', 'Chart.js']
featured: false
draft: false
role: 'Pengembang tunggal'
status: 'Daring'
startDate: 2026-10-27
repositoryUrl: https://github.com/Realitaa/numerical-integration-lab
liveUrl: https://numerical-integration-lab.realitaa.dev
coverImage: ../../../assets/projects/numerical.png
order: 6
---

## Gambaran umum

Lab ini memuat metode trapesium, titik tengah, Simpson 1/3, dan Simpson 3/8. Anda memilih fungsi, batas, dan jumlah subinterval, lalu mengikuti perhitungannya baris demi baris.

## Arsitektur

Aplikasinya statis dan dibuat dengan Svelte. Perhitungannya berada di satu modul TypeScript yang terpisah dari antarmuka dan punya pengujian sendiri. Metode yang dipilih tersimpan di URL, jadi tautannya membuka metode yang sama.

## Keputusan teknis

**Grafik menggambar pendekatannya.** Trapesium, persegi panjang, atau parabola tampil di atas kurva aslinya, sehingga galatnya terlihat sebagai celah di antara keduanya.

**Contoh kode adalah berkas sungguhan.** Versi Python, JavaScript, Java, dan C++ disimpan sebagai berkas kode lalu dimuat ke halaman, bukan ditempel sebagai teks di antarmuka.
