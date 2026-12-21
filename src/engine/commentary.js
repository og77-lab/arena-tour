/* ═══ Engine / Commentary ═══ What Sir Barry and Reggie say before and after a match. The lines live in boothScript.js;
   this file decides which of them are true today, which are fresh, and in what order they come.

   A broadcast is put together from beats (two to four lines of real back-and-forth):
     pre   going on air for THIS round · the place or the weather · our girl · her opponent · the story of the week · to the lanes
     post  how it was won or lost · what it means at THIS stage · a loose end (or the end of the week's story) · goodbye
   Everything is said with names. A beat never comes back while an unheard one is left for the same spot, and a
   subject (her stats, her hat, her rooster …) rests for a few broadcasts after it has been used. */

import * as SCRIPT from "./boothScript.js";
import { FIRST_NAMES } from "../models/names.js";
import { GRANNY_NAMES, R_FIRST, R_LAST } from "../models/persona.js";
import { PLACES, SUFFIX } from "../models/eventNames.js";

/* ── Studio mode: three levels, stored as a single string under localStorage.studioMode.
     "off"    — never show the studio overlay, before or after any match.
     "smart"  — only before/after matches that actually have a story: slam R16+, masters QF+, every final,
                every Season Finals match, big upsets, rival match-ups. Smaller matches at tier 2+ get a short
                post-match segment only. Everything else (routine early rounds, Futures/Challenger) gets
                nothing. This is the default.
     "always" — the old behaviour: full pre + post studio for every match from Tour 250 (tier 2) upwards.
   The legacy studioOn boolean is migrated: "1" or missing → smart, "0" → off. */
export function getStudioMode() {
  try {
    if (typeof location !== "undefined" && location.search) {
      if (location.search.indexOf("studio=off") !== -1) { localStorage.setItem("studioMode", "off"); return "off"; }
      if (location.search.indexOf("studio=smart") !== -1) { localStorage.setItem("studioMode", "smart"); return "smart"; }
      if (location.search.indexOf("studio=always") !== -1) { localStorage.setItem("studioMode", "always"); return "always"; }
    }
    var v = localStorage.getItem("studioMode");
    if (v === "off" || v === "smart" || v === "always") return v;
    /* Migrate legacy toggle. */
    var old = localStorage.getItem("studioOn");
    if (old === "0") return "off";
    return "smart";
  } catch (e) { return "smart"; }
}
export function setStudioMode(mode) {
  if (mode !== "off" && mode !== "smart" && mode !== "always") return;
  try { localStorage.setItem("studioMode", mode); } catch (e) {}
}
/* Kept for callers that still want a simple on/off read. */
export function isStudioOn() { return getStudioMode() !== "off"; }
export function setStudioOn(on) { setStudioMode(on ? "smart" : "off"); }

/* How many riders are left at this round ("Round of 16" → 16, "Quarterfinals" → 8 …); 0 when the label says nothing.
   The semi and the quarter are read before the final: both words end in "finals". */
function roundSize(label) {
  var s = String(label || "").toUpperCase();
  if (s === "SF" || s.indexOf("SEMI") !== -1) return 4;
  if (s === "QF" || s.indexOf("QUARTER") !== -1) return 8;
  if (s === "F" || s.indexOf("FINAL") !== -1) return 2;
  var m = s.match(/^R(?:OUND OF)?\s*(\d+)/);
  return m ? parseInt(m[1], 10) || 0 : 0;
}

/* The stage of the event, which picks the banks: early · r16 · qf · sf · f · slamf, and group · wsf · wf at the Season Finals */
export function stageOf(ctx) {
  var tier = (ctx && ctx.tierIdx) || 0, n = roundSize(ctx && ctx.roundLabel);
  if (tier >= 6) return n === 2 ? "wf" : n === 4 ? "wsf" : "group";
  if (n === 2 || (ctx && ctx.isFinal)) return tier === 5 ? "slamf" : "f";
  return n === 4 ? "sf" : n === 8 ? "qf" : n === 16 ? "r16" : "early";
}

/* One rider towers over the other: a gap of 40 places that is also three times the rank (12th against 60th, not 200th against 245th) */
function mismatch(a, b) { return a > 0 && b > 0 && Math.abs(a - b) >= 40 && Math.max(a, b) >= 3 * Math.min(a, b); }

