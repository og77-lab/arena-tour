/* ═══ TournamentOpening ═══ The title sequence, once, as a big event begins; a tap skips it. It is about the event, so no
   rider parades in it: painted objects, lettering, places and light (only the Season Finals shows its sixteen, as portraits). Each level is its own film and burns more than the last:
   Tour 500 (13.9 s)     a sports programme: two lances meet, six quick cuts, the name over a full stand, confetti.
   Masters (14.2 s)      the golden helmet in the dark, then the crest put together blow by blow between columns of fire.
   Grand Slam (19.6 s)   her ticket, with the road that paid for it in her own numbers; it is stamped and torn, and behind it
                         is the place itself: three slow looks around it while it is empty, dark, then everything at once.
   Season Finals (25 s)  the trophy, the thousand and the sixteen, the four Slams again, the gold ticket, the banners of the
                         four houses, the sixteen faces lit one by one in their real houses with hers last, and then every
                         light and firework there is. */

import * as React from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "framer-motion";
import { GroundShot, useScreen, fetchArt, TITLE, OUTLINE } from "./introKit";
import { REDUCED_MOTION, LOW_END, vibrate } from "./fx";
import Pyro, { flames, salvo } from "./Pyro";
import { Face, paletteFor } from "./Rider";
import { portraitSrc } from "./artSprites";
import { HN, HC } from "../models/constants";
import { openingLines, openingCuts } from "../engine/entrance";
import { enterMatch, leaveMatch, loadOpening, startOpening, stopOpening, openingPlaying } from "../music";
import { playWhoosh, playCrowdRoar, playImpact, playFloodlight, playCluck, playHeartbeat, playFanfare, playDrum, playClang, playPaperFold, playTick } from "../sounds";

const { useState, useEffect, useRef, useMemo } = React;
var GOLD = ["#fbbf24", "#fde68a", "#ffffff"], INK = "#1c1208";
var ALL = [0.04, 0.15, 0.26, 0.74, 0.85, 0.96], FOUR = [0.05, 0.27, 0.73, 0.95];

/* the seconds at which each scene's beats fall, the last one being the end. The first three sit on the beats of their own tune
   (music.js) and run until it has finished */
var BEATS = {
  3: [2.26, 2.95, 3.64, 4.56, 5.49, 6.43, 7.35, 13.9],
  4: [4.85, 8.55, 14.2],
  5: [4.1, 5.24, 7.27, 9.2, 11.33, 12.34, 19.6],
  6: [2.3, 4.3, 7.1, 9.6, 10.6, 12.8, 18.6, 19.4, 25.5]
};
/* the moment everything lights up, where the tune's hit belongs */
var CLIMAX = { 3: BEATS[3][6], 4: BEATS[4][1], 5: BEATS[5][5], 6: BEATS[6][7] };
var LINES = { 3: ["crowd"], 4: ["forge", "fire"], 5: ["climb", "print"], 6: ["sixteen", "climb", "draw", "last", "print"] };
/* each Slam: its colours and weather, how dark it gets for the fireworks, where the wide shot looks (view), and three looks around
   the painted place: from and to are [x, y] as shares of the picture and the zoom, with a word for each */
export var SLAMS = {
  "slam-coop": { c: ["#fbbf24", "#ef4444", "#60a5fa"], ink: "#7f1d1d", line: "coop", dusk: 0.16, view: 0.5, looks: [[[0.12, 0.2, 1.7], [0.3, 0.18, 1.7], "Big city"], [[0.72, 0.4, 1.9], [0.56, 0.36, 1.9], "Big money"], [[0.5, 0.24, 1.35], [0.5, 0.06, 2.1], "Big bird"]] },
  "slam-swamp": { c: ["#84cc16", "#fbbf24", "#22c55e"], ink: "#14532d", line: "swamp", dusk: 0.2, view: 0.5, fire: ["#ecfccb", "#a3e635", "#16a34a", "#14532d"], looks: [[[0.1, 0.3, 1.8], [0.26, 0.26, 1.8], "Warm lights"], [[0.5, 0.42, 2.1], [0.5, 0.36, 1.6], "Cold water"], [[0.5, 0.22, 1.4], [0.5, 0.07, 2.1], "Hungry frogs"]] },
  "slam-wimblehen": { c: ["#c084fc", "#4ade80", "#f472b6"], ink: "#4c1d95", line: "wimblehen", dusk: 0.44, view: 0.5, petal: true, paper: ["#c084fc", "#f5d0fe", "#ffffff", "#86efac"], looks: [[[0.12, 0.2, 1.8], [0.27, 0.2, 1.8], "Fresh flowers"], [[0.42, 0.8, 1.7], [0.52, 0.66, 1.7], "Short grass"], [[0.5, 0.3, 1.4], [0.5, 0.2, 2], "Old money"]] },
  "slam-gale": { c: ["#2dd4bf", "#e0f2fe", "#38bdf8"], ink: "#134e4a", line: "gale", dusk: 0.4, view: 0.37, wind: 0.75, paper: ["#2dd4bf", "#ffffff", "#0f766e"], looks: [[[0.84, 0.34, 1.7], [0.9, 0.2, 1.9], "One lighthouse"], [[0.5, 0.12, 1.8], [0.64, 0.12, 1.8], "Loose flags"], [[0.35, 0.3, 1.4], [0.35, 0.12, 2], "No umbrellas"]] }
};
var YEAR = ["slam-coop", "slam-swamp", "slam-wimblehen", "slam-gale"], YEARSAY = ["The lights", "The mud", "The lawn", "The wind"];

/* the pictures an opening needs besides its own ground */
export function openingArt(tier) {
  var A = "/art/", L = A + "layers/", out = [A + "lance-oak.webp", L + "hat-golden-helmet.webp", L + "hat-crown.webp", L + "rooster-player-idle.webp"];
  if (tier === 3) out = out.concat(["layers/rooster-player-cheer", "lance-broom", "lance-needle", "lance-baguette", "lance-bamboo", "saddle-rocking", "saddle-teacosy", "saddle-skates", "saddle-racing", "saddle-foam"].map(function (n) { return A + n + ".webp"; }));
  if (tier === 6) out = out.concat(YEAR.map(function (n) { return A + "grounds/arena-" + n + "-empty.webp"; }));
  return out;
}

function useBeats(times, on, end) {
  var _b = useState(0), b = _b[0], setB = _b[1];
  useEffect(function () {
    if (!on) return;
    var T = times.map(function (s, i) { return setTimeout(function () { if (i === times.length - 1) end(); else setB(i + 1); }, s * 1000); });
    return function () { T.forEach(clearTimeout); };
  }, [on]);
  return b;
}
/* sounds and buzzes on the same clock */
function useCues(list, on) {
  useEffect(function () {
    if (!on) return;
    var T = list.map(function (c) { return setTimeout(function () { c[1](); }, c[0] * 1000); });
    return function () { T.forEach(clearTimeout); };
  }, [on]);
}
/* the synthesized call to arms, only when the real tune isn't there to do it (music off, or not loaded) */
function fanfare(level) { if (!openingPlaying()) playFanfare(level); }
var FILL = { position: "absolute", inset: 0 };

