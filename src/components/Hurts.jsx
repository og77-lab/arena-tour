/* ═══ Hurts ═══ What an injury looks like on a painted rider, in every pose. Hers are painted: a collar for a bad back, a bandaged
   knee or elbow, one picture per rider and pose (art/layers/hurt-*), traced along her own jaw, hem and sleeve and laid over her
   in the same box. His are drawn on the pictures' own 1250×1000 canvas, at the places in hurtSpots; a worse one gets a bigger
   dressing and pain stars. Laid up adds a head bandage and a thermometer for him. */

import * as React from "react";
import { SPOTS } from "./hurtSpots";
import { INJ_BY_ID, sevOf } from "../engine/fitness";

var INK = "#3f2a1d", CLOTH = "#fffaf0", FOLD = "#d6c7ad", K = { stroke: INK, strokeWidth: 7, strokeLinejoin: "round", strokeLinecap: "round" };

/* white on a red disc; red on white is the Red Cross's own emblem */
function Cross(p) { var s = p.s || 20; return (<g><circle r={s * 2.1} fill="#dc2626" /><path d={"M" + -s / 2 + " " + -s * 1.5 + "h" + s + "v" + s + "h" + s + "v" + s + "h" + -s + "v" + s + "h" + -s + "v" + -s + "h" + -s + "v" + -s + "h" + s + "z"} fill="#fff" /></g>); }
/* a strip of sticking plaster */
function Strip(p) { return (<g transform={"rotate(" + p.a + ")"}><rect x={-p.l / 2} y={-27} width={p.l} height={54} rx={27} fill="#f8cfa0" {...K} /><rect x={-34} y={-20} width={68} height={40} rx={8} fill="#fff3df" /></g>); }
function Knot(p) { return (<g transform={"rotate(" + (p.a || 0) + ")"}><path d="M0 0L-62 -38L-70 14ZM0 0L62 -38L70 14Z" fill={CLOTH} {...K} /><circle r="15" fill={CLOTH} {...K} /></g>); }
function Ouch() { return (<g fill="#fde047" stroke={INK} strokeWidth="6" strokeLinejoin="round">{[[-105, -60, 1.2, -12], [-38, -118, 0.9, 10]].map(function (s, i) { return (<path key={i} transform={"translate(" + s[0] + " " + s[1] + ") rotate(" + s[3] + ") scale(" + s[2] + ")"} d="M0 -38L10 -12L37 -11L16 6L23 33L0 18L-23 33L-16 6L-37 -11L-10 -12Z" />); })}</g>); }

var DRAW = {
  claw: function () { return (<g><path d="M-92 -44C-52 -82 18 -66 62 -30C106 -12 128 14 120 40C112 62 -72 64 -98 46C-118 22 -114 -20 -92 -44Z" fill={CLOTH} {...K} /><path d="M-58 -58L-36 52M-4 -58L24 54M50 -32L78 50" stroke={FOLD} strokeWidth="7" /><g transform="translate(-72 -52) scale(.72)"><Knot a={-16} /></g><g transform="translate(-2 2)"><Cross s={17} /></g></g>); },
  wing: function () { return (<g><path d="M-178 -78C-96 -28 24 -26 96 -66L104 -6C18 38 -106 34 -190 -14Z" fill={CLOTH} {...K} /><path d="M-176 -46C-96 2 20 4 98 -36" fill="none" stroke={FOLD} strokeWidth="6" /><g transform="translate(-46 0)"><Cross s={20} /></g></g>); },
  wishbone: function () { return (<g><Strip a={38} l={190} /><Strip a={-38} l={190} /></g>); }
};
/* which place each of his is dressed at, and how far from it */
var SPOT = { wing: [0, 0, 0], wishbone: [1, .005, .225], claw: [2, 0, 0] };
/* how the limb lies, in degrees, in the poses where it turns */
var TURN = { knocked: { claw: 8 }, cheer: { wing: 24 } };
/* her pictures; the knee keeps the id it had as a hamstring, for the careers already carrying one */
var WORN = { back: "back", hamstring: "knee", elbow: "elbow" };
export function wornFile(name, file, id) { return "/art/layers/hurt-" + WORN[id] + "-" + name + "-" + file + ".webp"; }
export function hasWorn(id) { return !!WORN[id]; }
/* the roosters whose dressings are painted too (a sample, one rooster so far; the others are still drawn here) */
var PAINTED = { floral: 1 };
export function roosterFiles(name, file, inj) {
  if (!PAINTED[name]) return [];
  var his = (inj || []).filter(function (x) { return INJ_BY_ID[x.id] && INJ_BY_ID[x.id].side === "r"; }), out = his.some(function (x) { return sevOf(x) === 3 && !x.j; });
  return his.map(function (x) { return x.id; }).concat(out ? ["head"] : []).map(function (k) { return "/art/layers/hurt-" + k + "-" + name + "-" + file + ".webp"; });
}

