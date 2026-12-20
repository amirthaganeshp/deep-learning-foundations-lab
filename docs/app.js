const t = document.getElementById('themeToggle');
if (t) {
  t.addEventListener('click', () => {
    const c = document.documentElement.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', c);
    try { localStorage.setItem('theme', c); } catch (e) {}
  });
}

// --- 0. Complete 20-Chapter Roadmap ---
let mapId = 'p1';
const MAPS = [
  { id: 'p1', lbl: 'Ch 1–5: Foundations', cards: [
    ['Ch 1 · DL Revolution', 'Medical, AlphaFold, Images, LLMs; overfitting, regularization & history.'],
    ['Ch 2 · Probabilities & Info Theory', 'Bayes, MLE bias, Entropy H(p), KL Divergence & Mutual Information.'],
    ['Ch 3–5 · Dist & Single-Layer', 'Gaussian/GMM, Exp Family, Bias-Variance, ROC, Logistic & Canonical Link.'],
    ['App A–C · Math Toolkit', 'Matrix identities, Eigenvectors, Jacobians & Lagrange Multipliers.'],
  ]},
  { id: 'p2', lbl: 'Ch 6–9: Deep Nets & Backprop', cards: [
    ['Ch 6 · Deep Neural Networks', 'Universal Approx, Activations, Transfer/Contrastive Learning & MDNs.'],
    ['Ch 7 · Gradient Descent', 'SGD, Momentum, RMSProp, Adam, Cosine LR, BatchNorm vs LayerNorm.'],
    ['Ch 8 · Backpropagation', 'Chain rule, Jacobian/Hessian, Forward vs Reverse-Mode Autodiff.'],
    ['Ch 9 · Regularization', 'Inductive Bias, Weight Decay, Double Descent, ResNet Skips & Dropout.'],
  ]},
  { id: 'p3', lbl: 'Ch 10 & 13: CNNs & GNNs', cards: [
    ['Ch 10 · ConvNets (Vision)', '3×3 kernels, padding/stride/pooling, VGG/ResNet/U-Net, Saliency & Attacks.'],
    ['Ch 10 · Detection & Seg', 'Bounding boxes, IoU, Non-Max Suppression, Faster R-CNN & Style Transfer.'],
    ['Ch 13 · Graph Neural Nets', 'Adjacency matrix, Message Passing, Permutation Equivariance, GCN & GAT.'],
    ['Ch 13 · GNN Pitfall', 'Over-smoothing when stacking too many message-passing layers.'],
  ]},
  { id: 'p4', lbl: 'Ch 11–12: Transformers', cards: [
    ['Ch 11 · Graphical Models', 'Bayesian DAGs, Explaining Away, D-Separation, Markov Blanket & HMMs.'],
    ['Ch 12 · Self-Attention', 'Q/K/V scaled dot-product, Multi-Head Attention & Positional Encoding.'],
    ['Ch 12 · LLM Families', 'BERT (Encoder), GPT/Gemini (Decoder), T5 (Seq2Seq), Temp/Top-p sampling.'],
    ['Ch 12 · Multimodal', 'Vision Transformers (ViT), Audio/TTS & CLIP Vision-Language.'],
  ]},
  { id: 'p5', lbl: 'Ch 14–16: Sampling & Latent', cards: [
    ['Ch 14 · Sampling & MCMC', 'Rejection, Importance, Metropolis-Hastings, Gibbs & Langevin Dynamics.'],
    ['Ch 15 · Discrete Latent', 'K-Means, Gaussian Mixtures (GMM), EM Algorithm & ELBO.'],
    ['Ch 16 · Continuous Latent', 'PCA, Data Whitening, PPCA, Factor Analysis, ICA & Kalman Filters.'],
  ]},
  { id: 'p6', lbl: 'Ch 17–20: Generative & GCP', cards: [
    ['Ch 17 · GANs', 'Minimax adversarial game, mode collapse & CycleGAN translation.'],
    ['Ch 18 · Normalizing Flows', 'Exact likelihood invertible Coupling, Autoregressive & Neural ODEs.'],
    ['Ch 19 · Autoencoders & VAEs', 'Sparse, Denoising, MAE & VAE Reparameterization Trick maximizing ELBO.'],
    ['Ch 20 · Diffusion Models', 'Forward noise, reverse denoiser, Score Matching, SDEs & CFG.'],
  ]},
];
function renderMap() {
  document.getElementById('mapTabs').innerHTML = MAPS.map((m) => `<button type="button" class="seg-btn ${m.id === mapId ? 'active' : ''}" data-id="${m.id}">${m.lbl}</button>`).join('');
  document.getElementById('mapTabs').querySelectorAll('.seg-btn').forEach((b) => b.addEventListener('click', () => { mapId = b.dataset.id; renderMap(); }));
  const cur = MAPS.find((m) => m.id === mapId);
  document.getElementById('mapCards').innerHTML = cur.cards.map(([k, v]) => `<div class="card"><strong>${k}</strong><span>${v}</span></div>`).join('');
}

