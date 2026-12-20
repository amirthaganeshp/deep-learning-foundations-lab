# 06 · Modern Deep Generative Models & `gcp-ml-hands-on` Cloud Bridge (Ch. 17–20)

Comparing the four pillars of deep generative modeling (**Bishop Chapters 17–20**) plus where to run full cloud training & Vertex AI pipelines in your companion repo **[`gcp-ml-hands-on`](https://github.com/amirthaganeshp/gcp-ml-hands-on)**.

---

## Comparing the 4 Deep Generative Families

| Family | Core Mechanism | Likelihood | Key Strength | Main Trade-off |
|---|---|---|---|---|
| **Ch. 17 · GANs** | Generator vs Discriminator minimax game (`CycleGAN` unpaired translation) | Implicit (none) | Ultra-sharp single-step synthesis | Unstable training, **mode collapse**, vanishing gradients |
| **Ch. 18 · Normalizing Flows** | Invertible bijections (`Coupling`, `Autoregressive`, `Neural ODE`) via change-of-variables Jacobian | **Exact!** | Exact log-likelihood & fast invertibility | Heavy architectural constraints on invertibility |
| **Ch. 19 · Autoencoders & VAEs** | Encoder $q_\phi(z|x)$ + Decoder $p_\theta(x|z)$ + **Reparameterization Trick** ($z = \mu + \sigma \odot \epsilon$) maximizing **ELBO** (`Sparse`, `Denoising`, `MAE`) | Lower Bound (`ELBO`) | Smooth structured latent space; fast sampling | Slightly blurrier samples than GANs/Diffusion |
| **Ch. 20 · Diffusion Models** | Forward Gaussian noise kernel $q(x_t|x_{t-1})$ → Reverse denoiser $\epsilon_\theta(x_t, t)$ (**Score Matching**, **SDEs**, **Classifier-Free Guidance**) | Lower Bound (`ELBO`) | **State-of-the-art fidelity & diversity** (text-to-image/video) | Slow multi-step iterative sampling (accelerated by DDIM / Consistency) |

---

## Hands-On Production Bridge → [`amirthaganeshp/gcp-ml-hands-on`](https://github.com/amirthaganeshp/gcp-ml-hands-on)

Use this repo for **concepts, visual intuition & pure-NumPy math**, then hop to **`gcp-ml-hands-on`** for end-to-end cloud engineering:

| Need | Jump to `gcp-ml-hands-on` Folder |
|---|---|
| Runnable NumPy → Transformers | `03_neural_networks/` |
| Same CNN in **TensorFlow, PyTorch & JAX** | `04_frameworks/` |
| **Vertex AI** distributed training & custom jobs | `05_gcp/` |
| **Kubeflow Pipelines (KFP v2)** orchestration | `06_pipelines/` |
| Online Model Serving & Drift Monitoring | `07_serving/` & `08_monitoring/` |
