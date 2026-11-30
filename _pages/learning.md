---
layout: page
permalink: /learning/
title: learning
description: Notes from teaching myself systems programming, GPU computing and the maths underneath — each course built from scratch, with runnable code.
nav: true
nav_order: 4
---

{% include learning_styles.liquid %}

These are my working notes, turned into something readable. Everything here comes
from my practice repositories on GitHub — the main
[programming and maths repository]({{ site.learning_repo }}) plus dedicated ones for
deep learning, computer vision and signal processing. Each course is material I
worked through from first principles, and each lesson keeps the code that made the
idea click, plus a way to run it yourself.

Courses are grouped into tracks. Status tags are honest about how far I have
actually got — several are still in progress.

{% for track in site.data.learning.tracks %}
  <div class="lrn-track">
    <h2>{{ track.name }}</h2>
    <p class="blurb">{{ track.blurb }}</p>
    <div class="lrn-grid">
      {% for c in track.courses %}
        {% assign built = site.learning | where: "course", c.slug %}
        {% if c.available %}
          <a class="lrn-card" href="{{ '/learning/' | append: c.slug | append: '/' | relative_url }}">
            <h3>{{ c.title }}</h3>
            <div class="sum">{{ c.summary }}</div>
            <div class="lrn-meta">
              <span class="lrn-pill">{{ built.size }} lesson{% if built.size != 1 %}s{% endif %}{% if c.lessons > built.size %} of {{ c.lessons }}{% endif %}</span>
              <span class="lrn-pill">{{ c.status }}</span>
            </div>
          </a>
        {% else %}
          <div class="lrn-card">
            <h3>{{ c.title }}</h3>
            <div class="sum">{{ c.summary }}</div>
            <div class="lrn-meta">
              {% if c.lessons > 0 %}<span class="lrn-pill">{{ c.lessons }} lesson{% if c.lessons != 1 %}s{% endif %} planned</span>{% endif %}
              <span class="lrn-pill">{{ c.status }}</span>
              <span class="lrn-pill soon">write-up coming</span>
            </div>
          </div>
        {% endif %}
      {% endfor %}
    </div>
  </div>
{% endfor %}
