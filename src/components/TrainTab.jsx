/* ═══ TrainTab ═══ The gym, in three places. Skills: your training points and the six stats, each opening a sheet with what
   it does. Condition: how tired you both are and what that costs you. Help: everyone your prize money can hire.
   The buying itself stays with the game (ArenaGame); this only shows and asks. */

import { useState } from "react";
import { motion } from "framer-motion";
import { STATS } from "../models/constants";
import { careOf, fitOf, fatigueFx, fitColor, fitWord, recoveryOf, injuryName, injuryEffect, sevOf, laidUp, numbable, INJ_BY_ID, INJURY_LINE, CARE_SHARE, STAFF, CONTRACTS } from "../engine/fitness";
import { riderCap } from "../engine/aging";
import { statCap, nextPedigree, pedigreeStats, weekInvestment } from "../engine/investments";
import { trainCost } from "../models/formulas";
import { C, HEAD, card2, title2, button2, money } from "../ui/theme";
import { arenaName } from "./artSprites";
import { ArenaPic } from "./introKit";
import { effectsOf, statEffect } from "./Effect";
import { GLASS } from "./TourneyRoom";
import Icon, { IconTile, StatIcon } from "./Icons";
import InjuryMark from "./InjuryMark";
import Segments from "./Segments";
import Sheet from "./Sheet";
import { Dose, doseFor } from "./LaidUp";
import TrainStage from "./TrainingAnim";
import { REDUCED_MOTION } from "./fx";

