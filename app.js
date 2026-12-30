/* =====================================================================
   CRYLLION — configuration
   Paste your Pump.fun details here before deploying.
   ===================================================================== */
const CONFIG = {
  // Paste your real Pump.fun contract address here. Leave it empty ("") to show CA: COMING SOON.
  // Once a real address is filled in, the top-right CA box copies it on click.
  CONTRACT_ADDRESS: "",
  // Paste your X / Twitter profile URL here.
  X_URL: "https://x.com/cryllion",
  // Paste your GitHub repository URL here.
  GITHUB_URL: "https://github.com/cryllion/cryllion",
  TOKEN_CA: "",
  TREASURY_ADDRESS: "",
  PUMPFUN_URL: "",
  // Optional public website URL to include in the Share on X post. Leave empty to use the current page URL.
  SITE_URL: "https://cryllion.xyz",

  // Optional Cryllion fee-service API base URL (e.g. "https://cryllion-fees.up.railway.app").
  // Leave empty ("") to run completely locally in the browser.
  API_BASE_URL: "https://cryllion-production.up.railway.app",

  // Starting fee pool balance shown in the UI (SOL). Starts empty.
  initialPoolSol: 0,
  FEE_POOL_SOL: 0,

  PAYOUT_MIN_SCORE: 1,
  PAYOUT_MIN_SOL: 0.0001,
  // Optional minimum $CRYLLION holding (whole tokens) for daily payout eligibility.
  // 0 = any positive balance qualifies.
  // In server mode the server's MIN_HOLDING_TOKENS value replaces this.
  MIN_HOLDING_TOKENS: 0,
  PAYOUT_MAX_WINNERS: null,
  PAYOUT_TIERS: [
    { id: "top10pct", name: "TOP 10%", pct: 10, range: "Top 10% of divers", sharePct: 60, color: "#4eb6ff" },
    { id: "next30pct", name: "NEXT 30%", pct: 30, range: "Next 30% of divers", sharePct: 25, color: "#ce73f2" },
    { id: "bottom60pct", name: "BOTTOM 60%", pct: 60, range: "Bottom 60% of divers", sharePct: 15, color: "#5b94ce" },
  ],

  TIMER_SECONDS: 10,
  PROMPTS_PER_DIVE: 7,
  EPOCH_DATE: "2026-07-16",
  ALLOW_DEMO_WALLET: true,
};

const TIERS = {
  krillion: { id: "krillion", label: "MOONSHOT", points: 100, meters: 1000, color: "#4eb6ff", flavor: "The designated gem. Trench floor. Straight to the moon." },
  deep_cut: { id: "deep_cut", label: "SNIPER", points: 90, meters: 900, color: "#ce73f2", flavor: "True obscurity. Few go this deep." },
  rare: { id: "rare", label: "TRENCHER", points: 75, meters: 750, color: "#5b94ce", flavor: "Genuinely uncommon. Nice pull." },
  schooler: { id: "schooler", label: "JEET", points: 55, meters: 550, color: "#e0b84a", flavor: "Solid — swims with the school." },
  too_clever: { id: "too_clever", label: "TOO CLEVER", points: 40, meters: 400, color: "#7a6ce6", flavor: "A famously “obscure” pick. Everyone reaches for it." },
  plankton: { id: "plankton", label: "TOP BLASTER", points: 30, meters: 300, color: "#d7e1f2", flavor: "The answer everyone blurts out. Straight off the timeline." },
  miss: { id: "miss", label: "MISS", points: 0, meters: 0, color: "#a3b6d6", flavor: "Time ran out. You stayed at the surface." },
};
const TIER_ORDER = ["krillion", "deep_cut", "rare", "schooler", "too_clever", "plankton"];

var PROMPT_BANK = window.CRYLLION_PROMPTS || [];

const WALLETS = {
  phantom: { label: "Phantom", note: "Solana · Pump.fun native", install: "https://phantom.app/download" },
  solflare: { label: "Solflare", note: "Solana · SPL & SOL", install: "https://solflare.com/download" },
  metamask: { label: "MetaMask", note: "Solana · Wallet Standard", install: "https://metamask.io/download/" },
};

const el = (id) => document.getElementById(id);

function store(key, fallback) {
  try {
    const raw = localStorage.getItem("cryllion:" + key);
    return raw === null ? fallback : JSON.parse(raw);
  } catch {
    return fallback;
  }
}
function save(key, value) {
  try { localStorage.setItem("cryllion:" + key, JSON.stringify(value)); } catch { /* ignore */ }
}

function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
}
function shortAddress(a) {
  if (!a) return "";
  return a.length > 12 ? a.slice(0, 4) + "…" + a.slice(-4) : a;
}

function getApiBaseUrl() {
  const raw = (typeof window !== "undefined" && window.CRYLLION_API_BASE_URL) || CONFIG.API_BASE_URL || "";
  return String(raw).trim().replace(/\/+$/, "");
}
function isServerMode() {
  return Boolean(getApiBaseUrl());
}
function activeTimeZone() {
  return (state && state.serverDayTz) ? state.serverDayTz : (isServerMode() ? "UTC" : "America/New_York");
}
function etDateString(d) {
  return new Intl.DateTimeFormat("en-CA", { timeZone: activeTimeZone(), year: "numeric", month: "2-digit", day: "2-digit" }).format(d || new Date());
}
function diveNumber() {
  if (state && state.serverDiveNumber) return state.serverDiveNumber;
  const [y1, m1, d1] = CONFIG.EPOCH_DATE.split("-").map(Number);
  const [y2, m2, d2] = etDateString(new Date()).split("-").map(Number);
  return Math.max(1, Math.round((Date.UTC(y2, m2 - 1, d2) - Date.UTC(y1, m1 - 1, d1)) / 86400000) + 1);
}
function todayKey() {
  if (state && state.serverDayKey) return state.serverDayKey;
  return etDateString(new Date());
}

function normalizeText(raw) {
  return String(raw)
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/\+/g, " plus ")
    .replace(/([a-z0-9])-(?=\s|$)/g, "$1 minus")
    .replace(/[^a-z0-9\s]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}
function levenshtein(a, b) {
  const m = a.length, n = b.length;
  const dp = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cost);
    }
  }
  return dp[m][n];
}
function singularize(s) {
  if (s.length > 4 && s.endsWith("ies")) return s.slice(0, -3) + "y";
  if (s.length > 4 && s.endsWith("es") && /(s|x|z|ch|sh)es$/.test(s)) return s.slice(0, -2);
  if (s.length > 3 && s.endsWith("s") && !s.endsWith("ss")) return s.slice(0, -1);
  return s;
}
function gradeAnswer(prompt, rawInput) {
  const norm = normalizeText(rawInput);
  if (!norm) return { matched: null, tier: "miss" };
  const variants = [norm];
  const stripped = norm.replace(/^(a|an|the) /, "");
  if (stripped && stripped !== norm) variants.push(stripped);
  for (const v of [...variants]) {
    const sing = singularize(v);
    if (sing !== v) variants.push(sing);
  }
  // 1. Exact canonical match first so every canonical answer always scores its own tier.
  for (const ans of prompt.answers) {
    const canon = normalizeText(ans.canonical);
    if (norm === canon || (stripped && stripped === canon)) return { matched: ans.canonical, tier: ans.tier };
  }
  // 2. Exact alias match.
  for (const ans of prompt.answers) {
    for (const al of (ans.aliases || [])) {
      const c = normalizeText(al);
      if (norm === c || (stripped && stripped === c)) return { matched: ans.canonical, tier: ans.tier };
    }
  }
  // 3. Singularized canonical or alias match.
  for (const ans of prompt.answers) {
    const candidates = [ans.canonical, ...(ans.aliases || [])].map(normalizeText);
    for (const c of candidates) {
      if (variants.includes(c) || variants.includes(singularize(c))) return { matched: ans.canonical, tier: ans.tier };
    }
  }
  // Spacing-insensitive exact match: "peep hole" matches "peephole".
  // Only accepted when the space-stripped form belongs to exactly one answer.
  {
    const squashed = new Set(variants.map((v) => v.replace(/\s+/g, "")));
    const owners = new Map();
    for (const ans of prompt.answers) {
      const candidates = [ans.canonical, ...(ans.aliases || [])].map(normalizeText);
      for (const c of candidates) {
        for (const form of [c, singularize(c)]) {
          const key = form.replace(/\s+/g, "");
          if (!squashed.has(key)) continue;
          if (!owners.has(key)) owners.set(key, new Set());
          owners.get(key).add(ans);
        }
      }
    }
    for (const key of squashed) {
      const set = owners.get(key);
      if (set && set.size === 1) {
        const ans = [...set][0];
        return { matched: ans.canonical, tier: ans.tier };
      }
    }
  }
  let bestMatch = null;
  for (const ans of prompt.answers) {
    const candidates = [ans.canonical, ...(ans.aliases || [])].map(normalizeText);
    for (const c of candidates) {
      if (c.length < 4) continue;
      const maxAllowed = c.length >= 7 ? 2 : 1;
      for (const v of variants) {
        const dist = levenshtein(v, c);
        if (dist <= maxAllowed && (!bestMatch || dist < bestMatch.dist)) bestMatch = { canonical: ans.canonical, tier: ans.tier, dist };
      }
    }
  }
  if (bestMatch) return { matched: bestMatch.canonical, tier: bestMatch.tier };
  return { matched: null, tier: "miss" };
}
function qualifiesForDailyPayout(score) {
  const s = Number(score);
  return s > 0 && s >= CONFIG.PAYOUT_MIN_SCORE;
}
function getOverallRank(score) {
  if (score >= 450) return "MOONSHOT";
  if (score >= 351) return "SNIPER";
  if (score >= 251) return "TRENCHER";
  if (score >= 151) return "JEET";
  return "TOP BLASTER";
}
function displayRankName(raw) {
  const s = String(raw == null ? "" : raw).trim();
  if (!s) return s;
  const key = s.toUpperCase().replace(/[_-]+/g, " ").replace(/\s+/g, " ");
  const renamed = { PLANKTON: "TOP BLASTER", SCHOOLER: "JEET", RARE: "TRENCHER", "DEEP CUT": "SNIPER" };
  if (!renamed[key]) return s;
  const next = renamed[key];
  if (s === s.toUpperCase()) return next;
  if (s === s.toLowerCase()) return next.toLowerCase();
  return next.toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase());
}

const state = {
  screen: "home",
  gameMode: "daily",
  modal: "none",
  hat: store("hat", "none"),
  prompts: [],
  roundIdx: 0,
  results: [],
  timeLeft: CONFIG.TIMER_SECONDS,
  lastResult: null,
  notOnList: false,
  tabSwitchCount: 0,
  wallet: store("wallet", null),
  authToken: store("authToken", null),
  authWallet: store("authWallet", null),
  feePoolSol: CONFIG.initialPoolSol,
  dailyDone: store("dailyDone", {}),
  serverDayTz: null,
  serverDayKey: null,
  serverDiveNumber: null,
  serverPoolInfo: null,
  serverLeaderboard: null,
  serverPayouts: null,
  serverMint: null,
  standardSession: null,
  serverSubmitting: false,
  promptStartedAt: 0,
  timerRaf: 0,
  descending: false,
};

const totalScore = () => state.results.reduce((s, r) => s + r.points, 0);
const totalMeters = () => totalScore() * 10;
const antiCheatClean = () => state.tabSwitchCount === 0;

const ocean = {
  depth: 0,
  from: 0,
  to: 0,
  t0: 0,
  dur: 1,
  scoreFrom: 0,
  scoreTo: 0,
  vel: 0,
  surfaceMix: 0,
};

function easeInOutCubic(t) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function startDescent(toDepth, toScore) {
  ocean.from = ocean.depth;
  ocean.to = toDepth;
  ocean.scoreFrom = ocean.scoreFrom + (ocean.scoreTo - ocean.scoreFrom) * descentProgress();
  ocean.scoreTo = toScore;
  const dist = Math.abs(ocean.to - ocean.from);
  ocean.dur = dist < 1 ? 0.01 : Math.min(3.4, 1.15 + dist / 900);
  ocean.t0 = performance.now();
  state.descending = dist >= 1;
}
function descentProgress() {
  if (ocean.dur <= 0) return 1;
  const t = Math.min(1, (performance.now() - ocean.t0) / (ocean.dur * 1000));
  return easeInOutCubic(t);
}

function showScreen(name) {
  state.screen = name;
  el("app").dataset.screen = name;
  for (const s of ["home", "playing", "result", "summary"]) el("screen-" + s).hidden = s !== name;
  el("hud").hidden = !(name === "playing" || name === "result");
  if (name === "home") startDescent(0, 0);
  updateHudChrome();
  const replay = name === "playing" ? document.querySelector(".prompt-card") : name === "result" ? el("landed") : name === "summary" ? document.querySelector(".summary-card") : null;
  if (replay) {
    replay.style.animation = "none";
    void replay.offsetWidth;
    replay.style.animation = "";
  }
}

function updateHudChrome() {
  const dots = el("progress-dots");
  dots.innerHTML = "";
  const n = state.prompts.length || 7;
  for (let idx = 0; idx < n; idx++) {
    const d = document.createElement("i");
    const done = state.results[idx];
    if (done) {
      d.className = "done";
      d.style.background = done.tier === "plankton" ? "#4eb6ff" : TIERS[done.tier].color;
    } else if (idx === state.roundIdx && state.screen === "playing") d.className = "cur";
    dots.appendChild(d);
  }
  const shown = state.screen === "result" ? state.roundIdx + 1 : state.roundIdx + 1;
  el("progress-label").textContent = "PROMPT " + Math.min(shown, n) + " OF " + n;
}

// Countdown to the next daily distribution: the server's day boundary in server mode, UTC midnight otherwise.
function payoutTimeZone() {
  return (isServerMode() && state && state.serverDayTz) ? state.serverDayTz : "UTC";
}
function msUntilNextPayout() {
  const parts = new Intl.DateTimeFormat("en-GB", { timeZone: payoutTimeZone(), hour12: false, hour: "2-digit", minute: "2-digit", second: "2-digit" }).formatToParts(new Date());
  const get = (t) => Number((parts.find((p) => p.type === t) || {}).value || 0);
  const secs = (get("hour") % 24) * 3600 + get("minute") * 60 + get("second");
  return (86400 - secs) * 1000;
}
function updatePayoutCountdown() {
  const txt = fmtCountdown(msUntilNextPayout());
  const small = el("pool-countdown-val");
  if (small) small.textContent = txt;
  document.querySelectorAll("[data-countdown]").forEach((n) => { n.textContent = txt; });
}
setInterval(updatePayoutCountdown, 1000);

