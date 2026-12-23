---
title: Numerical Integration Lab
slug: numerical-integration-lab
translationKey: numerical-integration
locale: en
summary: 'An interactive page for four numerical integration methods, with the calculation, the chart, and the code next to each other.'
problem: 'A formula, a worked calculation, and a program for the same method usually live in three different places.'
contribution: 'I built the calculator, the charts, and the interface, and put the code samples together.'
category: 'Interactive simulation'
technologies: ['Svelte', 'TypeScript', 'Tailwind CSS', 'Chart.js']
featured: false
draft: false
role: 'Sole developer'
status: 'Online'
startDate: 2026-10-27
repositoryUrl: https://github.com/Realitaa/numerical-integration-lab
liveUrl: https://numerical-integration-lab.realitaa.dev
coverImage: ../../../assets/projects/numerical.png
order: 6
---

## Overview

The lab covers the trapezoid, midpoint, Simpson 1/3, and Simpson 3/8 rules. You choose a function, its bounds, and the number of subintervals, then follow the calculation line by line.

## Architecture

It is a static Svelte app. The calculations live in one TypeScript module, apart from the interface, with their own tests. The chosen method is part of the URL, so a link opens the same method.

## Engineering decisions

**The chart draws the approximation itself.** The trapezoids, rectangles, or parabolas appear on top of the real curve, so the error is visible as the gap between them.

**Code samples are real files.** The Python, JavaScript, Java, and C++ versions are stored as source files and loaded into the page, instead of being pasted into the interface as text.
