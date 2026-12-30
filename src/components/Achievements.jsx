/* ═══ Achievements ═══ The unlock toast (slides down, one at a time) and the badge cabinet: the latest
   on the shelf, the ones you're closest to, then every badge by group. Tap one for how it's won. */

import * as React from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "framer-motion";
import { C, BODY, HEAD, card2, title2, button2 } from "../ui/theme";
import { ACHIEVEMENTS, ACH_GROUPS, achievementById, gymAllRound, GYM_ALL, GYM_KEYS, GYM_PEAK } from "../engine/achievements";
import { playRankUp } from "../sounds";
import { vibrate } from "./fx";
import Room from "./Room";

const { useEffect, useState } = React;

function trTotal(tr) { tr = tr || {}; return (tr.r || 0) + (tr.p || 0) + (tr.f || 0) + (tr.s || 0) + (tr.g || 0); }

/* [current, target] for the badges that are a count */
function progress(id, S) {
  var s = S.player.stats || {}, b = S.player.best || {};
  var m = {
    wins_25: [s.wins, 25], wins_100: [s.wins, 100], titles_5: [b.titles, 5], gold_50: [s.gold, 50], gold_250: [s.gold, 250],
    decider_5: [s.deciders, 5], legends_3: [s.legendWins, 3], giant: [s.bestScalp, 100], fans_80: [S.player.fans, 80],
    gym_25: [trTotal(S.player.tr), 25], gym_100: [gymAllRound(S.player.tr), GYM_ALL * GYM_KEYS.length],
    gym_max: [Math.max.apply(null, GYM_KEYS.map(function (k) { return (S.player.tr || {})[k] || 0; })), GYM_PEAK]
  }[id];
  if (!m && id.indexOf("season_") === 0) m = [S.sNum || 1, +id.slice(7)];
  return m ? [Math.max(0, Math.min(m[1], m[0] || 0)), m[1]] : null;
}

/* One toast at a time from the queue; several at once collapse into a summary */
export function AchToast(props) {
  var q = props.queue || [], id = q[0];
  useEffect(function () {
    if (!id) return;
    playRankUp(); vibrate(30);
    var t = setTimeout(props.onShown, 3200);
    return function () { clearTimeout(t); };
  }, [id]);
  var a = id && id.indexOf("+") === 0 ? { icon: "🏅", t: id.slice(1) + " achievements unlocked", d: "Open your badges to see them all" } : id ? achievementById(id) : null;
  return createPortal(
    <div style={{ position: "fixed", top: "calc(env(safe-area-inset-top) + 10px)", left: 0, right: 0, display: "flex", justifyContent: "center", zIndex: 2100, pointerEvents: "none", padding: "0 12px" }}>
      <AnimatePresence>
        {a && (
          <motion.button key={id} onClick={props.onOpen} initial={{ y: -90, opacity: 0, scale: 0.9 }} animate={{ y: 0, opacity: 1, scale: 1 }} exit={{ y: -90, opacity: 0 }}
            transition={{ type: "spring", stiffness: 380, damping: 26 }}
            style={{ pointerEvents: "auto", cursor: "pointer", display: "flex", alignItems: "center", gap: 10, width: "min(100%, 400px)", textAlign: "left", fontFamily: BODY,
              background: "linear-gradient(180deg,#fffbeb,#fde68a)", border: "none", borderRadius: 18, boxShadow: "0 2px 0 #c97a06, 0 12px 30px rgba(28,18,8,0.32)", padding: "10px 14px" }}>
            <motion.span initial={{ rotate: -30, scale: 0.4 }} animate={{ rotate: 0, scale: 1 }} transition={{ delay: 0.15, type: "spring", stiffness: 400, damping: 12 }}
              style={{ fontSize: 30, lineHeight: 1, flexShrink: 0 }}>{a.icon}</motion.span>
            <span style={{ minWidth: 0 }}>
              <span style={{ display: "block", fontSize: 13, fontWeight: 800, color: C.goldInk }}>Achievement unlocked</span>
              <span style={Object.assign(title2(17), { display: "block" })}>{a.t}</span>
              <span style={{ display: "block", fontSize: 13, color: C.textSoft, fontWeight: 700 }}>{a.d}</span>
            </span>
          </motion.button>
        )}
      </AnimatePresence>
    </div>,
    document.body
  );
}

