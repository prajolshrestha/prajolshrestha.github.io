---
layout: learning_course
title: Signal processing from scratch
slug: signal-processing
description: From complex numbers to wavelets — the Fourier transform, the FFT, convolution, FIR and IIR filters, denoising, resampling and time-frequency analysis, in Python and MATLAB.
repo: https://github.com/prajolshrestha/Signal-Processing-problems
branch: main
---

A signal is a list of numbers measured over time: a microphone, an ECG, a
seismometer, a stock price. Signal processing asks two questions of it — *what
frequencies are in it?* and *how do I keep the parts I want and remove the rest?*
Almost every answer goes through one idea: **any signal is a sum of rotating
complex numbers**, and the Fourier transform tells you how much of each.

This course builds that idea from complex arithmetic upward, then spends it on
filters, denoising, resampling and time-frequency maps. Eleven of the thirteen
lessons have a live animation, several in the spirit of 3Blue1Brown: winding a
signal around a circle, drawing a square wave with spinning circles, and a 3D
landscape of a filter over the complex plane.

### Prerequisites

- Comfort with sines, cosines and sums. The
  [linear algebra course](/learning/linear-algebra/) helps for the matrix view of
  the DFT, but is not required.
- Basic Python with NumPy. Some scripts are MATLAB; each lesson explains them
  and the numbers quoted were checked with NumPy ports.

### Running the code

```bash
git clone https://github.com/prajolshrestha/Signal-Processing-problems.git
cd Signal-Processing-problems/DFT
pip install numpy scipy matplotlib
python 2_DFT_magnitude.py
```

The Python folders each carry a `mysignals.py` with the sample data (a
1 kHz + 15 kHz test signal sampled at 48 kHz, a synthetic ECG and a 29-tap
impulse response), so every script runs on its own. The MATLAB scripts under
`Advanced_Signal_processing/` run in MATLAB or, mostly unchanged, in GNU Octave.

### A note on data

Many of the advanced MATLAB scripts `load` recorded datasets — `EEGrestingState.mat`,
`emg4TKEO.mat`, `lineNoiseData.mat` and eleven others — that are not in the
repository, so those scripts stop at their first line. The lessons work around
this by using the data that *is* there (an earthquake recording and a Google
Trends series) and synthetic signals with the same character.
