/* ═══ Profile ═══ A rider's own page, yours or a rival's: her on her ground, then three places. About: where she stands, you
   and her, the crowd, the Hall. Skills: her aim and her training, against yours. Results: the career, then week by week. */

import { useState } from "react";
import { TIERS, RN5, RN6, STATS } from "../models/constants";
import { PLAYER_PALETTE, paletteFor, withKit } from "./Rider";
import { roosterName, trait, quote } from "../models/persona";
import { crowdLove, crowdEdge, fanChain } from "../engine/social";
import { fansOf } from "../engine/fans";
import { handsTalent } from "../engine/joust";
import { npcTitles } from "../engine/titles";
import { reachedName } from "../engine/history";
import { prizeFor } from "../engine/npcBrain";
import { CONDITIONS } from "../engine/events";
import { statCap } from "../engine/investments";
import { C, HEAD, card2, title2, button2, money } from "../ui/theme";
import { arenaName } from "./artSprites";
import { LiveRider } from "./introKit";
import { Scene } from "./TourneyRoom";
import Icon, { StatIcon } from "./Icons";
import InjuryMark from "./InjuryMark";
import { INJ_BY_ID, injuryText } from "../engine/fitness";
import CareerRecord from "./CareerRecord";
import FanRules from "./FanRules";
import Room from "./Room";
import Segments from "./Segments";
import Sheet from "./Sheet";

var SOFT = { fontSize: 14, fontWeight: 700, lineHeight: 1.42, color: C.textSoft };
var ROW = { display: "flex", alignItems: "center", gap: 11, width: "100%", boxSizing: "border-box", padding: "10px 0", border: "none", borderTop: "1px solid " + C.line, background: "none", textAlign: "left", fontFamily: "inherit", color: C.text };
var FIELD = { width: "100%", boxSizing: "border-box", marginTop: 5, padding: "12px 13px", borderRadius: 13, border: "2px solid " + C.line, fontFamily: HEAD, fontWeight: 600, fontSize: 17, color: C.text, background: "#fff" };
function tierFor(rank) { return rank <= 64 ? 4 : rank <= 200 ? 3 : rank <= 400 ? 2 : rank <= 700 ? 1 : 0; }
function Dot(props) { return (<span aria-hidden style={{ width: 11, height: 11, borderRadius: 6, background: props.col, flexShrink: 0 }} />); }
function More(props) { return (<button onClick={props.onClick} style={button2("ghost", { width: "100%", margin: "8px 0 11px", fontSize: 15.5, padding: "11px 14px" })}>{props.children}</button>); }

/* Prize money she won in these weeks, from the tour's own prize table */
function wonIn(weeks) { return weeks.reduce(function (a, w) { return w.none || w.rest ? a : a + prizeFor(w.tier, Math.min(w.won + 1, TIERS[w.tier].rounds), (CONDITIONS[w.cond] || {}).money || 1); }, 0); }

