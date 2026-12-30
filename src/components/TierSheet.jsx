/* ═══ TierSheet ═══ Choosing this week's tournament. A tab for each level open to you, its tournaments one under the other;
   tap one and it opens into a poster of its ground, with what each round pays and who's coming. Resting is always one tap
   away at the bottom. The whole ladder and the five lanes wait in sheets of their own. */

import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { CONDITIONS, FIELDS } from "../engine/events";
import { TIERS, ptsLadder, champTotal } from "../models/constants";
import { fitColor } from "../engine/fitness";
import { C, BODY, HEAD, card2, title2, button2, money } from "../ui/theme";
import { arenaName } from "./artSprites";
import { ArenaPic } from "./introKit";
import { Face, paletteFor } from "./Rider";
import { REDUCED_MOTION } from "./fx";
import { LaneTile, LaneRow } from "./Lanes";
import Room from "./Room";
import Icon from "./Icons";

var SOFT = { fontSize: 14, fontWeight: 700, lineHeight: 1.42, color: C.textSoft };
var ROUND = { R32: "round of 32", R16: "round of 16", QF: "quarterfinal", SF: "semifinal", F: "final" };
function range(t) { return "#" + t.rankRange[0] + "–" + Math.min(1000, t.rankRange[1]); }
function Stars(props) { return (<span aria-hidden style={{ color: C.gold, letterSpacing: 1 }}>{"★".repeat(props.n)}<span style={{ color: "#e2d6bb" }}>{"★".repeat(3 - props.n)}</span></span>); }

