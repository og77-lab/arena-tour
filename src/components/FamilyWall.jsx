/* ═══ FamilyWall ═══ The hallway at home: the same wallpaper as in the torch film, and every granny of your family who rode before
   you, framed and nailed up (the latest biggest). Each was photographed on the ground of her greatest title. You're not
   framed yet: a snapshot, taped up. Tap a picture to take it down: her whole career (CareerRecord) and her film again. */

import { motion, AnimatePresence } from "framer-motion";
import { PLAYER_PALETTE, withKit, lookPalette } from "./Rider";
import { LiveRider, ArenaPic } from "./introKit";
import { arenaName } from "./artSprites";
import { SLAMS } from "../engine/events";
import { REDUCED_MOTION } from "./fx";
import { C, HEAD, button2, title2 } from "../ui/theme";
import { useState, useEffect } from "react";
import { careerNumbers, crownsOf, filmOf } from "../engine/family";
import { enterGala, leaveGala, hushGala, loadOpening } from "../music";
import RetireCeremony from "./RetireCeremony";
import CareerRecord from "./CareerRecord";
import Room from "./Room";
import Icon from "./Icons";

/* 0 = the granny who retired last, 1 = her mother… */
function relation(k) { return k === 0 ? "Granny" : k <= 3 ? "Great-" + Array(k).join("great-") + "granny" : "Great ×" + k + " granny"; }

