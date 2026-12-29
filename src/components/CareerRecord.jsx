/* ═══ CareerRecord ═══ A whole career on one plaque: rank, wins, prize money, every title by tournament type, and the
   moments that made it. The same plaque hangs in the film's last scene and on the family wall. */

import { TIERS } from "../models/constants";
import { titleCount } from "../engine/titles";
import { HEAD, BODY, money } from "../ui/theme";

var NAMES = ["Futures", "Challenger", "Tour 250", "Tour 500", "Masters", "Grand Slam"];
function an(t) { return NAMES[t] + (t === 5 ? "" : " title"); }

/* r: a record of engine/family (or the same fields of a career still running) */
export default function CareerRecord(props) {
  var r = props.r, tt = r.tt || {}, dark = props.dark, all = r.titles || titleCount(tt), rest = Math.max(0, all - titleCount(tt)), m = r.m || {};
  var ink = dark ? "#fffbeb" : "#1c1917", soft = dark ? "#fcd9a0" : "#57534e", gold = dark ? "#fbbf24" : "#92400e", line = dark ? "rgba(253,230,138,0.25)" : "#f1dfb4";
  var part = r.from ? "from S" + r.from : null;
  var cells = [["best rank", r.peak <= 1000 ? "#" + r.peak : "—"], ["titles", all.toLocaleString()], r.wins != null ? ["wins", r.wins.toLocaleString(), part] : null, r.earned != null ? ["prize money", money(r.earned), r.whole ? null : part] : null].filter(Boolean);
  var moments = [m.first ? "First title: " + NAMES[m.first.t] + ", season " + m.first.s : null, m.big ? "First " + an(m.big.t) + ": season " + m.big.s : null, m.peakS ? "World #" + r.peak + " in season " + m.peakS : null,
    r.pts ? "Best season: " + r.pts.toLocaleString() + " points" : null, r.fin ? "Season Finals: " + r.fin + (r.crowns ? ", won " + r.crowns : "") : null, r.no1 ? "Beat a world #1: " + r.no1 + (r.no1 === 1 ? " time" : " times") : null].filter(Boolean);
  var kinds = [5, 4, 3, 2, 1, 0].filter(function (t) { return tt[t]; });
  return (
    <div style={{ fontFamily: BODY, color: ink }}>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(" + cells.length + ",1fr)", gap: 4 }}>
        {cells.map(function (x) { return (<div key={x[0]} style={{ textAlign: "center", minWidth: 0 }}><div style={{ fontFamily: HEAD, fontWeight: 600, fontSize: 22, lineHeight: 1.1, color: gold }}>{x[1]}</div><div style={{ fontSize: 12, fontWeight: 800, color: soft, lineHeight: 1.2 }}>{x[0]}</div>{x[2] && (<div style={{ fontSize: 11, fontWeight: 700, color: soft, lineHeight: 1.2 }}>{x[2]}</div>)}</div>); })}
      </div>
      {(kinds.length > 0 || rest > 0) && (<div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", columnGap: 16, marginTop: 9, paddingTop: 7, borderTop: "1px solid " + line }}>
        {kinds.map(function (t) { return (<div key={t} style={{ display: "flex", alignItems: "center", gap: 7, fontSize: 13.5, fontWeight: 800, padding: "2px 0" }}><span aria-hidden style={{ width: 9, height: 9, borderRadius: 5, background: TIERS[t].col, flexShrink: 0 }} />{NAMES[t]}<b style={{ marginLeft: "auto", fontFamily: HEAD, fontWeight: 600, fontSize: 16, color: gold }}>{tt[t]}</b></div>); })}
        {rest > 0 && (<div style={{ display: "flex", alignItems: "center", fontSize: 13.5, fontWeight: 800, padding: "2px 0", color: soft }}>Smaller events<b style={{ marginLeft: "auto", fontFamily: HEAD, fontWeight: 600, fontSize: 16 }}>{rest}</b></div>)}
      </div>)}
      {moments.length > 0 && !props.short && (<div style={{ marginTop: 8, paddingTop: 7, borderTop: "1px solid " + line, fontSize: 13, fontWeight: 700, lineHeight: 1.5, color: soft }}>{moments.map(function (x) { return (<div key={x}>{x}</div>); })}</div>)}
    </div>
  );
}