/* ── the pieces ── */
/* the announcer, along the bottom like a television caption */
export function Caption(props) {
  return (<AnimatePresence mode="wait">{props.text && (
    <motion.div key={props.text} initial={{ y: 26, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.24, delay: 0.12 }}
      style={{ position: "absolute", left: 14, right: 14, bottom: "7.5%", zIndex: 12, display: "flex", justifyContent: "center" }}>
      <div style={{ maxWidth: 560, padding: "11px 18px 12px", background: "rgba(20,11,5,0.93)", borderLeft: "5px solid " + props.color, borderRadius: 6, fontFamily: TITLE, fontSize: 19, fontWeight: 500, lineHeight: 1.25, textAlign: "left", boxShadow: "0 8px 22px rgba(0,0,0,0.45)", textWrap: "balance" }}>{props.text}</div>
    </motion.div>)}</AnimatePresence>);
}
export function Ribbon(props) {
  return (<motion.div initial={{ scaleX: 0, opacity: 0 }} animate={{ scaleX: 1, opacity: 1 }} transition={{ delay: props.delay || 0, duration: 0.28, ease: "easeOut" }} style={{ marginTop: props.top == null ? 18 : props.top }}>
    <span style={{ display: "inline-block", padding: "6px 20px", background: props.color, color: props.ink || "#fff", fontFamily: TITLE, fontSize: props.size || 18, fontWeight: 700, letterSpacing: 1, transform: "skewX(-10deg)", boxShadow: "0 5px 0 rgba(0,0,0,0.5)" }}>{props.children}</span></motion.div>);
}
/* lettering that lands one letter after another */
export function Slam3(props) {
  var words = String(props.text || "").split(/\s+/).filter(Boolean), room = Math.min(props.W - 30, 900), long = Math.max.apply(null, words.map(function (w) { return w.length; }));
  var size = Math.round(Math.min(props.max || 72, room / long / 0.68, props.W > props.H ? room / words.join(" ").length / 0.6 : 999)), n = 0;
  return (<div aria-label={props.text} style={{ fontFamily: TITLE, fontSize: size, fontWeight: 700, lineHeight: 0.98, color: props.color || "#fffbeb", textShadow: OUTLINE + ", 0 " + Math.round(size * 0.11) + "px 0 " + props.edge + ", 0 " + Math.round(size * 0.2) + "px 22px rgba(0,0,0,0.55)" }}>
    {words.map(function (w, i) {
      return (<React.Fragment key={i}><span aria-hidden style={{ display: "inline-block", whiteSpace: "nowrap" }}>{w.split("").map(function (ch, j) {
        var d = (props.delay || 0) + (n++) * (props.step || 0.035);
        return (<motion.span key={j} initial={{ scale: 3, opacity: 0, y: -20 }} animate={{ scale: 1, opacity: 1, y: 0 }} transition={{ delay: d, duration: 0.2, ease: [0.2, 0.9, 0.3, 1.25] }} style={{ display: "inline-block" }}>{ch}</motion.span>);
      })}</span>{i < words.length - 1 ? " " : null}</React.Fragment>);
    })}</div>);
}
/* turning sun rays in two flat colours, with the dots of a printed comic over them */
function Rays(props) {
  var d = Math.ceil(Math.sqrt(props.W * props.W + props.H * props.H) * 1.15);
  return (<div aria-hidden style={Object.assign({}, FILL, { overflow: "hidden", background: props.b })}>
    <style>{"@keyframes raysTurn{to{transform:rotate(360deg)}}@keyframes speedRun{from{transform:translateX(0)}to{transform:translateX(-240px)}}"}</style>
    <div style={{ position: "absolute", left: (props.W - d) / 2, top: props.H * (props.y || 0.45) - d / 2, width: d, height: d, background: "repeating-conic-gradient(" + props.a + " 0 9deg," + props.b + " 9deg 18deg)", animation: REDUCED_MOTION || LOW_END ? "none" : "raysTurn " + (props.turn || 50) + "s linear infinite" }} />
    <Dots />
    {props.edge && <div style={Object.assign({}, FILL, { background: "radial-gradient(ellipse 75% 55% at 50% " + (props.y || 0.45) * 100 + "%,transparent 30%," + props.edge + " 100%)" })} />}
  </div>);
}
function Dots() { return (<div aria-hidden style={Object.assign({}, FILL, { background: "radial-gradient(circle,rgba(20,10,4,0.3) 27%,transparent 30%) 0 0/13px 13px", WebkitMaskImage: "linear-gradient(200deg,#000 0,transparent 42%,transparent 62%,#000 100%)", maskImage: "linear-gradient(200deg,#000 0,transparent 42%,transparent 62%,#000 100%)" })} />); }
/* flat bars sweeping over the whole screen; the picture changes behind them. "at" is when they cover it */
export function Wipe(props) {
  if (REDUCED_MOTION) return null;
  var w = props.W + props.H * 0.6;
  return (<div aria-hidden style={Object.assign({}, FILL, { overflow: "hidden", zIndex: 15, pointerEvents: "none" })}>{props.colors.map(function (c, i) {
    return (<motion.div key={i} initial={{ x: -w * 1.5 }} animate={{ x: w * 1.5 }} transition={{ delay: props.at - 0.33 + i * 0.06, duration: 0.66, ease: "linear" }} style={{ position: "absolute", left: (props.W - w) / 2, top: 0, width: w, height: "100%" }}><div style={{ width: "100%", height: "100%", background: c, transform: "skewX(-16deg)" }} /></motion.div>);
  })}</div>);
}
/* the comic star behind a blow */
function Burst(props) {
  var pts = []; for (var i = 0; i < 28; i++) { var a = i / 28 * Math.PI * 2, r = i % 2 ? 27 : i % 4 ? 41 : 49; pts.push((50 + Math.cos(a) * r).toFixed(1) + "," + (50 + Math.sin(a) * r).toFixed(1)); }
  return (<svg viewBox="0 0 100 100" aria-hidden style={{ display: "block", width: props.size, height: props.size, overflow: "visible" }}>
    <polygon points={pts.join(" ")} fill={props.c} stroke={INK} strokeWidth="1.6" strokeLinejoin="round" /><polygon points={pts.join(" ")} fill="#fffbeb" transform="translate(50 50) scale(0.62) rotate(9) translate(-50 -50)" /></svg>);
}
/* light beams hanging from the roof, sweeping */
export function Beams(props) {
  if (REDUCED_MOTION) return null;
  return (<div aria-hidden style={{ position: "absolute", inset: 0, zIndex: 2, overflow: "hidden", opacity: props.on ? 1 : 0, transition: "opacity 0.3s" }}>
    <style>{"@keyframes beamSweep{from{transform:rotate(var(--a))}to{transform:rotate(var(--b))}}"}</style>
    {props.colors.map(function (c, i) {
      var n = props.colors.length, x = n > 1 ? i / (n - 1) : 0.5;
      return (<div key={i} style={{ position: "absolute", top: "-4%", left: "calc(" + (x * 92 + 4) + "% - 70px)", width: 140, height: "88%", transformOrigin: "50% 0", "--a": (24 - x * 48 - 17) + "deg", "--b": (24 - x * 48 + 17) + "deg",
        background: "linear-gradient(180deg," + c + "b0," + c + "00 92%)", clipPath: "polygon(47% 0,53% 0,100% 100%,0 100%)", animation: "beamSweep " + (1.7 + (i % 3) * 0.45) + "s ease-in-out " + (-i * 0.6) + "s infinite alternate" }} />);
    })}
  </div>);
}
/* one hard flash of white */
export function Flash(props) { return REDUCED_MOTION ? null : (<motion.div aria-hidden initial={{ opacity: 0 }} animate={{ opacity: [0, props.max || 0.85, 0] }} transition={{ delay: props.at || 0, duration: 0.55, times: [0, 0.04, 1] }} style={{ position: "absolute", inset: 0, background: "#fff", zIndex: 10, pointerEvents: "none" }} />); }
/* the whole picture jumps when something lands; "at" lists the moments */
export function Jolt(props) {
  var el = useRef(null);
  useEffect(function () {
    if (REDUCED_MOTION) return;
    var T = props.at.map(function (s) { return setTimeout(function () { if (el.current && el.current.animate) el.current.animate([{ transform: "translate(0,0)" }, { transform: "translate(-7px,9px)" }, { transform: "translate(6px,-6px)" }, { transform: "translate(-3px,3px)" }, { transform: "translate(0,0)" }], { duration: 260 }); }, s * 1000); });
    return function () { T.forEach(clearTimeout); };
  }, []);
  return (<div ref={el} style={FILL}>{props.children}</div>);
}
/* a lance, w being the length of the lance itself (the picture has air around it) */
function Lance(props) { return (<img src={"/art/" + (props.name || "lance-oak") + ".webp"} alt="" style={{ position: "absolute", display: "block", width: props.w * 2.05, maxWidth: "none", left: -props.w * 0.54, top: -props.w * 0.205, transform: props.flip ? "scaleX(-1)" : "none", filter: "drop-shadow(0 8px 0 rgba(20,10,4,0.35))" }} />); }

