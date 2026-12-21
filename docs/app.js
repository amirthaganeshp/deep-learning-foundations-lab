const t = document.getElementById('themeToggle');
if (t) {
  t.addEventListener('click', () => {
    const c = document.documentElement.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', c);
    try { localStorage.setItem('theme', c); } catch (e) {}
  });
}

// --- 0. Core Building Blocks (What, Why & Subtypes) ---
document.getElementById('coreLoopSvg').innerHTML = `
<svg viewBox="0 0 760 135">
  <rect x="14" y="24" width="112" height="58" rx="8" fill="rgba(56,189,248,0.16)" stroke="#38bdf8"/><text x="70" y="48" text-anchor="middle" fill="#38bdf8" font-size="11.5" font-weight="700">1. Inputs (x₁, x₂)</text><text x="70" y="66" text-anchor="middle" fill="var(--muted)" font-size="9.5">Features / Pixels</text>
  <line x1="126" y1="53" x2="156" y2="53" stroke="#38bdf8" stroke-width="2.5"/>
  <rect x="156" y="24" width="134" height="58" rx="8" fill="rgba(52,211,153,0.16)" stroke="#34d399"/><text x="223" y="48" text-anchor="middle" fill="#34d399" font-size="11.5" font-weight="700">2. Weights &amp; Bias</text><text x="223" y="66" text-anchor="middle" fill="var(--muted)" font-size="9.5">z = w₁x₁ + w₂x₂ + b</text>
  <line x1="290" y1="53" x2="320" y2="53" stroke="#34d399" stroke-width="2.5"/>
  <rect x="320" y="24" width="128" height="58" rx="8" fill="rgba(167,139,250,0.16)" stroke="#a78bfa"/><text x="384" y="48" text-anchor="middle" fill="#a78bfa" font-size="11.5" font-weight="700">3. Activation f(z)</text><text x="384" y="66" text-anchor="middle" fill="var(--muted)" font-size="9.5">ReLU / Sigmoid / Softmax</text>
  <line x1="448" y1="53" x2="478" y2="53" stroke="#a78bfa" stroke-width="2.5"/>
  <rect x="478" y="24" width="112" height="58" rx="8" fill="rgba(56,189,248,0.16)" stroke="#38bdf8"/><text x="534" y="48" text-anchor="middle" fill="#38bdf8" font-size="11.5" font-weight="700">4. Output ŷ</text><text x="534" y="66" text-anchor="middle" fill="var(--muted)" font-size="9.5">Forward Prediction</text>
  <line x1="590" y1="53" x2="620" y2="53" stroke="#fb923c" stroke-width="2.5"/>
  <rect x="620" y="24" width="126" height="58" rx="8" fill="rgba(251,146,60,0.16)" stroke="#fb923c"/><text x="683" y="48" text-anchor="middle" fill="#fb923c" font-size="11.5" font-weight="700">5. Loss(ŷ, y)</text><text x="683" y="66" text-anchor="middle" fill="var(--muted)" font-size="9.5">MSE / Cross-Entropy</text>
  <path d="M683,82 L683,112 L223,112 L223,82" fill="none" stroke="#fb923c" stroke-width="2.2" stroke-dasharray="6,4"/>
  <text x="453" y="128" text-anchor="middle" fill="#fb923c" font-size="10.5" font-weight="700">← Backpropagation sends error gradients backward so SGD / Adam nudges w &amp; b lower!</text>
</svg>`;

let coreId = 'nwb';
const CORES = [
  {
    id: 'nwb',
    lbl: '1. Neurons, Weights & Biases',
    what: '<strong>Neuron:</strong> Tiny calculator combining inputs.<br><strong>Weight (w):</strong> Importance multiplier for each input (big = strong vote, 0 = ignore).<br><strong>Bias (b):</strong> Constant shift added to the sum (<code>z = w₁x₁ + w₂x₂ + b</code>).',
    why: 'Without <strong>weights</strong>, the model cannot learn which inputs matter. Without <strong>bias</strong>, every decision line is forced to pass through <code>(0, 0)</code> and cannot shift up or down.',
    subs: ['Input Neuron (raw numbers/pixels)', 'Hidden Neuron (learns internal patterns)', 'Output Neuron (final prediction ŷ)', 'Dense vs Sparse vs Shared weights (CNNs)'],
  },
  {
    id: 'act',
    lbl: '2. Activation Functions',
    what: 'A simple math bend <code>f(z)</code> applied right after the weighted sum before passing the signal to the next layer.',
    why: 'Without nonlinear activations, stacking <strong>100 layers</strong> mathematically collapses into <strong>1 straight line</strong>! Activations let neural nets bend to learn curves, faces, and language.',
    subs: ['Linear — unchanged (Regression output)', 'ReLU — 0 if negative, else x (hidden default)', 'Leaky ReLU / GELU — smooth / no dead neurons', 'Sigmoid — (0,1) binary probability', 'Tanh — (−1,+1) zero-centered (RNNs)', 'Softmax — % across classes summing to 100%'],
  },
  {
    id: 'fwd',
    lbl: '3. Forward Propagation',
    what: 'Raw data enters at the left and flows <strong>layer by layer → right</strong>: multiply by weights, add bias, apply activation, repeat until output <code>ŷ</code>.',
    why: 'This is how the network actually <strong>makes a prediction</strong> — both during training (to measure error) and in production (live inference).',
    subs: ['Single-pass (feedforward / MLP)', 'Spatial pass (CNN sliding filters)', 'Recurrent pass (RNN step-by-step)', 'Parallel self-attention pass (Transformers)'],
  },
  {
    id: 'loss',
    lbl: '4. Loss Functions',
    what: 'A single "wrongness score" comparing prediction <code>ŷ</code> with the true label <code>y</code>. Higher loss = worse guess; 0 = perfect.',
    why: 'Computers cannot improve vaguely — they need one exact number to minimize. Training simply searches for weights that shrink this number.',
    subs: ['MSE — (ŷ−y)², punishes big misses (Regression)', 'MAE — |ŷ−y|, robust to outliers', 'Huber — MSE near 0, MAE for outliers', 'Binary Cross-Entropy — Yes/No (Sigmoid)', 'Categorical Cross-Entropy — Multi-class (Softmax)'],
  },
  {
    id: 'bp',
    lbl: '5. Backprop & Gradient Descent',
    what: '<strong>Backpropagation</strong> walks backward (Chain Rule) to measure each weight’s blame (gradient <code>∂L/∂w</code>). <strong>Gradient Descent</strong> uses that slope to step downhill: <code>w ← w − η·grad</code>.',
    why: 'With millions of weights, guessing randomly takes forever. Gradients tell every single weight <em>which direction</em> shrinks loss right now.',
    subs: ['Batch GD — all rows per step (slow)', 'SGD — 1 random row per step (noisy)', 'Mini-Batch SGD — 32–256 rows (GPU sweet spot)', 'Momentum — bowling-ball velocity', 'RMSProp — scales step by slope size', 'Adam / AdamW — Momentum + RMSProp (top defaults!)'],
  },
];
function renderCore() {
  document.getElementById('coreTabs').innerHTML = CORES.map((c) => `<button type="button" class="seg-btn ${c.id === coreId ? 'active' : ''}" data-id="${c.id}">${c.lbl}</button>`).join('');
  document.getElementById('coreTabs').querySelectorAll('.seg-btn').forEach((b) => b.addEventListener('click', () => { coreId = b.dataset.id; renderCore(); }));
  const cur = CORES.find((c) => c.id === coreId);
  document.getElementById('coreDetail').innerHTML = [
    ['card', 'What It Means (Plain English)', cur.what],
    ['card why-card', 'Why Do We Need It?', cur.why],
    ['card subtype-card', 'Subtypes You Should Know', `<ul class="sub-list">${cur.subs.map((s) => `<li>${s}</li>`).join('')}</ul>`],
  ].map(([cls, h, body]) => `<div class="${cls}"><strong>${h}</strong><span>${body}</span></div>`).join('');
}
document.getElementById('coreCards').innerHTML = [
  ['1. Neurons, Weights & Biases', 'Weights tune importance; bias shifts the line off (0,0).'],
  ['2. Activation Functions', 'Nonlinear bends (ReLU, Sigmoid, Tanh, GELU, Softmax) unlock curves.'],
  ['3. Forward Propagation', 'Left-to-right pass turning inputs into prediction ŷ.'],
  ['4. Loss Functions', 'Wrongness score (MSE, MAE, Huber, BCE, Cross-Entropy).'],
  ['5. Backprop & Optimizers', 'Backward blame + downhill step (SGD, Momentum, RMSProp, Adam/AdamW).'],
  ['6. Generalize, Transfer & Tools', 'Avoid overfitting, reuse pre-trained models & train on GPUs.'],
].map(([k, v]) => `<div class="card"><strong>${k}</strong><span>${v}</span></div>`).join('');

// --- 0B-1. Forward vs Backprop Worked Numeric Example ---
let fbStep = 0;
const FB_STEPS = [
  { id: 0, lbl: '1. Forward Pass', w: '0.5', b: '0.0', z: '1.0', loss: '4.0', grad: '—', dir: 'fwd', note: 'Multiply input x=2.0 by weight w=0.5, add b=0.0 → prediction ŷ = <strong>1.0</strong> (true y = 3.0).' },
  { id: 1, lbl: '2. Compute Loss', w: '0.5', b: '0.0', z: '1.0', loss: '4.0', grad: '∂L/∂ŷ = −4.0', dir: 'loss', note: 'MSE Loss = (1.0 − 3.0)² = <strong>4.0</strong>. We guessed too LOW by 2.0!' },
  { id: 2, lbl: '3. Backprop (Blame)', w: '0.5', b: '0.0', z: '1.0', loss: '4.0', grad: '∂L/∂w=−8, ∂L/∂b=−4', dir: 'bwd', note: 'Chain Rule (for <code>L = (ŷ − y)²</code>, <code>ŷ = w·x + b</code>):<br>• <code>∂L/∂ŷ = 2(ŷ − y) = 2(1 − 3) = −4.0</code><br>• <code>∂L/∂w = (∂L/∂ŷ) · x = −4 × 2.0 = −8.0</code><br>• <code>∂L/∂b = (∂L/∂ŷ) · 1 = −4.0</code><br><em>Negative slope means: nudge w &amp; b UP to lower Loss!</em>' },
  { id: 3, lbl: '4. Update Weights', w: '1.3', b: '0.4', z: '1.0→3.0', loss: '4.0→0.0', grad: 'w←1.3, b←0.4', dir: 'upd', note: '<strong>Gradient Descent Formula:</strong> <code>param_new = param_old − η × gradient</code><br>• <code>w_new = w_old − η·(∂L/∂w) = 0.5 − 0.1(−8.0) = 0.5 + 0.8 = <strong>1.3</strong></code><br>• <code>b_new = b_old − η·(∂L/∂b) = 0.0 − 0.1(−4.0) = 0.0 + 0.4 = <strong>0.4</strong></code><br><em>We subtract (−) to walk downhill; subtracting a negative adds!</em>' },
  { id: 4, lbl: '5. Re-check Forward', w: '1.3', b: '0.4', z: '3.0', loss: '0.0', grad: 'Done!', dir: 'done', note: 'New prediction: <strong>ŷ = (1.3 × 2.0) + 0.4 = 3.0</strong>! Loss dropped from <strong>4.0 → 0.0</strong>!' },
];
function renderFb() {
  document.getElementById('fbTabs').innerHTML = FB_STEPS.map((s) => `<button type="button" class="seg-btn ${s.id === fbStep ? 'active' : ''}" data-id="${s.id}">${s.lbl}</button>`).join('');
  document.getElementById('fbTabs').querySelectorAll('.seg-btn').forEach((b) => b.addEventListener('click', () => { fbStep = Number(b.dataset.id); renderFb(); }));
  const s = FB_STEPS[fbStep];
  const fwdCol = s.dir === 'fwd' || s.dir === 'done' ? '#38bdf8' : 'var(--border)';
  const bwdCol = s.dir === 'bwd' || s.dir === 'upd' ? '#fb923c' : 'var(--border)';
  const lossCol = s.dir === 'loss' ? '#fb923c' : s.dir === 'done' ? '#34d399' : 'var(--border)';
  document.getElementById('fbSvg').innerHTML = `
  <svg viewBox="0 0 420 150">
    <line x1="74" y1="56" x2="150" y2="56" stroke="${fwdCol}" stroke-width="3"/>
    <line x1="234" y1="56" x2="296" y2="56" stroke="${fwdCol}" stroke-width="3"/>
    <circle cx="46" cy="56" r="24" fill="rgba(56,189,248,0.18)" stroke="#38bdf8" stroke-width="2"/><text x="46" y="51" text-anchor="middle" fill="var(--muted)" font-size="9">Input x</text><text x="46" y="65" text-anchor="middle" fill="var(--text)" font-size="11.5" font-weight="700">2.0</text>
    <rect x="150" y="28" width="84" height="56" rx="10" fill="rgba(52,211,153,0.16)" stroke="#34d399" stroke-width="2"/><text x="192" y="48" text-anchor="middle" fill="#34d399" font-size="9.5" font-weight="700">w=${s.w}, b=${s.b}</text><text x="192" y="66" text-anchor="middle" fill="var(--text)" font-size="11" font-weight="700">ŷ = ${s.z}</text>
    <rect x="296" y="28" width="106" height="56" rx="10" fill="rgba(251,146,60,0.14)" stroke="${lossCol}" stroke-width="2.2"/><text x="349" y="48" text-anchor="middle" fill="#fb923c" font-size="9.5" font-weight="700">True y = 3.0</text><text x="349" y="66" text-anchor="middle" fill="var(--text)" font-size="11" font-weight="700">Loss = ${s.loss}</text>
    <path d="M349,84 L349,116 L192,116 L192,86" fill="none" stroke="${bwdCol}" stroke-width="2.5" stroke-dasharray="5,4"/>
    <text x="270" y="133" text-anchor="middle" fill="${s.dir === 'bwd' || s.dir === 'upd' ? '#fb923c' : 'var(--muted)'}" font-size="10" font-weight="700">${s.dir === 'bwd' || s.dir === 'upd' ? '← Backward: ' + s.grad : 'Forward Pass: left → right'}</text>
  </svg>`;
  document.getElementById('fbCards').innerHTML = `<div class="card why-card"><strong>${s.lbl}</strong><span>${s.note}</span></div>`;
}

