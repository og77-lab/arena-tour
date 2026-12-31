/* ═══ Engine / Family ═══ What the family wall remembers of a career. Everything is written down the moment she retires,
   because the counters start again with the next granny. Records from before that was so are filled in once from what the
   save still has: the tour's history (titles by tournament) and the last 120 tournaments (wins and prize money). */

import { TIERS } from "../models/constants";
import { riderPast, riderWeeks } from "./history";
import { playerTitles, titleCount } from "./titles";

/* the moments of a career, from its timeline: first title, first of the biggest kind she won, the season she peaked */
function momentsOf(P, peak) {
  var tl = P.timeline || [], wins = tl.filter(function (e) { return e.type === "title" || (e.type === "gs" && e.pRound >= TIERS[5].rounds); }).map(function (e) { return { s: e.s, t: e.type === "gs" ? 5 : e.tier }; });
  var m = {}, best = null, pk = tl.filter(function (e) { return e.type === "peak" && e.rank === peak; })[0];
  /* the timeline keeps the last 200 entries and is younger than some careers: firsts only count when no title is missing */
  if (wins.length && wins.length >= ((P.best || {}).titles || 0)) { m.first = wins[0]; wins.forEach(function (w) { if (!best || w.t > best.t) best = w; }); if (best.t > wins[0].t) m.big = best; }
  if (pk) m.peakS = pk.s;
  return m;
}

/* the grannies she met most often and are still riding; her rival first (for the film) */
export function metOf(S) {
  var P = (S && S.player) || {}, h2h = P.h2h || {}, on = {}; ((S && S.npcs) || []).forEach(function (n) { on[n.id] = n; });
  return Object.keys(h2h).filter(function (id) { return on[id] && h2h[id].length; }).map(function (id) { return { id: +id, name: on[id].name, n: h2h[id].length, w: h2h[id].filter(function (m) { return m.w; }).length, rival: !!(P.rival && P.rival.id === +id) }; })
    .sort(function (a, z) { return (z.rival - a.rival) || (z.n - a.n); }).slice(0, 4);
}
/* the levels she rode at, Futures to Slam */
export function levelsOf(tt, tHist, s0, s1) {
  var seen = { 0: 1 };
  (tHist || []).forEach(function (h) { if ((h.season || 0) >= s0 && (h.season || 0) <= s1) seen[h.tier] = 1; });
  for (var t = 0; t <= 5; t++) if (tt && tt[t]) seen[t] = 1;
  return [0, 1, 2, 3, 4, 5].filter(function (x) { return seen[x]; });
}
/* world titles your family won between two seasons (best.finals counts the Finals' last matches she rode, won or lost) */
export function crownsOf(S, s0, s1) { return ((S && S.champs) || []).filter(function (c) { return c && c.isP && c.s >= s0 && c.s <= s1; }).length; }
/* a rival who beat you in the Finals' last match was written down without her number, so her title never counted for the
   Hall of Fame: found again by her name */
export function needsChamps(S) { return !!(S && (S.champs || []).some(function (c) { return c && !c.isP && c.id == null; })); }
export function fillChamps(S) {
  var by = {}; (S.hof || []).concat(S.gone || [], S.npcs || []).forEach(function (n) { if (n && !n.isP) by[n.name] = n; });
  return Object.assign({}, S, { champs: S.champs.map(function (c) { if (!c || c.isP || c.id != null) return c; var n = by[c.name]; return Object.assign({}, c, { id: n ? n.id : 0, emoji: c.emoji || (n && n.emoji) || "" }); }) });
}
/* the Season Finals this granny has won herself, in a career still running (champs also holds her family's) */
export function ownCrowns(S) { var n = S.sNum || 1; return crownsOf(S, Math.max(1, n - ((S.player || {}).y || n) + 1), n); }
/* the numbers of the career that is ending now */
export function careerNumbers(S, peak) {
  var P = S.player, st = P.stats || {}, b = P.best || {}, o = { v: 2, tt: playerTitles(S), earned: P.earned != null ? P.earned : P.money || 0, wins: st.wins || 0, pts: b.peakS || 0, m: momentsOf(P, peak) };
  if (st.finals) o.fin = st.finals;
  var won = ownCrowns(S); if (won) o.crowns = won;
  if (st.beatNo1) o.no1 = st.beatNo1;
  return o;
}

