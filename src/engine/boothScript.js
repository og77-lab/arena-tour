/* ═══ Engine / Booth script ═══ Everything Sir Barry and Reggie can say. No logic here: commentary.js picks and fills.

   The unit is a BEAT: a tiny scene of two to four lines in which one of them answers the other, so the talk is always
   a conversation. "B:" is Barry, "R:" is Reggie; "B~:" / "R~:" is the same man enjoying himself (his other portrait).

   Placeholders — at most ONE per line, so a recorded line is reused as often as possible:
     {P} the player's granny · {O} her opponent · {T} the tournament ("the Gale Cup") · {L} the last rider she beat here
     {HR} the opponent's rooster · {PR} the player's rooster
   Never write "the home rider" or "the opponent": say the name, or "she" once the name has been said.

   The two men. Sir Barry Pecksworth: dry, BBC, knighted, widowed, confused, vain about his memory.
   Reggie Clutter: Northern, bald, big moustache, champion in 1961 and never over it, two marriages, one good hip.
   Offstage: Pam the producer (in Barry's ear) and Kevin the work-experience lad, who is sixty-eight. */

/* ── 1 · Going on air: one bank per stage, so a quarter-final never opens like a final ── */
export var OPEN = {
  early: [
    ["B: Good afternoon, and welcome to {T}.", "R: Early rounds, Barry. Plenty of chairs, plenty of exits."],
    ["R: Is it on? The little red light's on.", "B: It has been on for a minute, Reggie. Good afternoon, everyone.", "R~: Then they've heard about my bowels."],
    ["B: Welcome to the early rounds, where dreams are born.", "R~: And where most of them are put down, Barry. Humanely."],
    ["B: Hello again. Reggie has been carried up the stairs, so we may begin.", "R: I was assisted. It's a different form."],
    ["B: The draw is full, the car park is full, and so is Reggie.", "R: It was a free buffet. I lived through rationing."],
    ["R: Who's playing?", "B: It's on the sheet in front of you.", "R~: The sheet's a napkin, Barry. I've eaten off it."],
    ["B: We are live from {T}, at the start of a long week.", "R: At my age you don't say long week, Barry. You say, if spared."]
  ],
  r16: [
    ["B: Welcome to the round of sixteen at {T}.", "R: Sixteen left. That's more than my school reunion."],
    ["B: Sixteen riders remain, and by supper it will be fewer.", "R: That's how they announce dinner at my home."],
    ["B: The last sixteen. This is where it gets serious.", "R~: My doctor said that once. Then he closed the door."],
    ["R: Last sixteen, Barry. This is where the packed lunches run out.", "B: And the excuses begin. Good afternoon, everyone."],
    ["B: Good afternoon. Half the field has already gone home.", "R: And two of them remembered where it was."]
  ],
  qf: [
    ["B: It is quarter-final day at {T}.", "R: Eight grannies, eight roosters, eleven original hips.", "B: I counted ten.", "R~: One's on loan."],
    ["B: The quarter-finals. The first round with a proper tablecloth.", "R: And the first round where they search my bag."],
    ["B: Quarter-finals. Win this one, and people remember you.", "R: Lose it, and at our age, nobody does. Including you."],
    ["R: We're in the last eight.", "B: Of the tournament, Reggie.", "R~: I know. I was being hopeful."],
    ["B: A quarter-final. Near enough to smell the trophy.", "R: That's not the trophy, Barry. They've opened the stables."],
    ["B: I've pressed my good trousers for the quarter-finals.", "R: With you inside them. He's been sat like that since nine, folks."],
    ["B: The last eight. Flowers have arrived in the lobby.", "R: Every time I see flowers I check the name on the card.", "B: And?", "R~: Not me. Not yet."],
    ["B: The crowd has doubled for the quarter-finals.", "R: A coach broke down outside. They're furious and they want their tea."]
  ],
  sf: [
    ["B: Semi-final day at {T}. Four riders left.", "R: Four. That's a bridge table.", "B: With lances."],
    ["B: It's the semi-final, so they've given us a second lamp.", "R~: One each. So the ambulance can see which of us it is."],
    ["B: The semi-finals. Nobody remembers who loses one.", "R: I lost one in fifty-nine.", "B: I'm sorry, who are you?", "R~: Exactly."],
    ["B: One match away from the final. I have butterflies.", "R: That's the pacemaker, Barry. Give it a knock."],
    ["B: Semi-final. We have been asked to be serious.", "R: I've put my teeth in for it."],
    ["B: The tension at this semi-final is unbearable.", "R: It's the elastic in my socks. I told you that in private."],
    ["B: Down to four. They have taken the trophy out of its box.", "R: Lovely box. Oak. Brass handles.", "B: You're looking at boxes again, Reggie.", "R~: A man my age window-shops."]
  ],
  f: [
    ["B: Ladies and gentlemen, this is the final of {T}.", "R: I've got goosebumps.", "B: So have I.", "R~: They've turned the heating off to pay for the trophy."],
    ["B: Two riders remain. This is the final.", "R: Thirty-two came through that gate on Monday. I waved to every one.", "B: You waved at a coat stand.", "R~: It waved first."],
    ["B: Final day. I have worn my medals.", "R: Those are for swimming, Barry.", "B: I very nearly drowned, Reggie. I earned them."],
    ["B: It is the final, and I've written something poetic.", "R: Read it, then.", "B: I left it in the lavatory.", "R~: I know. I used it."],
    ["R: This is it, Barry. The final one.", "B: You said that on your birthday.", "R: And I was very nearly right."],
    ["B: One match, one trophy. One rider goes home with nothing.", "R: And the other goes home with somewhere to keep her teeth."],
    ["B: It's the final. Please stand for the anthem.", "R: Some of them started standing at four o'clock. Give it a minute."]
  ],
  slamf: [
    ["B: There are finals, and there is the final of {T}.", "R: I've shaved for this.", "B: You've shaved half.", "R~: The half that's on camera."],
    ["B: A Grand Slam final. This is the match they mention at your funeral.", "R: I've told mine already. Mention the Slam, skip the marriages."],
    ["B: A Grand Slam final, and the whole world is watching.", "R: My whole family's watching.", "B: How lovely.", "R~: They're checking I'm still on. There's a bungalow involved."],
    ["B: Sixty-four came. Two are left. Tonight, one becomes immortal.", "R: Immortal, at eighty-three. Imagine the heating bill."],
    ["B: Grand Slam final day. The orchestra is in. The paramedics are in.", "R: I've said hello to the paramedics. We're on first names."],
    ["R: Barry. Are you crying?", "B: It's a Grand Slam final. A man may cry.", "R: You cried at the soup.", "B~: It was very good soup."]
  ],
  group: [
    ["B: Welcome to the Season Finals. The best of the year, under one roof.", "R: One roof, one lavatory. There's your real tournament."],
    ["B: The group stage. Lose here, and you may still survive.", "R: That's what they told me about the prawns."],
    ["B: The Season Finals. Only the very best were invited.", "R: And us.", "B: We have a contract.", "R~: You've got a contract. I've got a chair and a grudge."],
    ["B: Group day at the Season Finals. It is all rather mathematical.", "R: I've one good eye and a pencil. Let's see who's through."],
    ["R: A whole year, Barry, and we've made it to the Season Finals.", "B: The riders have, Reggie.", "R~: I wasn't talking about the riders."],
    ["R: They've given us new headphones for the Season Finals.", "B: Those are ear muffs, Reggie.", "R~: Best broadcast I've ever had."]
  ],
  wsf: [
    ["B: The semi-final of the Season Finals. One of them will ride for the world.", "R: And the other'll ride for the bus."],
    ["B: Four grannies left, out of a thousand.", "R: The other nine hundred and ninety-six are at home, shouting at the telly.", "B: Good evening to them.", "R~: Turn it down, Doreen!"],
    ["B: One win from the World Final. I hardly slept.", "R: You slept through the meeting.", "B: I hardly slept in my bed, Reggie."]
  ],
  wf: [
    ["B: Good evening. This is the World Final.", "R: Say it again, Barry. I want to remember it.", "B: This is the World Final.", "R~: Gone already. Once more?"],
    ["B: The World Final. The last match of the year. There's nothing after this.", "R: That's what the vicar says. He's not sure either."],
    ["B: A thousand riders began this season. We are down to two.", "R: I started the year with three brothers, Barry. I know how it goes."],
    ["B: The World Final. My hands are shaking.", "R: Your hands have shaken since nineteen ninety-four.", "B~: Then tonight they are shaking with purpose."]
  ]
};