/* the crest of the tour: a shield with a rooster on it, two lances, and what sits on top. t: when each piece lands */
var SHIELD = "M50 4 C62 12 78 14 92 12 C95 52 84 82 50 98 C16 82 5 52 8 12 C22 14 38 12 50 4 Z";
function Crest(props) {
  var s = props.size, t = props.t || [0, 0, 0, 0], fall = function (d, from) { return { initial: Object.assign({ opacity: 0 }, from), animate: { opacity: 1, scale: 1, x: 0, y: 0 }, transition: { delay: d, duration: 0.2, ease: [0.5, 0, 0.9, 0.6] } }; };
  return (<div aria-hidden style={{ position: "relative", width: s, height: s, margin: "0 auto" }}>
    {[0, 1].map(function (i) {
      return (<motion.div key={i} {...fall(t[1 + i], { x: (i ? 1 : -1) * s * 1.6, y: s * 1.1 })} style={{ position: "absolute", left: "50%", top: "52%", width: 0, height: 0 }}>
        <div style={{ position: "absolute", transform: "rotate(" + (i ? 40 : -40) + "deg)" }}><div style={{ position: "absolute", left: -s * 0.72, top: 0, width: s * 1.44 }}><Lance w={s * 1.44} flip={!!i} /></div></div></motion.div>);
    })}
    <motion.svg {...fall(t[0], { scale: 3.4 })} viewBox="0 0 100 100" style={{ position: "absolute", left: "14%", top: "17%", width: "72%", height: "76%", overflow: "visible", filter: "drop-shadow(0 10px 0 rgba(20,10,4,0.4))" }}>
      <path d={SHIELD} fill={INK} stroke={INK} strokeWidth="7" strokeLinejoin="round" /><path d={SHIELD} fill="#fbbf24" />
      <clipPath id={"cr" + props.id}><path d={SHIELD} transform="translate(50 50) scale(0.85) translate(-50 -50)" /></clipPath>
      <g clipPath={"url(#cr" + props.id + ")"}><rect width="100" height="100" fill={props.a} /><path d="M50 0H100V100H50Z" fill={props.b} /><path d="M-10 78 L110 42 V60 L-10 96 Z" fill="#fff" opacity="0.13" /></g>
    </motion.svg>
    <motion.div {...fall(t[0], { scale: 3.4 })} style={{ position: "absolute", left: "21%", top: "30%", width: "58%" }}>
      <img src="/art/layers/rooster-player-idle.webp" alt="" style={{ display: "block", width: "100%", filter: "grayscale(1) brightness(1.35) contrast(1.15) sepia(1) saturate(4.2) hue-rotate(-8deg) drop-shadow(0 3px 0 rgba(20,10,4,0.55))" }} /></motion.div>
    <motion.img {...fall(t[3], { y: -s * 1.8 })} src={"/art/layers/" + (props.crown ? "hat-crown" : "hat-golden-helmet") + ".webp"} alt="" style={{ position: "absolute", left: props.crown ? "22%" : "21%", top: props.crown ? "-15%" : "-22%", width: "56%", filter: "drop-shadow(0 6px 0 rgba(20,10,4,0.4))" }} />
  </div>);
}
/* a slow look at one part of a painted place, no crowd: from and to are [x, y, zoom] */
function Look(props) {
  var W = props.W, H = props.H, ah = Math.max(H, W / 1.25) * 1.02, aw = ah * 1.25;
  function at(p) { var z = p[2]; return { x: Math.min(0, Math.max(W - aw * z, W / 2 - p[0] * aw * z)), y: Math.min(0, Math.max(H - ah * z, H * 0.42 - p[1] * ah * z)), scale: z }; }
  return (<div aria-hidden style={Object.assign({}, FILL, { overflow: "hidden" })}><motion.img src={"/art/grounds/arena-" + props.place + "-empty.webp"} alt="" initial={at(props.from)} animate={REDUCED_MOTION ? at(props.from) : at(props.to)} transition={{ duration: props.d, ease: "linear" }}
    style={{ position: "absolute", left: 0, top: 0, width: aw, height: ah, maxWidth: "none", transformOrigin: "0 0", willChange: "transform" }} /></div>);
}
/* cinema bars, with a word in the lower one */
function Bars(props) {
  return (<React.Fragment>{["top", "bottom"].map(function (k) { return (<div key={k} aria-hidden style={{ position: "absolute", left: 0, right: 0, [k]: 0, height: k === "top" ? "11%" : "25%", background: "#080614", zIndex: 5 }} />); })}
    <motion.div key={props.text} initial={{ x: 40, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ duration: 0.22, ease: "easeOut" }} style={{ position: "absolute", left: 0, right: 0, bottom: "12.5%", zIndex: 6, fontFamily: TITLE, fontSize: Math.min(46, (props.W - 30) / String(props.text).length / 0.56), fontWeight: 700, lineHeight: 1, color: props.color }}>{props.text}</motion.div></React.Fragment>);
}

