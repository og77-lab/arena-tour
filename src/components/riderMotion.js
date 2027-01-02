/* ═══ riderMotion ═══ How the painted riders move in the match. The pictures are stills in layers (rooster, saddle, granny,
   lance); these keyframes move the layers against each other. Transforms and opacity only, so a weak phone can keep up,
   and they only decorate the clash: its beats (clash at 400 ms, next strike at 1500 ms) are set in PowerBar. */

/* the middle of each granny in her "hit" picture and in her "fallen" one (x, y, x, y; shares of the canvas, measured on the
   pictures), so the fall starts and ends exactly on the drawings */
export var MIDS = {
  "player": [0.49, 0.39, 0.34, 0.61],
  "floral": [0.49, 0.39, 0.34, 0.585],
  "player-kitchen": [0.49, 0.38, 0.34, 0.62],
  "player-night": [0.49, 0.415, 0.34, 0.68],
  "player-sport": [0.49, 0.415, 0.34, 0.67],
  "player-sunday": [0.495, 0.38, 0.35, 0.555],
  "player-tweed": [0.49, 0.425, 0.34, 0.67],
  "rival-bingo": [0.46, 0.305, 0.34, 0.67],
  "rival-colander": [0.48, 0.305, 0.385, 0.62],
  "rival-duchess": [0.455, 0.335, 0.5, 0.615],
  "rival-feather": [0.415, 0.35, 0.43, 0.67],
  "rival-plume": [0.415, 0.33, 0.41, 0.62],
  "rival-pompom": [0.425, 0.35, 0.365, 0.72],
  "rival-pot": [0.435, 0.31, 0.365, 0.6],
  "rival-rose": [0.43, 0.28, 0.4, 0.615],
  "rival-shawl": [0.48, 0.32, 0.335, 0.625],
  "rival-teatime": [0.485, 0.32, 0.345, 0.655]
};

/* the fall, in seconds from the clash: a beat of stillness on contact, then the flight; she lands with the thud (PowerBar
   takes it from here). It plays in slow motion: it only follows the deciding strike, so no strike ever waits for it */
export var FALL = { wait: 0.26, land: 1.5 };
/* a hard hit holds on contact, then rocks her for longer; the lane still clears on the same beat (PowerBar) */
export function joltTime(power) { return power >= 0.6 ? { wait: 0.12, time: 0.44 } : { wait: 0.08, time: 0.37 }; }