export default function Profile(props) {
  var p = props.player, [part, setPart] = useState("about"), [sheet, setSheet] = useState(null);
  if (!p) return null;
  var isMe = !!p.isP || p.id === 1, rank = props.rank, name = isMe ? props.playerName || "You" : p.name, rooster = isMe ? props.roosterName || roosterName(1) : roosterName(p.id), first = (name || "").split(" ")[0];
  var h = props.h2h || [], wins = h.filter(function (e) { return e.w; }).length;
  function close() { setSheet(null); }
  return (
    <Room label={name} z={999} still={props.still || !!sheet} onClose={props.onClose} over={sheet && (
      <Sheet z={1010} label={sheet === "names" ? "Change the names" : sheet === "crowd" ? "Crowd love" : "Every meeting"} onClose={close}>
        {sheet === "names" ? (<Names name={props.playerName || ""} rooster={rooster} onSave={function (n, r) { props.onRename(n, r); close(); }} />) : sheet === "crowd" ? (<><div style={title2(23)}>Crowd love</div><div style={{ margin: "8px 0 4px" }}><FanRules /></div></>) : (<><div style={title2(23)}>You and {first}</div><div style={Object.assign({}, SOFT, { margin: "5px 0 10px" })}>{h.length} {h.length === 1 ? "match" : "matches"}, newest first.</div>{h.slice().reverse().map(function (e, i) { return (<Meeting key={i} e={e} />); })}</>)}
        <button onClick={close} style={button2("ghost", { width: "100%", marginTop: 12 })}>{sheet === "names" ? "Leave them as they are" : "Close"}</button>
      </Sheet>)}>
      <Scene h={258} top={-62} arena={arenaName(tierFor(rank), "classic", name)} title={name} sub={"World #" + rank} tools={(<span style={{ width: 46 }} />)}>
        <span style={{ position: "absolute", left: 0, right: 0, bottom: 38, display: "flex", justifyContent: "center" }}><LiveRider palette={isMe ? withKit(PLAYER_PALETTE, p.kit) : paletteFor(p.id, rank)} inj={p.inj} width={212} flip={!isMe} /></span>
      </Scene>

      <div style={card2({ position: "relative", marginTop: -34, borderRadius: 22, padding: "14px 16px" })}>
        {props.isRival && (<div style={{ marginBottom: 11, padding: "7px 12px", borderRadius: 11, background: "#ffe4e6", color: "#9f1239", fontSize: 14, fontWeight: 900, textAlign: "center" }}>😤 Your arch-rival</div>)}
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: 15.5, fontWeight: 800, lineHeight: 1.35 }}>Rides {rooster}</div>
            <div style={SOFT}>{p.y === 1 ? "First season on tour" : p.y ? "Season " + p.y + " on tour" : ""}{!isMe ? (p.y ? ". " : "") + trait(p.id) + "." : ""}</div>
          </div>
          {isMe && props.onRename && (<button onClick={function () { setSheet("names"); }} style={button2("ghost", { fontSize: 15, padding: "10px 13px", flexShrink: 0 })}>Rename</button>)}
        </div>
        {(p.inj || []).map(function (x) { return (<div key={x.id} style={{ display: "flex", alignItems: "center", gap: 9, marginTop: 10, padding: "9px 12px", borderRadius: 12, background: "#fff1f2", fontSize: 14, fontWeight: 800, lineHeight: 1.4, color: C.redInk }}><InjuryMark inj={[x]} size={21} /><span>{INJ_BY_ID[x.id].side === "r" ? rooster : isMe ? "You" : first}: {injuryText(x)}</span></div>); })}
        {!isMe && (<div style={{ marginTop: 10, padding: "10px 13px", borderRadius: "5px 15px 15px 15px", background: "#fdf3d8", fontSize: 14.5, fontWeight: 700, fontStyle: "italic", lineHeight: 1.4 }}>“{quote(p.id, 0)}”</div>)}
      </div>

      <div style={{ marginBottom: -12 }}><Segments value={part} onChange={setPart} items={[{ id: "about", icon: isMe ? "granny" : "magnifier", label: "About" }, { id: "skills", icon: "dumbbell", label: "Skills" }, { id: "results", icon: "trophy", label: "Results" }]} /></div>
      {part === "about" ? (<About {...props} p={p} isMe={isMe} first={first} h={h} wins={wins} open={setSheet} />) : part === "skills" ? (<Skills {...props} p={p} isMe={isMe} first={first} />) : (<Results {...props} p={p} isMe={isMe} />)}
    </Room>
  );
}

