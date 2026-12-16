---
title: 'Fewer, calmer notifications'
description: 'We cut notifications down to the ones that need a person to act. The rules we used, and what moved into the daily summary instead.'
date: 2026-11-12
category: design-decisions
author: RC
---

A planning tool that pings all day becomes something people mute. We set out to send fewer notifications without hiding anything important.

## One rule

A notification is sent only when a person needs to **do** something: answer a mention, review a handoff, unblock an issue.

## Everything else waits

Status changes, new comments on watched issues and finished cycles go into a daily summary. It arrives once, at a time each person chooses.

## Agents follow the same rule

When an agent finishes a step, the person it hands back to gets one notification, with what the agent did and what it needs.

## Result

In our own synthetic test workspace the number of notifications per person dropped by more than half. Nothing that needed action was delayed.
