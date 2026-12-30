/* ═══ HallOfFame ═══ The tour's marble hall. Two rooms: who is in it and who is on course (The Hall), and what your own
   career still needs (Your way in). The rules and the points are engine/aging's; this only shows them. */

import { useState } from "react";
import { C, HEAD, card2, title2 } from "../ui/theme";
import { HOF_POINTS } from "../engine/aging";
import { SLAMS } from "../engine/events";
import { crownsOf } from "../engine/family";
import { Face, PLAYER_PALETTE, paletteFor, withKit, lookPalette } from "./Rider";
import CareerRecord from "./CareerRecord";
import Segments from "./Segments";
import Room from "./Room";

var GOLD = "linear-gradient(135deg,#b45309,#fbbf24 40%,#92400e 70%,#fde68a)";
var SOFT = { fontSize: 14, fontWeight: 700, lineHeight: 1.45, color: C.textSoft };
function short(n) { return (n || "").split(" the ")[0]; }
function plural(n, one, many) { return n + " " + (n === 1 ? one : many || one + "s"); }

/* One niche: a bust on its plinth, or a plinth still waiting */
function Niche(props) {
  var g = props.g, big = props.big, s = big ? 88 : 66;
  return (
    <div style={{ width: big ? "34%" : "27%", display: "flex", flexDirection: "column", alignItems: "center" }}>
      <div style={{ position: "relative", width: "100%", height: big ? 142 : 114, borderRadius: "999px 999px 0 0", background: "radial-gradient(ellipse at 50% 38%,#fff4cf 0,#d9b978 38%,#7a5a3a 100%)", boxShadow: "inset 0 7px 14px rgba(30,14,6,0.6), 0 0 0 5px #efe6d6, 0 0 0 7px #c9bba4", display: "flex", alignItems: "flex-end", justifyContent: "center" }}>
        {g ? (<span style={{ padding: 4, borderRadius: "50%", background: GOLD, boxShadow: "0 5px 10px rgba(30,14,6,0.45)", marginBottom: 8, lineHeight: 0 }}><Face palette={faceOf(g)} size={s} /></span>)
          : (<span style={{ marginBottom: 22, fontFamily: HEAD, fontWeight: 700, fontSize: 38, color: "rgba(63,42,29,0.4)" }}>?</span>)}
      </div>
      <div style={{ width: "112%", boxSizing: "border-box", padding: "5px 3px 6px", background: "linear-gradient(180deg,#fbf6ec,#d8ccb6)", borderRadius: "4px 4px 0 0", boxShadow: "0 3px 8px rgba(30,14,6,0.35)", textAlign: "center", fontSize: 13, fontWeight: 900, color: C.ink, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{g ? short(g.name) : "Vacant"}</div>
    </div>
  );
}
function faceOf(g) { return g.isP ? withKit(lookPalette(g.look), g.kit) : paletteFor(g.id, 1); }

function Bar(props) {
  return (<div style={{ height: 12, borderRadius: 6, background: "#efe3c4", overflow: "hidden" }}><div style={{ width: Math.min(100, props.v / props.of * 100) + "%", height: "100%", borderRadius: 6, background: props.v >= props.of ? C.green : "linear-gradient(90deg,#fcd34d,#f59e0b)" }} /></div>);
}

/* A granny in the Hall: her plaque, and her whole career behind it */
function Plaque(props) {
  var g = props.g, _o = useState(false), open = _o[0], setOpen = _o[1];
  return (
    <div style={card2({ padding: 0, overflow: "hidden", boxShadow: g.isP ? "inset 0 0 0 2.5px " + C.gold + ", 0 6px 18px rgba(63,42,29,0.09)" : card2().boxShadow })}>
      <button onClick={function () { setOpen(!open); }} aria-expanded={open} style={{ display: "flex", alignItems: "center", gap: 13, width: "100%", boxSizing: "border-box", padding: 13, border: "none", background: "none", textAlign: "left", cursor: "pointer", fontFamily: "inherit" }}>
        <span style={{ padding: 4, borderRadius: "50%", background: GOLD, lineHeight: 0, flexShrink: 0 }}><Face palette={faceOf(g)} size={58} /></span>
        <span style={{ flex: 1, minWidth: 0 }}>
          <span style={Object.assign(title2(18), { display: "block" })}>{g.name}</span>
          <span style={{ display: "block", marginTop: 3, fontSize: 14, fontWeight: 800, lineHeight: 1.35, color: C.goldInk }}>{g.hof}</span>
          <span style={{ display: "block", marginTop: 2, fontSize: 13, fontWeight: 700, color: C.textSoft }}>{g.isP ? "Your family. " : ""}Retired after season {g.s1 || g.s}, {plural(g.y, "season")} on tour</span>
        </span>
        <span aria-hidden style={{ fontSize: 20, fontWeight: 900, color: C.goldInk, transform: open ? "rotate(90deg)" : "none", transition: "transform .2s" }}>›</span>
      </button>
      {open && (<div style={{ padding: "11px 13px 14px", borderTop: "1px solid " + C.line }}><CareerRecord r={g.isP ? Object.assign({}, g, { crowns: crownsOf(props.S, g.s0, g.s1) }) : Object.assign({}, g, { tt: Object.assign({}, g.tt, g.gsTitles ? { 5: g.gsTitles } : {}) })} /></div>)}
    </div>
  );
}

function Course(props) {
  var g = props.g;
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "11px 0", borderTop: "1px solid " + C.line }}>
      <Face palette={g.isP ? withKit(PLAYER_PALETTE, props.S.player.kit) : paletteFor(g.id, 1)} size={46} />
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ display: "flex", alignItems: "baseline", gap: 8 }}><span style={Object.assign(title2(16), { flex: 1, minWidth: 0 })}>{g.name}{g.isP ? " (you)" : ""}</span><span style={{ fontFamily: HEAD, fontWeight: 600, fontSize: 15, color: g.bound ? C.greenInk : C.goldInk, whiteSpace: "nowrap" }}>{g.bound ? (g.isP ? "You're in" : "She's in") : g.pts + " of " + g.bar}</span></div>
        <div style={{ margin: "6px 0 5px" }}><Bar v={g.bound ? g.bar : g.pts} of={g.bar} /></div>
        <div style={{ fontSize: 13, fontWeight: 700, lineHeight: 1.35, color: C.textSoft }}>{g.line}{g.y ? (g.line ? ", " : "") + plural(g.y, "season") + " on tour" : ""}</div>
      </div>
    </div>
  );
}

