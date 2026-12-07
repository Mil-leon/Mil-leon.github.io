---
title: "{{ replace .File.ContentBaseName "-" " " | title }}"
date: {{ .Date }}
draft: true
summary: ""          # one line for lists and search; empty = your first idea
tags: [books]
book:
  title: "{{ replace .File.ContentBaseName "-" " " | title }}"
  author: ""
  tier: ""           # A, B, C, D or E (meanings in hugo.yaml → params.tiers)
  cover: cover.jpg   # save the cover image in this folder under this name
---

## Ideas I'm taking away

<!-- One short paragraph or bullet per idea, in your own words. -->

## Who I'd recommend it to

<!-- One or two sentences: who gets the most out of it, and who can skip it. -->
