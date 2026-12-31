/* ═══ MastersIntro ═══ A Masters match opens like prime-time TV: the arena goes dark, two searchlights cross over the
   stands, a pink broadcast wipe tears across, the silver shield lands and the riders come out between columns of fire. A notch
   below the Slam, and shorter. Only the light and the fire: the ground, the shield and the riders belong to MatchIntro. */

import * as React from "react";
import { motion } from "framer-motion";
import Pyro, { flames } from "./Pyro";
import { REDUCED_MOTION, vibrate } from "./fx";
import { playCrowdRoar, playImpact, playWhoosh } from "../sounds";

const { useState, useEffect, useRef } = React;

var PINK = "#ec4899";

/* onLight and onStep as in SlamIntro */
export default function MastersIntro(props) {
  var _dark = useState(true), dark = _dark[0], setDark = _dark[1];
  var cb = useRef(props); cb.current = props;
  useEffect(function () {
    var timers = [];
    function later(fn, ms) { timers.push(setTimeout(fn, ms)); }
    cb.current.onLight(0.88, null);
    later(function () { setDark(false); cb.current.onLight(0.2, "party"); playWhoosh(); }, 500);
    later(playCrowdRoar, 750);
    later(function () { cb.current.onStep("title"); playImpact(true); vibrate([25, 40, 50]); }, 1100);
    later(function () { cb.current.onStep("walk"); playWhoosh(); }, 2600);
    later(function () { cb.current.onStep("clash"); }, 4350);
    return function () { timers.forEach(clearTimeout); };
  }, []);

  return (
    <div aria-hidden style={{ position: "absolute", inset: 0, overflow: "hidden", pointerEvents: "none" }}>
      <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg,rgba(80,7,60,0.42),rgba(236,72,153,0.04) 45%,rgba(26,11,36,0.6))" }} />
      <div style={{ position: "absolute", left: "15%", right: "15%", bottom: "38%", height: "30%", borderRadius: "50%", background: "radial-gradient(ellipse,rgba(236,72,153,0.35),transparent 70%)", opacity: dark ? 0 : 1, transition: "opacity 0.6s" }} />
      {!dark && !REDUCED_MOTION && Array.from({ length: 14 }).map(function (_, i) {
        return (<div key={i} style={{ position: "absolute", left: (5 + (i * 41) % 90) + "%", bottom: (54 + (i * 11) % 17) + "%", width: 4, height: 4, borderRadius: "50%", background: "#fff", opacity: 0,
          animation: "camFlash " + (1.8 + (i % 4) * 0.45).toFixed(2) + "s ease-out " + ((i % 6) * 0.27).toFixed(2) + "s infinite" }} />);
      })}
      {/* Two searchlights crossing over the arena */}
      {[0, 1].map(function (i) {
        return (<div key={i} style={{ position: "absolute", bottom: "55%", [i ? "right" : "left"]: "4%", width: 130, height: "62%", transformOrigin: "50% 100%",
          background: "linear-gradient(0deg,rgba(251,207,232,0.5),rgba(251,207,232,0))", clipPath: "polygon(0 0,100% 0,56% 100%,44% 100%)",
          opacity: dark ? 0 : 1, transition: "opacity 0.35s", transform: "rotate(" + (i ? -18 : 18) + "deg)",
          animation: REDUCED_MOTION ? "none" : "searchCross " + (3.2 + i * 0.6) + "s ease-in-out " + (-i * 1.3) + "s infinite" + (i ? " reverse" : "") }} />);
      })}
      {/* columns of fire: when the shield lands, and one for each rider */}
      <Pyro zIndex={2} cues={flames(1.1, [0.06, 0.28, 0.72, 0.94], { d: 0.55 }).concat(flames(2.7, [0.06, 0.28], { d: 0.4 }), flames(3.05, [0.72, 0.94], { d: 0.4 }))} />
      {/* Broadcast wipe */}
      {!dark && !REDUCED_MOTION && (
        <motion.div initial={{ x: "-130%" }} animate={{ x: "130%" }} transition={{ duration: 0.6, ease: [0.6, 0, 0.3, 1] }}
          style={{ position: "absolute", top: "-20%", bottom: "-20%", left: "-10%", width: "120%", background: "linear-gradient(90deg,transparent 0%," + PINK + " 30%,#fbcfe8 50%," + PINK + " 70%,transparent 100%)", transform: "skewX(-18deg)", opacity: 0.9, zIndex: 4 }} />
      )}
    </div>
  );
}
