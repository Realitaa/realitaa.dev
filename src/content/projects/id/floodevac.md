---
title: FloodEvac
slug: floodevac
translationKey: floodevac
locale: id
summary: 'Mesin Python yang mencari rute evakuasi di tengah simulasi banjir, berdasarkan jaringan jalan dan bentuk medannya.'
problem: 'Jalan keluar terpendek bisa jadi jalan yang terendam. Rutenya harus berubah mengikuti banjir.'
contribution: 'Saya membangun seluruh alurnya sendiri: graf jalan, model banjir, pencari rute, dan ekspor untuk peta web.'
category: 'Komputasi geospasial'
technologies: ['Python', 'NetworkX', 'GeoPandas', 'Rasterio', 'NumPy', 'SciPy']
featured: true
draft: false
role: 'Pengembang tunggal'
status: 'Prototipe yang berjalan'
startDate: 2026-08-13
repositoryUrl: https://github.com/Realitaa/floodevac
order: 4
---

## Gambaran umum

FloodEvac mengubah data jalan OpenStreetMap menjadi graf, menambahkan ketinggian, menggenangi medannya sesuai skenario, lalu menghitung rute yang menghindari air. Programnya dijalankan dari command line dan hasilnya bisa diekspor untuk peta web.

## Arsitektur

Setiap tahap membaca hasil tahap sebelumnya: jalan menjadi graf, graf diberi ketinggian, raster banjir menandai setiap ruas jalan, lalu pencari rute bekerja di atasnya. Sebuah ruas bisa kering, tergenang tetapi bisa dilewati, berisiko, atau tertutup.

## Keputusan teknis

**Air harus bisa sampai ke suatu tempat.** Tanah rendah saja tidak cukup. Sebuah sel dianggap banjir hanya jika berada di bawah muka air dan terhubung ke sungai lewat sel banjir lainnya. Dengan begitu, cekungan yang terpisah tetap kering.

**Genangan menambah waktu.** Waktu tempuh jalan tergenang dikalikan 1,25 bila masih bisa dilewati dan 2 bila berisiko, sedangkan jalan tertutup tidak dipakai. Angka pengali itu adalah asumsi dan bisa diubah.

## Hasil

Jaringan jalan pada uji coba berisi 40.509 titik dan 48.776 ruas. Pada skenario sedang, 80,13% ruas masih bisa dilewati. Pada skenario parah tinggal 62,76%, dan bagian jaringan terbesar yang masih terhubung menyusut dari 8.388 menjadi 6.784 titik.

Ini hasil dari skenario buatan, bukan prakiraan hidrologi. Kepadatan lalu lintas dan perilaku warga tidak dihitung, jadi jangan dipakai untuk merencanakan evakuasi.
