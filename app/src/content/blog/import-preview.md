---
title: 'A preview step for spreadsheet imports'
description: 'Why the importer shows every issue before it creates anything, and how the preview handles unknown columns, dates and duplicates.'
date: 2026-11-16
category: build-notes
author: IV
---

The first version of the importer created issues straight away. It was fast and, when a column was mapped wrongly, very hard to undo.

## Preview first

Now the importer parses the file, maps columns and shows every issue as it would be created. Nothing is written until someone confirms.

## Unknown columns

Columns that match no field are listed separately. They can be mapped, turned into a label or ignored. Ignoring is explicit, so nothing disappears silently.

## Dates

Dates are read in the format the file uses. When a date could be read two ways, the preview marks it and asks.

## Duplicates

Rows that look like existing issues are flagged, not merged. Merging is a decision for a person.
