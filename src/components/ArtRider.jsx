/* ═══ ArtRider ═══ A painted rider. Where the art comes in layers (rooster, granny) she's put together here with the
   kit she rides with: the rooster, then her saddle on its back, then the granny, then her lance in her fist. Otherwise
   it's the one flat picture of her pose. Every layer shares the 1250×1000 canvas, facing right; flip mirrors it all.
   Places are shares of that canvas, measured on the pictures: where her fist closes, where the rooster's back dips. */

import * as React from "react";
import { riderSrc } from "./artSprites";
import { RIGS, HEADS } from "./artRigs";
import { MIDS, FALL } from "./riderMotion";
import Hurts, { hasWorn, wornFile, roosterFiles } from "./Hurts";
import { artOf } from "../engine/gear";

var FILE = { idle: "idle", charge: "charge", deflect: "deflect", knocked: "hit", fallen: "fallen", cheer: "cheer" };

/* per pose: the lance's tilt and the saddle's size (share of the width); where her fist closes and where the saddle
   sits come from artRigs, measured on each granny. In a fall the lance lies on the ground. */
var POSE_KIT = {
  idle: { tilt: -6, saddle: 0.34 }, charge: { tilt: 0, saddle: 0.34 }, deflect: { tilt: -14, saddle: 0.34 },
  knocked: { tilt: -34, saddle: 0.34 }, fallen: { tilt: 4, saddle: 0.26, drop: [0.40, 0.93] }, cheer: { tilt: -42, saddle: 0.34 }
};
/* rank hats sit over her own hat: this wide (share of the canvas), dropped this far over the top of her head */
var HAT_W = 0.2, HAT_SINK = 0.11;
/* the lance: its length (share of the width) and where along it the fist holds it; in the lance pictures the lance
   itself runs from 25.5% to 74.5% of the width, the glove at the right end */
var LANCE_LEN = 1.0, LANCE_GRIP = 0.62, LANCE_FROM = 0.255, LANCE_SPAN = 0.49;
/* where the shaft runs in each lance picture at the grip (share of its height), so it passes through her fist and not
   just above it: the yarn ball and the glove make the pictures taller than the shaft is centred */
var SHAFT_Y = { broom: 0.476, needle: 0.42, baguette: 0.464, oak: 0.468, bamboo: 0.504 };
function rigOf(key, pose) { var r = RIGS[key]; return r && r.poses[pose] ? r : null; }
/* how far right of her picture the glove reaches when she charges (in the flat pictures it's the right edge) */
export function gloveReach(key) { var r = rigOf(key, "charge"); return r ? r.poses.charge.fist[0] + LANCE_LEN * (1 - LANCE_GRIP) : 1; }

var full = { position: "absolute", left: 0, top: 0, width: "100%", height: "100%", display: "block" };
function hideAt(t) { return "fallHide 1ms linear " + t + "s both"; }
function showAt(t) { return "fallShow 1ms linear " + t + "s both"; }
/* something thrown: steady sideways, up fast and down faster, turning about its own middle. "from" and "to" are offsets
   from where it's drawn; "up" is how far above its start it climbs */
function Arc(p) {
  var time = p.time + "s", wait = p.wait + "s both";
  return (
    <span style={Object.assign({}, full, { "--x0": p.from[0] + "px", "--x1": p.to[0] + "px", animation: "arcX " + time + " linear " + wait })}>
      <span style={Object.assign({}, full, { "--y0": p.from[1] + "px", "--ym": (p.from[1] - p.up) + "px", "--y1": p.to[1] + "px", animation: "arcY " + time + " linear " + wait })}>
        <span style={Object.assign({}, full, { transformOrigin: p.origin[0] + "px " + p.origin[1] + "px", "--r0": p.spin[0] + "deg", "--r1": p.spin[1] + "deg", animation: "arcSpin " + time + " cubic-bezier(.25,.5,.7,.9) " + wait })}>{p.children}</span>
      </span>
    </span>
  );
}

