/* ═══ MatchIntro ═══ The walk-out: from the riders' tent (TourneyRoom, where the report is) into the VS and the 3-2-1-FIGHT
   countdown, in one uninterrupted run. There is one ground, one title and one pair of riders from the first frame to the last:
   a Slam, a Masters or a final only puts its own light, fire and words over them first, and nothing is ever swapped for a
   copy of itself. On FIGHT the picture tears open along the lightning, and the match is behind it. */

import * as React from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "framer-motion";
import { playWhoosh, playImpact, playBeep, playFight, playFightVoice, preloadFightVoice } from "../sounds";
import { BODY } from "../ui/theme";
import { Sparks, vibrate, REDUCED_MOTION } from "./fx";
import { GroundShot, LiveRider, useScreen, fitType, fetchArt, TITLE, NIGHT } from "./introKit";
import InjuryMark from "./InjuryMark";
import { foeLine, yourLine } from "../engine/entrance";
import EventTitle, { titleKind } from "./EventTitle";
import FinalReveal from "./FinalReveal";
import SlamIntro from "./SlamIntro";
import MastersIntro from "./MastersIntro";

const { useState, useEffect, useRef } = React;

/* One rider, for the whole of it. mode "walk": she rides out on to the lane and waits there; "clash": she gallops in (from the
   lane, or from off the screen), meets the other's lance in the middle (the VS is born from that clash), is thrown back to her
   own corner and stands there breathing; "go", on FIGHT: she charges in again. */
