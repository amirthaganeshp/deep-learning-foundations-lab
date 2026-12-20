const t = document.getElementById('themeToggle');
if (t) {
  t.addEventListener('click', () => {
    const c = document.documentElement.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', c);
    try { localStorage.setItem('theme', c); } catch (e) {}
  });
}

// --- 0. Core Building Blocks ---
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
document.getElementById('coreCards').innerHTML = [
  ['1. Neurons, Weights & Biases', 'Multiply each input by its importance weight (w), add shift (b): z = w₁x₁ + w₂x₂ + b.'],
  ['2. Activation Functions', 'Nonlinear bends (ReLU, Sigmoid, Tanh, Softmax) let networks learn curves, not just straight lines.'],
  ['3. Forward Propagation', 'Data flows left-to-right layer by layer to produce prediction ŷ.'],
  ['4. Loss Functions', 'Measures how wrong ŷ is vs true answer y (MSE for prices, Cross-Entropy for classes).'],
  ['5. Backprop & Gradient Descent', 'Flows backward computing gradients so Adam/SGD nudge weights to shrink loss.'],
].map(([k, v]) => `<div class="card"><strong>${k}</strong><span>${v}</span></div>`).join('');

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
      <line x1="220" y1="82" x2="296" y2="82" stroke="#fb923c" stroke-width="2.5"/>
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

