/* ═══ FinalReveal ═══ Played before a final, and only a final: the trophy rises out of the dark, the road you took to get
   here flashes past, then a silhouette waits in the spotlight… a flash, and the opponent is revealed — name, rank,
   titles, her words; then she turns and rides off to her end of the lane, and the VS begins with her charge. About eleven
   seconds — slow enough to take it all in. The ground behind it is MatchIntro's, which stays on for the VS. */

import * as React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { LiveRider, useScreen, fitType, TITLE } from "./introKit";
import Pyro, { flames, salvo } from "./Pyro";
import { Sparks, REDUCED_MOTION, vibrate } from "./fx";
import { BODY } from "../ui/theme";
import { quote } from "../models/persona";
import { playHeartbeat, playWhoosh, playImpact, playTitle, playClang } from "../sounds";

const { useState, useEffect, useRef } = React;

var GOLD = "#fbbf24", CREAM = "#fef3c7";

function Rays() {
  return (
    <motion.div aria-hidden initial={{ opacity: 0, rotate: 0 }} animate={{ opacity: 0.55, rotate: 40 }} transition={{ duration: 6, ease: "linear" }}
      style={{ position: "absolute", left: "50%", top: "38%", width: 560, height: 560, marginLeft: -280, marginTop: -280,
        background: "repeating-conic-gradient(rgba(251,191,36,0.32) 0deg 8deg, transparent 8deg 22deg)", WebkitMaskImage: "radial-gradient(circle, #000 0%, transparent 65%)", maskImage: "radial-gradient(circle, #000 0%, transparent 65%)" }} />
  );
}

function bangs(tier, reveal) {
  var t = tier || 0, t0 = reveal ? 0.1 : 1.6, C = ["#fbbf24", "#f472b6", "#60a5fa", "#fde68a"], out = [];
  if (t < 3) return [0, 1].map(function (x) { return { t: t0, k: "cannon", x: x, y: 0.6, c: C, n: 26 + t * 8 }; });
  out = salvo(t0, t0 + (reveal ? 2.2 : 1.7), [4, 6, 10, 15][Math.min(3, t - 3)], C);
  if (t >= 4) out = out.concat(flames(t0, t >= 5 ? [0.05, 0.16, 0.27, 0.73, 0.84, 0.95] : [0.06, 0.28, 0.72, 0.94], { d: 0.6 }));
  return out;
}