// --- 0B-2. Live Gradient Descent Bowl & Optimizer Subtypes ---
let gdOpt = 'sgd';
let gdHistory = [0.2];
let gdV = 0;
let gdM = 0;
let gdS = 0;
let gdStepNum = 0;
const GD_OPTS = {
  sgd: { lbl: 'SGD', desc: 'Simple step directly opposite the slope: <code>w ← w − η · grad</code>. Too large η bounces!' },
  momentum: { lbl: 'Momentum', desc: 'Adds bowling-ball memory (<code>β=0.7</code>) so steps roll smoothly down the bowl.' },
  rmsprop: { lbl: 'RMSProp', desc: 'Divides step by running slope size so steep walls shrink and flat floors speed up.' },
  adam: { lbl: 'Adam', desc: '<strong>Momentum + RMSProp combined!</strong> Most popular default optimizer in Deep Learning.' },
};
function gdLoss(w) { return (w - 3) ** 2; }
function gdGrad(w) { return 2 * (w - 3); }
function gdReset() { gdHistory = [0.2]; gdV = 0; gdM = 0; gdS = 0; gdStepNum = 0; renderGd(); }
function gdTakeStep() {
  const eta = Number(document.getElementById('gdLr').value);
  const w = gdHistory[gdHistory.length - 1];
  const g = gdGrad(w);
  gdStepNum += 1;
  let nw = w;
  if (gdOpt === 'sgd') {
    nw = w - eta * g;
  } else if (gdOpt === 'momentum') {
    gdV = 0.7 * gdV + g;
    nw = w - eta * 0.65 * gdV;
  } else if (gdOpt === 'rmsprop') {
    gdS = 0.85 * gdS + 0.15 * g * g;
    nw = w - (eta * 1.4 * g) / (Math.sqrt(gdS) + 1e-6);
  } else {
    gdM = 0.75 * gdM + 0.25 * g;
    gdS = 0.85 * gdS + 0.15 * g * g;
    const mHat = gdM / (1 - 0.75 ** gdStepNum);
    const sHat = gdS / (1 - 0.85 ** gdStepNum);
    nw = w - (eta * 1.6 * mHat) / (Math.sqrt(sHat) + 1e-6);
  }
  nw = Math.max(-0.5, Math.min(6.5, nw));
  gdHistory.push(nw);
  renderGd();
}
function renderGd() {
  document.getElementById('gdLrVal').textContent = Number(document.getElementById('gdLr').value).toFixed(2);
  document.getElementById('gdOptTabs').innerHTML = Object.entries(GD_OPTS).map(([id, o]) => `<button type="button" class="seg-btn ${id === gdOpt ? 'active' : ''}" data-id="${id}">${o.lbl}</button>`).join('');
  document.getElementById('gdOptTabs').querySelectorAll('.seg-btn').forEach((b) => b.addEventListener('click', () => { gdOpt = b.dataset.id; gdReset(); }));
  const mapX = (w) => 28 + ((w + 0.5) / 7) * 356;
  const mapY = (L) => 132 - Math.min(L, 11) * 10.2;
  let curve = [];
  for (let i = 0; i <= 70; i++) {
    const w = -0.5 + i * 0.1;
    curve.push(`${mapX(w).toFixed(1)},${mapY(gdLoss(w)).toFixed(1)}`);
  }
  const pathPts = gdHistory.map((w) => `${mapX(w).toFixed(1)},${mapY(gdLoss(w)).toFixed(1)}`).join(' ');
  const curW = gdHistory[gdHistory.length - 1];
  const curL = gdLoss(curW);
  const cx = mapX(curW).toFixed(1);
  const cy = mapY(curL).toFixed(1);
  document.getElementById('gdSvg').innerHTML = `
  <svg viewBox="0 0 410 156">
    <line x1="28" y1="132" x2="384" y2="132" stroke="var(--border)"/>
    <polyline points="${curve.join(' ')}" fill="none" stroke="#38bdf8" stroke-width="2.4"/>
    <circle cx="${mapX(3).toFixed(1)}" cy="${mapY(0).toFixed(1)}" r="4.5" fill="#34d399"/>
    <text x="${mapX(3).toFixed(1)}" y="147" text-anchor="middle" fill="#34d399" font-size="9.5" font-weight="700">Goal w = 3.0 (Loss = 0)</text>
    <polyline points="${pathPts}" fill="none" stroke="#fb923c" stroke-width="2" stroke-dasharray="4,2"/>
    <circle cx="${cx}" cy="${cy}" r="6.5" fill="#fb923c" stroke="#0f172a" stroke-width="1.5"/>
    <text x="34" y="18" fill="var(--text)" font-size="10.5" font-weight="700">Step ${gdStepNum}: w = ${curW.toFixed(2)}, Loss = ${curL.toFixed(2)}</text>
  </svg>`;
  document.getElementById('gdMeta').innerHTML = `${GD_OPTS[gdOpt].desc} ${curL < 0.08 ? ' <strong style="color:var(--accent-2)">Reached the bottom!</strong>' : ''}`;
}
document.getElementById('gdLr').addEventListener('input', () => { document.getElementById('gdLrVal').textContent = Number(document.getElementById('gdLr').value).toFixed(2); });
document.getElementById('gdStepBtn').addEventListener('click', gdTakeStep);
document.getElementById('gdRunBtn').addEventListener('click', () => { for (let i = 0; i < 6; i++) gdTakeStep(); });
document.getElementById('gdResetBtn').addEventListener('click', gdReset);

document.getElementById('gdCheatTable').innerHTML = `
<table class="cheat-table">
  <thead><tr><th>Optimizer</th><th>Analogy / Core Idea</th><th>Speed</th><th>Memory</th><th>When to Use</th></tr></thead>
  <tbody>
    <tr><td><strong>SGD</strong></td><td>Hiker stepping opposite current slope (<code>w ← w−η·g</code>)</td><td>Slow</td><td>Lowest</td><td>Simple baselines, learning</td></tr>
    <tr><td><strong>Momentum</strong></td><td>Bowling ball velocity (<code>v=βv+g</code>)</td><td>Med–Fast</td><td>Low</td><td><strong>CNNs / Vision</strong> (w/ LR schedule)</td></tr>
    <tr><td><strong>RMSProp</strong></td><td>Smart shoes shrinking steep steps (<code>η/√s</code>)</td><td>Fast</td><td>Medium</td><td><strong>RNNs / LSTMs</strong>, RL</td></tr>
    <tr><td><strong>Adam</strong></td><td><strong>Momentum + RMSProp</strong> combined!</td><td>Very Fast</td><td>Higher</td><td><strong>#1 default choice</strong> for most DL</td></tr>
    <tr><td><strong>AdamW</strong></td><td>Adam + clean decoupled Weight Decay</td><td>Very Fast</td><td>Higher</td><td><strong>Transformers, LLMs &amp; ViT</strong></td></tr>
  </tbody>
</table>`;

// --- 1. Live Single-Layer Neural Net Simulator (Regression vs Classification) ---
let slTask = 'reg';
const SL_TASKS = [
  { id: 'reg', lbl: 'Regression (House $k)', defaultAct: 'linear', target: 3.0, lossName: 'MSE (ŷ − y)²' },
  { id: 'bin', lbl: 'Binary Class (Spam?)', defaultAct: 'sigmoid', target: 1.0, lossName: 'Binary Cross-Entropy' },
  { id: 'multi', lbl: 'Multi-Class (Softmax)', defaultAct: 'sigmoid', target: 1.0, lossName: 'Cat. Cross-Entropy' },
];
const ACTS = {
  linear: { lbl: 'Linear', f: (x) => x, df: () => 1, note: 'Straight pass-through — used for Regression outputs.' },
  relu: { lbl: 'ReLU', f: (x) => Math.max(0, x), df: (x) => (x > 0 ? 1 : 0), note: 'Fast, non-saturating for x>0. Zero slope for x<0 can cause dead neurons.' },
  sigmoid: { lbl: 'Sigmoid', f: (x) => 1 / (1 + Math.exp(-x)), df: (x) => { const s = 1 / (1 + Math.exp(-x)); return s * (1 - s); }, note: 'Squashes any number into (0, 1) probability. Max slope = 0.25!' },
  tanh: { lbl: 'Tanh', f: (x) => Math.tanh(x), df: (x) => 1 - Math.tanh(x) ** 2, note: 'Zero-centered (−1, +1), still saturates at extreme inputs.' },
  gelu: { lbl: 'GELU', f: (x) => 0.5 * x * (1 + Math.tanh(Math.sqrt(2 / Math.PI) * (x + 0.044715 * x ** 3))), df: (x) => { const e = 1e-3; return (ACTS.gelu.f(x + e) - ACTS.gelu.f(x - e)) / (2 * e); }, note: 'Smooth modern default in Transformers (BERT, GPT, Gemini).' },
};
function renderSingle() {
  document.getElementById('slTaskTabs').innerHTML = SL_TASKS.map((tk) => `<button type="button" class="seg-btn ${tk.id === slTask ? 'active' : ''}" data-id="${tk.id}">${tk.lbl}</button>`).join('');
  document.getElementById('slTaskTabs').querySelectorAll('.seg-btn').forEach((b) => b.addEventListener('click', () => {
    slTask = b.dataset.id;
    document.getElementById('slAct').value = SL_TASKS.find((x) => x.id === slTask).defaultAct;
    renderSingle();
  }));

  const x1 = Number(document.getElementById('slX1').value);
  const w1 = Number(document.getElementById('slW1').value);
  const x2 = Number(document.getElementById('slX2').value);
  const w2 = Number(document.getElementById('slW2').value);
  const b = Number(document.getElementById('slB').value);
  const actKey = document.getElementById('slAct').value;
  document.getElementById('slX1v').textContent = x1.toFixed(1);
  document.getElementById('slW1v').textContent = w1.toFixed(1);
  document.getElementById('slX2v').textContent = x2.toFixed(1);
  document.getElementById('slW2v').textContent = w2.toFixed(1);
  document.getElementById('slBv').textContent = b.toFixed(1);

  const z = x1 * w1 + x2 * w2 + b;
  const yHat = ACTS[actKey].f(z);
  const task = SL_TASKS.find((x) => x.id === slTask);

  let outText = `${yHat.toFixed(2)}`;
  let lossVal = 0;
  let meaning = '';
  if (slTask === 'reg') {
    lossVal = (yHat - task.target) ** 2;
    meaning = `Predicted number = ${yHat.toFixed(2)} (True y = ${task.target.toFixed(1)}).`;
  } else if (slTask === 'bin') {
    const p = Math.min(0.999, Math.max(0.001, ACTS.sigmoid.f(z)));
    lossVal = -Math.log(p);
    outText = `${(p * 100).toFixed(1)}%`;
    meaning = p >= 0.5 ? `Spam! (${(p * 100).toFixed(1)}% >= 50% threshold)` : `Not Spam (${(p * 100).toFixed(1)}%)`;
  } else {
    const logits = [z, 0.5, -0.4];
    const mx = Math.max(...logits);
    const ex = logits.map((v) => Math.exp(v - mx));
    const sm = ex.reduce((a, c) => a + c, 0);
    const probs = ex.map((v) => v / sm);
    lossVal = -Math.log(Math.max(0.001, probs[0]));
    outText = `Cat ${(probs[0] * 100).toFixed(0)}%`;
    meaning = `Softmax sums to 100%: Cat ${(probs[0] * 100).toFixed(0)}% · Dog ${(probs[1] * 100).toFixed(0)}% · Bird ${(probs[2] * 100).toFixed(0)}%`;
  }

  document.getElementById('slSvg').innerHTML = `
    <svg viewBox="0 0 390 165">
      <line x1="78" y1="44" x2="188" y2="82" stroke="#38bdf8" stroke-width="2.5"/><text x="122" y="52" fill="#38bdf8" font-size="10.5">× ${w1.toFixed(1)}</text>
      <line x1="78" y1="120" x2="188" y2="82" stroke="#34d399" stroke-width="2.5"/><text x="122" y="114" fill="#34d399" font-size="10.5">× ${w2.toFixed(1)}</text>
      <line x1="234" y1="82" x2="296" y2="82" stroke="#fb923c" stroke-width="2.5"/>
      <circle cx="56" cy="44" r="22" fill="rgba(56,189,248,0.18)" stroke="#38bdf8" stroke-width="2"/><text x="56" y="40" text-anchor="middle" fill="var(--muted)" font-size="9">x₁</text><text x="56" y="52" text-anchor="middle" fill="var(--text)" font-size="11" font-weight="700">${x1.toFixed(1)}</text>
      <circle cx="56" cy="120" r="22" fill="rgba(52,211,153,0.18)" stroke="#34d399" stroke-width="2"/><text x="56" y="116" text-anchor="middle" fill="var(--muted)" font-size="9">x₂</text><text x="56" y="128" text-anchor="middle" fill="var(--text)" font-size="11" font-weight="700">${x2.toFixed(1)}</text>
      <circle cx="204" cy="82" r="30" fill="rgba(167,139,250,0.18)" stroke="#a78bfa" stroke-width="2.2"/><text x="204" y="76" text-anchor="middle" fill="#a78bfa" font-size="9.5">Σ + b (${b.toFixed(1)})</text><text x="204" y="92" text-anchor="middle" fill="var(--text)" font-size="11.5" font-weight="700">z=${z.toFixed(2)}</text>
      <rect x="296" y="54" width="84" height="56" rx="10" fill="rgba(251,146,60,0.18)" stroke="#fb923c" stroke-width="2"/><text x="338" y="76" text-anchor="middle" fill="#fb923c" font-size="9.5">${slTask === 'multi' ? 'Softmax' : ACTS[actKey].lbl}</text><text x="338" y="96" text-anchor="middle" fill="var(--text)" font-size="12" font-weight="700">${outText}</text>
    </svg>`;
  document.getElementById('slSummary').innerHTML = [
    ['Weighted Sum (z)', `(${x1}×${w1}) + (${x2}×${w2}) + ${b} = <strong>${z.toFixed(2)}</strong>`],
    ['Activation Output (ŷ)', `<strong>${meaning}</strong>`],
    [`Loss (${task.lossName})`, `<strong>${lossVal.toFixed(3)}</strong> (lower is better!)`],
  ].map(([k, v]) => `<div class="card"><strong>${k}</strong><span>${v}</span></div>`).join('');
}
['slX1', 'slW1', 'slX2', 'slW2', 'slB', 'slAct'].forEach((id) => document.getElementById(id).addEventListener('input', renderSingle));

