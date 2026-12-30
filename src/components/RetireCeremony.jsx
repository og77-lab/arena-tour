/* ═══ RetireCeremony ═══ You retire, and the family carries on: a film in five scenes, from her own record.
   first   the village green at dawn, where every career starts: number 1,000, a broom, nobody watching.
   years   the same granny riding through her whole career without stopping: the grounds grow behind her, level by level,
           only those she really reached, while the seasons count up and her milestones are stamped on the screen.
   last    her biggest arena, full, at night. The grannies she met most often hold their lances up for her; roses fall.
   torch   everything goes dark. One flame. It leaves her hand and arrives in another, and the whole arena lights up.
   wall    the family wall: her portrait is nailed up beside those before her, and the new career begins.
   Each scene runs on its own clock; a tap goes on to the next, Skip goes to the wall. The last button starts the new granny. */

import * as React from "react";
import { createPortal } from "react-dom";
import { motion } from "framer-motion";
import { GroundShot, LiveRider, useScreen, fetchArt, fitType, TITLE, OUTLINE } from "./introKit";
import { Slam3, Wipe, Beams, Flash, Jolt, Caption, Ribbon } from "./TournamentOpening";
import Pyro, { flames, salvo } from "./Pyro";
import { Rider, PLAYER_PALETTE, withKit, lookPalette, paletteFor } from "./Rider";
import { arenaName } from "./artSprites";
import { fistAt } from "./ArtRider";
import { CountUp, REDUCED_MOTION, vibrate } from "./fx";
import { TIERS } from "../models/constants";
import { sh } from "../models/formulas";
import { careerNumbers, metOf, levelsOf } from "../engine/family";
import CareerRecord from "./CareerRecord";
import { hushGala, loadOpening, filmAt, stopOpening, openingPlaying } from "../music";
import { playVictoryBig, playTitle, playWhoosh, playClang, playCluck, playDrum, playImpact, playFlame, playHeartbeat, playCrowdRoar, playFanfare, playRankUp } from "../sounds";

const { useState, useEffect, useMemo, useRef } = React;
var GOLD = "#fbbf24", INK = "#1c1208", FILL = { position: "absolute", inset: 0 };
var ROSES = ["#e11d48", "#f43f5e", "#fda4af", "#be123c", "#fff1f2"], FIRE3 = ["#fbbf24", "#fb923c", "#fde68a"];
var SLAM_NAMES = ["The Coop Open", "The Swamp Slam", "Wimblehen-on-Wold", "The Gale Cup"];
/* The film is cut to its tune, "Passing the Torch" (51.5 s, a bar every 2.05): the music box starts a second into the dawn,
   the years change on the bar, the arena waits through the quiet part and rises with the drums, the grannies come out on
   the beat, and the flame lands on the last great hit. HOLD: how long each scene lasts (the wall waits for you);
   TUNE: where the tune is when a scene begins. A shorter career has fewer years to show, and the tune slides ahead. */
var BAR = 2.055, PER_LEVEL = BAR, HOLD = { first: 5.49, last: 23.6, torch: 10.6 }, TUNE = { first: -1, years: 4.49, last: 17.3, torch: 40.9 };
/* our own fanfares stay out of the tune's way */
function brass(play) { return function () { if (!openingPlaying()) play(); }; }

function plural(n, w) { return n.toLocaleString() + " " + w + (n === 1 ? "" : "s"); }

/* What the film needs to know: from the save, or for a granny long retired (film: engine/family filmOf) from her record */
function storyOf(c, S, film) {
  var P = (S && S.player) || {}, tt = c.tt || {}, f = film || { levels: levelsOf(tt, S && S.tHist, c.s0, c.s1), met: metOf(S), wins: (P.stats || {}).wins || 0, gsSet: (P.best || {}).gsSet || 0 };
  var slam = 0; for (var b = 0; b < 4; b++) if (f.gsSet & (1 << b)) slam = b;
  return { levels: f.levels, top: f.levels[f.levels.length - 1], slamName: SLAM_NAMES[slam], met: f.met, wins: f.wins, tt: tt };
}
/* what is said about each level as it goes by */
function lineFor(t, tt) {
  var n = tt[t] || 0, name = t === 5 ? "Grand Slam" : TIERS[t].name;
  return n ? { big: "×" + n, small: name + (n === 1 ? " title" : " titles") } : { big: null, small: name };
}

