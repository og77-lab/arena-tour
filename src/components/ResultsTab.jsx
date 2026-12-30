/* ═══ ResultsTab ═══ My results: one season at a time. What it came to, every tournament you rode in it (tap one for its
   draw), and the roll of season champions. */

import { useState } from "react";
import { TIERS } from "../models/constants";
import { riderWeeks } from "../engine/history";
import { sh } from "../models/formulas";
import { C, card2, title2, button2, money } from "../ui/theme";
import Icon from "./Icons";

var SOFT = { fontSize: 14, fontWeight: 700, lineHeight: 1.42, color: C.textSoft };
var STEP = { width: 44, height: 44, flexShrink: 0, display: "inline-flex", alignItems: "center", justifyContent: "center", border: "none", borderRadius: 14, background: "#f7ecd0", cursor: "pointer" };
function idle(t) { return t.roundName === "Rested" || t.roundName === "Not qualified"; }
function won(t) { return !!(t.winner && t.winner.isP); }

/* each result's draw, when the game still keeps it. The same name can come round twice in a season, so both lists are
   walked newest first and every draw is used once */
function withDraws(list, weeks) {
  var used = {};
  return list.map(function (t) {
    var i = weeks.findIndex(function (w, k) { return !used[k] && !w.none && !w.rest && w.s === t.season && w.tier === t.tier && w.name === t.eventName; });
    if (i < 0 || idle(t)) return { t: t, w: null };
    used[i] = 1; return { t: t, w: weeks[i] };
  });
}

export default function ResultsTab(props) {
  var S = props.S, all = (S.tHist || []).slice().reverse(), now = S.sNum || 1, seasons = [now].concat(all.map(function (t) { return t.season; })).filter(function (s, i, a) { return s && a.indexOf(s) === i; }).sort(function (a, b) { return b - a; });
  var [s, setS] = useState(all.length ? all[0].season || now : now), at = Math.max(0, seasons.indexOf(s)), rows = withDraws(all, riderWeeks(S.hist, 1)).filter(function (r) { return r.t.season === seasons[at]; }), rode = rows.filter(function (r) { return !idle(r.t); });
  var elder = (S.family || []).filter(function (g) { return seasons[at] >= g.s0 && seasons[at] <= g.s1; })[0], defended = rode.some(function (r) { return r.t.defending > 0; });
  function sum(k) { return rows.reduce(function (a, r) { return a + (r.t[k] || 0); }, 0); }
  function step(d, label) { var to = seasons[at + d]; return (<button aria-label={label} disabled={to == null} onClick={function () { setS(to); }} style={Object.assign({}, STEP, { opacity: to == null ? 0.35 : 1, transform: d > 0 ? "scaleX(-1)" : "none" })}><Icon name="chevron" size={20} /></button>); }
  var nums = [[rode.length, rode.length === 1 ? "event" : "events"], [rode.filter(function (r) { return won(r.t); }).length, "won"], [sum("pPts").toLocaleString(), "points"], [money(sum("money")), "prizes"]];
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
      <div style={card2({ padding: "12px 12px 14px" })}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          {step(1, "The season before")}
          <div style={{ flex: 1, minWidth: 0, textAlign: "center" }}><div style={title2(22)}>Season {seasons[at]}</div><div style={Object.assign({}, SOFT, { marginTop: 2 })}>{elder ? "Ridden by " + elder.name : seasons[at] === now ? "This season so far" : "Finished"}</div></div>
          {step(-1, "The season after")}
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "0.8fr 0.8fr 1.2fr 1.2fr", gap: 4, marginTop: 14 }}>{nums.map(function (x) { return (<div key={x[1]} style={{ textAlign: "center", minWidth: 0 }}><div style={title2(20, C.goldInk)}>{x[0]}</div><div style={{ marginTop: 3, fontSize: 13.5, fontWeight: 800, color: C.textSoft }}>{x[1]}</div></div>); })}</div>
      </div>

      <div style={card2({ padding: "14px 15px 5px" })}>
        <div style={title2(18)}>Tournaments</div>
        <div style={Object.assign({}, SOFT, { margin: "4px 0 10px" })}>{!rows.length ? "Nothing ridden this season yet." : defended ? "Under the points: how that compares with the same week a season earlier." : rows.some(function (r) { return r.w; }) ? "Tap one for its whole draw." : "Newest first."}</div>
        {rows.map(function (r, i) { return (<Line key={i} r={r} onOpen={r.w ? function () { props.onDraw(r.w); } : null} />); })}
      </div>
      <Champions list={S.champs || []} start={props.start} />
    </div>
  );
}