var SOFT = { fontSize: 14, fontWeight: 700, lineHeight: 1.42, color: C.textSoft };
var GROUPS = [["granny", "Granny"], ["rooster", "Rooster"], ["recovery", "Both of you"]];
function up(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
function low(s) { return s.charAt(0).toLowerCase() + s.slice(1); }
function statOf(k) { return STATS.filter(function (s) { return s.k === k; })[0]; }
function lines(g) { return [].concat(g).map(function (t) { return (<span key={t} style={{ display: "block" }}>{t}</span>); }); }
function Line(props) { return (<div style={{ display: "flex", alignItems: "baseline", gap: 12, padding: "10px 0", borderTop: "1px solid " + C.line }}><span style={{ width: 92, flexShrink: 0, fontSize: 14, fontWeight: 800, color: C.textSoft }}>{props.k}</span><span style={{ flex: 1, minWidth: 0, fontSize: 15, fontWeight: 700, lineHeight: 1.4 }}>{props.children}</span></div>); }

export default function TrainTab(props) {
  var S = props.S, P = S.player, tr = P.tr || {}, tp = tr.tp || 0, part = props.part, [sheet, setSheet] = useState(null);
  function close() { setSheet(null); }
  var list = STATS.map(function (st) { var lv = tr[st.k] || 0, cap = statCap(P, st.k), cost = trainCost(lv); return { st: st, lv: lv, cap: cap, own: riderCap(P, st.k), rival: props.rivals[st.k] || 0, cost: cost, max: lv >= cap, can: lv < cap && tp >= cost }; });
  var ready = list.filter(function (x) { return x.can; }).length, cur = sheet && sheet.stat ? list.filter(function (x) { return x.st.k === sheet.stat; })[0] : null;
  return (
    <div>
      <Segments value={part} onChange={props.onPart} items={[{ id: "skills", icon: "dumbbell", label: "Skills", badge: ready || null }, { id: "condition", icon: "battery", label: "Condition", badge: (P.inj || []).length ? "!" : null }, { id: "help", icon: "whistle", label: "Help" }]} />

      {part === "skills" && (<div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        <div style={{ position: "relative", height: 186, borderRadius: 18, overflow: "hidden", background: "#6b4a2a" }}>
          <ArenaPic arena={arenaName(0, "classic")} top={-92} />
          <div aria-hidden style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg,rgba(28,18,8,0.72) 0,rgba(28,18,8,0.05) 58%)" }} />
          <div style={{ position: "absolute", left: 0, right: 0, bottom: 10, display: "flex", justifyContent: "center" }}><div style={{ transform: "scale(1.45)", transformOrigin: "50% 100%" }}><TrainStage bare who="granny" kit={P.kit} fx={props.fx} w={130} h={80} /></div></div>
          <div style={{ position: "absolute", left: 14, right: 12, top: 12, display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 10 }}>
            <div style={{ color: "#fff", textShadow: "0 2px 6px rgba(28,18,8,0.7)" }}><div style={title2(25, "#fff")}>{tp.toLocaleString()} <span style={{ fontSize: 17 }}>training points</span></div><div style={{ fontSize: 14, fontWeight: 800, marginTop: 3 }}>{ready ? "Enough for " + (ready === 1 ? "1 skill" : "any of " + ready + " skills") : "Go deep in a tournament to earn more"}</div></div>
            <button onClick={props.onPractice} style={Object.assign({}, GLASS, { flexShrink: 0 })}><Icon name="target" size={20} />Practise</button>
          </div>
        </div>
        {GROUPS.map(function (g) { return (
          <div key={g[0]} style={card2({ padding: "13px 14px 3px" })}>
            <div style={Object.assign(title2(18), { marginBottom: 9 })}>{g[0] === "rooster" && P.roosterName ? P.roosterName : g[1]}</div>
            {list.filter(function (x) { return x.st.who === g[0]; }).map(function (x) { return (<Skill key={x.st.k} x={x} fx={props.fx && props.fx.k === x.st.k ? props.fx.n : 0} onOpen={function () { setSheet({ stat: x.st.k }); }} onTrain={function () { props.onTrain(x.st.k); }} />); })}
          </div>); })}
        <button onClick={function () { setSheet({ how: true }); }} style={card2({ display: "flex", alignItems: "center", gap: 11, width: "100%", boxSizing: "border-box", padding: "13px 14px", textAlign: "left", cursor: "pointer", color: C.text })}><Icon name="question" size={26} /><span style={Object.assign(title2(16), { flex: 1 })}>How training and ageing work</span><Icon name="chevron" size={18} /></button>
      </div>)}

      {part === "condition" && (<Condition S={S} onHelp={function () { props.onPart("help"); }} />)}
      {part === "help" && (<Help {...props} open={function (x) { setSheet({ buy: x }); }} />)}

      {sheet && (<Sheet label={cur ? cur.st.label : sheet.how ? "How training works" : sheet.buy.name} onClose={close}>
        {cur ? (<SkillSheet x={cur} tp={tp} onTrain={function () { props.onTrain(cur.st.k); close(); }} />) : sheet.how ? (<How S={S} list={list} />) : sheet.buy.dose ? (<Dose x={sheet.buy.dose} price={sheet.buy.price} cash={P.money || 0} used={!!weekInvestment(S)} finals={S.calIdx >= S.cal.length} onTake={function () { sheet.buy.buy(); close(); }} />) : (<BuySheet x={sheet.buy} cash={P.money || 0} onBuy={function () { sheet.buy.buy(); close(); }} />)}
        <button onClick={close} style={button2("ghost", { width: "100%", marginTop: 10 })}>{sheet.buy ? "Not now" : "Close"}</button>
      </Sheet>)}
    </div>
  );
}

function stand(x) { var gap = Math.round((x.lv - x.rival) * 10) / 10; return gap > 0.4 ? ["ahead of rivals", C.greenInk] : gap < -0.4 ? ["behind rivals", C.redInk] : ["level with rivals", C.textSoft]; }

