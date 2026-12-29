/* ═══ KnitterFeed ═══ 🧶 Knitter, the granny social network: an app of its own over the whole screen, opened from Home.
   Every week's knits from the papers you still have, newest first, with selfies, likes you can give, comments you can
   open, and whatever the app thinks a granny needs (engine/knitExtras). For the pleasure of it: nothing here moves the game. */

import { useState, useRef } from "react";
import { createPortal } from "react-dom";
import { motion } from "framer-motion";
import Selfie from "./Selfie";
import Icon from "./Icons";
import { fmtFollowers as fmtK } from "../engine/social";
import { commentsOf, extraOf, knitSeed } from "../engine/knitExtras";
import { isAdsOn } from "../engine/ads";
import { Face, PLAYER_PALETTE as BASE_PAL, paletteFor, withKit } from "./Rider";
import { REDUCED_MOTION } from "./fx";
import { playClick } from "../sounds";
import { BODY, HEAD } from "../ui/theme";

var TEAL = "#0e7490", INK = "#1f2937", SOFT = "#526071", WOOL = ["#e11d48", "#0891b2", "#d97706", "#7c3aed", "#15803d", "#be185d"];
/* knitted stitches, for the top of the app */
var STITCH = "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='14' height='12'%3E%3Cpath d='M1 1 L7 8 L13 1 M1 7 L7 14 L13 7 M1 -5 L7 2 L13 -5' fill='none' stroke='%23fff' stroke-opacity='.2' stroke-width='3.4' stroke-linecap='round'/%3E%3C/svg%3E\")";
var CARD = { background: "#fff", borderRadius: 20, overflow: "hidden", boxShadow: "0 1px 2px rgba(15,60,75,0.08), 0 6px 16px rgba(15,60,75,0.09)" };

