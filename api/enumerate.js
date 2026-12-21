/* ═══ API / Enumerate ═══ Returns the booth lines that are the same for every player (those without names), so
   the /admin/warm.html page can have each one recorded through /api/tts. One response, no auth, no mutation. */

import { enumerateAllFinals } from "../src/engine/commentary.js";
import { enumerateAllAds } from "../src/engine/ads.js";

export default async function handler(req, res) {
  try {
    const all = enumerateAllFinals().concat(enumerateAllAds());
    res.setHeader("Cache-Control", "no-store");
    return res.status(200).json({
      count: all.length,
      totalChars: all.reduce((s, x) => s + x.text.length, 0),
      items: all.map(x => ({ voice: x.voice, text: x.text, bank: x.bank }))
    });
  } catch (e) {
    return res.status(500).json({ error: String(e).slice(0, 500) });
  }
}
