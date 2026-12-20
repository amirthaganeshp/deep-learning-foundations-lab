from __future__ import annotations

import numpy as np
import pytest

from dl_primitives import (
    compute_iou,
    conv2d_valid,
    gelu,
    kl_divergence,
    relu,
    scaled_dot_product_attention,
    sigmoid,
    softmax,
    two_layer_mlp_loss_and_grads,
)


def test_activations_and_kl_divergence():
    assert np.allclose(sigmoid(np.array([0.0])), [0.5])
    assert np.allclose(relu(np.array([-2.0, 0.0, 3.0])), [0.0, 0.0, 3.0])
    assert float(gelu(np.array([0.0]))[0]) == pytest.approx(0.0, abs=1e-7)
    probs = softmax(np.array([1000.0, 1001.0, 1002.0]))
    assert np.sum(probs) == pytest.approx(1.0)
    assert kl_divergence(probs, probs) == pytest.approx(0.0, abs=1e-10)
    assert kl_divergence(np.array([0.9, 0.1]), np.array([0.5, 0.5])) > 0.0


def test_scaled_dot_product_attention_properties():
    rng = np.random.default_rng(0)
    q = rng.normal(size=(5, 4))
    out, weights = scaled_dot_product_attention(q, q, q)
    assert out.shape == (5, 4)
    assert weights.shape == (5, 5)
    assert np.allclose(weights.sum(axis=-1), 1.0)


def test_conv2d_and_iou():
    img = np.ones((4, 4))
    k = np.array([[1.0, -1.0], [1.0, -1.0]])
    fmap = conv2d_valid(img, k)
    assert fmap.shape == (3, 3)
    assert np.allclose(fmap, 0.0)
    assert compute_iou((0, 0, 2, 2), (1, 1, 3, 3)) == pytest.approx(1.0 / 7.0)
    assert compute_iou((0, 0, 1, 1), (2, 2, 3, 3)) == 0.0


def test_mlp_backprop_matches_finite_differences():
    rng = np.random.default_rng(42)
    x = rng.normal(size=(4, 3))
    y = rng.normal(size=(4, 1))
    w1 = rng.normal(size=(3, 5))
    b1 = rng.normal(size=(5,))
    w2 = rng.normal(size=(5, 1))
    b2 = rng.normal(size=(1,))

    _, grads = two_layer_mlp_loss_and_grads(x, y, w1, b1, w2, b2)

    eps = 1e-6
    for r in range(w1.shape[0]):
        for c in range(w1.shape[1]):
            w1_p = w1.copy()
            w1_m = w1.copy()
            w1_p[r, c] += eps
            w1_m[r, c] -= eps
            lp, _ = two_layer_mlp_loss_and_grads(x, y, w1_p, b1, w2, b2)
            lm, _ = two_layer_mlp_loss_and_grads(x, y, w1_m, b1, w2, b2)
            num_grad = (lp - lm) / (2 * eps)
            assert grads["w1"][r, c] == pytest.approx(num_grad, abs=1e-6)
