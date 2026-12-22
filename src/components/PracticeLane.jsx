/* ═══ PracticeLane ═══ Free strikes on your own bar, opened from the Train tab. Three strikes to a round, speeding up
   just as a set does, then it starts over. Shows where you land and whether you tap early or late. Nothing is saved:
   no points, no tiredness, and your measured accuracy (which counts in matches) stays as it is. */

import * as React from "react";
import { createPortal } from "react-dom";
import { C, FONT, display, label, card } from "../ui/theme";
import { Rider, PLAYER_PALETTE, withKit } from "./Rider";
import { riderBar, speedAt, goldBase, handsSample, addHands, handsTalent, CTR, STRIKES } from "../engine/joust";
import { playStrike } from "../sounds";
import { vibrate, REDUCED_MOTION } from "./fx";
import Icon from "./Icons";

const { useState, useEffect, useRef } = React;

var LAST = 10;          /* the ticks on the bar and the "last 10" numbers */
var PAUSE = 850;        /* a look at the landing before the marker sets off again */
var FRAMES = 60;        /* bar speed is in % per frame at 60 frames a second */

/* Coach Hettie, once a round: by how many of the three landed in the gold */
var LINES = {
  start: ["No crowd, no prize money, no witnesses. Off you go, dear."],
  3: [
    "Three out of three. I had a hip like that once. Reliable.",
    "Lovely. Do that on Saturday and I'll stop ringing your next of kin.",
    "All gold. The dummy has asked to be moved to another ward.",
    "Perfect round. Write it down, dear, or neither of us will remember it.",
    "Three golds. My late husband never managed one.",
    "That's the stuff. Somebody check she's still breathing."
  ],
  2: [
    "Two out of three. Same as my original knees.",
    "Two good ones. The third we'll bury quietly.",
    "Nearly. They'll carve that on both our headstones.",
    "Two in the gold. The other one's with the angels.",
    "Good. Not open-casket good, but good."
  ],
  1: [
    "One out of three. The doctor gave me better odds.",
    "One gold. Even a stopped pacemaker is right twice a day.",
    "I've seen livelier timing at a wake.",
    "One. Well, it's more than Doris managed, and she's been dead since March.",
    "Watch the line, dear, not the light at the end of the tunnel."
  ],
  0: [
    "None. I'll tell the family you tried.",
    "Not one. Are your glasses on your head again?",
    "I've started on your eulogy. It's short.",
    "Nothing in the gold. The rooster is pretending he doesn't know you.",
    "Take a breath, dear. At our age it's never a given."
  ]
};
function pick(list, not) { var l = list.filter(function (x) { return x !== not; }); return l[Math.floor(Math.random() * l.length)] || list[0]; }

function mean(a) { return a.length ? a.reduce(function (x, y) { return x + y; }, 0) / a.length : 0; }
/* the middle strike of the lot, so one wild miss can't skew the usual timing */
function median(a) { var b = a.slice().sort(function (x, y) { return x - y; }), m = b.length >> 1; return b.length % 2 ? b[m] : (b[m - 1] + b[m]) / 2; }
/* − = early, + = late, in seconds */
function timing(t) { var s = Math.abs(t).toFixed(2); return s === "0.00" ? "on time" : s + " s " + (t < 0 ? "early" : "late"); }
function col(v) { return v >= 85 ? "#22c55e" : v >= 70 ? "#eab308" : v >= 55 ? "#f97316" : "#ef4444"; }
function word(v, inZ) { return v >= 99 ? "PERFECT!" : inZ ? "GOLD!" : v >= 66 ? "CLOSE" : "MISS"; }

function Stat(props) {
  return (
    <div style={{ minWidth: 0 }}>
      <div style={label()}>{props.name}</div>
      <div style={Object.assign(display(19), { whiteSpace: "nowrap" })}>{props.v}</div>
    </div>
  );
}

