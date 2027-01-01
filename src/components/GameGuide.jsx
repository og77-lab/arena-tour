/* ═══ GameGuide ═══ The full player's guide: every tab, every rule, every number that matters.
   Opens from More (and from the match help). Chapters jump from the contents strip at the top.
   Numbers here mirror the game's formulas — keep them in step when the rules change. */

import * as React from "react";
import { createPortal } from "react-dom";
import { C, FONT, display, label, card } from "../ui/theme";
import { Rider, PLAYER_PALETTE, paletteFor } from "./Rider";
import { effectsOf, EffectList, Legend, statEffect } from "./Effect";
import { CompareLanes } from "./Lanes";
import Icon, { IconTile } from "./Icons";
import FanRules from "./FanRules";
import { CONDITIONS, FIELDS, DROP_LIMIT, STEP_TIRED } from "../engine/events";
import { GEAR } from "../engine/gear";
import { fatigueFx, WORSE, NUMB_RISK, NUMB_OUT } from "../engine/fitness";
import { RETIRE_FROM, HOF_RULE } from "../engine/aging";
import { TIERS, ptsLadder, champTotal } from "../models/constants";
import { weeklyTP, trainPts } from "../models/formulas";
/* Points you hold on reaching each round (R16 … F, Win), straight from the table; the Slam's R32 goes in its label */
function ladderRows() { return TIERS.map(function (t, i) { var l = ptsLadder(i), tail = l.slice(-5).map(function (x) { return x.pts.toLocaleString(); }); return [i === 5 ? "Slam (R32 " + l[0].pts.toLocaleString() + ")" : t.name].concat(tail); }); }
/* Training points for the week, by the round reached (0 = out in the first round) */
function tpRows() { return TIERS.map(function (t, i) { var r = []; for (var k = 0; k <= t.rounds; k++) r.push(String(weeklyTP(trainPts(i, k)))); return [t.name].concat(i === 5 ? r.slice(1) : r); }); }

/* One row per thing: icon + name on the left, its effect chips on the right */
function ChipRows(props) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 6, margin: "6px 0 10px" }}>
      {props.rows.map(function (r) {
        return (
          <div key={r.k} style={{ display: "grid", gridTemplateColumns: "112px 1fr", gap: 8, alignItems: "center", padding: "6px 8px", background: "#fff", border: "1.5px solid " + C.line, borderRadius: 10 }}>
            <span style={{ fontSize: 12.5, fontWeight: 900, color: C.text, lineHeight: 1.2 }}>{r.name}{r.sub && (<span style={{ display: "block", fontSize: 10.5, fontWeight: 800, color: C.textMuted }}>{r.sub}</span>)}</span>
            <EffectList list={r.list} empty={r.empty || "No change"} />
          </div>
        );
      })}
    </div>
  );
}

const { useRef } = React;

function H(props) { return (<div style={{ fontFamily: "'Fredoka','Nunito',sans-serif", fontSize: 16.5, fontWeight: 600, color: C.text, margin: "16px 0 5px" }}>{props.children}</div>); }
function P(props) { return (<p style={{ fontSize: 14, color: C.textSoft, lineHeight: 1.6, margin: "0 0 8px" }}>{props.children}</p>); }
function B(props) { return (<b style={{ color: C.text }}>{props.children}</b>); }
function List(props) {
  return (<ul style={{ margin: "0 0 8px", paddingLeft: 20, fontSize: 14, color: C.textSoft, lineHeight: 1.6 }}>{props.items.map(function (it, i) { return (<li key={i} style={{ marginBottom: 3 }}>{it}</li>); })}</ul>);
}
function Table(props) {
  return (
    <div style={{ overflowX: "auto", margin: "4px 0 10px" }}>
      <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 12.5, color: C.text }}>
        <thead><tr>{props.head.map(function (h, i) { return (<th key={i} style={{ textAlign: "left", padding: "7px 8px", background: "#fef3c7", color: "#78350f", fontWeight: 800, fontSize: 12, whiteSpace: "nowrap", borderRadius: i === 0 ? "10px 0 0 10px" : i === props.head.length - 1 ? "0 10px 10px 0" : 0 }}>{h}</th>); })}</tr></thead>
        <tbody>{props.rows.map(function (r, ri) {
          return (<tr key={ri} style={{ background: ri % 2 ? "transparent" : C.cardWarm }}>{r.map(function (c, ci) { return (<td key={ci} style={{ padding: "6px 6px", borderBottom: "1px solid " + C.line, verticalAlign: "top", fontWeight: ci === 0 ? 800 : 500 }}>{c}</td>); })}</tr>);
        })}</tbody>
      </table>
    </div>
  );
}
function Tip(props) {
  return (<div style={{ display: "flex", gap: 8, background: "#ecfeff", border: "1.5px solid #a5f3fc", borderRadius: 12, padding: "8px 10px", margin: "6px 0 10px", fontSize: 13.5, color: "#155e75", lineHeight: 1.5 }}>
    <span aria-hidden style={{ lineHeight: 0, marginTop: 1 }}><Icon name="whistle" size={18} /></span><span>{props.children}</span></div>);
}

/* The strike bar, labelled: where you land decides the score */
function ScoreBar() {
  return (
    <div style={{ margin: "8px 0 12px" }}>
      <svg viewBox="0 0 320 70" style={{ width: "100%", display: "block" }} aria-label="Strike scoring diagram">
        <rect x="4" y="18" width="312" height="24" rx="12" fill="#1e293b" />
        <rect x="190" y="21" width="42" height="18" rx="9" fill="#facc15" />
        <line x1="211" y1="16" x2="211" y2="44" stroke="#fff" strokeWidth="2" />
        <path d="M200 50 L196 58 L204 58 Z" fill="#ef4444" />
        <text x="211" y="12" fontSize="10" fontWeight="900" textAnchor="middle" fill="#166534">100</text>
        <text x="186" y="12" fontSize="9" fontWeight="800" textAnchor="middle" fill="#15803d">85</text>
        <text x="236" y="12" fontSize="9" fontWeight="800" textAnchor="middle" fill="#15803d">85</text>
        <text x="172" y="66" fontSize="9" fontWeight="800" textAnchor="middle" fill="#a16207">70</text>
        <text x="110" y="66" fontSize="9" fontWeight="800" textAnchor="middle" fill="#b91c1c">↓ falls further out</text>
        <text x="270" y="66" fontSize="9" fontWeight="800" textAnchor="middle" fill="#b91c1c">↓</text>
        <text x="200" y="68" fontSize="8" fontWeight="700" textAnchor="middle" fill="#ef4444">her strike</text>
      </svg>
    </div>
  );
}

