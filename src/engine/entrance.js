/* ═══ Engine / Entrance ═══ The announcer's lines on the way in: one under each rider's name on the VS screen, and the
   captions of a tournament's opening. Dry, dark, about old age and roosters, and never about how she jousts, so nothing
   here can contradict her real record. This device remembers what it has shown, and the line shown longest ago comes next. */

import { trait, roosterName } from "../models/persona";

/* By what she's known for (models/persona): these come up only for her */
var BY_TRAIT = {
  "Knits between rounds": ["Has knitted a scarf for everyone she's outlived. It's a long scarf.", "The needles are for knitting. Mostly."],
  "Never misses bingo night": ["Missed her own hip operation. It was a Thursday.", "Shouted \"house\" at a funeral. Won it."],
  "Former roller-derby queen": ["Most of her teeth are in Coventry.", "One knee is original. She won't say which."],
  "Bakes for the whole tour": ["Two judges had her sponge. One recovered.", "The secret ingredient is under investigation."],
  "Feeds her rooster only organic corn": ["He eats better than her late husband did.", "The rooster has a dietician. She has toast."],
  "Still drives a 1974 Volvo": ["Hasn't used third gear since the wedding.", "The parking permit is older than the vicar."],
  "Trains at 5am with her water-aerobics club": ["Up at five. So is everyone her age.", "Eleven of them went in. She doesn't discuss it."],
  "Has 14 grandchildren in the stands": ["Fourteen grandchildren. One will.", "They all came. The solicitor came too."],
  "Reads the rulebook for fun": ["Has read the rules. Is waiting for you to breathe wrong.", "Reported her own sister. Twice."],
  "Brings a thermos of tea to every joust": ["It isn't tea.", "The flask went through the war. So did the tea."],
  "Undefeated at the village pie contest": ["Nobody asks about the pigeons any more.", "The other pies had accidents."],
  "Talks to her rooster in Italian": ["He only speaks French. Nobody's told her.", "He knows the word for soup. He behaves."],
  "Collects porcelain spoons": ["Four hundred spoons. No visitors.", "The spoons are in the will. The children aren't."],
  "Swears her lance is lucky": ["Its last three owners weren't.", "She found it at a house clearance. Next to him."],
  "Ex-ballroom dancer — light on her stirrups": ["Buried four dance partners. Kept the shoes.", "Still leads. Ask her husband. You can't."],
  "Writes angry letters to the newspaper": ["The newspaper moved. She found it.", "Has complained about today already."],
  "Never takes off her pearls": ["The surgeon asked twice.", "They go to the first daughter who apologises."],
  "Hums show tunes while charging": ["If she stops humming, call someone.", "Hummed all through the reading of the will."],
  "Retired librarian, shushes the crowd": ["You still owe her a book. She knows where you live.", "Silence, please. Permanent, if necessary."],
  "Grows prize-winning marrows": ["Nothing grew there until he went missing.", "Talks to the marrows. They've stopped answering."],
  "Plays the bagpipes at victory parties": ["The neighbours moved. Then the street did.", "Her lungs are eighty per cent spite."],
  "Rides with her cat in a basket": ["The cat has already chosen her next owner.", "Seven cats. This is the one that listens."],
  "Has a tattoo nobody's allowed to see": ["It used to be an eagle. It's a pelican now.", "The nurse saw it. The nurse has left."],
  "Moonlights as a crossword champion": ["Seven letters, ends in a box.", "Does it in pen. Like her will."]
};

/* {R} is her rooster's name */
var ANYONE = [
  "Three husbands. No witnesses.", "Told she had six months. In 1998.", "Her will has been updated. You're not in it.",
  "Survived two wars and a buffet.", "The hip is new. The grudge isn't.", "Her doctor retired. Then he died. She sent a card.",
  "Has already paid for the flowers.", "Older than the road outside.", "Takes nine pills. Knows what two are for.",
  "Her emergency contact is deceased.", "{R} has seen the menu.", "{R} was a wedding gift. The marriage didn't last.",
  "{R} is named after her second husband. Same legs.", "{R} replaced the last rooster on a Sunday. With gravy.",
  "{R} has not been told about Christmas.", "{R} is not her pet. {R} is her carer.",
  "Booked in for a nap at four. One of you will be on time.", "Can't hear the crowd. Has never liked them.",
  "The family sends its love, and a valuer.", "She's outlived the guarantee.", "Has a plot reserved. Offers to share.",
  "Remembers when this was all fields. And bodies.", "Went to a reunion. Got the whole table.", "Blood type: gravy.",
  "Next birthday is subject to availability.", "She's not deaf. She's ignoring you.", "Every photo of her has someone cut out.",
  "The stairlift was seized. It was the speed.", "Left hip: 2009. Right hip: 2014. Mercy: never fitted.",
  "Forgave someone once. Took it back.", "Asked for a window seat in the hearse.", "Has a favourite undertaker. He gives points.",
  "Her last words are ready. They're about parking.", "Pressed flowers for years. Now she presses charges.",
  "Smells of lavender and unfinished business.", "Her walking frame has kills painted on it.", "The dentures bite on their own.",
  "The ambulance knows the way.", "Banned from the hospice for optimism.", "Keeps the ashes in the biscuit tin. Offers you a biscuit."
];

