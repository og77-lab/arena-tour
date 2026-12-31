/* ═══ WorldBoard ═══ The real players: every signed-in player's granny, by best rank, titles or prize money. The top three
   stand on the podium, your own place comes next, then everybody. Tap a row for that player's numbers. */

import { useEffect, useState } from "react";
import { getLeaderboard } from "../firebase";
import { C, HEAD, card2, title2, button2, money } from "../ui/theme";
import { arenaName } from "./artSprites";
import { Scene } from "./TourneyRoom";
import Icon from "./Icons";
import Room from "./Room";
import Segments from "./Segments";
import Sheet from "./Sheet";

var SOFT = { fontSize: 14, fontWeight: 700, lineHeight: 1.42, color: C.textSoft };
var CLIP = { overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" };
var MEDAL = ["linear-gradient(180deg,#fde68a,#f59e0b)", "linear-gradient(180deg,#f1f5f9,#a8b3c4)", "linear-gradient(180deg,#fed7aa,#d9783a)"];
var PAGE = 25;

/* the three ways to be best. v: bigger is better. Level on one, the others decide */
function rankOf(p) { return p.bestRank > 0 && p.bestRank <= 1000 ? p.bestRank : 0; }
function titles(n) { n = n || 0; return n.toLocaleString() + (n === 1 ? " title" : " titles"); }
var BY = {
  rank: { v: function (p) { return rankOf(p) ? 1001 - rankOf(p) : 0; }, show: function (p) { return rankOf(p) ? "#" + rankOf(p) : "—"; }, sub: function (p) { return titles(p.totalTitles) + ", " + money(p.careerMoney || 0); }, rest: ["titles", "money"],
    gap: function (a, b) { var d = rankOf(b) - rankOf(a); return d + (d === 1 ? " place" : " places"); } },
  titles: { v: function (p) { return p.totalTitles || 0; }, show: function (p) { return (p.totalTitles || 0).toLocaleString(); }, sub: function (p) { var g = p.gsTitles || 0; return (g ? g + (g === 1 ? " Grand Slam" : " Grand Slams") + ", b" : "B") + "est rank " + BY.rank.show(p); }, rest: ["rank", "money"],
    gap: function (a, b) { return titles(a.totalTitles - (b.totalTitles || 0)); } },
  money: { v: function (p) { return p.careerMoney || 0; }, show: function (p) { return money(p.careerMoney || 0); }, sub: function (p) { return "Best rank " + BY.rank.show(p) + ", " + titles(p.totalTitles); }, rest: ["rank", "titles"],
    gap: function (a, b) { return money(a.careerMoney - (b.careerMoney || 0)); } },
};
function sorted(rows, by) { var ks = [by].concat(BY[by].rest); return rows.slice().sort(function (a, b) { for (var i = 0; i < ks.length; i++) { var d = BY[ks[i]].v(b) - BY[ks[i]].v(a); if (d) return d; } return 0; }); }
function nameOf(p) { return p.playerName || "A granny"; }
function when(t) { var d = t && t.toDate ? t.toDate() : t ? new Date(t) : null; return d && !isNaN(d) ? d.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" }) : null; }

export default function WorldBoard(props) {
  var [rows, setRows] = useState(null), [bad, setBad] = useState(false), [by, setBy] = useState("rank"), [n, setN] = useState(PAGE), [open, setOpen] = useState(null), [post, setPost] = useState("");
  function load() { return getLeaderboard().then(function (d) { setRows(d); setBad(false); }).catch(function (e) { console.error(e); setBad(true); }); }
  useEffect(function () { load(); }, []);
  var B = BY[by], list = rows ? sorted(rows, by) : [], me = props.userId ? list.findIndex(function (p) { return p.id === props.userId; }) : -1;
  function update() { setPost("busy"); props.onSync().then(function () { return load(); }).then(function () { setPost("done"); }).catch(function () { setPost("bad"); }); }
  var state = post === "busy" ? "Sending…" : post === "done" ? "Up to date" : me < 0 ? "Put my career on the board" : "Update my numbers";
  return (
    <Room label="World leaderboard" z={960} still={!!open} onClose={props.onClose} over={open && (<Card p={open} mine={open.id === props.userId} riding={nameOf(open) === props.name} onClose={function () { setOpen(null); }} />)}>
      <Scene h={list.length ? 292 : 190} top={-40} arena={arenaName(5, "classic", "World leaderboard")} title="World leaderboard" sub={!rows ? "Real players" : !rows.length ? "Nobody yet. Be the first!" : rows.length === 1 ? "1 real player" : rows.length.toLocaleString() + " real players"} tools={(<span style={{ width: 46 }} />)}>
        {list.length > 0 && (<div style={{ position: "absolute", left: 12, right: 12, bottom: 34, height: 196, display: "flex", alignItems: "flex-end", gap: 7 }}>
          {[1, 0, 2].map(function (i) { var p = list[i]; return p ? (<Step key={p.id} p={p} i={i} v={B.show(p)} mine={i === me} onOpen={function () { setOpen(p); }} />) : (<span key={"none" + i} style={{ flex: 1 }} />); })}
        </div>)}
      </Scene>
      <div style={{ position: "relative", marginTop: -34, display: "flow-root", borderRadius: 16, boxShadow: "0 4px 16px rgba(28,18,8,0.22)" }}><div style={{ marginBottom: -12 }}><Segments value={by} onChange={function (k) { setBy(k); setN(PAGE); }} items={[{ id: "rank", icon: "rank", label: "Best rank" }, { id: "titles", icon: "trophy", label: "Titles" }, { id: "money", icon: "coin", label: "Money" }]} /></div></div>

      {bad ? (<div style={card2({ padding: 16 })}><div style={title2(18)}>The board isn't answering</div><div style={Object.assign({}, SOFT, { margin: "5px 0 12px" })}>Check your connection and try again. Your career is safe.</div><button onClick={function () { setBad(false); load(); }} style={button2("gold", { width: "100%" })}>Try again</button></div>)
        : !rows ? (<div style={card2(Object.assign({}, SOFT, { padding: 18, textAlign: "center" }))}>Fetching the grannies…</div>) : (<>
          <div style={card2({ padding: "14px 15px" })}>
            {me >= 0 ? (<>
              <div style={{ display: "flex", alignItems: "baseline", gap: 10 }}><span style={Object.assign(title2(22), { flex: 1 })}>You're {me + 1}{ord(me + 1)} of {list.length}</span><span style={title2(20, C.goldInk)}>{B.show(list[me])}</span></div>
              <div style={Object.assign({}, SOFT, { marginTop: 5 })}>{me === 0 ? "Nobody's ahead of you. Mind the view." : B.v(list[me - 1]) === B.v(list[me]) ? "Level with " + nameOf(list[me - 1]) + ", who's ahead on the rest of her career." : B.v(list[me]) ? B.gap(list[me - 1], list[me]) + " behind " + nameOf(list[me - 1]) + "." : nameOf(list[me - 1]) + " is just ahead."}{nameOf(list[me]) !== props.name ? " Your row is " + nameOf(list[me]) + ", the best of your family so far." : ""}</div>
            </>) : (<><div style={title2(18)}>You're not on the board yet</div><div style={Object.assign({}, SOFT, { marginTop: 5 })}>{props.userId ? "Your career goes up by itself at the end of each season, or right now if you like." : "Sign in and your career goes up here at the end of each season."}</div></>)}
            {props.userId ? (<><button onClick={update} disabled={post === "busy" || post === "done"} style={button2(me < 0 ? "gold" : "ghost", { width: "100%", marginTop: 12, opacity: post === "busy" || post === "done" ? 0.6 : 1 })}>{state}</button>{post === "bad" && (<div style={{ marginTop: 9, fontSize: 14, fontWeight: 800, color: C.redInk }}>That didn't go through. Try again in a moment.</div>)}</>) : props.onSignIn && (<button onClick={props.onSignIn} style={button2("gold", { width: "100%", marginTop: 12 })}>Sign in</button>)}
          </div>
          {list.length > 0 && (<div style={card2({ padding: "4px 12px" })}>
            {list.slice(0, n).map(function (p, i) { return (<Line key={p.id} p={p} i={i} by={B} mine={i === me} onOpen={function () { setOpen(p); }} />); })}
            {me >= n && (<><div aria-hidden style={{ textAlign: "center", padding: "2px 0", fontWeight: 900, color: C.textMuted, borderTop: "1px solid " + C.line }}>⋯</div><Line p={list[me]} i={me} by={B} mine onOpen={function () { setOpen(list[me]); }} /></>)}
            {list.length > n && (<button onClick={function () { setN(n + PAGE); }} style={button2("ghost", { width: "100%", margin: "9px 0", fontSize: 15.5, padding: "11px 14px" })}>Show {n + 1} to {Math.min(list.length, n + PAGE)}</button>)}
          </div>)}
        </>)}
    </Room>
  );
}
function ord(n) { var t = n % 100; return t > 10 && t < 14 ? "th" : ["th", "st", "nd", "rd"][n % 10] || "th"; }

/* One step of the podium */
function Step(props) {
  var i = props.i, p = props.p;
  return (<button onClick={props.onOpen} aria-label={nameOf(p) + ", number " + (i + 1)} style={{ flex: 1, minWidth: 0, padding: 0, border: "none", background: "none", cursor: "pointer", fontFamily: "inherit", textAlign: "center" }}>
    <span style={{ display: "block", padding: "6px 5px 7px", marginBottom: 5, borderRadius: 13, background: props.mine ? C.goldSoft : "rgba(255,253,246,0.96)", boxShadow: "0 3px 10px rgba(28,18,8,0.35)" }}><span style={Object.assign(title2(15.5), CLIP, { display: "block", lineHeight: 1.25 })}>{nameOf(p)}</span><span style={Object.assign(title2(17, C.goldInk), { display: "block", marginTop: 1 })}>{props.v}</span></span>
    <span style={{ display: "flex", justifyContent: "center", alignItems: "flex-start", height: [128, 96, 74][i], paddingTop: 8, boxSizing: "border-box", borderRadius: "11px 11px 0 0", background: MEDAL[i], boxShadow: "inset 0 3px 0 rgba(255,255,255,0.5)", fontFamily: HEAD, fontWeight: 700, fontSize: [38, 31, 26][i], lineHeight: 1, color: "rgba(63,42,29,0.82)" }}>{i + 1}</span>
  </button>);
}

function Line(props) {
  var p = props.p, i = props.i, me = props.mine;
  return (<button onClick={props.onOpen} style={{ display: "flex", alignItems: "center", gap: 10, width: me ? "calc(100% + 16px)" : "100%", margin: me ? "0 -8px" : 0, padding: me ? "10px 8px" : "10px 0", boxSizing: "border-box", border: "none", borderTop: i === 0 || me ? "none" : "1px solid " + C.line, borderRadius: me ? 13 : 0, background: me ? C.goldSoft : "none", textAlign: "left", cursor: "pointer", fontFamily: "inherit", color: C.text }}>
    <span style={{ width: i > 998 ? 42 : 34, flexShrink: 0, textAlign: "center", fontFamily: HEAD, fontWeight: 600, fontSize: 16, color: C.textSoft }}>{i < 3 ? (<span style={{ display: "inline-block", width: 32, height: 32, borderRadius: 16, lineHeight: "32px", fontSize: 17, color: C.ink, background: MEDAL[i] }}>{i + 1}</span>) : i + 1}</span>
    <span style={{ flex: 1, minWidth: 0 }}><span style={Object.assign(title2(16.5), CLIP, { display: "block", lineHeight: 1.25 })}>{nameOf(p)}</span><span style={{ display: "block", marginTop: 1, fontSize: 13.5, fontWeight: 700, lineHeight: 1.35, color: C.textSoft }}>{me ? "You. " : ""}{props.by.sub(p)}</span></span>
    <span style={title2(17)}>{props.by.show(p)}</span><Icon name="chevron" size={15} />
  </button>);
}

function Card(props) {
  var p = props.p, d = when(p.updatedAt);
  return (<Sheet z={970} label={nameOf(p)} onClose={props.onClose}>
    <div style={Object.assign(title2(23), { overflowWrap: "anywhere" })}>{nameOf(p)}</div>
    <div style={Object.assign({}, SOFT, { margin: "5px 0 12px" })}>{props.mine ? (props.riding ? "Your granny. " : "The best of your family so far. ") : ""}{(p.seasonsPlayed || 1) === 1 ? "First season" : p.seasonsPlayed + " seasons"} on tour.{d ? " Numbers from " + d + "." : ""}</div>
    {[["rank", "Best rank", BY.rank.show(p)], ["trophy", "Titles", (p.totalTitles || 0).toLocaleString()], ["crown", "Grand Slam titles", (p.gsTitles || 0).toLocaleString()], ["coin", "Prize money", money(p.careerMoney || 0)], ["chart", "Best season", p.bestSeasonPts ? p.bestSeasonPts.toLocaleString() + " points" : "—"]].map(function (r) { return (<div key={r[1]} style={{ display: "flex", alignItems: "center", gap: 11, padding: "11px 0", borderTop: "1px solid " + C.line }}><Icon name={r[0]} size={24} /><span style={{ flex: 1, fontSize: 15, fontWeight: 800 }}>{r[1]}</span><span style={title2(17, C.goldInk)}>{r[2]}</span></div>); })}
    <button onClick={props.onClose} style={button2("ghost", { width: "100%", marginTop: 10 })}>Close</button>
  </Sheet>);
}
