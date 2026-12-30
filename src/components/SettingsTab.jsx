/* ═══ SettingsTab ═══ The account, sound and shows, help, and the save, each in a card of its own. Anything that replaces or
   erases the career asks first. */

import { useState } from "react";
import { C, HEAD, card2, title2, button2 } from "../ui/theme";
import Icon, { IconTile } from "./Icons";
import Sheet from "./Sheet";

var SOFT = { fontSize: 14, fontWeight: 700, lineHeight: 1.42, color: C.textSoft };
var ROW = { display: "flex", alignItems: "center", gap: 12, width: "100%", boxSizing: "border-box", padding: "11px 0", border: "none", borderTop: "1px solid " + C.line, background: "none", textAlign: "left", fontFamily: "inherit", color: C.text, cursor: "pointer" };
var BOOTH = [["off", "Never", "No studio, straight to the lanes."], ["smart", "Big matches", "Only when there's a story: late rounds of the big tournaments, finals, upsets and rivalries."], ["always", "Every match", "Before and after every match from Tour 250 up. You can always skip."]];

function Group(props) { return (<div style={card2({ padding: "14px 15px 5px" })}><div style={Object.assign(title2(18), { marginBottom: 10 })}>{props.title}</div>{props.children}</div>); }
function Words(props) { return (<span style={{ flex: 1, minWidth: 0 }}><span style={Object.assign(title2(16.5, props.color), { display: "block", lineHeight: 1.25 })}>{props.t}</span>{props.d && (<span style={Object.assign({}, SOFT, { display: "block", marginTop: 1 })}>{props.d}</span>)}</span>); }
function Door(props) { return (<button onClick={props.onClick} style={ROW}><IconTile name={props.icon} tint={props.tint} size={40} /><Words t={props.t} d={props.d} color={props.color} /><Icon name="chevron" size={17} /></button>); }
function Switch(props) {
  return (<button role="switch" aria-checked={props.on} onClick={props.onClick} style={ROW}><IconTile name={props.icon} tint={props.tint} size={40} /><Words t={props.t} d={props.d} />
    <span aria-hidden style={{ position: "relative", width: 52, height: 30, flexShrink: 0, borderRadius: 15, background: props.on ? "#22a355" : "#d8cbb0", transition: "background .15s" }}><span style={{ position: "absolute", top: 3, left: props.on ? 25 : 3, width: 24, height: 24, borderRadius: 12, background: "#fff", boxShadow: "0 1px 4px rgba(28,18,8,0.35)", transition: "left .15s" }} /></span>
  </button>);
}

