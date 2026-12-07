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

## Write a book review

```sh
hugo new content reviews/book-title-here
```

Reviews are not blog posts: they live in `content/reviews/`, stay off the home page, Archive and RSS feed, and are reached from the Bookshelf (and search). The command creates a folder with `index.md` laid out in two sections: Ideas I'm taking away, and Who I'd recommend it to. Save the cover as `cover.jpg` in that folder, then fill in `book:` with the title, author, and a tier from A to E (the tier meanings live in `hugo.yaml` under `params.tiers`). The page shows the cover, title, author and tier. The book joins the Finished shelf automatically, its cover linking to the review, so don't also add it to `data/bookshelf.yaml`.

## Other pages

- `content/now.md`: update the text and `lastmod`.
- `data/bookshelf.yaml`: books that aren't reviewed, with `status: reading | onhold | finished | next`. The Bookshelf always shows Finished, Reading and On hold (an empty one shows just its name and 0); Up next appears once it has a book. The shelf shows covers only: save the image in `assets/books/` (create the folder the first time) and add `cover: the-file-name.jpg` to the book; Hugo resizes it. A book without one gets a plain plate with its title and author.
- `content/about.md`, `content/categories/*/_index.md` (category descriptions), `content/series/*/_index.md`.
- `data/maps/*.yaml`: topic maps shown at the top of the Topics page, one file per map (a centre, its areas, and their topics). A topic links to its tag page once a post uses that tag: the tag is the topic name in lowercase with dashes, or set one with `- { name: Cloud Security, tag: cloud }`.

Text that still needs writing reads "Placeholder for …". A page with `sample: true` in its front matter shows a "Sample" label.

## Deploy

1. Create the repo `Mil-leon.github.io` on GitHub and push `main`.
2. Repo Settings → Pages → Source: **GitHub Actions**.
3. Every push to `main` runs `.github/workflows/pages.yml`.

Update the theme: `git submodule update --remote themes/PaperMod`.

## Where the design lives

- `assets/css/mil.css` tokens, layout, components; `assets/css/syntax.css` code colours; `static/fonts/` self-hosted fonts.
- `assets/js/mil.js` theme toggle, menu, `/` for search, reading progress, contents highlight, sidenotes, code copy, image zoom, archive filter.
- `layouts/` overrides of PaperMod templates.
