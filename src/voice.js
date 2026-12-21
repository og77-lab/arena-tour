/* ═══ Voice ═══ The booth's recordings. A line is one clip, or a sentence and a name put together (commentary.js, `parts`).
   Each clip is trimmed to where the voice starts and stops and brought to one loudness, so a name recorded on its own
   sits inside its sentence. Clips stay in memory until the page closes. */

var ctx = null, clips = {};
var FETCH_MS = 8000, GAP_S = 0.03, LOUDNESS = 0.14;

function audio() {
  if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return null; } }
  if (ctx.state !== "running") ctx.resume().catch(function () {});   /* browsers hold the sound until the first tap */
  return ctx;
}

/* Where the voice starts and stops, and how much louder or softer it should be played */
function measure(buf) {
  var d = buf.getChannelData(0), rate = buf.sampleRate, win = Math.round(rate / 100), levels = [], top = 0;
  for (var i = 0; i + win <= d.length; i += win) {
    var s = 0; for (var j = i; j < i + win; j++) s += d[j] * d[j];
    s = Math.sqrt(s / win); levels.push(s); if (s > top) top = s;
  }
  var floor = top * 0.03, a = 0, b = levels.length - 1;
  while (a < b && levels[a] < floor) a++;
  while (b > a && levels[b] < floor) b--;
  var sum = 0, n = 0, peak = 0;
  for (var k = a; k <= b; k++) if (levels[k] > top * 0.15) { sum += levels[k] * levels[k]; n++; }
  for (var p = a * win; p < Math.min(d.length, (b + 1) * win); p++) peak = Math.max(peak, Math.abs(d[p]));
  var from = Math.max(0, a / 100 - 0.02), to = Math.min(buf.duration, (b + 1) / 100 + 0.05);
  return { buf: buf, from: from, dur: Math.max(0.05, to - from), gain: Math.min(n ? LOUDNESS / Math.sqrt(sum / n) : 1, peak ? 0.98 / peak : 1, 4) };
}

function fetchClip(text, voice) {
  var ac = new AbortController(), t = setTimeout(function () { ac.abort(); }, FETCH_MS), c = audio();
  if (!c) { clearTimeout(t); return Promise.resolve(null); }
  return fetch("/api/tts", { method: "POST", signal: ac.signal, headers: { "Content-Type": "application/json" }, body: JSON.stringify({ text: text, voice: voice }) })
    .then(function (r) { return r.json().then(function (j) { if (!r.ok || !j.url) throw new Error(r.status + " " + (j.error || "")); return fetch(j.url, { signal: ac.signal }); }); })
    .then(function (r) { if (!r.ok) throw new Error("recording " + r.status); return r.arrayBuffer(); })
    .then(function (b) { return c.decodeAudioData(b); }).then(measure)
    .catch(function (e) { console.warn("[voice]", String(e), "·", voice, "·", text.slice(0, 60)); return null; })
    .finally(function () { clearTimeout(t); });
}

/* All the clips of a line, or null when one is missing (a sentence without its name is worse than silence) */
export function loadLine(parts, voice) {
  return Promise.all(parts.map(function (text) {
    var k = voice + "|" + text;
    if (!clips[k]) clips[k] = fetchClip(text, voice).then(function (c) { if (!c) delete clips[k]; return c; });
    return clips[k];
  })).then(function (l) { return l.every(Boolean) ? l : null; });
}

/* Plays a line. onEnd when it is over, onFail when the browser gives no sound; returns a function that stops it */
export function playLine(line, onEnd, onFail) {
  var c = audio(), nodes = [], timer = null, dead = false;
  function stop() { dead = true; clearTimeout(timer); nodes.forEach(function (n) { n.onended = null; try { n.stop(); } catch (e) { /* not started */ } }); }
  function go() {
    var at = c.currentTime + 0.03;
    line.forEach(function (clip, i) {
      var src = c.createBufferSource(), g = c.createGain();
      src.buffer = clip.buf; g.gain.value = clip.gain; src.connect(g); g.connect(c.destination);
      src.start(at, clip.from, clip.dur); at += clip.dur + GAP_S; nodes.push(src);
      if (i === line.length - 1) src.onended = function () { if (!dead) { dead = true; onEnd(); } };
    });
  }
  if (!c) { timer = setTimeout(onFail, 0); return stop; }
  if (c.state === "running") go();
  else timer = setTimeout(function () { if (dead) return; if (c.state === "running") go(); else onFail(); }, 300);
  return stop;
}
