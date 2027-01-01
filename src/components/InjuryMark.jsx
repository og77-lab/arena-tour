/* ═══ InjuryMark ═══ The little sign beside a hurt rider's name, yours or a rival's: a plaster for a knock, a white cross on a red
   disc for a bad injury or one that has her laid up. With several, the worst one counts. Something taken for the pain makes it a knock
   for that tournament, so it's a plaster then, as on the rider herself (components/Hurts). Nothing when she's fit. */

import { injuryName, rideSev } from "../engine/fitness";
import Icon from "./Icons";

export function worstOf(inj) { return (inj || []).slice().sort(function (a, b) { return rideSev(b) - rideSev(a); })[0] || null; }

export default function InjuryMark(props) {
  var x = worstOf(props.inj); if (!x) return null;
  var bad = rideSev(x) >= 2, size = props.size || 17, say = (rideSev(x) === 3 ? "Laid up: " : "Injured: ") + injuryName(x).toLowerCase();
  return (<span role="img" aria-label={say} title={say} data-injury={bad ? "bad" : "knock"} style={Object.assign({ display: "inline-flex", flexShrink: 0, verticalAlign: "-0.14em" }, props.style || {})}><Icon name={bad ? "cross" : "plaster"} size={size} /></span>);
}

/* A name on one line with the sign after it: a long name gives way, the sign never does */
export function HurtName(props) {
  if (!worstOf(props.inj)) return props.children;
  return (<span style={{ display: "flex", alignItems: "center", gap: 5, minWidth: 0, justifyContent: props.align || "flex-start" }}><span style={{ minWidth: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{props.children}</span><InjuryMark inj={props.inj} size={props.size} /></span>);
}
