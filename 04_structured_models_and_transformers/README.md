# 04 · Structured Distributions, Transformers, Attention & Multimodal LLMs (Ch. 11–12)

---

## Chapter 11 · Structured Distributions (Graphical Models)

- **Directed Graphs (Bayesian Networks):** Factorize joint distributions compactly: $p(x_1, \dots, x_K) = \prod_k p(x_k \mid \text{pa}_k)$.
- **Conditional Independence & D-Separation:** Chain (`A → B → C`), Fork (`A ← B → C`), and Collider (`A → B ← C`, **"Explaining Away"**!).
- **Naive Bayes & Markov Blankets:** The minimal neighborhood (parents, children, co-parents) that shields a node from the rest of the graph.
- **Sequence Models:** Markov chains & Hidden Markov Models (HMMs) motivate learned hidden states.

---

## Chapter 12 · Transformers, Attention & Large Language Models

```mermaid
flowchart LR
  TOK["Tokenization & Embeddings\n+ Positional Encoding"] --> QKV["Q, K, V Projections"]
  QKV --> ATT["Scaled Dot-Product Attention\nsoftmax(Q Kᵀ / √d_k) V"]
  ATT --> MHA["Multi-Head Attention\n+ Residual & LayerNorm"]
  MHA --> FFN["Feed-Forward MLP\n+ Next-Token Head"]
```

### Scaled Dot-Product Self-Attention

$$\text{Attention}(Q, K, V) = \text{softmax}\!\left(\frac{Q K^\top}{\sqrt{d_k}}\right) V$$

- **Why divide by $\sqrt{d_k}$?** Keeps dot-product variance near `1` so `softmax` does not saturate into flat vanishing gradients.
- **Complexity:** $O(N^2 d)$ in sequence length $N$ (quadratic memory/compute motivator for FlashAttention & sparse/linear attention).
- **3 Transformer Families:**
  - **Encoder-Only (`BERT`):** Bidirectional masked language modeling → classification, embeddings, RAG retrieval.
  - **Decoder-Only (`GPT`, `Gemini`, `Llama`):** Causal masked autoregressive generation → LLMs & reasoning.
  - **Encoder–Decoder (`T5`):** Sequence-to-sequence translation & summarization.
- **Decoding / Sampling:** Greedy, **Temperature**, Top-$k$, Top-$p$ (nucleus).
- **Multimodal Transformers:** **Vision Transformers (`ViT`)** split images into patch tokens; Audio/TTS tokenizers; Vision-Language (`CLIP` contrastive alignment).
