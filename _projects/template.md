---
layout: page
published: false # flip to true (or delete this line) when the page is ready
title: Project title
description: One line shown on the project card.
img: # e.g. assets/img/projects/<slug>/preview.png — omit for a text-only card
importance: 1 # sort order within the category; 1 appears first
category: research # must match a value in _pages/projects.md display_categories
github: # optional repository URL, shown as an icon on the card
related_publications: true # enables {% raw %}{% cite %}{% endraw %} below; drop if the project has no papers
---

Copy this file to `_projects/<slug>.md`, set `published: true`, and write the
page. Everything below is a normal Markdown body.

## What the problem is

A paragraph or two of context: what question the project answers and why it
matters.

## Approach

Describe the method. Cite your own papers inline with
{% raw %}`{% cite bibkey %}`{% endraw %} — the key comes from
`_bibliography/papers.bib`, and `related_publications: true` above renders the
full reference list at the bottom of the page.

To include a TikZ diagram, add `_diagrams/<name>.tex`, run
`./bin/build-diagrams.sh <name>`, then embed both theme variants at once:

{% raw %}

```liquid
{% include diagram.liquid name="<name>" alt="what the diagram shows" caption="Optional caption." %}
```

{% endraw %}

For photos or screenshots, use the theme's figure include:

{% raw %}

```liquid
{% include figure.liquid loading="eager" path="assets/img/projects/<slug>/fig1.png" class="img-fluid rounded z-depth-1" caption="Optional caption." %}
```

{% endraw %}

## Results

What came out of it.
