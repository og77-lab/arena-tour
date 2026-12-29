/* ═══ Engine / KnitExtras ═══ What turns up on Knitter between the knits: comments, and the things the app thinks a
   granny needs. Picked by the week and the knit, so a feed never changes once it has been read. Just for laughs. */

import { REPLIES } from "./knitPool";
import { ADS } from "./ads";

var COMMENTS = REPLIES.concat([
  "Lovely photo. Is that the lamp I lent you in 1994?", "I thought you were dead, dear. Delighted.", "Who died? Oh, it's a selfie.", "Liked by accident. Cannot undo. Leaving it.",
  "My hip has seen this and wishes to comment.", "Forwarding this to my solicitor.", "Is this the queue for the chemist?", "You look well. They said that about Maureen.",
  "Sent from the bath. Help.", "I have printed this out.", "Unfollowing. How do I unfollow. Hello.", "At our age every photo is a passport photo to somewhere.",
  "Beautiful. Can I have it at my funeral?", "Harold would have hated this. Well done.", "The rooster's eyes follow me round the room."
]);
var NAMES = ["Maureen", "Pat from bingo", "Sheila K.", "Not Brenda", "Vera (92)", "Barbara B.", "Auntie Jean", "Rita", "The Vicar", "Dot", "Cousin Pam", "Glenys", "Your physio", "Nigel's mum"];

var MEMORIES = ["On this day in 1961 you said you'd only pop in for one sherry.", "On this day in 1974 you hid the good scissors. You're still looking.", "On this day in 1988 you swore you'd never get on a rooster.",
  "On this day in 1969 you met Harold. The photo has been removed at Harold's request.", "On this day last year you posted nothing. We rang the hospital.", "On this day in 1955 it also rained."];
var KNOW = ["You share an undertaker", "Also viewed your medical notes", "You both told the vicar the same lie", "She has your casserole dish", "You were at the same funeral. Different sides", "Has outlived three rivals. You are four", "She's asked us not to suggest you"];
var CHECKS = [["Still with us?", "You haven't posted since Tuesday, and people have begun dividing up your ornaments.", "Still here", "Marked as alive. The ornaments have been returned."],
  ["Memory check", "What did you come upstairs for?", "No idea", "Nor do we. Carry on."], ["Storage almost full", "You have 4,112 photos of your own thumb.", "Keep them all", "Kept. The thumb thanks you."],
  ["New terms and conditions", "By scrolling you leave Knitter your second-best teapot.", "Agree", "Our van will call on Thursday."], ["Trending near you", "Silence. We're a little worried about the village.", "Send help", "Help is having its lunch."]];

function h(a, b) { var x = Math.imul((a >>> 0) ^ 0x9e3779b9, 2654435761) + Math.imul((b | 0) + 1, 40503); x ^= x >>> 15; x = Math.imul(x, 2246822519); x ^= x >>> 13; return x >>> 0; }
function at(a, n) { return a[(n >>> 0) % a.length]; }

/* up to three comments under a knit: the real reply first, then the regulars */
export function commentsOf(k, seed) {
  var out = k.reply ? [k.reply] : [], n = h(seed, 1) % 4, i0 = h(seed, 2), w0 = h(seed, 3);
  for (var i = 0; out.length < n && i < 3; i++) out.push({ name: at(NAMES, w0 + i * 5), text: at(COMMENTS, i0 + i * 11) });
  return out;
}
/* one thing the app slips in after a week's third knit */
export function extraOf(week, seed, authors, adsOn) {
  var kind = week % 4;
  if (kind === 1 && adsOn) return { kind: "ad", ad: at(ADS, seed) };
  if (kind === 2) return { kind: "memory", text: at(MEMORIES, seed) };
  if (kind === 3 && authors.length >= 2) return { kind: "know", who: authors.slice(0, 3).map(function (a, i) { return { a: a, why: at(KNOW, seed + i * 3) }; }) };
  return { kind: "check", c: at(CHECKS, seed) };
}
export { h as knitSeed };