// --- 1. Activation Functions & Derivatives ---
let actId = 'relu';
const ACTS = {
  relu: { lbl: 'ReLU', f: (x) => Math.max(0, x), df: (x) => (x > 0 ? 1 : 0), note: 'Fast, non-saturating for x>0. Zero slope for x<0 can cause "dead neurons".' },
  lrelu: { lbl: 'Leaky ReLU', f: (x) => (x > 0 ? x : 0.1 * x), df: (x) => (x > 0 ? 1 : 0.1), note: 'Adds small 0.1 negative slope to prevent dead ReLU neurons.' },
  sigmoid: { lbl: 'Sigmoid', f: (x) => 1 / (1 + Math.exp(-x)), df: (x) => { const s = 1 / (1 + Math.exp(-x)); return s * (1 - s); }, note: 'Outputs (0,1) probabilities. Max slope = 0.25 → severe vanishing gradients!' },
  tanh: { lbl: 'Tanh', f: (x) => Math.tanh(x), df: (x) => 1 - Math.tanh(x) ** 2, note: 'Zero-centered (−1,1), still saturates at extremes.' },
  gelu: { lbl: 'GELU', f: (x) => 0.5 * x * (1 + Math.tanh(Math.sqrt(2 / Math.PI) * (x + 0.044715 * x ** 3))), df: (x) => { const e = 1e-3; return (ACTS.gelu.f(x + e) - ACTS.gelu.f(x - e)) / (2 * e); }, note: 'Smooth modern default in Transformers (BERT, GPT, Gemini).' },
};
function renderAct() {
  document.getElementById('actTabs').innerHTML = Object.entries(ACTS).map(([id, a]) => `<button type="button" class="seg-btn ${id === actId ? 'active' : ''}" data-id="${id}">${a.lbl}</button>`).join('');
  document.getElementById('actTabs').querySelectorAll('.seg-btn').forEach((b) => b.addEventListener('click', () => { actId = b.dataset.id; renderAct(); }));
  const a = ACTS[actId];
  const mapX = (x) => 30 + ((x + 4) / 8) * 340;
  const mapY = (y) => 95 - y * 24;
  let ptsF = [], ptsD = [];
  for (let i = -40; i <= 40; i++) {
    const x = i / 10;
    ptsF.push(`${mapX(x).toFixed(1)},${Math.max(12, Math.min(164, mapY(a.f(x)))).toFixed(1)}`);
    ptsD.push(`${mapX(x).toFixed(1)},${Math.max(12, Math.min(164, mapY(a.df(x)))).toFixed(1)}`);
  }
  document.getElementById('actSvg').innerHTML = `<svg viewBox="0 0 390 175"><line x1="30" y1="95" x2="370" y2="95" stroke="var(--border)"/><line x1="200" y1="12" x2="200" y2="164" stroke="var(--border)"/><polyline points="${ptsF.join(' ')}" fill="none" stroke="#38bdf8" stroke-width="2.5"/><polyline points="${ptsD.join(' ')}" fill="none" stroke="#fb923c" stroke-width="2" stroke-dasharray="4,3"/><text x="14" y="18" fill="#38bdf8" font-size="10.5" font-weight="700">— f(x): ${a.lbl}</text><text x="130" y="18" fill="#fb923c" font-size="10.5" font-weight="700">-- f'(x): Gradient</text></svg>`;
  document.getElementById('actMeta').textContent = a.note;
}

