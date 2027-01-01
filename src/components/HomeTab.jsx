/* ═══ HomeTab ═══ Hub home, one screen: your granny on this week's ground, the one thing to do next, and a door to each
   of the places where everything else lives (Train, Season, Career, and the paper and Knitter over the top), each showing just the thing worth knowing. */

import { motion } from "framer-motion";
import { TOTAL_EVENTS, champTotal, TIERS } from "../models/constants";
import { C, card2, title2, cap2, button2, money, BODY, HEAD } from "../ui/theme";
import Icon, { IconTile } from "./Icons";
import { HurtName } from "./InjuryMark";
import { doseFor } from "./LaidUp";
import { LiveRider, ArenaPic } from "./introKit";
import { Face, PLAYER_PALETTE, paletteFor, withKit } from "./Rider";
import { arenaName } from "./artSprites";
import { fitOf, fitColor, fitWord, laidUp, numbable, injuryName, sevOf, INJ_BY_ID, NUMB_RISK } from "../engine/fitness";
import { weekEvents, inFinals } from "../engine/events";
import { sponsorTP, fansOf } from "../engine/fans";
import { frontHeadline } from "./DailyCluck";
import { offSeasonNews } from "./TourTab";

/* A tappable row: tinted icon tile, title, one short line, chevron */
export function Row(props) {
  return (
    <button onClick={props.onClick} style={Object.assign(card2({ padding: "11px 12px", background: props.bg || "#fff" }), { display: "flex", alignItems: "center", gap: 12, width: "100%", cursor: "pointer", textAlign: "left" })}>
      {props.lead || (<IconTile name={props.icon} tint={props.tint} size={42} />)}
      <span style={{ flex: 1, minWidth: 0 }}>
        {props.kicker && (<span style={Object.assign(cap2(props.kickerCol), { display: "block" })}>{props.kicker}</span>)}
        <span style={Object.assign(title2(16), { display: "block", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" })}>{props.title}</span>
        {props.sub && (<span style={{ display: "block", fontSize: 12.5, color: C.textSoft, fontWeight: 700, marginTop: 1 }}>{props.sub}</span>)}
        {props.extra}
      </span>
      <span style={{ color: props.chev || C.goldInk, display: "inline-flex" }}><Icon name="chevron" size={18} /></span>
    </button>
  );
}

/* ── the scene ── the ground of the week, painted, with her standing on it. A tap opens her profile */
var SCENE_H = 268;
function Scene(props) {
  var S = props.S, G = props.arena;
  var glass = { display: "inline-flex", alignItems: "center", gap: 5, height: 34, padding: "0 11px", borderRadius: 999, border: "none", background: "rgba(28,18,8,0.74)", color: "#fffbeb", fontFamily: HEAD, fontWeight: 600, fontSize: 15 };
  return (
    <div style={{ position: "relative", height: SCENE_H, margin: "-10px -10px 0", overflow: "hidden", background: "#6b4a2a" }}>
      {/* shown a little lower so the stands get the room */}
      <ArenaPic arena={G} top={-84} />
      <div aria-hidden style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg,rgba(28,18,8,0.55) 0,rgba(28,18,8,0) 38%)" }} />
      <button onClick={props.onProfile} aria-label={"Profile of " + S.pName} style={{ position: "absolute", inset: 0, border: "none", background: "none", cursor: "pointer", padding: 0 }}>
        <span style={{ position: "absolute", left: "50%", bottom: 26, marginLeft: -110, width: 220, display: "block" }}><LiveRider palette={withKit(PLAYER_PALETTE, S.player.kit)} width={220} inj={S.player.inj} /></span>
      </button>
      <div style={{ position: "absolute", left: 14, right: 12, top: 12, display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 8, pointerEvents: "none" }}>
        <div style={{ minWidth: 0, color: "#fff", textShadow: "0 2px 6px rgba(28,18,8,0.65)" }}>
          <div style={{ fontFamily: HEAD, fontWeight: 700, fontSize: 25, lineHeight: 1.05, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{S.pName}</div>
          <div style={{ fontFamily: BODY, fontWeight: 800, fontSize: 13.5, marginTop: 3 }}>World #{props.rank} · {(S.player.sp || 0).toLocaleString()} pts</div>
        </div>
        <div style={{ display: "flex", gap: 6, flexShrink: 0 }}>
          <span style={glass}><Icon name="coin" size={18} />{money(S.player.money)}</span>
          <button onClick={props.onSettings} aria-label="Settings" style={Object.assign({}, glass, { width: 38, padding: 0, justifyContent: "center", cursor: "pointer", pointerEvents: "auto", background: "rgba(255,251,235,0.94)" })}><Icon name="gear" size={20} /></button>
        </div>
      </div>
    </div>
  );
}

/* the season as twenty small marks: done, this week, still to come; the Slams are taller */
function SeasonStrip(props) {
  var S = props.S, n = Math.min(S.calIdx + 1, TOTAL_EVENTS);
  return (
    <button onClick={props.onClick} aria-label="Open the season" style={{ display: "block", width: "100%", border: "none", background: "none", padding: "12px 0 0", cursor: "pointer" }}>
      <span style={{ display: "flex", gap: 3, alignItems: "flex-end" }}>
        {S.cal.map(function (ev, i) {
          var gs = ev.type === "gs", cur = i === S.calIdx, won = ev.result && ev.result.won;
          return (<span key={i} style={{ flex: 1, height: gs ? 13 : 7, borderRadius: 4, background: ev.done ? (won ? C.gold : "#4ade80") : cur ? C.night : gs ? "#e2c88e" : "#efe3c4", boxShadow: cur ? "0 0 0 2.5px " + C.goldSoft : "none" }} />);
        })}
      </span>
      <span style={{ display: "flex", justifyContent: "space-between", marginTop: 6 }}><span style={cap2(C.textSoft)}>Season {S.sNum}</span><span style={cap2(C.textSoft)}>Event {n} of {TOTAL_EVENTS}</span></span>
    </button>
  );
}

/* Why there's no soup or corn for this one, in a few words; null when there is, or when it's been taken */
function whyNot(x) {
  if (x.j || (sevOf(x) >= 2 && INJ_BY_ID[x.id].numb && !x.u)) return null;
  return x.u ? "One dose is the limit. Now it needs time" : sevOf(x) === 3 ? "No quick fix, only time" : "No quick fix. The physio helps";
}
/* Who is hurt, for the line at the top of the Condition box; only the one who is laid up when someone is */
function hurtWho(P) {
  var down = laidUp(P), s = (down ? [down] : P.inj).map(function (x) { return INJ_BY_ID[x.id].side; }), g = s.indexOf("g") >= 0, r = s.indexOf("r") >= 0;
  return g && r ? "You're both" : g ? "You're" : (P.roosterName || "Your rooster") + " is";
}
/* Under a meter in the Condition box: what that side is carrying, and how the soup or the corn turned out */
function Hurt(props) {
  var nb = props.P.numbed && INJ_BY_ID[props.P.numbed.id].side === props.side ? props.P.numbed : null, dose = props.side === "g" ? "soup" : "corn";
  var list = (props.P.inj || []).filter(function (x) { return INJ_BY_ID[x.id] && INJ_BY_ID[x.id].side === props.side; });
  if (!list.length && !nb) return null;
  return (<span style={{ display: "flex", flexDirection: "column", gap: 5, margin: "5px 0 3px" }}>
    {list.map(function (x) { return (
      <span key={x.id} style={{ display: "block", padding: "6px 9px 7px", borderRadius: 10, background: "#fff", fontSize: 13, fontWeight: 700, lineHeight: 1.3, color: C.textSoft }}>
        <span style={{ display: "block", fontSize: 14, fontWeight: 900, color: C.redInk }}><span style={{ display: "block", fontSize: 13, fontWeight: 800, color: C.text }}>{props.side === "g" ? "You" : props.P.roosterName || "Your rooster"}</span>{injuryName(x)}</span>
        {x.j ? "Numbed for this tournament" : sevOf(x) === 3 ? "No riding: " + (x.left === 1 ? "this tournament" : x.left + " tournaments") : x.left === 1 ? "This tournament only" : x.left + " tournaments left"}
        {whyNot(x) && (<span style={{ display: "block", marginTop: 3, color: C.text }}>{whyNot(x)}</span>)}
      </span>); })}
    {nb && (<span style={{ fontSize: 13, fontWeight: 800, lineHeight: 1.3, color: nb.r === "out" ? C.redInk : C.greenInk }}>{"The " + dose + " wore off, " + (nb.r === "out" ? "and made it worse" : "and did no harm")}</span>)}
  </span>);
}

/* A door: where it leads, and the one thing worth knowing behind it */
function Door(props) {
  return (
    <button onClick={props.onClick} style={{ position: "relative", display: "flex", flexDirection: "column", minWidth: 0, minHeight: 112, padding: "11px 12px", border: "none", borderRadius: 18, background: props.bg, boxShadow: "0 1px 2px rgba(63,42,29,0.10), 0 6px 16px rgba(63,42,29,0.10)", cursor: "pointer", textAlign: "left", fontFamily: BODY, color: C.text }}>
      <span style={{ display: "flex", alignItems: "center", gap: 7 }}><Icon name={props.icon} size={22} /><span style={title2(16.5, props.ink)}>{props.title}</span>
        {props.badge ? (<span style={{ marginLeft: "auto", minWidth: 20, height: 20, borderRadius: 10, background: C.red, color: "#fff", fontSize: 11.5, fontWeight: 900, lineHeight: "20px", padding: "0 6px", boxSizing: "border-box", textAlign: "center" }}>{props.badge}</span>)
          : (<span style={{ marginLeft: "auto", color: props.ink, display: "inline-flex", opacity: 0.7 }}><Icon name="chevron" size={16} /></span>)}</span>
      <span style={{ display: "block", marginTop: "auto", paddingTop: 9, width: "100%" }}>{props.children}</span>
    </button>
  );
}
var BIG = { fontFamily: HEAD, fontWeight: 600, fontSize: 27, lineHeight: 1 }, LINE = { display: "block", fontSize: 12.5, fontWeight: 800, color: C.textSoft, lineHeight: 1.3, marginTop: 4 };
function Fit(props) {
  return (<span style={{ display: "flex", alignItems: "center", gap: 7, marginTop: 5 }}><Icon name={props.icon} size={18} />
    <span style={{ flex: 1, height: 9, borderRadius: 5, background: "rgba(63,42,29,0.12)", overflow: "hidden" }}><span style={{ display: "block", width: props.v + "%", height: "100%", borderRadius: 5, background: fitColor(props.v) }} /></span>
    <b style={{ fontFamily: HEAD, fontWeight: 600, fontSize: 15, width: 38, textAlign: "right", color: fitColor(props.v) }}>{props.v}%</b></span>);
}

export default function HomeTab(props) {
  var S = props.S, pRank = props.pRank, ev = props.curEvent, seasonDone = props.seasonDone, go = props.go, P = S.player;
  var tp = (P.tr || {}).tp || 0, def = ev && P.def ? (P.def[S.calIdx] || 0) : 0, isGS = ev && ev.type === "gs", fans = fansOf(P), sponsor = sponsorTP(fans);
  var gsWild = isGS && pRank > 64 && pRank <= 74 && fans >= 80, gsOk = isGS && (pRank <= 64 || gsWild);
  var week = seasonDone ? [] : weekEvents(S), top = seasonDone ? 6 : isGS ? 5 : props.topTier;
  var here = week.filter(function (e) { return e.tier === top; })[0], arena = arenaName(top, here ? here.cond : "classic", here ? here.name : "");

  var sick = laidUp(P), mates = P.roosterName || "Your rooster", inF = seasonDone && inFinals(S), dose = (!seasonDone || pRank <= 16) && doseFor(numbable(P));

  var hero;
  if (sick && (!seasonDone || pRank <= 16)) {
    hero = { kicker: seasonDone ? "Season " + S.sNum + " Finals" : isGS ? "Grand Slam " + ev.gsNum : "Week " + ev.block + "." + ev.week, title: INJ_BY_ID[sick.id].side === "g" ? "You're laid up" : mates + " is laid up",
      sub: injuryName(sick) + ". " + (seasonDone ? "No riding in the Finals" : sick.left === 1 ? "No riding this week" : "No riding for " + sick.left + " tournaments") + (numbable(P) ? ", unless you take something for it." : "."), cta: "What can I do? →", act: props.onSick || props.onPlay };
  } else if (seasonDone) {
    hero = inF
      ? { kicker: "Season " + S.sNum + " complete", title: "Season Finals", sub: pRank <= 16 ? "You made the top 16. Four houses, one crown." : "Someone above you is laid up, so you're in as the next in line.", cta: "Enter the Finals", act: props.onFinals }
      : { kicker: "Season " + S.sNum + " complete", title: "Finished #" + pRank, sub: "Top 16 qualify for the Finals. Train up and go again.", cta: "To the Season Gala →", act: props.onNextSeason };
  } else if (isGS) {
    hero = gsOk
      ? { kicker: "Grand Slam " + ev.gsNum, title: here ? here.name : "Grand Slam", sub: (gsWild ? "Your crowd got you a wildcard! " : "") + "64 riders · best of 5 · " + champTotal(5).toLocaleString() + " pts to the champion", cta: "Enter the Grand Slam", act: props.onPlay }
      : { kicker: "Grand Slam " + ev.gsNum, title: "Not qualified", sub: "Only the top 64 ride in a Slam, and you're #" + pRank + ". The tour moves on.", cta: "Skip this week →", act: props.onPlay, ghost: true };
  } else {
    hero = { kicker: "Week " + ev.block + "." + ev.week, title: "Pick your tournament", sub: "Open to you: up to " + TIERS[top].name + ", " + champTotal(top).toLocaleString() + " pts to the champion", cta: "Choose tournament →", act: props.onPlay };
  }

  var fit = fitOf(P), low = Math.min(fit.g, fit.r), inj = (P.inj || []).length, w = P.fansWeek, d = w ? fans - w.before : 0;
  var issue = (S.news || [])[0], knits = (issue && issue.knits) || [], k = knits.filter(function (x) { return !x.isP; })[0] || knits[0];
  return (
    <div style={{ fontFamily: BODY, display: "flex", flexDirection: "column", gap: 12 }}>
      <Scene S={S} rank={pRank} arena={arena} onProfile={props.onOpenProfile} onSettings={function () { go("more", "settings"); }} />

      {/* the one thing to do next */}
      <motion.div initial={{ y: 10, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: 0.25 }} style={card2({ position: "relative", marginTop: -38, padding: "14px 16px 13px", borderRadius: 22 })}>
        <span style={Object.assign(cap2(C.goldInk), { fontSize: 13 })}>{hero.kicker}</span>
        <div style={Object.assign(title2(27), { fontWeight: 700, marginTop: 2 })}>{hero.title}</div>
        <div style={{ fontSize: 13, color: C.textSoft, marginTop: 4, lineHeight: 1.35, fontWeight: 700 }}>{hero.sub}</div>
        {def > 0 && !(sick && !seasonDone) && (<div style={{ fontSize: 13, color: C.redInk, marginTop: 5, fontWeight: 800 }}>🛡️ Win more than {def.toLocaleString()} pts here to climb: that's what you're defending.</div>)}
        <button onClick={hero.act} style={button2(hero.ghost ? "ghost" : "gold", { width: "100%", marginTop: 12, fontSize: 18, padding: "14px 18px" })}>{hero.cta}</button>
        <SeasonStrip S={S} onClick={function () { go("season", "calendar"); }} />
      </motion.div>

      {offSeasonNews(S) ? (<Row onClick={function () { go("season", "tour"); }} icon="granny" tint="#dcfce7" bg="#f0fdf4" chev={C.greenInk} title="The off-season's news" sub={S.farewell.n + " retired, and " + S.farewell.n + " newcomers took their places"} />) : null}

      {/* the quick fix for an injury, offered before the week is ridden: soup for her, corn for him, with its price in plain sight */}
      {dose && (<Row onClick={props.onSick} icon={dose.id} tint="#fef3c7" bg="linear-gradient(160deg,#fffbeb,#fdeebd)" chev={C.goldInk} title={dose.name + (dose.id === "soup" ? " for you" : " for " + mates)} sub={(seasonDone ? "Ride the Finals" : "Ride this week") + " with only a knock. " + Math.round(NUMB_RISK * 100) + "% chance it lays " + (dose.id === "soup" ? "you" : "him") + " up afterwards"} />)}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
        <Door icon="battery" title="Condition" bg={inj ? "linear-gradient(160deg,#fff1f2,#ffdada)" : "linear-gradient(160deg,#f0fdf4,#d1fadf)"} ink={inj ? "#9f1239" : "#166534"} onClick={function () { go("train", "condition"); }}>
          <span style={Object.assign({}, LINE, { marginTop: 0, color: inj || low < 55 ? C.redInk : C.greenInk })}>{inj ? hurtWho(P) + (sick ? " laid up" : " hurt") : fitWord(low) + (low < 35 ? ", injury risk" : "")}</span>
          <Fit icon="granny" v={fit.g} /><Hurt P={P} side="g" />
          <Fit icon="rooster" v={fit.r} /><Hurt P={P} side="r" />
        </Door>
        <Door icon="dumbbell" title="Training" bg="linear-gradient(160deg,#eef2ff,#d9e0ff)" ink="#3730a3" badge={props.ready || null} onClick={function () { go("train", "skills"); }}>
          <span style={Object.assign({}, BIG, { color: "#3730a3" })}>{tp.toLocaleString()}<span style={{ fontSize: 14 }}> points</span></span>
          <span style={LINE}>{props.ready ? props.ready + (props.ready === 1 ? " skill" : " skills") + " ready for a new level" : props.next ? "Next level from " + props.next : "Every skill is at its ceiling"}</span>
        </Door>
      </div>
      <Row onClick={function () { go("crowd"); }} icon="heart" tint="#ffe4e6" bg="linear-gradient(160deg,#fff1f2,#ffdbe0)" chev="#9f1239" title={(<span style={{ color: "#9f1239" }}>Crowd love <span style={{ color: "#be123c" }}>{fans}</span>{w ? (<span style={{ fontFamily: BODY, fontSize: 13, fontWeight: 900, marginLeft: 7, color: d > 0 ? C.greenInk : d < 0 ? C.redInk : C.textSoft }}>{d > 0 ? "▲ " + d : d < 0 ? "▼ " + -d : "±0"}</span>) : null}</span>)}
        sub={sponsor ? "The sponsors pay +" + sponsor + " training points a week for it" : "Win them over: at 10 the sponsors start paying"} />

      {/* something to read: the paper, as the paper, and the grannies' network */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
        <button onClick={function () { go("paper"); }} style={{ position: "relative", display: "flex", flexDirection: "column", minWidth: 0, minHeight: 158, padding: "11px 11px 12px", border: "none", borderRadius: 5, background: "#f4ecd8", color: "#1c1917", boxShadow: "0 1px 2px rgba(63,42,29,0.16), 0 6px 16px rgba(63,42,29,0.14)", textAlign: "center", cursor: "pointer", fontFamily: "'PT Serif', Georgia, serif" }}>
          <span style={{ display: "block", width: "100%", fontFamily: "'UnifrakturCook', 'Playfair Display', Georgia, serif", fontWeight: 700, fontSize: 23, lineHeight: 1, paddingBottom: 6, borderBottom: "3px double #1c1917", whiteSpace: "nowrap" }}>The Daily Cluck</span>
          <span style={{ display: "-webkit-box", WebkitLineClamp: 5, WebkitBoxOrient: "vertical", overflow: "hidden", width: "100%", margin: "auto 0", fontFamily: "'Playfair Display', Georgia, serif", fontSize: 16, fontWeight: 900, lineHeight: 1.14, textWrap: "balance" }}>{issue ? frontHeadline(issue) : "Special edition: the legends and the tour ahead"}</span>
          {props.unread && (<span aria-label="New issue" style={{ position: "absolute", right: -4, top: -4, width: 14, height: 14, borderRadius: 7, background: C.red, border: "2px solid " + C.page }} />)}
        </button>
        <Door icon="yarn" title="Knitter" bg="linear-gradient(160deg,#ecfeff,#c9f3fa)" ink="#0e7490" badge={props.newKnits || null} onClick={function () { go("knitter"); }}>
          {k ? (<span style={{ display: "block", padding: "8px 10px 9px", borderRadius: "4px 14px 14px 14px", background: "#fff", fontSize: 13, fontWeight: 700, color: C.text, lineHeight: 1.3 }}><span style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 3 }}>{!k.fan && (<Face palette={k.isP ? withKit(PLAYER_PALETTE, P.kit) : paletteFor(k.id, k.rank || 500)} size={22} />)}<b style={{ fontWeight: 900, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{k.name.split(" ")[0]}</b></span><span style={{ display: "-webkit-box", WebkitLineClamp: 4, WebkitBoxOrient: "vertical", overflow: "hidden" }}>{k.text.replace(/\s*#\w+/g, "")}</span></span>)
            : (<span style={LINE}>The grannies start posting after your first tournament</span>)}
        </Door>
      </div>

      {props.rival && (<Row onClick={props.onRival} bg="linear-gradient(180deg,#fff 0%,#fff1f2 100%)" chev="#be123c" kicker="Your rival" kickerCol="#be123c"
        lead={(<div style={{ position: "relative", flexShrink: 0 }}><Face palette={paletteFor(props.rival.p.id, props.rival.rank)} size={42} /><span style={{ position: "absolute", right: -6, bottom: -6 }}><Icon name="lances" size={20} /></span></div>)}
        title={<HurtName inj={props.rival.p.inj}>{props.rival.p.emoji + " " + props.rival.p.name}</HurtName>}
        sub={(<span>World #{props.rival.rank} · head-to-head <b style={{ color: props.rival.rec && props.rival.rec.w >= props.rival.rec.l ? C.greenInk : C.redInk }}>{props.rival.rec ? props.rival.rec.w + "–" + props.rival.rec.l : "—"}</b></span>)} />)}
    </div>
  );
}