/* ── 2 · Handing over to the lanes ── */
export var OUT = {
  early: [
    ["R: Lances up. Let's have it before my tablets wear off."],
    ["B: To the lanes, then.", "R: Slowly. There are stairs."],
    ["R: Go on, the pair of you. Ride while the legs remember."],
    ["B: They are ready. We never are. To the lanes."],
    ["R: If I nod off, Barry, don't ring my daughter. She'll measure the curtains.", "B: To the lanes."]
  ],
  qf: [
    ["B: A place in the semi-finals. To the lanes.", "R~: May the best hip win."],
    ["R: Winner gets a semi-final. Loser gets the early bus.", "B: It's a very good bus. To the lanes."],
    ["B: The umpire has raised her flag.", "R: She's been raising it since Tuesday. It's her shoulder. Ride!"],
    ["R: Semi-final on the line. Somebody hold my tea.", "B: Nobody is touching that tea, Reggie. To the lanes."],
    ["B: Four chairs in the semi-finals, and one of them is still warm.", "R: That was me. I sat down for a minute. Lances up."]
  ],
  sf: [
    ["B: The winner rides in the final. I shall say no more.", "R: First time for everything. Lances up."],
    ["B: The final is one win away. Deep breath, everyone.", "R: Not too deep. I've seen that end badly."],
    ["R: One of them's in the final by teatime. The other's crying on a chicken in the car park.", "B: To the lanes."],
    ["B: Hold somebody's hand, if you have one left.", "R: A hand, or a somebody?", "B~: To the lanes, Reggie."],
    ["R: I'd give my good knee for a place in the final.", "B: You haven't got a good knee.", "R~: That's why I'm offering. Lances up."]
  ],
  f: [
    ["B: This is for the trophy. Quiet in the stands, please.", "R: They're not quiet, they're asleep. Wake them up, it's time."],
    ["B: One of them is about to be champion.", "R: And if I go during this one, Barry, finish the match first."],
    ["R: I've got nothing clever to say, Barry.", "B: In forty years, that is the first time. To the final."],
    ["B: No more words. Well, two more. Lances up.", "R: That's my line. Forty years, and he nicks it for the final."],
    ["B: The engraver is standing by with the trophy.", "R: Tell him pencil. At our age you always put names in pencil."]
  ],
  wf: [
    ["B: History begins in a moment.", "R: I've been history for years. It's draughty. Lances up!"],
    ["B: For everything. For ever. Lances up.", "R~: Somebody check he's breathing. He's gone very noble."],
    ["R: My old mum would've loved this, Barry.", "B: She's looking down on us.", "R: She always did. Lances up."]
  ],
  group: [
    ["B: Nobody goes home tonight. To the lanes.", "R: Speak for yourself. I've a taxi at nine."],
    ["R: You do the sums, Barry. I'll do the shouting.", "B: To the lanes."],
    ["B: There are points on the table.", "R: Those are crumbs. That's me. Lances up."]
  ]
};

/* ── 3 · Where we are ── two beats for every town on the calendar … */
export var PLACE = {
  "Puddleby": [
    ["B: Puddleby. Population four hundred.", "R: Four hundred and two, until the winter."],
    ["R: I was married in Puddleby.", "B: Happy memories?", "R~: It rained. On the day, and then for eleven years."]],
  "Little Clucking": [
    ["B: Little Clucking has one butcher and one undertaker.", "R: Same fella. Don't have the pie."],
    ["B: The mayor of Little Clucking is a hen.", "R: Best one they've had. She never put the rates up."]],
  "Bramblewick": [
    ["B: Bramblewick is famous for its hedge maze.", "R: My second wife went in there in seventy-eight.", "B: And?", "R: I still send a card."],
    ["B: Bramblewick has the oldest bingo hall on the tour.", "R: I'm barred. I shouted house, and I'd only come in for the toilet."]],
  "Lower Henswick": [
    ["B: Lower Henswick. There is no Upper Henswick.", "R: There was. We don't talk about it."],
    ["B: They ring the church bell here for every rider over eighty.", "R: That's why nobody's slept since Thursday."]],
  "Cobbleford": [
    ["B: In Cobbleford the streets are original, and so are the complaints.", "R: I left a hip on those cobbles. It's in the museum."],
    ["R: Lovely cemetery in Cobbleford.", "B: You've been sightseeing.", "R~: I've been comparing prices."]],
  "Featherstone": [
    ["B: Featherstone buries its roosters with full honours.", "R: My uncle was from here. He got a bin bag."],
    ["B: The hospital has reserved the whole front row in Featherstone.", "R: That's not a sponsor, Barry. That's the waiting list."]],
  "Marmalade Bay": [
    ["B: They say the air in Marmalade Bay puts ten years on you.", "R: It has. I only got off the bus an hour ago."],
    ["R: I scattered my brother in Marmalade Bay.", "B: How moving.", "R: The wind changed. He's mostly in the café."]],
  "Thistledown": [
    ["B: Thistledown has a ladies' choir. Forty voices.", "R: Forty voices, twelve lungs."],
    ["B: The Thistledown crowd is known for its manners.", "R: One of them apologised while she was stealing my seat."]],
  "Gooseberry Hill": [
    ["B: Quite a climb up to the ground at Gooseberry Hill.", "R: Three coaches set off. Two and a prayer arrived."],
    ["B: They make their own wine on Gooseberry Hill.", "R: I had a glass. I saw my late wife.", "B: Goodness. What did she say?", "R~: Put the glass down."]],
  "Kettlewell": [
    ["B: Kettlewell claims to have invented the tea break.", "R: They invented the second one. The first one was God."],
    ["B: In Kettlewell, the kettle never goes off.", "R: Nor does the smoke alarm. I was carried out at breakfast."]],
  "Crumpet Cross": [
    ["B: Crumpet Cross has four bakeries and no dentist.", "R: That's not bad planning, Barry. That's a racket."],
    ["R: I lost a tooth in Crumpet Cross.", "B: Jousting?", "R~: A scone. It wasn't even close."]],
  "Honeydale": [
    ["B: Honeydale keeps forty thousand bees beside the lanes.", "R: One got in my hearing aid. Best conversation I've had all year."],
    ["B: Honeydale is twinned with a town that no longer answers its letters.", "R: I've got a daughter like that."]],
  "Pickering Vale": [
    ["B: Pickering Vale has the oldest crowd on the tour.", "R: The average age is deceased."],
    ["B: The programme here has a page called In Loving Memory.", "R~: I read that first. Then I know what sort of day I'm having."]],
  "Biscuit Point": [
    ["B: Sadly, the cliffs at Biscuit Point are crumbling.", "R: So's the council. So's Barry. It all fits."],
    ["R: They've put up a bench in my memory at Biscuit Point.", "B: But you're alive.", "R: I told them. They said it's paid for."]],
  "Nettlebed": [
    ["B: The name puts people off Nettlebed.", "R: It's honest. I've had worse beds, and I was married to one of them."],
    ["B: The Nettlebed care home has come in fancy dress.", "R: That's not fancy dress, Barry. That's Tuesday."]],
  "Teacake Green": [
    ["B: They take baking seriously in Teacake Green. There was a stabbing.", "R: It was a fork, and she'd put raisins in it."],
    ["B: The ladies of Teacake Green have baked us a cake.", "R: What's in it?", "B: They wouldn't say.", "R~: You first, then. You've no dependants."]],
  "Wimblehen-on-Wold": [
    ["B: Wimblehen-on-Wold, on an ordinary week.", "R: Without the royals it's just a field with a grudge."],
    ["B: They let us use the side door at Wimblehen this week.", "R: Same one the bins use. We went out together. Lovely chat."]],
  "Saffron Hollow": [
    ["B: Saffron Hollow is a very spiritual place.", "R: A woman here read my palm and gave me my money back."],
    ["B: There is a healing spring in Saffron Hollow.", "R: I dipped my knee in. Now the spring's got a limp."]],
  "Bumblecombe": [
    ["B: Bumblecombe has not had a crime since nineteen seventy-one.", "R: I remember it well. Lovely weekend."],
    ["B: I can hear the Bumblecombe brass band.", "R: That's my chest, Barry."]],
  "Whistledown": [
    ["B: You can hear the wind in the rafters here at Whistledown.", "R: That's my hearing aid. It does that near chickens."],
    ["R: I proposed in Whistledown.", "B: Which time?", "R~: Both. Same bench, different bus."]],
  "Oddsock Moor": [
    ["B: Oddsock Moor. Bleak, beautiful and badly signposted.", "R: They found a fella out there last spring. He still had his ticket."],
    ["B: The fog on Oddsock Moor seems to have lifted.", "R: No, Barry. You've put your glasses on."]],
  "Primrose Hill": [
    ["B: An ambulance takes nine minutes to reach Primrose Hill.", "R: I rang to check. The lad said, is it you again?"],
    ["B: We share Primrose Hill with the flower show this week.", "R: They judged me by mistake. I came third."]],
  "Hollyhock Lane": [
    ["B: Every cottage on Hollyhock Lane has a plaque.", "R: Born here, died here, never left. That's not a plaque, that's a warning."],
    ["B: The residents of Hollyhock Lane have complained about the noise.", "R: Both of them. One's deaf. She's doing it to be friendly."]],
  "Mossbottom": [
    ["B: Welcome to Mossbottom.", "R: I've got a cream for that."],
    ["B: It is terribly damp here in Mossbottom.", "R: It's the only place my skin looks young."]],
  "Larkspur Fields": [
    ["B: Larkspur Fields shares its car park with the crematorium.", "R: That explains the hats."],
    ["R: They were singing hymns when I walked in this morning.", "B: How charming.", "R~: Wrong building. I stayed for the sandwiches."]],
  "Peppercorn Pier": [
    ["B: On Peppercorn Pier we are, technically, above the sea.", "R: I can see it through the floor, Barry. It can see me."],
    ["B: This pier was condemned in nineteen eighty-eight.", "R: So was I. We've both been ignoring the letters."]],
  "Clatterbuck": [
    ["B: They throw their hats in Clatterbuck when they're happy.", "R: One threw a leg last year. Nobody's been back for it."],
    ["R: I've got an ex-wife in Clatterbuck.", "B: In the crowd?", "R: In the brass section. If you see a trombone, duck."]],
  "Fiddlestick Farm": [
    ["B: Fiddlestick Farm has a very historic smell.", "R: I thought that was you. I've been polite about it since Monday."],
    ["B: It's a working farm, so do mind where you step.", "R: I stopped looking down years ago. I just accept it."]],
  "Plumstead": [
    ["B: Plumstead is the prune capital of the country.", "R: You'll notice nobody stays for the speeches."],
    ["R: My solicitor's in Plumstead.", "B: Are you changing your will?", "R~: Weekly. It's the only way they'll ring."]],
  "Quill Bay": [
    ["B: In Quill Bay, the local paper still prints poetry.", "R: The obituaries rhyme. It takes the edge off."],
    ["B: I'm writing my memoirs, here in Quill Bay.", "R: What are they called?", "B: I've forgotten.", "R~: That's a good title."]]
};

