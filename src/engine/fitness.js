/* ═══ Engine / Fitness ═══ Two meters, 0–100: the granny's and the rooster's. Every match costs some of both (a
   best-of-5 costs more), and they only come back between tournaments. The same rules apply to every rider on tour.

   Every SET ridden costs some of both, so a three-set match tires more than a two-set one.

   A tired granny: a narrower gold zone, and her misses score less.
   A tired rooster: the bar starts faster and speeds up more after every strike.

   Recovery after each tournament = 36% of what's missing + 0.5 × Bounce-back (the sixth stat — each level gives a
   little less than the one before, like every stat; it counts on its own, not against the opponent). So tiredness
   builds up week after week: a rider who goes deep every week ends up around half, and has to choose between resting,
   the physio and riding on tired. A week of rest (skip a tournament, or a Slam you don't play) brings back 75%. Ride on under 35% and every match risks an injury.
   The physio staff (one booking per week, as the weekly investment) adds more on top, and so does a season contract. */

import { TIERS, TOTAL_EVENTS } from "../models/constants";

export var COST = { g: 3.4, r: 4.0 }; /* per set ridden */
export var BASE_RECOVERY = 0, MISSING_SHARE = 0.36, REST_SHARE = 0.75, PER_BOUNCE = 0.5;
/* Bounce-back's levels count like every stat's: each a little less than the one before (same curve as engine/joust) */
function bounceLv(b) { b = b || 0; return b > 0 ? 16 * (1 - Math.exp(-b / 16)) : b; }

/* Physio staff: booked as this week's investment, effect is immediate */
export var STAFF = [
  { id: "nurse", icon: "👩‍⚕️", name: "Nurse Nellie", sub: "Liniment, lavender and a very firm 'sit DOWN, dear'.", g: 25, r: 0, priceMul: 0.12 },
  { id: "doctor", icon: "🩺", name: "Dr. Featherby, rooster chiropractor", sub: "One crack of the wishbone and he's strutting again.", g: 0, r: 25, priceMul: 0.12 },
  { id: "spa", icon: "🛁", name: "Spa weekend at Bingo-on-Sea", sub: "Mud baths for her, a dust bath for him, bingo for both.", g: 14, r: 14, priceMul: 0.18 }
];

/* ── Season contracts ── the nurse or the chiropractor hired until the season ends: every week, played or rested, her side
   gets back an extra 16% of what it's missing, and its injuries heal a tournament sooner. No weekly booking is used up.
   The price is 1.5 champion's prizes for a whole season, less for every week already gone. One contract a season,
   the nurse or the chiropractor: with both, the best rider was never tired and hardly ever lost (measured over 18 seasons).
   Rivals hire by the same rule. Kept on the rider as staff: { s: season, g: 1 } or { s, r: 1 }. */
export var CARE_SHARE = 0.16, CONTRACT_MUL = 1.5;
export var CONTRACTS = [
  { id: "nurse", side: "g", icon: "👩‍⚕️", name: "Nurse Nellie, all season", who: "granny" },
  { id: "doctor", side: "r", icon: "🩺", name: "Dr. Featherby, all season", who: "rooster" }
];
export function careOf(p, sNum) { var c = p && p.staff; return c && c.s === sNum ? { g: c.g ? 1 : 0, r: c.r ? 1 : 0 } : { g: 0, r: 0 }; }
export function signContract(p, sNum, side) { var c = careOf(p, sNum); if (c.g || c.r) return p.staff; var o = { s: sNum }; o[side] = 1; return o; }
export function contractPrice(tier, weeksLeft) {
  var t = TIERS[Math.max(0, Math.min(4, tier))], c = t.money.reduce(function (a, b) { return a + b; }, 0) * CONTRACT_MUL * Math.max(1, weeksLeft) / TOTAL_EVENTS;
  var m = c >= 100000 ? 5000 : c >= 10000 ? 500 : 50; return Math.max(m, Math.round(c / m) * m);
}

function clamp(x) { return Math.max(0, Math.min(100, Math.round(x))); }

/* Fitness of any rider (player or NPC); missing means fresh */
export function fitOf(p) { return { g: p && p.fg != null ? p.fg : 100, r: p && p.fr != null ? p.fr : 100 }; }
/* Write fitness back onto a rider object; fresh riders don't store anything (keeps saves small, no undefined) */
export function putFit(p, f) {
  var g = clamp(f.g), r = clamp(f.r);
  if (g >= 100) delete p.fg; else p.fg = g;
  if (r >= 100) delete p.fr; else p.fr = r;
  return p;
}