// --- 1A. Nonlinear 2-Layer Example (Hidden Layer Solving XOR) ---
let xorIdx = 1;
const XOR_CASES = [
  { id: 0, x1: 0, x2: 0, y: 0 },
  { id: 1, x1: 0, x2: 1, y: 1 },
  { id: 2, x1: 1, x2: 0, y: 1 },
  { id: 3, x1: 1, x2: 1, y: 0 },
];
function renderXor() {
  document.getElementById('xorTabs').innerHTML = XOR_CASES.map((c) => `<button type="button" class="seg-btn ${c.id === xorIdx ? 'active' : ''}" data-id="${c.id}">(${c.x1}, ${c.x2}) → ${c.y}</button>`).join('');
  document.getElementById('xorTabs').querySelectorAll('.seg-btn').forEach((b) => b.addEventListener('click', () => { xorIdx = Number(b.dataset.id); renderXor(); }));
  const { x1, x2, y } = XOR_CASES[xorIdx];
  const z1 = x1 + x2;
  const h1 = Math.max(0, z1);
  const z2 = x1 + x2 - 1;
  const h2 = Math.max(0, z2);
  const yHat = h1 - 2 * h2;
  document.getElementById('xorSvg').innerHTML = `
  <svg viewBox="0 0 760 165">
    <text x="86" y="20" text-anchor="middle" fill="#38bdf8" font-size="11" font-weight="700">Input Layer</text>
    <text x="308" y="20" text-anchor="middle" fill="#34d399" font-size="11" font-weight="700">Hidden Layer (ReLU)</text>
    <text x="530" y="20" text-anchor="middle" fill="#fb923c" font-size="11" font-weight="700">Output Neuron</text>
    <line x1="138" y1="54" x2="232" y2="54" stroke="#38bdf8" stroke-width="2.2"/><text x="184" y="47" text-anchor="middle" fill="#38bdf8" font-size="9.5">×1</text>
    <line x1="138" y1="118" x2="232" y2="54" stroke="#38bdf8" stroke-width="1.8" opacity="0.7"/>
    <line x1="138" y1="54" x2="232" y2="118" stroke="#34d399" stroke-width="1.8" opacity="0.7"/>
    <line x1="138" y1="118" x2="232" y2="118" stroke="#34d399" stroke-width="2.2"/><text x="184" y="132" text-anchor="middle" fill="#34d399" font-size="9.5">×1</text>
    <line x1="384" y1="54" x2="462" y2="86" stroke="#38bdf8" stroke-width="2.4"/><text x="424" y="61" text-anchor="middle" fill="#38bdf8" font-size="10" font-weight="700">× (+1)</text>
    <line x1="384" y1="118" x2="462" y2="86" stroke="#fb923c" stroke-width="2.4"/><text x="424" y="114" text-anchor="middle" fill="#fb923c" font-size="10" font-weight="700">× (−2)</text>
    <rect x="34" y="34" width="104" height="40" rx="8" fill="rgba(56,189,248,0.18)" stroke="#38bdf8" stroke-width="2"/><text x="86" y="58" text-anchor="middle" fill="var(--text)" font-size="12" font-weight="700">x₁ = ${x1}</text>
    <rect x="34" y="98" width="104" height="40" rx="8" fill="rgba(56,189,248,0.18)" stroke="#38bdf8" stroke-width="2"/><text x="86" y="122" text-anchor="middle" fill="var(--text)" font-size="12" font-weight="700">x₂ = ${x2}</text>
    <rect x="232" y="30" width="152" height="48" rx="9" fill="rgba(52,211,153,0.18)" stroke="#34d399" stroke-width="2"/><text x="308" y="49" text-anchor="middle" fill="#34d399" font-size="9.5" font-weight="700">h₁ = ReLU(${x1}+${x2})</text><text x="308" y="68" text-anchor="middle" fill="var(--text)" font-size="12" font-weight="700">h₁ = ${h1}</text>
    <rect x="232" y="94" width="152" height="48" rx="9" fill="rgba(167,139,250,0.18)" stroke="#a78bfa" stroke-width="2"/><text x="308" y="113" text-anchor="middle" fill="#a78bfa" font-size="9.5" font-weight="700">h₂ = ReLU(${x1}+${x2}−1)</text><text x="308" y="132" text-anchor="middle" fill="var(--text)" font-size="12" font-weight="700">h₂ = ${h2}</text>
    <rect x="462" y="54" width="136" height="64" rx="10" fill="rgba(251,146,60,0.18)" stroke="#fb923c" stroke-width="2"/><text x="530" y="77" text-anchor="middle" fill="#fb923c" font-size="9.5" font-weight="700">ŷ = ${h1} − 2(${h2})</text><text x="530" y="100" text-anchor="middle" fill="var(--text)" font-size="13" font-weight="700">ŷ = ${yHat} (Target ${y}) ✅</text>
    <rect x="622" y="34" width="118" height="104" rx="8" fill="rgba(15,23,42,0.32)" stroke="var(--border)"/>
    <text x="681" y="52" text-anchor="middle" fill="var(--muted)" font-size="9.5" font-weight="700">XOR Truth Plot</text>
    <circle cx="652" cy="116" r="7" fill="${x1 === 0 && x2 === 0 ? '#fb923c' : '#94a3b8'}"/><text x="652" y="131" text-anchor="middle" fill="var(--muted)" font-size="8.5">(0,0)=0</text>
    <circle cx="652" cy="74" r="7" fill="${x1 === 0 && x2 === 1 ? '#fb923c' : '#38bdf8'}"/><text x="652" y="65" text-anchor="middle" fill="#38bdf8" font-size="8.5">(0,1)=1</text>
    <circle cx="710" cy="116" r="7" fill="${x1 === 1 && x2 === 0 ? '#fb923c' : '#38bdf8'}"/><text x="710" y="131" text-anchor="middle" fill="#38bdf8" font-size="8.5">(1,0)=1</text>
    <circle cx="710" cy="74" r="7" fill="${x1 === 1 && x2 === 1 ? '#fb923c' : '#94a3b8'}"/><text x="710" y="65" text-anchor="middle" fill="var(--muted)" font-size="8.5">(1,1)=0</text>
  </svg>`;
  document.getElementById('xorCards').innerHTML = [
    ['card warn-card', 'Why 1 Layer Fails', 'Diagonal blue dots <code>(0,1),(1,0)</code> and gray dots <code>(0,0),(1,1)</code> <strong>cannot</strong> be split by any single straight line!'],
    ['card why-card', 'What the Hidden Layer Did', `<code>h₁=${h1}</code> turns ON when <em>at least one</em> input is 1. <code>h₂=${h2}</code> turns ON only when <em>both</em> are 1 (so <code>−2·h₂</code> cancels it!).`],
    ['card subtype-card', 'Key Takeaway', 'Adding <strong>1 Hidden Layer + ReLU</strong> lets the network combine simple lines into curved/nonlinear logic.'],
  ].map(([cls, h, body]) => `<div class="${cls}"><strong>${h}</strong><span>${body}</span></div>`).join('');
}

// --- 1B. Generalization (Bias-Variance), Transfer Learning & Tooling ---
function renderBv() {
  const c = Number(document.getElementById('bvSlider').value);
  const label = c <= 3 ? 'Underfit (High Bias)' : c >= 8 ? 'Overfit (High Variance)' : 'Just Right (Good Fit)';
  document.getElementById('bvLabel').textContent = label;
  const mapX = (x) => 28 + ((x - 1) / 9) * 356;
  const trainPts = [];
  const valPts = [];
  for (let i = 1; i <= 10; i++) {
    const tr = 0.85 * Math.exp(-0.34 * (i - 1)) + 0.04;
    const va = 0.032 * (i - 5.2) ** 2 + 0.24;
    trainPts.push(`${mapX(i).toFixed(1)},${(130 - tr * 110).toFixed(1)}`);
    valPts.push(`${mapX(i).toFixed(1)},${(130 - va * 110).toFixed(1)}`);
  }
  const cx = mapX(c).toFixed(1);
  document.getElementById('bvSvg').innerHTML = `
  <svg viewBox="0 0 410 148">
    <line x1="28" y1="130" x2="384" y2="130" stroke="var(--border)"/>
    <line x1="${cx}" y1="14" x2="${cx}" y2="130" stroke="var(--warn)" stroke-width="1.8" stroke-dasharray="4,3"/>
    <polyline points="${trainPts.join(' ')}" fill="none" stroke="#38bdf8" stroke-width="2.4"/>
    <polyline points="${valPts.join(' ')}" fill="none" stroke="#fb923c" stroke-width="2.4"/>
    <text x="34" y="18" fill="#38bdf8" font-size="10" font-weight="700">— Train Error</text>
    <text x="122" y="18" fill="#fb923c" font-size="10" font-weight="700">— Validation Error (Unseen Data)</text>
    <text x="206" y="144" text-anchor="middle" fill="var(--muted)" font-size="9.5">Model Complexity → (Simple to Complex)</text>
  </svg>`;
  document.getElementById('bvMeta').innerHTML = c <= 3
    ? '<strong>Underfitting:</strong> Model is too simple — misses real patterns on BOTH train &amp; validation data.'
    : c >= 8
      ? '<strong>Overfitting:</strong> Memorized noise! Fix with <em>validation splits, data augmentation, L2 weight decay, dropout, or early stopping</em>.'
      : '<strong style="color:var(--accent-2)">Sweet Spot:</strong> Low error on unseen validation data — generalizes well!';
}
document.getElementById('bvSlider').addEventListener('input', renderBv);

document.getElementById('tlSvg').innerHTML = `
<svg viewBox="0 0 410 108">
  <rect x="12" y="20" width="166" height="62" rx="8" fill="rgba(56,189,248,0.16)" stroke="#38bdf8" stroke-width="2"/>
  <text x="95" y="46" text-anchor="middle" fill="#38bdf8" font-size="11" font-weight="700">Frozen Pre-Trained Backbone</text>
  <text x="95" y="64" text-anchor="middle" fill="var(--muted)" font-size="9.5">Learns edges, shapes, grammar</text>
  <line x1="178" y1="51" x2="220" y2="51" stroke="#fb923c" stroke-width="2.5"/>
  <rect x="220" y="20" width="176" height="62" rx="8" fill="rgba(52,211,153,0.18)" stroke="#34d399" stroke-width="2"/>
  <text x="308" y="46" text-anchor="middle" fill="#34d399" font-size="11" font-weight="700">Trainable New Head</text>
  <text x="308" y="64" text-anchor="middle" fill="var(--muted)" font-size="9.5">Fine-tuned on your small dataset!</text>
  <text x="205" y="99" text-anchor="middle" fill="var(--muted)" font-size="9.5">Saves weeks of GPU time + works with hundreds of labels instead of millions</text>
</svg>`;

document.getElementById('prodCards').innerHTML = [
  ['why-card', 'Generalization Toolkit', '<ul class="sub-list"><li><strong>Train / Val / Test splits</strong> prevent cheating.</li><li><strong>Data Augmentation</strong> (flip, crop, noise).</li><li><strong>Dropout</strong> randomly disables neurons each step.</li><li><strong>L1/L2 Weight Decay &amp; Early Stopping</strong>.</li></ul>'],
  ['subtype-card', 'When to Use Transfer Learning', '<ul class="sub-list"><li>You have <strong>small labeled datasets</strong>.</li><li>Limited <strong>GPU budget or time</strong>.</li><li>Start from ImageNet/BERT/Llama weights, freeze early layers, fine-tune the head.</li></ul>'],
  ['warn-card', 'Modern Workflow Tooling', '<ul class="sub-list"><li><strong>PyTorch</strong> (research &amp; LLMs), <strong>TensorFlow/Keras</strong> (production/mobile), <strong>JAX</strong> (TPU speed).</li><li><strong>GPU Notebooks:</strong> Google Colab, Kaggle, Vertex AI Workbench, Jupyter + CUDA.</li></ul>'],
].map(([cls, h, body]) => `<div class="card ${cls}"><strong>${h}</strong><span>${body}</span></div>`).join('');

// Normalization SVG (Raw skewed bars vs Normalized balanced bars)
document.getElementById('normSvg').innerHTML = `
<svg viewBox="0 0 410 120">
  <text x="95" y="18" text-anchor="middle" fill="#fb923c" font-size="10.5" font-weight="700">Before (Raw Unscaled)</text>
  <rect x="28" y="28" width="145" height="22" rx="4" fill="#fb923c" opacity="0.8"/><text x="34" y="43" fill="#0f172a" font-size="9.5" font-weight="700">Salary: $100,000</text>
  <rect x="28" y="60" width="12" height="22" rx="3" fill="#38bdf8"/><text x="46" y="75" fill="var(--text)" font-size="9.5">Age: 30 (tiny!)</text>
  <text x="206" y="62" text-anchor="middle" fill="var(--muted)" font-size="16">→</text>
  <text x="315" y="18" text-anchor="middle" fill="#34d399" font-size="10.5" font-weight="700">After (Mean 0, Std 1)</text>
  <rect x="238" y="28" width="110" height="22" rx="4" fill="#34d399" opacity="0.85"/><text x="244" y="43" fill="#0f172a" font-size="9.5" font-weight="700">Salary: +0.8</text>
  <rect x="238" y="60" width="98" height="22" rx="4" fill="#38bdf8" opacity="0.85"/><text x="244" y="75" fill="#0f172a" font-size="9.5" font-weight="700">Age: +0.6</text>
  <text x="205" y="106" text-anchor="middle" fill="var(--muted)" font-size="9.5">Balanced features = smoother, 3× faster Gradient Descent!</text>
</svg>`;