/* … six for each Grand Slam and the Season Finals, which you ride deep into and come back to every year … */
export var ARENA = {
  "The Coop Open": [
    ["B: The Coop Open has a brand-new roof.", "R: The old one came down in a quarter-final. Nobody stopped riding."],
    ["B: The champion here receives a golden egg.", "R: I got one in sixty-one. I've sat on it ever since. Nothing."],
    ["B: They say the Coop holds nineteen thousand.", "R: Eighteen thousand, and a few in the walls."],
    ["B: The Coop has the loudest crowd in the sport.", "R: Half of them are shouting what. The other half are shouting it back."],
    ["B: There's a minute's silence at the Coop, for absent friends.", "R: It's up to eleven minutes now. They've had to put in an interval."],
    ["R: They've got my old lance on display here at the Coop.", "B: What an honour.", "R~: It's holding a window open."]],
  "The Swamp Slam": [
    ["B: It has rained on the Swamp Slam every year since it was founded.", "R: I left a wellington out there in sixty-six. My foot's never forgiven me."],
    ["B: The mud in the Swamp is nine inches deep.", "R: The umpire was five foot four on Monday."],
    ["B: They say this mud does wonders for the skin.", "R: I had a faceful in seventy-two. This is the after picture."],
    ["B: One does not fall at the Swamp Slam. One sinks.", "R: It's cheaper than a plot."],
    ["B: They found a Roman helmet in lane two.", "R: Check underneath. She might still be waiting for her match."],
    ["R: Things live in that swamp, Barry.", "B: What sort of things?", "R~: Last year's runner-up, mostly."]],
  "Wimblehen-on-Wold": [
    ["B: Wimblehen. The grass, the silence, the strawberries.", "R: Nine pounds for a strawberry. I've had cheaper surgery."],
    ["B: Everybody wears white at Wimblehen.", "R: So do the ghosts. You can't tell who's paid."],
    ["B: The Royal Box is full.", "R: One of them's nodded off.", "B: That's a painting, Reggie.", "R~: Then it's the liveliest one up there."],
    ["B: One does not shout at Wimblehen.", "R: I coughed in eighty-three. I got a letter from the palace."],
    ["B: Every blade of grass at Wimblehen is cut by hand.", "R: By a man called Clive, with nail scissors. He's not well."],
    ["B: The champions' names are on the wall here, in gold.", "R: Mine's up there. They spelled it wrong. Some fella called Reggae's been dining out on it."]],
  "The Gale Cup": [
    ["B: The wind at the Gale Cup has a name.", "R: Margaret. After my first wife. It never stops and it takes your hat."],
    ["B: The wind took a commentary box here last year.", "R: And a commentator. Lovely fella. He waved."],
    ["B: Do hold on to your hats at the Gale Cup.", "R: Never mind hats. I'm holding on to my teeth."],
    ["B: The gusts reach forty miles an hour on the cliff side.", "R: That's the fastest I've moved since the war."],
    ["B: A rooster actually took off here in nineteen ninety.", "R: Rider and all. Her husband's still got the car running."],
    ["R: I want my ashes scattered at the Gale Cup.", "B: In that wind?", "R~: I'd like to get in everybody's eyes one last time."]],
  "Season Finals": [
    ["B: Four houses. Phoenix, Kraken, Wyvern and Chimera.", "R: Sounds like my tablets."],
    ["B: The world champion gets her portrait in the lobby.", "R: Mine's by the fire door. It's what they prop it open with."],
    ["R: I bought a new suit for the Season Finals.", "B: Very smart.", "R~: The lad said, special occasion? I said it'll have to do for both."],
    ["B: It is black tie here at the Season Finals.", "R: I've only got the one from funerals. It's had a busy year."],
    ["B: The champagne is on ice downstairs.", "R: So's somebody's knee."],
    ["B: They have already engraved the date on the trophy.", "R: I asked the fella to do mine while he was at it. He said, give me a clue."]]
};

/* … the size of the event (by tier: 2 = Tour 250, 3 = Tour 500, 4 = Masters) … */
export var TIER_TALK = {
  2: [
    ["B: A town ground, a proper stand and a real scoreboard.", "R: And a toilet with a door. She's made it, Barry."],
    ["B: The mayor is here, in his chain.", "R: That's a bicycle lock. He's lost the key."]],
  3: [
    ["B: A big-city stadium for this one.", "R: I got lost on the way in. I've been to two weddings."],
    ["B: They have a big screen here.", "R: I saw my own face on it. I screamed. Then it screamed."]],
  4: [
    ["B: A Masters. Only the best are here, with their physios.", "R: It's the physios I come for."],
    ["B: Matches at the Masters go up to five sets.", "R: I've had marriages that didn't go five sets."],
    ["B: There is a red carpet at the Masters.", "R: It was cream when they laid it. Mind the lances."],
    ["B: The prize money at a Masters is extraordinary.", "R: You could buy a whole new pair of knees and tip the surgeon."]]
};

/* … and the weather */
export var WEATHER = {
  mud: [
    ["B: The lanes are mud from one end to the other.", "R: First time I've seen a rooster ask for a towel."],
    ["B: It rained all night.", "R: I know. I heard it every hour, on my way to the bathroom."],
    ["B: The mud makes the bar run quicker today.", "R: Nothing's made me run quicker since that curry."],
    ["B: The mud has taken three shoes and a steward.", "R: They'll find him when it dries."]],
  wind: [
    ["B: A stiff wind, and the gold zone shrinks.", "R: Everything shrinks in the wind, Barry. Ask any man in the stands."],
    ["B: It is windy. Two wigs are already in the trees.", "R~: Three. I'm not saying whose."],
    ["B: The flags are horizontal.", "R: So am I, by nine o'clock."],
    ["B: The wind took the scoreboard at lunchtime.", "R: Good. It was only ever bad news."]],
  heat: [
    ["B: Nobody over eighty should be out in this heat.", "R: That's the whole tour, Barry. That's the tour cancelled."],
    ["B: In this heat, the bar gets quicker with every strike.", "R: And the crowd gets quieter. Somebody give row F a prod."],
    ["R: I was that hot I took a cardigan off.", "B: And?", "R: There was another cardigan. I've not seen my shirt since March."],
    ["B: They are handing out water in the stands.", "R: And last rites at the far end."]],
  green: [
    ["B: Soft village grass today. Very forgiving.", "R: First thing that's forgiven me since my wedding."],
    ["B: That grass looks lovely. One could lie down on it.", "R: One has. They've put a cone round him."],
    ["B: On the village green, anybody can win.", "R: It's an underdog's day. There's an actual dog and all. He's got somebody's lance."],
    ["B: The village green, just as I remember it.", "R: You asked me where we were ten minutes ago."]],
  classic: [
    ["B: A dry lane and fair weather. There can be no excuses.", "R: I'll find one. I keep a list."],
    ["R: Lovely day for it. They said that at my brother's funeral.", "B: And was it?", "R: It was, actually."],
    ["B: The air out there is perfect.", "R: It's not in here. You've had the egg sandwich."],
    ["B: There is nothing to report from the weather.", "R: Same as my doctor. He's stopped ringing."]]
};

