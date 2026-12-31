/* ═══ SlamIntro ═══ Every Grand Slam match opens like a stadium event: the floodlights clank on one tower at a time and
   the crowd swells to a roar over the dark ground; the golden crest lands, fireworks go up, and the riders come out. This is
   only the light and the fire: the ground, the crest and the riders belong to MatchIntro and stay on for the VS. */

import * as React from "react";
import Pyro, { flames, salvo } from "./Pyro";
import { SLAMS } from "./TournamentOpening";
import { REDUCED_MOTION, vibrate } from "./fx";
import { playFloodlight, playCrowdRoar, playImpact, playWhoosh } from "../sounds";

const { useState, useEffect, useRef } = React;

var TOWERS = [0.1, 0.32, 0.68, 0.9];
var NIGHT = [0.93, 0.78, 0.62, 0.46, 0.2];
var RAIL = [0.05, 0.16, 0.27, 0.73, 0.84, 0.95];

/* onLight(dark, cheer): the night over the ground; onStep: "title" the crest lands, "walk" the riders come out, "clash" the VS */
export default function SlamIntro(props) {
  var _lit = useState(0), lit = _lit[0], setLit = _lit[1];
  var cb = useRef(props); cb.current = props;
  useEffect(function () {
    var timers = [];
    function later(fn, ms) { timers.push(setTimeout(fn, ms)); }
    cb.current.onLight(NIGHT[0], null);
    TOWERS.forEach(function (_, i) { later(function () { setLit(i + 1); cb.current.onLight(NIGHT[i + 1], i === 3 ? "party" : null); playFloodlight(); vibrate(15); }, 450 + i * 380); });
    later(playCrowdRoar, 1600);
    later(function () { cb.current.onStep("title"); playImpact(true); vibrate([30, 40, 60]); }, 2100);
    later(function () { cb.current.onStep("walk"); playWhoosh(); }, 3700);
    later(function () { cb.current.onStep("clash"); }, 5450);
    return function () { timers.forEach(clearTimeout); };
  }, []);
  var S = SLAMS[props.arena && props.arena.key];

  return (
    <div aria-hidden style={{ position: "absolute", inset: 0, overflow: "hidden", pointerEvents: "none" }}>
      {lit >= 4 && !REDUCED_MOTION && Array.from({ length: 22 }).map(function (_, i) {
        return (<div key={i} style={{ position: "absolute", left: (4 + (i * 37) % 92) + "%", bottom: (54 + (i * 13) % 20) + "%", width: 5, height: 5, borderRadius: "50%", background: "#fff", opacity: 0,
          animation: "camFlash " + (1.6 + (i % 5) * 0.4).toFixed(1) + "s ease-out " + ((i % 7) * 0.23).toFixed(2) + "s infinite" }} />);
      })}
      {/* fireworks in this event's own colours as the crest lands, and fire as the riders come out */}
      <Pyro zIndex={2} cues={props.isSeasonFinals
        ? salvo(2.15, 4.8, 12, ["#fbbf24", "#e879f9", "#38bdf8"]).concat(flames(2.1, RAIL, { s: 1.1, d: 0.7 }), flames(3.85, RAIL, { gap: 0.08 }), [{ t: 2.1, k: "rain", c: ["#fbbf24", "#fde68a", "#fff"], n: 90, d: 3 }])
        : salvo(2.15, 4.6, 7, (S || SLAMS["slam-coop"]).c).concat(flames(2.1, [RAIL[0], RAIL[1], RAIL[4], RAIL[5]], { c: (S || {}).fire }))} />
      {/* Floodlight towers and their beams */}
      {TOWERS.map(function (x, i) {
        var on = lit > i;
        return (
          <div key={i}>
            <div style={{ position: "absolute", left: "calc(" + (x * 100) + "% - 2px)", top: "8%", width: 4, height: "40%", background: "#334155" }} />
            <div style={{ position: "absolute", left: "calc(" + (x * 100) + "% - 14px)", top: "6%", width: 28, height: 12, borderRadius: 3, background: on ? "#fef9c3" : "#475569", boxShadow: on ? "0 0 30px 10px rgba(254,249,195,0.75)" : "none", transition: "all 0.15s" }} />
            <div style={{ position: "absolute", left: "calc(" + (x * 100) + "% - 70px)", top: "8%", width: 140, height: "70%", background: "linear-gradient(180deg,rgba(254,249,195,0.38),rgba(254,249,195,0))", clipPath: "polygon(45% 0,55% 0,100% 100%,0 100%)",
              transform: "rotate(" + (x < 0.5 ? 14 : -14) + "deg)", transformOrigin: "50% 0", opacity: on ? 1 : 0, transition: "opacity 0.25s" }} />
          </div>
        );
      })}
    </div>
  );
}
