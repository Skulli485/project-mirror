---
title: 'Making the board load faster on large projects'
description: 'Notes from making the board view responsive on projects with thousands of issues: what we measured, what we changed and what we left alone.'
date: 2026-12-05
category: build-notes
author: IV
---

Large projects made the board slow to open. These notes describe how we found the cause and what we changed. All numbers come from a synthetic test project.

## Measure before changing

We timed three things separately: fetching issues, building columns and drawing cards. Drawing was the slow part. Every card was drawn, including the ones far below the fold.

## Draw what is visible

Columns now draw only the cards near the viewport and keep a placeholder of the right height for the rest. Scrolling stays smooth because the placeholder keeps the scrollbar honest.

## Keep the order stable

A faster board that reshuffles cards while loading is worse than a slow one. Cards keep their position from the first paint; later data only fills them in.

## What we did not change

We did not add a loading spinner per column. A skeleton that matches the final layout avoids layout shift and tells people where things will be.

The result: the test project opens in well under a second on a mid-range laptop. The board on small projects did not change at all, which was the point.