/* ── the flame ── a wooden torch standing on the point where her fist holds it */
export function Torch(props) {
  var s = props.size, lit = !props.out;
  return (
    <span aria-hidden style={{ position: "absolute", left: -s * 0.5, top: -s * 1.62, width: s, height: s * 2.4, display: "block", transform: "rotate(" + (props.tilt || 0) + "deg)", transformOrigin: "50% 68%" }}>
      {lit && (<span style={{ position: "absolute", left: "50%", top: s * 0.42, width: 0, height: 0 }}><span style={{ position: "absolute", left: -s * 2.6, top: -s * 2.6, width: s * 5.2, height: s * 5.2, borderRadius: "50%", background: "radial-gradient(circle,rgba(255,196,84,0.62),rgba(251,146,60,0.24) 34%,rgba(251,146,60,0) 68%)" }} /></span>)}
      <svg viewBox="0 0 40 96" style={{ position: "absolute", left: 0, top: 0, width: s, height: s * 2.4, overflow: "visible" }}>
        <path d="M17 40 L23 40 L21.5 94 Q20 96 18.5 94 Z" fill="#92400e" stroke={INK} strokeWidth="2.2" strokeLinejoin="round" />
        <path d="M16.6 58 L23.4 55 M17 66 L23 63 M17.3 74 L22.6 71" stroke="#fde68a" strokeWidth="2.4" />
        <path d="M10 30 L30 30 L26 45 L14 45 Z" fill="#b45309" stroke={INK} strokeWidth="2.2" strokeLinejoin="round" /><path d="M11.5 34.5 H28.5" stroke="#fbbf24" strokeWidth="2.6" />
        {lit && (<g style={{ transformOrigin: "20px 31px", animation: REDUCED_MOTION ? "none" : "torchLick 0.42s ease-in-out infinite alternate" }}>
          <path d="M20 -8 C31 6 34 18 28 28 Q20 35 12 28 C6 19 12 14 13 7 C16 11 18 9 20 -8 Z" fill="#f2540c" stroke={INK} strokeWidth="2" strokeLinejoin="round" />
          <path d="M20 5 C27 15 28 22 24 28 Q20 32 16 28 C12 22 16 18 20 5 Z" fill="#fbbf24" /><path d="M20 17 C23 22 23 26 20 29 C17 26 17 22 20 17 Z" fill="#fffbeb" /></g>)}
      </svg>
      <style>{"@keyframes torchLick{from{transform:scale(1,0.94) skewX(-4deg)}to{transform:scale(0.93,1.1) skewX(5deg)}}"}</style>
    </span>
  );
}

/* a rider standing in the picture, her feet "up" from the bottom edge */
function Stand(props) {
  return (<div style={{ position: "absolute", left: props.x - props.width / 2, bottom: props.up, width: props.width, zIndex: props.z || 4, filter: props.filter, transition: "filter 0.5s" }}>
    <LiveRider palette={props.palette} width={props.width} flip={props.flip} phase={props.phase} pose={props.pose} hold={props.hold} /></div>);
}
/* runs "f" at each of these moments of a scene */
function useClock(list) {
  useEffect(function () { var T = list.map(function (c) { return setTimeout(c[1], c[0] * 1000); }); return function () { T.forEach(clearTimeout); }; }, []);
}
function useStep(times) {
  var _n = useState(0), n = _n[0], setN = _n[1];
  useClock(times.map(function (t, i) { return [t, function () { setN(i + 1); }]; }));
  return n;
}
function Year(props) { return (<div style={{ fontFamily: TITLE, fontWeight: 700, fontSize: props.size || 20, letterSpacing: 1, color: "#fffbeb", textShadow: OUTLINE }}>{props.children}</div>); }

/* ── 1. where it began ── */
function First(props) {
  var W = props.W, H = props.H, c = props.c, n = useStep([1.0, 2.5]), rw = Math.min(W * 0.62, H * 0.34);
  useClock([[0.7, playCluck], [2.5, function () { playImpact(false); }], [4.4, playCluck]]);
  return (<div style={FILL}>
    <div style={Object.assign({}, FILL, { filter: "sepia(0.55) saturate(0.8) brightness(1.02)" })}>
      <GroundShot arena={arenaName(0, "green", "The Allotment Open")} tier={0} empty={true} cam={{ x: 0.5, y: 0.5, z: 1.16, z0: 1, at: 0.5, dur: HOLD.first, ease: "linear" }} />
      <Stand palette={withKit(props.look, null)} x={W * 0.5} up={H * 0.15} width={rw} />
    </div>
    <div aria-hidden style={Object.assign({}, FILL, { background: "radial-gradient(ellipse 90% 70% at 50% 52%,transparent 45%,rgba(60,30,8,0.55) 100%)" })} />
    <div style={{ position: "absolute", left: 0, right: 0, top: H * 0.13, textAlign: "center", zIndex: 6 }}>
      {n >= 1 && <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}><Year size={24}>Season {c.s0}</Year></motion.div>}
      {n >= 2 && <div style={{ marginTop: 8 }}><Slam3 text="Number 1,000" W={W} H={H} max={58} edge="#92400e" /></div>}
    </div>
    <Caption text={n >= 2 ? "One broom. One tea\u2011cosy. Nobody watching." : n >= 1 ? "It starts where it always starts: on a village green." : null} color="#b45309" />
  </div>);
}