/* ── the ticket ── it arrives, her ranking climbs on it, it is stamped, and torn in two */
var RIP = ["0% 0%", "100% 0%", "100% 47%", "93% 50%", "86% 46%", "78% 51%", "70% 47%", "61% 52%", "52% 47%", "44% 51%", "35% 46%", "27% 51%", "18% 47%", "9% 52%", "0% 48%"];
function Ticket(props) {
  var w = Math.min(props.W - 44, 380, props.H * 0.5), u = w / 340, c = props.climb, rank = useCount(1000, c.rank), gold = props.gold;
  var facts = [c.seasons > 1 ? c.seasons + " seasons" : "First season", c.wins ? c.wins + (c.wins === 1 ? " win" : " wins") : null, c.titles ? c.titles + (c.titles === 1 ? " title" : " titles") : null].filter(Boolean);
  var face = (<div style={{ position: "relative", width: w, height: w * 1.34, borderRadius: 14 * u, color: "#3b1d06", background: gold ? "linear-gradient(160deg,#fde68a,#fbbf24 45%,#fff3bf 55%,#f59e0b)" : "#fdf3d7", boxShadow: "inset 0 0 0 " + 5 * u + "px " + props.edge + ", inset 0 0 0 " + 9 * u + "px " + (gold ? "#fde68a" : "#fdf3d7") + ", inset 0 0 0 " + 11 * u + "px " + props.edge, padding: 24 * u + "px " + 20 * u + "px", boxSizing: "border-box", fontFamily: TITLE, display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
    <div style={{ fontSize: 17 * u, fontWeight: 600 }}>Admit one granny</div>
    <div style={{ fontSize: Math.min(38, 296 / props.event.length / 0.6) * u, fontWeight: 700, lineHeight: 1, whiteSpace: "nowrap", color: props.edge }}>{props.event}</div>
    <div style={{ borderTop: 3 * u + "px dashed " + props.edge, borderBottom: 3 * u + "px dashed " + props.edge, padding: 13 * u + "px 0" }}>
      <div style={{ fontSize: Math.min(27, 300 / props.name.length / 0.56) * u, fontWeight: 700, lineHeight: 1.1 }}>{props.name}</div>
      <div style={{ display: "flex", justifyContent: "center", alignItems: "baseline", gap: 12 * u, marginTop: 6 * u, fontWeight: 700, whiteSpace: "nowrap" }}><span style={{ fontSize: 25 * u, opacity: 0.6 }}>#1000 to</span><span style={{ fontSize: (rank > 999 ? 54 : 76) * u, lineHeight: 76 * u + "px", color: props.edge }}>#{rank}</span></div>
      <div style={{ fontSize: 18 * u, fontWeight: 600, marginTop: 4 * u }}>{facts.join(", ")}</div></div>
    <div style={{ fontSize: 15 * u, fontWeight: 500, lineHeight: 1.25, textWrap: "balance", height: 104 * u }}>{props.print}</div>
  </div>);
  var stamp = (<div style={{ position: "absolute", left: "20%", right: "20%", bottom: "6%", transform: "rotate(-6deg)" }}>{props.stamped && (<motion.div initial={{ scale: 3, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ duration: 0.14, ease: "easeIn" }} style={{ padding: 7 * u + "px 4px", border: 5 * u + "px solid #b91c1c", borderRadius: 8 * u, background: gold ? "#fff3bf" : "#fdf3d7", color: "#b91c1c", fontFamily: TITLE, fontSize: 28 * u, fontWeight: 700, lineHeight: 1 }}>{props.first ? "First time" : "Admitted"}</motion.div>)}</div>);
  var whole = (<div style={{ position: "relative" }}>{face}{stamp}</div>);
  function half(up) {
    var clip = "polygon(" + (up ? RIP : ["0% 100%", "100% 100%"].concat(RIP.slice(2))).join(",") + ")";
    return (<motion.div initial={{ x: 0, y: 0, rotate: 0 }} animate={{ x: up ? -w * 0.35 : w * 0.35, y: (up ? -1 : 1) * props.H * 0.85, rotate: up ? -24 : 20 }} transition={{ duration: 0.75, ease: [0.55, 0, 0.9, 0.6] }} style={{ position: up ? "relative" : "absolute", inset: up ? "auto" : 0 }}><div style={{ position: "relative", clipPath: clip, WebkitClipPath: clip }}>{face}{stamp}</div></motion.div>);
  }
  return (<div style={{ position: "absolute", left: (props.W - w) / 2, top: props.H * 0.42 - w * 0.67, width: w, zIndex: 8 }}>
    <motion.div initial={{ y: -props.H, rotate: -16 }} animate={{ y: 0, rotate: -3 }} transition={{ type: "spring", stiffness: 120, damping: 15 }} style={{ position: "relative", filter: LOW_END ? "none" : "drop-shadow(0 18px 18px rgba(0,0,0,0.55))" }}>{props.torn ? <React.Fragment>{half(true)}{half(false)}</React.Fragment> : whole}</motion.div></div>);
}
/* the ranking falling to where it is today */
function useCount(from, to) {
  var _v = useState(REDUCED_MOTION ? to : from), v = _v[0], setV = _v[1];
  useEffect(function () {
    if (REDUCED_MOTION) return;
    var t0 = null, raf;
    function f(ms) { if (t0 == null) t0 = ms; var k = Math.min(1, (ms - t0 - 550) / 1200); if (k > 0) setV(Math.round(to + (from - to) * Math.pow(1 - k, 3))); if (k < 1) raf = requestAnimationFrame(f); }
    raf = requestAnimationFrame(f);
    var sure = setTimeout(function () { cancelAnimationFrame(raf); setV(to); }, 1900); /* a slow phone still lands on her true rank */
    return function () { cancelAnimationFrame(raf); clearTimeout(sure); };
  }, []);
  return v;
}

/* ── Tour 500: the sports programme ── */
var PANEL = [["#e11d48", "#be123c"], ["#f59e0b", "#d97706"], ["#0d9488", "#0f766e"]];
function Five(props) {
  var b = props.beat, W = props.W, H = props.H, B = BEATS[3], CLASH = 1.45, ON = B[6], LAST = 12.75, cut = b >= 1 && b <= 6 ? b - 1 : -1, L = Math.min(W * 0.95, H * 0.55), cuts = props.cuts, wide = W > H;
  useCues([[CLASH - 0.45, playWhoosh], [CLASH, function () { playImpact(true); playClang(); vibrate([60]); }]].concat(B.slice(0, 6).map(function (t) { return [t, playDrum]; }), [[ON - 0.3, playWhoosh], [ON, function () { playCrowdRoar(); fanfare(1); }], [ON + 0.5, function () { playImpact(true); vibrate([40]); }], [LAST, function () { playImpact(true); playCrowdRoar(); vibrate([40]); }]]), props.on);
  var cues = useMemo(function () { return [].concat.apply([], [ON + 0.35, ON + 2.6, LAST].map(function (t) { return [0, 1].map(function (x) { return { t: t, k: "cannon", x: x, y: 0.72, c: ["#a78bfa", "#fbbf24", "#ffffff", "#22d3ee"], n: 70 }; }); })); }, []);
  return (<Jolt at={[CLASH, ON + 0.5, LAST]}>
    {b < 1 && (<React.Fragment><Rays W={W} H={H} a="#7c3aed" b="#5b21b6" y={0.46} turn={24} />
      <motion.div initial={{ scale: 0, rotate: -30 }} animate={{ scale: 1, rotate: 0 }} transition={{ delay: CLASH - 0.02, type: "spring", stiffness: 420, damping: 15 }} style={{ position: "absolute", left: W / 2 - L * 0.55, top: H * 0.46 - L * 0.55 }}><Burst size={L * 1.1} c="#fbbf24" /></motion.div>
      {[0, 1].map(function (i) { var s = i ? 1 : -1; return (<motion.div key={i} initial={{ x: s * W * 1.3 }} animate={{ x: [s * W * 1.3, s * W * 0.34, s * W * 0.4, 0, s * L * 0.12] }} transition={{ duration: CLASH + 0.35, times: [0, 0.3, CLASH - 0.22, CLASH, CLASH + 0.35].map(function (t) { return t / (CLASH + 0.35); }), ease: ["easeOut", "linear", "easeIn", "easeOut"] }} style={{ position: "absolute", left: W / 2 + (i ? 0 : -L * 1.02), top: H * 0.46, width: 0, height: 0 }}>
        <div style={{ transform: "rotate(" + (i ? 5 : 3) + "deg)", position: "absolute" }}><Lance w={L * 1.02} flip={!!i} name={i ? "lance-broom" : "lance-oak"} /></div></motion.div>); })}
      <Flash at={CLASH} /></React.Fragment>)}
    {cut >= 0 && (<div key={cut} style={FILL}><Rays W={W} H={H} a={PANEL[cut % 3][0]} b={PANEL[cut % 3][1]} y={0.42} turn={30} />
      <motion.div initial={{ x: (cut % 2 ? -1 : 1) * W, rotate: cut % 2 ? -25 : 25 }} animate={{ x: [null, 0, (cut % 2 ? 1 : -1) * 16], rotate: [null, 0, cut % 2 ? 3 : -3] }} transition={{ duration: 0.92, times: [0, 0.2, 1], ease: "easeOut" }} style={{ position: "absolute", left: 0, right: 0, top: H * 0.4 }}><Thing art={cuts[cut].art} w={Math.min(W * 0.86, H * 0.5)} /></motion.div>
      <motion.div initial={{ scale: 1.7, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ delay: 0.1, duration: 0.13 }} style={{ position: "absolute", left: 8, right: 8, top: H * 0.66, transform: "none" }}>
        <span style={{ display: "inline-block", padding: "8px 20px 10px", background: "#fffbeb", color: INK, fontFamily: TITLE, fontWeight: 700, fontSize: Math.min(44, (W - 60) / cuts[cut].text.length / 0.54), lineHeight: 1, rotate: cut % 2 ? "3deg" : "-3deg", boxShadow: "0 8px 0 rgba(20,10,4,0.5)" }}>{cuts[cut].text}</span></motion.div></div>)}
    {b >= 7 && (<React.Fragment><GroundShot arena={props.arena} tier={3} cam={{ x: 0.5, y: 0.27, z: 1.32, z0: 1.05, at: 0.4, dur: 6.4, ease: "easeOut" }} dark={0.1} cheer="wave" />
      <div style={{ position: "absolute", left: 0, right: 0, top: wide ? "20%" : "23%", zIndex: 6 }}>
        <Crest id="five" size={Math.min(W * 0.36, H * 0.2)} a="#7c3aed" b="#5b21b6" t={[0.12, 0.2, 0.26, 0.34]} /><div style={{ height: 14 }} />
        <Slam3 text={props.title} W={W} H={H} edge="#6d28d9" max={64} delay={0.42} step={0.02} /><Ribbon color="#7c3aed" delay={0.95}>{"Tour 500, " + props.size + " riders"}</Ribbon></div></React.Fragment>)}
    <Wipe W={W} H={H} at={ON} colors={["#fbbf24", "#7c3aed", "#1c1208"]} />
    {props.on && <Pyro cues={cues} />}
    <Caption color="#a78bfa" text={b >= 7 ? props.lines.crowd : null} />
  </Jolt>);
}
/* one painted object, centred on its own middle */
function Thing(props) {
  var w = props.w, a = props.art, src = "/art/" + (a === "rooster" ? "layers/rooster-player-cheer" : a === "hat" ? "layers/hat-golden-helmet" : a) + ".webp", ratio = a === "rooster" ? 0.8 : a === "hat" ? 0.833 : 0.625;
  if (a.indexOf("lance") === 0) return (<div style={{ position: "relative", width: w, height: 0, margin: "0 auto", transform: "rotate(-32deg)" }}><div style={{ position: "absolute", left: -w * 0.1, top: 0 }}><Lance name={a} w={w * 1.2} /></div></div>);
  if (a === "hat") w *= 0.8;
  return (<img src={src} alt="" style={{ display: "block", width: w, margin: -w * ratio / 2 + "px auto 0", filter: "drop-shadow(0 12px 0 rgba(20,10,4,0.35))" }} />);
}

/* ── Masters: gold, dark and fire ── */
function Masters(props) {
  var b = props.beat, W = props.W, H = props.H, B = BEATS[4], hw = Math.min(W * 0.94, H * 0.55), cs = Math.min(W * 0.66, H * 0.36), HIT = [0.07, 0.94, 1.8, 2.66], LAST = 13.45;
  useCues([[1.63, function () { playDrum(true); }], [3.36, function () { playDrum(true); }]].concat(HIT.map(function (d, i) { return [B[0] + d + 0.18, function () { if (i === 1 || i === 2) playClang(); else playImpact(true); vibrate([50]); }]; }),
    [[B[1], function () { playFloodlight(); playCrowdRoar(); fanfare(2); }], [B[1] + 0.6, function () { playImpact(true); vibrate([60, 30, 60]); }], [LAST, function () { playImpact(true); playCrowdRoar(); vibrate([60]); }]]), props.on);
  var cues = useMemo(function () {
    var out = [{ t: 0, k: "flies", c: ["#fb923c", "#fbbf24"], n: 44, d: 6 }];
    out = out.concat(flames(B[0] + HIT[0] + 0.18, [0.05, 0.95], { y: 0.98, s: 1.1, d: 0.35 }), flames(B[0] + HIT[1] + 0.18, [0.05], { y: 0.98, s: 1, d: 0.3 }), flames(B[0] + HIT[2] + 0.18, [0.95], { y: 0.98, s: 1, d: 0.3 }), flames(B[0] + HIT[3] + 0.18, [0.05, 0.25, 0.75, 0.95], { y: 0.98, s: 1.35, d: 0.55 }));
    [0, 0.85, 1.72, 2.6, 3.45, LAST - B[1] - 0.1].forEach(function (d, i) { out = out.concat(flames(B[1] + d + 0.1, i % 2 ? FOUR.slice().reverse() : FOUR, { y: 0.7, gap: i ? 0.07 : 0, s: 1.05, d: 0.5 })); });
    return out.concat([0, 1, 2, 3].map(function (i) { return { t: i < 2 ? B[1] + 0.6 : LAST, k: "cannon", x: i % 2, y: 0.75, c: ["#f472b6", "#fbbf24", "#ffffff"], n: 55 }; }));
  }, []);
  return (<Jolt at={HIT.map(function (d) { return B[0] + d + 0.18; }).concat([B[1] + 0.6, LAST])}>
    {b < 1 && (<div style={Object.assign({}, FILL, { background: "radial-gradient(ellipse 70% 42% at 50% 42%,#5b1036,#12040c 75%)" })}>
      <motion.div initial={{ scale: 1.65, filter: "brightness(0)" }} animate={{ scale: 1, filter: ["brightness(0)", "brightness(0.25)", "brightness(1)"] }} transition={{ duration: 4.6, ease: "easeOut" }} style={{ position: "absolute", left: (W - hw) / 2, top: H * 0.42 - hw * 0.42, width: hw }}>
        <img src="/art/layers/hat-golden-helmet.webp" alt="" style={{ display: "block", width: "100%" }} />
        <Glint src="/art/layers/hat-golden-helmet.webp" delay={3.3} /></motion.div></div>)}
    {b === 1 && <Rays W={W} H={H} a="#831843" b="#500724" y={0.42} turn={40} edge="#1a0410" />}
    {b >= 2 && (<React.Fragment><GroundShot arena={props.arena} tier={4} cam={{ x: 0.5, y: 0.27, z: 1.32, z0: 1.05, at: 0.4, dur: 5.4, ease: "easeOut" }} dark={0.42} cheer="wave" /><Beams on={true} colors={["#f472b6", "#ffffff", "#f472b6", "#ffffff"]} /><Flash /></React.Fragment>)}
    {b >= 1 && (<motion.div initial={false} animate={b >= 2 ? { y: -H * 0.17, scale: 0.68 } : { y: 0, scale: 1 }} transition={{ duration: 0.45, ease: "easeInOut" }} style={{ position: "absolute", left: 0, right: 0, top: H * 0.42 - cs * 0.5, zIndex: 6 }}><Crest id="mast" size={cs} a="#db2777" b="#9d174d" t={HIT} /></motion.div>)}
    {b >= 2 && (<div style={{ position: "absolute", left: 0, right: 0, top: H * 0.25 + cs * 0.4, zIndex: 7 }}><Slam3 text={props.title} W={W} H={H} edge="#be185d" max={68} delay={0.35} step={0.025} /><Ribbon color="#db2777" delay={1}>{props.first ? "Your first Masters" : "Masters, " + props.size + " riders"}</Ribbon></div>)}
    {props.on && <Pyro cues={cues} />}
    <Caption color="#f472b6" text={b < 1 ? props.lines.forge : b >= 2 ? props.lines.fire : null} />
  </Jolt>);
}
/* a streak of light crossing a picture, held inside its shape */
function Glint(props) {
  if (REDUCED_MOTION) return null;
  var m = "url(" + props.src + ") center/100% 100% no-repeat";
  return (<div aria-hidden style={Object.assign({}, FILL, { overflow: "hidden", WebkitMask: m, mask: m })}><motion.div initial={{ x: "-120%" }} animate={{ x: "320%" }} transition={{ delay: props.delay, duration: 0.8, ease: "easeInOut" }} style={{ position: "absolute", top: "-10%", bottom: "-10%", left: 0, width: "34%", background: "linear-gradient(100deg,transparent,rgba(255,255,255,0.95),transparent)" }} /></div>);
}

/* ── a Grand Slam: the ticket, the place, everything ── */
function Slam(props) {
  var b = props.beat, W = props.W, H = props.H, B = BEATS[5], key = (props.arena || {}).key, S = SLAMS[key] || SLAMS["slam-coop"], place = SLAMS[key] ? key : "slam-coop", look = b >= 2 && b <= 4 ? S.looks[b - 2] : null, paper = S.paper || GOLD.concat(S.c);
  useCues([[0.15, playWhoosh], [0.55, playPaperFold]].concat([0.8, 1.0, 1.2, 1.4, 1.65].map(function (t) { return [t, playTick]; }), [[B[0] + 0.12, function () { playImpact(true); vibrate([70]); }], [B[1], function () { playPaperFold(); playWhoosh(); }], [B[1] + 0.35, function () { playDrum(true); }], [B[2], function () { playDrum(true); }], [B[3], function () { playDrum(true); }],
    [B[4] + 0.15, playHeartbeat], [B[5], function () { playFloodlight(); fanfare(3); playCrowdRoar(); }], [B[5] + 0.55, function () { playImpact(true); vibrate([60, 40, 100]); }], [B[5] + 1.6, playCluck], [B[5] + 2.6, playCrowdRoar], [B[6] - 1.3, function () { playImpact(true); playCrowdRoar(); vibrate([60]); }]]), props.on);
  var cues = useMemo(function () {
    var t = B[5], end = B[6], out = [];
    if (S.line === "swamp") out.push({ t: B[1] + 0.4, k: "flies", c: ["#d9f99d", "#a3e635"], n: 40, d: 10 });
    if (S.wind) out.push({ t: B[1] + 0.8, k: "bolt", x: 0.72, y: 0.5 }, { t: B[3] + 0.7, k: "bolt", x: 0.24, y: 0.44 }, { t: t + 1.9, k: "bolt", x: 0.84, y: 0.5 });
    out = out.concat(flames(t, ALL, { y: 0.7, c: S.fire, s: 1.15, d: 0.7 }), salvo(t + 0.25, end - 2.4, 17, S.c), salvo(end - 1.72, end - 1.1, 6, S.c.concat(["#ffffff"]), { s: 1.3, style: "willow" }), flames(t + 1.5, ALL, { y: 0.7, c: S.fire, gap: 0.08 }), flames(t + 2.8, ALL.slice().reverse(), { y: 0.7, c: S.fire, gap: 0.08 }), flames(t + 4.1, ALL, { y: 0.7, c: S.fire, gap: 0.08 }), flames(end - 1.3, ALL, { y: 0.7, c: S.fire, s: 1.3, d: 0.8 }));
    out.push({ t: t + 0.4, k: "rain", c: paper, n: 140, d: 5.5, petal: S.petal, wind: S.wind });
    if (!S.wind) out.push({ t: t + 0.55, k: "cannon", x: 0, y: 0.78, c: paper, n: 50, petal: S.petal }, { t: t + 0.55, k: "cannon", x: 1, y: 0.78, c: paper, n: 50, petal: S.petal });
    return out;
  }, []);
  return (<Jolt at={[B[0] + 0.12, B[5] + 0.55, B[6] - 1.3]}>
    {b < 2 && <Rays W={W} H={H} a={S.ink} b="#140a06" y={0.42} turn={70} edge="#0a0504" />}
    {look && (<div key={b} style={FILL}><Look place={place} W={W} H={H} from={look[0]} to={look[1]} d={2.3} /><Flash max={0.5} /></div>)}
    {look && <Bars W={W} H={H} text={look[2]} color={S.c[0]} />}
    {b < 3 && (<Ticket W={W} H={H} event={props.name} name={props.you} climb={props.climb} print={props.lines.print} edge={S.ink} first={props.first} stamped={b >= 1} torn={b >= 2} />)}
    {b >= 6 && (<React.Fragment><GroundShot arena={props.arena} tier={5} cam={{ x: S.view, y: 0.26, z: 1.24, z0: 1.7, at: 0.4, dur: 2.2 }} dark={S.dusk} cheer="party" /><Beams on={true} colors={[S.c[0], "#ffffff", S.c[2], S.c[0]]} /><Flash />
      <div style={{ position: "absolute", left: 0, right: 0, top: "41%", zIndex: 6 }}>
        <motion.img initial={{ y: -H * 0.6, rotate: -30, opacity: 0 }} animate={{ y: 0, rotate: 0, opacity: 1 }} transition={{ delay: 0.95, type: "spring", stiffness: 190, damping: 13 }} src="/art/layers/hat-crown.webp" alt="" style={{ display: "block", width: Math.min(W * 0.3, 150), margin: "0 auto -14px", filter: "drop-shadow(0 6px 0 rgba(20,10,4,0.45))" }} />
        <Slam3 text="GRAND SLAM" W={W} H={H} color="#fde68a" edge="#b45309" max={92} delay={0.4} step={0.05} /><Ribbon color={S.c[0]} ink={INK} size={20} delay={1.2}>{props.name + (props.first ? ", your first" : ", " + props.size + " riders")}</Ribbon></div></React.Fragment>)}
    {props.on && <Pyro cues={cues} />}
    <Caption color={S.c[0]} text={b < 2 ? props.lines.climb : b >= 6 ? props.lines.slam : null} />
  </Jolt>);
}

/* ── the Season Finals ── */
function Finals(props) {
  var b = props.beat, W = props.W, H = props.H, B = BEATS[6], bw = Math.min((W - 50) / 4, 130), QUICK = 0.7, G = props.groups, cw = Math.min((W - 26) / 2, 330), ph = Math.min(66, (cw - 24) / 2, H * 0.08);
  /* who lights up when: a row of the four houses at a time, the lowest ranked first, and she is the last */
  var order = useMemo(function () { var o = {}, n = 0; [3, 2, 1, 0].forEach(function (row) { G.forEach(function (g) { var p = g[row]; if (p && !p.you) o[p.id] = n++; }); }); return o; }, []);
  var STEP = 0.24, lit0 = B[5] + 0.45, meAt = lit0 + 15 * STEP + 0.3;
  useCues([[0.1, playHeartbeat], [1.2, playHeartbeat], [B[0], function () { playDrum(true); vibrate([50]); }], [B[0] + 1, playHeartbeat]].concat([0, 1, 2, 3].map(function (i) { return [B[1] + i * QUICK, function () { playDrum(true); }]; }),
    [[B[2], playWhoosh], [B[2] + 0.45, playPaperFold], [B[3] + 0.12, function () { playImpact(true); vibrate([70]); }], [B[4], function () { playPaperFold(); playWhoosh(); }]], [0, 1, 2, 3].map(function (i) { return [B[4] + 0.4 + i * 0.35, function () { playImpact(true); vibrate([40]); }]; }),
    [[B[5], playWhoosh]], Array.from({ length: 15 }).map(function (_, i) { return [lit0 + i * STEP, function () { playDrum(i % 4 === 3); }]; }), [[meAt, function () { playImpact(true); playCrowdRoar(); vibrate([40, 40, 80]); }]],
    [[B[6] + 0.1, playHeartbeat], [B[7], function () { fanfare(4); playFloodlight(); playCrowdRoar(); }], [B[7] + 0.7, function () { playImpact(true); vibrate([50, 40, 50, 40, 120]); }], [B[7] + 2.6, playCrowdRoar], [B[7] + 4.4, playCrowdRoar]]), props.on);
  var cues = useMemo(function () {
    var out = [{ t: 0, k: "flies", c: ["#fde68a", "#fbbf24"], n: 34, d: 5 }], C = GOLD.concat(["#e879f9", "#38bdf8"]), t = B[7], end = B[8], i;
    HC.forEach(function (c, i) { out = out.concat(flames(B[4] + 0.5 + i * 0.35, [(i + 0.5) / 4], { y: 0.98, s: 1.15, d: 0.55, c: [c, c, c, "#1c1208"] })); });
    out = out.concat(flames(meAt, [0.05, 0.95], { y: 0.98, s: 1.3, d: 0.8 }), [{ t: meAt, k: "cannon", x: 0, y: 0.7, c: GOLD, n: 30 }, { t: meAt, k: "cannon", x: 1, y: 0.7, c: GOLD, n: 30 }]);
    out = out.concat(flames(t, ALL, { y: 0.7, s: 1.35, d: 0.9 }));
    for (i = 0; i < 4; i++) out = out.concat(flames(t + 1.3 + i * 0.95, i % 2 ? ALL.slice().reverse() : ALL, { y: 0.7, gap: 0.08, s: 1.1, d: 0.4, c: i % 2 ? ["#ffffff", "#f0abfc", "#c026d3", "#581c87"] : undefined }));
    out = out.concat([0.12, 0.88].map(function (x) { return { t: t + 0.3, k: "fountain", x: x, y: 0.71, c: GOLD, d: 4.6 }; }), salvo(t + 0.2, end - 1.6, 21, C), salvo(end - 1.5, end - 0.7, 8, GOLD, { style: "willow", s: 1.4 }), flames(end - 1.5, ALL, { y: 0.7, s: 1.4, d: 0.9 }));
    out.push({ t: t + 0.2, k: "rain", c: GOLD.concat(["#f59e0b"]), n: 170, d: 5 }, { t: t + 0.7, k: "cannon", x: 0, y: 0.78, c: GOLD, n: 70 }, { t: t + 0.7, k: "cannon", x: 1, y: 0.78, c: GOLD, n: 70 });
    return out;
  }, []);
  var cam = b < 1 ? { x: 0.5, y: 0.275, z: 3, at: 0.5, dur: 0 } : b < 2 ? { x: 0.5, y: 0.275, z: 2.1, at: 0.42, dur: 2.4 } : { x: 0.5, y: 0.26, z: 1.2, z0: 1.8, at: 0.4, dur: 2.6 };
  return (<Jolt at={[B[3] + 0.12, B[4] + 0.4, B[4] + 0.75, B[4] + 1.1, B[4] + 1.45, meAt, B[7] + 0.7]}>
    {(b < 2 || b >= 8) && <GroundShot arena={props.arena} tier={6} empty={b < 8} cam={cam} dark={b < 2 ? 0 : 0.2} fade={0.3} zoom={1.06} cheer={b < 8 ? null : "party"} />}
    {b < 2 && (<React.Fragment><div aria-hidden style={Object.assign({}, FILL, { background: "radial-gradient(ellipse 58% 34% at 50% 47%,rgba(8,6,20,0) 0%,rgba(8,6,20,0.55) 55%,rgba(8,6,20,0.97) 100%)" })} />
      <div style={{ position: "absolute", left: 10, right: 10, top: "10%", zIndex: 6, fontFamily: TITLE, fontWeight: 700, textShadow: OUTLINE }}>
        <motion.div key={b} initial={{ scale: b ? 1.8 : 1, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ duration: b ? 0.22 : 0.8, delay: b ? 0 : 0.3 }}>
          <div style={{ fontSize: b ? 92 : 62, lineHeight: 1, color: b ? "#fde68a" : "#fffbeb" }}>{b ? "16" : "1,000"}</div><div style={{ fontSize: 22, color: "#fffbeb" }}>{b ? "are left" : "grannies set out"}</div></motion.div></div></React.Fragment>)}
    {/* the year in four cuts */}
    {b === 2 && <Year W={W} H={H} d={QUICK} />}
    {b >= 3 && b < 7 && <Rays W={W} H={H} a="#4c1d95" b="#2e1065" y={0.42} turn={50} edge="#0c0420" />}
    {/* the four houses */}
    {(b === 5 || b === 6) && (<div style={{ position: "absolute", left: 0, right: 0, top: 0, display: "flex", justifyContent: "center", gap: 8, zIndex: 5 }}>{HN.map(function (n, i) {
      return (<motion.div key={n} initial={{ y: -H * 0.75 }} animate={{ y: b === 6 ? -H * 0.75 : 0 }} transition={b === 6 ? { delay: i * 0.05, duration: 0.28, ease: "easeIn" } : { delay: 0.3 + i * 0.35, duration: 0.3, ease: [0.3, 0.8, 0.4, 1.12] }} style={{ width: bw, height: H * 0.56, filter: "drop-shadow(0 8px 0 rgba(8,4,20,0.5))" }}>
        <div style={{ position: "relative", height: "100%", background: "linear-gradient(90deg,rgba(255,255,255,0.16),transparent 30%,rgba(0,0,0,0.22))," + HC[i], clipPath: "polygon(0 0,100% 0,100% 88%,50% 100%,0 88%)", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <div style={{ position: "absolute", inset: "0 6px 0 6px", borderLeft: "3px solid #fde68a", borderRight: "3px solid #fde68a" }} />
          <span style={{ writingMode: "vertical-rl", fontFamily: TITLE, fontSize: Math.min(50, bw * 0.56), fontWeight: 700, color: "#fffbeb", textShadow: "0 4px 0 rgba(0,0,0,0.4)" }}>{n}</span></div></motion.div>);
    })}</div>)}
    {b === 5 && (<motion.div initial={{ scale: 2, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ delay: 1.6, duration: 0.16 }} style={{ position: "absolute", left: 0, right: 0, top: "62%", zIndex: 6, fontFamily: TITLE, fontSize: Math.min(44, W * 0.088), fontWeight: 700, color: "#fde68a", textShadow: OUTLINE }}>Four houses, one cup</motion.div>)}
    {/* the sixteen, in their real houses */}
    {b === 6 && (<div style={{ position: "absolute", left: 0, right: 0, top: "8%", zIndex: 6, display: "flex", flexDirection: "column", alignItems: "center" }}>
      <motion.div initial={{ scale: 2, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ delay: 0.2, duration: 0.16 }} style={{ fontFamily: TITLE, fontSize: 36, lineHeight: 1, fontWeight: 700, color: "#fde68a", textShadow: OUTLINE, marginBottom: 14 }}>THE SIXTEEN</motion.div>
      <div style={{ display: "grid", gridTemplateColumns: cw + "px " + cw + "px", gap: 10 }}>{G.map(function (g, gi) {
        return (<motion.div key={gi} initial={{ opacity: 0, y: H * 0.12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.18 + gi * 0.06, duration: 0.25, ease: "easeOut" }} style={{ background: "rgba(12,4,32,0.88)", boxShadow: "0 0 0 3px " + HC[gi] + ", 0 8px 0 rgba(8,4,20,0.5)", borderRadius: 8, overflow: "hidden", paddingBottom: 9 }}>
          <div style={{ background: "linear-gradient(90deg,rgba(255,255,255,0.16),transparent 40%,rgba(0,0,0,0.2))," + HC[gi], borderBottom: "3px solid #fde68a", padding: "3px 0 4px", fontFamily: TITLE, fontSize: 20, lineHeight: 1.1, fontWeight: 700, color: "#fffbeb", textShadow: "0 2px 0 rgba(0,0,0,0.45)", marginBottom: 9 }}>{HN[gi]}</div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", rowGap: 7 }}>{g.map(function (p) {
            var d = (p.you ? meAt : lit0 + (order[p.id] || 0) * STEP) - B[5];
            return (<motion.div key={p.id} initial={{ scale: 1.7, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ delay: d, duration: p.you ? 0.3 : 0.17, ease: "easeOut" }} style={{ minWidth: 0, position: "relative", zIndex: p.you ? 2 : 1 }}>
              <div style={{ display: "inline-flex", borderRadius: "50%", boxShadow: p.you ? "0 0 0 4px #fbbf24, 0 0 26px 6px rgba(251,191,36,0.8)" : "0 0 0 2px " + HC[gi] }}><Face palette={p.palette} size={ph} /></div>
              <div style={{ fontSize: Math.max(10, Math.min(14, (cw / 2 - 8) / p.name.length / 0.64)), fontWeight: 900, lineHeight: 1.15, marginTop: 4, color: p.you ? "#fde68a" : "#fffbeb", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{p.name}</div>
              <div style={{ fontSize: 12, lineHeight: 1.15, fontWeight: 800, color: "#d6d3d1" }}>#{p.rank}</div></motion.div>);
          })}</div></motion.div>);
      })}</div></div>)}
    {(b >= 3 && b < 6) && <Ticket gold W={W} H={H} event={props.name} name={props.you} climb={props.climb} print={props.lines.print} edge="#581c87" first={props.first} stamped={b >= 4} torn={b >= 5} />}
    {b >= 8 && (<React.Fragment><Beams on={true} colors={["#e879f9", "#38bdf8", "#fde68a", "#38bdf8", "#e879f9"]} /><Flash />
      <div style={{ position: "absolute", left: 0, right: 0, top: "35%", zIndex: 6 }}>
        <Crest id="fin" crown size={Math.min(W * 0.4, H * 0.21)} a="#7e22ce" b="#4c1d95" t={[0.5, 0.65, 0.75, 0.95]} /><div style={{ height: 10 }} />
        <Slam3 text={props.title} W={W} H={H} color="#fde68a" edge="#b45309" max={74} delay={1.05} step={0.04} /><Ribbon color="#7e22ce" size={20} delay={1.8}>{props.first ? "Your first Season Finals" : "The last sixteen"}</Ribbon></div></React.Fragment>)}
    {props.on && <Pyro cues={cues} />}
    <Caption color="#e879f9" text={b < 1 ? null : b < 2 ? props.lines.sixteen : b === 3 || b === 4 ? props.lines.climb : b === 6 ? props.lines.draw : b >= 8 ? props.lines.last : null} />
  </Jolt>);
}
function Year(props) {
  var _i = useState(0), i = _i[0], setI = _i[1];
  useEffect(function () { var T = [1, 2, 3].map(function (n) { return setTimeout(function () { setI(n); }, n * props.d * 1000); }); return function () { T.forEach(clearTimeout); }; }, []);
  var l = SLAMS[YEAR[i]].looks[2];
  return (<React.Fragment><div key={i} style={FILL}><Look place={YEAR[i]} W={props.W} H={props.H} from={l[0]} to={l[1]} d={1.1} /><Flash max={0.45} /></div><Bars W={props.W} H={props.H} text={YEARSAY[i]} color={SLAMS[YEAR[i]].c[0]} /></React.Fragment>);
}

/* you: { name, rank }; climb: { rank, seasons, wins, titles } for the ticket; first: her first event of this level;
   groups (Season Finals): the four houses, each a list of { id, name, rank, palette, you } from the best ranked down */
export default function TournamentOpening(props) {
  var tier = Math.max(3, Math.min(6, props.tier)), scr = useScreen(), W = scr.w, H = scr.h;
  var key = (SLAMS[props.arena && props.arena.key] || SLAMS["slam-coop"]).line;
  var _l = useState(function () { return openingLines(LINES[tier], { event: props.eventName, riders: props.size, slam: tier === 5 ? key : null }); }), lines = _l[0];
  var _c = useState(function () { return tier === 3 ? openingCuts() : null; }), cuts = _c[0];
  var groups = useMemo(function () { return (props.groups || []).map(function (g) { return g.map(function (p) { return Object.assign({}, p, { palette: p.palette || paletteFor(p.id, p.rank) }); }); }); }, []);
  var done = useRef(false), born = useRef(Date.now()), onDone = useRef(props.onDone); onDone.current = props.onDone;
  function finish() { if (done.current) return; done.current = true; onDone.current(); }
  /* the menu tune steps aside for the show, exactly as it does for a match (and stays away if a match follows at once) */
  useEffect(function () { enterMatch(); return leaveMatch; }, []);
  /* the clock starts once the pictures and the tune are here (two seconds at most on a slow line) */
  var _rd = useState(false), ready = _rd[0], setReady = _rd[1];
  useEffect(function () {
    var on = true;
    Promise.all([fetchArt(props.arena, tier, [], 2000, openingArt(tier).concat([].concat.apply([], groups).filter(function (p) { return p.palette.art; }).map(function (p) { return portraitSrc(p.palette.art); }))), Promise.race([loadOpening(tier), new Promise(function (ok) { setTimeout(ok, 2000); })])]).then(function () { if (on) setReady(true); });
    function hit(e) { if ((e.code === "Space" || e.key === "Enter" || e.key === "Escape") && !e.repeat) { e.preventDefault(); e.stopPropagation(); if (Date.now() - born.current > 600) finish(); } }
    window.addEventListener("keydown", hit, true);
    return function () { on = false; window.removeEventListener("keydown", hit, true); };
  }, []);
  useEffect(function () { if (!ready) return; startOpening(tier, CLIMAX[tier]); return function () { stopOpening(1.2); }; }, [ready]);
  var beat = useBeats(BEATS[tier], ready, finish), Show = { 3: Five, 4: Masters, 5: Slam, 6: Finals }[tier];
  return createPortal(
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.25 }} onPointerDown={function () { if (Date.now() - born.current > 600) finish(); }}
      style={{ position: "fixed", inset: 0, zIndex: 1002, overflow: "hidden", background: "#080614", touchAction: "manipulation", userSelect: "none", WebkitUserSelect: "none", cursor: "pointer", textAlign: "center", color: "#fffbeb" }}>
      {ready && (<Show on={ready} beat={beat} W={W} H={H} arena={props.arena} name={String(props.eventName || "")} title={String(props.eventName || "").toUpperCase()} size={props.size} you={props.you.name} lines={lines} cuts={cuts} groups={groups} climb={props.climb || { rank: props.you.rank || 1000, seasons: 1 }} first={!!props.first} />)}
      <div style={{ position: "absolute", left: 0, right: 0, bottom: "2.5%", zIndex: 22, fontSize: 12, fontWeight: 800, letterSpacing: 1, color: "rgba(255,251,235,0.75)", textShadow: "0 1px 4px #000" }}>Tap to skip</div>
    </motion.div>,
    document.body
  );
}