function updatePoolLabels() {
  const v = Number(state.feePoolSol || 0).toFixed(2);
  const card = el("pool-amount-card");
  if (card) card.textContent = v;
  const pill = el("pool-pill-amt");
  if (pill) pill.textContent = v;
}
function updateWalletButton() {
  if (typeof refreshHoldingStatus === "function" && (!state.wallet || !state.holdingStatus || state.holdingStatus.wallet !== state.wallet.address)) {
    state.holdingStatus = null;
    refreshHoldingStatus();
  }
  const b = el("btn-wallet");
  if (state.wallet) {
    b.textContent = shortAddress(state.wallet.address);
    b.classList.add("connected");
    b.title = state.wallet.label + " · " + state.wallet.address;
  } else {
    b.textContent = "CONNECT WALLET";
    b.classList.remove("connected");
    b.title = "Connect Phantom, Solflare or MetaMask";
  }
}

function seededShuffle(arr, seed) {
  const a = [...arr];
  let s = seed >>> 0;
  const rnd = () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}


function loadDailyRun() {
  const run = store("dailyRun", null);
  if (!run || run.day !== todayKey()) return null;
  return run;
}

function saveDailyRun(phase) {
  if (state.gameMode !== "daily") return;
  save("dailyRun", {
    day: todayKey(),
    promptIds: state.prompts.map((pr) => pr.id),
    roundIdx: state.roundIdx,
    results: state.results,
    phase: phase || state.screen,
    deadline: state.promptDeadline || 0,
    tabSwitchCount: state.tabSwitchCount,
  });
}

function promptsFromIds(ids) {
  return (ids || []).map((id) => PROMPT_BANK.find((pr) => pr.id === id)).filter(Boolean);
}

function updateDailyButton() {
  const btn = el("btn-daily");
  if (!btn) return;
  const done = state.dailyDone && state.dailyDone[todayKey()];
  const run = loadDailyRun();
  if (done || (run && run.phase === "done")) btn.textContent = "▼ TODAY'S DIVE DONE · VIEW LOG ▼";
  else if (run) btn.textContent = "▼ CONTINUE DAILY DIVE ▼";
  else btn.textContent = "▼ BEGIN DESCENT ▼";
}

function showStoredDailySummary(saved) {
  state.gameMode = "daily";
  state.results = Array.isArray(saved.results) ? saved.results : [];
  state.answersMissing = Boolean(saved.answersMissing) || !state.results.length;
  state.savedDailyScore = state.answersMissing ? (Number(saved.score) || 0) : null;
  state.prompts = promptsFromIds(saved.promptIds);
  state.roundIdx = Math.max(0, state.results.length - 1);
  state.lastResult = state.results[state.results.length - 1] || null;
  state.tabSwitchCount = saved.tabSwitchCount || 0;
  closeModal();
  renderSummary();
  showScreen("summary");
  const shown = state.savedDailyScore != null ? state.savedDailyScore : totalScore();
  startDescent(shown * 10, shown);
}

function recordMissedPrompt() {
  const prompt = state.prompts[state.roundIdx];
  if (!prompt) return;
  const meta = TIERS.miss;
  const rec = {
    promptId: prompt.id,
    question: prompt.question,
    submitted: "(no answer)",
    matched: null,
    tier: "miss",
    points: meta.points,
    meters: meta.meters,
  };
  state.results.push(rec);
  state.lastResult = rec;
  startDescent(totalMeters(), totalScore());
  renderResult(rec, prompt);
  state.resultShownAt = Date.now();
  showScreen("result");
  saveDailyRun("result");
  playSfx("miss");
}

function resumeDailyRun(run) {
  const restored = promptsFromIds(run.promptIds);
  if (!restored.length) return false;
  state.gameMode = "daily";
  state.prompts = restored;
  state.roundIdx = run.roundIdx || 0;
  state.results = Array.isArray(run.results) ? run.results : [];
  state.lastResult = state.results[state.results.length - 1] || null;
  state.tabSwitchCount = run.tabSwitchCount || 0;
  closeModal();
  if (run.phase === "done") {
    renderSummary();
    showScreen("summary");
    startDescent(totalMeters(), totalScore());
    return true;
  }
  if (run.phase === "result") {
    const rec = state.lastResult;
    const prompt = state.prompts[state.roundIdx];
    if (rec && prompt) {
      renderResult(rec, prompt);
      state.resultShownAt = Date.now();
      showScreen("result");
      startDescent(totalMeters(), totalScore());
      return true;
    }
  }
  const remaining = ((run.deadline || 0) - Date.now()) / 1000;
  startDescent(totalMeters(), totalScore());
  if (remaining <= 0) recordMissedPrompt();
  else beginPrompt(remaining);
  return true;
}


const sfx = {
  ctx: null,
  unlocked: false,
};
function unlockAudio() {
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  if (!sfx.ctx) sfx.ctx = new AC();
  if (sfx.ctx.state === "suspended") sfx.ctx.resume().catch(() => {});
  sfx.unlocked = true;
}
function tone(freq, start, dur, type, gain) {
  if (!sfx.ctx || !sfx.unlocked) return;
  const t0 = sfx.ctx.currentTime + start;
  const osc = sfx.ctx.createOscillator();
  const g = sfx.ctx.createGain();
  osc.type = type || "sine";
  osc.frequency.setValueAtTime(freq, t0);
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(gain, t0 + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g);
  g.connect(sfx.ctx.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.02);
}
function sweep(from, to, start, dur, gain) {
  if (!sfx.ctx || !sfx.unlocked) return;
  const t0 = sfx.ctx.currentTime + start;
  const osc = sfx.ctx.createOscillator();
  const g = sfx.ctx.createGain();
  osc.type = "sine";
  osc.frequency.setValueAtTime(from, t0);
  osc.frequency.exponentialRampToValueAtTime(Math.max(40, to), t0 + dur);
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(gain, t0 + 0.03);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g);
  g.connect(sfx.ctx.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.02);
}
function playSfx(kind) {
  unlockAudio();
  if (!sfx.ctx) return;
  if (kind === "start") {
    sweep(180, 420, 0, 0.35, 0.06);
    tone(520, 0.18, 0.18, "triangle", 0.04);
  } else if (kind === "descend") {
    sweep(360, 110, 0, 0.55, 0.05);
  } else if (kind === "invalid") {
    tone(140, 0, 0.12, "square", 0.045);
    tone(110, 0.1, 0.14, "square", 0.04);
  } else if (kind === "miss") {
    sweep(300, 90, 0, 0.4, 0.05);
  } else if (kind === "finish") {
    tone(392, 0, 0.22, "triangle", 0.05);
    tone(494, 0.14, 0.22, "triangle", 0.05);
    tone(587, 0.28, 0.36, "triangle", 0.055);
  } else if (kind === "plankton") {
    tone(330, 0, 0.12, "sine", 0.045);
  } else if (kind === "too_clever") {
    tone(294, 0, 0.1, "triangle", 0.04);
    tone(262, 0.1, 0.14, "triangle", 0.035);
  } else if (kind === "schooler") {
    tone(392, 0, 0.12, "sine", 0.05);
    tone(494, 0.1, 0.16, "sine", 0.045);
  } else if (kind === "rare") {
    tone(440, 0, 0.12, "triangle", 0.05);
    tone(554, 0.09, 0.14, "triangle", 0.05);
    tone(659, 0.18, 0.2, "triangle", 0.05);
  } else if (kind === "deep_cut") {
    tone(523, 0, 0.12, "sine", 0.05);
    tone(659, 0.08, 0.12, "sine", 0.05);
    tone(784, 0.16, 0.14, "sine", 0.055);
    tone(988, 0.26, 0.24, "triangle", 0.05);
  } else if (kind === "krillion") {
    [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, i * 0.07, 0.22, "triangle", 0.05));
  }
}


async function apiRequest(path, { method = "GET", body = null, auth = false } = {}) {
  const base = getApiBaseUrl();
  if (!base) throw new Error("No API_BASE_URL configured");
  const headers = {};
  if (body !== null) headers["Content-Type"] = "application/json";
  if (auth && state.authToken) headers["Authorization"] = "Bearer " + state.authToken;
  const resp = await fetch(base + path, {
    method,
    headers,
    body: body !== null ? JSON.stringify(body) : undefined,
  });
  const data = await resp.json().catch(() => ({}));
  if (!resp.ok) {
    const err = new Error(data.error || ("HTTP " + resp.status));
    err.status = resp.status;
    throw err;
  }
  return data;
}

function minHoldingTokens() {
  const n = Number(CONFIG.MIN_HOLDING_TOKENS);
  return Number.isFinite(n) && n >= 0 ? n : 0;
}
function minHoldingText() {
  return minHoldingTokens().toLocaleString("en-US");
}
function holdingRequirementSentence() {
  if (minHoldingTokens() > 0) {
    return "Must hold at least <strong>" + minHoldingText() + " $CRYLLION</strong> when playing and at payout time to be eligible.";
  }
  return "Must hold <strong>$CRYLLION</strong> when playing and at payout time to be eligible.";
}
function holdingStatusSentence() {
  if (!isServerMode()) return "";
  if (!state.wallet) return " Connect a wallet to see if it qualifies.";
  const h = state.holdingStatus;
  if (!h || h.wallet !== state.wallet.address) return " Checking your wallet&apos;s $CRYLLION holding…";
  if (h.error) return " Could not check your wallet&apos;s $CRYLLION holding right now.";
  if (h.enforced === false) return " Holding checks start once the $CRYLLION token is live.";
  const bal = h.balanceTokens != null ? " (holds " + escapeHtml(Number(h.balanceTokens).toLocaleString("en-US", { maximumFractionDigits: 2 })) + ")" : "";
  if (h.qualifies === true) return ' <span class="holding-ok">Your wallet qualifies' + bal + ".</span>";
  if (h.qualifies === false) return ' <span class="holding-bad">Your wallet does not hold enough' + bal + ".</span>";
  return "";
}
async function refreshHoldingStatus() {
  if (!isServerMode() || !state.wallet || state.wallet.demo) return;
  const wallet = state.wallet.address;
  try {
    const data = await apiRequest("/api/holding?wallet=" + encodeURIComponent(wallet));
    state.holdingStatus = {
      wallet,
      qualifies: data.qualifies,
      balanceTokens: data.balanceTokens,
      enforced: data.holdingRequirement ? data.holdingRequirement.enforced : true,
    };
  } catch {
    state.holdingStatus = { wallet, error: true };
  }
  if (state.modal === "feepool") openModal("feepool");
  if (state.modal === "leaderboard") openModal("leaderboard");
  if (state.screen === "summary") renderClaimBox();
}

async function refreshServerPool() {
  if (!isServerMode()) return;
  try {
    const data = await apiRequest("/api/pool");
    state.serverPoolInfo = data;
    if (data.pool && data.pool.heldInFeeWalletSol != null) {
      state.feePoolSol = Number(data.pool.heldInFeeWalletSol) || 0;
    }
    if (data.day) {
      state.serverDayTz = data.day.timezone || "UTC";
      state.serverDayKey = data.day.dayKey || null;
      state.serverDiveNumber = data.day.diveNumber || null;
      const dn = el("dive-number");
      if (dn) dn.textContent = "DIVE #" + diveNumber();
    }
    if (data.holdingRequirement && data.holdingRequirement.minHoldingTokens != null) {
      CONFIG.MIN_HOLDING_TOKENS = Number(data.holdingRequirement.minHoldingTokens);
    }
    if (data.payoutRules) {
      if (data.payoutRules.minScore != null) CONFIG.PAYOUT_MIN_SCORE = Math.max(1, Number(data.payoutRules.minScore) || 1);
      if (data.payoutRules.minPayoutSol != null) CONFIG.PAYOUT_MIN_SOL = Number(data.payoutRules.minPayoutSol) || 0.0001;
      CONFIG.PAYOUT_MAX_WINNERS = data.payoutRules.maxWinners || null;
      if (Array.isArray(data.payoutRules.tiers) && data.payoutRules.tiers.length) {
        const colors = ["#4eb6ff", "#ce73f2", "#5b94ce"];
        CONFIG.PAYOUT_TIERS = data.payoutRules.tiers.map((t, i) => ({
          id: "tier-" + i,
          name: String(t.name || "").toUpperCase(),
          pct: t.pct || null,
          range: t.pct != null ? (t.name + " of divers") : (t.from + "–" + t.to),
          sharePct: Number(t.sharePct) || 0,
          color: colors[i % colors.length],
        }));
      }
    }
    if (typeof data.mint === "string" && data.mint.trim()) {
      state.serverMint = data.mint.trim();
      updateCaAndBuy();
    }
    updatePoolLabels();
  } catch { /* keep local fallback if server temporarily unreachable */ }
}

async function refreshServerLeaderboardAndPayouts() {
  if (!isServerMode()) return;
  try {
    const lbPath = state.wallet && state.wallet.address
      ? "/api/leaderboard?wallet=" + encodeURIComponent(state.wallet.address)
      : "/api/leaderboard";
    const [lb, pay] = await Promise.all([
      apiRequest(lbPath),
      apiRequest("/api/payouts?limit=10"),
    ]);
    state.serverLeaderboard = lb;
    state.serverPayouts = pay;
  } catch { /* ignore */ }
}

function bytesToBase64(bytes) {
  let bin = "";
  const arr = bytes instanceof Uint8Array
    ? bytes
    : (ArrayBuffer.isView(bytes) ? new Uint8Array(bytes.buffer, bytes.byteOffset, bytes.byteLength) : new Uint8Array(bytes));
  for (let i = 0; i < arr.length; i++) bin += String.fromCharCode(arr[i]);
  return btoa(bin);
}

function isWalletAuthError(err) {
  return Boolean(err && (err.code === 4100 || /not been authorized|unauthorized|not connected|disconnected/i.test(String(err.message || ""))));
}

function isWalletUserRejection(err) {
  return Boolean(err && (err.code === 4001 || /user rejected/i.test(String(err.message || ""))));
}

function encodeWalletSignature(sigBytes, kind) {
  if (!sigBytes) throw new Error(WALLETS[kind].label + " did not return a signature.");
  if (typeof sigBytes === "string") return sigBytes;
  return bytesToBase64(sigBytes);
}

function legacyProviderAddress(provider) {
  const pk = provider && provider.publicKey;
  return pk && typeof pk.toString === "function" ? pk.toString() : "";
}

function checkLegacyProviderAccount(provider, kind) {
  const addr = legacyProviderAddress(provider);
  if (addr && state.wallet && isSolanaAddress(addr) && addr !== state.wallet.address) {
    applyWalletAccountChange(kind, addr, null, null);
    throw new Error("Wallet account changed. Please try again.");
  }
}

async function signWithLegacyProvider(provider, encoded, kind) {
  if ((!provider.isConnected || !provider.publicKey) && typeof provider.connect === "function") {
    await provider.connect();
  }
  checkLegacyProviderAccount(provider, kind);
  let signed;
  try {
    signed = await provider.signMessage(encoded, "utf8");
  } catch (err) {
    if (isWalletUserRejection(err) || !isWalletAuthError(err) || typeof provider.connect !== "function") throw err;
    // Interactive re-authorization, then retry signing once.
    await provider.connect();
    checkLegacyProviderAccount(provider, kind);
    signed = await provider.signMessage(encoded, "utf8");
  }
  return signed && signed.signature ? signed.signature : signed;
}