/* ── 4 · Her opponent ── by what you can see on her (the ten painted grannies) … */
export var FOE_LOOK = {
  bingo: [
    ["B: Here is {O}, in a yellow tracksuit and pearls.", "R: Dressed for the gym from the neck down and a christening from the neck up."],
    ["B: And that is {O}, under a splendid purple bobble hat.", "R: That's no bobble. That's where she keeps the spare wool."]],
  colander: [
    ["B: {O} is wearing a colander on her head.", "R: Very wise. If she sweats, it drains."],
    ["B: Here is {O}, in a crochet shawl and a kitchen colander.", "R: Somewhere there's a husband with very wet spaghetti."]],
  duchess: [
    ["B: {O} arrives in velvet and a crown.", "R: She's not royal. She hired that in nineteen ninety and never took it back."],
    ["B: With that purple plume, {O} looks like old money.", "R: She looks like old curtains. But she wears them well."]],
  feather: [
    ["B: {O} has a helmet, a feather and bright red hair.", "R: Red, at eighty. Mine left at thirty and never wrote."],
    ["B: That enormous red feather belongs to {O}.", "R: It belonged to somebody else first, Barry. He's walking funny."]],
  plume: [
    ["B: {O} has come in a proper knight's helmet.", "R: She can't see a thing in it. She's been waving at a bin."],
    ["B: {O} has her visor up, and a plume like a chimney fire.", "R: That's a real helmet. The rest of them just robbed a kitchen."]],
  pompom: [
    ["B: Lilac curls, pink glasses and a green pompom. That's {O}.", "R: She got dressed in a power cut, and by God it works."],
    ["B: {O} is in a purple tracksuit.", "R: At that age it's sport or hospital. Good for her."]],
  pot: [
    ["B: {O} is wearing a copper saucepan. The handle is still on it.", "R: That's for steering."],
    ["B: {O} has a copper pan on her head and flowers on her cardigan.", "R: She looks like a very angry Sunday lunch."]],
  rose: [
    ["B: {O} has a red rose on her cardigan.", "R: From the hospital garden. She took it on her way out."],
    ["B: {O} has polished that brass colander like a church bell.", "R: Hit it right and it'll ring like one."]],
  shawl: [
    ["B: {O} is in a blue colander and a cream shawl.", "R: She looks like somebody's nan.", "B: She is somebody's nan.", "R~: So was mine. She did eighteen months."],
    ["B: {O} straps her colander under the chin.", "R: Health and safety. They wouldn't insure the chin."]],
  teatime: [
    ["B: {O} has a rusty old pot on her head.", "R: That pot's older than you, Barry.", "B: And in better condition, I'm told."],
    ["B: {O} looks so sweet, in that pink cardigan.", "R: There's a red stain on that pot. I hope it's rust."]]
};

/* … by what everybody knows about her (persona.js TRAITS) … */
export var FOE_TRAIT = {
  "Knits between rounds": [["B: {O} knits between rounds.", "R: She finished a scarf in her last match. During it."]],
  "Never misses bingo night": [["B: {O} has never missed a bingo night.", "R: She left her own daughter's wedding at the vows. Full house."]],
  "Former roller-derby queen": [["B: {O} was once a roller-derby queen.", "R: She broke nine noses. Two of them were in the audience."]],
  "Bakes for the whole tour": [["B: {O} bakes for the whole tour.", "R: I had one of her flapjacks at Easter. I'm still having it."]],
  "Feeds her rooster only organic corn": [["B: {O} feeds her rooster organic corn.", "R: And she's on tinned soup. That bird's got power of attorney."]],
  "Still drives a 1974 Volvo": [["B: {O} still drives the car she bought in nineteen seventy-four.", "R: Still in the same gear, and all. We've heard her coming since Tuesday."]],
  "Trains at 5am with her water-aerobics club": [["B: {O} trains at five in the morning, in a swimming pool.", "R: I'm up at five as well. And two. And half past three."]],
  "Has 14 grandchildren in the stands": [["B: {O} has fourteen grandchildren in the stands.", "R: She knows four of the names. The rest are all called love."]],
  "Reads the rulebook for fun": [["B: {O} reads the rulebook for pleasure.", "R: I read it once. The butler did it."]],
  "Brings a thermos of tea to every joust": [["B: {O} brings a thermos of tea to every joust.", "R: That's not tea, Barry. I had a sip. I lost a Thursday."]],
  "Undefeated at the village pie contest": [["B: {O} is undefeated in the village pie contest.", "R: Nobody's seen the judges since."]],
  "Talks to her rooster in Italian": [["B: {O} speaks to her rooster in Italian.", "R: Nobody's had the heart to tell her he's from Barnsley."]],
  "Collects porcelain spoons": [["B: {O} collects porcelain spoons.", "R: I went to see them. I've not got long left, Barry, and I gave it two hours."]],
  "Swears her lance is lucky": [["B: {O} swears that her lance is lucky.", "R: Not for the last four who met it."]],
  "Ex-ballroom dancer — light on her stirrups": [["B: {O} used to be a ballroom dancer.", "R: I danced with her in sixty-three. I've still got the limp."]],
  "Writes angry letters to the newspaper": [["B: {O} writes angry letters to the newspapers.", "R: She wrote one about me. Hurtful, but beautifully spelled."]],
  "Never takes off her pearls": [["B: {O} never takes off her pearls.", "R: Not for swimming, not for surgery. They had to work round them."]],
  "Hums show tunes while charging": [["B: {O} hums show tunes as she charges.", "R: You hear the big number, then it all goes dark. Like the theatre."]],
  "Retired librarian, shushes the crowd": [["B: {O} is a retired librarian. She shushes the crowd.", "R: I owe her a book from fifty-eight. I'm not making eye contact."]],
  "Grows prize-winning marrows": [["B: {O} grows prize-winning marrows.", "R: Nobody asks what's in the soil. Her husband was a big man."]],
  "Plays the bagpipes at victory parties": [["B: {O} plays the bagpipes whenever she wins.", "R: Then for everybody's sake, Barry, I hope she has an off day."]],
  "Rides with her cat in a basket": [["B: {O} rides with her cat in a basket.", "R: The cat's the one with the plan."]],
  "Has a tattoo nobody's allowed to see": [["B: {O} has a tattoo that nobody is allowed to see.", "R: I've seen it.", "B: Reggie!", "R~: It was a hot summer, and it's spelled wrong."]],
  "Moonlights as a crossword champion": [["B: {O} is a crossword champion.", "R: Five letters, going deaf, wears brown. She'd get you in one, Barry."]]
};

/* … by what she carries (gear ids; the plain broom and tea-cosy get no mention) … */
export var FOE_GEAR = {
  needle: [["B: {O} is riding with a giant knitting needle.", "R: I'd hate to see the size of the jumper."]],
  oak: [["B: {O} carries the oak lance today.", "R: That's a good bit of oak. I've been measured for some of that."]],
  bamboo: [["B: {O} has gone for the light bamboo lance.", "R: At her age you don't lift anything you can't blame on the wind."]],
  baguette: [
    ["B: {O} has brought a baguette.", "R: Day-old. I've got a molar buried in one of them."],
    ["B: {O} has come to a joust with bread.", "R: She can hit you with it, eat it, or feed the evidence to the chicken."]],
  foam: [["B: {O} is on the memory-foam saddle.", "R: Good. One of them up there should have a memory."]],
  racing: [["B: {O} has a racing saddle, with go-faster stripes.", "R: I've ordered those for my hearse."]],
  rocking: [["B: {O} is riding a rocking chair. On a rooster.", "R: I tried that at home. The cat wouldn't hold still."]],
  skates: [["B: {O} has put roller skates on her rooster.", "R: I've seen some things, Barry. I was hoping to go before I saw that."]]
};

