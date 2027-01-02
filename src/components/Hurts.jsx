/* ═══ Hurts ═══ What an injury looks like on a painted rider, in every pose. Hers: a collar for a bad back, a bandaged knee or
   elbow. His: a bandaged foot, a strapped wing, crossed plasters on the chest; laid up adds a head bandage and a thermometer.
   One picture per rider and pose (art/layers/hurt-*), traced on the drawing and laid over it in the same box. How bad it is
   shows by the sign beside the name (InjuryMark). */

import * as React from "react";
import { INJ_BY_ID, sevOf } from "../engine/fitness";

/* her pictures; the knee keeps the id it had as a hamstring, for the careers already carrying one */
var WORN = { back: "back", hamstring: "knee", elbow: "elbow" };
export function wornFile(name, file, id) { return "/art/layers/hurt-" + WORN[id] + "-" + name + "-" + file + ".webp"; }
export function hasWorn(id) { return !!WORN[id]; }
/* his: the foot, the strapped wing, the plasters on his chest; laid up adds the bandaged head and the thermometer */
export function roosterFiles(name, file, inj) {
  var his = (inj || []).filter(function (x) { return INJ_BY_ID[x.id] && INJ_BY_ID[x.id].side === "r"; }), out = his.some(function (x) { return sevOf(x) === 3 && !x.j; });
  return his.map(function (x) { return x.id; }).concat(out ? ["head"] : []).map(function (k) { return "/art/layers/hurt-" + k + "-" + name + "-" + file + ".webp"; });
}

/* props: name and file (the picture's own names), side ("g" | "r"), under (his: what goes below the saddle), foot (his: "only" the foot, for legs that run; "skip" it), inj (the injuries) */
export default function Hurts(props) {
  var list = (props.inj || []).filter(function (x) { return INJ_BY_ID[x.id] && INJ_BY_ID[x.id].side === props.side; });
  if (!list.length) return null;
  var box = { position: "absolute", left: 0, top: 0, width: "100%", height: "100%", maxWidth: "none", display: "block", overflow: "visible", pointerEvents: "none", userSelect: "none" };
  if (props.side === "g") return (<React.Fragment>{list.map(function (x) { return (<img key={x.id} data-hurts="g" src={wornFile(props.name, props.file, x.id)} alt="" draggable={false} style={box} />); })}</React.Fragment>);
  /* the strapping round his body goes under the saddle, the rest over everything */
  return (<React.Fragment>{roosterFiles(props.name, props.file, props.inj).filter(function (f) { var foot = f.indexOf("hurt-claw-") > 0; return props.foot === "only" ? foot : !(props.foot === "skip" && foot); }).filter(function (f) { return (f.indexOf("hurt-wing-") > 0) === !!props.under; }).map(function (f) { return (<img key={f} data-hurts="r" src={f} alt="" draggable={false} style={box} />); })}</React.Fragment>);
}