async function signWithStandardWallet(stdWallet, encoded, kind) {
  let account = (state.standardSession && state.standardSession.kind === kind && state.standardSession.account && state.standardSession.account.address === state.wallet.address)
    ? state.standardSession.account
    : findSolanaAccount(stdWallet.accounts, state.wallet.address);
  if (!account && stdWallet.features["standard:connect"]) {
    let res = null;
    try { res = await stdWallet.features["standard:connect"].connect({ silent: true }); } catch { /* fall back to interactive */ }
    const list = (res && Array.isArray(res.accounts) && res.accounts.length) ? res.accounts : stdWallet.accounts;
    account = findSolanaAccount(list, state.wallet.address);
    if (!account) {
      const res2 = await stdWallet.features["standard:connect"].connect();
      const list2 = (res2 && Array.isArray(res2.accounts) && res2.accounts.length) ? res2.accounts : stdWallet.accounts;
      account = findSolanaAccount(list2, state.wallet.address) || findSolanaAccount(list2);
    }
    if (account) {
      state.standardSession = { kind, wallet: stdWallet, account };
      if (account.address !== state.wallet.address) {
        applyWalletAccountChange(kind, account.address, stdWallet, account);
        throw new Error("Wallet account changed. Please try again.");
      }
    }
  }
  if (!account) {
    throw new Error(WALLETS[kind].label + " could not find your Solana account. Reconnect your wallet.");
  }
  let signedOut;
  try {
    signedOut = await stdWallet.features["solana:signMessage"].signMessage({ account, message: encoded });
  } catch (err) {
    if (isWalletUserRejection(err) || !isWalletAuthError(err) || !stdWallet.features["standard:connect"]) throw err;
    // Interactive re-authorization, then retry signing once.
    const res = await stdWallet.features["standard:connect"].connect();
    const list = (res && Array.isArray(res.accounts) && res.accounts.length) ? res.accounts : stdWallet.accounts;
    const next = findSolanaAccount(list, state.wallet.address) || findSolanaAccount(list);
    if (next) {
      account = next;
      state.standardSession = { kind, wallet: stdWallet, account };
      if (account.address !== state.wallet.address) {
        applyWalletAccountChange(kind, account.address, stdWallet, account);
        throw new Error("Wallet account changed. Please try again.");
      }
    }
    signedOut = await stdWallet.features["solana:signMessage"].signMessage({ account, message: encoded });
  }
  const first = Array.isArray(signedOut) ? signedOut[0] : signedOut;
  return first && first.signature ? first.signature : first;
}

function getStandardSigningWallet(kind) {
  const stdWallet = (state.standardSession && state.standardSession.kind === kind && state.standardSession.wallet)
    ? state.standardSession.wallet
    : getStandardWallet(kind);
  if (stdWallet && stdWallet.features && stdWallet.features["solana:signMessage"] && typeof stdWallet.features["solana:signMessage"].signMessage === "function") {
    return stdWallet;
  }
  return null;
}

async function signMessageWithConnectedWallet(message) {
  if (!state.wallet) throw new Error("Connect a Solana wallet first.");
  if (!isSolanaAddress(state.wallet.address)) {
    throw new Error(WALLETS[state.wallet.kind].label + " is not connected to a Solana account.");
  }
  const encoded = new TextEncoder().encode(message);
  const kind = state.wallet.kind;

  // Phantom: prefer the native injected provider (window.phantom.solana); fall back to Wallet Standard.
  if (kind === "phantom") {
    const phantom = getPhantom();
    if (phantom && typeof phantom.signMessage === "function") {
      try {
        return encodeWalletSignature(await signWithLegacyProvider(phantom, encoded, kind), kind);
      } catch (err) {
        if (isWalletUserRejection(err)) throw err;
        if (err && err.message === "Wallet account changed. Please try again.") throw err;
        const fallback = getStandardSigningWallet(kind);
        if (!fallback) throw err;
      }
    }
    const stdPhantom = getStandardSigningWallet(kind);
    if (stdPhantom) {
      return encodeWalletSignature(await signWithStandardWallet(stdPhantom, encoded, kind), kind);
    }
    throw new Error(WALLETS[kind].label + " does not provide Solana signing in this browser. Enable Solana or use Phantom or Solflare.");
  }

  // Wallet Standard (used by MetaMask Solana and Solflare).
  const stdWallet = getStandardSigningWallet(kind);
  if (stdWallet) {
    return encodeWalletSignature(await signWithStandardWallet(stdWallet, encoded, kind), kind);
  }

  // Legacy injected Solana providers (Solflare).
  const provider = kind === "solflare" ? getSolflare() : null;
  if (!provider || typeof provider.signMessage !== "function") {
    throw new Error(WALLETS[kind].label + " does not provide Solana signing in this browser. Enable Solana or use Phantom or Solflare.");
  }
  return encodeWalletSignature(await signWithLegacyProvider(provider, encoded, kind), kind);
}

async function ensureServerWalletAuth() {
  if (!isServerMode()) return false;
  if (!state.wallet || state.wallet.demo) {
    openModal("wallet");
    return false;
  }
  syncConnectedWalletAccount();
  if (!state.wallet || !isSolanaAddress(state.wallet.address)) {
    throw new Error("Your connected wallet is not a Solana account. Enable Solana in MetaMask or connect Phantom or Solflare.");
  }
  if (state.authToken && state.authWallet === state.wallet.address) {
    try {
      await apiRequest("/api/dive/me", { auth: true });
      return true;
    } catch {
      state.authToken = null;
      state.authWallet = null;
      save("authToken", null);
      save("authWallet", null);
    }
  }
  const challenge = await apiRequest("/api/auth/nonce", {
    method: "POST",
    body: { wallet: state.wallet.address },
  });
  const signature = await signMessageWithConnectedWallet(challenge.message);
  const verified = await apiRequest("/api/auth/verify", {
    method: "POST",
    body: { wallet: state.wallet.address, nonce: challenge.nonce, signature },
  });
  state.authToken = verified.token;
  state.authWallet = verified.wallet;
  save("authToken", state.authToken);
  save("authWallet", state.authWallet);
  return true;
}

async function startServerDailyDive() {
  try {
    const ok = await ensureServerWalletAuth();
    if (!ok) return;
    const resp = await apiRequest("/api/dive/start", { method: "POST", auth: true });
    const dive = resp.dive;
    state.serverDiveHolding = dive && dive.holding ? dive.holding : null;
    state.gameMode = "daily";
    state.results = Array.isArray(dive.results) ? dive.results : [];
    state.tabSwitchCount = dive.tabSwitchCount || 0;
    state.roundIdx = dive.roundIdx || 0;
    state.answersMissing = false;
    state.savedDailyScore = null;
    closeModal();

    if (resp.alreadyCompleted || dive.completed) {
      state.prompts = state.results.map((r) => ({ id: r.promptId, question: r.question, answers: [] }));
      state.lastResult = state.results[state.results.length - 1] || null;
      await refreshServerLeaderboardAndPayouts();
      renderSummary();
      showScreen("summary");
      startDescent(totalMeters(), totalScore());
      return;
    }

    const totalP = dive.totalPrompts || CONFIG.PROMPTS_PER_DIVE;
    state.prompts = Array.from({ length: totalP }, (_, idx) => {
      if (dive.results[idx]) return { id: dive.results[idx].promptId, question: dive.results[idx].question, answers: [] };
      if (idx === dive.roundIdx && (resp.prompt || dive.currentPrompt)) {
        const p = resp.prompt || dive.currentPrompt;
        return { id: p.id, question: p.question, hint: p.hint, answers: [] };
      }
      return { id: "server-" + idx, question: "", answers: [] };
    });

    if (dive.phase === "result" && state.results.length) {
      const rec = state.results[state.results.length - 1];
      state.lastResult = rec;
      renderResult(rec, { id: rec.promptId, question: rec.question, answers: [] });
      showScreen("result");
      startDescent(totalMeters(), totalScore());
      return;
    }

    startDescent(totalMeters(), totalScore());
    const remSec = dive.remainingMs != null ? Math.max(0.1, dive.remainingMs / 1000) : CONFIG.TIMER_SECONDS;
    beginPrompt(remSec);
    playSfx("start");
  } catch (err) {
    openModal("wallet");
    const body = el("modal-body");
    if (body) {
      const note = document.createElement("div");
      note.className = "wallet-install";
      const holdingRequired =
        (err && err.data && err.data.holdingRequired) ||
        /only \$?cryllion holders can play/i.test(String((err && err.message) || ""));
      if (holdingRequired) {
        note.textContent = err && err.message ? err.message : "Only $CRYLLION holders can play and earn.";
      } else {
        note.textContent = "Server verification failed: " + (err && err.message ? err.message : "try again");
      }
      body.appendChild(note);
    }
  }
}

function startDive(mode) {
  if (mode === "daily" && isServerMode()) {
    startServerDailyDive();
    return;
  }
  if (mode === "daily") {
    const done = state.dailyDone && state.dailyDone[todayKey()];
    const run = loadDailyRun();
    if (done) {
      if (Array.isArray(done.results) && done.results.length) {
        showStoredDailySummary(done);
      } else if (run && run.phase === "done" && Array.isArray(run.results) && run.results.length) {
        showStoredDailySummary(run);
      } else {
        showStoredDailySummary({ score: Number(done.score) || 0, results: [], answersMissing: true });
      }
      updateDailyButton();
      return;
    }
    if (run && run.phase === "done") {
      if (Array.isArray(run.results) && run.results.length) showStoredDailySummary(run);
      else showStoredDailySummary({ score: Number(run.score) || 0, results: Array.isArray(run.results) ? run.results : [], answersMissing: !(Array.isArray(run.results) && run.results.length) });
      updateDailyButton();
      return;
    }
    if (run && resumeDailyRun(run)) {
      updateDailyButton();
      return;
    }
  }
  const n = Math.min(CONFIG.PROMPTS_PER_DIVE, PROMPT_BANK.length);
  const chosen = seededShuffle(PROMPT_BANK, diveNumber() * 7919).slice(0, n);
  state.gameMode = mode;
  state.prompts = chosen;
  state.roundIdx = 0;
  state.results = [];
  state.lastResult = null;
  state.answersMissing = false;
  state.savedDailyScore = null;
  state.tabSwitchCount = 0;
  closeModal();
  startDescent(0, 0);
  if (mode === "daily") {
    state.promptDeadline = Date.now() + CONFIG.TIMER_SECONDS * 1000;
    saveDailyRun("playing");
  }
  beginPrompt();
  updateDailyButton();
  playSfx("start");
}

function beginPrompt(remainingSeconds) {
  const prompt = state.prompts[state.roundIdx];
  if (!prompt) return;
  stopTimer();
  state.notOnList = false;
  const remaining = remainingSeconds == null ? CONFIG.TIMER_SECONDS : Math.max(0, Math.min(CONFIG.TIMER_SECONDS, remainingSeconds));
  state.timeLeft = remaining;
  state.promptStartedAt = performance.now() - (CONFIG.TIMER_SECONDS - remaining) * 1000;
  if (state.gameMode === "daily") {
    state.promptDeadline = Date.now() + remaining * 1000;
    saveDailyRun("playing");
  }
  el("answer-input").value = "";
  setInvalidVisual(false);
  el("prompt-index").textContent = "PROMPT " + (state.roundIdx + 1) + " OF " + state.prompts.length;
  el("prompt-question").textContent = prompt.question;
  el("prompt-hint").textContent = "▼ rarer answers sink deeper ▼";
  showScreen("playing");
  renderTimerFrame();
  setTimeout(() => el("answer-input").focus(), 40);
  const tick = () => {
    if (state.screen !== "playing") return;
    const elapsed = (performance.now() - state.promptStartedAt) / 1000;
    state.timeLeft = Math.max(0, CONFIG.TIMER_SECONDS - elapsed);
    renderTimerFrame();
    if (elapsed >= CONFIG.TIMER_SECONDS) {
      stopTimer();
      submitAnswer(el("answer-input").value, true);
      return;
    }
    state.timerRaf = requestAnimationFrame(tick);
  };
  state.timerRaf = requestAnimationFrame(tick);
}
function stopTimer() {
  if (state.timerRaf) cancelAnimationFrame(state.timerRaf);
  state.timerRaf = 0;
}

const RING_C = 2 * Math.PI * 24;
function renderTimerFrame() {
  const left = Math.max(0, state.timeLeft);
  const frac = left / CONFIG.TIMER_SECONDS;
  const prog = el("timer-prog");
  prog.style.strokeDasharray = String(RING_C);
  prog.style.strokeDashoffset = String(RING_C * (1 - frac));
  el("timer-num").textContent = String(Math.max(0, Math.ceil(left - 1e-6)));
  const hot = left <= 5 && left > 0;
  el("timer-ring").classList.toggle("hot", hot);
  el("answer-bar").parentElement.classList.toggle("hot", hot);
  el("fuse-fill").style.transform = "scaleX(" + frac.toFixed(4) + ")";
}

function setInvalidVisual(on) {
  const input = el("answer-input");
  const msg = el("msg-invalid");
  input.classList.toggle("invalid", on);
  msg.hidden = !on;
  input.classList.remove("shake");
  msg.classList.remove("shake");
  if (on) {
    void input.offsetWidth;
    input.classList.add("shake");
    msg.classList.add("shake");
  }
}

