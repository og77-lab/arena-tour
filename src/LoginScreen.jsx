/* ═══ LoginScreen ═══ The front gate: carry on, start as a guest, sign in or open an account. One question at a time, and
   the form only once you've asked for it. */

import { useState } from "react";
import { registerUser, loginUser, sendReset } from "./firebase";
import { sGet } from "./engine/persistence";
import { C, BODY, HEAD, card2, title2, button2 } from "./ui/theme";
import { arenaName } from "./components/artSprites";
import { ArenaPic, LiveRider } from "./components/introKit";
import { lookPalette, withKit } from "./components/Rider";

var SOFT = { fontSize: 14, fontWeight: 700, lineHeight: 1.42, color: C.textSoft };
var FIELD = { display: "block", width: "100%", boxSizing: "border-box", marginTop: 5, padding: "13px 14px", borderRadius: 13, border: "2px solid " + C.line, background: "#fffdf7", fontFamily: BODY, fontWeight: 700, fontSize: 16.5, color: C.text };
var LINK = { padding: "10px 4px", border: "none", background: "none", fontFamily: BODY, fontWeight: 800, fontSize: 14.5, color: C.goldInk, textDecoration: "underline", cursor: "pointer" };
var WHY = {
  "auth/email-already-in-use": "There's already an account with that email. Sign in instead.",
  "auth/wrong-password": "That email and password don't match.", "auth/invalid-credential": "That email and password don't match.", "auth/user-not-found": "That email and password don't match.",
  "auth/weak-password": "The password needs at least 6 characters.", "auth/invalid-email": "That doesn't look like an email address.",
  "auth/too-many-requests": "Too many tries. Give it a few minutes.", "auth/network-request-failed": "No connection. Check your internet and try again.",
};
function saved() { var d = sGet(); return d && d.player ? { name: d.pName || "your granny", s: d.sNum || 1, look: d.player.look || 0, kit: d.player.kit, guest: !d._owner || d._owner === "guest" } : null; }

export default function LoginScreen(props) {
  var [mode, setMode] = useState(props.start || "door"), [mine] = useState(saved), form = mode !== "door";
  var pal = withKit(lookPalette(mine ? mine.look : 0), mine ? mine.kit : null);
  return (
    <div style={{ minHeight: "calc(100dvh / var(--z, 1))", background: C.page, fontFamily: BODY, color: C.text }}>
      <div style={{ maxWidth: 520, margin: "0 auto" }}>
        <div style={{ position: "relative", height: form ? 210 : 358, overflow: "hidden", background: "#6b4a2a" }}>
          <ArenaPic arena={arenaName(5, "classic", "The Coop Open")} top={form ? -110 : 0} />
          <div aria-hidden style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg,rgba(28,18,8,0.78) 0,rgba(28,18,8,0.45) 32%,rgba(28,18,8,0) 62%)" }} />
          <h1 style={{ position: "absolute", left: 0, right: 0, top: "calc(env(safe-area-inset-top) + " + (form ? 22 : 34) + "px)", margin: 0, textAlign: "center", fontFamily: HEAD, color: "#fff7ed", textShadow: "0 3px 10px rgba(28,18,8,0.8)" }}>
            <span style={{ display: "block", fontWeight: 600, fontSize: form ? 16 : 20, color: "#fde68a" }}>The Grand</span><span style={{ display: "block", fontWeight: 700, fontSize: form ? 27 : 37, lineHeight: 1.05 }}>Granny Rooster Joust</span>
          </h1>
          <span style={{ position: "absolute", left: 0, right: 0, bottom: form ? 34 : 38, display: "flex", justifyContent: "center" }}><LiveRider palette={pal} width={form ? 118 : 252} /></span>
        </div>
        <div style={{ position: "relative", marginTop: -28, padding: "0 12px calc(env(safe-area-inset-bottom) + 24px)" }}>
          {form ? (<Form mode={mode} setMode={setMode} mine={mine} onGuest={props.onGuest} />) : (<div style={card2({ borderRadius: 22, padding: 16, display: "flex", flexDirection: "column", gap: 10 })}>
            <button onClick={props.onGuest} style={button2("gold", { width: "100%", fontSize: 20, padding: "15px 18px" })}>{mine ? "Carry on with " + mine.name : "Play now"}</button>
            <div style={Object.assign({}, SOFT, { textAlign: "center", marginBottom: 4 })}>{mine ? "Season " + mine.s + ", saved on this device." : "No account needed. Your career stays on this device."}</div>
            <div style={{ display: "flex", gap: 10 }}><button onClick={function () { setMode("login"); }} style={button2("ghost", { flex: 1, padding: "13px 8px" })}>Sign in</button><button onClick={function () { setMode("register"); }} style={button2("ghost", { flex: 1, padding: "13px 8px" })}>New account</button></div>
            <div style={Object.assign({}, SOFT, { textAlign: "center" })}>An account keeps your career in the cloud and puts it on the world leaderboard.</div>
          </div>)}
        </div>
      </div>
    </div>
  );
}