// --- 2. All 10 Neural Network Categories ---
let netId = 'perceptron';
const NETS = [
  { id: 'perceptron', lbl: '1. Perceptron', idea: 'Single neuron drawing one straight separating line.', where: 'Teaching fundamentals, linearly separable binary checks.', svg: () => `<svg viewBox="0 0 360 120"><circle cx="60" cy="36" r="14" fill="#38bdf8"/><circle cx="60" cy="84" r="14" fill="#34d399"/><line x1="74" y1="36" x2="184" y2="60" stroke="var(--muted)" stroke-width="2"/><line x1="74" y1="84" x2="184" y2="60" stroke="var(--muted)" stroke-width="2"/><circle cx="204" cy="60" r="22" fill="#a78bfa"/><text x="204" y="64" text-anchor="middle" fill="#0f172a" font-size="11" font-weight="700">Σ+f</text><line x1="226" y1="60" x2="290" y2="60" stroke="#fb923c" stroke-width="2.5"/><text x="300" y="64" fill="var(--text)" font-size="11">ŷ</text></svg>` },
  { id: 'mlp', lbl: '2. MLP (Tabular)', idea: 'Stacked dense hidden layers combining all spreadsheet features.', where: 'Credit risk, churn prediction, pricing on structured tables.', svg: () => `<svg viewBox="0 0 360 120">${[30, 60, 90].map((y1) => [24, 60, 96].map((y2) => `<line x1="60" y1="${y1}" x2="165" y2="${y2}" stroke="rgba(148,163,184,0.35)"/><line x1="165" y1="${y2}" x2="275" y2="60" stroke="rgba(148,163,184,0.35)"/>`).join('')).join('')}${[30, 60, 90].map((y) => `<circle cx="60" cy="${y}" r="10" fill="#38bdf8"/>`).join('')}${[24, 60, 96].map((y) => `<circle cx="165" cy="${y}" r="10" fill="#34d399"/>`).join('')}<circle cx="275" cy="60" r="12" fill="#fb923c"/></svg>` },
  { id: 'cnn', lbl: '3. CNN (Images)', idea: 'Sliding 3×3 filter windows detect edges → textures → full objects.', where: 'Medical X-rays, autonomous driving, facial/object detection.', svg: () => `<svg viewBox="0 0 360 120"><rect x="24" y="24" width="66" height="66" rx="4" fill="rgba(56,189,248,0.18)" stroke="#38bdf8"/><rect x="34" y="34" width="24" height="24" fill="#fb923c" opacity="0.65"/><text x="118" y="62" fill="var(--muted)" font-size="14">→</text><rect x="148" y="30" width="44" height="54" rx="4" fill="#34d399" opacity="0.7"/><text x="218" y="62" fill="var(--muted)" font-size="14">→</text><rect x="248" y="42" width="84" height="30" rx="6" fill="#a78bfa"/><text x="290" y="61" text-anchor="middle" fill="#0f172a" font-size="10.5" font-weight="700">Cat 94%</text></svg>` },
  { id: 'rnn', lbl: '4. RNN / LSTM / GRU', idea: 'Passes a hidden "memory note" step-by-step across sequences.', where: 'Classic speech, sensor streams, stock/weather sequences.', svg: () => `<svg viewBox="0 0 360 120">${[50, 150, 250].map((x, i) => `<rect x="${x}" y="38" width="62" height="44" rx="8" fill="rgba(52,211,153,0.18)" stroke="#34d399"/><text x="${x + 31}" y="64" text-anchor="middle" fill="var(--text)" font-size="10.5" font-weight="700">Cell t+${i}</text>${i < 2 ? `<line x1="${x + 62}" y1="60" x2="${x + 100}" y2="60" stroke="#fb923c" stroke-width="2.5"/>` : ''}`).join('')}<text x="180" y="106" text-anchor="middle" fill="#fb923c" font-size="10">Memory state passes step-by-step →</text></svg>` },
  { id: 'trans', lbl: '5. Transformers', idea: 'Reads ALL words simultaneously with a spotlight linking related tokens.', where: 'LLMs (ChatGPT, Gemini), translation, code gen, ViT vision.', svg: () => `<svg viewBox="0 0 360 120"><text x="60" y="34" text-anchor="middle" fill="#38bdf8" font-size="11" font-weight="700">animal</text><text x="180" y="34" text-anchor="middle" fill="var(--muted)" font-size="11">street</text><text x="295" y="34" text-anchor="middle" fill="#fb923c" font-size="11" font-weight="700">it</text><path d="M295,42 Q180,108 60,42" fill="none" stroke="#38bdf8" stroke-width="4"/><path d="M295,42 Q235,76 180,42" fill="none" stroke="#94a3b8" stroke-width="1.5" opacity="0.5"/><text x="180" y="102" text-anchor="middle" fill="var(--muted)" font-size="10">Attention shines brightest link: "it" → "animal" (65%)</text></svg>` },
  { id: 'emb', lbl: '6. Embeddings', idea: 'Maps words or user IDs into coordinates where similar meanings sit close.', where: 'Semantic search, RAG vector DBs, music/movie discovery.', svg: () => `<svg viewBox="0 0 360 120"><circle cx="80" cy="40" r="6" fill="#38bdf8"/><text x="90" y="44" fill="var(--text)" font-size="10">King</text><circle cx="110" cy="64" r="6" fill="#38bdf8"/><text x="120" y="68" fill="var(--text)" font-size="10">Queen</text><circle cx="255" cy="76" r="6" fill="#fb923c"/><text x="265" y="80" fill="var(--text)" font-size="10">Apple</text><circle cx="275" cy="52" r="6" fill="#fb923c"/><text x="285" y="56" fill="var(--text)" font-size="10">Orange</text></svg>` },
  { id: 'ae', lbl: '7. Autoencoders', idea: 'Compresses input into a tiny bottleneck, then rebuilds the original.', where: 'Anomaly detection (high rebuild error!), image denoising, compression.', svg: () => `<svg viewBox="0 0 360 120"><polygon points="36,24 128,44 128,76 36,96" fill="rgba(56,189,248,0.2)" stroke="#38bdf8"/><rect x="148" y="46" width="54" height="28" rx="4" fill="#fb923c"/><text x="175" y="64" text-anchor="middle" fill="#0f172a" font-size="9.5" font-weight="700">Bottleneck</text><polygon points="222,44 316,24 316,96 222,76" fill="rgba(52,211,153,0.2)" stroke="#34d399"/></svg>` },
  { id: 'wd', lbl: '8. Wide & Deep', idea: 'Wide linear branch memorizes exact rules; Deep branch generalizes new combos.', where: 'App Store, e-commerce & ads recommendation ranking.', svg: () => `<svg viewBox="0 0 360 120"><rect x="30" y="20" width="170" height="28" rx="6" fill="rgba(56,189,248,0.18)" stroke="#38bdf8"/><text x="115" y="38" text-anchor="middle" fill="#38bdf8" font-size="10.5" font-weight="700">Wide Branch (Memorize)</text><rect x="30" y="68" width="170" height="28" rx="6" fill="rgba(52,211,153,0.18)" stroke="#34d399"/><text x="115" y="86" text-anchor="middle" fill="#34d399" font-size="10.5" font-weight="700">Deep Branch (Generalize)</text><rect x="242" y="44" width="90" height="32" rx="6" fill="#fb923c"/><text x="287" y="64" text-anchor="middle" fill="#0f172a" font-size="10.5" font-weight="700">Final Score</text></svg>` },
  { id: 'twotower', lbl: '9. Two-Tower Retrieval', idea: 'Encodes User & Item separately into vectors, matches fast via dot product.', where: 'Searching millions of YouTube videos or products in milliseconds.', svg: () => `<svg viewBox="0 0 360 120"><rect x="34" y="20" width="110" height="34" rx="6" fill="#38bdf8"/><text x="89" y="41" text-anchor="middle" fill="#0f172a" font-size="10.5" font-weight="700">User Tower</text><rect x="34" y="68" width="110" height="34" rx="6" fill="#34d399"/><text x="89" y="89" text-anchor="middle" fill="#0f172a" font-size="10.5" font-weight="700">Item Tower</text><circle cx="255" cy="60" r="24" fill="#fb923c"/><text x="255" y="64" text-anchor="middle" fill="#0f172a" font-size="10.5" font-weight="700">u · v</text></svg>` },
  { id: 'gnn', lbl: '10. GNN (Graphs)', idea: 'Nodes pass messages to connected neighbors across irregular graphs.', where: 'Drug molecules, AML fraud rings, social communities.', svg: () => `<svg viewBox="0 0 360 120"><line x1="180" y1="60" x2="90" y2="30" stroke="var(--muted)" stroke-width="2"/><line x1="180" y1="60" x2="100" y2="95" stroke="var(--muted)" stroke-width="2"/><line x1="180" y1="60" x2="265" y2="40" stroke="#fb923c" stroke-width="2.5"/><circle cx="180" cy="60" r="16" fill="#38bdf8"/><circle cx="90" cy="30" r="10" fill="#34d399"/><circle cx="100" cy="95" r="10" fill="#34d399"/><circle cx="265" cy="40" r="11" fill="#fb923c"/></svg>` },
];
function renderNets() {
  document.getElementById('netTabs').innerHTML = NETS.map((n) => `<button type="button" class="seg-btn ${n.id === netId ? 'active' : ''}" data-id="${n.id}">${n.lbl}</button>`).join('');
  document.getElementById('netTabs').querySelectorAll('.seg-btn').forEach((b) => b.addEventListener('click', () => { netId = b.dataset.id; renderNets(); }));
  const cur = NETS.find((n) => n.id === netId);
  document.getElementById('netSvg').innerHTML = cur.svg();
  document.getElementById('netCards').innerHTML = `<div class="card"><strong>${cur.lbl} — Plain-English Idea</strong><span>${cur.idea}</span></div><div class="card"><strong>Used Where</strong><span>${cur.where}</span></div>`;
}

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