export default function TierSheet(props) {
  var avail = props.available || [], best = avail.length ? Math.max.apply(null, avail) : 0, events = props.events || [], sd = props.stepDown || { tier: -1, left: 0, limit: 0 }, rest = props.rest, def = (rest && rest.def) || 0;
  var from = events.filter(function (e) { return e.id === props.start; })[0]; /* back from Get ready: where you were */
  var [tier, setTier] = useState(from ? from.tier : props.paid >= 0 ? props.paid : best);
  var list = events.filter(function (e) { return e.tier === tier; });
  var [open, setOpen] = useState(from ? from.id : list.length === 1 ? list[0].id : null);
  var [sheet, setSheet] = useState(null), cur = list.filter(function (e) { return e.id === open; })[0];
  function go(t) { var l = events.filter(function (e) { return e.tier === t; }); setTier(t); setOpen(l.length === 1 ? l[0].id : null); }
  function why(t) { return t === props.paid ? "Paid entry" : t === props.wildcard ? "Wildcard" : t === sd.tier ? "Step down" : "Your level"; }
  var tabs = avail.slice().sort(function (a, b) { return b - a; }), T = TIERS[tier], w = why(tier), many = tabs.length > 3, row = { flex: many ? "1 1 auto" : 1, minWidth: 0, padding: many ? "9px 2px" : "9px 4px", border: "none", borderRadius: 13, cursor: "pointer", fontFamily: BODY };
  var note = w === "Paid entry" ? "You've paid your way in, for this week only." : w === "Wildcard" ? "A wildcard: your fans got you in." : w === "Step down" ? "Below your range: riding here uses one of the " + sd.left + " step-downs you have left this season." : null;

  return (
    <Room label="Choose your tournament" z={900} onClose={props.onClose} onBack={sheet ? function () { setSheet(null); } : null} over={(<>
      {(cur || (rest && props.onRest)) && (
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, background: "#fff", maxWidth: 540, margin: "0 auto", borderRadius: "20px 20px 0 0", boxShadow: "0 -1px 0 rgba(63,42,29,0.08), 0 -8px 24px rgba(63,42,29,0.10)" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 11, padding: "11px 14px calc(env(safe-area-inset-bottom) + 12px)" }}>
            {cur ? (<>
              {rest && props.onRest && (<button onClick={function () { setSheet("rest"); }} style={button2("ghost", { display: "flex", alignItems: "center", gap: 7, fontSize: 16, padding: "13px 14px", flexShrink: 0 })}><Icon name="sleep" size={22} />Rest</button>)}
              <button onClick={function () { props.onPickEvent(cur); }} style={button2("gold", { flex: 1, minWidth: 0, fontSize: 18 })}>Ride here →</button>
            </>) : (<>
              <Icon name="sleep" size={28} />
              <div style={{ flex: 1, minWidth: 0, fontSize: 14, fontWeight: 800, lineHeight: 1.35 }}>You <b style={{ color: fitColor(rest.fit.g) }}>{rest.fit.g}%</b>, rooster <b style={{ color: fitColor(rest.fit.r) }}>{rest.fit.r}%</b><span style={{ display: "block", fontSize: 13, color: C.textSoft }}>Too tired to ride?</span></div>
              <button onClick={function () { setSheet("rest"); }} style={button2("ghost", { fontSize: 15.5, padding: "11px 15px", flexShrink: 0 })}>Rest this week</button>
            </>)}
          </div>
        </div>)}
      <AnimatePresence>{sheet && (
        <motion.div key="sheet" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.15 }} onClick={function () { setSheet(null); }} style={{ position: "absolute", inset: 0, background: "rgba(28,18,8,0.5)", display: "flex", alignItems: "flex-end", justifyContent: "center" }}>
          <motion.div role="dialog" aria-label={sheet === "rest" ? "Rest this week" : sheet === "lanes" ? "The five lanes" : "All the levels"} onClick={function (e) { e.stopPropagation(); }} initial={REDUCED_MOTION ? false : { y: 400 }} animate={{ y: 0 }} transition={{ type: "spring", stiffness: 380, damping: 36 }}
            style={{ width: "100%", maxWidth: 520, maxHeight: "92%", overflowY: "auto", boxSizing: "border-box", padding: "19px 16px calc(env(safe-area-inset-bottom) + 16px)", borderRadius: "24px 24px 0 0", background: "#fff" }}>
            {sheet === "rest" ? (<RestSheet rest={rest} onRest={props.onRest} />) : sheet === "lanes" ? (<LanesSheet />) : (<Levels avail={avail} why={why} rank={props.rank} sd={sd} />)}
            <button onClick={function () { setSheet(null); }} style={button2("ghost", { width: "100%", marginTop: 10 })}>{sheet === "rest" ? "I'd rather ride" : "Back to the tournaments"}</button>
          </motion.div>
        </motion.div>)}</AnimatePresence>
    </>)}>
      <div style={{ padding: "5px 54px 0 4px" }}>
        <h1 style={Object.assign(title2(25), { margin: 0 })}>Choose your tournament</h1>
        <div style={Object.assign({}, SOFT, { marginTop: 5 })}>You're world #{props.rank}{def > 0 ? (<>, defending <b style={{ color: C.redInk }}>{def.toLocaleString()} points</b> this week</>) : ""}.</div>
      </div>

      {/* the levels open to you */}
      <div role="tablist" style={{ display: "flex", gap: 4, padding: 4, borderRadius: 16, background: "#f1e3c0" }}>
        {tabs.map(function (t) { var on = t === tier; return (
          <button key={t} role="tab" aria-selected={on} onClick={function () { go(t); }} style={Object.assign({}, row, { background: on ? "#fff" : "transparent", boxShadow: on ? "0 1px 2px rgba(63,42,29,0.16), 0 3px 8px rgba(63,42,29,0.12)" : "none" })}>
            <span style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 6, fontFamily: HEAD, fontWeight: 600, fontSize: tabs.length > 3 ? 14 : 16, whiteSpace: "nowrap", color: on ? C.text : C.textSoft }}>{tabs.length < 4 && (<span aria-hidden style={{ width: 10, height: 10, borderRadius: 5, background: TIERS[t].col, flexShrink: 0 }} />)}{TIERS[t].name}</span>
            <span style={{ display: "block", marginTop: 1, fontSize: 13, fontWeight: 700, color: C.textSoft, whiteSpace: "nowrap" }}>{why(t)}</span>
          </button>); })}
        {avail.length < 5 && (<button onClick={function () { setSheet("levels"); }} aria-label="All the levels" style={Object.assign({}, row, { flex: many ? "0 0 48px" : "0 0 62px", background: "transparent", color: C.textSoft })}><Icon name="lock" size={19} /><span style={{ display: "block", fontSize: 13, fontWeight: 700, color: C.textSoft }}>{5 - avail.length}{many ? "" : " more"}</span></button>)}
      </div>

      <div style={{ padding: "0 4px" }}>
        {note && (<div style={{ marginBottom: 8, padding: "9px 12px", borderRadius: 12, background: "#fef3c7", fontSize: 14, fontWeight: 800, lineHeight: 1.4, color: C.goldInk }}>{note}</div>)}
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <span style={Object.assign({}, SOFT, { flex: 1 })}>{list.length > 1 ? list.length + " tournaments, " : ""}{T.size} riders, best of {T.bo || 3}</span>
          <button onClick={function () { setSheet("lanes"); }} style={{ display: "inline-flex", alignItems: "center", gap: 6, padding: "7px 2px", border: "none", background: "none", fontFamily: HEAD, fontWeight: 600, fontSize: 15, color: C.goldInk, cursor: "pointer" }}><Icon name="map" size={19} />The five lanes</button>
        </div>
      </div>

      {list.map(function (ev) { return ev.id === open ? (<Poster key={ev.id} ev={ev} show={list.length > 1} rank={props.rank} def={def} />) : (<Row key={ev.id} ev={ev} rank={props.rank} onOpen={function () { setOpen(ev.id); }} />); })}
      {!list.length && (<div style={card2({ padding: 15 })}><div style={title2(19)}>{T.name}</div><div style={Object.assign({}, SOFT, { margin: "4px 0 12px" })}>{champTotal(tier).toLocaleString()} points and {money(champTotal(tier, "money"))} to the champion.</div><button onClick={function () { props.onPick(tier); }} style={button2("gold", { width: "100%" })}>Ride here →</button></div>)}

      {/* a way into the level above, for this week */}
      {props.entry && (
        <div style={card2({ display: "flex", alignItems: "center", gap: 12, padding: "13px 14px" })}>
          <Icon name="ticket" size={32} />
          <div style={{ flex: 1, minWidth: 0 }}><div style={title2(16.5)}>Buy your way into {TIERS[props.entry.tier].name}</div><div style={Object.assign({}, SOFT, { fontSize: 13.5, marginTop: 3 })}>{props.entry.used ? "You've already made this week's choice (Train, Help)." : "This week only, and it counts as your one booking of the week. You have " + money(props.entry.cash) + "."}</div></div>
          <button disabled={!props.entry.can} onClick={function () { var t = props.entry.tier; props.onBuyEntry(t); go(t); }} style={button2("ghost", { fontSize: 15.5, padding: "11px 13px", flexShrink: 0, opacity: props.entry.can ? 1 : 0.55, cursor: props.entry.can ? "pointer" : "default" })}>{money(props.entry.fee)}</button>
        </div>)}
      <div aria-hidden style={{ height: 58, flexShrink: 0 }} />
    </Room>
  );
}

