/* ═══ OpeningsPreview ═══ The films on buttons, to watch and hear them without a career that got there: the four title
   sequences and the passing of the torch. Opened with ?openings on the address; touches no save and needs no sign-in. */

import * as React from "react";
import TournamentOpening from "./TournamentOpening";
import { arenaName } from "./artSprites";
import { lookPalette } from "./Rider";
import RetireCeremony from "./RetireCeremony";
import { loadOpening, isMusicOn, enterGala, leaveGala } from "../music";
import { button2, title2, BODY, C } from "../ui/theme";

const { useState, useEffect } = React;

var SHOWS = [
  { tier: 3, label: "Tour 500", eventName: "Tour 500", size: 32 },
  { tier: 4, label: "Masters", eventName: "Masters", size: 32 },
  { tier: 5, label: "Grand Slam", eventName: "The Coop Open", size: 64 },
  { tier: 6, label: "Season Finals", eventName: "Season 1 Finals", size: 16 }
];
var NAMES = ["Agnes", "Beryl", "Clara", "Doris", "Edna", "Fern", "Gladys", "Hilda", "Ivy", "Joan", "Kitty", "Lottie", "Mabel", "Nora", "Olive"];
/* four houses of four; you are the lowest ranked in the first */
var GROUPS = [0, 1, 2, 3].map(function (h) {
  return [0, 1, 2, 3].map(function (r) {
    var rank = r * 4 + h + 1;
    if (h === 0 && r === 3) return { id: 1, name: "You", rank: rank, you: true, palette: lookPalette(0) };
    return { id: rank + 50, name: NAMES[(rank - 1) % NAMES.length], rank: rank };
  });
});

/* a made-up career for the passing of the torch: every level reached, three generations before her */
var CAREER = { y: 15, s0: 31, s1: 45, peak: 2, titles: 21, gs: 1, mst: 6, tt: { 0: 2, 1: 3, 2: 4, 3: 5, 4: 6, 5: 1 }, hof: null };
var WORLD = {
  tHist: [], npcs: [{ id: 57, name: "Lavonne the Silent" }, { id: 12, name: "Ethel the Rolling Pin" }, { id: 88, name: "Doris the Damp" }, { id: 203, name: "Mabel the Swift" }],
  family: [{ name: "Granny Ida", s0: 1, s1: 15, peak: 41, look: 3 }, { name: "Winnie", s0: 16, s1: 30, peak: 9, look: 5, kit: { lance: "needle", saddle: "rocking" } }],
  player: { best: { gsSet: 4, titles: 21, gsTitles: 1, peakS: 52340 }, earned: 7300000, timeline: [{ type: "title", s: 32, tier: 0 }, { type: "title", s: 38, tier: 4 }, { type: "gs", s: 43, pRound: 6 }, { type: "peak", s: 43, rank: 2 }], stats: { wins: 412, finals: 5, beatNo1: 3, tierTitles: { 0: 2, 1: 3, 2: 4, 3: 5, 4: 6, 5: 1 } }, rival: { id: 57 }, h2h: { 57: [{ w: true }, { w: false }, { w: true }, { w: false }, { w: true }], 12: [{ w: true }, { w: true }, { w: false }, { w: true }], 88: [{ w: true }, { w: false }, { w: true }], 203: [{ w: true }, { w: true }] } }
};
function Torch(props) {
  useEffect(function () { enterGala(); return leaveGala; }, []); /* in the game it comes at the end of the gala, over its tune */
  return (<RetireCeremony name="Granny Pearl" heir="Rosie" heirLook={6} career={CAREER} kit={{ lance: "oak", saddle: "racing" }} look={0} S={WORLD} onDone={props.onDone} />);
}

export default function OpeningsPreview() {
  var _s = useState(null), show = _s[0], setShow = _s[1];
  var _t = useState(false), torch = _t[0], setTorch = _t[1], only = new URLSearchParams(window.location.search).has("torch"); /* never by itself: browsers keep a page silent until the first tap */
  useEffect(function () { SHOWS.forEach(function (s) { loadOpening(s.tier); }); loadOpening("torch"); }, []);
  return (
    <div style={{ minHeight: "calc(100dvh / var(--z, 1))", background: "#fff8e7", color: C.ink, fontFamily: BODY, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 14, padding: 20, boxSizing: "border-box" }}>
      <div style={title2(26)}>{only ? "Passing the torch" : "The films"}</div>
      <div style={{ fontSize: 14, fontWeight: 700, color: C.textSoft, textAlign: "center" }}>{isMusicOn() ? (only ? "Turn the sound on. A tap goes on to the next scene." : "Turn the sound on and pick one. Tap during a show to skip it.") : "Music is off in this browser. Turn it on in the game, under Career, Settings, to hear the tunes."}</div>
      {only && (<button onClick={function () { setTorch(true); }} style={button2("gold", { width: 260, minHeight: 64, fontSize: 21 })}>▶ Play the film</button>)}
      {!only && SHOWS.map(function (s) { return (<button key={s.tier} onClick={function () { setShow(s); }} style={button2("gold", { width: 240 })}>{s.label}</button>); })}
      {!only && <button onClick={function () { setTorch(true); }} style={button2("ghost", { width: 240 })}>Passing the torch</button>}
      {torch && (<Torch onDone={function () { setTorch(false); }} />)}
      {show && (<TournamentOpening tier={show.tier} arena={arenaName(show.tier, "classic", show.eventName)} eventName={show.eventName} size={show.size} first={false}
        climb={{ rank: 13, seasons: 4, wins: 120, titles: 6 }} groups={show.tier === 6 ? GROUPS : undefined} you={{ name: "You", rank: 13 }} onDone={function () { setShow(null); }} />)}
    </div>
  );
}
