/* ═══ CareerCard ═══ Who she is after all these seasons, at the top of Career; a tap opens her full profile */

import { C, card2, title2, cap2, money, HEAD } from "../ui/theme";
import { Rider, PLAYER_PALETTE, withKit } from "./Rider";

export default function CareerCard(props) {
  var S = props.S, P = S.player, b = P.best || {}, y = P.y || S.sNum || 1;
  var peak = Math.min.apply(null, [b.rank || 1001, props.rank].concat((P.rankHist || []).filter(function (x) { return x > 0; })));
  return (
    <button onClick={props.onOpen} style={Object.assign(card2({ padding: 0, marginBottom: 10 }), { display: "block", width: "100%", textAlign: "left", cursor: "pointer", overflow: "hidden" })}>
      <span style={{ display: "flex", alignItems: "flex-end", gap: 12, padding: "12px 14px 0", background: "radial-gradient(circle at 24% 60%,#fff7d6,#fde68a 70%,#fbd34d)" }}>
        <span style={{ width: 128, flexShrink: 0 }}><Rider palette={withKit(PLAYER_PALETTE, P.kit)} width={128} pose="cheer" /></span>
        <span style={{ minWidth: 0, paddingBottom: 14 }}>
          <span style={Object.assign(title2(23), { display: "block" })}>{S.pName}</span>
          <span style={{ display: "block", fontSize: 13.5, fontWeight: 800, color: C.goldInk, marginTop: 3 }}>{y === 1 ? "First season on tour" : "Season " + y + " on tour"}</span>
          <span style={{ display: "block", fontSize: 13, fontWeight: 800, color: C.textSoft, marginTop: 6 }}>Full profile ›</span>
        </span>
      </span>
      <span style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", padding: "11px 6px 12px" }}>
        {[["now", "#" + props.rank], ["best", peak > 1000 ? "—" : "#" + peak], ["titles", (b.titles || 0).toLocaleString()], ["earned", money(P.earned != null ? P.earned : P.money)]].map(function (x) {
          return (<span key={x[0]} style={{ textAlign: "center" }}><span style={{ display: "block", fontFamily: HEAD, fontWeight: 600, fontSize: 20, color: C.text }}>{x[1]}</span><span style={cap2()}>{x[0]}</span></span>);
        })}
      </span>
      {props.mix && (<span style={{ display: "block", padding: "0 14px 12px", textAlign: "center", fontSize: 13, fontWeight: 800, color: C.goldInk }}>{props.mix}</span>)}
    </button>
  );
}
