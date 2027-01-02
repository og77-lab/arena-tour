/* ═══ PowerBar ═══ Arena combat: VS intro → best-of-N sets (3 strikes each, higher average wins the set) → outro */

import * as React from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import { playStrike, playClash, playBeep, playHeartbeat, playGallop, playCluck, playClang, playImpact, playWhoosh, playCrowdRoar } from "../sounds";
import { FALL } from "./riderMotion";
import { STRIKES_PER_SET } from "../models/constants";
import { CountUp, vibrate, REDUCED_MOTION, TOUCH } from "./fx";
import MatchIntro from "./MatchIntro";
import MatchOutro from "./MatchOutro";
import SetBreak from "./SetBreak";
import JoustStage from "./JoustStage";
import { PLAYER_PALETTE, PLAYER_LOOK, paletteFor, withKit } from "./Rider";
import { playerArt, rivalArt, arenaName } from "./artSprites";
import { crowdEdge } from "../engine/social";
import { CoachBubble } from "./Coach";
import FinalOutro from "./FinalOutro";
import Icon from "./Icons";
import { HurtName } from "./InjuryMark";
import { conditionOf, softZone } from "../engine/events"
import { kitFx } from "../engine/gear"
import { fatigueFx } from "../engine/fitness";
import { riderBar, speedAt, landScore, npcMiss, dayForm, nerves, abilityRating, gapEdge, goldBase, handsSample, CTR } from "../engine/joust";
import { enterMatch, leaveMatch, startBattle, stopBattle } from "../music";
import StudioOverlay from "./StudioOverlay";
import { NIGHT } from "./introKit";
import { dip } from "./EndStage";
import { BODY, HEAD, C, SHADOW } from "../ui/theme";
import { buildPreMatch, buildPostMatch, decideStudioShow } from "../engine/commentary";
import { roosterName, trait } from "../models/persona";

const { useState, useEffect, useRef } = React;

function orbColor(v) { return v >= 85 ? "#22c55e" : v >= 70 ? "#eab308" : v >= 55 ? "#f97316" : "#ef4444"; }
/* Lighter variants for text on the dark reveal overlay */
function orbColorOnDark(v) { return v >= 85 ? "#4ade80" : v >= 70 ? "#facc15" : v >= 55 ? "#fb923c" : "#f87171"; }
/* Height of the score under the lane. Fixed, and the strike bar sits right below it: nothing here may move the button */
var INFO_H = 161;
var INK_GOLD = "#92400e", INK_RED = "#b91c1c";
/* The label follows where the lance LANDED (0–100), not the bonuses: PERFECT is a true bullseye */
function strikeLabel(v) { return v >= 99 ? "PERFECT!" : v >= 85 ? "GOLD!" : v >= 66 ? "CLOSE" : "MISS"; }
function avg(a) { var s = 0; for (var i = 0; i < a.length; i++) s += a[i]; return a.length ? s / a.length : 0; }
function countWon(sets) { var n = 0; for (var i = 0; i < sets.length; i++) if (sets[i].won) n++; return n; }

/* Final result from the closed sets, or null while the match is still live */
function matchResult(sets, need) {
  var w = countWon(sets), l = sets.length - w;
  if (w < need && l < need) return null;
  var all = { my: [], op: [] };
  sets.forEach(function (s) { all.my = all.my.concat(s.my); all.op = all.op.concat(s.op); });
  return { w: w >= need, setsWon: w, setsLost: l, sets: sets, pa: avg(all.my), oa: avg(all.op), myStrikes: all.my };
}

/* One side of the score under the lane: who, and this set's strikes, each in the colour of its score. The better one of each
   pair has the solid tile. Module-level so its animations don't restart on every render. */
