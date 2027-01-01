/* ═══ LaidUp ═══ What an injured granny (or rooster) can do about this week. Two sheets that share one honest sum:
   · LaidUp: she can't ride. Sit it out, or take something for the pain and pay for it afterwards.
   · the offer itself (Dose) also stands on its own under Train → Help, for a bad injury she could ride with. */

import { INJ_BY_ID, NUMB, NUMB_RISK, NUMB_OUT, injuryName, injuryEffect, laidUp, numbable, sevOf } from "../engine/fitness";
import { C, title2, button2, money } from "../ui/theme";
import Sheet from "./Sheet";
import { IconTile } from "./Icons";

var SOFT = { fontSize: 15, fontWeight: 700, lineHeight: 1.45, color: C.textSoft };
function times(n) { return n === 1 ? "this tournament" : n === 2 ? "this tournament and the next" : "the next " + n + " tournaments"; }
export function doseFor(x) { var d = x && INJ_BY_ID[x.id]; return d ? NUMB[d.side] : null; }
export function riskLine(finals) { return Math.round(NUMB_RISK * 100) + "% chance of being laid up for " + (finals ? "the first " + NUMB_OUT + " tournaments of next season" : "the " + NUMB_OUT + " tournaments after it"); }

/* props: x (the injury), price, cash, used (this week's booking is gone), finals, onTake */
export function Dose(props) {
  var x = props.x, n = doseFor(x), can = !props.used && props.cash >= props.price, eased = injuryEffect(Object.assign({}, x, { j: 1 }));
  return (<div>
    <div style={{ display: "flex", alignItems: "center", gap: 12 }}><IconTile name={n.id} tint="#fef3c7" size={52} /><div style={{ flex: 1, minWidth: 0 }}><div style={title2(21)}>{n.name}</div><div style={{ fontSize: 14, fontWeight: 800, color: C.textSoft, marginTop: 3 }}>for the {injuryName(x).toLowerCase()}</div></div></div>
    <div style={Object.assign({}, SOFT, { margin: "10px 0 11px" })}>{n.about}</div>
    <div style={{ padding: "11px 13px", borderRadius: 14, background: "#f0fdf4", fontSize: 14.5, fontWeight: 800, lineHeight: 1.45, color: C.greenInk }}>{props.finals ? "You ride the Finals" : "You ride this week"} with only a knock: {eased}.</div>
    <div style={{ marginTop: 8, padding: "11px 13px", borderRadius: 14, background: "#fef2f2", fontSize: 14.5, fontWeight: 800, lineHeight: 1.45, color: C.redInk }}>{riskLine(props.finals)}. It's the riding numb that does it, so nothing you do afterwards takes it back.</div>
    <button disabled={!can} onClick={props.onTake} style={button2(can ? "gold" : "ghost", { width: "100%", marginTop: 13, opacity: can ? 1 : 0.65, cursor: can ? "pointer" : "default" })}>{props.used ? "This week's booking is used" : can ? (n.id === "soup" ? "Drink it, " : "Feed it to him, ") + money(props.price) : money(props.price) + ", and you have " + money(props.cash)}</button>
  </div>);
}

/* props: player, price, used, finals, slam, def (points to defend this week), onTake, onRest, onClose */
export default function LaidUp(props) {
  var x = laidUp(props.player), only = !x && numbable(props.player);
  if (only) return (<Sheet label="Something for the pain" onClose={props.onClose}><Dose x={only} price={props.price} cash={props.player.money || 0} used={props.used} finals={props.finals} onTake={props.onTake} /><button onClick={props.onClose} style={button2("ghost", { width: "100%", marginTop: 10 })}>Not now</button></Sheet>); /* a bad one she can ride with */
  if (!x) return null;
  var d = INJ_BY_ID[x.id], can = numbable(props.player), who = d.side === "g" ? "You're" : (props.player.roosterName || "Your rooster") + " is";
  return (
    <Sheet label="Laid up" onClose={props.onClose}>
      <div style={{ display: "flex", alignItems: "center", gap: 12 }}><IconTile name={d.side === "g" ? "cross" : "bone"} tint="#fee2e2" size={52} /><div style={{ flex: 1, minWidth: 0 }}><div style={title2(23)}>{who} laid up</div><div style={{ fontSize: 15, fontWeight: 800, color: C.redInk, marginTop: 3 }}>{injuryName(x)}</div></div></div>
      <div style={Object.assign({}, SOFT, { margin: "12px 0 14px" })}>{props.finals ? "No riding in the Finals. They'll be played without you, and the next in line takes your place." : "No riding for " + times(x.left) + "." + (props.def > 0 ? " The " + props.def.toLocaleString() + " points you won here last season drop off." : "") + " The rest does your fitness good."}</div>
      {can ? (<div style={{ padding: "14px 14px 15px", borderRadius: 18, boxShadow: "inset 0 0 0 1.5px " + C.line, marginBottom: 12 }}><Dose x={can} price={props.price} cash={props.player.money || 0} used={props.used} finals={props.finals} onTake={props.onTake} /></div>)
        : (<div style={Object.assign({}, SOFT, { padding: "11px 13px", borderRadius: 14, background: C.cardWarm, marginBottom: 12 })}>{x.u && sevOf(x) === 3 ? "You've had one dose for this already. Now only time helps." : d.numb ? "Only time helps now." : "It's a muscle. There's no soup or corn for that, only time."}</div>)}
      <button onClick={props.onRest} style={button2(can ? "ghost" : "gold", { width: "100%" })}>{props.finals ? "Watch the Finals from bed" : props.slam ? "Sit out the Slam" : "Sit this week out"}</button>
    </Sheet>
  );
}
