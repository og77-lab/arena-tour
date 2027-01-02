/* ═══ JoustBurst ═══ What a hit throws up: puffs of dust where the loser skids back and clods of earth. How much goes by the
   power of the hit; it must never cover the riders. Mounted once per hit and left up after they trot back, so it can
   settle. Transforms and opacity only. */

import * as React from "react";

export var BURST_MS = 1300;
export var BURST_KEYS =
  "@keyframes puffOut{0%{transform:translate(0,0) scale(.35);opacity:.95}100%{transform:translate(var(--x),var(--u)) scale(1.5);opacity:0}}" +
  "@keyframes clodFly{0%{transform:translate(0,0)}100%{transform:translate(var(--x),0)}}" +
  "@keyframes clodArc{0%{transform:translateY(0);animation-timing-function:cubic-bezier(.2,.7,.5,1);opacity:1}45%{transform:translateY(var(--u));animation-timing-function:cubic-bezier(.5,0,.8,.4)}90%{opacity:1}100%{transform:translateY(0);opacity:0}}";

/* props: landing (she has hit the ground), feet (the lane's y), skidX (the loser's feet), dir (1: thrown right, -1: left), power 0…1, k (scale), dust, clod (colours) */
export default function JoustBurst(props) {
  var made = React.useRef(null), p = props.power, k = props.k, dir = props.dir;
  if (!made.current) {
    var R = Math.random, u = [], c = [], i;
    for (i = 0; i < Math.round((props.landing ? 7 : 3) + 6 * p); i++) u.push({ x: props.landing ? (i % 2 ? 1 : -1) * (14 + R() * 50) * k : dir * (R() * 1.3 - 0.35) * 46 * k, u: -(4 + R() * 16) * k, s: (16 + R() * 16) * (0.7 + 0.5 * p) * k, wait: R() * (props.landing ? 0.05 : 0.14), t: 0.55 + R() * 0.4, at: (R() - 0.5) * 46 * k });
    for (i = 0; i < Math.round(8 * p); i++) c.push({ x: (dir * 0.5 + R() - 0.5) * 90 * k, u: -(14 + R() * 38) * k, s: (3 + R() * 4) * k, t: 0.5 + R() * 0.3 });
    made.current = { u: u, c: c };
  }
  var M = made.current, at = { position: "absolute", left: 0, top: 0 };
  return (
    <div aria-hidden style={{ position: "absolute", inset: 0, pointerEvents: "none", zIndex: 6 }}>
      <div style={{ position: "absolute", left: props.skidX, top: props.feet }}>
        {M.u.map(function (q, i) { return (<span key={"u" + i} style={Object.assign({}, at, { left: q.at - q.s / 2, top: -q.s * 0.7, width: q.s, height: q.s * 0.8, borderRadius: "50%", background: "radial-gradient(circle at 45% 38%," + props.dust + " 0 45%,transparent 72%)", "--x": q.x + "px", "--u": q.u + "px", animation: "puffOut " + q.t + "s ease-out " + q.wait + "s both" })} />); })}
        {M.c.map(function (q, i) { return (<span key={"c" + i} style={Object.assign({}, at, { "--x": q.x + "px", animation: "clodFly " + q.t + "s linear both" })}><span style={Object.assign({}, at, { width: q.s, height: q.s * 0.8, borderRadius: "40% 60% 50% 50%", background: props.clod, border: "1px solid rgba(63,42,29,0.55)", "--u": q.u + "px", animation: "clodArc " + q.t + "s linear both" })} /></span>); })}
      </div>
    </div>
  );
}
