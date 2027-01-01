---
title: ClassTime
slug: classtime
translationKey: classtime
locale: en
summary: 'A class timetable that stays correct when classes are moved, cancelled, or switched to online.'
problem: 'A fixed weekly timetable is wrong as soon as one class moves, and a real semester has many of those changes.'
contribution: 'I built it alone: the data model, the timetable logic, the interface, the tests, and the deployment.'
category: 'Web application'
technologies:
  [
    'Nuxt',
    'Vue',
    'TypeScript',
    'Tailwind CSS',
    'Cloudflare Workers',
    'Cloudflare D1',
    'Drizzle ORM',
    'Firebase',
  ]
featured: true
draft: false
role: 'Sole developer'
status: 'In use'
startDate: 2026-08-15
repositoryUrl: https://github.com/Realitaa/classtime
liveUrl: https://classtime.realitaa.dev
coverImage: ../../../assets/projects/classtime/landing.webp
order: 3
---

## Overview

ClassTime is the timetable site of one university class, PSIK25B. The headline of the home page is the next class, with its time and room. Below it are the changes for this week and next week, then the timetable itself. Students need no account, and they can turn on notifications for each device.

Class admins keep the data up to date: the timetable, tasks, events, holidays, and lecturer contacts. The interface is in Indonesian.

## Problem

**The official timetable covers everyone.** It arrives as one spreadsheet for the whole study program, with every class of every year side by side. My classmates and I only needed the columns of our own class.

![A very wide spreadsheet in Indonesian. Days and hours run down the side, and the subjects, lecturers, and rooms of more than ten classes run across.](../../../assets/projects/classtime/raw-class-schedule.png 'The timetable as we receive it. Our class, 25B, is three of these columns.')

**My first answer was a smaller spreadsheet.** I copied our classes into a shared sheet, with colors for a class that was online, postponed, or finished, and a column for notes.

![A shared spreadsheet in Indonesian with the timetable of one class, a color legend, and an empty notes column.](../../../assets/projects/classtime/spreadsheet-class-schedule.png 'The sheet I made for PSIK25B. Every schedule change had to be entered by hand.')

It was easier to read, but the timetable kept changing. A lecturer could ask for a different slot, move one meeting, or hold it online, and each time I had to update the sheet by hand. The notes column was also too small for everything else a subject has, such as assignments, activities, and announcements. Those were shared in the WhatsApp group, where newer messages soon buried them.

**The first version of ClassTime still assumed that every week looks the same.** It replaced the sheet with a website, but the semester did not fit its fixed weekly schedule:

- There are two blocks, and some subjects run a meeting or two past the end of their block, or finish early.
- One subject can meet two or three times a week.
- Some classes move for good. Others move for a single meeting, sometimes to an earlier time.

I redesigned the data model and rebuilt the interface around those cases. A student should be able to open the site once and know where the next class is and what is different from usual.

## Architecture

ClassTime is a Nuxt application on Cloudflare Workers, with its data in D1, Cloudflare's SQLite database. It can be installed as a PWA, and it keeps the latest timetable on the device for when the connection drops.

The timetable logic is a set of functions that know nothing about the database or the interface. They take the regular classes and the changes, and return one finished week. The home page, the admin preview, and the overlap check on the server all call the same functions, so the preview matches what gets saved.

### Notifications

A changed timetable only helps the students who open the site, so ClassTime also sends the change to them. Each device opts in and chooses what to receive: schedule changes, new tasks, events, and notes, a reminder 30 minutes before a class, and a reminder the evening before a deadline.

When an admin saves a change, the server writes a message to a queue in D1 and sends it through Firebase Cloud Messaging. A service worker in the browser shows it, even when the site is closed. Students have no accounts, so the server stores only an ID for the device and the chosen topics.

## Engineering decisions

**A change is stored next to the schedule, not written over it.** Regular classes are in one table. Moved, cancelled, and extra meetings are in another, and a moved or cancelled meeting points to its original date. The site can therefore show both sides of a move: the old time is crossed out and the new one says where it came from. Undoing a change means deleting one row.

![One week of the timetable in Indonesian. The Thursday 08.00 Basis Data class is crossed out and labelled as moved to Friday 13.00, where the replacement is labelled as coming from Thursday 08.00.](../../../assets/projects/classtime/week.webp 'Basis Data moved from Thursday to Friday. "Lanjutan Blok 1" marks a class that runs past the end of its block. The data is sample data.')

**A permanent move leaves the past alone.** The class gets its new time from a chosen week onward, and a copy of the old schedule keeps the weeks before it. Looking back at an earlier week still shows when the class really met.

**The server refuses overlaps, but only new ones.** The form warns early, and the server makes the decision. It compares the overlaps before and after a change and rejects the ones that were not there yet. If it rejected every overlap, a timetable that already had one could never be repaired.

![The change form in Indonesian, with a week-by-week result on the right and a warning that the new time overlaps two other classes.](../../../assets/projects/classtime/change-form.webp 'The admin sees the result for every week before saving. Here the new time overlaps two other classes. The data is sample data.')

**An admin reviews every holiday sync.** The national holidays and collective leave days come from [Tanggal Merah](https://upset.dev/tanggalmerah), a free API by upset.dev. ClassTime compares its list with the stored one, and an admin chooses which differences to apply. Holidays that the class added itself are left alone.

## Challenges

The timetable logic was one half of the work. The other half was fitting the application into the limits of the Workers free plan.

**Hashing a password takes too long on the server.** The free plan allows 10 ms of CPU time per request, and Argon2id at a safe strength needs several times that. I moved the hashing to the browser, so the server never sees the password and only checks a key made from it. [Read how the login works and what it costs](../../writing/hashing-passwords-in-the-browser/).

**One notification is one request per device.** Firebase Cloud Messaging takes each device separately, and Workers limits how many requests one run may send. Messages go into a queue in D1 first. The first 40 devices are notified right away, then a job that runs every minute sends the rest and retries the ones that failed.

## Results

PSIK25B uses ClassTime for its timetable, and the source code is public. I have not measured how many students open it or how often.

The timetable and holiday rules are tested against a real SQLite database instead of mocks, because most of the mistakes I worried about would happen between the rules and the stored data.
