/* ═══ StudioOverlay ═══ Two old men in a dark broadcast booth who open and close each match: Sir Barry Pecksworth
   (dry BBC broadcaster) and Reggie Clutter (gruff Northern ex-champion). The dialogue is written by the commentary
   engine from the real match data; this component puts it on air as live television: a stand-by slate until the first
   voice is ready, camera cuts between the two of them, faces that react to the punchline, a match bar and a news strip.

   Audio flow: each line's text + voice is sent to /api/tts, which returns an mp3 URL. The lines are fetched in order
   while the first ones already play. If a line has no voice in time, its subtitle stays up for as long as it takes to
   read, so the broadcast always moves on. Skip, Space, Enter and Escape end it. */

import * as React from "react";
import { REDUCED_MOTION } from "./fx";
import { tickerItems } from "../engine/commentary";

var ART = "/art/studio/", SND = "/sounds/studio/";
/* The room and the music under the voices: energetic before a match, neutral after it, and dressed up or down for a
   title (triumph) and for the end of her event (mournful). */
var ROOM = { triumph: ART + "studio-booth-triumph.png", mournful: ART + "studio-booth-mournful.png" };
var BED = { pre: SND + "bed-energetic.mp3", post: SND + "bed-neutral.mp3", triumph: SND + "bed-triumph.mp3", mournful: SND + "bed-mournful.mp3" };
var BED_VOLUME = 0.18;
var STANDBY_MS = 3500;   /* the longest we wait for the first voice before going on air without it */
var FETCH_MS = 8000;
var CSS = "@keyframes studioWide{from{transform:scale(1)}to{transform:scale(1.04)}}" +
  "@keyframes studioReggie{from{transform:scale(1.42)}to{transform:scale(1.5)}}" +
  "@keyframes studioBarry{from{transform:scale(1.42)}to{transform:scale(1.5)}}" +
  "@keyframes studioTicker{from{transform:translateX(0)}to{transform:translateX(-50%)}}" +
  "@keyframes studioBlink{50%{opacity:.25}}";
var CANVAS_W = 1792, CANVAS_H = 1024;
var REGGIE_BOX = { x: 100, y: 315, w: 680, h: 680 };
var BARRY_BOX  = { x: 1012, y: 315, w: 680, h: 680 };
var DESK_TOP = 750, DESK_H = CANVAS_H - DESK_TOP;
/* Settings → Studio commentary · OFF is the way to disable the booth; no per-session auto-skip counter. */

function pct(a, b) { return (a / b) * 100 + "%"; }

/* face: "neutral" | "talking" | "alt" (Barry amused, Reggie scoffing). All three stay loaded, one is visible. */
function Portrait(props) {
  var box = props.box, sway = props.sway;
  return (
    <div style={{
      position: "absolute", left: pct(box.x, CANVAS_W), top: pct(box.y, CANVAS_H),
      width: pct(box.w, CANVAS_W), height: pct(box.h, CANVAS_H),
      transform: "translateY(" + (sway * 0.4).toFixed(2) + "%) rotate(" + (sway * 0.6).toFixed(2) + "deg)",
      transformOrigin: "50% 100%", transition: REDUCED_MOTION ? "none" : "transform 260ms ease", zIndex: 1
    }}>
      {["neutral", "talking", "alt"].map(function (f) {
        return <img key={f} src={ART + props.who + "-" + (f === "alt" ? props.alt : f) + ".png"} alt="" draggable={false}
          style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "contain", opacity: props.face === f ? 1 : 0 }} />;
      })}
    </div>
  );
}

/* Which camera is live: a new subject opens on both of them, then the picture cuts to whoever speaks, and goes back to
   both for the punchline, so the other man's face is seen. */
function shotOf(lines, i) {
  var l = lines[i], prev = lines[i - 1];
  if (!l || !prev || prev.last) return "wide";
  var second = !lines[i - 2] || lines[i - 2].last;
  return l.react && !second ? "wide" : l.speaker;
}

/* Fire /api/tts for one line. Returns {url} on success, {error} otherwise. Errors are console.warn-ed so a
   broken ElevenLabs key or missing Blob store shows up in DevTools instead of silently swallowing. */