/* … and by who she is to the tour, and to our girl. commentary.js decides which of these are true today. */
export var FOE = {
  number1: [
    ["B: Her opponent is the number one in the world, {O}.", "R: She was unbearable at number two."],
    ["B: {O} is the best granny on the planet.", "R: I asked for her autograph. She signed my consent form."]],
  top10: [
    ["B: {O} is one of the ten best grannies in the world.", "R: Mine was one of the ten worst. We still talk about it."],
    ["B: {O} is in the world's top ten.", "R: You can tell. She's brought her own towel."],
    ["B: {O} has a seat on the top table of this sport.", "R: With a cushion on it. And a cushion on the cushion."]],
  nobody: [
    ["B: Not many people have heard of {O}.", "R: Nor her own family. I rang round."],
    ["B: {O} is a very long way down the rankings.", "R: She's that far down, she's got a lovely view of my career."]],
  slamwinner: [
    ["B: {O} knows how heavy a Grand Slam trophy is.", "R: So do I. She dropped it on my foot."]],
  titled: [
    ["B: {O} has a cabinet full of trophies.", "R: And one full of tablets. In the end, Barry, it's the same cabinet."],
    ["B: {O} has more titles than I have grandchildren.", "R: You've more grandchildren than you think, Barry."]],
  untitled: [
    ["B: {O} has never won a title.", "R: I've never won an argument. You learn to live with it."],
    ["B: {O} is still waiting for her first trophy.", "R: At her age I'd ask for it up front."]],
  veteran: [
    ["B: {O} has been on this tour for ever.", "R: She's outlived three umpires and a mascot."],
    ["B: {O} is one of the old guard.", "R: I've seen her birth certificate. It's got a wax seal."],
    ["B: {O} has been riding for longer than I care to remember.", "R: You can't remember lunch."]],
  rookie: [
    ["B: {O} is new on the tour.", "R: New? She's seventy-nine. The teeth might be new."],
    ["B: {O} is a fresh face.", "R: It's not that fresh, Barry. The rest of us have just gone off."]],
  tired: [
    ["B: {O} looks weary. It has been a long week.", "R: I found her asleep in the stables. The rooster was reading to her."],
    ["B: There isn't much left in the legs of {O}.", "R: I'd lend her mine, but they're promised to science."]],
  first: [
    ["B: It's a first meeting with {O}.", "R: I love a first meeting. Nobody's got a solicitor yet."],
    ["B: These two have never met. Here comes {O}.", "R: They met at breakfast. Neither of them remembers."]],
  rival: [
    ["B: And here is her old enemy, {O}.", "R: You need one at our age. It's a reason to get up. I've got the milkman."],
    ["B: It's {O} again. These two cannot stand each other.", "R: I was married like that. It's very good for the posture."],
    ["B: We all know the history with {O}.", "R: There's a restraining order. It's between the roosters, but still."]],
  sheleads: [
    ["B: {O} usually wins this fixture.", "R: She's got her number. She's had it since the bingo."],
    ["B: {O} leads the head-to-head.", "R: Like I lead the queue at the chemist. Every single time."]],
  sheloses: [
    ["B: {O} has lost most of these meetings.", "R: And still she turns up. That's not courage. That's not opening the post."],
    ["B: {O} does not have a good record in this one.", "R: Nor have I. Mine's with the police."]],
  lastlost: [
    ["B: The last time they met, {O} won.", "R: I remember it well. I had a pork pie."],
    ["B: {O} beat her the last time.", "R: A woman never forgets, Barry. Well. Not that. Everything else, yes."]],
  rooster: [
    ["B: Across the lane, {O}.", "R: On {HR}. I knew his father, Barry. Delicious."],
    ["B: And opposite her, {O}.", "R: That's {HR} underneath. He's bitten two vets and a bishop."],
    ["B: {O} is out, and that is a very fine rooster.", "R: {HR}. Magnificent bird. With a bit of stuffing.", "B: Reggie!", "R~: I'm only saying what row D's thinking."],
    ["B: The rooster under {O} is staring straight at us.", "R: That's {HR}. He looks at me like he's read my chart."],
    ["B: {O} has a rooster with a fearsome reputation.", "R: {HR}. He's got two families, that bird. Neither knows."]],
  strong_r: [
    ["B: {O} has lightning reflexes.", "R: I threw her a biscuit once. She caught it, ate it and sued me."]],
  strong_p: [
    ["B: {O} rides with a wonderfully steady stride.", "R: You could carry soup on that rooster. She does. It's leek."]],
  strong_f: [
    ["B: {O} has a deadly aim.", "R: She killed a moth with a slipper once. From a hospital bed. In another ward."]],
  strong_s: [
    ["B: {O} never seems to get tired.", "R: I get tired brushing my teeth, and they're not even in."]],
  strong_g: [
    ["B: {O} is famously stubborn.", "R: The council had her down as dead. She went in and made them apologise."]],
  weak_r: [
    ["B: {O} is not the quickest to react.", "R: She laughed this morning at something I said in March."]],
  weak_p: [
    ["B: There's a bit of a wobble when {O} rides.", "R: One of his legs is shorter. At home they just go round."]],
  weak_f: [
    ["B: Aim has never been the strong point of {O}.", "R: She posted me a Christmas card. It went through next door's window."]],
  weak_s: [
    ["B: {O} does tend to fade in a long match.", "R: We all fade in a long match, Barry. That's called life expectancy."]],
  weak_g: [
    ["B: One bad miss can upset {O}.", "R: I saw her cry at a scone once. In fairness, it was the last one."]],
  any: [
    ["B: Her opponent today is {O}.", "R: I shook her hand earlier. I'd like it back."],
    ["B: And {O} is stretching.", "R: That's not stretching. She's dropped something and she's committed."],
    ["B: {O} is having a word with her rooster.", "R: He's heard it all before. Look at him. He's a married man."],
    ["B: {O} told me she is in the shape of her life.", "R: She is, Barry. It's just not a shape I recognise."],
    ["B: {O} is glaring across the lane.", "R: She's not glaring. She's waiting for her eyes to join in."],
    ["B: I'm told {O} has had a very light lunch.", "R: I saw it. It was light because somebody else was paying."]]
};

/* ── 5 · Our girl ── by the look the player picked … */
export var US_LOOK = {
  "player-floral": [
    ["B: {P} has flowers painted all over her helmet.", "R: Saves the family bringing any."]],
  "player": [
    ["B: {P} is riding in a cooking pot, as ever.", "R: There's a stew somewhere with no lid on, wondering what it did."]],
  "player-night": [
    ["B: {P} has come out in her nightcap.", "R: At our age you dress for the second half of the day at lunch."]],
  "player-kitchen": [
    ["B: {P} has her colander on, and the yellow shawl.", "R: She fights like she cooks. Nobody's ever asked for seconds."]],
  "player-sunday": [
    ["B: {P} is in her purple Sunday hat, with the feather.", "R: She's dressed for church. Somebody's getting buried, then."]],
  "player-sport": [
    ["B: {P} is in the red tracksuit and the blue bobble hat.", "R: She looks like a nan who's been told she's got six months and joined a gym."]],
  "player-tweed": [
    ["B: {P} is immaculate, in tweed and a silk scarf.", "R: Tin helmet on top. She looks like she's come to shoot the wedding."]]
};

/* … by what she carries … */
export var US_GEAR = {
  needle: [["B: {P} has picked the knitting needle today.", "R: Knit one, purl one, call an ambulance."]],
  oak: [["B: {P} has the oak lance.", "R: Solid oak. Her grandad carved it. He was meant to be fixing the roof."]],
  bamboo: [["B: {P} is using the bamboo lance.", "R: There's a panda in the car park with a solicitor."]],
  baguette: [["B: {P} is holding a loaf of bread.", "R: If she loses, at least there's lunch."]],
  foam: [["B: {P} has gone for the memory-foam saddle.", "R: It remembers every backside it's met. Imagine the memoirs."]],
  racing: [["B: {P} has fitted a racing saddle.", "R: There's a cup holder on it. There's a cup in it. It's not empty, Barry."]],
  rocking: [["B: {P} has strapped a rocking chair to her rooster.", "R: That's my retirement plan. She's stolen my retirement plan."]],
  skates: [["B: {P} has put her rooster on wheels.", "R: He's not looked at her since. You can see it's over between them."]]
};