/* A stat in the list: its level against its ceiling and your rivals, and the button that trains it */
function Skill(props) {
  var x = props.x, st = x.st, s = stand(x);
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "11px 0 12px", borderTop: "1px solid " + C.line }}>
      <button onClick={props.onOpen} aria-label={"About " + st.label} style={{ flex: 1, minWidth: 0, border: "none", background: "none", padding: 0, textAlign: "left", cursor: "pointer", fontFamily: "inherit", color: C.text }}>
        <span style={{ display: "flex", alignItems: "center", gap: 7 }}><StatIcon k={st.k} size={22} /><span style={title2(16.5)}>{st.label}</span><span style={{ marginLeft: "auto", fontSize: 14, fontWeight: 800, color: C.textSoft, whiteSpace: "nowrap" }}>{props.fx > 0 && !REDUCED_MOTION && (<motion.b key={props.fx} aria-hidden initial={{ opacity: 0, y: 6 }} animate={{ opacity: [0, 1, 1, 0], y: -5 }} transition={{ duration: 1.3, times: [0, 0.15, 0.7, 1] }} style={{ display: "inline-block", marginRight: 7, fontSize: 16, color: C.greenInk }}>+1</motion.b>)}<b style={{ fontSize: 16, color: C.text }}>{x.lv}</b> of {x.cap}</span></span>
        <span style={{ position: "relative", display: "flex", gap: 2, margin: "9px 0 7px" }}>
          {Array.from({ length: x.cap }).map(function (_, i) { return (<span key={i} style={{ flex: 1, height: 9, borderRadius: 2, background: i < x.lv ? st.col : i >= x.own ? "#e9d5ff" : "#efe3c4" }} />); })}
          <span style={{ position: "absolute", top: -3, height: 15, width: 3, borderRadius: 2, background: C.ink, left: "calc(" + Math.min(100, x.rival / x.cap * 100) + "% - 1.5px)" }} />
        </span>
        <span style={{ display: "block", fontSize: 13.5, fontWeight: 700, color: C.textSoft }}>{up(st.el)}, <span style={{ fontWeight: 800, color: s[1] }}>{s[0]}</span></span>
      </button>
      <button onClick={props.onTrain} disabled={!x.can} aria-label={x.max ? st.label + " is at its ceiling" : "Train " + st.label + " for " + x.cost + " points"}
        style={button2(x.can ? "gold" : "ghost", { width: 78, padding: "9px 0 8px", flexShrink: 0, lineHeight: 1.1, fontSize: 17, opacity: x.can ? 1 : 0.6, cursor: x.can ? "pointer" : "default" })}>{x.max ? "Full" : (<>{x.cost.toLocaleString()}<span style={{ display: "block", fontSize: 13 }}>points</span></>)}</button>
    </div>
  );
}

function SkillSheet(props) {
  var x = props.x, st = x.st, short = x.cost - props.tp;
  return (<>
    <div style={{ display: "flex", alignItems: "center", gap: 10 }}><StatIcon k={st.k} size={34} /><span style={Object.assign(title2(23), { flex: 1 })}>{st.label}</span><span style={title2(19, C.textSoft)}>{x.lv} of {x.cap}</span></div>
    <div style={Object.assign({}, SOFT, { fontSize: 15, margin: "8px 0 12px" })}>{st.what}.</div>
    {!x.max && (<Line k="Next level"><b style={{ color: C.greenInk }}>{st.k === "b" ? st.per : statEffect(st.k, x.lv).map(function (e) { return e.text; }).join(", ")}</b></Line>)}
    <Line k="Train it if">{low(st.best)}</Line>
    <Line k="Your rivals">{x.rival.toFixed(1)} on average, near your rank. It's the dark mark on the bar.</Line>
    {x.own < 20 && (<Line k="Your ceiling">Age has brought it down from 20 to <b>{x.own}</b>{x.cap > x.own ? (<>, and the pedigree lifts it to <b>{x.cap}</b></>) : ""}.</Line>)}
    <button disabled={!x.can} onClick={props.onTrain} style={button2(x.can ? "gold" : "ghost", { width: "100%", marginTop: 10, opacity: x.can ? 1 : 0.65, cursor: x.can ? "pointer" : "default" })}>{x.max ? "At its ceiling" : x.can ? "Train to level " + (x.lv + 1) + " for " + x.cost.toLocaleString() + " points" : short.toLocaleString() + " more points needed"}</button>
  </>);
}

function How(props) {
  var y = props.S.player.y || props.S.sNum || 1, old = props.list.filter(function (x) { return x.own < 20; }), P = { fontSize: 15, fontWeight: 700, lineHeight: 1.45, color: C.textSoft, margin: "7px 0 15px" };
  return (<>
    <div style={title2(23)}>How training works</div>
    <div style={P}>Every tournament earns points, and the deeper you go the more you get. Your levels make your own bar easier: slower, a wider gold zone, more points. Hers make hers easier, never yours. Each level gives a little less than the one before and costs more, and your rivals train by the same rules.</div>
    <div style={title2(19)}>Age</div>
    <div style={P}>This is your season {y} on tour. {old.length ? "Every stat could once reach 20. Age lowers each ceiling at its own pace, and it never goes back up:" : "Every stat can still reach 20. Somewhere after season 9 to 13 each one starts to age, at its own time and pace."}</div>
    {old.length > 0 && (<div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "8px 18px", margin: "-5px 0 14px" }}>{old.map(function (x) { return (<span key={x.st.k} style={{ display: "flex", alignItems: "center", gap: 7, fontSize: 15, fontWeight: 800 }}><StatIcon k={x.st.k} size={20} /><span style={{ flex: 1 }}>{x.st.label}</span><b style={{ color: C.redInk }}>{x.own}</b></span>); })}</div>)}
  </>);
}

