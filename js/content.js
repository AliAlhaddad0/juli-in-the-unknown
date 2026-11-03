// ALL the words in the game live here, so they're easy to edit.
// Each dialogue entry is a list of [speaker, text] pages. Speakers pick the voice blip + name tag.

export const TITLE = 'Juli in the Unknown';
export const SUBTITLE = 'a very small adventure';

export const NAMES = {
  narrator: '', julie: 'Juli', wirt: 'Wirt', wilbert: 'Wilbert', woodsman: 'The Woodsman', beatrice: 'Beatrice',
  chiikawa: 'Chiikawa', hachiware: 'Hachiware', usagi: 'Usagi', clip: 'Butterfly Clip', pumpkin: 'Pumpkin',
  effie: 'Effie Pumpkin', gossip: 'Gossip Pumpkin', granny: 'Granny Pumpkin', ticktock: '???', fred: 'Fred',
  owl: 'Duo', zoop: 'Alien Cat', peeta: 'A Suspicious Bush', snoopy: 'Snoopy', joshy: 'Joshy', beast: 'The Beast',
  sign: '', mockingjay: 'Mockingjay', chorus: 'Butterfly Clip & Joshy',
};

// which voice blip each speaker uses (recordings in assets/voice/<voice>/ replace the synth)
export const VOICE = { chorus: 'clip' };

export const INTRO = [
  ['narrator', 'Somewhere in the woods, on a cold autumn night, a girl named Juli got a little bit lost...'],
  ['narrator', '...with a teapot on her head, a frog named Wilbert on her back, and a nervous boy named Wirt close behind.'],
  ['narrator', 'Some things that are lost are only waiting to be found.'],
];

