# 00 · Deep Learning Core Building Blocks, Neural Net Types & Frameworks (Start Here!)

Before diving into equations or Bishop Chapters 1–20, understand **what every term means and *why* we need it**, **how Forward Pass, Backprop & Gradient Descent work with real numbers**, **every major neural network & optimizer subtype**, **Generalization / Transfer Learning / Tooling**, and **plain-English analogies for Attention & Generative AI**.

---

## 1. The 5 Core Building Blocks — What Each Means & *Why* We Need It

```text
Inputs (x₁, x₂) ──(× weights w₁, w₂)──► (+) + bias b ──► z ──► Activation f(z) ──► Prediction ŷ
                                                                                      │
                    ◄────── Backpropagation + Optimizer (SGD / Adam) ◄── Loss(ŷ, y) ──┘
```

### A. Neurons, Weights (`w`), and Biases (`b`)
| Term | What It Means | Why We Need It |
|---|---|---|
| **Neuron (Node)** | A tiny calculator that receives numbers, combines them, and sends one number forward. | One neuron learns one simple pattern; layers of neurons combine simple patterns into complex ones (edges → eyes → faces). |
| **Weight (`w`)** | A multiplier controlling how **important** each input is (big `w` = strong vote, `0` = ignore, negative = vote against). | Lets the network automatically learn which inputs matter most instead of you hand-coding rules. |
| **Bias (`b`)** | A constant number added to the weighted sum (`z = w₁x₁ + w₂x₂ + b`). | Lets the decision line **shift up, down, left, or right**. Without `b`, every line is forced to pass through `(0, 0)`. |

### B. Activation Functions (`f(z)`)
- **What it means:** A simple math rule applied to `z` right before the neuron passes its output forward.
- **Why we need it:** Without a nonlinear bend, stacking 100 layers is mathematically equal to **1 straight line**! Activations let networks bend and learn curves, corners, and complex boundaries.

| Subtype | Rule (Plain English) | Output Range | Best Used For |
|---|---|---|---|
| **Linear** | Pass `z` straight through unchanged | `(−∞, +∞)` | Final layer of **Regression** (prices, scores) |
| **ReLU** | Turn negatives into `0`, keep positives | `[0, +∞)` | Default for **hidden layers** (fast & simple) |
| **Leaky ReLU** | Keep positives; shrink negatives (`0.01z`) | `(−∞, +∞)` | Avoiding "dead neurons" stuck at `0` |
| **GELU** | Smooth modern version of ReLU | `(−0.17, +∞)` | **Transformers** (`GPT`, `BERT`, `Gemini`) |
| **Sigmoid** | Squashes any number into an S-curve | `(0, 1)` | **Binary classification** (Spam vs Not Spam) |
| **Tanh** | Zero-centered S-curve | `(−1, +1)` | Hidden layers in **RNN / LSTM** gates |
| **Softmax** | Turns a list of scores into `%` summing to `100%` | `(0, 1)` each | **Multi-class** final layer (Cat / Dog / Bird) |

### C. Forward Propagation
- **What it means:** Data enters the input layer and flows **left → right**, layer by layer, doing `multiply → add bias → activate` until the network outputs a prediction `ŷ`.
- **Why we need it:** It is how the model **makes a guess** — both during training (to measure error) and in production (real-time predictions).

### D. Loss Functions
- **What it means:** A single number measuring **how wrong** the prediction `ŷ` is compared to the true answer `y`. Bigger loss = worse guess.
- **Why we need it:** Without a numeric score of "wrongness," the computer has no target to improve. Training simply tries to make Loss as small as possible.

| Subtype | What It Measures | Best Used For |
|---|---|---|
| **MSE (Mean Squared Error)** | Average squared gap `(ŷ − y)²` — punishes huge misses heavily | Regression (house prices, demand) |
| **MAE (Mean Absolute Error)** | Average absolute gap `|ŷ − y|` — gentler on outliers | Regression with noisy outliers |
| **Huber Loss** | MSE for small errors, MAE for big outliers | Robust regression |
| **Binary Cross-Entropy (BCE)** | Heavily punishes confident wrong Yes/No guesses | Binary classification (`Sigmoid` output) |
| **Categorical Cross-Entropy** | Punishes low probability on the true class | Multi-class (`Softmax` output) |

