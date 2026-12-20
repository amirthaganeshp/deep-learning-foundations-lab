# 01 · Foundations, Probabilities, Information Theory & Single-Layer Networks (Ch. 1–5 & App. A–C)

Covers the mathematical bedrock of modern deep learning from **Bishop & Bishop (Chapters 1–5 + Appendices A–C)**.

```mermaid
flowchart LR
  CH1["Ch. 1: DL Revolution\nMedical · AlphaFold · Images · LLMs"] --> CH2["Ch. 2: Probabilities & Info Theory\nBayes · Entropy · KL · Mutual Info"]
  CH2 --> CH3["Ch. 3: Distributions\nBernoulli · Gaussian · GMM · Exp Family"]
  CH3 --> CH4["Ch. 4–5: Single-Layer Nets\nRegression · Classification · ROC"]
```

---

## Key Topics Covered

| Chapter | Core Concepts | Why Deep Learning Needs It |
|---|---|---|
| **Ch. 1 · DL Revolution** | Medical diagnosis, Protein folding (AlphaFold), Image synthesis, LLMs; Synthetic data, Complexity, Regularization, Model Selection; Perceptron → Backprop → Deep Nets | Shows how overfitting vs generalization motivates regularization & inductive bias |
| **Ch. 2 · Probabilities & Info Theory** | Sum & Product rules, **Bayes’ Theorem**, Prior/Posterior, Gaussian MLE bias, **Entropy ($H$)**, **KL Divergence ($D_{KL}$)**, Conditional Entropy, **Mutual Information** | Cross-entropy loss IS negative log-likelihood / KL divergence! |
| **Ch. 3 · Standard Distributions** | Bernoulli, Binomial, Multinomial, **Multivariate Gaussian** (condition/marginal), **Mixtures of Gaussians (GMM)**, von Mises (periodic), Exponential Family, Histograms/KDE/k-NN | Output heads (`Softmax`, `Sigmoid`, `Gaussian NLL`) match distribution families |
| **Ch. 4 · Single-Layer Regression** | Basis functions, MLE & Least Squares geometry, Regularized LS (Ridge), Decision theory, **Bias–Variance Trade-off** | Every final linear layer inside a neural net is basis-function regression! |
| **Ch. 5 · Single-Layer Classification** | Discriminant functions, 1-of-K one-hot coding, **Expected Loss & Reject Option**, **ROC/AUC**, Generative vs Discriminative, Logistic/Probit & Canonical Link | Multi-class Softmax + Cross-Entropy is canonical-link logistic regression |
| **App. A–C · Math Toolkit** | Matrix identities, Traces & Determinants, Matrix derivatives, **Eigenvectors/Eigenvalues**, Calculus of Variations, Lagrange Multipliers | Powers PCA, Backprop Jacobians, Hessian curvature & constrained optimization |

---

## Core Formulas to Know Cold

- **Entropy:** $H(p) = -\sum_i p_i \log p_i$ *(average surprise / uncertainty)*
- **KL Divergence:** $D_{KL}(p \parallel q) = \sum_i p_i \log \frac{p_i}{q_i} \ge 0$ *(asymmetric gap between true distribution $p$ and model $q$)*
- **Cross-Entropy Loss:** $H(p, q) = H(p) + D_{KL}(p \parallel q)$
