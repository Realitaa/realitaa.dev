---
title: EcrivaAI
slug: ecrivaai
translationKey: ecrivaai
locale: en
summary: 'An essay assessment platform where AI gives the first feedback and teachers add their own scores.'
problem: 'Students improve an essay by revising it, but detailed feedback on every draft takes more time than a teacher has.'
contribution: 'I built the whole application, as part of a research project by lecturers at Universitas Negeri Medan.'
category: 'Web application'
technologies: ['Laravel', 'PHP', 'Vue', 'TypeScript', 'Inertia.js', 'Tailwind CSS', 'Gemini API']
featured: true
draft: false
role: 'Sole developer in a research team'
status: 'Research trial'
startDate: 2026-04-15
liveUrl: https://ecrivai.csunimed.com
coverImage: ../../../assets/projects/ecrivaai/landing.webp
order: 2
---

## Overview

In EcrivaAI, a teacher opens a class and sets an essay task with its own scoring rubric. Students submit their essay with a file, which can be a photo of handwriting, read the feedback, and submit again until the deadline. Administrators manage the accounts. The source code is private.

## Problem

An essay gets better over several drafts, but it is often graded only once, at the end. Commenting on every draft of every student is more work than one teacher can keep up with.

## Role and contribution

I am the only developer. The lecturers lead the research, and I built the application it runs on, from the data model to the interface and the tests.

## Architecture

It is a Laravel monolith with a Vue interface connected through Inertia.js. A submission is saved first, then a queued job sends it to Gemini together with the task and the rubric. The student sees a processing status until the result is stored.

## Engineering decisions

**AI and teacher scores are stored apart.** Each rubric criterion has one score and comment from the AI and another from the teacher. A teacher can disagree without erasing what the AI said.

**The AI answers in a fixed structure.** The model must return the feedback, a total score, and a score for each criterion as structured data. The application never has to search for a number inside a paragraph.

**Every submission is a new version.** Earlier drafts stay in the history. The latest one already graded goes along with the next request, so the feedback can say whether the essay improved.

![Assignment page with a grading rubric and multiple attempts](../../../assets/projects/ecrivaai/assignment.png 'Each submission keeps its own score and feedback, with a separate score for every rubric criterion.')

## Challenges

The hardest part was the workflow around the AI, because a response takes time and can fail.

**Nobody waits on one long request.** If the page called Gemini directly, the student would be stuck until the answer came back. Instead, the request ends as soon as the submission is saved and its job is queued. The page then checks for changes every five seconds and shows the feedback when it is ready, without a manual reload.

**One draft at a time.** Without feedback on the screen yet, it is tempting to press submit again, and every press would mean another AI request. The submit button is disabled while the form is being sent and while a draft is still being processed. The server checks for a draft in progress too, because a disabled button alone does not stop a request sent from another tab.

**A failed response is retried.** A job gets up to three attempts, each limited to 120 seconds. The feedback, the rubric scores, and the graded status are saved in one transaction, so a failure halfway does not leave a partial grade. After the last attempt, the submission is marked as failed, and the student can submit again if the deadline has not passed.

## Results

In the functional testing for the research, 289 tests passed and 16 were skipped because they cover features that are switched off. This shows that the workflow runs as designed. It does not show how good the AI's scores are, which still needs its own study.
