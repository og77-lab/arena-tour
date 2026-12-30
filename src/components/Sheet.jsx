/* ═══ Sheet ═══ A card that slides up from the bottom of the phone: the details of the one thing you tapped */

import { useEffect } from "react";
import { createPortal } from "react-dom";
import { motion } from "framer-motion";
import { C, BODY } from "../ui/theme";
import { REDUCED_MOTION } from "./fx";

export default function Sheet(props) {
  useEffect(function () {
    function key(e) { if (e.key === "Escape") props.onClose(); }
    window.addEventListener("keydown", key);
    return function () { window.removeEventListener("keydown", key); };
  });
  return createPortal(
    <div onClick={props.onClose} style={{ position: "fixed", inset: 0, zIndex: props.z || 900, background: "rgba(28,18,8,0.5)", display: "flex", alignItems: "flex-end", justifyContent: "center", fontFamily: BODY, color: C.text, textAlign: "left" }}>
      <motion.div role="dialog" aria-modal="true" aria-label={props.label} onClick={function (e) { e.stopPropagation(); }} initial={REDUCED_MOTION ? false : { y: 400 }} animate={{ y: 0 }} transition={{ type: "spring", stiffness: 380, damping: 36 }}
        style={{ width: "100%", maxWidth: 520, maxHeight: "92%", overflowY: "auto", boxSizing: "border-box", padding: "19px 16px calc(env(safe-area-inset-bottom) + 16px)", borderRadius: "24px 24px 0 0", background: "#fff" }}>{props.children}</motion.div>
    </div>, document.body);
}