/* How tired you both are, what it does to your bar, and what comes back by itself */
function Condition(props) {
  var S = props.S, p = S.player, f = fitOf(p), b = (p.tr && p.tr.b) || 0, care = careOf(p, S.sNum), x = fatigueFx(f), worst = Math.min(f.g, f.r), used = weekInvestment(S);
  var side = [{ k: "g", icon: "granny", name: "You", fx: effectsOf({ zone: Math.round(x.zone * 10) / 10, miss: Math.round(x.miss) }) }, { k: "r", icon: "rooster", name: p.roosterName || "Rooster", fx: effectsOf({ speed: Math.round(x.speed * 100) / 100, accel: Math.round(x.accel * 100) / 100 }) }];
  return (<div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
    {(p.inj || []).map(function (i) { return (<div key={i.id} style={card2({ display: "flex", alignItems: "center", gap: 11, background: "#fff1f2" })}><InjuryMark inj={[i]} size={28} /><span style={{ flex: 1, fontSize: 15, fontWeight: 800, lineHeight: 1.4, color: C.redInk }}><span style={{ display: "block", fontSize: 14, fontWeight: 800, color: C.text }}>{INJ_BY_ID[i.id].side === "g" ? "You" : p.roosterName || "Your rooster"}</span>{injuryName(i)}<span style={{ display: "block", fontSize: 14, fontWeight: 700, color: C.textSoft }}>{i.j ? "Numbed for this tournament: " + injuryEffect(i) + ". The bill comes when it's over." : (sevOf(i) === 3 ? "Laid up, no riding" : "In a match: " + injuryEffect(i)) + ". " + (i.left === 1 ? "This tournament only." : i.left + " tournaments left.") + (sevOf(i) === 2 && !i.t && !(care[INJ_BY_ID[i.id].side]) ? " Ride on it without the physio and any match could make it worse." : "")}</span></span></div>); })}
    {numbable(p) && !used && (<button onClick={props.onHelp} style={button2("gold", { width: "100%" })}>Something for the pain?</button>)}
    {side.map(function (s) { var v = f[s.k], back = Math.min(100, Math.round(v + recoveryOf(b, false, v, care[s.k]))); return (
      <div key={s.k} style={card2({ padding: "14px 15px" })}>
        <div style={{ display: "flex", alignItems: "center", gap: 11 }}>
          <Icon name={s.icon} size={38} />
          <div style={{ flex: 1, minWidth: 0 }}><div style={title2(18)}>{s.name}</div><div style={{ fontSize: 14, fontWeight: 800, color: C.textSoft, marginTop: 2 }}>{fitWord(v)}</div></div>
          <div style={title2(32, fitColor(v))}>{v}%</div>
        </div>
        <div role="img" aria-label={v + "% fit"} style={{ height: 13, borderRadius: 7, background: "#f3ead3", overflow: "hidden", margin: "11px 0 10px" }}><div style={{ height: "100%", width: v + "%", borderRadius: 7, background: fitColor(v), transition: "width 0.6s" }} /></div>
        <div style={SOFT}>{back > v ? (<>Gets back <b style={{ color: C.greenInk }}>+{back - v}%</b> after the next tournament, less the wear.</>) : "Nothing to win back."}{care[s.k] ? " " + (s.k === "g" ? "Nurse Nellie" : "Dr. Featherby") + " is on it all season." : ""}</div>
        {v < 95 && s.fx.length > 0 && (<div style={Object.assign({}, SOFT, { marginTop: 10, paddingTop: 10, borderTop: "1px solid " + C.line })}>In a match right now: <b style={{ color: C.redInk }}>{s.fx.map(function (e) { return low(e.text); }).join(", ")}</b></div>)}
      </div>); })}
    <div style={card2({ padding: 15, background: worst < INJURY_LINE ? "#fff1f2" : "#fff" })}>
      <div style={title2(18, worst < INJURY_LINE ? C.redInk : C.text)}>{worst < INJURY_LINE ? "Under " + INJURY_LINE + "%, any match can injure you" : worst >= 95 ? "Fresh as daisies" : "Getting it back"}</div>
      <div style={Object.assign({}, SOFT, { margin: "5px 0 0" })}>{worst >= 95 ? "Tiredness changes nothing yet. Every set you ride takes a little." : "Rest a week and most of it returns, for no points. Bounce-back wins more back every week. " + (used ? "You've made this week's choice, so the physio is free again next week." : "Or the physio sorts you out today.")}{p.fitEnd ? " You finished the last tournament at " + p.fitEnd.g + "%, your rooster at " + p.fitEnd.r + "%." : ""}</div>
      {worst < 95 && (<button onClick={props.onHelp} style={button2(used ? "ghost" : "gold", { width: "100%", marginTop: 13 })}>{used ? "See who can help" : "Get some help"}</button>)}
    </div>
  </div>);
}