// --- 5. Generative Models (Plain-English Analogies) ---
let genId = 'diffusion';
const GENS = [
  { id: 'gan', lbl: 'GAN: Forger vs Detective', svg: () => `<svg viewBox="0 0 380 120"><rect x="14" y="34" width="102" height="50" rx="6" fill="rgba(56,189,248,0.16)" stroke="#38bdf8"/><text x="65" y="56" text-anchor="middle" fill="#38bdf8" font-size="10.5" font-weight="700">Art Forger (G)</text><text x="65" y="72" text-anchor="middle" fill="var(--muted)" font-size="9">Paints fake images</text><rect x="145" y="34" width="102" height="50" rx="6" fill="rgba(251,146,60,0.16)" stroke="#fb923c"/><text x="196" y="56" text-anchor="middle" fill="#fb923c" font-size="10.5" font-weight="700">Detective (D)</text><text x="196" y="72" text-anchor="middle" fill="var(--muted)" font-size="9">Catches fakes</text><rect x="276" y="34" width="90" height="50" rx="6" fill="rgba(52,211,153,0.16)" stroke="#34d399"/><text x="321" y="63" text-anchor="middle" fill="#34d399" font-size="10.5" font-weight="700">Sharp Fake!</text></svg>`, cards: [['Everyday Analogy', 'An art forger competes against a detective until the fakes fool even experts.'], ['Real Use', 'Fast 1-step photo upscaling, face swap & CycleGAN style transfer.']] },
  { id: 'vae', lbl: 'VAE: Smart Zipper', svg: () => `<svg viewBox="0 0 380 120"><rect x="14" y="34" width="94" height="50" rx="6" fill="rgba(56,189,248,0.16)" stroke="#38bdf8"/><text x="61" y="56" text-anchor="middle" fill="#38bdf8" font-size="10.5" font-weight="700">Zip (Encoder)</text><text x="61" y="72" text-anchor="middle" fill="var(--muted)" font-size="9">Photo → Summary</text><rect x="134" y="34" width="112" height="50" rx="6" fill="rgba(251,146,60,0.16)" stroke="#fb923c"/><text x="190" y="63" text-anchor="middle" fill="#fb923c" font-size="10.5" font-weight="700">Smooth Blueprint</text><rect x="272" y="34" width="94" height="50" rx="6" fill="rgba(52,211,153,0.16)" stroke="#34d399"/><text x="319" y="56" text-anchor="middle" fill="#34d399" font-size="10.5" font-weight="700">Unzip (Decoder)</text><text x="319" y="72" text-anchor="middle" fill="var(--muted)" font-size="9">New variation!</text></svg>`, cards: [['Everyday Analogy', 'Compresses a photo into a smooth recipe (mean + spread), then draws new variations.'], ['Real Use', 'Anomaly detection, drug molecule search, latent image interpolation.']] },
  { id: 'flow', lbl: 'Flow: Reversible Sculptor', svg: () => `<svg viewBox="0 0 380 120"><rect x="14" y="34" width="84" height="50" rx="6" fill="rgba(56,189,248,0.16)" stroke="#38bdf8"/><text x="56" y="63" text-anchor="middle" fill="#38bdf8" font-size="10.5" font-weight="700">Simple Clay</text><rect x="128" y="34" width="124" height="50" rx="6" fill="rgba(167,139,250,0.16)" stroke="#a78bfa"/><text x="190" y="63" text-anchor="middle" fill="#a78bfa" font-size="10.5" font-weight="700">100% Reversible f↔f⁻¹</text><rect x="282" y="34" width="84" height="50" rx="6" fill="rgba(52,211,153,0.16)" stroke="#34d399"/><text x="324" y="63" text-anchor="middle" fill="#34d399" font-size="10.5" font-weight="700">Complex Data</text></svg>`, cards: [['Everyday Analogy', 'Molds plain clay into a statue using only reversible moves so you can compute exact odds.'], ['Real Use', 'Exact probability density modeling, physics & audio synthesis.']] },
  { id: 'diffusion', lbl: 'Diffusion: Clear TV Static', svg: () => `<svg viewBox="0 0 380 120"><rect x="14" y="34" width="84" height="50" rx="6" fill="rgba(251,146,60,0.16)" stroke="#fb923c"/><text x="56" y="63" text-anchor="middle" fill="#fb923c" font-size="10.5" font-weight="700">TV Static xₜ</text><rect x="128" y="34" width="124" height="50" rx="6" fill="rgba(167,139,250,0.16)" stroke="#a78bfa"/><text x="190" y="63" text-anchor="middle" fill="#a78bfa" font-size="10.5" font-weight="700">Wipe Noise Step-by-Step</text><rect x="282" y="34" width="84" height="50" rx="6" fill="rgba(52,211,153,0.16)" stroke="#34d399"/><text x="324" y="63" text-anchor="middle" fill="#34d399" font-size="10.5" font-weight="700">Crisp Photo x₀</text></svg>`, cards: [['Everyday Analogy', 'Starts from pure TV static snow and gently wipes away tiny specs of noise until an image appears!'], ['Real Use', 'Powers Midjourney, Stable Diffusion, Sora & modern image/video AI.']] },
];
function renderGen() {
  document.getElementById('genTabs').innerHTML = GENS.map((g) => `<button type="button" class="seg-btn ${g.id === genId ? 'active' : ''}" data-id="${g.id}">${g.lbl}</button>`).join('');
  document.getElementById('genTabs').querySelectorAll('.seg-btn').forEach((b) => b.addEventListener('click', () => { genId = b.dataset.id; renderGen(); }));
  const cur = GENS.find((g) => g.id === genId);
  document.getElementById('genSvg').innerHTML = cur.svg();
  document.getElementById('genCards').innerHTML = cur.cards.map(([k, v]) => `<div class="card"><strong>${k}</strong><span>${v}</span></div>`).join('');
}

