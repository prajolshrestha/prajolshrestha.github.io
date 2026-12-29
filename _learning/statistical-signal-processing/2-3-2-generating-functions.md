---
layout: learning_lesson
course: statistical-signal-processing
course_title: Statistical signal processing
order: 2152
number: "2.3.2"
chapter: "2 Fundamentals of stochastic processes"
section: "2.3 Expected values"
title: "Generating functions"
description: "One function that stores all moments, turns sums into products, and gives the density of a sum by convolution."
objectives:
  - "Read moments off the moment generating function"
  - "Find the density of a sum of independent variables by convolution"
  - "Use cumulants, which simply add"
---

Computing moments one integral at a time is tedious, and the density of a sum of two
variables looks hard. A transform solves both, just as the Fourier transform does for filters.

## The moment generating function

$$
\Phi_X(s) = \mathcal{E}\{e^{sX}\} = \int_{-\infty}^{\infty} f_X(x)\,e^{sx}\,\mathrm dx, \qquad s \in \mathbb C .
$$

It is a two-sided Laplace transform of the density with the sign of \\(s\\) flipped. Expand
the exponential, \\(e^{sX}\\) \\(=1+sX+\frac{s^2X^2}{2}+\dots\\), and take expectations term by term:

$$
\Phi_X(s) = 1 + s\,m_X^{(1)} + \frac{s^2}{2!}\, m_X^{(2)} + \frac{s^3}{3!}\, m_X^{(3)} + \dots
$$

All moments sit in there as coefficients. Differentiate \\(n\\) times and set \\(s=0\\) to pull one out:

$$
m_X^{(n)} = \frac{\mathrm d^n \Phi_X(s)}{\mathrm ds^n}\bigg|_{s=0} .
$$

On the imaginary axis, \\(s=j\omega\\), it is called the **characteristic function**. It
always exists, because \\(\lvert e^{j\omega x}\rvert=1\\).

## Sums of independent variables

Let \\(Z=X+Y\\) with \\(X\\), \\(Y\\) independent. Then

$$
\Phi_Z(s) = \mathcal{E}\{e^{sX}e^{sY}\} = \mathcal{E}\{e^{sX}\}\,\mathcal{E}\{e^{sY}\} = \Phi_X(s)\,\Phi_Y(s) .
$$

A product of transforms is a **convolution** of the originals:

$$
f_Z(z) = \int_{-\infty}^{\infty} f_X(\xi)\, f_Y(z-\xi)\,\mathrm d\xi = (f_X * f_Y)(z) .
$$

It makes sense without transforms too: to get the sum \\(z\\), \\(X\\) can be any \\(\xi\\) as long as \\(Y\\)
supplies the rest, \\(z-\xi\\). Add up over all \\(\xi\\).

{% include learning_anim.liquid id="ssp-dice" script="ssp-dice" extra="ssp-core"
   caption="Two dice. The orange pdf is mirrored and slid along; where it overlaps the blue one (green frames) the products add up to one bar of the result. Seven has the most overlaps, so seven is the most likely sum." %}

## Cumulants add

Take the logarithm and the product becomes a sum. The **cumulant generating function** is
\\(\Psi\_X(s)=\ln\Phi\_X(s)\\) and its derivatives at 0 are the **cumulants** \\(\lambda\_X^{(n)}\\). The first four are old friends:

| cumulant | meaning |
|---|---|
| \\(\lambda^{(1)}\\) | mean |
| \\(\lambda^{(2)}\\) | variance |
| \\(\lambda^{(3)}\\) | third central moment (skewness) |
| \\(\lambda^{(4)}\\) | kurtosis \\(\mu^{(4)}-3\sigma^4\\) |

For independent \\(X\\) and \\(Y\\), \\(\Psi\_{X+Y}=\Psi\_X+\Psi\_Y\\), so **every cumulant of the sum is the sum
of the cumulants**. This is the deeper reason for subtracting \\(3\sigma^4\\) in the kurtosis: only then does it add.

## The normal variable

Completing the square in the integral gives

$$
\Phi_X(s) = e^{\,s m_X + s^2\sigma_X^2/2}, \qquad \Psi_X(s) = s\,m_X + \frac{s^2\sigma_X^2}{2} .
$$

\\(\Psi\_X\\) stops at \\(s^2\\). So a normal variable has a mean, a variance, and **no other cumulants**. Differentiating \\(\Phi\_X\\) gives its moments:

$$
\mathcal{E}\{X^2\} = m^2+\sigma^2, \quad \mathcal{E}\{X^3\} = m^3+3\sigma^2 m, \quad \mathcal{E}\{X^4\} = m^4 + 6\sigma^2m^2 + 3\sigma^4 .
$$

And the sum of two independent normal variables has \\(\Psi\\) \\(=s(m\_1+m\_2)+\frac{s^2}{2}(\sigma\_1^2+\sigma\_2^2)\\): normal again.

**Worked example.** For the exponential density \\(e^{-x}\\), \\(\Phi\_X(s)=\frac{1}{1-s}\\) and \\(\Psi\_X(s)\\) \\(=-\ln(1-s)\\) \\(=s+\frac{s^2}{2}+\frac{s^3}{3}+\dots\\)
So \\(\lambda^{(n)}=(n-1)!\\): the kurtosis is \\(3!=6\\). For the sum of \\(N\\) of them the kurtosis is \\(6N\\) and the variance \\(N\\),
so the normalised kurtosis is \\(6N/N^2=6/N\\). It fades away: the central limit theorem, seen through cumulants.

For discrete variables one often writes \\(z=e^{s}\\) and gets a polynomial in \\(z\\), the
z-transform of the probabilities; convolving them is then multiplying polynomials.

## On the robots

<div class="lrn-robot uni" markdown="1">
**Unicycle.**
One time step adds a distance error with \\(\sigma=3\\) cm. A hundred independent steps: the variances add, \\(100\cdot 9\\) cm², so
\\(\sigma=30\\) cm after 5 m. Not 3 m! Independent errors grow with the square root of the
number of steps. A *constant* error of 3 cm per step would really give 3 m. Finding the constant
errors is therefore worth more than polishing the random ones.
</div>

<div class="lrn-robot hum" markdown="1">
**Humanoid.**
The weight on a foot is the sum of 8 load cells, each with a rounding error that is uniform (normalised kurtosis
−1.2). The sum has normalised kurtosis \\(-1.2/8=-0.15\\), close to 0. Treating the total force error as normal is
justified, even though not a single sensor has normal errors.
</div>

<div class="lrn-box take" markdown="1">
**Take away**

- \\(\Phi\_X(s)=\mathcal{E}\\{e^{sX}\\}\\) contains all moments; derivatives at \\(s=0\\) read them out.
- Sum of independent variables: multiply generating functions = convolve densities.
- Cumulants (logarithm) add. A normal variable has only two: mean and variance.
</div>

<div class="lrn-box try" markdown="1">
**Try it yourself.**
\\(X\\) and \\(Y\\) are independent and uniform on \\([0,1]\\). Convolve graphically: what is the density of \\(X+Y\\), and
what is its kurtosis? (A triangle on \\([0,2]\\) with peak 1; kurtosis \\(2\cdot(-1.2/144)=-1/60\\).)
</div>
