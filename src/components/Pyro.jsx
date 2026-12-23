/* ═══ Pyro ═══ Fireworks, flame jets, spark fountains, confetti, petals and lightning for the big occasions, drawn on two
   canvases (light with trails; paper without). It plays a list of cues, timed in seconds from the moment it mounts:
   { t, k: "shell" | "flame" | "fountain" | "cannon" | "rain" | "flies" | "bolt", x, y, c: colours, s: size, d: seconds }
   x and y are shares of the screen. Each bang makes its own sound. Nothing is drawn for players who asked for less motion. */

import * as React from "react";
import { REDUCED_MOTION, LOW_END } from "./fx";
import { playBoom, playFlame } from "../sounds";

const { useEffect, useRef } = React;
var FEW = LOW_END ? 0.5 : 1;

/* a soft dot of each colour, painted once */
var dots = {};
function dot(c, soft) {
  var name = c + (soft ? "s" : ""); if (dots[name]) return dots[name];
  if (c.length === 4) c = "#" + c[1] + c[1] + c[2] + c[2] + c[3] + c[3]; /* the see-through edge needs six digits */
  var k = document.createElement("canvas"); k.width = k.height = 64;
  var g = k.getContext("2d"), r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  r.addColorStop(0, soft ? c : "#fff"); r.addColorStop(soft ? 0.3 : 0.18, soft ? c + "cc" : c); r.addColorStop(soft ? 0.65 : 0.45, c + "55"); r.addColorStop(1, c + "00");
  g.fillStyle = r; g.fillRect(0, 0, 64, 64);
  return (dots[name] = k);
}
var FIRE = ["#ffe066", "#ff9d1c", "#f2540c", "#a31212"];
function rnd(a, b) { return a + Math.random() * (b - a); }

