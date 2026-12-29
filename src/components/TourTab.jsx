/* ═══ TourTab ═══ The rest of the tour (Season › Tour): every tournament's draw, the season's newcomers, and who left */

import { STATS, TIERS } from "../models/constants";
import { sh } from "../models/formulas";
import { C, BODY, card, card2, title2, cap2 } from "../ui/theme";
import { Row } from "./HomeTab";
import { Face, paletteFor } from "./Rider";
import FarewellNotice from "./FarewellNotice";
import { rookieClass } from "../engine/rookies";

/* the off-season is news for the first weeks of a season (Home points here while it is) */
export function offSeasonNews(S) {
  var f = S.farewell; return !!(f && f.s === S.sNum - 1 && S.calIdx < 4);
}

function Farewells(props) {
  var S = props.S, f = S.farewell; if (!f || f.s !== S.sNum - 1) return null;
  var byId = {}; (S.gone || []).forEach(function (g) { byId[g.id] = g; });
  var riv = f.rival ? byId[f.rival] : null;
  return (
    <div style={card({ padding: "12px" })}>
      <div style={title2(18)}>Farewells after Season {f.s}</div>
      <div style={{ fontSize: 13.5, fontWeight: 700, color: C.textSoft, marginTop: 4 }}>{f.n} grannies hung up their lances. {f.n} newcomers start at the bottom of the ranking.</div>
      {f.heir && (<div style={{ fontSize: 13, fontWeight: 800, color: C.goldInk, marginTop: 5 }}>{f.heir} has retired, and her portrait is on the family wall. Welcome, {S.pName}: first season on tour, from the very bottom.</div>)}
      {riv && (<div style={{ fontSize: 13, fontWeight: 800, color: "#be123c", marginTop: 5 }}>Your rival {riv.emoji} {riv.name} has retired. A new grudge will find you soon.</div>)}
      <div style={{ display: "flex", gap: 8, overflowX: "auto", marginTop: 8, paddingBottom: 4 }}>
        {f.top.map(function (id) { var g = byId[id]; return g ? (<div key={id} style={{ flex: "0 0 230px" }}><FarewellNotice g={g} small /></div>) : null; })}
      </div>
      {f.lost > 0 && (<div style={{ fontSize: 12.5, color: C.redInk, fontWeight: 800, marginTop: 6 }}>You're a season older too: you lost {f.drops ? STATS.filter(function (s) { return f.drops[s.k]; }).map(function (s) { return s.label + " −" + f.drops[s.k]; }).join(", ") : f.lost + (f.lost === 1 ? " level" : " levels")}.</div>)}
    </div>
  );
}

/* Fresh blood: the season's newcomers with the highest potential (engine/rookies); tap one for her profile */
function FreshBlood(props) {
  var S = props.S, cls = (S.sNum || 1) < 2 ? [] : rookieClass(S);
  if (!cls.length) return null;
  return (
    <div style={card2({ padding: "12px" })}>
      <span style={Object.assign(cap2("#15803d"), { display: "block" })}>Fresh blood</span>
      <span style={Object.assign(title2(18), { display: "block" })}>{cls.length} newcomers on tour this season</span>
      <span style={{ display: "block", fontSize: 12.5, color: C.textSoft, fontWeight: 700, marginTop: 1 }}>The highest potential in the class:</span>
      {cls.slice(0, 3).map(function (r) {
        return (
          <button key={r.id} onClick={function () { props.onOpen(r.id); }} style={{ display: "flex", alignItems: "center", gap: 10, width: "100%", marginTop: 8, padding: 0, border: "none", background: "none", cursor: "pointer", textAlign: "left", fontFamily: BODY }}>
            <Face palette={paletteFor(r.id, r.rank)} size={38} />
            <span style={{ flex: 1, minWidth: 0 }}>
              <span style={{ display: "block", fontSize: 14, fontWeight: 900, color: C.text, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{r.emoji} {r.name}{r.loud ? " · 📣 outspoken" : ""}</span>
              <span style={{ display: "block", fontSize: 12.5, color: C.textSoft, fontWeight: 700 }}>#{r.rank} · talent {r.talent} · potential {r.pot}</span>
            </span>
            <span aria-hidden style={{ color: "#15803d", fontWeight: 900 }}>›</span>
          </button>
        );
      })}
    </div>
  );
}

function LastWeek(props) {
  var S = props.S, last = S.calIdx > 0 ? S.cal[S.calIdx - 1] : null, news = last && last.result && last.result.parallel ? last.result.parallel.filter(Boolean) : [];
  if (!news.length) return null;
  return (
    <div style={card({ padding: "12px" })}>
      <div style={title2(18)}>Last week's champions</div>
      <div style={{ marginTop: 6 }}>
        {news.map(function (pr, i) {
          var t = TIERS[pr.tier], who = pr.playerEvent ? "Your event · " + (last.result.pPts || 0).toLocaleString() + " pts" : pr.winner && pr.winner.name ? (pr.winner.emoji || "") + " " + sh(pr.winner.name) + " won" : "—";
          return (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 13.5, padding: "6px 0", borderTop: i ? "1px dashed " + C.line : "none" }}>
              <span aria-hidden style={{ width: 9, height: 9, borderRadius: "50%", background: t.col, flexShrink: 0 }} />
              <span style={{ fontWeight: 800, color: C.text, width: 108, flexShrink: 0 }}>{t.name}{pr.count > 1 ? " ×" + pr.count : ""}</span>
              <span style={{ color: pr.playerEvent ? C.goldInk : C.textSoft, fontWeight: 800, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{who}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default function TourTab(props) {
  var S = props.S;
  return (
    <div style={{ fontFamily: BODY, display: "flex", flexDirection: "column", gap: 12 }}>
      <Row onClick={props.onResults} icon="trophy" tint="#e0f2fe" title="Tour results" sub={S.hist && S.hist.wk && S.hist.wk.length ? "Every tournament's draw, week by week. Find any granny." : "Every draw is kept from your next tournament on"} />
      <LastWeek S={S} />
      <FreshBlood S={S} onOpen={props.onOpenRider} />
      <Farewells S={S} />
      {S.sNum < 2 && !S.calIdx && (<div style={{ fontSize: 13.5, color: C.textSoft, fontWeight: 700, padding: "4px 6px", lineHeight: 1.4 }}>Newcomers, champions and farewells show up here as the tour goes on.</div>)}
    </div>
  );
}