export function achCount(S) { var h = (S && S.player.ach) || {}; return ACHIEVEMENTS.filter(function (a) { return h[a.id]; }).length; }

/* The medal: gold once it's yours; until then grey, with a ring that fills as you get closer */
function Medal(props) {
  var a = props.a, s = props.size, pr = props.pr, part = pr ? pr[0] / pr[1] * 360 : 0;
  return (
    <span aria-hidden style={{ display: "inline-flex", width: s, height: s, padding: s * 0.075, boxSizing: "border-box", borderRadius: "50%", flexShrink: 0, background: props.got ? "linear-gradient(135deg,#b45309,#fbbf24 40%,#d97706 70%,#fde68a)" : "conic-gradient(" + C.gold + " " + part + "deg,#e7dcc3 0)", boxShadow: props.got ? "0 3px 7px rgba(120,53,15,0.35)" : "none" }}>
      <span style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", borderRadius: "50%", fontSize: s * 0.47, lineHeight: 1, background: props.got ? "radial-gradient(circle at 40% 30%,#fffdf5,#fde9b0)" : "#f7f2e6" }}><span style={props.got ? null : { filter: "grayscale(1)", opacity: 0.42 }}>{a.icon}</span></span>
    </span>
  );
}

export default function AchievementsSheet(props) {
  var S = props.S, have = S.player.ach || {}, n = achCount(S), _p = useState(null), pick = _p[0], setPick = _p[1];
  /* the latest four, and up to three you're at least half way to */
  var latest = ACHIEVEMENTS.filter(function (a) { return have[a.id]; }).sort(function (a, b) { return (have[b.id].at || 0) - (have[a.id].at || 0); }).slice(0, 4);
  var near = ACHIEVEMENTS.filter(function (a) { return !have[a.id]; }).map(function (a) { return { a: a, pr: progress(a.id, S) }; }).filter(function (x) { return x.pr && x.pr[0] < x.pr[1] && x.pr[0] >= x.pr[1] / 2; }).sort(function (x, y) { return y.pr[0] / y.pr[1] - x.pr[0] / x.pr[1]; }).slice(0, 3);
  var sel = pick && achievementById(pick), selGot = sel && have[sel.id], selPr = sel && !selGot ? progress(sel.id, S) : null;
  var over = (
    <AnimatePresence>{sel && (
      <motion.div key="pick" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.15 }} onClick={function () { setPick(null); }} style={{ position: "absolute", inset: 0, background: "rgba(28,18,8,0.45)", display: "flex", alignItems: "flex-end", justifyContent: "center" }}>
        <motion.div role="dialog" aria-label={sel.t} onClick={function (e) { e.stopPropagation(); }} initial={{ y: 260 }} animate={{ y: 0 }} exit={{ y: 260 }} transition={{ type: "spring", stiffness: 380, damping: 34 }}
          style={{ width: "100%", maxWidth: 520, boxSizing: "border-box", padding: "20px 18px calc(env(safe-area-inset-bottom) + 18px)", borderRadius: "24px 24px 0 0", background: "#fff", textAlign: "center" }}>
          <Medal a={sel} got={selGot} pr={selPr} size={104} />
          <div style={Object.assign(title2(23), { marginTop: 11 })}>{sel.t}</div>
          <div style={{ marginTop: 5, fontSize: 15.5, fontWeight: 700, lineHeight: 1.4, color: C.textSoft }}>{sel.d}</div>
          <div style={{ marginTop: 8, fontSize: 14.5, fontWeight: 800, color: selGot ? C.greenInk : C.goldInk }}>{selGot ? "Yours" + (selGot.s ? " since season " + selGot.s : "") : selPr ? selPr[0] + " of " + selPr[1] + " so far" : "Not yours yet"}</div>
          <button autoFocus onClick={function () { setPick(null); }} style={button2("ghost", { width: "100%", marginTop: 16 })}>Back to the cabinet</button>
        </motion.div>
      </motion.div>)}</AnimatePresence>
  );
  return (
    <Room label="Achievements" onClose={props.onClose} onBack={sel ? function () { setPick(null); } : null} over={over}>
      {/* the cabinet: the latest on the shelf */}
      <div style={{ margin: "-10px -10px 0", padding: "16px 14px 0", background: "linear-gradient(180deg,#5a3418,#7a4a24)" }}>
        <div style={{ paddingRight: 54 }}><div style={title2(26, "#fff")}>Achievements</div><div style={{ fontSize: 14, fontWeight: 800, marginTop: 4, color: "#fde2b0" }}>{n === ACHIEVEMENTS.length ? "All " + n + ". The cabinet is full, and so is Granny." : n + " of " + ACHIEVEMENTS.length + " badges in the cabinet"}</div></div>
        <div style={{ marginTop: 14, padding: "20px 8px 0", borderRadius: "14px 14px 0 0", background: "radial-gradient(ellipse at 50% 0,#ffe7ae 0,#b9803f 55%,#8a5828 100%)", boxShadow: "inset 0 6px 14px rgba(40,18,4,0.5), 0 0 0 5px #44250f" }}>
          <div style={{ display: "flex", justifyContent: "space-around", alignItems: "flex-end", minHeight: 74 }}>
            {latest.length ? latest.map(function (a) { return (<button key={a.id} onClick={function () { setPick(a.id); }} aria-label={a.t} style={{ padding: 0, border: "none", background: "none", cursor: "pointer", lineHeight: 0 }}><Medal a={a} got size={68} /></button>); })
              : (<span style={{ alignSelf: "center", fontSize: 15, fontWeight: 800, color: "#fff8e7", textAlign: "center" }}>Nothing yet but a doily.</span>)}
          </div>
          <div aria-hidden style={{ height: 12, margin: "3px -8px 0", background: "linear-gradient(180deg,#e0ad68,#8a5828)", boxShadow: "0 5px 8px rgba(40,18,4,0.4)" }} />
          <div style={{ padding: "11px 0 12px", textAlign: "center", fontSize: 13.5, fontWeight: 800, color: "#fff8e7", textShadow: "0 1px 3px rgba(40,18,4,0.8)" }}>{latest.length ? "Latest: " + latest[0].t : "Win a match and it starts to fill"}</div>
        </div>
      </div>

      {near.length > 0 && (<div style={card2({ padding: "15px 14px 6px" })}>
        <div style={Object.assign(title2(19), { marginBottom: 10 })}>Nearly there</div>
        {near.map(function (x) { return (
          <button key={x.a.id} onClick={function () { setPick(x.a.id); }} style={{ display: "flex", alignItems: "center", gap: 12, width: "100%", padding: "9px 0", border: "none", borderTop: "1px solid " + C.line, background: "none", textAlign: "left", cursor: "pointer", fontFamily: BODY }}>
            <Medal a={x.a} pr={x.pr} size={52} />
            <span style={{ flex: 1, minWidth: 0 }}><span style={Object.assign(title2(16), { display: "block" })}>{x.a.t}</span><span style={{ display: "block", marginTop: 2, fontSize: 13.5, fontWeight: 700, color: C.textSoft }}>{x.a.d}</span></span>
            <span style={{ fontFamily: HEAD, fontWeight: 600, fontSize: 15, color: C.goldInk, whiteSpace: "nowrap" }}>{x.pr[0]} of {x.pr[1]}</span>
          </button>); })}
      </div>)}

      {ACH_GROUPS.map(function (g) {
        var list = ACHIEVEMENTS.filter(function (a) { return a.g === g.k; }), got = list.filter(function (a) { return have[a.id]; }).length;
        return (
          <div key={g.k} style={card2({ padding: "15px 8px 10px" })}>
            <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", padding: "0 6px 12px" }}><span style={title2(19)}>{g.title}</span><span style={{ fontSize: 14, fontWeight: 800, color: got === list.length ? C.greenInk : C.textSoft }}>{got === list.length ? "✓ all " + got : got + " of " + list.length}</span></div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: "14px 4px" }}>
              {list.map(function (a) { var h = have[a.id]; return (
                <button key={a.id} onClick={function () { setPick(a.id); }} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 6, minWidth: 0, padding: "0 2px 4px", border: "none", background: "none", cursor: "pointer", fontFamily: BODY }}>
                  <Medal a={a} got={h} pr={h ? null : progress(a.id, S)} size={66} />
                  <span style={{ fontSize: 13.5, fontWeight: 800, lineHeight: 1.2, color: h ? C.text : C.textMuted, textAlign: "center" }}>{a.t}</span>
                </button>); })}
            </div>
          </div>
        );
      })}
    </Room>
  );
}
