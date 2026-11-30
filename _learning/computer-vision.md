---
layout: learning_course
title: Computer vision from scratch
slug: computer-vision
description: From pixels and kernels to corners, homographies, two-view geometry, stereo depth and optical flow — then detection and segmentation with deep networks.
repo: https://github.com/prajolshrestha/Computer-Vision-Problems
branch: main
---

A camera turns the 3D world into a grid of numbers. Computer vision runs the other
way: from those numbers back to edges, objects, motion and depth. This course
climbs that ladder one rung at a time — first the image as an array and the
filters that clean and differentiate it, then features that can be found again in
another photo, then the geometry that relates two views: homographies for
panoramas, the fundamental matrix for structure from motion, disparity for stereo
depth, and Lucas–Kanade for motion. The last lessons hand the problem to deep
networks for classification, detection and segmentation.

The material comes from two repositories:

- [Image-and-Video-Processing-Problems](https://github.com/prajolshrestha/Image-and-Video-Processing-Problems)
  — OpenCV basics, the DNN and torchvision projects, segmentation and background
  subtraction (lessons 1–4, 11 and 12).
- [Computer-Vision-Problems](https://github.com/prajolshrestha/Computer-Vision-Problems)
  — Harris corners, panorama stitching, structure from motion, stereo and optical
  flow, written largely by hand in NumPy (lessons 5–10).

Every lesson has a live animation or figures produced by running the repository's
own code on its own data. Running it carefully also turned up bugs — a test that
fails because a matrix is built transposed, a disparity map that stores the wrong
quantity, loops that index past the image border. Each is explained where it
occurs, with the fix.

### Prerequisites

- The [linear algebra course](/learning/linear-algebra/), especially least
  squares and the SVD: almost every estimation step here is "stack the equations,
  take the last singular vector".
- Python and NumPy.

### Running the code

```bash
git clone https://github.com/prajolshrestha/Computer-Vision-Problems.git
git clone https://github.com/prajolshrestha/Image-and-Video-Processing-Problems.git
pip install opencv-python numpy matplotlib
cd Computer-Vision-Problems/02_Panorama_Stitching/code
python -c "from AllFunctions.homography import testHomography; testHomography()"
```

The OpenCV-basics scripts expect a `Resources/` folder of images that is not
committed, and several scripts use Windows paths such as `'..\data\img.png'`;
point them at your own files. The deep-learning notebooks in lesson 11 need
PyTorch and torchvision and download pretrained weights on first use.
