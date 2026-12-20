# Deep Learning Foundations Lab (Bishop Ch. 1–20 + `gcp-ml-hands-on` Bridge)

A visual, intuitive handbook & interactive playground covering **Bishop & Bishop’s *Deep Learning: Foundations and Concepts*** (**Chapters 1–20 + Appendices A–C**) paired directly with runnable cloud training & Vertex AI pipelines in **[`amirthaganeshp/gcp-ml-hands-on`](https://github.com/amirthaganeshp/gcp-ml-hands-on)**.

---

## Start Here: Interactive Visual Lab Website
> **[Launch Deep Learning Foundations Visual Lab → https://amirthaganeshp.github.io/deep-learning-foundations-lab/](https://amirthaganeshp.github.io/deep-learning-foundations-lab/)**  
> Explore **Activations & Derivatives (Vanishing Gradients)**, an **Interactive 6×6 Transformer Self-Attention Heatmap**, **CNN 2D Convolution & IoU Visualizer**, and a **Generative Model Family Explorer** (`GAN`, `VAE`, `Normalizing Flow`, `Diffusion`).

---

## Curriculum Modules (All 20 Chapters)

| Folder | Chapters & Focus |
|---|---|
| `01_foundations_probability_and_info_theory/` | [README.md](01_foundations_probability_and_info_theory/README.md) — **Ch. 1–5 & App. A–C:** DL Revolution, Bayes, Entropy/KL, Distributions, Regression/Classification, Bias-Variance, ROC |
| `02_deep_networks_optimization_and_backprop/` | [README.md](02_deep_networks_optimization_and_backprop/README.md) — **Ch. 6–9:** Deep Nets, Activations, Adam/BatchNorm/LayerNorm, Backprop/Autodiff, Double Descent, ResNet, Dropout |
| `03_cnns_vision_and_gnns/` | [README.md](03_cnns_vision_and_gnns/README.md) — **Ch. 10 & 13:** Convolutions, U-Net, IoU/NMS, Saliency/Adversarial, Message-Passing GNNs (GCN/GAT) |
| `04_structured_models_and_transformers/` | [README.md](04_structured_models_and_transformers/README.md) — **Ch. 11–12:** Graphical Models, D-Separation, Scaled Self-Attention, Multi-Head, GPT/BERT/T5, ViT & Multimodal LLMs |
| `05_sampling_and_latent_variables/` | [README.md](05_sampling_and_latent_variables/README.md) — **Ch. 14–16:** MCMC, Gibbs, Langevin, K-Means/GMM/EM/ELBO, PCA/PPCA/ICA/Kalman |
| `06_generative_models_and_gcp_bridge/` | [README.md](06_generative_models_and_gcp_bridge/README.md) — **Ch. 17–20:** GANs, Normalizing Flows, VAEs & Diffusion (Score Matching / CFG) + **`gcp-ml-hands-on`** production bridge |
| `dl_primitives.py` | Pure-NumPy tested implementations: `relu`, `sigmoid`, `gelu`, `softmax`, `kl_divergence`, `scaled_dot_product_attention`, `conv2d_valid`, `compute_iou`, and **2-layer MLP Backprop verified vs finite differences** |

## Quickstart

```bash
uv sync
uv run python dl_primitives.py
uv run ruff check .
uv run pytest -v
```