export default function ArtRider(props) {
  var w = props.width, h = w * 0.8, pose = props.pose || "idle", key = props.art;
  var img = { position: "absolute", display: "block", maxWidth: "none", pointerEvents: "none", userSelect: "none" };
  var base = { position: "relative", display: "block", width: w, height: h, transform: props.flip ? "scaleX(-1)" : "none" };
  var R = rigOf(key, pose);
  /* her rank on her head: the golden helmet for the top 10, the crown for No. 1; it flies off in a fall */
  var head = R ? R.poses[pose].head : (HEADS[key] || {})[pose];
  var hatSrc = props.hat && head && pose !== "fallen" ? "/art/layers/hat-" + (props.hat === "crown" ? "crown" : "golden-helmet") + ".webp" : null;
  var hw = HAT_W * w, hh = hw * 500 / 600;
  var hat = hatSrc ? (<img src={hatSrc} alt="" draggable={false} style={Object.assign({}, img, { left: head[0] * w - hw / 2, top: (head[1] + HAT_SINK) * h - hh, width: hw, height: hh })} />) : null;
  if (!R) return (
    <span style={base}><img src={riderSrc(key, pose)} alt="" draggable={false} loading="lazy" style={Object.assign({}, img, { left: 0, top: 0, width: w, height: h })} />{hat}</span>
  );
  var name = R.name, f = FILE[pose] || "idle", P = R.poses[pose], rig = { tilt: POSE_KIT[pose].tilt, saddle: POSE_KIT[pose].saddle, seat: P.seat, fist: POSE_KIT[pose].drop ? null : P.fist, drop: POSE_KIT[pose].drop };
  var lance = artOf(props.lance || "broom"), saddle = artOf(props.saddle || "teacosy");
  var lw = LANCE_LEN * w / LANCE_SPAN, lh = lw * 0.2, gripAt = LANCE_FROM + LANCE_GRIP * LANCE_SPAN;
  var at = rig.fist || rig.drop;
  function lanceImg(p, tilt) {
    /* something else in her fist instead of the lance (the family torch): it stands on that point */
    if (props.hold !== undefined) return props.hold ? (<span style={{ position: "absolute", left: p[0] * w, top: p[1] * h, width: 0, height: 0 }}>{props.hold}</span>) : null;
    return (<img src={"/art/lance-" + lance + ".webp"} alt="" draggable={false} style={Object.assign({}, img, { left: p[0] * w - lw * gripAt, top: p[1] * h - lh * (SHAFT_Y[lance] || 0.5), width: lw, height: lh, transformOrigin: (gripAt * 100) + "% " + ((SHAFT_Y[lance] || 0.5) * 100) + "%", transform: "rotate(" + tilt + "deg)" })} />);
  }
  /* her dressings move with her and his with him, in the pose of the picture they're drawn over */
  function hurts(side, file, under) { var ps = file === "hit" ? "knocked" : file; return props.inj && props.inj.length ? (<Hurts art={key} pose={ps} side={side} under={under} name={name} file={file} inj={props.inj} />) : null; }
  function mount(file, seat, size) {
    var mw = size * w, mh = mw * 0.625;
    return (<React.Fragment>
      <img src={"/art/layers/rooster-" + name + "-" + file + ".webp"} alt="" draggable={false} style={Object.assign({}, img, { left: 0, top: 0, width: w, height: h, filter: props.tint && props.tint !== "none" ? props.tint : undefined })} />
      {hurts("r", file, true)}
      <img src={"/art/saddle-" + saddle + ".webp"} alt="" draggable={false} style={Object.assign({}, img, { left: seat[0] * w - mw / 2, top: seat[1] * h - mh * 0.4, width: mw, height: mh })} />
      {hurts("r", file)}
    </React.Fragment>);
  }
  function granny(file) { return (<React.Fragment><img src={"/art/layers/rider-" + name + "-" + file + ".webp"} alt="" draggable={false} style={Object.assign({}, img, { left: 0, top: 0, width: w, height: h })} />{hurts("g", file)}</React.Fragment>); }

  /* The fall: she leaves the saddle in an arc, turning over, and lands on her back; her lance goes its own way and the
     rooster is left standing. One set of elements from the hit to the end, so nothing jumps when the phase changes. */
  if (props.fall && R.poses.knocked && R.poses.fallen) {
    var K = R.poses.knocked, F = R.poses.fallen, M = MIDS[name] || MIDS.player, drop = POSE_KIT.fallen.drop, T = FALL;
    var hit = [M[0] * w, M[1] * h], down = [M[2] * w, M[3] * h], hx = K.head[0] * w, hy = (K.head[1] + HAT_SINK) * h - hh / 2;
    return (
      <span style={base}>
        <span style={Object.assign({}, full, { animation: hideAt(T.wait + 0.1) })}><span style={Object.assign({}, full, { transformOrigin: "50% 100%", "--p": 1, animation: "roosterSquash 0.3s ease-out both" })}>{mount("hit", K.seat, POSE_KIT.knocked.saddle)}</span></span>
        <span style={Object.assign({}, full, { animation: showAt(T.wait + 0.1) })}><span style={Object.assign({}, full, { transformOrigin: "72% 88%", animation: "roosterFreed 0.55s ease-out " + (T.wait + 0.1) + "s both, roosterStartle 0.3s ease-out " + T.land + "s" })}>{mount("fallen", F.seat, POSE_KIT.fallen.saddle)}</span></span>
        <Arc from={[(K.fist[0] - drop[0]) * w, (K.fist[1] - drop[1]) * h]} to={[0, 0]} up={0.8 * h} spin={[POSE_KIT.knocked.tilt - POSE_KIT.fallen.tilt, 360]} origin={[drop[0] * w, drop[1] * h]} wait={T.wait} time={T.land - T.wait + 0.3}>{lanceImg(drop, POSE_KIT.fallen.tilt)}</Arc>
        <span style={Object.assign({}, full, { animation: hideAt(T.land) })}>
          <Arc from={[0, 0]} to={[down[0] - hit[0] + 0.1 * w, down[1] - hit[1]]} up={0.5 * h} spin={[0, -360]} origin={hit} wait={T.wait} time={T.land - T.wait}>{granny("hit")}</Arc>
        </span>
        <span style={Object.assign({}, full, { animation: showAt(T.land) })}><span style={Object.assign({}, full, { transformOrigin: (M[2] * 100) + "% 82%", "--b": 0.1 * w + "px", "--u": -0.13 * h + "px", animation: "grannyBounce 0.42s linear " + T.land + "s both" })}>{granny("fallen")}</span></span>
        {hatSrc && (<span style={Object.assign({}, full, { animation: hideAt(T.land + 0.3) })}><Arc from={[0, 0]} to={[-0.2 * w, h * 0.86 - hy]} up={0.42 * h} spin={[0, -500]} origin={[hx, hy]} wait={T.wait} time={T.land - T.wait + 0.2}>
          <img src={hatSrc} alt="" draggable={false} style={Object.assign({}, img, { left: hx - hw / 2, top: hy - hh / 2, width: hw, height: hh })} /></Arc></span>)}
      </span>
    );
  }

  /* On the move (the match only): the whole mount, the rooster alone, the granny in her saddle, and the lance in her fist
     each have their own motion, so she sways on the rooster instead of the picture sliding along in one piece */
  if (props.move) {
    var mv = props.move;
    return (
      <span style={Object.assign({}, base, { "--p": mv.power == null ? 1 : mv.power })}>
        <span style={Object.assign({}, full, { transformOrigin: "50% 100%", animation: mv.mount || "none" })}>
          <span style={Object.assign({}, full, { transformOrigin: "50% 100%", animation: mv.rooster || "none" })}>{mount(f, rig.seat, rig.saddle)}</span>
          <span style={Object.assign({}, full, { transformOrigin: (rig.seat[0] * 100) + "% " + (rig.seat[1] * 100) + "%", animation: mv.rider || "none" })}>
            {granny(f)}
            <span style={Object.assign({}, full, { transformOrigin: (at[0] * 100) + "% " + (at[1] * 100) + "%", animation: mv.lance || "none" })}>{lanceImg(at, rig.tilt)}</span>
            {hat}
          </span>
        </span>
      </span>
    );
  }
  return (
    <span style={base}>
      {mount(f, rig.seat, rig.saddle)}{granny(f)}{lanceImg(at, rig.tilt)}
      {hat}
    </span>
  );
}