async function submitAnswer(raw, timedOut = false) {
  if (state.screen !== "playing") return;
  const prompt = state.prompts[state.roundIdx];
  if (!prompt) return;

  if (state.gameMode === "daily" && isServerMode()) {
    if (state.serverSubmitting) return;
    state.serverSubmitting = true;
    try {
      const resp = await apiRequest("/api/dive/answer", {
        method: "POST",
        auth: true,
        body: {
          roundIdx: state.roundIdx,
          answer: raw,
          timedOut: Boolean(timedOut),
        },
      });
      if (!resp.accepted && resp.invalid) {
        state.notOnList = true;
        setInvalidVisual(true);
        playSfx("invalid");
        if (navigator.vibrate) { try { navigator.vibrate(120); } catch { /* ignore */ } }
        el("answer-input").focus();
        el("answer-input").select();
        return;
      }
      stopTimer();
      state.notOnList = false;
      if (resp.dive && resp.dive.holding) state.serverDiveHolding = resp.dive.holding;
      setInvalidVisual(false);
      const rec = resp.result;
      state.results.push(rec);
      state.lastResult = rec;
      startDescent(totalMeters(), totalScore());
      renderResult(rec, prompt);
      state.resultShownAt = Date.now();
      showScreen("result");
      playSfx(rec.tier === "miss" ? "miss" : rec.tier);
    } catch {
      if (timedOut) {
        stopTimer();
        showScreen("home");
      }
    } finally {
      state.serverSubmitting = false;
    }
    return;
  }

  const graded = gradeAnswer(prompt, raw);

  if (graded.tier === "miss" && !timedOut && state.timeLeft > 0) {
    state.notOnList = true;
    setInvalidVisual(true);
    playSfx("invalid");
    if (navigator.vibrate) { try { navigator.vibrate(120); } catch { /* ignore */ } }
    el("answer-input").focus();
    el("answer-input").select();
    return;
  }

  stopTimer();
  state.notOnList = false;
  setInvalidVisual(false);
  const tier = graded.tier;
  const meta = TIERS[tier] || TIERS.miss;
  const rec = {
    promptId: prompt.id,
    question: prompt.question,
    submitted: String(raw).trim() || "(no answer)",
    matched: graded.matched,
    tier,
    points: meta.points,
    meters: meta.meters,
  };
  state.results.push(rec);
  state.lastResult = rec;
  startDescent(totalMeters(), totalScore());
  renderResult(rec, prompt);
  state.resultShownAt = Date.now();
  showScreen("result");
  saveDailyRun("result");
  playSfx(tier === "miss" ? "miss" : tier);
}

function renderResult(rec, prompt) {
  const meta = TIERS[rec.tier];
  const landed = el("landed");
  landed.classList.toggle("miss", rec.tier === "miss");
  el("result-tier").textContent = meta.label;
  el("result-tier").style.color = meta.color;
  const shown = rec.matched || rec.submitted;
  el("result-answer").textContent = "“" + shown + "”";
  el("result-points").innerHTML = "<b style=\"color:" + meta.color + "\">+" + rec.points + " PTS</b> · sink " + rec.meters + "m";
  el("result-flavor").textContent = meta.flavor;

  const grid = el("rankings-grid");
  grid.innerHTML = "";
  for (const tid of TIER_ORDER) {
    const m = TIERS[tid];
    const hit = rec.tier === tid;
    const cell = document.createElement("div");
    cell.className = "rank-cell" + (hit ? " hit" : "");
    cell.style.setProperty("--tc", m.color);
    cell.innerHTML =
      '<div class="rank-label" style="color:' + m.color + '">' + m.label + "</div>" +
      '<div class="rank-points">' + m.points + "</div>" +
      '<div class="rank-meters">' + m.meters + "m</div>";
    grid.appendChild(cell);
  }
  const pick = (tier, n) => (prompt.answers || []).filter((a) => a.tier === tier).slice(0, n).map((a) => a.canonical);
  const examples = Array.isArray(rec.examples) && rec.examples.length ? rec.examples : [...pick("krillion", 2), ...pick("deep_cut", 2)];
  el("rankings-examples").innerHTML = examples.length
    ? '<span class="top">Top rare answers:</span> ' + examples.map((w) => "“" + escapeHtml(w) + "”").join(" · ")
    : "";
  el("btn-next").textContent = state.roundIdx + 1 >= state.prompts.length ? "DIVE LOG ▼" : "DESCEND ▼";
}

async function nextRound() {
  if (state.screen !== "result") return;
  if (state.roundIdx + 1 >= state.prompts.length) {
    if (state.gameMode === "daily" && isServerMode()) {
      await refreshServerPool();
      await refreshServerLeaderboardAndPayouts();
    }
    finishDive();
    return;
  }
  if (state.gameMode === "daily" && isServerMode()) {
    try {
      const resp = await apiRequest("/api/dive/next", { method: "POST", auth: true });
      const dive = resp.dive;
      state.roundIdx = dive.roundIdx;
      if (dive.currentPrompt) {
        state.prompts[state.roundIdx] = {
          id: dive.currentPrompt.id,
          question: dive.currentPrompt.question,
          hint: dive.currentPrompt.hint,
          answers: [],
        };
      }
      playSfx("descend");
      const remSec = dive.remainingMs != null ? Math.max(0.1, dive.remainingMs / 1000) : CONFIG.TIMER_SECONDS;
      beginPrompt(remSec);
    } catch { /* ignore */ }
    return;
  }
  state.roundIdx += 1;
  playSfx("descend");
  beginPrompt();
}

function finishDive() {
  if (state.gameMode === "daily") {
    state.dailyDone[todayKey()] = {
      score: totalScore(),
      dive: diveNumber(),
      results: state.results,
      promptIds: state.prompts.map((pr) => pr.id),
      tabSwitchCount: state.tabSwitchCount,
    };
    state.answersMissing = false;
    state.savedDailyScore = null;
    save("dailyDone", state.dailyDone);
    saveDailyRun("done");
    updateDailyButton();
  }
  renderSummary();
  showScreen("summary");
  playSfx("finish");
}


function benchmarkDensity(score) {
  const mean = 220;
  const sigma = 95;
  const z = (score - mean) / sigma;
  return Math.exp(-0.5 * z * z);
}

function benchmarkPercentile(score) {
  let below = 0;
  let total = 0;
  for (let x = 0; x <= 700; x += 5) {
    const d = benchmarkDensity(x);
    total += d;
    if (x < score) below += d;
  }
  return Math.round((below / total) * 100);
}

/* ===== Results screen (Krillion-style dive log) ===== */
const X_LOGO_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-4.714-6.231-5.401 6.231H2.744l7.727-8.835L1.254 2.25H8.08l4.253 5.622L18.244 2.25zm-1.161 17.52h1.833L7.084 4.126H5.117z"></path></svg>';
const GH_LOGO_SVG = '<svg viewBox="0 0 16 16" aria-hidden="true"><path fill="currentColor" d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.94.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z"></path></svg>';

function urlPathParts(url) {
  try { return new URL(url, location.href).pathname.split("/").filter(Boolean); } catch { return []; }
}
function xHandleFromUrl(url) {
  const p = urlPathParts(url);
  return p.length ? "@" + p[0] : "";
}
function githubNameFromUrl(url) {
  const p = urlPathParts(url);
  return p.slice(0, 2).join("/");
}

const SCORE_BANDS = [
  { range: "0–150", name: "Top blaster", min: 0, max: 150, color: "#d7e1f2", icon: "◦", desc: "Top blaster. Floating up top where the common answers drift." },
  { range: "151–250", name: "Jeet", min: 151, max: 250, color: "#e0b84a", icon: "≈", desc: "Jeet. Keeping pace with the rest of the school." },
  { range: "251–350", name: "Trencher", min: 251, max: 350, color: "#5b94ce", icon: "✦", desc: "Trencher. Past the thermocline, into less crowded water. Early, before the crowd." },
  { range: "351–449", name: "Sniper", min: 351, max: 449, color: "#ce73f2", icon: "◆", desc: "Sniper. A long way down, where few divers wander." },
  { range: "450+", name: "Moonshot", min: 450, max: Infinity, color: "#4eb6ff", icon: "★", desc: "Moonshot. Trench floor. Almost nobody gets here." },
];

function renderBearing(score) {
  const host = el("bearing");
  if (!host) return;
  host.innerHTML =
    '<div class="sec-label"><span>THE BEARING</span><i></i></div>' +
    SCORE_BANDS.map((b) => {
      const on = score >= b.min && score <= b.max;
      return '<div class="band-row' + (on ? " on" : "") + '">' +
        '<span class="band-ico" style="color:' + b.color + '">' + b.icon + "</span>" +
        '<span class="band-range" style="color:' + b.color + '">' + b.range + "</span>" +
        '<span class="band-desc">' + escapeHtml(b.desc) + "</span>" +
        (on ? '<span class="band-you">YOU</span>' : "") +
        "</div>";
    }).join("");
}

function fishMark(x, y, color) {
  return '<g transform="translate(' + x.toFixed(1) + " " + y.toFixed(1) + ')" fill="' + color + '">' +
    '<path d="M-7 -2h2v-1h6v1h2v1h1v2h-1v1h-2v1h-6v-1h-2v-1h-1v-2h1z"></path>' +
    '<path d="M-7 -1l-4 -3v8l4 -3z"></path>' +
    '<rect x="3" y="-1" width="1.4" height="1.4" fill="#050a14"></rect></g>';
}

function renderDiveChart() {
  const host = el("dive-chart");
  if (!host) return;
  const head = '<div class="sec-label"><span>DIVE LOG</span><span class="sec-sub">DEEPER = RARER</span><i></i></div>';
  if (state.answersMissing || !state.results.length) {
    host.innerHTML = head + '<div class="summary-note">The individual rounds weren\'t saved for this earlier dive.</div>';
    return;
  }
  const W = 420, H = 300, left = 52, right = 14, top = 18, bottom = 30;
  const maxDepth = 1000;
  const plotH = H - top - bottom;
  const n = state.results.length;
  const colW = (W - left - right) / n;
  const yFor = (m) => top + (Math.min(maxDepth, m) / maxDepth) * plotH;
  let svg = '<svg viewBox="0 0 ' + W + " " + H + '" class="dive-chart-svg" role="img" aria-label="Depth reached on each round">';
  [0, 250, 500, 750, 1000].forEach((d) => {
    const y = yFor(d);
    svg += '<line x1="' + left + '" y1="' + y + '" x2="' + (W - right) + '" y2="' + y + '" stroke="#7d93b8" stroke-opacity="0.28" stroke-dasharray="2 4"></line>';
    svg += '<text x="' + (left - 8) + '" y="' + (y + 4) + '" text-anchor="end" font-size="12" fill="#7d93b8">' + (d === 0 ? "0m" : "-" + d) + "</text>";
  });
  state.results.forEach((r, i) => {
    const cx = left + colW * i + colW / 2;
    const m = Number(r.meters) || 0;
    const y = yFor(m);
    const color = r.tier === "miss" ? "#a3b6d6" : (TIERS[r.tier] ? TIERS[r.tier].color : "#4eb6ff");
    if (m > 0) svg += '<line class="dive-drop" x1="' + cx + '" y1="' + top + '" x2="' + cx + '" y2="' + y + '" stroke="' + color + '" stroke-opacity="0.55" stroke-width="1.2" style="animation-delay:' + (0.15 + i * 0.07).toFixed(2) + 's"></line>';
    svg += '<g class="dive-fish" style="animation-delay:' + (0.25 + i * 0.07).toFixed(2) + 's">' + fishMark(cx, y, color) + "</g>";
    svg += '<text x="' + cx + '" y="' + (H - 10) + '" text-anchor="middle" font-size="13" fill="#7d93b8">' + (i + 1) + "</text>";
  });
  svg += "</svg>";
  host.innerHTML = head + svg;
}

function logbookStats() {
  const scores = [];
  const done = state.dailyDone || {};
  Object.keys(done).forEach((k) => {
    const s = Number(done[k] && done[k].score);
    if (Number.isFinite(s)) scores.push(s);
  });
  const played = scores.length;
  const avg = played ? scores.reduce((a, b) => a + b, 0) / played : 0;
  const best = played ? Math.max(...scores) : 0;
  return { played, avg, best };
}

function msUntilNextDive() {
  const parts = new Intl.DateTimeFormat("en-GB", { timeZone: activeTimeZone(), hour12: false, hour: "2-digit", minute: "2-digit", second: "2-digit" }).formatToParts(new Date());
  const get = (t) => Number((parts.find((p) => p.type === t) || {}).value || 0);
  const secs = (get("hour") % 24) * 3600 + get("minute") * 60 + get("second");
  return (86400 - secs) * 1000;
}
function fmtCountdown(ms) {
  const t = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(t / 3600), m = Math.floor((t % 3600) / 60), s = t % 60;
  return [h, m, s].map((v) => String(v).padStart(2, "0")).join(":");
}
let logbookTimer = 0;
function renderLogbook() {
  const host = el("logbook");
  if (!host) return;
  const st = logbookStats();
  host.innerHTML =
    '<div class="sec-label"><span>LOGBOOK</span><i></i></div>' +
    '<div class="logbook-line">PLAYED ' + st.played + " · AVG " + Math.round(st.avg) + " · BEST " + st.best + "</div>" +
    (state.gameMode === "daily" ? '<div class="logbook-next" id="logbook-next">NEXT DIVE IN ' + fmtCountdown(msUntilNextDive()) + "</div>" : "");
  clearInterval(logbookTimer);
  if (state.gameMode === "daily") {
    logbookTimer = setInterval(() => {
      const n = el("logbook-next");
      if (!n || state.screen !== "summary") { clearInterval(logbookTimer); return; }
      n.textContent = "NEXT DIVE IN " + fmtCountdown(msUntilNextDive());
    }, 1000);
  }
}

function renderPromos() {
  const promos = el("promo-stack");
  if (!promos) return;
  const ghName = githubNameFromUrl(CONFIG.GITHUB_URL);
  const xHandle = xHandleFromUrl(CONFIG.X_URL);
  promos.innerHTML =
    '<a class="gh-card" href="' + escapeHtml(CONFIG.GITHUB_URL) + '" target="_blank" rel="noopener noreferrer">' +
      '<div class="gh-card-main">' +
        '<div class="gh-card-top"><span class="gh-tag">GITHUB</span>' + (ghName ? '<span class="gh-repo">' + escapeHtml(ghName) + "</span>" : "") + "</div>" +
        '<div class="gh-title">CRYLLION ON GITHUB</div>' +
        '<div class="gh-sub">Browse the project repository and see how the dive is built.</div>' +
      "</div>" +
      '<div class="gh-logo">' + GH_LOGO_SVG + "</div>" +
      '<div class="gh-card-foot"><span class="gh-note">Source code · open repository</span><span class="gh-btn">VIEW ON GITHUB</span></div>' +
    "</a>" +
    '<a class="x-card" href="' + escapeHtml(CONFIG.X_URL) + '" target="_blank" rel="noopener noreferrer">' +
      '<div class="x-kicker">' + X_LOGO_SVG + "<span>X</span></div>" +
      '<div class="x-title">FOLLOW US ON X</div>' +
      (xHandle ? '<div class="x-handle">' + escapeHtml(xHandle) + "</div>" : "") +
      '<div class="x-sub">Keep up with Cryllion between dives.</div>' +
      '<span class="x-btn">FOLLOW ↗</span>' +
    "</a>";
}

// Comparison average: today's real Daily Dive average from the server when available, otherwise the reference average of 220.
function comparisonAverage() {
  if (isServerMode() && state.gameMode === "daily" && state.serverLeaderboard && state.serverLeaderboard.averageScore != null && Number(state.serverLeaderboard.averageScore) > 0) {
    return Number(state.serverLeaderboard.averageScore);
  }
  return 220;
}
function averageCompareText(score) {
  const avg = comparisonAverage();
  const diff = Math.round(((Number(score) - avg) / avg) * 100);
  if (diff === 0) return "RIGHT ON AVERAGE";
  return Math.abs(diff) + "% " + (diff > 0 ? "ABOVE" : "BELOW") + " AVERAGE";
}

