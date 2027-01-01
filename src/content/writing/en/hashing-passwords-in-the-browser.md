---
title: 'Hashing passwords in the browser when the server has 10 ms'
slug: hashing-passwords-in-the-browser
translationKey: browser-password-hashing
locale: en
summary: 'Argon2id does not fit in the CPU time of the Cloudflare Workers free plan. This is how I moved it to the browser for ClassTime, and what that costs.'
category: 'Web security'
tags: ['Argon2id', 'Cloudflare Workers', 'authentication']
pubDate: 2027-01-01
featured: false
draft: false
---

After I deployed the rebuilt [ClassTime](../../work/classtime/), its first admin account was never created. ClassTime runs on the free plan of Cloudflare Workers, which allows [10 ms of CPU time per request](https://developers.cloudflare.com/workers/platform/limits/). Hashing one password took several times that.

## Slow is the point

A password hash is slow on purpose. If the database leaks, the attacker has to repeat the same slow work for every guess. I use Argon2id with 19 MiB of memory, two iterations, and one thread, one of the settings that [OWASP recommends](https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html).

I had already replaced bcrypt with Argon2id compiled to WebAssembly, hoping it would use less CPU time. It was still too much. Weaker settings might have fitted, but they would also have made each guess cheaper. I kept the settings and moved the work.

## What happens at login

1. The browser turns the username into a salt: a SHA-256 hash of a fixed prefix and the username.
2. It runs Argon2id on the password with that salt. The result is 32 bytes, which I call the login key.
3. It sends the username and the login key. The password stays on the device.
4. The server hashes the login key with SHA-256 and a random salt, then compares the result with the stored one.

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

The `argon2id` function comes from [hash-wasm](https://github.com/Daninet/hash-wasm). The login page downloads it only when someone signs in, because students have no accounts and never need it.

## Why the server hashes again

To the server, the login key is as good as the password: whoever has it can sign in. If the database stored the key itself, a leak would hand over every account.

So the server stores a hash of the key. A fast hash is enough here, because nobody can guess 32 bytes of Argon2id output directly. An attacker with the database can still guess passwords, but each guess has to go through Argon2id first, as it would with a hash made on the server.

## What it costs

**Checking is now cheap.** The slow hash used to slow down guessing through the login form too. That protection is gone, because an attacker can compute the keys in advance. Login attempts are limited instead: in 15 minutes, 5 for one account from one address, 30 from one address, and 50 for one account from anywhere. The counters are in D1, because the memory of a Worker is not shared and can disappear at any time.

**The salt is predictable.** It comes from the username, so the browser does not have to ask the server for it first. Someone who knows a username can prepare guesses for that account before any leak. The fixed prefix keeps those guesses from working on other sites, and the username keeps them from working on other accounts.

**The settings are hard to change.** With a hash on the server, you can upgrade it the next time someone signs in. Here the server never knows the password. If I change the prefix or the Argon2id settings, nobody can sign in until their password is reset.

**It does not replace HTTPS.** Someone who can read the traffic can take the login key and use it. Someone who can change the page can take the password itself.

## When I would do this again

Only admins have accounts in ClassTime, so a password reset after a change is acceptable. With a server that has enough CPU time, I would hash there: it is simpler, and the settings can grow with the hardware. On a platform that stops at 10 ms, moving the slow part to the browser let me keep a strong hash.