function fetchTts(text, voice) {
  var ac = new AbortController(), t = setTimeout(function () { ac.abort(); }, FETCH_MS);
  return fetch("/api/tts", {
    method: "POST", signal: ac.signal, headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ text: text, voice: voice })
  }).then(function (r) {
    return r.text().then(function (body) {
      var j; try { j = JSON.parse(body); } catch (e) { j = { error: "not json", detail: body.slice(0, 200) }; }
      if (!r.ok || !j.url) {
        console.warn("[studio/tts]", r.status, j && (j.error || j.detail), "·", voice, "·", text.slice(0, 60));
        return { error: (j && j.error) || ("http " + r.status) };
      }
      return j;
    });
  }).catch(function (e) {
    console.warn("[studio/tts] fetch failed:", String(e));
    return { error: String(e) };
  }).finally(function () { clearTimeout(t); });
}

function NewsStrip() {
  var _items = React.useState(tickerItems), items = _items[0];
  var _n = React.useState(0), n = _n[0], setN = _n[1];
  React.useEffect(function () {
    if (!REDUCED_MOTION) return;
    var id = setInterval(function () { setN(function (x) { return x + 1; }); }, 7000);
    return function () { clearInterval(id); };
  }, []);
  var run = items.join("   •   ") + "   •   ";
  return (
    <div aria-hidden="true" style={{ display: "flex", alignItems: "stretch", background: "#fde68a", color: "#1c1917", fontSize: 12, fontWeight: 700, lineHeight: "22px", height: 22, overflow: "hidden" }}>
      <span style={{ flex: "none", background: "#b91c1c", color: "#fff", padding: "0 8px", fontSize: 10, fontWeight: 900, letterSpacing: 1.5, position: "relative", zIndex: 1 }}>NEWS</span>
      <div style={{ flex: 1, overflow: "hidden", whiteSpace: "nowrap", paddingLeft: REDUCED_MOTION ? 8 : 0 }}>
        {REDUCED_MOTION ? items[n % items.length] : (
          <div style={{ display: "inline-block", whiteSpace: "pre", animation: "studioTicker " + Math.round(run.length * 0.13) + "s linear infinite" }}>{run + run}</div>
        )}
      </div>
    </div>
  );
}