### E. Backpropagation & Gradient Descent (And All Optimizer Subtypes)
- **Backpropagation (the "Messenger"):** Uses the calculus **Chain Rule** to walk **right → left** from the Loss back to every `w` and `b`, assigning each weight its share of the blame (its **gradient** `∂L/∂w`).
- **Gradient Descent (the "Stepper"):** Imagine standing blindfolded on a foggy hill (the Loss curve). You feel the slope under your feet (**gradient**) and take a small step **downhill** (`w_new = w_old − η × gradient`). The step size `η` is the **learning rate**.
- **Why we need both:** Forward pass makes a guess, Loss scores the mistake, Backprop calculates *which direction* fixes each weight, and Gradient Descent takes the step.

| Optimizer Subtype | Analogy & Formula Intuition | Speed | Memory | Best Used For |
|---|---|---|---|---|
| **Batch Gradient Descent** | Wait to measure **every** row in the entire dataset before 1 step | Very Slow | Low | Tiny datasets only |
| **SGD (Stochastic GD)** | Blindfolded hiker stepping directly opposite the current slope: `w ← w − η·g` | Slow | Lowest | Simple baselines, learning fundamentals |
| **Mini-Batch SGD** | Updates after a small batch (e.g., **32–256 rows**) | Fast | Low | GPU-friendly standard batching |
| **SGD + Momentum** | **Heavy bowling ball** keeping velocity: `v = βv + g`, `w ← w − η·v` | Medium–Fast | Low | **CNNs / Image classification** (with LR schedule) |
| **RMSProp** | **Smart shoes** shrinking steps on steep slopes: `s = βs + (1−β)g²`, `w ← w − (η/√s)·g` | Fast | Medium | **RNNs / LSTMs**, Reinforcement Learning |
| **Adam** | **Bowling ball + smart shoes** (`Momentum` + `RMSProp` combined!) | Very Fast | Higher (~2×) | **#1 default choice** for most DL projects |
| **AdamW** | Adam + clean decoupled **Weight Decay** regularization | Very Fast | Higher (~2×) | **Transformers, LLMs & Vision Transformers (ViT)** |

> **Rule of thumb:** Start with **`Adam`** (or **`AdamW`** for Transformers). Only switch to **`SGD + Momentum`** if you're training a CNN from scratch and want to squeeze out maximum test accuracy.

---

## 2. Worked Numeric Example: Forward Pass vs Backpropagation

Start with one simple neuron (`ŷ = w·x + b`), **no activation**, and **MSE loss** `L = (ŷ − y)²`:
- Given: input `x = 2.0`, true answer `y = 3.0`, starting weight `w = 0.5`, bias `b = 0.0`, learning rate `η = 0.1`.

1. **Forward Pass:** `z = (0.5 × 2.0) + 0.0 = 1.0` → prediction `ŷ = 1.0`.
2. **Loss:** `L = (1.0 − 3.0)² = 4.0` (we are off by `2.0`).
3. **Backprop (Blame / Gradients):**
   - `∂L/∂ŷ = 2 × (1.0 − 3.0) = −4.0` *(negative means ŷ needs to go UP)*
   - `∂L/∂w = ∂L/∂ŷ × x = −4.0 × 2.0 = −8.0`
   - `∂L/∂b = ∂L/∂ŷ × 1 = −4.0`
4. **Gradient Descent Update Formula:**
   - General rule: **`param_new = param_old − η × gradient`** *(subtract to step downhill; subtracting a negative adds!)*
   - `w_new = w_old − η · (∂L/∂w) = 0.5 − 0.1 × (−8.0) = 0.5 + 0.8 = 1.3`
   - `b_new = b_old − η · (∂L/∂b) = 0.0 − 0.1 × (−4.0) = 0.0 + 0.4 = 0.4`
5. **Re-check Forward Pass:** `ŷ_new = (1.3 × 2.0) + 0.4 = 3.0` → Loss drops from **4.0 → 0.0**!

---

## 2B. Nonlinear Example: Why 1 Layer Fails (XOR) & How 2 Layers Solve It

Some real-world patterns **cannot** be separated by a single straight line — the famous **XOR** problem:
- `(0, 0) → 0` · `(0, 1) → 1` · `(1, 0) → 1` · `(1, 1) → 0`

