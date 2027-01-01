---
title: 'Hashing password di browser saat server hanya punya 10 ms'
slug: hashing-password-di-browser
translationKey: browser-password-hashing
locale: id
summary: 'Argon2id tidak muat dalam waktu CPU paket gratis Cloudflare Workers. Begini cara saya memindahkannya ke browser untuk ClassTime, beserta konsekuensinya.'
category: 'Keamanan web'
tags: ['Argon2id', 'Cloudflare Workers', 'autentikasi']
pubDate: 2027-01-01
featured: false
draft: false
---

Setelah versi baru [ClassTime](../../work/classtime/) saya deploy, akun admin pertamanya tidak pernah berhasil dibuat. ClassTime berjalan di paket gratis Cloudflare Workers, yang memberi [waktu CPU 10 ms per request](https://developers.cloudflare.com/workers/platform/limits/). Hashing satu password butuh beberapa kali lipatnya.

## Memang harus lambat

Hash password sengaja dibuat lambat. Kalau database bocor, penyerang harus mengulang pekerjaan lambat yang sama untuk setiap tebakan. Saya memakai Argon2id dengan memori 19 MiB, dua iterasi, dan satu thread, salah satu pengaturan yang [disarankan OWASP](https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html).

Sebelumnya saya sudah mengganti bcrypt dengan Argon2id yang dikompilasi ke WebAssembly, dengan harapan waktu CPU-nya lebih sedikit. Ternyata masih terlalu banyak. Pengaturan yang lebih lemah mungkin muat, tetapi setiap tebakan juga menjadi lebih murah. Jadi pengaturannya saya pertahankan, dan pekerjaannya yang saya pindahkan.

## Yang terjadi saat login

1. Browser mengubah username menjadi salt: hash SHA-256 dari sebuah awalan tetap dan username itu.
2. Browser menjalankan Argon2id pada password dengan salt tersebut. Hasilnya 32 byte, yang saya sebut kunci login.
3. Browser mengirim username dan kunci login. Password-nya tetap di perangkat.
4. Server melakukan hash SHA-256 pada kunci login dengan salt acak, lalu membandingkannya dengan yang tersimpan.

```ts
const salt = await crypto.subtle.digest(
  'SHA-256',
  new TextEncoder().encode(SALT_PREFIX + username.trim().toLowerCase()),
);
const key = await argon2id({
  password: password.normalize('NFKC'),
  salt: new Uint8Array(salt),
  memorySize: 19456, // KiB
  iterations: 2,
  parallelism: 1,
  hashLength: 32,
  outputType: 'binary',
});
```

Fungsi `argon2id` berasal dari [hash-wasm](https://github.com/Daninet/hash-wasm). Halaman login baru mengunduhnya saat ada yang masuk, karena mahasiswa tidak punya akun dan tidak pernah membutuhkannya.

## Mengapa server melakukan hash lagi

Bagi server, kunci login setara dengan password: siapa pun yang memegangnya bisa masuk. Kalau database menyimpan kunci itu apa adanya, satu kebocoran berarti semua akun ikut terbuka.

Karena itu yang disimpan adalah hash dari kuncinya. Hash yang cepat sudah cukup di sini, karena tidak ada yang bisa menebak 32 byte hasil Argon2id secara langsung. Penyerang yang memegang database tetap bisa menebak password, tetapi setiap tebakan harus melewati Argon2id dulu, sama seperti pada hash yang dibuat di server.

## Konsekuensinya

**Pemeriksaannya jadi murah.** Hash yang lambat tadinya ikut memperlambat tebakan lewat formulir login. Perlindungan itu hilang, karena penyerang bisa menghitung kuncinya lebih dulu. Sebagai gantinya, percobaan login dibatasi. Dalam 15 menit, batasnya 5 kali untuk satu akun dari satu alamat, 30 kali dari satu alamat, dan 50 kali untuk satu akun dari mana pun. Hitungannya disimpan di D1, karena memori Worker tidak dipakai bersama dan bisa hilang kapan saja.

**Salt-nya bisa ditebak.** Salt berasal dari username, supaya browser tidak perlu memintanya ke server lebih dulu. Orang yang tahu sebuah username bisa menyiapkan tebakan untuk akun itu sebelum ada kebocoran. Awalan tetapnya membuat tebakan itu tidak berlaku di situs lain, dan username-nya membuat tebakan itu tidak berlaku untuk akun lain.

**Pengaturannya sulit diubah.** Pada hash di server, pengaturannya bisa ditingkatkan saat pengguna masuk berikutnya. Di sini server tidak pernah tahu password-nya. Kalau awalan atau pengaturan Argon2id saya ubah, tidak ada yang bisa masuk sampai password-nya direset.

**HTTPS tetap wajib.** Orang yang bisa membaca lalu lintasnya dapat mengambil kunci login dan memakainya. Orang yang bisa mengubah halamannya dapat mengambil password-nya langsung.

## Kapan saya akan memakainya lagi

Di ClassTime hanya pengurus yang punya akun, jadi mereset password setelah ada perubahan masih bisa diterima. Dengan server yang waktu CPU-nya cukup, saya akan melakukan hashing di sana: lebih sederhana, dan pengaturannya bisa mengikuti perkembangan perangkat keras. Di platform yang berhenti di 10 ms, memindahkan bagian yang lambat ke browser membuat saya tetap bisa memakai hash yang kuat.
