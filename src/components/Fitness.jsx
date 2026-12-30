/* ═══ Fitness ═══ The two meters in one line, for headers (the big ones are in TrainTab), and the crowd love sheet */

import { fitOf, fitColor } from "../engine/fitness";
import { C, BODY, HEAD, card2, title2, button2 } from "../ui/theme";
import Icon from "./Icons";
import { fanChain } from "../engine/social";
import { fansOf } from "../engine/fans";
import { useState } from "react";
import { createPortal } from "react-dom";
import { motion } from "framer-motion";
import FanRules from "./FanRules";

/* One-line version for headers: 👵 78 🐓 64 */
export function FitnessMini(props) {
  var f = props.fit || fitOf(props.player);
  return (
    <span style={{ fontWeight: 900, whiteSpace: "nowrap" }}>
      <span style={{ color: fitColor(f.g) }}>👵{f.g}</span> <span style={{ color: fitColor(f.r) }}>🐓{f.r}</span>
    </span>
  );
}

/* Crowd love, opened from Home: the score, why it moved this week, what it gives you and where it is heading */
/* What your crowd love gives you right now, and where it's heading — plain lines, real numbers */
export function FanChain(props) {
  var c = props.c, e = c.edge, row = { fontSize: 12.5, lineHeight: 1.4, marginTop: 3 };
  return (
    <div style={{ marginTop: 8, padding: "9px 11px", borderRadius: 14, background: "#fff1f2", color: C.textSoft }}>
      <div style={{ fontFamily: HEAD, fontSize: 14, fontWeight: 600, color: "#9f1239" }}>What {c.fans} gives you</div>
      <div style={row}>• <b style={{ color: C.greenInk }}>+{c.tp} training points</b> a week from sponsors</div>
      <div style={row}>• Riders near your rank have about ❤️ {c.typLove}. Against them: {e > 0.05 ? (<b style={{ color: C.greenInk }}>your gold zone +{e.toFixed(1)}%</b>) : e < -0.05 ? (<b style={{ color: C.redInk }}>her gold zone +{(-e).toFixed(1)}%</b>) : (<b>no edge either way</b>)}{Math.abs(e) > 0.05 ? " (×2 on the last strike with the match on the line)" : ""}</div>
      <div style={{ fontFamily: HEAD, fontSize: 14, fontWeight: 600, color: "#9f1239", marginTop: 8 }}>Where it's heading</div>
      <div style={row}>Each week it slides 10% toward <b>{c.settle}</b> ({c.base} for your rank{c.lift ? (<span> + <b style={{ color: C.greenInk }}>{c.lift}</b> for your fame: wins, titles and good interviews</span>) : ""}), then your results move it.</div>
    </div>
  );
}

export function FansCard(props) {
  var p = props.player, fans = fansOf(p), w = p.fansWeek;
  var d = w ? fans - w.before : 0, rs = useState(false), open = rs[0];
  return (
    <div style={card2({})}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}><Icon name="heart" size={22} /><span style={title2(17)}>Crowd love</span></span>
      </div>
      <div style={{ display: "flex", alignItems: "baseline", gap: 8, marginTop: 4 }}>
        <span style={{ fontFamily: HEAD, fontSize: 32, fontWeight: 600, color: "#be123c", lineHeight: 1 }}>{fans}<span style={{ fontSize: 14, color: C.textMuted, fontWeight: 600 }}> / 100</span></span>
        {w && (<span style={{ fontSize: 14, fontWeight: 900, color: d > 0 ? C.greenInk : d < 0 ? C.redInk : C.textMuted }}>{d > 0 ? "▲ +" + d : d < 0 ? "▼ " + d : "±0"} this week</span>)}
      </div>
      {w && w.parts && w.parts.length > 0 && (<div style={{ fontSize: 12, fontWeight: 800, color: C.textSoft, marginTop: 2 }}>
        {w.parts.map(function (x, i) { return (<span key={i}>{i ? " · " : ""}{x[0]} <b style={{ color: x[1] > 0 ? C.greenInk : C.redInk }}>{x[1] > 0 ? "+" : ""}{x[1]}</b></span>); })}
      </div>)}
      <FanChain c={fanChain(p, props.rank)} />
      <button onClick={function () { rs[1](!open); }} style={{ marginTop: 8, width: "100%", padding: "9px 8px", borderRadius: 12, border: "none", background: open ? "#ffe4e6" : "#fff1f2", color: "#9f1239", fontWeight: 600, fontSize: 14, fontFamily: HEAD, cursor: "pointer" }}>📜 {open ? "Hide the rules" : "All the crowd love rules"}</button>
      {open && (<div style={{ marginTop: 6 }}><FanRules /></div>)}
    </div>
  );
}

export function CrowdSheet(props) {
  return createPortal(
    <div onClick={props.onClose} style={{ position: "fixed", inset: 0, zIndex: 900, background: "rgba(28,18,8,0.55)", display: "flex", alignItems: "flex-end", justifyContent: "center", fontFamily: BODY }}>
      <motion.div role="dialog" aria-label="Crowd love" onClick={function (e) { e.stopPropagation(); }} initial={{ y: 60, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: 0.22 }}
        style={{ width: "100%", maxWidth: 520, maxHeight: "88%", overflowY: "auto", boxSizing: "border-box", padding: "12px 12px calc(16px + env(safe-area-inset-bottom))", borderRadius: "24px 24px 0 0", background: C.page }}>
        <FansCard player={props.player} rank={props.rank} />
        <button onClick={props.onClose} style={button2("ghost", { width: "100%", marginTop: 12 })}>Close</button>
      </motion.div>
    </div>, document.body);
}