/* where the photograph was taken: the ground of the biggest event she won */
function groundOf(r) {
  var tt = r.tt || {}, t = [5, 4, 3, 2, 1, 0].filter(function (x) { return tt[x]; })[0] || 0, k = 0;
  if (t === 5) { while (k < 3 && !((r.gsSet || 0) & (1 << k))) k++; if (!((r.gsSet || 0) & (1 << k))) k = 0; return arenaName(5, SLAMS[k].cond, SLAMS[k].name); }
  return arenaName(t, "classic", r.name);
}
/* the photograph itself: old ones have browned */
function Photo(props) {
  var r = props.r, w = props.w, h = w * 0.86;
  return (
    <span style={{ position: "relative", display: "block", width: w, height: h, overflow: "hidden", background: "#cdb58c", filter: props.me ? "none" : "sepia(0.62) saturate(0.85) brightness(1.03)" }}>
      <ArenaPic arena={groundOf(r)} top={-w * 0.06} />
      <span style={{ position: "absolute", left: w * 0.05, bottom: w * 0.035 }}><LiveRider palette={withKit(props.me ? PLAYER_PALETTE : lookPalette(r.look), r.kit)} width={w * 0.9} still={true} /></span>
      <span style={{ position: "absolute", inset: 0, boxShadow: props.me ? "none" : "inset 0 0 " + w * 0.2 + "px rgba(60,30,8,0.6)" }} />
      {/* the light on the glass */}
      {!props.me && (<span style={{ position: "absolute", inset: 0, background: "linear-gradient(115deg,rgba(255,255,255,0.28) 0,rgba(255,255,255,0.06) 26%,transparent 27%,transparent 62%,rgba(255,255,255,0.09) 63%,transparent 76%)" }} />)}
    </span>
  );
}
/* gilt, walnut, brass-and-green, black lacquer: nobody in this family ever matched a frame */
var FRAMES = ["linear-gradient(135deg,#b45309,#fbbf24 30%,#92400e 55%,#fde68a 78%,#b45309)", "linear-gradient(135deg,#6b3f1f,#a9713d 35%,#5a3418 65%,#8a5828)", "linear-gradient(135deg,#d6b25e,#fff0bd 35%,#9c7a2e 65%,#ecd28a)", "linear-gradient(135deg,#2b211c,#5b4a40 35%,#1c1512 65%,#43362e)"];
var WALLPAPER = "repeating-linear-gradient(90deg,#7c2d3c 0 26px,#702636 26px 52px)";
function Hung(props) {
  var r = props.r, w = props.w, b = Math.round(w * 0.075), hook = Math.round(w * 0.17);
  return (
    <button onClick={props.onClick} aria-label={r.name + ", take her picture down"} style={{ position: "relative", display: "block", width: w, padding: hook + "px 0 0", border: "none", background: "none", cursor: "pointer", fontFamily: "inherit", transform: "rotate(" + props.tilt + "deg)", transformOrigin: "50% 0" }}>
      {/* the nail and the string */}
      <svg aria-hidden viewBox="0 0 100 20" preserveAspectRatio="none" style={{ position: "absolute", left: "22%", top: 4, width: "56%", height: hook }}><path d="M0 20 L50 1 L100 20" fill="none" stroke="#e8d3a2" strokeWidth="1.6" vectorEffect="non-scaling-stroke" /></svg>
      <span aria-hidden style={{ position: "absolute", left: "50%", top: 0, width: 10, height: 10, marginLeft: -5, borderRadius: 5, background: "radial-gradient(circle at 35% 30%,#fff,#a8a29e 55%,#57534e)", boxShadow: "0 2px 3px rgba(0,0,0,0.5)" }} />
      <span style={{ position: "relative", display: "block", padding: b, borderRadius: 5, background: FRAMES[props.frame % FRAMES.length], boxShadow: "0 14px 22px rgba(20,4,8,0.55), 0 3px 5px rgba(20,4,8,0.5), inset 0 0 0 1.5px rgba(255,255,255,0.28), inset 0 0 0 " + (b - 3) + "px rgba(0,0,0,0.05)" }}>
        <span style={{ display: "block", padding: Math.round(w * 0.028), background: "#f6ecd6", boxShadow: "inset 0 2px 5px rgba(40,18,4,0.45)" }}><Photo r={r} w={w - 2 * b - 2 * Math.round(w * 0.028)} /></span>
        {r.hof && (<span aria-hidden style={{ position: "absolute", right: -7, top: -9, width: 36, height: 36, borderRadius: 18, display: "flex", alignItems: "center", justifyContent: "center", background: "radial-gradient(circle at 40% 30%,#fff7d6,#fbbf24)", boxShadow: "0 3px 6px rgba(20,4,8,0.5)" }}><Icon name="crown" size={23} /></span>)}
      </span>
      {/* the brass plate */}
      <span style={{ position: "relative", display: "block", width: "fit-content", maxWidth: "104%", boxSizing: "border-box", margin: "-" + Math.round(b * 0.55) + "px auto 0", padding: props.big ? "6px 15px 7px" : "5px 10px 6px", borderRadius: 4, background: "linear-gradient(180deg,#fbe7a8,#d4a63f)", color: "#3f2a1d", textAlign: "center", boxShadow: "0 3px 6px rgba(20,4,8,0.45), inset 0 1px 0 rgba(255,255,255,0.7)" }}>
        <span style={{ display: "block", fontFamily: HEAD, fontWeight: 600, fontSize: props.big ? 20 : 15.5, lineHeight: 1.15, overflowWrap: "anywhere" }}>{r.name}</span>
        <span style={{ display: "block", fontSize: props.big ? 14 : 13, fontWeight: 800, lineHeight: 1.25 }}>{props.big ? "Seasons " + r.s0 + "–" + r.s1 + ", best #" + r.peak : "S" + r.s0 + "–" + r.s1 + ", #" + r.peak}</span>
      </span>
    </button>
  );
}
/* the one still riding: a colour snapshot, taped up until she earns a nail */
function Snap(props) {
  var r = props.r, w = props.w, tape = { position: "absolute", top: -9, width: w * 0.3, height: 21, background: "rgba(253,240,190,0.78)", boxShadow: "0 1px 3px rgba(20,4,8,0.3)" };
  return (
    <button onClick={props.onClick} aria-label={r.name + ", riding now"} style={{ position: "relative", display: "block", width: w, boxSizing: "border-box", marginTop: 14, padding: Math.round(w * 0.05) + "px " + Math.round(w * 0.05) + "px 10px", border: "none", borderRadius: 2, background: "#fffdf8", boxShadow: "0 8px 14px rgba(20,4,8,0.42)", cursor: "pointer", fontFamily: "inherit", color: C.text, transform: "rotate(" + props.tilt + "deg)" }}>
      <Photo r={r} w={w - 2 * Math.round(w * 0.05)} me />
      <span aria-hidden style={Object.assign({}, tape, { left: -8, transform: "rotate(-32deg)" })} /><span aria-hidden style={Object.assign({}, tape, { right: -8, transform: "rotate(30deg)" })} />
      <span style={{ display: "block", marginTop: 8, fontFamily: HEAD, fontWeight: 600, fontSize: 15.5, lineHeight: 1.15, overflowWrap: "anywhere" }}>{r.name}</span>
      <span style={{ display: "block", marginTop: 1, fontSize: 13, fontWeight: 800, color: C.textSoft }}>Riding now</span>
    </button>
  );
}
/* fills a gap, as in every hallway: the cross-stitch */
function Sampler(props) {
  var w = props.w;
  return (
    <div aria-hidden style={{ width: w * 0.86, boxSizing: "border-box", marginTop: 26, padding: 9, background: FRAMES[1], borderRadius: 4, boxShadow: "0 10px 16px rgba(20,4,8,0.45)", transform: "rotate(-1.5deg)" }}>
      <div style={{ padding: "13px 8px 12px", textAlign: "center", color: "#9f1239", fontFamily: HEAD, fontWeight: 600, fontSize: 17, lineHeight: 1.25, backgroundColor: "#f8f0dc", backgroundImage: "repeating-linear-gradient(0deg,rgba(120,90,40,0.13) 0 1px,transparent 1px 4px),repeating-linear-gradient(90deg,rgba(120,90,40,0.13) 0 1px,transparent 1px 4px)", boxShadow: "inset 0 2px 5px rgba(40,18,4,0.4)" }}>
        <Icon name="rooster" size={34} /><div style={{ marginTop: 4 }}>Home<br />Sweet Coop</div>
      </div>
    </div>
  );
}