/* props: art (the picture), name and file (her picture's own names), pose, side ("g" | "r"), under (his: what goes below the saddle), inj (the injuries) */
export default function Hurts(props) {
  var pose = props.pose || "idle", list = (props.inj || []).filter(function (x) { return INJ_BY_ID[x.id] && INJ_BY_ID[x.id].side === props.side; });
  if (!list.length) return null;
  var out = list.some(function (x) { return sevOf(x) === 3 && !x.j; });
  var box = { position: "absolute", left: 0, top: 0, width: "100%", height: "100%", maxWidth: "none", display: "block", overflow: "visible", pointerEvents: "none", userSelect: "none" };
  if (props.side === "g") return (<React.Fragment>{list.map(function (x) { return (<img key={x.id} data-hurts="g" src={wornFile(props.name, props.file, x.id)} alt="" draggable={false} style={box} />); })}</React.Fragment>);
  /* painted: the strapping round his body goes under the saddle, the rest over everything */
  if (PAINTED[props.name]) return (<React.Fragment>{roosterFiles(props.name, props.file, props.inj).filter(function (f) { return (f.indexOf("hurt-wing-") > 0) === !!props.under; }).map(function (f) { return (<img key={f} data-hurts="r" src={f} alt="" draggable={false} style={box} />); })}</React.Fragment>);
  if (props.under) return null;
  var sp = (SPOTS[props.art] || {})[pose], at = sp && [0, 1, 2].map(function (i) { return [sp[i * 2] * 1.25, sp[i * 2 + 1]]; });
  if (!at) return null;
  function bad(x) { return sevOf(x) >= 2 && !x.j; }
  function where(x) { var q = SPOT[x.id], o = at[q[0]]; return "translate(" + (o[0] + q[1] * 1250) + " " + (o[1] + q[2] * 1000) + ") scale(" + (bad(x) ? 1.18 : 1) + ")"; }
  return (<svg aria-hidden data-hurts="r" viewBox="0 0 1250 1000" style={box}>
    {list.map(function (x) { return (<g key={x.id} transform={where(x)}><g transform={"rotate(" + ((TURN[pose] || {})[x.id] || 0) + ")"}>{DRAW[x.id]()}</g>{bad(x) && <Ouch />}</g>); })}
    {out && (<g transform={"translate(" + at[1][0] + " " + at[1][1] + ")"}>
      <path d="M-62 -72C-22 -50 26 -48 58 -62L62 -22C24 -6 -28 -8 -72 -32Z" fill={CLOTH} {...K} /><path d="M-64 -52C-22 -30 26 -28 60 -42" fill="none" stroke={FOLD} strokeWidth="6" /><g transform="translate(-66 -52) scale(.6)"><Knot a={-62} /></g>
      <g transform="translate(74 34) rotate(20)"><rect x="-8" y="-12" width="138" height="24" rx="12" fill="#f8fafc" {...K} /><rect x="2" y="-4" width="74" height="8" rx="4" fill="#ef4444" /></g></g>)}
  </svg>);
}