/* Decide what studio segments to play around this match. Returns { pre, post, short }; a short post is the verdict and
   what it means, nothing else. studioDevOverride forces the full pre and post (the ?studiodev=1 URL flag). */
export function decideStudioShow(ctx, studioDevOverride) {
  var FULL = { pre: true, post: true, short: false }, SHORT = { pre: false, post: true, short: true }, NONE = { pre: false, post: false, short: false };
  var mode = getStudioMode();
  if (mode === "off") return NONE;
  if (studioDevOverride) return FULL;
  var tier = (ctx && ctx.tierIdx) || 0;
  if (tier < 2) return NONE;            /* Futures and Challenger are too quick for television */
  if (mode === "always") return FULL;

  var n = roundSize(ctx.roundLabel);
  if (ctx.isFinal || tier >= 6) return FULL;
  if (tier === 5 && n && n <= 16) return FULL;
  if (tier === 4 && n && n <= 8) return FULL;
  if (mismatch(ctx.playerRank || 0, ctx.oppRank || 0)) return FULL;
  if ((ctx.h2hWins || 0) + (ctx.h2hLosses || 0) >= 3) return SHORT;
  if (tier === 3 && n && n <= 8) return SHORT;
  if (tier === 2 && n && n <= 4) return SHORT;
  return NONE;
}

/* ── Memory ── on this device: n = broadcasts so far, b = beat → the broadcast it was last heard in, t = the same for
   subjects, sagas = the same for the stories, story = the one running now { key, id, eps: { round: episode } } */
var MEM_KEY = "studioMem2";
function readMem() {
  var m = null;
  try { m = JSON.parse(localStorage.getItem(MEM_KEY) || "null"); } catch (e) {}
  m = m && typeof m === "object" ? m : {};
  return { n: m.n || 0, b: m.b || {}, t: m.t || {}, sagas: m.sagas || {}, story: m.story || null };
}
function writeMem(m) { try { localStorage.setItem(MEM_KEY, JSON.stringify(m)); } catch (e) {} }

/* How stale something is: 0 = never heard, 1 = heard in the last broadcast, sinking towards 0 as the weeks go by */
function heard(at, n) { return at ? 1 / (1 + (n - at) / 6) : 0; }

/* The freshest beat of a bank: any unheard one, otherwise one of the two heard longest ago */
function freshest(name, beats, m) {
  var list = beats.map(function (b, i) { var id = name + ":" + i; return { id: id, beat: b, at: m.b[id] || 0, r: Math.random() }; });
  var unheard = list.filter(function (x) { return !x.at; });
  if (unheard.length) return unheard[Math.floor(Math.random() * unheard.length)];
  list.sort(function (a, b) { return a.at - b.at || a.r - b.r; });
  return list[Math.floor(Math.random() * Math.min(2, list.length))];
}
/* Pick a subject, then its freshest beat. subjects: [{ topic, name, beats, w }]; w = how much today calls for it */
function choose(slot, subjects, m) {
  var best = null;
  subjects.forEach(function (s) {
    if (!s.beats || !s.beats.length) return;
    var f = freshest(s.name, s.beats, m), tk = slot + "/" + s.topic;
    var score = (s.w || 0) + Math.random() * 2 - (f.at ? 1 + 8 * heard(f.at, m.n) : 0) - 5 * heard(m.t[tk], m.n);
    if (!best || score > best.score) best = { score: score, f: f, tk: tk };
  });
  if (!best) return null;
  m.b[best.f.id] = m.n; m.t[best.tk] = m.n;
  return best.f.beat;
}

/* ── What is true today ── */
var STAT_KEYS = ["r", "p", "f", "s", "g"];
function statEnds(tr) {
  tr = tr || {};
  var l = STAT_KEYS.map(function (k) { return { k: k, v: tr[k] || 0 }; }).sort(function (a, b) { return b.v - a.v; });
  return { best: l[0], worst: l[l.length - 1] };
}
function worn(fit) { return !!fit && Math.min(fit.g == null ? 100 : fit.g, fit.r == null ? 100 : fit.r) < 60; }
function from(group, topic, w) { return { topic: topic, name: group + "." + topic, beats: SCRIPT[group][topic], w: w }; }
function keyed(group, topic, key, w) { return { topic: topic, name: group + "." + key, beats: key != null ? SCRIPT[group][key] : null, w: w }; }

