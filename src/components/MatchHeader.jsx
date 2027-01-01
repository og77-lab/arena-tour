/* ═══ MatchHeader ═══ Where am I? One slim strip over the match: the event, the round, how fresh you are and how far
   through the draw. Nothing to tap: the draw, her report and the rules are in the riders' tent (TourneyRoom). */

import { C, card2, title2, cap2 } from "../ui/theme";
import { FitnessMini } from "./Fitness";
import InjuryMark from "./InjuryMark";

export default function MatchHeader(props) {
  var rounds = props.rounds || [];
  return (
    <div style={card2({ padding: "9px 13px 10px", marginBottom: 6, borderRadius: 16, textAlign: "left" })}>
      <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", gap: 10 }}>
        <span style={Object.assign(title2(17), { minWidth: 0, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" })}>{props.tierName}</span>
        {props.fit && (<span style={{ fontSize: 13, flexShrink: 0 }}><FitnessMini fit={props.fit} /><InjuryMark inj={props.inj} size={16} style={{ marginLeft: 6 }} /></span>)}
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 10, marginTop: 5 }}>
        <span style={Object.assign(cap2(C.textSoft), { fontSize: 13, whiteSpace: "nowrap" })}>{props.roundLabel} · best of {props.bestOf}</span>
        <span aria-hidden style={{ flex: 1, display: "flex", gap: 3 }}>
          {rounds.map(function (r, i) { return (<span key={r} style={{ flex: 1, height: 6, borderRadius: 3, background: i < props.roundIdx ? C.gold : i === props.roundIdx ? C.night : "#efe3c4" }} />); })}
        </span>
      </div>
    </div>
  );
}