/* Under your own granny */
var YOURS = [
  "Signed the form. Couldn't read the form.", "Next of kin has been informed. And seated.", "Good knees this morning. Both of them.",
  "Has left the iron on. No time now.", "Took the blue pill. It may have been a button.", "The family voted. She's here anyway.",
  "Glasses on her head. Nobody dares.", "Told the home she was popping out.", "Only here because the bus was free.",
  "Packed sandwiches in case it goes to the hospital.", "{R} was promised retirement.", "{R} has asked to be buried separately.",
  "{R} signed nothing.", "Heart like a lion. On the waiting list, too.", "Wearing the good cardigan. They bury you in what you've got.",
  "Said goodbye to the budgie, just in case.", "Blood pressure: yes.", "Remembered her teeth. Somebody's teeth.",
  "Was supposed to be at the chiropodist.", "Doctor said avoid excitement. She avoided the doctor.",
  "Hearing aid off. Conscience off.", "Her knees clicked. Three people ducked.", "Insurance refused to comment.", "Age: that's a very rude question."
];

/* A tournament's opening, scene by scene. {N} how many ride, {N2} twice that */
var OPENING = {
  /* Tour 500 */
  crowd: ["{N} riders. {N2} hips, not all original.", "Gates open at noon. Queue formed on Tuesday. Some have been replaced.",
    "The grass has been cut. The biscuits have been counted.", "Free parking for hearses.", "Built in 1911. So is most of the front row.",
    "The ambulance has the best view in the house.", "Please switch off phones, pacemakers excepted.", "The lost property tent is open. It is mostly teeth.",
    "Rain is forecast. So is hip pain.", "In memory of last year's front row.",
    "Not an empty seat. A few empty expressions.", "The crowd rises. It will take a while.", "They came for the sport. They stayed because of the stairs.",
    "A full house. The nursing homes are very quiet today.", "Forty coaches. Forty-one toilets. It won't be enough.", "Half of them have come to see it. The rest were left here.",
    "The noise is deafening. Nobody has noticed.", "Everyone is on their feet. Somebody fetch the chairs.", "Blankets on. Flasks open. Mercy closed.", "The choir will be brief. The choir is ninety."],
  /* Masters: the helmet, and the flames */
  forge: ["The helmet weighs four kilos. So does the average neck brace.", "Solid gold. One careful owner, then a less careful one.", "The crest has been polished. The knees have been oiled.", "An honour to wear. A nightmare with a perm.", "They forged it by hand. The hand has since retired.", "It has seen eleven champions. Two of them on purpose."],
  fire: ["Mind the flames. Most of the cardigans are nylon.", "The fire brigade is here. They came as fans.", "The flames are for show. The heat is for the joints.", "Stand well back. Hairspray is in use.",
    "It's bright, it's loud, and nobody asked for it to be turned down. They can't hear it.", "That's the last of the gas. No hot dinners on Thursday.", "Eyebrows were declared at the gate.", "The roosters have smelled this before. They'd like to leave."],
  /* a Grand Slam or the Season Finals: her road here */
  climb: ["They said she'd never get this far. Most of them have passed.", "All that way. On those knees.", "Nobody carried her here. They offered.", "She started at the bottom. It was hard to get up, even then.",
    "Her family said it was a phase. She outlasted the family.", "They said take up knitting. She took up a lance.", "A long road. She remembers most of it.", "She did it the hard way. The lift was broken."],
  arena: ["They've come from everywhere. Some have been here since last year.", "Sixty-four riders. One trophy. Two defibrillators.", "The whole world is watching. The front row is resting its eyes.", "Biggest crowd of the year. Smallest number of original teeth.", "Fireworks! Somebody turn down Harold's hearing aid.", "Every light in the county. The village has none until Sunday."],
  /* each Slam has its own */
  coop: ["The golden rooster has watched every final. He has never blinked. Nobody's asked.", "City lights, big money, early bedtime.", "The bird on the roof is solid gold. The ones on the ground are nervous."],
  swamp: ["Last year's runner-up is still in there somewhere.", "The swamp gives nothing back. It has kept four sets of teeth.", "Mind the edge. The frogs have acquired a taste."],
  wimblehen: ["Cardigans strictly white. Stockings strictly medical.", "Please bow to the royal box. Assistance is available for the way back up.", "The lawn is four hundred years old. It is the youngest member."],
  gale: ["Hold on to your hats. And your husbands, if you still have one.", "The wind took the vicar in 2011. He sends postcards.", "The lighthouse is on. It's for the ambulance."],
  /* the Season Finals */
  sixteen: ["A thousand set out. Sixteen are left. Not all of that was jousting.", "A thousand grannies. Twenty weeks. Sixteen still standing, some of them unaided.", "One thousand began. Sixteen got here. The rest got lost, or got better."],
  draw: ["Four houses. Nobody is here to make friends. They've run out of time for that.", "Sixteen names. Read them out while they're all present.", "The best sixteen in the world. Combined, they've been to four thousand funerals.", "Four houses, one cup, and a very long queue for the bathroom."],
  last: ["The last joust of the year. For some, let's not dwell on it.", "Everything is on fire and everyone is cheering. It's what they all want for the funeral, too.", "All this noise, and half the front row is asleep.", "One cup. Sixteen wills, freshly updated."],
  /* the small print on the ticket */
  print: ["No refunds. No resuscitation after the third set.", "Admits one granny and one rooster. The rooster was not consulted.", "Valid today only. As is the holder.", "Lost teeth cannot be returned.", "The holder enters at her own risk, as she has since 1938.", "Not transferable, except by will."]
};