/* props: tr (levels, after injuries), diff (round difficulty of the best open tier), tierName, hm (match accuracy), onClose */
export default function PracticeLane(props) {
  var bar = useRef(null);
  if (!bar.current) bar.current = riderBar({ tr: props.tr, diff: props.diff, cond: "classic", kit: null, fit: { g: 100, r: 100 } });
  var B = bar.current, half = B.zone / 2;
  var _s = useState([]), strikes = _s[0], setStrikes = _s[1];
  var _r = useState(false), running = _r[0], setRunning = _r[1];
  var _p = useState("idle"), pose = _p[0], setPose = _p[1];
  var _l = useState(LINES.start[0]), line = _l[0], setLine = _l[1];
  var hands = useRef(null), pos = useRef(0), dir = useRef(1), spd = useRef(speedAt(B, 0, 0)), cursor = useRef(null), timers = useRef([]);

  function go() { pos.current = 0; dir.current = 1; setPose("idle"); setRunning(true); }
  useEffect(function () {
    var first = setTimeout(go, 700), all = timers.current;
    return function () { clearTimeout(first); all.forEach(clearTimeout); };
  }, []);

  /* The same marker as in a match (PowerBar): moved straight on the page, in 60-frames-a-second units */
  useEffect(function () {
    if (!running) return;
    var last = performance.now(), raf = requestAnimationFrame(tick);
    function tick(now) {
      var dt = Math.min(50, now - last) / (1000 / 60); last = now;
      var n = pos.current + dir.current * spd.current * dt;
      if (n >= 100) { n = Math.max(0, 200 - n); dir.current = -1; }
      if (n <= 0) { n = Math.min(100, -n); dir.current = 1; }
      pos.current = n;
      if (cursor.current) cursor.current.style.left = "calc(" + n + "% - 5px)";
      raf = requestAnimationFrame(tick);
    }
    return function () { cancelAnimationFrame(raf); };
  }, [running]);

  var busy = useRef(false);
  function strike() {
    if (!running || busy.current) return;
    busy.current = true;
    var x = pos.current, d = Math.abs(x - CTR), inZ = d <= half;
    /* the landing alone, 0–100, scored as in a match (PowerBar strikeScore) without its ±1 of luck */
    var sc = Math.round(inZ ? goldBase(d / half) : Math.max(B.floor, 70 - (d - half) * B.slope));
    var early = (CTR - x) * dir.current > 0;   /* still on its way to the line */
    var next = strikes.concat([{ x: x, sc: sc, inZ: inZ, t: (early ? -1 : 1) * d / (spd.current * FRAMES) }]);
    hands.current = addHands(hands.current, handsSample(d, spd.current));
    setStrikes(next); setRunning(false); setPose(inZ ? "cheer" : "deflect");
    playStrike(sc); vibrate(inZ ? [20, 30, 50] : 12);
    var k = next.length % STRIKES;
    if (k === 0) { var golds = next.slice(-STRIKES).filter(function (s) { return s.inZ; }).length; setLine(function (l) { return pick(LINES[golds], l); }); }
    timers.current.push(setTimeout(function () { spd.current = speedAt(B, 0, k); busy.current = false; go(); }, PAUSE));
  }

  var act = useRef(null);
  act.current = { strike: strike, close: props.onClose };
  useEffect(function () {
    function onKey(e) {
      if (e.repeat) return;
      if (e.key === "Escape") act.current.close();
      else if (e.code === "Space" || e.key === "Enter") { e.preventDefault(); act.current.strike(); }
    }
    window.addEventListener("keydown", onKey);
    return function () { window.removeEventListener("keydown", onKey); };
  }, []);

  var n = strikes.length, now = n ? strikes[n - 1] : null, recent = strikes.slice(-LAST);
  var ts = recent.map(function (s) { return s.t; }), nEarly = ts.filter(function (t) { return t < -0.005; }).length, nLate = ts.filter(function (t) { return t > 0.005; }).length;
  var here = handsTalent(hands.current), match = handsTalent(props.hm);
  var step = running ? n % STRIKES + 1 : n ? (n - 1) % STRIKES + 1 : 1;

  return createPortal(
    <div role="dialog" aria-label="Practice lane" style={{ position: "fixed", inset: 0, zIndex: 965, background: C.page, overflowY: "auto", fontFamily: FONT, color: C.text }}>
      <div style={{ maxWidth: 440, margin: "0 auto", padding: "calc(env(safe-area-inset-top) + 10px) 12px calc(env(safe-area-inset-bottom) + 16px)" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 10 }}>
          <div>
            <div style={display(24)}>Practice lane</div>
            <div style={{ fontSize: 13, color: C.textSoft, marginTop: 3, lineHeight: 1.35 }}>Your own bar at {props.tierName} level, fresh and with the plain broom. Nothing here counts.</div>
          </div>
          <button aria-label="Close" onClick={props.onClose} style={{ width: 36, height: 36, flexShrink: 0, borderRadius: "50%", border: "none", background: "#f3ead3", fontSize: 18, fontWeight: 900, cursor: "pointer", color: C.ink }}>×</button>
        </div>

        {/* Your granny, the coach, and what the coach thinks of it. Fixed height: nothing below ever moves */}
        <div style={{ position: "relative", height: 212, marginTop: 10, borderRadius: 16, overflow: "hidden", background: "#a9b84f" }}>
          <div aria-hidden style={{ position: "absolute", left: 0, right: 0, top: 128, bottom: 0, background: "url(/art/grounds/lane-rustic-grass.webp) center top / 480px auto" }} />
          <div aria-hidden style={{ position: "absolute", left: 0, right: 0, top: 0, height: 142, background: "url(/art/grounds/backdrop-futures-1.webp) center top / auto 284px" }} />
          <div style={{ position: "absolute", left: 8, bottom: 4 }}><Rider palette={withKit(PLAYER_PALETTE, { lance: "broom", saddle: "teacosy" })} width={156} pose={pose} /></div>
          <img src="/art/coach-full.webp" alt="" draggable={false} style={{ position: "absolute", right: 6, bottom: 2, height: 124 }} />
          <div aria-live="polite" style={{ position: "absolute", top: 8, right: 8, left: 8, height: 42, display: "flex", alignItems: "center", justifyContent: "center", textAlign: "center", padding: "0 10px", borderRadius: 12, background: "rgba(255,255,255,0.95)", boxShadow: "0 2px 8px rgba(63,42,29,0.18)", fontSize: 13, fontWeight: 800, lineHeight: 1.25 }}>{line}</div>
        </div>

        {/* This strike */}
        <div style={{ height: 66, marginTop: 8, textAlign: "center" }}>
          <div style={{ fontSize: 12, fontWeight: 800, color: C.textMuted }}>Strike {step} of {STRIKES}</div>
          {now && !running ? (<>
            <div style={display(26, now.inZ ? C.goldInk : C.redInk)}>{now.sc} · {word(now.sc, now.inZ)}</div>
            <div style={{ fontSize: 14, fontWeight: 800, color: C.textSoft, marginTop: 2 }}>{timing(now.t)}</div>
          </>) : (<div style={{ fontSize: 13, fontWeight: 700, color: C.textSoft, marginTop: 8 }}>Stop the marker on the white line</div>)}
        </div>

        {/* The bar, drawn as in a match */}
        <div onPointerDown={function (e) { e.preventDefault(); strike(); }} style={{ position: "relative", height: 36, background: "linear-gradient(90deg,#1e293b 0%,#334155 50%,#1e293b 100%)", borderRadius: 18, overflow: "hidden", margin: "4px auto 0", maxWidth: 320, border: "2px solid #0f172a", cursor: "pointer", touchAction: "manipulation" }}>
          <div style={{ position: "absolute", top: 3, bottom: 3, left: CTR - half + "%", width: B.zone + "%", background: "linear-gradient(180deg,rgba(250,204,21,0.95),rgba(245,158,11,0.85))", borderRadius: 12 }} />
          <div style={{ position: "absolute", top: 2, bottom: 2, width: 2, left: "calc(" + CTR + "% - 1px)", background: "rgba(255,255,255,0.9)" }} />
          {recent.map(function (s, i) { return (<div key={n - recent.length + i} style={{ position: "absolute", top: 6, bottom: 6, width: 4, left: "calc(" + s.x + "% - 2px)", background: col(s.sc), borderRadius: 2, opacity: i === recent.length - 1 ? 0.95 : 0.45, border: "1px solid rgba(255,255,255,0.7)" }} />); })}
          <div ref={cursor} style={{ position: "absolute", top: -4, bottom: -4, width: 10, left: "calc(" + pos.current + "% - 5px)", background: "linear-gradient(180deg,#60a5fa,#1e40af,#60a5fa)", borderRadius: 3, border: "1px solid #fff", boxShadow: "0 0 12px rgba(59,130,246,0.9)", opacity: running ? 1 : 0.6 }} />
        </div>

        <div style={{ marginTop: 12, textAlign: "center", height: 112 }}>
          <button aria-label="Strike" onPointerDown={function (e) { e.preventDefault(); strike(); }}
            style={{ width: 100, height: 100, borderRadius: "50%", display: "inline-flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 1,
              background: "radial-gradient(circle at 35% 30%,#fca5a5 0%,#ef4444 38%,#b91c1c 75%,#7f1d1d 100%)", color: "#fff", border: "3px solid #450a0a", boxShadow: "0 6px 0 #450a0a, 0 10px 22px rgba(220,38,38,0.35)",
              fontWeight: 900, letterSpacing: 1.5, fontSize: 15, textShadow: "0 2px 0 rgba(0,0,0,0.35)", touchAction: "manipulation", WebkitTapHighlightColor: "transparent", opacity: running ? 1 : 0.55, cursor: "pointer", fontFamily: "inherit", transition: REDUCED_MOTION ? "none" : "opacity 0.1s" }}>
            <span aria-hidden style={{ display: "block", height: 26, lineHeight: 0 }}><Icon name="bolt" size={26} /></span>
            STRIKE
          </button>
        </div>

        <div style={card({ marginTop: 6, padding: "10px 14px" })}>
          <div style={{ fontSize: 13, fontWeight: 900, color: C.goldInk, marginBottom: 6 }}>{n > LAST ? "Your last " + LAST + " strikes" : "Your strikes"}</div>
          <div style={{ display: "grid", gridTemplateColumns: "auto auto auto", justifyContent: "space-between", gap: 10 }}>
            <Stat name="In the gold" v={n ? recent.filter(function (s) { return s.inZ; }).length + " of " + recent.length : "—"} />
            <Stat name="Average" v={n ? Math.round(mean(recent.map(function (s) { return s.sc; }))) : "—"} />
            <Stat name="Usual timing" v={n ? timing(median(ts)) : "—"} />
          </div>
          <div style={{ fontSize: 13, color: C.textSoft, marginTop: 8, lineHeight: 1.45 }}>
            {n ? "Early " + nEarly + " · late " + nLate + "." : "Early means before the line, late means after it."}<br />
            {here != null ? "Accuracy here ≈ " + here + (match != null ? " · in your matches ≈ " + match : "") + "." : "Accuracy shows after 30 strikes (" + n + " so far)."}
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}