// Interactive Dropout Simulator
let dropped = [false, true, false, false, true, false];
function renderDrop(isTest) {
  const activeCount = dropped.filter((d) => !d).length;
  const nodes = [0, 1, 2, 3, 4, 5].map((i) => {
    const x = 44 + i * 64;
    const off = !isTest && dropped[i];
    return `
      <circle cx="${x}" cy="50" r="20" fill="${off ? 'rgba(148,163,184,0.12)' : 'rgba(56,189,248,0.22)'}" stroke="${off ? 'var(--muted)' : '#38bdf8'}" stroke-width="2" ${off ? 'stroke-dasharray="4,3"' : ''}/>
      <text x="${x}" y="54" text-anchor="middle" fill="${off ? 'var(--muted)' : 'var(--text)'}" font-size="10.5" font-weight="700">${off ? 'OFF' : 'N' + (i + 1)}</text>`;
  }).join('');
  document.getElementById('dropSvg').innerHTML = `<svg viewBox="0 0 410 100">${nodes}<text x="205" y="90" text-anchor="middle" fill="${isTest ? '#34d399' : '#fb923c'}" font-size="10" font-weight="700">${isTest ? 'Inference Mode: ALL 6 neurons active (scaled outputs)' : `Training Step (Dropout p=0.33): ${activeCount}/6 active · ${6 - activeCount} randomly silenced`}</text></svg>`;
  document.getElementById('dropMeta').innerHTML = isTest
    ? '<strong>Testing / Production:</strong> Dropout is turned OFF so all 6 neurons contribute their full learned knowledge.'
    : '<strong>Training:</strong> Silencing random neurons each step forces every neuron to learn useful patterns — prevents overfitting!';
}
document.getElementById('dropBtn').addEventListener('click', () => {
  dropped = [0, 1, 2, 3, 4, 5].map(() => Math.random() < 0.35);
  if (dropped.every((d) => d)) dropped[0] = false;
  if (dropped.every((d) => !d)) dropped[1] = true;
  renderDrop(false);
});
document.getElementById('dropTestBtn').addEventListener('click', () => renderDrop(true));

