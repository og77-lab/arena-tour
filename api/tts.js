/* ═══ API / TTS ═══ Vercel serverless function that turns a line of booth dialogue into an audio URL.
   POST {text, voice}: hash(text + voiceId) → is the mp3 already in Vercel Blob? If not, ElevenLabs reads it once and it
   is stored. The answer is { url } pointing back here.
   GET ?key=studio/…: streams the stored mp3. The Blob store of this project is private, so the browser can't fetch from
   it directly; the recording never changes, so the CDN and the browser may keep it for a year.
   A CLOSED LIST: ElevenLabs is asked only for what is on the list (every booth line, every name a rival can have, the
   ads), and once for each. Playing the game never records the same thing twice, and no other text is accepted.
   The one exception is the name a player makes up for herself: it is recorded once, in two short readings, at most
   NAMES_PER_DAY recordings a day for the whole game.

   Required Vercel env vars:
     ELEVENLABS_API_KEY   — your ElevenLabs API key (Vercel → Project → Settings → Environment Variables)
     BLOB_READ_WRITE_TOKEN — auto-set when a Vercel Blob store is attached to the project
*/

import { put, head, get, list, BlobNotFoundError } from "@vercel/blob";
import crypto from "node:crypto";
import { allRecordings, spokenName } from "../src/engine/commentary.js";
import { enumerateAllAds } from "../src/engine/ads.js";

const LIST = new Set(allRecordings().concat(enumerateAllAds()).map(x => x.voice + "|" + x.text));
const NAMES_PER_DAY = 200;
/* A name on its own, as commentary.js asks for it: "Zelmira," or "Zelmira." */
function isName(text, voice) { const n = text.slice(0, -1); return voice === "barry" && /[,.]$/.test(text) && n.length <= 24 && spokenName(n, "") === n; }
/* After a failed save, stop recording for a while: a recording that can't be kept is paid for on every playback */
let storeBrokenUntil = 0;
const today = () => "studio/names/" + new Date().toISOString().slice(0, 10) + "/";

/* The two voices we saved in ElevenLabs earlier. These IDs are fixed to the "Sir Barry Pecksworth" and
   "Reggie Clutter" voices in this workspace. */
const VOICES = {
  barry:  "N0MMaeC3jnhGtziBoB6F",
  reggie: "jGQrEnhgmrVxLUXiPjIz",
  /* Nigel Parple, Voiceover Veteran — the sleazy British infomercial announcer. Reads the parody mobile
     pop-up ads that appear between tabs. */
  nigel:  "0nf1c1TUyMzCpCyjphIL"
};

/* eleven_flash_v2_5 is ElevenLabs' low-latency model — ~1s per short line, versus 3-5s on eleven_v3. The
   expressiveness drop is minor on the two British elderly voices and the UX win is dramatic. We'll flip back to
   v3 for the one-time batch generation of the final sound bank; this is the dev model. */
const MODEL_ID = "eleven_flash_v2_5";
/* How long to let the ElevenLabs call run before we give up and return an error (the client falls back to
   subtitles-only timing). */
const TTS_TIMEOUT_MS = 15000;

function hashKey(text, voiceId) {
  return crypto.createHash("sha256").update(voiceId + "|" + text).digest("hex").slice(0, 24);
}

const KEY_RE = /^studio\/(barry|reggie|nigel)\/[0-9a-f]{24}\.mp3$/;
function urlOf(key) { return "/api/tts?key=" + encodeURIComponent(key); }

async function serve(req, res) {
  const key = String((req.query && req.query.key) || "");
  if (!KEY_RE.test(key)) return res.status(400).json({ error: "bad key" });
  let buf;
  try {
    const r = await get(key, { access: "private" });
    if (!r || r.statusCode !== 200) return res.status(404).json({ error: "not recorded" });
    buf = Buffer.from(await new Response(r.stream).arrayBuffer());
  } catch (e) {
    return res.status(502).json({ error: "blob", detail: String(e).slice(0, 200) });
  }
  res.setHeader("Content-Type", "audio/mpeg");
  res.setHeader("Accept-Ranges", "bytes");
  res.setHeader("Cache-Control", "public, max-age=31536000, s-maxage=31536000, immutable");
  /* Safari only plays audio from a server that answers byte ranges */
  const m = /^bytes=(\d+)-(\d*)$/.exec(req.headers.range || "");
  if (m && Number(m[1]) < buf.length) {
    const from = Number(m[1]), to = Math.min(m[2] ? Number(m[2]) : buf.length - 1, buf.length - 1);
    res.setHeader("Content-Range", "bytes " + from + "-" + to + "/" + buf.length);
    return res.status(206).send(buf.subarray(from, to + 1));
  }
  return res.status(200).send(buf);
}