/* where a painted granny's fist closes in a pose, as shares of her picture */
export function fistAt(key, pose) { var r = rigOf(key, pose); return r ? r.poses[pose].fist : [0.64, 0.34]; }

/* every picture a rider needs, her dressings too, fetched ahead so no pose blinks in late */
export function artFiles(key, kit, inj) {
  if (!key) return [];
  var R = RIGS[key];
  if (!R) return Object.keys(FILE).map(function (p) { return riderSrc(key, p); });
  var name = R.name, out = ["/art/lance-" + artOf((kit && kit.lance) || "broom") + ".webp", "/art/saddle-" + artOf((kit && kit.saddle) || "teacosy") + ".webp"];
  Object.keys(FILE).forEach(function (p) { if (R.poses[p]) out.push("/art/layers/rooster-" + name + "-" + FILE[p] + ".webp", "/art/layers/rider-" + name + "-" + FILE[p] + ".webp"); else out.push(riderSrc(key, p)); });
  (inj || []).forEach(function (x) { if (hasWorn(x.id)) Object.keys(FILE).forEach(function (p) { if (R.poses[p]) out.push(wornFile(name, FILE[p], x.id)); }); });
  Object.keys(FILE).forEach(function (p) { if (R.poses[p]) out = out.concat(roosterFiles(name, FILE[p], inj)); });
  return out;
}