export default function StudioOverlay(props) {
  var lines = (props.commentary && props.commentary.lines) || [];
  var _idx = React.useState(0), idx = _idx[0], setIdx = _idx[1];
  var _mouth = React.useState(false), mouth = _mouth[0], setMouth = _mouth[1];
  var _sway = React.useState({ barry: 0, reggie: 0 }), sway = _sway[0], setSway = _sway[1];
  var _urls = React.useState([]), urls = _urls[0], setUrls = _urls[1];
  var audioRef = React.useRef(null);
  var bedRef = React.useRef(null);
  var finished = React.useRef(false);
  var said = React.useRef(-1);   /* the last line that has been said to its end */
  /* Stand by until the first voice is in */
  var _air = React.useState(false), onAir = _air[0], setOnAir = _air[1];
  React.useEffect(function () {
    var t = setTimeout(function () { setOnAir(true); }, STANDBY_MS);
    return function () { clearTimeout(t); };
  }, []);
  React.useEffect(function () {
    if (urls[0] === undefined) return;
    /* A failed first voice still gets a second of slate, so the picture doesn't jump */
    var t = setTimeout(function () { setOnAir(true); }, urls[0] ? 250 : 900);
    return function () { clearTimeout(t); };
  }, [urls[0]]);
  function finish() { if (finished.current) return; finished.current = true; props.onDone && props.onDone(); }

  /* Bed music: a short tune loops under the dialogue, ducked low so voices stay forward. The player kicks off
     silently if autoplay is blocked — the first voice-audio click unblocks the browser's audio policy too. */
  React.useEffect(function () {
    var src = BED[props.mood] || BED[props.phase] || BED.pre;
    var bed = new Audio(src);
    bed.loop = true;
    bed.volume = BED_VOLUME;
    bedRef.current = bed;
    bed.play().catch(function () {});
    return function () { try { bed.pause(); } catch (e) {} bedRef.current = null; };
  }, []);

  /* On mount: fetch TTS one line at a time so free/Creator ElevenLabs tiers don't 429 on concurrent calls.
     Each URL lands in state as it resolves; the player starts the first line as soon as its URL is in. */
  React.useEffect(function () {
    if (lines.length === 0) { finish(); return; }
    var cancelled = false;
    setUrls(new Array(lines.length).fill(undefined));
    var failed = 0;   /* two in a row: the voices are down today, so stop asking and run on subtitles */
    (async function () {
      for (var i = 0; i < lines.length; i++) {
        if (cancelled) return;
        var r = failed >= 2 ? null : await fetchTts(lines[i].text, lines[i].speaker);
        if (cancelled) return;
        var url = r && r.url ? r.url : null;
        failed = url ? 0 : failed + 1;
        if (url) { var warm = new Audio(); warm.preload = "auto"; warm.src = url; }   /* in the browser's cache before its turn */
        (function (slot, v) {
          setUrls(function (prev) { var next = prev.slice(); next[slot] = v; return next; });
        })(i, url);
      }
    })();
    return function () { cancelled = true; if (audioRef.current) { try { audioRef.current.pause(); } catch (e) {} audioRef.current = null; } };
  }, []);

  /* Whenever idx changes OR its voice arrives, start the current line. */
  React.useEffect(function () {
    if (!lines.length || !onAir) return;
    if (idx >= lines.length) {
      var done = setTimeout(finish, 400);
      return function () { clearTimeout(done); };
    }
    var line = lines[idx], url = urls[idx], timer = null, over = false, a = null;
    /* They answer each other quickly, and take a breath before a new subject */
    function advance() { if (over) return; over = true; said.current = idx; setMouth(false); timer = setTimeout(function () { setIdx(idx + 1); }, line.last ? 420 : 80); }
    function readInstead() { if (!over) { clearTimeout(timer); timer = setTimeout(advance, line.durMs); } }
    if (said.current === idx) { over = true; timer = setTimeout(function () { setIdx(idx + 1); }, 80); }   /* its voice came just too late */
    else if (url) {
      a = new Audio(url);
      audioRef.current = a;
      a.addEventListener("ended", advance, { once: true });
      a.addEventListener("error", readInstead, { once: true });
      a.play().catch(readInstead);
    } else readInstead();   /* no voice, or not yet: if it arrives while the subtitle is up, this effect runs again and plays it */
    return function () { over = true; clearTimeout(timer); if (a) { try { a.pause(); } catch (e) {} } };
  }, [idx, urls[idx], onAir]);

  /* Fake lip sync — oscillate every ~140ms whenever we're mid-line: audio playing, audio still loading,
     or audio failed and we're reading the subtitle instead. */
  React.useEffect(function () {
    if (REDUCED_MOTION) return;
    var id = setInterval(function () {
      if (!onAir || idx >= lines.length) { setMouth(false); return; }
      var a = audioRef.current;
      if (a && a.ended) { setMouth(false); return; }
      if (a && !a.paused) { setMouth(Math.random() > 0.3); return; }
      /* No live audio for this line (not loaded yet, or TTS failed): mime anyway. */
      setMouth(Math.random() > 0.4);
    }, 140);
    return function () { clearInterval(id); };
  }, [idx, lines.length, onAir]);

  React.useEffect(function () {
    if (REDUCED_MOTION) return;
    var id1 = setInterval(function () { setSway(function (s) { return { barry: (Math.random() - 0.5) * 1.6, reggie: s.reggie }; }); }, 1700);
    var id2 = setInterval(function () { setSway(function (s) { return { barry: s.barry, reggie: (Math.random() - 0.5) * 1.6 }; }); }, 2100);
    return function () { clearInterval(id1); clearInterval(id2); };
  }, []);

  var current = onAir ? lines[idx] || null : null;
  var shot = onAir ? shotOf(lines, idx) : "wide", m = props.match || {};
  function faceOf(who) {
    if (!current) return "neutral";
    if (current.speaker === who) return mouth ? "talking" : current.smile ? "alt" : "neutral";
    return current.react ? "alt" : "neutral";
  }

  function skip() { if (audioRef.current) { try { audioRef.current.pause(); } catch (e) {} } finish(); }
  React.useEffect(function () {
    function onKey(e) { if (e.code === "Space" || e.code === "Enter" || e.code === "Escape") { e.preventDefault(); skip(); } }
    window.addEventListener("keydown", onKey); return function () { window.removeEventListener("keydown", onKey); };
  }, []);

  var room = ROOM[props.mood] || ART + "studio-booth.png";
  var camera = shot === "wide" ? { transform: "none", animation: REDUCED_MOTION ? "none" : "studioWide 12s linear forwards", transformOrigin: "50% 50%" }
    : { transform: "scale(1.42)", animation: REDUCED_MOTION ? "none" : (shot === "barry" ? "studioBarry" : "studioReggie") + " 8s linear forwards", transformOrigin: (shot === "barry" ? "100%" : "0%") + " 62%" };

  return (
    <div style={{ position: "fixed", inset: 0, zIndex: 1000, background: "#070b14", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "12px", boxSizing: "border-box", touchAction: "manipulation", userSelect: "none", WebkitUserSelect: "none" }}>
      <style>{CSS}</style>
      <div style={{ width: "100%", maxWidth: 760, borderRadius: 18, overflow: "hidden", boxShadow: "0 4px 24px rgba(0,0,0,0.5), 0 0 0 3px #78350f" }}>
        <div style={{ position: "relative", width: "100%", aspectRatio: CANVAS_W + "/" + CANVAS_H, background: "#000", overflow: "hidden" }}>
          {/* The picture: everything in here moves with the camera */}
          <div style={Object.assign({ position: "absolute", inset: 0 }, camera)}>
            <img src={room} alt="" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", display: "block" }} draggable={false} />
            <Portrait who="reggie" alt="scoffing" box={REGGIE_BOX} face={faceOf("reggie")} sway={sway.reggie} />
            <Portrait who="barry" alt="amused" box={BARRY_BOX} face={faceOf("barry")} sway={sway.barry} />
            <div style={{
              position: "absolute", left: 0, right: 0, top: pct(DESK_TOP, CANVAS_H), height: pct(DESK_H, CANVAS_H),
              backgroundImage: "url(" + room + ")", backgroundSize: "100% " + pct(CANVAS_H, DESK_H),
              backgroundPosition: "bottom", backgroundRepeat: "no-repeat", pointerEvents: "none", zIndex: 2
            }} />
          </div>
          {!onAir && (
            <div style={{ position: "absolute", inset: 0, zIndex: 3, background: "rgba(7,11,20,0.82)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 6, color: "#fde68a", textAlign: "center" }}>
              <div style={{ fontSize: 26, fontWeight: 900, letterSpacing: 6, animation: REDUCED_MOTION ? "none" : "studioBlink 1s steps(2) infinite" }}>STAND BY</div>
              <div style={{ fontSize: 13, fontWeight: 700, color: "#e2e8f0" }}>Waking the commentators</div>
            </div>
          )}
          {onAir && (
            <div style={{ position: "absolute", top: 8, left: 10, zIndex: 3, display: "inline-flex", alignItems: "center", gap: 5, background: "rgba(185,28,28,0.92)", color: "#fff", fontSize: 11, fontWeight: 900, letterSpacing: 2, padding: "3px 8px", borderRadius: 4 }}>
              <span style={{ width: 7, height: 7, borderRadius: "50%", background: "#fff", animation: REDUCED_MOTION ? "none" : "studioBlink 1.4s steps(2) infinite" }} />LIVE
            </div>
          )}
          <button onClick={skip} aria-label="Skip the studio"
            style={{ position: "absolute", top: 8, right: 8, zIndex: 4, padding: "8px 12px", borderRadius: 10, background: "rgba(0,0,0,0.6)", color: "#fde68a", border: "1px solid rgba(253,230,138,0.5)", fontSize: 11, fontWeight: 900, letterSpacing: 1, cursor: "pointer", textTransform: "uppercase" }}>Skip ⟩⟩</button>
        </div>
        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", columnGap: 10, rowGap: 2, padding: "6px 10px", background: "#131b2e", color: "#fff" }}>
          <span style={{ background: "#fde68a", color: "#1c1917", fontSize: 11, fontWeight: 900, letterSpacing: 1, padding: "2px 7px", borderRadius: 4, textTransform: "uppercase" }}>{(props.phase === "post" ? "Full time · " : "") + (m.round || "")}</span>
          <span style={{ fontSize: 12, fontWeight: 700, color: "#cbd5e1" }}>{m.event}</span>
          <span style={{ marginLeft: "auto", fontSize: 13, fontWeight: 900 }}>{m.you} <span style={{ color: "#fde68a" }}>{m.score || "v"}</span> {m.foe}</span>
        </div>
        <NewsStrip />
      </div>
      {/* Subtitle lives BELOW the picture on every viewport — over it, it hid the heads on narrow phones. The box is always
          there, so the picture doesn't jump. */}
      <div style={{ width: "100%", maxWidth: 760, marginTop: 10, padding: "12px 14px", background: "rgba(19,27,46,0.95)", color: "#fff", borderRadius: 10, border: "1px solid rgba(253,230,138,0.35)", boxSizing: "border-box", minHeight: 88 }}>
        {current && (<>
          <div style={{ color: current.speaker === "barry" ? "#fde68a" : "#86efac", fontSize: 11, fontWeight: 900, letterSpacing: 2, textTransform: "uppercase", marginBottom: 4 }}>
            {current.speaker === "barry" ? "Sir Barry" : "Reggie"}
          </div>
          <div style={{ fontSize: 16, lineHeight: 1.4, fontWeight: 600 }}>{current.text}</div>
        </>)}
      </div>
    </div>
  );
}
