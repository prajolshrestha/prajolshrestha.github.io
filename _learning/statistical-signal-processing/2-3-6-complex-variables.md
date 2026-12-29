---
layout: learning_lesson
course: statistical-signal-processing
course_title: Statistical signal processing
order: 2156
number: "2.3.6"
chapter: "2 Fundamentals of stochastic processes"
section: "2.3 Expected values"
title: "Moments of complex variables"
description: "Why power needs a conjugate, and what the plain square of a complex variable is good for."
objectives:
  - "Distinguish moments E{Zⁿ} from absolute moments E{|Z|ⁿ}"
  - "Compute the variance (power) of a complex variable"
  - "Build correlation matrices of complex vectors with the Hermitian transpose"
---

Radio, audio spectra and rotating machines are easiest to describe with complex numbers. But squares of complex numbers behave in a way that catches people out.

## Two kinds of moments

Write \\(Z\\) \\(=X+jY\\) \\(=\lvert Z\rvert e^{j\Phi}\\). The plain moments \\(\mathcal{E}\\{Z^n\\}\\) are complex in general. In particular

$$
\mathcal{E}\{Z^2\} = \mathcal{E}\{\lvert Z\rvert^2 e^{j2\Phi}\}
$$

can be **zero although there is plenty of power**. If the phase is uniform and independent of the magnitude, \\(e^{jn\Phi}\\) averages to 0 for every \\(n\ge1\\), and all plain moments vanish. They cannot measure power.

The **absolute moments** can:

$$
m_Z^{(\lvert n\rvert)} = \mathcal{E}\{\lvert Z\rvert^n\}, \qquad \sigma_Z^{\lvert2\rvert} = \mathcal{E}\{\lvert Z-m_Z\rvert^2\} = \sigma_X^2+\sigma_Y^2 .
$$

\\(\lvert Z\rvert^2=ZZ^\ast \\): the conjugate removes the phase. This is the reason for every star and every superscript \\(H\\) in the rest of the course. We write \\(\sigma^{\lvert2\rvert}\\) for this real variance, to keep it apart from the complex quantity \\(\sigma\_Z^2\\) \\(=\mathcal{E}\\{(Z-m\_Z)^2\\}\\), the **pseudo-variance**.

{% include learning_anim.liquid id="ssp-complex" script="ssp-complex" extra="ssp-core"
   caption="Left: received symbols. Right: the same samples squared; squaring doubles every angle. For four phases (QPSK) the squares point in two opposite directions and cancel. For two phases (BPSK) both squares point the same way and the average is not zero." %}

So the pseudo-variance is not useless: it is 0 for a cloud that looks the same after a quarter turn, and non-zero for a cloud with a preferred direction. In the BPSK example (two opposite symbols on a line at 0.5 rad) \\(\mathcal{E}\\{Z^2\\}\approx e^{j\cdot 1}\\) \\(=0.54+0.84j\\), which even reveals the unknown phase.

## Complex vectors

For vectors replace the transpose by the conjugate transpose (\\(H\\)):

$$
\mathbf{R}_{\mathbf{ZZ}} = \mathcal{E}\{\mathbf{Z}\mathbf{Z}^H\}, \qquad \mathbf{C}_{\mathbf{ZZ}} = \mathbf{R}_{\mathbf{ZZ}} - \mathbf{m}_{\mathbf{Z}}\mathbf{m}_{\mathbf{Z}}^H , \qquad \mathbf{R}_{\mathbf{VW}} = \mathcal{E}\{\mathbf{V}\mathbf{W}^H\} .
$$

The diagonal then holds the powers \\(\mathcal{E}\\{\lvert Z\_i\rvert^2\\}\\), which are real and non-negative. The entry \\((i,j)\\) is \\(\mathcal{E}\\{Z\_iZ\_j^\ast \\}\\) and carries the average phase difference between channels \\(i\\) and \\(j\\). For real vectors nothing changes.

## On the robots

<div class="lrn-robot uni" markdown="1">
**Unicycle.**
Average two headings, 359° and 1°. The mean of the numbers is 180°: exactly the wrong way. Use \\(Z=e^{j\Theta}\\) instead: the mean of the two unit numbers points to 0°. And its length is useful as well:
for normal heading errors \\(\lvert\mathcal{E}\\{Z\\}\rvert\\) \\(=e^{-\sigma^2/2}\\), so 0.98 for \\(\sigma=0.2\\) rad and close to 0 when the robot has lost its orientation.
</div>

<div class="lrn-robot hum" markdown="1">
**Humanoid.**
Describe the sway of the centre of mass from above as \\(Z=X+jY\\), forward plus \\(j\\) times sideways, with \\(\sigma\_X=1.0\\) cm and \\(\sigma\_Y=0.5\\) cm. Total sway power: \\(1.25\\) cm². Pseudo-variance: \\(1-0.25=0.75\\) cm², real and positive, so the sway is mostly forward and backward. An imaginary part would mean that it sways along a diagonal.
</div>

<div class="lrn-box take" markdown="1">
**Take away**

- Power of a complex variable needs the conjugate: \\(\mathcal{E}\\{\lvert Z\rvert^2\\}\\) \\(=\mathcal{E}\\{ZZ^\ast \\}\\).
- \\(\mathcal{E}\\{Z^2\\}\\) can vanish; when it does not, the cloud has a preferred direction.
- For complex vectors, transpose becomes Hermitian transpose: \\(\mathbf{R}=\mathcal{E}\\{\mathbf{Z}\mathbf{Z}^H\\}\\).
</div>

<div class="lrn-box try" markdown="1">
**Try it yourself.**
\\(Z=Ae^{j\Phi}\\), with \\(A=\pm1\\) equally likely and \\(\Phi\\) uniform on \\([0,\pi)\\). Find \\(\mathcal{E}\\{Z\\}\\), \\(\mathcal{E}\\{Z^2\\}\\) and \\(\mathcal{E}\\{\lvert Z\rvert^2\\}\\). (\\(0\\), \\(0\\), \\(1\\).)
</div>
