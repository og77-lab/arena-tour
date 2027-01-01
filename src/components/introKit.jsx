/* ═══ introKit ═══ What the openings share: the painted ground filling the whole screen with its crowd, a rider who
   moves in layers the way she does in the match, and lettering in the game's own display face. */

import * as React from "react";
import { createPortal } from "react-dom";
import { motion } from "framer-motion";
import { REDUCED_MOTION } from "./fx";
import { Rider } from "./Rider";
import ArtRider, { artFiles } from "./ArtRider";
import ArtStands from "./ArtStands";
import { rideMotion, KEYFRAMES } from "./riderMotion";

const { useState, useEffect } = React;

export var TITLE = "'Fredoka', 'Nunito', -apple-system, 'Segoe UI', Roboto, sans-serif";
export var OUTLINE = "-1.5px -1.5px 0 #1c1208, 1.5px -1.5px 0 #1c1208, -1.5px 1.5px 0 #1c1208, 1.5px 1.5px 0 #1c1208, 0 4px 0 #1c1208";

/* the screen in the page's own units: main.jsx zooms the body to fit the phone, so the window's pixels are divided by that */
export function useScreen() {
  function size() {
    if (typeof window === "undefined") return { w: 390, h: 844 };
    var z = parseFloat(document.body.style.zoom) || 1;
    return { w: window.innerWidth / z, h: window.innerHeight / z };
  }
  var _s = useState(size), s = _s[0], setS = _s[1];
  useEffect(function () { function f() { setS(size()); } window.addEventListener("resize", f); return function () { window.removeEventListener("resize", f); }; }, []);
  return s;
}

/* The dip to dark between a screen and a film: the next thing on is as dark as this from its first frame */
export var NIGHT = "#070b14";
export function Curtain(props) {
  useEffect(function () { var t = setTimeout(props.onDone, REDUCED_MOTION ? 60 : 230); return function () { clearTimeout(t); }; }, []);
  return createPortal(<motion.div aria-hidden initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: REDUCED_MOTION ? 0 : 0.2, ease: "easeOut" }} style={{ position: "fixed", inset: 0, zIndex: 990, background: NIGHT }} />, document.body);
}

/* The largest type (up to max) that lets a name fit its width on one line */
export function fitType(text, width, max) { return Math.round(Math.max(15, Math.min(max, width / Math.max(1, String(text || "").length) / 0.62))); }

/* The event's own ground, cropped to fill the screen; the lane starts half way down. "empty" hides the crowd until the
   gates open; "cam" { x, y, z, at, dur, z0 } points the camera at a spot of the picture (x and y as shares of it, z the zoom,
   "at" where on the screen's height it lands) and travels there, from the zoom z0 if it is given; "pan" drifts the camera sideways over that many seconds; "dark" (0 to 1) is the night over it. */
export function GroundShot(props) {
  var s = useScreen(), ah = Math.max(s.h, s.w / 1.25) * (props.zoom || 1.06), aw = ah * 1.25, G = props.arena || {}, slack = Math.max(0, (aw - s.w) / 2 - 4);
  var box = { position: "absolute", left: 0, top: 0, width: aw, height: ah }, pic = { position: "absolute", display: "block", maxWidth: "none", left: 0 };
  var still = props.pan && !REDUCED_MOTION ? { "--p0": Math.min(slack, aw * 0.16) + "px", "--p1": -Math.min(slack, aw * 0.16) + "px", animation: "groundPan " + props.pan + "s cubic-bezier(.35,0,.3,1) both" } : null;
  if (!props.arena) return null;
  var cam = props.cam, shot = null, start = false;
  if (cam) {
    var L0 = (s.w - aw) / 2, T0 = (s.h - ah) / 2, z = cam.z || 1;
    var place = function (z) { return { x: Math.min(0, Math.max(s.w - aw * z, s.w / 2 - cam.x * aw * z)) - L0, y: Math.min(0, Math.max(s.h - ah * z, s.h * (cam.at == null ? 0.5 : cam.at) - cam.y * ah * z)) - T0, scale: z }; };
    shot = place(z); if (cam.z0 && !REDUCED_MOTION) start = place(cam.z0);
  }
  return (
    <div aria-hidden style={{ position: "absolute", inset: 0, overflow: "hidden", pointerEvents: "none" }}>
      <style>{"@keyframes groundPan{from{transform:translateX(var(--p0)) scale(1.12)}to{transform:translateX(var(--p1)) scale(1)}}"}</style>
      <motion.div initial={start} animate={shot || undefined} transition={{ duration: cam && !REDUCED_MOTION ? cam.dur || 0 : 0, ease: (cam && cam.ease) || [0.3, 0, 0.25, 1] }} style={Object.assign({ position: "absolute", left: (s.w - aw) / 2, top: (s.h - ah) / 2, width: aw, height: ah, transformOrigin: cam ? "0 0" : "50% 50%" }, still)}>
        {G.full ? (<img src={"/art/grounds/" + G.full + ".webp"} alt="" style={Object.assign({}, pic, { top: 0, width: aw, height: ah })} />) : (<React.Fragment>
          <img src={"/art/grounds/" + G.lane + ".webp"} alt="" style={Object.assign({}, pic, { top: ah * 0.5, width: aw, height: ah * 0.55 })} />
          <img src={"/art/grounds/" + G.backdrop + ".webp"} alt="" style={Object.assign({}, pic, { top: 0, width: aw, height: ah })} /></React.Fragment>)}
        <div style={Object.assign({}, box, { opacity: props.empty ? 0 : 1, transition: "opacity 0.7s ease-out" })}>
          <ArtStands arena={props.arena} tier={props.tier} width={aw} height={ah} cheer={props.cheer || null} clear={!!cam} view={props.near ? [Math.max(0, 0.5 - s.w / aw / 2), Math.min(1, 0.5 + s.w / aw / 2)] : null} fill={props.crowd == null ? 1 : props.crowd} />
        </div>
      </motion.div>
      <div style={{ position: "absolute", inset: 0, background: "#080614", opacity: props.dark || 0, transition: "opacity " + (props.fade == null ? 0.35 : props.fade) + "s" }} />
    </div>
  );
}

