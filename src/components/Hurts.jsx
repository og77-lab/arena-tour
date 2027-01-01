/* ═══ Hurts ═══ What an injury looks like on a painted rider, in every pose: a bandaged elbow or leg, a
   collar for a bad back, a bandaged foot. Hers are cut to her own outline, and the bandages are her own picture bleached,
   so they're on her and not laid over her. A worse one gets a bigger dressing and pain stars; laid up adds an ice bag on her head, or a
   head bandage and a thermometer for him. Drawn on the pictures' own 1250×1000 canvas, at the places in hurtSpots. */

import React, { useId } from "react";
import { SPOTS, TOP, NECK } from "./hurtSpots";
import { INJ_BY_ID, sevOf } from "../engine/fitness";

var INK = "#3f2a1d", CLOTH = "#fffaf0", FOLD = "#d6c7ad", K = { stroke: INK, strokeWidth: 7, strokeLinejoin: "round", strokeLinecap: "round" };

function Cross(p) { var s = p.s || 20; return (<path d={"M" + -s / 2 + " " + -s * 1.5 + "h" + s + "v" + s + "h" + s + "v" + s + "h" + -s + "v" + s + "h" + -s + "v" + -s + "h" + -s + "v" + -s + "h" + s + "z"} fill="#dc2626" />); }
/* a bandage wound round her, w across the limb and h along it, in n turns that bow with the body. Only its edges and turns
   are drawn: the cloth is her own picture bleached (see "cloth" below), so every fold, button and outline shows through it */
function band(p) {
  var t = p.h / p.n, L = -p.w / 2, R = p.w / 2, b = p.bow;
  return Array.from({ length: p.n + 1 }, function (_, i) { var y = -p.h / 2 + t * i, a = i && i < p.n ? (i % 2 ? 9 : -5) : 0; return [L, y + a, 0, y + b * 2, R, y - a]; });
}
function bandPath(p) { var e = band(p), a = e[0], z = e[p.n]; return "M" + a[0] + " " + a[1] + "Q" + a[2] + " " + a[3] + " " + a[4] + " " + a[5] + "Q" + (a[4] + 2 * p.end) + " " + (a[5] + z[5]) / 2 + " " + z[4] + " " + z[5] + "Q" + z[2] + " " + z[3] + " " + z[0] + " " + z[1] + "Z"; }
function Turns(p) { var e = band(p), a = e[0], z = e[p.n]; return (<g fill="none" strokeLinecap="round">
  <path d={"M" + a[4] + " " + a[5] + "Q" + (a[4] + 2 * p.end) + " " + (a[5] + z[5]) / 2 + " " + z[4] + " " + z[5]} stroke={INK} strokeWidth="5" opacity=".8" />
  {e.map(function (e, i) { var edge = i === 0 || i === p.n; return (<path key={i} d={"M" + e[0] + " " + e[1] + "Q" + e[2] + " " + e[3] + " " + e[4] + " " + e[5]} stroke={edge ? INK : "#8a7350"} strokeWidth={edge ? 6 : 5} opacity={edge ? 0.9 : 0.75} />); })}
  <g transform={"translate(" + (p.cx || 0) + " " + p.bow + ")"}><Cross s={p.cross} /></g></g>); }
/* x and y shift it along and off the limb; end is how far its near end rounds out */
/* the collar for a bad back: on her neck, over whatever she wears there, where the lance never crosses it */
var COLLAR = "M-84 -40Q0 2 84 -26Q94 6 82 36Q0 66 -84 24Q-94 -8 -84 -40Z";
function Collar() { return (<g strokeLinecap="round" strokeLinejoin="round"><path d={COLLAR} fill="#fbf3e2" stroke={INK} strokeWidth="8" /><path d="M-82 2Q0 42 84 13L82 36Q0 66 -84 24Z" fill="#dccbaa" /><path d="M-82 2Q0 42 84 13" fill="none" stroke="#a8926d" strokeWidth="5" /><g transform="translate(6 9)"><Cross s={12} /></g><path d={COLLAR} fill="none" stroke={INK} strokeWidth="8" /></g>); }
var BAND = { elbow: { w: 124, h: 80, n: 3, bow: 10, end: 6, cross: 13 }, hamstring: { w: 84, h: 108, n: 5, bow: 8, end: 5, cross: 11, x: -9 } };
/* a strip of sticking plaster */
function Strip(p) { return (<g transform={"rotate(" + p.a + ")"}><rect x={-p.l / 2} y={-27} width={p.l} height={54} rx={27} fill="#f8cfa0" {...K} /><rect x={-34} y={-20} width={68} height={40} rx={8} fill="#fff3df" /></g>); }
function Knot(p) { return (<g transform={"rotate(" + (p.a || 0) + ")"}><path d="M0 0L-62 -38L-70 14ZM0 0L62 -38L70 14Z" fill={CLOTH} {...K} /><circle r="15" fill={CLOTH} {...K} /></g>); }
function Ouch() { return (<g fill="#fde047" stroke={INK} strokeWidth="6" strokeLinejoin="round">{[[-105, -60, 1.2, -12], [-38, -118, 0.9, 10]].map(function (s, i) { return (<path key={i} transform={"translate(" + s[0] + " " + s[1] + ") rotate(" + s[3] + ") scale(" + s[2] + ")"} d="M0 -38L10 -12L37 -11L16 6L23 33L0 18L-23 33L-16 6L-37 -11L-10 -12Z" />); })}</g>); }