/* the passing of the torch once more, as it was: whoever took over from her, and the wall as it hung that day */
function Again(props) {
  var S = props.S, k = props.k, F = S.family, r = F[k], next = F[k + 1];
  useEffect(function () { enterGala(); hushGala(true); return leaveGala; }, []);
  return (<RetireCeremony z={1100} rec={r} film={filmOf(r, S)} family={F.slice(0, k)} S={S} name={r.name} heir={next ? next.name : S.pName} heirLook={(next ? next.look : S.player.look) || 0} look={r.look || 0} kit={r.kit}
    career={{ y: r.y, s0: r.s0, s1: r.s1, peak: r.peak, titles: r.titles || 0, gs: r.gsTitles || 0, mst: r.mst || 0, tt: r.tt || {}, hof: r.hof || null }} onDone={props.onDone} />);
}

export default function FamilyWall(props) {
  var _f = useState(null), film = _f[0], setFilm = _f[1];
  var _o = useState(null), down = _o[0], setDown = _o[1]; /* the picture taken off the wall: 0 = the latest, -1 = you */
  useEffect(function () { if ((props.S.family || []).length) loadOpening("torch"); }, []); /* ready before anyone asks for it */
  var S = props.S, fam = (S.family || []).slice().reverse();
  var peak = Math.min.apply(null, [(S.player.best || {}).rank || 1001].concat((S.player.rankHist || []).filter(function (x) { return x > 0; })));
  var me = Object.assign({ name: S.pName, s0: Math.max(1, S.sNum - (S.player.y || S.sNum) + 1), peak: peak, titles: (S.player.best || {}).titles || 0, kit: S.player.kit }, careerNumbers(S, peak));
  function rec(k) { return k < 0 ? me : Object.assign({}, fam[k], { crowns: crownsOf(S, fam[k].s0, fam[k].s1) }); }
  var W = Math.min(520, window.innerWidth / (parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--z")) || 1)), big = Math.round(Math.min(300, W * 0.66)), small = Math.round(Math.min(208, W * 0.405));
  /* two columns under the big one; an odd gap gets the cross-stitch */
  var cells = fam.slice(1).map(function (r, i) { return { k: i + 1 }; }).concat([{ k: -1 }]); if (cells.length % 2) cells.push({ filler: 1 });
  var cols = [0, 1].map(function (c) { return cells.filter(function (x, i) { return i % 2 === c; }); });
  var r = down != null ? rec(down) : null;
  var over = (
    <AnimatePresence>{r && (
      <motion.div key="down" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.16 }} onClick={function () { setDown(null); }} style={{ position: "absolute", inset: 0, overflowY: "auto", background: "rgba(24,6,12,0.72)" }}>
        <motion.div role="dialog" aria-label={r.name} onClick={function (e) { e.stopPropagation(); }} initial={REDUCED_MOTION ? false : { y: 60, scale: 0.92, rotate: -3 }} animate={{ y: 0, scale: 1, rotate: 0 }} transition={{ type: "spring", stiffness: 320, damping: 26 }}
          style={{ position: "relative", width: "calc(100% - 24px)", maxWidth: 420, boxSizing: "border-box", margin: "calc(env(safe-area-inset-top) + 14px) auto 24px", padding: 9, borderRadius: 7, background: down < 0 ? "#fffdf8" : FRAMES[down % FRAMES.length], boxShadow: "0 24px 50px rgba(0,0,0,0.6), inset 0 0 0 1.5px rgba(255,255,255,0.28)" }}>
          <div style={{ background: "#fffdf6", overflow: "hidden" }}>
            <div style={{ display: "flex", justifyContent: "center", padding: "14px 0 0" }}><span style={{ padding: 5, background: "#fff", boxShadow: "0 2px 7px rgba(40,18,4,0.35)" }}><Photo r={r} w={Math.round(Math.min(300, W * 0.7))} me={down < 0} /></span></div>
            <div style={{ padding: "13px 14px 15px" }}>
              <div style={{ textAlign: "center", marginBottom: 13 }}>
                <div style={{ fontSize: 14, fontWeight: 800, color: C.goldInk }}>{down < 0 ? "Riding now" : relation(down)}</div>
                <div style={Object.assign(title2(25), { overflowWrap: "anywhere" })}>{r.name}</div>
                <div style={{ fontSize: 14, fontWeight: 700, color: C.textSoft, marginTop: 3 }}>{down < 0 ? "Season " + r.s0 + " to now" : "Seasons " + r.s0 + "–" + r.s1 + ", " + r.y + " on tour"}</div>
                {r.hof && (<div style={{ display: "inline-flex", alignItems: "center", gap: 6, marginTop: 7, padding: "5px 12px", borderRadius: 999, background: "#fde68a", fontSize: 14, fontWeight: 900 }}><Icon name="crown" size={18} />Hall of Fame</div>)}
              </div>
              <CareerRecord r={r} />
              {down >= 0 && (<button onClick={function () { setFilm(fam.length - 1 - down); }} style={button2("gold", { width: "100%", marginTop: 14 })}>▶ Watch her film</button>)}
              <button onClick={function () { setDown(null); }} style={button2("ghost", { width: "100%", marginTop: 10 })}>{down < 0 ? "Tape it back up" : "Hang her back up"}</button>
            </div>
          </div>
        </motion.div>
      </motion.div>)}</AnimatePresence>
  );
  function cell(x, c, i) { return x.filler ? (<Sampler key="s" w={small} />) : x.k < 0 ? (<Snap key="me" r={me} w={small} tilt={c ? 3 : -3} onClick={function () { setDown(-1); }} />) : (<Hung key={x.k} r={rec(x.k)} w={small} frame={x.k} tilt={[-1.6, 1.8, 1.1, -2][(c + i * 2) % 4]} onClick={function () { setDown(x.k); }} />); }
  return (<>
    {film != null && (<Again S={S} k={film} onDone={function () { setFilm(null); }} />)}
    <Room label="The family wall" still={film != null} onClose={props.onClose} onBack={down != null ? function () { setDown(null); } : null} over={over}>
      {/* the wallpaper runs from the picture rail down to the skirting */}
      <div style={{ position: "relative", display: "flex", flexDirection: "column", margin: "calc(-10px - env(safe-area-inset-top)) -10px calc(-28px - env(safe-area-inset-bottom))", minHeight: "calc(100vh / var(--z, 1))", background: WALLPAPER, overflow: "hidden" }}>
        <div aria-hidden style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse 75% 420px at 50% 210px,rgba(255,214,140,0.34),transparent 72%)", pointerEvents: "none" }} />
        <div style={{ position: "relative", padding: "calc(env(safe-area-inset-top) + 16px) 62px 13px 16px", background: "linear-gradient(180deg,#4a1522,#5b1c2b)" }}>
          <div style={title2(26, "#fff")}>The family wall</div>
          <div style={{ fontSize: 14, fontWeight: 700, lineHeight: 1.4, color: "#fcd9a0", marginTop: 4 }}>{fam.length ? "Tap a picture to take it down" : "You're the first of the family on this tour. From season 15 on tour you can retire at the gala, and your portrait goes up here."}</div>
        </div>
        <div aria-hidden style={{ position: "relative", height: 13, background: "linear-gradient(180deg,#f3ddb0,#a9713d 45%,#5a3418)", boxShadow: "0 5px 9px rgba(20,4,8,0.5)" }} />
        <div style={{ position: "relative", flex: 1, padding: "20px 0 34px" }}>
          {!fam.length && (<div aria-hidden style={{ width: big * 0.9, margin: "0 auto", transform: "rotate(-1.2deg)" }}>
            <div style={{ padding: 17, borderRadius: 5, background: FRAMES[0], boxShadow: "0 14px 22px rgba(20,4,8,0.55), inset 0 0 0 1.5px rgba(255,255,255,0.28)" }}><div style={{ height: big * 0.56, display: "flex", alignItems: "center", justifyContent: "center", background: WALLPAPER, boxShadow: "inset 0 5px 14px rgba(20,4,8,0.7)", color: "#fcd9a0", fontFamily: HEAD, fontWeight: 600, fontSize: 19, textAlign: "center", lineHeight: 1.3 }}>Reserved<br />for you</div></div>
          </div>)}
          {fam.length > 0 && (<div style={{ display: "flex", justifyContent: "center" }}><Hung r={rec(0)} w={big} big frame={0} tilt={-1.2} onClick={function () { setDown(0); }} /></div>)}
          <div style={{ display: "flex", justifyContent: "space-evenly", marginTop: 24 }}>{cols.map(function (list, c) { return (<div key={c} style={{ width: small, display: "flex", flexDirection: "column", alignItems: "center", gap: 26, paddingTop: c ? 30 : 0 }}>{list.map(function (x, i) { return cell(x, c, i); })}</div>); })}</div>
        </div>
        <div aria-hidden style={{ position: "relative", height: 46, background: "linear-gradient(180deg,#f3ddb0 0,#a9713d 7px,#5a3418 9px,#8a5828 11px,#74471f 38px,#3b200d 40px)", boxShadow: "0 -4px 8px rgba(20,4,8,0.35)" }} />
      </div>
    </Room>
  </>);
}
