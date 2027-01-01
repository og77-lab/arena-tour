/* ═══ Hurts ═══ What an injury looks like on a painted rider, in every pose: a wrapped elbow, a hot-water bottle on a bad
   back, a bandaged foot. A worse one gets a bigger dressing and pain stars; laid up adds an ice bag on her head, or a
   head bandage and a thermometer for him. Drawn on the pictures' own 1250×1000 canvas, at the places in hurtSpots. */

import { SPOTS, TOP } from "./hurtSpots";
import { INJ_BY_ID, sevOf } from "../engine/fitness";

var INK = "#3f2a1d", CLOTH = "#fffaf0", FOLD = "#d6c7ad", K = { stroke: INK, strokeWidth: 7, strokeLinejoin: "round", strokeLinecap: "round" };

function Cross(p) { var s = p.s || 20; return (<path d={"M" + -s / 2 + " " + -s * 1.5 + "h" + s + "v" + s + "h" + s + "v" + s + "h" + -s + "v" + s + "h" + -s + "v" + -s + "h" + -s + "v" + -s + "h" + s + "z"} fill="#dc2626" />); }
/* a bandage wound round a limb: w across it, h along it */
function Wrap(p) { var w = p.w, h = p.h, n = [0.28, 0.5, 0.72]; return (<g><rect x={-w / 2} y={-h / 2} width={w} height={h} rx={26} fill={CLOTH} {...K} />{n.map(function (k) { return (<path key={k} d={"M" + (-w / 2 + 6) + " " + (-h / 2 + h * k + 9) + "L" + (w / 2 - 6) + " " + (-h / 2 + h * k - 9)} stroke={FOLD} strokeWidth="6" />); })}<Cross s={p.cross || 17} /></g>); }
/* a strip of sticking plaster */
function Strip(p) { return (<g transform={"rotate(" + p.a + ")"}><rect x={-p.l / 2} y={-27} width={p.l} height={54} rx={27} fill="#f8cfa0" {...K} /><rect x={-34} y={-20} width={68} height={40} rx={8} fill="#fff3df" /></g>); }
function Knot(p) { return (<g transform={"rotate(" + (p.a || 0) + ")"}><path d="M0 0L-62 -38L-70 14ZM0 0L62 -38L70 14Z" fill={CLOTH} {...K} /><circle r="15" fill={CLOTH} {...K} /></g>); }
function Ouch() { return (<g fill="#fde047" stroke={INK} strokeWidth="6" strokeLinejoin="round">{[[-105, -60, 1.2, -12], [-38, -118, 0.9, 10]].map(function (s, i) { return (<path key={i} transform={"translate(" + s[0] + " " + s[1] + ") rotate(" + s[3] + ") scale(" + s[2] + ")"} d="M0 -38L10 -12L37 -11L16 6L23 33L0 18L-23 33L-16 6L-37 -11L-10 -12Z" />); })}</g>); }

var DRAW = {
  elbow: function () { return (<g><Wrap w={128} h={116} /></g>); },
  back: function () { return (<g><rect x="-27" y="-124" width="54" height="42" rx="10" fill="#b91c1c" {...K} /><rect x="-76" y="-90" width="152" height="186" rx="46" fill="#ef4444" {...K} />{[-44, -8, 28, 64].map(function (y) { return (<path key={y} d={"M-46 " + y + "H46"} stroke="#fca5a5" strokeWidth="9" strokeLinecap="round" />); })}</g>); },
  hamstring: function () { return (<g><Wrap w={104} h={128} cross={16} /></g>); },
  claw: function () { return (<g><path d="M-92 -44C-52 -82 18 -66 62 -30C106 -12 128 14 120 40C112 62 -72 64 -98 46C-118 22 -114 -20 -92 -44Z" fill={CLOTH} {...K} /><path d="M-58 -58L-36 52M-4 -58L24 54M50 -32L78 50" stroke={FOLD} strokeWidth="7" /><g transform="translate(-72 -52) scale(.72)"><Knot a={-16} /></g><g transform="translate(-2 2)"><Cross s={17} /></g></g>); },
  wing: function () { return (<g><path d="M-178 -78C-96 -28 24 -26 96 -66L104 -6C18 38 -106 34 -190 -14Z" fill={CLOTH} {...K} /><path d="M-176 -46C-96 2 20 4 98 -36" fill="none" stroke={FOLD} strokeWidth="6" /><g transform="translate(-46 0)"><Cross s={20} /></g></g>); },
  wishbone: function () { return (<g><Strip a={38} l={190} /><Strip a={-38} l={190} /></g>); }
};
/* which place each one is dressed at, and how far from it */
var SPOT = { elbow: [0, 0, 0], back: [1, 0, 0], hamstring: [2, 0, 0], wing: [3, 0, 0], wishbone: [4, .005, .225], claw: [5, 0, 0] };
/* nudged clear of the lance, which would cover it (the broom's head sits right over the small of her back) */
var CLEAR = { idle: { back: .05 }, charge: { back: .14, elbow: -.03 }, deflect: { back: .07 } };
/* how the limb lies in each pose, in degrees; a granny who lands on her front has her legs the other way */
var TURN = {
  idle: { elbow: 24, back: 14, hamstring: 24 }, charge: { elbow: 20, back: 34, hamstring: 32 }, deflect: { elbow: 20, back: 4, hamstring: 16 },
  knocked: { elbow: -20, back: -30, hamstring: -50, claw: 8 }, fallen: { elbow: 10, back: -68, hamstring: -64 }, cheer: { elbow: 20, back: 8, hamstring: 20, wing: 24 }
};
var PRONE = { "rival-feather": -38, "rival-shawl": 86, "rival-duchess": -62 };

