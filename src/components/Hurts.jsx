/* ═══ Hurts ═══ What an injury looks like on a painted rider, standing: a wrapped elbow, a hot-water bottle on a bad
   back, a bandaged foot. A worse one gets a bigger dressing and pain stars; laid up adds an ice bag on her head, or a
   head bandage and a thermometer for him. Drawn on the pictures' own 1250×1000 canvas; the places were measured on
   each idle picture's layers. The other poses aren't measured, so nothing is drawn on them. */

import { INJ_BY_ID, sevOf } from "../engine/fitness";

/* per picture, as shares of the canvas: her elbow, lower back and leg; his side, eye and front foot; then the
   top of her head where a plume or a pompom stands higher than it */
var AT = {
  "player-floral": [[.345, .285], [.325, .385], [.51, .50], [.503, .715], [.727, .435], [.68, .925]],
  "player": [[.335, .30], [.32, .375], [.505, .53], [.50, .70], [.83, .355], [.755, .91]],
  "player-night": [[.345, .29], [.335, .405], [.53, .49], [.533, .72], [.74, .44], [.70, .935]],
  "player-kitchen": [[.395, .30], [.35, .365], [.53, .50], [.523, .73], [.73, .43], [.69, .925]],
  "player-sunday": [[.345, .32], [.335, .42], [.535, .55], [.50, .72], [.83, .34], [.77, .915], [.50, .08]],
  "player-sport": [[.36, .28], [.345, .375], [.50, .47], [.518, .715], [.735, .44], [.70, .93], [.49, .03]],
  "player-tweed": [[.37, .33], [.37, .43], [.535, .53], [.53, .73], [.87, .375], [.815, .91], [.50, .05]],
  "rival-colander": [[.39, .31], [.34, .39], [.525, .52], [.52, .725], [.735, .44], [.69, .93]],
  "rival-pot": [[.365, .33], [.34, .42], [.525, .50], [.518, .725], [.735, .46], [.69, .925]],
  "rival-pompom": [[.355, .28], [.35, .39], [.485, .48], [.505, .72], [.74, .445], [.70, .93], [.50, .03]],
  "rival-plume": [[.35, .32], [.34, .43], [.515, .54], [.52, .73], [.735, .475], [.69, .93], [.49, .05]],
  "rival-feather": [[.35, .28], [.335, .37], [.52, .50], [.515, .73], [.73, .445], [.68, .93], [.495, .035]],
  "rival-shawl": [[.38, .31], [.335, .36], [.50, .49], [.505, .72], [.735, .44], [.70, .94]],
  "rival-bingo": [[.355, .275], [.335, .385], [.50, .47], [.505, .725], [.725, .445], [.675, .93], [.51, .05]],
  "rival-teatime": [[.355, .29], [.335, .405], [.525, .50], [.52, .725], [.74, .445], [.70, .935]],
  "rival-duchess": [[.395, .335], [.36, .415], [.525, .53], [.532, .745], [.735, .46], [.695, .93], [.515, .04]],
  "rival-rose": [[.35, .285], [.335, .375], [.515, .52], [.51, .74], [.735, .445], [.685, .93]]
};
var INK = "#3f2a1d", CLOTH = "#fffaf0", FOLD = "#d6c7ad", K = { stroke: INK, strokeWidth: 7, strokeLinejoin: "round", strokeLinecap: "round" };

function Cross(p) { var s = p.s || 20; return (<path d={"M" + -s / 2 + " " + -s * 1.5 + "h" + s + "v" + s + "h" + s + "v" + s + "h" + -s + "v" + s + "h" + -s + "v" + -s + "h" + -s + "v" + -s + "h" + s + "z"} fill="#dc2626" />); }
/* a bandage wound round a limb: w across it, h along it */
function Wrap(p) { var w = p.w, h = p.h, n = [0.28, 0.5, 0.72]; return (<g><rect x={-w / 2} y={-h / 2} width={w} height={h} rx={26} fill={CLOTH} {...K} />{n.map(function (k) { return (<path key={k} d={"M" + (-w / 2 + 6) + " " + (-h / 2 + h * k + 9) + "L" + (w / 2 - 6) + " " + (-h / 2 + h * k - 9)} stroke={FOLD} strokeWidth="6" />); })}<Cross s={p.cross || 17} /></g>); }
/* a strip of sticking plaster */
function Strip(p) { return (<g transform={"rotate(" + p.a + ")"}><rect x={-p.l / 2} y={-27} width={p.l} height={54} rx={27} fill="#f8cfa0" {...K} /><rect x={-34} y={-20} width={68} height={40} rx={8} fill="#fff3df" /></g>); }
function Knot(p) { return (<g transform={"rotate(" + (p.a || 0) + ")"}><path d="M0 0L-62 -38L-70 14ZM0 0L62 -38L70 14Z" fill={CLOTH} {...K} /><circle r="15" fill={CLOTH} {...K} /></g>); }
function Ouch() { return (<g fill="#fde047" stroke={INK} strokeWidth="6" strokeLinejoin="round">{[[-105, -60, 1.2, -12], [-38, -118, 0.9, 10]].map(function (s, i) { return (<path key={i} transform={"translate(" + s[0] + " " + s[1] + ") rotate(" + s[3] + ") scale(" + s[2] + ")"} d="M0 -38L10 -12L37 -11L16 6L23 33L0 18L-23 33L-16 6L-37 -11L-10 -12Z" />); })}</g>); }

