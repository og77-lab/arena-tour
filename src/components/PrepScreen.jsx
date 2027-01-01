/* ═══ PrepScreen ═══ After picking a tournament: a lance and a saddle. One list for each: what's in your locker, then what
   Mavis sells for today's lanes, then the rest. Tap anything to try it on: she wears it, and the numbers at the bottom
   show what it does. Nothing is paid or used up until the one button, so change your mind as often as you like. */

import { useState } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "framer-motion";
import { GEAR, BY_ID, BASIC, itemFx, priceOf, usesLeft, MADE_FROM } from "../engine/gear";
import { Legend } from "./Effect";
import { LaneRow } from "./Lanes";
import ItemArt from "./ItemArt";
import { matchNumbers, pointsPerStrike, barSpeed } from "../engine/profile";
import { fitOf, fitColor, fitWord } from "../engine/fitness";
import { FIELDS } from "../engine/events";
import { TIERS } from "../models/constants";
import { C, BODY, HEAD, card2, title2, cap2, button2, money } from "../ui/theme";
import { arenaName } from "./artSprites";
import { PLAYER_PALETTE, withKit } from "./Rider";
import { LiveRider } from "./introKit";
import { Scene, GLASS } from "./TourneyRoom";
import Icon from "./Icons";

var MAVIS = [
  "No refunds. No crying. Biscuits for regulars.",
  "Everything's a bargain if you squint, dear.",
  "That baguette? Fresh Tuesday. Which Tuesday, I couldn't say.",
  "My late husband rode the oak lance. Lovely man. Terrible timing.",
  "Touch it, you've bought it. I'm joking. Mostly.",
  "The roller-skates are back by popular demand. Nobody demanded them.",
  "Knitting needles: for jousting, and for jabbing the queue-jumpers."
];
var LANE = { classic: "classic", mud: "muddy", wind: "windy", heat: "heatwave", green: "green" };
function lanesOf(g) { return (g.lanes || []).map(function (c) { return LANE[c]; }).join(" and "); }

