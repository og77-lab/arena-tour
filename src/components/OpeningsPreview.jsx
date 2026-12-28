/* ═══ OpeningsPreview ═══ The four title sequences on buttons, to watch and hear them without a career that got there.
   Opened with ?openings on the address; touches no save and needs no sign-in. */

import * as React from "react";
import TournamentOpening from "./TournamentOpening";
import { arenaName } from "./artSprites";
import { lookPalette } from "./Rider";
import { loadOpening, isMusicOn } from "../music";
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

export default function OpeningsPreview() {
  var _s = useState(null), show = _s[0], setShow = _s[1];
  useEffect(function () { SHOWS.forEach(function (s) { loadOpening(s.tier); }); }, []);
  return (
    <div style={{ minHeight: "calc(100dvh / var(--z, 1))", background: "#fff8e7", color: C.ink, fontFamily: BODY, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 14, padding: 20, boxSizing: "border-box" }}>
      <div style={title2(26)}>Tournament openings</div>
      <div style={{ fontSize: 14, fontWeight: 700, color: C.textSoft, textAlign: "center" }}>{isMusicOn() ? "Turn the sound on and pick one. Tap during a show to skip it." : "Music is off in this browser. Turn it on in the game, under More, to hear the tunes."}</div>
      {SHOWS.map(function (s) { return (<button key={s.tier} onClick={function () { setShow(s); }} style={button2("gold", { width: 240 })}>{s.label}</button>); })}
      {show && (<TournamentOpening tier={show.tier} arena={arenaName(show.tier, "classic", show.eventName)} eventName={show.eventName} size={show.size} first={false}
        climb={{ rank: 13, seasons: 4, wins: 120, titles: 6 }} groups={show.tier === 6 ? GROUPS : undefined} you={{ name: "You", rank: 13 }} onDone={function () { setShow(null); }} />)}
    </div>
  );
}
