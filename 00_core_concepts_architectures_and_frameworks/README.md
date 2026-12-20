# 00 · Deep Learning Core Building Blocks, Neural Net Types & Frameworks (Start Here!)

Before diving into equations or Bishop Chapters 1–20, understand **how a single neuron learns**, **every major type of neural network**, **which framework to pick**, and **plain-English analogies for Attention & Generative AI**.

---

## 1. The 5 Core Building Blocks of Every Neural Network

```text
Inputs (x₁, x₂) ──(× weights w₁, w₂)──► (+) + bias b ──► z ──► Activation f(z) ──► Prediction ŷ
                                                                                      │
                    ◄────── Backpropagation + Optimizer (SGD / Adam) ◄── Loss(ŷ, y) ──┘
```

1. **Neurons, Weights (`w`) & Biases (`b`):** Each neuron multiplies every input by its importance weight (`w`), adds a shift (`b`), and produces `z = w₁x₁ + w₂x₂ + b`. Training simply adjusts `w` and `b`.
2. **Activation Functions (`f(z)`):** Nonlinear bends (`ReLU`, `Sigmoid`, `Tanh`, `GELU`, `Softmax`) that let networks learn **curves & complex rules** instead of only flat straight lines.
3. **Forward Propagation:** Data travels left → right through every layer to produce a prediction `ŷ`.
4. **Loss Functions:** A single score measuring how wrong `ŷ` is vs the true answer `y` (**MSE** for numbers, **Binary Cross-Entropy** for Yes/No, **Categorical Cross-Entropy** for multi-class).
5. **Backpropagation & Gradient Descent:** Gradients flow backward (right → left) telling each `w` and `b` *"nudge slightly up or down to shrink the loss"*, executed by optimizers like **SGD** or **Adam**.

---

## 2. Single-Layer Neural Net: Regression vs Classification

| Task | Example Output | Final Activation | Typical Loss |
|---|---|---|---|
| **Regression** | Predict house price (`$342k`) | **Linear (`none`)** or `ReLU` (`>=0`) | **MSE** (Mean Squared Error) |
| **Binary Classification** | Spam vs Not Spam (`0.87` = 87% Spam) | **Sigmoid** (squashes to `0..1`) | **Binary Cross-Entropy (BCE)** |
| **Multi-Class Classification** | `[Cat: 72%, Dog: 20%, Bird: 8%]` | **Softmax** (sums to `100%`) | **Categorical Cross-Entropy** |

---

## 3. Categories of Neural Networks (Which One Is Used Where?)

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

## 4. Major Deep Learning Frameworks (When to Use What)

| Framework | Maintained By | Strengths | Best Used When |
|---|---|---|---|
| **[PyTorch](https://pytorch.org/tutorials/)** | Meta / Linux Foundation | Pythonic, dynamic eager debugging, dominates research & LLMs | Learning DL, research, fine-tuning LLMs & Hugging Face |
| **[TensorFlow / Keras](https://www.tensorflow.org/tutorials)** | Google | Mature mobile/edge deployment (`TFLite`), `TF Serving`, simple `Keras` API | Legacy enterprise Google stacks & on-device mobile inference |
| **[JAX / Flax](https://jax.readthedocs.io/)** | Google DeepMind | Ultra-fast XLA compilation (`jit`, `vmap`, `grad`) on TPUs/GPUs | Frontier research, scientific computing & high-speed TPU training |
| **[Hugging Face Transformers](https://huggingface.co/docs/transformers)** | Hugging Face | Pre-trained LLMs, vision & audio models in 3 lines of Python | Rapidly using, fine-tuning & deploying foundation models |
| **[ONNX Runtime](https://onnxruntime.ai/)** | Microsoft / Open | Cross-framework optimized inference format | Deploying a PyTorch/TF model fast in C++/Rust/edge |

---

## 5. Plain-English Analogies: Attention & Generative Models

- **What is Self-Attention (Transformers)?**  
  Imagine reading: *"The animal didn't cross the street because **it** was too tired."*  
  To understand **`it`**, your brain shines a **spotlight** backward onto **`animal`** (65%) instead of `street` (15%). **Temperature (`τ`)** is just the spotlight's focus dial: low `τ` = tight laser beam on 1 word; high `τ` = broad lamp spreading weight evenly.
- **What are Generative Models (Creating New Data Instead of Labels)?**
  - **GAN (Art Forger vs Detective):** One network tries to paint realistic fakes; another tries to catch them. They improve each other!
  - **VAE (Smart Zipper & Sketchpad):** Squeezes a photo into a smooth summary code `(mean, spread)`, then unzips slightly varied brand-new photos.
  - **Normalizing Flow (Reversible Sculptor):** Shapes plain bell-curve clay into complex data using **100% reversible** steps (exact probability math!).
  - **Diffusion (Wiping Away TV Static):** Starts from pure random static and cleans a tiny speck of noise step-by-step until a crisp image appears.
