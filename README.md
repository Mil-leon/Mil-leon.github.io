# Mil

Personal blog. Hugo + [PaperMod](https://github.com/adityatelange/hugo-PaperMod) (git submodule), with a custom "Gallery After Hours" design layered on top. Deploys to GitHub Pages at https://mil-leon.github.io/.

## Run locally

```sh
git clone --recurse-submodules https://github.com/Mil-leon/Mil-leon.github.io.git
cd Mil-leon.github.io
hugo server -D          # http://localhost:1313, drafts included
```

Requires Hugo 0.158 or newer (CI uses 0.171.0).

## Write a post

```sh
hugo new content posts/my-post.md
```

Front matter fields used by the design:

| Field         | Effect                                                     |
| ------------- | ---------------------------------------------------------- |
| `summary`     | One line under the title in lists and search               |
| `categories`  | One broad shelf (Essays, Notes); powers Archive filter     |
| `tags`        | Fine-grained topics, listed on Topics                      |
| `series`      | Links multi-part posts ("Part 2 of 3") with a series index |
| `description` | Optional subtitle under the post title                     |
| `draft`       | `true` keeps it off the live site                          |

Footnotes (`[^1]`) move into the right margin on wide screens. Images placed next to the post (a page bundle) get click-to-zoom; the quoted title becomes the caption.

## Other pages

- `content/now.md`: update the text and `lastmod`.
- `data/bookshelf.yaml`: books with `status: reading | finished | next`.
- `content/about.md`, `content/categories/*/_index.md` (category descriptions), `content/series/*/_index.md`.

Sample content is flagged with `sample: true` (it shows a "Sample" label). Replace or delete it.

## Deploy

1. Create the repo `Mil-leon.github.io` on GitHub and push `main`.
2. Repo Settings → Pages → Source: **GitHub Actions**.
3. Every push to `main` runs `.github/workflows/pages.yml`.

Update the theme: `git submodule update --remote themes/PaperMod`.

## Where the design lives

- `assets/css/mil.css` tokens, layout, components; `assets/css/syntax.css` code colours; `static/fonts/` self-hosted fonts.
- `assets/js/mil.js` theme toggle, menu, `/` for search, reading progress, contents highlight, sidenotes, code copy, image zoom, archive filter.
- `layouts/` overrides of PaperMod templates.
