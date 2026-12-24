/* ═══ Engine / Profile ═══ "Your numbers in this tournament": the same formulas the match uses (PowerBar), worked out
   for round 1 of a tier, in these lanes, with your stats against the field you'll face, your tiredness and a kit.
   Used by Get ready to show what a lance or saddle actually does to YOUR bar before you ride. */

import { riderBar, speedAt, landScore, handsOf, BASE } from "./joust";

var TIER_DIFF = [0, 1, 2, 3, 4, 3];

/* o: { tr (your levels as you ride today), tier, cond, fit, kit } — your own bar from engine/joust, round 1 of the tier */
export function matchNumbers(o) {
  var diff = TIER_DIFF[o.tier] || 0, normalSpd = BASE.speed + diff * BASE.speedPerDiff;
  var B = riderBar({ tr: o.tr || {}, diff: diff, cond: o.cond, kit: o.kit, fit: o.fit });
  return {
    zone: B.zone,                                 /* % of the bar */
    speed: B.speed / normalSpd * 100,             /* % of an untrained bar for this round */
    accel: B.accel / BASE.accel * 100,            /* % of an untrained speed-up */
    gold: B.aim + B.gold, miss: B.aim + B.miss,   /* points added to a gold hit / a miss */
    floor: B.floor, slope: B.slope
  };
}

/* Expected points per strike for a rider of average timing (talent 60) on that bar: the match's own scoring, averaged over
   a set's three strikes as the bar speeds up. One number that sums up zone, speed, speed-up and bonus points. */
export function pointsPerStrike(o) {
  var B = riderBar({ tr: o.tr || {}, diff: TIER_DIFF[o.tier] || 0, cond: o.cond, kit: o.kit, fit: o.fit }), tot = 0;
  for (var k = 0; k < 3; k++) {
    var sd = handsOf(60) * speedAt(B, 0, k) / BASE.speed, sum = 0, ws = 0;
    for (var i = 0; i <= 40; i++) { var z = i / 20, w = Math.exp(-z * z / 2) * (i ? 1 : 0.5); sum += w * landScore(z * sd, B).total; ws += w; }
    tot += sum / ws;
  }
  return tot / 3;
}
/* Bar speed through a set (start and speed-up together), as % of a normal bar */
export function barSpeed(o) { var n = matchNumbers(o), diff = TIER_DIFF[o.tier] || 0, normal = BASE.speed + diff * BASE.speedPerDiff; return (n.speed / 100 * normal + n.accel / 100 * BASE.accel) / (normal + BASE.accel) * 100; }

/* Does an event suit you? Your expected points per strike against a rider with level stats in the same lanes.
   GOOD / HARD past ±1.5 points a strike (about a set's worth over a match), EVEN in between. */
export function verdict(o) {
  var me = pointsPerStrike(o), her = pointsPerStrike({ cond: o.cond, tier: o.tier, tr: {}, fit: { g: 100, r: 100 }, kit: null });
  var d = me - her;
  return { d: d, key: d > 1.5 ? "good" : d < -1.5 ? "hard" : "even" };
}
