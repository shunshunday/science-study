const names=[
 "Battlefield",
 "Final Destination",
 "Training Room",
 "Meta Crystal",
 "The Beginning",
 "Mushroom Kingdom",
 "Bowser's Castle",
 "100m",
 "Rice Beach",
 "Forest Maze",
 "Burned Tower",
 "Distortion World",
 "Devil's Machine",
 "Silence",
 "Dragon's Gate",
 "Flatzone C",
 "Hector's Lab",
 "Wii Fit Studio",
 "Second Sector",
 "Shinjuku Station",
 "Robot City Arena",
 "Excitebike Course",
 "Path to Glory",
 "Cross Road",
 "Green Hill Zone",
 "Casino Night Zone",
 "Ice Cap Zone",
 "Planet Flora",
 "Plaleaf",
 "Cut Man's Arena",
 "Suzaku Castle",
 "District Court",
 "Temen-ni-gru",
 "Pac-Maze",
 "Pac-Land",
 "Cress",
 "File City",
 "Outer Space",
 "Native Fortress",
 "Tetris",
 "Q*bert",
 "Snake",
 "Forgotten Forest",
 "Netherworld",
 "Block World",
 "Tenkaichi Budokai",
 "Time Chamber",
 "Nairobi",
 "Discord",
 "Sewers",
 "Subcon",
 "Dinosaur Land",
 "Whomp's Fortress",
 "Luigi's Mansion",
 "Flower Garden",
 "Super Happy Tree",
 "Yoshi's Story",
 "Kongo Jungle",
 "Jungle Japes",
 "WarioWare, Inc.",
 "Gamer",
 "Hyrule Castle",
 "Hyrule Temple",
 "Dream Land",
 "Fountain of Dreams",
 "Saffron City",
 "Pokémon Stadium",
 "Great Fox",
 "Magicant",
 "Onett",
 "Big Blue",
 "Castle Siege",
 "Smashville",
 "Summit",
 "Hunting Fields",
 "Balloon Fight",
 "Light Plane",
 "Mementos"
]
const layouts=[
 // Battlefield / central three-platform diamond
 [{x:80,y:440,w:1120,h:24},{x:230,y:345,w:180,h:16},{x:550,y:300,w:180,h:16},{x:870,y:345,w:180,h:16}],
 // Final Destination / flat long arena
 [{x:80,y:455,w:1120,h:25}],
 // Training Room / wide lower floor and raised center
 [{x:80,y:455,w:1120,h:25},{x:400,y:350,w:480,h:17}],
 // Split twin islands
 [{x:80,y:455,w:1120,h:25},{x:210,y:345,w:260,h:17},{x:810,y:345,w:260,h:17}],
 // Four staggered floating platforms
 [{x:80,y:455,w:1120,h:25},{x:170,y:360,w:180,h:16},{x:450,y:300,w:180,h:16},{x:730,y:300,w:180,h:16},{x:1010,y:360,w:100,h:16}],
 // Rising staircase
 [{x:80,y:455,w:1120,h:25},{x:180,y:375,w:170,h:16},{x:410,y:325,w:170,h:16},{x:640,y:275,w:170,h:16},{x:870,y:225,w:170,h:16}],
 // Descending staircase
 [{x:80,y:455,w:1120,h:25},{x:170,y:245,w:170,h:16},{x:400,y:295,w:170,h:16},{x:630,y:345,w:170,h:16},{x:860,y:395,w:170,h:16}],
 // Central tower
 [{x:80,y:455,w:1120,h:25},{x:190,y:355,w:180,h:16},{x:910,y:355,w:180,h:16},{x:480,y:300,w:320,h:18},{x:535,y:215,w:210,h:16}],
 // Wide high crossbar
 [{x:80,y:455,w:1120,h:25},{x:190,y:345,w:210,h:16},{x:445,y:270,w:390,h:18},{x:880,y:345,w:210,h:16}],
 // Narrow floating islands
 [{x:80,y:455,w:1120,h:25},{x:180,y:330,w:130,h:16},{x:390,y:285,w:130,h:16},{x:600,y:250,w:130,h:16},{x:810,y:285,w:130,h:16},{x:1020,y:330,w:100,h:16}],
 // Lower bridge with two high ledges
 [{x:80,y:470,w:1120,h:24},{x:230,y:310,w:200,h:16},{x:850,y:310,w:200,h:16}],
 // Four-pillar arena
 [{x:80,y:455,w:1120,h:25},{x:230,y:360,w:150,h:16},{x:470,y:315,w:150,h:16},{x:710,y:315,w:150,h:16},{x:950,y:360,w:150,h:16}],
 // High outer ledges with central lower platform
 [{x:80,y:455,w:1120,h:25},{x:150,y:280,w:220,h:16},{x:910,y:280,w:220,h:16},{x:510,y:365,w:260,h:16}],
 // Three narrow tiers
 [{x:80,y:455,w:1120,h:25},{x:160,y:365,w:280,h:16},{x:500,y:290,w:280,h:16},{x:840,y:365,w:280,h:16}],
 // Long bridge / one low central island
 [{x:80,y:465,w:1120,h:22},{x:350,y:335,w:580,h:16}],
 // Offset triple ledges
 [{x:80,y:455,w:1120,h:25},{x:150,y:310,w:220,h:16},{x:545,y:355,w:190,h:16},{x:910,y:310,w:220,h:16}],
 // 17: portal arena with an upper central island
 [{x:80,y:455,w:1120,h:25},{x:170,y:350,w:210,h:16},{x:900,y:350,w:210,h:16},{x:490,y:290,w:300,h:18},{x:555,y:205,w:170,h:15}],
 // 18: stepped industrial platforms and a lower pit
 [{x:80,y:470,w:1120,h:24},{x:150,y:365,w:230,h:18},{x:400,y:315,w:180,h:16},{x:700,y:315,w:180,h:16},{x:950,y:365,w:180,h:18}],
 // 19: narrow ice ledges with a wide center
 [{x:80,y:465,w:1120,h:24},{x:170,y:350,w:160,h:16},{x:390,y:285,w:500,h:18},{x:950,y:350,w:160,h:16}],
 // 20: dragon gate twin towers
 [{x:80,y:455,w:1120,h:25},{x:170,y:330,w:190,h:16},{x:920,y:330,w:190,h:16},{x:440,y:385,w:400,h:16}],
 // 21: fitness platform with two upper balance beams
 [{x:80,y:455,w:1120,h:25},{x:220,y:365,w:250,h:16},{x:810,y:365,w:250,h:16},{x:500,y:300,w:280,h:18}],
 // 22: sci-fi corridor with three raised bays
 [{x:80,y:455,w:1120,h:25},{x:170,y:345,w:180,h:16},{x:400,y:285,w:180,h:16},{x:700,y:285,w:180,h:16},{x:930,y:345,w:180,h:16}],
 // 23: long tournament bridge with side perches
 [{x:80,y:455,w:1120,h:25},{x:150,y:350,w:170,h:16},{x:360,y:395,w:560,h:17},{x:960,y:350,w:170,h:16}],
 // 24: dream-island stepped formation
 [{x:80,y:455,w:1120,h:25},{x:190,y:375,w:200,h:16},{x:430,y:325,w:190,h:16},{x:660,y:275,w:190,h:16},{x:890,y:325,w:200,h:16}]
];
const specialLayouts={
 "Battlefield":layouts[0],
 "Final Destination":layouts[1],
 "Training Room":layouts[2],
 "Meta Crystal":layouts[7],
 "Mushroom Kingdom":layouts[4],
 "Bowser's Castle":layouts[11],
 "100m":layouts[8],
 "Rice Beach":layouts[14],
 "Forest Maze":layouts[5],
 "Burned Tower":layouts[13],
 "Distortion World":layouts[9],
 "Flatzone C":layouts[10],
 "Shinjuku Station":layouts[12],
 "Green Hill Zone":layouts[4],
 "Casino Night Zone":layouts[8],
 "Ice Cap Zone":layouts[7],
 "Suzaku Castle":layouts[11],
 "Pac-Maze":layouts[9],
 "Kongo Jungle":layouts[5],
 "Yoshi's Story":layouts[0],
 "Hyrule Castle":layouts[11],
 "Hyrule Temple":layouts[7],
 "Dream Land":layouts[0],
 "Fountain of Dreams":layouts[3],
 "Saffron City":layouts[12],
 "Pokémon Stadium":layouts[2],
 "Great Fox":layouts[14],
 "Magicant":layouts[9],
 "Onett":layouts[12],
 "Big Blue":layouts[14],
 "Castle Siege":layouts[11],
 "Smashville":layouts[3],
 "Summit":layouts[5],
 "Balloon Fight":layouts[6],
 "Mementos":layouts[12],
 "The Beginning":layouts[16],
 "Devil's Machine":layouts[17],
 "Silence":layouts[18],
 "Dragon's Gate":layouts[19],
 "Wii Fit Studio":layouts[20],
 "Second Sector":layouts[21],
 "Path to Glory":layouts[22],
 "Cross Road":layouts[23],
 "Cress":layouts[17],
 "Q*bert":layouts[17],
 "Snake":layouts[21],
 "Block World":layouts[17],
 "Tenkaichi Budokai":layouts[19],
 "Time Chamber":layouts[16],
 "Discord":layouts[18],
 "Sewers":layouts[20],
 "Subcon":layouts[23],
 "Whomp's Fortress":layouts[19],
 "Luigi's Mansion":layouts[16],
 "Flower Garden":layouts[20],
 "Super Happy Tree":layouts[23]
};
const themePalettes={
 sky:[['#17334f','#60b7cf'],['#263b66','#8ac8e6'],['#35446f','#d09bc4']],
 water:[['#123b59','#4ca5ca'],['#1d526e','#7cc5d1'],['#315c85','#a7d9e8']],
 forge:[['#512e31','#f28b4d'],['#592b35','#d86a45'],['#422735','#e7a15d']],
 dream:[['#28294c','#ae9ce8'],['#44345f','#d7a6d5'],['#252f5d','#80bce0']],
 nature:[['#244a3a','#83c88a'],['#31573a','#b0d579'],['#285768','#89bfaa']],
 space:[['#182b45','#8eaae5'],['#171e42','#776ed0'],['#293553','#adbad7']],
 city:[['#29394e','#9bbac8'],['#353b5d','#d39a8a'],['#253d4d','#80b4be']],
 castle:[['#2b334b','#9aadc8'],['#46364b','#bc8a85'],['#323c56','#7c9fc0']]
};
function stageTheme(name){
 const n=name.toLowerCase();
 if(/jungle|forest|flower|garden|green hill|yoshi|tree|leaf|kongo|japes|dinosaur/.test(n))return 'nature';
 if(/castle|temple|tower|fortress|siege|hollow|hyrule|palace|dragon/.test(n))return 'castle';
 if(/city|station|street|district|new donk|sewers|wario|shinjuku|file city|onett|court|nairobi/.test(n))return 'city';
 if(/space|planet|galaxy|sector|fox|great fox|outer space|star|plane|big blue/.test(n))return 'space';
 if(/sea|ocean|beach|island|summit|water|lake|ice cap/.test(n))return 'water';
 if(/bowser|volcano|lava|forge|burned|fire|nether|devil/.test(n))return 'forge';
 if(/dream|magic|arcane|distortion|subcon|magicant|pac|tetris|q\*bert|flatzone/.test(n))return 'dream';
 return 'sky';
}
function stageVisualSeed(name,index){
 let value=2166136261;
 for(const char of String(name))value=Math.imul(value^char.charCodeAt(0),16777619);
 return (value^Math.imul(index+1,2246822519))>>>0;
}
function stageLayout(name,i){
 const base=specialLayouts[name]||layouts[(i*7+Math.floor(i/4))%layouts.length];
 const groundY=base[0].y+((i%5)-2)*3;
 return base.map((p,j)=>{
  if(j===0)return {...p,x:80,y:groundY,w:1120};
  const wave=Math.sin((i+1)*(j+2)*.61);
  const drift=Math.round(wave*24);
  const lift=Math.round(Math.cos((i+2)*(j+1)*.43)*12);
  return {...p,x:Math.max(96,Math.min(1120-p.w,p.x+drift)),y:Math.max(180,Math.min(410,p.y+lift)),w:Math.max(105,Math.min(420,p.w+((i+j)%3-1)*12))};
 });
}
function stageHazard(name,index,theme){
 const n=name.toLowerCase();
 if(['battlefield','final destination','training room'].includes(n))return 'none';
 if(/ice|summit|snow|cap zone/.test(n))return 'wind';
 if(/beach|water|lake|sea|ocean|river|island/.test(n))return 'rise-water';
 if(/outer space|distortion|planet|star|sector|great fox|space|galaxy/.test(n))return 'gravity-well';
 if(/city|station|sewer|road|onett|court|nairobi|big blue|excitebike/.test(n))return 'conveyor';
 if(/bowser|volcano|lava|burned|nether|dragon|fire|devil/.test(n))return 'meteor-rain';
 if(/pac-maze|tetris|q\*bert|gamer|flatzone|casino|dream|magicant|subcon/.test(n))return 'vanishing-platform';
 if(/forest|jungle|garden|tree|flora|leaf|dinosaur|yoshi/.test(n))return 'spring-platform';
 if(/robot|lab|machine|second sector|temen|suzaku|castle|tower|temple|fortress/.test(n))return 'laser-sweep';
 if(/balloon|light plane|fountain|wario|mushroom/.test(n))return 'shockwave';
 if(theme==='forge')return 'meteor-rain';
 if(theme==='space')return 'gravity-well';
 const fallback=['moving-platform','wind','falling-rocks','energy-sweep','spring-platform','vanishing-platform','conveyor','gravity-well','laser-sweep','shockwave'];
 return fallback[(index*7+4)%fallback.length];
}
export const STAGES=names.map((name,i)=>{
 const theme=stageTheme(name),paletteSet=themePalettes[theme]||themePalettes.sky;
 return {
  id:'stage-'+String(i+1).padStart(2,'0'),name,world:({sky:'Sky',water:'Sea',forge:'Forge',dream:'Arcane',nature:'Wild',space:'Space',city:'City',castle:'Castle'}[theme]||'Sky'),
  theme,visualSeed:stageVisualSeed(name,i),layout:stageLayout(name,i),hazard:stageHazard(name,i,theme),hazardDirection:i%2===0?1:-1,
  hazardEvery:3.7+(i%7)*.48,unlockAt:i<12?0:900+(i-12)*125,
  palette:paletteSet[(i+Math.floor(i/8))%paletteSet.length],
  accent:[['#f5d879','#93d9e8'],['#f6a96c','#e4e9f3'],['#b5e68b','#f3b2d2']][i%3]
 };
});
export const STAGE_BY_ID=Object.fromEntries(STAGES.map(s=>[s.id,s]));
export function stage(id){return STAGE_BY_ID[id]||STAGES[0];}