/* What one match costs, by format */
/* A match of unknown length (the quick sim, a rival's past rounds): the average sets for its format */
export function matchCost(bo) { var sets = (bo || 3) >= 5 ? 4 : 2.5; return { g: COST.g * sets, r: COST.r * sets }; }
export function afterSets(f, sets) { return { g: clamp(f.g - COST.g * sets), r: clamp(f.r - COST.r * sets) }; }
export function setsOf(score) { var m = String(score || "").match(/(\d+)\D+(\d+)/); return m ? (+m[1]) + (+m[2]) : 2.5; } /* "3-1" → 4 sets ridden */
export function tierBo(ti) { return (TIERS[ti] && TIERS[ti].bo) || 3; }
export function afterMatches(f, n, bo) { var c = matchCost(bo); return { g: clamp(f.g - c.g * n), r: clamp(f.r - c.r * n) }; }

/* Between tournaments: partial recovery, double on a week off */
/* care = 1 when that side has a season contract */
export function recoveryOf(bounce, rested, v, care) { return BASE_RECOVERY + ((rested ? REST_SHARE : MISSING_SHARE) + (care ? CARE_SHARE : 0)) * (100 - (v == null ? 100 : v)) + PER_BOUNCE * bounceLv(bounce) * (rested ? 2 : 1); }
/* A rival this worn out, or laid up, sits the week out to recover (same rule the player can choose) */
export function resting(p) { var f = fitOf(p); return Math.min(f.g, f.r) < INJURY_LINE || !!laidUp(p); }
export function recover(f, bounce, rested, care) { care = care || {}; return { g: clamp(f.g + recoveryOf(bounce, rested, f.g, care.g)), r: clamp(f.r + recoveryOf(bounce, rested, f.r, care.r)) }; }

/* ── Injuries ── Above 35% nobody gets hurt. Under it every match risks an injury: the lower the meter, the likelier (up to
   10% a match at 0) and the worse. Three grades (sev):
     1 a knock     the bar is a bit worse for a few tournaments
     2 a bad one   like riding exhausted, on top of being tired; ridden on without treatment, any match can turn it into…
     3 laid up     out of this tournament and the next one (the next two if a bad one was neglected)
   In a rider's first season nothing worse than a bad one. The same rules for you and every rival.
   Kept on the rider as inj: [{ id, left (tournaments, this one included), sev, t: treated, j: numbed for this tournament, u: numbed once already }];
   saves from before the grades have no sev: a knock. */
