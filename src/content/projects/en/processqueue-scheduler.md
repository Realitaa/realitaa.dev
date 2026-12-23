---
title: ProcessQueue Scheduler
slug: processqueue-scheduler
translationKey: processqueue
locale: en
summary: 'A CPU scheduling playground that animates seven algorithms and explains every decision the scheduler makes.'
problem: 'A finished Gantt chart shows what ran and when. It does not show why the scheduler picked that process.'
contribution: 'I built it alone, from the scheduling algorithms and their tests to the animation and the explanations.'
category: 'Interactive simulation'
technologies: ['Vue', 'TypeScript', 'Vite', 'Vitest']
featured: true
draft: false
role: 'Sole developer'
status: 'Online'
startDate: 2026-12-02
repositoryUrl: https://github.com/Realitaa/processqueue-scheduler
liveUrl: https://processqueue.realitaa.dev
coverImage: ../../../assets/projects/processqueue.png
order: 2
---

## Overview

You set up between three and ten processes, choose an algorithm, and watch the CPU timeline and the ready queue move step by step. It covers FCFS, SJF, SRTF, priority with and without preemption, round robin, and HRN, in English and Indonesian.

## Problem

Scheduling is usually taught with a finished chart. The chart hides the part that matters: which processes were waiting, what the algorithm compared, and why one of them won.

## Architecture

The code is layered so that scheduling never depends on drawing. Pure functions take the processes and return a timeline with its metrics. Another layer turns that timeline into animation steps, and only then does Vue draw it. The algorithms can be tested without a browser.

## Engineering decisions

**The scheduler records its reasons.** Each choice is stored with the values that were compared. The "Why this process?" panel and Prediction Mode, where you pick the next process yourself, both read from that record.

**Ties follow fixed rules.** Equal values fall back to arrival order, then input order, and never interrupt the running process. In round robin, a process that arrives exactly when a quantum ends queues before the one that was interrupted. Textbooks may differ on this, so the rule is documented.

**Imports are all or nothing.** A CSV file with a wrong header or an invalid value is rejected as a whole, and the current data stays as it was.

## Challenges

That round robin boundary case was wrong in an early version: the interrupted process went back into the queue ahead of the new arrival. I corrected the order together with the response time formula.

## Results

The app is online and the source is public. It includes case studies for effects such as the convoy effect and starvation, and compares all seven algorithms on the same input.