// --- 2. All 10 Neural Network Categories (Rich Real-World Visuals & Subtypes) ---
let netId = 'perceptron';
const NETS = [
  {
    id: 'perceptron',
    lbl: '1. Perceptron',
    analogy: 'A single <strong>yes/no judge</strong> weighing two clues (e.g., "Should I carry an umbrella?" using Cloudiness &amp; Humidity) and drawing <strong>one straight dividing line</strong>.',
    steps: ['Take numeric clues: <code>Cloud=0.8</code>, <code>Humidity=0.9</code>.', 'Multiply each by its importance weight (<code>w₁, w₂</code>) and add bias <code>b</code>.', 'If total score <code>z &gt; 0</code> → output <strong>1 (Yes)</strong>, else <strong>0 (No)</strong>.'],
    subs: ['<strong>Single-Layer Perceptron</strong> — 1 neuron, straight line only (fails on XOR!).', '<strong>Adaline / Delta Rule</strong> — updates using continuous error before thresholding.', '<strong>Logistic Regression</strong> — smooth Sigmoid version outputting 0–100% probability.'],
    use: '<strong>Use for:</strong> Learning fundamentals &amp; simple linearly separable checks.<br><strong>Limit:</strong> Cannot learn curves or XOR (that is why we stack layers into an MLP!).',
    svg: () => `<svg viewBox="0 0 760 175">
      <rect x="20" y="26" width="150" height="48" rx="8" fill="rgba(56,189,248,0.16)" stroke="#38bdf8" stroke-width="1.8"/><text x="95" y="47" text-anchor="middle" fill="#38bdf8" font-size="11.5" font-weight="700">x₁: Cloudiness = 0.8</text><text x="95" y="64" text-anchor="middle" fill="var(--muted)" font-size="10">Input Clue 1</text>
      <rect x="20" y="98" width="150" height="48" rx="8" fill="rgba(52,211,153,0.16)" stroke="#34d399" stroke-width="1.8"/><text x="95" y="119" text-anchor="middle" fill="#34d399" font-size="11.5" font-weight="700">x₂: Humidity = 0.9</text><text x="95" y="136" text-anchor="middle" fill="var(--muted)" font-size="10">Input Clue 2</text>
      <line x1="170" y1="50" x2="296" y2="86" stroke="#38bdf8" stroke-width="2.5"/><text x="228" y="56" text-anchor="middle" fill="#38bdf8" font-size="11" font-weight="700">× w₁ = 1.2</text>
      <line x1="170" y1="122" x2="296" y2="86" stroke="#34d399" stroke-width="2.5"/><text x="228" y="122" text-anchor="middle" fill="#34d399" font-size="11" font-weight="700">× w₂ = 1.0</text>
      <circle cx="348" cy="86" r="52" fill="rgba(167,139,250,0.18)" stroke="#a78bfa" stroke-width="2.2"/><text x="348" y="76" text-anchor="middle" fill="#a78bfa" font-size="10.5" font-weight="700">Sum + Bias (−1.5)</text><text x="348" y="94" text-anchor="middle" fill="var(--text)" font-size="12" font-weight="700">z = 0.96 + 0.9 − 1.5</text><text x="348" y="112" text-anchor="middle" fill="#34d399" font-size="11.5" font-weight="700">z = +0.36</text>
      <line x1="400" y1="86" x2="462" y2="86" stroke="#fb923c" stroke-width="2.5"/><text x="431" y="78" text-anchor="middle" fill="#fb923c" font-size="10" font-weight="700">Step &gt; 0?</text>
      <rect x="462" y="54" width="136" height="64" rx="10" fill="rgba(251,146,60,0.18)" stroke="#fb923c" stroke-width="2"/><text x="530" y="80" text-anchor="middle" fill="#fb923c" font-size="11" font-weight="700">Output ŷ = 1</text><text x="530" y="100" text-anchor="middle" fill="var(--text)" font-size="11.5" font-weight="700">☔ Take Umbrella!</text>
      <rect x="618" y="34" width="124" height="104" rx="8" fill="rgba(15,23,42,0.35)" stroke="var(--border)"/>
      <line x1="630" y1="120" x2="728" y2="52" stroke="#fb923c" stroke-width="2"/>
      <circle cx="655" cy="70" r="5" fill="#38bdf8"/><circle cx="672" cy="60" r="5" fill="#38bdf8"/><circle cx="644" cy="90" r="5" fill="#38bdf8"/>
      <circle cx="702" cy="108" r="5" fill="#94a3b8"/><circle cx="718" cy="88" r="5" fill="#94a3b8"/><circle cx="686" cy="116" r="5" fill="#94a3b8"/>
      <text x="680" y="46" text-anchor="middle" fill="var(--muted)" font-size="9.5">1 straight line split</text>
    </svg>`,
  },
  {
    id: 'mlp',
    lbl: '2. MLP (Tabular)',
    analogy: 'A <strong>team of specialists in layers</strong> reading a spreadsheet row (Age, Income, Debt). Layer 1 learns simple ratios; Layer 2 combines them into a curved decision boundary.',
    steps: ['Feed one spreadsheet row into Input neurons (each column = 1 neuron).', 'Every neuron connects to <strong>every</strong> neuron in the next layer (Dense / Fully Connected).', 'Apply <code>ReLU</code> between hidden layers so the network can bend curves (solves XOR!).'],
    subs: ['<strong>Shallow MLP</strong> — 1–2 hidden layers (good for small tabular data).', '<strong>Deep MLP (DNN)</strong> — 3+ hidden layers with Dropout + BatchNorm.', '<strong>TabNet / Residual MLP</strong> — modern skip-connected MLPs for spreadsheets.'],
    use: '<strong>Use for:</strong> Credit risk, churn, house pricing, medical tables when combined with embeddings.<br><strong>Watch out:</strong> On small spreadsheets, <strong>XGBoost / LightGBM</strong> often beats MLPs!',
    svg: () => `<svg viewBox="0 0 760 175">
      <text x="112" y="20" text-anchor="middle" fill="#38bdf8" font-size="11" font-weight="700">Input Layer (Row)</text>
      <text x="320" y="20" text-anchor="middle" fill="#34d399" font-size="11" font-weight="700">Hidden 1 (ReLU)</text>
      <text x="500" y="20" text-anchor="middle" fill="#a78bfa" font-size="11" font-weight="700">Hidden 2 (ReLU)</text>
      <text x="666" y="20" text-anchor="middle" fill="#fb923c" font-size="11" font-weight="700">Output (Sigmoid)</text>
      ${[48, 92, 136].map((y1) => [44, 88, 132].map((y2) => `<line x1="176" y1="${y1}" x2="296" y2="${y2}" stroke="rgba(148,163,184,0.32)"/>`).join('')).join('')}
      ${[44, 88, 132].map((y1) => [64, 114].map((y2) => `<line x1="344" y1="${y1}" x2="476" y2="${y2}" stroke="rgba(148,163,184,0.32)"/>`).join('')).join('')}
      ${[64, 114].map((y1) => `<line x1="524" y1="${y1}" x2="612" y2="88" stroke="#fb923c" stroke-width="2"/>`).join('')}
      <rect x="26" y="34" width="150" height="28" rx="6" fill="rgba(56,189,248,0.16)" stroke="#38bdf8"/><text x="101" y="52" text-anchor="middle" fill="var(--text)" font-size="10.5">Age = 34</text>
      <rect x="26" y="78" width="150" height="28" rx="6" fill="rgba(56,189,248,0.16)" stroke="#38bdf8"/><text x="101" y="96" text-anchor="middle" fill="var(--text)" font-size="10.5">Income = $82k</text>
      <rect x="26" y="122" width="150" height="28" rx="6" fill="rgba(56,189,248,0.16)" stroke="#38bdf8"/><text x="101" y="140" text-anchor="middle" fill="var(--text)" font-size="10.5">Debt = $12k</text>
      ${[44, 88, 132].map((y, i) => `<circle cx="320" cy="${y}" r="20" fill="rgba(52,211,153,0.18)" stroke="#34d399" stroke-width="1.8"/><text x="320" y="${y + 4}" text-anchor="middle" fill="var(--text)" font-size="9.5" font-weight="700">h₁${i + 1}</text>`).join('')}
      ${[64, 114].map((y, i) => `<circle cx="500" cy="${y}" r="20" fill="rgba(167,139,250,0.18)" stroke="#a78bfa" stroke-width="1.8"/><text x="500" y="${y + 4}" text-anchor="middle" fill="var(--text)" font-size="9.5" font-weight="700">h₂${i + 1}</text>`).join('')}
      <rect x="612" y="58" width="124" height="60" rx="10" fill="rgba(251,146,60,0.18)" stroke="#fb923c" stroke-width="2"/><text x="674" y="83" text-anchor="middle" fill="#fb923c" font-size="10.5" font-weight="700">Default Risk</text><text x="674" y="102" text-anchor="middle" fill="var(--text)" font-size="12" font-weight="700">8.4% (Approve)</text>
      <text x="380" y="166" text-anchor="middle" fill="var(--muted)" font-size="10">Every line = a learned weight (w) · Stacking layers lets MLPs learn curved rules like "high debt + low income"</text>
    </svg>`,
  },
  {
    id: 'cnn',
    lbl: '3. CNN (Images)',
    analogy: 'A <strong>magnifying glass sliding across a photo</strong>. Early filters spot tiny edges; middle filters spot ears &amp; wheels; deep filters recognize a whole cat or car!',
    steps: ['Slide a tiny <code>3×3</code> filter (kernel) over image pixels to compute a feature map.', 'Shrink image size with <strong>Pooling</strong> (keep the strongest signal, drop noise).', 'Stack Conv + Pool blocks → feed final summary into a small classifier head.'],
    subs: ['<strong>LeNet / VGG</strong> — classic stacked Conv + Pool layers.', '<strong>ResNet</strong> — adds skip connections so 50–150+ layers train easily.', '<strong>U-Net</strong> — pixel-by-pixel segmentation (medical tumors/X-rays).', '<strong>YOLO / Faster R-CNN</strong> — draws bounding boxes for real-time object detection.'],
    use: '<strong>Use for:</strong> Photos, medical scans, defect detection, autonomous driving, video frames.<br><strong>Why better than MLP:</strong> Respects 2D neighbors and shares filter weights (far fewer parameters!).',
    svg: () => `<svg viewBox="0 0 760 175">
      <rect x="24" y="28" width="110" height="110" rx="6" fill="rgba(56,189,248,0.12)" stroke="#38bdf8" stroke-width="1.8"/>
      <rect x="44" y="48" width="40" height="40" fill="rgba(251,146,60,0.45)" stroke="#fb923c" stroke-width="2"/>
      <text x="64" y="72" text-anchor="middle" fill="#fff" font-size="9.5" font-weight="700">3×3</text>
      <text x="79" y="156" text-anchor="middle" fill="#38bdf8" font-size="10.5" font-weight="700">1. Input Image (Pixels)</text>
      <text x="164" y="88" text-anchor="middle" fill="var(--muted)" font-size="16">→</text>
      <rect x="192" y="34" width="104" height="98" rx="6" fill="rgba(52,211,153,0.14)" stroke="#34d399" stroke-width="1.8"/>
      <line x1="212" y1="54" x2="276" y2="54" stroke="#34d399" stroke-width="3"/><line x1="218" y1="74" x2="218" y2="112" stroke="#34d399" stroke-width="3"/><line x1="236" y1="112" x2="276" y2="74" stroke="#34d399" stroke-width="3"/>
      <text x="244" y="156" text-anchor="middle" fill="#34d399" font-size="10.5" font-weight="700">2. Conv Filters (Edges)</text>
      <text x="326" y="88" text-anchor="middle" fill="var(--muted)" font-size="16">→</text>
      <rect x="354" y="48" width="76" height="72" rx="6" fill="rgba(167,139,250,0.18)" stroke="#a78bfa" stroke-width="1.8"/>
      <text x="392" y="82" text-anchor="middle" fill="#a78bfa" font-size="10.5" font-weight="700">MaxPool</text><text x="392" y="98" text-anchor="middle" fill="var(--muted)" font-size="9.5">2×2 → shrink</text>
      <text x="392" y="156" text-anchor="middle" fill="#a78bfa" font-size="10.5" font-weight="700">3. Pooling (Keep Best)</text>
      <text x="458" y="88" text-anchor="middle" fill="var(--muted)" font-size="16">→</text>
      <rect x="486" y="44" width="96" height="80" rx="6" fill="rgba(56,189,248,0.16)" stroke="#38bdf8" stroke-width="1.8"/>
      <text x="534" y="79" text-anchor="middle" fill="var(--text)" font-size="10.5" font-weight="700">Shapes: ears,</text><text x="534" y="96" text-anchor="middle" fill="var(--text)" font-size="10.5" font-weight="700">eyes, whiskers</text>
      <text x="534" y="156" text-anchor="middle" fill="#38bdf8" font-size="10.5" font-weight="700">4. Deeper Layers</text>
      <text x="608" y="88" text-anchor="middle" fill="var(--muted)" font-size="16">→</text>
      <rect x="634" y="54" width="108" height="60" rx="10" fill="rgba(251,146,60,0.2)" stroke="#fb923c" stroke-width="2"/><text x="688" y="80" text-anchor="middle" fill="#fb923c" font-size="11" font-weight="700">Softmax</text><text x="688" y="99" text-anchor="middle" fill="var(--text)" font-size="11.5" font-weight="700">🐱 Cat: 94%</text>
    </svg>`,
  },
  {
    id: 'rnn',
    lbl: '4. RNN / LSTM / GRU',
    analogy: 'Reading a sentence <strong>one word at a time</strong> while jotting a short <strong>sticky-note summary</strong> to hand forward to the next word.',
    steps: ['Word 1 (<code>"I"</code>) enters → creates memory note <code>h₁</code>.', 'Word 2 (<code>"love"</code>) enters <em>plus</em> <code>h₁</code> → updates memory note <code>h₂</code>.', 'At the end, the latest memory note predicts the next word (<code>"pizza"</code>) or sentiment!'],
    subs: ['<strong>Vanilla RNN</strong> — simple loop, forgets long sentences (vanishing gradient).', '<strong>LSTM (Long Short-Term Memory)</strong> — adds 3 smart gates (<em>Forget, Input, Output</em>) to remember long history.', '<strong>GRU</strong> — simpler, faster 2-gate cousin of LSTM.', '<strong>Bi-LSTM</strong> — reads both left→right AND right→left.'],
    use: '<strong>Use for:</strong> Streaming sensor/audio data &amp; classic time series.<br><strong>Watch out:</strong> Reads step-by-step (slow on GPUs); <strong>Transformers</strong> replaced RNNs for long text.',
    svg: () => `<svg viewBox="0 0 760 175">
      ${[
        ['"I"', 'Step t=1', 'h₁: Subject=I', 40],
        ['"love"', 'Step t=2', 'h₂: I + positive', 225],
        ['"eating"', 'Step t=3', 'h₃: food coming!', 410],
        ['Predict', 'Step t=4', '🍕 "pizza" 78%', 595],
      ].map(([w, st, mem, x], i) => `
        <rect x="${x}" y="18" width="128" height="32" rx="6" fill="rgba(56,189,248,0.16)" stroke="#38bdf8"/><text x="${x + 64}" y="38" text-anchor="middle" fill="#38bdf8" font-size="11.5" font-weight="700">${w}</text>
        <line x1="${x + 64}" y1="50" x2="${x + 64}" y2="74" stroke="var(--muted)" stroke-width="2"/>
        <rect x="${x}" y="74" width="128" height="58" rx="9" fill="${i === 3 ? 'rgba(251,146,60,0.2)' : 'rgba(52,211,153,0.18)'}" stroke="${i === 3 ? '#fb923c' : '#34d399'}" stroke-width="2"/>
        <text x="${x + 64}" y="97" text-anchor="middle" fill="var(--muted)" font-size="9.5">${st}</text>
        <text x="${x + 64}" y="116" text-anchor="middle" fill="var(--text)" font-size="10.5" font-weight="700">${mem}</text>
        ${i < 3 ? `<line x1="${x + 128}" y1="103" x2="${x + 185}" y2="103" stroke="#fb923c" stroke-width="2.5"/><text x="${x + 156}" y="95" text-anchor="middle" fill="#fb923c" font-size="9.5" font-weight="700">h${i + 1} →</text>` : ''}
      `).join('')}
      <text x="380" y="158" text-anchor="middle" fill="var(--muted)" font-size="10.5">Sticky-note memory (h) flows left → right · LSTM/GRU add gates so old clues aren't forgotten!</text>
    </svg>`,
  },
  {
    id: 'trans',
    lbl: '5. Transformers',
    analogy: 'Instead of reading word-by-word, a Transformer reads the <strong>entire page at once</strong> and shines a <strong>spotlight (Attention)</strong> connecting words that explain each other.',
    steps: ['Convert every word to a vector + add <strong>Position numbers</strong>.', 'Each word asks <em>Query (Q)</em> vs every word’s <em>Key (K)</em> to score relevance (<code>Softmax(QKᵀ/√d)</code>).', 'Blend matching <em>Values (V)</em> → pass through Feed-Forward layers; repeat 12–96×!'],
    subs: ['<strong>Encoder-only (BERT)</strong> — reads whole sentence both ways (search, classification).', '<strong>Decoder-only (GPT, Gemini, Llama)</strong> — predicts next token left→right (chat, code).', '<strong>Encoder-Decoder (T5, Whisper)</strong> — translation &amp; audio-to-text.', '<strong>ViT (Vision Transformer)</strong> — chops images into 16×16 word-like patches.'],
    use: '<strong>Use for:</strong> LLMs, chatbots, coding assistants, translation, summarization, multimodal AI.<br><strong>Why it won:</strong> Processes ALL words in parallel on GPUs (100× faster to train than RNNs).',
    svg: () => `<svg viewBox="0 0 760 175">
      ${[
        ['The', 55, 'var(--muted)'],
        ['animal', 165, '#38bdf8'],
        ["didn't", 275, 'var(--muted)'],
        ['cross', 385, 'var(--muted)'],
        ['street', 495, '#34d399'],
        ['it', 610, '#fb923c'],
        ['tired', 705, 'var(--muted)'],
      ].map(([w, x, col]) => `<rect x="${x - 36}" y="22" width="72" height="32" rx="7" fill="rgba(15,23,42,0.35)" stroke="${col}" stroke-width="1.8"/><text x="${x}" y="42" text-anchor="middle" fill="${col}" font-size="11.5" font-weight="700">${w}</text>`).join('')}
      <path d="M610,54 Q388,150 165,54" fill="none" stroke="#38bdf8" stroke-width="5"/>
      <text x="388" y="122" text-anchor="middle" fill="#38bdf8" font-size="11.5" font-weight="700">68% attention: "it" → "animal"</text>
      <path d="M610,54 Q552,96 495,54" fill="none" stroke="#34d399" stroke-width="2" opacity="0.65"/>
      <text x="552" y="92" text-anchor="middle" fill="#34d399" font-size="10">14% → street</text>
      <path d="M610,54 Q657,92 705,54" fill="none" stroke="#fb923c" stroke-width="2.5" opacity="0.8"/>
      <text x="665" y="92" text-anchor="middle" fill="#fb923c" font-size="10">18% → tired</text>
      <text x="380" y="160" text-anchor="middle" fill="var(--muted)" font-size="10.5">All words processed in parallel · Multi-Head Attention runs many spotlights at the same time!</text>
    </svg>`,
  },
  {
    id: 'emb',
    lbl: '6. Embeddings',
    analogy: 'A <strong>meaning map (GPS for concepts)</strong>. Words, songs, or users become lists of numbers where <strong>similar things live next to each other</strong>.',
    steps: ['Assign each word/product ID a learned coordinate vector (e.g., <code>[0.82, 0.11, −0.45...]</code>).', 'During training, items appearing in similar contexts get pulled closer together.', 'Measure closeness with <strong>Cosine Similarity</strong> or dot product.'],
    subs: ['<strong>Word2Vec / GloVe</strong> — classic static word maps.', '<strong>Sentence / Document Embeddings</strong> — powers <strong>RAG</strong> vector search.', '<strong>Entity / ID Embeddings</strong> — user IDs, ZIP codes, SKU codes inside tabular/rec models.'],
    use: '<strong>Use for:</strong> Semantic search ("cheap flights" matches "budget airfare"), RAG chatbots, Netflix/Spotify taste matching.<br><strong>Key trick:</strong> Even enables math like <code>King − Man + Woman ≈ Queen</code>!',
    svg: () => `<svg viewBox="0 0 760 175">
      <rect x="28" y="16" width="704" height="132" rx="10" fill="rgba(15,23,42,0.3)" stroke="var(--border)"/>
      <circle cx="155" cy="54" r="7" fill="#38bdf8"/><text x="169" y="58" fill="var(--text)" font-size="11.5" font-weight="700">King [0.9, 0.8]</text>
      <circle cx="210" cy="108" r="7" fill="#38bdf8"/><text x="224" y="112" fill="var(--text)" font-size="11.5" font-weight="700">Queen [0.8, 0.3]</text>
      <circle cx="115" cy="100" r="7" fill="#a78bfa"/><text x="48" y="122" fill="#a78bfa" font-size="10.5">Prince</text>
      <line x1="155" y1="54" x2="210" y2="108" stroke="#38bdf8" stroke-dasharray="4,3"/>
      <text x="180" y="138" text-anchor="middle" fill="#38bdf8" font-size="10">Cluster: Royalty</text>
      <circle cx="515" cy="58" r="7" fill="#34d399"/><text x="529" y="62" fill="var(--text)" font-size="11.5" font-weight="700">Apple [−0.7, 0.9]</text>
      <circle cx="565" cy="102" r="7" fill="#34d399"/><text x="579" y="106" fill="var(--text)" font-size="11.5" font-weight="700">Orange [−0.8, 0.4]</text>
      <text x="555" y="138" text-anchor="middle" fill="#34d399" font-size="10">Cluster: Fruit</text>
      <text x="380" y="84" text-anchor="middle" fill="#fb923c" font-size="10.5" font-weight="700">Far apart = unrelated</text>
      <line x1="305" y1="88" x2="465" y2="88" stroke="#fb923c" stroke-width="1.5" stroke-dasharray="4,4"/>
      <text x="380" y="166" text-anchor="middle" fill="var(--muted)" font-size="10">Similar meanings get tiny distance (high Cosine Similarity) · Different meanings sit far away</text>
    </svg>`,
  },
  {
    id: 'ae',
    lbl: '7. Autoencoders',
    analogy: 'Drawing a portrait using only <strong>5 short bullet notes</strong> (bottleneck), then asking someone else to re-sketch the photo from those notes alone.',
    steps: ['<strong>Encoder</strong> squeezes input (e.g., 784 pixels) down to a tiny code (e.g., 16 numbers).', '<strong>Decoder</strong> tries to rebuild the original 784 pixels from those 16 numbers.', 'Loss = reconstruction error (how different output looks vs input).'],
    subs: ['<strong>Standard AE</strong> — compresses normal data tightly.', '<strong>Denoising AE</strong> — feed noisy image, train to output clean image.', '<strong>Sparse AE</strong> — forces mostly-zero features (mechanistic interpretability).', '<strong>Variational AE (VAE)</strong> — smooth probability bottleneck to <em>generate new</em> data!'],
    use: '<strong>Use for:</strong> <strong>Anomaly / Fraud detection</strong> (trained on normal data → fraud gives HUGE rebuild error!), noise removal, compression.',
    svg: () => `<svg viewBox="0 0 760 175">
      <rect x="26" y="26" width="110" height="110" rx="8" fill="rgba(56,189,248,0.16)" stroke="#38bdf8" stroke-width="2"/><text x="81" y="72" text-anchor="middle" fill="#38bdf8" font-size="11.5" font-weight="700">Input Data</text><text x="81" y="92" text-anchor="middle" fill="var(--muted)" font-size="10">784 pixels</text>
      <polygon points="154,28 294,58 294,104 154,134" fill="rgba(56,189,248,0.12)" stroke="#38bdf8" stroke-width="1.8"/><text x="220" y="85" text-anchor="middle" fill="#38bdf8" font-size="11.5" font-weight="700">Encoder (Zip)</text>
      <rect x="312" y="54" width="128" height="54" rx="8" fill="rgba(251,146,60,0.2)" stroke="#fb923c" stroke-width="2.2"/><text x="376" y="76" text-anchor="middle" fill="#fb923c" font-size="11" font-weight="700">Bottleneck Code</text><text x="376" y="94" text-anchor="middle" fill="var(--text)" font-size="10">Only 16 numbers!</text>
      <polygon points="458,58 598,28 598,134 458,104" fill="rgba(52,211,153,0.12)" stroke="#34d399" stroke-width="1.8"/><text x="532" y="85" text-anchor="middle" fill="#34d399" font-size="11.5" font-weight="700">Decoder (Unzip)</text>
      <rect x="616" y="26" width="118" height="110" rx="8" fill="rgba(52,211,153,0.16)" stroke="#34d399" stroke-width="2"/><text x="675" y="72" text-anchor="middle" fill="#34d399" font-size="11.5" font-weight="700">Rebuilt Output</text><text x="675" y="92" text-anchor="middle" fill="var(--muted)" font-size="10">784 pixels</text>
      <text x="380" y="160" text-anchor="middle" fill="var(--muted)" font-size="10.5">Low rebuild error = Normal · HUGE rebuild error = Anomaly / Fraud alert! 🚨</text>
    </svg>`,
  },
  {
    id: 'wd',
    lbl: '8. Wide & Deep',
    analogy: 'Pairing a <strong>strict rulebook</strong> ("people who buy printers buy ink") with a <strong>creative recommender</strong> ("try this similar brand you never bought").',
    steps: ['<strong>Wide branch</strong> (simple linear model) memorizes exact feature pairs that happened often.', '<strong>Deep branch</strong> (embeddings + MLP) generalizes to brand-new, unseen combinations.', 'Add both scores together before the final Sigmoid/Softmax click prediction.'],
    subs: ['<strong>Wide &amp; Deep (Google Play)</strong> — original memorization + generalization combo.', '<strong>DeepFM</strong> — replaces manual Wide crosses with automatic Factorization Machine.', '<strong>DCN-v2 (Deep &amp; Cross)</strong> — learned polynomial feature crosses for ads CTR.'],
    use: '<strong>Use for:</strong> E-commerce recommendations, ad click-through rate (CTR), app store ranking.',
    svg: () => `<svg viewBox="0 0 760 175">
      <rect x="24" y="54" width="142" height="68" rx="8" fill="rgba(167,139,250,0.16)" stroke="#a78bfa" stroke-width="1.8"/><text x="95" y="82" text-anchor="middle" fill="#a78bfa" font-size="11" font-weight="700">User + Item Data</text><text x="95" y="100" text-anchor="middle" fill="var(--muted)" font-size="9.5">History, Device, App</text>
      <line x1="166" y1="72" x2="226" y2="48" stroke="#38bdf8" stroke-width="2.4"/>
      <line x1="166" y1="104" x2="226" y2="128" stroke="#34d399" stroke-width="2.4"/>
      <rect x="226" y="18" width="290" height="58" rx="8" fill="rgba(56,189,248,0.16)" stroke="#38bdf8" stroke-width="2"/><text x="371" y="42" text-anchor="middle" fill="#38bdf8" font-size="11.5" font-weight="700">WIDE Branch (Linear — Memorize)</text><text x="371" y="61" text-anchor="middle" fill="var(--text)" font-size="10">"Bought printer + Saw ink" → High score</text>
      <rect x="226" y="98" width="290" height="58" rx="8" fill="rgba(52,211,153,0.16)" stroke="#34d399" stroke-width="2"/><text x="371" y="122" text-anchor="middle" fill="#34d399" font-size="11.5" font-weight="700">DEEP Branch (Embeddings + MLP — Generalize)</text><text x="371" y="141" text-anchor="middle" fill="var(--text)" font-size="10">Discovers similar apps never seen together</text>
      <line x1="516" y1="48" x2="576" y2="82" stroke="#38bdf8" stroke-width="2.4"/>
      <line x1="516" y1="128" x2="576" y2="94" stroke="#34d399" stroke-width="2.4"/>
      <rect x="576" y="54" width="158" height="68" rx="10" fill="rgba(251,146,60,0.2)" stroke="#fb923c" stroke-width="2"/><text x="655" y="82" text-anchor="middle" fill="#fb923c" font-size="11" font-weight="700">Sum + Sigmoid</text><text x="655" y="102" text-anchor="middle" fill="var(--text)" font-size="11" font-weight="700">Click Prob: 23.4%</text>
    </svg>`,
  },
  {
    id: 'twotower',
    lbl: '9. Two-Tower Retrieval',
    analogy: 'Pre-computing a <strong>taste fingerprint</strong> for every YouTube video and every viewer separately so matching takes <strong>1 millisecond</strong> out of 100 million videos!',
    steps: ['<strong>User Tower</strong> turns user profile + watch history into vector <code>u</code>.', '<strong>Item Tower</strong> turns video title + tags into vector <code>v</code> (pre-computed offline!).', 'Score match via fast dot product <code>u · v</code> using Approximate Nearest Neighbors (ANN).'],
    subs: ['<strong>Two-Tower Dot Product</strong> — ultra-fast candidate retrieval (top 100 out of millions).', '<strong>Late Interaction (ColBERT)</strong> — richer token-level matching for text search.', '<strong>Two-Stage Funnel</strong> — Two-Tower retrieves top 100 → heavy Ranker (Wide &amp; Deep) picks top 10!'],
    use: '<strong>Use for:</strong> YouTube, TikTok, Spotify, Amazon catalog search at massive scale.<br><strong>Why separate towers?</strong> Item vectors can be indexed once offline instead of re-running a big NN for every user.',
    svg: () => `<svg viewBox="0 0 760 175">
      <rect x="28" y="20" width="190" height="58" rx="8" fill="rgba(56,189,248,0.16)" stroke="#38bdf8" stroke-width="2"/><text x="123" y="44" text-anchor="middle" fill="#38bdf8" font-size="11.5" font-weight="700">User Tower (Online)</text><text x="123" y="63" text-anchor="middle" fill="var(--muted)" font-size="10">Age, Watch History, Country</text>
      <rect x="28" y="98" width="190" height="58" rx="8" fill="rgba(52,211,153,0.16)" stroke="#34d399" stroke-width="2"/><text x="123" y="122" text-anchor="middle" fill="#34d399" font-size="11.5" font-weight="700">Item Tower (Offline)</text><text x="123" y="141" text-anchor="middle" fill="var(--muted)" font-size="10">Video Title, Tags, Duration</text>
      <line x1="218" y1="49" x2="294" y2="49" stroke="#38bdf8" stroke-width="2.5"/><rect x="294" y="30" width="126" height="38" rx="7" fill="rgba(56,189,248,0.14)" stroke="#38bdf8"/><text x="357" y="53" text-anchor="middle" fill="var(--text)" font-size="11" font-weight="700">Vector u (128-d)</text>
      <line x1="218" y1="127" x2="294" y2="127" stroke="#34d399" stroke-width="2.5"/><rect x="294" y="108" width="126" height="38" rx="7" fill="rgba(52,211,153,0.14)" stroke="#34d399"/><text x="357" y="131" text-anchor="middle" fill="var(--text)" font-size="11" font-weight="700">Vector v (128-d)</text>
      <line x1="420" y1="49" x2="482" y2="86" stroke="#38bdf8" stroke-width="2.2"/>
      <line x1="420" y1="127" x2="482" y2="90" stroke="#34d399" stroke-width="2.2"/>
      <circle cx="520" cy="88" r="38" fill="rgba(251,146,60,0.2)" stroke="#fb923c" stroke-width="2.2"/><text x="520" y="84" text-anchor="middle" fill="#fb923c" font-size="12" font-weight="700">u · v</text><text x="520" y="102" text-anchor="middle" fill="var(--muted)" font-size="9.5">Dot Product</text>
      <line x1="558" y1="88" x2="604" y2="88" stroke="#fb923c" stroke-width="2.5"/>
      <rect x="604" y="58" width="134" height="60" rx="10" fill="rgba(167,139,250,0.18)" stroke="#a78bfa" stroke-width="2"/><text x="671" y="83" text-anchor="middle" fill="#a78bfa" font-size="10.5" font-weight="700">Top 100 Videos</text><text x="671" y="102" text-anchor="middle" fill="var(--text)" font-size="10.5">in &lt; 2 ms (ANN!)</text>
    </svg>`,
  },
  {
    id: 'gnn',
    lbl: '10. GNN (Graphs)',
    analogy: '<strong>"You are the company you keep."</strong> Each person (node) collects updates from all directly connected friends (neighbors) to figure out who belongs to a group or fraud ring.',
    steps: ['Represent data as <strong>Nodes</strong> (atoms, bank accounts) &amp; <strong>Edges</strong> (bonds, transfers).', '<strong>Message Passing:</strong> Each node gathers neighbor features and averages/weights them.', 'After 2–3 hops, each node knows its whole neighborhood structure!'],
    subs: ['<strong>GCN (Graph Conv Net)</strong> — averages neighbor messages evenly.', '<strong>GraphSAGE</strong> — samples a fixed number of neighbors (scales to giant graphs).', '<strong>GAT (Graph Attention)</strong> — uses Attention weights to trust the most important neighbors!'],
    use: '<strong>Use for:</strong> Drug discovery (molecule atoms), money-laundering / fraud rings, social friend suggestions, Google Maps traffic.',
    svg: () => `<svg viewBox="0 0 760 175">
      <line x1="190" y1="88" x2="88" y2="42" stroke="#38bdf8" stroke-width="2.4"/>
      <line x1="190" y1="88" x2="96" y2="136" stroke="#34d399" stroke-width="2.4"/>
      <line x1="190" y1="88" x2="310" y2="54" stroke="#fb923c" stroke-width="3"/>
      <line x1="310" y1="54" x2="386" y2="124" stroke="#fb923c" stroke-width="2.4"/>
      <circle cx="88" cy="42" r="24" fill="rgba(56,189,248,0.2)" stroke="#38bdf8" stroke-width="2"/><text x="88" y="46" text-anchor="middle" fill="var(--text)" font-size="10" font-weight="700">Acct B</text>
      <circle cx="96" cy="136" r="24" fill="rgba(52,211,153,0.2)" stroke="#34d399" stroke-width="2"/><text x="96" y="140" text-anchor="middle" fill="var(--text)" font-size="10" font-weight="700">Acct C</text>
      <circle cx="190" cy="88" r="30" fill="rgba(167,139,250,0.22)" stroke="#a78bfa" stroke-width="2.4"/><text x="190" y="84" text-anchor="middle" fill="var(--text)" font-size="10.5" font-weight="700">Acct A</text><text x="190" y="99" text-anchor="middle" fill="var(--muted)" font-size="8.5">(target)</text>
      <circle cx="310" cy="54" r="24" fill="rgba(251,146,60,0.25)" stroke="#fb923c" stroke-width="2"/><text x="310" y="58" text-anchor="middle" fill="#fb923c" font-size="10" font-weight="700">Shell 1</text>
      <circle cx="386" cy="124" r="24" fill="rgba(251,146,60,0.25)" stroke="#fb923c" stroke-width="2"/><text x="386" y="128" text-anchor="middle" fill="#fb923c" font-size="10" font-weight="700">Shell 2</text>
      <text x="455" y="92" text-anchor="middle" fill="var(--muted)" font-size="16">→</text>
      <rect x="490" y="34" width="244" height="106" rx="10" fill="rgba(251,146,60,0.16)" stroke="#fb923c" stroke-width="2"/>
      <text x="612" y="60" text-anchor="middle" fill="#fb923c" font-size="11.5" font-weight="700">Message Passing Result</text>
      <text x="612" y="83" text-anchor="middle" fill="var(--text)" font-size="10.5">Acct A collects clues from B, C &amp; Shell 1→2</text>
      <text x="612" y="106" text-anchor="middle" fill="var(--text)" font-size="11" font-weight="700">🚨 Flag: 91% Fraud Ring Link</text>
      <text x="612" y="126" text-anchor="middle" fill="var(--muted)" font-size="9.5">(Invisible to row-by-row MLPs!)</text>
    </svg>`,
  },
];
function renderNets() {
  document.getElementById('netTabs').innerHTML = NETS.map((n) => `<button type="button" class="seg-btn ${n.id === netId ? 'active' : ''}" data-id="${n.id}">${n.lbl}</button>`).join('');
  document.getElementById('netTabs').querySelectorAll('.seg-btn').forEach((b) => b.addEventListener('click', () => { netId = b.dataset.id; renderNets(); }));
  const cur = NETS.find((n) => n.id === netId);
  document.getElementById('netSvg').innerHTML = cur.svg();
  document.getElementById('netCards').innerHTML = [
    ['card why-card', `${cur.lbl} — Everyday Analogy`, cur.analogy],
    ['card', 'How It Works (Step-by-Step)', `<ol class="sub-list">${cur.steps.map((s) => `<li>${s}</li>`).join('')}</ol>`],
    ['card subtype-card', 'Key Subtypes & Variants', `<ul class="sub-list">${cur.subs.map((s) => `<li>${s}</li>`).join('')}</ul>`],
    ['card warn-card', 'When to Use (and Watch Out)', cur.use],
  ].map(([cls, h, body]) => `<div class="${cls}"><strong>${h}</strong><span>${body}</span></div>`).join('');
}