/* A tournament in the list: its lanes, who's coming, what the champion takes */
function Row(props) {
  var ev = props.ev, cd = CONDITIONS[ev.cond] || CONDITIONS.classic, fd = FIELDS[ev.field] || FIELDS.mixed;
  return (
    <button onClick={props.onOpen} aria-expanded={false} style={card2({ display: "flex", alignItems: "center", gap: 12, width: "100%", boxSizing: "border-box", padding: "11px 13px 11px 11px", textAlign: "left", cursor: "pointer", color: C.text })}>
      <LaneTile cond={ev.cond} w={58} h={50} />
      <span style={{ flex: 1, minWidth: 0 }}>
        <span style={Object.assign(title2(16.5), { display: "block" })}>{ev.name}</span>
        <span style={{ display: "block", marginTop: 3, fontSize: 13.5, fontWeight: 700, lineHeight: 1.35, color: C.textSoft }}>{cd.short}</span>
        <span style={{ display: "block", fontSize: 13.5, fontWeight: 700, lineHeight: 1.35, color: C.textSoft }}><Stars n={fd.stars} /> {fd.label}</span>
      </span>
      <span style={{ flexShrink: 0, textAlign: "right" }}><span style={Object.assign(title2(17, C.goldInk), { display: "block" })}>{ev.champPts.toLocaleString()}</span><span style={{ display: "block", fontSize: 13, fontWeight: 700, color: C.textSoft }}>points</span><span style={{ display: "block", marginTop: 1, fontSize: 14, fontWeight: 800, color: C.greenInk }}>{money(ev.champMoney)}</span></span>
    </button>
  );
}