/* … and by how her week and her career stand. */
export var US = {
  road: [
    ["B: {P} has earned her place today.", "R: She put out {L} in the last round. Poor woman's still in the car park, doing circles."],
    ["B: {P} sent somebody home in the last round.", "R: That was {L}. She left without her slippers."],
    ["B: {P} comes in on a winning run.", "R: Tell that to {L}. They've given her a blanket and a quiet room."],
    ["B: {P} is through, and one rider is not.", "R: I saw {L} at breakfast. She was buttering her hand."]],
  easyroad: [
    ["B: {P} did not drop a single set last time.", "R: She didn't drop anything. At her age, that's the headline."],
    ["B: {P} won in straight sets the other day.", "R: I missed it. I went to the toilet, and that's a whole afternoon."]],
  hardroad: [
    ["B: {P} needed every last set to win her last match.", "R: I needed every last tablet."],
    ["B: {P} only just survived the last round.", "R: Only just surviving's still surviving. I've got it on a cushion."]],
  number1: [
    ["B: {P} is the best in the world.", "R: She nodded at me in the corridor once. I've not washed the corridor."],
    ["B: They're all chasing {P} now.", "R: It's a slow chase. Bring a book."]],
  underdog: [
    ["B: Nobody gives {P} much of a chance.", "R: Nobody gave me past Christmas, and I've had three puddings since."],
    ["B: On paper, {P} loses this one.", "R: On paper I'm a widower. She rang this morning."],
    ["B: The bookmakers have written off {P}.", "R: They wrote me off in ninety-seven. I still get the wreath out at parties."]],
  favourite: [
    ["B: {P} is the favourite today.", "R: Never trust a favourite. I was the favourite son. They still moved without telling me."],
    ["B: Everybody expects {P} to win.", "R: Everybody expected me to die. You mustn't listen to everybody."]],
  rookie: [
    ["B: {P} is still new to all this.", "R: She says good morning to people. It'll wear off."],
    ["B: {P} is in the early days of her career.", "R: At seventy-odd. That's optimism, that. Or paperwork."]],
  veteran: [
    ["B: {P} has given this sport her best years.", "R: And the years after. And a few she borrowed."],
    ["B: {P} has been doing this a long time now.", "R: Her first rooster's a great-grandfather. And a casserole."]],
  untitled: [
    ["B: {P} is still chasing her first title.", "R: I'm still chasing my first wife. She's quick."],
    ["B: {P} has never lifted a trophy.", "R: She should practise with something light. I started on a teapot."]],
  titled: [
    ["B: {P} has plenty of trophies at home.", "R: She's run out of mantelpiece. She's had to move her husband. He's on the landing now."],
    ["B: {P} knows how to win a tournament.", "R: She should. She's got more cups than the canteen. And hers get washed."]],
  slamwinner: [
    ["B: {P} is a Grand Slam champion, let us not forget.", "R: I had forgotten. But I'd forgotten her name and all, so don't take it to heart."]],
  tired: [
    ["B: {P} looks tired, poor thing.", "R: She's had a long week. I've had a long century."],
    ["B: There are bags under the eyes of {P}.", "R: Those aren't bags. That's luggage. She's planning a trip."]],
  hurt: [
    ["B: {P} is carrying an injury.", "R: At her age it's not an injury, Barry. It's a collection."],
    ["B: {P} has some strapping on today.", "R: Take that off and I wouldn't like to say which bits stay."]],
  loved: [
    ["B: They adore {P} here.", "R: A fella in row C's just proposed. She said she'd let him know after lunch. He might not have till after lunch."],
    ["B: Listen to them cheer for {P}.", "R: I had a fan once. She moved. She said it was me or the postcode."]],
  strong_r: [["B: The reflexes on {P} are remarkable.", "R: She slapped a wasp off my head last week. There was no wasp."]],
  strong_p: [["B: {P} has such a steady ride.", "R: I've been less steady on a commode."]],
  strong_f: [["B: {P} has a very good eye.", "R: Just the one. But it's a cracker."]],
  strong_s: [["B: {P} can go all day.", "R: I go all night, Barry. Every forty minutes."]],
  strong_g: [["B: {P} simply does not know when she's beaten.", "R: Nobody's told her. Her hearing aid's off."]],
  rooster: [
    ["B: {P} is mounted and ready.", "R: On {PR}. I asked what he'd fetch by the pound. She hit me."],
    ["B: {P} is whispering to her rooster.", "R: {PR}'s not listening. He's seen a chip."]],
  any: [
    ["B: {P} is putting on her gloves.", "R: Both on the same hand. Nobody tell her."],
    ["B: {P} is waving to the crowd.", "R: That's not a wave, Barry. That's cramp."],
    ["B: {P} touched her toes in the warm-up.", "R: Somebody had to pass them to her, but fair play."],
    ["B: I knocked on the door of {P} this morning, to wish her luck.", "R: What did she say?", "B: She said, how did you get into my kitchen."],
    ["B: {P} has had a last word from her coach.", "R: The word was parking. He's been clamped."],
    ["B: {P} says she slept like a baby.", "R: Up every two hours, crying, and soaked. Me and all."],
    ["B: {P} looks very calm.", "R: She is calm. Somebody check. No, there we go, she blinked."],
    ["B: {P} has written something on her glove.", "R: It's her name. And who to ring."]]
};

/* ── 6 · Two old men on live television ── one-off incidents; none depends on the match */
export var BOOTH = [
  ["R: Barry, there's somebody breathing in my headphones.", "B: That's you, Reggie.", "R~: Oh, good. I wasn't sure."],
  ["B: Pam is in my ear. She says we have thirty seconds.", "R: Till what?", "B: She didn't say.", "R: My doctor does that."],
  ["R: That's my phone. It's the undertaker, confirming Thursday.", "B: For whom?", "R~: He's keeping it flexible."],
  ["B: I have read my own obituary.", "R: Any good?", "B~: Four stars."],
  ["R: The doctor gave me six months.", "B: I'm so sorry.", "R: That was in eighty-nine. I've kept the receipt."],
  ["B: I'm told our combined age is one hundred and seventy-one.", "R: And our combined knees is one."],
  ["B: Kevin has brought the tea. He's our work-experience lad.", "R: He's sixty-eight, Barry.", "B: He has his whole retirement ahead of him."],
  ["R: I've done my will.", "B: Who gets the medal?", "R: Nobody. It's going down with me. They can dig."],
  ["B: Can you smell burning?", "R: It's the lamp. Or it's a stroke. Give it a minute."],
  ["R: I can't feel my left leg.", "B: That's my leg, Reggie.", "R~: I thought it was in good nick."],
  ["B: A viewer writes, are the commentators still alive?", "R: Tell her to try again on Friday."],
  ["R: Every time I sneeze, my pacemaker opens the garage.", "B: Yours?", "R: Next door's. He's lost two cars."],
  ["B: My wife listens to every single broadcast.", "R: Your wife's been gone nine years.", "B: And not one complaint since."],
  ["B: We are asked to say that this programme suits all ages.", "R: Which age are we, then?", "B: The last one."],
  ["R: I went to a lovely funeral on Monday.", "B: Whose was it?", "R~: I never asked. I was only in for the ham."],
  ["B: They want to replace us with a computer.", "R: Could a computer do this?", "B: Do what?", "R: I've forgotten."],
  ["B: This broadcast is sponsored by Joint Gold.", "R: I've taken it for a year. The knees are the same, but I can hear colours."],
  ["B: We thank Inconti-Guard, proud partners of this booth.", "R~: Very proud. We won't be standing up."],
  ["R: I joined that Widow-Finder.", "B: Did it find you one?", "R: It found my wife. She's been telling people."],
  ["B: My great-grandson asked me what I do for a living.", "R: What did you say?", "B: I said, define living."],
  ["B: The lights have gone out!", "R: Open your eyes, Barry.", "B~: Ah. Much better."],
  ["R: I've bought my plot. It's got a sea view.", "B: You'll be lying down.", "R~: I'll be lying down in a nice area."],
  ["B: I was knighted, you know.", "R: For services to sitting down."],
  ["R: I had my own teeth till I was forty.", "B: What happened?", "R~: He asked for them back."],
  ["B: The stairs to this booth very nearly finished me today.", "R: There's a chalk line on the wall. You were three steps off your record."],
  ["B: My memory is as good as it ever was.", "R: What did you have for breakfast?", "B: Where?"],
  ["R: There's a fella in row D who's not moved.", "B: He's concentrating.", "R: Since yesterday, Barry."],
  ["B: If you have only just joined us, so has Reggie.", "R: I was resting my eyes. And my breathing."],
  ["B: Pam has asked us not to mention death today.", "R: What else is there?", "B: The match, Reggie.", "R: I'll keep it short, then."],
  ["R: There's a raffle in the canteen on which of us goes first.", "B: That's monstrous. Who's the favourite?", "R~: You. I've got a fiver on it."],
  ["B: I had a young lady offer me her seat on the bus today.", "R: That's nice.", "B: She was ninety-one."],
  ["R: What's that beeping?", "B: Is it you or is it me?", "R: If it stops, Barry, it was you."],
  ["B: I did my morning exercises today.", "R: What did you do?", "B: I got up. Then I did the other leg."],
  ["R: My grandson's put me on the internet.", "B: What for?", "R~: He wants forty pounds. Buyer collects."]
];

/* ── 7 · The story of the week ── one per tournament: an episode in each pre-match broadcast, and `end` in the last
   post-match one, win or lose. A run can stop after any episode, so `end` must follow from every one of them. */