// --- 6. Curriculum Modules & gcp-ml-hands-on Bridge ---
const TREE = 'https://github.com/amirthaganeshp/deep-learning-foundations-lab/tree/main';
const GCP = 'https://github.com/amirthaganeshp/gcp-ml-hands-on/tree/main';
const MODS = [
  ['00_core_concepts_architectures_and_frameworks', 'Start Here: Core blocks, Reg vs Class, 10 Net Types & Frameworks', `${TREE}/00_core_concepts_architectures_and_frameworks`],
  ['01_foundations_probability_and_info_theory', 'Ch. 1–5 & App. A–C: Bayes, Entropy, KL, Regression & ROC', `${TREE}/01_foundations_probability_and_info_theory`],
  ['02_deep_networks_optimization_and_backprop', 'Ch. 6–9: Deep Nets, Adam, LayerNorm, Backprop & ResNet', `${TREE}/02_deep_networks_optimization_and_backprop`],
  ['03_cnns_vision_and_gnns', 'Ch. 10 & 13: Convolutions, U-Net, IoU/NMS & GCN/GAT', `${TREE}/03_cnns_vision_and_gnns`],
  ['04_structured_models_and_transformers', 'Ch. 11–12: D-Sep, Self-Attention, BERT/GPT/T5 & ViT', `${TREE}/04_structured_models_and_transformers`],
  ['05_sampling_and_latent_variables', 'Ch. 14–16: MCMC, Gibbs, Langevin, EM/ELBO, PCA/ICA', `${TREE}/05_sampling_and_latent_variables`],
  ['06_generative_models_and_gcp_bridge', 'Ch. 17–20: GAN, Flow, VAE & Diffusion + Cloud Bridge', `${TREE}/06_generative_models_and_gcp_bridge`],
  ['gcp-ml-hands-on / 04_frameworks ↗', 'Same CNN implemented in TensorFlow, PyTorch & JAX', `${GCP}/04_frameworks`],
];
document.getElementById('modGrid').innerHTML = MODS.map(([n, d, url]) => `<a class="card" href="${url}" target="_blank" rel="noopener"><strong>${n.includes('↗') ? n : `${n} ↗`}</strong><span>${d}</span></a>`).join('');

renderSingle();
renderNets();
renderAct();
renderAttn();
renderGen();