export default async function handler(req, res) {
  if (req.method === "GET") return serve(req, res);
  if (req.method !== "POST") {
    res.setHeader("Allow", "GET, POST");
    return res.status(405).json({ error: "method not allowed" });
  }
  const { text, voice } = (req.body && typeof req.body === "object") ? req.body : {};
  if (!text || typeof text !== "string" || text.length > 800) return res.status(400).json({ error: "bad text" });
  const voiceId = VOICES[voice] || null;
  if (!voiceId) return res.status(400).json({ error: "unknown voice" });
  if (!process.env.ELEVENLABS_API_KEY) return res.status(500).json({ error: "ELEVENLABS_API_KEY not set" });

  const key = "studio/" + voice + "/" + hashKey(text, voiceId) + ".mp3";

  /* Already recorded */
  try {
    const meta = await head(key);
    if (meta && meta.url) return res.status(200).json({ url: urlOf(key), cached: true });
  } catch (e) {
    /* Record only when the store says "not here". If it doesn't answer, recording again would pay twice. */
    if (!(e instanceof BlobNotFoundError)) return res.status(503).json({ error: "voice store unavailable", detail: String(e).slice(0, 200) });
  }
  if (Date.now() < storeBrokenUntil) return res.status(503).json({ error: "voice store can't save" });

  /* Not recorded yet: only what is on the list, or a player's own name */
  const own = !LIST.has(voice + "|" + text);
  if (own) {
    if (!isName(text, voice)) return res.status(403).json({ error: "not on the list" });
    try {
      const { blobs } = await list({ prefix: today(), limit: NAMES_PER_DAY });
      if (blobs.length >= NAMES_PER_DAY) return res.status(429).json({ error: "enough new names for today" });
      await put(today() + hashKey(text, voiceId), "1", { access: "private", contentType: "text/plain", addRandomSuffix: false, allowOverwrite: true });
    } catch (e) { return res.status(503).json({ error: "can't count today's names", detail: String(e).slice(0, 200) }); }
  }

  const ac = new AbortController();
  const timer = setTimeout(() => ac.abort(), TTS_TIMEOUT_MS);
  let audioBuf;
  try {
    const r = await fetch("https://api.elevenlabs.io/v1/text-to-speech/" + voiceId, {
      method: "POST",
      signal: ac.signal,
      headers: {
        "xi-api-key": process.env.ELEVENLABS_API_KEY,
        "Content-Type": "application/json",
        "Accept": "audio/mpeg"
      },
      body: JSON.stringify({ text: text, model_id: MODEL_ID, voice_settings: { stability: 0.4, similarity_boost: 0.75 } })
    });
    if (!r.ok) {
      const body = await r.text().catch(() => "");
      return res.status(502).json({ error: "elevenlabs " + r.status, detail: body.slice(0, 200) });
    }
    audioBuf = Buffer.from(await r.arrayBuffer());
  } catch (e) {
    return res.status(504).json({ error: "tts timeout or network", detail: String(e).slice(0, 200) });
  } finally { clearTimeout(timer); }

  /* Store in Blob under the key: every later request, from any player, gets this recording. If saving fails, this one
     still plays (as a data: URL) and recording stops for ten minutes. */
  try {
    await put(key, audioBuf, { access: "private", contentType: "audio/mpeg", addRandomSuffix: false, allowOverwrite: true });
    return res.status(200).json({ url: urlOf(key), cached: false });
  } catch (e) {
    storeBrokenUntil = Date.now() + 600000;
    const dataUrl = "data:audio/mpeg;base64," + audioBuf.toString("base64");
    return res.status(200).json({ url: dataUrl, cached: false, blobError: String(e).slice(0, 300) });
  }
}
