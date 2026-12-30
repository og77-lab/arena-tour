/* ═══ StartTalent ═══ Your granny's starting talent: points to spread over the six stats before you ride (10 for a new
   granny, and once for older saves). Any split is allowed — all in one stat is fine. Levels add to what you have. */

import { useState } from "react";
import { createPortal } from "react-dom";
import { STATS } from "../models/constants";
import { C, BODY, HEAD, title2, button2 } from "../ui/theme";
import { StatIcon } from "./Icons";

function step(on, gold) { return { width: 44, height: 44, flexShrink: 0, border: gold ? "none" : "1px solid rgba(63,42,29,0.14)", borderRadius: 14, background: gold ? "linear-gradient(180deg,#ffd75e,#f5a311)" : "#fff", color: C.ink, fontFamily: HEAD, fontWeight: 600, fontSize: 24, lineHeight: 1, cursor: on ? "pointer" : "default", opacity: on ? 1 : 0.35, touchAction: "manipulation" }; }

export default function StartTalent(props) {
  var total = props.points || 10, have = props.tr || {};
  var _a = useState({}), add = _a[0], setAdd = _a[1];
  var used = Object.keys(add).reduce(function (s, k) { return s + add[k]; }, 0), left = total - used;
  function bump(k, d) {
    setAdd(function (cur) {
      var spent = Object.keys(cur).reduce(function (t, x) { return t + cur[x]; }, 0);
      if (d > 0 && spent >= total) return cur;
      var n = Object.assign({}, cur); n[k] = Math.max(0, (n[k] || 0) + d); if (!n[k]) delete n[k]; return n;
    });
  }
  return createPortal(
    <div role="dialog" aria-modal="true" aria-label="Starting talent" style={{ position: "fixed", inset: 0, zIndex: 5000, background: "rgba(28,18,8,0.6)", display: "flex", alignItems: "flex-end", justifyContent: "center", fontFamily: BODY, color: C.text, textAlign: "left" }}>
      <div style={{ width: "100%", maxWidth: 520, maxHeight: "94%", display: "flex", flexDirection: "column", borderRadius: "24px 24px 0 0", background: "#fff", overflow: "hidden" }}>
        <div style={{ padding: "18px 16px 12px", borderBottom: "1px solid " + C.line }}>
          <div style={title2(23)}>What's she good at?</div>
          <div style={{ fontSize: 14, fontWeight: 700, lineHeight: 1.42, color: C.textSoft, marginTop: 5 }}>Spread {total} points any way you like, even all on one skill. You'll train the rest later.</div>
          <div aria-hidden style={{ display: "flex", gap: 4, marginTop: 11 }}>{Array.from({ length: total }).map(function (_, i) { return (<span key={i} style={{ flex: 1, height: 10, borderRadius: 5, background: i < used ? C.gold : "#efe3c4" }} />); })}</div>
        </div>
        <div style={{ flex: 1, minHeight: 0, overflowY: "auto", padding: "0 16px" }}>
          {STATS.map(function (s, i) {
            var lv = (have[s.k] || 0) + (add[s.k] || 0);
            return (
              <div key={s.k} style={{ display: "flex", alignItems: "center", gap: 9, padding: "10px 0", borderTop: i ? "1px solid " + C.line : "none" }}>
                <StatIcon k={s.k} size={28} />
                <div style={{ flex: 1, minWidth: 0 }}><div style={title2(16.5)}>{s.label}</div><div style={{ marginTop: 2, fontSize: 13.5, fontWeight: 700, lineHeight: 1.35, color: C.textSoft }}>Each point: {s.per}</div></div>
                <button aria-label={"Take one from " + s.label} onClick={function () { bump(s.k, -1); }} disabled={!add[s.k]} style={step(!!add[s.k])}>−</button>
                <span style={Object.assign(title2(20, add[s.k] ? C.goldInk : C.text), { width: 26, textAlign: "center" })}>{lv}</span>
                <button aria-label={"Add one to " + s.label} onClick={function () { bump(s.k, 1); }} disabled={!left} style={step(!!left, true)}>+</button>
              </div>
            );
          })}
        </div>
        <div style={{ padding: "12px 16px calc(env(safe-area-inset-bottom) + 14px)", borderTop: "1px solid " + C.line }}><button onClick={function () { if (!left) props.onDone(add); }} disabled={!!left} style={button2(left ? "ghost" : "gold", { width: "100%", fontSize: 18 })}>{left ? left + (left === 1 ? " point" : " points") + " left to spread" : "That's my granny"}</button></div>
      </div>
    </div>, document.body);
}