export default function FinalReveal(props) {
  var road = (props.road || []).slice(-5);
  var _st = useState("trophy"), st = _st[0], setSt = _st[1];
  var timers = useRef([]);
  var cb = useRef(props); cb.current = props;
  function later(fn, ms) { timers.current.push(setTimeout(fn, ms)); }

  /* Prestige tiers: 4 = Masters final (basic), 5 = Slam final (grand), 6 = World Final (maximum). */
  var tier = Math.max(4, Math.min(6, props.tier == null ? 4 : props.tier));
  var isWorld = tier >= 6, isSlam = tier === 5;
  /* Grander finals linger longer on each stage so the drama builds; World Final gets the biggest beat. */
  var beat = isWorld ? 1.25 : isSlam ? 1.12 : 1;
  var superTitle = isWorld ? "WORLD FINAL" : isSlam ? "GRAND SLAM FINAL" : "THE FINAL";
  var superColor = isWorld ? "#fff" : isSlam ? "#fef3c7" : "#fef3c7";

  useEffect(function () {
    var t = 0;
    cb.current.onLight(0.74, null);
    playWhoosh(); later(playHeartbeat, 300 * beat); later(playHeartbeat, 1200 * beat); later(function () { playClang(); }, 1700 * beat);
    if (isWorld) later(playClang, 2100);
    t = 3500 * beat;
    if (road.length) { later(function () { setSt("road"); playWhoosh(); }, t); t += (1800 + road.length * 650) * beat; }
    later(function () { setSt("shadow"); cb.current.onLight(0.86, null); playHeartbeat(); }, t);
    later(playHeartbeat, t + 900);
    later(playHeartbeat, t + 1600);
    later(function () { setSt("reveal"); cb.current.onLight(0.3, "party"); playImpact(true); playClang(); vibrate([40, 60, 80]); }, t + 2300);
    later(playTitle, t + 2700);
    t += isWorld ? 7800 : isSlam ? 7200 : 6800;
    later(function () { setSt("off"); playWhoosh(); }, t - 520);
    later(function () { cb.current.onStep("clash"); }, t);
    return function () { timers.current.forEach(clearTimeout); };
  }, []);

  var sc = props.scout || {}, foe = props.foe, scr = useScreen(), rw = Math.min(scr.w * 0.84, scr.h * 0.42, 440);
  var words = quote(props.oppId, 3), off = st === "off", up = off || st === "reveal";

  return (
    <div style={{ position: "absolute", inset: 0, overflow: "hidden", fontFamily: BODY, color: CREAM, textAlign: "center" }}>
      {/* the bigger the final, the more goes up: paper at the small ones, fireworks from Tour 500, fire from Masters */}
      {(st === "trophy" || st === "reveal" || st === "off") && (<Pyro key={st === "off" ? "reveal" : st} zIndex={0} cues={bangs(props.tier, st !== "trophy")} />)}
      {/* World Final: confetti ribbons rain from the top throughout the whole segment */}
      {isWorld && !REDUCED_MOTION && Array.from({ length: 28 }).map(function (_, i) {
        var colors = ["#fbbf24", "#f472b6", "#60a5fa", "#86efac", "#fde68a", "#fff"];
        return (<div key={"cnf" + i} aria-hidden style={{ position: "absolute", left: (3 + (i * 37) % 94) + "%", top: "-5%", width: 6, height: 14, background: colors[i % colors.length], opacity: 0.85, transform: "rotate(" + (i * 23 % 60 - 30) + "deg)",
          animation: "confetti-fall " + (3.6 + (i % 5) * 0.5) + "s linear " + ((i * 0.18) % 2.5) + "s infinite" }} />);
      })}
      {/* Slam & World: laurel wreath frames the crest */}
      {(isWorld || isSlam) && (
        <div aria-hidden style={{ opacity: st === "reveal" || st === "off" ? 0 : 1, transition: "opacity 0.3s", position: "absolute", left: "50%", top: "33%", width: 340, height: 340, marginLeft: -170, marginTop: -170, border: "3px solid rgba(251,191,36,0.35)", borderRadius: "50%", boxShadow: "inset 0 0 40px rgba(251,191,36,0.2), 0 0 40px rgba(251,191,36,0.2)" }} />
      )}
      <AnimatePresence mode="wait">
        {st === "trophy" && (
          <motion.div key="trophy" exit={{ opacity: 0, scale: 1.1 }} transition={{ duration: 0.35 }} style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
            {!REDUCED_MOTION && <Rays />}
            {/* World Final: a crown floats above the trophy */}
            {isWorld && (
              <motion.div initial={{ y: -40, opacity: 0, scale: 0.7 }} animate={{ y: 0, opacity: 1, scale: 1 }} transition={{ delay: 0.3, duration: 1.2 }}
                style={{ position: "absolute", top: "10%", fontSize: 54, lineHeight: 1, filter: "drop-shadow(0 0 20px rgba(251,191,36,0.95))", zIndex: 2 }}>👑</motion.div>
            )}
            <motion.div initial={{ y: 120, opacity: 0, scale: 0.6 }} animate={{ y: 0, opacity: 1, scale: 1 }} transition={{ duration: 1.6, ease: [0.2, 0.8, 0.3, 1] }}
              style={{ fontSize: isWorld ? 130 : isSlam ? 110 : 96, lineHeight: 1, filter: isWorld ? "drop-shadow(0 0 36px rgba(251,191,36,1))" : isSlam ? "drop-shadow(0 0 30px rgba(251,191,36,0.9))" : "drop-shadow(0 0 24px rgba(251,191,36,0.85))", position: "relative" }}>🏆</motion.div>
            <motion.div initial={{ opacity: 0, letterSpacing: "18px" }} animate={{ opacity: 1, letterSpacing: "6px" }} transition={{ delay: 1.1, duration: 1.1 }}
              style={{ marginTop: 18, fontSize: isWorld ? 15 : 13, fontWeight: 900, color: superColor, textTransform: "uppercase", position: "relative" }}>{props.tierName}</motion.div>
            <motion.div initial={{ opacity: 0, scale: 2.2 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 1.6, type: "spring", stiffness: 220, damping: 14 }}
              style={{ fontFamily: TITLE, fontSize: isWorld ? 68 : isSlam ? 62 : 58, fontWeight: 700, padding: "0 12px", lineHeight: 1.05, position: "relative",
                color: isWorld ? "#fffbeb" : "#fffbeb",
                textShadow: isWorld
                  ? "0 2px 0 #fef08a, 0 4px 0 #facc15, 0 7px 0 #a16207, 0 10px 0 #713f12, 0 14px 30px rgba(0,0,0,0.75)"
                  : isSlam
                    ? "0 2px 0 #fde68a, 0 4px 0 #f59e0b, 0 7px 0 #92400e, 0 10px 24px rgba(0,0,0,0.65)"
                    : "0 2px 0 #fde68a, 0 4px 0 #f59e0b, 0 7px 0 #b45309, 0 10px 22px rgba(0,0,0,0.6)" }}>{superTitle}</motion.div>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 0.85 }} transition={{ delay: 2.4 }} style={{ marginTop: 10, fontSize: isWorld ? 16 : 14, fontWeight: 700, position: "relative" }}>{props.you.name}, you made it.</motion.div>
            {isWorld && (<motion.div initial={{ opacity: 0 }} animate={{ opacity: 0.7 }} transition={{ delay: 3.2 }} style={{ marginTop: 6, fontSize: 11, fontWeight: 900, color: "#fde68a", letterSpacing: 3, textTransform: "uppercase", position: "relative" }}>The end of the season</motion.div>)}
          </motion.div>
        )}

        {st === "road" && (
          <motion.div key="road" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }}
            style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "0 18px" }}>
            <div style={{ fontSize: 12, fontWeight: 900, letterSpacing: 3, color: "#fde68a", textTransform: "uppercase", padding: "4px 12px", borderRadius: 6, background: "rgba(20,11,5,0.8)" }}>Your road to the final</div>
            <div style={{ display: "flex", flexDirection: "column", gap: 7, marginTop: 14, width: "min(100%, 320px)" }}>
              {road.map(function (r, i) {
                return (
                  <motion.div key={i} initial={{ x: i % 2 ? 80 : -80, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ delay: 0.35 + i * 0.4, type: "spring", stiffness: 300, damping: 22 }}
                    style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10, padding: "8px 12px", borderRadius: 10, background: "rgba(20,11,5,0.88)", border: "1px solid rgba(251,191,36,0.45)" }}>
                    <span style={{ fontSize: 11, fontWeight: 800, color: "#a8a29e", textTransform: "uppercase", letterSpacing: 1 }}>{r.round}</span>
                    <span style={{ textAlign: "right" }}><span style={{ fontSize: 15, fontWeight: 900 }}>{r.name}</span>{r.rank ? (<span style={{ fontSize: 12, fontWeight: 800, color: "#a8a29e" }}> #{r.rank}</span>) : null}<span style={{ display: "block", fontSize: 12, fontWeight: 900, color: "#4ade80" }}>won {r.sc ? String(r.sc).replace("-", "–") : "✓"}</span></span>
                  </motion.div>
                );
              })}
            </div>
          </motion.div>
        )}

        {(st === "shadow" || st === "reveal" || st === "off") && (
          <motion.div key="foe" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.4 }}
            style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "0 16px" }}>
            {/* Spotlight cone and fog */}
            <div aria-hidden style={{ position: "absolute", left: "50%", top: 0, width: 280, marginLeft: -140, height: "62%", background: "linear-gradient(180deg,rgba(255,255,255,0.22),rgba(255,255,255,0.02))", clipPath: "polygon(42% 0,58% 0,100% 100%,0 100%)" }} />
            <div aria-hidden style={{ position: "absolute", left: 0, right: 0, top: "52%", height: 70, background: "radial-gradient(ellipse at center,rgba(255,255,255,0.12),transparent 70%)" }} />
            <div style={{ fontSize: 14, fontWeight: 900, letterSpacing: 3, color: up ? "#fecaca" : "#e7e5e4", textTransform: "uppercase", position: "relative", padding: "4px 12px", borderRadius: 6, background: "rgba(20,11,5,0.8)", opacity: off ? 0 : 1, transition: "opacity 0.25s" }}>
              {up ? "Your opponent" : "And waiting for you…"}
            </div>
            <motion.div animate={off ? { x: scr.w, scale: 1 } : up ? { scale: [1, 1.12, 1] } : { scale: [0.96, 1, 0.96] }} transition={off ? { duration: 0.48, ease: [0.6, 0, 0.9, 0.7] } : up ? { duration: 0.5 } : { duration: 1.3, repeat: Infinity }}
              style={{ position: "relative", marginTop: 8, filter: up ? "drop-shadow(0 0 22px rgba(239,68,68,0.6))" : "brightness(0) drop-shadow(0 0 14px rgba(255,255,255,0.35))", transition: "filter 0.25s" }}>
              <LiveRider palette={foe.palette} width={rw} flip={!off} phase={off ? "charge" : up ? "finale" : null} />
              {st === "reveal" && <Sparks count={28} spread={220} colors={["#ef4444", "#fbbf24", "#ffffff"]} zIndex={3} />}
            </motion.div>
            {up && (<motion.div initial={false} animate={{ opacity: off ? 0 : 1 }} transition={{ duration: 0.25 }} style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
              <motion.div initial={{ scale: 2.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: "spring", stiffness: 420, damping: 15 }}
                style={{ fontFamily: TITLE, fontSize: fitType(foe.name, scr.w - 40, 46), fontWeight: 700, lineHeight: 1.05, marginTop: 4, color: "#fff1f2", textShadow: "0 2px 0 #fca5a5, 0 4px 0 #ef4444, 0 7px 0 #7f1d1d, 0 10px 20px rgba(0,0,0,0.6)" }}>
                {String(foe.name || "").toUpperCase()}
              </motion.div>
              <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.7 }} style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 6, marginTop: 10 }}>
                {[sc.rank ? "World #" + sc.rank : null, sc.titles ? sc.titles + (sc.titles === 1 ? " title" : " titles") : "Hungry for a first title", sc.standing ? sc.standing.icon + " " + sc.standing.tag : null].filter(Boolean).map(function (t, i) {
                  return (<span key={i} style={{ fontSize: 12, fontWeight: 900, padding: "4px 9px", borderRadius: 12, background: "rgba(20,11,5,0.85)", border: "1px solid rgba(255,255,255,0.3)" }}>{t}</span>);
                })}
              </motion.div>
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.3 }}
                style={{ marginTop: 12, maxWidth: 320, padding: "9px 14px", borderRadius: 8, background: "rgba(20,11,5,0.85)", fontFamily: TITLE, fontWeight: 500, fontSize: 17, lineHeight: 1.25, textWrap: "balance", color: "#fffbeb" }}>“{words}”</motion.div>
            </motion.div>)}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