function renderScoreCompare(score) {
  const host = el("score-compare");
  if (!host) return;
  const W = 420, H = 150, base = 112, topPad = 14;
  const pts = [];
  let maxD = 0;
  for (let x = 0; x <= 700; x += 10) {
    const d = benchmarkDensity(x);
    if (d > maxD) maxD = d;
    pts.push([x, d]);
  }
  const xy = pts.map(([x, d]) => [x / 700 * W, base - (d / maxD) * (base - topPad)]);
  let line = "M " + xy[0][0].toFixed(1) + " " + xy[0][1].toFixed(1);
  for (let i = 1; i < xy.length; i++) line += " L " + xy[i][0].toFixed(1) + " " + xy[i][1].toFixed(1);
  const area = line + " L " + W + " " + base + " L 0 " + base + " Z";
  const youX = Math.min(W, Math.max(0, score / 700 * W));
  const youY = base - (benchmarkDensity(score) / maxD) * (base - topPad);
  const pct = benchmarkPercentile(score);
  const ticks = [100, 200, 300, 400, 500, 600].map((v) => {
    const x = v / 700 * W;
    return '<line x1="' + x + '" y1="' + base + '" x2="' + x + '" y2="' + (base + 4) + '" stroke="#7d93b8" stroke-opacity="0.5"></line><text x="' + x + '" y="' + (base + 18) + '" text-anchor="middle" font-size="12" fill="#7d93b8" opacity="0.75">' + v + "</text>";
  }).join("");
  // YOU sits on its own row below the axis labels, and is nudged clear of the 0 and 700 labels.
  let youLabelX = youX;
  let youAnchor = "middle";
  if (youX < 30) { youLabelX = 16; youAnchor = "start"; }
  else if (youX > W - 30) { youLabelX = W - 16; youAnchor = "end"; }
  host.innerHTML =
    '<svg viewBox="0 0 ' + W + " " + H + '" class="compare-chart" role="img" aria-label="Reference benchmark distribution. Not live player data.">' +
    '<defs><linearGradient id="bench-fill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#4eb6ff" stop-opacity="0.32"></stop><stop offset="100%" stop-color="#4eb6ff" stop-opacity="0.02"></stop></linearGradient></defs>' +
    '<path d="' + area + '" fill="url(#bench-fill)"></path>' +
    '<path class="bench-line" d="' + line + '" fill="none" stroke="#4eb6ff" stroke-width="1.6" stroke-opacity="0.9"></path>' +
    '<line x1="0" y1="' + base + '" x2="' + W + '" y2="' + base + '" stroke="#3a2f9a"></line>' +
    ticks +
    '<text x="0" y="' + (base + 18) + '" font-size="12" fill="#7d93b8">0</text>' +
    '<text x="' + W + '" y="' + (base + 18) + '" text-anchor="end" font-size="12" fill="#7d93b8">700</text>' +
    '<line class="you-mark" x1="' + youX + '" y1="' + Math.max(4, youY - 4) + '" x2="' + youX + '" y2="' + (base + 6) + '" stroke="#ce73f2" stroke-width="1.4"></line>' +
    '<circle class="you-mark" cx="' + youX + '" cy="' + youY + '" r="3.4" fill="#ce73f2"></circle>' +
    '<text class="you-mark" x="' + youLabelX + '" y="' + (base + 34) + '" text-anchor="' + youAnchor + '" font-size="12" fill="#ce73f2">YOU</text>' +
    "</svg>" +
    '<div class="compare-rule"></div>' +
    '<p class="compare-note">' + averageCompareText(score) + '</p>';
  renderPromos();
}

function renderSummary() {
  const score = state.savedDailyScore != null ? state.savedDailyScore : totalScore();
  el("summary-kicker").textContent = "DIVE #" + diveNumber() + " COMPLETE";
  const meters = state.savedDailyScore != null ? score * 10 : totalMeters();
  el("summary-score").textContent = String(score);
  const depthEl = el("summary-depth");
  if (depthEl) depthEl.textContent = "-" + meters.toLocaleString("en-US") + "m";
  const n = Math.max(1, state.results.length || 7);
  const avgPts = score / n;
  const avgM = meters / n;
  el("summary-avg").textContent = "AVG: " + avgPts.toFixed(1) + " PTS · " + Math.round(avgM) + "m PER ANSWER";
  el("summary-rank").textContent = getOverallRank(score);
  renderScoreCompare(score);
  renderDiveChart();
  renderBearing(score);
  const list = el("summary-list");
  list.innerHTML = "";
  if (state.answersMissing) {
    const note = document.createElement("div");
    note.className = "summary-note";
    note.textContent = "The individual answers weren't saved for this earlier dive.";
    list.appendChild(note);
  }
  state.results.forEach((r, i) => {
    const row = document.createElement("div");
    row.className = "catch-row";
    const missed = r.tier === "miss";
    const word = missed ? "Missed" : (r.matched || r.submitted || "Missed");
    const tierLabel = missed ? "MISS" : TIERS[r.tier].label;
    const color = TIERS[r.tier] ? TIERS[r.tier].color : "#a3b6d6";
    row.innerHTML =
      '<div class="catch-q">' + escapeHtml(r.question || "") + "</div>" +
      '<div class="catch-main">' +
        '<span class="catch-n">' + (i + 1) + "</span>" +
        '<span class="catch-ico">' + fishMark(0, 0, color).replace("<g ", "<svg viewBox=\"-12 -6 18 12\" width=\"20\" height=\"14\" aria-hidden=\"true\"><g ") + "</g></svg></span>" +
        '<span class="catch-a">' + escapeHtml(word) + "</span>" +
        '<span class="catch-pts" style="color:' + color + '">' + r.points + "</span>" +
      "</div>" +
      '<div class="catch-tier" style="color:' + color + '">' + escapeHtml(tierLabel) + " · " + r.meters + "m</div>";
    list.appendChild(row);
  });
  renderClaimBox();
  refreshHoldingStatus();
  renderLogbook();
  const sc = el("screen-summary");
  if (sc) sc.scrollTop = 0;
}

function appendHoldingNote() {
  const body = el("claim-body");
  if (state.gameMode === "daily") {
    const holdLine = document.createElement("div");
    holdLine.className = "holding-req";
    let extra = holdingStatusSentence();
    const dh = state.serverDiveHolding;
    if (isServerMode() && dh && dh.enforced && dh.eligibleAtPlay === false) {
      extra = ' <span class="holding-bad">This wallet did not hold enough $CRYLLION during this dive, so it is not eligible for today\'s payout.</span>';
    }
    holdLine.innerHTML = holdingRequirementSentence() + extra;
    body.appendChild(holdLine);
  }
}

function renderClaimBox() {
  try {
    renderClaimBoxInner();
  } finally {
    appendHoldingNote();
  }
}

function renderClaimBoxInner() {
  const box = el("claim-box");
  const body = el("claim-body");
  const score = state.savedDailyScore != null ? state.savedDailyScore : totalScore();
  const qualified = qualifiesForDailyPayout(score);
  box.classList.toggle("unlocked", Boolean(qualified && state.gameMode === "daily"));
  body.className = "claim-body";

  if (!qualified) {
    body.innerHTML = "Score at least " + CONFIG.PAYOUT_MIN_SCORE + " point in a Daily Dive to qualify for today's pool. Higher ranks earn a larger share automatically at end of day.";
    return;
  }
  const poolTxt = Number(state.feePoolSol || 0).toFixed(2) + " SOL";
  const minSolTxt = Number(CONFIG.PAYOUT_MIN_SOL || 0.0001).toString() + " SOL";
  const splitTxt = "Top 10%: 60% · Next 30%: 25% · Bottom 60%: 15%";
  const myEntry = state.serverLeaderboard && state.wallet
    ? (state.serverLeaderboard.myEntry || (Array.isArray(state.serverLeaderboard.entries) ? state.serverLeaderboard.entries.find((e) => e.wallet === state.wallet.address) : null))
    : null;
  if (myEntry) {
    body.classList.add("ok");
    const estTxt = myEntry.belowMinimum
      ? "Estimated payout is below the " + minSolTxt + " minimum and rolls into tomorrow's pool."
      : "Paid automatically at end of day (" + splitTxt + ").";
    body.innerHTML =
      "<div>Qualified · currently <strong>#" + myEntry.rank + "</strong> (" + escapeHtml(displayRankName(myEntry.tierName)) + ") for today's " + poolTxt + " pool.</div>" +
      "<div>" + estTxt + "</div>" +
      '<div class="claim-actions"><button type="button" id="btn-view-lb">VIEW LEADERBOARD</button></div>';
    el("btn-view-lb").addEventListener("click", () => openModal("leaderboard"));
    return;
  }
  if (!state.wallet) {
    body.innerHTML =
      "<div>Qualified with <strong>" + score + " pts</strong> for today's daily payout.</div>" +
      "<div>Every eligible holder with a score shares the " + poolTxt + " pool at end of day (" + splitTxt + ").</div>" +
      '<div class="claim-actions"><button type="button" id="btn-claim-connect">CONNECT WALLET</button></div>';
    el("btn-claim-connect").addEventListener("click", () => openModal("wallet"));
    return;
  }
  body.classList.add("ok");
  body.innerHTML =
    "<div>Qualified with <strong>" + score + " pts</strong> for " + shortAddress(state.wallet.address) + ".</div>" +
    "<div>Paid automatically at end of day (" + splitTxt + "). Payouts under " + minSolTxt + " roll over.</div>" +
    '<div class="claim-actions"><button type="button" id="btn-view-lb">LEADERBOARD &amp; PAYOUTS</button></div>';
  el("btn-view-lb").addEventListener("click", () => openModal("leaderboard"));
}

// Share the finished dive on X: score and depth only, never the answers.
function shareOnX() {
  const score = state.savedDailyScore != null ? state.savedDailyScore : totalScore();
  const meters = state.savedDailyScore != null ? score * 10 : totalMeters();
  const text = "I scored " + score + "/700 and sank to -" + Number(meters).toLocaleString("en-US") + "m on Cryllion Daily Dive #" + diveNumber() + ". Can you go deeper?";
  const site = (CONFIG.SITE_URL || "").trim() || (/^https?:$/.test(location.protocol) ? location.origin + location.pathname.replace(/index\.html$/, "") : "");
  let url = "https://x.com/intent/post?text=" + encodeURIComponent(text);
  if (site) url += "&url=" + encodeURIComponent(site);
  window.open(url, "_blank", "noopener,noreferrer");
}

function activeContractAddress() {
  return (CONFIG.CONTRACT_ADDRESS || state.serverMint || CONFIG.TOKEN_CA || "").trim();
}
function setupBuyButton() {
  const buy = el("btn-buy");
  if (!buy) return;
  const ca = activeContractAddress();
  if (!ca) { buy.hidden = true; return; }
  buy.href = "https://pump.fun/coin/" + encodeURIComponent(ca);
  buy.hidden = false;
}
function updateCaAndBuy() {
  const caBtn = el("btn-ca");
  const ca = activeContractAddress();
  if (caBtn) {
    const short = ca.length > 10 ? ca.slice(0, 4) + "…" + ca.slice(-4) : ca;
    const caLabel = () => ca ? ("CA: " + short + ' <span class="ca-copy" aria-hidden="true">⧉</span>') : "CA: COMING SOON";
    if (!caBtn.classList.contains("copied")) caBtn.innerHTML = caLabel();
  }
  setupBuyButton();
}

function copyDiveLog() {
  const squares = state.results.map((r) => ({ krillion: "🟨", deep_cut: "🟪", rare: "🟥", schooler: "🟦", too_clever: "🟧", plankton: "⬜", miss: "⬛" }[r.tier])).join("");
  const text = "CRYLLION " + ("Daily Dive #" + diveNumber()) + "\n" +
    squares + "\nScore: " + totalScore() + "/700 · Depth: " + totalMeters() + "m";
  const done = () => {
    el("btn-copy").textContent = "COPIED!";
    setTimeout(() => (el("btn-copy").textContent = "COPY DIVE LOG"), 1600);
  };
  if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(done, done);
  else done();
}

const standardWallets = [];
let walletStandardReady = false;

function isSolanaAddress(addr) {
  return /^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(String(addr || "").trim());
}
function isSolanaChain(chain) {
  return typeof chain === "string" && chain.toLowerCase().startsWith("solana:");
}
function isSolanaStandardWallet(w) {
  if (!w || typeof w !== "object" || !w.features) return false;
  const hasConnect = w.features["standard:connect"] && typeof w.features["standard:connect"].connect === "function";
  const hasSolChain = Array.isArray(w.chains) && w.chains.some(isSolanaChain);
  const hasSolFeature = Boolean(w.features["solana:signMessage"] || w.features["solana:signTransaction"]);
  return Boolean(hasConnect && (hasSolChain || hasSolFeature));
}
function findSolanaAccount(accounts, preferredAddress) {
  if (!Array.isArray(accounts) || !accounts.length) return null;
  if (preferredAddress) {
    const exact = accounts.find((a) => a && a.address === preferredAddress && isSolanaAddress(a.address));
    if (exact) return exact;
  }
  const byChain = accounts.find((a) => a && isSolanaAddress(a.address) && Array.isArray(a.chains) && a.chains.some(isSolanaChain));
  if (byChain) return byChain;
  return accounts.find((a) => a && isSolanaAddress(a.address)) || null;
}
function initWalletStandard() {
  if (walletStandardReady || typeof window === "undefined") return;
  walletStandardReady = true;
  const register = (...wallets) => {
    for (const w of wallets) {
      if (!w || standardWallets.includes(w)) continue;
      standardWallets.push(w);
    }
    if (state.modal === "wallet") openModal("wallet");
    return () => {
      for (const w of wallets) {
        const i = standardWallets.indexOf(w);
        if (i !== -1) standardWallets.splice(i, 1);
      }
    };
  };
  const api = Object.freeze({ register });
  try {
    window.addEventListener("wallet-standard:register-wallet", (event) => {
      if (event && typeof event.detail === "function") event.detail(api);
    });
  } catch { /* ignore */ }
  try {
    window.dispatchEvent(new CustomEvent("wallet-standard:app-ready", { detail: api, bubbles: false, cancelable: false, composed: false }));
  } catch { /* ignore */ }
}
function getStandardWallet(kind) {
  initWalletStandard();
  const k = String(kind || "").toLowerCase();
  return standardWallets.find((w) => isSolanaStandardWallet(w) && String(w.name || "").toLowerCase().includes(k)) || null;
}