export const D = {
  wakeUp: [
    ['wirt', 'Juli! Okay. Good. You\'re here. I was NOT panicking. I was... surveying.'],
    ['wirt', 'I think we\'re in the Unknown. There\'s a man with a lantern over there. He looks... normal. Ish.'],
  ],
  needQuest: [['wirt', 'Maybe we should talk to the lantern guy before we wander off into the scary woods? Just a thought.']],

  woodsman: [
    ['woodsman', 'Lost travelers. The Unknown gets a lot of those this time of year.'],
    ['woodsman', 'You there, with the teapot. I have a task for you.'],
    ['woodsman', 'This journal must be delivered to someone beyond the Garden Wall.'],
    ['julie', 'Who\'s it for?'],
    ['woodsman', 'The name has smudged. Rain, or time, or something worse.'],
    ['woodsman', 'Its cover is bare. The stickers that belong on it have scattered across the Unknown.'],
    ['woodsman', 'Gather them. You\'ll need them, before the end.'],
  ],
  woodsmanAfter: [['woodsman', 'Keep the journal close. And mind the dark beyond the Wall.']],

  beatrice: [
    ['beatrice', 'Ugh. Another lost kid. And she brought a FROG. And a boy in a pointy hat.'],
    ['beatrice', 'Fine. Listen up, teapot. Arrow keys to walk. SPACE to talk or pick stuff up. X to go back.'],
    ['beatrice', 'The I key opens your scrapbook. F lets you talk to the frog, for whatever that\'s worth. M turns the music off.'],
    ['beatrice', 'Find the stickers, get to the Garden Wall, and stop being lost. Simple.'],
    ['beatrice', 'Oh, and stay out of the tall grass. Things live in there. Angry things.'],
    ['beatrice', 'Here. I found this in a bush. It\'s a camera, I think. Press C to look through it, SPACE to snap.'],
    ['beatrice', 'And since you\'re wandering around anyway, take some pictures for me. I have my reasons.'],
    ['beatrice', 'Now get out of here, you little lobster.'],
  ],
  beatriceAfter: [['beatrice', 'Still here? The stickers aren\'t going to collect themselves, teapot.']],
  beatriceList: [['beatrice', 'Check your scrapbook for my photo list. Don\'t come back until it\'s done. Or do. Whatever.']],
  beatriceDone: [
    ['beatrice', 'You actually got all of them? Let me see.'],
    ['beatrice', '...Hm. The framing\'s off on this one. And you blinked in that one. You can\'t blink, you\'re holding the camera.'],
    ['beatrice', 'Fine. They\'re good. Don\'t make it weird. Take this.'],
  ],
  beatriceAfterAll: [['beatrice', 'I put your pictures on my wall. Ironically. Mostly.']],
  photoListDone: 'Photo list complete! Go show Beatrice.',

  chiikawa: [
    ['chiikawa', '...!'],
    ['chiikawa', '(Chiikawa is too nervous to talk, but holds out a sticker with both tiny hands.)'],
  ],
  chiikawaAfter: [['chiikawa', '(Chiikawa waves. Then hides behind Hachiware.)']],
  hachiware: [
    ['hachiware', 'Oh! Hi! You\'re on a big adventure, huh? That\'s so cool.'],
    ['hachiware', 'I know work\'s been hard these past few weeks.'],
    ['hachiware', 'You can totally do it. We believe in you!'],
  ],
  usagi: [['usagi', 'YAHA!'], ['usagi', 'URA! URAAA!'], ['usagi', 'PURURURURU...!']],

  peeta: [
    ['julie', '...What are you doing?'],
    ['peeta', 'Shh! I\'m blending in.'],
    ['peeta', 'I\'ve been a bush for three days. Nobody suspects a thing.'],
    ['peeta', 'Here. Bushes don\'t need rocks. Don\'t tell anyone I was here.'],
  ],
  peetaAfter: [['peeta', '(The bush is very still. Suspiciously still.)']],

  mockingjayFirst: [
    ['narrator', '(A little black bird whistles four notes.)'],
    ['beatrice', 'Oh, great, a mockingjay. Show-off. Whistle back if you want, I\'m not doing it.'],
  ],
  mockingjayAsk: 'Whistle back?',
  mockingjayTry: [['narrator', '(Juli puckers up and tries to whistle the four notes back...)']],
  mockingjayYes: [
    ['narrator', '(Only air comes out. Pfff. Fffff. Pfffhhh.)'],
    ['narrator', '(The mockingjay tilts its head. It looks at Juli for a long moment. It looks... sorry for her.)'],
    ['narrator', '(It drops something shiny at her feet anyway. A pity gift.)'],
    ['beatrice', 'Wow. The BIRD felt bad for you. That\'s a new low, teapot.'],
  ],
  mockingjayAfter: [['narrator', '(The mockingjay is humming to itself.)']],

  snoopy: [['snoopy', 'Z z z . . .'], ['snoopy', 'z z Z Z z . . .'], ['snoopy', 'Z z . . . z z . . .'], ['snoopy', 'z . . . Z Z Z . . .']],
  snoopyWake: [['snoopy', 'Z z z . . . z . . . !']],
  snoopyOw: [['julie', 'OW!'], ['narrator', '(Snoopy climbs back onto his roof and goes right back to sleep. Was that... a gift?)']],
  snoopyAfter: [['snoopy', 'Z z z . . . (He looks very pleased with himself, even asleep.)']],
  zoop: [
    ['zoop', 'Zip zip. Ziggy zoop.'],
    ['zoop', 'Zoopy zoop zip, ziggy zip zoop? Zip.'],
    ['zoop', 'ZIGGY ZOOP.'],
  ],

  // ---- Duo ambushes you in the tall grass (a little quiz battle) ----
  owlAppear: 'A wild DUO appeared!',
  owlIntro: [
    ['owl', 'Juli. Juli, Juli, Juli.'],
    ['owl', 'You thought you could just stroll through MY grass? Without doing your Arabic lesson?'],
    ['owl', 'Three days. It\'s been three days. I counted. I always count.'],
    ['owl', 'Let\'s do a little lesson. For your own good. :)'],
  ],
  owlQuiz: [
    { q: 'Duo used POP QUIZ!  What does  كس امك  (kus ummuk) mean?', a: ['"Good morning!"', '"Your mother\'s—" (you know)', '"I love hummus"', '"Bless you"'], right: 1,
      yes: [['owl', 'Correct. ...Courtesy of Saif, I assume. Saif should not be teaching you words.']] },
    { q: 'Duo used ANOTHER QUIZ!  What does  حبيبي  (habibi) mean?', a: ['"My love"', '"My lobster"', '"Taxi!"', '"Hurry up"'], right: 0,
      yes: [['owl', 'Hm. Correct. I bet a certain someone says that a lot. Gross.']] },
    { q: 'Duo used FINAL EXAM!  How do you say "thank you"?', a: ['"Yalla"', '"Shukran"', '"Inshallah"', '"Habibi"'], right: 1,
      yes: [['owl', '...Fine. FINE. Correct.']] },
  ],
  owlWrong: [
    [['narrator', 'Duo used GUILT TRIP!'], ['owl', 'Wow. Okay. No, it\'s fine. I\'m not mad. I\'m just disappointed.']],
    [['narrator', 'Duo used PASSIVE AGGRESSION!'], ['owl', 'It\'s FINE. Everyone learns at their own pace. Some people just learn slower. Like you.']],
    [['narrator', 'Duo used THREAT!'], ['owl', 'I know where you sleep, Juli.']],
  ],
  owlWin: [
    ['narrator', 'Duo fainted! ...Just kidding. Owls don\'t faint. It\'s sulking.'],
    ['owl', 'Lesson complete. Here. A reward. Don\'t tell Saif.'],
  ],
  owlLose: [
    ['narrator', 'Juli is out of hearts!'],
    ['owl', 'Pathetic. Come back when you\'ve practiced. I\'ll be here. In the grass. Waiting.'],
  ],
  owlAfter: [['owl', 'See you tomorrow. Same time. I know where you live.']],
  grassHint: [['narrator', '(The tall grass rustles. Something in there is watching Juli\'s streak.)']],

  clipFound: [
    ['clip', 'FINALLY. Do you know how long I\'ve been stuck on this stump?'],
    ['clip', 'I\'m a hair clip. It\'s complicated. Just put me in your hair, I\'ll be quiet. Probably.'],
  ],

  stumpEmpty: [['narrator', 'A nice stump. Someone has counted its rings. There are a lot.']],
  pondSign: [['sign', 'NO SWIMMING. The frogs are holding a meeting.']],
  frogCouncil: [['narrator', '(Seven frogs sit on lily pads in a perfect circle. The one with the crown is clearly in charge. They pause, look at Wilbert, then carry on.)']],
  millDoor: [['sign', 'The Woodsman\'s mill. Locked. A note says: "Back soon. Don\'t touch the Edelwood."']],
  logPile: [['narrator', 'A very neat pile of firewood. You get the feeling you shouldn\'t ask what kind of wood it is.']],
  well: [['narrator', '(Juli peers into the well. Something peers back. It\'s a frog. He waves.)']],
  mailbox: [['narrator', 'A little mailbox. Inside is a grocery list: "pasta. more pasta. a blanket (big enough for two)."']],
  picnic: [['narrator', 'Someone left a picnic: breakfast burritos and a whole brookie loaf. There\'s a note: "For J."']],
  bench: [['narrator', 'A bench facing the pond. Perfect for watching the frog council deliberate.']],
  hay: [['narrator', 'A haystack. Juli checks it for needles. None. Lucky.']],
  mushrooms: [['narrator', 'A ring of mushrooms. Juli feels a sudden urge to make a wish.'], ['wirt', 'What did you wish for?'], ['julie', 'Not telling.']],
  signPotts: [['sign', '→ POTTSFIELD   ← The Woods (you came from there)']],
  pumpkinCart: [['narrator', 'A cart full of pumpkins. One of them winks at Juli. Probably.']],

  exitBlocked: [['wirt', 'Wait, should we really leave before talking to the lantern man? I just... feel like we should.']],

  // ---- Pottsfield ----
  pottsSign: [['sign', 'WELCOME TO POTTSFIELD. Harvest Festival tonight! Mandatory fun.']],
  hutGranny: [['sign', 'Granny Pumpkin\'s cottage. Locked. It smells like cinnamon and judgement in there.']],
  hutCat: [['sign', 'A note on the door: "Gone to the Harvest Festival. Feed the cat." (There is no cat.)']],
  hutBanjo: [['narrator', 'Locked. Someone inside is practicing the banjo. Badly.']],
  hutClock: [['sign', 'CLOCK REPAIRS. Tick tock.']],
  hutStare: [['narrator', 'Locked. Through the window: a table full of pumpkins, sitting in silence. They all turn to look at Juli.']],
  barrel: [['narrator', 'A barrel of apple cider. It smells amazing. It is not for you.']],
  stall: [['sign', 'PUMPKIN SPICE STAND. Closed for the season. (It is always the season.)']],
  corn: [['narrator', 'Very tall corn. Taller than Juli. Most things are.']],
  bonfirePile: [['narrator', 'A pile of pumpkins waiting for the festival. They seem excited.']],
  citizen1: [['pumpkin', 'Harvest Festival attendance is mandatory. So is fun. Mandatory fun.']],
  citizen2: [['pumpkin', 'I\'ve been standing in this exact spot for three harvests. Nobody tells me anything.']],
  citizen3: [['pumpkin', 'Have you seen the schoolhouse? Kids carve their initials into EVERYTHING these days.']],
  reaping: [
    ['effie', 'Welcome, welcome! Happy Harvest Games! And may the odds be ever in your favor!'],
    ['effie', 'Now, as is tradition, one lucky traveler will be chosen as this year\'s tribute.'],
    ['narrator', '(Effie Pumpkin reaches into a bowl of slips. The crowd of pumpkins goes silent.)'],
    ['effie', 'And the tribute is...'],
    ['effie', 'JULI!'],
    ['wirt', 'I VOLUNTEER! I volunteer as tribute!'],
    ['effie', 'Oh! How brave! We have a volunteer!'],
    ['wirt', 'Wait. What exactly did I just volunteer for.'],
    ['effie', 'The arena, dear! Off you go!'],
  ],
  reapingReturn: [
    ['wirt', 'I\'m back. I\'m fine. There was mud. There was a goose. I don\'t want to talk about it.'],
    ['wirt', 'But I got a participation ribbon. And they gave me this. It\'s for you.'],
  ],
  harvestSongIntro: [
    ['effie', 'Our brave tribute has returned! And you know what that means...'],
    ['effie', 'Everybody! The traditional harvest song!'],
  ],
  harvestSong: [['narrator', '♪ (All of Pottsfield sings Potatoes and Molasses. Wirt knows every word. Wirt sings the loudest.) ♪']],
  harvestSongAfter: [['wirt', '...What? It\'s a good song.']],
  effieAfter: [['effie', 'Such a brave boy! Hold onto him, dear. Ribbons like that don\'t grow on trees.']],
  mahogany: [['effie', 'Don\'t touch that! THAT is MAHOGANY!']],
  memory1: [['pumpkin', 'Legend says two travelers once talked about The Odyssey and films for six hours straight.'], ['pumpkin', 'They say those two never stopped talking after that.']],
  memory2: [
    ['pumpkin', 'Oh yeah, I remember that story!'],
    ['pumpkin', 'The one where this girl walked into a coffee shop to see her friends...'],
    ['pumpkin', '...then squealed out of nowhere and stormed out. Everyone was SO confused.'],
    ['pumpkin', 'Turns out it was because she saw SOMEONE. Someone she did not expect to see.'],
    ['pumpkin', 'Dun, dun, DUNNNN.'],
  ],
  memory3: [
    ['pumpkin', 'Every harvest we tell the tale of two star-crossed lovers, kept apart by a great distance.'],
    ['pumpkin', 'All they had were letters. Pages and pages of them, carried across the sea.'],
    ['pumpkin', 'Every one ended with counting the days until he came home.'],
    ['pumpkin', 'It\'s a pumpkin favorite.'],
  ],
  gossip: [
    ['gossip', 'Did you HEAR? About the boy in the cape and the girl with the teapot?'],
    ['gossip', 'Everyone says they were "just friends." Just friends! Cooking pasta together and watching La La Land under the SAME blanket!'],
    ['gossip', 'And honestly, they would have been completely fine...'],
    ['gossip', '...if it weren\'t...'],
    ['gossip', '...if it weren\'t for the baby.'],
    ['julie', 'What baby??'],
    ['gossip', 'Oh, you know.'],
  ],
  granny: [
    ['granny', 'Oh, hello dearie. You look like a girl who knows her way around a pair of needles.'],
    ['granny', 'That boy of yours is shivering something awful. Bring me three balls of yarn and you can knit him a scarf.'],
  ],
  grannyHasYarn: [['granny', 'Three balls of yarn! Sit, sit. Let\'s get knitting.']],
  grannyAfter: [['granny', 'He looks very handsome in that scarf. Very warm. Good girl.']],
  ticktock: [['ticktock', 'Tick tock.']],
  ticktockGift: [['ticktock', 'Tick... tock.'], ['narrator', '(She presses a smooth rock into Juli\'s hand, then goes back to staring at the clock.)']],
  fred: [
    ['fred', 'What?'],
    ['fred', 'What are you looking at?'],
    ['fred', 'Can\'t a horse cross-dress?'],
  ],
  scarecrow: [['narrator', 'A scarecrow wearing... a very familiar crocheted Spider-Man hat.']],
  scarecrowBare: [['narrator', 'The scarecrow looks a little cold without its hat.']],
  joshyClue1: [['pumpkin', 'I saw something pink and floppy hopping around the pumpkin patch. Not a pumpkin. Very suspicious.']],
  joshyFound: [
    ['narrator', '(Something pink is sitting very still between two pumpkins.)'],
    ['julie', 'JOSHY?!'],
    ['narrator', '(It\'s Joshy. He has been waiting. He is very brave.)'],
    ['narrator', '(Joshy gives Wirt a long, cold stare.)'],
  ],
  joshyHint: [['narrator', '(Press J to talk to Joshy. He has opinions.)']],
  // Joshy talking (J key): jealous, protective, and not a fan of Wirt
  joshyTalk: [
    [['joshy', '...'], ['joshy', '(Joshy is staring at Wirt. He has been staring at Wirt for a while now.)']],
    [['joshy', 'I was here first. Just so everyone knows. Since she was LITTLE.']],
    [['joshy', 'Cone hat. Cape. Do you think you\'re a wizard? You\'re not a wizard.'], ['wirt', 'I can hear you, you know.']],
    [['joshy', 'If he tries to hold your hand, I\'m biting him. I don\'t have teeth. I\'ll find a way.']],
    [['joshy', 'I don\'t like how he looks at you. I don\'t like how he looks at ANYTHING.']],
    [['joshy', 'He hums. Constantly. Who raised him?'], ['wirt', 'It\'s called being musical!']],
    [['joshy', 'You could do better. You could do a nice bunny. Just saying.']],
    [['joshy', 'Fine. He\'s... okay. Sometimes. DON\'T tell him I said that.']],
  ],
  schoolSign: [['sign', 'POTTSFIELD SCHOOLHOUSE. Please wipe your feet. Pumpkins especially.']],
  sketchDesk: [['narrator', 'There\'s a sketchbook left open on one of the desks...']],
  desk: [['narrator', 'Someone carved "W + J" into this desk. Vandals.']],
  board: [['sign', 'TODAY\'S LESSON: How to set up a savings account.']],

  // ---- Garden Wall ----
  wallArrive: [
    ['wirt', 'It\'s getting dark. Like, really dark. Like, mysteriously dark.'],
    ['wirt', 'That must be the Garden Wall. We\'re close.'],
  ],
  campfire: 'It\'s a warm, cozy campfire.',
  campfireOptions: ['Sit by the fire', 'Leave'],
  campfireHum: [['narrator', '(Wirt hums a little tune across the fire. It\'s To Adelaide.)']],
  campfireLine: [['wirt', 'It\'s nights like these that make me remember how much I l—']],
  campfireInterrupt: [['chorus', 'LA LA LA LA LAAA! I CAN\'T HEAR YOUUU!']],
  campfireInterruptFrog: [['wilbert', 'RIBBIT. RIBBIT. RIBBIT. RIBBIT.']],
  campfireSigh: [['wirt', '...'], ['wirt', '*sigh* Alright. Whatever. You guys ruined it.']],
  doorMissing: n => [['wirt', `It's a door with little sticker-shaped slots. We're still missing ${n} sticker${n === 1 ? '' : 's'}...`]],
  doorReady: [
    ['narrator', '(Juli holds up the journal. One by one, the sticker slots begin to glow.)'],
    ['wirt', 'Juli... I don\'t think we\'re alone.'],
    ['beast', '...'],
  ],

  // ---- frog gag ----
  frogNo: n => [['julie', `I'm going to call you... ${n}!`], ['wilbert', '...Wilbert.']],
  frogLast: n => n ? [['julie', 'Okay, okay. Wilbert.'], ['wilbert', `...but you can be "${n}."`], ['julie', '!!!']]
                 : [['julie', 'Okay, okay. Wilbert.'], ['wilbert', '...ribbit.'], ['julie', '!!!']],

  // ---- clip heckling Wirt (random, while walking around) ----
  clipHeckles: [
    [['wirt', 'Hey, Juli, I was wondering if after this we could maybe go on a—'], ['clip', 'Are we there yet?'], ['wirt', '...Never mind.']],
    [['wirt', 'Juli, you look really nice in the—'], ['clip', 'She knows. Keep walking.']],
    [['wirt', 'Can we ever have one date without the hair clip?'], ['clip', 'No.']],
  ],

  spiderHatWirt: [['wirt', 'Wait. Is that the hat from — okay, I\'m not crying, the wind is just very strong here.']],
  scarfWirt: [['wirt', 'Oh. Oh wow. You made this? For me? I\'m going to wear it forever. Even in summer.']],

  // ---- tall grass ----
  wildChiikawa: [['narrator', 'A wild CHIIKAWA appeared!'], ['chiikawa', '...!!'], ['narrator', 'Chiikawa is crying!'], ['narrator', 'Chiikawa ran away!']],

  // ---- the Beast ----
  battleStart: 'The Beast emerged from the dark!',
  beastIntro: [['beast', 'You\'re not supposed to be here, child.'], ['beast', '...But I suppose that means I have more victims to prey on now.']],
  pancakes: [
    ['narrator', 'JAKE used BACON PANCAKES...'],
    ['narrator', '...It\'s just bacon pancakes. Jake fed the Beast bacon pancakes.'],
    ['narrator', 'The Beast looks... a little healthier?'],
  ],
  pancakesLast: [['narrator', 'The Beast ate so many bacon pancakes it can barely stand.']],
  battleTurns: [
    [['beast', 'You carry a journal... with no name.']],
    [['wirt', 'Juli, you\'ve got this!'], ['clip', 'Hit him with the cute ones!']],
    [['beast', 'Your little drawings cannot save you...']],
    [['wirt', 'Those are NOT little drawings, they\'re art!']],
    [['beast', 'Every lost thing ends up in my dark eventually.']],
    [['wilbert', '...ribbit.']],
  ],
  joshyBonk: [['narrator', '(...)'], ['narrator', '(Joshy climbs back up like nothing happened.)']],
  beastFade: [
    ['beast', 'The light... it\'s too... cute...'],
    ['narrator', '(The Beast fades back into the dark.)'],
  ],
  merge: [
    ['narrator', '(The journal floats out of Juli\'s hands, glowing.)'],
  ],
  revealName: [['narrator', 'The smudged name on the cover clears. It reads:']],
  toJuli: 'To Juli',
  trophyTitle: 'You found the Unknown Journal!',
  ending: [
    ['wirt', 'It was for you. The whole time.'],
    ['wirt', 'What a coinky-dink.'],
  ],
  finalCard: 'Happy birthday, Juli.\nNow turn around.',
  backToTitle: 'press SPACE',
  bonusAll: '★ You found everything. Every sticker, every secret. ★',
};