export default function Pyro(props) {
  var lit = useRef(null), pap = useRef(null), cues = useRef(props.cues);
  useEffect(function () {
    if (REDUCED_MOTION || !lit.current) return;
    var A = lit.current, B = pap.current, W = A.offsetWidth, H = A.offsetHeight, q = Math.min(1.25, window.devicePixelRatio || 1);
    [A, B].forEach(function (c) { c.width = W * q; c.height = H * q; });
    var a = A.getContext("2d"), b = B.getContext("2d");
    var U = Math.min(W, H * 0.62), todo = cues.current.slice().sort(function (x, y) { return x.t - y.t; }), P = [], C = [], jets = [], raf = 0, t0 = null, last = 0, boomAt = -1, flameAt = -1;

    function spark(x, y, vx, vy, life, c, size, o) { P.push(Object.assign({ x: x, y: y, vx: vx, vy: vy, t: 0, life: life, c: c, size: size, g: 0.32, drag: 1.5 }, o)); }
    function burst(q1, now) {
      var c = q1.c, s = q1.s || 1, x = q1.x * W, y = q1.y * H, R = U * 0.62 * s, i, n = Math.round((q1.style === "willow" ? 64 : 74) * FEW * Math.min(1.3, s));
      for (i = 0; i < n; i++) {
        var an = (i / n) * Math.PI * 2 + rnd(-0.05, 0.05), v = q1.style === "ring" ? R * 1.5 : R * 1.7 * Math.sqrt(Math.random());
        if (q1.style === "willow") spark(x, y, Math.cos(an) * v * 0.8, Math.sin(an) * v * 0.8, rnd(1.5, 2.3), c[i % c.length], 5, { g: 0.4, drag: 1.5, tw: 1 });
        else spark(x, y, Math.cos(an) * v, Math.sin(an) * v, rnd(0.8, 1.35), c[i % c.length], 7 * s, { drag: 1.9, tw: i % 3 === 0 });
      }
      P.push({ glow: 1, x: x, y: y, vx: 0, vy: 0, t: 0, life: 0.45, c: c[0], size: R * 3.2 });
      if (now - boomAt > 0.16) { boomAt = now; playBoom(s); }
    }
    function fire(q1, now) {
      var c = q1.c || ["#fbbf24"], x = q1.x * W, y = q1.y * H, i, n;
      if (q1.k === "shell") { spark(x + rnd(-0.03, 0.03) * W, H * 0.46, 0, (y - H * 0.46) / 0.42, 0.42, "#ffd27a", 6, { g: 0, drag: 0, shell: q1 }); }
      else if (q1.k === "flame" || q1.k === "fountain") { jets.push({ q: q1, x: x, y: y, end: now + (q1.d || 0.5) }); if (q1.k === "flame" && now - flameAt > 0.12) { flameAt = now; playFlame(q1.s || 1); } }
      else if (q1.k === "flies") { for (i = 0; i < (q1.n || 40) * FEW; i++) spark(rnd(0, W), rnd(H * 0.3, H * 0.95), rnd(-12, 12), rnd(-14, 6), rnd(3, q1.d || 8), c[i % c.length], rnd(5, 9), { g: 0, drag: 0, fly: rnd(0, 6) }); }
      else if (q1.k === "bolt") {
        var pts = [[x, 0]], bx = x, by = 0; while (by < y) { by += H * rnd(0.03, 0.06); bx += W * rnd(-0.07, 0.07); pts.push([bx, by]); }
        P.push({ bolt: pts, t: 0, life: 0.3 }); P.push({ glow: 1, x: x, y: H * 0.1, vx: 0, vy: 0, t: 0, life: 0.4, c: "#bae6fd", size: H * 1.6 }); playBoom(1.4);
      } else { /* paper: a cannon shoots it across, rain lets it fall */
        n = (q1.n || 60) * FEW;
        for (i = 0; i < n; i++) C.push(q1.k === "cannon"
          ? { x: x, y: y, vx: (x < W / 2 ? 1 : -1) * rnd(0.1, 1.15) * W, vy: -rnd(0.5, 1.25) * H, c: c[i % c.length], w: rnd(5, 9), r: rnd(0, 6), s: rnd(4, 10), t: 0, life: rnd(2.4, 4), petal: q1.petal, wind: q1.wind || 0, wait: 0 }
          : { x: rnd(-0.1, 1.1) * W, y: -20, vx: rnd(-20, 20), vy: rnd(0.1, 0.2) * H, c: c[i % c.length], w: rnd(5, 10), r: rnd(0, 6), s: rnd(2, 7), t: 0, life: 9, petal: q1.petal, wind: q1.wind || 0, wait: rnd(0, q1.d || 3) });
      }
    }
    function step(ms) {
      if (t0 == null) { t0 = ms; last = ms; }
      var now = (ms - t0) / 1000, dt = Math.min(0.05, (ms - last) / 1000), i, p, k; last = ms;
      a.setTransform(q, 0, 0, q, 0, 0); b.setTransform(q, 0, 0, q, 0, 0); /* every frame: a browser short of memory may hand back a reset canvas */
      while (todo.length && todo[0].t <= now) fire(todo.shift(), now);
      /* light: the last frame fades instead of being wiped, which is what leaves the trails */
      a.globalCompositeOperation = "destination-out"; a.globalAlpha = 1; a.fillStyle = "rgba(0,0,0," + Math.min(0.5, dt * 11) + ")"; a.fillRect(0, 0, W, H); a.globalCompositeOperation = "lighter";
      jets = jets.filter(function (j) {
        var f = j.q.k === "flame", s = j.q.s || 1, m = (f ? 150 : 90) * dt * FEW, e;
        for (e = Math.floor(m) + (Math.random() < m % 1 ? 1 : 0); e > 0; e--) f
          ? P.push({ fire: j.q.c || FIRE, x: j.x + rnd(-5, 5), y: j.y, vx: rnd(-26, 26), vy: -rnd(0.36, 0.78) * H * s, t: 0, life: rnd(0.3, 0.55), size: U * 0.13 * s, g: 0, drag: 1.4 })
          : spark(j.x, j.y, rnd(-0.12, 0.12) * W, -rnd(0.45, 0.8) * H * s, rnd(0.6, 1.1), (j.q.c || ["#fde68a"])[e % (j.q.c || [1]).length], 4, { g: 0.95, drag: 0.6, tw: 1 });
        return now < j.end;
      });
      for (i = P.length - 1; i >= 0; i--) {
        p = P[i]; p.t += dt; k = p.t / p.life;
        if (k >= 1) { P[i] = P[P.length - 1]; P.pop(); if (p.shell) burst(p.shell, now); continue; }
        if (p.bolt) { if (k < 0.3 || (k > 0.45 && k < 0.7)) { a.globalAlpha = 1 - k; a.strokeStyle = "#f0f9ff"; a.lineWidth = 3; a.beginPath(); p.bolt.forEach(function (z, j) { if (j) a.lineTo(z[0], z[1]); else a.moveTo(z[0], z[1]); }); a.stroke(); } continue; }
        if (p.glow) { a.globalAlpha = 0.1 * (1 - k); a.drawImage(dot(p.c), p.x - p.size / 2, p.y - p.size / 2, p.size, p.size); continue; }
        var d = Math.max(0, 1 - p.drag * dt); p.vx *= d; p.vy = p.vy * d + (p.g || 0) * H * dt;
        if (p.fly != null) { p.vx += Math.cos(p.fly + p.t * 2) * 26 * dt; p.vy += Math.sin(p.fly * 2 + p.t * 1.6) * 26 * dt; }
        p.x += p.vx * dt; p.y += p.vy * dt;
        var sz = p.size, al = 1;
        if (p.fire) { sz = p.size * (1.15 - k * 0.8); a.globalCompositeOperation = "source-over"; a.globalAlpha = 0.5 * (1 - k * 0.7); a.drawImage(dot(p.fire[Math.min(p.fire.length - 1, Math.floor(k * p.fire.length))], 1), p.x - sz / 2, p.y - sz / 2, sz, sz); a.globalCompositeOperation = "lighter"; continue; }
        if (p.fly != null) al = 0.35 + 0.65 * Math.abs(Math.sin(p.fly + p.t * 2.2)); else { al = k < 0.55 ? Math.min(1, 0.12 + k * 7) : (1 - k) / 0.45; if (p.shell) al = 1; if (p.tw && Math.random() < 0.3) al *= 0.25; }
        a.globalAlpha = al; a.drawImage(dot(p.c), p.x - sz, p.y - sz, sz * 2, sz * 2);
      }
      b.clearRect(0, 0, W, H);
      for (i = C.length - 1; i >= 0; i--) {
        p = C[i]; if (p.wait > 0) { p.wait -= dt; continue; }
        p.t += dt; if (p.t > p.life || p.y > H + 20) { C[i] = C[C.length - 1]; C.pop(); continue; }
        p.vx += (p.wind * W - p.vx) * (p.wind ? 1.2 : 1.6) * dt; p.vy += (H * 0.17 - p.vy) * 1.9 * dt;
        p.x += (p.vx + Math.sin(p.t * p.s) * 26) * dt; p.y += p.vy * dt; p.r += p.s * dt;
        b.save(); b.translate(p.x, p.y); b.rotate(p.r); b.scale(1, Math.max(0.15, Math.abs(Math.cos(p.r * 1.7)))); b.fillStyle = p.c; b.globalAlpha = Math.min(1, (p.life - p.t) * 2);
        if (p.petal) { b.beginPath(); b.ellipse(0, 0, p.w * 0.8, p.w * 0.5, 0, 0, 7); b.fill(); } else b.fillRect(-p.w / 2, -p.w * 0.35, p.w, p.w * 0.7);
        b.restore();
      }
      if (todo.length || P.length || C.length || jets.length) raf = requestAnimationFrame(step); else { a.globalCompositeOperation = "source-over"; a.clearRect(0, 0, W, H); }
    }
    raf = requestAnimationFrame(step);
    return function () { cancelAnimationFrame(raf); };
  }, []);
  if (REDUCED_MOTION) return null;
  var full = { position: "absolute", left: 0, top: 0, width: "100%", height: "100%", pointerEvents: "none" };
  return (<React.Fragment>
    <canvas ref={lit} aria-hidden style={Object.assign({}, full, { zIndex: props.zIndex == null ? 3 : props.zIndex })} />
    <canvas ref={pap} aria-hidden style={Object.assign({}, full, { zIndex: props.paperZ || 9 })} />
  </React.Fragment>);
}

/* ── ready-made cues ── */
/* a row of flame jets along the front rail */
export function flames(t, xs, o) { return xs.map(function (x, i) { return Object.assign({ t: t + i * ((o && o.gap) || 0), k: "flame", x: x, y: 0.465, d: 0.45, s: 1 }, o); }); }
/* n fireworks over the stands from t0 to t1 */
export function salvo(t0, t1, n, colours, o) {
  var X = [0.24, 0.76, 0.5, 0.14, 0.86, 0.38, 0.64], Y = [0.16, 0.12, 0.09, 0.24, 0.22, 0.19, 0.26], out = [];
  for (var i = 0; i < n; i++) out.push(Object.assign({ t: t0 + (n > 1 ? (t1 - t0) * i / (n - 1) : 0), k: "shell", x: X[i % 7], y: Y[i % 7], c: [colours[i % colours.length], colours[i % colours.length], colours[(i + 1) % colours.length]], s: 0.8 + (i % 3) * 0.2, style: ["peony", "willow", "ring"][i % 3] }, o));
  return out;
}
