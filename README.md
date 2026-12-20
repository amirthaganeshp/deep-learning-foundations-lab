# Deep Learning Foundations Lab (Core Concepts · Architectures · Frameworks · Bishop Ch. 1–20)

A beginner-friendly, **visual-first** guide starting from **Neurons, Weights, Activations, Forward/Backprop & Loss**, **Single-Layer Regression vs Classification**, **All 10 Neural Network Categories**, **Frameworks (`PyTorch`, `TensorFlow`, `JAX`, `Hugging Face`, `ONNX`)**, and **Bishop’s 20 Chapters** — bridged directly to **[`amirthaganeshp/gcp-ml-hands-on`](https://github.com/amirthaganeshp/gcp-ml-hands-on)**.

---

## Start Here: Interactive Visual Lab Website
> **[Launch Deep Learning Foundations Visual Lab → https://amirthaganeshp.github.io/deep-learning-foundations-lab/](https://amirthaganeshp.github.io/deep-learning-foundations-lab/)**  
> Play with a **Live 1-Neuron Regression / Classification / Softmax Simulator**, inspect **all 10 Neural Net Diagrams Visually**, compare **PyTorch vs TensorFlow vs JAX**, explore **Attention with the "Reading Spotlight" analogy**, and learn **GAN / VAE / Flow / Diffusion with everyday analogies**.

---

## Curriculum Modules

| Folder | Chapters & Focus |
|---|---|
| `00_core_concepts_architectures_and_frameworks/` | **[README.md](00_core_concepts_architectures_and_frameworks/README.md)** — **Start Here:** 5 Core Building Blocks, Single-Layer Regression vs Classification, 10 Neural Net Categories, Frameworks & Plain-English Analogies |
| `01_foundations_probability_and_info_theory/` | [README.md](01_foundations_probability_and_info_theory/README.md) — **Ch. 1–5 & App. A–C:** DL Revolution, Bayes, Entropy/KL, Distributions, Regression/Classification, Bias-Variance, ROC |
| `02_deep_networks_optimization_and_backprop/` | [README.md](02_deep_networks_optimization_and_backprop/README.md) — **Ch. 6–9:** Deep Nets, Activations, Adam/BatchNorm/LayerNorm, Backprop/Autodiff, Double Descent, ResNet, Dropout |
| `03_cnns_vision_and_gnns/` | [README.md](03_cnns_vision_and_gnns/README.md) — **Ch. 10 & 13:** Convolutions, U-Net, IoU/NMS, Saliency/Adversarial, Message-Passing GNNs (GCN/GAT) |
| `04_structured_models_and_transformers/` | [README.md](04_structured_models_and_transformers/README.md) — **Ch. 11–12:** Graphical Models, D-Separation, Scaled Self-Attention, Multi-Head, GPT/BERT/T5, ViT & Multimodal LLMs |
| `05_sampling_and_latent_variables/` | [README.md](05_sampling_and_latent_variables/README.md) — **Ch. 14–16:** MCMC, Gibbs, Langevin, K-Means/GMM/EM/ELBO, PCA/PPCA/ICA/Kalman |
| `06_generative_models_and_gcp_bridge/` | [README.md](06_generative_models_and_gcp_bridge/README.md) — **Ch. 17–20:** GANs, Normalizing Flows, VAEs & Diffusion + **`gcp-ml-hands-on`** production bridge |
| `dl_primitives.py` | Pure-NumPy tested implementations verified vs finite differences |

## Quickstart

```bash
uv sync
uv run python dl_primitives.py
uv run ruff check .
uv run pytest -v
```
