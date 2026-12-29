// Web Audio API sound effects — no external files needed.
// Sounds are synthesized on the fly with short oscillator envelopes.

let audioCtx = null;
let muted = typeof localStorage !== "undefined" && localStorage.getItem("arena-muted") === "true";

export function getCtx() {
  if (!audioCtx) {
    try {
      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    } catch (e) { return null; }
  }
  // Browsers suspend the context until a user gesture (iPhones also "interrupt" it after a call or a locked screen) — resume if needed.
  if (audioCtx && audioCtx.state !== "running" && audioCtx.state !== "closed") {
    audioCtx.resume().catch(function(){});
  }
  return audioCtx;
}

export function setMuted(val) {
  muted = !!val;
  try { localStorage.setItem("arena-muted", muted ? "true" : "false"); } catch (e) {}
}

export function isMuted() { return muted; }

function tone(opts) {
  if (muted) return;
  try {
    var ctx = getCtx(); if (!ctx) return;
    var osc = ctx.createOscillator();
    var gain = ctx.createGain();
    osc.type = opts.type || "sine";
    var t = ctx.currentTime;
    var duration = opts.duration || 0.15;
    osc.frequency.setValueAtTime(opts.freq, t);
    if (opts.freqEnd) osc.frequency.exponentialRampToValueAtTime(opts.freqEnd, t + duration);
    osc.connect(gain); gain.connect(ctx.destination);
    var volume = opts.volume != null ? opts.volume : 0.2;
    var attack = opts.attack != null ? opts.attack : 0.008;
    gain.gain.setValueAtTime(0, t);
    gain.gain.linearRampToValueAtTime(volume, t + attack);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + duration);
    osc.start(t);
    osc.stop(t + duration + 0.02);
  } catch (e) {}
}

