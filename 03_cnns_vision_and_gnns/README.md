# 03 · Convolutional Neural Networks (CNNs) & Graph Neural Networks (GNNs) (Ch. 10 & 13)

Spatial structure (**grids/images**) and relational structure (**arbitrary graphs/molecules/social networks**) share one unifying idea: **local equivariant message passing with weight sharing**.

---

## Chapter 10 · Convolutional Networks (Computer Vision)

- **Convolutional Filters:** Small learnable kernels (`3×3`) slide across images capturing edges → textures → parts → objects (**translation equivariance** + massive parameter savings vs dense layers).
- **Geometry Controls:** **Padding** (`same`/`valid`), **Strides** (downsampling), **Pooling** (Max/Avg invariance).
- **Classic Vision Architectures:** `LeNet` → `AlexNet` → `VGG` → **`ResNet`** (skip connections) → **`U-Net`** (encoder-decoder skip connections for pixel-level segmentation).
- **Interpretation & Robustness:** Filter visualization, **Saliency Maps**, **Adversarial Attacks** (tiny invisible perturbations flipping predictions!).
- **Object Detection & Segmentation:** Bounding boxes, **IoU (Intersection over Union)**, Sliding windows, Multi-scale feature pyramids, **Non-Max Suppression (NMS)**, Faster R-CNN, Up-sampling, FCN, Style Transfer.

---

## Chapter 13 · Graph Neural Networks (GNNs & Geometric Deep Learning)

Images are regular 2D grids; real-world data (**molecules, fraud rings, traffic, citation webs**) forms irregular graphs $G = (V, E)$:

```mermaid
flowchart LR
  N["Neighbors u ∈ N(v)"] --> AGG["Aggregate (Permutation-Invariant)\nSum · Mean · Max · Attention"]
  AGG --> UPD["Update Node Embedding h_v\n(GCN · GraphSAGE · GAT)"]
  UPD --> TASK["Task Head\nNode · Edge · Graph Classification"]
```

- **Permutation Equivariance:** Reordering adjacency matrix rows produces the exact same reordered embeddings.
- **Core Architectures:** **GCN** (normalized neighbor averaging), **GAT** (Graph Attention weighting neighbors dynamically).
- **Classic Pitfall — Over-smoothing:** Stacking too many GNN layers causes all node embeddings in a connected component to collapse to the same average vector!