export var SAGAS = [
  { id: "gerald", eps: [
    ["R: What's in that vase on the desk, Barry?", "B: That's not a vase. That's Gerald. He had this job before you.", "R: I've been keeping my biscuits in Gerald."],
    ["B: Gerald's urn is back on the desk. Somebody has washed him.", "R: It was Kevin. He thought it was gravy powder.", "B: Where is the gravy, Kevin?"],
    ["R: Gerald's looking well today.", "B: He's mostly biscuit now, Reggie.", "R~: He was mostly biscuit when he was alive."]],
    end: ["B: One last word about Gerald, our late colleague in the urn.", "R: I sneezed, Barry. I'm sorry. I think some of him's gone home."] },
  { id: "obituary", eps: [
    ["B: The local paper has printed that I'm dead.", "R: You're sat there.", "B: I rang to complain. They said they don't take calls from the deceased."],
    ["B: The paper still insists that I'm dead.", "R: You've had flowers. And a ham.", "B: I am keeping the ham."],
    ["B: They held my funeral yesterday. I sat at the back.", "R: I said a few words. I'd have said more, but you kept looking at me."]],
    end: ["B: The paper has at last corrected the news of my death.", "R: What have they put?", "B: Sir Barry is not dead yet. They've underlined yet."] },
  { id: "maureen", eps: [
    ["R: I've got a date tonight. Maureen. Eighty-six, own teeth, and she's got a stairlift.", "B: Where are you taking her?", "R~: Up."],
    ["B: How was your evening with Maureen?", "R: We rode the stairlift, had soup and shouted at the news.", "B: How passionate."],
    ["B: Is it getting serious with Maureen?", "R: I'm in her phone, under emergencies.", "B: To be called?", "R~: To be avoided."]],
    end: ["B: And how is Maureen, Reggie?", "R: She's left me for a fella with a downstairs bathroom. You can't compete with that."] },
  { id: "hip", eps: [
    ["R: I've got money on this tournament. I bet my hip.", "B: Your hip is titanium.", "R~: That's the only reason they took the bet."],
    ["B: Is your hip still riding on this tournament?", "R: A man came round to look at it. He'd brought a magnet."],
    ["B: You're sitting very low today, Reggie.", "R: I bet my hip, and he's taken a deposit."]],
    end: ["B: That bet, Reggie. Do you still have your hip?", "R: I won! I've got two now.", "B: Wonderful.", "R: They're both lefts."] },
  { id: "cat", eps: [
    ["B: Reggie, have you taken my tablets?", "R: I've taken somebody's. I feel marvellous.", "B: Those were the cat's."],
    ["B: Any side effects from the cat's tablets?", "R: None at all. I've caught a mouse, but I was due one."],
    ["B: Viewers may be wondering why Reggie is on the filing cabinet.", "R~: It's them cat tablets. It's warm up here. Don't touch my belly."]],
    end: ["B: The vet has now seen Reggie, about the cat's tablets.", "R: He says I've got the heart of a four-year-old.", "B: A four-year-old what?", "R~: He told me not to ask."] },
  { id: "pension", eps: [
    ["B: A man from the pensions office wants proof that we're alive.", "R: What did you tell him?", "B: I said I'd need notice."],
    ["B: The pensions man has taken my pulse.", "R: He found it the second time. You could see he was disappointed."],
    ["R: That pensions fella's still sat in the corner with his form.", "B: What is he waiting for?", "R~: He says there's no hurry."]],
    end: ["B: The man from the pensions office has passed us both.", "R: I'm officially alive until March.", "B: And then?", "R: Then there's another form."] },
  { id: "teeth", eps: [
    ["R: I've lost my bottom teeth, Barry.", "B: When did you last have them?", "R~: In a bun."],
    ["B: Any sign of your missing teeth?", "R: Somebody handed some in. They're not mine, but they're a better fit."],
    ["B: Those aren't your teeth, Reggie. They're the umpire's.", "R: That's why she's been so quiet all week."]],
    end: ["B: I can report that Reggie's missing teeth have been found.", "R: They were in the trophy.", "B: Nobody tell the engraver."] },
  { id: "lift", eps: [
    ["B: The lift has broken down, with Kevin inside it.", "R: Has he got the tea?", "B: He has.", "R: Then it's serious."],
    ["B: Kevin is still stuck in the lift.", "R: I've been sliding him biscuits under the door. Just the flat ones."],
    ["B: Kevin has now been in that lift for days.", "R: He's asked for a pillow and a solicitor."]],
    end: ["B: Good news. Kevin is finally out of the lift.", "R: He came out, had a look at the pair of us, and got back in."] },
  { id: "newman", eps: [
    ["B: There's a young man outside who wants my job.", "R: How young?", "B: Seventy.", "R: They're replacing us with children."],
    ["B: The young man who wants my job is measuring my chair.", "R: He measured me and all. I don't think he's from the telly."],
    ["R: I had a word with that lad who wants your job.", "B: What did you do?", "R~: I showed him the stairs. All of them."]],
    end: ["B: The young man no longer wants my job.", "R: Did he say why?", "B: He'd like to live. I respect that."] },
  { id: "coffin", eps: [
    ["R: I've bought my coffin. Half price.", "B: Why half price?", "R~: It's a return."],
    ["B: Where does one keep a coffin, Reggie?", "R: In the lounge. I've put a cloth on it and a lamp. It seats six."],
    ["R: I had a nap in my coffin last night.", "B: Was it comfortable?", "R: Very. Then my daughter came in. She's still not right."]],
    end: ["B: Do you still have that coffin, Reggie?", "R: Sold it. A lady in the crowd made me an offer.", "B: For her husband?", "R~: She says he doesn't know yet."] },
  { id: "scooter", eps: [
    ["R: My hearing aid's picking up the police. They want a stolen mobility scooter.", "B: How did you get here today, Reggie?", "R~: Never mind that."],
    ["B: What is your hearing aid getting from the police today?", "R: Suspect is elderly, bald, with a big moustache.", "B: Good heavens. It could be anyone."],
    ["R: The police chased me on the way in this morning.", "B: On a mobility scooter?", "R: Nine miles an hour. One of them stopped for a sandwich and still caught me."]],
    end: ["B: There are two constables here, about a mobility scooter.", "R: Tell them I'm dead.", "B: They've brought the form for that."] },
  { id: "parrot", eps: [
    ["B: I've brought my late wife's parrot to work.", "R: Does it talk?", "B: Only in her voice.", "R: What does it say?", "B: Sit up straight."],
    ["B: My late wife's parrot spoke again last night.", "R: What did she say?", "B: She knows about the biscuits."],
    ["R: Your wife's parrot says I've put weight on.", "B~: She always was fond of you, Reggie."]],
    end: ["B: My late wife's parrot has flown away.", "R: Any last words?", "B: Don't wait up."] }
];

/* ── 8 · The verdict ── how it was won or lost, whatever the round */
export var VERDICT = {
  winSweep: [
    ["B: {P} wins it without losing a set.", "R: It was over before my tea went cold. And I like it cold."],
    ["B: Straight sets for {P}.", "R: That wasn't a match, Barry. That was a repossession."],
    ["B: {P} wins, and it was brutal.", "R: I've seen kinder things done to a turkey."],
    ["R: Is that it?", "B: That's it. {P} wins.", "R~: I'd only just got my glasses clean."]],
  winFought: [
    ["B: {P} has done it.", "R: She made hard work of it. I was hoping to see my grandchildren grow up."],
    ["B: A fine win for {P}.", "R: By the end they were both breathing through their ears."],
    ["B: {P} comes through, and she had to work for it.", "R: Work's healthy. It killed my father, but it's healthy."],
    ["B: Victory for {P}!", "R: I never doubted her.", "B: You wrote her off in the second set.", "R~: I write everybody off. It saves time later."]],
  winDecider: [
    ["B: {P} takes the very last set!", "R: I held my breath, Barry. I saw my uncle. He said, not yet."],
    ["B: {P} wins it in the deciding set.", "R: That's put ten years on me. I didn't have ten years."],
    ["B: {P} has won the last set, and the crowd is on its feet!", "R: Three of them can't get back down."]],
  winComeback: [
    ["B: {P} was losing, and she came all the way back.", "R: So did my cousin. Halfway through the service."],
    ["B: What a recovery by {P}.", "R: Best I've seen outside intensive care."],
    ["B: {P} was as good as buried.", "R: We'd done the hymns, Barry. We were on the sandwiches."]],
  winUpset: [
    ["B: {P} has done the impossible!", "R: I'd already written the other one's name on the card. In pen."],
    ["B: An enormous shock. {P} wins!", "R: Somewhere, a bookmaker's just sat down on the stairs."],
    ["B: Nobody at all picked {P}.", "R: I did.", "B: You did not.", "R~: I'm eighty-four. Prove it."]],
  winGold: [
    ["B: {P} rode a whole set of pure gold. Three out of three.", "R: I can't hit three out of three, Barry, and I practise every morning. In the bathroom."],
    ["B: Not one strike wasted in that golden set from {P}.", "R: The rooster looked round to see who it was."]],
  lossSweep: [
    ["B: {O} wins, and it was never close.", "R: I've been to cheerier cremations."],
    ["B: {P} loses in straight sets.", "R: Look away, Barry. Leave her some dignity.", "B: It's over there, by the fence."],
    ["B: {O} was merciless.", "R: Somebody put a blanket over that scoreboard."]],
  lossFought: [
    ["B: It goes to {O}.", "R: Our girl went down like my old boiler. Loud, brave, and with a bit of a smell."],
    ["B: {P} is beaten.", "R: Beaten, not broken. Well, one thing's broken. The physio's got it in a bag."],
    ["B: Defeat for {P}.", "R: You win some, you lose some, and then there's a small buffet."],
    ["B: {O} wins it in the end.", "R: It's always the end that gets you, Barry."]],
  lossDecider: [
    ["B: {P} loses it in the final set. That is cruel.", "R: One set. I've lost more than that down the back of the settee."],
    ["B: {O} takes the last set. How will our girl get over it?", "R: At her age? She'll have forgotten by Thursday."],
    ["B: {P} is beaten by a whisker.", "R: Whose?", "B: Not now, Reggie."]],
  lossCollapse: [
    ["B: {P} was in front, and it slipped away.", "R: I know the feeling. It's every bath night."],
    ["B: {P} was winning this match.", "R: And I was good-looking. It doesn't last, Barry."]],
  lossUpset: [
    ["B: {O} has pulled off a tremendous shock.", "R: Nobody backed her. Her own family had the other one."],
    ["B: {P} is beaten, and nobody saw it coming.", "R: I didn't see it at all. I was facing the wrong way."]]
};