var CLASH_AT = 0.42, GO_IN = 0.34, PLATE_H = 96;
function vsLayout(scr) {
  /* a wide screen: the two of them face to face, big, with the VS between */
  if (scr.w > scr.h) { var big = Math.min(scr.h * 0.42, scr.w * 0.3), y = scr.h * 0.24; return { wide: true, rh: big, top: y, low: y, mid: scr.h * 0.47 }; }
  var rh = Math.min(scr.h * (scr.h < 740 ? 0.25 : 0.27), scr.w * 0.62, 330), top = Math.max(100, scr.h * 0.135), low = scr.h - 14 - PLATE_H - rh * 0.97;
  return { rh: rh, top: top, low: low, mid: (top + rh * 0.97 + PLATE_H + low + rh * 0.14) / 2 };
}
function FighterBlock(props) {
  var left = props.side === "left", scr = props.screen, W = scr.w, H = scr.h, mode = props.mode;
  var L = vsLayout(scr), rh = L.rh, rw = rh / 0.8, plateW = Math.min(W * 0.8, 430);
  var _ph = useState(null), ph = _ph[0], setPh = _ph[1], clock = useRef({});
  useEffect(function () {
    var plan = mode === "walk" ? [["return", 0], [null, left ? 1000 : 1350]] : mode === "clash" ? [["charge", 0]] : mode === "go" ? [["charge", 0]] : [];
    var ts = plan.map(function (p) { return setTimeout(function () { setPh(p[0]); }, p[1]); });
    return function () { ts.forEach(clearTimeout); };
  }, [mode]);
  /* her corner; from there, how far it is to the middle, where the gloves meet, and to her spot on the lane */
  var edge = L.wide ? Math.max(6, W * 0.24 - rw / 2) : Math.max(6, W * 0.02);
  var x0 = left ? edge : W - rw - edge, y0 = left ? L.top : L.low;
  var cx = (left ? W / 2 - rw * 0.86 : W / 2 - rw * 0.14) - x0, cy = L.wide ? 0 : H * 0.5 - rh * 0.5 - y0, off = left ? -W * 0.9 : W * 0.9;
  var wy = H * (L.wide ? 0.84 : left ? 0.7 : 0.93) - rh - y0;
  if (!mode) return null;
  /* the moment the gloves meet, by this animation's own clock: a slow phone starts it late, and the flash, the shake and the bang
     must land on the blow and not on the second they were due */
  function tick() {
    var c = clock.current, now = performance.now();
    if (c.mode !== mode) { c.mode = mode; c.t = now; c.hit = false; }
    if (mode === "clash" && now - c.t >= CLASH_AT * 1000 - 25) blow();
  }
  function blow() { if (clock.current.hit) return; clock.current.hit = true; if (mode === "clash") setPh("impact"); if (props.onHit) props.onHit(mode); }
  function rest() { if (mode === "clash") { blow(); setPh(null); } else if (mode === "go") { clock.current.hit = false; blow(); } }
  var hurt = !!((props.palette || {}).inj || []).length, size = fitType(props.name, plateW - 34 - (hurt ? 27 : 0), 32);
  return (
    <div style={{ position: "absolute", inset: 0, zIndex: left ? 3 : 2, pointerEvents: "none" }}>
      <motion.div onUpdate={tick} onAnimationComplete={rest} initial={mode === "walk" ? { x: off, y: wy } : { x: cx + off, y: cy }}
        animate={mode === "walk" ? { x: 0, y: wy } : mode === "go" ? { x: cx, y: cy } : { x: [null, cx, 0], y: [null, cy, 0] }}
        transition={mode === "walk" ? { delay: left ? 0.05 : 0.4, duration: 0.95, ease: [0.2, 0.7, 0.4, 1] } : mode === "go" ? { duration: GO_IN, ease: [0.6, 0, 0.9, 0.6] } : { duration: 0.95, times: [0, CLASH_AT / 0.95, 1], ease: [[0.5, 0, 0.9, 0.7], [0.15, 0.9, 0.3, 1]] }}
        style={{ position: "absolute", left: x0, top: y0, width: rw, height: rh, filter: "drop-shadow(0 10px 12px rgba(0,0,0,0.45))" }}>
        <LiveRider palette={props.palette} width={rw} flip={!left} phase={ph} />
      </motion.div>
      {/* her name plate (it clears the way on FIGHT), like a fight card: name, rank, and what the announcer knows about her */}
      {mode !== "walk" && (<motion.div initial={{ x: left ? -W : W }} animate={{ x: mode === "go" ? (left ? -W : W) : 0 }} transition={mode === "go" ? { duration: 0.3, ease: "easeIn" } : { delay: 0.72, type: "spring", stiffness: 260, damping: 26 }}
        style={{ position: "absolute", [left ? "left" : "right"]: -14, top: y0 + rh * 0.97, width: plateW, boxSizing: "border-box", padding: left ? "7px 20px 9px 26px" : "7px 26px 9px 20px", textAlign: left ? "left" : "right",
          background: "linear-gradient(" + (left ? "90deg" : "270deg") + ",rgba(20,11,5,0.94) 0%,rgba(20,11,5,0.88) 70%,rgba(20,11,5,0.55) 100%)", borderTop: "3px solid " + (left ? "#fbbf24" : "#ef4444"), transform: "skewX(-8deg)", boxShadow: "0 8px 20px rgba(0,0,0,0.4)" }}>
        <div style={{ fontFamily: TITLE, fontSize: size, fontWeight: 700, color: "#fffbeb", textTransform: "uppercase", letterSpacing: 0.5, lineHeight: 1.08, textShadow: "0 3px 0 rgba(0,0,0,0.6)", whiteSpace: "nowrap" }}>{props.name}<InjuryMark inj={(props.palette || {}).inj} size={20} style={{ marginLeft: 7, verticalAlign: "-0.06em" }} /></div>
        {props.sub && (<div style={{ fontSize: 13, fontWeight: 800, color: left ? "#fde68a" : "#fecaca", marginTop: 2 }}>{props.sub}</div>)}
        {props.line && (<motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: left ? 1.05 : 1.3, duration: 0.3 }}
          style={{ fontFamily: TITLE, fontSize: 15, fontWeight: 500, color: "#fff", marginTop: 3, lineHeight: 1.2, textWrap: "balance" }}>{props.line}</motion.div>)}
      </motion.div>)}
    </div>
  );
}