var noiseBuf = null;
function getNoise(ctx) {
  if (noiseBuf && noiseBuf.sampleRate === ctx.sampleRate) return noiseBuf;
  var len = ctx.sampleRate;
  var b = ctx.createBuffer(1, len, ctx.sampleRate);
  var d = b.getChannelData(0);
  for (var i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
  noiseBuf = b;
  return b;
}

function noise(opts) {
  if (muted) return;
  try {
    var ctx = getCtx(); if (!ctx) return;
    var t = ctx.currentTime;
    var duration = opts.duration || 0.2;
    var src = ctx.createBufferSource();
    src.buffer = getNoise(ctx);
    var f = ctx.createBiquadFilter();
    f.type = opts.filter || "lowpass";
    f.frequency.setValueAtTime(opts.freq || 800, t);
    if (opts.freqEnd) f.frequency.exponentialRampToValueAtTime(opts.freqEnd, t + duration);
    f.Q.value = opts.q || 1;
    var g = ctx.createGain();
    var vol = opts.volume != null ? opts.volume : 0.2;
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(vol, t + (opts.attack || 0.005));
    g.gain.exponentialRampToValueAtTime(0.0001, t + duration);
    src.connect(f); f.connect(g); g.connect(ctx.destination);
    src.start(t);
    src.stop(t + duration + 0.05);
  } catch (e) {}
}

/* The announcer's shout on FIGHT! — fetched, decoded into a Web Audio buffer, and played via a BufferSource
   so it fires with sub-millisecond latency the moment the title lands. The old <audio> element approach
   had multi-second startup delays on mobile Safari (preload="auto" is ignored there, so the first play
   fetched and decoded on demand). We fetch once at app start, keep the decoded buffer in memory, and
   every subsequent trigger is a buffer source start() — no network, no decode, no lag. */
var FIGHT_VOICE = "/sfx/fight.mp3";
var fightBuffer = null;
var fightLoading = false;
export function preloadFightVoice() {
  if (fightBuffer || fightLoading) return;
  if (typeof fetch === "undefined") return;
  fightLoading = true;
  fetch(FIGHT_VOICE).then(function (r) { return r.arrayBuffer(); }).then(function (buf) {
    var ctx = getCtx(); if (!ctx) { fightLoading = false; return; }
    return new Promise(function (resolve, reject) { ctx.decodeAudioData(buf, resolve, reject); });
  }).then(function (decoded) { fightBuffer = decoded; fightLoading = false; }).catch(function () { fightLoading = false; });
}
export function playFightVoice() {
  if (muted) return;
  preloadFightVoice();
  var ctx = getCtx(); if (!ctx || !fightBuffer) return;
  try {
    var src = ctx.createBufferSource(); src.buffer = fightBuffer;
    var g = ctx.createGain(); g.gain.value = 1;
    src.connect(g); g.connect(ctx.destination);
    src.start(0);
  } catch (e) {}
}

/* A stadium crowd swelling to a roar (big events) */
export function playCrowdRoar() {
  noise({ filter: "bandpass", freq: 500, freqEnd: 1400, duration: 2.2, volume: 0.16, q: 0.5, attack: 0.9 });
  setTimeout(function () { noise({ filter: "bandpass", freq: 900, freqEnd: 2400, duration: 1.6, volume: 0.11, q: 0.6, attack: 0.3 }); }, 700);
}
/* Floodlights switching on: a heavy electrical clunk */
export function playFloodlight() {
  tone({ freq: 90, freqEnd: 55, duration: 0.25, volume: 0.3, type: "square" });
  noise({ filter: "lowpass", freq: 300, duration: 0.18, volume: 0.18 });
}

export function playWhoosh() {
  noise({ filter: "bandpass", freq: 300, freqEnd: 3200, duration: 0.4, volume: 0.22, q: 0.8, attack: 0.15 });
}

/* Newspaper fold — two crisp paper crinkles and a soft swish as it's tossed aside */
/* the two folds and the toss (components/paperFold); open: the same, the other way round */
export function playPaperFold(open) {
  function rustle(at, f, d, v) { setTimeout(function () { noise({ filter: "highpass", freq: f, duration: d, volume: v, attack: 0.05 }); }, at); }
  function pat(at) { setTimeout(function () { noise({ filter: "lowpass", freq: 700, freqEnd: 180, duration: 0.09, volume: 0.16 }); }, at); }
  if (open) { rustle(60, 2600, 0.2, 0.08); rustle(380, 3000, 0.28, 0.11); rustle(760, 2300, 0.36, 0.12); return; }
  rustle(60, 2300, 0.42, 0.12); pat(590); rustle(720, 3000, 0.3, 0.11); pat(1090);
  setTimeout(function () { noise({ filter: "bandpass", freq: 1800, freqEnd: 500, duration: 0.3, volume: 0.1, q: 0.7, attack: 0.08 }); }, 1250);
}

export function playImpact(heavy) {
  tone({ freq: heavy ? 150 : 180, freqEnd: 38, duration: heavy ? 0.5 : 0.3, volume: heavy ? 0.45 : 0.32, type: "sine" });
  noise({ filter: "lowpass", freq: 1600, freqEnd: 150, duration: heavy ? 0.35 : 0.2, volume: heavy ? 0.3 : 0.2 });
}

export function playBeep() {
  tone({ freq: 523, duration: 0.11, volume: 0.13, type: "square" });
  noise({ filter: "lowpass", freq: 500, duration: 0.1, volume: 0.12 });
}

export function playFight() {
  playImpact(true);
  tone({ freq: 220, duration: 0.5, volume: 0.1, type: "sawtooth" });
  tone({ freq: 659, duration: 0.45, volume: 0.14, type: "triangle" });
  tone({ freq: 988, duration: 0.45, volume: 0.11, type: "triangle" });
}

export function playTick() {
  tone({ freq: 1900, duration: 0.025, volume: 0.035, type: "square" });
}

export function playClash(won) {
  playImpact(false);
  noise({ filter: "highpass", freq: 3000, duration: 0.18, volume: 0.13 });
  if (won) {
    tone({ freq: 1250, duration: 0.3, volume: 0.14, type: "triangle" });
    tone({ freq: 1875, duration: 0.24, volume: 0.09, type: "triangle" });
  } else {
    tone({ freq: 330, freqEnd: 180, duration: 0.35, volume: 0.13, type: "sawtooth" });
  }
}

export function playVictoryBig() {
  playImpact(true);
  [523.25, 659.25, 783.99, 1046.5].forEach(function (f, i) {
    setTimeout(function () { tone({ freq: f, duration: i === 3 ? 0.7 : 0.18, volume: 0.2, type: "triangle" }); }, 140 + i * 110);
  });
  setTimeout(function () { tone({ freq: 261.6, duration: 0.9, volume: 0.07, type: "sawtooth" }); }, 470);
}

export function playDefeatBig() {
  playImpact(true);
  noise({ filter: "lowpass", freq: 400, freqEnd: 60, duration: 1.3, volume: 0.22, attack: 0.05 });
  setTimeout(function () { tone({ freq: 196, freqEnd: 92, duration: 0.95, volume: 0.15, type: "sawtooth" }); }, 160);
}

/* Chicken feet pattering during the charge */
export function playGallop() {
  for (var i = 0; i < 5; i++) {
    (function (n) {
      setTimeout(function () { noise({ filter: "bandpass", freq: 900 + (n % 2) * 300, duration: 0.04, volume: 0.12, q: 3 }); }, n * 70);
    })(i);
  }
}

/* Indignant "bawk!" at the clash */
export function playCluck() {
  tone({ freq: 700, freqEnd: 1500, duration: 0.07, volume: 0.1, type: "square" });
  setTimeout(function () { tone({ freq: 1300, freqEnd: 600, duration: 0.14, volume: 0.1, type: "square" }); }, 70);
}

/* Colander helmet flying off */
export function playClang() {
  tone({ freq: 1480, duration: 0.35, volume: 0.09, type: "triangle" });
  tone({ freq: 2210, duration: 0.25, volume: 0.06, type: "triangle" });
  tone({ freq: 3170, duration: 0.18, volume: 0.04, type: "sine" });
}

export function playHeartbeat() {
  tone({ freq: 70, freqEnd: 45, duration: 0.18, volume: 0.4, type: "sine" });
  setTimeout(function () { tone({ freq: 62, freqEnd: 40, duration: 0.22, volume: 0.32, type: "sine" }); }, 190);
}

export function playCrack() {
  noise({ filter: "highpass", freq: 2200, duration: 0.12, volume: 0.25 });
  setTimeout(function () { noise({ filter: "bandpass", freq: 1200, freqEnd: 300, duration: 0.3, volume: 0.15, q: 2 }); }, 40);
}

// Strike sounds — score-based
export function playStrike(score) {
  if (muted) return;
  if (score >= 85) {
    // Perfect / gold zone — bright two-tone chirp
    tone({ freq: 880, duration: 0.12, volume: 0.22, type: "triangle" });
    setTimeout(function(){ tone({ freq: 1320, duration: 0.18, volume: 0.2, type: "triangle" }); }, 55);
  } else if (score >= 60) {
    // Good hit — medium tap
    tone({ freq: 520, duration: 0.1, volume: 0.18, type: "square" });
  } else {
    // Bad miss — low dull thud
    tone({ freq: 110, duration: 0.2, volume: 0.18, type: "sawtooth" });
  }
}

// Victory — short rising arpeggio (C-E-G)
export function playVictory() {
  if (muted) return;
  tone({ freq: 523.25, duration: 0.14, volume: 0.2, type: "triangle" });
  setTimeout(function(){ tone({ freq: 659.25, duration: 0.14, volume: 0.2, type: "triangle" }); }, 120);
  setTimeout(function(){ tone({ freq: 783.99, duration: 0.32, volume: 0.23, type: "triangle" }); }, 240);
}

// Defeat — low descending tone
export function playDefeat() {
  if (muted) return;
  tone({ freq: 220, duration: 0.22, volume: 0.18, type: "sawtooth" });
  setTimeout(function(){ tone({ freq: 165, duration: 0.38, volume: 0.18, type: "sawtooth" }); }, 160);
}

// Tournament title won — extended victory fanfare
export function playTitle() {
  if (muted) return;
  playVictory();
  setTimeout(function(){ tone({ freq: 1046.5, duration: 0.5, volume: 0.25, type: "triangle" }); }, 560);
}

// Rank-up chime — bright ascending two-tone
export function playRankUp() {
  if (muted) return;
  tone({ freq: 659.25, duration: 0.12, volume: 0.2, type: "triangle" });
  setTimeout(function(){ tone({ freq: 987.77, duration: 0.18, volume: 0.22, type: "triangle" }); }, 90);
  setTimeout(function(){ tone({ freq: 1318.51, duration: 0.28, volume: 0.2, type: "triangle" }); }, 210);
}

// Subtle click for button taps
export function playClick() {
  if (muted) return;
  tone({ freq: 600, duration: 0.04, volume: 0.08, type: "square" });
}

/* ── The big occasions ── a firework (whump, then crackle), a flame jet, a war drum, and a brass fanfare that grows with the event */
export function playBoom(size) {
  var s = Math.min(1.5, size || 1);
  tone({ freq: 95, freqEnd: 32, duration: 0.55, volume: 0.17 * s, type: "sine" });
  noise({ filter: "lowpass", freq: 900, freqEnd: 90, duration: 0.6, volume: 0.13 * s });
  setTimeout(function () { noise({ filter: "highpass", freq: 3800, duration: 0.5, volume: 0.025 * s, attack: 0.05 }); }, 180);
}
export function playFlame(size) {
  noise({ filter: "bandpass", freq: 240, freqEnd: 900, duration: 0.55, volume: 0.2 * Math.min(1.3, size || 1), q: 0.6, attack: 0.04 });
}
export function playDrum(hard) {
  tone({ freq: hard ? 105 : 120, freqEnd: 44, duration: hard ? 0.5 : 0.28, volume: hard ? 0.34 : 0.2, type: "sine" });
  noise({ filter: "lowpass", freq: 700, duration: 0.09, volume: hard ? 0.14 : 0.08 });
}
/* level 1 (Tour 500) to 4 (the Season Finals): more notes, more voices, a longer last chord */
var CALLS = {
  1: [[392, 0, 0.16], [523.25, 0.17, 0.5]],
  2: [[392, 0, 0.14], [392, 0.15, 0.14], [523.25, 0.3, 0.2], [659.25, 0.52, 0.7]],
  3: [[392, 0, 0.16], [523.25, 0.18, 0.16], [659.25, 0.36, 0.16], [783.99, 0.54, 0.42], [659.25, 0.98, 0.16], [783.99, 1.16, 1.3]],
  4: [[261.63, 0, 0.3], [392, 0.32, 0.3], [523.25, 0.64, 0.55], [659.25, 1.22, 0.16], [622.25, 1.4, 0.5], [523.25, 1.95, 0.18], [659.25, 2.15, 0.18], [783.99, 2.35, 0.3], [1046.5, 2.68, 1.8]]
};
export function playFanfare(level) {
  var L = Math.max(1, Math.min(4, level || 1));
  CALLS[L].forEach(function (n) {
    setTimeout(function () {
      tone({ freq: n[0], duration: n[2] + 0.25, volume: 0.075, type: "sawtooth", attack: 0.03 });
      tone({ freq: n[0] / 2, duration: n[2] + 0.25, volume: 0.06, type: "sawtooth", attack: 0.03 });
      if (L >= 2) tone({ freq: n[0] * 0.75, duration: n[2] + 0.25, volume: 0.045, type: "triangle", attack: 0.03 });
      if (L >= 3) tone({ freq: n[0] * 1.004, duration: n[2] + 0.3, volume: 0.05, type: "sawtooth", attack: 0.04 });
    }, n[1] * 1000);
  });
}