/* ── 2. the years go by ── she rides on the spot; the grounds, the crowds and the numbers rush past */
function Years(props) {
  var W = props.W, H = props.H, c = props.c, L = props.story.levels, k = Math.min(L.length, useStep(L.map(function (_, i) { return i * PER_LEVEL; }))) - 1;
  var i = Math.max(0, k), t = L[i], say = lineFor(t, props.story.tt), dur = L.length * PER_LEVEL, rw = Math.min(W * 0.74, H * 0.4);
  var col = TIERS[t].col || GOLD;
  useClock([[0, function () { playWhoosh(); }]].concat(L.slice(1).map(function (x, j) { return [(j + 1) * PER_LEVEL, function () { playWhoosh(); playDrum(x >= 4); vibrate(20); }]; }), L.map(function (x, j) { return [j * PER_LEVEL + 0.45, function () { if (props.story.tt[x]) { playImpact(x >= 4); if (x === 5) playCrowdRoar(); } }]; })));
  return (<div style={FILL}>
    <div key={"g" + t} style={FILL}><GroundShot arena={arenaName(t, "classic", t === 5 ? props.story.slamName : TIERS[t].name + " " + c.s0)} tier={t} crowd={[0.2, 0.4, 0.6, 0.8, 1, 1][t]} cheer={t >= 2 ? "cheer" : null} pan={PER_LEVEL * 1.5} zoom={1.06} near={true} dark={0.08} /></div>
    <Lines W={W} H={H} />
    <Stand palette={props.palette} x={W * 0.46} up={H * 0.13} width={rw} phase="charge" />
    <div style={{ position: "absolute", left: 0, right: 0, top: H * 0.075, textAlign: "center", zIndex: 6 }}>
      <Year size={22}>{c.s0 === c.s1 ? "Season" : "Seasons " + c.s0 + "–" + c.s1}</Year>
      <div style={{ fontFamily: TITLE, fontWeight: 700, fontSize: 92, lineHeight: 0.95, color: GOLD, textShadow: OUTLINE + ", 0 9px 0 #92400e" }}><Season from={c.s0} to={c.s1} dur={dur} /></div>
    </div>
    <div key={"s" + t} style={{ position: "absolute", left: 0, right: 0, top: H * 0.265, textAlign: "center", zIndex: 7 }}>
      {say.big && (<motion.div initial={{ scale: 3.2, opacity: 0, rotate: -14 }} animate={{ scale: 1, opacity: 1, rotate: -5 }} transition={{ delay: 0.36, duration: 0.18, ease: [0.5, 0, 0.9, 0.6] }} style={{ fontFamily: TITLE, fontWeight: 700, fontSize: 76, lineHeight: 1, color: "#fffbeb", textShadow: OUTLINE + ", 0 8px 0 " + INK }}>{say.big}</motion.div>)}
      <Ribbon color={INK} top={say.big ? 6 : 26} size={21} delay={0.12}><span style={{ display: "inline-flex", alignItems: "center", gap: 9 }}><span style={{ width: 11, height: 11, borderRadius: 6, background: col }} />{say.small}</span></Ribbon>
    </div>
    <Caption text={i === L.length - 1 && L.length > 1 ? (c.peak <= 1000 ? "All the way up to world number " + c.peak + "." : "And never once out of the saddle.") : null} color={GOLD} />
    {L.slice(1).map(function (x, j) { return (<Wipe key={x} W={W} H={H} at={(j + 1) * PER_LEVEL} colors={[INK, TIERS[x].col || GOLD, INK]} />); })}
  </div>);
}
function Season(props) {
  var _v = useState(props.from), v = _v[0], setV = _v[1], n = props.to - props.from;
  useEffect(function () { if (!n) return; var T = []; for (var i = 1; i <= n; i++) (function (i) { T.push(setTimeout(function () { setV(props.from + i); }, i / n * (props.dur - 0.9) * 1000)); })(i); return function () { T.forEach(clearTimeout); }; }, []);
  return v;
}
/* speed streaks along the ground */
function Lines(props) {
  if (REDUCED_MOTION) return null;
  return (<div aria-hidden style={Object.assign({}, FILL, { overflow: "hidden", zIndex: 3 })}><style>{"@keyframes yearsRun{from{transform:translateX(120vw)}to{transform:translateX(-130vw)}}"}</style>
    {[0.56, 0.63, 0.7, 0.77, 0.84, 0.92].map(function (y, i) { return (<div key={i} style={{ position: "absolute", left: 0, top: y * 100 + "%", width: props.W * (0.3 + (i % 3) * 0.16), height: 3 + (i % 3) * 2, borderRadius: 4, background: "rgba(255,251,235,0.55)", animation: "yearsRun " + (0.42 + (i % 4) * 0.09) + "s linear " + (-i * 0.13) + "s infinite" }} />); })}</div>);
}

/* ── 3. one last bow ── the stands hold their breath while she rides out; the drums bring the lights up; then the grannies
   she met most often come out one at a time, each with something to say; and everyone gets on their feet */
