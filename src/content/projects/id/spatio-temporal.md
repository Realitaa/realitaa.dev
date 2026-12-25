---
title: Spatio-Temporal
slug: spatio-temporal
translationKey: spatio-temporal
locale: id
summary: 'Aplikasi web yang mengukur di mana dan kapan aktivitas terjadi dalam video, dengan membandingkan frame di area yang Anda pilih.'
problem: 'Sebuah rekaman memuat banyak gerakan, tetapi menontonnya saja tidak memberi ukuran di mana dan kapan gerakan paling banyak terjadi.'
contribution: 'Saya membangun pemrosesan videonya dengan Python dan antarmukanya dengan Vue.'
category: 'Analisis video'
technologies: ['Python', 'Django', 'OpenCV', 'NumPy', 'Vue', 'Inertia.js']
featured: false
draft: false
role: 'Pengembang tunggal'
startDate: 2026-04-05
repositoryUrl: https://github.com/Realitaa/spatio-temporal
order: 6
---

## Gambaran umum

Anda mengunggah video, menandai area yang penting, lalu mendapat grafik aktivitas sepanjang waktu, heatmap, dan ringkasan seperti rata-rata serta puncaknya.

## Arsitektur

Django menyimpan video dan menjalankan analisis. OpenCV membaca frame, NumPy menjumlahkan perubahannya. Antarmuka Vue disajikan oleh aplikasi Django yang sama lewat Inertia.js, jadi tidak ada API terpisah.

## Keputusan teknis

**Selisih antar-frame, bukan deteksi objek.** Aplikasi mengurangkan satu frame abu-abu dengan frame berikutnya, lalu menghitung piksel yang berubah melewati ambang batas. Tidak perlu model yang dilatih. Konsekuensinya, semua gerakan ikut terukur: tirai yang tertiup angin dihitung sama seperti orang.

**Grid kecil.** Area yang dipilih dibagi menjadi 25 sel, dan perubahannya dijumlahkan per sel dan sepanjang waktu. Penjumlahan itu adalah bentuk numerik dari integral ganda, gagasan yang ingin ditunjukkan proyek ini.

**Piksel dan frame dikurangi.** Frame diperkecil menjadi 640 x 360, dan hanya setiap frame kelima yang dipakai. Gerakan yang sangat singkat bisa terlewat.