// --- 2. Transformer Self-Attention Heatmap ---
const TOKENS = ['The', 'cat', 'sat', 'on', 'the', 'mat'];
const RAW_SCORES = [
  [1.2, 1.5, 0.3, 0.2, 0.4, 0.2],
  [0.6, 2.4, 1.8, 0.3, 0.2, 0.9],
  [0.3, 2.1, 1.6, 1.1, 0.3, 1.4],
  [0.2, 0.5, 1.3, 1.0, 0.8, 2.2],
  [0.5, 0.2, 0.2, 0.7, 1.1, 2.5],
  [0.2, 1.2, 1.4, 1.1, 0.9, 2.1],
];
function softmaxRow(arr, tau) {
  const scaled = arr.map((v) => v / tau);
  const mx = Math.max(...scaled);
  const ex = scaled.map((v) => Math.exp(v - mx));
  const sum = ex.reduce((a, b) => a + b, 0);
  return ex.map((v) => v / sum);
}
function renderAttn() {
  const tau = Number(document.getElementById('attnTemp').value);
  document.getElementById('attnTempVal').textContent = tau.toFixed(1);
  let cells = '';
  TOKENS.forEach((tok, r) => {
    const w = softmaxRow(RAW_SCORES[r], tau);
    cells += `<text x="42" y="${39 + r * 24}" text-anchor="end" fill="var(--muted)" font-size="10">${tok}</text>`;
    w.forEach((p, c) => {
      cells += `<rect x="${48 + c * 52}" y="${24 + r * 24}" width="48" height="21" rx="3" fill="#38bdf8" opacity="${Math.max(0.1, p).toFixed(2)}"/><text x="${72 + c * 52}" y="${38 + r * 24}" text-anchor="middle" fill="${p > 0.38 ? '#0f172a' : 'var(--text)'}" font-size="9.5" font-weight="700">${(p * 100).toFixed(0)}%</text>`;
    });
  });
  const colHdr = TOKENS.map((t2, c) => `<text x="${72 + c * 52}" y="16" text-anchor="middle" fill="var(--muted)" font-size="10">${t2}</text>`).join('');
  document.getElementById('attnSvg').innerHTML = `<svg viewBox="0 0 380 175">${colHdr}${cells}</svg>`;
  document.getElementById('attnMeta').textContent = tau < 0.8 ? 'Low τ sharpens focus onto the strongest key token (greedy-like).' : tau > 1.5 ? 'High τ flattens attention weights uniformly across context.' : 'Balanced τ = 1.0 mirrors standard scaled dot-product attention.';
}
document.getElementById('attnTemp').addEventListener('input', renderAttn);

// --- 3. CNN 2D Convolution & IoU Visualizer ---
const IMG = [
  [0, 0, 1, 1, 1],
  [0, 0, 1, 1, 1],
  [0, 0, 1, 1, 1],
  [0, 0, 1, 1, 1],
  [0, 0, 1, 1, 1],
];
const KERNELS = {
  vert: { lbl: 'Vertical Edge', k: [[-1, 0, 1], [-1, 0, 1], [-1, 0, 1]] },
  horiz: { lbl: 'Horizontal Edge', k: [[-1, -1, -1], [0, 0, 0], [1, 1, 1]] },
  sharp: { lbl: 'Sharpen', k: [[0, -1, 0], [-1, 5, -1], [0, -1, 0]] },
  blur: { lbl: 'Box Blur', k: [[1, 1, 1], [1, 1, 1], [1, 1, 1]] },
};
let kernId = 'vert';
function renderCnn() {
  document.getElementById('cnnTabs').innerHTML = Object.entries(KERNELS).map(([id, k]) => `<button type="button" class="seg-btn ${id === kernId ? 'active' : ''}" data-id="${id}">${k.lbl}</button>`).join('');
  document.getElementById('cnnTabs').querySelectorAll('.seg-btn').forEach((b) => b.addEventListener('click', () => { kernId = b.dataset.id; renderCnn(); }));
  const K = KERNELS[kernId].k;
  const imgBoxes = IMG.flatMap((row, r) => row.map((v, c) => `<rect x="${12 + c * 22}" y="${32 + r * 22}" width="20" height="20" rx="2" fill="${v ? '#38bdf8' : 'rgba(148,163,184,0.16)'}"/><text x="${22 + c * 22}" y="${46 + r * 22}" text-anchor="middle" fill="${v ? '#0f172a' : 'var(--muted)'}" font-size="9">${v}</text>`)).join('');
  let fmapBoxes = '';
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 3; c++) {
      let s = 0;
      for (let kr = 0; kr < 3; kr++) for (let kc = 0; kc < 3; kc++) s += IMG[r + kr][c + kc] * K[kr][kc];
      const col = s > 0 ? '#34d399' : s < 0 ? '#fb923c' : 'rgba(148,163,184,0.16)';
      fmapBoxes += `<rect x="${200 + c * 32}" y="${42 + r * 32}" width="30" height="30" rx="4" fill="${col}" opacity="0.88"/><text x="${215 + c * 32}" y="${61 + r * 32}" text-anchor="middle" fill="#0f172a" font-size="11" font-weight="700">${s}</text>`;
    }
  }
  document.getElementById('cnnSvg').innerHTML = `<svg viewBox="0 0 320 155"><text x="12" y="18" fill="var(--muted)" font-size="10.5">5×5 Image (Vertical Step)</text><text x="200" y="18" fill="var(--accent-2)" font-size="10.5" font-weight="700">3×3 Output (${KERNELS[kernId].lbl})</text>${imgBoxes}<text x="155" y="92" fill="var(--muted)" font-size="16">→</text>${fmapBoxes}</svg>`;
}
function renderIou() {
  const dx = Number(document.getElementById('iouShift').value);
  document.getElementById('iouShiftVal').textContent = dx.toFixed(1);
  const interW = Math.max(0, 2.0 - dx);
  const inter = interW * 2.0;
  const union = 4.0 + 4.0 - inter;
  const iou = union > 0 ? inter / union : 0;
  document.getElementById('iouSvg').innerHTML = `<svg viewBox="0 0 320 110"><rect x="60" y="20" width="80" height="72" fill="rgba(56,189,248,0.28)" stroke="#38bdf8" stroke-width="2"/><rect x="${(60 + dx * 40).toFixed(1)}" y="20" width="80" height="72" fill="rgba(251,146,60,0.28)" stroke="#fb923c" stroke-width="2"/><text x="64" y="14" fill="#38bdf8" font-size="10">Ground Truth</text><text x="${(64 + dx * 40).toFixed(1)}" y="106" fill="#fb923c" font-size="10">Predicted Box</text></svg>`;
  document.getElementById('iouMeta').textContent = `IoU = ${iou.toFixed(2)} ${iou >= 0.5 ? '✅ True Positive (≥ 0.5 threshold)' : '❌ Missed / Low Overlap (< 0.5)'}`;
}
document.getElementById('iouShift').addEventListener('input', renderIou);