/* The family's row on the world leaderboard: one granny, the best so far. That's the best rank, then the most titles, then the
   most prize money (the board settles ties the same way), so passing the lance never costs you your place. */
export function boardRow(S, rank) {
  var P = S.player || {}, b = P.best || {}, n = S.sNum || 1;
  var rows = [{ playerName: S.pName, seasonsPlayed: P.y || n, bestRank: Math.min(rank || 1001, b.rank || 1001), bestSeasonPts: Math.max(P.sp || 0, b.peakS || 0), careerMoney: P.earned != null ? P.earned : P.money || 0,
    gsTitles: b.gsTitles || 0, totalTitles: b.titles || 0, finalsWins: ownCrowns(S) }].concat((S.family || []).map(function (r) {
    return { playerName: r.name || "A granny", seasonsPlayed: r.y || Math.max(1, (r.s1 || 1) - (r.s0 || 1) + 1), bestRank: r.peak || 1001, bestSeasonPts: r.pts || 0, careerMoney: r.earned || 0, gsTitles: r.gsTitles || 0, totalTitles: r.titles || 0, finalsWins: r.crowns || crownsOf(S, r.s0, r.s1) };
  }));
  return rows.reduce(function (a, r) { return (r.bestRank - a.bestRank || a.totalTitles - r.totalTitles || a.careerMoney - r.careerMoney) < 0 ? r : a; });
}

/* What the film shows, from a record on the wall: the same as on the day, or for a granny who retired before the film kept
   its own notes, as much as is known (every level up to her highest: nobody skips the village greens) */
export function filmOf(r, S) {
  var lv = r.lv; if (!lv) { var top = levelsOf(r.tt, S.tHist, r.s0, r.s1).pop(); lv = [0, 1, 2, 3, 4, 5].slice(0, top + 1); }
  return { levels: lv, met: r.met || [], wins: r.from ? 0 : r.wins || 0, gsSet: r.gsSet || 0 };
}

export function needsFamily(S) { return !!(S && S.family && S.family.some(function (r) { return !r.v; })); }
export function fillFamily(S) {
  return Object.assign({}, S, { family: S.family.map(function (r) {
    if (r.v) return r;
    var o = Object.assign({}, r, { v: 1 }), inside = function (s) { return s >= r.s0 && s <= r.s1; }, tt = {};
    riderPast(S.hist, 1).forEach(function (x) { var a = Array.isArray(x.s) ? x.s : [x.s, x.s]; if (inside(a[0]) && inside(a[1])) x.tiers.forEach(function (t) { if (t.titles) tt[t.tier] = (tt[t.tier] || 0) + t.titles; }); });
    riderWeeks(S.hist, 1).forEach(function (w) { if (!w.none && inside(w.s) && w.won >= TIERS[w.tier].rounds) tt[w.tier] = (tt[w.tier] || 0) + 1; });
    tt[4] = Math.max(tt[4] || 0, r.mst || 0); tt[5] = Math.max(tt[5] || 0, r.gsTitles || 0);
    [4, 5].forEach(function (t) { if (!tt[t]) delete tt[t]; });
    if (titleCount(tt) <= (r.titles || 0) || !r.titles) o.tt = tt; else o.tt = { 4: r.mst || 0, 5: r.gsTitles || 0 };
    var H = (S.tHist || []).filter(function (h) { return inside(h.season || 0); });
    if (H.length) {
      o.earned = H.reduce(function (a, h) { return a + (h.money || 0); }, 0);
      o.wins = H.reduce(function (a, h) { return a + (h.winner && h.winner.isP ? TIERS[h.tier].rounds : h.roundName === "Rested" || h.roundName === "Not qualified" ? 0 : Math.max(0, h.pRound || 0)); }, 0);
      var from = Math.min.apply(null, H.map(function (h) { return h.season; }));
      if (from > r.s0 || H.length >= 115) o.from = from;   /* only the last seasons are still on record */
    }
    return o;
  }) });
}
/* the world leaderboard still has the prize money of a granny who retired this season, until the next one is synced */
export function patchEarned(S, row) {
  var F = S && S.family, r = F && F[F.length - 1];
  if (!r || r.v !== 1 || !row || row.playerName !== r.name || (row.totalTitles || 0) !== (r.titles || 0) || !(row.careerMoney > (r.earned || 0))) return null;
  return Object.assign({}, S, { family: F.slice(0, -1).concat([Object.assign({}, r, { earned: row.careerMoney, whole: 1 })]) });
}