/* Everyone your prize money can hire: one booking a week, and one contract a season */
function Help(props) {
  var S = props.S, p = S.player, f = fitOf(p), used = weekInvestment(S), cash = p.money || 0, ped = nextPedigree(p), ages = pedigreeStats(p), care = careOf(p, S.sNum), hired = care.g || care.r, left = S.cal.length - S.calIdx;
  function to(st) { return [st.g ? "You " + f.g + "% → " + Math.min(100, f.g + st.g) + "%" : "", st.r ? "Rooster " + f.r + "% → " + Math.min(100, f.r + st.r) + "%" : ""].filter(Boolean); }
  var next = Object.assign({}, p, { pedigree: (p.pedigree || 0) + 1 }), lifts = ages.map(function (k) { return statOf(k).label + " " + statCap(p, k) + " → " + statCap(next, k); });
  var week = [{ id: "coach", icon: "whistle", tint: "#fef3c7", name: "Coach Hettie", gain: "+" + props.coach.tp + " training points", price: props.coach.price, buy: props.onCoach, cta: "Book the session", about: "A private session. The lesson and the price both grow with your level." }]
    .concat(STAFF.map(function (st) { return { id: st.id, icon: st.id === "nurse" ? "cross" : st.id === "doctor" ? "bone" : "tub", tint: "#e0f2fe", name: st.id === "doctor" ? "Dr. Featherby" : st.id === "spa" ? "Spa weekend" : st.name, gain: to(st), price: props.staffPrice(st), buy: function () { props.onStaff(st.id); }, cta: st.id === "spa" ? "Book the weekend" : "Book the visit", about: (st.id === "doctor" ? "The rooster chiropractor. " : st.id === "spa" ? "At Bingo-on-Sea. " : "") + st.sub, more: "It works straight away, and an injury on that side heals a tournament sooner." }; }));
  var hurt = numbable(p), dose = doseFor(hurt); /* soup for her, corn for him: only when there's something to take it for */
  if (hurt) week.unshift({ id: dose.id, dose: hurt, icon: dose.id, tint: "#fef3c7", name: dose.name, gain: "Ride on the " + injuryName(hurt).toLowerCase() + ", and pay for it later", price: props.numbPrice, buy: props.onNumb });
  if (ped) week.push({ id: "ped", icon: "scroll", tint: "#fef3c7", name: "Pedigree certificate", gain: ages.length ? lifts : "Once your rooster starts to age", price: ped.price, buy: props.onPedigree, cta: "Buy the certificate", locked: !ages.length, about: "Papers that prove your rooster comes from very good stock.", more: ages.length ? "Raises the highest level you can train to. The levels themselves still cost training points." : "On sale once Stamina or Steady Stride starts to age. Until then it would change nothing." });
  var season = left < 1 ? [] : CONTRACTS.map(function (c) { var her = c.side === "g"; return { id: c.id + "S", icon: her ? "cross" : "bone", tint: "#dcfce7", name: her ? "Nurse Nellie" : "Dr. Featherby", gain: her ? "Looks after you" : "Looks after your rooster", price: props.contract, buy: function () { props.onHire(c); }, cta: "Hire for the season", done: care[c.side], locked: hired, about: "Every week until the season ends, " + (her ? "you get back" : "your rooster gets back") + " another " + Math.round(CARE_SHARE * 100) + "% of the fitness " + (her ? "you're" : "he's") + " missing, and " + (her ? "your" : "his") + " injuries heal a tournament sooner.", more: "One contract a season, so choose between the two. The price drops week by week." }; });
  function rows(items, off) { return items.map(function (x) { var no = off || x.locked; return (
    <button key={x.id} onClick={function () { props.open(Object.assign({ off: no }, x)); }} style={{ display: "flex", alignItems: "center", gap: 12, width: "100%", padding: "12px 0", border: "none", borderTop: "1px solid " + C.line, background: "none", textAlign: "left", cursor: "pointer", fontFamily: "inherit", color: C.text, opacity: no && !x.done ? 0.62 : 1 }}>
      <IconTile name={x.icon} tint={x.tint} size={44} />
      <span style={{ flex: 1, minWidth: 0 }}><span style={Object.assign(title2(16.5), { display: "block" })}>{x.name}</span><span style={{ display: "block", marginTop: 3, fontSize: 13.5, fontWeight: 700, lineHeight: 1.35, color: C.textSoft }}>{lines(x.gain)}</span></span>
      <span style={{ flexShrink: 0, fontFamily: HEAD, fontWeight: 600, fontSize: 16.5, color: x.done || cash >= x.price ? C.greenInk : C.textMuted }}>{x.done ? "Hired" : money(x.price)}</span>
      <Icon name="chevron" size={16} />
    </button>); }); }
  return (<div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
    <div style={card2({ display: "flex", alignItems: "center", gap: 11, padding: "12px 15px" })}><Icon name="coin" size={30} /><span style={Object.assign({}, SOFT, { flex: 1 })}>Your prize money</span><span style={title2(22, C.greenInk)}>{money(cash)}</span></div>
    <div style={card2({ padding: "15px 15px 3px" })}>
      <div style={title2(19)}>{used ? "This week is booked" : "One of these a week"}</div>
      <div style={Object.assign({}, SOFT, { margin: "5px 0 11px" })}>{used ? "You've chosen " + ({ coach: "Coach Hettie", entry: "a paid entry", staff: "the physio", numb: "something for the pain" }[used.kind] || "the pedigree certificate") + ". Play this week's tournament and you can choose again." : "Buying your way into a bigger tournament counts as the week's choice too."}</div>
      {rows(week, !!used)}
    </div>
    {season.length > 0 && (<div style={card2({ padding: "15px 15px 3px" })}>
      <div style={title2(19)}>One for the season</div>
      <div style={Object.assign({}, SOFT, { margin: "5px 0 11px" })}>{hired ? "On the payroll until the season ends, " + (left === 1 ? "1 week" : left + " weeks") + " from now." : "Hire one until the season ends, " + (left === 1 ? "1 week" : left + " weeks") + " from now. It doesn't use up your weekly choice."}</div>
      {rows(season, false)}
    </div>)}
  </div>);
}

function BuySheet(props) {
  var x = props.x, can = !x.off && !x.done && props.cash >= x.price;
  return (<>
    <div style={{ display: "flex", alignItems: "center", gap: 12 }}><IconTile name={x.icon} tint={x.tint} size={52} /><div style={{ flex: 1, minWidth: 0 }}><div style={title2(22)}>{x.name}</div><div style={{ fontSize: 15, fontWeight: 800, color: C.greenInk, marginTop: 4, lineHeight: 1.35 }}>{lines(x.gain)}</div></div></div>
    <div style={Object.assign({}, SOFT, { fontSize: 15, margin: "12px 0 15px" })}>{x.about}{x.more ? " " + x.more : ""}</div>
    <button disabled={!can} onClick={props.onBuy} style={button2(can ? "gold" : "ghost", { width: "100%", opacity: can ? 1 : 0.65, cursor: can ? "pointer" : "default" })}>{x.done ? "Hired for the season" : x.off ? (x.locked ? (x.id === "ped" ? "Not on sale yet" : "One contract a season") : "This week is booked") : can ? x.cta + ", " + money(x.price) : money(x.price) + ", and you have " + money(props.cash)}</button>
  </>);
}