export const FROG_NAMES = ['Kitty', 'George Washington', 'Wirt Jr.', 'Jason Funderberker', 'Señor Frog'];
export const FROG_ACCEPT = '';

// Items. kind: sticker (needed for the door + battle), keepsake, rock, yarn, wear
// img: optional real photo (drop the file at that path and it's used automatically)
export const ITEMS = {
  journal: { name: 'Blank Journal', kind: 'key', icon: 'journal', img: 'assets/photos/journal-blank.jpg', text: 'A journal with a bare cover and a smudged name. It needs its stickers.' },

  st_chiikawa: { name: 'Chiikawa Sticker', kind: 'sticker', icon: 'sticker', img: 'assets/stickers/chiikawa.png', text: '', move: 'TINY TACKLE', color: '#fbf8f2' },
  st_frog: { name: 'Frog Sticker', kind: 'sticker', icon: 'sticker', img: 'assets/stickers/frog.png', text: '', move: 'RIBBIT RUSH', color: '#8cc63f' },
  // special: 'pancakes' heals the Beast a little
  st_jake: { name: 'Jake Sticker', kind: 'sticker', icon: 'sticker', img: 'assets/stickers/jake.png', text: '', move: 'BACON PANCAKES', special: 'pancakes', color: '#f2b23a' },
  st_wirt: { name: 'Wirt Sticker', kind: 'sticker', icon: 'sticker', img: 'assets/stickers/wirt.png', text: '', move: 'POETRY RECITAL', color: '#3d4a6b' },
  st_bmo: { name: 'BMO Sticker', kind: 'sticker', icon: 'sticker', img: 'assets/stickers/bmo.png', text: '', move: 'VIDEO GAME', color: '#6fc2b0' },
  st_greg: { name: 'Greg Sticker', kind: 'sticker', icon: 'sticker', img: 'assets/stickers/greg.png', text: '', move: 'ROCK FACT', color: '#cfc8ae' },

  clip: { name: 'Butterfly Clip', kind: 'wear', slot: 'clip', icon: 'clip', img: 'assets/photos/clip.jpg', text: 'The butterfly clip she always wears. PSA: do NOT wear this on your next date.' },
  spiderhat: { name: 'Spider-Man Hat', kind: 'wear', slot: 'hat', value: 'spider', icon: 'spiderhat', img: 'assets/photos/spiderman-hat.jpg', text: 'She crocheted it and wore it to see Spider-Man: Brand New Day together. Definitely not a date, by the way... I think.' },
  frogkey: { name: 'Crochet Frog Keychain', kind: 'keepsake', icon: 'frogkey', img: 'assets/photos/frog-keychain.jpg', text: 'She made this for you back when you were "just friends." Sure, buddy.' },
  sketch: { name: 'The Sketch', kind: 'keepsake', icon: 'sketch', img: 'assets/photos/sketch.jpg', text: 'A drawing of her from back when you were "just friends." It seems the artist really had to draw this from the reference. Like, REALLY had to.' },
  joshy: { name: 'Joshy', kind: 'keepsake', icon: 'joshy', img: 'assets/photos/joshy.jpg', text: 'Her pink bunny, with her since she was little. He\'s happy to see his owner, but he doesn\'t seem to like the company she keeps.' },
  digicam: { name: 'Digicam', kind: 'key', icon: 'digicam', text: 'A little silver digital camera. Press C to look through it. Everything looks better through it. Even Wirt.' },
  feather: { name: 'Bluebird Feather', kind: 'keepsake', icon: 'feather', text: 'Beatrice "lost" it near you. On purpose. She\'ll deny it.' },
  ribbon: { name: 'Participation Ribbon', kind: 'keepsake', icon: 'ribbon', text: 'Awarded to Wirt for "surviving the Harvest Games, technically."' },

  rock_mockingjay: { name: 'Whistling Stone', kind: 'rock', icon: 'rockWhistle', text: 'Rock fact: Gale is a better love interest than Peeta. Because he\'s 6 foot tall.' },
  rock_peeta: { name: 'Camouflage Pebble', kind: 'rock', icon: 'rockCamo', text: 'Rock fact: Did you know that lemonade is the best man-made creation since bread?' },
  rock_snoopy: { name: 'Snoopy\'s Rock', kind: 'rock', icon: 'rockSnoopy', text: 'Thrown with love. And force. Rock fact: Did you know you need 8 hours of sleep to stay healthy? P.S. Don\'t fuck with Snoop\'s sleep.' },
  rock_tick: { name: 'Clockwork Stone', kind: 'rock', icon: 'rockClock', text: 'Rock fact: Did you know that anything past 12 is lunch?' },
  rock_owl: { name: 'Streak Rock', kind: 'rock', icon: 'rockStreak', text: 'Rock fact: this rock has been on a winning streak for as long as you two have known each other.' },

  yarn1: { name: 'Ball of Yarn', kind: 'yarn', icon: 'yarn', text: 'Soft, red, perfect for knitting.' },
  yarn2: { name: 'Ball of Yarn', kind: 'yarn', icon: 'yarn', text: 'Soft, red, perfect for knitting.' },
  yarn3: { name: 'Ball of Yarn', kind: 'yarn', icon: 'yarn', text: 'Soft, red, perfect for knitting.' },
};

