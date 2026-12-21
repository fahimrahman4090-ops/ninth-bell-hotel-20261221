// The Ninth Bell Hotel — content data. All rooms, puzzles, relics, upgrades.
export const ROOMS=[
{name:"Lobby of Wet Umbrellas",sub:"Check-in, forever",pal:["#1b2a4a","#c9a227","#e8dcc0"],accent:"#e8b64c",warden:"Concierge Moth",lore:"Rain falls upward here. The register signs itself at midnight.",prop:"desk",line:"\"Room nine is expecting you. It has been expecting you for years.\""},
{name:"Breakfast Conservatory",sub:"Tea at 3 a.m.",pal:["#123524","#7fb069","#f2e8cf"],accent:"#a7c957",warden:"Madame Fern",lore:"The toast is always warm. Nobody has eaten since 1911.",prop:"plants",line:"\"Mind the orchids, dear. They repeat everything.\""},
{name:"Lift Shaft Chapel",sub:"Floors between floors",pal:["#2b1b3d","#9d6bc2","#e6ddf5"],accent:"#c39bdb",warden:"Brother Counterweight",lore:"The lift stops at a floor that is only a rumour and a bell.",prop:"lift",line:"\"Going down is easy. Going out is a sacrament.\""},
{name:"Sunken Archive",sub:"Books that breathe",pal:["#0d2b3e","#2a9d8f","#d9f0ea"],accent:"#43c6b8",warden:"Archivist Eel",lore:"Every guest's last day is filed, alphabetised, and slightly damp.",prop:"shelves",line:"\"Your file is thin. Let us keep it that way.\""},
{name:"Observatory Roof",sub:"Stars, rearranged",pal:["#10142e","#5b7fd4","#e8ecff"],accent:"#8fb0ff",warden:"Astronomer Vane",lore:"The constellations spell warnings, if you read them backwards.",prop:"telescope",line:"\"The sky checked out long ago. I stayed to watch the door.\""},
{name:"Boiler Cathedral",sub:"Heat and hymns",pal:["#3a1408","#e07a2f","#ffe3c2"],accent:"#ff9e4f",warden:"Stoker Anselm",lore:"The pipes sing in four-part harmony. The fifth part is screaming.",prop:"boiler",line:"\"Feed the fire a secret and it will show you a corridor.\""},
{name:"Mirror Ballroom",sub:"Dance with yourself",pal:["#33102e","#d45b9e","#ffe0f0"],accent:"#ff8fc0",warden:"The Other Dancer",lore:"Your reflection leads. You have been following for nine rooms.",prop:"mirrors",line:"\"One more dance. Then, perhaps, the door.\""},
{name:"Clockwork Nursery",sub:"Toys that wind you",pal:["#2e2410","#c98a2d","#fff0d0"],accent:"#e0aa4e",warden:"Nanny Gear",lore:"The rocking horse gallops at night. The crib is older than the hotel.",prop:"toys",line:"\"Hush now. The key is sleeping in the music box.\""},
{name:"The Ninth Bell",sub:"Checkout",pal:["#0a0a12","#c9a227","#f5ecd7"],accent:"#ffd76a",warden:"The Hotel Itself",lore:"Ring once for service. Ring nine times and the building lets go.",prop:"bell",line:"\"You may leave when you can name what you came to forget.\""},
];
const TYPES=["code","sequence","dial","wiring","weigh","cipher","pattern","mirror","item"];
const CLUES={
code:"The clue is carved nearby — read the journal entry for this room.",
sequence:"Watch the order the room breathes: the journal lists the sequence.",
dial:"Turn each dial to the numbers hidden in the room's lore line count.",
wiring:"Connect the colours the warden named, in the order named.",
weigh:"Balance the scale: the journal gives each weight's true value.",
cipher:"Shift each letter back by the room number. The journal shows the word.",
pattern:"Complete the pattern the wallpaper repeats.",
mirror:"Angle the mirror so the beam hits the marked crystal.",
item:"Use the right inventory item here — select it, then attempt the lock."};
const TITLES=["Brass Register Code","Umbrella Bell Sequence","Concierge's Dial","Teapot Wiring","Orchid Counterweight","Fern Cipher","Lift Wallpaper Pattern","Chapel Mirror","Counterweight Token Lock","Archive Index Code","Eel Bell Sequence","Drowned Dial","Star Chart Wiring","Vane's Counterweight","Telescope Cipher","Boiler Pipe Pattern","Stoker's Mirror","Coal Heart Lock","Ballroom Code","Dancer's Steps","Ballroom Dial","Toy Train Wiring","Gear Counterweight","Nanny Cipher","First Bell Pattern","Eight Bells Mirror","The Final Door"];
export const PUZZLES=TITLES.map((t,i)=>{
 const room=Math.floor(i/3), type=TYPES[i%9];
 const seed=(i+1)*7+room*13;
 let answer;
 if(type==="code")answer=String(1000+(seed*37)%9000);
 else if(type==="sequence")answer=[0,1,2,3].map(k=>(seed+k*2)%6);
 else if(type==="dial")answer=[seed%10,(seed*3)%10,(seed*7)%10];
 else if(type==="wiring")answer=[0,1,2,3].map(k=>(seed+k)%4);
 else if(type==="weigh")answer=3+(seed%9);
 else if(type==="cipher")answer=["BELL","RAIN","KEYS","DOOR","NINE","MOTH","FERN","STAR","EXIT"][i%9];
 else if(type==="pattern")answer=[0,1,2,3,4].map(k=>(seed+k*k)%4);
 else if(type==="mirror")answer=15+(seed%8)*15;
 else answer=["Brass Key","Silver Spoon","Lift Token","Glass Eel","Star Chart","Coal Heart","Dance Card","Music Key","Bell Rope"][room];
 return {id:i,room,title:t,type,answer,clue:CLUES[type],tokens:2+(i%3),core:i%3!==2||i===26};
});
export const RELICS=["Postmark: Upward Rain","Ivory Room Key","Moth Wing Brooch","1911 Menu Card","Orchid Pressing","Fern Teapot Lid","Lift Token No. 0","Chapel Candle Stub","Counterweight Feather","Drowned Bookmark","Eel Glass Eye","Archive Wax Seal","Star Postcard","Vane's Brass Astrolabe","Comet Ticket Stub","Coal Heart (cold)","Stoker's Hymn Sheet","Pipe Organ Reed","Mirror Shard, Polite","Dance Card, Signed Twice","Ballroom Ribbon","Music Box Tooth","Rocking Horse Shoe","Nanny's Thimble"];
export const UPGRADES=[
["Keen Eye","Relic glints are brighter",3],["Warm Tea","Hints cost no tokens",6],["Deep Pockets","+4 inventory slots",4],
["Warden's Favour","Wardens give an extra clue",5],["Slow Clock","+5:00 on the timer",5],["Second Wind","One wrong answer forgiven per room",6],
["Brass Compass","Map shows relic counts",4],["Quiet Shoes","No score penalty for hints",7],["Master Keyring","Item locks accept near-misses once",8],
["Lantern Oil","Mirror beams are wider",4],["Ledger Margin","Journal auto-notes codes",5],["Bell Polish","Final door needs one less bell",9],
["Fern Charm","Sequence plays slower",4],["Eel Gloves","Weighing shows totals",5],["Star Ink","Cipher shift is shown",5],
["Coal Shovel","Boiler puzzles +2 tokens",3],["Dance Lessons","Pattern preview longer",4],["Nanny's Lullaby","Endless mode starts gentler",6],
].map((u,i)=>({id:i,name:u[0],desc:u[1],cost:u[2]}));
export const ITEMS=["Brass Key","Silver Spoon","Lift Token","Glass Eel","Star Chart","Coal Heart","Dance Card","Music Key","Bell Rope"];
export const DIFFS={
 Gentle:{time:3600,hints:99,penalty:0,label:"Gentle — 60:00, unlimited hints"},
 Classic:{time:2700,hints:9,penalty:25,label:"Classic — 45:00, 9 hints"},
 Nightmare:{time:1500,hints:3,penalty:100,label:"Nightmare — 25:00, 3 hints, harsh penalties"},
};