// --- 2B-1. Interactive 3×3 CNN Sliding Filter ---
const CNN_IMG = [
  [1, 1, 0, 0, 0],
  [1, 1, 0, 0, 0],
  [1, 1, 0, 0, 0],
  [1, 1, 1, 1, 1],
  [1, 1, 1, 1, 1],
];
const CNN_FILTERS = {
  vert: { lbl: 'Vertical Edge', k: [[-1, 0, 1], [-1, 0, 1], [-1, 0, 1]], div: 1, desc: 'Strong negative/positive score where dark & bright pixels meet vertically!' },
  horiz: { lbl: 'Horizontal Edge', k: [[-1, -1, -1], [0, 0, 0], [1, 1, 1]], div: 1, desc: 'Lights up along horizontal edges (like the bottom bar of this L-shape).' },
  blur: { lbl: 'Blur (Avg ÷ 9)', k: [[1, 1, 1], [1, 1, 1], [1, 1, 1]], div: 9, desc: 'Averages every 3×3 patch to soften sharp jumps.' },
  sharp: { lbl: 'Sharpen', k: [[0, -1, 0], [-1, 5, -1], [0, -1, 0]], div: 1, desc: 'Boosts center pixel relative to its neighbors to accentuate contrast.' },
};
let cnnKey = 'vert';
function cnnConvAt(r, c, f) {
  let sum = 0;
  for (let dr = 0; dr < 3; dr++) {
    for (let dc = 0; dc < 3; dc++) {
      sum += CNN_IMG[r + dr][c + dc] * f.k[dr][dc];
    }
  }
  return sum / f.div;
}
function renderCnn() {
  const f = CNN_FILTERS[cnnKey];
  const r0 = Number(document.getElementById('cnnRow').value);
  const c0 = Number(document.getElementById('cnnCol').value);
  document.getElementById('cnnRowVal').textContent = String(r0);
  document.getElementById('cnnColVal').textContent = String(c0);
  document.getElementById('cnnFilterTabs').innerHTML = Object.entries(CNN_FILTERS).map(([id, obj]) => `<button type="button" class="seg-btn ${id === cnnKey ? 'active' : ''}" data-id="${id}">${obj.lbl}</button>`).join('');
  document.getElementById('cnnFilterTabs').querySelectorAll('.seg-btn').forEach((b) => b.addEventListener('click', () => { cnnKey = b.dataset.id; renderCnn(); }));

  let imgSvg = '';
  for (let r = 0; r < 5; r++) {
    for (let c = 0; c < 5; c++) {
      const v = CNN_IMG[r][c];
      const inWin = r >= r0 && r < r0 + 3 && c >= c0 && c < c0 + 3;
      imgSvg += `<rect x="${12 + c * 28}" y="${28 + r * 28}" width="26" height="26" rx="3" fill="${v ? '#38bdf8' : 'rgba(15,23,42,0.5)'}" opacity="${v ? 0.78 : 1}" stroke="${inWin ? '#fb923c' : 'var(--border)'}" stroke-width="${inWin ? 2.2 : 1}"/>`;
      imgSvg += `<text x="${25 + c * 28}" y="${45 + r * 28}" text-anchor="middle" fill="${v ? '#0f172a' : 'var(--muted)'}" font-size="10.5" font-weight="700">${v}</text>`;
    }
  }
  let kerSvg = '';
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 3; c++) {
      const kv = f.k[r][c];
      kerSvg += `<rect x="${182 + c * 28}" y="${56 + r * 28}" width="26" height="26" rx="3" fill="${kv > 0 ? 'rgba(52,211,153,0.28)' : kv < 0 ? 'rgba(251,146,60,0.28)' : 'rgba(148,163,184,0.14)'}" stroke="var(--border)"/>`;
      kerSvg += `<text x="${195 + c * 28}" y="${73 + r * 28}" text-anchor="middle" fill="var(--text)" font-size="10.5" font-weight="700">${kv}</text>`;
    }
  }
  let outSvg = '';
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 3; c++) {
      const val = cnnConvAt(r, c, f);
      const act = r === r0 && c === c0;
      outSvg += `<rect x="${296 + c * 32}" y="${56 + r * 28}" width="30" height="26" rx="3" fill="${act ? 'rgba(167,139,250,0.45)' : 'rgba(167,139,250,0.14)'}" stroke="${act ? '#fb923c' : '#a78bfa'}" stroke-width="${act ? 2.4 : 1.2}"/>`;
      outSvg += `<text x="${311 + c * 32}" y="${73 + r * 28}" text-anchor="middle" fill="var(--text)" font-size="9.5" font-weight="700">${f.div === 1 ? val : val.toFixed(1)}</text>`;
    }
  }
  const activeOut = cnnConvAt(r0, c0, f);
  document.getElementById('cnnSvg').innerHTML = `
  <svg viewBox="0 0 410 182">
    <text x="82" y="18" text-anchor="middle" fill="#38bdf8" font-size="10.5" font-weight="700">5×5 Input Image (L-shape)</text>
    ${imgSvg}
    <text x="167" y="102" text-anchor="middle" fill="#fb923c" font-size="14" font-weight="700">×</text>
    <text x="224" y="46" text-anchor="middle" fill="#34d399" font-size="10" font-weight="700">3×3 Filter</text>
    ${kerSvg}
    <text x="281" y="102" text-anchor="middle" fill="var(--muted)" font-size="14" font-weight="700">=</text>
    <text x="344" y="46" text-anchor="middle" fill="#a78bfa" font-size="10" font-weight="700">3×3 Feature Map</text>
    ${outSvg}
  </svg>`;
  document.getElementById('cnnMeta').innerHTML = `<strong>Output cell (${r0}, ${c0}) = ${f.div === 1 ? activeOut : activeOut.toFixed(2)}</strong> · ${f.desc}`;
}
document.getElementById('cnnRow').addEventListener('input', renderCnn);
document.getElementById('cnnCol').addEventListener('input', renderCnn);
document.getElementById('cnnNextBtn').addEventListener('click', () => {
  let r = Number(document.getElementById('cnnRow').value);
  let c = Number(document.getElementById('cnnCol').value) + 1;
  if (c > 2) { c = 0; r = (r + 1) % 3; }
  document.getElementById('cnnRow').value = String(r);
  document.getElementById('cnnCol').value = String(c);
  renderCnn();
});