var COUNTS = [["gs", "Grand Slam"], ["world", "World title"], ["no1", "Year-end No. 1"], ["masters", "Masters title"], ["t500", "Tour 500 title"], ["careerSlam", "All four Slams"], ["peak1", "Reaching No. 1"]];

function WayIn(props) {
  var me = props.me, left = me.bar - me.pts, parts = me.parts || {}, got = COUNTS.filter(function (x) { return parts[x[0]]; }), not = COUNTS.filter(function (x) { return !parts[x[0]]; });
  function row(x) { var n = parts[x[0]] || 0, P = HOF_POINTS[x[0]], once = x[0] === "careerSlam" || x[0] === "peak1"; return (
    <div key={x[0]} style={{ display: "flex", alignItems: "baseline", gap: 8, padding: "7px 0", borderTop: "1px solid " + C.line, fontSize: 14.5, fontWeight: 800, color: n ? C.text : C.textMuted }}><span style={{ flex: 1 }}>{x[1]}</span><span style={{ fontSize: 13.5, fontWeight: 700, color: C.textSoft }}>{n ? (once ? "" : n + " × " + P) : once ? "" : "each"}</span><span style={Object.assign(title2(17, n ? C.goldInk : C.textMuted), { minWidth: 34, textAlign: "right" })}>{n ? n * P : "+" + P}</span></div>); }
  function route(name, v, of, extra) { return (
    <div key={name} style={{ padding: "11px 0", borderTop: "1px solid " + C.line }}>
      <div style={{ display: "flex", alignItems: "baseline", gap: 8, marginBottom: extra ? 8 : 7 }}><span style={{ flex: 1, fontSize: 14.5, fontWeight: 800 }}>{name}</span><span style={title2(16, v >= of ? C.greenInk : C.goldInk)}>{v} of {of}</span></div>
      {extra || (<Bar v={v} of={of} />)}
    </div>); }
  var won = SLAMS.map(function (x, i) { return !!(me.gsSet & (1 << i)); }), nWon = won.filter(Boolean).length;
  return (<>
    <div style={card2({ padding: "15px 14px 9px" })}>
      <div style={{ display: "flex", alignItems: "center", gap: 13 }}>
        <Face palette={withKit(PLAYER_PALETTE, props.S.player.kit)} size={56} />
        <div style={{ minWidth: 0 }}><div style={title2(24)}>{me.pts} <span style={{ fontSize: 16, color: C.textSoft }}>of {me.bar} points</span></div>
          <div style={Object.assign({}, SOFT, { marginTop: 3 })}>{me.bound ? "You're in. The plinth is ordered: it's yours the day you retire." : me.pts ? left + " more and you're in the day you retire." : "Every granny in here started on nought."}</div></div>
      </div>
      <div style={{ margin: "13px 0 11px" }}><Bar v={me.pts} of={me.bar} /></div>
      {got.map(row)}
      {not.length > 0 && (<div style={{ paddingTop: got.length ? 12 : 4, paddingBottom: 5, fontSize: 13.5, fontWeight: 800, color: C.textSoft }}>{got.length ? "What else counts" : "What counts"}</div>)}
      {not.map(row)}
    </div>
    <div style={card2({ padding: "15px 14px 5px" })}>
      <div style={title2(19)}>Or one of these, on its own</div>
      <div style={Object.assign({}, SOFT, { margin: "4px 0 11px" })}>Any one gets you in, whatever your points.</div>
      {route("All four Grand Slams", nWon, 4, (<div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 6 }}>{SLAMS.map(function (x, i) { return (<span key={i} style={{ padding: "7px 9px", borderRadius: 10, fontSize: 13, fontWeight: 800, lineHeight: 1.25, background: won[i] ? "#fef3c7" : "#f5f1e8", color: won[i] ? C.goldInk : C.textMuted }}>{won[i] ? "✓ " : ""}{x.name}</span>); })}</div>))}
      {route("Eight Grand Slam titles", Math.min(8, parts.gs || 0), 8)}
      {route("Year-end No. 1, three seasons running", Math.min(3, me.streak || 0), 3)}
    </div>
  </>);
}

