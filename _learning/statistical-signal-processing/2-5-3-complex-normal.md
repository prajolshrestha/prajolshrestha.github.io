---
layout: learning_lesson
course: statistical-signal-processing
course_title: Statistical signal processing
order: 2253
number: "2.5.3"
chapter: "2 Fundamentals of stochastic processes"
section: "2.5 Normal random vectors"
title: "Complex normal vectors"
description: "When one complex mean and one complex covariance are enough, and when they are not."
objectives:
  - "Say which five numbers describe a complex normal variable"
  - "Give the conditions for the short complex form of the density"
  - "Write the density of a circular complex normal vector"
---

A radio receiver delivers complex samples with noise on both parts. It would be comfortable to write its density with complex quantities only. That works, but only under a condition that is easy to overlook.

## One complex variable

\\(Z=X+jY\\) is **complex normal** if \\(X\\) and \\(Y\\) are jointly normal. Its density is the two-dimensional real one and needs five numbers: \\(m\_X\\), \\(m\_Y\\), \\(\sigma\_X^2\\), \\(\sigma\_Y^2\\), \\(C\_{XY}\\). The complex mean \\(m\_Z\\) and the variance \\(\sigma\_Z^{\lvert2\rvert}\\) \\(=\sigma\_X^2+\sigma\_Y^2\\) hold only three. Two are missing: how the power is split, and the correlation of the parts.

They are not needed if

$$
\sigma_X^2 = \sigma_Y^2 = \tfrac12\sigma_Z^{\lvert2\rvert} \quad\text{and}\quad C_{XY}=0 ,
$$

which is the same as: the pseudo-variance \\(\mathcal{E}\\{(Z-m\_Z)^2\\}\\) is 0. The cloud is then round, without preferred direction, and is called **circular**. The real density simplifies to

$$
f_Z(z) = \frac{1}{\pi\,\sigma_Z^{\lvert2\rvert}}\; \exp\!\Big(-\frac{\lvert z-m_Z\rvert^2}{\sigma_Z^{\lvert2\rvert}}\Big) .
$$

Compare with the real case: \\(\pi\\) instead of \\(\sqrt{2\pi}\\), no factor \\(\frac12\\) in the exponent, no root. All three differences come from the variance being the sum of two equal halves.

{% include learning_anim.liquid id="ssp-circular" script="ssp-circular" extra="ssp-core"
   caption="Set the two spreads equal and the correlation to 0: the cloud is round and the short complex formula (circles) fits. Any other setting gives an ellipse, and the circles are simply wrong, although mean and total variance are the same." %}

## Magnitude and phase

For a zero-mean circular variable the phase is uniform and independent of the magnitude, and the power \\(\lvert Z\rvert^2\\) is exponentially distributed:

$$
P(\lvert Z\rvert^2 > t) = e^{-t/\sigma_Z^{\lvert2\rvert}} .
$$

The DFT coefficients of white Gaussian noise (apart from the ones at \\(\Omega=0\\) and \\(\pi\\)) are of this kind. This is why spectra of noise always look so rough: an exponential variable has a standard deviation as large as its mean.

## Complex vectors

For \\(\mathbf{Z}=\mathbf{X}+j\mathbf{Y}\\) the condition becomes

$$
\mathbf{C}_{\mathbf{XX}} = \mathbf{C}_{\mathbf{YY}}, \qquad \mathbf{C}_{\mathbf{XY}} = -\mathbf{C}_{\mathbf{YX}} ,
$$

again the same as a vanishing pseudo-covariance matrix \\(\mathcal{E}\\{(\mathbf{Z}-\mathbf{m})(\mathbf{Z}-\mathbf{m})^T\\}\\) \\(=\mathbf{0}\\). The second equation forces zeros on the diagonal of \\(\mathbf{C}\_{\mathbf{XY}}\\): in each element real and imaginary part are uncorrelated. *Different* elements may be linked. Under this condition

$$
f_{\mathbf{Z}}(\mathbf{z}) = \frac{1}{\pi^N\det\mathbf{C}_{\mathbf{ZZ}}}\; \exp\!\Big(-(\mathbf{z}-\mathbf{m})^H\mathbf{C}_{\mathbf{ZZ}}^{-1}(\mathbf{z}-\mathbf{m})\Big) .
$$

The derivation compares the generating functions of the real \\(2N\\)-vector and of the complex one: they match term by term exactly when the two matrix conditions hold.

<div class="lrn-box" markdown="1">
**Normal variables: the collected facts.** Sums of many independent terms tend to be normal. All cumulants beyond the second are 0, so is the kurtosis. Uncorrelated and jointly normal means independent. Every linear map of a normal vector is normal, and so is every part of it. Mean and covariance say everything, which makes normal models easy to estimate. For complex vectors, mean and covariance are enough only in the circular case.
</div>

## On the robots

<div class="lrn-robot uni" markdown="1">
**Unicycle.**
A satellite position fix has an error \\(Z=X+jY\\) (east plus \\(j\\) north) with \\(\sigma=1\\) m per axis, circular, so \\(\sigma\_Z^{\lvert2\rvert}=2\\) m². The chance to be off by more than 2 m is \\(e^{-4/2}=13.5\,\%\\). After driving blind the error is long and thin instead: not circular, and you need the full \\(2\times2\\) matrix.
</div>

<div class="lrn-robot hum" markdown="1">
**Humanoid.**
To detect a vibration at 2 Hz in the hip sensor, compute one DFT coefficient \\(Z\\) and compare \\(\lvert Z\rvert^2\\) with a threshold. With noise only, \\(Z\\) is circular. For one false alarm in 1000 set \\(e^{-t/\sigma^{\lvert2\rvert}}\\) \\(=0.001\\), so \\(t\\) \\(=6.9\,\sigma^{\lvert2\rvert}\\). No table needed.
</div>

<div class="lrn-box take" markdown="1">
**Take away**

- A complex normal variable needs five real numbers. Mean and variance hold only three.
- If the cloud is round (pseudo-variance 0), the short density with \\(\pi\\) and without \\(\frac12\\) is valid.
- For vectors: equal covariances of both parts and \\(\mathbf{C}\_{\mathbf{XY}}\\) \\(=-\mathbf{C}\_{\mathbf{YX}}\\).
</div>

<div class="lrn-box try" markdown="1">
**Try it yourself.**
\\(Z\\) is circular with \\(\sigma\_Z^{\lvert2\rvert}=2\\). What is the density of its real part, and what are mean and median of \\(\lvert Z\rvert^2\\)? (\\(\mathcal N(0,1)\\); mean 2, median \\(2\ln2=1.39\\).)
</div>