// Beatrice's photo list. The subject has to be inside the viewfinder when you snap.
// at: [map, x, y] in tiles, or 'wirt' for Wirt himself; need: a flag that has to be set first
export const PHOTO_LIST = [
  { id: 'chiikawa', label: 'Chiikawa & friends', at: ['meadow', 29, 5] },
  { id: 'frogs', label: 'The frog council, in session', at: ['meadow', 18, 17] },
  { id: 'snoopy', label: 'Snoopy (asleep, obviously)', at: ['meadow', 31, 18] },
  { id: 'fred', label: 'Fred and his fabulous mane', at: ['pottsfield', 8, 14] },
  { id: 'mahogany', label: 'The MAHOGANY table', at: ['pottsfield', 20, 10] },
  { id: 'wirt', label: 'Wirt, in his new scarf', at: 'wirt', need: 'scarf' },
];

// the roll after the birthday card
export const CREDITS = [
  ['made with love by', 'Ali (Wirt)'],
  ['stickers & the real journal', 'Ali'],
  ['the voice of Beatrice & Effie', 'Iman'],
  ['the voice of Joshy', 'Antawn'],
  ['the voice of the Butterfly Clip', 'Noura'],
  ['the voice of Granny Pumpkin', 'Trish'],
  ['the voice of Wirt, Fred & Wilbert', 'Ali'],
  ['songs', 'Potatoes and Molasses · To Adelaide — sung by Ali'],
  ['the Arabic lesson', 'Saif'],
  ['frogs, banjo & chatter', 'Wikimedia Commons recordings'],
  ['special thanks', 'Iman, Antawn, Noura & Trish, for lending their voices'],
  ['starring', 'Juli, Wilbert & Joshy'],
];

export const STICKER_IDS = Object.keys(ITEMS).filter(k => ITEMS[k].kind === 'sticker');
