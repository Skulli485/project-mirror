---
title: 'Chart colours that work in light and dark'
description: 'How we chose chart colours that keep their meaning and contrast in both themes, and why we stopped inverting the light palette.'
date: 2026-11-21
category: design-decisions
author: AO
---

Our first dark theme simply inverted the light chart colours. It looked fine at a glance and failed every contrast check.

## Separate palettes, shared meaning

Each theme now has its own palette, but the order of colours is the same. The third series is always the same hue family, so a person switching themes never has to relearn a chart.

## Contrast against the surface

Every series colour is checked against the chart surface it sits on, not against pure white or black. Lines need less contrast than small text, but labels always meet the text requirement.

## Fewer colours

Most charts now use at most five series. Beyond that we group the rest as "other". A legend with twelve entries is a table pretending to be a chart.

## Not only colour

Status in charts is also shown by position or label, so the chart still reads for people who do not distinguish the hues.