var DRAW = {
  claw: function () { return (<g><path d="M-92 -44C-52 -82 18 -66 62 -30C106 -12 128 14 120 40C112 62 -72 64 -98 46C-118 22 -114 -20 -92 -44Z" fill={CLOTH} {...K} /><path d="M-58 -58L-36 52M-4 -58L24 54M50 -32L78 50" stroke={FOLD} strokeWidth="7" /><g transform="translate(-72 -52) scale(.72)"><Knot a={-16} /></g><g transform="translate(-2 2)"><Cross s={17} /></g></g>); },
  wing: function () { return (<g><path d="M-178 -78C-96 -28 24 -26 96 -66L104 -6C18 38 -106 34 -190 -14Z" fill={CLOTH} {...K} /><path d="M-176 -46C-96 2 20 4 98 -36" fill="none" stroke={FOLD} strokeWidth="6" /><g transform="translate(-46 0)"><Cross s={20} /></g></g>); },
  wishbone: function () { return (<g><Strip a={38} l={190} /><Strip a={-38} l={190} /></g>); }
};
/* which place each one is dressed at, and how far from it */
var POSES = ["idle", "charge", "deflect", "knocked", "fallen", "cheer"];
var SPOT = { elbow: [0, 0, 0], hamstring: [2, 0, 0], wing: [3, 0, 0], wishbone: [4, .005, .225], claw: [5, 0, 0] };
/* and a nudge in some poses: the elbow clear of the lance */
var NUDGE = { charge: { elbow: [0, -.03] } };
/* how the limb lies in each pose, in degrees; a granny who lands on her front has her legs the other way */
var TURN = {
  idle: { elbow: 24, back: 20, hamstring: 24 }, charge: { elbow: 20, back: 30, hamstring: 32 }, deflect: { elbow: 20, back: 14, hamstring: 16 },
  knocked: { elbow: -20, back: 10, hamstring: -50, claw: 8 }, fallen: { elbow: 10, back: 12, hamstring: -64 }, cheer: { elbow: 20, back: 18, hamstring: 20, wing: 24 }
};
var PRONE = { "rival-feather": -38, "rival-shawl": 86, "rival-duchess": -62 };

