---
title: Setting up this blog
date: 2026-12-01T09:00:00+08:00
summary: Hugo, PaperMod, and one GitHub Action. How a Markdown file becomes a page on this site.
categories: [Notes]
tags: [hugo, tools]
series: [Making this site]
---

This site is a folder of Markdown files. Hugo turns them into HTML, PaperMod supplies the templates underneath, and a GitHub Action publishes the result every time something is pushed to `main`.

![A Markdown file goes through hugo build into the public folder, and GitHub Actions publishes that folder to GitHub Pages.](pipeline.svg "From a Markdown file to a published page. Nothing runs on a server.")

## Why Hugo

It is a single binary, it builds the whole site in well under a second, and the output is plain files. There is no database to patch and no plugin to update, which means there is nothing to maintain between posts.

## Writing a post

A new post is one command, and a local preview with drafts is another:

```sh
# create a post from the template in archetypes/posts.md
hugo new content posts/my-next-post.md

# preview at http://localhost:1313, drafts included
hugo server -D
```

The front matter carries everything the lists need:

```yaml
title: My next post
date: 2026-12-08T09:00:00+08:00
summary: One line that shows up in lists and search.
categories: [Notes]
tags: [hugo]
draft: false
```

## Publishing

1. Set `draft: false` and push to `main`.
2. The workflow in `.github/workflows/pages.yml` builds the site with Hugo.
3. GitHub Pages serves it at mil-leon.github.io, usually within a minute.

The next part of this series covers how a post is put together: every element the site styles, in one place.