function foeSubjects(c) {
  var out = [from("FOE", "any", 0), keyed("FOE_LOOK", "look", c.oppLook, 1.5), keyed("FOE_TRAIT", "trait", c.oppTrait, 1.5)];
  var car = c.oppCareer || {}, all = (c.h2hWins || 0) + (c.h2hLosses || 0), e = statEnds(c.oppTr), mine = c.playerTr || {};
  if (c.oppRooster) out.push(from("FOE", "rooster", 1));
  if (c.rival || all >= 4) out.push(from("FOE", "rival", 4));
  if (all >= 2 && c.h2hLosses > c.h2hWins) out.push(from("FOE", "sheleads", 2));
  if (all >= 2 && c.h2hWins > c.h2hLosses) out.push(from("FOE", "sheloses", 2));
  if (all >= 1 && c.lastWon === false) out.push(from("FOE", "lastlost", 2));
  if (all === 0) out.push(from("FOE", "first", 0));
  if (c.oppRank === 1) out.push(from("FOE", "number1", 5));
  else if (c.oppRank && c.oppRank <= 10) out.push(from("FOE", "top10", 2.5));
  if (c.playerRank && c.oppRank > c.playerRank + 100 && mismatch(c.playerRank, c.oppRank)) out.push(from("FOE", "nobody", 1.5));
  if (car.gsTitles) out.push(from("FOE", "slamwinner", 1.5));
  if ((car.titles || 0) >= 3) out.push(from("FOE", "titled", 1)); else if (!car.titles) out.push(from("FOE", "untitled", 0.5));
  if ((c.oppSeasons || 0) >= 10) out.push(from("FOE", "veteran", 1)); else if (c.oppSeasons && c.oppSeasons <= 2) out.push(from("FOE", "rookie", 1));
  if (worn(c.oppFit)) out.push(from("FOE", "tired", 1));
  [[c.oppLance, "lance"], [c.oppSaddle, "saddle"]].forEach(function (g) { if (g[0]) out.push(keyed("FOE_GEAR", g[1], g[0], g[0] === "baguette" || g[0] === "skates" ? 2.5 : 1.5)); });
  /* Her abilities only when they really stand out against our girl's, and as one subject, so it comes round rarely */
  if (e.best.v - (mine[e.best.k] || 0) >= 2) out.push(keyed("FOE", "ability", "strong_" + e.best.k, 0.5));
  if ((mine[e.worst.k] || 0) - e.worst.v >= 2) out.push(keyed("FOE", "ability", "weak_" + e.worst.k, 0.5));
  return out;
}

function usSubjects(c) {
  var out = [from("US", "any", 0.5), keyed("US_LOOK", "look", c.playerLook, 1)];
  var car = c.playerCareer || {}, last = (c.road || [])[(c.road || []).length - 1], e = statEnds(c.playerTr);
  if (last) {
    if (last.name) out.push(from("US", "road", 2.5));
    var sc = String(last.sc || "").split(/[-–]/).map(Number);
    if (sc.length === 2 && sc[0] >= 2 && sc[1] === 0) out.push(from("US", "easyroad", 1.5));
    if (sc.length === 2 && sc[1] > 0 && sc[0] - sc[1] === 1) out.push(from("US", "hardroad", 2));
  }
  if (c.playerRooster) out.push(from("US", "rooster", 1));
  if (c.playerRank === 1) out.push(from("US", "number1", 3));
  if (mismatch(c.playerRank || 0, c.oppRank || 0)) out.push(from("US", c.playerRank > c.oppRank ? "underdog" : "favourite", 2.5));
  if ((c.playerSeasons || 1) <= 2) out.push(from("US", "rookie", 0.5)); else if (c.playerSeasons >= 9) out.push(from("US", "veteran", 1));
  if (!car.titles && !car.gsTitles) out.push(from("US", "untitled", c.isFinal ? 4 : 1)); else if (car.titles >= 5) out.push(from("US", "titled", 1));
  if (car.gsTitles) out.push(from("US", "slamwinner", 1));
  if (c.playerHurt) out.push(from("US", "hurt", 2.5));
  if (worn(c.playerFit)) out.push(from("US", "tired", 1.5));
  if ((c.fans || 0) >= 65) out.push(from("US", "loved", 1));
  [[c.playerLance, "lance"], [c.playerSaddle, "saddle"]].forEach(function (g) { if (g[0]) out.push(keyed("US_GEAR", g[1], g[0], 1.5)); });
  if (e.best.v >= 6) out.push(keyed("US", "ability", "strong_" + e.best.k, 0));
  return out;
}

