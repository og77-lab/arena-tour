/* ═══ Segments ═══ The switch at the top of a tab that holds more than one thing: each has a place of its own, one tap away */

import { C, BODY, HEAD } from "../ui/theme";
import Icon from "./Icons";

export default function Segments(props) {
  return (
    <div role="tablist" style={{ display: "flex", gap: 4, padding: 4, marginBottom: 12, borderRadius: 16, background: "#f1e3c0", fontFamily: BODY }}>
      {props.items.map(function (it) {
        var on = props.value === it.id;
        return (
          <button key={it.id} role="tab" aria-selected={on} onClick={function () { props.onChange(it.id); }}
            style={{ flex: 1, minWidth: 0, position: "relative", display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 6, minHeight: 42, padding: "0 6px", border: "none", borderRadius: 13, cursor: "pointer", fontFamily: HEAD, fontWeight: 600, fontSize: 15, whiteSpace: "nowrap",
              background: on ? "#fff" : "transparent", color: on ? C.text : C.textSoft, boxShadow: on ? "0 1px 2px rgba(63,42,29,0.16), 0 3px 8px rgba(63,42,29,0.12)" : "none" }}>
            <Icon name={it.icon} size={19} />{it.label}
            {it.badge ? (<span aria-label="new" style={{ minWidth: 17, height: 17, borderRadius: 9, background: C.red, color: "#fff", fontFamily: BODY, fontSize: 10.5, fontWeight: 900, lineHeight: "17px", padding: "0 4px", boxSizing: "border-box" }}>{it.badge}</span>) : null}
          </button>
        );
      })}
    </div>
  );
}