function getPhantom() {
  if (window.phantom && window.phantom.solana && window.phantom.solana.isPhantom) return window.phantom.solana;
  if (window.solana && window.solana.isPhantom) return window.solana;
  return null;
}
function getSolflare() {
  if (window.solflare && (window.solflare.isSolflare || typeof window.solflare.connect === "function")) return window.solflare;
  return null;
}
function getMetaMaskEvm() {
  const eth = window.ethereum;
  if (!eth) return null;
  if (Array.isArray(eth.providers)) {
    const mm = eth.providers.find((p) => p && p.isMetaMask && !p.isPhantom && !p.isBraveWallet);
    if (mm) return mm;
  }
  return (eth.isMetaMask && !eth.isPhantom) ? eth : null;
}
function isMobileBrowser() {
  return /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent || "");
}
function mobileWalletDeepLink(kind) {
  let url = (window.location && window.location.href) || "";
  if (!/^https?:\/\//i.test(url)) url = CONFIG.SITE_URL || "https://cryllion.xyz";
  let origin = (window.location && window.location.origin) || "";
  if (!/^https?:\/\//i.test(origin)) {
    try { origin = new URL(url).origin; } catch { origin = "https://cryllion.xyz"; }
  }
  if (kind === "solflare") return "https://solflare.com/ul/v1/browse/" + encodeURIComponent(url) + "?ref=" + encodeURIComponent(origin);
  if (kind === "metamask") return "https://link.metamask.io/dapp/" + url.replace(/^https?:\/\//i, "");
  return "https://phantom.com/ul/browse/" + encodeURIComponent(url) + "?ref=" + encodeURIComponent(origin);
}
function walletInstalled(kind) {
  if (getStandardWallet(kind)) return true;
  if (kind === "phantom") return Boolean(getPhantom());
  if (kind === "solflare") return Boolean(getSolflare());
  return false;
}
function showWalletNote(text) {
  const body = el("modal-body");
  if (!body) return;
  const old = body.querySelector(".wallet-install");
  if (old) old.remove();
  const note = document.createElement("div");
  note.className = "wallet-install";
  note.textContent = text;
  body.appendChild(note);
}

let walletEventCleanup = null;

function detachWalletEventListeners() {
  if (typeof walletEventCleanup === "function") {
    try { walletEventCleanup(); } catch { /* ignore */ }
  }
  walletEventCleanup = null;
}

function applyWalletAccountChange(kind, nextAddress, stdWallet, stdAccount) {
  if (!state.wallet || state.wallet.demo || state.wallet.kind !== kind) return;
  if (!nextAddress || !isSolanaAddress(nextAddress)) {
    detachWalletEventListeners();
    state.wallet = null;
    state.standardSession = null;
    state.authToken = null;
    state.authWallet = null;
    state.holdingStatus = null;
    save("wallet", null);
    save("authToken", null);
    save("authWallet", null);
    updateWalletButton();
    if (state.screen === "summary") renderClaimBox();
    return;
  }
  if (state.wallet.address === nextAddress) {
    if (stdWallet && stdAccount) state.standardSession = { kind, wallet: stdWallet, account: stdAccount };
    return;
  }
  state.wallet = { kind, label: WALLETS[kind].label, address: nextAddress, demo: false };
  state.standardSession = (stdWallet && stdAccount) ? { kind, wallet: stdWallet, account: stdAccount } : null;
  state.authToken = null;
  state.authWallet = null;
  state.holdingStatus = null;
  save("wallet", state.wallet);
  save("authToken", null);
  save("authWallet", null);
  updateWalletButton();
  if (state.screen === "summary") renderClaimBox();
}

function attachWalletEventListeners(kind, stdWallet, legacyProvider) {
  detachWalletEventListeners();
  const cleanups = [];
  if (stdWallet && stdWallet.features && stdWallet.features["standard:events"] && typeof stdWallet.features["standard:events"].on === "function") {
    try {
      const off = stdWallet.features["standard:events"].on("change", (props) => {
        if (!props || !Array.isArray(props.accounts)) return;
        const acct = findSolanaAccount(props.accounts);
        applyWalletAccountChange(kind, acct ? acct.address : null, stdWallet, acct);
      });
      if (typeof off === "function") cleanups.push(off);
    } catch { /* ignore */ }
  } else if (legacyProvider && typeof legacyProvider.on === "function") {
    const onAccountChanged = (pk) => {
      const addr = pk && typeof pk.toString === "function" ? pk.toString() : "";
      applyWalletAccountChange(kind, addr || null, null, null);
    };
    const onDisconnect = () => {
      applyWalletAccountChange(kind, null, null, null);
    };
    try {
      legacyProvider.on("accountChanged", onAccountChanged);
      legacyProvider.on("disconnect", onDisconnect);
      cleanups.push(() => {
        if (typeof legacyProvider.off === "function") {
          legacyProvider.off("accountChanged", onAccountChanged);
          legacyProvider.off("disconnect", onDisconnect);
        } else if (typeof legacyProvider.removeListener === "function") {
          legacyProvider.removeListener("accountChanged", onAccountChanged);
          legacyProvider.removeListener("disconnect", onDisconnect);
        }
      });
    } catch { /* ignore */ }
  }
  walletEventCleanup = () => { for (const fn of cleanups) { try { fn(); } catch { /* ignore */ } } };
}

function syncConnectedWalletAccount() {
  if (!state.wallet || state.wallet.demo) return;
  const kind = state.wallet.kind;
  const stdWallet = (state.standardSession && state.standardSession.kind === kind && state.standardSession.wallet)
    ? state.standardSession.wallet
    : getStandardWallet(kind);
  if (stdWallet && Array.isArray(stdWallet.accounts) && stdWallet.accounts.length) {
    const acct = findSolanaAccount(stdWallet.accounts, state.wallet.address) || findSolanaAccount(stdWallet.accounts);
    if (acct && acct.address !== state.wallet.address) {
      applyWalletAccountChange(kind, acct.address, stdWallet, acct);
    } else if (acct && !state.standardSession) {
      state.standardSession = { kind, wallet: stdWallet, account: acct };
    }
    return;
  }
  const legacy = kind === "phantom" ? getPhantom() : (kind === "solflare" ? getSolflare() : null);
  if (legacy && legacy.publicKey && typeof legacy.publicKey.toString === "function") {
    const addr = legacy.publicKey.toString();
    if (isSolanaAddress(addr) && addr !== state.wallet.address) {
      applyWalletAccountChange(kind, addr, null, null);
    }
  }
}

async function connectWallet(kind) {
  try {
    let address = "";
    // Phantom: prefer the native injected provider; Wallet Standard only if it is absent.
    const phantomNative = kind === "phantom" ? getPhantom() : null;
    const stdWallet = phantomNative ? null : getStandardWallet(kind);
    if (phantomNative) {
      const resp = await phantomNative.connect();
      address = (resp && resp.publicKey ? resp.publicKey : phantomNative.publicKey).toString();
      state.standardSession = null;
    } else if (stdWallet) {
      const res = await stdWallet.features["standard:connect"].connect();
      const accounts = (res && Array.isArray(res.accounts) && res.accounts.length) ? res.accounts : stdWallet.accounts;
      const acct = findSolanaAccount(accounts);
      if (!acct) {
        showWalletNote(WALLETS[kind].label + " did not provide a Solana account. Enable Solana in " + WALLETS[kind].label + " or connect Phantom or Solflare.");
        return;
      }
      address = acct.address;
      state.standardSession = { kind, wallet: stdWallet, account: acct };
    } else if (kind === "phantom") {
      return walletMissing(kind);
    } else if (kind === "solflare") {
      const p = getSolflare();
      if (!p) return walletMissing(kind);
      const resp = await p.connect();
      const pk = (resp && resp.publicKey) || p.publicKey;
      address = pk ? pk.toString() : "";
      state.standardSession = null;
    } else if (kind === "metamask") {
      if (isMobileBrowser()) {
        window.location.href = mobileWalletDeepLink(kind);
        return;
      }
      if (getMetaMaskEvm()) {
        showWalletNote("MetaMask is installed, but its Solana account isn't enabled. Update MetaMask and enable Solana, or connect Phantom or Solflare.");
        return;
      }
      return walletMissing(kind);
    }
    if (!isSolanaAddress(address)) {
      showWalletNote(WALLETS[kind].label + " did not return a Solana account. Enable Solana in " + WALLETS[kind].label + " or connect Phantom or Solflare.");
      return;
    }
    state.wallet = { kind, label: WALLETS[kind].label, address, demo: false };
    state.authToken = null;
    state.authWallet = null;
    state.holdingStatus = null;
    save("wallet", state.wallet);
    save("authToken", null);
    save("authWallet", null);
    const legacyProv = !stdWallet ? (kind === "phantom" ? getPhantom() : (kind === "solflare" ? getSolflare() : null)) : null;
    attachWalletEventListeners(kind, stdWallet, legacyProv);
    updateWalletButton();
    closeModal();
    if (state.screen === "summary") renderClaimBox();
  } catch (err) {
    const msg = err && err.message ? err.message : "";
    showWalletNote(msg && /solana/i.test(msg) ? msg : (WALLETS[kind].label + " connection was cancelled or failed."));
  }
}

function walletMissing(kind) {
  if (isMobileBrowser() && mobileWalletDeepLink(kind)) {
    window.location.href = mobileWalletDeepLink(kind);
    return;
  }
  const body = el("modal-body");
  const old = body.querySelector(".wallet-install");
  if (old) old.remove();
  const note = document.createElement("div");
  note.className = "wallet-install";
  note.innerHTML = escapeHtml(WALLETS[kind].label) + ' is not installed in this browser. <a href="' + WALLETS[kind].install + '" target="_blank" rel="noopener">Install ' +
    escapeHtml(WALLETS[kind].label) + "</a>" +
    (!isServerMode() && CONFIG.ALLOW_DEMO_WALLET ? ' · <a href="#" data-demo="' + kind + '">use a demo wallet</a>' : "");
  body.appendChild(note);
  const demo = note.querySelector("[data-demo]");
  if (demo) demo.addEventListener("click", (e) => { e.preventDefault(); connectDemoWallet(kind); });
}

function connectDemoWallet(kind) {
  const chars = "123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz";
  let addr = "";
  for (let i = 0; i < 44; i++) addr += chars[Math.floor(Math.random() * chars.length)];
  state.wallet = { kind, label: WALLETS[kind].label + " (demo)", address: addr, demo: true };
  state.standardSession = null;
  save("wallet", state.wallet);
  updateWalletButton();
  closeModal();
  if (state.screen === "summary") renderClaimBox();
}

function disconnectWallet() {
  const w = state.wallet;
  const std = state.standardSession;
  detachWalletEventListeners();
  state.wallet = null;
  state.standardSession = null;
  state.authToken = null;
  state.authWallet = null;
  state.holdingStatus = null;
  save("wallet", null);
  save("authToken", null);
  save("authWallet", null);
  try {
    const stdWallet = (std && std.wallet) || (w && !w.demo ? getStandardWallet(w.kind) : null);
    if (stdWallet && stdWallet.features && stdWallet.features["standard:disconnect"] && typeof stdWallet.features["standard:disconnect"].disconnect === "function") {
      Promise.resolve(stdWallet.features["standard:disconnect"].disconnect()).catch(() => {});
    } else if (w && !w.demo) {
      if (w.kind === "phantom" && getPhantom() && typeof getPhantom().disconnect === "function") {
        Promise.resolve(getPhantom().disconnect()).catch(() => {});
      }
      if (w.kind === "solflare" && getSolflare() && typeof getSolflare().disconnect === "function") {
        Promise.resolve(getSolflare().disconnect()).catch(() => {});
      }
    }
  } catch { /* ignore */ }
  updateWalletButton();
  closeModal();
  if (state.screen === "summary") renderClaimBox();
}

function openModal(kind) {
  state.modal = kind;
  if ((kind === "feepool" || kind === "leaderboard") && isServerMode() && state.wallet && !state.wallet.demo && !(state.holdingStatus && state.holdingStatus.wallet === state.wallet.address)) {
    refreshHoldingStatus();
  }
  const titles = { menu: "MENU", wallet: "WALLET", feepool: "FEE POOL", leaderboard: "LEADERBOARD & PAYOUTS" };
  el("modal-title").textContent = titles[kind] || "MENU";
  el("modal-eyebrow").textContent = "CRYLLION";
  el("modal-foot").textContent = state.screen === "playing" ? "Your timer keeps running while the menu is open." : "to the trenches and beyond.";
  const body = el("modal-body");
  body.innerHTML = "";

  if (kind === "menu") {
    const ca = activeContractAddress();
    const caShort = ca.length > 10 ? ca.slice(0, 4) + "…" + ca.slice(-4) : ca;
    const caLabel = ca ? ("CA: " + caShort) : "CA: COMING SOON";
    body.innerHTML =
      '<div class="modal-grid">' +
      '<button class="menu-tile current" data-act="daily" type="button"><span class="ico">↓</span><span>Daily Dive</span></button>' +
      '<button class="menu-tile" data-act="feepool" type="button"><span class="ico">◈</span><span>Fee Pool</span></button>' +
      '<button class="menu-tile" data-act="leaderboard" type="button"><span class="ico">⟲</span><span>Leaderboard</span></button>' +
      '<button class="menu-tile" data-act="wallet" type="button"><span class="ico">▣</span><span>Wallet</span></button>' +
      '<button class="menu-tile menu-ca" data-act="copy-ca" type="button"><span class="ico">⧉</span><span>' + escapeHtml(caLabel) + "</span></button>" +
      (state.wallet
        ? '<button class="menu-tile menu-disconnect" data-act="disconnect" type="button"><span class="ico">⏻</span><span>Disconnect Wallet</span></button>'
        : "") +
      "</div>";
    body.querySelectorAll("[data-act]").forEach((b) => b.addEventListener("click", () => {
      const act = b.getAttribute("data-act");
      if (act === "daily") startDive(act);
      else if (act === "disconnect") disconnectWallet();
      else if (act === "copy-ca") {
        const liveCa = activeContractAddress();
        if (!liveCa) return;
        const lbl = b.querySelector("span:last-child");
        const flash = () => {
          if (!lbl) return;
          const prev = lbl.textContent;
          lbl.textContent = "COPIED CA!";
          setTimeout(() => { lbl.textContent = prev; }, 1500);
        };
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(liveCa).then(flash, () => {});
        } else {
          const ta = document.createElement("textarea");
          ta.value = liveCa;
          ta.style.position = "fixed";
          ta.style.opacity = "0";
          document.body.appendChild(ta);
          ta.select();
          try { document.execCommand("copy"); flash(); } catch {}
          document.body.removeChild(ta);
        }
      }
      else openModal(act);
    }));
  }

  if (kind === "wallet") {
    const stack = document.createElement("div");
    stack.className = "modal-stack";
    const note = document.createElement("div");
    note.className = "modal-note";
    note.textContent = "Connect Phantom, Solflare or MetaMask. Only the public address is requested — never a seed phrase or private key.";
    stack.appendChild(note);
    for (const kindW of ["phantom", "solflare", "metamask"]) {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "quiet-btn wallet-option" + (state.wallet && state.wallet.kind === kindW ? " active" : "");
      const installed = walletInstalled(kindW);
      const statusText = installed ? "Detected · " : (kindW === "metamask" && getMetaMaskEvm() ? "Solana not enabled · " : (isMobileBrowser() ? "Open in " + WALLETS[kindW].label + " app · " : "Not detected · "));
      b.innerHTML = '<span class="w-name">' + WALLETS[kindW].label + '</span><span class="w-note">' + statusText + WALLETS[kindW].note + "</span>";
      b.addEventListener("click", () => connectWallet(kindW));
      stack.appendChild(b);
    }
    if (state.wallet) {
      const d = document.createElement("button");
      d.type = "button";
      d.className = "quiet-btn";
      d.textContent = "DISCONNECT " + shortAddress(state.wallet.address);
      d.addEventListener("click", disconnectWallet);
      stack.appendChild(d);
    }
    body.appendChild(stack);
  }

  if (kind === "feepool") {
    const tiers = CONFIG.PAYOUT_TIERS;
    body.innerHTML =
      '<div class="pool-hero"><div class="k">$CRYLLION DAILY REWARDS POOL</div>' +
      '<div class="v">' + Number(state.feePoolSol || 0).toFixed(2) + " SOL</div>" +
      '<div class="pool-countdown-big"><div class="pcb-k">NEXT DISTRIBUTION IN</div><div class="pcb-v" data-countdown>--:--:--</div></div>' +
      '<div class="s holding-req">' + holdingRequirementSentence() + (isServerMode() && state.wallet ? holdingStatusSentence() : "") + "</div>" +
      (activeContractAddress() ? '<div class="addr">CA: ' + escapeHtml(activeContractAddress()) + "</div>" : "") +
      (CONFIG.TREASURY_ADDRESS ? '<div class="addr">Treasury: ' + escapeHtml(CONFIG.TREASURY_ADDRESS) + "</div>" : "") +
      '</div><div class="section-k">DAILY PAYOUT BRACKETS</div>' +
      tiers.map((t) =>
        '<div class="fee-tier-row" style="border-left:3px solid ' + t.color + '"><div><div class="t-name" style="color:' + t.color + '">' +
        escapeHtml(t.name) + '</div><div class="t-sub">Higher ranks earn more · ' + escapeHtml(t.range) + '</div></div><div class="t-sol">' +
        t.sharePct + "% OF POOL</div></div>"
      ).join("") +
      '<div class="modal-note">Scales with daily players. Score 0 is unpaid; payouts under ' + Number(CONFIG.PAYOUT_MIN_SOL || 0.0001) + ' SOL roll into tomorrow\'s pool.</div>';
  }


  if (kind === "leaderboard") {
    const stack = document.createElement("div");
    stack.className = "modal-stack";

    const renderLbContents = () => {
      stack.innerHTML = "";
      const sec1 = document.createElement("div");
      sec1.className = "section-k";
      const totalEl = state.serverLeaderboard && state.serverLeaderboard.totalEligible;
      const trunc = state.serverLeaderboard && state.serverLeaderboard.entriesTruncated;
      sec1.textContent = trunc && totalEl
        ? "TODAY'S LEADERBOARD (TOP " + state.serverLeaderboard.entries.length + " OF " + totalEl + ")"
        : "TODAY'S LEADERBOARD";
      stack.appendChild(sec1);
      const holdNote = document.createElement("div");
      holdNote.className = "modal-note holding-req";
      holdNote.innerHTML = holdingRequirementSentence() + (isServerMode() && state.wallet ? holdingStatusSentence() : "");
      stack.appendChild(holdNote);

      if (isServerMode() && state.serverLeaderboard) {
        const lb = state.serverLeaderboard;
        if (!lb.entries || !lb.entries.length) {
          const empty = document.createElement("div");
          empty.className = "modal-note";
          empty.textContent = "No dives recorded yet today.";
          stack.appendChild(empty);
        } else {
          const shown = lb.entries.slice(0, 50);
          for (const e of shown) {
            const row = document.createElement("div");
            row.className = "claim-feed-row";
            const solLbl = e.belowMinimum ? "Rolls over" : Number(e.estimatedSol || 0).toFixed(4) + " SOL";
            row.innerHTML =
              '<div><div class="c-wallet">#' + e.rank + " · " + escapeHtml(shortAddress(e.wallet)) + ' <span class="c-prov">(' + escapeHtml(displayRankName(e.tierName)) + ")</span></div>" +
              '<div class="c-sub">' + e.score + " pts · " + (e.shareBps / 100).toFixed(2) + "% share</div></div>" +
              '<div class="c-sol">' + solLbl + "</div>";
            stack.appendChild(row);
          }
          if (lb.myEntry && !shown.some((e) => e.wallet === lb.myEntry.wallet)) {
            const me = lb.myEntry;
            const row = document.createElement("div");
            row.className = "claim-feed-row";
            const solLbl = me.belowMinimum ? "Rolls over" : Number(me.estimatedSol || 0).toFixed(4) + " SOL";
            row.innerHTML =
              '<div><div class="c-wallet">YOUR STANDING · #' + me.rank + " · " + escapeHtml(shortAddress(me.wallet)) + ' <span class="c-prov">(' + escapeHtml(displayRankName(me.tierName)) + ")</span></div>" +
              '<div class="c-sub">' + me.score + " pts · " + (me.shareBps / 100).toFixed(2) + "% share</div></div>" +
              '<div class="c-sol">' + solLbl + "</div>";
            stack.appendChild(row);
          }
        }

        const sec2 = document.createElement("div");
        sec2.className = "section-k";
        sec2.textContent = "RECENT END-OF-DAY PAYOUTS";
        stack.appendChild(sec2);

        const recent = (state.serverPayouts && Array.isArray(state.serverPayouts.payouts)) ? state.serverPayouts.payouts : [];
        if (!recent.length) {
          const emptyP = document.createElement("div");
          emptyP.className = "modal-note";
          emptyP.textContent = "No payouts yet.";
          stack.appendChild(emptyP);
        } else {
          for (const p of recent.slice(0, 7)) {
            const row = document.createElement("div");
            row.className = "claim-feed-row";
            const statusTxt = p.status === "rolled_over"
              ? "Rolled over (0 qualifiers)"
              : p.winnerCount + " winner" + (p.winnerCount === 1 ? "" : "s") + "";
            row.innerHTML =
              '<div><div class="c-wallet">' + escapeHtml(p.dayKey) + '</div><div class="c-sub">' + escapeHtml(statusTxt) + "</div></div>" +
              '<div class="c-sol">' + Number(p.poolSnapshotSol || 0).toFixed(4) + " SOL</div>";
            stack.appendChild(row);
          }
        }
      } else {
        const localDone = state.dailyDone && state.dailyDone[todayKey()];
        if (localDone && qualifiesForDailyPayout(localDone.score)) {
          const row = document.createElement("div");
          row.className = "claim-feed-row";
          row.innerHTML =
            '<div><div class="c-wallet">#1 · ' + escapeHtml(state.wallet ? shortAddress(state.wallet.address) : "You") + '</div>' +
            '<div class="c-sub">' + localDone.score + " pts</div></div>" +
            '<div class="c-sol">Qualified</div>';
          stack.appendChild(row);
        } else {
          const empty = document.createElement("div");
          empty.className = "modal-note";
          empty.textContent = "No dives recorded yet today.";
          stack.appendChild(empty);
        }
      }
    };

    renderLbContents();
    body.appendChild(stack);
    if (isServerMode()) {
      refreshServerLeaderboardAndPayouts().then(renderLbContents);
    }
  }

  el("modal-overlay").hidden = false;
  if (kind === "feepool") updatePayoutCountdown();
}
function closeModal() {
  state.modal = "none";
  el("modal-overlay").hidden = true;
}

function init() {
  initWalletStandard();
  el("dive-number").textContent = "DIVE #" + diveNumber();
  if (!Number.isFinite(Number(state.feePoolSol))) state.feePoolSol = 0;
  updatePoolLabels();
  refreshServerPool();
  updateWalletButton();
  showScreen("home");
  updateDailyButton();
  startOceanRenderer();

  el("btn-menu").addEventListener("click", () => (state.modal === "menu" ? closeModal() : openModal("menu")));
  el("btn-pool").addEventListener("click", () => openModal("feepool"));
  el("pool-pill").addEventListener("click", () => openModal("feepool"));
  el("pool-countdown").addEventListener("click", () => openModal("feepool"));
  updatePayoutCountdown();
  const xBtn = el("btn-x");
  const ghBtn = el("btn-github");
  if (xBtn) xBtn.href = CONFIG.X_URL;
  if (ghBtn) ghBtn.href = CONFIG.GITHUB_URL;
  const caBtn = el("btn-ca");
  if (caBtn) {
    updateCaAndBuy();
    caBtn.addEventListener("click", async () => {
      const ca = activeContractAddress();
      if (!ca) return;
      try { await navigator.clipboard.writeText(ca); } catch {
        const ta = document.createElement("textarea");
        ta.value = ca; document.body.appendChild(ta); ta.select();
        try { document.execCommand("copy"); } catch {}
        ta.remove();
      }
      caBtn.classList.add("copied");
      caBtn.textContent = "COPIED!";
      setTimeout(() => {
        caBtn.classList.remove("copied");
        updateCaAndBuy();
      }, 1200);
    });
  }
  el("btn-claims").addEventListener("click", () => openModal("leaderboard"));
  el("btn-wallet").addEventListener("click", () => openModal("wallet"));
  el("btn-daily").addEventListener("click", () => startDive("daily"));
  el("btn-surface").addEventListener("click", () => showScreen("home"));
  el("btn-copy").addEventListener("click", copyDiveLog);
  const shareBtn = el("btn-share-x");
  if (shareBtn) shareBtn.addEventListener("click", shareOnX);
  setupBuyButton();
  el("btn-next").addEventListener("click", nextRound);
  el("btn-dive").addEventListener("click", () => submitAnswer(el("answer-input").value, false));

  const input = el("answer-input");
  input.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      e.stopPropagation();
      submitAnswer(input.value, false);
    }
  });
  input.addEventListener("input", () => { if (state.notOnList) { state.notOnList = false; setInvalidVisual(false); } });
  input.addEventListener("drop", (e) => e.preventDefault());

  el("modal-close").addEventListener("click", closeModal);
  el("modal-overlay").addEventListener("click", (e) => { if (e.target === el("modal-overlay")) closeModal(); });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && state.modal !== "none") closeModal();
    if (e.key === "Enter" && state.screen === "result" && state.modal === "none") {
      if (e.repeat) return;
      if (Date.now() - (state.resultShownAt || 0) < 450) return;
      e.preventDefault();
      nextRound();
    }
  });
}
document.addEventListener("DOMContentLoaded", init);