/* --p is how hard the hit was, 0 to 1 */
export var KEYFRAMES =
  /* waiting: small enough that the eye stays on the bar */
  "@keyframes rideShift{0%,100%{transform:rotate(-0.5deg)}50%{transform:rotate(0.6deg) translateX(0.6%)}}" +
  "@keyframes rideBreathe{0%,100%{transform:scale(1,1)}50%{transform:scale(1.006,1.018)}}" +
  "@keyframes rideSit{0%,100%{transform:translateY(0)}50%{transform:translateY(-1.1%) rotate(-0.5deg)}}" +
  "@keyframes lanceSway{0%,100%{transform:rotate(-1deg)}50%{transform:rotate(1.2deg)}}" +
  /* the gallop: up and nose-high, down and nose-low; she lands in the saddle a moment after the rooster does */
  "@keyframes gallop{0%,100%{transform:translateY(0) rotate(3deg)}45%{transform:translateY(-7%) rotate(-3deg)}}" +
  "@keyframes gallopStretch{0%,100%{transform:scale(1.03,0.96)}45%{transform:scale(0.99,1.03)}}" +
  "@keyframes jostle{0%,100%{transform:translateY(1.5%) rotate(1.5deg)}50%{transform:translateY(-3%) rotate(-2deg)}}" +
  "@keyframes lanceJog{0%,100%{transform:rotate(1.5deg)}50%{transform:rotate(-2deg)}}" +
  /* the run itself, for a rooster with pictures of it: feet down as he lands, gathered under him as he rises, stretched out */
  "@keyframes legsDown{0%{opacity:1}20%{opacity:0}80%,100%{opacity:1}}@keyframes legsIn{0%{opacity:0}20%{opacity:1}50%,100%{opacity:0}}@keyframes legsOut{0%{opacity:0}50%{opacity:1}80%,100%{opacity:0}}" +
  "@keyframes trot{0%,100%{transform:translateY(0) rotate(1deg)}50%{transform:translateY(-3.5%) rotate(-1deg)}}" +
  /* the hit */
  "@keyframes lunge{0%{transform:rotate(0)}25%{transform:rotate(3.5deg)}100%{transform:rotate(1deg)}}" +
  "@keyframes lanceKick{0%,18%{transform:translateX(0)}35%{transform:translateX(-3.5%) rotate(-2deg)}100%{transform:translateX(0)}}" +
  "@keyframes roosterSquash{0%{transform:scale(1,1)}30%{transform:scale(calc(1 + 0.12 * var(--p)),calc(1 - 0.17 * var(--p)))}60%{transform:scale(calc(1 - 0.05 * var(--p)),calc(1 + 0.08 * var(--p)))}80%{transform:scale(calc(1 + 0.02 * var(--p)),calc(1 - 0.03 * var(--p)))}100%{transform:scale(1,1)}}" +
  "@keyframes grannyJolt{0%{transform:translateY(0) rotate(0)}30%{transform:translate(calc(-3% * var(--p)),calc(7% * var(--p))) rotate(calc(-17deg * var(--p)))}60%{transform:translateY(calc(-5% * var(--p))) rotate(calc(-9deg * var(--p)))}100%{transform:translateY(0) rotate(calc(-2deg * var(--p)))}}" +
  "@keyframes lanceFlail{0%{transform:rotate(0)}30%{transform:rotate(calc(-16deg * var(--p)))}60%{transform:rotate(calc(9deg * var(--p)))}100%{transform:rotate(0)}}" +
  /* the fall */
  "@keyframes fallHide{from{opacity:1}to{opacity:0}}@keyframes fallShow{from{opacity:0}to{opacity:1}}" +
  "@keyframes arcX{from{transform:translateX(var(--x0))}to{transform:translateX(var(--x1))}}" +
  "@keyframes arcY{0%{transform:translateY(var(--y0));animation-timing-function:cubic-bezier(.15,.6,.45,1)}42%{transform:translateY(var(--ym));animation-timing-function:cubic-bezier(.5,0,.85,.45)}100%{transform:translateY(var(--y1))}}" +
  "@keyframes arcSpin{from{transform:rotate(var(--r0))}to{transform:rotate(var(--r1))}}" +
  "@keyframes grannyBounce{0%{transform:translate(var(--b),0) scale(1.14,0.7)}22%{transform:translate(calc(var(--b) * 0.7),0) scale(0.97,1.05);animation-timing-function:ease-out}48%{transform:translate(calc(var(--b) * 0.35),var(--u)) rotate(-7deg);animation-timing-function:ease-in}80%{transform:translate(0,0) scale(1.07,0.86)}100%{transform:translate(0,0) scale(1,1)}}" +
  "@keyframes roosterFreed{0%{transform:translate(-22%,0) rotate(-6deg)}45%{transform:translate(-8%,-9%) rotate(5deg)}100%{transform:translate(0,0) rotate(0)}}" +
  "@keyframes roosterStartle{0%,100%{transform:translateY(0) scale(1,1)}40%{transform:translateY(-6%) scale(0.97,1.04)}80%{transform:translateY(0) scale(1.03,0.96)}}" +
  /* the winner hops on the spot, then settles */
  "@keyframes cheerHop{0%,100%{transform:translateY(0) scale(1.02,0.97)}45%{transform:translateY(-8%) scale(0.99,1.02)}}";

/* the motion of one rider in one phase; the two riders run on slightly different clocks so they never move in step */
export function rideMotion(phase, o) {
  var c = o.isYou ? 1 : 1.13, off = o.isYou ? 0 : -0.9;
  function loop(name, secs, lag) { return name + " " + (secs * c).toFixed(2) + "s ease-in-out " + (off - (lag || 0)).toFixed(2) + "s infinite"; }
  var J = joltTime(o.power || 0), j = " " + J.time + "s ease-out " + J.wait + "s both";
  if (phase === "charge") return { windup: o.windup, run: ["legsDown", "legsIn", "legsOut"].map(function (n) { return loop(n, 0.24).replace("ease-in-out", "step-end"); }), mount: loop("gallop", 0.24), rooster: loop("gallopStretch", 0.24), rider: loop("jostle", 0.24, 0.17), lance: loop("lanceJog", 0.24, 0.1) };
  if (phase === "return") return { mount: loop("trot", 0.3), rider: loop("jostle", 0.3, 0.2) };
  if (phase === "impact") return o.lost
    ? { struck: true, power: o.power, rooster: "roosterSquash" + j, rider: "grannyJolt" + j, lance: "lanceFlail" + j }
    : { mount: "lunge 0.4s ease-out both", lance: "lanceKick 0.4s ease-out both" };
  var still = { mount: loop("rideShift", 3.4), rooster: loop("rideBreathe", 1.9), rider: loop("rideSit", 1.9, -0.25), lance: loop("lanceSway", 2.7) };
  if (phase === "finale") still.mount = "cheerHop 0.42s ease-in-out " + (FALL.land - 0.4).toFixed(2) + "s 4, " + loop("rideShift", 3.4);
  return still;
}