/* ── 9 · What it means ── by stage, so a semi-final won never sounds like a quarter-final won */
export var MEANS_WIN = {
  early: [
    ["B: On she goes to the next round.", "R: One more night in a hotel with a bath rail. She's living the dream."],
    ["B: She stays in the tournament.", "R: Good. When we finish early my daughter thinks I've died."]],
  r16: [
    ["B: She is in the quarter-finals.", "R: The last eight. They'll have to learn how to spell her now."],
    ["B: A quarter-final is next.", "R: You get a better pillow for the quarters. So I'm told."]],
  qf: [
    ["B: She is in the semi-finals!", "R: Last four! I'd jump up, but you've seen the insurance."],
    ["B: A semi-final awaits.", "R: She should ring home. Make sure they've not let her room."],
    ["B: The last four. Her phone will be ringing.", "R: Family she's not heard from in years, wanting to know what she's worth."]],
  sf: [
    ["B: She is in the final, Reggie. The final!", "R: I've gone all wet round the eyes.", "B: They do that anyway.", "R: Not this fast."],
    ["B: One more win, and there is a trophy.", "R: Tell her to get some sleep. Not too deep, mind."],
    ["B: Into the final she goes.", "R: I'll need the good suit. The one with the instructions pinned to it."]],
  f: [
    ["B: She is the champion!", "R: Get it engraved quick. None of us is buying green bananas."],
    ["B: The trophy is hers!", "R: That's a lovely cup. It'll take both sets of teeth."],
    ["B: Champion! Listen to that noise.", "R: That's the crowd trying to stand up. It's mostly knees."],
    ["B: And she lifts the trophy!", "R: Bend your knees, love! Too late. She'll be stuck like that till Monday."]],
  slamf: [
    ["B: She has won a Grand Slam! Her name goes on the wall for ever.", "R: That's longer than the wall's got. Have you seen the damp?"],
    ["B: A Grand Slam champion. I have no words.", "R~: He's got no words. Forty years I've waited for that."],
    ["B: A Grand Slam title. Nobody can ever take it away from her.", "R: Her kids'll try. Lock the cabinet."]],
  group: [
    ["B: A win in the group. The sums look kinder now.", "R: I did the sums. She owes the gas board eleven pounds."],
    ["B: A valuable win in the group.", "R: And nobody goes home. We all just sit here, getting older."]],
  wsf: [
    ["B: She is in the World Final!", "R: The World Final, and I've lived to see it. That's two miracles."],
    ["B: She will ride for the world title.", "R: I'll cancel Thursday, then. I had a thing. It was only my heart."]],
  wf: [
    ["B: She is the champion of the world!", "R: The whole world, Barry. Even the bits I'm not allowed back into."],
    ["B: World champion! I may weep.", "R: Come here, you daft old man. Mind the tubes."]]
};
export var MEANS_LOSS = {
  early: [
    ["B: Home she goes, early in the week.", "R: Her own bed. There's women on this tour who'd throw a match for that."],
    ["B: That is the end of her tournament.", "R: Home, feet up, blame the chicken. That's what I did."]],
  r16: [
    ["B: Out in the last sixteen.", "R: Respectable. They'll put that on my headstone. With a question mark."],
    ["B: No quarter-final this time.", "R: She's asked for her rooster and a quiet corner. He's asked for a different corner."]],
  qf: [
    ["B: Out in the quarter-finals.", "R: Last eight. You get a certificate and a lift to the station."],
    ["B: There will be no semi-final.", "R: She'll say she's fine. Then she'll say it to the chicken, all night."]],
  sf: [
    ["B: One match short of the final.", "R: Worst place to lose, Barry. Near enough to see the cake."],
    ["B: Beaten in the semi-final.", "R: I lost a semi in fifty-nine. I'm over it. I've only mentioned it twice today."],
    ["B: So near to the final.", "R: Give her a minute, and a brandy. And while you're up, give me one."]],
  f: [
    ["B: So she is the runner-up. A silver medal.", "R: You can't even melt them down. I've tried."],
    ["B: She has lost the final, and yet she applauds. What class.", "R: She's not applauding, Barry. There's a fly."],
    ["B: Second place in the final.", "R: There's no shame in second. There's no parade, either."]],
  slamf: [
    ["B: Runner-up in a Grand Slam. Most never get so close.", "R: Most of them will sleep tonight."],
    ["B: So very near to a Grand Slam.", "R: I came this close in sixty-four. I showed so many people with my fingers, I got arthritis."]],
  group: [
    ["B: It's the group stage, so all is not lost.", "R: Beaten, but not out. I've got that on a mug."],
    ["B: There may still be another chance in the group.", "R: That's what I said to both my wives."]],
  wsf: [
    ["B: Her year ends one match from the World Final.", "R: A whole year, Barry. They don't give us that many."]],
  wf: [
    ["B: Second in the entire world.", "R: She beat nine hundred and ninety-eight of them, and she'll only ever remember the one."]]
};

/* ── 10 · Loose ends after the match ── */
export var AFTER = {
  win: [
    ["B: {O} is shaking hands with the umpire.", "R: That's the umpire's coat. Leave her be, she's had a long day."],
    ["B: {O} leaves the lanes with her head held high.", "R: That's the neck brace."],
    ["B: {O} is already on the bus.", "R: It's not her bus. She'll be in Cardiff by morning."]],
  loss: [
    ["B: {O} is blowing kisses to the crowd.", "R: One fella blew one back. They've had to take him outside."],
    ["B: {O} is taking a lap of honour.", "R: At that speed she'll bump into next year's."],
    ["B: {O} has kissed her rooster.", "R: He's wiped it off. Did you see that? He's wiped it off."]],
  any: [
    ["B: They are helping the crowd to the exits.", "R: They've started with row A. They'll be done by Easter."],
    ["R: Is there a buffet?", "B: There's always a buffet, Reggie.", "R~: That's all I want from the afterlife."],
    ["B: What a day. I feel quite young again.", "R: Give it a minute. It passes."],
    ["R: I shouted that loud, something's come loose.", "B: What was it?", "R: I'll know when I stand up."],
    ["B: The match report must be in by six.", "R: Just put, they came, they rode, somebody lost a shoe."],
    ["B: I found that very moving.", "R: You find the stairlift very moving."],
    ["B: Did you enjoy the match, Reggie?", "R: Which one? I've been watching the microwave."]]
};
export var POST_OUT = {
  /* she rides again in this event */
  on: [
    ["B: From the Knitting Club booth, good evening.", "R: If I'm here tomorrow, I'll see you tomorrow."],
    ["B: That is all from us.", "R: For today, Barry. Say for today. It sounds final otherwise."],
    ["R: Help me up, Barry.", "B: I was rather hoping you would help me.", "R: Kevin!"],
    ["B: We shall be back for the next one.", "R: Speak for yourself. I don't even buy long-life milk."],
    ["B: Good night, and do check on your neighbours.", "R: Knock first. If nobody answers, try the telly."]],
  /* her event is over: the press is next */
  over: [
    ["B: The press will see her now.", "R: They're worse than the lances, that lot."],
    ["B: And that concludes {T}.", "R: Another one we've outlived."],
    ["B: Interviews are next.", "R: I'm off for a lie-down, before somebody does it for me."],
    ["B: Until the next tournament, if there is one.", "R: There's always a next one. It's who's sat here, that's the question."],
    ["B: They are turning off the lights. I shall miss this place.", "R: I'll miss the lavatory. It had a handle."]],
  /* the last night of the season */
  year: [
    ["B: That was the season. Thank you for spending it with us.", "R: At our age that's not small talk, Barry. That's a whole year. Good night, love."],
    ["B: And so another season ends.", "R: Same time next year?", "B: If spared, Reggie.", "R~: If spared."]]
};

/* ── The news strip under the picture ── read, never spoken, so it costs nothing */
export var TICKER = [
  "LOST: one set of lower dentures, stand C. Finder please do not try them on",
  "The owner of a brown mobility scooter: your lights are on and your cat is driving",
  "Tonight's bingo is postponed. Doreen has eaten the 7",
  "Correction: Mr Arthur Higgs is not dead. He was in the bath. We apologise to his wife, who had made plans",
  "Weather: a warm front moving in from row F. Staff have been informed",
  "Rooster of the week: Colin. Colin is also dish of the week",
  "The canteen regrets the soup",
  "A hip has been handed in at the information desk. Titanium, left, one careful owner",
  "Found: a husband, grey, answers to 'you'. Will be sold if not collected by Friday",
  "The minute's silence will now be held at 4 o'clock, as nobody heard it the first time",
  "Medical tent: average wait two hours. Average age of those waiting: rising",
  "Tomorrow: knitting for the bereaved. Beginners welcome, no crying on the wool",
  "The ambulance in bay 3 is not a taxi. Mrs Pickles, this is the last time",
  "Poll: should riders retire at 95? Yes 12%. No 31%. What was the question 57%",
  "Hearing-aid batteries are on sale at the kiosk. HEARING-AID BATTERIES. AT THE KIOSK",
  "Yesterday's oldest spectator award goes to Mr Tibbs, collected on his behalf",
  "Will whoever is dating three of the umpires please come to the office. All three are here",
  "Lance inspection moved to the kitchen. Kitchen inspection moved to the hospital",
  "The 3.15 coach to the cemetery is a sightseeing tour. We cannot stress this enough",
  "Raffle: first prize, a ham. Second prize, visiting the ham",
  "Stand B is reminded that the defibrillator is not a phone charger",
  "Life insurance desk closed due to laughter"
];