var DRAW = {
  elbow: function () { return (<g transform="rotate(24)"><Wrap w={128} h={116} /></g>); },
  back: function () { return (<g transform="rotate(14)"><rect x="-27" y="-124" width="54" height="42" rx="10" fill="#b91c1c" {...K} /><rect x="-76" y="-90" width="152" height="186" rx="46" fill="#ef4444" {...K} />{[-44, -8, 28, 64].map(function (y) { return (<path key={y} d={"M-46 " + y + "H46"} stroke="#fca5a5" strokeWidth="9" strokeLinecap="round" />); })}</g>); },
  hamstring: function () { return (<g transform="rotate(24)"><Wrap w={104} h={128} cross={16} /></g>); },
  claw: function () { return (<g><path d="M-92 -44C-52 -82 18 -66 62 -30C106 -12 128 14 120 40C112 62 -72 64 -98 46C-118 22 -114 -20 -92 -44Z" fill={CLOTH} {...K} /><path d="M-58 -58L-36 52M-4 -58L24 54M50 -32L78 50" stroke={FOLD} strokeWidth="7" /><g transform="translate(-72 -52) scale(.72)"><Knot a={-16} /></g><g transform="translate(-2 2)"><Cross s={17} /></g></g>); },
  wing: function () { return (<g><path d="M-178 -78C-96 -28 24 -26 96 -66L104 -6C18 38 -106 34 -190 -14Z" fill={CLOTH} {...K} /><path d="M-176 -46C-96 2 20 4 98 -36" fill="none" stroke={FOLD} strokeWidth="6" /><g transform="translate(-46 0)"><Cross s={20} /></g></g>); },
  wishbone: function () { return (<g><Strip a={38} l={190} /><Strip a={-38} l={190} /></g>); }
};
var SPOT = { elbow: [0, 0, 0], back: [1, 0, 0], hamstring: [2, 0, 0], claw: [5, 0, 0], wing: [3, -.085, .035], wishbone: [4, .005, .225] };

/* props: art (the picture), side ("g" | "r"), inj (the injuries), head (her crown, as shares, for the ice bag) */
export default function Hurts(props) {
  var at = AT[props.art], list = (props.inj || []).filter(function (x) { return INJ_BY_ID[x.id] && INJ_BY_ID[x.id].side === props.side; });
  if (!at || !list.length) return null;
  var out = list.some(function (x) { return sevOf(x) === 3 && !x.j; }), eye = at[4], hd = at[6] || props.head;
  return (
    <svg aria-hidden data-hurts={props.side} viewBox="0 0 1250 1000" style={{ position: "absolute", left: 0, top: 0, width: "100%", height: "100%", overflow: "visible", pointerEvents: "none" }}>
      {list.map(function (x) { var s = SPOT[x.id], bad = sevOf(x) >= 2 && !x.j; return (
        <g key={x.id} transform={"translate(" + (at[s[0]][0] + s[1]) * 1250 + " " + (at[s[0]][1] + s[2]) * 1000 + ") scale(" + (bad ? 1.18 : 1) + ")"}>{DRAW[x.id]()}{bad && <Ouch />}</g>); })}
      {out && props.side === "g" && hd && (<g transform={"translate(" + hd[0] * 1250 + " " + (hd[1] * 1000 + 22) + ") rotate(-8)"}>
        <path d="M-104 30C-120 -22 -62 -58 -24 -62L24 -62C62 -58 120 -22 104 30C70 52 -70 52 -104 30Z" fill="#7dd3fc" {...K} /><rect x="-30" y="-92" width="60" height="36" rx="9" fill="#f8fafc" {...K} /><path d="M-68 4C-56 -18 -38 -28 -20 -32" fill="none" stroke="#e0f2fe" strokeWidth="11" strokeLinecap="round" /></g>)}
      {out && props.side === "r" && (<g transform={"translate(" + eye[0] * 1250 + " " + eye[1] * 1000 + ")"}>
        <path d="M-62 -72C-22 -50 26 -48 58 -62L62 -22C24 -6 -28 -8 -72 -32Z" fill={CLOTH} {...K} /><path d="M-64 -52C-22 -30 26 -28 60 -42" fill="none" stroke={FOLD} strokeWidth="6" /><g transform="translate(-66 -52) scale(.6)"><Knot a={-62} /></g>
        <g transform="translate(74 34) rotate(20)"><rect x="-8" y="-12" width="138" height="24" rx="12" fill="#f8fafc" {...K} /><rect x="2" y="-4" width="74" height="8" rx="4" fill="#ef4444" /></g></g>)}
    </svg>
  );
}
