/* ═══ paperBits ═══ The back of The Daily Cluck: weather, small ads and notices. Picked by the issue's counter, so an issue
   never changes once printed and neighbours never repeat */

export var WEATHER = ["Damp. Knees agree.", "Sunny spells, dizzy spells.", "Fog. Ride anyway.", "Wind, mostly after lunch.", "Frost. Mind your hips.", "Drizzle until further notice.", "Mild. Take a cardigan.",
  "Heatwave: 17 degrees.", "Hail. Wear the colander.", "Overcast, like the vicar.", "Dry. Unlike the sponge.", "Gusts. Hold your hat."];

export var SMALL_ADS = [
  ["For sale", "Broom lance. One careful owner, one careless opponent."],
  ["For sale", "Burial plot for two, sea view. Husband already installed."],
  ["For sale", "Oak coffin, bought in the January sales. Keeps being outlived. Would suit bookcase."],
  ["For sale", "Mobility scooter with go-faster stripes. They worked. Selling due to hedge."],
  ["For sale", "Rocking chair, hardly rocked. Owner took up jousting."],
  ["For sale", "Gym membership, unused, 1987 to present."],
  ["For sale", "False teeth, top set. Bottom set still in opponent's rooster."],
  ["Lost", "One rooster. Answers to nothing. Reward: he can stay with you."],
  ["Lost", "Spectacles. If this advert is upside down, that is why."],
  ["Lost", "My train of thought, near the post office."],
  ["Found", "One glass eye, looking for owner."],
  ["Wanted", "Bridge partner. Last one died with a very good hand."],
  ["Wanted", "Someone to finish my late husband's crossword. He was stuck on 4 down. So was the ambulance."],
  ["Wanted", "Food taster for the over-80s bake sale. Short contract."],
  ["Services", "Wills written while you wait. Don't wait too long."],
  ["Services", "Funeral teas. Two sittings. The deceased need not book."],
  ["Services", "Knee replacements, part exchange welcome."],
  ["Free", "To a good home: nephew, 43. House-trained, mostly."]
];

export var NOTICES = [
  "Edna P., 91, reported dead in last week's issue, has written in. We apologise. So does the florist.",
  "In loving memory of Harold, who said the hay looked soft.",
  "Thanks to all who came to Wilf's wake. Thanks also to Wilf, who had only nodded off.",
  "Our obituary writer is on holiday. Readers are asked to hang on until Monday.",
  "Beryl was laid to rest on the sofa, not at St Mary's, as we stated. She has asked for the hymn sheets.",
  "Mr Hubbard's ashes have been handed in at the tea tent. Do not use the brown sugar.",
  "Gone but not forgotten: the good biscuits. Police are speaking to the committee.",
  "The Over-90s reunion went ahead as planned. She had a lovely time.",
  "Maud passed peacefully on Tuesday. She'd been stuck behind that tractor for miles.",
  "Cyril's last words were \"watch this\". His lance is available from the parish office.",
  "The minute's silence for Agnes lasted eleven. Nobody could hear it end.",
  "Doreen has recovered, and would like her clock back."
];

function at(a, n) { return a[((n % a.length) + a.length) % a.length]; }
export function paperBits(v) {
  return { weather: at(WEATHER, v), ads: [0, 1, 2].map(function (i) { return at(SMALL_ADS, v * 5 + i * 7); }), notice: at(NOTICES, v * 5 + 2) };
}
