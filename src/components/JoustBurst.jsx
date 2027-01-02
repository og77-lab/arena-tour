/* ═══ JoustBurst ═══ What a hit throws in the air: feathers off the loser's rooster that flutter down to the lane, puffs of
   dust where he skids back, and clods of earth. How many and how far goes by the power of the hit. Mounted once per hit
   and left up after the riders trot back, so the feathers have time to settle. Transforms and opacity only. */

import * as React from "react";

export var BURST_MS = 2300;
/* each painted rooster's own feathers: body, neck, tail */
export var PLUMAGE = {
  "player": ["#0f6b7a", "#f4681c", "#1d4ed8"], "floral": ["#0f6b7a", "#f4681c", "#1d4ed8"], "player-kitchen": ["#e7dcc8", "#4b4b50", "#14443f"],
  "player-night": ["#14679a", "#ee3b1e", "#1d5fd0"], "player-sport": ["#f5b52e", "#ee8a1c", "#1f3347"], "player-sunday": ["#14352c", "#1fa36c", "#222"],
  "player-tweed": ["#efe6d8", "#5b6672", "#efe6d8"], "rival-bingo": ["#55555a", "#d9c9ae", "#1b4a44"], "rival-colander": ["#f0e8dc", "#6b7280", "#f0e8dc"],
  "rival-duchess": ["#cf5a18", "#ee7d22", "#22333a"], "rival-feather": ["#1663a8", "#ee3b1e", "#1d4ed8"], "rival-plume": ["#17302b", "#1f8f63", "#222"],
  "rival-pompom": ["#f5b52e", "#f08a1c", "#12688a"], "rival-pot": ["#ee6a1c", "#f59a2c", "#b3152c"], "rival-rose": ["#f2ad32", "#ee8a1c", "#0f7a56"],
  "rival-shawl": ["#187a3c", "#f5b52e", "#0f6b52"], "rival-teatime": ["#a63c14", "#f3e9dc", "#a63c14"]
};

export var BURST_KEYS =
  "@keyframes featherX{from{transform:translateX(0)}to{transform:translateX(var(--x))}}" +
  "@keyframes featherY{0%{transform:translateY(0);opacity:1;animation-timing-function:cubic-bezier(.1,.7,.4,1)}28%{transform:translateY(var(--u));opacity:1;animation-timing-function:cubic-bezier(.45,.1,.75,.75)}88%{opacity:1}100%{transform:translateY(var(--d));opacity:0}}" +
  "@keyframes featherSway{from{transform:translateX(-6px) rotate(var(--r0))}to{transform:translateX(6px) rotate(var(--r1))}}" +
  "@keyframes puffOut{0%{transform:translate(0,0) scale(.35);opacity:.95}100%{transform:translate(var(--x),var(--u)) scale(1.5);opacity:0}}" +
  "@keyframes clodFly{0%{transform:translate(0,0)}100%{transform:translate(var(--x),0)}}" +
  "@keyframes clodArc{0%{transform:translateY(0);animation-timing-function:cubic-bezier(.2,.7,.5,1);opacity:1}45%{transform:translateY(var(--u));animation-timing-function:cubic-bezier(.5,0,.8,.4)}90%{opacity:1}100%{transform:translateY(0);opacity:0}}";

