/* ═══ BracketView ═══ The draw, one round at a time: a tab per round, every match big enough to read, your own match
   (or hers, when the draw comes from the history) lit and scrolled to. A line joins two matches whose winners meet next. */

import * as React from "react";
import { createPortal } from "react-dom";
import { TIERS, RN5, RN6 } from "../models/constants";
import { sh } from "../models/formulas";
import { C, BODY, HEAD, card2, title2, cap2 } from "../ui/theme";
import { Face, PLAYER_PALETTE, paletteFor } from "./Rider";
import Icon from "./Icons";
import { HurtName } from "./InjuryMark";

const { useState, useEffect, useRef } = React;

var TAB = { "Round of 64": "R64", "Round of 32": "R32", "Round of 16": "R16", "Quarterfinals": "Quarters", "Semifinals": "Semis", "Final": "Final" };

function RiderLine(props) {
  var p = props.p, won = props.won, out = props.decided && !won, lit = props.lit;
  if (!p) return (<div style={{ height: 40, display: "flex", alignItems: "center", padding: "0 12px", fontSize: 14, color: C.textMuted, fontWeight: 700 }}>{props.wait || "Nobody"}</div>);
  var inner = (<>
    <span style={{ opacity: out ? 0.55 : 1, display: "inline-flex" }}><Face palette={p.isP ? PLAYER_PALETTE : paletteFor(p.id, props.rank || 500)} size={28} /></span>
    <span style={{ flex: 1, minWidth: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", fontSize: 15, fontWeight: won || lit ? 900 : 700, color: lit ? C.goldInk : out ? C.textMuted : C.text }}><HurtName inj={props.inj} size={18}>{p.isP ? props.playerName : sh(p.name)}</HurtName></span>
    {props.rank ? (<span style={{ fontSize: 12.5, fontWeight: 800, color: C.textMuted }}>#{props.rank}</span>) : null}
    <span style={{ width: 18, display: "inline-flex", color: C.green, fontWeight: 900 }}>{won ? "✓" : ""}</span>
  </>);
  var st = { display: "flex", alignItems: "center", gap: 9, width: "100%", height: 40, padding: "0 8px 0 9px", boxSizing: "border-box", border: "none", background: "none", textAlign: "left", fontFamily: BODY };
  return props.onPick && !p.isP ? (<button onClick={function () { props.onPick(p); }} style={Object.assign(st, { cursor: "pointer" })}>{inner}</button>) : (<div style={st}>{inner}</div>);
}

export default function BracketView(props) {
  var ts = props.ts, focus = props.focusId || 1, ranks = props.ranks || {};
  var tier = TIERS[ts.tierIdx] || TIERS[0], names = tier.rounds === 6 ? RN6 : RN5, past = ts.done && ts.round < 0;
  var isF = function (p) { return !!p && (p.isP ? 1 : p.id) === focus; };
  var hurt = function (p) { return p && props.hurts ? props.hurts(p) : null; }; /* the live draw only: an old one says nothing about today */
  var has = function (m) { return !!m && (isF(m.a) || isF(m.b)); };
  /* the round to open on: the last one the lit rider played in */
  var last = 0; ts.bracket.forEach(function (rd, i) { if ((rd || []).some(has)) last = i; });
  var _r = useState(last), r = _r[0], setR = _r[1];
  var mine = useRef(null), list = useRef(null);
  useEffect(function () { if (mine.current) mine.current.scrollIntoView({ block: "center" }); else if (list.current) list.current.scrollTop = 0; }, [r]);

  /* the round after the one being played: whoever is through, and who could still join her */
  var rounds = ts.bracket.slice(), cur = rounds[rounds.length - 1] || [];
  if (rounds.length < tier.rounds && cur.length > 1) {
    var next = [], either = function (m) { return m && m.a && m.b ? (m.a.isP ? "You" : sh(m.a.name)) + " or " + (m.b.isP ? "you" : sh(m.b.name)) : "To be decided"; };
    for (var i = 0; i < cur.length; i += 2) next.push({ a: cur[i].w, b: (cur[i + 1] || {}).w, wa: either(cur[i]), wb: either(cur[i + 1]), soon: true });
    rounds.push(next);
  }
  var rd = rounds[r] || [], pairs = []; for (var j = 0; j < rd.length; j += 2) pairs.push(rd.slice(j, j + 2));
  var fin = rounds[tier.rounds - 1] && rounds[tier.rounds - 1][0], champ = fin && fin.w;

  function box(m, k) {
    var me = has(m), live = me && !m.w && !m.soon && !ts.done;
    return (
      <div key={k} ref={me ? mine : null} style={card2({ padding: 0, borderRadius: 14, overflow: "hidden", background: me ? "#fffbeb" : "#fff", boxShadow: me ? "0 0 0 2px " + C.gold + ", 0 6px 18px rgba(245,158,11,0.22)" : "0 1px 2px rgba(63,42,29,0.07), 0 3px 10px rgba(63,42,29,0.07)" })}>
        {live && (<div style={{ padding: "4px 12px", background: C.gold, color: C.ink, fontSize: 12.5, fontWeight: 900 }}>Your next match</div>)}
        <RiderLine p={m.a} wait={m.wa} won={!!(m.w && m.a && m.w.id === m.a.id)} decided={!!m.w} lit={isF(m.a)} inj={hurt(m.a)} rank={m.a && ranks[m.a.isP ? 1 : m.a.id]} playerName={props.playerName} onPick={props.onPick} />
        <div style={{ height: 1, background: C.line, margin: "0 10px" }} />
        <RiderLine p={m.b} wait={m.wb} won={!!(m.w && m.b && m.w.id === m.b.id)} decided={!!m.w} lit={isF(m.b)} inj={hurt(m.b)} rank={m.b && ranks[m.b.isP ? 1 : m.b.id]} playerName={props.playerName} onPick={props.onPick} />
      </div>
    );
  }

  return createPortal(
    <div role="dialog" aria-label="The draw" onClick={props.onClose} style={{ position: "fixed", inset: 0, zIndex: 1000, background: "rgba(28,25,23,0.55)", display: "flex", justifyContent: "center", fontFamily: BODY }}>
      <div onClick={function (e) { e.stopPropagation(); }} style={{ width: "100%", maxWidth: 520, height: "100%", background: C.page, display: "flex", flexDirection: "column", textAlign: "left" }}>
        <div style={{ padding: "14px 14px 10px", background: "#fff", boxShadow: "0 1px 0 rgba(63,42,29,0.08)" }}>
          <div style={{ display: "flex", alignItems: "flex-start", gap: 10 }}>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={Object.assign(title2(22), { overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" })}>{props.title || ts.eventName || tier.name}</div>
              <div style={Object.assign(cap2(C.textSoft), { fontSize: 13, marginTop: 3 })}>{props.sub ? props.sub + " · " : ""}{(ts.bracket[0] || []).length * 2} riders{champ ? " · won by " + (champ.isP ? "you" : sh(champ.name)) : ""}</div>
            </div>
            <button onClick={props.onClose} aria-label="Close" style={{ width: 38, height: 38, borderRadius: 19, border: "none", background: C.cardWarm, color: C.ink, cursor: "pointer", display: "inline-flex", alignItems: "center", justifyContent: "center", fontSize: 18, fontWeight: 900 }}>✕</button>
          </div>
          <div role="tablist" style={{ display: "flex", gap: 4, marginTop: 12 }}>
            {names.map(function (n, i) {
              var on = i === r, open = !!rounds[i];
              return (<button key={n} role="tab" aria-selected={on} disabled={!open} onClick={function () { setR(i); }} style={{ flex: "1 1 auto", padding: "9px 2px", borderRadius: 11, border: "none", background: on ? C.night : C.cardWarm, color: on ? "#fff" : open ? C.text : "#a79c8c", fontFamily: HEAD, fontWeight: 600, fontSize: 13, cursor: open ? "pointer" : "default" }}>{TAB[n]}</button>);
            })}
          </div>
        </div>
        <div ref={list} style={{ flex: 1, overflowY: "auto", padding: "14px 14px 30px" }}>
          <div style={{ fontSize: 13.5, fontWeight: 700, color: C.textSoft, marginBottom: 10 }}>
            {(rd[0] || {}).soon ? "Not ridden yet. This is who could meet whom." : r === tier.rounds - 1 ? "The last two standing." : "A line joins two matches: the winners meet next."}{past && props.onPick ? " Tap a name for her profile." : ""}
          </div>
          {pairs.map(function (pr, i) {
            return (
              <div key={r + "-" + i} style={{ display: "flex", marginBottom: 16 }}>
                <div style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column", gap: 8 }}>{pr.map(box)}</div>
                {pr.length > 1 && (<div aria-hidden style={{ width: 12, display: "flex", flexDirection: "column", justifyContent: "center" }}><div style={{ height: "50%", border: "2px solid " + C.lineStrong, borderLeft: "none", borderRadius: "0 10px 10px 0" }} /></div>)}
              </div>
            );
          })}
          {r === tier.rounds - 1 && champ && (
            <div style={card2({ display: "flex", alignItems: "center", gap: 12, background: "linear-gradient(160deg,#fffbeb,#fde68a)" })}>
              <Face palette={champ.isP ? PLAYER_PALETTE : paletteFor(champ.id, ranks[champ.id] || 500)} size={52} />
              <div style={{ flex: 1, minWidth: 0 }}><div style={cap2(C.goldInk)}>Champion</div><div style={title2(21)}>{champ.isP ? props.playerName : sh(champ.name)}</div></div>
              <Icon name="trophy" size={34} />
            </div>)}
        </div>
      </div>
    </div>,
    document.body
  );
}