export var INJURY_LINE = 35, INJURY_MAX = 0.1;   /* a match at 0% risks an injury 1 time in 10 */
export var WORSE = 0.06, LAID_UP = 2, LAID_UP_LONG = 3;
/* fx = what a knock does to her bar; a bad one does BAD times as much. numb = something can be taken for it */
export var BAD = 3;
export var INJURIES = [
  /* the knee was a hamstring once: it keeps the id, for the careers already carrying one */
  { id: "hamstring", side: "g", icon: "🦵", name: "Twisted knee", bad: "Knackered knee", fx: { speed: 0.17 }, len: 2 },
  { id: "elbow", side: "g", icon: "💪", name: "Jouster's elbow", bad: "Locked elbow", fx: { aim: -2.2 }, len: 3, numb: true },
  { id: "back", side: "g", icon: "🪑", name: "Creaky back", bad: "Seized-up back", fx: { aim: -1, miss: -3, zone: -0.5 }, len: 2, numb: true },
  { id: "claw", side: "r", icon: "🐾", name: "Sprained claw", bad: "Broken claw", fx: { zone: -1.9 }, len: 3, numb: true },
  { id: "wing", side: "r", icon: "🪽", name: "Pulled wing", bad: "Torn wing", fx: { speed: 0.1, accel: 0.4 }, len: 2 },
  { id: "wishbone", side: "r", icon: "🦴", name: "Bruised wishbone", bad: "Cracked wishbone", fx: { zone: -1.5, accel: 0.3 }, len: 2, numb: true }
];
export var INJ_BY_ID = {}; INJURIES.forEach(function (x) { INJ_BY_ID[x.id] = x; });
export function sevOf(x) { return (x && x.sev) || 1; }
/* The grade she rides with: numbed, it's only a knock */
export function rideSev(x) { return x.j ? 1 : sevOf(x); }
/* The injury that keeps a rider off the lanes, or null */
export function laidUp(p) { return ((p && p.inj) || []).filter(function (x) { return sevOf(x) === 3 && !x.j; })[0] || null; }
/* How bad, by how worn that side was: a knock nearly always above 20%, laid up only under 10% */
function gradeOf(v, r, rookie) { var x = r(), g = v >= 20 ? (x < 0.92 ? 1 : 2) : v >= 10 ? (x < 0.6 ? 1 : 2) : x < 0.4 ? 1 : x < 0.78 ? 2 : 3; return rookie ? Math.min(2, g) : g; }
/* After a match: maybe an injury (rand = a 0..1 source). p = the rider, care = her season contract (careOf) */
export function rollInjury(f, p, care, rand) {
  var r = rand || Math.random, sides = [], rookie = !!p && (p.y || 1) <= 1, old = (p && p.inj) || [];
  /* riding on with a bad one nobody has looked at */
  for (var k = 0; k < old.length; k++) { var d = INJ_BY_ID[old[k].id]; if (d && !rookie && sevOf(old[k]) === 2 && !old[k].t && !old[k].j && !(care && care[d.side]) && r() < WORSE) return { id: old[k].id, left: LAID_UP_LONG, sev: 3, w: 1 }; }
  if (f.g < INJURY_LINE) sides.push("g"); if (f.r < INJURY_LINE) sides.push("r");
  for (var i = 0; i < sides.length; i++) {
    var v = sides[i] === "g" ? f.g : f.r;
    if (r() < (INJURY_LINE - v) / INJURY_LINE * INJURY_MAX) { var pool = INJURIES.filter(function (x) { return x.side === sides[i]; }), pick = pool[Math.floor(r() * pool.length)], sev = gradeOf(v, r, rookie); return { id: pick.id, left: sev === 3 ? LAID_UP : sev === 2 ? 3 : pick.len, sev: sev }; }
  }
  return null;
}
/* A second injury to the same place keeps the worse of the two */
export function addInjury(list, inj) {
  if (!inj) return list || [];
  var old = (list || []).filter(function (x) { return x.id === inj.id; })[0], out = (list || []).filter(function (x) { return x.id !== inj.id; });
  if (old && sevOf(old) >= sevOf(inj)) { var keep = Object.assign({}, old, { left: Math.max(old.left, inj.left) }); return out.concat([keep]); }
  var n = Object.assign({}, inj); if (old && old.j) n.j = 1; if (old && old.u) n.u = 1;
  if (n.j && sevOf(n) === 3) delete n.j; /* worse than what was numbed: she's down */
  return out.concat([n]);
}
/* One tournament (or week off) passes */
export function tickInjuries(list) { return (list || []).map(function (x) { return Object.assign({}, x, { left: x.left - 1 }); }).filter(function (x) { return x.left > 0; }); }
/* Physio heals injuries on its side a tournament sooner and stops a bad one getting worse. Laid up, only time helps */
export function treatInjuries(list, g, r) { return (list || []).map(function (x) { var d = INJ_BY_ID[x.id]; return d && sevOf(x) < 3 && ((d.side === "g" && g) || (d.side === "r" && r)) ? Object.assign({}, x, { left: x.left - 1, t: 1 }) : x; }).filter(function (x) { return x.left > 0; }); }

/* ── Something for the pain ── soup for her, corn for him: this tournament is ridden with no more than a knock. The tournament
   ridden numb does the damage, so when it's over (whatever happened in it, ridden or not) there's NUMB_RISK she's laid up for the
   next two. Otherwise the injury simply runs its course. Once per injury, not for a knee or a wing. */
export var NUMB_RISK = 0.4, NUMB_OUT = 2, NUMB_MUL = 0.25;
export var NUMB = {
  g: { id: "soup", icon: "🍲", name: "Mavis's special soup", about: "Mostly leek. The rest is a family secret, and so is the licence. You won't feel a thing until it wears off." },
  r: { id: "corn", icon: "🌽", name: "Pep corn", about: "Corn soaked overnight in the vicar's sherry. He can't feel his feet, and he's stopped asking whose they are." }
};
/* The injury something can be taken for right now, or null */
export function numbable(p) { return ((p && p.inj) || []).filter(function (x) { var d = INJ_BY_ID[x.id]; return d && d.numb && sevOf(x) > 1 && !x.j && !x.u; }).sort(function (a, b) { return sevOf(b) - sevOf(a); })[0] || null; }
export function numbInjury(list, id) { return (list || []).map(function (x) { return x.id === id ? Object.assign({}, x, { j: 1, u: 1 }) : x; }); }
/* The tournament is over: time passes, and whatever was numbed is paid for. Returns { inj, numb: "out" | "held" | null, id } */
export function afterTournament(p, care, rand) {
  var r = rand || Math.random, list = (p && p.inj) || [], was = list.filter(function (x) { return x.j; })[0], c = care || {}, res = null;
  var out = treatInjuries(tickInjuries(list), c.g, c.r);
  if (was) {
    res = r() < NUMB_RISK ? "out" : "held";
    out = out.filter(function (x) { return x.id !== was.id; });
    if (res === "out") out.push({ id: was.id, left: NUMB_OUT, sev: 3, u: 1 });
    else if (was.left > 1) out.push({ id: was.id, left: was.left - 1, sev: 2, u: 1 });
  }
  return { inj: out, numb: res, id: was ? was.id : null };
}

