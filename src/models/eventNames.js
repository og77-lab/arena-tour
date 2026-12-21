/* ═══ Models / Event names ═══ Towns, and what each tier calls its events ("Marmalade Bay" + "Masters"). No imports: the
   voice endpoint (api/tts.js) reads this file as well, to know every name the booth can say. */

export var PLACES = ["Puddleby", "Little Clucking", "Bramblewick", "Lower Henswick", "Cobbleford", "Featherstone", "Marmalade Bay", "Thistledown", "Gooseberry Hill", "Kettlewell",
  "Crumpet Cross", "Honeydale", "Pickering Vale", "Biscuit Point", "Nettlebed", "Teacake Green", "Wimblehen-on-Wold", "Saffron Hollow", "Bumblecombe", "Whistledown", "Oddsock Moor",
  "Primrose Hill", "Hollyhock Lane", "Mossbottom", "Larkspur Fields", "Peppercorn Pier", "Clatterbuck", "Fiddlestick Farm", "Plumstead", "Quill Bay"];
/* by tier: Futures, Challenger, Tour 250, Tour 500, Masters */
export var SUFFIX = [["Fete Cup", "Village Classic", "Garden Party Joust", "Allotment Open", "Bake-Off Trophy"],
  ["Challenger", "County Cup", "Market Day Trophy", "Harvest Challenger"],
  ["Open", "Trophy", "Seaside Classic"],
  ["Championships", "Grand Prix"],
  ["Masters"]];
