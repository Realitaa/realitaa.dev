---
title: Spatio-Temporal
slug: spatio-temporal
translationKey: spatio-temporal
locale: en
summary: 'A web app that measures where and when activity happens in a video, by comparing frames inside an area you select.'
problem: 'A recording holds a lot of movement, but watching it gives no measure of where or when most of it happened.'
contribution: 'I built the video processing in Python and the interface in Vue.'
category: 'Video analysis'
technologies: ['Python', 'Django', 'OpenCV', 'NumPy', 'Vue', 'Inertia.js']
featured: false
draft: false
role: 'Sole developer'
startDate: 2026-04-05
repositoryUrl: https://github.com/Realitaa/spatio-temporal
order: 5
---

## Overview

You upload a video, mark the area that matters, and get a graph of activity over time, a heatmap, and summary figures such as the average and the peak.

## Architecture

Django stores the video and runs the analysis. OpenCV reads the frames and NumPy adds up the changes. The Vue interface is served by the same Django application through Inertia.js, so there is no separate API.

## Engineering decisions

**Difference between frames, not object detection.** The app subtracts one grayscale frame from the next and counts the pixels that changed by more than a threshold. It needs no trained model. The cost is that it measures movement of any kind: a waving curtain counts as much as a person.

**A small grid.** The selected area is divided into 25 cells, and the changes are added up per cell and over time. That sum is a numerical form of a double integral, which is the idea the project set out to show.

**Fewer pixels, fewer frames.** Frames are scaled to 640 by 360, and only every fifth one is used. Very short movements can be missed.
