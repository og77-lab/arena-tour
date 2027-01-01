/* ═══ RanksTab ═══ The world rankings: where you stand and who's next, then the riders around you or the top fifty, with
   the two cuts that matter (the Season Finals and the Grand Slams) drawn across the list. Tap a rider for her profile. */

import { useState } from "react";
import { sh } from "../models/formulas";
import { SLAM_CUT } from "../engine/fans";
import { C, HEAD, card2, title2, button2 } from "../ui/theme";
import { Face, PLAYER_PALETTE, paletteFor } from "./Rider";
import Icon from "./Icons";
import { HurtName } from "./InjuryMark";
import Segments from "./Segments";

var FINALS_CUT = 16, SOFT = { fontSize: 14, fontWeight: 700, lineHeight: 1.42, color: C.textSoft };
var MEDAL = ["linear-gradient(180deg,#fde68a,#f59e0b)", "linear-gradient(180deg,#f1f5f9,#a8b3c4)", "linear-gradient(180deg,#fed7aa,#d9783a)"];
function n(x) { return (x || 0).toLocaleString(); }

export default function RanksTab(props) {
  var S = props.S, list = props.ranked, me = list.findIndex(function (p) { return p.isP; }), [mode, setMode] = useState("me"), [more, setMore] = useState({ up: 4, down: 10 });
  var from = mode === "top" ? 0 : Math.max(0, me - more.up), to = mode === "top" ? Math.min(50, list.length) : Math.min(list.length, me + more.down + 1), rows = list.slice(from, to);
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
      <Standing S={S} list={list} me={me} onOpen={function () { props.onRider(list[me], me + 1); }} />
      <div style={{ marginBottom: -12 }}><Segments value={mode} onChange={function (m) { setMode(m); setMore({ up: 4, down: 10 }); }} items={[{ id: "me", icon: "granny", label: "Around you" }, { id: "top", icon: "crown", label: "Top 50" }]} /></div>
      <div style={card2({ padding: "4px 12px" })}>
        {from > 0 && (<More onClick={function () { setMore({ up: more.up + 25, down: more.down }); }}>Show #{Math.max(1, from - 24)} to #{from}</More>)}
        {rows.map(function (p, i) { var r = from + i + 1; return (<div key={p.isP ? "me" : p.id}>
          {i > 0 && r === FINALS_CUT + 1 && (<Cut>Season Finals: the top {FINALS_CUT}</Cut>)}
          {i > 0 && r === SLAM_CUT + 1 && (<Cut>Grand Slams: the top {SLAM_CUT}</Cut>)}
          <Rider p={p} rank={r} S={S} first={i === 0 || r === FINALS_CUT + 1 || r === SLAM_CUT + 1} onOpen={function () { props.onRider(p, r); }} />
        </div>); })}
        {mode === "me" && to < list.length && (<More onClick={function () { setMore({ up: more.up, down: more.down + 25 }); }}>Show #{to + 1} to #{Math.min(list.length, to + 25)}</More>)}
      </div>
      <button onClick={props.onWorld} style={card2({ display: "flex", alignItems: "center", gap: 12, width: "100%", boxSizing: "border-box", textAlign: "left", cursor: "pointer", color: C.text })}><Icon name="globe" size={32} /><span style={{ flex: 1, minWidth: 0 }}><span style={Object.assign(title2(17), { display: "block" })}>World leaderboard</span><span style={Object.assign({}, SOFT, { display: "block", marginTop: 2 })}>How your career compares with other players'</span></span><Icon name="chevron" size={17} /></button>
    </div>
  );
}

function More(props) { return (<button onClick={props.onClick} style={button2("ghost", { width: "100%", margin: "9px 0", fontSize: 15.5, padding: "11px 14px" })}>{props.children}</button>); }
function Cut(props) { return (<div style={{ display: "flex", alignItems: "center", gap: 9, padding: "5px 0", fontSize: 13.5, fontWeight: 900, color: C.goldInk, whiteSpace: "nowrap" }}><span aria-hidden style={{ flex: 1, height: 2, background: C.gold }} />▲ {props.children}<span aria-hidden style={{ flex: 1, height: 2, background: C.gold }} /></div>); }

/* Your place, how it moved, who's either side of you and how far the Finals are */
function Standing(props) {
  var S = props.S, L = props.list, i = props.me, p = L[i], h = (S.player.rankHist || []).filter(function (x) { return x > 0; }), d = h.length > 1 ? h[h.length - 2] - h[h.length - 1] : 0, up = L[i - 1], down = L[i + 1], inF = i < FINALS_CUT, edge = L[inF ? FINALS_CUT : FINALS_CUT - 1], gap = edge ? Math.abs((p.sp || 0) - (edge.sp || 0)) : 0;
  function line(q, txt) { return (<div style={{ display: "flex", alignItems: "baseline", gap: 8, padding: "9px 0", borderTop: "1px solid " + C.line, fontSize: 15, fontWeight: 700 }}><span style={{ flex: 1, minWidth: 0 }}>{txt} <b>{sh(q.name)}</b></span><span style={title2(17)}>{n(Math.abs((q.sp || 0) - (p.sp || 0)))}</span></div>); }
  return (
    <div style={card2({ padding: "14px 15px 6px" })}>
      <button onClick={props.onOpen} style={{ display: "flex", alignItems: "center", gap: 12, width: "100%", padding: "0 0 12px", border: "none", background: "none", textAlign: "left", cursor: "pointer", fontFamily: "inherit", color: C.text }}>
        <Face palette={PLAYER_PALETTE} size={58} />
        <span style={{ flex: 1, minWidth: 0 }}><span style={Object.assign(title2(26), { display: "block" })}>World #{i + 1}</span><span style={{ display: "block", marginTop: 4, fontSize: 14, fontWeight: 800, color: d > 0 ? C.greenInk : d < 0 ? C.redInk : C.textSoft }}>{d > 0 ? "Up " + d + " after the last event" : d < 0 ? "Down " + -d + " after the last event" : "Holding your place"}</span></span>
        <span style={{ textAlign: "right", flexShrink: 0 }}><span style={Object.assign(title2(21, C.goldInk), { display: "block" })}>{n(p.sp)}</span><span style={{ fontSize: 13.5, fontWeight: 700, color: C.textSoft }}>points</span></span>
      </button>
      {up && line(up, "Behind")}{down && line(down, "Ahead of")}
      {edge && (<div style={{ padding: "9px 0", borderTop: "1px solid " + C.line, fontSize: 14, fontWeight: 800, lineHeight: 1.4, color: inF ? C.greenInk : C.textSoft }}>{inF ? "In the Season Finals places, " + n(gap) + " points clear of #" + (FINALS_CUT + 1) + "." : n(gap) + " points from the Season Finals, for the top " + FINALS_CUT + "."}</div>)}
    </div>
  );
}

function Rider(props) {
  var p = props.p, r = props.rank, S = props.S, me = p.isP, h = !me && S.player.h2h ? S.player.h2h[p.id] || [] : [], w = h.filter(function (e) { return e.w; }).length, riv = !me && S.player.rival && S.player.rival.id === p.id, s = p.skill || 0;
  var sub = me ? "That's you" : (s > 80 ? "Elite" : s > 60 ? "Strong" : s > 40 ? "Average" : "Developing") + " aim";
  return (
    <button onClick={props.onOpen} data-me-row={me ? "1" : undefined} style={{ display: "flex", alignItems: "center", gap: 10, width: me ? "calc(100% + 16px)" : "100%", margin: me ? "0 -8px" : 0, padding: me ? "9px 8px" : "9px 0", boxSizing: "border-box", border: "none", borderTop: props.first || me ? "none" : "1px solid " + C.line, borderRadius: me ? 13 : 0, background: me ? C.goldSoft : "none", textAlign: "left", cursor: "pointer", fontFamily: "inherit", color: C.text }}>
      <span style={{ width: r > 999 ? 42 : 34, flexShrink: 0, textAlign: "center", fontFamily: HEAD, fontWeight: 600, fontSize: 16, color: C.textSoft }}>{r < 4 ? (<span style={{ display: "inline-block", width: 32, height: 32, borderRadius: 16, lineHeight: "32px", fontSize: 17, color: C.ink, background: MEDAL[r - 1] }}>{r}</span>) : r}</span>
      <Face palette={me ? PLAYER_PALETTE : paletteFor(p.id, r)} size={42} />
      <span style={{ flex: 1, minWidth: 0 }}><span style={Object.assign(title2(16.5), { display: "block", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", lineHeight: 1.25 })}><HurtName inj={me ? S.player.inj : p.inj} size={18}>{me ? S.pName : sh(p.name)}</HurtName></span><span style={{ display: "block", marginTop: 1, fontSize: 13.5, fontWeight: 700, lineHeight: 1.35, color: C.textSoft }}>{riv ? (<b style={{ color: C.redInk }}>Your arch-rival</b>) : sub}{h.length ? (<>, <span style={{ whiteSpace: "nowrap" }}>{w * 2 > h.length ? "you lead " + w + "–" + (h.length - w) : w * 2 < h.length ? "she leads " + (h.length - w) + "–" + w : "level at " + w + "–" + w}</span></>) : null}</span></span>
      <span style={title2(17)}>{n(p.sp)}</span>
    </button>
  );
}