/* props: art (the picture), pose, side ("g" | "r"), inj (the injuries), head (her crown, as shares, for the ice bag) */
export default function Hurts(props) {
  var pose = props.pose || "idle", sp = (SPOTS[props.art] || {})[pose], at = sp && [0, 1, 2, 3, 4, 5].map(function (i) { return [sp[i * 2] / 1000, sp[i * 2 + 1] / 1000]; }), list = (props.inj || []).filter(function (x) { return INJ_BY_ID[x.id] && INJ_BY_ID[x.id].side === props.side; });
  if (!at || !list.length) return null;
  var out = list.some(function (x) { return sevOf(x) === 3 && !x.j; }), eye = at[4], top = pose === "idle" && TOP[props.art], hd = top ? [top[0] / 1000, top[1] / 1000] : props.head;
  return (
    <svg aria-hidden data-hurts={props.side} viewBox="0 0 1250 1000" style={{ position: "absolute", left: 0, top: 0, width: "100%", height: "100%", overflow: "visible", pointerEvents: "none" }}>
      {list.map(function (x) { var s = SPOT[x.id], bad = sevOf(x) >= 2 && !x.j, turn = pose === "fallen" && x.id === "hamstring" && PRONE[props.art] || TURN[pose][x.id] || 0; return (
        <g key={x.id} transform={"translate(" + (at[s[0]][0] + s[1]) * 1250 + " " + (at[s[0]][1] + s[2] + ((CLEAR[pose] || {})[x.id] || 0)) * 1000 + ") scale(" + (bad ? 1.18 : 1) + ")"}><g transform={"rotate(" + turn + ")"}>{DRAW[x.id]()}</g>{bad && <Ouch />}</g>); })}
      {out && props.side === "g" && hd && (<g transform={"translate(" + hd[0] * 1250 + " " + (hd[1] * 1000 + 22) + ") rotate(-8)"}>
        <path d="M-104 30C-120 -22 -62 -58 -24 -62L24 -62C62 -58 120 -22 104 30C70 52 -70 52 -104 30Z" fill="#7dd3fc" {...K} /><rect x="-30" y="-92" width="60" height="36" rx="9" fill="#f8fafc" {...K} /><path d="M-68 4C-56 -18 -38 -28 -20 -32" fill="none" stroke="#e0f2fe" strokeWidth="11" strokeLinecap="round" /></g>)}
      {out && props.side === "r" && (<g transform={"translate(" + eye[0] * 1250 + " " + eye[1] * 1000 + ")"}>
        <path d="M-62 -72C-22 -50 26 -48 58 -62L62 -22C24 -6 -28 -8 -72 -32Z" fill={CLOTH} {...K} /><path d="M-64 -52C-22 -30 26 -28 60 -42" fill="none" stroke={FOLD} strokeWidth="6" /><g transform="translate(-66 -52) scale(.6)"><Knot a={-62} /></g>
        <g transform="translate(74 34) rotate(20)"><rect x="-8" y="-12" width="138" height="24" rx="12" fill="#f8fafc" {...K} /><rect x="2" y="-4" width="74" height="8" rx="4" fill="#ef4444" /></g></g>)}
    </svg>
  );
}
