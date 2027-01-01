/* ═══ EndStage ═══ What the screens after a strike share: the event's own ground behind them, and a dip through the dark
   on the way out, so nothing cuts from one picture to the next. */

import { GroundShot, NIGHT } from "./introKit";
import { REDUCED_MOTION } from "./fx";

/* One tint per mood, over the ground: clear enough to see the stands, dark enough to read on */
var TINT = {
  won: "radial-gradient(circle at 50% 30%,rgba(252,211,77,0.8) 0%,rgba(217,119,6,0.74) 14%,rgba(146,64,14,0.8) 30%,rgba(69,26,3,0.88) 54%,rgba(22,12,5,0.94) 82%)",
  masters: "radial-gradient(circle at 50% 30%,rgba(251,207,232,0.8) 0%,rgba(236,72,153,0.72) 14%,rgba(157,23,77,0.8) 32%,rgba(74,15,51,0.88) 56%,rgba(18,8,18,0.94) 82%)",
  lost: "radial-gradient(circle at 50% 36%,rgba(76,12,12,0.8) 0%,rgba(38,14,14,0.9) 52%,rgba(6,5,5,0.95) 100%)",
  silver: "radial-gradient(circle at 50% 36%,rgba(71,85,105,0.74) 0%,rgba(30,41,59,0.88) 48%,rgba(9,14,26,0.95) 100%)",
  title: "radial-gradient(circle at 50% 36%,rgba(146,64,14,0.66) 0%,rgba(69,34,10,0.84) 46%,rgba(16,11,8,0.95) 88%)"
};

export function EndGround(props) {
  return (
    <div aria-hidden style={{ position: "absolute", inset: 0, overflow: "hidden", background: NIGHT, pointerEvents: "none" }}>
      <GroundShot arena={props.arena} tier={props.tier} crowd={props.crowd} zoom={1.12} cheer={props.cheer || null} />
      <div style={{ position: "absolute", inset: 0, background: TINT[props.mood] || TINT.lost }} />
    </div>
  );
}

/* Down to dark, change the screen, wait for its pictures (a moment at most), and up again. Plain DOM on purpose: the
   screen that asks for it is gone by the time the light comes back. */
var dipping = false;
export function dip(change) {
  if (dipping) return;
  if (REDUCED_MOTION) { change(); return; }
  dipping = true;
  var el = document.createElement("div");
  el.setAttribute("aria-hidden", "true");
  el.style.cssText = "position:fixed;inset:0;z-index:1500;background:" + NIGHT + ";opacity:0;transition:opacity .2s ease-out";
  document.body.appendChild(el);
  void el.offsetWidth; el.style.opacity = "1";
  function up() {
    el.style.transition = "opacity .32s ease-out"; el.style.opacity = "0"; el.style.pointerEvents = "none";
    dipping = false; setTimeout(function () { el.remove(); }, 360);
  }
  setTimeout(function () {
    try { change(); } catch (e) { up(); throw e; }
    var t0 = Date.now();
    (function wait() {
      var here = Date.now() - t0 > 60 && Array.from(document.images).every(function (im) { return im.complete || im.loading === "lazy"; });
      if (here || Date.now() - t0 > 700) up(); else setTimeout(wait, 40);
    })();
  }, 220);
}