export default function HallOfFame(props) {
  var S = props.S, hof = (S.hof || []).slice().reverse(), cand = props.candidates || [], _t = useState("hall"), tab = _t[0], setTab = _t[1];
  return (
    <Room label="Hall of Fame" onClose={props.onClose}>
      <div style={{ position: "relative", margin: "-10px -10px 0", padding: "16px 14px 0", overflow: "hidden", background: "linear-gradient(180deg,#5b2333 0,#7c2d3c 60%,#8d3a48 100%)" }}>
        <div style={{ color: "#fff", paddingRight: 54 }}><div style={title2(26, "#fff")}>Hall of Fame</div><div style={{ fontSize: 14, fontWeight: 800, marginTop: 4, color: "#fcd9a0" }}>{hof.length ? plural(hof.length, "granny", "grannies") + " in, and in for good" : "Three plinths, no grannies. Dusted every Thursday."}</div></div>
        <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-around", marginTop: 20 }}><Niche g={hof[1]} /><Niche g={hof[0]} big /><Niche g={hof[2]} /></div>
        <div aria-hidden style={{ height: 24, margin: "0 -14px", background: "repeating-linear-gradient(90deg,#f3ead9 0 44px,#4b3a30 44px 88px)", boxShadow: "inset 0 8px 10px rgba(30,14,6,0.35)" }} />
      </div>
      <div style={{ marginBottom: -12 }}><Segments value={tab} onChange={setTab} items={[{ id: "hall", icon: "crown", label: "The Hall" }, { id: "you", icon: "granny", label: "Your way in" }]} /></div>
      {tab === "you" ? (<WayIn S={S} me={props.me} />) : (<>
        {hof.length ? hof.map(function (g, i) { return (<Plaque key={i} g={g} S={S} />); })
          : (<div style={card2({ padding: "15px 14px" })}><div style={title2(18)}>Nobody has made it yet</div><div style={Object.assign({}, SOFT, { marginTop: 5 })}>A granny is inducted the day she retires, if her career was worth {props.me.bar} points. Rivals and your own family alike.</div></div>)}
        {cand.length > 0 && (<div style={card2({ padding: "15px 14px 5px" })}><div style={Object.assign(title2(19), { marginBottom: 11 })}>On course</div>{cand.map(function (g) { return (<Course key={g.id} g={g} S={S} />); })}</div>)}
      </>)}
    </Room>
  );
}