var RISE = 3, STATS = 5, SALUTE = 7.77, EACH = 3.08, FEET = 20.1;
function salute(g, i) {
  var nm = sh(g.name), sc = g.w + "–" + (g.n - g.w), met = g.n === 1 ? "once" : g.n + " times";
  if (g.rival) return nm + ", her great rival, came too. Something in her eye, she says.";
  return [nm + " held up a lance. They met " + met + ". It was " + sc + ".", nm + " met her " + met + " and it ended " + sc + ". She has asked for a recount.", nm + " brought sandwiches. They met " + met + ", " + sc + ", and never once shared a pie.", nm + " says the rooster started it. They met " + met + ". It was " + sc + "."][i % 4];
}
/* nobody on record to come and say goodbye: the stands tell it instead */
function talk(c) {
  return ["Season " + c.s0 + " she arrived with a broom. She thought it was a cleaning job.", c.titles ? (c.titles === 1 ? "One title. The cup" : c.titles + " titles. Most of them") + " still in use, mainly for soup." : "No titles. She says the cups were ugly anyway.",
    c.peak <= 1000 ? "World number " + c.peak + " at her best. It's on her mug, her door and her pension form." : "The ranking never quite found her. She never sent it her address.", (c.y === 1 ? "One season" : c.y + " seasons") + " in the saddle. The rooster has asked for a moment."];
}
function Last(props) {
  var W = props.W, H = props.H, c = props.c, S = props.story, n = useStep([RISE, STATS, FEET]), lines = S.met.length ? S.met.map(salute) : talk(c), out = useStep(lines.map(function (_, i) { return SALUTE + i * EACH; })), rw = Math.min(W * 0.72, H * 0.4), gw = Math.min(W * 0.34, H * 0.19);
  var cues = useMemo(function () { return salvo(RISE, RISE + 2.6, 5, FIRE3.concat(["#f472b6"])).concat([{ t: RISE, k: "cannon", x: 0, y: 0.6, c: ROSES, n: 40, petal: true }, { t: RISE, k: "cannon", x: 1, y: 0.6, c: ROSES, n: 40, petal: true }, { t: RISE + 0.4, k: "rain", c: ROSES, n: 70, d: 6, petal: true }, { t: FEET, k: "rain", c: ROSES, n: 110, d: 5, petal: true }], salvo(FEET, FEET + 2.4, 7, FIRE3.concat(["#f472b6"]))); }, []);
  useClock([[1.5, playCluck], [RISE, function () { brass(playVictoryBig)(); playCrowdRoar(); vibrate([40, 60, 40]); }], [FEET, playCrowdRoar]].concat(S.met.map(function (_, i) { return [SALUTE + i * EACH, function () { playWhoosh(); if (i % 2) playCluck(); }]; })));
  /* the guard of honour: two each side, lances in the air, further back */
  var spots = [[0.13, 0.33, 0], [0.87, 0.33, 1], [0.3, 0.375, 0], [0.7, 0.375, 1]];
  var says = n >= 3 ? "The whole arena is on its feet." : out ? lines[out - 1] : n >= 2 ? "Some of the grannies she met have come to say goodbye." : n >= 1 ? null : "For once, nobody in the stands says a word.";
  if (n === 2 && !out && !S.met.length) says = "She takes her time. She's earned it.";
  return (<div style={FILL}>
    <GroundShot arena={props.arena} tier={S.top} cheer={n >= 1 ? "party" : null} dark={n >= 1 ? 0.22 : 0.66} fade={0.3} zoom={1} near={true} />
    <div aria-hidden style={{ position: "absolute", left: 0, right: 0, top: 0, height: "34%", background: "linear-gradient(180deg,rgba(8,6,20,0.72),rgba(8,6,20,0))", opacity: n >= 1 ? 1 : 0, transition: "opacity 0.4s" }} />
    {n >= 1 && <Beams on={true} colors={["#fde68a", "#fda4af", "#fde68a", "#fda4af"]} />}
    {n < 1 && <div aria-hidden style={Object.assign({}, FILL, { zIndex: 1, background: "radial-gradient(ellipse 62% 30% at 50% 74%,rgba(255,236,179,0.42),rgba(255,236,179,0) 100%)" })} />}
    <Pyro cues={cues} paperZ={8} />
    {S.met.map(function (g, i) { var p = spots[i], w = gw * (i > 1 ? 0.82 : 1); return i < out && (<motion.div key={g.id} initial={{ opacity: 0, x: REDUCED_MOTION ? 0 : (p[2] ? 1 : -1) * W * 0.45 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.7, ease: [0.2, 0.7, 0.3, 1] }} style={{ position: "absolute", inset: 0, zIndex: i > 1 ? 2 : 3 }}><Stand palette={paletteFor(g.id, 50)} x={W * p[0]} up={H * p[1]} width={w} flip={!!p[2]} pose="cheer" /></motion.div>); })}
    <motion.div initial={{ x: REDUCED_MOTION ? 0 : -W * 1.05 }} animate={{ x: 0 }} transition={{ duration: RISE, ease: [0.2, 0.55, 0.35, 1] }} style={Object.assign({}, FILL, { zIndex: 5 })}>
      <Stand palette={props.palette} x={W * 0.5} up={H * 0.145} width={rw} phase={n >= 1 ? "finale" : "return"} />
    </motion.div>
    <div style={{ position: "absolute", left: 0, right: 0, top: H * 0.07, textAlign: "center", zIndex: 9 }}>
      {n >= 1 && <div><Slam3 text="One last bow" W={W} H={H} max={62} edge="#9f1239" /><Ribbon color="#be123c" top={12} size={fitType(props.name, W * 0.7, 22)} delay={0.45}>{props.name}</Ribbon></div>}
      {n >= 2 && (<motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }} style={{ display: "inline-flex", gap: 7, marginTop: 14 }}>
        {[["seasons", c.y], c.peak <= 1000 ? ["best rank", c.peak, "#"] : null, S.wins ? ["wins", S.wins] : null, c.titles ? [c.titles === 1 ? "title" : "titles", c.titles] : null].filter(Boolean).map(function (r) {
          return (<div key={r[0]} style={{ minWidth: 66, padding: "7px 8px 6px", borderRadius: 12, background: "rgba(20,11,5,0.86)", boxShadow: "inset 0 0 0 2px " + GOLD }}><div style={{ fontFamily: TITLE, fontWeight: 700, fontSize: 25, lineHeight: 1, color: GOLD }}><CountUp to={r[1]} prefix={r[2] || ""} duration={900} /></div><div style={{ fontFamily: TITLE, fontSize: 13, fontWeight: 500, marginTop: 3 }}>{r[0]}</div></div>);
        })}</motion.div>)}
    </div>
    <Caption text={says} color="#e11d48" />
  </div>);
}

