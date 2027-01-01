/* ═══ TourneyRoom ═══ The riders' tent: the screen between matches. Who's next, how you compare today, what a win is
   worth and who it leads to; the whole draw and her full report are one tap away. Then the two endings: a tournament's
   (TourneyEnd) and the season Finals' (FinalsEnd). The Finals use the same tent, with your group's table in it. */

import * as React from "react";
import { C, BODY, HEAD, card2, title2, cap2, button2, money } from "../ui/theme";
import { HN, HC, HI } from "../models/constants";
import { sh } from "../models/formulas";
import { fitColor, fitWord } from "../engine/fitness";
import { conditionOf } from "../engine/events";
import { enterMatch, leaveMatch } from "../music";
import { Face, PLAYER_PALETTE, paletteFor, withKit } from "./Rider";
import { LiveRider, ArenaPic, Curtain, fetchArt } from "./introKit";
import { LaneRow } from "./Lanes";
import Icon from "./Icons";
import { HurtName } from "./InjuryMark";

const { useEffect, useRef, useState } = React;

export var GLASS = { display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 6, height: 38, padding: "0 13px", borderRadius: 999, border: "none", background: "rgba(255,251,235,0.95)", color: C.ink, fontFamily: HEAD, fontWeight: 600, fontSize: 15, cursor: "pointer", boxShadow: "0 2px 8px rgba(28,18,8,0.25)" };
var HEADLINE = { fontFamily: HEAD, fontWeight: 600, fontSize: 17, color: C.text, margin: "0 0 8px" };
var oneLine = { overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" };
function pts(n) { return Math.round(n || 0).toLocaleString(); }

/* The painted ground across the top, with whoever stands on it */
export function Scene(props) {
  return (
    <div style={{ position: "relative", height: props.h, margin: "-10px -10px 0", overflow: "hidden", background: "#6b4a2a" }}>
      <ArenaPic arena={props.arena} top={props.top} />
      <div aria-hidden style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg,rgba(28,18,8,0.72) 0,rgba(28,18,8,0.05) 52%)" }} />
      {props.children}
      <div style={{ position: "absolute", left: 14, right: 12, top: 12, display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 10 }}>
        <div style={{ minWidth: 0, textAlign: "left", color: "#fff", textShadow: "0 2px 6px rgba(28,18,8,0.7)" }}>
          <div style={{ fontFamily: HEAD, fontWeight: 700, fontSize: props.title.length > 19 ? 19 : 23, lineHeight: 1.1 }}>{props.title}</div>
          <div style={{ fontWeight: 800, fontSize: 14, marginTop: 3 }}>{props.sub}</div>
        </div>
        <div style={{ display: "flex", gap: 6, flexShrink: 0 }}>{props.tools}</div>
      </div>
    </div>
  );
}

/* The way to the cup: a stop per round, with what you hold once you've won it */
function Road(props) {
  return (
    <div style={{ display: "flex", gap: 0, marginTop: 2 }}>
      {props.steps.map(function (s, i) {
        var done = s.state === "won", cur = s.state === "now", lost = s.state === "lost";
        return (
          <div key={i} style={{ flex: 1, minWidth: 0, position: "relative", textAlign: "center" }}>
            {i > 0 && (<span aria-hidden style={{ position: "absolute", left: "-50%", right: "50%", top: 12, height: 4, zIndex: 0, background: done || cur || lost ? C.gold : "#efe3c4" }} />)}
            <span style={{ position: "relative", zIndex: 1, margin: "0 auto", display: "flex", alignItems: "center", justifyContent: "center", width: 28, height: 28, borderRadius: 14, boxSizing: "border-box", fontSize: 14, fontWeight: 900,
              background: done ? C.gold : cur ? C.night : lost ? C.red : "#fff", color: done ? C.ink : "#fff", border: done || cur || lost ? "none" : "3px solid #efe3c4", boxShadow: cur ? "0 0 0 4px " + C.goldSoft : "none" }}>{done ? "✓" : lost ? "✕" : cur ? (<span style={{ width: 10, height: 10, borderRadius: 5, background: C.goldSoft }} />) : ""}</span>
            <span style={{ display: "block", marginTop: 5, fontSize: 13, fontWeight: 900, color: cur ? C.text : done ? C.goldInk : C.textMuted }}>{s.label}</span>
            {s.pts != null && (<span style={{ display: "block", fontSize: 12, fontWeight: 700, color: cur ? C.text : C.textMuted }}>{pts(s.pts)}</span>)}
          </div>
        );
      })}
    </div>
  );
}