/* The one you've tapped: the poster */
function Poster(props) {
  var ev = props.ev, T = TIERS[ev.tier], cd = CONDITIONS[ev.cond] || CONDITIONS.classic, fd = FIELDS[ev.field] || FIELDS.mixed, steps = ptsLadder(ev.tier, ev.ptsMul), def = props.def;
  var level = def > 0 ? steps.filter(function (s) { return s.pts > def; })[0] : null;
  /* tapped low in the list, it opens in full view */
  var box = useRef(null);
  useEffect(function () { if (props.show && box.current) box.current.scrollIntoView({ block: "nearest", behavior: REDUCED_MOTION ? "auto" : "smooth" }); }, []);
  return (
    <motion.div ref={box} initial={REDUCED_MOTION ? false : { opacity: 0.4, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.18 }} style={card2({ padding: 0, overflow: "hidden", flexShrink: 0, scrollMargin: "12px 0 96px", boxShadow: "0 0 0 2.5px " + C.gold + ", 0 6px 18px rgba(63,42,29,0.12)" })}>
      <div style={{ position: "relative", height: 158, overflow: "hidden", background: "#6b4a2a" }}>
        <ArenaPic arena={arenaName(ev.tier, ev.cond, ev.name)} top={-104} />
        <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg,rgba(28,18,8,0.12) 20%,rgba(28,18,8,0.8) 100%)" }} />
        <div style={{ position: "absolute", left: 14, right: 14, bottom: 11, color: "#fff", textShadow: "0 2px 6px rgba(28,18,8,0.8)" }}>
          <div style={title2(23, "#fff")}>{ev.name}</div>
          <div style={{ marginTop: 3, fontSize: 14.5, fontWeight: 800 }}>{ev.champPts.toLocaleString()} points and {money(ev.champMoney)} to the champion</div>
        </div>
      </div>
      <div style={{ padding: "13px 14px 14px" }}>
        <LaneRow cond={ev.cond} />
        <div style={{ marginTop: 11, paddingTop: 11, borderTop: "1px solid " + C.line }}>
          <div style={{ fontSize: 15, fontWeight: 900 }}><Stars n={fd.stars} /> {fd.label}</div>
          <div style={{ fontSize: 13.5, fontWeight: 700, color: C.textSoft, marginTop: 2 }}>#{ev.avgRank} on average. You're #{props.rank}.{fd.pts !== 1 ? (fd.pts > 1 ? " Pays 10% more points." : " Pays 10% fewer points.") : ""}</div>
          {(ev.seeds || []).length > 0 && (<div style={{ display: "flex", gap: 10, marginTop: 9 }}>{ev.seeds.map(function (s) { return (<span key={s.id} style={{ flex: 1, minWidth: 0, display: "flex", alignItems: "center", gap: 8 }}><Face palette={paletteFor(s.id, s.rank)} size={38} /><span style={{ minWidth: 0, fontSize: 14, fontWeight: 800, lineHeight: 1.25 }}>{(s.name || "").split(" ")[0]}<span style={{ display: "block", fontSize: 13, fontWeight: 700, color: C.textSoft }}>World #{s.rank}</span></span></span>); })}</div>)}
        </div>
        <div style={{ marginTop: 12, paddingTop: 11, borderTop: "1px solid " + C.line }}>
          <div style={{ fontSize: 13.5, fontWeight: 800, color: C.textSoft, marginBottom: 6 }}>Points for getting this far</div>
          <div style={{ display: "flex", gap: 4 }}>{steps.map(function (s, i) { var last = i === steps.length - 1, mark = level === s; return (
            <span key={i} style={{ flex: 1, minWidth: 0, textAlign: "center", padding: "6px 0", borderRadius: 10, background: last ? "#fef3c7" : "#f7f2e6", boxShadow: mark ? "inset 0 0 0 2px " + C.green : "none" }}><span style={{ display: "block", fontSize: 13, fontWeight: 800, color: C.textSoft }}>{s.r}</span><span style={{ display: "block", fontFamily: HEAD, fontWeight: 600, fontSize: 15, color: last ? C.goldInk : C.text }}>{s.pts.toLocaleString()}</span></span>); })}</div>
          {def > 0 && (<div style={{ marginTop: 8, fontSize: 13.5, fontWeight: 800, lineHeight: 1.4, color: level ? C.greenInk : C.redInk }}>{!level ? "Even the title pays no more than the " + def.toLocaleString() + " you're defending." : level.r === "Win" ? "Only the title beats the " + def.toLocaleString() + " you're defending." : "Reach the " + (ROUND[level.r] || level.r) + " and you beat the " + def.toLocaleString() + " you're defending."}</div>)}
        </div>
      </div>
    </motion.div>
  );
}

function RestSheet(props) {
  var r = props.rest;
  function line(who, now, plus, other) { return (
    <div key={who} style={{ display: "flex", alignItems: "baseline", gap: 8, padding: "10px 0", borderTop: "1px solid " + C.line }}><span style={{ flex: 1, fontSize: 15, fontWeight: 800 }}>{who}<span style={{ display: "block", fontSize: 13, fontWeight: 700, color: C.textSoft }}>{Math.min(100, now + other)}% if you ride, less the wear</span></span><span style={title2(18, fitColor(now))}>{now}%</span><span aria-hidden style={{ color: C.textMuted }}>→</span><span style={title2(18, C.greenInk)}>{Math.min(100, now + plus)}%</span></div>); }
  return (<>
    <div style={{ display: "flex", alignItems: "center", gap: 11 }}><Icon name="sleep" size={36} /><span style={title2(23)}>Rest this week</span></div>
    <div style={Object.assign({}, SOFT, { margin: "7px 0 11px" })}>Feet up, kettle on. No matches and no points this week{r.def ? (<>, and the <b style={{ color: C.redInk }}>{r.def.toLocaleString()} points</b> you won here last season drop off</>) : ""}.</div>
    {line("You", r.fit.g, r.g, r.ng)}{line("Rooster", r.fit.r, r.r, r.nr)}
    <button onClick={props.onRest} style={button2("gold", { width: "100%", marginTop: 14 })}>Rest this week</button>
  </>);
}

function LanesSheet() {
  return (<>
    <div style={title2(23)}>The five lanes</div>
    <div style={Object.assign({}, SOFT, { margin: "6px 0 5px" })}>They change the match for both riders.</div>
    {Object.keys(CONDITIONS).map(function (k) { return (<div key={k} style={{ padding: "11px 0", borderTop: "1px solid " + C.line }}><LaneRow cond={k} /></div>); })}
  </>);
}

/* The whole ladder, open or not */
function Levels(props) {
  var sd = props.sd;
  return (<>
    <div style={title2(23)}>All the levels</div>
    <div style={Object.assign({}, SOFT, { margin: "6px 0 5px" })}>Your ranking opens them. You're #{props.rank}.</div>
    {[4, 3, 2, 1, 0].map(function (t) { var T = TIERS[t], ok = props.avail.indexOf(t) >= 0; return (
      <div key={t} style={{ display: "flex", alignItems: "center", gap: 11, padding: "11px 0", borderTop: "1px solid " + C.line }}>
        <span aria-hidden style={{ width: 13, height: 13, borderRadius: 7, background: T.col, flexShrink: 0 }} />
        <span style={{ flex: 1, minWidth: 0 }}><span style={Object.assign(title2(16.5), { display: "block" })}>{T.name}</span><span style={{ display: "block", marginTop: 2, fontSize: 13.5, fontWeight: 700, color: C.textSoft }}>For {range(T)}. The title pays {champTotal(t).toLocaleString()} points, {money(champTotal(t, "money"))}.</span></span>
        <span style={{ flexShrink: 0, maxWidth: 104, textAlign: "right", fontSize: 13.5, fontWeight: 800, color: ok ? C.greenInk : C.textMuted }}>{ok ? props.why(t) : t === sd.tier ? "All " + sd.limit + " step-downs used" : (<Icon name="lock" size={19} />)}</span>
      </div>); })}
  </>);
}