Adding **1 hidden layer with 2 ReLU neurons** bends space so a single straight output neuron can now separate them!
- **Hidden Neuron `h₁` (OR-ish):** `h₁ = ReLU(1·x₁ + 1·x₂ + 0)`
- **Hidden Neuron `h₂` (AND-ish):** `h₂ = ReLU(1·x₁ + 1·x₂ − 1)`
- **Output Neuron `ŷ`:** `ŷ = 1·h₁ − 2·h₂`

| `x₁` | `x₂` | `h₁ = ReLU(x₁+x₂)` | `h₂ = ReLU(x₁+x₂−1)` | `ŷ = h₁ − 2h₂` | Target |
|---|---|---|---|---|---|
| 0 | 0 | 0 | 0 | **0** | 0 ✅ |
| 0 | 1 | 1 | 0 | **1** | 1 ✅ |
| 1 | 0 | 1 | 0 | **1** | 1 ✅ |
| 1 | 1 | 2 | 1 | `2 − 2(1) =` **0** | 0 ✅ |

*(Takeaway: **1 layer = 1 straight line**; **Hidden Layer + ReLU = bends & curves**!)*

---

## 3. Generalization, Transfer Learning & Modern Tooling

### A. Generalization (Working on *Unseen* Data)
A model that scores 99% on training data but 60% on new data **memorized instead of learning**.
- **Bias–Variance Tradeoff:**
  - **High Bias (Underfitting):** Model is too simple — misses real patterns on *both* train and test data.
  - **Sweet Spot:** Captures true patterns and ignores random noise.
  - **High Variance (Overfitting):** Model is too complex — memorizes noise; low train error, high validation error.
- **How We Protect Generalization:**
  1. **Train / Validation / Test Splits:** Train learns weights, Validation tunes settings, Test is the final unbiased exam.
  2. **Data Augmentation:** Slightly flip, crop, rotate, or add noise to training samples so the model sees variety.
  3. **Regularization & Stability:**
     - **L2 / Weight Decay:** Gently penalizes huge weights to keep curves smooth.
     - **L1 (Lasso):** Pushes useless weights all the way to `0`.
     - **Dropout:** Randomly turns off e.g. 20–50% of neurons each training step so no single neuron dominates (forces redundant, team-based learning!). During **testing/inference**, all neurons stay ON (scaled appropriately).
     - **Normalization (`BatchNorm` / `LayerNorm` / Input Scaling):**
       - **Input Scaling (Standardization / Min-Max):** Puts all input features on a similar scale (e.g., mean `0`, std `1`) so gradient descent doesn't bounce across giant salary vs tiny age numbers.
       - **BatchNorm:** Normalizes each layer's activations across a mini-batch (great for **CNNs / MLPs**).
       - **LayerNorm:** Normalizes across the features of *one single example* (standard for **Transformers / LLMs**).
     - **Early Stopping:** Stops training as soon as validation loss starts rising.

### B. Transfer Learning
- **What it means:** Start from a **pre-trained model** already trained on millions of images or trillions of words, **freeze its backbone** (general features like edges or grammar), and **fine-tune only the small top layer** on your own data.
- **Why we need it:** Saves weeks of GPU time and achieves high accuracy even when you only have **hundreds** of labeled examples instead of millions.

### C. Modern Tooling
Most real-world workflows center on:
- **Frameworks:** `PyTorch` (research/LLMs), `TensorFlow / Keras` (mobile/serving), `JAX / Flax` (TPU speed).
- **GPU-Accelerated Notebooks:** Google Colab, Kaggle Notebooks, Vertex AI Workbench, or local Jupyter with NVIDIA CUDA / Apple Metal (MPS).
- **Experiment Tracking & Serving:** Weights & Biases / MLflow, Hugging Face Hub, ONNX Runtime.

---

## 4. Single-Layer Neural Net: Regression vs Classification

| Task | Example Output | Final Activation | Typical Loss |
|---|---|---|---|
| **Regression** | Predict house price (`$342k`) | **Linear (`none`)** or `ReLU` (`>=0`) | **MSE** (Mean Squared Error) |
| **Binary Classification** | Spam vs Not Spam (`0.87` = 87% Spam) | **Sigmoid** (squashes to `0..1`) | **Binary Cross-Entropy (BCE)** |
| **Multi-Class Classification** | `[Cat: 72%, Dog: 20%, Bird: 8%]` | **Softmax** (sums to `100%`) | **Categorical Cross-Entropy** |