/* One thing compared: yours, what it is, hers; the better one is green when it's yours and red when it's hers */
function Compare(props) {
  var b = props.better, big = { fontFamily: HEAD, fontWeight: 600, fontSize: 19 };
  return (
    <div style={{ display: "grid", gridTemplateColumns: "1fr auto 1fr", alignItems: "center", gap: 10, padding: "6px 0", borderTop: "1px solid " + C.line }}>
      <span style={Object.assign({}, big, { textAlign: "left", color: b > 0 ? C.greenInk : C.text })}>{props.you}</span>
      <span style={{ fontSize: 13.5, fontWeight: 800, color: C.textSoft, textAlign: "center" }}>{props.label}{props.sub && (<span style={{ display: "block", fontSize: 12, fontWeight: 700, color: C.textMuted }}>{props.sub}</span>)}</span>
      <span style={Object.assign({}, big, { textAlign: "right", color: b < 0 ? C.redInk : C.text })}>{props.foe}</span>
    </div>
  );
}

/* The two or three abilities that differ most, in words */
function edges(sc) {
  var list = sc.stats.filter(function (s) { return s.k; }).map(function (s) { return { n: s.label.replace(/ \(.*/, ""), d: s.you - s.foe }; });
  var pick = function (sign) { return list.filter(function (x) { return x.d * sign > 0; }).sort(function (a, b) { return (b.d - a.d) * sign; }).slice(0, 2).map(function (x) { return x.n + " +" + Math.abs(x.d); }).join(", "); };
  return { you: pick(1), foe: pick(-1) };
}

function useGo(go, off) {
  var ref = useRef(null); ref.current = off ? null : go;
  useEffect(function () {
    function key(e) { if (e.repeat || (e.code !== "Space" && e.key !== "Enter") || !ref.current) return; var t = e.target; if (t && /INPUT|TEXTAREA/.test(t.tagName)) return; e.preventDefault(); ref.current(); }
    window.addEventListener("keydown", key); return function () { window.removeEventListener("keydown", key); };
  }, []);
}

/* The one button, always on screen */
function Bottom(props) {
  return (<>
    <div style={{ height: 92 }} />
    <div style={{ position: "fixed", left: 0, right: 0, bottom: 0, zIndex: 20, padding: "18px 14px calc(14px + env(safe-area-inset-bottom))", background: "linear-gradient(180deg,rgba(255,248,231,0),#fff8e7 34%)", pointerEvents: "none" }}>
      <button onClick={props.onClick} style={button2(props.kind || "gold", { display: "block", width: "100%", maxWidth: 492, margin: "0 auto", fontSize: 19, padding: "15px 18px", pointerEvents: "auto" })}>{props.children}</button>
    </div>
  </>);
}

/* props: title, round, bestOf, arena, you {name, kit}, scout, cond, road [{label, state, pts}], prize {pts, money}, prizeTitle, next, news,
   hurt, coach, resume, group (Finals only), onGo, onDraw, onReport, onHelp, busy (a sheet is open over it) */
export default function TourneyRoom(props) {
  var sc = props.scout, y = sc.you || {}, h = sc.h2h, cd = conditionOf(props.cond || "classic"), e = edges(sc), b = sc.bars;
  var fit = sc.stats.filter(function (s) { return s.who === "fitness"; }), mean = function (k) { return fit.length ? Math.round(fit.reduce(function (a, s) { return a + s[k]; }, 0) / fit.length) : 0; };
  useEffect(function () { enterMatch(); window.scrollTo(0, 0); return leaveMatch; }, []); /* still inside the tournament: the menu's music stays off */
  /* out of the tent through a dip to dark, so the opening starts from black and never from the match board; its pictures are asked for while you read */
  var _off = useState(false), off = _off[0], setOff = _off[1], mine = withKit(PLAYER_PALETTE, props.you.kit);
  useEffect(function () { fetchArt(props.arena, 3, [mine, sc.palette]); }, []);
  function go() { if (!off) setOff(true); }
  useGo(go, props.busy);
  var fy = mean("you"), ff = mean("foe");
  return (
    <div style={{ fontFamily: BODY, display: "flex", flexDirection: "column", gap: 12, textAlign: "left" }}>
      <Scene h={236} top={-72} arena={props.arena} title={props.title} sub={props.round + " · best of " + props.bestOf}
        tools={(<><button onClick={props.onDraw} style={GLASS}><Icon name="map" size={18} />{props.group ? "Groups" : "Draw"}</button><button onClick={props.onHelp} aria-label="How it works" style={Object.assign({}, GLASS, { width: 38, padding: 0 })}><Icon name="question" size={20} /></button></>)}>
        <span style={{ position: "absolute", left: "0%", bottom: 30, width: "50%", display: "flex", justifyContent: "center" }}><LiveRider palette={mine} width={172} inj={sc.myInj} /></span>
        <span style={{ position: "absolute", right: "0%", bottom: 30, width: "50%", display: "flex", justifyContent: "center" }}><LiveRider palette={sc.palette} width={172} flip={true} inj={sc.inj} /></span>
      </Scene>

      {/* who's next */}
      <div style={card2({ position: "relative", marginTop: -34, borderRadius: 22, padding: "13px 16px 12px" })}>
        {sc.rival && (<div style={{ margin: "-1px 0 10px", padding: "7px 12px", borderRadius: 11, background: "#ffe4e6", color: "#9f1239", fontSize: 14, fontWeight: 900, textAlign: "center" }}>😤 Your arch-rival. {h.w > h.l ? "You lead the feud." : h.w < h.l ? "She's got your number." : "All square."}</div>)}
        <div style={{ display: "grid", gridTemplateColumns: "1fr auto 1fr", alignItems: "center", gap: 8 }}>
          <div style={{ minWidth: 0 }}><div style={Object.assign(title2(props.you.name.length > 12 ? 17 : 20), oneLine)}><HurtName inj={sc.myInj} size={19}>{props.you.name}</HurtName></div><div style={Object.assign(cap2(C.textSoft), { fontSize: 13.5 })}>World #{y.rank}</div></div>
          <span style={{ fontFamily: HEAD, fontWeight: 700, fontStyle: "italic", fontSize: 19, color: C.gold }}>VS</span>
          <div style={{ minWidth: 0, textAlign: "right" }}><div style={Object.assign(title2(sc.name.length > 12 ? 17 : 20), oneLine)}><HurtName inj={sc.inj} size={19} align="flex-end">{sc.name}</HurtName></div><div style={Object.assign(cap2(C.textSoft), { fontSize: 13.5 })}>World #{sc.rank}</div></div>
        </div>
        <div style={{ textAlign: "center", fontSize: 13.5, fontWeight: 800, color: C.textSoft, margin: "8px 0 9px" }}>
          {h.w + h.l === 0 ? "You've never met" : (<>You've met {h.w + h.l === 1 ? "once" : h.w + h.l === 2 ? "twice" : h.w + h.l + " times"}: <b style={{ color: h.w >= h.l ? C.greenInk : C.redInk }}>{h.w}–{h.l}</b></>)} · difficulty <b style={{ color: sc.diff.col }}>{sc.diff.label}</b>
        </div>
        <Compare label="Gold zone" sub="wider is better" you={b.you.zone.toFixed(1) + "%"} foe={b.foe.zone.toFixed(1) + "%"} better={Math.round((b.you.zone - b.foe.zone) * 10)} />
        <Compare label="Bar speed" sub="slower is better" you={Math.round(b.you.speed) + "%"} foe={Math.round(b.foe.speed) + "%"} better={Math.round(b.foe.speed) - Math.round(b.you.speed)} />
        <Compare label="Fitness" sub="granny and rooster" you={fy + "%"} foe={ff + "%"} better={fy - ff} />
        {(e.you || e.foe) && (<div style={{ borderTop: "1px solid " + C.line, padding: "9px 0 2px", fontSize: 14, fontWeight: 700, color: C.textSoft, lineHeight: 1.45 }}>
          {e.you && (<div><b style={{ color: C.greenInk }}>Your edge:</b> {e.you}</div>)}
          {e.foe && (<div><b style={{ color: C.redInk }}>Her edge:</b> {e.foe}</div>)}
        </div>)}
        <button onClick={props.onReport} style={button2("ghost", { width: "100%", marginTop: 10, padding: "11px 14px", fontSize: 15.5, display: "flex", alignItems: "center", justifyContent: "center", gap: 8, boxShadow: "none", background: C.cardWarm })}><Icon name="magnifier" size={19} />Her full report</button>
      </div>

      {props.coach && (<div style={card2({ display: "flex", alignItems: "center", gap: 10, background: "#eff6ff", fontSize: 14, fontWeight: 800, lineHeight: 1.4 })}><span aria-hidden style={{ fontSize: 24 }}>📣</span><span>Coach Hettie: green is where you're stronger, red is where she is. Then off you go!</span></div>)}
      {(props.walks || []).map(function (w) { return (<div key={w.name} style={card2({ background: "#f0fdf4", color: C.greenInk, fontSize: 14, fontWeight: 800, lineHeight: 1.4 })}>Walkover! {sh(w.name)} withdrew hurt ({w.why.toLowerCase()}), so you're in the {w.to} without a strike.</div>); })}
      {props.hurt && (<div style={card2({ background: "#fef2f2", color: C.redInk, fontSize: 14, fontWeight: 800, lineHeight: 1.4 })}>🩹 Ouch! {props.hurt}</div>)}
      {!props.hurt && fy < 45 && (<div style={card2({ background: "#fff7ed", color: fitColor(fy), fontSize: 14, fontWeight: 800, lineHeight: 1.4 })}>You're {fitWord(fy).toLowerCase()}. Fitness only comes back after the tournament.</div>)}

      {props.group}

      {/* what a win is worth, and where it leads */}
      <div style={card2()}>
        <div style={HEADLINE}>{props.prizeTitle}</div>
        {props.prize && (<div style={{ display: "flex", gap: 8, marginBottom: 12 }}>
          <span style={{ flex: 1, padding: "8px 12px", borderRadius: 13, background: "#fffbeb" }}><b style={title2(20, C.goldInk)}>+{pts(props.prize.pts)}</b><span style={{ fontSize: 13.5, fontWeight: 800, color: C.textSoft }}> points</span></span>
          <span style={{ flex: 1, padding: "8px 12px", borderRadius: 13, background: "#f0fdf4" }}><b style={title2(20, C.greenInk)}>+{money(props.prize.money)}</b></span>
        </div>)}
        <Road steps={props.road} />
        {props.road[0].pts != null && (<div style={{ fontSize: 12.5, fontWeight: 700, color: C.textMuted, marginTop: 6, textAlign: "center" }}>your points here after each win</div>)}
        {props.next && (<div style={{ fontSize: 14, fontWeight: 700, color: C.textSoft, marginTop: 11, lineHeight: 1.4 }}>{props.next}</div>)}
      </div>

      {cd.key !== "classic" && (<div style={card2({ padding: "11px 12px" })}><LaneRow cond={props.cond} /></div>)}
      {props.news && (<div style={card2({ display: "flex", alignItems: "center", gap: 11, padding: "11px 13px" })}>{props.news.face}<span style={{ minWidth: 0, fontSize: 14, fontWeight: 700, color: C.textSoft, lineHeight: 1.4 }}><b style={{ display: "block", color: C.text, fontWeight: 900 }}>{props.news.title}</b>{props.news.text}</span></div>)}
      {off && (<Curtain onDone={props.onGo} />)}
      <Bottom kind="red" onClick={go}>{props.resume ? "Back to set " + props.resume + " →" : props.isFinal ? "🏆 Ride the final" : "To the lanes →"}</Bottom>
    </div>
  );
}

/* ── endings ── */
function Stat(props) {
  return (<div style={{ flex: 1, minWidth: 0, padding: "10px 6px", borderRadius: 14, background: props.bg || C.cardWarm, textAlign: "center" }}><div style={title2(String(props.v).length > 7 ? 18 : 22, props.col)}>{props.v}</div><div style={{ fontSize: 13, fontWeight: 800, color: C.textSoft, marginTop: 3 }}>{props.label}</div></div>);
}

function Results(props) {
  return (
    <div style={card2()}>
      <div style={HEADLINE}>Your matches</div>
      {props.log.slice().reverse().map(function (m, i) {
        return (
          <div key={i} style={{ display: "flex", alignItems: "center", gap: 11, padding: "9px 0", borderTop: i ? "1px solid " + C.line : "none" }}>
            {m.oppId ? (<Face palette={paletteFor(m.oppId, m.oppRank || 500)} size={38} />) : null}
            <span style={{ flex: 1, minWidth: 0 }}><span style={Object.assign({ display: "block", fontSize: 15.5, fontWeight: 900, color: C.text }, oneLine)}>{sh(m.opp)}{m.oppRank ? (<span style={{ color: C.textMuted, fontWeight: 700, fontSize: 13.5 }}> #{m.oppRank}</span>) : null}</span><span style={{ fontSize: 13, fontWeight: 700, color: C.textSoft }}>{m.round}</span></span>
            <span style={{ textAlign: "right" }}><span style={{ display: "block", fontFamily: HEAD, fontWeight: 600, fontSize: 17, color: m.won ? C.greenInk : C.redInk }}>{m.walk ? "Walkover" : (m.won ? "Won " : "Lost ") + (m.sc || "")}</span>{m.pts > 0 && (<span style={{ fontSize: 13, fontWeight: 800, color: C.goldInk }}>+{pts(m.pts)} pts</span>)}</span>
          </div>
        );
      })}
    </div>
  );
}

/* props: title, arena, you {name, kit}, won, outIn (the round you lost), log, pts, money, def, champ {name, id, rank}, road, hurt, onDraw, onDone */
export function TourneyEnd(props) {
  var net = props.pts - props.def, beat = props.log.filter(function (m) { return !m.won; })[0], wins = props.log.length - (beat ? 1 : 0);
  useGo(props.onDone, props.busy);
  useEffect(function () { window.scrollTo(0, 0); }, []);
  return (
    <div style={{ fontFamily: BODY, display: "flex", flexDirection: "column", gap: 12, textAlign: "left" }}>
      <Scene h={250} top={-66} arena={props.arena} title={props.title} sub={props.won ? "Champion" : "Your tournament is over"} tools={(<button onClick={props.onDraw} style={GLASS}><Icon name="map" size={18} />Draw</button>)}>
        <span style={{ position: "absolute", left: 0, right: 0, bottom: 28, display: "flex", justifyContent: "center" }}><LiveRider palette={withKit(PLAYER_PALETTE, props.you.kit)} width={200} pose={props.won ? "cheer" : "idle"} inj={props.inj} /></span>
        {props.won && (<span style={{ position: "absolute", right: "9%", bottom: 40 }}><Icon name="trophy" size={64} style={{ filter: "drop-shadow(0 4px 8px rgba(28,18,8,0.5))" }} /></span>)}
      </Scene>
      <div style={card2({ position: "relative", marginTop: -34, borderRadius: 22, padding: "15px 16px", textAlign: "center" })}>
        <div style={Object.assign(title2(27, props.won ? C.goldInk : C.text), { fontWeight: 700 })}>{props.won ? "You won it!" : props.withdrew ? "Out injured" : "Out in the " + props.outIn}</div>
        <div style={{ fontSize: 14.5, fontWeight: 700, color: C.textSoft, margin: "5px 0 13px", lineHeight: 1.4 }}>
          {props.withdrew ? props.withdrew + ". Nobody beat you: you had to withdraw after " + wins + (wins === 1 ? " win" : " wins") + ", and you keep everything you'd won." : props.won ? wins + " matches, " + wins + " grannies in the hay." : (beat ? sh(beat.opp) + " beat you" + (beat.sc ? " " + beat.sc.split("-").reverse().join("–") : "") + (wins ? ", after " + wins + (wins === 1 ? " win." : " wins.") : ".") : "")}
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <Stat v={pts(props.pts)} label="points" col={C.goldInk} bg="#fffbeb" />
          <Stat v={money(props.money)} label="prize money" col={C.greenInk} bg="#f0fdf4" />
        </div>
        {props.def > 0 && (<div style={{ marginTop: 11, padding: "9px 12px", borderRadius: 13, background: net >= 0 ? "#f0fdf4" : "#fef2f2", fontSize: 14, fontWeight: 700, color: C.textSoft, lineHeight: 1.4 }}>You won {pts(props.def)} here last season, so your total {net === 0 ? "stays where it was." : (<>goes <b style={{ color: net > 0 ? C.greenInk : C.redInk }}>{net > 0 ? "up" : "down"} by {pts(Math.abs(net))}</b>.</>)}</div>)}
      </div>
      {props.hurt && (<div style={card2({ background: "#fef2f2", color: C.redInk, fontSize: 14, fontWeight: 800, lineHeight: 1.4 })}>🩹 Ouch! {props.hurt}</div>)}
      {!props.won && props.champ && (
        <button onClick={props.onDraw} style={card2({ display: "flex", alignItems: "center", gap: 12, width: "100%", cursor: "pointer", textAlign: "left", background: "linear-gradient(160deg,#fffbeb,#fdeebb)" })}>
          <Face palette={paletteFor(props.champ.id, props.champ.rank || 500)} size={46} />
          <span style={{ flex: 1, minWidth: 0 }}><span style={Object.assign(cap2(C.goldInk), { display: "block", fontSize: 13 })}>Went on to win it</span><span style={Object.assign(title2(18), oneLine, { display: "block" })}>{sh(props.champ.name)}</span></span><Icon name="trophy" size={28} />
        </button>)}
      <div style={card2()}><Road steps={props.road} /></div>
      <Results log={props.log} />
      <Bottom onClick={props.onDone}>Back to the tour →</Bottom>
    </div>
  );
}

/* ── the Finals ── */
/* A house in order: wins first. Level on wins, the matches between the riders who are level decide; if those are level too
   (three beat each other in a ring), the higher-ranked one, which is the order the houses are drawn in. */
function amongLevel(h, gm) {
  var on = {}; h.forEach(function (p) { on[p.id] = p; });
  var won = {}; (gm || []).forEach(function (m) { if (m.w && on[m.a.id] && on[m.b.id] && on[m.a.id].gW === on[m.b.id].gW) won[m.w.id] = (won[m.w.id] || 0) + 1; });
  return won;
}
export function groupOrder(h, gm) { var won = amongLevel(h, gm); return h.slice().sort(function (a, b) { return (b.gP - a.gP) || ((won[b.id] || 0) - (won[a.id] || 0)); }); }
/* …and, once it's over, why the first of them went through when the wins don't say it */
function levelNote(order, won, name) {
  var top = order.filter(function (p) { return p.gW === order[0].gW; });
  if (top.length < 2) return null;
  return (won[top[0].id] || 0) > (won[top[1].id] || 0) ? "Level on wins, but " + name(top[0]) + " won when they met." : "Three of them level, even against each other, so the higher-ranked goes through.";
}

export function GroupTable(props) {
  var i = props.i, done = props.done, order = groupOrder(props.house, props.gm), why = done ? levelNote(order, amongLevel(props.house, props.gm), function (p) { return p.isP ? props.playerName : sh(p.name); }) : null;
  return (
    <div style={card2({ borderTop: "5px solid " + HC[i], padding: "11px 14px 8px" })}>
      <div style={Object.assign({}, HEADLINE, { display: "flex", alignItems: "center", gap: 7, marginBottom: 4 })}><span aria-hidden>{HI[i]}</span>{HN[i]}<span style={{ marginLeft: "auto", fontFamily: BODY, fontSize: 13, fontWeight: 800, color: C.textMuted }}>won · lost</span></div>
      {order.map(function (p, k) {
        return (
          <div key={p.id} style={{ display: "flex", alignItems: "center", gap: 10, padding: "6px 7px", margin: "0 -7px", borderRadius: 10, background: p.isP ? "#fef3c7" : "none", borderTop: k ? "1px solid " + C.line : "none" }}>
            <Face palette={p.isP ? PLAYER_PALETTE : paletteFor(p.id, props.ranks[p.id] || 500)} size={32} />
            <span style={Object.assign({ flex: 1, minWidth: 0, fontSize: 15.5, fontWeight: p.isP ? 900 : 700, color: p.isP ? C.goldInk : C.text }, oneLine)}><HurtName inj={props.hurts && props.hurts(p)}>{p.isP ? props.playerName : sh(p.name)}</HurtName>{done && k === 0 ? (<span style={{ fontSize: 13, fontWeight: 900, color: C.greenInk }}> · through</span>) : null}</span>
            <span style={{ fontFamily: HEAD, fontWeight: 600, fontSize: 17 }}>{p.gW || 0} · {p.gL || 0}</span>
          </div>
        );
      })}
      {why && (<div style={{ padding: "6px 0 4px", fontSize: 13.5, fontWeight: 700, lineHeight: 1.4, color: C.textSoft }}>{why}</div>)}
    </div>
  );
}

function Tie(props) {
  var m = props.m, side = function (p) {
    var won = m.w && m.w.id === p.id;
    return (<div style={{ display: "flex", alignItems: "center", gap: 10, padding: "5px 0", opacity: m.w && !won ? 0.6 : 1 }}><Face palette={p.isP ? PLAYER_PALETTE : paletteFor(p.id, props.ranks[p.id] || 500)} size={32} /><span style={Object.assign({ flex: 1, minWidth: 0, fontSize: 15.5, fontWeight: won || p.isP ? 900 : 700, color: p.isP ? C.goldInk : C.text }, oneLine)}><HurtName inj={props.hurts && props.hurts(p)}>{p.isP ? props.playerName : sh(p.name)}</HurtName></span>{won && (<b style={{ color: C.green }}>✓</b>)}</div>);
  };
  return (<div style={{ padding: "9px 12px", borderRadius: 14, background: C.cardWarm, marginTop: 8 }}><div style={Object.assign(cap2(C.textSoft), { fontSize: 13 })}>{props.label}</div>{side(m.a)}{side(m.b)}</div>);
}
/* Semi-finals and final, as far as they are known */
export function Knockout(props) {
  var f = props.fs; if (!f.semis.length) return null;
  return (<div style={card2()}><div style={Object.assign({}, HEADLINE, { marginBottom: 0 })}>The last four</div>
    {f.final && (<Tie m={f.final} label="World Final" ranks={props.ranks} playerName={props.playerName} hurts={props.hurts} />)}
    {f.semis.map(function (m, i) { return (<Tie key={i} m={m} label="Semifinal" ranks={props.ranks} playerName={props.playerName} hurts={props.hurts} />); })}</div>);
}

/* All four groups and the last four, over the tent */
export function GroupsSheet(props) {
  var f = props.fs;
  return (
    <div role="dialog" aria-label="Groups" onClick={props.onClose} style={{ position: "fixed", inset: 0, zIndex: 1000, background: "rgba(28,25,23,0.55)", display: "flex", justifyContent: "center", fontFamily: BODY }}>
      <div onClick={function (e) { e.stopPropagation(); }} style={{ width: "100%", maxWidth: 520, height: "100%", overflowY: "auto", background: C.page, textAlign: "left" }}>
        <div style={{ position: "sticky", top: 0, zIndex: 2, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "12px 14px", background: "#fff", boxShadow: "0 1px 0 rgba(63,42,29,0.08)" }}><span style={title2(22)}>The Finals so far</span>
          <button onClick={props.onClose} aria-label="Close" style={{ width: 38, height: 38, borderRadius: 19, border: "none", background: C.cardWarm, color: C.ink, cursor: "pointer", fontSize: 18, fontWeight: 900 }}>✕</button></div>
        <div style={{ padding: "14px 14px 30px", display: "flex", flexDirection: "column", gap: 12 }}>
          <Knockout fs={f} ranks={props.ranks} playerName={props.playerName} hurts={props.hurts} />
          {f.houses.map(function (h, i) { return (<GroupTable key={i} i={i} house={h} gm={f.gm} ranks={props.ranks} playerName={props.playerName} hurts={props.hurts} done={f.phase !== "groups"} />); })}
        </div>
      </div>
    </div>
  );
}

/* props: season, arena, fs, you, ranks, qualified, onDone */
export function FinalsEnd(props) {
  var f = props.fs, ch = f.champ, won = ch.isP, runner = f.final && f.final.w ? (f.final.w.id === f.final.a.id ? f.final.b : f.final.a) : null, lost = f.log.filter(function (m) { return !m.won; }), end = lost[lost.length - 1];
  useGo(props.onDone, props.busy);
  useEffect(function () { window.scrollTo(0, 0); }, []);
  var tell = won ? "Four houses, one crown, and it's on your head." : f.out ? f.out + ". You were carried out of it." : !props.qualified ? "You didn't make the top 16 this time." : end && end.phase === "final" ? "You came second. In the whole world." : end && end.phase === "semis" ? "You reached the last four." : "You went out in the groups.";
  return (
    <div style={{ fontFamily: BODY, display: "flex", flexDirection: "column", gap: 12, textAlign: "left" }}>
      <Scene h={270} top={-66} arena={props.arena} title={"Season " + props.season + " Finals"} sub="It's decided">
        <span style={{ position: "absolute", left: 0, right: 0, bottom: 28, display: "flex", justifyContent: "center" }}><LiveRider palette={won ? withKit(PLAYER_PALETTE, props.you.kit) : paletteFor(ch.id, props.ranks[ch.id] || 1)} width={216} pose="cheer" /></span>
        <span style={{ position: "absolute", right: "8%", bottom: 40 }}><Icon name="crown" size={62} style={{ filter: "drop-shadow(0 4px 8px rgba(28,18,8,0.5))" }} /></span>
      </Scene>
      <div style={card2({ position: "relative", marginTop: -34, borderRadius: 22, padding: "15px 16px", textAlign: "center", background: "linear-gradient(170deg,#fff,#fef3c7)" })}>
        <div style={Object.assign(cap2(C.goldInk), { fontSize: 14 })}>World champion</div>
        <div style={Object.assign(title2(29), { fontWeight: 700, marginTop: 3 })}>{won ? props.you.name : sh(ch.name)}</div>
        {runner && (<div style={{ fontSize: 14.5, fontWeight: 700, color: C.textSoft, marginTop: 5 }}>beat {runner.isP ? "you" : sh(runner.name)} in the World Final</div>)}
        <div style={{ fontSize: 15, fontWeight: 800, color: C.text, marginTop: 8 }}>{tell}</div>
      </div>
      {f.log.length > 0 && (<Results log={f.log.map(function (m) { return { opp: m.opp, oppId: m.oppId, oppRank: m.oppRank, won: m.won, sc: m.sc, round: m.phase === "groups" ? "Group stage" : m.phase === "semis" ? "Semifinal" : "World Final" }; })} />)}
      <Knockout fs={f} ranks={props.ranks} playerName={props.you.name} />
      {f.houses.map(function (h, i) { return (<GroupTable key={i} i={i} house={h} gm={f.gm} ranks={props.ranks} playerName={props.you.name} done={true} />); })}
      <Bottom onClick={props.onDone}>🎩 To the Season Gala</Bottom>
    </div>
  );
}