// --- 4. Generative Models Explorer ---
let genId = 'diffusion';
const GENS = [
  { id: 'gan', lbl: 'GAN (Ch. 17)', svg: () => `<svg viewBox="0 0 380 120"><rect x="14" y="34" width="90" height="50" rx="6" fill="rgba(56,189,248,0.16)" stroke="#38bdf8"/><text x="59" y="63" text-anchor="middle" fill="#38bdf8" font-size="11" font-weight="700">z → Generator</text><rect x="145" y="34" width="90" height="50" rx="6" fill="rgba(251,146,60,0.16)" stroke="#fb923c"/><text x="190" y="63" text-anchor="middle" fill="#fb923c" font-size="11" font-weight="700">Discriminator</text><rect x="276" y="34" width="90" height="50" rx="6" fill="rgba(52,211,153,0.16)" stroke="#34d399"/><text x="321" y="63" text-anchor="middle" fill="#34d399" font-size="11" font-weight="700">Real / Fake</text></svg>`, cards: [['Objective', 'Minimax game: G fools D while D spots fake vs real samples.'], ['Trade-off', 'Sharp 1-step synthesis, but prone to mode collapse & instability.']] },
  { id: 'flow', lbl: 'Flow (Ch. 18)', svg: () => `<svg viewBox="0 0 380 120"><rect x="14" y="34" width="84" height="50" rx="6" fill="rgba(56,189,248,0.16)" stroke="#38bdf8"/><text x="56" y="63" text-anchor="middle" fill="#38bdf8" font-size="11" font-weight="700">x (Data)</text><rect x="134" y="34" width="112" height="50" rx="6" fill="rgba(167,139,250,0.16)" stroke="#a78bfa"/><text x="190" y="63" text-anchor="middle" fill="#a78bfa" font-size="11" font-weight="700">Invertible f ↔ f⁻¹</text><rect x="282" y="34" width="84" height="50" rx="6" fill="rgba(52,211,153,0.16)" stroke="#34d399"/><text x="324" y="63" text-anchor="middle" fill="#34d399" font-size="11" font-weight="700">z ~ N(0, I)</text></svg>`, cards: [['Objective', 'Exact log-likelihood via change-of-variables Jacobian determinant.'], ['Trade-off', 'Exact density evaluation, strict invertibility layer constraints.']] },
  { id: 'vae', lbl: 'VAE (Ch. 19)', svg: () => `<svg viewBox="0 0 380 120"><rect x="14" y="34" width="84" height="50" rx="6" fill="rgba(56,189,248,0.16)" stroke="#38bdf8"/><text x="56" y="63" text-anchor="middle" fill="#38bdf8" font-size="11" font-weight="700">Encoder q(z|x)</text><rect x="134" y="34" width="112" height="50" rx="6" fill="rgba(251,146,60,0.16)" stroke="#fb923c"/><text x="190" y="63" text-anchor="middle" fill="#fb923c" font-size="10.5" font-weight="700">z = μ + σ ⊙ ε</text><rect x="282" y="34" width="84" height="50" rx="6" fill="rgba(52,211,153,0.16)" stroke="#34d399"/><text x="324" y="63" text-anchor="middle" fill="#34d399" font-size="11" font-weight="700">Decoder p(x|z)</text></svg>`, cards: [['Objective', 'Maximize ELBO = Reconstruction − KL(q(z|x) ∥ p(z)).'], ['Trade-off', 'Smooth structured latent space; slightly softer image outputs.']] },
  { id: 'diffusion', lbl: 'Diffusion (Ch. 20)', svg: () => `<svg viewBox="0 0 380 120"><rect x="14" y="34" width="84" height="50" rx="6" fill="rgba(52,211,153,0.16)" stroke="#34d399"/><text x="56" y="63" text-anchor="middle" fill="#34d399" font-size="11" font-weight="700">Clean x₀</text><rect x="134" y="34" width="112" height="50" rx="6" fill="rgba(167,139,250,0.16)" stroke="#a78bfa"/><text x="190" y="63" text-anchor="middle" fill="#a78bfa" font-size="10.5" font-weight="700">Denoise εθ(xₜ, t)</text><rect x="282" y="34" width="84" height="50" rx="6" fill="rgba(251,146,60,0.16)" stroke="#fb923c"/><text x="324" y="63" text-anchor="middle" fill="#fb923c" font-size="11" font-weight="700">Noise xₜ</text></svg>`, cards: [['Objective', 'Predict added Gaussian noise / Score ∇ log p(x) + CFG guidance.'], ['Trade-off', 'Top image/video fidelity & diversity; multi-step sampling slower.']] },
];
function renderGen() {
  document.getElementById('genTabs').innerHTML = GENS.map((g) => `<button type="button" class="seg-btn ${g.id === genId ? 'active' : ''}" data-id="${g.id}">${g.lbl}</button>`).join('');
  document.getElementById('genTabs').querySelectorAll('.seg-btn').forEach((b) => b.addEventListener('click', () => { genId = b.dataset.id; renderGen(); }));
  const cur = GENS.find((g) => g.id === genId);
  document.getElementById('genSvg').innerHTML = cur.svg();
  document.getElementById('genCards').innerHTML = cur.cards.map(([k, v]) => `<div class="card"><strong>${k}</strong><span>${v}</span></div>`).join('');
}