function About(props) {
  var p = props.p, isMe = props.isMe, b = p.best || {}, rank = props.rank, me = props.me || {}, h = props.h, hof = props.hof, love = isMe ? fansOf(me) : crowdLove(p, rank), line;
  if (isMe) { var c = fanChain(me, rank); line = (<>Worth <b style={{ color: C.greenInk }}>+{c.tp} training points</b> a week from sponsors. It's drifting toward {c.settle}.</>); }
  else { var d = crowdEdge(fansOf(me), love).d, amt = Math.abs(d).toFixed(1); line = d > 0.05 ? (<>You have {fansOf(me)}, so the stands back you: <b style={{ color: C.greenInk }}>your gold zone +{amt}%</b> when you meet.</>) : d < -0.05 ? (<>You have {fansOf(me)}, so the stands back her: <b style={{ color: C.redInk }}>her gold zone +{amt}%</b> when you meet.</>) : (<>You have {fansOf(me)}, so the stands are split.</>); }
  return (<>
    <div style={card2({ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 6, padding: "14px 8px" })}>
      {[["best rank", "#" + Math.min(b.rank || 1001, rank)], ["points now", (p.sp || 0).toLocaleString()], [(b.titles || 0) === 1 ? "title" : "titles", (b.titles || 0).toLocaleString()]].map(function (x) { return (<div key={x[0]} style={{ textAlign: "center", minWidth: 0 }}><div style={title2(24, C.goldInk)}>{x[1]}</div><div style={{ marginTop: 3, fontSize: 13.5, fontWeight: 800, color: C.textSoft }}>{x[0]}</div></div>); })}
    </div>
    {!isMe && (<div style={card2({ padding: "14px 15px 6px" })}>
      <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 10 }}><Icon name="lances" size={26} /><span style={Object.assign(title2(18), { flex: 1 })}>You and {props.first}</span>{h.length > 0 && (<span style={title2(21)}><span style={{ color: C.greenInk }}>{props.wins}</span>–<span style={{ color: C.redInk }}>{h.length - props.wins}</span></span>)}</div>
      {!h.length ? (<div style={Object.assign({}, SOFT, { paddingBottom: 9 })}>You haven't met on the lanes yet.</div>) : (<>
        <div style={Object.assign({}, SOFT, { marginBottom: 10 })}>{props.wins * 2 > h.length ? "You lead." : props.wins * 2 < h.length ? "She leads." : "All square."} The last {h.length > 1 ? Math.min(3, h.length) + " times" : "time"} you met:</div>
        {h.slice(-3).reverse().map(function (e, i) { return (<Meeting key={i} e={e} />); })}
        {h.length > 3 && (<More onClick={function () { props.open("h2h"); }}>All {h.length} matches</More>)}
      </>)}
    </div>)}
    <button onClick={function () { props.open("crowd"); }} style={card2({ display: "flex", alignItems: "center", gap: 12, width: "100%", boxSizing: "border-box", padding: "14px 15px", textAlign: "left", cursor: "pointer", color: C.text })}>
      <Icon name="heart" size={32} /><span style={{ flex: 1, minWidth: 0 }}><span style={Object.assign(title2(18), { display: "block" })}>Crowd love <span style={{ color: "#be123c" }}>{love}</span></span><span style={Object.assign({}, SOFT, { display: "block", marginTop: 3 })}>{line}</span></span><Icon name="chevron" size={17} />
    </button>
    {hof && hof.candidate && (<div style={card2({ padding: "14px 15px", background: "linear-gradient(180deg,#fffbeb,#fef3c7)" })}>
      <div style={title2(18, C.goldInk)}>{hof.bound ? "Hall of Fame bound" : "Hall of Fame candidate"}</div>
      <div style={Object.assign({}, SOFT, { marginTop: 4 })}>{hof.bound ? (isMe ? "You'll be inducted when you retire." : "She'll be inducted when she retires.") : hof.pts + " of the " + hof.bar + " points it takes."}{hof.line ? " " + hof.line + "." : ""}</div>
      {!hof.bound && (<div style={{ height: 11, marginTop: 10, borderRadius: 6, background: "#f3e2b0", overflow: "hidden" }}><div style={{ height: "100%", width: Math.min(100, hof.pts / hof.bar * 100) + "%", borderRadius: 6, background: C.gold }} /></div>)}
    </div>)}
  </>);
}

/* One match between you: the round, the result, and every set (older matches kept only the average) */
function Meeting(props) {
  var e = props.e, T = TIERS[e.tier] || TIERS[0], R = T.rounds === 6 ? RN6 : RN5;
  return (<div style={Object.assign({}, ROW, { alignItems: "flex-start" })}>
    <span style={{ width: 52, flexShrink: 0, padding: "4px 0", borderRadius: 9, textAlign: "center", fontSize: 14, fontWeight: 900, background: e.w ? "#dcfce7" : "#fee2e2", color: e.w ? C.greenInk : C.redInk }}>{e.w ? "Won" : "Lost"}</span>
    <span style={{ flex: 1, minWidth: 0 }}><span style={{ display: "block", fontSize: 15, fontWeight: 800, lineHeight: 1.35 }}>{T.name}, {(R[Math.min(e.round, T.rounds - 1)] || "round " + (e.round + 1)).toLowerCase()}</span><span style={{ display: "block", fontSize: 13.5, fontWeight: 700, lineHeight: 1.4, color: C.textSoft }}>Season {e.s}{e.sets && e.sets.length ? ": " + e.sets.map(function (s) { return s[0] + "–" + s[1]; }).join(", ") : e.ma != null && e.oa != null ? ", average strike " + e.ma + "–" + e.oa : ""}</span></span>
    {e.sc && (<span style={Object.assign(title2(18), { flexShrink: 0, paddingTop: 3 })}>{e.sc.replace("-", "–")}</span>)}
  </div>);
}