/* hashtags are doors: a tap keeps only the knits that use one */
function Text(props) {
  return (<span>{String(props.t || "").split(/(#[A-Za-z0-9_]+)/g).map(function (p, i) { return p.charAt(0) === "#" ? (<button key={i} onClick={function () { props.onTag(p); }} style={{ border: "none", background: "none", padding: 0, font: "inherit", fontWeight: 800, color: TEAL, cursor: "pointer" }}>{p}</button>) : p; })}</span>);
}
function Ring(props) {
  var s = props.size || 44;
  return (<span style={{ width: s + 7, height: s + 7, borderRadius: "50%", flexShrink: 0, display: "inline-flex", alignItems: "center", justifyContent: "center", border: "2.5px dashed " + WOOL[(props.id || 0) % WOOL.length], boxSizing: "border-box" }}>{props.children}</span>);
}
function Heart(props) {
  return (<svg width="23" height="23" viewBox="0 0 24 24" aria-hidden><path d="M12 20.5C5 15.6 2.6 12 2.6 8.6 2.6 5.8 4.8 3.8 7.4 3.8c1.9 0 3.6 1 4.6 2.7 1-1.7 2.7-2.7 4.6-2.7 2.6 0 4.8 2 4.8 4.8 0 3.4-2.4 7-9.4 11.9z" fill={props.on ? "#e11d48" : "none"} stroke={props.on ? "#e11d48" : SOFT} strokeWidth="2" strokeLinejoin="round" /></svg>);
}
var ACT = { display: "inline-flex", alignItems: "center", gap: 6, minHeight: 44, border: "none", background: "none", padding: "0 6px", cursor: "pointer", fontFamily: BODY, fontSize: 14.5, fontWeight: 800, color: SOFT };

function Knit(props) {
  var k = props.k, pal = k.isP ? props.myPal : paletteFor(k.id, k.rank || 500), says = commentsOf(k, props.seed), _o = useState(false), open = _o[0], setOpen = _o[1], on = !!k.mine;
  return (
    <motion.article initial={REDUCED_MOTION ? false : { opacity: 0, y: 14 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.1 }} transition={{ duration: 0.3 }} style={CARD}>
      <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "12px 14px 0" }}>
        <Ring id={k.fan ? 1 : k.id}>{k.fan ? (<Icon name="rooster" size={30} />) : (<Face palette={pal} size={42} />)}</Ring>
        <div style={{ minWidth: 0, flex: 1 }}>
          <div style={{ fontFamily: HEAD, fontWeight: 600, fontSize: 16, lineHeight: 1.2, color: INK }}>{k.name}{k.isP && (<span style={{ marginLeft: 6, fontFamily: BODY, fontSize: 12, fontWeight: 900, color: "#fff", background: TEAL, borderRadius: 7, padding: "1px 7px" }}>You</span>)}</div>
          <div style={{ fontSize: 12.5, fontWeight: 700, color: SOFT }}>{k.handle || "@" + (k.name || "").split(" ")[0] + "Jousts"}{!k.fan && !k.isP && k.rank <= 10 ? " · world #" + k.rank : ""}</div>
        </div>
      </div>
      <div style={{ padding: "9px 14px 11px", fontSize: 15.5, fontWeight: 600, lineHeight: 1.42, color: INK }}><Text t={k.text} onTag={props.onTag} /></div>
      {k.photo && (<Selfie seed={k.photo.seed} text={k.photo.place} who={k.photo.who || undefined} palette={pal} h={236} flat />)}
      <div style={{ display: "flex", gap: 8, padding: "2px 9px 3px" }}>
        <button aria-pressed={on} aria-label="Like" onClick={function () { playClick(); props.onLike(); }} style={Object.assign({}, ACT, { color: on ? "#be123c" : SOFT })}>
          <motion.span key={on ? "y" : "n"} initial={on && !REDUCED_MOTION ? { scale: 0.5 } : false} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 520, damping: 12 }} style={{ display: "inline-flex" }}><Heart on={on} /></motion.span>{fmtK(k.likes + (on ? 1 : 0))}</button>
        <button disabled={!says.length} aria-expanded={open} onClick={function () { setOpen(!open); }} style={Object.assign({}, ACT, says.length ? {} : { cursor: "default", opacity: 0.7 })}>{says.length ? (open ? "Hide comments" : says.length === 1 ? "1 comment" : says.length + " comments") : "No comments. Bless her."}</button>
      </div>
      {open && (<div style={{ padding: "2px 14px 13px", display: "flex", flexDirection: "column", gap: 7 }}>
        {says.map(function (c, i) { return (<div key={i} style={{ alignSelf: "flex-start", maxWidth: "92%", padding: "7px 12px 8px", borderRadius: "4px 15px 15px 15px", background: "#eaf5f7", fontSize: 14, fontWeight: 600, lineHeight: 1.35, color: INK }}><b style={{ fontWeight: 900 }}>{c.name}</b><br /><Text t={c.text} onTag={props.onTag} /></div>); })}
      </div>)}
    </motion.article>
  );
}

