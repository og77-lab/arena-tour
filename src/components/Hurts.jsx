/* ═══ Hurts ═══ What an injury looks like on a painted rider, in every pose: a bandaged elbow, leg or
   waist, a bandaged foot. Hers are cut to her own outline, so they go round her instead of sitting on top. A worse one gets a bigger dressing and pain stars; laid up adds an ice bag on her head, or a
   head bandage and a thermometer for him. Drawn on the pictures' own 1250×1000 canvas, at the places in hurtSpots. */

import React, { useId } from "react";
import { SPOTS, TOP } from "./hurtSpots";
import { INJ_BY_ID, sevOf } from "../engine/fitness";

var INK = "#3f2a1d", CLOTH = "#fffaf0", FOLD = "#d6c7ad", K = { stroke: INK, strokeWidth: 7, strokeLinejoin: "round", strokeLinecap: "round" };

function Cross(p) { var s = p.s || 20; return (<path d={"M" + -s / 2 + " " + -s * 1.5 + "h" + s + "v" + s + "h" + s + "v" + s + "h" + -s + "v" + s + "h" + -s + "v" + -s + "h" + -s + "v" + -s + "h" + s + "z"} fill="#dc2626" />); }
/* a bandage wound round her: w across the limb (wider than it, her outline cuts it), h along it, in n turns that bow with
   the body and overlap, darker at the edges where they go round the back */
function Wrap(p) {
  var w = p.w, h = p.h, n = p.n, t = h / n, L = -w / 2, R = w / 2, bow = p.bow == null ? 20 : p.bow, sl = p.slant == null ? 9 : p.slant;
  return (<g>
    {Array.from({ length: n }, function (_, k) { var i = n - 1 - k, y = -h / 2 + t * i, a = sl * (i % 2 ? 1 : 0.4); return (
      <path key={i} d={"M" + L + " " + (y + a) + "Q0 " + (y + bow) + " " + R + " " + (y - a) + "L" + (R - 2) + " " + (y + t + 7 - a) + "Q0 " + (y + t + 7 + bow) + " " + (L + 2) + " " + (y + t + 7 + a) + "Z"} fill={"url(#" + p.cloth + ")"} stroke="#7c6444" strokeWidth="5" strokeLinejoin="round" />); })}
    <g transform={"translate(" + (p.cx || 0) + " " + bow * 0.6 + ")"}><Cross s={p.cross} /></g>
  </g>);
}
/* its loose ends, tied where the bandage finishes */
function Tie(p) { return (<g transform={"translate(" + p.x + " " + p.y + ") rotate(" + p.a + ") scale(" + (p.s || 1) + ")"}><path d="M0 0C-30 -26 -56 -22 -74 -34L-80 -10C-54 -4 -30 6 0 6ZM0 0C-22 10 -38 30 -60 36L-46 54C-24 44 -6 26 4 8Z" fill={CLOTH} stroke="#7c6444" strokeWidth="6" strokeLinejoin="round" /><circle r="13" fill={CLOTH} stroke="#7c6444" strokeWidth="6" /></g>); }
/* a strip of sticking plaster */
function Strip(p) { return (<g transform={"rotate(" + p.a + ")"}><rect x={-p.l / 2} y={-27} width={p.l} height={54} rx={27} fill="#f8cfa0" {...K} /><rect x={-34} y={-20} width={68} height={40} rx={8} fill="#fff3df" /></g>); }
function Knot(p) { return (<g transform={"rotate(" + (p.a || 0) + ")"}><path d="M0 0L-62 -38L-70 14ZM0 0L62 -38L70 14Z" fill={CLOTH} {...K} /><circle r="15" fill={CLOTH} {...K} /></g>); }
function Ouch() { return (<g fill="#fde047" stroke={INK} strokeWidth="6" strokeLinejoin="round">{[[-105, -60, 1.2, -12], [-38, -118, 0.9, 10]].map(function (s, i) { return (<path key={i} transform={"translate(" + s[0] + " " + s[1] + ") rotate(" + s[3] + ") scale(" + s[2] + ")"} d="M0 -38L10 -12L37 -11L16 6L23 33L0 18L-23 33L-16 6L-37 -11L-10 -12Z" />); })}</g>); }