/* Where the event is held: the town out of its name ("Marmalade Bay Masters"), or the arena of a Slam */
function townOf(name) { return Object.keys(SCRIPT.PLACE).filter(function (p) { return name.indexOf(p) === 0; })[0] || null; }
function placeSubjects(c) {
  var name = String(c.tierName || ""), arena = c.tierIdx >= 6 ? "Season Finals" : c.tierIdx === 5 ? name : null;
  return [
    arena ? keyed("ARENA", "place", arena, 3) : keyed("PLACE", "place", townOf(name), 2.5),
    keyed("WEATHER", "weather", c.tierIdx >= 6 ? null : c.condKey || "classic", c.condKey && c.condKey !== "classic" ? 1.5 : 0.5),
    keyed("TIER_TALK", "size", c.tierIdx, 1)
  ];
}

/* ── Saying it ── */
/* The event as it is said aloud: "the Coop Open", "Wimblehen-on-Wold", "the Marmalade Bay Masters", "the Season Finals" */
function spokenEvent(c) {
  if (c.tierIdx >= 6) return "the Season Finals";
  var n = String(c.tierName || "").replace(/ II$/, "").trim();
  if (!n) return "the tournament";
  if (/^The /.test(n)) return "the " + n.slice(4);
  return n === "Wimblehen-on-Wold" ? n : "the " + n;
}
/* A name the English voices can read: Latin letters only, no emoji or symbols; anything else gets the fallback */
export function spokenName(name, fallback) {
  var n = String(name || "").replace(/[^\p{L}\p{M}' .-]/gu, "").replace(/\s+/g, " ").trim();
  return n && n.length <= 24 && /^[\p{Script=Latin}\p{M}' .-]+$/u.test(n) && /\p{L}/u.test(n) ? n : fallback;
}
/* The name as it is spoken. A rider who took over a retired one's name is "Olga II" on the screen and "Olga" on the air */
function valueOf(k, c, aloud) {
  if (k === "T") return spokenEvent(c);
  if (k === "HR") return c.oppRooster || "Her rooster";
  var n = k === "P" ? spokenName(c.playerName, "our girl") : spokenName(c.oppName, "her rival");
  return aloud ? n.replace(/ [IVX]+$/, "") : n;
}
function cap(t) { return t.charAt(0).toUpperCase() + t.slice(1); }
function fill(text, c) { return cap(text.replace(/\{(\w+)\}/, function (_, k) { return valueOf(k, c); })); }

/* ── Recordings ── a line without a name is one recording. A line with a name is put together from up to three: what
   comes before the name, the name, and what comes after it. So every sentence and every name is recorded once, not
   every sentence with every name. A name has two readings: "Olga," inside a sentence and "Olga." at the end of one. */
function split(text) {
  var m = text.match(/^(.*?)\s*\{(\w+)\}\s*([,.!?]*)\s*(.*)$/);
  return m ? { before: m[1], key: m[2], ends: /[.!?]/.test(m[3]), after: m[4] } : null;
}
function reading(name, ends) { return cap(name) + (ends ? "." : ","); }
function partsOf(text, c) {
  var p = split(text); if (!p) return [text];
  return [p.before, reading(valueOf(p.key, c, true), p.ends), p.after].filter(Boolean);
}
function estimateMs(text) { return Math.max(1500, text.split(/\s+/).filter(Boolean).length * 320 + 500); }
/* "R~: text" → who, the portrait he wears, and the words. react = the punchline, where the other man's face changes too; last = the subject ends here */
function parse(line) { var m = line.match(/^([BR])(~?): (.*)$/); return { speaker: m[1] === "B" ? "barry" : "reggie", smile: !!m[2], text: m[3] }; }
function toCommentary(beats, c) {
  var lines = [], acc = 0;
  beats.filter(Boolean).forEach(function (b) {
    b.forEach(function (raw, i) {
      var l = parse(raw); l.parts = partsOf(l.text, c); l.text = fill(l.text, c); l.last = i === b.length - 1; l.react = l.last && b.length > 1;
      l.durMs = estimateMs(l.text); l.startMs = acc; acc += l.durMs; lines.push(l);
    });
  });
  return { lines: lines, totalMs: acc };
}

/* ── The story of the week ── the next episode for this round, or null when there is none to tell (the first rounds of
   a week, or a story already told to its last episode: `end` waits for the last post-match) */
function sagaOf(id) { return SCRIPT.SAGAS.filter(function (s) { return s.id === id; })[0]; }
function nextEpisode(c, stage, m) {
  if (stage === "early" || stage === "r16") return null;
  var st = m.story;
  if (!st || st.key !== c.eventKey) {
    var s = SCRIPT.SAGAS.map(function (x) { return { id: x.id, at: m.sagas[x.id] || 0, r: Math.random() }; }).sort(function (a, b) { return a.at - b.at || a.r - b.r; })[0];
    st = m.story = { key: c.eventKey, id: s.id, eps: {} };
    m.sagas[s.id] = m.n;
  }
  var saga = sagaOf(st.id); if (!saga) return null;
  if (st.eps[c.roundLabel] != null) return stage === "group" ? null : saga.eps[st.eps[c.roundLabel]]; /* the same round again (after a reload); the three group matches share one episode */
  var ep = Object.keys(st.eps).length;
  if (ep >= saga.eps.length) return null;
  st.eps[c.roundLabel] = ep;
  return saga.eps[ep];
}

/* ── The running order ── several per stage, so not even the shape of a broadcast repeats itself. Our girl is always
   introduced before "her opponent". */
var ORDERS = {
  early: [["open", "us", "foe", "out"], ["open", "place", "us", "foe", "out"], ["open", "us", "foe", "booth", "out"]],
  qf: [["open", "saga", "us", "foe", "out"], ["open", "us", "foe", "saga", "out"], ["open", "place", "us", "foe", "saga", "out"]],
  sf: [["open", "saga", "us", "foe", "out"], ["open", "place", "us", "foe", "saga", "out"]],
  f: [["open", "place", "us", "foe", "saga", "out"], ["open", "saga", "place", "us", "foe", "out"]]
};
ORDERS.r16 = ORDERS.early; ORDERS.group = ORDERS.qf; ORDERS.wsf = ORDERS.sf; ORDERS.slamf = ORDERS.wf = ORDERS.f;
var OUT_OF = { early: "early", r16: "early", qf: "qf", sf: "sf", f: "f", slamf: "f", group: "group", wsf: "sf", wf: "wf" };

/* ctx (PowerBar): names, ranks, tierIdx, tierName, roundLabel, isFinal, eventKey, condKey, fitness, training levels, gear
   ids, careers, seasons, h2h, road, looks, roosters, rival, fans. Everything but the names may be missing.
   Call it once per broadcast: it writes the memory. */
export function buildPreMatch(ctx) {
  var c = ctx || {}, stage = stageOf(c), m = readMem(); m.n++;
  var orders = ORDERS[stage], order = orders[Math.floor(Math.random() * orders.length)];
  var beats = order.map(function (slot) {
    if (slot === "open") return choose("open", [{ topic: stage, name: "OPEN." + stage, beats: SCRIPT.OPEN[stage] }], m);
    if (slot === "out") return choose("out", [{ topic: stage, name: "OUT." + OUT_OF[stage], beats: SCRIPT.OUT[OUT_OF[stage]] }], m);
    if (slot === "place") return choose("place", placeSubjects(c), m);
    if (slot === "us") return choose("us", usSubjects(c), m);
    if (slot === "foe") return choose("foe", foeSubjects(c), m);
    return (slot === "saga" && nextEpisode(c, stage, m)) || choose("booth", [{ topic: "booth", name: "BOOTH", beats: SCRIPT.BOOTH }], m);
  });
  writeMem(m);
  return toCommentary(beats, c);
}

/* What kind of win or defeat it was: every description that fits */
function verdicts(c, res, won) {
  var sets = res.sets || [], w = res.setsWon || 0, l = res.setsLost || 0, out = [];
  var a = 0, worst = 0, top = 0; sets.forEach(function (s) { a += s.won ? 1 : -1; worst = Math.min(worst, a); top = Math.max(top, a); });
  var gap = mismatch(c.playerRank || 0, c.oppRank || 0), behind = c.playerRank > c.oppRank;
  function add(k, wt) { out.push({ topic: k, name: "VERDICT." + k, beats: SCRIPT.VERDICT[k], w: wt }); }
  if (won) {
    if (gap && behind) add("winUpset", 5);
    if (worst <= -2 || (worst <= -1 && w === 2)) add("winComeback", 3.5);
    if (w - l === 1) add("winDecider", 3);
    if (sets.some(function (s) { return s.my && s.my.length >= 3 && s.my.every(function (x) { return x >= 85; }); })) add("winGold", 2);
    add(l === 0 ? "winSweep" : "winFought", 1);
  } else {
    if (gap && !behind) add("lossUpset", 5);
    if (top >= 2 || (top >= 1 && l === 2)) add("lossCollapse", 3.5);
    if (l - w === 1) add("lossDecider", 3);
    add(w === 0 ? "lossSweep" : "lossFought", 1);
  }
  return out;
}

/* result = what PowerBar's match result carries: { w, setsWon, setsLost, sets: [{ my, op, won }] }. short = verdict and
   meaning only. c.over = this was her last match of the event. */
export function buildPostMatch(ctx, result, short) {
  var c = ctx || {}, res = result || {}, won = !!(res.w != null ? res.w : res.won), stage = stageOf(c), m = readMem(); m.n++;
  var means = won ? SCRIPT.MEANS_WIN : SCRIPT.MEANS_LOSS, mk = won ? "WIN." : "LOSS.";
  var beats = [
    choose("verdict", verdicts(c, res, won), m),
    choose("means", [{ topic: mk + stage, name: "MEANS_" + mk + stage, beats: means[stage] }], m)
  ];
  if (!short) {
    var st = m.story, saga = c.over && st && st.key === c.eventKey && Object.keys(st.eps).length ? sagaOf(st.id) : null;
    beats.push(saga ? saga.end : choose("after", [from("AFTER", won ? "win" : "loss", 1), from("AFTER", "any", 0.5)], m));
    if (saga) m.story = null;
    beats.push(choose("bye", [from("POST_OUT", c.over ? (c.tierIdx >= 6 ? "year" : "over") : "on", 0)], m));
  }
  writeMem(m);
  return toCommentary(beats, c);
}

/* The news strip, shuffled for one broadcast */
export function tickerItems() {
  return SCRIPT.TICKER.map(function (t) { return { t: t, r: Math.random() }; }).sort(function (a, b) { return a.r - b.r; }).slice(0, 8).map(function (x) { return x.t; });
}

/* ── The closed list ── everything the booth can ever need recorded: every line, every name in both readings. api/tts.js
   records what is on this list, once each, and refuses anything else (a player's own name has a rule of its own there). */
export function allRecordings() {
  var out = [], seen = {}, names = { T: [], HR: [], O: [] }, used = {};
  function add(bank, voice, text) { var k = voice + "|" + text; if (text && !seen[k]) { seen[k] = 1; out.push({ voice: voice, text: text, bank: bank }); } }
  function walk(bank, x) {
    if (Array.isArray(x)) x.forEach(function (y) {
      if (typeof y !== "string") return walk(bank, y);
      var l = parse(y), p = split(l.text);
      if (!p) return add(bank, l.speaker, l.text);
      add(bank, l.speaker, p.before); add(bank, l.speaker, p.after);
      used[(p.key === "P" ? "O" : p.key) + "|" + l.speaker + "|" + (p.ends ? 1 : "")] = 1;
    });
    else if (x && typeof x === "object") Object.keys(x).forEach(function (k) { if (k !== "id") walk(bank, x[k]); });
  }
  Object.keys(SCRIPT).forEach(function (b) { if (b !== "TICKER") walk(b, SCRIPT[b]); });
  names.T = Object.keys(SCRIPT.ARENA).map(function (a) { return spokenEvent(a === "Season Finals" ? { tierIdx: 6 } : { tierIdx: 5, tierName: a }); });
  [4, 3, 2].forEach(function (t) { SUFFIX[t].forEach(function (x) { PLACES.forEach(function (p) { names.T.push(spokenEvent({ tierIdx: t, tierName: p + " " + x })); }); }); });
  R_FIRST.forEach(function (a) { R_LAST.forEach(function (b) { names.HR.push(a + " " + b); }); });
  names.O = ["our girl", "her rival"].concat(FIRST_NAMES, GRANNY_NAMES);
  Object.keys(used).sort().forEach(function (u) { var q = u.split("|"); names[q[0]].forEach(function (n) { add("NAMES." + q[0], q[1], reading(n, !!q[2])); }); });
  return out;
}