var CHAPTERS = [
  { id: "welcome", icon: "👵", ic: "granny", title: "Welcome" },
  { id: "tabs", icon: "🧭", ic: "map", title: "Getting around" },
  { id: "season", icon: "📅", ic: "calendar", title: "The season" },
  { id: "tourney", icon: "🏟️", ic: "trophy", title: "Tournaments" },
  { id: "match", icon: "⚔️", ic: "lances", title: "The match" },
  { id: "score", icon: "🎯", ic: "target", title: "Scoring" },
  { id: "difficulty", icon: "📈", ic: "chart", title: "Difficulty" },
  { id: "training", icon: "🏋️", ic: "dumbbell", title: "Stats & training" },
  { id: "money", icon: "💰", ic: "coin", title: "Prize money" },
  { id: "gear", icon: "🧰", ic: "bag", title: "Lances & saddles" },
  { id: "fitness", icon: "💪", ic: "battery", title: "Fitness & physio" },
  { id: "fans", icon: "❤️", ic: "heart", title: "Crowd love & the press" },
  { id: "paper", icon: "📰", ic: "paper", title: "The Daily Cluck" },
  { id: "rivals", icon: "😤", ic: "lances", title: "Rivals" },
  { id: "ranks", icon: "🏆", ic: "rank", title: "Rankings & profiles" },
  { id: "ach", icon: "🏅", ic: "medal", title: "Achievements" },
  { id: "gala", icon: "🎩", ic: "crown", title: "End of season" },
  { id: "age", icon: "🌅", ic: "granny", title: "Age, retirement & legends" },
  { id: "settings", icon: "⚙️", ic: "gear", title: "Settings & saves" },
  { id: "tips", icon: "📣", ic: "whistle", title: "Coach's tips" }
];