/* ── What this device has shown ── line → the turn it was last shown in */
var KEY = "entranceMem";
function read() { try { var m = JSON.parse(localStorage.getItem(KEY) || "null"); return m && m.s ? m : { n: 0, s: {} }; } catch (e) { return { n: 0, s: {} }; } }
function write(m) { try { localStorage.setItem(KEY, JSON.stringify(m)); } catch (e) {} }
function code(s) { var h = 5381; for (var i = 0; i < s.length; i++) h = (Math.imul(h, 33) ^ s.charCodeAt(i)) >>> 0; return h.toString(36); }

/* the line shown longest ago (never shown first); "first" lines win while any of them is still unseen */
function fresh(list, first) {
  var m = read();
  function oldest(l) { return l.map(function (t) { return { t: t, at: m.s[code(t)] || 0, r: Math.random() }; }).sort(function (a, b) { return a.at - b.at || a.r - b.r; })[0]; }
  var a = first && first.length ? oldest(first) : null, pick = a && !a.at ? a : oldest(list.concat(first || []));
  m.n++; m.s[code(pick.t)] = m.n; write(m);
  return pick.t;
}
function fill(t, v) { return t.replace(/\{(\w+)\}/g, function (_, k) { return v[k] != null ? v[k] : ""; }); }

export function foeLine(id) { return fill(fresh(ANYONE, BY_TRAIT[trait(id)]), { R: roosterName(id) }); }
export function yourLine(rooster) { return fill(fresh(rooster ? YOURS : YOURS.filter(function (t) { return t.indexOf("{R}") < 0; })), { R: rooster }); }
/* The quick cuts of a Tour 500 opening: a picture and what is to be said about it. Two lances, two saddles and two more, the ones shown longest ago */
var CUTS = { "No brakes": "saddle-rocking", "Very pointy": "lance-needle", "Yesterday's bread": "lance-baguette", "Hand-knitted": "saddle-teacosy", "Unpaid": "rooster", "No insurance": "saddle-skates", "One size, sadly": "hat", "Also sweeps": "lance-broom",
  "Seven hips ago": "saddle-racing", "Older than radio": "lance-oak", "Still damp": "saddle-foam", "Bends. She doesn't.": "lance-bamboo" };
export function openingCuts() {
  var used = {};
  return [/^lance/, /^saddle/, /^(rooster|hat)/, /^lance/, /^saddle/, /^(rooster|hat|saddle)/].map(function (kind) { var t = fresh(Object.keys(CUTS).filter(function (k) { return kind.test(CUTS[k]) && !used[k]; })); used[t] = 1; return { text: t, art: CUTS[t] }; });
}

/* which: the scenes this opening has; v: event, riders, slam (its own lines come first, then those for any Slam) */
export function openingLines(which, v) {
  var vals = { T: v.event, N: v.riders, N2: v.riders * 2 }, out = {};
  which.forEach(function (k) { out[k] = fill(fresh(OPENING[k]), vals); });
  if (v.slam) out.slam = fresh(OPENING.arena, OPENING[v.slam]);
  return out;
}
