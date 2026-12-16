---
title: 'Why issues have no points field'
description: 'We left estimation points out of the issue view. Here is the reasoning, what we use instead and how teams can still plan capacity.'
date: 2026-12-01
category: design-decisions
author: TW
---

People often ask why an issue has no points field. It was a deliberate choice, not an oversight.

## What points were meant to do

Points help a team guess how much fits into a cycle. In practice we saw them used for something else: comparing people. That is the opposite of what a calm planning tool should encourage.

## What we use instead

An issue can be marked **small**, **medium** or **large**. That is enough to notice when a cycle holds three large items and nothing else. Anything that needs more precision is usually too big and should be split.

## Planning capacity

Cycle summaries show how many issues of each size were finished in the last cycles. That history is a better guide than any estimate made in advance.

## Leaving the door open

Teams that rely on points can add a custom number field. We simply do not put one in front of everyone by default.