/* ── 4. the torch ── the flame is the only light until it changes hands */
var PASS = 4.2, ARRIVE = 5.6, NAMED = 7.3;
function TorchScene(props) {
  var W = props.W, H = props.H, n = useStep([0.7, 1.9, PASS, ARRIVE, NAMED]), lit = n >= 4;
  var rw = Math.min(W * 0.55, H * 0.33), ts = rw * 0.2, up = H * 0.17, xa = W * 0.25, xb = W * 0.75, heirPose = lit ? "cheer" : "idle";
  /* where the two fists are on the screen: hers on the left facing right, the heir's mirrored */
  function fist(key, pose, x, flip) { var f = fistAt(key, pose); return { x: x + (flip ? -1 : 1) * (f[0] - 0.5) * rw, y: H - up - rw * 0.8 * (1 - f[1]) }; }
  var A = fist(props.palette.art, "idle", xa, false), B = fist(props.heirPal.art, "idle", xb, true), M = { x: (A.x + B.x) / 2, y: Math.min(A.y, B.y) - H * 0.045 };
  var glow = lit ? 0 : 1, at = n >= 3 ? B : A;
  var cues = useMemo(function () {
    return [{ t: 0.8, k: "flies", c: ["#fbbf24", "#fb923c"], n: 22, d: 8 }].concat(flames(ARRIVE, [0.04, 0.2, 0.8, 0.96], { gap: 0.05, d: 1.1, s: 1.2 }), flames(ARRIVE + 1.7, [0.04, 0.96], { d: 0.9, s: 1.3 }), salvo(ARRIVE + 0.2, ARRIVE + 4, 11, FIRE3.concat(["#f472b6", "#60a5fa"])),
      [{ t: ARRIVE, k: "cannon", x: 0, y: 0.62, c: FIRE3, n: 60 }, { t: ARRIVE, k: "cannon", x: 1, y: 0.62, c: FIRE3, n: 60 }, { t: ARRIVE + 0.6, k: "rain", c: FIRE3.concat(["#ffffff"]), n: 70, d: 4 }]);
  }, []);
  /* without the film's own tune the gala's holds its breath here */
  useEffect(function () { if (openingPlaying()) return; hushGala(true); return function () { hushGala(false); }; }, []);
  useClock([[0.5, function () { playFlame(0.7); }], [1.2, playHeartbeat], [2.2, playHeartbeat], [3.3, playHeartbeat], [PASS, playWhoosh], [4.9, playHeartbeat],
    [ARRIVE, function () { if (!openingPlaying()) { hushGala(false); playFanfare(3); } playCrowdRoar(); playFlame(1.3); vibrate([60, 40, 140]); }], [NAMED, brass(playTitle)]]);
  var dark = lit ? "none" : "brightness(0.62) sepia(0.35) saturate(1.2)";
  return (<div style={Object.assign({}, FILL, { background: "#080614" })}>
    <Jolt at={[ARRIVE]}>
      <GroundShot arena={props.arena} tier={props.story.top} cheer={lit ? "party" : null} dark={lit ? 0.12 : 0.93} fade={lit ? 0.25 : 0.01} zoom={1} near={true} />
      {lit && <Beams on={true} colors={["#fde68a", "#fb923c", "#fde68a", "#fb923c"]} />}
      <Pyro cues={cues} />
      {/* the flame's own light on whoever holds it */}
      <motion.div aria-hidden initial={{ x: A.x, y: A.y, opacity: 0 }} animate={{ x: at.x, y: at.y, opacity: glow }} transition={{ x: { duration: ARRIVE - PASS, ease: "easeInOut" }, y: { duration: ARRIVE - PASS }, opacity: { duration: 0.8 } }} style={{ position: "absolute", left: 0, top: 0, width: 0, height: 0, zIndex: 3 }}>
        <div style={{ position: "absolute", left: -W * 0.75, top: -W * 0.75, width: W * 1.5, height: W * 1.5, borderRadius: "50%", background: "radial-gradient(circle,rgba(251,146,60,0.42),rgba(180,83,9,0.2) 38%,rgba(8,6,20,0) 68%)" }} /></motion.div>
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5, duration: 0.9 }} style={Object.assign({}, FILL, { zIndex: 4 })}><Stand palette={props.palette} x={xa} up={up} width={rw} hold={null} filter={dark} phase={null} /></motion.div>
      {n >= 1 && (<motion.div initial={{ x: REDUCED_MOTION ? 0 : W * 0.7, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ duration: 1.9, ease: [0.2, 0.6, 0.35, 1] }} style={Object.assign({}, FILL, { zIndex: 4 })}>
        {/* out of the dark as a shape first; she has a face when the light reaches her */}
        <Stand key={lit ? "lit" : "dim"} palette={props.heirPal} x={xb} up={up} width={rw} flip={true} phase={n < 2 ? "return" : lit ? "finale" : null} pose={heirPose} hold={lit ? (<Torch size={ts} tilt={10} />) : null} filter={lit ? "none" : n >= 3 ? dark : "brightness(0.16) saturate(0.6)"} /></motion.div>)}
      {/* from one hand to the other */}
      {!lit && (<motion.div initial={{ x: A.x, y: A.y, opacity: 0 }} animate={n >= 3 ? { x: [A.x, M.x, B.x], y: [A.y, M.y, B.y], opacity: 1 } : { x: A.x, y: A.y, opacity: 1 }} transition={n >= 3 ? { duration: REDUCED_MOTION ? 0 : ARRIVE - PASS, times: [0, 0.5, 1], ease: "easeInOut" } : { delay: 0.5, duration: 0.3 }} style={{ position: "absolute", left: 0, top: 0, width: 0, height: 0, zIndex: 6 }}><Torch size={ts} /></motion.div>)}
      {lit && <Flash max={0.9} />}
    </Jolt>
    <div style={{ position: "absolute", left: 0, right: 0, top: H * 0.09, textAlign: "center", zIndex: 9 }}>
      {n === 2 && (<motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.6 }} style={{ fontFamily: TITLE, fontWeight: 600, fontSize: 25, lineHeight: 1.2, color: "#fde68a", padding: "0 26px", textWrap: "balance" }}>“Keep your elbow up, dear.<br />And don't trust the rooster.”</motion.div>)}
      {lit && <div><Year size={23}>Now riding for the family</Year><div style={{ marginTop: 8 }}><Slam3 text={props.heir} W={W} H={H} max={78} edge="#c2410c" delay={0.15} step={0.06} /></div></div>}
    </div>
    <Caption text={n >= 5 ? props.name + " kept the flame for " + plural(props.c.y, "season") + ". It's " + props.heir + "'s now." : null} color="#f97316" />
  </div>);
}

