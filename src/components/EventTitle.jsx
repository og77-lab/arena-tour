/* ═══ EventTitle ═══ The event's name over a match's opening: gold letters for the ordinary tour, the silver shield at a
   Masters, the golden crest at a Slam and the Season Finals. "big" lands it in the middle of the screen, "top" flies the very
   same one up to where it stays for the VS and the count. The round and the number of sets sit under it, always in one shape. */

import * as React from "react";
import { motion } from "framer-motion";
import { TITLE, fitType, useScreen } from "./introKit";
import { REDUCED_MOTION, Sparks } from "./fx";

var CREST_H = 98, SMALL = 0.54;   /* a crest's own height, and its scale once it's at the top */
var KINDS = {
  masters: { tag: "★ MASTERS ★", bg: "linear-gradient(180deg,#f8fafc,#cbd5e1 50%,#64748b)", border: "3px solid #ec4899", glow: "drop-shadow(0 0 16px rgba(236,72,153,0.6))", clip: "polygon(0 0,100% 0,100% 74%,50% 100%,0 74%)", pad: "0 28px 14px", tagCol: "#9d174d", col: "#1e293b", ink: "0 2px 0 #fff, 0 3px 0 rgba(236,72,153,0.55)", sparks: ["#ec4899", "#f8fafc", "#cbd5e1", "#fbcfe8"], size: 38 },
  slam: { tag: "👑 THE BIG STAGE 👑", bg: "linear-gradient(180deg,#fde68a,#f59e0b 55%,#b45309)", border: "3px solid #78350f", glow: "drop-shadow(0 7px 0 #451a03) drop-shadow(0 0 18px rgba(251,191,36,0.6))", pad: "0 26px", tagCol: "#451a03", col: "#fffbeb", ink: "0 3px 0 #92400e, 0 6px 12px rgba(0,0,0,0.4)", sparks: ["#fbbf24", "#fde68a", "#ffffff", "#f472b6"], size: 46 },
  world: { tag: "👑 THE WORLD FINALS 👑", bg: "linear-gradient(180deg,#fef3c7,#facc15 50%,#7f1d1d)", border: "3px solid #450a0a", glow: "drop-shadow(0 7px 0 #450a0a) drop-shadow(0 0 26px rgba(251,191,36,0.85))", pad: "0 26px", tagCol: "#7f1d1d", col: "#fffbeb", ink: "0 3px 0 #92400e, 0 6px 12px rgba(0,0,0,0.4)", sparks: ["#fbbf24", "#fde68a", "#ffffff", "#f472b6"], size: 46 }
};
export function titleKind(tier) { return tier >= 6 ? "world" : tier === 5 ? "slam" : tier === 4 ? "masters" : null; }

/* at: null (not yet) | "big" | "top" */
export default function EventTitle(props) {
  var scr = useScreen(), K = KINDS[titleKind(props.tier)], big = props.at === "big", name = String(props.name || "").toUpperCase();
  if (!props.at) return null;
  var y0 = big ? scr.h * 0.33 : K ? 12 : 24, h = K ? CREST_H * (big ? 1 : SMALL) : name ? 20 : 0;
  var land = { type: "spring", stiffness: 280, damping: 17 }, move = { duration: REDUCED_MOTION ? 0 : 0.6, ease: [0.5, 0, 0.2, 1] }, drop = { type: "spring", stiffness: 300, damping: 26 };
  var how = big ? land : props.flew ? move : drop;   /* it lands, flies up from the middle, or simply comes down from above */
  return (
    <div style={{ position: "absolute", inset: 0, zIndex: 4, pointerEvents: "none", textAlign: "center" }}>
      <motion.div initial={big ? { y: y0, scale: 2.6, opacity: 0 } : { y: y0 - 60, scale: K ? SMALL : 1, opacity: 0 }} animate={{ y: y0, scale: K && !big ? SMALL : 1, opacity: 1 }} transition={how}
        style={{ position: "absolute", left: 0, right: 0, top: 0, display: "flex", justifyContent: "center", transformOrigin: "50% 0" }}>
        {!K && name && (<div style={{ fontFamily: TITLE, fontSize: 19, fontWeight: 700, lineHeight: "20px", letterSpacing: 1, color: "#fde68a", textShadow: "0 2px 0 rgba(0,0,0,0.7), 0 2px 10px rgba(0,0,0,0.7)" }}>{name}</div>)}
        {K && (<div style={{ filter: K.glow }}>
          <div style={{ position: "relative", boxSizing: "border-box", height: CREST_H, minWidth: 190, padding: K.pad, borderRadius: K.clip ? 0 : 18, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", background: K.bg, border: K.border, clipPath: K.clip, overflow: "hidden" }}>
            {/* too small to read once it's at the top, so it folds away and leaves the name the room */}
            <motion.div initial={false} animate={{ height: big ? 17 : 0, opacity: big ? 1 : 0 }} transition={move} style={{ fontSize: 12, fontWeight: 900, letterSpacing: 4, lineHeight: "17px", color: K.tagCol, overflow: "hidden", whiteSpace: "nowrap" }}>{K.tag}</motion.div>
            <div style={{ fontFamily: TITLE, fontSize: fitType(name, Math.min(scr.w - 90, 520), K.size), fontWeight: 700, lineHeight: 1.05, color: K.col, textShadow: K.ink, whiteSpace: "nowrap" }}>{name}</div>
            {big && !REDUCED_MOTION && (<motion.div aria-hidden initial={{ x: "-140%" }} animate={{ x: "140%" }} transition={{ delay: 0.3, duration: 0.9, ease: "easeInOut" }}
              style={{ position: "absolute", inset: 0, background: "linear-gradient(105deg,transparent 30%,rgba(255,255,255,0.8) 48%,transparent 66%)" }} />)}
          </div>
        </div>)}
      </motion.div>
      <motion.div initial={big ? { y: y0 + h + 60, opacity: 0 } : { y: y0 + h - 50, opacity: 0 }} animate={{ y: y0 + h + (big ? 16 : 9), opacity: 1 }} transition={big ? Object.assign({ delay: 0.12 }, land) : how}
        style={{ position: "absolute", left: 0, right: 0, top: 0 }}>
        <span style={{ display: "inline-block", padding: "4px 15px", background: props.color, color: "#fff", borderRadius: 4, transform: "skewX(-12deg)", boxShadow: "0 4px 14px rgba(0,0,0,0.5)" }}>
          <span style={{ display: "inline-block", transform: "skewX(12deg)", fontFamily: TITLE, fontSize: 15, fontWeight: 600, letterSpacing: 0.4, lineHeight: 1.2, textShadow: "0 1px 2px rgba(0,0,0,0.45)" }}>{props.round}</span>
        </span>
      </motion.div>
      {big && K && (<div style={{ position: "absolute", left: "50%", top: y0 + CREST_H / 2 }}><Sparks count={32} spread={250} delay={0.18} colors={K.sparks} zIndex={3} /></div>)}
    </div>
  );
}
