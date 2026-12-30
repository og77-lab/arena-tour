/* ═══ NewGranny ═══ The first page of a career: pick her look, give her a name, saddle up. */

import { C, BODY, HEAD, card2, title2, button2 } from "../ui/theme";
import { arenaName } from "./artSprites";
import { Face, LOOK_NAMES, PLAYER_LOOKS, lookPalette } from "./Rider";
import { LiveRider } from "./introKit";
import { Scene } from "./TourneyRoom";
import Icon from "./Icons";

var SOFT = { fontSize: 14, fontWeight: 700, lineHeight: 1.42, color: C.textSoft };
var ARROW = { position: "absolute", bottom: 92, width: 48, height: 48, display: "flex", alignItems: "center", justifyContent: "center", border: "none", borderRadius: 24, background: "rgba(255,251,235,0.95)", boxShadow: "0 2px 10px rgba(28,18,8,0.35)", cursor: "pointer" };
var SEASON = [["calendar", "Twenty tournaments, in four blocks."], ["crown", "Each block ends in a Grand Slam, for the top 64."], ["trophy", "The best 16 ride in the Season Finals."]];

export default function NewGranny(props) {
  var n = PLAYER_LOOKS.length, look = props.look, ok = !!props.name.trim();
  function turn(d) { props.onLook((look + d + n) % n); }
  return (
    <div style={{ minHeight: "calc(100dvh / var(--z, 1))", background: C.page, fontFamily: BODY, color: C.text, textAlign: "left" }}>
      <div style={{ maxWidth: 520, margin: "0 auto", padding: "10px 10px calc(env(safe-area-inset-bottom) + 24px)", display: "flex", flexDirection: "column", gap: 12 }}>
        <Scene h={316} top={-34} arena={arenaName(0, "classic", "Puddleby Fete Cup")} title="Your new granny" sub="World #1000. The only way is up.">
          <span style={{ position: "absolute", left: 0, right: 0, bottom: 44, display: "flex", justifyContent: "center" }}><LiveRider key={look} palette={lookPalette(look)} width={236} /></span>
          <button type="button" aria-label="The look before" onClick={function () { turn(-1); }} style={Object.assign({}, ARROW, { left: 10 })}><Icon name="chevron" size={22} style={{ transform: "scaleX(-1)" }} /></button>
          <button type="button" aria-label="The next look" onClick={function () { turn(1); }} style={Object.assign({}, ARROW, { right: 10 })}><Icon name="chevron" size={22} /></button>
        </Scene>
        <form onSubmit={function (e) { e.preventDefault(); if (ok) props.onStart(); }} style={card2({ position: "relative", marginTop: -40, borderRadius: 22, padding: "14px 14px 16px" })}>
          <div style={Object.assign(title2(20), { textAlign: "center" })}>{LOOK_NAMES[look]}</div>
          <div role="radiogroup" aria-label="Her look" style={{ display: "flex", justifyContent: "space-between", margin: "10px 0 14px" }}>{PLAYER_LOOKS.map(function (pal, i) { return (<button key={i} type="button" role="radio" aria-checked={i === look} aria-label={LOOK_NAMES[i]} onClick={function () { props.onLook(i); }} style={{ padding: 2, lineHeight: 0, borderRadius: 30, border: "3px solid " + (i === look ? C.gold : "transparent"), background: "none", cursor: "pointer" }}><Face palette={pal} size={36} /></button>); })}</div>
          <label style={{ display: "block", fontSize: 14, fontWeight: 800, color: C.textSoft }}>Her name<input value={props.name} maxLength={20} autoComplete="off" placeholder="Grandma Ruth" onChange={function (e) { props.onName(e.target.value); }} style={{ display: "block", width: "100%", boxSizing: "border-box", marginTop: 5, padding: "13px 14px", borderRadius: 13, border: "2px solid " + C.line, background: "#fffdf7", fontFamily: HEAD, fontWeight: 600, fontSize: 19, color: C.text }} /></label>
          <button type="submit" disabled={!ok} style={button2("gold", { width: "100%", marginTop: 13, fontSize: 19, padding: "14px 18px", opacity: ok ? 1 : 0.55 })}>{ok ? "Saddle up" : "Name her to begin"}</button>
        </form>
        <div style={card2({ padding: "13px 15px 5px" })}><div style={Object.assign(title2(17), { marginBottom: 9 })}>A season on tour</div>{SEASON.map(function (r) { return (<div key={r[0]} style={{ display: "flex", alignItems: "center", gap: 11, padding: "9px 0", borderTop: "1px solid " + C.line }}><Icon name={r[0]} size={24} /><span style={SOFT}>{r[1]}</span></div>); })}</div>
        <div style={card2({ padding: "13px 15px" })}>
          <div style={title2(17)}>Been here before?</div>
          <div style={{ display: "flex", gap: 10, marginTop: 11 }}>{props.onSignIn && (<button onClick={props.onSignIn} style={button2("ghost", { flex: 1, fontSize: 15.5, padding: "12px 8px" })}>Sign in</button>)}<button onClick={props.onLoad} style={button2("ghost", { flex: 1, fontSize: 15.5, padding: "12px 8px" })}>Load a saved file</button></div>
          {props.note && (<div role="alert" style={{ marginTop: 11, fontSize: 14, fontWeight: 800, color: C.redInk }}>{props.note}</div>)}
        </div>
      </div>
    </div>
  );
}