function Skills(props) {
  var p = props.p, isMe = props.isMe, me = props.me || p, tr = p.tr || {}, mine = me.tr || {}, hands = handsTalent(me.hm), n = (me.hm && me.hm.n) || 0, pot = Math.round(p.pot || 92), v = isMe ? hands : Math.round(p.skill || 0), left = pot - v;
  return (<>
    <div style={card2({ padding: "14px 15px" })}>
      <div style={{ display: "flex", alignItems: "center", gap: 11 }}><Icon name="target" size={34} /><div style={{ flex: 1, minWidth: 0 }}><div style={title2(18)}>Accuracy</div><div style={{ fontSize: 14, fontWeight: 800, color: C.textSoft, marginTop: 2 }}>{v == null ? "Not measured yet" : v > 80 ? "Elite" : v > 60 ? "Strong" : v > 40 ? "Average" : "Developing"}</div></div><div style={title2(31, C.goldInk)}>{v == null ? "—" : v}</div></div>
      {v != null && (<div style={{ position: "relative", height: 13, margin: "12px 0 10px" }}>
        <div style={{ position: "absolute", inset: 0, borderRadius: 7, background: "#f3ead3", overflow: "hidden" }}>{!isMe && (<div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: pot + "%", background: "#fde68a" }} />)}<div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: v + "%", borderRadius: 7, background: C.gold }} /></div>
        {!isMe && hands != null && (<span style={{ position: "absolute", top: -3, height: 19, width: 3, borderRadius: 2, background: C.ink, left: "calc(" + Math.min(100, hands) + "% - 1.5px)" }} />)}
      </div>)}
      <div style={Object.assign({}, SOFT, { marginTop: v == null ? 9 : 0 })}>{isMe ? (v != null ? "How close to the centre you stop, over your last " + n + " strikes. A beginner is about 25, a practised player 55, the tour's best 90." : "It's measured from your own strikes and takes 30 of them. You have " + n + ".") : (left <= 1 ? "Her natural aim, and as good as it will ever get." : "Her natural aim. It can still grow to " + pot + ".") + (hands != null ? " Yours is " + hands + ", the dark mark." : "")}</div>
    </div>
    <div style={card2({ padding: "14px 15px 4px" })}>
      <div style={title2(18)}>Training</div>
      <div style={Object.assign({}, SOFT, { margin: "4px 0 11px" })}>{isMe ? "The level of each skill." : "Her levels, next to yours (the dark mark)."}</div>
      {STATS.map(function (st) { var lv = tr[st.k] || 0, my = mine[st.k] || 0, cap = statCap(p, st.k), d = my - lv; return (
        <div key={st.k} style={{ padding: "10px 0 11px", borderTop: "1px solid " + C.line }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}><StatIcon k={st.k} size={22} /><span style={title2(16)}>{st.label}</span><span style={{ flex: 1, minWidth: 0, fontSize: 13.5, fontWeight: 700, color: C.textSoft }}>{st.el}</span><b style={title2(18)}>{lv}</b></div>
          <div style={{ position: "relative", display: "flex", gap: 2, margin: "8px 0 0" }}>{Array.from({ length: 20 }).map(function (_, i) { return (<span key={i} style={{ flex: 1, height: 9, borderRadius: 2, background: i < lv ? st.col : "#efe3c4", opacity: i < Math.max(cap, lv) ? 1 : 0.38 }} />); })}{!isMe && (<span style={{ position: "absolute", top: -3, height: 15, width: 3, borderRadius: 2, background: C.ink, left: "calc(" + my / 20 * 100 + "% - 1.5px)" }} />)}</div>
          {(!isMe || cap < 20) && (<div style={{ marginTop: 6, fontSize: 13.5, fontWeight: 700, color: C.textSoft }}>{!isMe && (<span style={{ fontWeight: 800, color: d > 0 ? C.greenInk : d < 0 ? C.redInk : C.textSoft }}>{d > 0 ? "You're " + d + " ahead" : d < 0 ? "She's " + -d + " ahead" : "Level with you"}</span>)}{cap < 20 ? (isMe ? "Age has set the ceiling at " + cap : lv >= cap ? ", and at her ceiling" : ", her ceiling is " + cap) : ""}</div>)}
        </div>); })}
      {isMe && props.onTrain && (<More onClick={props.onTrain}>Go and train</More>)}
    </div>
  </>);
}