/* What her injuries do to her bar today, added up */
export function hurtFx(p) {
  var o = null;
  ((p && p.inj) || []).forEach(function (x) { var d = INJ_BY_ID[x.id]; if (!d) return; var m = rideSev(x) >= 2 ? BAD : 1; o = o || { zone: 0, miss: 0, aim: 0, speed: 1, accel: 1 };
    o.zone += (d.fx.zone || 0) * m; o.miss += (d.fx.miss || 0) * m; o.aim += (d.fx.aim || 0) * m; o.speed += (d.fx.speed || 0) * m; o.accel += (d.fx.accel || 0) * m; });
  return o;
}
/* Stats as they ride today: her training, and what her injuries do to the bar on top (read by engine/joust riderBar) */
export function effTr(p) { var tr = Object.assign({}, (p && p.tr) || {}), h = hurtFx(p); if (h) tr.hurt = h; return tr; }

export function injuryName(x) { var d = INJ_BY_ID[x.id]; return d ? (sevOf(x) > 1 ? d.bad : d.name) : ""; }
function weeks(n) { return n + " tournament" + (n > 1 ? "s" : ""); }
/* What it does, in the match's own words */
export function injuryEffect(x) {
  var d = INJ_BY_ID[x.id]; if (!d) return ""; var m = rideSev(x) >= 2 ? BAD : 1, f = d.fx, o = [];
  if (f.speed) o.push("bar " + Math.round(f.speed * m * 100) + "% faster"); if (f.accel) o.push("speeds up " + Math.round(f.accel * m * 100) + "% more");
  if (f.zone) o.push("gold zone " + (Math.round(-f.zone * m * 10) / 10) + "% narrower"); if (f.aim) o.push((Math.round(-f.aim * m * 10) / 10) + (-f.aim * m === 1 ? " point" : " points") + " off every strike"); if (f.miss) o.push("misses cost " + Math.round(-f.miss * m) + " more");
  return o.join(", ");
}
export function injuryText(x) { return INJ_BY_ID[x.id] ? INJ_BY_ID[x.id].icon + " " + injuryName(x) + ": " + (sevOf(x) === 3 && !x.j ? "laid up" : injuryEffect(x)) + " · " + weeks(x.left) + " left" + (x.j ? " (numbed)" : "") : ""; }

/* How tired riders play. Fresh = no effect; at 0 fitness: zone −4%, misses −10, bar starts 18% faster, speeds up 60% more.
   Felt mostly late in a tournament (a final is ridden at ~60%); best-of-5 weeks carry some tiredness into the next */
export function fatigueFx(f) {
  var tg = (100 - f.g) / 100, tr = (100 - f.r) / 100;
  return { zone: -4 * tg, miss: -10 * tg, speed: 1 + 0.18 * tr, accel: 1 + 0.6 * tr };
}
/* For NPC-vs-NPC results (the quick sim): the same tiredness as a small strength penalty */
export function fatiguePenalty(p) { var f = fitOf(p); return ((100 - f.g) + (100 - f.r)) / 2 * 0.1; }

/* Readable effects of the current fitness */
export function fitLines(f) {
  var x = fatigueFx(f), out = [];
  if (f.g < 100) out.push("👵 gold zone " + Math.abs(x.zone).toFixed(1) + "% narrower, misses −" + Math.round(Math.abs(x.miss)));
  if (f.r < 100) out.push("🐓 bar starts " + Math.round((x.speed - 1) * 100) + "% faster, speeds up " + Math.round((x.accel - 1) * 100) + "% more");
  return out;
}
export function fitColor(v) { return v >= 80 ? "#16a34a" : v >= 55 ? "#d97706" : "#dc2626"; }
export function fitWord(v) { return v >= 90 ? "Fresh" : v >= 75 ? "Fine" : v >= 55 ? "Tired" : v >= 35 ? "Weary" : "Exhausted"; }