// --- 2B-2. Live Training Loop: Epoch & Loss Curve ---
let epCount = 12;
function epCurveData() {
  const mode = document.getElementById('epMode').value;
  const lr = document.getElementById('epLr').value;
  const speed = lr === 'slow' ? 0.055 : lr === 'high' ? 0.24 : 0.14;
  const wobble = lr === 'high' ? 0.09 : 0.015;
  const pts = [];
  for (let e = 1; e <= 30; e++) {
    const tr = Math.max(0.06, 0.96 * Math.exp(-speed * e) + 0.04 + Math.sin(e * 2.1) * wobble);
    const overPenalty = mode === 'overfit' && e > 10 ? 0.028 * (e - 10) : 0;
    const va = Math.max(0.14, 0.98 * Math.exp(-speed * 0.85 * e) + 0.14 + overPenalty + Math.cos(e * 1.7) * wobble);
    pts.push({ e, tr: Math.min(1.05, tr), va: Math.min(1.05, va) });
  }
  return pts;
}
function renderEpochs() {
  const data = epCurveData().slice(0, epCount);
  const mapX = (e) => 34 + ((e - 1) / 29) * 356;
  const mapY = (l) => 142 - Math.min(1.05, l) * 112;
  const trLine = data.map((d) => `${mapX(d.e).toFixed(1)},${mapY(d.tr).toFixed(1)}`).join(' ');
  const vaLine = data.map((d) => `${mapX(d.e).toFixed(1)},${mapY(d.va).toFixed(1)}`).join(' ');
  let best = data[0];
  data.forEach((d) => { if (d.va < best.va) best = d; });
  const showStop = document.getElementById('epMode').value === 'overfit' && epCount > 12;
  document.getElementById('epSvg').innerHTML = `
  <svg viewBox="0 0 410 165">
    <line x1="34" y1="142" x2="390" y2="142" stroke="var(--border)"/>
    <line x1="34" y1="22" x2="34" y2="142" stroke="var(--border)"/>
    ${showStop ? `<line x1="${mapX(best.e).toFixed(1)}" y1="22" x2="${mapX(best.e).toFixed(1)}" y2="142" stroke="#34d399" stroke-width="1.8" stroke-dasharray="4,3"/><text x="${mapX(best.e).toFixed(1)}" y="18" text-anchor="middle" fill="#34d399" font-size="9" font-weight="700">Early Stop (Ep ${best.e})</text>` : ''}
    <polyline points="${trLine}" fill="none" stroke="#38bdf8" stroke-width="2.4"/>
    <polyline points="${vaLine}" fill="none" stroke="#fb923c" stroke-width="2.4"/>
    <circle cx="${mapX(best.e).toFixed(1)}" cy="${mapY(best.va).toFixed(1)}" r="4.5" fill="#34d399"/>
    <text x="42" y="34" fill="#38bdf8" font-size="9.5" font-weight="700">— Train Loss</text>
    <text x="122" y="34" fill="#fb923c" font-size="9.5" font-weight="700">— Validation Loss</text>
    <text x="212" y="158" text-anchor="middle" fill="var(--muted)" font-size="9.5">Epochs (1 → ${epCount} / 30)</text>
  </svg>`;
  const last = data[data.length - 1];
  document.getElementById('epMeta').innerHTML = showStop
    ? `<strong style="color:var(--accent-2)">Early Stopping triggered at Epoch ${best.e}</strong> (Val Loss ${best.va.toFixed(2)}). After that, Train keeps dropping (${last.tr.toFixed(2)}) while Val climbs (${last.va.toFixed(2)}) = overfitting!`
    : `Epoch <strong>${epCount}</strong>: Train Loss = <strong>${last.tr.toFixed(2)}</strong> · Val Loss = <strong>${last.va.toFixed(2)}</strong> · Best Val = ${best.va.toFixed(2)} (Ep ${best.e}).`;
}
document.getElementById('epMode').addEventListener('change', renderEpochs);
document.getElementById('epLr').addEventListener('change', renderEpochs);
document.getElementById('epStepBtn').addEventListener('click', () => { epCount = Math.min(30, epCount + 5); renderEpochs(); });
document.getElementById('epRunBtn').addEventListener('click', () => { epCount = 30; renderEpochs(); });
document.getElementById('epResetBtn').addEventListener('click', () => { epCount = 5; renderEpochs(); });

// --- 3. Frameworks Grid ---
const FWS = [
  ['PyTorch ↗', 'Meta / Open · Research & LLMs', 'Pythonic dynamic debugging, industry standard for research & Hugging Face.', 'https://pytorch.org/tutorials/'],
  ['TensorFlow / Keras ↗', 'Google · Production & Mobile', 'Mature TFLite mobile deployment, TF Serving & beginner-friendly Keras API.', 'https://www.tensorflow.org/tutorials'],
  ['JAX / Flax ↗', 'Google DeepMind · XLA Speed', 'Ultra-fast TPU/GPU compilation (jit/vmap/grad) for frontier ML & physics.', 'https://jax.readthedocs.io/'],
  ['Hugging Face ↗', 'Foundation Models Hub', 'Download & fine-tune pre-trained LLMs, vision & audio models in 3 lines.', 'https://huggingface.co/docs/transformers'],
  ['ONNX Runtime ↗', 'Fast Cross-Platform Serving', 'Export PyTorch/TF once and run fast inference in C++, Rust or edge devices.', 'https://onnxruntime.ai/'],
];
document.getElementById('fwGrid').innerHTML = FWS.map(([n, sub, d, url]) => `<a class="card" href="${url}" target="_blank" rel="noopener"><strong>${n}</strong><span style="color:var(--muted);font-size:11.5px;display:block;margin-bottom:4px;">${sub}</span><span>${d}</span></a>`).join('');

// --- 4A. Activations & Derivatives ---
let actId = 'relu';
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
  document.getElementById('actSvg').innerHTML = `<svg viewBox="0 0 390 175"><line x1="30" y1="95" x2="370" y2="95" stroke="var(--border)"/><line x1="200" y1="12" x2="200" y2="164" stroke="var(--border)"/><polyline points="${ptsF.join(' ')}" fill="none" stroke="#38bdf8" stroke-width="2.5"/><polyline points="${ptsD.join(' ')}" fill="none" stroke="#fb923c" stroke-width="2" stroke-dasharray="4,3"/><text x="14" y="18" fill="#38bdf8" font-size="10.5" font-weight="700">— f(x): ${a.lbl}</text><text x="130" y="18" fill="#fb923c" font-size="10.5" font-weight="700">-- f'(x): Slope</text></svg>`;
  document.getElementById('actMeta').textContent = a.note;
}

// --- 4B. Self-Attention Spotlight ---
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
  document.getElementById('attnMeta').textContent = tau < 0.8 ? 'Laser beam focus: puts almost all spotlight onto 1 strongest word!' : tau > 1.5 ? 'Soft broad lamp: spreads attention evenly across every word.' : 'Balanced spotlight: highlights the most relevant context words.';
}
document.getElementById('attnTemp').addEventListener('input', renderAttn);