/* props: art (the picture), pose, side ("g" | "r"), cut (her own picture, to cut the dressings to), inj (the injuries), head (her crown, as shares, for the ice bag) */
export default function Hurts(props) {
  var cloth = "cloth" + useId().replace(/[^a-zA-Z0-9]/g, "");
  var pose = props.pose || "idle", sp = (SPOTS[props.art] || {})[pose], at = sp && [0, 1, 2, 3, 4, 5].map(function (i) { return [sp[i * 2] / 1000, sp[i * 2 + 1] / 1000]; }), list = (props.inj || []).filter(function (x) { return INJ_BY_ID[x.id] && INJ_BY_ID[x.id].side === props.side; });
  if (!at || !list.length) return null;
  var out = list.some(function (x) { return sevOf(x) === 3 && !x.j; }), eye = at[4], top = pose === "idle" && TOP[props.art], hd = top ? [top[0] / 1000, top[1] / 1000] : props.head;
  var box = { position: "absolute", left: 0, top: 0, width: "100%", height: "100%", overflow: "visible", pointerEvents: "none" };
  function bad(x) { return sevOf(x) >= 2 && !x.j; }
  function where(x) {
    var q = SPOT[x.id], d = (NUDGE[pose] || {})[x.id] || [0, 0], n = NECK[props.art], k = POSES.indexOf(pose) * 2, o = x.id === "back" ? [n[k] / 1000, n[k + 1] / 1000] : [at[q[0]][0] + q[1] + d[0], at[q[0]][1] + q[2] + d[1]];
    return "translate(" + o[0] * 1250 + " " + o[1] * 1000 + ") scale(" + (bad(x) && x.id !== "back" ? 1.18 : 1) + ")";
  }
  function turned(x) { return " rotate(" + (pose === "fallen" && x.id === "hamstring" && PRONE[props.art] || TURN[pose][x.id] || 0) + ") translate(" + (BAND[x.id] && BAND[x.id].x || 0) + " " + (BAND[x.id] && BAND[x.id].y || 0) + ")"; }
  var cut = props.cut && "url(" + props.cut + ") 0 0 / 100% 100% no-repeat";
  return (<React.Fragment>
    {cut && (<svg aria-hidden data-hurts={props.side} viewBox="0 0 1250 1000" style={Object.assign({}, box, { overflow: "hidden", mask: cut, WebkitMask: cut })}>
      <defs>
        {/* grey, then lifted to cream: her ink stays dark, her colours turn to shaded cloth */}
        <filter id={cloth} x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB"><feColorMatrix type="saturate" values="0" /><feComponentTransfer><feFuncR type="table" tableValues=".2 .74 .9 .95 .97 .99 1 1 1" /><feFuncG type="table" tableValues=".14 .68 .85 .91 .94 .96 .98 .99 1" /><feFuncB type="table" tableValues=".09 .56 .74 .81 .86 .9 .93 .95 .97" /></feComponentTransfer></filter>
        {list.map(function (x) { return (<clipPath key={x.id} id={cloth + x.id}><path transform={where(x) + turned(x)} d={BAND[x.id] ? bandPath(BAND[x.id]) : COLLAR} /></clipPath>); })}
      </defs>
      {list.map(function (x) { return (<g key={x.id}><g clipPath={"url(#" + cloth + x.id + ")"}>{BAND[x.id] && <image href={props.cut} width="1250" height="1000" preserveAspectRatio="none" filter={"url(#" + cloth + ")"} />}</g><g transform={where(x) + turned(x)}>{BAND[x.id] ? <Turns {...BAND[x.id]} /> : <Collar />}</g></g>); })}
    </svg>)}
    <svg aria-hidden data-hurts={cut ? undefined : props.side} viewBox="0 0 1250 1000" style={box}>
      {list.map(function (x) { return (<g key={x.id} transform={where(x)}>
        {!cut && <g transform={turned(x)}>{DRAW[x.id]()}</g>}
        {bad(x) && (x.id === "back" ? <g transform="translate(-62 96)"><Ouch /></g> : <Ouch />)}
      </g>); })}
      {out && props.side === "g" && hd && (<g transform={"translate(" + hd[0] * 1250 + " " + (hd[1] * 1000 + 22) + ") rotate(-8)"}>
        <path d="M-104 30C-120 -22 -62 -58 -24 -62L24 -62C62 -58 120 -22 104 30C70 52 -70 52 -104 30Z" fill="#7dd3fc" {...K} /><rect x="-30" y="-92" width="60" height="36" rx="9" fill="#f8fafc" {...K} /><path d="M-68 4C-56 -18 -38 -28 -20 -32" fill="none" stroke="#e0f2fe" strokeWidth="11" strokeLinecap="round" /></g>)}
      {out && props.side === "r" && (<g transform={"translate(" + eye[0] * 1250 + " " + eye[1] * 1000 + ")"}>
        <path d="M-62 -72C-22 -50 26 -48 58 -62L62 -22C24 -6 -28 -8 -72 -32Z" fill={CLOTH} {...K} /><path d="M-64 -52C-22 -30 26 -28 60 -42" fill="none" stroke={FOLD} strokeWidth="6" /><g transform="translate(-66 -52) scale(.6)"><Knot a={-62} /></g>
        <g transform="translate(74 34) rotate(20)"><rect x="-8" y="-12" width="138" height="24" rx="12" fill="#f8fafc" {...K} /><rect x="2" y="-4" width="74" height="8" rx="4" fill="#ef4444" /></g></g>)}
    </svg>
  </React.Fragment>);
}
