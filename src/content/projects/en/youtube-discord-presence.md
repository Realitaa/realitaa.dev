---
title: YouTubeDiscordPresence
slug: youtube-discord-presence
translationKey: ytdp
locale: en
summary: 'A Rust host that lets an existing browser extension show what you watch on YouTube as your Discord activity, now on Linux too.'
problem: 'The original project by XFG16 supports only Windows. The fork brings the same extension to Linux without changing it.'
contribution: 'In my fork I wrote the Rust host, its tests, the installers, and the release builds. The browser extension is the work of the original project.'
category: 'Systems programming'
technologies: ['Rust', 'Native Messaging', 'Discord IPC', 'GitHub Actions']
featured: true
draft: false
role: 'Author of the Rust host in a fork'
status: 'Verified on Linux'
startDate: 2026-12-06
repositoryUrl: https://github.com/Realitaa/YouTubeDiscordPresence
order: 4
---

## Overview

YouTubeDiscordPresence is an open source project by <a href="https://github.com/XFG16/YouTubeDiscordPresence" target="_blank">XFG16</a>. A browser extension reads the video that is playing, and a small desktop program passes it to Discord. My fork replaces the desktop program with one written in Rust.

## Role and contribution

I wrote the native host, its tests, the installers for Linux, macOS, and Windows, and the CI builds. I did not write the extension, and the users it has in the browser stores belong to the original project.

## Architecture

The browser starts the host and talks to it over standard input and output. Each message is JSON with a four-byte length in front. The host turns it into a Discord activity and sends it through a local socket, or a named pipe on Windows. When the browser closes the connection, the host clears the activity and exits.

## Engineering decisions

**The extension is a fixed contract.** I audited its source and wrote down every message it sends and every reply it expects. The host had to match that, including timestamps that arrive as fractions of a millisecond.

**Every Discord client gets the update.** Linux users may have Discord as a regular package, a Flatpak, or a Snap, each with its socket in a different place. The host looks in all of them.

**Connecting happens in the background.** A Discord client that does not answer must not block messages from the browser, so discovery and connection run on worker threads.

## Challenges

Restarting Discord broke the first version. The host kept dead connections in its list and treated their sockets as already known, so it never tried them again. It now removes them and replays the last activity once Discord returns. A test with a fake Discord server covers that case.

## Results

The Linux version works. CI also builds the macOS and Windows packages, but I have not tested those from start to finish on real machines.