// --- 5. Generative Models (Rich Visual Guides, Analogies & Subtypes) ---
let genId = 'diffusion';
const GENS = [
  {
    id: 'gan',
    lbl: 'GAN: Forger vs Detective',
    analogy: 'An <strong>art forger (Generator)</strong> tries to paint realistic fake photos while a <strong>detective (Discriminator)</strong> tries to catch them. Both practice against each other until the fakes look real!',
    steps: ['Start with random noise vector <code>z</code> (a random seed).', '<strong>Generator (G)</strong> paints a fake image from <code>z</code>.', '<strong>Discriminator (D)</strong> sees both Real photos &amp; Fake images and scores Real vs Fake.', 'Both get feedback: G gets better at fooling D; D gets better at spotting flaws!'],
    subs: ['<strong>DCGAN</strong> — uses CNNs for crisp image generation.', '<strong>StyleGAN</strong> — ultra-realistic faces with style sliders.', '<strong>CycleGAN / Pix2Pix</strong> — turns sketches → photos or horses → zebras!'],
    use: '<strong>Best for:</strong> Fast <strong>1-step</strong> image upscaling, face restoration &amp; style transfer.<br><strong>Watch out:</strong> Tricky to train (<em>mode collapse</em> — forger keeps drawing the same 1 face!).',
    svg: () => `<svg viewBox="0 0 760 165">
      <rect x="20" y="52" width="108" height="58" rx="8" fill="rgba(148,163,184,0.16)" stroke="var(--muted)" stroke-width="1.8"/><text x="74" y="76" text-anchor="middle" fill="var(--text)" font-size="11" font-weight="700">Random Noise</text><text x="74" y="95" text-anchor="middle" fill="var(--muted)" font-size="9.5">Seed vector z</text>
      <line x1="128" y1="81" x2="174" y2="81" stroke="#38bdf8" stroke-width="2.5"/>
      <rect x="174" y="42" width="150" height="78" rx="10" fill="rgba(56,189,248,0.16)" stroke="#38bdf8" stroke-width="2"/><text x="249" y="70" text-anchor="middle" fill="#38bdf8" font-size="11.5" font-weight="700">Generator (Forger)</text><text x="249" y="90" text-anchor="middle" fill="var(--text)" font-size="10">Paints a fake image</text><text x="249" y="106" text-anchor="middle" fill="var(--muted)" font-size="9.5">Goal: fool the Detective</text>
      <line x1="324" y1="81" x2="386" y2="81" stroke="#fb923c" stroke-width="2.5"/><text x="355" y="73" text-anchor="middle" fill="#fb923c" font-size="9.5" font-weight="700">Fake</text>
      <rect x="386" y="16" width="146" height="36" rx="7" fill="rgba(52,211,153,0.16)" stroke="#34d399"/><text x="459" y="38" text-anchor="middle" fill="#34d399" font-size="10.5" font-weight="700">Real Training Photos</text>
      <line x1="459" y1="52" x2="459" y2="64" stroke="#34d399" stroke-width="2"/>
      <rect x="386" y="64" width="166" height="62" rx="10" fill="rgba(251,146,60,0.16)" stroke="#fb923c" stroke-width="2"/><text x="469" y="90" text-anchor="middle" fill="#fb923c" font-size="11.5" font-weight="700">Discriminator (Detective)</text><text x="469" y="110" text-anchor="middle" fill="var(--text)" font-size="10">Real or Fake? (0–100%)</text>
      <path d="M469,126 L469,150 L249,150 L249,120" fill="none" stroke="#a78bfa" stroke-width="2" stroke-dasharray="5,4"/>
      <text x="359" y="145" text-anchor="middle" fill="#a78bfa" font-size="9.5" font-weight="700">← Feedback loop makes both sharper!</text>
      <line x1="552" y1="95" x2="598" y2="95" stroke="#34d399" stroke-width="2.5"/>
      <rect x="598" y="62" width="138" height="66" rx="10" fill="rgba(52,211,153,0.18)" stroke="#34d399" stroke-width="2"/><text x="667" y="90" text-anchor="middle" fill="#34d399" font-size="11.5" font-weight="700">Realistic Output</text><text x="667" y="109" text-anchor="middle" fill="var(--text)" font-size="10">Fast 1-step generation!</text>
    </svg>`,
  },
  {
    id: 'vae',
    lbl: 'VAE: Smart Zipper',
    analogy: 'A <strong>smart photo zipper</strong>. Instead of memorizing one exact code per photo, it saves a smooth <em>range</em> (mean + spread) so you can unzip brand-new, slightly varied images!',
    steps: ['<strong>Encoder</strong> compresses input photo into a <strong>mean (μ)</strong> and <strong>spread (σ)</strong>.', 'Sample a point <code>z = μ + σ·ε</code> from that smooth bell curve (the <em>reparameterization trick</em>).', '<strong>Decoder</strong> unzips <code>z</code> back into a full image.', 'Loss = <strong>Rebuild accurately</strong> + <strong>KL penalty</strong> (keep the map smooth!).'],
    subs: ['<strong>Standard VAE</strong> — smooth continuous latent space for interpolation.', '<strong>β-VAE</strong> — disentangles separate knobs (smile, hair, lighting).', '<strong>VQ-VAE</strong> — discrete codebooks (used inside Stable Diffusion &amp; audio tokens!).'],
    use: '<strong>Best for:</strong> Anomaly detection, drug molecule design, smooth morphing between 2 images, latent compression.<br><strong>Watch out:</strong> Plain VAEs can look slightly <em>blurrier</em> than Diffusion or GANs.',
    svg: () => `<svg viewBox="0 0 760 165">
      <rect x="20" y="42" width="122" height="80" rx="8" fill="rgba(56,189,248,0.16)" stroke="#38bdf8" stroke-width="2"/><text x="81" y="76" text-anchor="middle" fill="#38bdf8" font-size="11.5" font-weight="700">Input Photo</text><text x="81" y="96" text-anchor="middle" fill="var(--muted)" font-size="10">e.g. smiling face</text>
      <polygon points="158,34 282,58 282,106 158,130" fill="rgba(56,189,248,0.12)" stroke="#38bdf8" stroke-width="1.8"/><text x="218" y="86" text-anchor="middle" fill="#38bdf8" font-size="11.5" font-weight="700">Encoder (Zip)</text>
      <rect x="298" y="38" width="164" height="88" rx="10" fill="rgba(251,146,60,0.18)" stroke="#fb923c" stroke-width="2"/><text x="380" y="64" text-anchor="middle" fill="#fb923c" font-size="11" font-weight="700">Smooth Latent Map</text><text x="380" y="86" text-anchor="middle" fill="var(--text)" font-size="10.5">Mean μ &amp; Spread σ</text><text x="380" y="106" text-anchor="middle" fill="var(--muted)" font-size="9.5">Pick nearby point z = μ + σ·ε</text>
      <polygon points="478,58 602,34 602,130 478,106" fill="rgba(52,211,153,0.12)" stroke="#34d399" stroke-width="1.8"/><text x="542" y="86" text-anchor="middle" fill="#34d399" font-size="11.5" font-weight="700">Decoder (Unzip)</text>
      <rect x="618" y="42" width="122" height="80" rx="8" fill="rgba(52,211,153,0.18)" stroke="#34d399" stroke-width="2"/><text x="679" y="76" text-anchor="middle" fill="#34d399" font-size="11.5" font-weight="700">New Variation</text><text x="679" y="96" text-anchor="middle" fill="var(--muted)" font-size="10">similar new face!</text>
      <text x="380" y="152" text-anchor="middle" fill="var(--muted)" font-size="10.5">KL loss keeps the map smooth with NO gaps — so random points decode into believable images!</text>
    </svg>`,
  },
  {
    id: 'flow',
    lbl: 'Flow: Reversible Sculptor',
    analogy: 'Molding <strong>plain bell-curve clay</strong> into a detailed statue using ONLY <strong>100% undoable (reversible) moves</strong> — so you can always walk forward OR backward!',
    steps: ['Start with a simple, easy distribution (standard Gaussian noise <code>z</code>).', 'Apply a chain of <strong>invertible math layers</strong> (<code>f₁, f₂, ..., fₖ</code>) to warp clay into data <code>x</code>.', 'Because every step is undoable, you compute the <strong>exact probability density</strong> of any image!'],
    subs: ['<strong>RealNVP / Glow</strong> — coupling layers that are fast to invert.', '<strong>Neural ODE / Flow Matching</strong> — smooth continuous path (powers modern <strong>Flux &amp; SD3</strong>!).'],
    use: '<strong>Best for:</strong> Exact probability scoring, physics simulations, speech audio &amp; modern <strong>Flow Matching</strong> image generators.<br><strong>Watch out:</strong> Invertible layers are stricter and need heavier compute than plain MLPs.',
    svg: () => `<svg viewBox="0 0 760 165">
      <rect x="24" y="42" width="144" height="80" rx="10" fill="rgba(56,189,248,0.16)" stroke="#38bdf8" stroke-width="2"/><text x="96" y="76" text-anchor="middle" fill="#38bdf8" font-size="11.5" font-weight="700">Simple Clay (z)</text><text x="96" y="96" text-anchor="middle" fill="var(--muted)" font-size="10">Standard Bell Curve</text>
      <line x1="168" y1="68" x2="226" y2="68" stroke="#34d399" stroke-width="2.5"/><text x="197" y="60" text-anchor="middle" fill="#34d399" font-size="9.5" font-weight="700">f(z) →</text>
      <line x1="226" y1="96" x2="168" y2="96" stroke="#fb923c" stroke-width="2.5"/><text x="197" y="114" text-anchor="middle" fill="#fb923c" font-size="9.5" font-weight="700">← f⁻¹(x)</text>
      <rect x="226" y="34" width="308" height="96" rx="10" fill="rgba(167,139,250,0.16)" stroke="#a78bfa" stroke-width="2.2"/><text x="380" y="66" text-anchor="middle" fill="#a78bfa" font-size="12" font-weight="700">Chain of Reversible Layers (f₁ → f₂ → f₃)</text><text x="380" y="88" text-anchor="middle" fill="var(--text)" font-size="10.5">Every twist &amp; stretch can be undone with ZERO info lost</text><text x="380" y="110" text-anchor="middle" fill="var(--muted)" font-size="9.5">Tracks volume change via Jacobian determinant</text>
      <line x1="534" y1="68" x2="592" y2="68" stroke="#34d399" stroke-width="2.5"/><text x="563" y="60" text-anchor="middle" fill="#34d399" font-size="9.5" font-weight="700">Generate →</text>
      <line x1="592" y1="96" x2="534" y2="96" stroke="#fb923c" stroke-width="2.5"/><text x="563" y="114" text-anchor="middle" fill="#fb923c" font-size="9.5" font-weight="700">← Exact Odds</text>
      <rect x="592" y="42" width="144" height="80" rx="10" fill="rgba(52,211,153,0.18)" stroke="#34d399" stroke-width="2"/><text x="664" y="76" text-anchor="middle" fill="#34d399" font-size="11.5" font-weight="700">Complex Data (x)</text><text x="664" y="96" text-anchor="middle" fill="var(--muted)" font-size="10">Image / Audio / Physics</text>
      <text x="380" y="154" text-anchor="middle" fill="var(--muted)" font-size="10.5">Only generative family giving exact log-likelihood p(x) directly — no approximation needed!</text>
    </svg>`,
  },
  {
    id: 'diffusion',
    lbl: 'Diffusion: Clear TV Static',
    analogy: 'Starting with pure <strong>TV static snow</strong> and gently wiping away tiny specks of noise 20–50 times until a crystal-clear photo appears!',
    steps: ['<strong>Training (Forward):</strong> Take a real photo and slowly add static noise over <code>T</code> steps until it is pure snow.', 'Train a neural net (<strong>U-Net / DiT</strong>) to <em>guess which noise was just added</em>.', '<strong>Generating (Reverse):</strong> Start from pure random snow + text prompt → subtract predicted noise step-by-step → crisp photo!'],
    subs: ['<strong>DDPM</strong> — original slow 1000-step denoiser.', '<strong>DDIM / LCM</strong> — fast 4–25 step samplers.', '<strong>Latent Diffusion (Stable Diffusion)</strong> — denoises inside a tiny VAE zip code (10× faster!).', '<strong>DiT (Sora, SD3, Flux)</strong> — replaces U-Net with a Transformer backbone.'],
    use: '<strong>Best for:</strong> Highest-quality image, art &amp; video generation (<strong>Midjourney, Stable Diffusion, Sora, Imagen</strong>).<br><strong>Watch out:</strong> Slower than GANs because it loops multiple denoising steps.',
    svg: () => `<svg viewBox="0 0 760 165">
      <rect x="20" y="34" width="142" height="82" rx="10" fill="rgba(251,146,60,0.18)" stroke="#fb923c" stroke-width="2"/><text x="91" y="64" text-anchor="middle" fill="#fb923c" font-size="11.5" font-weight="700">Step T: TV Static</text><text x="91" y="84" text-anchor="middle" fill="var(--text)" font-size="10">Pure random noise (xₜ)</text><text x="91" y="102" text-anchor="middle" fill="var(--muted)" font-size="9">░░░░▓▒░▓░▒</text>
      <line x1="162" y1="75" x2="206" y2="75" stroke="#a78bfa" stroke-width="2.5"/>
      <rect x="206" y="34" width="150" height="82" rx="10" fill="rgba(167,139,250,0.18)" stroke="#a78bfa" stroke-width="2"/><text x="281" y="64" text-anchor="middle" fill="#a78bfa" font-size="11" font-weight="700">Denoise Step t−1</text><text x="281" y="84" text-anchor="middle" fill="var(--text)" font-size="10">Rough shapes emerge</text><text x="281" y="102" text-anchor="middle" fill="var(--muted)" font-size="9">"A cat wearing sunglasses"</text>
      <line x1="356" y1="75" x2="400" y2="75" stroke="#38bdf8" stroke-width="2.5"/>
      <rect x="400" y="34" width="154" height="82" rx="10" fill="rgba(56,189,248,0.16)" stroke="#38bdf8" stroke-width="2"/><text x="477" y="64" text-anchor="middle" fill="#38bdf8" font-size="11" font-weight="700">Repeat 20–50× Steps</text><text x="477" y="84" text-anchor="middle" fill="var(--text)" font-size="10">U-Net / DiT removes</text><text x="477" y="102" text-anchor="middle" fill="var(--muted)" font-size="9">tiny noise specks each loop</text>
      <line x1="554" y1="75" x2="598" y2="75" stroke="#34d399" stroke-width="2.5"/>
      <rect x="598" y="34" width="142" height="82" rx="10" fill="rgba(52,211,153,0.18)" stroke="#34d399" stroke-width="2"/><text x="669" y="64" text-anchor="middle" fill="#34d399" font-size="11.5" font-weight="700">Step 0: Crisp x₀</text><text x="669" y="84" text-anchor="middle" fill="var(--text)" font-size="10">Sharp Final Photo!</text><text x="669" y="102" text-anchor="middle" fill="var(--muted)" font-size="9">🐱🕶️ HD Output</text>
      <text x="380" y="146" text-anchor="middle" fill="var(--muted)" font-size="10.5">Think of a sculptor brushing away dust little by little — way easier than painting a whole photo in 1 shot!</text>
    </svg>`,
  },
];
function renderGen() {
  document.getElementById('genTabs').innerHTML = GENS.map((g) => `<button type="button" class="seg-btn ${g.id === genId ? 'active' : ''}" data-id="${g.id}">${g.lbl}</button>`).join('');
  document.getElementById('genTabs').querySelectorAll('.seg-btn').forEach((b) => b.addEventListener('click', () => { genId = b.dataset.id; renderGen(); }));
  const cur = GENS.find((g) => g.id === genId);
  document.getElementById('genSvg').innerHTML = cur.svg();
  document.getElementById('genCards').innerHTML = [
    ['card why-card', `${cur.lbl} — Everyday Analogy`, cur.analogy],
    ['card', 'How It Works (Step-by-Step)', `<ol class="sub-list">${cur.steps.map((s) => `<li>${s}</li>`).join('')}</ol>`],
    ['card subtype-card', 'Key Subtypes & Variants', `<ul class="sub-list">${cur.subs.map((s) => `<li>${s}</li>`).join('')}</ul>`],
    ['card warn-card', 'Best For & Watch Out', cur.use],
  ].map(([cls, h, body]) => `<div class="${cls}"><strong>${h}</strong><span>${body}</span></div>`).join('');
}

// --- 6. Curriculum Modules & gcp-ml-hands-on Bridge ---
const TREE = 'https://github.com/amirthaganeshp/deep-learning-foundations-lab/tree/main';
const GCP = 'https://github.com/amirthaganeshp/gcp-ml-hands-on/tree/main';
const MODS = [
  ['00_core_concepts_architectures_and_frameworks', 'Start Here: What/Why/Subtypes, Backprop, Generalization & Tooling', `${TREE}/00_core_concepts_architectures_and_frameworks`],
  ['01_foundations_probability_and_info_theory', 'Ch. 1–5 & App. A–C: Bayes, Entropy, KL, Regression & ROC', `${TREE}/01_foundations_probability_and_info_theory`],
  ['02_deep_networks_optimization_and_backprop', 'Ch. 6–9: Deep Nets, Adam, LayerNorm, Backprop & ResNet', `${TREE}/02_deep_networks_optimization_and_backprop`],
  ['03_cnns_vision_and_gnns', 'Ch. 10 & 13: Convolutions, U-Net, IoU/NMS & GCN/GAT', `${TREE}/03_cnns_vision_and_gnns`],
  ['04_structured_models_and_transformers', 'Ch. 11–12: D-Sep, Self-Attention, BERT/GPT/T5 & ViT', `${TREE}/04_structured_models_and_transformers`],
  ['05_sampling_and_latent_variables', 'Ch. 14–16: MCMC, Gibbs, Langevin, EM/ELBO, PCA/ICA', `${TREE}/05_sampling_and_latent_variables`],
  ['06_generative_models_and_gcp_bridge', 'Ch. 17–20: GAN, Flow, VAE & Diffusion + Cloud Bridge', `${TREE}/06_generative_models_and_gcp_bridge`],
  ['gcp-ml-hands-on / 04_frameworks ↗', 'Same CNN implemented in TensorFlow, PyTorch & JAX', `${GCP}/04_frameworks`],
];
document.getElementById('modGrid').innerHTML = MODS.map(([n, d, url]) => `<a class="card" href="${url}" target="_blank" rel="noopener"><strong>${n.includes('↗') ? n : `${n} ↗`}</strong><span>${d}</span></a>`).join('');

renderCore();
renderFb();
renderGd();
renderSingle();
renderXor();
renderBv();
renderDrop(false);
renderNets();
renderCnn();
renderEpochs();
renderAct();
renderAttn();
renderGen();