/* The lightning between the two of them, top to bottom in per cent, and the picture torn open along it by g */
var BOLT = [[62, 0], [54, 30], [58, 34], [47, 62], [51, 65], [38, 100]];
function torn(g) {
  function side(d) { return function (p) { return (p[0] + d) + "% " + p[1] + "%"; }; }
  return "polygon(0% 0%," + BOLT.map(side(-g)).join(",") + "," + BOLT.slice().reverse().map(side(g)).join(",") + ",100% 0%,100% 100%,0% 100%)";
}

export default function MatchIntro(props) {
  var first = props.resumeSet ? "slam" : props.isFinal ? "final" : props.isSlam ? "slamIntro" : props.isMasters ? "mastersIntro" : "slam";
  var _stage = useState(first), stage = _stage[0], setStage = _stage[1];
  /* what the build-up has brought on so far: the light over the ground, where the title is, whether the riders are out */
  var _light = useState({ dark: first === "slam" ? 0 : 0.9, cheer: null }), light = _light[0], setLight = _light[1];
  var _title = useState(null), title = _title[0], setTitle = _title[1];
  var _out = useState(false), walked = _out[0], setWalked = _out[1];
  var _hit = useState(null), hit = _hit[0], setHit = _hit[1];   /* the blow just struck: "clash", then "go" */
  /* Warm up the announcer clip */
  useEffect(function () { preloadFightVoice(); fetchArt(props.arena, props.tier, [props.you.palette, props.foe.palette]); }, []);
  var _n = useState(3), n = _n[0], setN = _n[1];
  var screen = useScreen();
  /* one line each, chosen once per match */
  var _lines = useState(function () { return { foe: foeLine(props.oppId), you: yourLine(props.rooster) }; }), lines = _lines[0];
  var timers = useRef([]);
  var doneRef = useRef(props.onDone);
  doneRef.current = props.onDone;

  function later(fn, ms) { timers.current.push(setTimeout(fn, ms)); }
  function clearAll() { timers.current.forEach(clearTimeout); timers.current = []; }

  function startCount() {
    clearAll();
    setStage("count"); setN(3); playBeep();
    later(function () { setN(2); playBeep(); }, 800);
    later(function () { setN(1); playBeep(); }, 1600);
    later(function () { setN(0); playFight(); playFightVoice(); vibrate([30, 40, 60]); }, 2400);
    later(function () { setStage("out"); }, 3000);
    later(function () { doneRef.current(); }, 3450);
  }

  /* The cinematic: riders charge in, the VS slams, and the countdown follows straight on — nothing to tap, nothing in the way */
  function startCinematic() {
    clearAll();
    setStage("slam"); setLight({ dark: 0, cheer: null }); playWhoosh(); preloadFightVoice();
    later(startCount, 2700);   /* time to read who she is and what she says */
  }
  function onHit(which) { setHit(which); if (which === "clash") { playImpact(true); vibrate(35); } }
  function onLight(dark, cheer) { setLight({ dark: dark, cheer: cheer }); }
  function onStep(step) {
    if (step === "title") setTitle("big");
    else if (step === "walk") { setTitle("top"); setWalked(true); }
    else startCinematic();
  }
  useEffect(function () { if (first === "slam") startCinematic(); return clearAll; }, []);

  var tierColor = props.tierColor || "#f59e0b", vs = stage === "slam" || stage === "count" || stage === "out";
  /* Every tier up adds a little pomp to the VS: more sparks, camera flashes from Tour 250, a gleam and a second shockwave from Tour 500 */
  var tier = Math.max(0, Math.min(5, props.tier == null ? 0 : props.tier));
  var mode = vs ? (n === 0 ? "go" : "clash") : walked ? "walk" : null, shake = REDUCED_MOTION || hit !== "clash" ? "none" : "arenaShakeHard 0.45s ease";
  var Build = { slamIntro: SlamIntro, mastersIntro: MastersIntro, final: FinalReveal }[stage];

  return createPortal(
    <motion.div animate={{ opacity: stage === "out" && REDUCED_MOTION ? 0 : 1 }} transition={{ duration: 0.25 }}
      style={{ position: "fixed", inset: 0, zIndex: 1000, background: NIGHT, overflow: "hidden", fontFamily: BODY, touchAction: "manipulation", userSelect: "none", WebkitUserSelect: "none",
        clipPath: n === 0 && !REDUCED_MOTION ? torn(stage === "out" ? 66 : 0) : "none", transition: "clip-path 0.42s cubic-bezier(0.55,0,0.45,1)" }}>
      {/* The event's own ground and crowd. The camera closes in on it slowly, once, and ends a little nearer than the screen's
          edge, so the shake of the clash never shows what's behind the picture */}
      <motion.div initial={{ scale: REDUCED_MOTION ? 1.05 : 1.16 }} animate={{ scale: 1.05 }} transition={{ duration: first === "slam" ? 1.6 : 5, ease: "easeOut" }} style={{ position: "absolute", inset: 0 }}>
        <div style={{ position: "absolute", inset: 0, animation: shake }}>
          <GroundShot arena={props.arena} tier={props.tier} crowd={props.crowd} zoom={1.12} dark={light.dark} cheer={stage === "slam" ? "cheer" : vs ? (n === 0 ? "party" : null) : light.cheer} />
          {/* Diagonal split halves, seeing the ground through each rider's colours */}
          {vs && (<>
            <motion.div initial={{ x: "-100%" }} animate={{ x: 0 }} transition={{ type: "spring", stiffness: 200, damping: 26 }}
              style={{ position: "absolute", inset: 0, clipPath: "polygon(-20% -10%,64.4% -10%,35.6% 110%,-20% 110%)", background: "linear-gradient(140deg,rgba(120,53,15,0.74) 0%,rgba(217,119,6,0.5) 45%,rgba(251,191,36,0.42) 100%)" }} />
            <motion.div initial={{ x: "100%" }} animate={{ x: 0 }} transition={{ type: "spring", stiffness: 200, damping: 26 }}
              style={{ position: "absolute", inset: 0, clipPath: "polygon(64.4% -10%,120% -10%,120% 110%,35.6% 110%)", background: "linear-gradient(220deg,rgba(23,20,60,0.8) 0%,rgba(127,29,49,0.6) 45%,rgba(200,30,30,0.52) 100%)" }} />
          </>)}
        </div>
      </motion.div>

      {/* A Slam's floodlights, a Masters' searchlights, a final's trophy and road: over the ground, and gone in a fade */}
      <AnimatePresence>
        {Build && (<motion.div key="build" exit={{ opacity: 0 }} transition={{ duration: 0.3 }} style={{ position: "absolute", inset: 0, zIndex: stage === "final" ? 5 : 1 }}>
          <Build arena={props.arena} tier={props.tier} you={props.you} foe={props.foe} scout={props.scout} road={props.road} tierName={props.tierName} oppId={props.oppId} isSeasonFinals={props.tier >= 6} onLight={onLight} onStep={onStep} />
        </motion.div>)}
      </AnimatePresence>

      <div style={{ position: "absolute", inset: 0, zIndex: 2, animation: shake }}>
        {vs && (<>
          {/* the clash: a white flash on the beat the gloves meet, and again on FIGHT */}
          {!REDUCED_MOTION && hit && (<motion.div key={"flash-" + hit} aria-hidden initial={{ opacity: 0.65 }} animate={{ opacity: 0 }} transition={{ duration: 0.28, ease: "easeOut" }} style={{ position: "absolute", inset: -12, background: "#fff", zIndex: hit === "go" ? 6 : 4, pointerEvents: "none" }} />)}
          {/* Camera flashes in the dark from Tour 250 up */}
          {tier >= 2 && !REDUCED_MOTION && Array.from({ length: tier * 3 }).map(function (_, i) {
            return (<div key={"cf" + i} aria-hidden style={{ position: "absolute", left: (4 + (i * 37) % 92) + "%", top: (8 + (i * 23) % 80) + "%", width: 5, height: 5, borderRadius: "50%", background: "#fff", boxShadow: "0 0 8px #fff", opacity: 0, zIndex: 1,
              animation: "camFlash " + (1.5 + (i % 4) * 0.4).toFixed(2) + "s ease-out " + (0.5 + (i % 5) * 0.21).toFixed(2) + "s infinite" }} />);
          })}
          {/* Speed lines */}
          <motion.div aria-hidden initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.3 }} style={{ position: "absolute", inset: -12, background: "repeating-linear-gradient(115deg,rgba(255,255,255,0.04) 0 2px,transparent 2px 22px)", pointerEvents: "none" }} />
          {/* Lightning seam */}
          {hit && (<motion.svg aria-hidden viewBox="0 0 100 100" preserveAspectRatio="none" initial={{ clipPath: "inset(-2% -10% 102% -10%)" }} animate={{ clipPath: "inset(-2% -10% -2% -10%)" }} transition={{ duration: REDUCED_MOTION ? 0 : 0.2, ease: "easeIn" }}
            style={{ position: "absolute", inset: 0, width: "100%", height: "100%", zIndex: 2, pointerEvents: "none", overflow: "visible" }}>
            <motion.polyline points={BOLT.map(function (p) { return p.join(","); }).join(" ")} fill="none" stroke="#fff" strokeWidth="3" vectorEffect="non-scaling-stroke" strokeLinejoin="round"
              initial={{ opacity: 0 }} animate={{ opacity: [0, 1, 1, 0.75] }} transition={{ duration: 0.28, ease: "easeOut" }}
              style={{ filter: "drop-shadow(0 0 6px #fff) drop-shadow(0 0 14px " + tierColor + ")" }} />
          </motion.svg>)}
        </>)}

        <EventTitle at={title || (vs ? "top" : null)} flew={walked && !!titleKind(props.tier)} tier={props.tier} name={props.tierName} color={tierColor}
          round={(props.roundLabel || "Match") + (props.resumeSet ? " · back to set " + props.resumeSet : " · best of " + (props.bestOf || 3))} />

        <FighterBlock side="left" onHit={onHit} screen={screen} mode={mode} name={props.you.name} sub={props.you.sub} line={lines.you} palette={props.you.palette} />
        <FighterBlock side="right" screen={screen} mode={mode} name={props.foe.name} sub={props.foe.sub} line={lines.foe} palette={props.foe.palette} />

        {vs && hit && (<>
        {/* VS slam: born of the clash */}
        <div style={{ position: "absolute", left: "50%", top: vsLayout(screen).mid, zIndex: 5 }}>
          <motion.div aria-hidden initial={{ scale: 0, opacity: 0.9 }} animate={{ scale: 9, opacity: 0 }} transition={{ duration: 0.6, ease: "easeOut" }}
            style={{ position: "absolute", width: 40, height: 40, marginLeft: -20, marginTop: -20, borderRadius: "50%", border: "4px solid #fff" }} />
          {tier >= 3 && (<motion.div aria-hidden initial={{ scale: 0, opacity: 0.9 }} animate={{ scale: 12, opacity: 0 }} transition={{ delay: 0.13, duration: 0.75, ease: "easeOut" }}
            style={{ position: "absolute", width: 40, height: 40, marginLeft: -20, marginTop: -20, borderRadius: "50%", border: "3px solid " + tierColor }} />)}
          <motion.div initial={{ scale: 4, opacity: 0, rotate: -15 }}
            animate={{ scale: 1, opacity: stage === "slam" ? 1 : 0, rotate: 0 }}
            transition={{ type: "spring", stiffness: 420, damping: 16 }}
            style={{ position: "absolute", left: 0, top: 0, transformOrigin: "0 0" }}>
            <div style={{ transform: "translate(-50%,-50%)", padding: "0 0.22em 0 0.08em", fontFamily: TITLE, fontSize: 88, fontWeight: 700, fontStyle: "italic", letterSpacing: -2, lineHeight: 1.1, whiteSpace: "nowrap", color: "#fffbeb", textShadow: "0 2px 0 #fde68a, 0 4px 0 #f59e0b, 0 6px 0 #b45309, 0 8px 0 #7c2d12, 0 0 26px rgba(250,204,21,0.85)", position: "relative", overflow: "hidden" }}>VS
              {tier >= 3 && !REDUCED_MOTION && (<motion.span aria-hidden initial={{ x: "-160%" }} animate={{ x: "160%" }} transition={{ delay: 0.5, duration: 0.7, ease: "easeInOut" }}
                style={{ position: "absolute", inset: 0, background: "linear-gradient(105deg,transparent 30%,rgba(255,255,255,0.75) 48%,transparent 66%)", mixBlendMode: "overlay" }} />)}
            </div>
          </motion.div>
        </div>
        <Sparks count={14 + tier * 5} spread={170 + tier * 14} zIndex={4} colors={tier >= 4 ? ["#facc15", "#fde68a", "#ffffff", tierColor] : undefined} />

        <AnimatePresence>
          {(stage === "count" || stage === "out") && (
            <motion.div key="dim" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              style={{ position: "absolute", inset: 0, background: "radial-gradient(circle,rgba(0,0,0,0.5) 0%,rgba(0,0,0,0.12) 55%)", zIndex: 5 }} />
          )}
        </AnimatePresence>

        {/* Countdown */}
        {(stage === "count" || stage === "out") && (
          <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: vsLayout(screen).mid * 2, display: "flex", alignItems: "center", justifyContent: "center", zIndex: 7, pointerEvents: "none" }}>
            <AnimatePresence mode="popLayout">
              <motion.div key={n}
                initial={{ scale: 2.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.5, opacity: 0 }}
                transition={{ type: "spring", stiffness: 500, damping: 22 }}
                style={n === 0
                  ? { fontFamily: TITLE, fontSize: Math.min(88, screen.w * 0.2), lineHeight: 1.15, fontWeight: 700, fontStyle: "italic", letterSpacing: 2, color: "#fff1f2", textShadow: "0 2px 0 #fca5a5, 0 4px 0 #ef4444, 0 6px 0 #b91c1c, 0 8px 0 #450a0a, 0 0 34px rgba(239,68,68,0.95)", whiteSpace: "nowrap" }
                  : { fontFamily: TITLE, fontSize: 100, fontWeight: 700, color: "#fff", textShadow: "0 6px 0 #92400e, 0 0 40px rgba(250,204,21,0.9)", lineHeight: 1 }}>
                {n === 0 ? (<div style={{ animation: REDUCED_MOTION ? "none" : "arenaShakeHard 0.4s ease" }}>FIGHT!</div>) : n}
              </motion.div>
            </AnimatePresence>
            {n === 0 && (<Sparks key="fight-sparks" count={26} spread={220} colors={["#ef4444", "#facc15", "#ffffff"]} zIndex={8} />)}
          </div>
        )}
        </>)}
      </div>

      {/* up from the dark the tent or the studio left */}
      <motion.div aria-hidden initial={{ opacity: 1 }} animate={{ opacity: 0 }} transition={{ duration: REDUCED_MOTION ? 0 : 0.35, ease: "easeOut" }} style={{ position: "absolute", inset: 0, zIndex: 20, background: NIGHT, pointerEvents: "none" }} />
    </motion.div>,
    document.body
  );
}