/* ── 5. the family wall ── */
function Frame(props) {
  var w = props.w, r = props.r;
  return (<div style={{ width: w, position: "relative" }}>
    <svg viewBox="0 0 100 26" aria-hidden style={{ position: "absolute", left: "15%", top: -w * 0.17, width: "70%", overflow: "visible" }}><path d="M4 26 L50 3 L96 26" fill="none" stroke="#5b3a1e" strokeWidth="2.4" /><circle cx="50" cy="3" r="4.4" fill="#e7e5e4" stroke={INK} strokeWidth="1.8" /></svg>
    <div style={{ padding: w * 0.055, borderRadius: w * 0.05, background: "linear-gradient(135deg,#b45309,#fbbf24 40%,#92400e 70%,#fde68a)", boxShadow: "0 10px 20px rgba(40,16,4,0.5), inset 0 0 0 1.5px rgba(28,18,8,0.5)" }}>
      <div style={{ height: w * 0.76, borderRadius: w * 0.025, overflow: "hidden", display: "flex", alignItems: "flex-end", justifyContent: "center", background: props.fresh ? "radial-gradient(circle at 50% 35%,#fffbeb,#fcd9a0 60%,#d99a52)" : "radial-gradient(circle at 50% 35%,#f5ead2,#cdb58c)", filter: props.fresh ? "none" : "sepia(0.55) brightness(0.93)", boxShadow: "inset 0 0 14px rgba(60,30,8,0.55)" }}>
        <Rider palette={withKit(lookPalette(r.look), r.kit)} width={w * 0.9} pose="cheer" /></div>
      <div style={{ margin: w * 0.04 + "px auto 0", borderRadius: 4, padding: "4px 5px 5px", textAlign: "center", background: "linear-gradient(180deg,#fde68a,#ca8a04)", border: "1.5px solid #78350f", color: "#3f2a1d", fontFamily: TITLE }}>
        <div style={{ fontSize: fitType(r.name, w * 0.8, props.fresh ? 19 : 14), fontWeight: 700, lineHeight: 1.1, overflow: "hidden", whiteSpace: "nowrap", textOverflow: "ellipsis" }}>{r.name}</div>
        <div style={{ fontSize: props.fresh ? 13 : 11, fontWeight: 600, lineHeight: 1.25 }}>{r.s0 === r.s1 ? "Season " + r.s1 : "Seasons " + r.s0 + "–" + r.s1}{r.peak <= 1000 ? " · best #" + r.peak : ""}</div>
      </div></div></div>);
}
function Wall(props) {
  var W = props.W, H = props.H, c = props.c, n = useStep([0.5, 1.15, 1.8]), fam = props.family, before = fam.slice(-2).reverse(), w = Math.min(W * 0.46, H * 0.23), small = Math.min(W * 0.235, H * 0.14), rw = Math.min(W * 0.44, H * 0.22);
  var me = { name: props.name, look: props.lookId, kit: props.kit, s0: c.s0, s1: c.s1, peak: c.peak }, rec = props.rec || Object.assign({ titles: c.titles, peak: c.peak }, props.S ? careerNumbers(props.S, c.peak) : {}, { tt: props.story.tt });
  useClock([[0.5, function () { playClang(); }], [0.82, function () { playClang(); }], [1.15, function () { playImpact(true); vibrate(40); }], [1.8, brass(c.hof ? playVictoryBig : playRankUp)]]);
  /* the two generations before her on either side */
  var spots = [[0.13, 0.14], [0.87, 0.14]], under = H * 0.118 + w * 1.25, end = props.rec ? "Back to the family wall" : props.heir + "'s career begins";
  return (<div style={Object.assign({}, FILL, { background: "repeating-linear-gradient(90deg,#7c2d3c 0 26px,#702636 26px 52px)" })}>
    <div aria-hidden style={Object.assign({}, FILL, { background: "radial-gradient(ellipse 80% 48% at 50% 30%,rgba(255,214,130,0.5),rgba(255,190,90,0.12) 55%,rgba(24,8,10,0.62) 100%)" })} />
    <div aria-hidden style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: H * 0.24, background: "linear-gradient(180deg,#6b3f1d,#4a2a12)", borderTop: "7px solid #8a5426", boxShadow: "0 -3px 0 " + INK }}><div style={Object.assign({}, FILL, { background: "repeating-linear-gradient(90deg,transparent 0 62px,rgba(28,18,8,0.35) 62px 65px)" })} /></div>
    <div style={{ position: "absolute", left: 0, right: 0, top: H * 0.035, textAlign: "center", zIndex: 3 }}><Year size={27}>The family wall</Year></div>
    {before.map(function (r, i) { var p = spots[i]; return (<div key={i} style={{ position: "absolute", left: W * p[0] - small / 2, top: H * p[1], transform: "rotate(" + [-2, 2.5, 1.5, -2][i] + "deg)" }}><Frame r={r} w={small} /></div>); })}
    {n >= 1 && (<motion.div initial={REDUCED_MOTION ? false : { y: -H * 0.6, rotate: 0 }} animate={{ y: 0, rotate: n >= 2 ? [-7, 5, -3, 1.5, 0] : -7 }} transition={{ y: { duration: 0.55, ease: [0.5, 0, 0.8, 0.7] }, rotate: { duration: 1.5, ease: "easeOut" } }} style={{ position: "absolute", left: (W - w) / 2, top: H * 0.118, zIndex: 4, transformOrigin: "50% -14%" }}><Frame r={me} w={w} fresh={true} /></motion.div>)}
    {/* her whole career, on a plaque under the portrait */}
    {n >= 3 && (<motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15, duration: 0.35 }} style={{ position: "absolute", left: 0, right: 0, margin: "0 auto", width: Math.min(W - 28, 440), top: under, zIndex: 4, boxSizing: "border-box", padding: "11px 14px 10px", borderRadius: 14, background: "linear-gradient(180deg,#3f2413,#2a1609)", boxShadow: "inset 0 0 0 2px #b45309, 0 8px 18px rgba(20,6,2,0.5)" }}>
      {c.hof && (<div style={{ textAlign: "center", fontFamily: TITLE, fontWeight: 700, fontSize: 15, lineHeight: 1.25, color: GOLD, marginBottom: 7 }}>Hall of Fame<span style={{ display: "block", fontSize: 13, fontWeight: 500, color: "#fcd9a0" }}>{c.hof}</span></div>)}
      <CareerRecord r={rec} dark={true} short={H < 690 || !!c.hof} />
    </motion.div>)}
    {/* the next one, under it, with the first broom of her own */}
    <motion.div initial={REDUCED_MOTION ? false : { x: W * 0.9 }} animate={{ x: 0 }} transition={{ delay: 1.7, duration: 1.3, ease: [0.2, 0.6, 0.3, 1] }} style={Object.assign({}, FILL, { zIndex: 5, pointerEvents: "none" })}><Stand palette={props.heirPal} x={W * 0.73} up={H * 0.125} width={rw} flip={true} phase={null} /></motion.div>
    {n >= 3 && (<motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.5 }} style={{ position: "absolute", left: 18, width: W * 0.46, bottom: H * 0.145, zIndex: 6, color: "#fffbeb", fontFamily: TITLE }}>
      <div style={{ fontSize: 16, fontWeight: 600, lineHeight: 1.28 }}>{props.rec ? props.heir + " took the lance, and the broom, from here." : props.heir + " starts at number 1,000, with 10 points of talent and a broom."}</div></motion.div>)}
    <motion.div initial={{ y: 200 }} animate={{ y: n >= 3 ? 0 : 200 }} transition={{ delay: 0.6, type: "spring", stiffness: 260, damping: 24 }} style={{ position: "absolute", left: 16, right: 16, bottom: "calc(env(safe-area-inset-bottom) + " + Math.round(H * 0.045) + "px)", zIndex: 8 }}>
      <button onClick={function (e) { e.stopPropagation(); props.onDone(); }} style={{ display: "block", width: "100%", maxWidth: 440, margin: "0 auto", padding: "16px 14px", border: "none", borderRadius: 16, cursor: "pointer", fontFamily: TITLE, fontWeight: 700, fontSize: fitType(end, Math.min(W, 440) - 40, 21), color: INK, background: "linear-gradient(180deg,#ffd75e,#f5a311)", boxShadow: "0 5px 0 " + INK + ", 0 0 0 2.5px " + INK }}>{end}</button></motion.div>
  </div>);
}

