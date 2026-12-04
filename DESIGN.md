# Design: Gallery After Hours

The blog is a gallery wall. Each post hangs on it, identified by a precisely set wall label. The world owns the frame (header, labels, margins, numbering); the reading column stays calm.

Source of truth: `assets/css/mil.css` (tokens at the top), `assets/css/syntax.css`, `assets/js/mil.js`.

## Theme

Follows the visitor's system setting; the toggle stores an override in `localStorage["pref-theme"]`. `data-theme` on `<html>` is set before first paint.

| Token          | Dark (default on dark systems) | Light     | Role                                        |
| -------------- | ------------------------------ | --------- | ------------------------------------------- |
| `--bg`         | `#121211`                      | `#f7f7f5` | The wall                                    |
| `--bg-raised`  | `#1a1a18`                      | `#efefea` | Code, inline code, hover wells              |
| `--ink`        | `#ecebe5`                      | `#161616` | Titles, current items                       |
| `--ink-2`      | `#d2d1cb`                      | `#2f2f2c` | Reading text                                |
| `--mute`       | `#9b9a93`                      | `#65655e` | Labels, meta, older summaries               |
| `--line`       | `#2a2a27`                      | `#dcdcd6` | Hairlines (the only dividers)               |
| `--dot`        | `#ef6a50`                      | `#c8321e` | The sold dot; reading progress              |
| `--accent`     | `#f28a72`                      | `#b03a22` | Hover colour, links, keywords               |
| `--sage`       | `#a5c9a9`                      | `#3f6b4b` | Categories and tags, strings                |

Rules: no cards, no shadows, no gradients. Hierarchy comes from weight and position. Colour is used for state (dot, hover) and taxonomy (sage), never decoration.

## Type

- **Hanken Grotesk** (variable, self-hosted): logo, nav, titles, headings, every label and meta line.
- **Source Serif 4** (variable + italic, self-hosted): reading text, ledes, deks (italic).
- System monospace: code only.

| Role                    | Size / weight                 |
| ----------------------- | ----------------------------- |
| Home and page title     | `clamp(40–88px)` 500, -0.035em |
| Post title              | `clamp(38–68px)` 500, max 18ch |
| Entry title             | 26px 500                      |
| Prose h2 / h3           | 27px / 21px 500               |
| Body                    | 19px / 1.65 (18px mobile)     |
| Lede (first paragraph)  | 22px                          |
| Labels                  | 13px; caps labels 11–12px, +0.08–0.1em |

## Layout

- Wrap: 1120px + 40px padding (20px under 820px).
- Columns: 200px margin column, 660px text column, 220px side column (sidenotes, only at ≥1240px).
- Titles sit flush left with the logo; content sits in the text column.
- Under 820px everything stacks to one column; the menu becomes a toggled sheet; contents collapse into a disclosure.

## Components

- **Wall label entry** (`_partials/entry.html`): catalogue number `YEAR.NNN` + date in the margin column; title, summary, `N MIN READ · CATEGORY` in the text column. Whole row is clickable; the category link sits above it. Newest entry carries the dot and full-ink summary.
- **Post label** (`_partials/post-label.html`): number, date, read time, category, tags, series part, sample flag; hairline above.
- **Contents**: margin column, sticky, hairline rows; the section being read gets the dot.
- **Series**: numbered parts list at the end of the post; "Part n of m" in the label.
- **Chips** (archive filter): pill outline; pressed = inverted ink.
- **Code block**: raised ground, hairline border, top bar with language and copy.
- **Figure**: full text-column width, caption in the label face, click to zoom.

## Motion

One vocabulary, `cubic-bezier(.16,1,.3,1)`:
- Cross-document view transition: the post title travels from list to post.
- Title hover: underline draws in (0.5s) with a coral colour shift (0.25s).
- First visit per session: home intro and entries settle in, staggered 70ms.
- Image zoom: FLIP-style scale from its place.
All of it is disabled under `prefers-reduced-motion`.