export default function SettingsTab(props) {
  var A = props.account, [ask, setAsk] = useState(null), booth = BOOTH.filter(function (b) { return b[0] === props.studio; })[0] || BOOTH[1];
  function close() { setAsk(null); }
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
      {A && (<div style={card2({ padding: "14px 15px" })}>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}><IconTile name="cloud" tint="#e0f2fe" size={44} /><div style={{ flex: 1, minWidth: 0 }}><div style={title2(18)}>{A.guest ? "Playing as a guest" : "Signed in"}</div><div style={Object.assign({}, SOFT, { marginTop: 2, overflowWrap: "anywhere" })}>{A.guest ? "Your career is saved on this device only." : A.email}</div></div></div>
        <div style={Object.assign({}, SOFT, { margin: "10px 0 12px" })}>{A.guest ? "Sign in to keep it in the cloud and join the world leaderboard." : "Your career is kept in the cloud, so you can carry on from another device."}</div>
        <button onClick={A.guest ? A.onSignIn : A.onLogout} style={button2(A.guest ? "gold" : "ghost", { width: "100%" })}>{A.guest ? "Sign in" : "Log out"}</button>
      </div>)}

      <Group title="Sound and shows">
        <Switch icon={props.music ? "music" : "mute"} tint="#fce7f3" t="Music" d="Tunes on the menus and in the matches" on={props.music} onClick={props.onMusic} />
        <Switch icon={props.sound ? "speaker" : "mute"} tint="#fef3c7" t="Sound effects" d="Clucks, clangs and fanfares" on={props.sound} onClick={props.onSound} />
        <Switch icon="bag" tint="#fef3c7" t="Sponsor pop-ups" d="A joke advert now and then" on={props.ads} onClick={props.onAds} />
        <div style={{ padding: "12px 0 11px", borderTop: "1px solid " + C.line }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}><IconTile name="paper" tint="#fce7f3" size={40} /><Words t="Studio commentary" d="Sir Barry and Reggie on your matches" /></div>
          <div role="radiogroup" aria-label="Studio commentary" style={{ display: "flex", gap: 4, padding: 4, margin: "11px 0 9px", borderRadius: 14, background: "#f1e3c0" }}>{BOOTH.map(function (b) { var on = b === booth; return (<button key={b[0]} role="radio" aria-checked={on} onClick={function () { props.onStudio(b[0]); }} style={{ flex: 1, minHeight: 40, padding: "0 4px", border: "none", borderRadius: 11, fontFamily: HEAD, fontWeight: 600, fontSize: 14.5, whiteSpace: "nowrap", cursor: "pointer", background: on ? "#fff" : "transparent", color: on ? C.text : C.textSoft, boxShadow: on ? "0 1px 4px rgba(63,42,29,0.2)" : "none" }}>{b[1]}</button>); })}</div>
          <div style={SOFT}>{booth[2]}</div>
        </div>
      </Group>

      <Group title="Help">
        <Door icon="question" tint="#ede9fe" t="How to play" d="The rules on one card" onClick={props.onHelp} />
        <Door icon="book" tint="#fef3c7" t="Game guide" d="Every tab, rule and number" onClick={props.onGuide} />
        <Door icon="cap" tint="#e2e8f0" t="Replay the tutorial" d="Coach Hettie's tips again. Your season isn't touched." onClick={props.onTips} />
      </Group>

      <Group title="Your save">
        <Door icon="download" tint="#dcfce7" t="Download a copy" d="Your whole game in one file" onClick={props.onExport} />
        <Door icon="upload" tint="#fef3c7" t="Load a copy" d="Carry on from a file you downloaded" onClick={function () { setAsk("load"); }} />
        {props.note && (<div role="status" style={{ padding: "10px 0 11px", borderTop: "1px solid " + C.line, fontSize: 14, fontWeight: 800, color: C.redInk }}>{props.note}</div>)}
        <Door icon="restart" tint="#fee2e2" t="Start again" d="Erase this game and begin a new one" color={C.redInk} onClick={function () { setAsk("restart"); }} />
      </Group>

      {ask && (<Sheet label={ask === "load" ? "Load a copy" : "Start again"} onClose={close}>
        <div style={title2(23)}>{ask === "load" ? "Load a copy?" : "Erase this game?"}</div>
        <div style={Object.assign({}, SOFT, { fontSize: 15, margin: "8px 0 15px" })}>{ask === "load" ? "The file takes the place of the game you have now: " + props.name + ", season " + props.season + "." : props.name + ", all " + props.season + (props.season === 1 ? " season" : " seasons") + ", the family wall and your badges will be gone for good" + (A && !A.guest ? ", in the cloud too." : ".")}</div>
        <div style={{ display: "flex", flexDirection: "column", gap: 9 }}>
          <button onClick={props.onExport} style={button2("ghost", { width: "100%" })}>Download a copy first</button>
          {ask === "load" ? (<button onClick={function () { close(); props.onImport(); }} style={button2("gold", { width: "100%" })}>Choose the file</button>) : (<button onClick={function () { close(); props.onRestart(); }} style={button2("red", { width: "100%" })}>Erase it and start again</button>)}
          <button onClick={close} style={button2("ghost", { width: "100%" })}>Keep playing this one</button>
        </div>
      </Sheet>)}
    </div>
  );
}