---

## 5. Categories of Neural Networks (Which One Is Used Where?)

| Neural Net Category | Plain-English Idea | Used Where |
|---|---|---|
| **1. Perceptron & Backprop by Hand** | Single neuron drawing 1 straight dividing line | Learning core gradient descent & math fundamentals |
| **2. MLP (Multi-Layer Perceptron)** | Stacked fully-connected layers on spreadsheets | Tabular data (credit risk, churn, pricing) when trees aren't enough |
| **3. CNN (Convolutional Neural Net)** | Small sliding magnifying-glass filters (`3×3`) detecting edges → shapes → objects | Images, medical X-rays, video frames, object detection |
| **4. RNN / LSTM / GRU** | Passes a "memory note" step-by-step from past to present | Classic sequential data, speech, sensor time series |
| **5. Attention & Transformers** | Reads ALL words at once using a **spotlight** linking related words | LLMs (`GPT`, `Gemini`), translation, summarization, ViT |
| **6. Embeddings** | Turns words/IDs into coordinates on a map where similar items sit near each other | Semantic search, RAG vector databases, product recommendations |
| **7. Autoencoders** | Compresses input → tiny bottleneck → rebuilds original | Denoising photos, compression, **anomaly detection** (high rebuild error!) |
| **8. Wide & Deep** | Combines a **Wide** linear memorization branch + **Deep** generalization branch | E-commerce & app store recommendations (Google Play) |
| **9. Two-Tower Retrieval** | Two separate encoders (`User Tower` & `Item Tower`) matched via fast dot product | Searching millions of YouTube videos or products in milliseconds |
| **10. GNN (Graph Neural Net)** | Nodes exchange messages with neighbors across arbitrary connections | Molecules/drug discovery, AML fraud rings, social networks |

---

## 6. Major Deep Learning Frameworks (When to Use What)

| Framework | Maintained By | Strengths | Best Used When |
|---|---|---|---|
| **[PyTorch](https://pytorch.org/tutorials/)** | Meta / Linux Foundation | Pythonic, dynamic eager debugging, dominates research & LLMs | Learning DL, research, fine-tuning LLMs & Hugging Face |
| **[TensorFlow / Keras](https://www.tensorflow.org/tutorials)** | Google | Mature mobile/edge deployment (`TFLite`), `TF Serving`, simple `Keras` API | Legacy enterprise Google stacks & on-device mobile inference |
| **[JAX / Flax](https://jax.readthedocs.io/)** | Google DeepMind | Ultra-fast XLA compilation (`jit`, `vmap`, `grad`) on TPUs/GPUs | Frontier research, scientific computing & high-speed TPU training |
| **[Hugging Face Transformers](https://huggingface.co/docs/transformers)** | Hugging Face | Pre-trained LLMs, vision & audio models in 3 lines of Python | Rapidly using, fine-tuning & deploying foundation models |
| **[ONNX Runtime](https://onnxruntime.ai/)** | Microsoft / Open | Cross-framework optimized inference format | Deploying a PyTorch/TF model fast in C++/Rust/edge |

---

## 7. Plain-English Analogies: Attention & Generative Models

- **What is Self-Attention (Transformers)?**  
  Imagine reading: *"The animal didn't cross the street because **it** was too tired."*  
  To understand **`it`**, your brain shines a **spotlight** backward onto **`animal`** (65%) instead of `street` (15%). **Temperature (`τ`)** is just the spotlight's focus dial: low `τ` = tight laser beam on 1 word; high `τ` = broad lamp spreading weight evenly.
- **What are Generative Models (Creating New Data Instead of Labels)?**
  - **GAN (Art Forger vs Detective):** One network tries to paint realistic fakes; another tries to catch them. They improve each other!
  - **VAE (Smart Zipper & Sketchpad):** Squeezes a photo into a smooth summary code `(mean, spread)`, then unzips slightly varied brand-new photos.
  - **Normalizing Flow (Reversible Sculptor):** Shapes plain bell-curve clay into complex data using **100% reversible** steps (exact probability math!).
  - **Diffusion (Wiping Away TV Static):** Starts from pure random static and cleans a tiny speck of noise step-by-step until a crisp image appears.