/* The event's ground as a still picture behind a card or a header (1.25 wide to 1 high, the lane from half way down).
   The parent clips it; top says how far down the stands begin. */
export function ArenaPic(props) {
  var G = props.arena, pic = { position: "absolute", left: 0, width: "100%", maxWidth: "none", display: "block" };
  if (!G) return null;
  return (
    <div aria-hidden style={{ position: "absolute", left: "-6%", width: "112%", top: props.top || 0, aspectRatio: "1.25" }}>
      {G.full ? (<img src={"/art/grounds/" + G.full + ".webp"} alt="" style={Object.assign({}, pic, { top: 0, height: "100%" })} />)
        : (<><img src={"/art/grounds/" + G.lane + ".webp"} alt="" style={Object.assign({}, pic, { top: "50%", height: "55%" })} /><img src={"/art/grounds/" + G.backdrop + ".webp"} alt="" style={Object.assign({}, pic, { top: 0, height: "100%" })} /></>)}
    </div>
  );
}

/* phase: "charge" | "impact" | "return" | null (standing) | "finale" (hopping) */
var POSE_OF = { charge: "charge", impact: "deflect", finale: "cheer" };
export function LiveRider(props) {
  var p = props.palette || {}, L = p.look || {}, kit = p.kit || {}, isYou = !props.flip, ph = props.phase || null;
  if (!p.art) return (<Rider palette={p} width={props.width} flip={props.flip} pose={POSE_OF[ph] || "idle"} running={ph === "charge"} />);
  return (<span aria-hidden style={{ position: "relative", display: "block", width: props.width, height: props.width * 0.8 }}><style>{KEYFRAMES}</style>
    <span style={{ position: "absolute", left: "16%", bottom: -props.width * 0.02, width: "68%", height: "9%", borderRadius: "50%", background: "radial-gradient(ellipse,rgba(20,10,4,0.5),rgba(20,10,4,0) 70%)" }} />
    <ArtRider art={p.art} tint={p.tint} pose={props.pose || POSE_OF[ph] || "idle"} inj={props.inj || p.inj} hold={props.hold} width={props.width} flip={props.flip} lance={kit.lance} saddle={kit.saddle} hat={L.crown ? "crown" : L.hat === "golden" ? "golden" : null}
      move={REDUCED_MOTION || props.still ? null : rideMotion(ph, { isYou: isYou, lost: ph === "impact", power: 0.7 })} /></span>);
}


/* The openings run on a clock, so their pictures are fetched ahead: the ground, its crowd and the riders. Resolves when
   they are here, or after "wait" ms on a slow line. */
var asked = {};
export function fetchArt(arena, tier, palettes, wait, more) {
  var files = (more || []).slice();
  if (arena) {
    (arena.full ? [arena.full] : [arena.lane, arena.backdrop]).forEach(function (n) { files.push("/art/grounds/" + n + ".webp"); });
    "abcdefghijkl".split("").forEach(function (c) { files.push("/art/layers/crowd-" + c + "-cheer.webp"); });
    if (tier >= 3) [1, 2, 3].forEach(function (n) { files.push("/art/layers/crowd-far-" + n + ".webp"); });
  }
  (palettes || []).forEach(function (p) { if (p && p.art) files = files.concat(artFiles(p.art, p.kit, p.inj)); });
  var all = Promise.all(files.map(function (src) {
    return asked[src] || (asked[src] = new Promise(function (ok) { var im = new Image(); im.onload = im.onerror = ok; im.src = src; }));
  }));
  return Promise.race([all, new Promise(function (ok) { setTimeout(ok, wait || 1500); })]);
}
