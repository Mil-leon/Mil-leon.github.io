---
title: A style guide for posts
date: 2026-12-04T09:00:00+08:00
summary: Every element this site styles, in one place. Keep it as a reference or delete it.
description: Headings, lists, quotes, code, tables, images, and footnotes, as they render here.
categories: [Notes]
tags: [writing, hugo]
series: [Making this site]
sample: true
---

The first paragraph of every post is set a size larger, as a lede. Write it as the one paragraph a reader would keep if they skipped the rest.

## Headings

Use `##` for sections and `###` for subsections. Both appear in the contents list in the left margin, which highlights the section you are reading. Hover a heading to reveal a `#` link you can copy.

### A subsection

Subsections are for long sections only. If a post needs a fourth level, it probably wants to be two posts.

## Emphasis and links

Text can be *italic*, **bold**, or `inline code`. Links [look like this](https://gohugo.io/): an underline in the accent colour that fills in on hover.

## Lists

- Unordered lists use a small dot.
- Keep items parallel in form.
- Three to five items read best.

1. Ordered lists are for steps.
2. Numbers sit in the label face.
3. One action per step.

## Quotes

> Write the thing, push the thing. Momentai.

## Code

Code blocks show their language and a copy button:

```js
// Any fenced block with a language gets highlighting.
const greet = (name) => `It's momentai, ${name}.`;
console.log(greet("reader"));
```

## Tables

| Element     | Markdown          | Notes                         |
| ----------- | ----------------- | ----------------------------- |
| Heading     | `## Title`        | Appears in the contents list  |
| Footnote    | `[^1]`            | Moves to the margin when wide |
| Image       | `![alt](file.jpg)` | Click to zoom                |

## Images

Put images next to the post in a folder (a page bundle) and reference them by file name. The text in quotes becomes the caption. Click an image to zoom; press Escape to close.

![A wide grey placeholder rectangle.](/images/placeholder.svg "Captions are set in the label face, under the image.")

## Footnotes

Footnotes are written in Markdown as usual.[^1] On wide screens they move into the right margin beside the line that cites them; on narrow screens they stay at the end of the post.[^2]

[^1]: Like this one, written as `[^1]` in the text and defined at the bottom of the file.
[^2]: Either way, they are plain Markdown footnotes in the source.
