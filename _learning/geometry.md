---
layout: learning_course
title: Geometry from scratch
slug: geometry
description: Points, lines and polygons with Shapely — what each object stores, how its area, length and centroid are computed, and how to ask whether two shapes touch.
repo_path: geometry_from_scratch
---

Maps, robot workspaces, floor plans and sensor footprints are all made of a few
geometric objects: **points**, **lines** and **polygons**. The Python library
[Shapely](https://shapely.readthedocs.io/) wraps GEOS, the C++ geometry engine
behind PostGIS and QGIS, so a few lines of Python give exact answers to questions
such as *how long is this road* or *does this obstacle overlap that path*.

The repository has one notebook, `shapely_geometric_objects.ipynb`, which builds
every basic object type and reads off its attributes. The first three lessons follow
it and open up the calculations behind those attributes. The fourth goes beyond the
notebook to **spatial predicates** — intersects, touches, contains — which are the
reason most people reach for Shapely in the first place.

### Prerequisites

- Basic Python.
- Coordinates and the cross product in 2D; the
  [linear algebra course](/learning/linear-algebra/) covers both.

### Running the code

```bash
cd geometry_from_scratch
pip install shapely
jupyter notebook shapely_geometric_objects.ipynb
```

Every value quoted in these lessons was checked with Shapely 2.2. Shapely works in
a flat plane: it measures in whatever units the coordinates are in, and knows
nothing about the curvature of the Earth — a point lesson 1 returns to.
