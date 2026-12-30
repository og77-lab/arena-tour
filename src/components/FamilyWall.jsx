/* ═══ FamilyWall ═══ The grannies of your family who rode before you, framed on the wall (newest nearest you), each with
   her whole career on a plaque (CareerRecord) and her film to watch again. */

import { Rider, PLAYER_PALETTE, withKit, lookPalette } from "./Rider";
import { C, HEAD, button2, title2 } from "../ui/theme";
import { useState, useEffect } from "react";
import { careerNumbers, crownsOf, filmOf } from "../engine/family";
import { enterGala, leaveGala, hushGala, loadOpening } from "../music";
import RetireCeremony from "./RetireCeremony";
import CareerRecord from "./CareerRecord";
import Room from "./Room";

/* 0 = the granny who retired last, 1 = her mother… */
function relation(k) { return k === 0 ? "Granny" : k <= 3 ? "Great-" + Array(k).join("great-") + "granny" : "Great ×" + k + " granny"; }

function Frame(props) {
  var r = props.r;
  return (
    <div style={{ background: "#fff", borderRadius: 18, boxShadow: "0 1px 2px rgba(63,42,29,0.1), 0 6px 16px rgba(63,42,29,0.12)", overflow: "hidden" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 13, padding: "13px 13px 11px", background: "repeating-linear-gradient(90deg,#7c2d3c 0 20px,#702636 20px 40px)", color: "#fffbeb" }}>
        <div style={{ padding: 5, borderRadius: 8, background: "linear-gradient(135deg,#b45309,#fbbf24 40%,#92400e 70%,#fde68a)", boxShadow: "0 5px 12px rgba(20,6,2,0.5)", flexShrink: 0 }}>
          <div style={{ width: 116, height: 98, borderRadius: 4, background: "radial-gradient(circle at 50% 35%,#fffbeb,#fcd9a0 60%,#d99a52)", display: "flex", alignItems: "flex-end", justifyContent: "center", overflow: "hidden", filter: props.me ? "none" : "sepia(0.4)" }}>
            <Rider palette={withKit(props.me ? PLAYER_PALETTE : lookPalette(r.look), r.kit)} width={112} pose={props.me ? "idle" : "cheer"} />
          </div>
        </div>
        <div style={{ minWidth: 0 }}>
          <div style={{ fontSize: 13, fontWeight: 800, color: "#fcd9a0" }}>{props.title}</div>
          <div style={{ fontFamily: HEAD, fontWeight: 700, fontSize: 22, lineHeight: 1.1, overflowWrap: "anywhere" }}>{r.name}</div>
          <div style={{ fontSize: 13, fontWeight: 700, marginTop: 4 }}>{props.me ? "Season " + r.s0 + " to now" : "Seasons " + r.s0 + "–" + r.s1 + ", " + r.y + " on tour"}</div>
          {r.hof && (<div style={{ display: "inline-block", marginTop: 6, padding: "3px 9px", borderRadius: 8, background: "#fbbf24", color: "#1c1208", fontSize: 12.5, fontWeight: 900 }}>Hall of Fame</div>)}
        </div>
      </div>
      <div style={{ padding: "11px 13px 12px" }}><CareerRecord r={r} />{props.onFilm && (<button onClick={props.onFilm} style={button2("gold", { width: "100%", marginTop: 12 })}>▶ Watch her film</button>)}</div>
    </div>
  );
}

/* the passing of the torch once more, as it was: whoever took over from her, and the wall as it hung that day */
function Again(props) {
  var S = props.S, k = props.k, F = S.family, r = F[k], next = F[k + 1];
  useEffect(function () { enterGala(); hushGala(true); return leaveGala; }, []);
  return (<RetireCeremony z={1100} rec={r} film={filmOf(r, S)} family={F.slice(0, k)} S={S} name={r.name} heir={next ? next.name : S.pName} heirLook={(next ? next.look : S.player.look) || 0} look={r.look || 0} kit={r.kit}
    career={{ y: r.y, s0: r.s0, s1: r.s1, peak: r.peak, titles: r.titles || 0, gs: r.gsTitles || 0, mst: r.mst || 0, tt: r.tt || {}, hof: r.hof || null }} onDone={props.onDone} />);
}

export default function FamilyWall(props) {
  var _f = useState(null), film = _f[0], setFilm = _f[1];
  useEffect(function () { if ((props.S.family || []).length) loadOpening("torch"); }, []); /* ready before anyone asks for it */
  var S = props.S, fam = (S.family || []).slice().reverse();
  var peak = Math.min.apply(null, [(S.player.best || {}).rank || 1001].concat((S.player.rankHist || []).filter(function (x) { return x > 0; })));
  var me = Object.assign({ name: S.pName, s0: Math.max(1, S.sNum - (S.player.y || S.sNum) + 1), peak: peak, titles: (S.player.best || {}).titles || 0, kit: S.player.kit }, careerNumbers(S, peak));
  return (<>
    {film != null && (<Again S={S} k={film} onDone={function () { setFilm(null); }} />)}
    <Room label="The family wall" still={film != null} onClose={props.onClose}>
      <div style={{ padding: "14px 54px 0 6px" }}>
        <div style={title2(26)}>The family wall</div>
        <div style={{ fontSize: 14, fontWeight: 700, lineHeight: 1.4, color: C.textSoft, marginTop: 5 }}>{fam.length ? "Every granny of your family who rode this tour." : "You're the first granny of the family on this tour. From season 15 on tour, the gala lets you retire and pass the lance, and your portrait goes up here."}</div>
      </div>
      {fam.map(function (r, k) { return (<Frame key={k} r={Object.assign({}, r, { crowns: crownsOf(S, r.s0, r.s1) })} title={relation(k)} onFilm={function () { setFilm(fam.length - 1 - k); }} />); })}
      <Frame r={me} me title="Riding now" />
    </Room>
  </>);
}
