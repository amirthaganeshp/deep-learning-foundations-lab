"""Pure-NumPy deep learning primitives: activations, backprop, attention, conv2d, and IoU."""

from __future__ import annotations

import math

import numpy as np


def sigmoid(x: np.ndarray) -> np.ndarray:
    """Numerically stable sigmoid activation."""
    clipped = np.clip(x, -500.0, 500.0)
    return 1.0 / (1.0 + np.exp(-clipped))


def relu(x: np.ndarray) -> np.ndarray:
    """Rectified Linear Unit."""
    return np.maximum(0.0, x)


def gelu(x: np.ndarray) -> np.ndarray:
    """Approximate Gaussian Error Linear Unit (used in Transformers/GPT/BERT)."""
    return 0.5 * x * (1.0 + np.tanh(math.sqrt(2.0 / math.pi) * (x + 0.044715 * x**3)))


def softmax(logits: np.ndarray, axis: int = -1) -> np.ndarray:
    """Numerically stable softmax."""
    shifted = logits - np.max(logits, axis=axis, keepdims=True)
    exps = np.exp(shifted)
    return exps / np.sum(exps, axis=axis, keepdims=True)


def kl_divergence(p: np.ndarray, q: np.ndarray, eps: float = 1e-12) -> float:
    """Compute discrete KL divergence D_KL(p || q) >= 0."""
    p_s = np.clip(p, eps, 1.0)
    q_s = np.clip(q, eps, 1.0)
    return float(np.sum(p_s * np.log(p_s / q_s)))


def scaled_dot_product_attention(
    q: np.ndarray, k: np.ndarray, v: np.ndarray
) -> tuple[np.ndarray, np.ndarray]:
    """Compute Attention(Q, K, V) = softmax(Q @ K.T / sqrt(d_k)) @ V."""
    d_k = q.shape[-1]
    scores = (q @ k.T) / math.sqrt(d_k)
    weights = softmax(scores, axis=-1)
    return weights @ v, weights


def conv2d_valid(image: np.ndarray, kernel: np.ndarray) -> np.ndarray:
    """Valid 2D cross-correlation (stride=1, no padding) as in CNN feature maps."""
    h, w = image.shape
    kh, kw = kernel.shape
    out = np.zeros((h - kh + 1, w - kw + 1), dtype=np.float64)
    for r in range(out.shape[0]):
        for c in range(out.shape[1]):
            out[r, c] = np.sum(image[r : r + kh, c : c + kw] * kernel)
    return out


def compute_iou(
    box_a: tuple[float, float, float, float],
    box_b: tuple[float, float, float, float],
) -> float:
    """Compute Intersection-over-Union for two boxes (x1, y1, x2, y2)."""
    ax1, ay1, ax2, ay2 = box_a
    bx1, by1, bx2, by2 = box_b
    ix1, iy1 = max(ax1, bx1), max(ay1, by1)
    ix2, iy2 = min(ax2, bx2), min(ay2, by2)
    inter = max(0.0, ix2 - ix1) * max(0.0, iy2 - iy1)
    area_a = max(0.0, ax2 - ax1) * max(0.0, ay2 - ay1)
    area_b = max(0.0, bx2 - bx1) * max(0.0, by2 - by1)
    union = area_a + area_b - inter
    return inter / union if union > 0 else 0.0


def two_layer_mlp_loss_and_grads(
    x: np.ndarray,
    y: np.ndarray,
    w1: np.ndarray,
    b1: np.ndarray,
    w2: np.ndarray,
    b2: np.ndarray,
) -> tuple[float, dict[str, np.ndarray]]:
    """Forward + reverse-mode backprop for a 2-layer tanh MLP with MSE loss."""
    z1 = x @ w1 + b1
    a1 = np.tanh(z1)
    pred = a1 @ w2 + b2
    diff = pred - y
    n = x.shape[0]
    loss = float(np.mean(diff**2))

    # Reverse-mode chain rule
    d_pred = (2.0 / diff.size) * diff
    d_w2 = a1.T @ d_pred
    d_b2 = np.sum(d_pred, axis=0)
    d_a1 = d_pred @ w2.T
    d_z1 = d_a1 * (1.0 - a1**2)
    d_w1 = x.T @ d_z1
    d_b1 = np.sum(d_z1, axis=0)
    _ = n
    return loss, {"w1": d_w1, "b1": d_b1, "w2": d_w2, "b2": d_b2}


if __name__ == "__main__":
    rng = np.random.default_rng(7)
    q = rng.normal(size=(4, 3))
    out, attn = scaled_dot_product_attention(q, q, q)
    print("Attention weights row sums:", np.round(attn.sum(axis=-1), 6))
    print("IoU example:", round(compute_iou((0, 0, 2, 2), (1, 1, 3, 3)), 4))
