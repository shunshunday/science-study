import {FIGHTERS,fighter} from '../catalog/fighters.js';

// Hand-authored silhouette/feature descriptors. This is data, not recolored copies.
const design = {
 'mario':{species:'human',head:'cap',hair:'brown',gear:'overalls',mark:'M',prop:'mustache',gloves:true},
 'donkey-kong':{species:'ape',head:'ape',gear:'fur',mark:'DK',prop:'red-tie',tail:true},
 'link':{species:'elf',head:'green-cap',gear:'tunic',mark:'triangle',prop:'sword-shield',ears:true},
 'samus':{species:'armor',head:'visor-helmet',gear:'power-suit',mark:'glow',prop:'arm-cannon',bulk:1.15},
 'yoshi':{species:'dino',head:'snout',gear:'saddle',mark:'red-shell',prop:'back-spikes',tail:true},
 'kirby':{species:'puff',head:'round',gear:'pink-body',mark:'cheeks',prop:'red-feet'},
 'fox':{species:'fox',head:'pilot',gear:'flight-jacket',mark:'comms',prop:'blaster',tail:true,ears:true},
 'pikachu':{species:'mouse',head:'long-ears',gear:'electric',mark:'cheeks',prop:'bolt-tail',tail:true},
 'luigi':{species:'human',head:'green-cap',hair:'brown',gear:'green-overalls',mark:'L',prop:'mustache',gloves:true},
 'ness':{species:'child',head:'striped-cap',gear:'striped-shirt',mark:'backpack',prop:'bat'},
 'captain-falcon':{species:'hero',head:'falcon-helmet',gear:'racing-suit',mark:'gold-trim',prop:'scarf'},
 'jigglypuff':{species:'puff',head:'curl',gear:'pink-round',mark:'big-eyes',prop:'feet'},
 'peach':{species:'princess',head:'crown',hair:'gold',gear:'royal-gown',mark:'gem',prop:'parasol'},
 'bowser':{species:'turtle',head:'horned',gear:'spiked-shell',mark:'belly',prop:'claws',bulk:1.4,tail:true},
 'ice-climbers':{species:'climber',head:'fur-hood',gear:'winter-parka',mark:'fur-trim',prop:'ice-hammer'},
 'dr-mario':{species:'doctor',head:'doctor-head',hair:'brown',gear:'lab-coat',mark:'stethoscope',prop:'pill'},
 'pichu':{species:'mouse',head:'short-ears',gear:'yellow-electric',mark:'cheeks',prop:'tiny-bolt-tail',tail:true,size:.83},
 'falco':{species:'bird',head:'pilot-bird',gear:'flight-suit',mark:'feathers',prop:'blaster'},
 'marth':{species:'elf',head:'blue-hair',gear:'royal-tunic',mark:'cape',prop:'thin-sword',ears:true},
 'ganondorf':{species:'demon',head:'crown-hair',gear:'dark-armor',mark:'gold-jewels',prop:'cape',bulk:1.25},
 'mewtwo':{species:'psychic',head:'alien',gear:'smooth-lilac',mark:'forehead',prop:'long-tail',tail:true},
 'mr-game-watch':{species:'flat',head:'flat-round',gear:'black-ink',mark:'outline',prop:'flat-tool'},
 'meta-knight':{species:'knight',head:'mask-helmet',gear:'blue-armor',mark:'bat-wings',prop:'gold-sword',wings:true},
 'wario':{species:'heavy-human',head:'yellow-cap',hair:'brown',gear:'purple-overalls',mark:'zigzag',prop:'mustache',bulk:1.2},
 'snake':{species:'soldier',head:'bandana',hair:'dark',gear:'tactical',mark:'belt',prop:'rifle'},
 'lucas':{species:'child',head:'blond-swoop',gear:'striped-shirt',mark:'cowlick',prop:'yo-yo'},
 'sonic':{species:'hedgehog',head:'blue-spikes',gear:'gloves-shoes',mark:'red-shoes',prop:'speed-trail'},
 'olimar':{species:'tiny-space',head:'glass-helmet',hair:'antenna',gear:'space-suit',mark:'red-antenna',prop:'leaf-sprout'},
 'lucario':{species:'wolf',head:'ear-spikes',gear:'blue-fur',mark:'aura',prop:'chest-spike',tail:true},
 'rob':{species:'robot',head:'binocular',gear:'robot-body',mark:'red-eyes',prop:'base-treads'},
 'toon-link':{species:'elf',head:'cartoon-cap',gear:'green-tunic',mark:'big-eyes',prop:'short-sword',ears:true,size:.9},
 'mega-man':{species:'robot-hero',head:'blue-helmet',gear:'blue-armor',mark:'helmet-gem',prop:'arm-cannon'},
 'little-mac':{species:'boxer',head:'short-dark',gear:'boxing-kit',mark:'gloves',prop:'green-shorts'},
 'pac-man':{species:'orb',head:'round-yellow',gear:'yellow-body',mark:'mouth',prop:'boots'},
 'duck-hunt':{species:'duckdog',head:'duck-dog',gear:'feathers',mark:'collar',prop:'clay-pigeon'},
 'ryu':{species:'martial',head:'black-hair',gear:'white-gi',mark:'red-headband',prop:'gloves'},
 'ridley':{species:'dragon',head:'long-dragon',gear:'purple-scales',mark:'bone-wings',prop:'tail-blade',wings:true,tail:true,size:1.2},
 'banjo-kazooie':{species:'bearbird',head:'bear',gear:'brown-fur',mark:'backpack',prop:'bird-wing',tail:true},
 'goku':{species:'martial',head:'spiky-black',gear:'orange-gi',mark:'blue-sash',prop:'aura'},
 'ristar':{species:'star',head:'star-head',gear:'red-star-body',mark:'star-eyes',prop:'stretch-arms'},
 'toad':{species:'mushroom',head:'mushroom-cap',gear:'blue-vest',mark:'spots',prop:'vest'},
 'waluigi':{species:'tall-human',head:'purple-cap',hair:'brown',gear:'purple-overalls',mark:'angular-moustache',prop:'long-limbs'},
 'evil-ryu':{species:'martial',head:'wild-black',gear:'dark-gi',mark:'red-aura',prop:'torn-headband'},
 'tails':{species:'fox',head:'twin-tail',gear:'orange-pilot',mark:'white-muzzle',prop:'two-tails',tail:true},
 'knuckles':{species:'echidna',head:'red-dread',gear:'red-gloves',mark:'spiked-knuckles',prop:'white-crescent',tail:true},
 'mach-rider':{species:'rider',head:'full-helmet',gear:'motor-suit',mark:'visor',prop:'motor-bike'},
 'bomberman':{species:'bomber',head:'white-helmet',gear:'white-suit',mark:'black-face',prop:'bomb'},
 'krystal':{species:'fox',head:'blue-fox',gear:'tribal-armor',mark:'staff',prop:'crystal-staff',tail:true},
 'saki':{species:'soldier',head:'visor',gear:'blue-combat',mark:'red-scarf',prop:'energy-rifle'},
 'gooey':{species:'blob',head:'blob',gear:'blue-slime',mark:'long-tongue',prop:'round-hands'},
 'chun-li':{species:'fighter-woman',head:'hair-buns',gear:'blue-qipao',mark:'white-trim',prop:'spiked-bracelets'},
 'weegee':{species:'ghost-human',head:'green-cap-shadow',hair:'dark',gear:'green-overalls',mark:'glitch-eyes',prop:'ghost-flame'},
 'porky':{species:'mech-pilot',head:'pink-helmet',gear:'spider-mech',mark:'cockpit',prop:'mech-legs'},
 'rayman':{species:'limbless',head:'blond-tuft',gear:'purple-hood',mark:'red-scarf',prop:'floating-gloves'},
 'shadow':{species:'hedgehog',head:'black-red-spikes',gear:'black-shoes',mark:'red-stripes',prop:'gold-rings'},
 'geno':{species:'puppet',head:'blue-hood',gear:'wooden-cloak',mark:'star-buttons',prop:'magic-sleeve'},
 'snivy':{species:'serpent',head:'leaf-head',gear:'green-scales',mark:'yellow-collar',prop:'leaf-tail',tail:true},
 'phoenix-wright':{species:'lawyer',head:'black-spikes',gear:'blue-suit',mark:'red-tie',prop:'legal-file'},
 'ashley':{species:'witch',head:'black-hat',hair:'red',gear:'black-dress',mark:'red-ribbon',prop:'spellbook'},
 'petey-piranha':{species:'plant-monster',head:'piranha-flower',gear:'green-stem',mark:'white-petals',prop:'leaf-arms'},
 'tingle':{species:'balloon-man',head:'pointed-hood',gear:'green-suit',mark:'red-balloons',prop:'map'},
 'crash':{species:'bandicoot',head:'orange-spikes',gear:'jeans',mark:'fingerless-gloves',prop:'spin-shoes'},
 'klonoa':{species:'rabbit',head:'long-ears',gear:'blue-vest',mark:'red-scarf',prop:'wind-ring'},
 'shantae':{species:'dancer',head:'purple-ponytail',hair:'purple',gear:'red-harem',mark:'gold-belt',prop:'long-hair'},
 'agumon':{species:'dino',head:'reptile',gear:'orange-scales',mark:'green-back-scales',prop:'claws',tail:true},
 'tetromino':{species:'block',head:'square',gear:'colored-blocks',mark:'grid',prop:'cube'},
 'sukapon':{species:'toy-robot',head:'round-robot',gear:'red-blue-panels',mark:'joint-bolts',prop:'spring-arms'},
 'black-mage':{species:'mage',head:'wide-hat',gear:'blue-robe',mark:'glowing-eyes',prop:'staff'},
 'heracross':{species:'beetle',head:'horn',gear:'blue-shell',mark:'wing-covers',prop:'horn'},
 'goomba':{species:'mushroom-creature',head:'angry-mushroom',gear:'brown-body',mark:'frown',prop:'tiny-feet'},
 'patamon':{species:'bat-creature',head:'round-bat',gear:'orange-fur',mark:'blue-eyes',prop:'bat-wings',wings:true},
 'vegeta':{species:'martial',head:'widow-spikes',gear:'blue-under-suit',mark:'white-armor',prop:'gold-aura'},
 'dark-link':{species:'elf',head:'dark-cap',gear:'shadow-tunic',mark:'red-eyes',prop:'dark-sword',ears:true},
 'dante':{species:'hunter',head:'silver-hair',gear:'red-coat',mark:'belt',prop:'twin-pistols'},
 'balloon-fighter':{species:'balloon',head:'pilot-cap',gear:'blue-flight-suit',mark:'twin-balloons',prop:'air-pump',wings:true},
 'scizor':{species:'insect',head:'metal-pincers',gear:'red-metal',mark:'yellow-eyes',prop:'claw-arms'},
 'sans':{species:'skeleton',head:'skull',gear:'blue-hoodie',mark:'one-blue-eye',prop:'slippers',gloves:false}
};