// Pixel-art background fish (facing right): forked tail, body, dorsal + belly fins, eye gap.
const FISH_SPRITE = [
  ".................",
  ".........##......",
  "........####.....",
  "###....######....",
  ".###..########...",
  "..####.########..",
  "...#############.",
  "..####.#######.#.",
  ".###..########...",
  "###....######....",
  "........####.....",
  ".........##......",
];
function drawBackgroundFish(ctx, x, y, p, dir) {
  const w = FISH_SPRITE[0].length;
  const h = FISH_SPRITE.length;
  const left = Math.round(x);
  const top = Math.round(y);
  for (let r = 0; r < h; r++) {
    const row = FISH_SPRITE[r];
    for (let c = 0; c < w; c++) {
      if (row[c] !== "#") continue;
      const cc = dir > 0 ? c : w - 1 - c;
      ctx.fillRect(left + cc * p, top + r * p, p, p);
    }
  }
}

function startOceanRenderer() {
  const canvas = el("ocean");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  let t = 0;
  let last = performance.now();
  const fish = Array.from({ length: 16 }, (_, i) => ({
    x: (i * 137) % 1400,
    y: (i * 83) % 900,
    speed: 0.18 + (i % 5) * 0.08,
    size: 5 + (i % 3) * 2,
    dir: i % 2 === 0 ? 1 : -1,
  }));
  const bubbles = Array.from({ length: 28 }, (_, i) => ({
    x: (i * 97) % 1200,
    y: (i * 61) % 800,
    r: 1.2 + (i % 3) * 0.8,
    speed: 0.4 + (i % 4) * 0.2,
  }));
  const clouds = [
    { x: 0.08, y: 0.10, s: 1.5, v: 6 },
    { x: 0.42, y: 0.07, s: 2.3, v: 4 },
    { x: 0.78, y: 0.12, s: 1.7, v: 5 },
  ];

  const zones = [
    { m: 200, left: "── light begins to fade", right: "most sunlight stops here ──" },
    { m: 332, left: "", right: "deepest scuba dive ever — 332m ──" },
    { m: 520, left: "── sperm whales hunt below here", right: "emperor penguins dive this deep ──" },
    { m: 700, left: "── pressure: 67x the surface", right: "whale wallets drift through here ──" },
    { m: 1000, left: "── THE MIDNIGHT ZONE", right: "anglerfish territory ──", major: true },
    { m: 1600, left: "── sperm whales duel giant squid here", right: "giant squid territory ──" },
    { m: 2200, left: "── colossal squid eyes: football-sized", right: "the water is 2°C and utterly black ──" },
    { m: 3800, left: "── THE ABYSSAL ZONE", right: "the Titanic rests here — 3,800m ──", major: true },
    { m: 4600, left: "── cusk eels patrol the plain", right: "diamond hands territory ──" },
    { m: 6000, left: "── deeper than most submarines survive", right: "THE HADAL ZONE ──", major: true },
    { m: 7000, left: "── named for Hades. fitting.", right: "the trench floor — 7,000m ──", major: true },
  ];

  function drawCloud(cx, cy, scale) {
    const px = Math.max(3, Math.round(5 * scale));
    ctx.fillStyle = "rgba(236, 244, 248, 0.95)";
    const blocks = [
      [0, 2, 8, 2], [1, 1, 6, 1], [2, 0, 3, 1], [6, 1, 3, 2], [8, 2, 2, 1],
    ];
    for (const b of blocks) ctx.fillRect(cx + b[0] * px, cy + b[1] * px, b[2] * px, b[3] * px);
    ctx.fillStyle = "rgba(206, 224, 234, 0.9)";
    ctx.fillRect(cx + px, cy + 4 * px, 8 * px, px);
  }

  function drawBoat(x, y, time) {
    const s = 3;
    // Gentle bob following the surface waves at the boat's position.
    const cx = x + 17 * s;
    const bob = Math.sin(cx * 0.012 + time * 1.5) * 2.2 + Math.sin(cx * 0.03 + time * 0.8) * 0.9;
    y += bob;
    ctx.fillStyle = "#0c1c30";
    // hull
    ctx.fillRect(x, y, 34 * s, 4 * s);
    ctx.fillRect(x + 2 * s, y + 4 * s, 30 * s, 2 * s);
    ctx.fillRect(x + 5 * s, y + 6 * s, 24 * s, s);
    ctx.fillRect(x + 30 * s, y - 2 * s, 5 * s, 3 * s);
    // cabin
    ctx.fillRect(x + 10 * s, y - 6 * s, 12 * s, 6 * s);
    ctx.fillRect(x + 9 * s, y - 7 * s, 14 * s, s);
    ctx.fillStyle = "#7eb7cc";
    ctx.fillRect(x + 12 * s, y - 5 * s, 2 * s, 3 * s);
    ctx.fillRect(x + 17 * s, y - 5 * s, 2 * s, 3 * s);
    // mast
    ctx.fillStyle = "#0c1c30";
    ctx.fillRect(x + 14 * s, y - 18 * s, s, 11 * s);
    // flag
    const wave = Math.sin(time * 5) > 0 ? 0 : 1;
    ctx.fillStyle = "#ce73f2";
    ctx.fillRect(x + 8 * s, y - 17 * s + wave, 6 * s, 3 * s);
    ctx.fillRect(x + 7 * s, y - 16 * s + wave, s, 2 * s);
  }

  const KRILL_PNG = "data:image/png;base64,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";
  let krillImg = null;
  function getKrillImg() {
    if (!krillImg) {
      krillImg = new Image();
      krillImg.src = KRILL_PNG;
    }
    return krillImg;
  }

  function drawKrill(x, y, pitch, time) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(pitch);
    const glow = ctx.createRadialGradient(0, 0, 4, 0, 0, 46);
    glow.addColorStop(0, "rgba(206, 115, 242, 0.42)");
    glow.addColorStop(1, "rgba(206, 115, 242, 0)");
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(0, 0, 46, 0, Math.PI * 2);
    ctx.fill();
    const img = getKrillImg();
    const scale = 1.45;
    const dh = 48 * scale;
    const dw = img.naturalWidth && img.naturalHeight ? dh * (img.naturalWidth / img.naturalHeight) : 38 * scale;
    if (img.complete && img.naturalWidth) {
      ctx.imageSmoothingEnabled = true;
      ctx.drawImage(img, -dw / 2, -dh / 2, dw, dh);
    }
    const hat = "none"; // Wardrobe removed: always the default krill appearance.
    const oy = -dh / 2;
    if (hat === "crown") {
      ctx.fillStyle = "#ffd166";
      ctx.fillRect(-6, -33, 16, 4);
      ctx.fillRect(-6, -37, 3, 5);
      ctx.fillRect(0, -39, 3, 7);
      ctx.fillRect(7, -37, 3, 5);
    } else if (hat === "shades") {
      ctx.fillStyle = "#090d16";
      ctx.fillRect(-3, -22.6, 18, 5);
    } else if (hat === "tophat") {
      ctx.fillStyle = "#1e293b";
      ctx.fillRect(-7, -28, 18, 3);
      ctx.fillRect(-3, -40, 10, 12);
    }
    ctx.restore();
  }

  function lerp(a, b, t) { return a + (b - a) * t; }
  function mix(c1, c2, t) {
    return [
      Math.round(lerp(c1[0], c2[0], t)),
      Math.round(lerp(c1[1], c2[1], t)),
      Math.round(lerp(c1[2], c2[2], t)),
    ];
  }
  const STOPS = [
    { m: 0, top: [28, 92, 140], bot: [8, 36, 68] },
    { m: 400, top: [16, 62, 104], bot: [6, 28, 56] },
    { m: 1000, top: [8, 32, 64], bot: [4, 16, 36] },
    { m: 2500, top: [5, 18, 40], bot: [3, 10, 24] },
    { m: 4500, top: [3, 10, 24], bot: [2, 6, 16] },
    { m: 7000, top: [2, 6, 14], bot: [1, 3, 8] },
  ];
  function oceanColors(depth) {
    let i = 0;
    while (i < STOPS.length - 2 && depth > STOPS[i + 1].m) i++;
    const a = STOPS[i], b = STOPS[i + 1];
    const t = Math.max(0, Math.min(1, (depth - a.m) / (b.m - a.m)));
    return { top: mix(a.top, b.top, t), bot: mix(a.bot, b.bot, t) };
  }

  const render = (now) => {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    t += dt;

    const p = descentProgress();
    const prev = ocean.depth;
    ocean.depth = ocean.from + (ocean.to - ocean.from) * p;
    ocean.vel = dt > 0 ? (ocean.depth - prev) / dt : 0;
    const scoreNow = ocean.scoreFrom + (ocean.scoreTo - ocean.scoreFrom) * p;
    if (p >= 1) state.descending = false;

    if (!el("hud").hidden) {
      el("hud-depth").textContent = Math.round(ocean.depth) + "m";
      el("hud-score").textContent = String(Math.round(scoreNow));
    }

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = canvas.getBoundingClientRect();
    const w = Math.max(320, Math.floor(rect.width));
    const h = Math.max(480, Math.floor(rect.height));
    if (canvas.width !== Math.floor(w * dpr) || canvas.height !== Math.floor(h * dpr)) {
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const homeish = state.screen === "home" || state.screen === "summary";
    const targetMix = homeish ? 1 : 0;
    ocean.surfaceMix += (targetMix - ocean.surfaceMix) * Math.min(1, dt * 3.2);

    const depth = ocean.depth;
    const ppm = Math.max(0.28, h / 2100);
    const playLine = h * 0.205;
    const homeLine = h * 0.545;
    const baseLine = lerp(playLine, homeLine, ocean.surfaceMix);
    const waterlineY = baseLine - depth * ppm;

    // sky
    if (waterlineY > -30) {
      const sky = ctx.createLinearGradient(0, 0, 0, Math.max(8, waterlineY));
      sky.addColorStop(0, "#b7dced");
      sky.addColorStop(0.55, "#cfeaf3");
      sky.addColorStop(1, "#e7f6fb");
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, w, Math.max(0, waterlineY + 2));
      const sun = ctx.createRadialGradient(w * 0.86, h * 0.02, 8, w * 0.86, h * 0.02, Math.max(160, w * 0.22));
      sun.addColorStop(0, "rgba(255, 250, 220, 0.55)");
      sun.addColorStop(1, "rgba(255, 250, 220, 0)");
      ctx.fillStyle = sun;
      ctx.fillRect(w * 0.5, 0, w * 0.5, Math.max(0, waterlineY));

      ctx.save();
      ctx.beginPath();
      ctx.rect(0, 0, w, Math.max(0, waterlineY));
      ctx.clip();
      for (const c of clouds) {
        const span = w + 280;
        const x = ((c.x * w + t * c.v) % span) - 140;
        drawCloud(x, Math.max(18, waterlineY * c.y * 1.6), c.s);
      }
      ctx.restore();
    }

    const seaTop = Math.max(0, waterlineY);
    const cols = oceanColors(depth);
    const sea = ctx.createLinearGradient(0, seaTop, 0, h);
    sea.addColorStop(0, "rgb(" + cols.top.join(",") + ")");
    sea.addColorStop(1, "rgb(" + cols.bot.join(",") + ")");
    ctx.fillStyle = sea;
    ctx.fillRect(0, seaTop, w, h - seaTop);

    if (waterlineY > -20 && waterlineY < h + 10) {
      ctx.fillStyle = "#1a5278";
      ctx.beginPath();
      ctx.moveTo(0, waterlineY + 10);
      for (let x = 0; x <= w; x += 8) {
        const wy = waterlineY + Math.sin(x * 0.012 + t * 1.5) * 5 + Math.sin(x * 0.03 + t * 0.8) * 2;
        ctx.lineTo(x, wy);
      }
      ctx.lineTo(w, waterlineY + 18);
      ctx.lineTo(0, waterlineY + 18);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "rgba(186, 230, 245, 0.35)";
      ctx.fillRect(0, waterlineY - 1, w, 2);
    }

    // Boat sits on the surface: hull bottom dips into the water, bobbing with the waves.
    if (waterlineY > 40) {
      drawBoat(Math.floor(w * 0.07), waterlineY - 15, t);
    }

    const beamFade = Math.max(0, 1 - depth / 900);
    if (beamFade > 0.02 && waterlineY < h) {
      ctx.fillStyle = "rgba(150, 220, 255, " + (0.07 * beamFade).toFixed(3) + ")";
      for (let i = 0; i < 5; i++) {
        const bx = w * (0.12 + i * 0.18) + Math.sin(t * 0.4 + i) * 16;
        ctx.beginPath();
        ctx.moveTo(bx, Math.max(0, waterlineY));
        ctx.lineTo(bx + 36, Math.max(0, waterlineY));
        ctx.lineTo(bx - 40, h);
        ctx.lineTo(bx - 110, h);
        ctx.closePath();
        ctx.fill();
      }
    }

    // zone labels, world-locked to depth
    ctx.font = "16px VT323, monospace";
    if (ocean.surfaceMix < 0.55) for (const z of zones) {
      const zy = waterlineY + 70 + z.m * ppm;
      if (zy < 70 || zy > h - 40) continue;
      ctx.fillStyle = z.major ? "rgba(78, 182, 255, 0.55)" : "rgba(150, 180, 210, 0.55)";
      if (z.left) ctx.fillText(z.left, 28, zy);
      if (z.right) {
        // Phones: if the right label would run into the left one (or off-screen), drop it to its own line.
        const rightStart = w - 168 - ctx.measureText(z.right).width;
        const leftEnd = z.left ? 28 + ctx.measureText(z.left).width + 12 : 0;
        if (w <= 720 && (rightStart < leftEnd || rightStart < 8)) {
          ctx.fillText(z.right, 28, z.left ? zy + 18 : zy);
        } else {
          ctx.textAlign = "right";
          ctx.fillText(z.right, w - 168, zy);
          ctx.textAlign = "left";
        }
      }
    }

    // fish silhouettes
    ctx.fillStyle = "rgba(3, 12, 24, 0.55)";
    for (const f of fish) {
      f.x += f.speed * f.dir * (1 + Math.min(3, Math.abs(ocean.vel) / 400));
      if (f.x > w + 40) f.x = -40;
      if (f.x < -40) f.x = w + 40;
      const fy = seaTop + 50 + ((f.y + depth * ppm * 0.35) % Math.max(80, h - seaTop - 80));
      if (fy < seaTop + 16 || fy > h - 20) continue;
      const s = f.size;
      const fp = s >= 9 ? 2 : 1;
      drawBackgroundFish(ctx, f.x + s * 1.1 - (17 * fp) / 2, fy + s * 0.4 - (12 * fp) / 2, fp, f.dir);
    }

    const rush = Math.min(8, Math.abs(ocean.vel) / 180);
    ctx.strokeStyle = "rgba(190, 230, 255, 0.38)";
    ctx.lineWidth = 1;
    for (const b of bubbles) {
      b.y -= (b.speed + rush * 2.4) * (dt * 60);
      if (b.y < seaTop + 8) {
        b.y = h + 8;
        b.x = (b.x + 80) % w;
      }
      const bx = b.x % w;
      if (b.y < seaTop) continue;
      ctx.beginPath();
      ctx.arc(bx + Math.sin(t * 2 + b.y * 0.02) * 3, b.y, b.r + (rush > 1 ? 0.4 : 0), 0, Math.PI * 2);
      ctx.stroke();
      if (rush > 0.6) {
        ctx.beginPath();
        ctx.moveTo(bx, b.y + b.r);
        ctx.lineTo(bx, b.y + b.r + 6 + rush * 4);
        ctx.stroke();
      }
    }

    // krill
    const descending = Math.abs(ocean.vel) > 18;
    const pitch = descending ? Math.min(0.7, Math.abs(ocean.vel) / 900) : Math.sin(t * 1.6) * 0.04;
    let krillX, krillY;
    if (ocean.surfaceMix > 0.5) {
      krillX = w * 0.74;
      krillY = Math.min(h - 150, waterlineY + h * 0.16) + Math.sin(t * 2.1) * 6;
    } else {
      krillX = w * 0.12;
      const settled = waterlineY > 0 ? waterlineY + 46 : h * 0.28;
      krillY = Math.min(h * 0.62, Math.max(h * 0.22, settled)) + (descending ? 8 : Math.sin(t * 2.2) * 5);
    }
    if (krillY > seaTop - 10) drawKrill(krillX, krillY, pitch, t);

    // depth ruler
    if (ocean.surfaceMix < 0.55) {
      const rulerX = w - 36;
      const topR = 78;
      const botR = h - 28;
      ctx.strokeStyle = "rgba(190, 220, 240, 0.45)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(rulerX, topR);
      ctx.lineTo(rulerX, botR);
      ctx.stroke();

      // marker glides down, then the scale scrolls so it stays in view
      const markerBase = topR + 18;
      const span = Math.max(120, botR - markerBase - 10);
      const followAt = span * 0.72;
      let markerY = markerBase + depth * ppm;
      let scroll = 0;
      if (markerY > markerBase + followAt) {
        scroll = markerY - (markerBase + followAt);
        markerY = markerBase + followAt;
      }

      ctx.font = "14px VT323, monospace";
      ctx.textAlign = "right";
      const first = Math.max(0, Math.floor((scroll / ppm - 100) / 50) * 50);
      for (let m = first; m <= 7600; m += 50) {
        const y = markerBase + m * ppm - scroll;
        if (y < topR - 4) continue;
        if (y > botR) break;
        const major = m % 100 === 0;
        ctx.strokeStyle = major ? "rgba(200, 226, 242, 0.7)" : "rgba(180, 210, 230, 0.35)";
        ctx.beginPath();
        ctx.moveTo(rulerX - (major ? 8 : 4), y);
        ctx.lineTo(rulerX, y);
        ctx.stroke();
        if (major) {
          ctx.fillStyle = y < waterlineY ? "rgba(40, 78, 110, 0.85)" : "rgba(196, 222, 236, 0.86)";
          ctx.fillText(m === 0 ? "0m" : "-" + m + "m", rulerX - 12, y + 4);
        }
      }
      ctx.fillStyle = "#ce73f2";
      ctx.beginPath();
      ctx.moveTo(rulerX + 2, markerY);
      ctx.lineTo(rulerX + 12, markerY - 5);
      ctx.lineTo(rulerX + 12, markerY + 5);
      ctx.closePath();
      ctx.fill();
      if (depth > 1) {
        ctx.fillStyle = "#ce73f2";
        ctx.font = "13px VT323, monospace";
        ctx.textAlign = "left";
        ctx.fillText("you", rulerX - 34, markerY - 8);
      }
      ctx.textAlign = "left";
    }

    requestAnimationFrame(render);
  };
  requestAnimationFrame(render);
}

window.CRYLLION_DEBUG = {
  state,
  ocean,
  gradeAnswer,
  startDive,
  submitAnswer,
};
