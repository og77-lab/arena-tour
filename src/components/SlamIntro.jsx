/* ═══ SlamIntro ═══ Every Grand Slam match opens like a stadium event: the floodlights clank on one tower at a time,
   the crowd swells to a roar, the golden GRAND SLAM crest slams in with the round, and the two riders walk out of
   their tunnels into the spotlights. Then the usual VS and countdown. About six seconds, nothing to tap. */

import * as React from "react";
import { motion } from "framer-motion";
import { GroundShot, LiveRider, useScreen, fitType, TITLE, OUTLINE } from "./introKit";
import Pyro, { flames, salvo } from "./Pyro";
import { SLAMS } from "./TournamentOpening";
import { Sparks, REDUCED_MOTION, vibrate } from "./fx";
import { playFloodlight, playCrowdRoar, playImpact, playWhoosh } from "../sounds";

const { useState, useEffect, useRef } = React;

var TOWERS = [0.1, 0.32, 0.68, 0.9];

var RAIL = [0.05, 0.16, 0.27, 0.73, 0.84, 0.95];
export default function SlamIntro(props) {
  var _lit = useState(0), lit = _lit[0], setLit = _lit[1];
  var _st = useState("lights"), st = _st[0], setSt = _st[1];
  var timers = useRef([]), scr = useScreen(), rw = Math.min(scr.w * 0.56, scr.h * 0.3, 300);
  var doneRef = useRef(props.onDone); doneRef.current = props.onDone;
  function later(fn, ms) { timers.current.push(setTimeout(fn, ms)); }
  useEffect(function () {
    TOWERS.forEach(function (_, i) { later(function () { setLit(i + 1); playFloodlight(); vibrate(15); }, 350 + i * 380); });
    later(playCrowdRoar, 1500);
    later(function () { setSt("crest"); playImpact(true); vibrate([30, 40, 60]); }, 2050);
    later(function () { setSt("walkout"); playWhoosh(); }, 3700);
    later(function () { doneRef.current(); }, 6100);
    return function () { timers.current.forEach(clearTimeout); };
  }, []);

  return (
    <div style={{ position: "absolute", inset: 0, zIndex: 8, overflow: "hidden", background: "#080614", color: "#fef3c7", textAlign: "center" }}>
      {/* The event's own ground: black until the towers come on, one by one, over a full house */}
      <GroundShot arena={props.arena} tier={props.tier} dark={[0.93, 0.78, 0.62, 0.46, 0.2][lit]} zoom={1.1} pan={6.1} cheer={lit >= 4 ? "party" : null} />
      {lit >= 4 && !REDUCED_MOTION && Array.from({ length: 22 }).map(function (_, i) {
        return (<div key={i} aria-hidden style={{ position: "absolute", left: (4 + (i * 37) % 92) + "%", bottom: (30 + (i * 13) % 20) + "%", width: 5, height: 5, borderRadius: "50%", background: "#fff", opacity: 0,
          animation: "camFlash " + (1.6 + (i % 5) * 0.4).toFixed(1) + "s ease-out " + ((i % 7) * 0.23).toFixed(2) + "s infinite" }} />);
      })}
      {/* fireworks in this event's own colours as the crest lands, and fire as the riders come out */}
      <Pyro zIndex={2} cues={props.isSeasonFinals
        ? salvo(2.1, 5.3, 13, ["#fbbf24", "#e879f9", "#38bdf8"]).concat(flames(2.05, RAIL, { s: 1.1, d: 0.7 }), flames(3.9, RAIL, { gap: 0.08 }), [{ t: 2.05, k: "rain", c: ["#fbbf24", "#fde68a", "#fff"], n: 90, d: 3 }])
        : salvo(2.1, 4.9, 7, (SLAMS[props.arena && props.arena.key] || SLAMS["slam-coop"]).c).concat(flames(2.05, [RAIL[0], RAIL[1], RAIL[4], RAIL[5]], { c: (SLAMS[props.arena && props.arena.key] || {}).fire }))} />
      {/* Floodlight towers and their beams */}
      {TOWERS.map(function (x, i) {
        var on = lit > i;
        return (
          <div key={i} aria-hidden>
            <div style={{ position: "absolute", left: "calc(" + (x * 100) + "% - 2px)", top: "8%", width: 4, height: "40%", background: "#334155" }} />
            <div style={{ position: "absolute", left: "calc(" + (x * 100) + "% - 14px)", top: "6%", width: 28, height: 12, borderRadius: 3, background: on ? "#fef9c3" : "#475569", boxShadow: on ? "0 0 30px 10px rgba(254,249,195,0.75)" : "none", transition: "all 0.15s" }} />
            <div style={{ position: "absolute", left: "calc(" + (x * 100) + "% - 70px)", top: "8%", width: 140, height: "70%", background: "linear-gradient(180deg,rgba(254,249,195,0.38),rgba(254,249,195,0))", clipPath: "polygon(45% 0,55% 0,100% 100%,0 100%)",
              transform: "rotate(" + (x < 0.5 ? 14 : -14) + "deg)", transformOrigin: "50% 0", opacity: on ? 1 : 0, transition: "opacity 0.25s" }} />
          </div>
        );
      })}

      {/* The crest */}
      {(st === "crest" || st === "walkout") && (
        <motion.div initial={{ scale: 3, opacity: 0, y: 0 }} animate={st === "walkout" ? { scale: 0.62, opacity: 1, y: -150 } : { scale: 1, opacity: 1, y: 0 }}
          transition={st === "walkout" ? { duration: 0.6, ease: "easeInOut" } : { type: "spring", stiffness: 260, damping: 15 }}
          style={{ position: "absolute", left: 0, right: 0, top: "34%", zIndex: 4, display: "flex", flexDirection: "column", alignItems: "center" }}>
          <div style={{ position: "relative", padding: "10px 26px 12px", borderRadius: 18,
            background: props.isSeasonFinals ? "linear-gradient(180deg,#fef3c7,#facc15 50%,#7f1d1d)" : "linear-gradient(180deg,#fde68a,#f59e0b 55%,#b45309)",
            border: props.isSeasonFinals ? "3px solid #450a0a" : "3px solid #78350f",
            boxShadow: props.isSeasonFinals ? "0 0 60px rgba(251,191,36,0.85), 0 10px 0 #450a0a" : "0 0 40px rgba(251,191,36,0.6), 0 10px 0 #451a03", overflow: "hidden" }}>
            <div style={{ fontSize: 12, fontWeight: 900, letterSpacing: 5, color: props.isSeasonFinals ? "#7f1d1d" : "#451a03" }}>{props.isSeasonFinals ? "👑 THE WORLD FINALS 👑" : "👑 THE BIG STAGE 👑"}</div>
            <div style={{ fontFamily: TITLE, fontSize: fitType(props.slamLabel, Math.min(scr.w - 90, 520), 46), fontWeight: 700, lineHeight: 1.05, color: "#fffbeb", textShadow: "0 3px 0 #92400e, 0 6px 12px rgba(0,0,0,0.4)", whiteSpace: "nowrap" }}>{String(props.slamLabel || "Grand Slam").toUpperCase()}</div>
            {!REDUCED_MOTION && (<motion.div aria-hidden initial={{ x: "-140%" }} animate={{ x: "140%" }} transition={{ delay: 0.3, duration: 0.9, ease: "easeInOut" }}
              style={{ position: "absolute", inset: 0, background: "linear-gradient(105deg,transparent 30%,rgba(255,255,255,0.8) 48%,transparent 66%)" }} />)}
          </div>
          <div style={{ marginTop: 14, display: "inline-block", padding: "4px 16px", background: "#7f1d1d", border: "2px solid #fbbf24", borderRadius: 6, fontSize: 15, fontWeight: 900, letterSpacing: 3, textTransform: "uppercase", color: "#fff" }}>{props.roundLabel}</div>
          {st === "crest" && <Sparks count={34} spread={260} delay={0.2} colors={["#fbbf24", "#fde68a", "#ffffff", "#f472b6"]} zIndex={3} />}
        </motion.div>
      )}

      {/* The walk-out: each rider from her tunnel into a spotlight */}
      {st === "walkout" && [true, false].map(function (isYou) {
        var who = isYou ? props.you : props.foe;
        return (
          <motion.div key={isYou ? "y" : "f"} initial={{ x: isYou ? -220 : 220, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ delay: isYou ? 0.35 : 0.9, duration: 0.9, ease: [0.2, 0.8, 0.3, 1] }}
            style={{ position: "absolute", zIndex: 5, bottom: isYou ? "33%" : "6%", [isYou ? "left" : "right"]: 0, width: rw + 12, display: "flex", flexDirection: "column", alignItems: "center" }}>
            <div aria-hidden style={{ position: "absolute", bottom: 44, width: rw, height: rw * 0.2, borderRadius: "50%", background: "radial-gradient(ellipse,rgba(254,249,195,0.55),transparent 70%)" }} />
            <div style={{ filter: isYou ? "drop-shadow(0 0 16px rgba(251,191,36,0.6))" : "drop-shadow(0 0 16px rgba(239,68,68,0.55))" }}>
              <LiveRider palette={who.palette} width={rw} flip={!isYou} phase="return" />
            </div>
            <div style={{ fontFamily: TITLE, fontSize: fitType(who.name, rw - 6, 27), fontWeight: 700, textTransform: "uppercase", color: "#fff", textShadow: OUTLINE, marginTop: 4, maxWidth: "100%", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{(!isYou && who.emoji ? who.emoji + " " : "") + who.name}</div>
            {who.sub && (<div style={{ fontSize: 13, fontWeight: 800, color: "#fff", textShadow: "0 1px 0 #000, 0 0 8px #000" }}>{who.sub}</div>)}
          </motion.div>
        );
      })}
    </div>
  );
}