var DRAW = {
  elbow: function (c) { return (<Wrap cloth={c} w={130} h={84} n={3} cross={13} />); },
  back: function (c) { return (<Wrap cloth={c} w={210} h={78} n={3} bow={16} cross={17} cx={-22} />); },
  hamstring: function (c) { return (<Wrap cloth={c} w={92} h={122} n={5} bow={14} cross={12} />); },
  claw: function () { return (<g><path d="M-92 -44C-52 -82 18 -66 62 -30C106 -12 128 14 120 40C112 62 -72 64 -98 46C-118 22 -114 -20 -92 -44Z" fill={CLOTH} {...K} /><path d="M-58 -58L-36 52M-4 -58L24 54M50 -32L78 50" stroke={FOLD} strokeWidth="7" /><g transform="translate(-72 -52) scale(.72)"><Knot a={-16} /></g><g transform="translate(-2 2)"><Cross s={17} /></g></g>); },
  wing: function () { return (<g><path d="M-178 -78C-96 -28 24 -26 96 -66L104 -6C18 38 -106 34 -190 -14Z" fill={CLOTH} {...K} /><path d="M-176 -46C-96 2 20 4 98 -36" fill="none" stroke={FOLD} strokeWidth="6" /><g transform="translate(-46 0)"><Cross s={20} /></g></g>); },
  wishbone: function () { return (<g><Strip a={38} l={190} /><Strip a={-38} l={190} /></g>); }
};
/* the knots, drawn outside her outline */
var TIED = { back: [-76, 6, 0, .9], hamstring: [-40, -38, 10, .8] };
/* which place each one is dressed at, and how far from it */
var SPOT = { elbow: [0, 0, 0], back: [1, .07, .05], hamstring: [2, 0, 0], wing: [3, 0, 0], wishbone: [4, .005, .225], claw: [5, 0, 0] };
/* and a nudge in some poses: the elbow clear of the lance, the belt to her waist when she's thrown back or flat out */
var NUDGE = { charge: { elbow: [0, -.03], back: [.005, .035] }, deflect: { back: [.01, .02] }, knocked: { back: [-.01, -.055] }, fallen: { back: [-.04, -.12] } };
/* riders built differently: where the belt goes on them, as shares of the canvas */
var WAIST = {
  "rival-bingo": { idle: [.41, .40], deflect: [.455, .42], fallen: [.32, .72] }, "rival-colander": { fallen: [.325, .69] },
  "rival-duchess": { fallen: [.235, .71] }, "rival-feather": { fallen: [.3, .64] }, "rival-rose": { fallen: [.295, .7] }
};
/* how the limb lies in each pose, in degrees; a granny who lands on her front has her legs the other way */
var TURN = {
  idle: { elbow: 24, back: 14, hamstring: 24 }, charge: { elbow: 20, back: 34, hamstring: 32 }, deflect: { elbow: 20, back: 4, hamstring: 16 },
  knocked: { elbow: -20, back: -30, hamstring: -50, claw: 8 }, fallen: { elbow: 10, back: -68, hamstring: -64 }, cheer: { elbow: 20, back: 8, hamstring: 20, wing: 24 }
};
var PRONE = { "rival-feather": -38, "rival-shawl": 86, "rival-duchess": -62 };