function fallback(d,i){
 const archetype=d.archetype;
 const species={aerial:'human',brawler:'martial',zoner:'mage',heavy:'heavy-human',rush:'fighter-woman',sword:'knight',engineer:'robot',trickster:'clown',beast:'beast',gunner:'soldier',support:'priest'}[archetype]||'human';
 return {species,head:['spikes','hood','helmet','cap','hair'][i%5],gear:archetype,mark:'sigil-'+(i%7),prop:archetype==='sword'?'sword':archetype==='gunner'?'blaster':'focus'};
}
const palette = ['#f2c15d','#6ed4c8','#e59ac0','#9b91e8'];
const fxByArchetype={aerial:'wind',brawler:'impact',zoner:'arcane',heavy:'quake',rush:'speed',sword:'slash',engineer:'tech',trickster:'chaos',beast:'nature',gunner:'plasma',support:'light'};
const motionByArchetype={
 aerial:{idleBob:1.25,idleLean:-.03,backArm:-.08,frontArm:-.08},
 brawler:{idleBob:.65,idleLean:.03,backArm:.22,frontArm:-.28},
 zoner:{idleBob:.45,idleLean:-.02,backArm:-.05,frontArm:-.35,weaponReady:-.22},
 heavy:{idleBob:.35,idleLean:.08,backArm:.35,frontArm:-.42,weaponReady:.08},
 rush:{idleBob:1.1,idleLean:-.16,backArm:-.18,frontArm:-.25},
 sword:{idleBob:.5,idleLean:-.04,backArm:.12,frontArm:-.35,weaponReady:-.62},
 engineer:{idleBob:.35,idleLean:0,backArm:.08,frontArm:-.22,weaponReady:-.1},
 trickster:{idleBob:.85,idleLean:.08,backArm:.32,frontArm:-.08},
 beast:{idleBob:.6,idleLean:.04,backArm:.28,frontArm:-.18},
 gunner:{idleBob:.35,idleLean:-.08,backArm:-.08,frontArm:-.45,weaponReady:-.2},
 support:{idleBob:.6,idleLean:0,backArm:.05,frontArm:-.3,weaponReady:-.35}
};
const motionOverrides={
 mario:{idleBob:1.35,idleLean:-.02,backArm:.25,frontArm:-.24},
 'donkey-kong':{idleBob:.35,idleLean:.08,backArm:.55,frontArm:-.5},
 link:{idleBob:.55,idleLean:-.03,backArm:.18,frontArm:-.45,weaponReady:-.65},
 samus:{idleBob:.28,idleLean:-.08,backArm:.15,frontArm:-.52,weaponReady:-.3},
 yoshi:{idleBob:1.2,idleLean:0,backArm:.12,frontArm:-.12},
 kirby:{idleBob:1.8,idleLean:0,backArm:.0,frontArm:0},
 fox:{idleBob:.55,idleLean:-.12,backArm:-.08,frontArm:-.42,weaponReady:-.25},
 pikachu:{idleBob:1.55,idleLean:-.08,backArm:.08,frontArm:-.12},
 luigi:{idleBob:.8,idleLean:-.06,backArm:.12,frontArm:-.2},
 'captain-falcon':{idleBob:.35,idleLean:-.08,backArm:.42,frontArm:-.38},
 bowser:{idleBob:.3,idleLean:.1,backArm:.52,frontArm:-.48},
 marth:{idleBob:.4,idleLean:-.06,backArm:.08,frontArm:-.48,weaponReady:-.7},
 ganondorf:{idleBob:.25,idleLean:.13,backArm:.5,frontArm:-.55},
 mewtwo:{idleBob:.55,idleLean:-.08,backArm:.12,frontArm:-.62,weaponReady:-.25},
 'meta-knight':{idleBob:.5,idleLean:-.1,backArm:.32,frontArm:-.62,weaponReady:-.75},
 snake:{idleBob:.25,idleLean:-.12,backArm:-.2,frontArm:-.62,weaponReady:-.25},
 sonic:{idleBob:.85,idleLean:-.22,backArm:-.38,frontArm:-.2},
 lucario:{idleBob:.55,idleLean:-.08,backArm:.38,frontArm:-.48},
 rob:{idleBob:.2,idleLean:0,backArm:.08,frontArm:-.3},
 'little-mac':{idleBob:.35,idleLean:-.12,backArm:-.75,frontArm:-.9},
 'banjo-kazooie':{idleBob:.65,idleLean:-.02,backArm:.2,frontArm:-.2},
 'black-mage':{idleBob:.4,idleLean:-.08,backArm:-.2,frontArm:-.4,weaponReady:-.6},
 sans:{idleBob:.25,idleLean:.12,backArm:.2,frontArm:.08,weaponReady:.12},
 dante:{idleBob:.45,idleLean:-.08,backArm:-.2,frontArm:-.55,weaponReady:-.2}
};
const fxOverrides={
 mario:'fire','donkey-kong':'quake',link:'slash',samus:'plasma',yoshi:'nature',kirby:'star',fox:'plasma',pikachu:'electric',
 luigi:'wind',ness:'psychic','captain-falcon':'fire',jigglypuff:'music',peach:'heart',bowser:'fire','ice-climbers':'ice','dr-mario':'light',
 pichu:'electric',falco:'plasma',marth:'slash',ganondorf:'dark',mewtwo:'psychic','mr-game-watch':'ink','meta-knight':'wind',wario:'impact',
 snake:'tech',lucas:'psychic',sonic:'speed',olimar:'nature',lucario:'aura',rob:'tech','toon-link':'slash','mega-man':'plasma',
 'little-mac':'impact','pac-man':'retro','duck-hunt':'retro',ryu:'ki',ridley:'plasma','banjo-kazooie':'nature',goku:'ki',ristar:'star',
 toad:'nature',waluigi:'chaos','evil-ryu':'dark',tails:'wind',knuckles:'quake','mach-rider':'speed',bomberman:'explosion',
 krystal:'ice',saki:'plasma',gooey:'goo','chun-li':'ki',weegee:'glitch',porky:'tech',rayman:'wind',shadow:'chaos',geno:'star',
 snivy:'nature','phoenix-wright':'objection',ashley:'arcane','petey-piranha':'nature',tingle:'wind',crash:'impact',klonoa:'wind',
 shantae:'arcane',agumon:'fire',tetromino:'grid',sukapon:'impact','black-mage':'arcane',heracross:'nature',goomba:'impact',
 patamon:'wind',vegeta:'ki','dark-link':'dark',dante:'dark','balloon-fighter':'wind',scizor:'metal',sans:'blue-magic'
};
const rigByArchetype={
 aerial:{width:.91,height:1.04,head:1.08,torsoWidth:.88,torsoHeight:.92,armLength:.92,armWidth:.9,legLength:1.05,legWidth:.9,legSpread:1.05},
 brawler:{width:1,height:1,head:1,torsoWidth:1.02,torsoHeight:1,armLength:1.02,armWidth:1.04,legLength:1,legWidth:1,legSpread:1},
 zoner:{width:.94,height:1.02,head:1.02,torsoWidth:.94,torsoHeight:1.03,armLength:1,armWidth:.92,legLength:1,legWidth:.9,legSpread:1},
 heavy:{width:1.12,height:1.02,head:.98,torsoWidth:1.16,torsoHeight:1.02,armLength:1.12,armWidth:1.22,legLength:1.08,legWidth:1.2,legSpread:1.15},
 rush:{width:.92,height:1.04,head:1.02,torsoWidth:.9,torsoHeight:.94,armLength:.98,armWidth:.88,legLength:1.08,legWidth:.9,legSpread:1.02},
 sword:{width:.98,height:1.03,head:.95,torsoWidth:.94,torsoHeight:1.02,armLength:1.07,armWidth:.88,legLength:1.04,legWidth:.9,legSpread:1},
 engineer:{width:1.04,height:1.02,head:1.02,torsoWidth:1.12,torsoHeight:1.02,armLength:1.02,armWidth:1.16,legLength:1.02,legWidth:1.14,legSpread:1.1},
 trickster:{width:.94,height:1.05,head:1.04,torsoWidth:.91,torsoHeight:.98,armLength:1.08,armWidth:.88,legLength:1.06,legWidth:.88,legSpread:1},
 beast:{width:1.08,height:1,head:1.14,torsoWidth:1.08,torsoHeight:1,armLength:1.04,armWidth:1.12,legLength:1.02,legWidth:1.1,legSpread:1.12},
 gunner:{width:.98,height:1.02,head:.98,torsoWidth:.96,torsoHeight:1.02,armLength:1.06,armWidth:.92,legLength:1.02,legWidth:.94,legSpread:1},
 support:{width:.95,height:1.03,head:1.06,torsoWidth:.92,torsoHeight:.98,armLength:.96,armWidth:.9,legLength:1.04,legWidth:.92,legSpread:1}
};
const rigOverrides={
 mario:{head:1.08,torsoWidth:1.08,torsoHeight:.95,armWidth:1.12,legLength:.92,legWidth:1.1},
 'donkey-kong':{width:1.18,height:1.08,head:1.08,torsoWidth:1.28,torsoHeight:1.12,armLength:1.3,armWidth:1.4,legLength:1.04,legWidth:1.35,legSpread:1.25},
 link:{head:.94,torsoWidth:.9,torsoHeight:1.05,armLength:1.1,armWidth:.86,legLength:1.12,legWidth:.88,legSpread:.96},
 samus:{width:1.1,height:1.08,head:.92,torsoWidth:1.18,torsoHeight:1.08,armLength:1.08,armWidth:1.25,legLength:1.06,legWidth:1.18,legSpread:1.12},
 yoshi:{width:1.08,head:1.18,torsoWidth:1.12,torsoHeight:.9,armLength:.95,armWidth:1.06,legLength:.88,legWidth:1.1,legSpread:1.18},
 kirby:{width:.82,height:.82,head:1.3,torsoWidth:1.18,torsoHeight:1.15,armLength:.72,armWidth:1.05,legLength:.72,legWidth:1.2,legSpread:1.3},
 pikachu:{width:.86,height:.9,head:1.12,torsoWidth:.92,torsoHeight:.88,armLength:.78,armWidth:.9,legLength:.88,legWidth:1.0,legSpread:1.2},
 luigi:{height:1.08,head:1.02,torsoWidth:.91,torsoHeight:1.02,armLength:1.05,legLength:1.14,legWidth:.9,legSpread:.96},
 peach:{width:.96,height:1.02,head:1.05,torsoWidth:.82,torsoHeight:.95,armLength:.92,armWidth:.82,legLength:1.08,legWidth:.84,legSpread:.9},
 bowser:{width:1.24,height:1.12,head:1.05,torsoWidth:1.32,torsoHeight:1.14,armLength:1.15,armWidth:1.36,legLength:1.02,legWidth:1.4,legSpread:1.28},
 "captain-falcon":{height:1.08,head:.94,torsoWidth:1.02,torsoHeight:1.1,armLength:1.1,armWidth:.98,legLength:1.12,legWidth:.95},
 marth:{height:1.06,head:.91,torsoWidth:.9,torsoHeight:1.06,armLength:1.12,armWidth:.82,legLength:1.12,legWidth:.84},
 ganondorf:{width:1.18,height:1.08,head:1.03,torsoWidth:1.22,torsoHeight:1.12,armLength:1.14,armWidth:1.28,legLength:1.08,legWidth:1.2,legSpread:1.18},
 mewtwo:{width:.96,height:1.1,head:1.08,torsoWidth:.82,torsoHeight:1.1,armLength:1.08,armWidth:.78,legLength:1.12,legWidth:.82,legSpread:.92},
 "meta-knight":{width:.86,height:.88,head:1.12,torsoWidth:1.08,torsoHeight:.88,armLength:.9,armWidth:1.08,legLength:.82,legWidth:1.16,legSpread:1.18},
 sonic:{width:.98,height:1.03,head:1.14,torsoWidth:.84,torsoHeight:.9,armLength:1.05,armWidth:.82,legLength:1.18,legWidth:.86,legSpread:1.02},
 lucario:{height:1.06,head:1.1,torsoWidth:.9,torsoHeight:1.04,armLength:1.12,armWidth:.9,legLength:1.12,legWidth:.92,legSpread:1.02},
 rob:{width:1.04,height:1.04,head:1.12,torsoWidth:1.22,torsoHeight:1.08,armLength:1.04,armWidth:1.18,legLength:1.06,legWidth:1.12,legSpread:1.2},
 "little-mac":{width:.9,height:.97,head:.94,torsoWidth:.9,torsoHeight:1.0,armLength:1.02,armWidth:1.1,legLength:1.0,legWidth:1.04,legSpread:.95},
 ridley:{width:1.2,height:1.18,head:1.08,torsoWidth:1.02,torsoHeight:1.04,armLength:1.26,armWidth:1.08,legLength:1.18,legWidth:1.02,legSpread:1.16},
 'banjo-kazooie':{width:1.12,head:1.15,torsoWidth:1.12,torsoHeight:1.02,armLength:1.04,armWidth:1.15,legLength:.98,legWidth:1.16,legSpread:1.2},
 'little-mac':{width:.9,height:.96,head:.94,torsoWidth:.9,torsoHeight:1.0,armLength:1.02,armWidth:1.1,legLength:1.0,legWidth:1.04,legSpread:.95},
 'mr-game-watch':{width:.9,height:.96,head:1.04,torsoWidth:.84,torsoHeight:1.12,armLength:.86,armWidth:.72,legLength:1.0,legWidth:.7,legSpread:.88},
 sans:{width:.88,height:.92,head:1.14,torsoWidth:.86,torsoHeight:.92,armLength:.86,armWidth:.82,legLength:.78,legWidth:.82,legSpread:.9}
};
function mix(hex,other,ratio){
 const a=[1,3,5].map(n=>parseInt(hex.slice(n,n+2),16)),b=[1,3,5].map(n=>parseInt(other.slice(n,n+2),16));
 return '#'+a.map((v,i)=>Math.round(v*(1-ratio)+b[i]*ratio).toString(16).padStart(2,'0')).join('');
}
export const VISUALS=Object.fromEntries(FIGHTERS.map((d,i)=>{
 const v={...fallback(d,i),...(design[d.id]||{})};
 return [d.id,{...v,id:d.id,archetype:d.archetype,rig:{...(rigByArchetype[d.archetype]||rigByArchetype.brawler),...(rigOverrides[d.id]||{})},motion:{...(motionByArchetype[d.archetype]||motionByArchetype.brawler),...(motionOverrides[d.id]||{})},blinkOffset:(i%13)*.23,fx:fxOverrides[d.id]||fxByArchetype[d.archetype]||'impact',color:d.color,light:mix(d.color,'#ffffff',.42),shade:mix(d.color,'#10182b',.48),accent:palette[i%palette.length],size:v.size||1}];
}));
export function visual(id,variant=0){
 const v=VISUALS[id]||VISUALS[FIGHTERS[0].id];
 if(!variant)return v;
 const tint=['#e7edf8','#f0b16a','#a990e8'][((variant-1)%3)];
 return {...v,color:mix(v.color,tint,.42),light:mix(mix(v.color,tint,.42),'#ffffff',.42),shade:mix(mix(v.color,tint,.42),'#10182b',.48)};
}
