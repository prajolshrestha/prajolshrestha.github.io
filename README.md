# prajolshrestha.github.io

My academic website — [prajolshrestha.github.io](https://prajolshrestha.github.io)

Research, publications, projects, and notes of Prajol Shrestha, doctoral
researcher at the [Pattern Recognition Lab](https://lme.tf.fau.de/), FAU
Erlangen-Nürnberg.

## Stack

- **[Jekyll](https://jekyllrb.com/)** with the **[al-folio](https://github.com/alshedivat/al-folio) v1.2** theme.
  In al-folio v1.x the theme is a *thin starter*: layouts and includes live in
  version-pinned gems (`al_folio_core`, `al_icons`, `al_search`, …) declared in
  the [`Gemfile`](Gemfile), not in this repo. Only content and overrides are here.
- **Publications** render from BibTeX via `jekyll-scholar`.
- **Diagrams** are written in TikZ and compiled to SVG (see [Diagrams](#diagrams)).
- **Deployment** is a GitHub Actions build that publishes to the `gh-pages` branch.

## Repository layout

| Path | What lives there |
| --- | --- |
| `_pages/` | Top-level pages. `about.md` is the homepage (`permalink: /`). |
| `_posts/` | Blog posts, one Markdown file per post. |
| `_projects/` | Project pages, one file per project. |
| `_news/` | Short announcements shown on the homepage. |
| `_bibliography/papers.bib` | Publications. |
| `_data/socials.yml` | Profile links and the order they appear in. |
| `_diagrams/` | TikZ sources for diagrams (not published). |
| `assets/img/diagrams/` | Compiled diagram SVGs (committed). |
| `_includes/diagram.liquid` | Renders a light/dark diagram pair. |
| `bin/build-diagrams.sh` | Builds diagrams. |

## Adding content

### A blog post

Create `_posts/YYYY-MM-DD-slug.md`:

```yaml
---
layout: post
title: Post title
description: One line shown in the blog list.
tags: tag-one tag-two
categories: ai
---
```

`tags` and `categories` are space-separated. Categories should be one of
`ai`, `robotics`, `computing`, `graphics`, `philosophy`, `life` — these are the
ones listed on the blog landing page (`display_categories` in `_config.yml`).
Both tags and categories get archive pages automatically.

The post URL is `/blog/<year>/<slug>/`. If a post is ever renamed, add
`redirect_from:` with the old path so existing links keep working. Quote any
title or description containing a colon, or the YAML will not parse.

### A project

Copy the template and fill it in:

```bash
cp _projects/template.md _projects/my-project.md
```

Then set `published: true`, pick an `importance` (sort order) and a `category`
(`research` or `side-projects`, per `display_categories` in `_pages/projects.md`).
Set `related_publications: true` to cite your own papers with
`{% raw %}{% cite bibkey %}{% endraw %}` and get a reference list at the bottom.

### A publication

Add a BibTeX entry to `_bibliography/papers.bib`. Beyond the standard fields,
al-folio understands:

| Field | Effect |
| --- | --- |
| `abbr` | Venue badge (colors come from `_data/venues.yml`) |
| `selected={true}` | Also shown on the homepage |
| `bibtex_show={true}` | Adds a BibTeX toggle |
| `html`, `pdf`, `arxiv`, `doi` | Link buttons |
| `abstract` | Expandable abstract |
| `preview` | Thumbnail from `assets/img/publication_preview/` |

Own-name bolding is driven by `scholar.last_name` / `scholar.first_name` in
`_config.yml`.

### A news item

Add `_news/announcement_<date>_<slug>.md` with `inline: true` for a one-liner.

## Diagrams

Diagrams are TikZ, compiled to SVG, and committed — the deploy workflow has no
LaTeX toolchain, so the SVGs in `assets/img/diagrams/` are the build artifacts.

**Requirements:** TeX Live (with `pgf`/`tikz` and `tgheros`), `dvisvgm` ≥ 3, and
Ghostscript.

```bash
./bin/build-diagrams.sh                # all diagrams
./bin/build-diagrams.sh research-loop  # just one
```

Each source is compiled **twice** — once normally and once with `\DARKMODE`
defined — producing `<name>-light.svg` and `<name>-dark.svg`. Embed the pair
with the include, which swaps them on the theme toggle:

```liquid
{% raw %}{% include diagram.liquid name="research-loop" alt="what it shows" %}{% endraw %}
```

To add one, copy `_diagrams/_template.tex`. Use the semantic colors from
`_diagrams/preamble.tex` (`cPercept` blue, `cPlan` orange, `cControl` green,
`cLearn` violet) and never plain `black`, or the dark variant will keep
light-mode ink — the build script fails if it does. Keep diagrams under 15 cm
wide so small type stays legible at page width.

After editing a diagram, check both variants on the real page backgrounds:

```bash
inkscape assets/img/diagrams/research-loop-dark.svg -o /tmp/check.png -w 730 -b '#1c1c1d'
```

## Local development

```bash
bundle install
bundle exec jekyll serve
```

The site is then at <http://localhost:4000>.

Some dependencies build native extensions, so Ruby development headers are
required (`sudo apt install ruby-dev build-essential` on Debian/Ubuntu).
`imagemagick` is also needed for the responsive-image pipeline.

## Deployment

Pushing to `main` triggers [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml),
which builds the site, purges unused CSS, and pushes the result to the
`gh-pages` branch. GitHub Pages serves that branch, so **`gh-pages` is generated
— never edit it by hand.**

Two repository settings this depends on:

- Settings → Actions → General → Workflow permissions: **Read and write**
- Settings → Pages → Source: **Deploy from a branch** → `gh-pages` / `(root)`

## Upgrading al-folio

Version pinning is in the `Gemfile` (`al_folio_core`, etc.). Upgrades in v1.x are
manual: read the release notes under [`docs/releases/`](docs/releases), bump the
pins, and run `bundle install`. The `upgrade-check` workflow runs
`bundle exec al-folio upgrade audit` to flag breaking changes.

## License

Theme: [al-folio](https://github.com/alshedivat/al-folio), MIT — see [LICENSE](LICENSE).
Site content is © Prajol Shrestha.