// --- 5. Modules & gcp-ml-hands-on Bridge ---
const TREE = 'https://github.com/amirthaganeshp/deep-learning-foundations-lab/tree/main';
const GCP = 'https://github.com/amirthaganeshp/gcp-ml-hands-on/tree/main';
const MODS = [
  ['01_foundations_probability_and_info_theory', 'Ch. 1–5 & App. A–C: Bayes, Entropy, KL, Regression & ROC', `${TREE}/01_foundations_probability_and_info_theory`],
  ['02_deep_networks_optimization_and_backprop', 'Ch. 6–9: Deep Nets, Adam, LayerNorm, Backprop & ResNet', `${TREE}/02_deep_networks_optimization_and_backprop`],
  ['03_cnns_vision_and_gnns', 'Ch. 10 & 13: Convolutions, U-Net, IoU/NMS & GCN/GAT', `${TREE}/03_cnns_vision_and_gnns`],
  ['04_structured_models_and_transformers', 'Ch. 11–12: D-Sep, Scaled Self-Attention, BERT/GPT/T5 & ViT', `${TREE}/04_structured_models_and_transformers`],
  ['05_sampling_and_latent_variables', 'Ch. 14–16: MCMC, Gibbs, Langevin, EM/ELBO, PCA/ICA', `${TREE}/05_sampling_and_latent_variables`],
  ['06_generative_models_and_gcp_bridge', 'Ch. 17–20: GAN, Flow, VAE & Diffusion + Cloud Bridge', `${TREE}/06_generative_models_and_gcp_bridge`],
  ['gcp-ml-hands-on / 04_frameworks ↗', 'Same CNN implemented in TensorFlow, PyTorch & JAX', `${GCP}/04_frameworks`],
  ['gcp-ml-hands-on / 05_gcp & 06_pipelines ↗', 'Vertex AI Training Jobs & KFP v2 Pipelines', `${GCP}/05_gcp`],
];
document.getElementById('modGrid').innerHTML = MODS.map(([n, d, url]) => `<a class="card" href="${url}" target="_blank" rel="noopener"><strong>${n.includes('↗') ? n : `${n} ↗`}</strong><span>${d}</span></a>`).join('');

renderMap();
renderAct();
renderAttn();
renderCnn();
renderIou();
renderGen();