export default function PrepScreen(props) {
  var S = props.S, p = S.player, ev = props.ev, T = TIERS[props.tier], cond = ev ? ev.cond : "classic", fd = ev ? FIELDS[ev.field] : null, fit = fitOf(p);
  var locker = p.locker || {}, start = p.kit || BASIC, cash = p.money || 0;
  function own(id) { return usesLeft(locker, {}, id); }
  var [kit, setKit] = useState({ lance: own(start.lance) > 0 ? start.lance : BASIC.lance, saddle: own(start.saddle) > 0 ? start.saddle : BASIC.saddle });
  var [more, setMore] = useState({});
  var [away, setAway] = useState(false); /* scrolled past her: the mirror takes over */
  var [legend, setLegend] = useState(false);
  var [quote] = useState(function () { return MAVIS[Math.floor(Math.random() * MAVIS.length)]; });

  /* what she has on and doesn't own yet is what gets bought */
  var buy = [kit.lance, kit.saddle].filter(function (id) { return !(own(id) > 0); }), cart = {}, cost = 0;
  buy.forEach(function (id) { cart[id] = 1; cost += priceOf(id, props.topTier); });
  var canPay = cost <= cash;
  function pick(g) { setKit(function (k) { var o = Object.assign({}, k); o[g.slot] = g.id; return o; }); }
  function confirm() { if (canPay) props.onConfirm({ kit: kit, cart: cart, cost: cost }); }

  function item(g) {
    var on = kit[g.slot] === g.id, left = own(g.id), mine = left > 0, price = priceOf(g.id, props.topTier), fx = plainParts(itemFx(g.id, cond)), none = !fx.good.length && !fx.bad.length;
    return (
      <button key={g.id} role="radio" aria-checked={on} onClick={function () { pick(g); }} style={{ display: "flex", alignItems: "center", gap: 12, width: "100%", boxSizing: "border-box", padding: "10px 12px 10px 8px", marginTop: 8, borderRadius: 16, border: "none", textAlign: "left", cursor: "pointer", fontFamily: BODY,
        background: on ? "#fffbeb" : "#faf7f0", boxShadow: on ? "inset 0 0 0 2.5px " + C.gold : "none" }}>
        <span aria-hidden style={{ width: 70, height: 58, flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center", overflow: "hidden" }}><ItemArt id={g.id} size={g.slot === "lance" ? 70 : 60} /></span>
        <span style={{ flex: 1, minWidth: 0 }}>
          <span style={{ display: "flex", alignItems: "baseline", gap: 8 }}><span style={Object.assign(title2(16.5), { flex: 1, minWidth: 0 })}>{g.made ? "Made to measure" : g.name}</span>
            <span style={{ flexShrink: 0, fontFamily: HEAD, fontWeight: 600, fontSize: 15.5, color: mine ? C.textSoft : price > cash ? C.redInk : C.greenInk }}>{g.basic ? "Free" : mine ? left + " left" : money(price)}</span></span>
          <span style={{ display: "block", marginTop: 3, fontSize: 13.5, fontWeight: 800, lineHeight: 1.35 }}>
            {fx.good.length > 0 && (<span style={{ display: "block", color: C.greenInk }}>▲ {fx.good.join(", ")}</span>)}
            {fx.bad.length > 0 && (<span style={{ display: "block", color: C.redInk }}>▼ {fx.bad.join(", ")}</span>)}
            {none && (<span style={{ display: "block", color: C.textMuted }}>{g.basic ? "Plain. Changes nothing." : "Changes nothing in these lanes"}</span>)}
          </span>
          {!g.basic && !mine && (<span style={{ display: "block", marginTop: 2, fontSize: 13, fontWeight: 700, color: C.textMuted }}>{g.uses === 1 ? "Lasts one tournament" : "Lasts " + g.uses + " tournaments"}{!g.made && (g.lanes || []).indexOf(cond) < 0 ? " · made for " + lanesOf(g) + " lanes" : ""}</span>)}
          {on && (<span style={{ display: "block", marginTop: 5, fontSize: 13.5, fontWeight: 600, fontStyle: "italic", color: C.textSoft, lineHeight: 1.4 }}>{g.made ? "The Thursday Knitting Circle makes it for " + LANE[g.made] + " lanes only. " : ""}{g.pitch}</span>)}
        </span>
      </button>
    );
  }

  function slot(s) {
    var all = GEAR.filter(function (g) { return g.slot === s; }), mine = all.filter(function (g) { return own(g.id) > 0; });
    var shop = all.filter(function (g) { return !(own(g.id) > 0) && (g.made ? g.made === cond && props.topTier >= MADE_FROM : true); });
    var here = shop.filter(function (g) { return g.lanes.indexOf(cond) >= 0; }), rest = shop.filter(function (g) { return here.indexOf(g) < 0; });
    /* something from the rest that she has on stays in sight */
    var open = more[s] || rest.some(function (g) { return kit[s] === g.id; });
    return (
      <div key={s} role="radiogroup" aria-label={s === "lance" ? "Lance" : "Saddle"} style={card2({ padding: "14px 12px 13px" })}>
        <div style={Object.assign(title2(21), { padding: "0 4px" })}>{s === "lance" ? "Lance" : "Saddle"}</div>
        <div style={Object.assign(cap2(C.textSoft), { fontSize: 13.5, padding: "4px 4px 0" })}>In your locker</div>
        {mine.map(item)}
        {here.length > 0 && (<><div style={Object.assign(cap2(C.textSoft), { fontSize: 13.5, padding: "14px 4px 0" })}>At Mavis's shop, for today's lanes</div>{here.map(item)}</>)}
        {rest.length > 0 && (open ? (<><div style={Object.assign(cap2(C.textSoft), { fontSize: 13.5, padding: "14px 4px 0" })}>Made for other lanes</div>{rest.map(item)}</>)
          : (<button onClick={function () { setMore(function (m) { var o = Object.assign({}, m); o[s] = true; return o; }); }} style={{ display: "block", width: "100%", marginTop: 10, padding: "11px 8px", border: "none", background: "none", fontFamily: HEAD, fontWeight: 600, fontSize: 15, color: C.goldInk, cursor: "pointer" }}>{rest.length === 1 ? "1 more, made for other lanes" : rest.length + " more, made for other lanes"}</button>))}
      </div>
    );
  }

  return createPortal(
    <div role="dialog" aria-label="Get ready" style={{ position: "fixed", inset: 0, zIndex: 950, background: C.page, fontFamily: BODY, display: "flex", flexDirection: "column", textAlign: "left" }}>
      <div onScroll={function (e) { var gone = e.currentTarget.scrollTop > 150; if (gone !== away) setAway(gone); }} style={{ flex: 1, overflowY: "auto", overflowX: "hidden" }}>
        <div style={{ maxWidth: 520, margin: "0 auto", padding: "10px 10px 96px", display: "flex", flexDirection: "column", gap: 12 }}>
          <Scene h={226} top={-78} arena={arenaName(props.tier, cond, ev ? ev.name : T.name)} title={ev ? ev.name : T.name} sub={"Get ready · " + T.name}
            tools={(<><span style={Object.assign({}, GLASS, { cursor: "default" })}><Icon name="coin" size={18} />{money(cash)}</span><button onClick={props.onCancel} aria-label="Back to the tournament list" style={Object.assign({}, GLASS, { width: 38, padding: 0, fontSize: 17, fontWeight: 900 })}>✕</button></>)}>
            <span style={{ position: "absolute", left: 0, right: 0, bottom: 28, display: "flex", justifyContent: "center" }}><LiveRider palette={withKit(PLAYER_PALETTE, kit)} width={186} inj={S.player.inj} /></span>
          </Scene>
          <div style={card2({ position: "relative", marginTop: -32, borderRadius: 20, padding: "12px 13px" })}>
            <LaneRow cond={cond} />
            <div style={{ display: "flex", flexWrap: "wrap", gap: "2px 14px", marginTop: 9, paddingTop: 9, borderTop: "1px solid " + C.line, fontSize: 13.5, fontWeight: 800, color: C.textSoft }}>
              {fd && (<span>{"★".repeat(fd.stars)} {fd.label}</span>)}
              <span>You: <b style={{ color: fitColor(fit.g) }}>{fit.g}% {fitWord(fit.g).toLowerCase()}</b></span><span>Rooster: <b style={{ color: fitColor(fit.r) }}>{fit.r}% {fitWord(fit.r).toLowerCase()}</b></span>
            </div>
          </div>
          {slot("lance")}
          {slot("saddle")}
          <div style={{ display: "flex", gap: 11, alignItems: "center", padding: "4px 8px", color: C.textSoft }}><span aria-hidden style={{ fontSize: 32 }}>👵🏼</span><span style={{ fontSize: 14, fontWeight: 700, lineHeight: 1.4 }}><i>“{quote}”</i><br />Mavis Bodkin's Jousting Emporium</span></div>
        </div>
      </div>

      {/* what she has on does to your bar, and the one button that pays and rides */}
      <div style={{ width: "100%", maxWidth: 540, margin: "0 auto", background: "#fff", boxShadow: "0 -1px 0 rgba(63,42,29,0.08), 0 -8px 24px rgba(63,42,29,0.10)", borderRadius: "20px 20px 0 0" }}>
        <div style={{ position: "relative", maxWidth: 520, margin: "0 auto", padding: "11px 14px calc(env(safe-area-inset-bottom) + 13px)", boxSizing: "border-box" }}>
          <AnimatePresence>{away && !legend && (
            <motion.div key="mirror" aria-hidden initial={{ scale: 0, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0, opacity: 0 }} transition={{ type: "spring", stiffness: 420, damping: 26 }}
              style={{ position: "absolute", right: 12, top: -92, width: 96, height: 96, boxSizing: "border-box", borderRadius: 48, overflow: "hidden", border: "4px solid #fff", background: "linear-gradient(180deg,#e0f2fe,#fde68a)", boxShadow: "0 4px 14px rgba(63,42,29,0.28)", pointerEvents: "none" }}>
              <span style={{ position: "absolute", left: -5, top: 5 }}><LiveRider palette={withKit(PLAYER_PALETTE, kit)} width={98} still={true} /></span>
            </motion.div>)}</AnimatePresence>
          {legend && (<Legend />)}
          <Numbers S={S} cond={cond} tier={props.tier} tr={props.tr} kit={kit} legend={legend} onLegend={function () { setLegend(!legend); }} />
          <button onClick={confirm} disabled={!canPay} style={button2(canPay ? "gold" : "ghost", { display: "block", width: "100%", fontSize: 18, padding: "14px 10px", color: canPay ? C.ink : C.redInk, cursor: canPay ? "pointer" : "default" })}>
            {!canPay ? "You're " + money(cost - cash) + " short" : cost > 0 ? "Buy for " + money(cost) + " and ride →" : "Ride with this →"}
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}

/* What an item does here, in plain words: what it helps and what it costs */
function plainParts(fx) {
  var good = [], bad = [];
  function put(ok, word) { (ok ? good : bad).push(word); }
  if (fx.zone) put(fx.zone > 0, fx.zone > 0 ? "bigger gold" : "smaller gold");
  if (fx.speed && fx.speed !== 1) put(fx.speed < 1, fx.speed < 1 ? "slower bar" : "faster bar");
  if (fx.accel && fx.accel !== 1) put(fx.accel < 1, fx.accel < 1 ? "bar speeds up less" : "bar speeds up more");
  if (fx.aim) put(fx.aim > 0, fx.aim > 0 ? "more points every strike" : "fewer points every strike");
  if (fx.gold) put(fx.gold > 0, fx.gold > 0 ? "more points on gold hits" : "fewer points on gold hits");
  if (fx.miss) put(fx.miss > 0, fx.miss > 0 ? "softer misses" : "harsher misses");
  return { good: good, bad: bad };
}

/* Your own bar in round 1, in these lanes and as tired as you are, with what she has on. The arrows compare it with the
   free broom and tea-cosy on the same day, so they show what the kit does and nothing else.
   Points per strike sums everything up: what an average-timed rider would score with those numbers. */
function Numbers(props) {
  var plain = { tier: props.tier, cond: props.cond, tr: props.tr || {}, fit: fitOf(props.S.player), kit: BASIC }, now = Object.assign({}, plain, { kit: props.kit });
  var z0 = matchNumbers(plain).zone, z = matchNumbers(now).zone, s0 = barSpeed(plain), s = barSpeed(now), a0 = pointsPerStrike(plain), a = pointsPerStrike(now), ctr = 72;
  function fig(name, val, d, up, eps, dec, unit) {
    var good = Math.abs(d) < eps ? null : (d > 0) === up;
    return (<div style={{ flex: 1, minWidth: 0, textAlign: "center" }}>
      <div style={{ fontSize: 13, fontWeight: 800, color: C.textSoft }}>{name}</div>
      <div style={{ display: "flex", justifyContent: "center", alignItems: "baseline", gap: 5 }}><span style={title2(21)}>{val}</span>{good != null && (<span style={{ fontSize: 13, fontWeight: 900, color: good ? C.greenInk : C.redInk }}>{d > 0 ? "+" : "−"}{Math.abs(d).toFixed(dec)}{unit}</span>)}</div>
    </div>);
  }
  return (
    <div style={{ marginBottom: 11 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 7 }}>
        <svg viewBox="0 0 100 14" preserveAspectRatio="none" style={{ flex: 1, minWidth: 0, height: 20, display: "block" }} role="img" aria-label="Your bar with this kit; the dashed box is the gold zone without it">
          <rect x="0.5" y="1" width="99" height="12" rx="4" fill="#292524" />
          <rect x={ctr - z / 2} y="1" width={z} height="12" fill="#facc15" style={{ transition: "all .25s" }} />
          <rect x={ctr - z0 / 2} y="1.6" width={z0} height="10.8" fill="none" stroke="#fff" strokeWidth="1.5" strokeDasharray="4 3" vectorEffect="non-scaling-stroke" />
        </svg>
        <button onClick={props.onLegend} aria-label="What these mean" aria-expanded={props.legend} style={{ width: 32, height: 32, borderRadius: 16, border: "none", background: C.cardWarm, padding: 0, cursor: "pointer", display: "inline-flex", alignItems: "center", justifyContent: "center" }}><Icon name="question" size={19} /></button>
      </div>
      <div style={{ display: "flex", gap: 6 }}>
        {fig("Gold zone", z.toFixed(1) + "%", z - z0, true, 0.05, 1, "")}
        {fig("Bar speed", Math.round(s) + "%", Math.round(s) - Math.round(s0), false, 0.5, 0, "")}
        {fig("Points a strike", a.toFixed(1), a - a0, true, 0.05, 1, "")}
      </div>
    </div>
  );
}