/* props: art (the picture), pose, side ("g" | "r"), cut (her own picture, to cut the dressings to), inj (the injuries), head (her crown, as shares, for the ice bag) */
export default function Hurts(props) {
  var cloth = "cloth" + useId().replace(/[^a-zA-Z0-9]/g, "");
  var pose = props.pose || "idle", sp = (SPOTS[props.art] || {})[pose], at = sp && [0, 1, 2, 3, 4, 5].map(function (i) { return [sp[i * 2] / 1000, sp[i * 2 + 1] / 1000]; }), list = (props.inj || []).filter(function (x) { return INJ_BY_ID[x.id] && INJ_BY_ID[x.id].side === props.side; });
  if (!at || !list.length) return null;
  var out = list.some(function (x) { return sevOf(x) === 3 && !x.j; }), eye = at[4], top = pose === "idle" && TOP[props.art], hd = top ? [top[0] / 1000, top[1] / 1000] : props.head;
  var box = { position: "absolute", left: 0, top: 0, width: "100%", height: "100%", overflow: "visible", pointerEvents: "none" };
  function at2(x, what) { var q = SPOT[x.id], T = pose !== "knocked" && pose !== "fallen" && TIED[x.id], d = (NUDGE[pose] || {})[x.id] || [0, 0], o = x.id === "back" && (WAIST[props.art] || {})[pose] || [at[q[0]][0] + q[1] + d[0], at[q[0]][1] + q[2] + d[1]], bad = sevOf(x) >= 2 && !x.j, turn = pose === "fallen" && x.id === "hamstring" && PRONE[props.art] || TURN[pose][x.id] || 0; return (
    <g key={x.id} transform={"translate(" + o[0] * 1250 + " " + o[1] * 1000 + ") scale(" + (bad ? 1.18 : 1) + ")"}>{what === "ouch" ? <React.Fragment>{T && <g transform={"rotate(" + turn + ")"}><Tie x={T[0]} y={T[1]} a={T[2]} s={T[3]} /></g>}{bad && (pose === "fallen" && x.id === "back" ? <g transform="translate(120 -10)"><Ouch /></g> : <Ouch />)}</React.Fragment> : <g transform={"rotate(" + turn + ")"}>{DRAW[x.id](cloth)}</g>}</g>); }
  var cut = props.cut && "url(" + props.cut + ") 0 0 / 100% 100% no-repeat";
  return (<React.Fragment>
    {cut && (<span aria-hidden style={Object.assign({}, box, { filter: "drop-shadow(0 0 0.7px " + INK + ") drop-shadow(0 0 0.5px " + INK + ")" })}><svg data-hurts={props.side} viewBox="0 0 1250 1000" style={Object.assign({}, box, { overflow: "hidden", mask: cut, WebkitMask: cut })}><defs><linearGradient id={cloth}><stop offset="0" stopColor="#cdb995" /><stop offset=".3" stopColor={CLOTH} /><stop offset=".66" stopColor={CLOTH} /><stop offset="1" stopColor="#c6b18b" /></linearGradient></defs>{list.map(function (x) { return at2(x); })}</svg></span>)}
    <svg aria-hidden data-hurts={cut ? undefined : props.side} viewBox="0 0 1250 1000" style={box}>
      {!cut && list.map(function (x) { return at2(x); })}{list.map(function (x) { return at2(x, "ouch"); })}
      {out && props.side === "g" && hd && (<g transform={"translate(" + hd[0] * 1250 + " " + (hd[1] * 1000 + 22) + ") rotate(-8)"}>
        <path d="M-104 30C-120 -22 -62 -58 -24 -62L24 -62C62 -58 120 -22 104 30C70 52 -70 52 -104 30Z" fill="#7dd3fc" {...K} /><rect x="-30" y="-92" width="60" height="36" rx="9" fill="#f8fafc" {...K} /><path d="M-68 4C-56 -18 -38 -28 -20 -32" fill="none" stroke="#e0f2fe" strokeWidth="11" strokeLinecap="round" /></g>)}
      {out && props.side === "r" && (<g transform={"translate(" + eye[0] * 1250 + " " + eye[1] * 1000 + ")"}>
        <path d="M-62 -72C-22 -50 26 -48 58 -62L62 -22C24 -6 -28 -8 -72 -32Z" fill={CLOTH} {...K} /><path d="M-64 -52C-22 -30 26 -28 60 -42" fill="none" stroke={FOLD} strokeWidth="6" /><g transform="translate(-66 -52) scale(.6)"><Knot a={-62} /></g>
        <g transform="translate(74 34) rotate(20)"><rect x="-8" y="-12" width="138" height="24" rx="12" fill="#f8fafc" {...K} /><rect x="2" y="-4" width="74" height="8" rx="4" fill="#ef4444" /></g></g>)}
    </svg>
  </React.Fragment>);
}