function Fighter(props) {
  var isYou = props.isYou, from = Math.max(0, props.strikes.length - 5); /* a long tie-break shows its last five */
  var strikes = props.strikes.slice(from), other = props.other.slice(from), n = Math.max(3, strikes.length);
  var w = n <= 3 ? 36 : n === 4 ? 29 : 23;
  return (
    <div style={{ flex: 1, minWidth: 0, textAlign: "center" }}>
      <div style={{ fontFamily: HEAD, fontSize: 17, fontWeight: 600, color: C.text, lineHeight: "22px", height: 22, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
        <HurtName inj={props.inj} size={16} align="center">{props.verdict === "won" ? "👑 " : props.verdict === "lost" ? "💫 " : ""}{props.name}</HurtName>
      </div>
      <div style={{ display: "flex", justifyContent: "center", gap: 4, marginTop: 6 }}>
        {Array.from({ length: n }).map(function (_, i) {
          var v = strikes[i], filled = v != null, won = filled && v > other[i], c = filled ? orbColor(v) : "#efe3c4";
          return (
            <div key={from + i} style={{ width: w, height: 34, boxSizing: "border-box", borderRadius: 10, border: (filled ? "2px solid " : "2px dashed ") + c, background: won ? c : filled ? c + "26" : "#fffdf6",
              animation: filled ? "orbPop 0.5s ease" : "none", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: HEAD, fontWeight: 600, fontSize: n <= 3 ? 16 : n === 4 ? 14 : 13, letterSpacing: v >= 100 && n > 3 ? -0.6 : 0, color: C.text }}>
              {filled ? Math.round(v) : ""}
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* Tug-of-war for the current set, and the one line that matters now: what decides the set, who is ahead, or (on its last
   strike) what you need. The bar and the line use the same rounded averages that decide the set. */
function SetRace(props) {
  var n = props.my.length, a = Math.round(avg(props.my)), b = Math.round(avg(props.op)), gap = a - b, ahead = gap >= 0;
  var frac = n ? Math.min(1, Math.abs(gap) / 20) : 0;
  return (
    <div style={{ marginTop: 15 }}>
      <div aria-hidden style={{ position: "relative", height: 10, borderRadius: 5, background: "#f3ead2", overflow: "hidden" }}>
        <motion.div initial={false} animate={{ width: (frac * 50) + "%", left: ahead ? (50 - frac * 50) + "%" : "50%" }} transition={{ type: "spring", stiffness: 180, damping: 20 }}
          style={{ position: "absolute", top: 0, bottom: 0, background: ahead ? "linear-gradient(90deg,#facc15,#f59e0b)" : "linear-gradient(90deg,#ef4444,#f87171)" }} />
        <div style={{ position: "absolute", top: 0, bottom: 0, left: "calc(50% - 1px)", width: 2, background: C.ink, opacity: 0.4 }} />
      </div>
      {/* Fixed-height slot: the STRIKE button must never move mid-match */}
      <div style={{ height: 22, marginTop: 9, fontSize: 15, fontWeight: 800, lineHeight: "22px", textAlign: "center", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", color: props.target ? props.col : n === 0 || gap === 0 ? C.textSoft : ahead ? INK_GOLD : INK_RED }}>
        {props.target || (n === 0 ? "Best average of three strikes takes the set" : "Set average " + a + "–" + b + (gap === 0 ? " · dead even" : n >= STRIKES_PER_SET ? (ahead ? " · your set" : " · her set") : ahead ? " · you lead" : " · she leads"))}
      </div>
    </div>
  );
}

/* Per-strike score panel floating over the top of the lane, so the joust below stays visible */
function StrikeReveal(props) {
  var r = props.reveal;
  var gap = r.you - r.opp;
  return (
    <motion.div
      initial={{ opacity: 0, y: -8 }} animate={{ opacity: r.leaving ? 0 : 1, y: 0 }} transition={{ duration: 0.15 }}
      style={{ position: "absolute", top: 8, left: "50%", marginLeft: -145, width: 290, zIndex: 30, borderRadius: 12, background: "rgba(15,23,42,0.9)", boxShadow: "0 6px 18px rgba(0,0,0,0.3)", display: "flex", alignItems: "center", justifyContent: "space-between", padding: "5px 14px", boxSizing: "border-box", pointerEvents: "none" }}>
      <motion.div animate={r.stamped ? (r.youWon ? { scale: 1.2 } : { scale: 0.85, opacity: 0.5 }) : { scale: 1 }} transition={{ type: "spring", stiffness: 500, damping: 15 }}
        style={{ fontFamily: HEAD, fontSize: 34, fontWeight: 700, color: "#facc15", textShadow: "0 0 14px rgba(250,204,21,0.6)", animation: r.stamped && r.youWon && r.you >= 85 ? "scoreGlow 0.9s ease-in-out 2" : "none", width: 56, textAlign: "left", lineHeight: 1.05 }}>
        <CountUp to={r.you} duration={360} tick={true} />
      </motion.div>
      <div style={{ textAlign: "center", flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: 13, color: "#cbd5e1", fontWeight: 800, whiteSpace: "nowrap" }}>Set {r.set} · strike {r.strike}</div>
        <div style={{ height: 22, display: "flex", alignItems: "center", justifyContent: "center" }}>
          {r.stamped ? (
            <motion.div initial={{ scale: 2.4, opacity: 0, rotate: -14 }} animate={{ scale: 1, opacity: 1, rotate: -5 }} transition={{ type: "spring", stiffness: 520, damping: 16 }}
              style={{ padding: "0 8px", border: "2px solid " + (r.tie ? "#e2e8f0" : r.youWon ? "#facc15" : "#f87171"), color: r.tie ? "#e2e8f0" : r.youWon ? "#facc15" : "#f87171", fontFamily: HEAD, fontSize: 17, fontWeight: 600, letterSpacing: 1, borderRadius: 6, lineHeight: "19px" }}>
              {r.tie ? "TIE" : gap >= 0 ? "+" + gap : "−" + Math.abs(gap)}
            </motion.div>
          ) : (
            <span style={{ fontFamily: HEAD, fontSize: 17, fontWeight: 600, letterSpacing: 1, color: orbColorOnDark(r.you) }}>{r.label}</span>
          )}
        </div>
      </div>
      <motion.div animate={r.stamped ? (r.youWon ? { scale: 0.85, opacity: 0.5 } : { scale: 1.2 }) : { scale: 1 }} transition={{ type: "spring", stiffness: 500, damping: 15 }}
        style={{ fontFamily: HEAD, fontSize: 34, fontWeight: 700, color: "#f87171", textShadow: "0 0 14px rgba(239,68,68,0.5)", width: 56, textAlign: "right", lineHeight: 1.05 }}>
        <CountUp to={r.opp} duration={360} />
      </motion.div>
      {/* Where your score came from: the landing spot, then Aim (extra points) on top */}
      {r.why && (
        <div style={{ position: "absolute", left: 0, right: 0, top: "100%", marginTop: 3, display: "flex", justifyContent: "center" }}>
          <span style={{ fontSize: 13, fontWeight: 800, color: "#e2e8f0", background: "rgba(15,23,42,0.9)", borderRadius: 9, padding: "3px 10px", whiteSpace: "nowrap" }}>
            <span style={{ color: r.why.kind === "Gold" ? "#facc15" : r.why.kind === "Floor" ? "#c4b5fd" : "#fb923c" }}>
              {r.why.kind === "Gold" ? "In the gold" : r.why.kind === "Floor" ? "Floor (Stubbornness)" : "Outside the gold"} {r.why.base}
            </span>
            {r.why.aim !== 0 && (<span style={{ color: r.why.aim > 0 ? "#4ade80" : "#f87171" }}> {r.why.aim > 0 ? "+" : "−"} {Math.abs(r.why.aim)} Extra</span>)}
            {r.why.tired ? (<span style={{ color: "#f87171" }}> − {Math.abs(r.why.tired)} Tired</span>) : null}
            {r.why.hurt ? (<span style={{ color: "#f87171" }}> − {Math.abs(r.why.hurt)} Injury</span>) : null}
            {r.why.gear ? (<span style={{ color: r.why.gear > 0 ? "#4ade80" : "#f87171" }}> {r.why.gear > 0 ? "+" : "−"} {Math.abs(r.why.gear)} Gear</span>) : null}
            <span style={{ color: "#94a3b8" }}> = {r.you}</span>
          </span>
        </div>
      )}
    </motion.div>
  );
}

/* Big "Set 2" over the lane for a beat before the marker starts. Dark from its first frame: the set break fades off it. */
function SetIntroCard(props) {
  return (
    <motion.div exit={{ opacity: 0 }} transition={{ duration: REDUCED_MOTION ? 0 : 0.2 }}
      style={{ position: "absolute", inset: 0, zIndex: 30, background: "radial-gradient(ellipse at center,rgba(7,11,20,0.82),rgba(7,11,20,0.6))", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", pointerEvents: "none", fontFamily: HEAD, fontWeight: 700 }}>
      <motion.div initial={{ scale: 2, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: "spring", stiffness: 480, damping: 20, delay: 0.1 }}
        style={{ fontSize: 58, lineHeight: 1, color: "#fff", textShadow: "0 4px 0 #92400e, 0 0 24px rgba(250,204,21,0.8)" }}>Set {props.setNum}</motion.div>
      {props.tag && (
        <motion.div initial={{ y: 10, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.25 }} style={{ marginTop: 8, fontSize: 21, fontWeight: 600, color: props.tagColor }}>{props.tag}</motion.div>
      )}
    </motion.div>
  );
}

/* A label on the picture */
var CHIP = { display: "inline-flex", alignItems: "center", gap: 6, background: "rgba(28,25,23,0.86)", color: "#fff", fontSize: 13.5, fontWeight: 800, lineHeight: "18px", padding: "4px 11px", borderRadius: 999, whiteSpace: "nowrap" };

export default function PowerBar(props) {
  var bestOf = props.bestOf || 3;
  var need = Math.ceil(bestOf / 2);
  var init = props.initialProgress || { sets: [], my: [], op: [] };
  var initRes = matchResult(init.sets, need);

  /* Studio pre-match + post-match booth reads: default ON for Tour 250 and up (tier ≥ 2) — the lower tiers
     (Futures, Challenger) are too quick-fire for a broadcast overlay. localStorage.studioDev = "1" forces the
     booth on at every tier for development testing. Settings toggle disables everywhere. */
  var studioDevOverride = (function () {
    try {
      if (typeof location !== "undefined" && location.search && location.search.indexOf("studiodev=1") !== -1) { localStorage.setItem("studioDev", "1"); return true; }
      if (typeof location !== "undefined" && location.search && location.search.indexOf("studiodev=0") !== -1) { localStorage.setItem("studioDev", "0"); return false; }
      return localStorage.getItem("studioDev") === "1";
    } catch (e) { return false; }
  })();
  /* Studio decision is computed once per mount from the match context. Pre/post/short are all derived
     together — the Settings level + match tier + round + upset/rival signals decide which segments fire. */
  var studioPlan = decideStudioShow({
    tierIdx: props.tier, roundLabel: props.roundLabel, isFinal: !!props.isFinal,
    playerRank: props.myRank, oppRank: props.oppRank,
    h2hWins: (props.h2h && props.h2h.w) || 0, h2hLosses: (props.h2h && props.h2h.l) || 0
  }, studioDevOverride);
  var fresh = !initRes && (init.sets || []).length === 0 && (init.my || []).length === 0;
  var _p = useState(initRes ? "done" : (fresh && studioPlan.pre ? "studio" : "intro")), ph = _p[0], setPh = _p[1];
  var _postDone = useState(false), postStudioDone = _postDone[0], setPostStudioDone = _postDone[1];
  var _sets = useState(init.sets), sets = _sets[0], setSets = _sets[1];
  var _my = useState(init.my), myH = _my[0], setMyH = _my[1];
  var _op = useState(init.op), opH = _op[0], setOpH = _op[1];
  var _marks = useState([]), marks = _marks[0], setMarks = _marks[1];
  var _res = useState(initRes), res = _res[0], setRes = _res[1];
  var _fx = useState(null), fx = _fx[0], setFx = _fx[1];
  var _tieAlert = useState(null), tieAlert = _tieAlert[0], setTieAlert = _tieAlert[1];
  var _reveal = useState(null), reveal = _reveal[0], setReveal = _reveal[1];
  var _joust = useState(null), joust = _joust[0], setJoust = _joust[1];
  var _cont = useState(0), cont = _cont[0], setCont = _cont[1];
  var raf = useRef(null);
  var cursorRef = useRef(null);
  var posRef = useRef(0);
  var busy = useRef(false);
  var doneAt = useRef(initRes ? Date.now() - 2000 : 0);
  var finished = useRef(false);
  /* For the achievements: gold-zone strikes this match, and sets where all three strikes were gold */
  var goldRef = useRef({ total: 0, set: 0, flawless: 0 });
  /* Menu music steps aside while a match is on screen */
  useEffect(function () { enterMatch(); return leaveMatch; }, []);
  var tr = props.tr || {}, otr = props.otr || {};
  /* The lane conditions (mud, wind, heat, village green) bend the bar for both riders, and make one stat count more (or all of them less) */
  var COND = conditionOf(props.cond), CW = COND.w || {};
  /* Your lance and saddle bend your own bar only (never hers) */
  var KIT = kitFx(props.gear, props.cond);
  /* Tiredness (granny: zone and misses; rooster: bar speed), yours and hers */
  var FT = fatigueFx(props.fit || { g: 100, r: 100 }), OFT = fatigueFx(props.oppFit || { g: 100, r: 100 });
  /* Her kit bends her own strikes, exactly as yours bends yours */
  var OKIT = kitFx(props.oppGear, props.cond);
  /* Each rider's own bar, from her own abilities only (engine/joust): yours from your levels, hers from hers. */
  /* The gap in ability (talent + training; yours from your measured hands) tilts the gold a little toward the stronger */
  var myRating = abilityRating(tr, props.myTalent || 50), herRating = abilityRating(otr, props.oppSkill || 50);
  var myEdge = gapEdge(myRating, herRating, countWon(sets)), herEdge = gapEdge(herRating, myRating, sets.length - countWon(sets));
  var myNerves = myEdge < 0 ? -myEdge : 0, herNerves = herEdge < 0 ? -herEdge : 0;
  var MYBAR = riderBar({ tr: tr, diff: props.diff, cond: props.cond, kit: props.gear, fit: props.fit, nerves: -myEdge });
  var OBAR = riderBar({ tr: otr, diff: props.diff, cond: props.cond, kit: props.oppGear, fit: props.oppFit, nerves: -herEdge });
  var ctr = CTR, swBase = MYBAR.zone, fb = MYBAR.lvAim;
  var accel = MYBAR.accel, minSc = MYBAR.floor;
  /* Bar resets every set, but each new set starts a little faster (fatigue — Stamina (less speed-up) softens it) */
  function speedFor(setIdx, strikeIdx) { return speedAt(MYBAR, setIdx, strikeIdx); }
  var spd = useRef(speedFor(init.sets.length, init.my.length));
  var dir = useRef(1);
  /* Her form for this match: a small, steady lift or dip (see her strike below) */
  var oForm = useRef(null); if (oForm.current == null) oForm.current = dayForm();
  var handsRef = useRef([]);

  var setsWon = countWon(sets), setsLost = sets.length - setsWon;
  var setNum = sets.length + 1;
  var cnt = myH.length;
  var deciding = setsWon === need - 1 && setsLost === need - 1;
  /* Crowd roar: on the last strike of a set with the match on the line, a fan favourite gets a wider gold zone */
  var onTheLine = cnt >= STRIKES_PER_SET - 1 && (setsWon === need - 1 || setsLost === need - 1);
  /* The stands back the rider they love more — a steady edge, doubled with the match on the line */
  var CROWD = crowdEdge(props.fans || 0, props.oppFans != null ? props.oppFans : 0);
  var roar = onTheLine ? CROWD.me : 0;
  var sw = swBase + CROWD.me + roar;

  var youName = props.playerName || "YOU";
  var oppName = props.oppName || "OPPONENT";
  var youEmoji = props.playerEmoji || "⚔️";
  var oppEmoji = props.oppEmoji || "👤";
  var tierColor = props.tierColor || "#f59e0b";
  /* Both riders carry this week's kit into every scene: the walk-out, the lanes, the podium */
  /* a palette carries the injuries too, so the dressings show wherever the two are drawn: the opening, the lanes, the ending */
  var hurtOf = props.scout || {}, youPal = Object.assign({}, withKit(PLAYER_PALETTE, props.gear), { inj: hurtOf.myInj });
  var foePal = Object.assign({}, withKit(paletteFor(props.oppId, props.oppRank), props.oppGear), { inj: hurtOf.inj });

  /* Scoring, the same for both riders: where the lance lands on the bar decides the score.
     Inside the gold zone: 100 on the centre line, sliding to 85 at the zone's edge.
     Just outside it drops sharply to 70, and keeps falling the further out you are, down to the floor. */
  function strikeScore(d, half, floor) {
    var s = d <= half ? goldBase(d / half) : Math.max(floor, 70 - (d - half) * MYBAR.slope); /* same precision curve as hers */
    return s + (Math.random() * 2 - 1);
  }
  function gauss() { var u = 0, v = 0; while (!u) u = Math.random(); while (!v) v = Math.random(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); }

  /* Cursor is driven straight on the DOM node so the arena doesn't re-render 60×/s.
     Speed is normalised to 60fps units so 120Hz screens don't get a faster bar. */
  useEffect(function () {
    if (ph !== "go") return;
    var last = performance.now();
    function tick(now) {
      var dt = Math.min(50, now - last) / (1000 / 60); last = now;
      var n = posRef.current + dir.current * spd.current * dt;
      if (n >= 100) { n = Math.max(0, 200 - n); dir.current = -1; }
      if (n <= 0) { n = Math.min(100, -n); dir.current = 1; }
      posRef.current = n;
      if (cursorRef.current) cursorRef.current.style.left = "calc(" + n + "% - 5px)";
      raf.current = requestAnimationFrame(tick);
    }
    raf.current = requestAnimationFrame(tick);
    return function () { if (raf.current) cancelAnimationFrame(raf.current); };
  }, [ph]);

  /* Timeline per strike: 0ms freeze + roll-up · 400ms clash/stamp · 1000ms orbs+momentum update · 1450ms next strike / set break / outro */
  function doStrike() {
    if (ph !== "go" || busy.current) return;
    busy.current = true;
    if (raf.current) cancelAnimationFrame(raf.current);
    var pos = posRef.current;
    var d = Math.abs(pos - ctr), inZ = d <= sw / 2;
    var base = strikeScore(d, sw / 2, minSc);
    var gearPts = KIT.aim + (inZ ? KIT.gold : KIT.miss), tiredPts = inZ ? 0 : FT.miss, hurtPts = MYBAR.hurtAim + (inZ ? 0 : MYBAR.hurtMiss);
    base = Math.max(0, Math.min(100, base));                 /* the landing is 0–100; the bonuses go on top, no ceiling */
    var sc = Math.round(Math.max(0, base + fb + gearPts + tiredPts + hurtPts));
    /* How the score was built, shown under it: where it landed + Aim (extra points) + gear − tiredness */
    var aimShown = Math.round(fb), gearShown = Math.round(gearPts), tiredShown = Math.round(tiredPts), hurtShown = Math.round(hurtPts), capped = false;
    var why = { kind: inZ ? "Gold" : base <= minSc + 1.01 ? "Floor" : "Outside", aim: aimShown, gear: gearShown, tired: tiredShown, hurt: hurtShown, capped: capped, base: false ? Math.round(base) : Math.round(sc) - aimShown - gearShown - tiredShown - hurtShown };
    /* Her strike: her own bar (her levels, kit, tiredness, nerves), the stands, and her hands — her talent's wobble
       at her bar's speed, with her form for the day. Same rules as yours, from her own abilities (engine/joust). */
    var oSw = OBAR.zone + CROWD.her * (onTheLine ? 2 : 1);
    var oSpd = speedAt(OBAR, sets.length, myH.length);
    var oPos = Math.max(0, Math.min(100, ctr + npcMiss(props.oppSkill || 50, oForm.current, oSpd)));
    var oD = Math.abs(oPos - ctr), oIn = oD <= oSw / 2;
    var osc = Math.round(landScore(oD, Object.assign({}, OBAR, { zone: oSw }), Math.random() * 2 - 1).total);
    /* your hands, measured from this strike (shown in your profile) */
    handsRef.current.push(Math.round(handsSample(d, spd.current) * 100) / 100);
    var youWon = sc > osc, tie = sc === osc;
    var id = Date.now() + Math.random();
    var nm = myH.concat([sc]), no = opH.concat([osc]);
    /* A set is decided on the averages as the screen shows them (rounded): level averages — 83–83 — go to tie-break strikes */
    var sumMy = nm.reduce(function (a, b) { return a + b; }, 0), sumOp = no.reduce(function (a, b) { return a + b; }, 0);
    var avMy = Math.round(sumMy / nm.length), avOp = Math.round(sumOp / no.length);
    var setDone = nm.length >= STRIKES_PER_SET && avMy !== avOp;
    var goesToTieBreak = nm.length >= STRIKES_PER_SET && avMy === avOp;
    var g = goldRef.current;
    if (inZ) { g.total++; g.set++; }
    if (setDone) { if (g.set >= STRIKES_PER_SET && avMy > avOp) g.flawless++; g.set = 0; }
    var newSets = setDone ? sets.concat([{ my: nm, op: no, won: avMy > avOp }]) : sets;
    var result = setDone ? matchResult(newSets, need) : null;

    /* Persist before any animation so a reload can't undo this strike */
    if (props.onProgress) props.onProgress(setDone ? { sets: newSets, my: [], op: [] } : { sets: sets, my: nm, op: no });

    /* Joust: both riders charge (0ms), lances meet at the clash (400ms), riders trot back (850ms), lane clears (1400ms).
       On the match-deciding strike the clash follows the match result, not this strike: the match loser is unseated
       (850ms), flies in slow motion, hits the dirt (FALL.land after the clash), and the moment holds before the outro. A hard
       hit holds a little longer (980ms) before they trot back; the lane clears and the next strike opens on the same beat. */
    var hardHit = Math.abs(sc - osc) >= 12 || (youWon && base >= 99), thud = 400 + FALL.land * 1000;
    var big = Math.max(sc, osc) >= 85 || Math.abs(sc - osc) >= 15;
    var word = tie ? "DEADLOCK!" : youWon
      ? (sc >= 85 ? "BONK!" : big ? "WHAM!" : "TAP!")
      : (sc < 60 ? "WHIFF!" : big ? "OOF!" : "BLOCKED!");
    if (tie) big = false;
    var joustWon = youWon;
    if (result) { joustWon = result.w; big = true; word = result.w ? "KNOCKOUT!" : "UNSEATED!"; }
    function joustPhase(phase) { setJoust(function (j) { return j && j.id === id ? Object.assign({}, j, { phase: phase }) : j; }); }

    setPh("hitstop");
    setMarks(marks.concat([{ pos: pos, sc: sc, opos: oPos }]));
    setReveal({ id: id, you: sc, opp: osc, youWon: youWon, tie: tie, label: strikeLabel(Math.round(base)), set: setNum, strike: nm.length, stamped: false, why: why });
    var perfect = !result && youWon && base >= 99;
    if (perfect) word = "PERFECT!";
    /* a set that ends here (not the match) leaves its loser dizzy on the stage */
    setJoust({ id: id, phase: "charge", youWon: joustWon, big: big, word: word, perfect: perfect, gap: Math.abs(sc - osc), final: !!result, setLoss: setDone && !result ? (avMy > avOp ? "foe" : "you") : null });
    playStrike(sc);
    playGallop();
    vibrate(12);

    setTimeout(function () {
      setReveal(function (r) { return r && r.id === id ? Object.assign({}, r, { stamped: true }) : r; });
      setFx({ id: id, kind: tie ? "hit" : youWon ? (sc >= 85 ? "crit" : "hit") : "miss", youWon: youWon });
      joustPhase("impact");
      playClash(youWon || tie);
      playCluck();
      if (big) playClang();
      vibrate(youWon ? (sc >= 85 ? [20, 30, 50] : 30) : [50, 30, 50]);
    }, 400);
    if (result) {
      setTimeout(function () { joustPhase("finale"); playCluck(); }, 850);
      setTimeout(function () { playImpact(true); vibrate([80, 40, 120]); if (result.w) playCrowdRoar(); }, thud);
      setTimeout(playWhoosh, 620);
    } else {
      setTimeout(function () { joustPhase("return"); }, hardHit ? 980 : 850);
      setTimeout(function () { setJoust(function (j) { return j && j.id === id ? null : j; }); }, 1400);
    }
    setTimeout(function () {
      setFx(function (f) { return f && f.id === id ? null : f; });
      setReveal(function (r) { return r && r.id === id ? Object.assign({}, r, { leaving: true }) : r; });
    }, 850);
    setTimeout(function () { setReveal(null); setMyH(nm); setOpH(no); }, 1000);

    if (result) {
      setTimeout(function () { setSets(newSets); }, thud - 200);
      setTimeout(function () { setRes(result); setPh("done"); doneAt.current = Date.now(); }, thud + 1500);
      return;
    }
    setTimeout(function () {
      if (setDone) {
        setSets(newSets); setPh("setbreak");
      } else if (goesToTieBreak) {
        setTieAlert(id); playHeartbeat(); vibrate([30, 60, 30]);
        setTimeout(function () { setTieAlert(null); spd.current += accel; posRef.current = 0; dir.current = 1; busy.current = false; setPh("go"); }, 1300);
      } else {
        spd.current += accel;
        posRef.current = 0; dir.current = 1; busy.current = false; setPh("go");
      }
    }, setDone ? 2400 : 1500); /* a lost set holds a beat longer, so the loser's dizzy spell shows */
  }

  var setIntroLock = useRef(false);
  function startNextSet() {
    if (ph !== "setbreak" || setIntroLock.current) return;
    setIntroLock.current = true;
    setMyH([]); setOpH([]); setMarks([]);
    spd.current = speedFor(sets.length, 0);
    setPh("setintro");
    playBeep();
    if (countWon(sets) === need - 1 || sets.length - countWon(sets) === need - 1) setTimeout(playHeartbeat, 200);
    setTimeout(function () { posRef.current = 0; dir.current = 1; busy.current = false; setIntroLock.current = false; setPh("go"); }, 1100);
  }

  /* Only from an ending that is up with its button showing (Space also skips the commentators, and must not skip the result) */
  var endReady = useRef(false);
  function finish() {
    if (!res || finished.current || !endReady.current || Date.now() - doneAt.current < 1200) return;
    finished.current = true;
    dip(function () { props.onDone(res.w, res.pa, res.oa, res.setsWon + "-" + res.setsLost, res.sets.map(function (s) { return s.won ? "W" : "L"; }).join(""), { gold: goldRef.current.total, flawless: goldRef.current.flawless, hands: handsRef.current.slice(), sets: res.sets.map(function (s) { return [Math.round(avg(s.my)), Math.round(avg(s.op))]; }) }); });
  }

  /* Space / Enter drives every phase */
  var actRef = useRef(null);
  actRef.current = function () {
    if (ph === "go") doStrike();
    else if (ph === "setbreak") setCont(function (c) { return c + 1; });
    else if (ph === "done") finish();
  };
  useEffect(function () {
    function onKey(e) {
      if (e.repeat || (e.code !== "Space" && e.key !== "Enter")) return;
      var t = e.target;
      if (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA")) return;
      e.preventDefault();
      actRef.current();
    }
    window.addEventListener("keydown", onKey);
    return function () { window.removeEventListener("keydown", onKey); };
  }, []);

  var sl = ctr - sw / 2;
  var lastMark = marks[marks.length - 1];
  var isDone = ph === "done" && res;
  /* Battle music: on once the opening animation is over, off when the match is decided (the outro has its own fanfare) */
  useEffect(function () {
    if (ph === "done") stopBattle();
    else if (ph !== "intro" && ph !== "studio") startBattle();
  }, [ph]);

  var story = null;
  if (res) {
    var misses = res.myStrikes.filter(function (s) { return s < 60; }).length;
    var perfects = res.myStrikes.filter(function (s) { return s >= 85; }).length;
    var score = res.setsWon + "-" + res.setsLost;
    if (res.w) {
      if (res.setsLost === 0) story = "Clean sweep, " + score + (perfects >= 3 ? " — " + perfects + " perfect strikes." : ". Never gave them a set.");
      else if (!res.sets[0].won) story = "What a comeback! Dropped the first set and still won " + score + ".";
      else if (res.setsLost === need - 1) story = "Survived a deciding-set thriller, " + score + ".";
      else story = "Won " + score + ". Steady timing paid off.";
    } else {
      if (misses >= 3) story = misses + " weak strikes cost you. Aim for the gold zone.";
      else if (res.sets[0].won) story = "Took the first set but couldn't close it out.";
      else if (res.setsWon === need - 1) story = "Lost a deciding set — that close.";
      else story = "Lost " + score + ". Train up and come back stronger.";
    }
  }

  /* Banner for strike 3 of a set */
  var tieBreaking = cnt >= STRIKES_PER_SET;
  var finalStrike = cnt >= STRIKES_PER_SET - 1 && ph === "go";
  var banner = null;
  if (finalStrike) {
    var gapSoFar = 0; for (var gi = 0; gi < cnt; gi++) gapSoFar += myH[gi] - opH[gi];
    var target = gapSoFar >= 0
      ? "Protect your " + Math.round(gapSoFar) + "-pt lead"
      : -gapSoFar > 60 ? "Set is out of reach — finish strong"
      : "Outscore them by " + Math.ceil(-gapSoFar) + "+ to take the set";
    if (tieBreaking) banner = { tag: "⚠ Tie-break " + (cnt - STRIKES_PER_SET + 1), col: INK_RED, target: "Outscore her on this strike to take the set" };
    else if (deciding) banner = { tag: "🔥 All on the line", col: INK_RED, target: target };
    else if (setsWon === need - 1) banner = { tag: "⚡ Last strike for the match", col: INK_GOLD, target: target };
    else if (setsLost === need - 1) banner = { tag: "⚠ Save the match", col: INK_RED, target: target };
    else banner = { tag: "⚠ Last strike of the set", col: INK_RED, target: target };
  }

  var setTag = null, setTagColor = "#fde68a";
  if (deciding) { setTag = "Deciding set"; setTagColor = "#f87171"; }
  else if (setsWon === need - 1) { setTag = "Set for the match"; setTagColor = "#facc15"; }
  else if (setsLost === need - 1) { setTag = "On the brink"; setTagColor = "#f87171"; }

  /* First joust: the coach talks you through the first set (shown over the arena, so nothing moves) */
  var coachText = null;
  if (props.coach && ph === "go") {
    var struck = sets.length * STRIKES_PER_SET + cnt;
    if (struck === 0) coachText = "Watch the blue marker below. Tap STRIKE when it's inside the GOLD zone!";
    else if (struck === 1) coachText = "Gold scores 85+. A miss still scores — just less. Two more strikes this set.";
    else if (struck === 2) coachText = "Last strike of the set: the set goes to whoever has the higher AVERAGE of the three.";
    else if (sets.length === 1 && cnt === 0) coachText = "Win " + need + " sets to take the match. The bar speeds up as it goes on — keep your eye on it.";
  }

  var shake = REDUCED_MOTION || !fx ? "none" : fx.kind === "crit" ? "arenaShakeHard 0.4s ease" : "arenaShake 0.35s ease";
  var redAlert = deciding || !!banner;
  var lastSet = sets[sets.length - 1];

  /* What the booth knows about this match (engine/commentary). Each broadcast is written once and kept: building it
     again on a re-render would change the words mid-sentence and use up jokes nobody heard. */
  var preShow = useRef(null), postShow = useRef(null);
  function boothCtx() {
    var h = props.h2h || {}, og = props.oppGear || {}, mg = props.gear || {};
    return {
      eventKey: props.eventKey || props.tierName, tierName: props.tierName, tierIdx: props.tier || 0, roundLabel: props.roundLabel, isFinal: !!props.isFinal, condKey: props.cond,
      playerName: props.playerName, playerRank: props.myRank, playerTr: tr, playerFit: props.fit, playerCareer: props.playerCareer, playerSeasons: props.playerSeasons,
      playerLook: playerArt(PLAYER_LOOK), playerRooster: props.playerRooster, playerLance: mg.lance, playerSaddle: mg.saddle, playerHurt: !!props.hurt, fans: props.fans,
      oppName: props.oppName, oppRank: props.oppRank, oppTr: otr, oppFit: props.oppFit, oppCareer: props.oppCareer, oppSeasons: props.oppSeasons,
      oppLook: rivalArt(props.oppId).replace("rival-", ""), oppRooster: roosterName(props.oppId), oppTrait: trait(props.oppId), oppLance: og.lance, oppSaddle: og.saddle,
      h2hWins: h.w || 0, h2hLosses: h.l || 0, lastWon: h.last, rival: !!(props.scout && props.scout.rival), road: props.road
    };
  }
  /* Post-match studio: after done, before the MatchOutro. */
  var showPostStudio = studioPlan.post && ph === "done" && res && !postStudioDone;
  if (ph === "studio" && !preShow.current) preShow.current = buildPreMatch(boothCtx());
  if (showPostStudio && !postShow.current) postShow.current = buildPostMatch(Object.assign(boothCtx(), { over: !!props.isFinal || (!res.w && props.eliminated !== false) }), res, studioPlan.short);
  var ground = arenaName(props.tier, props.cond, props.eventName || props.tierName);
  /* once the last set is in, the chip gives the result instead of a set that will never be ridden */
  var over = setsWon >= need || setsLost >= need;
  var status = banner ? banner.tag : over ? (setsWon >= need ? "Match won" : "Match lost") : (deciding ? "Deciding set" : "Set " + setNum) + " · strike " + Math.min(cnt + 1, STRIKES_PER_SET) + " of " + STRIKES_PER_SET;
  var aside = over ? null : banner ? (roar && ph === "go" ? "📣 Crowd roars" : null) : myNerves ? "😰 Your nerves −" + myNerves + "%" : herNerves ? "😰 Her nerves −" + herNerves + "%" : null;
  var boothMatch = { event: props.tierName, round: props.roundLabel, you: props.playerName, foe: props.oppName };

  return (
    <div style={{ position: "relative", padding: "4px 0" }}>
      {ph === "studio" && (
        <StudioOverlay phase="pre" match={boothMatch} onDone={function () { setPh("intro"); }} commentary={preShow.current} />
      )}
      {showPostStudio && (
        <StudioOverlay phase="post" match={Object.assign({ score: res.setsWon + "–" + res.setsLost }, boothMatch)} mood={props.isFinal && res.w ? "triumph" : !res.w && props.eliminated !== false ? "mournful" : null}
          onDone={function () { setPostStudioDone(true); }} commentary={postShow.current} />
      )}
      {ph === "intro" && (
        <MatchIntro
          you={{ name: youName, emoji: youEmoji, sub: props.youSub, palette: youPal }}
          foe={{ name: oppName, emoji: oppEmoji, sub: props.foeSub, palette: foePal }}
          roundLabel={props.roundLabel} tierName={props.tierName} tierColor={tierColor}
          bestOf={bestOf} resumeSet={sets.length > 0 || myH.length > 0 ? setNum : null} scout={props.scout} isFinal={!!props.isFinal} isSlam={props.tier >= 5} isMasters={props.tier === 4} tier={props.tier} road={props.road} oppId={props.oppId} oppRank={props.oppRank}
          rooster={props.playerRooster} crowd={props.crowd} arena={ground}
          onDone={function () { setPh(sets.length > 0 && myH.length === 0 ? "setintro" : "go"); if (sets.length > 0 && myH.length === 0) setTimeout(function () { setPh("go"); }, 1100); }} />
      )}
      <AnimatePresence>
        {ph === "setbreak" && lastSet && (
          <SetBreak key={"break-" + sets.length} set={lastSet} setNum={sets.length} need={need} setsWon={setsWon} setsLost={setsLost}
            youName={youName} foeName={oppName} eliminated={props.eliminated !== false} arena={ground} tier={props.tier} crowd={props.crowd}
            continueSignal={cont} onContinue={startNextSet} />
        )}
      </AnimatePresence>
      {/* The match is over: the board goes dark and stays dark under everything that follows, so it can't flash between them */}
      {isDone && createPortal(<motion.div aria-hidden initial={{ opacity: initRes ? 1 : 0 }} animate={{ opacity: 1 }} transition={{ duration: REDUCED_MOTION ? 0 : 0.3 }} style={{ position: "fixed", inset: 0, zIndex: 999, background: NIGHT }} />, document.body)}
      {isDone && !showPostStudio && (props.isFinal ? (
        <FinalOutro won={res.w} tierName={props.tierName} youPalette={youPal} foePalette={foePal} foeName={oppName} arena={ground} tier={props.tier} crowd={props.crowd}
          pts={props.titleStakes ? props.titleStakes.pts : null} money={props.titleStakes ? props.titleStakes.money : null}
          pa={res.pa} oa={res.oa} sets={res.sets} setsWon={res.setsWon} setsLost={res.setsLost} story={story}
          onReady={function () { endReady.current = true; }} onContinue={finish} />
      ) : (
        <MatchOutro
          won={res.w} eliminated={!res.w && props.eliminated !== false}
          pa={res.pa} oa={res.oa} sets={res.sets} setsWon={res.setsWon} setsLost={res.setsLost}
          foeName={oppName} roundLabel={props.roundLabel} nextLabel={props.nextLabel} tierName={props.tierName}
          stakes={props.stakes} story={story} tier={props.tier} youPalette={youPal} foePalette={foePal} arena={ground} crowd={props.crowd}
          onReady={function () { endReady.current = true; }} onContinue={finish} />
      ))}

      <div
        onPointerDown={function (e) { if (ph === "go") { e.preventDefault(); doStrike(); } }}
        style={{
          position: "relative", background: deciding ? "#fff5f5" : "#ffffff", borderRadius: 18, fontFamily: BODY, overflow: "hidden",
          boxShadow: "0 0 0 1px rgba(63,42,29,0.06), " + SHADOW, outline: redAlert ? "2.5px solid rgba(239,68,68,0.75)" : "none",
          animation: shake !== "none" ? shake : (deciding && !REDUCED_MOTION ? "auraFoe 1.6s ease infinite" : "none"),
          cursor: ph === "go" ? "crosshair" : "default",
          touchAction: "manipulation", userSelect: "none", WebkitUserSelect: "none"
        }}>
        <div style={{ position: "relative" }}>
          <JoustStage tier={props.tier} cond={props.cond} youArt={playerArt(PLAYER_LOOK)} foeArt={rivalArt(props.oppId)} arenaArt={ground} crowd={props.crowd == null ? 1 : props.crowd} youKit={props.gear || null} foeKit={props.oppGear || null} you={youPal} foe={foePal} action={joust} verdict={isDone ? (res.w ? "won" : "lost") : null} tierColor={tierColor} />
          {/* on the picture, and out of the way while a strike's score is up */}
          <div style={{ position: "absolute", left: 9, right: 9, top: 9, zIndex: 20, display: "flex", justifyContent: "space-between", gap: 6, pointerEvents: "none", opacity: reveal && !reveal.leaving ? 0 : 1, transition: "opacity 0.15s" }}>
            <span style={Object.assign({}, CHIP, banner ? { background: banner.col, animation: REDUCED_MOTION ? "none" : "pulse 1s ease infinite" } : null)}>
              {!banner && (<span aria-hidden style={{ width: 8, height: 8, borderRadius: "50%", background: tierColor }} />)}{status}
            </span>
            {aside && (<span style={CHIP}>{aside}</span>)}
          </div>
          <AnimatePresence>{ph === "setintro" && (<SetIntroCard key="setintro" setNum={setNum} tag={setTag} tagColor={setTagColor} />)}</AnimatePresence>
        </div>

        <div style={{ height: INFO_H, boxSizing: "border-box", padding: "17px 14px 0" }}>
          <div style={{ display: "flex", alignItems: "flex-start", gap: 6 }}>
            <Fighter isYou={true} name={youName} inj={hurtOf.myInj} strikes={myH} other={opH} verdict={isDone ? (res.w ? "won" : "lost") : null} />
            <div style={{ textAlign: "center", width: 84, flexShrink: 0 }}>
              <div style={{ fontFamily: HEAD, fontSize: 40, fontWeight: 700, lineHeight: "42px", color: INK_GOLD, whiteSpace: "nowrap" }}>{setsWon}<span style={{ color: "#c9b68c", margin: "0 5px", fontSize: 28, verticalAlign: 4 }}>–</span><span style={{ color: "#334155" }}>{setsLost}</span></div>
              <div style={{ fontSize: 14, fontWeight: 800, color: C.textSoft, lineHeight: "18px" }}>sets</div>
            </div>
            <Fighter isYou={false} name={oppName} inj={hurtOf.inj} strikes={opH} other={myH} verdict={isDone ? (res.w ? "lost" : "won") : null} />
          </div>
          <SetRace my={myH} op={opH} target={banner ? banner.target : null} col={banner ? banner.col : null} />
        </div>

        <CoachBubble text={coachText} />
        {reveal && (<StrikeReveal key={reveal.id} reveal={reveal} />)}
        {/* TIE-BREAK alert: the set is level after three strikes, so one more each until someone pulls ahead */}
        {tieAlert && (
          <motion.div key={"tb-" + tieAlert} initial={{ scale: 2.4, opacity: 0, rotate: -8 }} animate={{ scale: 1, opacity: 1, rotate: -3 }} transition={{ type: "spring", stiffness: 420, damping: 14 }}
            style={{ position: "absolute", left: 0, right: 0, top: "34%", zIndex: 40, display: "flex", flexDirection: "column", alignItems: "center", pointerEvents: "none" }}>
            <div style={{ background: "repeating-linear-gradient(135deg,#facc15 0 12px,#1c1917 12px 24px)", padding: 4, borderRadius: 10, boxShadow: "0 8px 22px rgba(0,0,0,0.35)", animation: REDUCED_MOTION ? "none" : "pulse 0.4s ease infinite" }}>
              <div style={{ background: "#b91c1c", color: "#fff", fontFamily: HEAD, fontWeight: 700, fontSize: 26, letterSpacing: 1, padding: "6px 16px", borderRadius: 7, textShadow: "0 2px 0 #450a0a" }}>⚠ Tie-break!</div>
            </div>
            <div style={{ marginTop: 6, fontSize: 15, fontWeight: 800, color: "#7f1d1d", background: "rgba(255,255,255,0.94)", borderRadius: 9, padding: "4px 11px" }}>Dead level — one more strike each</div>
          </motion.div>
        )}
      </div>

      {/* Strike track */}
      <div style={{ marginTop: 10, marginBottom: 4 }}>
        <div style={{ position: "relative", height: 36, background: "linear-gradient(90deg,#1e293b 0%,#334155 50%,#1e293b 100%)", borderRadius: 18, overflow: "hidden", margin: "0 auto", maxWidth: 320, border: "2px solid #0f172a", boxShadow: "inset 0 2px 6px rgba(0,0,0,0.4)" }}>
          <div aria-hidden style={{ position: "absolute", top: 0, bottom: 0, left: 0, width: sl + "%", background: "linear-gradient(90deg,rgba(239,68,68,0.25),transparent)" }} />
          <div aria-hidden style={{ position: "absolute", top: 0, bottom: 0, right: 0, width: Math.max(0, 100 - sl - sw) + "%", background: "linear-gradient(270deg,rgba(239,68,68,0.25),transparent)" }} />
          <div style={{ position: "absolute", top: 3, bottom: 3, left: sl + "%", width: sw + "%", background: "linear-gradient(180deg,rgba(250,204,21,0.95),rgba(245,158,11,0.85))", borderRadius: 12, boxShadow: "0 0 14px rgba(250,204,21,0.7), inset 0 0 8px rgba(255,255,255,0.5)", animation: REDUCED_MOTION ? "none" : "zoneBreathe 1.4s ease infinite" }} />
          <div style={{ position: "absolute", top: 2, bottom: 2, width: 2, left: "calc(" + ctr + "% - 1px)", background: "rgba(255,255,255,0.9)", borderRadius: 1 }} />
          {/* Where this set's strikes landed — timing feedback */}
          {marks.map(function (m, i) {
            var isLast = i === marks.length - 1;
            /* Yours: a full-height tick in your score's colour. Hers: a red notch along the bottom edge */
            return (<React.Fragment key={i}>
              <div style={{ position: "absolute", top: 6, bottom: 6, width: 4, left: "calc(" + m.pos + "% - 2px)", background: orbColor(m.sc), borderRadius: 2, opacity: isLast ? 0.95 : 0.5, border: "1px solid rgba(255,255,255,0.7)" }} />
              {m.opos != null && (<div title="Her strike" style={{ position: "absolute", bottom: 1, width: 0, height: 0, left: "calc(" + m.opos + "% - 5px)", borderLeft: "5px solid transparent", borderRight: "5px solid transparent", borderBottom: "9px solid #ef4444", opacity: isLast ? 1 : 0.45, filter: "drop-shadow(0 0 2px rgba(0,0,0,0.6))" }} />)}
            </React.Fragment>);
          })}
          {ph === "hitstop" && lastMark && !REDUCED_MOTION && (
            <div key={"burst-" + marks.length} aria-hidden style={{ position: "absolute", top: "50%", left: lastMark.pos + "%", width: 44, height: 44, marginLeft: -22, marginTop: -22, borderRadius: "50%", background: "radial-gradient(circle," + orbColor(lastMark.sc) + ",transparent 70%)", animation: "flashBoom 0.45s ease-out forwards", pointerEvents: "none" }} />
          )}
          {(ph === "go" || ph === "hitstop") && (
            <div ref={cursorRef} style={{
              position: "absolute", top: -4, bottom: -4, width: 10,
              left: "calc(" + posRef.current + "% - 5px)",
              background: "linear-gradient(180deg,#60a5fa,#1e40af,#60a5fa)",
              borderRadius: 3, border: "1px solid #fff",
              boxShadow: ph === "hitstop" ? "0 0 4px rgba(255,255,255,0.9)" : "0 0 12px rgba(59,130,246,0.9), 0 0 24px rgba(59,130,246,0.5)",
              opacity: ph === "hitstop" ? 0.6 : 1
            }} />
          )}
        </div>
      </div>

      {/* Fixed-size slot: the big round STRIKE button never moves or resizes the page */}
      <div style={{ marginTop: 8, textAlign: "center", height: 124 }}>
        <button
          onPointerDown={function (e) { e.preventDefault(); doStrike(); }}
          disabled={ph !== "go"}
          aria-label="Strike"
          style={{ width: 100, height: 100, borderRadius: "50%", display: "inline-flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 1,
            background: "radial-gradient(circle at 35% 30%,#fca5a5 0%,#ef4444 38%,#b91c1c 75%,#7f1d1d 100%)", color: "#fff", border: "3px solid #450a0a",
            boxShadow: ph === "go" ? "0 6px 0 #450a0a, 0 0 0 5px rgba(239,68,68,0.25), 0 10px 22px rgba(220,38,38,0.45)" : "0 4px 0 #450a0a",
            fontWeight: 900, textTransform: "uppercase", letterSpacing: 1.5, fontSize: 15, textShadow: "0 2px 0 rgba(0,0,0,0.35)",
            touchAction: "manipulation", WebkitTapHighlightColor: "transparent", animation: ph === "go" && !REDUCED_MOTION ? "pulse 0.5s ease infinite" : "none",
            opacity: ph === "go" ? 1 : 0.45, cursor: ph === "go" ? "pointer" : "default", fontFamily: "inherit" }}>
          <span aria-hidden style={{ display: "block", height: 26, lineHeight: 0 }}><Icon name="bolt" size={26} /></span>
          STRIKE
        </button>
        <div style={{ fontFamily: BODY, fontSize: 13.5, fontWeight: 700, color: C.textSoft, marginTop: 7, lineHeight: "16px" }}>{TOUCH ? "Tap the button or the arena" : "Tap the button or the arena, or press Space"}</div>
      </div>
    </div>
  );
}
