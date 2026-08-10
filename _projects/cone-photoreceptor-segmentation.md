---
layout: page
title: Cone photoreceptor segmentation
description: Automated segmentation of cone cells across two adaptive optics imaging modalities, for retinal health assessment.
importance: 2
category: research
github: https://github.com/prajolshrestha/thesis_src
related_publications: true
---

Adaptive optics scanning light ophthalmoscopy (AOSLO) resolves individual
photoreceptors in the living human retina. Counting and measuring those cone
cells by hand does not scale, and cone *density* is the quantity clinicians
need: it is a direct indicator of retinal health and function
{% cite shrestha2025cones %}.

## Approach

The difficulty is that no single imaging modality shows everything. Confocal
AOSLO images and non-confocal split-detector images expose different aspects of
the same cells, so the pipeline pairs each modality with a segmentation model
suited to it — StarDist for the confocal images, Cellpose for the calculated
split-detector modality. Both are U-Net-based.

Segmenting rather than merely detecting cells is what makes the downstream
analysis possible: from a segmentation you recover each cone's shape and area,
estimate the surrounding area occupied by rods, and from that compute cone
density over the region of interest.

## Result

Analyzing the same cells through two independent modalities and arriving at
consistent results is the main evidence of reliability here, and what suggests
the approach could be used clinically. This work was my master's thesis at the
Pattern Recognition Lab and was presented at BVM 2025.