/* props: landing (dust only: she has hit the ground), x, y (where the feathers burst), feet (the lane's y), skidX (the loser's feet), dir (1: thrown right, -1: left), power 0…1, k (scale), colors, tint (the filter his picture wears), dust, clod */
export default function JoustBurst(props) {
  var made = React.useRef(null), p = props.power, k = props.k, dir = props.dir;
  if (!made.current) {
    var R = Math.random, fall = props.feet - props.y, f = [], u = [], c = [], i;
    for (i = 0; i < (props.landing ? 0 : Math.round(5 + 15 * p)); i++) f.push({ x: (dir * (R() * 1.25 - 0.3) * (45 + 75 * p)) * k, u: -(18 + R() * (30 + 55 * p)) * k, d: fall - R() * 14 * k, r0: R() * 360, turn: (R() < 0.5 ? -1 : 1) * (35 + R() * 60), t: 1.15 + R() * 1.05, s: (0.75 + R() * 0.65) * k, sway: 0.34 + R() * 0.24, c: props.colors[i % props.colors.length] });
    for (i = 0; i < Math.round((props.landing ? 7 : 3) + 6 * p); i++) u.push({ x: props.landing ? (i % 2 ? 1 : -1) * (14 + R() * 50) * k : dir * (R() * 1.3 - 0.35) * 46 * k, u: -(4 + R() * 16) * k, s: (16 + R() * 16) * (0.7 + 0.5 * p) * k, wait: R() * (props.landing ? 0.05 : 0.14), t: 0.55 + R() * 0.4, at: (R() - 0.5) * 46 * k });
    for (i = 0; i < Math.round(8 * p); i++) c.push({ x: (dir * 0.5 + R() - 0.5) * 90 * k, u: -(14 + R() * 38) * k, s: (3 + R() * 4) * k, t: 0.5 + R() * 0.3 });
    made.current = { f: f, u: u, c: c };
  }
  var M = made.current, at = { position: "absolute", left: 0, top: 0 };
  return (
    <div aria-hidden style={{ position: "absolute", inset: 0, pointerEvents: "none", zIndex: 6 }}>
      <div style={{ position: "absolute", left: props.skidX, top: props.feet }}>
        {M.u.map(function (q, i) { return (<span key={"u" + i} style={Object.assign({}, at, { left: q.at - q.s / 2, top: -q.s * 0.7, width: q.s, height: q.s * 0.8, borderRadius: "50%", background: "radial-gradient(circle at 45% 38%," + props.dust + " 0 45%,transparent 72%)", "--x": q.x + "px", "--u": q.u + "px", animation: "puffOut " + q.t + "s ease-out " + q.wait + "s both" })} />); })}
        {M.c.map(function (q, i) { return (<span key={"c" + i} style={Object.assign({}, at, { "--x": q.x + "px", animation: "clodFly " + q.t + "s linear both" })}><span style={Object.assign({}, at, { width: q.s, height: q.s * 0.8, borderRadius: "40% 60% 50% 50%", background: props.clod, border: "1px solid rgba(63,42,29,0.55)", "--u": q.u + "px", animation: "clodArc " + q.t + "s linear both" })} /></span>); })}
      </div>
      <div style={{ position: "absolute", left: props.x, top: props.y, filter: props.tint || undefined }}>
        {M.f.map(function (q, i) {
          return (
            <span key={i} style={Object.assign({}, at, { "--x": q.x + "px", animation: "featherX " + q.t + "s cubic-bezier(.1,.75,.35,1) both" })}>
              <span style={Object.assign({}, at, { "--u": q.u + "px", "--d": q.d + "px", animation: "featherY " + q.t + "s linear both" })}>
                <svg width={9 * q.s} height={24 * q.s} viewBox="0 0 18 48" style={{ display: "block", overflow: "visible", "--r0": q.r0 + "deg", "--r1": q.r0 + q.turn + "deg", transformOrigin: "50% 60%", animation: "featherSway " + q.sway + "s ease-in-out infinite alternate" }}>
                  <path d="M13 1C19 9 19 19 16 26L13.5 25L14.5 30C13 34 11 37 9 39L6 35L7 33L3.5 31C1 22 4 9 13 1Z" fill={q.c} stroke="#3f2a1d" strokeWidth="1.5" strokeLinejoin="round" />
                  <path d="M13 1C6 10 3 21 5 31C6 20 8 10 13 1Z" fill="#fff" opacity="0.35" />
                  <path d="M12 7C10 18 9 30 8 47" fill="none" stroke="#fffaf0" strokeWidth="1.7" strokeLinecap="round" />
                  <path d="M9 38L8 47" fill="none" stroke="#3f2a1d" strokeWidth="2" strokeLinecap="round" />
                </svg>
              </span>
            </span>
          );
        })}
      </div>
    </div>
  );
}