export default function RetireCeremony(props) {
  var c = props.career, s = useScreen(), story = useMemo(function () { return storyOf(c, props.S, props.film); }, []);
  var base = props.look != null ? lookPalette(props.look) : PLAYER_PALETTE, pal = withKit(base, props.kit), heirPal = withKit(lookPalette(props.heirLook), null);
  var arena = arenaName(story.top, "classic", story.top === 5 ? story.slamName : TIERS[story.top].name + " " + c.s0);
  var scenes = ["first", "years", "last", "torch", "wall"], _i = useState(-1), i = _i[0], setI = _i[1], at = scenes[i];
  /* the pictures first, so nothing blinks in late */
  useEffect(function () {
    var on = true; Promise.all([fetchArt(arena, story.top, [pal, heirPal], 2200), Promise.race([loadOpening("torch"), new Promise(function (ok) { setTimeout(ok, 4000); })])]).then(function () { if (on) setI(0); });
    story.levels.forEach(function (t) { fetchArt(arenaName(t, "classic", t === 5 ? story.slamName : TIERS[t].name + " " + c.s0), t, [], 0); });
    return function () { on = false; };
  }, []);
  /* one clock for the whole film (due: when this scene should have begun), so a late timer never puts the picture behind the tune */
  var due = useRef(0), len = at === "years" ? story.levels.length * PER_LEVEL + 0.5 : HOLD[at];
  function go(to) { due.current = 0; setI(to); }
  useEffect(function () {
    if (i < 0) return;
    if (at === "wall") { if (!due.current) stopOpening(1.2); return; }
    var now = performance.now(), from = due.current || now, late = (now - from) / 1000;
    if (late > 1) { from = now; late = 0; }
    if (filmAt("torch", TUNE[at] + late)) hushGala(true); else if (at !== "torch") hushGala(false);
    var t = setTimeout(function () { due.current = from + len * 1000; setI(i + 1); }, from + len * 1000 - now);
    return function () { clearTimeout(t); };
  }, [i]);
  useEffect(function () { return function () { stopOpening(0.8); }; }, []);
  var P = { W: s.w, H: s.h, c: c, story: story, palette: pal, look: base, heirPal: heirPal, arena: arena, name: props.name, heir: props.heir };
  return createPortal(
    <div onClick={function () { if (i >= 0 && at !== "wall") go(i + 1); }} style={{ position: "fixed", inset: 0, zIndex: props.z || 980, overflow: "hidden", background: "#0b0713", color: "#fffbeb", userSelect: "none", WebkitUserSelect: "none", cursor: at === "wall" ? "default" : "pointer" }}>
      {i >= 0 && (<motion.div key={at} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: at === "years" ? 0.12 : 0.5 }} style={FILL}>
        {at === "first" ? <First {...P} /> : at === "years" ? <Years {...P} /> : at === "last" ? <Last {...P} /> : at === "torch" ? <TorchScene {...P} />
          : <Wall {...P} S={props.S} kit={props.kit} lookId={props.look || 0} rec={props.rec} family={props.family || (props.S && props.S.family) || []} onDone={props.onDone} />}
      </motion.div>)}
      {at !== "wall" && (<button onClick={function (e) { e.stopPropagation(); go(4); }} style={{ position: "absolute", right: 10, top: "calc(env(safe-area-inset-top) + 8px)", zIndex: 20, border: "none", borderRadius: 999, padding: "8px 14px", background: "rgba(20,11,5,0.6)", color: "#fffbeb", fontFamily: TITLE, fontWeight: 500, fontSize: 14, cursor: "pointer" }}>Skip</button>)}
    </div>,
    document.body
  );
}
