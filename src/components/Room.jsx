/* ═══ Room ═══ A screen you walk into (the family wall, the Hall of Fame, the badge cabinet, the week's tournaments): the whole
   phone, one column, and a way out that stays put however far you've scrolled. */

import { useEffect } from "react";
import { createPortal } from "react-dom";
import { C, BODY, HEAD } from "../ui/theme";

export default function Room(props) {
  /* still: something else is on top (a film), so Escape is not for this screen */
  useEffect(function () {
    if (props.still) return;
    function key(e) { if (e.key === "Escape") { if (props.onBack) props.onBack(); else props.onClose(); } }
    window.addEventListener("keydown", key);
    return function () { window.removeEventListener("keydown", key); };
  });
  return createPortal(
    <div role="dialog" aria-modal="true" aria-label={props.label} style={{ position: "fixed", inset: 0, zIndex: props.z || 1000, background: C.page, fontFamily: BODY, color: C.text, textAlign: "left" }}>
      <div style={{ position: "absolute", inset: 0, overflowY: "auto", overflowX: "hidden" }}>
        <div style={{ maxWidth: 520, margin: "0 auto", padding: "calc(env(safe-area-inset-top) + 10px) 10px calc(env(safe-area-inset-bottom) + 28px)", display: "flex", flexDirection: "column", gap: 12 }}>{props.children}</div>
      </div>
      <div style={{ position: "absolute", top: "calc(env(safe-area-inset-top) + 12px)", left: 0, right: 0, maxWidth: 520, margin: "0 auto", height: 0 }}>
        <button onClick={props.onClose} aria-label="Close" style={{ position: "absolute", right: 12, top: 0, width: 42, height: 42, borderRadius: 21, border: "none", background: "rgba(255,251,235,0.96)", color: C.ink, fontFamily: HEAD, fontSize: 18, fontWeight: 700, cursor: "pointer", boxShadow: "0 2px 10px rgba(28,18,8,0.28)" }}>✕</button>
      </div>
      {props.over}
    </div>,
    document.body
  );
}