function Results(props) {
  var p = props.p, isMe = props.isMe, b = p.best || {}, weeks = props.weeks || [], past = props.past || [], time = (props.timeline || []).slice().reverse(), [all, setAll] = useState(false), [allT, setAllT] = useState(false);
  var peak = Math.min(b.rank || 1001, props.rank), rec = isMe && props.career ? props.career : { peak: peak, titles: b.titles || 0, tt: Object.assign({}, npcTitles(p), b.gsTitles ? { 5: b.gsTitles } : {}) };
  var now = weeks.filter(function (w) { return w.s === props.season; }), prize = isMe ? p.seasonMoney || 0 : wonIn(now), shown = all ? weeks : weeks.slice(0, 6), shownT = allT ? time : time.slice(0, 5);
  return (<>
    <div style={card2({ padding: "14px 15px" })}>
      <div style={Object.assign(title2(18), { marginBottom: 11 })}>{isMe ? "Your career" : "Her career"}</div>
      <CareerRecord r={Object.assign({}, rec, { peak: peak })} />
      {p.ap > 0 && (<div style={{ display: "flex", alignItems: "baseline", marginTop: 9, paddingTop: 9, borderTop: "1px solid " + C.line, fontSize: 14, fontWeight: 800, color: C.textSoft }}><span style={{ flex: 1 }}>All-time points</span><b style={title2(17, C.goldInk)}>{p.ap.toLocaleString()}</b></div>)}
      {!isMe && props.crowns > 0 && (<div style={{ marginTop: 9, paddingTop: 9, borderTop: "1px solid " + C.line, fontSize: 14, fontWeight: 800, color: C.goldInk }}>👑 Won the Season Finals {props.crowns === 1 ? "once" : props.crowns + " times"}</div>)}
    </div>
    <div style={card2({ padding: "14px 15px 4px" })}>
      <div style={title2(18)}>Week by week</div>
      <div style={Object.assign({}, SOFT, { margin: "4px 0 10px" })}>{prize > 0 ? (<><b style={{ color: C.greenInk }}>{money(prize)}</b> in prize money this season. </>) : ""}{weeks.length ? "Tap a week for its whole draw." : "Nothing ridden yet."}</div>
      {shown.map(function (w, i) {
        var T = w.none ? null : TIERS[w.tier], champ = !w.none && w.won >= T.rounds, head = i === 0 || shown[i - 1].s !== w.s ? (<div style={{ padding: "9px 0 8px", borderTop: "1px solid " + C.line, fontSize: 14, fontWeight: 900, color: C.goldInk }}>Season {w.s}</div>) : null;
        if (w.none) return (<div key={w.s + "-" + w.c}>{head}<div style={Object.assign({}, ROW, { fontSize: 14, fontWeight: 700, color: C.textMuted })}><Dot col="#e2d6bb" />{w.label}: didn't ride</div></div>);
        return (<div key={w.s + "-" + w.c}>{head}<button disabled={!props.onTree} onClick={function () { props.onTree(w); }} style={Object.assign({}, ROW, { cursor: "pointer" })}>
          <Dot col={T.col} />
          <span style={{ flex: 1, minWidth: 0 }}><span style={{ display: "block", fontSize: 15, fontWeight: 800, lineHeight: 1.3 }}>{w.name}</span><span style={{ display: "block", marginTop: 1, fontSize: 13.5, fontWeight: 700, lineHeight: 1.35, color: C.textSoft }}>{w.label}, {w.rest ? "rested" : champ ? (<b style={{ color: C.goldInk }}>champion 🏆</b>) : (w.won === 0 ? "out in the " : "reached the ") + w.reached.toLowerCase()}</span></span>
          <span style={title2(16, w.pts ? C.text : C.textMuted)}>{w.pts ? "+" + w.pts.toLocaleString() : "0"}</span><Icon name="chevron" size={15} />
        </button></div>);
      })}
      {weeks.length > 6 && (<More onClick={function () { setAll(!all); }}>{all ? "Show fewer" : "All " + weeks.length + " weeks"}</More>)}
    </div>
    {past.length > 0 && (<div style={card2({ padding: "14px 15px 5px" })}>
      <div style={Object.assign(title2(18), { marginBottom: 10 })}>Earlier seasons</div>
      {past.map(function (o) { var lbl = Array.isArray(o.s) ? "Seasons " + o.s[0] + "–" + o.s[1] : "Season " + o.s; return (<div key={lbl} style={{ padding: "10px 0", borderTop: "1px solid " + C.line }}><div style={{ fontSize: 14, fontWeight: 900, color: C.goldInk, marginBottom: 4 }}>{lbl}</div>{o.tiers.slice().reverse().map(function (x) { return (<div key={x.tier} style={{ display: "flex", alignItems: "center", gap: 9, padding: "3px 0", fontSize: 14.5, fontWeight: 700 }}><Dot col={TIERS[x.tier].col} /><span style={{ flex: 1 }}>{TIERS[x.tier].name}</span><b style={{ color: x.titles ? C.goldInk : C.textSoft }}>{x.titles ? x.titles + (x.titles === 1 ? " title" : " titles") : "best " + reachedName(x.tier, x.best).toLowerCase()}</b></div>); })}</div>); })}
    </div>)}
    {time.length > 0 && (<div style={card2({ padding: "14px 15px 5px" })}>
      <div style={Object.assign(title2(18), { marginBottom: 10 })}>Milestones</div>
      {shownT.map(function (e, i) {
        var T = e.tier != null ? TIERS[e.tier] : null, won = e.type === "title" || (e.type === "gs" && e.pRound >= 6), what = e.type === "title" ? "Won a " + (T ? T.name : "tournament") + (T && e.tier < 5 ? " title" : "") : e.type === "gs" ? (won ? "Won Grand Slam " + (e.gsNum || "") : "Grand Slam " + (e.gsNum || "") + ", " + (RN6[Math.min(e.pRound || 0, 5)] || "").toLowerCase()) : e.type === "peak" ? "Career-high #" + e.rank : e.type === "start" ? "It all began" : "";
        return (<div key={i} style={ROW}><Icon name={won ? "trophy" : e.type === "gs" ? "crown" : e.type === "peak" ? "rank" : "rooster"} size={24} /><span style={{ flex: 1, minWidth: 0 }}><span style={{ display: "block", fontSize: 15, fontWeight: 800 }}>{what}</span><span style={{ display: "block", marginTop: 1, fontSize: 13.5, fontWeight: 700, color: C.textSoft }}>Season {e.s}{e.pts ? ", " + e.pts.toLocaleString() + " points" : ""}{e.money ? ", " + money(e.money) : ""}</span></span></div>);
      })}
      {time.length > 5 && (<More onClick={function () { setAllT(!allT); }}>{allT ? "Show fewer" : "All " + time.length + " milestones"}</More>)}
    </div>)}
  </>);
}

function Names(props) {
  var [n, setN] = useState(props.name), [r, setR] = useState(props.rooster), ok = n.trim() && r.trim();
  return (<form onSubmit={function (e) { e.preventDefault(); if (ok) props.onSave(n, r); }}>
    <div style={title2(23)}>Change the names</div>
    <label style={{ display: "block", marginTop: 13, fontSize: 14, fontWeight: 800, color: C.textSoft }}>Your granny<input value={n} maxLength={20} onChange={function (e) { setN(e.target.value); }} style={FIELD} /></label>
    <label style={{ display: "block", marginTop: 12, fontSize: 14, fontWeight: 800, color: C.textSoft }}>Your rooster<input value={r} maxLength={24} onChange={function (e) { setR(e.target.value); }} style={FIELD} /></label>
    <button type="submit" disabled={!ok} style={button2("gold", { width: "100%", marginTop: 15, opacity: ok ? 1 : 0.55 })}>Save the names</button>
  </form>);
}