function body(id) {
  switch (id) {
    case "welcome": return (<>
      <div style={{ display: "flex", justifyContent: "center", gap: 8, margin: "0 0 8px" }}>
        <Rider palette={PLAYER_PALETTE} width={120} pose="cheer" /><Rider palette={paletteFor(57, 7)} width={120} pose="idle" flip={true} />
      </div>
      <P>You're a granny on a rooster, starting at <B>#1000 of 1,000</B> on the world jousting tour. Every week you ride in a tournament, win matches with well-timed strikes, earn ranking points, prize money and training, and climb — from the dusty Futures lanes to the golden helmets of the top ten.</P>
      <P><B>Your granny&apos;s look.</B> On the first screen you pick one of seven looks for her (the original, the colander, the night owl, the kitchen general, the Sunday best, the sporty nan or the tweed lady) and give her a name. The look is for show only: it changes nothing in a match.</P>
      <P>Every one of the 999 other grannies is a full rider too: she plays her own tournaments, earns points, trains by the same rules as you, and has her own face, rooster, trait and opinions.</P>
      <Tip>The whole game rests on one skill: stopping the moving marker on the centre of the gold zone. Everything else — training, money, fans — shifts the odds, but your timing decides matches.</Tip>
    </>);

    case "tabs": return (<>
      <P>Five tabs live in the bar at the bottom of the screen:</P>
      <Table head={["Tab", "What's there"]} rows={[
        ["🏠 Home", "Your granny on this week's ground (tap her for your profile), the next event and its button, and a card into each place: Condition, Training, Crowd love (your score, why it moved and what it gives you) and your rival. The paper and Knitter are here too, for something to read. The gear opens the settings."],
        ["🏋️ Train", "Skills: training points on six stats (tap one to see what it does), and the practice lane. Condition: how tired you both are, what it costs you and your injuries. Help: everyone your prize money can hire (the coach, the physio, the pedigree and the season contract). A red badge shows how many skills you can afford."],
        ["📅 Season", "Calendar: the four blocks, what's next and what you're chasing. My results: every tournament you rode, one season at a time (tap one for its draw), and the season champions. Tour: every draw of every week, last week's champions, the newcomers and the farewells."],
        ["🏆 Ranks", "The world rankings, opening on where you stand (Around you / Top 50; tap any granny for her profile), and the leaderboard of real players."],
        ["👵 Career", "My career: your record, rank trend, the family wall, the Hall of Fame and your achievements. Settings: your account, the game guide, the rules, the tutorial, music and sound switches, and saves."]
      ]} />
    </>);

    case "season": return (<>
      <P>A season is <B>20 events</B> in four blocks. Each block is four weekly tournaments followed by a <B>Grand Slam</B>. After the 20th event, the top 16 ride in the <B>Season Finals</B>, then the season ends with a gala.</P>
      <H>Ranking points and defending</H>
      <P>Your world rank is your <B>season points</B>. Points carry over into the next season, but the points you won at a given week last season <B>drop off</B> when that week comes round again. You "defend" them: win more than last time and you climb, less and you slip. Home and the Season tab show what you're defending this week (🛡️) and how much is still to defend this season; the Season tab opens at the current week, with each week's points to defend in red. Every rival plays by the same rule, so a rank always means the points won over the last 20 weeks.</P>
      <H>Grand Slams</H>
      <P>Only the <B>top 64</B> may enter a Slam. A rider ranked 65–74 with <B>80+ fans</B> gets a fan wildcard. If you can't enter, the Slam is played without you by the 64 rivals who made it, and your week counts as a rest week (no points; last season's points for that week drop off, as for everyone). Slams are 64 riders, best of 5 sets, and worth enormous points.</P>
      <H>Season Finals</H>
      <P>The top 16 after event 20 are split into four houses of four (🔥 Phoenix, 🌊 Kraken, 🐉 Wyvern, ⚡ Chimera). Everyone plays everyone in her house (3 points a win; level on wins, whoever won when they met is ahead, and after that the higher-ranked); the four house winners meet in the semifinals and then the World Final. Every Finals match is best of 5, and every one tires you (and her). If you don't qualify, the Finals are played without you and a world champion is crowned all the same.</P>
    </>);

    case "tourney": return (<>
      <P>Tap <B>Choose tournament</B> on Home or Season. Your rank decides which tiers are open, and each open tier has its own tab (the lock shows all of them):</P>
      <Table head={["Tier", "Open to ranks", "Sets", "Champion's points", "Champion's prize"]} rows={[
        ["Futures", "601–1000", "Best of 3", champTotal(0).toLocaleString(), "$4.6K"],
        ["Challenger", "301–700", "Best of 3", champTotal(1).toLocaleString(), "$16K"],
        ["Tour 250", "101–400", "Best of 3", champTotal(2).toLocaleString(), "$64K"],
        ["Tour 500", "31–200", "Best of 3", champTotal(3).toLocaleString(), "$162K"],
        ["Masters", "1–64", "Best of 5", champTotal(4).toLocaleString(), "$460K"],
        ["Grand Slam", "1–64", "Best of 5", champTotal(5).toLocaleString(), "$1.6M"]
      ]} />
      <P>Each tournament is a knockout bracket (32 riders, 64 at a Slam). Every round you win adds points and prize money; the totals above are for winning the whole thing. Lose and your week is over. Every step up is a real step: <B>winning a tier is worth about reaching the quarterfinal of the tier above</B>, and winning one round at a Masters is worth a quarterfinal or semifinal at a Tour 500. Points you hold once you reach each round — reach the final and lose it, you keep the F number; win it, you get the Win number (shown on every tournament card):</P>
      <Table head={["Tier", "R16", "QF", "SF", "F", "Win"]} rows={ladderRows()} />
      <P>Beating a higher-ranked rider earns no extra ranking points (the same as in tennis) — the crowd loves an upset, though.</P>
      <H>Named events: pick your week</H>
      <P>Each week several tournaments run at once in every tier, and all 1,000 riders play one of them. Each shows its lanes, its entrants and the champion's points and prize. Tap one and it opens, with what every round pays; if you're defending points from last season, it says how far you must get to beat them. <B>Ride here</B> goes on to Get ready. The details:</P>
      <List items={[
        <span key="n"><B>Name and lanes</B> — the conditions change the match for both riders:</span>,
        <span key="e"><B>Entrants (★)</B> — who signed up. ★★★ tough entrants: mostly the tier's top-ranked riders, +10% points. ★★ mixed. ★ weaker entrants: mostly lower-ranked riders, −10% points.</span>,
        <span key="s"><B>Top seeds</B> — the two best-ranked riders in the draw, and what the champion takes home.</span>
      ]} />
      <CompareLanes />
      <ChipRows rows={Object.keys(FIELDS).map(function (k) { var f = FIELDS[k]; return { k: k, name: "★".repeat(f.stars) + " " + f.label, list: effectsOf({ pts: f.pts }), empty: "Normal points" }; })} />
      <P>Grand Slam weeks have a single named Slam (The Coop Open, The Swamp Slam, Wimblehen-on-Wold, The Gale Cup), each with its own lanes.</P>
      <H>Getting into a higher tier early</H>
      <List items={[
        <span key="a"><B>Fan wildcard:</B> if you're ranked just outside the tier above (within 15% of its cut) and have 70+ fans, it opens for free.</span>,
        <span key="b"><B>Paid entry:</B> under the tournaments you can buy your way into the tier above for this week only (it uses this week's investment).</span>
      ]} />
      <H>Stepping down a tier</H>
      <List items={[
        <span key="a">Any rider may enter the tier just <B>below</B> her rank range — at most <B>{DROP_LIMIT} times a season</B>. The count starts again each season.</span>,
        <span key="b">You choose when. Its tab says <B>Step down</B>, and how many you have left.</span>,
        <span key="c">Rivals follow the same limit. A rival steps down only when she's worn (under {STEP_TIRED}% on either meter) or carrying an injury.</span>
      ]} />
      <P>Between matches you're in <B>the riders' tent</B>: who's next, what a win is worth and who it leads to. <B>Draw</B> opens the whole draw, a tab for each round. In the Finals the same button shows the four groups.</P>
    </>);

    case "match": return (<>
      <H>The match elements</H>
      <P>Everything in the game that changes a match — lanes, gear, tiredness, training — changes one of these. The same little chips are used everywhere.</P>
      <Legend />
      <H>1 · The riders' tent</H>
      <P>Before every match the tent sets you side by side: gold zone, bar speed and fitness today (green where you're better, red where she is), the difficulty, how often you've met, and what each of you does best. A pink banner marks your arch-rival. <B>Her full report</B> has the rest: accuracy, gear, injuries, every stat and her rooster. Take your time, then tap <B>To the lanes</B>.</P>
      <H>2 · The opening</H>
      <P>The VS splash plays in full, then 3–2–1 and the announcer's <B>FIGHT!</B> Before a <B>final</B> (only a final) you first get a special build-up: the trophy, your road to the final, and your opponent revealed from the shadows.</P>
      <H>3 · Sets and strikes</H>
      <List items={[
        <span key="1">A match is played in <B>sets</B>; each set is <B>3 strikes</B>.</span>,
        <span key="2">Each strike, you and she both score. The set goes to whoever has the <B>higher average</B> of the three, rounded as the screen shows it — one bad strike can be rescued. <B>Level averages (say 83–83) go to tie-break strikes</B> until one rider is ahead.</span>,
        <span key="3">Win the majority of sets: best of 3 (first to 2) up to Tour 500, best of 5 (first to 3) at Masters, Slams and the Finals. A deciding set only happens if it's needed.</span>
      ]} />
      <H>4 · Striking</H>
      <P>A blue marker sweeps back and forth across the bar. Tap the big round <B>STRIKE</B> button (or the arena, or press Space) when it's in the gold zone — as close to the white centre line as you can. The bar gets a little faster with every strike and every set; a new set starts a touch faster than the last.</P>
      <H>5 · Reading the screen</H>
      <List items={[
        <span key="a">The chip at the top shows the set and strike. On the last strike of a set it turns into <B>Last strike of the set</B>, <B>Last strike for the match</B>, <B>Save the match</B> or <B>All on the line</B>, with the score you need.</span>,
        <span key="b">Coloured orbs under each name are that set's strikes. The bar below them is the set's running gap.</span>,
        <span key="c">Your strike leaves a tick on the bar, hers a red ▲. Between sets a break screen shows the set result.</span>,
        <span key="d">When the match is decided, the loser is unseated and the outro shows the score, points and prize.</span>
      ]} />
      <Tip>Progress is saved after every strike. Close the game mid-match and you'll pick up exactly where you left off.</Tip>
    </>);

    case "score": return (<>
      <P>Both of you are scored the same way: <B>where the lance lands on the bar</B>.</P>
      <ScoreBar />
      <Table head={["Where you land", "Score"]} rows={[
        ["On the centre line", "100"],
        ["Inside the gold zone", "100 only dead on the line, 85 at the zone's edge — falling fastest near the centre (a fifth of the way out keeps about 95, half way about 91)"],
        ["Just outside the gold", "A sharp drop to 70"],
        ["Further out", "Falls about 2 points for every % of the bar, down to your floor"]
      ]} />
      <List items={[
        <span key="a">The landing score above is <B>0–100</B>, and <B>100 means dead on the line</B>. Bonuses go <B>on top, with no ceiling</B> — so a near-perfect strike with good training can read 103, and the very best riders average a little over 100.</span>,
        <span key="b"><B>Aim (extra points)</B>: about +0.5 a level on every strike (a little less at high levels; level 9 is about +3.4).</span>,
        <span key="s"><B>Stubbornness (softer misses)</B>: misses lose fewer points and the worst strike (the floor, 15 untrained) is higher.</span>,
        <span key="gr"><B>Gear</B> adds or takes points (on gold hits, on misses, or every strike), and <B>tiredness</B> takes points off your misses. The line under your score shows it all: <i>In the gold 98 + 3 Extra + 2 Gear = 103</i>.</span>,
        <span key="c">There's almost no luck: ±1 point on the landing. The same strike always scores about the same.</span>,
        <span key="d">Labels follow the landing, not the bonuses: <B>PERFECT!</B> a true bullseye (99+), <B>GOLD!</B> inside the zone, <B>CLOSE</B> just outside, <B>MISS</B> beyond.</span>
      ]} />
      <H>How your opponent scores</H>
      <P>She strikes on the same kind of bar and is scored by the same rule. Her <B>talent</B> decides how tightly she groups around the centre — a gifted granny lands near 100 time after time, a developing one sprays all over. The round's speed spreads her out just as it does you.</P>
      <H>The crowd's roar</H>
      <P><B>The stands:</B> whoever the crowd loves more gets a slightly wider gold zone — <B>+1% of the bar per 25 ❤️ more</B> than the other rider (at most +1.5%), doubled on match-point strikes.</P>
    </>);

    case "difficulty": return (<>
      <P>How hard a strike is comes from three things:</P>
      <Table head={["What", "What it does"]} rows={[
        ["1 · Your levels", "Your own levels build your own bar: a slower bar, a wider gold zone, extra points, softer misses. Her levels build her bar, never yours."],
        ["2 · The round", "Each tier starts a step harder, and each round within a tournament adds a little more. This narrows the gold zone and speeds the bar for both of you."],
        ["3 · Accuracy", "Where you stop on your bar is your finger. Where she stops is her talent: how close to the centre she lands, a little worse when her bar runs faster, with a form for the day."],
        ["4 · The gap", "Each rider's ability is her usual strike from her talent and training alone (gear, tiredness and lanes don't count — they come and go). The stronger rider's gold zone grows and the weaker one's shrinks, by 0.15% of the bar per point of difference, at most 1% each (a gap of about 7 points or more). Two riders of a level feel nothing; a qualifier facing one of the three best feels it all. The weaker rider's part fades with every set she wins."]
      ]} />
      <P>An example — the width of your gold zone with Steady Stride (bigger gold):</P>
      <Table head={["Situation", "Gold zone"]} rows={[
        ["Futures round 1, no training", "12% of the bar"],
        ["Same, Steady Stride 5", "13.7%"],
        ["Same, Steady Stride 10", "15%"],
        ["Masters final, Steady Stride 15", "about 6.6%"]
      ]} />
      <P>The gold zone never shrinks to nothing: once it is under 8% of the bar, every further squeeze (a late round, wind, tiredness, gear, the gap) counts less and less, so it bottoms out around 4–5%. The bar never gets impossibly fast or slow either.</P>
    </>);

    case "training": return (<>
      <P>Six stats, each from level 0 to 20 (lower later in a career — see <B>Age, retirement & legends</B>): three for the granny, two for the rooster, and Bounce-back for recovery. Every level builds <B>your own bar</B>; her levels build hers. Each level gives a little less than the one before (level 20 works like 11).</P>
      <ChipRows rows={[["r", "⚡ Reflexes (slower bar)"], ["f", "🎯 Aim (extra points)"], ["g", "🛡️ Stubbornness (softer misses)"], ["s", "🫀 Stamina (less speed-up)"], ["p", "🐾 Steady Stride (bigger gold)"], ["b", "🔋 Bounce-back"]].map(function (x) { return { k: x[0], name: x[1], sub: x[0] === "b" ? "counts on its own" : "each level ahead", list: statEffect(x[0]) }; })} />
      <H>Training points (TP)</H>
      <P>Everyone on tour — you and every rival — earns TP by the same rule every week: <B>8 for turning up, plus more for every round you win</B> — the deeper the run and the higher the tier, the more. A deep run buys you a few levels on the riders who went out early; the edge fades once you move up to a tier where everyone is winning that much.</P>
      <Table head={["Tier", "Out in R1", "R16", "QF", "SF", "F", "Win"]} rows={tpRows()} />
      <P>(At a Slam the first column is reaching the R32.) You also get <B>sponsor TP</B> from your fans (one per 10 fans).</P>
      <P>Each level costs more than the last: 15 TP for level 1, 30 for level 2, 45 for level 3… up to 165 for level 10. From level 11 each level costs almost double the one before (314, 596, 1,132, 2,150…), so every rider tops out at her own height: the best reach 14–16 in a stat over a long career, and nobody maxes them all.</P>
      <H>On the Train tab</H>
      <List items={[
        <span key="a">Tap a stat for what it does, exactly what the next level gives, when it's worth training, and its ceiling once age has lowered it. The gold button trains it straight away.</span>,
        <span key="b">The dark mark on each bar, and the line under it, show the average level of the riders ranked near you — ahead, behind or level.</span>,
        <span key="c">Every level you buy plays a quick gag: a swatted fly, a bullseye, a bounced pillow, a treadmill, a balance beam.</span>
      ]} />
      <H>The practice lane</H>
      <List items={[
        <span key="a">Tap <B>Practise</B> on the Train tab for free strikes on your own bar: your training levels, at the level of the best tier you can enter, on classic lanes, fresh and with the plain broom.</span>,
        <span key="b">Three strikes to a round, each a little faster, as in the first set of a match. Then it starts over.</span>,
        <span key="c">After each strike you see the landing score (0–100, before any bonuses) and your timing. <B>Early</B> means you tapped before the line, <B>late</B> after it.</span>,
        <span key="d">The card below shows your last 10 strikes: how many were in the gold, the average, your usual timing, and how many were early or late.</span>,
        <span key="e">After 30 strikes it shows your accuracy here, next to your accuracy in matches.</span>,
        <span key="f">Nothing counts: no points, no tiredness, no wear on your kit, and your match accuracy doesn't change.</span>
      ]} />
    </>);

    case "gear": return (<>
      <P>After you pick a tournament you land on <B>Get ready</B>: a lance and a saddle, each in one list. First what's <B>in your locker</B>, then what <B>Mavis's shop</B> has for today's lanes, then the rest. <B>Tap anything to try it on</B>: your granny wears it, and the numbers at the bottom show what it does against the free broom and tea-cosy. If it isn't yours yet, the button says what it costs. Nothing is paid or used up until you press it; ✕ goes back to the tournament list.</P>
      <List items={[
        <span key="a">The <B>🧹 Trusty Broom-Handle</B> and the <B>🫖 Tea-Cosy Saddle</B> are free, neutral and always yours.</span>,
        <span key="b">Everything else lasts a set number of tournaments (1, 2, 3 or 5). Each tournament you enter with it uses one, however many rounds you play.</span>,
        <span key="c">Prices follow the best tier you can enter: one tournament's worth costs about 3% of that tier's champion prize.</span>,
        <span key="d">Gear changes <B>your</B> bar only, never your opponent's. After each strike the breakdown shows its points as <B>Gear</B>.</span>,
        <span key="r"><B>Rivals shop too</B>, with prize money they actually won: each picks the kit she thinks suits the lanes (the tour's best judge it well, lower ranks guess), keeps a reserve, orders made-to-measure kit when she can afford it, and books the physio or hires for the season when worn out. Her kit shows in her full report.</span>,
        <span key="e">Every item is <B>made for one or two kinds of lanes</B>, and its label says which. There it helps; in the wrong lanes it costs you; elsewhere it hardly matters. Between two equal riders, the right lance or saddle wins about 55–60 matches in 100, a little more for a very sharp shooter.</span>,
        <span key="m"><B>Made to measure:</B> once you can enter a Tour 500, the <B>Thursday Knitting Circle</B> takes orders: look for <B>Made to measure</B> in the shop, made for the lanes of the tournament you picked. The lance gives a bigger gold zone and more points on every strike; the saddle a slower bar that speeds up less. That's a step better than the shop's item in those lanes, and nothing at all in any other. Each lasts 3 tournaments and costs about 20% of a champion's prize per tournament: $276K apiece at Masters level.</span>
      ]} />
      <ChipRows rows={GEAR.filter(function (g) { return !g.basic && !g.made; }).map(function (g) { return { k: g.id, name: g.icon + " " + g.name, sub: "Lasts " + g.uses + " · made for " + g.lanes.map(function (c) { return CONDITIONS[c].icon + " " + CONDITIONS[c].name; }).join(", "), list: effectsOf(Object.assign({}, g.fx, g.cond[g.lanes[0]])) }; })} />
    </>);

    case "fitness": return (<>
      <P>You have <B>two fitness meters</B>, 0–100%: 👵 the granny's and 🐓 the rooster's. They're on Home (Condition), with any injury under the one who's carrying it, in the Get ready screen, in the match header and in the riders' tent (hers too).</P>
      <List items={[
        <span key="a"><B>Every match tires both of you:</B> −3.4% granny and −4% rooster for every set you ride, so a three-set match tires you more than a two-set one, and a long tournament more than a short one. A deep run leaves you tired in the later rounds — and so is the rider who got there with you.</span>,
        <span key="b"><B>A tired granny:</B> the gold zone gets narrower (up to −4% at 0) and misses score less (up to −10). The strike breakdown shows it as <B>Tired</B>.</span>,
        <span key="c"><B>A tired rooster:</B> the bar starts faster (up to +18%) and speeds up more after every strike (up to +60%).</span>,
        <span key="d"><B>Fitness only comes back between tournaments:</B> 36% of whatever is missing comes back after every tournament, plus about 0.5% per level of 🔋 <B>Bounce-back</B> (each level a little less than the one before). A <B>rest week</B> brings back 75% of what's missing (and double the Bounce-back): tap <B>Rest this week</B> at the bottom of the tournament screen, or skip a Grand Slam you can't enter. You score no points that week and last season's points for it drop off. Only part comes back, so tiredness builds up: a rider who goes deep every week without a break sits around half, and someone on tour is nearly always tired.</span>,
        <span key="e"><B>🔋 Bounce-back</B> is the sixth stat (0–20). Unlike the others it counts on its own, not against your opponent.</span>,
        <span key="f"><B>Physio staff</B> (Train → Help, one booking a week): 👩‍⚕️ Nurse Nellie +25% granny, 🩺 Dr. Featherby the rooster chiropractor +25% rooster, 🛁 a spa weekend at Bingo-on-Sea +14% both — straight away.</span>,
        <span key="h"><B>Season contract</B> (Train → Help): hire Nurse Nellie for the granny <B>or</B> Dr. Featherby for the rooster until the season ends. Every week, played or rested, that side gets back another 16% of what it's missing, and its injuries heal a tournament sooner. One contract a season; it doesn't use the week's investment. It costs about 1.5 champion's prizes for a full season ($690K at Masters level), less for every week already gone. Rivals can hire too.</span>,
        <span key="i"><B>Injuries:</B> over 35% nobody gets hurt. Under it every match risks one (up to 10% a match at 0), and the lower the meter, the worse. <B>A knock</B> makes your bar a bit worse for 2–3 tournaments. <B>A bad one</B> (mostly under 20%) is like riding exhausted, on top of being tired, for 3. Ride on with it untreated and every match has a {Math.round(WORSE * 100)}% chance of making it worse still. <B>Laid up</B> (only under 10%, or a neglected bad one) means you withdraw, keep what you'd won, and miss the next tournament, or the next two if you neglected it. In a granny's first season nothing is worse than a bad one.</span>,
        <span key="i2"><B>Where it hurts:</B> 🦵 knee (faster bar), 💪 elbow (points off every strike), 🪑 back (a bit of everything), 🐾 claw (smaller gold), 🪽 wing (faster bar and more speed-up), 🦴 wishbone (smaller gold and more speed-up). Physio on that side shortens it by a tournament and stops it getting worse. When you're laid up, only time helps.</span>,
        <span key="i2b"><B>A sign beside the name</B> shows who's hurt, you or a rival: a plaster for a knock, a white cross on red for a bad injury or a rider who's laid up. Tap her name in the rankings to see what it is.</span>,
        <span key="i3"><B>Something for the pain:</B> 🍲 Mavis's special soup for the granny, 🌽 pep corn for the rooster (on Home, right above Condition, or Train → Help). With a bad injury, or laid up, you ride this tournament with only a knock. When it's over there's a {Math.round(NUMB_RISK * 100)}% chance you're laid up for the next {NUMB_OUT} tournaments, whatever you did in it or do after it. Once per injury, and not for a knee or a wing. Rivals take it too, usually before a Slam.</span>,
        <span key="i4"><B>Walkovers:</B> rivals get hurt by the same rules. If your next opponent can't go on, you're through without riding (points yes, crowd no). The final is always ridden.</span>,
        <span key="sf">The Season Finals count as a tournament like any other: they tire you, they can injure you, and what's left of an injury after them goes with you into the first weeks of the new season.</span>,
        <span key="g">Every rider on tour plays by the same fitness rules.</span>
      ]} />
      <ChipRows rows={[80, 60, 40].map(function (v) { var x = fatigueFx({ g: v, r: v }); return { k: v, name: "At " + v + "% fitness", sub: v === 60 ? "≈ a final" : null, list: effectsOf({ zone: Math.round(x.zone * 10) / 10, miss: Math.round(x.miss), speed: Math.round(x.speed * 100) / 100, accel: Math.round(x.accel * 100) / 100 }) }; })} />
    </>);

    case "money": return (<>
      <P>Prize money buys <B>one investment per tournament week</B> (all under <B>Train → Help</B>, except the paid entry). Tap one to see what it does before you pay. After you make one, the rest lock until you play that week's tournament. Prices follow the prizes at your level, so they stay meaningful as you climb.</P>
      <Table head={["Investment", "What you get", "Price"]} rows={[
        ["📣 Private session", "+10 TP at Futures and Challenger level, 15 at the 250s, 27 at the 500s, 52 at the Masters", "20% of a champion's prize at your top open tier — about $900 at Futures, $90K at Masters"],
        ["🎟️ Paid entry", "The tier above your range, this week only (tournament list)", "35% of that tier's champion's prize — about $5.7K for Challenger"],
        ["🩺 Physio", "Fitness back now, injuries heal a tournament sooner", "12–18% of a champion's prize"],
        ["🍲 Something for the pain", "Ride on a bad injury this week, and risk being laid up after it (Train → Help, only when you need it)", "25% of a champion's prize"],
        ["🧬 Pedigree certificate", "On sale once the rooster's Stamina (less speed-up) or Steady Stride (bigger gold) starts to age. Each certificate raises the highest level you can train both to by 2 (+2, +4, +6), on top of their age ceilings", "$250K, $1M, $3M"]
      ]} />
      <P>Two things don't use the weekly investment: lances and saddles (Get ready screen), and the season contract with the nurse or the chiropractor (Train → Help, about 1.5 champion's prizes for a full season).</P>
      <P>The world leaderboard counts everything your granny has ever earned, so spending never costs you places there.</P>
    </>);

    case "fans": return (<>
      <P><B>Crowd love</B> (❤️, 0–100, starting at 0) is a score of how much the crowd loves you, not a head count. Open it from Home to see why it moved this week.</P>
      <FanRules />
      <H>🧶 Knitter</H>
      <P>The granny social network (posts are <i>knits</i>). It's on Home: selfies, comments, hashtags to tap, and a follower count that grows as you win. It's there for a laugh and changes nothing in the game.</P>
      <H>The press conference</H>
      <P>Before you answer you see what this outlet's readers love and dislike, and every answer is labelled: 😏 cheeky dig, 🙈 daft excuse, 😇 good sport, 💪 bold promise. No dice: the result comes from the readers' taste, the moment (a humble winner, a gracious loser, a dig at your rival) and whether you repeat last week's kind of answer. A well-liked answer can go viral and double. Afterwards you see every point and why.</P>
    </>);

    case "paper": return (<>
      <P>A new issue of <B>The Daily Cluck</B> prints after every tournament, and you can read it any time from Home (with the last eight issues).</P>
      <List items={[
        <span key="a"><B>The front page</B> goes to the week's biggest story — a Slam champion, a new world #1, a Cinderella title, a giant-killing, or you if you earned it.</span>,
        <span key="b"><B>Your week:</B> points, prize money, your best win, who knocked you out, and your interview quote with the crowd's verdict.</span>,
        <span key="c"><B>The feud:</B> what your rival did this week and your head-to-head.</span>,
        <span key="d"><B>Around your ranking:</B> who's climbing and falling near you, and gym gossip.</span>,
        <span key="d2"><B>Fresh blood:</B> from season 2, the first issue of a season introduces the newcomers (one joins for every granny who retired) and the four with the highest potential. After that, <B>Rookie watch</B> reports on a rookie when there's news: a title, a first break into the top 300, 200, 100 or 50, or a climb of 60 places or more. For a season's first five weeks, Home shows the three newcomers with the highest potential; tap one for her profile.</span>,
        <span key="d3">About one rookie in three is <B>outspoken</B>: when she's in the news she says what she thinks on Knitter, about you if she's anywhere near your ranking, otherwise about the world No. 1.</span>,
        <span key="e"><B>World tour:</B> the top five and the week's biggest title.</span>
      ]} />
      <P>When it opens after a tournament, tap <B>Fold the paper</B> to put it away.</P>
    </>);

    case "rivals": return (<>
      <P>Your <B>arch-rival</B> is the granny you keep meeting — preferably the one who keeps beating you. She's picked from your head-to-head record after each tournament (at least two meetings and one loss to her).</P>
      <List items={[
        <span key="a">She shows on Home, with a red banner before your matches, a badge on her profile, and her own column in the paper.</span>,
        <span key="b">Beat her for <B>Sweet Revenge</B> (+3 fans).</span>,
        <span key="c">Lead her head-to-head by three and the feud is <B>settled</B> — she stops bothering you, and the next grudge can take her place.</span>
      ]} />
    </>);

    case "ranks": return (<>
      <P>The Ranks tab opens with where you stand: your place, the riders just ahead and behind, and how far the Season Finals are. Below it, <B>Around you</B> lists the riders near you (the buttons show 25 more, all the way through the 1,000), with your record against the ones you've met. A gold line marks the top 16 (Season Finals) and the top 64 (Grand Slams). Switch to <B>Top 50</B> to see the leaders. Golden helmets mark the top ten; the world #1 wears the crown.</P>
      <H>Profiles</H>
      <P>Tap any granny for her profile. <B>About:</B> her rooster, her best rank and titles, every match between you (with each set's score), her crowd love and what it means when you meet, and how close she is to the Hall of Fame. <B>Skills:</B> her natural talent and potential, and her training levels with yours marked on the same bars. <B>Results:</B> her career, her prize money this season and every week she rode.</P>
      <P>A rival's <B>talent</B> grows slowly through her career, up to her <B>potential</B>. Nobody on the tour is below talent 60 — newcomers start at 60–62 — and only three riders can ever pass 90; below them the ceiling falls steadily with each rider's place in the talent order, so every few dozen places down the tour is a step weaker. By ability (not ranking), the three strongest post a set of 100+ about one set in six to eight, the next seven about one in twelve, the 11th–30th about one in twenty, the 31st–60th about one in thirty-five, the 61st–100th about one in seventy, and below the 300th almost never: a matter of chance, never a schedule.</P>
      <P>Tap your granny on Home for your own. It also shows your accuracy, measured from your strikes, and your milestones. <B>Rename</B> changes your granny's name and your rooster's.</P>
      <P>Under Results, <B>Week by week</B> lists each tournament she rode this season and last, the round she reached and the points she won. Tap a week to see that tournament's whole draw, with her path lit up.</P>
      <H>Tour results</H>
      <List items={[
        <span key="a"><B>Tour results</B> (Season → Tour) opens every tournament of a week, yours and all the others, with each champion. ‹ › step between weeks.</span>,
        <span key="b">Tap a tournament for its full draw, round 1 to the final. Tap a name in the draw for her profile.</span>,
        <span key="c">The search box finds any granny by name. The Season tab (tap a played week) and the paper ("Every draw of the week") open the same list.</span>,
        <span key="d">The tour keeps every week of this season and last; older seasons keep each rider's best round and titles in every tier.</span>
      ]} />
    </>);

    case "ach": return (<>
      <P><B>43 achievements</B> in seven groups — on the tour, years on tour (seasons 10, 20, 30, 40, 50, 75 and 100, counted across every granny of your family), with the lance, the ladder, feuds, crowd & press, and the gym. A badge slides down from the top when you earn one. The cabinet on the Career tab shows your latest on the shelf, then the ones you're at least half way to, then every badge by group. A grey badge's ring fills as you get closer; tap any badge for how it's won. The two hardest in the gym are <B>Peak Granny</B> (any match stat to level 14) and <B>Bionic Granny</B> (all five match stats to level 12).</P>
    </>);

    case "gala": return (<>
      <P>When the season is over, the <B>Grand Gala</B> plays: the world champion is crowned, the season's awards are handed out one envelope at a time (most titles, biggest climb, most training, your best quote, fan favourite — and the participation ribbon), your season in numbers, the hall of the golden helmets, the grannies who retire this year (In memoriam, mostly), anyone entering the Hall of Fame, and a goal for next season. Your training, prize money, badges, fans, rival and newspaper archive all carry over into the new season — and so do last season's points, which you'll defend week by week.</P>
    </>);

    case "age": return (<>
      <P>Grannies get older, and every rider ages by the same rules, you included. Age is counted in <B>seasons on the tour</B> (your profile and the Train tab show yours).</P>
      <H>Each stat ages on its own</H>
      <List items={[
        <span key="a">Each stat has its own first season of decline, somewhere after season 9 to 13, and its own pace (slow, average or fast). Both are fixed for each granny when she starts, and nobody knows them in advance.</span>,
        <span key="b">When a stat starts to age, it gets a ceiling: the level it holds then (at least 12). From then on the ceiling drops every season, about a quarter of a level at first and a little faster each year, with a dice roll on top. It never goes back up.</span>,
        <span key="c">Levels above a ceiling are lost at the start of a season. The rooster pedigree adds its levels on top of the ceiling, whenever you bought it.</span>,
        <span key="d">So one granny's Reflexes fade early while her Aim holds for years, and the next one the other way round. The Train tab shows each stat's ceiling once it has one.</span>
      ]} />
      <P>A top rider's five stats together (out of 100), typically:</P>
      <Table head={["Season on tour", "10", "13", "16", "20", "25", "30"]} rows={[["Five stats together", "76", "76", "72", "65", "53", "41"]]} />
      <H>Retirements and newcomers</H>
      <List items={[
        <span key="a">At the end of each season about 50 rivals retire. Nobody retires before 8 seasons; after that the chance grows with age, and riders ranked low go sooner.</span>,
        <span key="b">Each one is replaced by a newcomer who starts at the bottom of the ranking with her own talent and potential. Now and then a prodigy arrives.</span>,
        <span key="c">The gala says goodbye (and how each one left), Season → Tour lists the best of them, and the Knitter posts the farewells. If your rival retires, a new grudge will find you.</span>
      ]} />
      <H>Your own retirement</H>
      <List items={[
        <span key="a">From season {RETIRE_FROM} on the tour, the gala's last page lets you retire. It's always your choice.</span>,
        <span key="r">A retirement ceremony follows: a lap of honour, your career in numbers, and the family torch passed to the granny who takes over.</span>,
        <span key="b">Your portrait goes up on the <B>family wall</B> (Career tab), framed, on the ground of your greatest title. Tap any picture to take it down: her whole career is there (best rank, wins, prize money, titles by tournament, and the big moments), and a button to watch her film again.</span>,
        <span key="c">The next granny of your family starts from nothing, in the same tour with the same rivals: #1000, first season, 10 starting points. You pick her look from the same seven and give her a name. Your badges stay yours.</span>
      ]} />
      <H>The Hall of Fame</H>
      <P>Very hard to enter: {HOF_RULE}. From 45 points an active rider is a Hall of Fame candidate, and her profile (yours too) shows her points so far; with enough, it says Hall of Fame bound. Riders are inducted when they retire, rivals and you alike, and stay in the Hall for good. The Hall has its own place on the Career tab: who's in it (tap a granny for her whole career), who's on course, and, under <B>Your way in</B>, your points so far and what else would count. Only your own career counts, not your family's before you.</P>
    </>);

    case "settings": return (<>
      <Table head={["Where", "What it does"]} rows={[
        ["👤 Account", "Sign in to keep your career in the cloud and on the world leaderboard, or log out. Guests are saved on this device only. Forgotten the password? The sign-in page can email you a new link."],
        ["🌍 World leaderboard", "On the Ranks tab: real players by best rank, titles or prize money, with your own place. Tap a name for that player's numbers. Your row holds the best granny of your family (best rank first, then titles, then prize money), so passing the lance never costs you your place. It updates at the end of each season, or when you tap Update my numbers."],
        ["🏅 Achievements", "Your badge collection."],
        ["🎓 Replay the tutorial", "Coach Hettie's tips again, on this save — your season isn't touched."],
        ["❓ How to play", "The quick rules card (also the ? button in matches)."],
        ["🎵 Music / 🔊 Sound effects", "Separate switches. Menu tunes play around the matches, battle tunes only during a match."],
        ["📰 Studio commentary", "Never, only the big matches, or every match from Tour 250 up."],
        ["🛍️ Sponsor pop-ups", "A joke advert now and then, on or off."],
        ["💾 Download a copy / 📂 Load a copy", "Your whole game as a file, and back again. Loading one replaces the game you have, so it asks first."],
        ["🔄 Start again", "Erases this game and begins a new one, after asking."]
      ]} />
      <P>The game saves after every change — every strike, every level, every answer.</P>
    </>);

    case "tips": return (<>
      <List items={[
        "Aim for the white line, not just the gold. 100 against 86 is the difference between winning and losing a set.",
        "If you keep overshooting, train Reflexes (slower bar). If you land just next to the gold, train Steady Stride (bigger gold). If your misses are wild, Stubbornness (softer misses).",
        "Long best-of-5 matches get faster as they go: Stamina (less speed-up) keeps them under control.",
        "Watch the 'Vs rivals' line — falling behind the riders near you is felt immediately.",
        "A title is worth far more training than a quarterfinal. Stay in a tier you can win before you jump up.",
        "Save the paid entry and wildcards for weeks you feel sharp.",
        "Keep your interviews varied — the crowd gets bored of the same joke.",
        "Promises are risky: only make a bold promise if you really expect a semifinal."
      ]} />
    </>);
  }
  return null;
}

export default function GameGuide(props) {
  var refs = useRef({});
  var scroller = useRef(null);
  function jump(id) {
    var el = refs.current[id], box = scroller.current;
    var head = box.firstChild ? box.firstChild.offsetHeight : 90;
    if (el && box) box.scrollTo({ top: el.offsetTop - head - 8, behavior: "smooth" });
  }
  return createPortal(
    <div ref={scroller} style={{ position: "fixed", inset: 0, zIndex: 965, background: C.page, overflowY: "auto", fontFamily: FONT }}>
      <div style={{ position: "sticky", top: 0, zIndex: 2, background: "rgba(255,248,231,0.97)", borderBottom: "1.5px solid " + C.line, padding: "calc(env(safe-area-inset-top) + 8px) 12px 8px" }}>
        <div style={{ maxWidth: 560, margin: "0 auto" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span style={Object.assign(display(22), { display: "inline-flex", alignItems: "center", gap: 8 })}><Icon name="book" size={26} />Game Guide</span>
            <button aria-label="Close" onClick={props.onClose} style={{ width: 34, height: 34, borderRadius: "50%", border: "none", background: "#f3ead3", fontSize: 18, fontWeight: 900, cursor: "pointer", color: C.ink }}>×</button>
          </div>
          <div style={{ display: "flex", gap: 6, overflowX: "auto", paddingTop: 8 }}>
            {CHAPTERS.map(function (c) {
              return (<button key={c.id} onClick={function () { jump(c.id); }} style={{ flexShrink: 0, fontFamily: FONT, fontSize: 12, fontWeight: 800, padding: "5px 10px", borderRadius: 16, border: "none", boxShadow: "0 1px 2px rgba(63,42,29,0.08), 0 3px 8px rgba(63,42,29,0.06)", background: "#fff", display: "inline-flex", alignItems: "center", gap: 5, color: C.text, cursor: "pointer" }}><Icon name={c.ic} size={15} />{c.title}</button>);
            })}
          </div>
        </div>
      </div>
      <div style={{ maxWidth: 560, margin: "0 auto", padding: "10px 12px 40px" }}>
        {CHAPTERS.map(function (c) {
          return (
            <section key={c.id} ref={function (el) { refs.current[c.id] = el; }} style={card({ marginBottom: 12, padding: "12px 14px" })}>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}><IconTile name={c.ic} size={38} /><span style={{ fontFamily: "'Fredoka','Nunito',sans-serif", fontSize: 20, fontWeight: 600, color: C.text }}>{c.title}</span></div>
              <div style={{ marginTop: 6 }}>{body(c.id)}</div>
            </section>
          );
        })}
        <div style={{ textAlign: "center", fontSize: 12, color: C.textMuted }}>The Grand Granny Rooster Joust · Good luck on the lanes, dear.</div>
      </div>
    </div>,
    document.body
  );
}