function Form(props) {
  var mode = props.mode, reg = mode === "register", reset = mode === "reset", [email, setEmail] = useState(""), [pass, setPass] = useState(""), [see, setSee] = useState(false), [bad, setBad] = useState(""), [busy, setBusy] = useState(false), [sent, setSent] = useState(false);
  function go(m) { props.setMode(m); setBad(""); setSent(false); }
  function submit(e) {
    e.preventDefault(); setBad(""); setBusy(true);
    var mail = email.trim();
    (reset ? sendReset(mail).catch(function (x) { if (x.code !== "auth/user-not-found") throw x; }).then(function () { setSent(true); }) : reg ? registerUser(mail, pass) : loginUser(mail, pass))
      .catch(function (x) { console.error(x); setBad(WHY[x.code] || "Something went wrong. Try again in a moment."); }).then(function () { setBusy(false); });
  }
  return (<form onSubmit={submit} style={card2({ borderRadius: 22, padding: 16 })}>
    <div style={title2(23)}>{reset ? "Forgotten password" : reg ? "New account" : "Welcome back"}</div>
    <div style={Object.assign({}, SOFT, { margin: "5px 0 13px" })}>{reset ? "We'll email you a link to choose a new one." : reg ? (props.mine ? props.mine.name + " comes with you, season " + props.mine.s + " and all." : "Your career will be kept in the cloud.") : props.mine && props.mine.guest ? "If your account already has a career, it takes the place of " + props.mine.name + "'s on this device." : "Your granny's been polishing her lance."}</div>
    {sent ? (<div role="status" style={{ padding: "12px 13px", borderRadius: 13, background: "#dcfce7", color: C.greenInk, fontSize: 14.5, fontWeight: 800, lineHeight: 1.4 }}>If there's an account for {email.trim()}, the link is on its way. Look in the spam folder too.</div>) : (<>
      <label style={{ display: "block", fontSize: 14, fontWeight: 800, color: C.textSoft }}>Email<input type="email" autoComplete="email" required value={email} onChange={function (e) { setEmail(e.target.value); }} style={FIELD} /></label>
      {!reset && (<div style={{ position: "relative", marginTop: 12 }}>
        <label style={{ display: "block", fontSize: 14, fontWeight: 800, color: C.textSoft }}>Password{reg ? " (6 characters or more)" : ""}<input type={see ? "text" : "password"} autoComplete={reg ? "new-password" : "current-password"} required minLength={6} value={pass} onChange={function (e) { setPass(e.target.value); }} style={Object.assign({}, FIELD, { paddingRight: 70 })} /></label>
        <button type="button" onClick={function () { setSee(!see); }} style={{ position: "absolute", right: 4, bottom: 4, height: 44, padding: "0 12px", border: "none", background: "none", fontFamily: BODY, fontWeight: 800, fontSize: 14, color: C.goldInk, cursor: "pointer" }}>{see ? "Hide" : "Show"}</button>
      </div>)}
      {bad && (<div role="alert" style={{ marginTop: 12, padding: "10px 13px", borderRadius: 13, background: "#fee2e2", color: C.redInk, fontSize: 14, fontWeight: 800, lineHeight: 1.4 }}>{bad}</div>)}
      <button type="submit" disabled={busy} style={button2("gold", { width: "100%", marginTop: 15, fontSize: 18.5, opacity: busy ? 0.6 : 1 })}>{busy ? "One moment…" : reset ? "Send the link" : reg ? "Open the account" : "Sign in"}</button>
    </>)}
    <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", marginTop: 6 }}>
      <button type="button" onClick={function () { go("door"); }} style={LINK}>Back</button>
      {reset ? (<button type="button" onClick={function () { go("login"); }} style={LINK}>Sign in</button>) : reg ? (<button type="button" onClick={function () { go("login"); }} style={LINK}>I have an account</button>) : (<button type="button" onClick={function () { go("reset"); }} style={LINK}>Forgot your password?</button>)}
    </div>
  </form>);
}
