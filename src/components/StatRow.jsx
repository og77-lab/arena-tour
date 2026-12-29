/* ═══ StatRow ═══ One stat in the gym: its level, how it stands against the riders near you, and the button that trains
   it. A tap on the row opens what the stat does, what the next level brings and when it's worth it. */

import { useState } from "react";
import { C, button } from "../ui/theme";
import { StatIcon } from "./Icons";
import { EffectList } from "./Effect";

export default function StatRow(props) {
  var st = props.st, lv = props.lv, cap = props.cap, own = props.own, rv = props.rival || 0, max = lv >= cap, gap = Math.round((lv - rv) * 10) / 10;
  var _o = useState(false), open = _o[0], setOpen = _o[1];
  var stand = gap > 0.4 ? ["▲ ahead", C.greenInk] : gap < -0.4 ? ["▼ behind", C.redInk] : ["level", C.textMuted];
  return (
    <div style={{ padding: "10px 0", borderTop: "1px dashed " + C.line }}>
      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
        <button onClick={function () { setOpen(!open); }} aria-expanded={open} style={{ flex: 1, minWidth: 0, border: "none", background: "none", padding: 0, textAlign: "left", cursor: "pointer", fontFamily: "inherit" }}>
          <span style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 7 }}>
            <StatIcon k={st.k} size={20} /><b style={{ fontSize: 15.5, color: C.text, fontWeight: 900 }}>{st.label}</b>
            <span style={{ fontSize: 13, fontWeight: 800, color: C.textSoft }}>{lv}/{cap}{cap > own ? " 🧬" : ""}</span>
            <span style={{ marginLeft: "auto", fontSize: 12, fontWeight: 900, color: stand[1], whiteSpace: "nowrap" }}>{stand[0]}</span>
            <span aria-hidden style={{ color: C.textMuted, fontWeight: 900, transform: open ? "rotate(90deg)" : "none", transition: "transform 0.15s" }}>›</span>
          </span>
          <span style={{ position: "relative", display: "flex", gap: 2 }}>
            {Array.from({ length: cap }).map(function (_, i) { return (<span key={i} style={{ flex: 1, height: 8, borderRadius: 2, background: i < lv ? st.col : i >= own ? "#e9d5ff" : "#efe3c4" }} />); })}
            <span title="Average of riders ranked near you" style={{ position: "absolute", top: -3, height: 14, width: 3, borderRadius: 2, background: C.ink, left: "calc(" + Math.min(100, rv / cap * 100) + "% - 1.5px)" }} />
          </span>
        </button>
        <button onClick={props.onTrain} disabled={!props.can} aria-label={max ? st.label + " at max" : "Train " + st.label + " for " + props.cost + " points"}
          style={button(props.can ? "gold" : "ghost", { padding: "10px 0", width: 74, fontSize: 14, flexShrink: 0, opacity: props.can ? 1 : 0.6, cursor: props.can ? "pointer" : "default" })}>{max ? "MAX" : props.cost + " TP"}</button>
      </div>
      {open && (
        <div style={{ marginTop: 9, padding: "9px 11px", borderRadius: 12, background: C.cardWarm }}>
          <div style={{ fontSize: 13, color: C.text, fontWeight: 700, lineHeight: 1.4 }}>{st.what}{st.el ? " (" + st.el + ")" : ""}.</div>
          <div style={{ display: "grid", gridTemplateColumns: "auto 1fr", columnGap: 8, rowGap: 3, fontSize: 12.5, color: C.textSoft, marginTop: 6, lineHeight: 1.35 }}>
            <span style={{ fontWeight: 900, color: C.goldInk }}>{max ? "At max" : "Next level"}</span><span>{max ? "Lv " + lv + ", no more levels" : (<EffectList list={props.effect} />)}</span>
            <span style={{ fontWeight: 900, color: C.goldInk }}>Train it if</span><span>{st.best.charAt(0).toLowerCase() + st.best.slice(1)}</span>
            <span style={{ fontWeight: 900, color: C.goldInk }}>Vs rivals</span><span>You <b style={{ color: C.text }}>{lv}</b> · riders near you ≈ <b style={{ color: C.text }}>{rv.toFixed(1)}</b> (the dark tick)</span>
          </div>
        </div>)}
    </div>
  );
}