/* the app being helpful */
function Extra(props) {
  var x = props.x, _d = useState(false), done = _d[0], setDone = _d[1], wool = { background: "#fff7ed", borderRadius: 20, padding: "14px 16px", border: "2px dashed #fdba74", color: INK };
  if (x.kind === "ad") { var img = x.ad.img.replace(/\.png$/, ["joint-gold", "neuro-wool", "widow-finder"].indexOf(x.ad.id) >= 0 ? ".webp" : ".jpg");
    return (<div style={CARD}><div style={{ padding: "10px 14px 8px", fontSize: 13, fontWeight: 800, color: SOFT }}>Sponsored. You looked at a cardigan once.</div><img src={img} alt={x.ad.text} loading="lazy" style={{ display: "block", width: "78%", margin: "0 auto 14px", borderRadius: 12 }} /></div>); }
  if (x.kind === "memory") return (<div style={wool}><div style={{ fontFamily: HEAD, fontWeight: 600, fontSize: 16, color: "#9a3412" }}>A memory for you</div><div style={{ fontSize: 15, fontWeight: 600, lineHeight: 1.4, marginTop: 4 }}>{x.text}</div></div>);
  if (x.kind === "know") return (<div style={wool}><div style={{ fontFamily: HEAD, fontWeight: 600, fontSize: 16, color: "#9a3412" }}>Grannies you may know</div>
    {x.who.map(function (w) { return (<div key={w.a.id} style={{ display: "flex", alignItems: "center", gap: 10, marginTop: 10 }}><Face palette={paletteFor(w.a.id, w.a.rank || 500)} size={40} /><div style={{ minWidth: 0, lineHeight: 1.3 }}><b style={{ fontSize: 14.5, fontWeight: 900 }}>{w.a.name}</b><div style={{ fontSize: 13.5, fontWeight: 600, color: SOFT }}>{w.why}</div></div></div>); })}</div>);
  return (<div style={wool}><div style={{ fontFamily: HEAD, fontWeight: 600, fontSize: 16, color: "#9a3412" }}>{x.c[0]}</div><div style={{ fontSize: 15, fontWeight: 600, lineHeight: 1.4, marginTop: 4 }}>{done ? x.c[3] : x.c[1]}</div>
    {!done && (<button onClick={function () { playClick(); setDone(true); }} style={{ marginTop: 10, minHeight: 44, padding: "0 20px", border: "none", borderRadius: 22, background: "#ea580c", color: "#fff", fontFamily: HEAD, fontWeight: 600, fontSize: 15, cursor: "pointer" }}>{x.c[2]}</button>)}</div>);
}

