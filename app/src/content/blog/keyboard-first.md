---
title: 'Building every view for the keyboard first'
description: 'Notes on making lists, boards and dialogs fully usable with the keyboard, and the small rules that kept it consistent across views.'
date: 2026-11-02
category: build-notes
author: NH
---

Every view in the product can be used without a mouse. That did not happen by adding shortcuts at the end; it was a rule from the first view.

## Focus is always visible

Every focusable element shows a clear focus ring. We never remove it for looks.

## Arrow keys move, Enter opens

Lists and boards move focus with the arrow keys. Enter opens the focused item; Escape closes it and returns focus to where it was.

## Dialogs trap and return focus

A dialog keeps focus inside while it is open and gives it back to the element that opened it.

## Shortcuts are listed

Menus show their shortcuts next to each action, so people learn them while using the mouse.