function Line(props) {
  var t = props.r.t, w = props.r.w, T = TIERS[t.tier] || TIERS[0], off = idle(t), champ = won(t), d = t.netChange || 0;
  var did = off ? (t.roundName === "Rested" ? "Rested" : "Didn't qualify") : champ ? (<b style={{ color: C.goldInk }}>Champion 🏆</b>) : t.roundName === "Final" ? "Runner-up" : "Out in the " + (t.roundName || "first round").toLowerCase();
  return (<button disabled={!w} onClick={props.onOpen} style={{ display: "flex", alignItems: "center", gap: 11, width: "100%", boxSizing: "border-box", padding: "11px 0", border: "none", borderTop: "1px solid " + C.line, background: "none", textAlign: "left", fontFamily: "inherit", color: C.text, cursor: w ? "pointer" : "default" }}>
    <span aria-hidden style={{ width: 11, height: 11, borderRadius: 6, background: T.col, flexShrink: 0, opacity: off ? 0.4 : 1 }} />
    <span style={{ flex: 1, minWidth: 0 }}>
      <span style={{ display: "block", fontSize: 15.5, fontWeight: 800, lineHeight: 1.3 }}>{t.eventName || T.name}</span>
      <span style={{ display: "block", marginTop: 1, fontSize: 13.5, fontWeight: 700, lineHeight: 1.4, color: C.textSoft }}>{w && w.label.indexOf(T.name) === 0 ? w.label : T.name + (w ? ", " + w.label : "")}{t.money > 0 ? (<>, <b style={{ color: C.greenInk }}>{money(t.money)}</b></>) : ""}</span>
      <span style={{ display: "block", fontSize: 14, fontWeight: 700, lineHeight: 1.4, color: C.textSoft }}>{did}{!champ && !off && t.winner ? ", won by " + sh(t.winner.name) : ""}</span>
    </span>
    <span style={{ textAlign: "right", flexShrink: 0 }}><span style={Object.assign(title2(17, t.pPts ? C.text : C.textMuted), { display: "block" })}>{(t.pPts || 0).toLocaleString()}</span>{t.defending > 0 && (<span style={{ display: "block", marginTop: 3, fontSize: 13.5, fontWeight: 800, color: d > 0 ? C.greenInk : d < 0 ? C.redInk : C.textSoft }}>{d > 0 ? "▲ " + d.toLocaleString() : d < 0 ? "▼ " + (-d).toLocaleString() : "the same"}</span>)}</span>
    {w && (<Icon name="chevron" size={15} />)}
  </button>);
}

function Champions(props) {
  var list = props.list.slice().sort(function (a, b) { return b.s - a.s; }), [all, setAll] = useState(false);
  if (!list.length) return null;
  return (<div style={card2({ padding: "14px 15px 5px" })}>
    <div style={{ display: "flex", alignItems: "center", gap: 9 }}><Icon name="crown" size={25} /><span style={title2(18)}>Season champions</span></div>
    <div style={Object.assign({}, SOFT, { margin: "4px 0 10px" })}>Who won the Season Finals, year by year.</div>
    {(all ? list : list.slice(0, 5)).map(function (c) { return (<div key={c.s} style={{ display: "flex", alignItems: "baseline", gap: 10, padding: "10px 0", borderTop: "1px solid " + C.line, fontSize: 15 }}><span style={{ width: 84, flexShrink: 0, fontWeight: 700, color: C.textSoft }}>Season {c.s}</span><span style={{ flex: 1, minWidth: 0, fontWeight: 800, color: c.isP ? C.goldInk : C.text }}>{c.name}{c.isP ? (c.s >= props.start ? " (you)" : " (your family)") : ""}</span></div>); })}
    {list.length > 5 && (<button onClick={function () { setAll(!all); }} style={button2("ghost", { width: "100%", margin: "8px 0 9px", fontSize: 15.5, padding: "11px 14px" })}>{all ? "Show fewer" : "All " + list.length + " seasons"}</button>)}
  </div>);
}