/* issues: the papers still kept (each carries its week's knits); onLike(issue index, knit index) */
export default function KnitterFeed(props) {
  var issues = props.issues || [], myPal = withKit(BASE_PAL, props.kit), box = useRef(null), _t = useState(null), tag = _t[0], setTag = _t[1], gain = props.gain || 0;
  function pick(t) { setTag(t === tag ? null : t); if (box.current) box.current.scrollTop = 0; }
  var count = {}, weeks = issues.map(function (it, i) {
    var all = (it.knits || []).map(function (k, j) { (String(k.text).match(/#[A-Za-z0-9_]+/g) || []).forEach(function (t) { count[t] = (count[t] || 0) + 1; }); return { k: k, i: i, j: j, seed: knitSeed(it.at ? Math.floor(it.at / 1000) : i * 97, j) }; });
    return { it: it, all: all };
  });
  var tags = Object.keys(count).sort(function (a, b) { return count[b] - count[a]; }).slice(0, 8); if (tag && tags.indexOf(tag) < 0) tags.unshift(tag);
  var shown = weeks.map(function (w) { return Object.assign({}, w, { all: tag ? w.all.filter(function (x) { return String(x.k.text).split(/[^A-Za-z0-9_#]+/).indexOf(tag) >= 0; }) : w.all }); }).filter(function (w) { return w.all.length; });
  return createPortal(
    <motion.div role="dialog" aria-label="Knitter" initial={REDUCED_MOTION ? { opacity: 0 } : { y: "100%" }} animate={{ y: 0, opacity: 1 }} transition={{ duration: 0.28, ease: [0.2, 0.8, 0.3, 1] }}
      ref={box} style={{ position: "fixed", inset: 0, zIndex: 900, overflowY: "auto", overflowX: "hidden", overscrollBehavior: "contain", background: "#dcedf0", fontFamily: BODY }}>
      <div style={{ maxWidth: 520, margin: "0 auto", minHeight: "100%", background: "#eaf5f7" }}>
        <header style={{ position: "sticky", top: 0, zIndex: 3, background: STITCH + ", " + TEAL, color: "#fff", boxShadow: "0 3px 10px rgba(8,51,68,0.3)" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 9, padding: "calc(env(safe-area-inset-top) + 8px) 8px 8px 14px" }}>
            <Icon name="yarn" size={30} /><span style={{ fontFamily: HEAD, fontWeight: 700, fontSize: 25, lineHeight: 1 }}>Knitter</span>
            <button aria-label="Close Knitter" onClick={props.onClose} style={{ marginLeft: "auto", width: 44, height: 44, border: "none", borderRadius: 22, background: "rgba(8,51,68,0.35)", color: "#fff", fontSize: 21, fontWeight: 700, cursor: "pointer" }}>✕</button>
          </div>
        </header>
        <div style={{ background: TEAL, color: "#fff", padding: "4px 16px 18px", display: "flex", alignItems: "center", gap: 13 }}>
          <span style={{ borderRadius: "50%", border: "3px solid #fff", display: "inline-flex" }}><Face palette={myPal} size={62} /></span>
          <div style={{ minWidth: 0 }}><div style={{ fontFamily: HEAD, fontWeight: 600, fontSize: 19, lineHeight: 1.15 }}>{props.name}</div>
            <div style={{ fontSize: 15, fontWeight: 800, marginTop: 3 }}>{fmtK(props.followers)} followers{gain ? (<span style={{ fontWeight: 700, color: "#cffafe" }}>, {gain > 0 ? "+" + fmtK(gain) : "−" + fmtK(-gain)} this week</span>) : null}</div>
            <div style={{ fontSize: 13, fontWeight: 600, color: "#cffafe", marginTop: 2 }}>Most of them awake.</div></div>
        </div>
        {tags.length > 0 && (<div style={{ display: "flex", gap: 7, overflowX: "auto", padding: "12px 12px 2px" }}>{tags.map(function (t) { var on = t === tag; return (<button key={t} aria-pressed={on} onClick={function () { pick(t); }} style={{ flexShrink: 0, minHeight: 38, padding: "0 14px", border: "none", borderRadius: 19, background: on ? TEAL : "#fff", color: on ? "#fff" : TEAL, fontFamily: BODY, fontWeight: 800, fontSize: 13.5, cursor: "pointer" }}>{t}{on ? " ✕" : ""}</button>); })}</div>)}
        <div style={{ display: "flex", flexDirection: "column", gap: 12, padding: "12px 12px 40px" }}>
          {!shown.length && (<div style={{ padding: "50px 24px", textAlign: "center", fontSize: 16, fontWeight: 700, color: SOFT, lineHeight: 1.4 }}>Nobody has posted yet. The grannies start after your first tournament, once somebody finds their glasses.</div>)}
          {shown.map(function (w, wi) {
            var authors = w.all.map(function (x) { return x.k; }).filter(function (k, i, a) { return !k.isP && !k.fan && a.findIndex(function (z) { return z.id === k.id; }) === i; });
            var x = !tag && w.all.length ? extraOf(wi, (w.all[0].seed % 9973) + wi, authors, isAdsOn()) : null, cut = Math.min(3, w.all.length);
            var row = function (e) { return (<Knit key={e.i + "-" + e.j} k={e.k} seed={e.seed} myPal={myPal} onTag={pick} onLike={function () { props.onLike(e.i, e.j); }} />); };
            return [(<div key={"w" + wi} style={{ fontFamily: HEAD, fontWeight: 600, fontSize: 15, color: SOFT, padding: wi ? "10px 4px 0" : "0 4px" }}>{w.it.wk}, season {w.it.s}</div>)].concat(w.all.slice(0, cut).map(row), x ? [(<Extra key={"x" + wi} x={x} />)] : [], w.all.slice(cut).map(row));
          })}
          {shown.length > 0 && (<div style={{ textAlign: "center", fontSize: 14, fontWeight: 700, color: SOFT, padding: "12px 20px" }}>That's everything. Go outside. Take a hat.</div>)}
        </div>
      </div>
    </motion.div>, document.body);
}
