# 05 · Sampling, MCMC, Discrete & Continuous Latent Variable Models (Ch. 14–16)

---

## Chapter 14 · Sampling Algorithms

When exact integrals $\int p(z) f(z)\,dz$ are intractable in high dimensions, approximate expectations by drawing samples:

- **Rejection Sampling & Adaptive Rejection:** Propose from easy envelope $k q(z)$ and accept proportionally.
- **Importance Sampling & SIR:** Weight samples by $p(z)/q(z)$ when direct draws are impossible.
- **Markov Chain Monte Carlo (MCMC):**
  - **Metropolis / Metropolis–Hastings:** Random-walk proposals accepted with $\min(1, \frac{p(z')q(z|z')}{p(z)q(z'|z)})$.
  - **Gibbs Sampling:** Sample one variable conditioned on all others iteratively.
- **Langevin Dynamics & Energy-Based Models:** Follow the **score gradient** $\nabla_z \log p(z)$ plus Gaussian noise — the direct bridge to modern **Diffusion Models**!

---

## Chapter 15 · Discrete Latent Variables (`K-Means`, `GMM`, `EM`, `ELBO`)

- **K-Means:** Hard cluster assignment alternating assignment (`E`) and centroid mean update (`M`).
- **Gaussian Mixture Models (GMM):** Soft probabilistic responsibilities; generalizes K-Means to elliptical covariances.
- **Expectation–Maximization (EM) & ELBO:** Maximizes the **Evidence Lower Bound**:

$$\log p(X) \ge \mathbb{E}_{q(Z)}[\log p(X, Z) - \log q(Z)] = \text{ELBO}$$

---

## Chapter 16 · Continuous Latent Variables (`PCA`, `PPCA`, `ICA`, `Kalman`)

- **PCA:** Orthogonal linear projection maximizing variance (= minimizing squared reconstruction error), plus **Data Whitening**.
- **Probabilistic PCA (PPCA) & Factor Analysis:** Generative Gaussian latent view enabling EM & missing-data handling.
- **ICA (Independent Component Analysis):** Separates non-Gaussian mixed signals ("cocktail party problem").
- **Kalman Filters:** Recursive Bayesian state tracking for linear Gaussian time series.
- **Nonlinear Manifolds:** Bridges straight into **GANs, Normalizing Flows, VAEs & Diffusion**!
