# Design: Gallery After Hours

The blog is a gallery wall. Each post hangs on it, identified by a precisely set wall label. The world owns the frame (header, labels, margins, numbering); the reading column stays calm.

Source of truth: `assets/css/mil.css` (tokens at the top), `assets/css/syntax.css`, `assets/js/mil.js`.

## Colors

Follows the visitor's system setting; the toggle stores an override in `localStorage["pref-theme"]`. `data-theme` on `<html>` is set before first paint.

| Token          | Dark (default on dark systems) | Light     | Role                                        |
| -------------- | ------------------------------ | --------- | ------------------------------------------- |
| `--bg`         | `#121211`                      | `#f7f7f5` | The wall                                    |
| `--bg-raised`  | `#1a1a18`                      | `#efefea` | Code, inline code, hover wells              |
| `--ink`        | `#ecebe5`                      | `#161616` | Titles, current items                       |
| `--ink-2`      | `#d2d1cb`                      | `#2f2f2c` | Reading text                                |
| `--mute`       | `#9b9a93`                      | `#65655e` | Labels, meta, older summaries               |
| `--line`       | `#2a2a27`                      | `#dcdcd6` | Hairlines (the only dividers)               |
| `--line-strong`| `#3d3d39`                      | `#c4c4bc` | Stronger hairlines: shelf ledges, plates, chips |
| `--dot`        | `#ef6a50`                      | `#c8321e` | The sold dot; reading progress              |
| `--accent`     | `#f28a72`                      | `#b03a22` | Hover colour, links, keywords               |
| `--sage`       | `#a5c9a9`                      | `#3f6b4b` | Categories and tags, strings                |
| `--sel`        | `#4d2a22`                      | `#f1d3ca` | Text selection                              |

Rules: no cards, no shadows, no gradients. Hierarchy comes from weight and position. Colour is used for state (dot, hover) and taxonomy (sage), never decoration.

## Typography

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

- **Wall label entry** (`layouts/_partials/entry.html`): catalogue number `YEAR.NNN` + date in the margin column; title, summary, `N MIN READ · CATEGORY` in the text column. Whole row is clickable; the category link sits above it. Newest entry carries the dot and full-ink summary.
- **Post label** (`layouts/_partials/post-label.html`): number, date, read time, category, tags, series part, sample flag; hairline above.
- **Contents**: margin column, sticky, hairline rows; the section being read gets the dot.
- **Series**: numbered parts list at the end of the post; "Part n of m" in the label.
- **Chips** (archive filter): pill outline; pressed = inverted ink.
- **Code block**: raised ground, hairline border, top bar with language and copy.
- **Figure**: full text-column width, caption in the label face, click to zoom.
- **Review header** (`layouts/_partials/review-header.html`, pages in `content/reviews/` with `book:` front matter): title, "by Author", and the tier with its meaning sit flush left like any post title, then the hairline and a tags-only label row (no number, date, or read time). Below the line the cover (`layouts/_partials/review-cover.html`) hangs in a 240px left column beside the review text, tops aligned. Under 820px the cover sits above the text at 168px. Reviews are not blog posts: no contents list, no prev/next, not on the home page, Archive or RSS.
- **Tier mark** (`layouts/_partials/tier.html`): one letter A–E in a hairline coral square, sized by `font-size`; meanings from `params.tiers`. Shown in the review header and in entry meta where a review is listed (tag pages).
- **Bookshelf** (`layouts/bookshelf.html`): shelves in order Finished, Reading, On hold (always shown; an empty one is just its name and a 0 count), then Up next when it has books. Shelf name and count in the margin column; covers alone, three to a row in the text column (two under 560px), bottom-aligned on a `--line-strong` ledge that runs the full row. No text under covers: the title and author are the image's alt text and tooltip, and a reviewed book's cover links to its review. A book with no cover image gets a plate: raised ground, hairline border, serif title, caps author.
- **Topic map** (`layouts/_partials/topic-map.html` + `assets/js/map.js`, data in `data/maps/*.yaml`, top of the Topics page): a centre, its areas, and each area's topics. The HTML is a nested list (centre name in the margin column, areas as 20px titles with a superscript count, topics as a wrapped row; a topic with posts gets the coral dot and links to its tag); that list is the map under 960px. From 960px it becomes an SVG constellation: centre name 26px, areas as dots with 15px labels on the side facing the centre, topics as unlabelled stars fanned outward. Opening an area folds it into a left-to-right tree: centre on the left, areas in a column, the open area's topics in a gently bowed column beside it, joined by curved hairlines that leave from the end of each label. Labels sit on a wall-coloured halo that knocks the lines out behind them. The open area's dot is coral; topics with posts have coral dots.

## Motion

One vocabulary, `cubic-bezier(.16,1,.3,1)`:
- Cross-document view transition: the post title travels from list to post.
- Title hover: underline draws in (0.5s) with a coral colour shift (0.25s).
- First visit per session: home intro and entries settle in, staggered 70ms.
- Image zoom: FLIP-style scale from its place.
- Bookshelf, mouse only: covers wait in shadow (dark: 32% opacity, desaturated; light: greyscale at 55% opacity) and light up on hover or keyboard focus, rising 8px and scaling to 1.04 from the ledge over 0.5s. Keyboard focus adds a coral hairline around the cover. Touch screens show covers fully lit.
- Topic map: every point rides a spring to its home position. It grows out of its centre once, when first scrolled into view (areas staggered 45ms, then each area's stars). Hover or focus fades everything outside that branch to 16%. Opening an area morphs the constellation into the tree (straight lines bend into curves as the points travel); Esc or the centre folds it back. Any point can be dragged, its branch trailing, and springs home on release. Under reduced motion points jump straight to place.
All of it is disabled under `prefers-reduced-motion`.
