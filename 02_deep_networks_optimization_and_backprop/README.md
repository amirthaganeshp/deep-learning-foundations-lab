# 02 · Deep Neural Networks, Gradient Descent, Backpropagation & Regularization (Ch. 6–9)

How deep networks learn hierarchical representations reliably using **modern activations**, **adaptive optimizers**, **reverse-mode autodiff**, and **generalization safeguards**.

```mermaid
flowchart LR
  FWD["Forward Pass\nX → W·h + b → Activation → Loss"] --> BWD["Reverse-Mode Autodiff\n(Backprop Chain Rule)"]
  BWD --> OPT["Optimizer Step\nSGD · Momentum · RMSProp · Adam"]
  OPT --> REG["Regularization\nWeight Decay · Dropout · ResNet Skip · Early Stop"]
```

---

## Chapters 6–9 Breakdown

| Chapter | Core Concepts | Practical Deep Learning Takeaway |
|---|---|---|
| **Ch. 6 · Deep Neural Networks** | Curse of dimensionality, Data manifolds, **Universal Approximation**, Activations (`ReLU`, `GELU`, `Tanh`, `Sigmoid`), Weight-space symmetries, Hierarchical & Distributed Representations, **Transfer & Contrastive Learning**, Tensors, **Mixture Density Networks (MDN)** | Deep layers reuse features exponentially more efficiently than wide shallow nets |
| **Ch. 7 · Gradient Descent** | Error surfaces & local curvature, Batch vs SGD vs **Mini-Batch**, Xavier/He Initialization, **Momentum**, LR Schedules (Cosine/Warmup), **RMSProp & Adam**, **BatchNorm vs LayerNorm** | `AdamW` + Warmup + `LayerNorm` is the default Transformer training recipe |
| **Ch. 8 · Backpropagation** | Chain rule on feed-forward nets, Numerical finite-diff gradient checks, **Jacobian & Hessian matrices**, **Forward-mode vs Reverse-mode Automatic Differentiation** | Reverse-mode autodiff computes ALL parameter gradients in **1 backward pass** (`O(1)` in parameter count!) |
| **Ch. 9 · Regularization** | Inductive bias, No Free Lunch theorem, Symmetry / Invariance / Equivariance, **Weight Decay ($L_2$)**, **Early Stopping**, **Double Descent**, Parameter Sharing, **Residual Connections (ResNet)**, Model Averaging & **Dropout** | Skip connections (`y = x + F(x)`) let gradients flow unimpeded through 100+ layers |

### Hands-On Code
Inspect [dl_primitives.py](../dl_primitives.py) for a pure-NumPy **2-layer MLP backpropagation** implementation verified against numerical finite differences in CI!
