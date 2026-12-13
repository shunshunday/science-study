import {FIGHTERS,fighter} from '../catalog/fighters.js';
import {getFormDefinition} from '../catalog/fighter-forms.js';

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
 'sans':{species:'skeleton',head:'skull',gear:'blue-hoodie',mark:'one-blue-eye',prop:'slippers',gloves:false},
 'nega-shantae':{species:'dancer',head:'purple-ponytail',hair:'black',gear:'dark-harem',mark:'red-aura',prop:'dark-flame',size:1}
};

const missingVisualDesigns=FIGHTERS.filter(d=>!design[d.id]);
if(missingVisualDesigns.length)throw new Error('Missing character-specific art profiles: '+missingVisualDesigns.map(d=>d.id).join(', '));

function fallback(d,i){
 const archetype=d.archetype;
 const species={aerial:'human',brawler:'martial',zoner:'mage',heavy:'heavy-human',rush:'fighter-woman',sword:'knight',engineer:'robot',trickster:'clown',beast:'beast',gunner:'soldier',support:'priest'}[archetype]||'human';
 return {species,head:['spikes','hood','helmet','cap','hair'][i%5],gear:archetype,mark:'sigil-'+(i%7),prop:archetype==='sword'?'sword':archetype==='gunner'?'blaster':'focus'};
}
const palette = ['#f2c15d','#6ed4c8','#e59ac0','#9b91e8'];
// Character identity accents: the old rotating palette made signature hats,
// gloves and armor read as the wrong character even when the body color matched.
const identityAccent={
 mario:'#d9433f','donkey-kong':'#d94b45',link:'#3d9859',samus:'#e69a42',yoshi:'#d84d4d',
 kirby:'#d95778',fox:'#d94c4c',pikachu:'#e8c83e',luigi:'#3e9b59',ness:'#e2c44e',
 'captain-falcon':'#e3bd4d',jigglypuff:'#e77eaa',peach:'#e6c35e',bowser:'#e4c35c',
 'ice-climbers':'#e8e4dc','dr-mario':'#d94a4a',pichu:'#e5bd43',falco:'#d9dce2',
 marth:'#d9c08a',ganondorf:'#c79a4a',mewtwo:'#a78bd4','mr-game-watch':'#242832',
 'meta-knight':'#d5bd72',wario:'#f0cf42',snake:'#8798a9',lucas:'#d95b55',
 sonic:'#d94d4d',olimar:'#e9e5d6',lucario:'#d9dce4',rob:'#d84b4b',
 'toon-link':'#d9b34c','mega-man':'#e2c45c','little-mac':'#d94d4d',
 'pac-man':'#e9cb43','duck-hunt':'#d8b35a',ryu:'#d84c4c',ridley:'#d7c6dc',
 'banjo-kazooie':'#d84d43',goku:'#2878d0',ristar:'#e8d04b',toad:'#d94d4d',
 waluigi:'#a47acb','evil-ryu':'#a9363e',tails:'#e4a348',knuckles:'#e04b45',
 'mach-rider':'#e3c34c',bomberman:'#d94b4b',krystal:'#5b9ac4',saki:'#d84d4d',
 gooey:'#e8d85a','chun-li':'#d9b85c',weegee:'#4a9d63',porky:'#d95b88',
 rayman:'#e3c34c',shadow:'#e04a42',geno:'#e8d06c',snivy:'#d9c54e',
 'phoenix-wright':'#d94a4a',ashley:'#c84a4d','petey-piranha':'#e9d8b5',
 tingle:'#d84d4d',crash:'#e47a37',klonoa:'#d84d4d',shantae:'#d8b44c',
 agumon:'#e9a13f',tetromino:'#e5d1f0',sukapon:'#d94b4b','black-mage':'#e3c35c',
 heracross:'#d9c75a',goomba:'#8a6548',patamon:'#8fc5e7',vegeta:'#d8dce5',
 'dark-link':'#b7444a',dante:'#a64d4d','balloon-fighter':'#d94b4b',
 scizor:'#d9c64c',sans:'#5d86b7','nega-shantae':'#a85dc0'
};
const fxByArchetype={aerial:'wind',brawler:'impact',zoner:'arcane',heavy:'quake',rush:'speed',sword:'slash',engineer:'tech',trickster:'chaos',beast:'nature',gunner:'plasma',support:'light'};
const motionByArchetype={
 aerial:{idleBob:1.25,idleLean:-.03,backArm:-.08,frontArm:-.08,attackLean:-.1,airCurl:-.55,specialLean:-.2},
 brawler:{idleBob:.65,idleLean:.03,backArm:.22,frontArm:-.28,attackLean:-.14,attackReach:-.18,smashLean:-.24,specialLean:-.12},
 zoner:{idleBob:.45,idleLean:-.02,backArm:-.05,frontArm:-.35,weaponReady:-.22,attackLean:-.06,weaponStrike:-.42,specialLean:-.25},
 heavy:{idleBob:.35,idleLean:.08,backArm:.35,frontArm:-.42,weaponReady:.08,attackLean:.12,attackReach:.2,smashLean:-.42,specialLean:.16},
 rush:{idleBob:1.1,idleLean:-.16,backArm:-.18,frontArm:-.25,attackLean:-.2,attackReach:-.28,airCurl:-.5,dodgeTilt:-.35},
 sword:{idleBob:.5,idleLean:-.04,backArm:.12,frontArm:-.35,weaponReady:-.62,attackLean:-.08,weaponStrike:-.5,smashLean:-.18,specialLean:-.15},
 engineer:{idleBob:.35,idleLean:0,backArm:.08,frontArm:-.22,weaponReady:-.1,attackLean:-.04,weaponStrike:-.25,specialLean:-.3},
 trickster:{idleBob:.85,idleLean:.08,backArm:.32,frontArm:-.08,attackLean:-.12,attackReach:-.1,airCurl:-.35,dodgeTilt:-.42},
 beast:{idleBob:.6,idleLean:.04,backArm:.28,frontArm:-.18,attackLean:.12,attackReach:.18,smashLean:-.22,airCurl:.18},
 gunner:{idleBob:.35,idleLean:-.08,backArm:-.08,frontArm:-.45,weaponReady:-.2,attackLean:-.1,weaponStrike:-.35,specialLean:-.28},
 support:{idleBob:.6,idleLean:0,backArm:.05,frontArm:-.3,weaponReady:-.35,attackLean:-.05,weaponStrike:-.3,specialLean:-.28}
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
 dante:{idleBob:.45,idleLean:-.08,backArm:-.2,frontArm:-.55,weaponReady:-.2},
 ness:{idleBob:.35,idleLean:-.02,backArm:.15,frontArm:-.35,attackLean:-.18,attackReach:-.2,smashLean:-.25},
 jigglypuff:{idleBob:2.1,idleLean:0,backArm:.02,frontArm:-.02,airCurl:-.62,dodgeTilt:-.25},
 peach:{idleBob:.9,idleLean:-.03,backArm:.18,frontArm:-.2,attackLean:-.08,attackReach:-.15,specialLean:-.08},
 'ice-climbers':{idleBob:.45,idleLean:.04,backArm:.48,frontArm:-.42,attackLean:.08,attackReach:.22,smashLean:-.3},
 pichu:{idleBob:1.8,idleLean:-.12,backArm:.05,frontArm:-.1,attackLean:-.22,attackReach:-.3,airCurl:-.5},
 falco:{idleBob:.45,idleLean:-.1,backArm:-.15,frontArm:-.52,weaponReady:-.32,attackLean:-.08,weaponStrike:-.5},
 wario:{idleBob:.35,idleLean:.14,backArm:.45,frontArm:-.42,attackLean:.18,attackReach:.08,smashLean:-.4},
 lucas:{idleBob:.8,idleLean:-.05,backArm:.12,frontArm:-.3,attackLean:-.12,attackReach:-.18,specialLean:-.22},
 olimar:{idleBob:.45,idleLean:-.04,backArm:-.08,frontArm:-.4,weaponReady:-.5,attackLean:-.12,weaponStrike:-.4},
 'toon-link':{idleBob:.65,idleLean:-.04,backArm:.15,frontArm:-.52,weaponReady:-.65,attackLean:-.1,weaponStrike:-.62},
 'mega-man':{idleBob:.35,idleLean:-.08,backArm:-.05,frontArm:-.55,weaponReady:-.25,attackLean:-.1,weaponStrike:-.55,specialLean:-.25},
 'pac-man':{idleBob:.95,idleLean:0,backArm:.1,frontArm:-.1,attackLean:-.15,attackReach:-.2,airCurl:-.4},
 'duck-hunt':{idleBob:.55,idleLean:-.02,backArm:.24,frontArm:-.15,attackLean:.06,attackReach:-.2,specialLean:-.12},
 ryu:{idleBob:.3,idleLean:-.1,backArm:-.78,frontArm:-.62,attackLean:-.24,attackReach:-.32,smashLean:-.38,specialLean:-.3},
 'banjo-kazooie':{idleBob:.75,idleLean:.02,backArm:.3,frontArm:-.18,attackLean:.08,attackReach:.18,smashLean:-.24},
 goku:{idleBob:.75,idleLean:-.1,backArm:-.55,frontArm:-.42,attackLean:-.25,attackReach:-.32,smashLean:-.4,specialLean:-.35},
 toad:{idleBob:1.1,idleLean:-.08,backArm:.05,frontArm:-.08,attackLean:-.16,attackReach:-.2},
 waluigi:{idleBob:.45,idleLean:.16,backArm:.5,frontArm:-.35,attackLean:-.12,attackReach:-.22,dodgeTilt:-.5},
 tails:{idleBob:.9,idleLean:-.05,backArm:.18,frontArm:-.12,attackLean:-.1,attackReach:-.18,airCurl:-.3},
 knuckles:{idleBob:.45,idleLean:.1,backArm:.45,frontArm:-.65,attackLean:-.22,attackReach:-.35,smashLean:-.4},
 'mach-rider':{idleBob:.2,idleLean:-.12,backArm:-.32,frontArm:-.5,weaponReady:-.28,attackLean:-.05,weaponStrike:-.38},
 bomberman:{idleBob:.45,idleLean:0,backArm:.2,frontArm:-.2,attackLean:-.1,attackReach:-.1,specialLean:-.32},
 krystal:{idleBob:.55,idleLean:-.04,backArm:.28,frontArm:-.62,weaponReady:-.7,attackLean:-.08,weaponStrike:-.58},
 saki:{idleBob:.25,idleLean:-.12,backArm:-.18,frontArm:-.6,weaponReady:-.22,attackLean:-.05,weaponStrike:-.46},
 gooey:{idleBob:1.1,idleLean:0,backArm:.1,frontArm:-.08,attackLean:-.2,attackReach:-.25,airCurl:-.5},
 'chun-li':{idleBob:.45,idleLean:-.08,backArm:-.5,frontArm:-.42,attackLean:-.25,attackReach:-.3,smashLean:-.34},
 weegee:{idleBob:.25,idleLean:.18,backArm:.5,frontArm:-.18,attackLean:.1,attackReach:-.08,specialLean:-.3},
 porky:{idleBob:.16,idleLean:0,backArm:.08,frontArm:-.18,weaponReady:-.12,attackLean:-.08,weaponStrike:-.28},
 rayman:{idleBob:.95,idleLean:0,backArm:.22,frontArm:-.1,attackLean:-.2,attackReach:-.28,airCurl:-.48},
 shadow:{idleBob:.72,idleLean:-.24,backArm:-.42,frontArm:-.18,attackLean:-.28,attackReach:-.3,airCurl:-.56},
 geno:{idleBob:.5,idleLean:-.05,backArm:-.18,frontArm:-.45,weaponReady:-.42,attackLean:-.15,weaponStrike:-.48,specialLean:-.3},
 snivy:{idleBob:1.2,idleLean:-.08,backArm:.02,frontArm:-.1,attackLean:-.14,attackReach:-.18,airCurl:-.34},
 'phoenix-wright':{idleBob:.35,idleLean:-.08,backArm:.1,frontArm:-.5,weaponReady:-.2,attackLean:-.12,attackReach:-.18,specialLean:-.42},
 ashley:{idleBob:.42,idleLean:-.12,backArm:-.12,frontArm:-.42,weaponReady:-.58,attackLean:-.04,weaponStrike:-.32,specialLean:-.4},
 'petey-piranha':{idleBob:.32,idleLean:.05,backArm:.5,frontArm:-.38,attackLean:.18,attackReach:.22,smashLean:-.35},
 tingle:{idleBob:1.1,idleLean:.12,backArm:.4,frontArm:-.12,attackLean:-.08,attackReach:-.08,dodgeTilt:-.35},
 crash:{idleBob:1.0,idleLean:-.14,backArm:.5,frontArm:-.45,attackLean:-.28,attackReach:-.32,airCurl:-.5},
 klonoa:{idleBob:1.15,idleLean:-.08,backArm:.1,frontArm:-.08,attackLean:-.14,attackReach:-.22,airCurl:-.5},
 agumon:{idleBob:.7,idleLean:.02,backArm:.2,frontArm:-.15,attackLean:.2,attackReach:.24,smashLean:-.3},
 heracross:{idleBob:.3,idleLean:.12,backArm:.4,frontArm:-.35,attackLean:.2,attackReach:.18,smashLean:-.38},
 goomba:{idleBob:.55,idleLean:0,backArm:0,frontArm:0,attackLean:-.16,attackReach:-.1},
 patamon:{idleBob:1.2,idleLean:-.05,backArm:.15,frontArm:-.05,attackLean:-.12,attackReach:-.18,airCurl:-.5},
 vegeta:{idleBob:.28,idleLean:-.15,backArm:-.65,frontArm:-.55,attackLean:-.28,attackReach:-.34,smashLean:-.4,specialLean:-.38},
 'dark-link':{idleBob:.5,idleLean:-.1,backArm:.15,frontArm:-.55,weaponReady:-.65,attackLean:-.12,weaponStrike:-.58},
 'balloon-fighter':{idleBob:1.1,idleLean:-.02,backArm:.02,frontArm:-.02,attackLean:-.12,attackReach:-.12,airCurl:-.25},
 scizor:{idleBob:.35,idleLean:.1,backArm:.3,frontArm:-.55,attackLean:-.12,attackReach:-.28,smashLean:-.32},
 tetromino:{idleBob:.12,idleLean:0,backArm:0,frontArm:0,attackLean:-.05,attackReach:-.08},
 sukapon:{idleBob:.85,idleLean:0,backArm:.2,frontArm:-.2,attackLean:-.16,attackReach:-.18}
};
function stableFighterHash(id){
 let h=2166136261;for(let i=0;i<id.length;i++){h^=id.charCodeAt(i);h=Math.imul(h,16777619);}
 return h>>>0;
}
for(const d of FIGHTERS){
 const h=stableFighterHash(d.id);
 if(!motionOverrides[d.id]){
  motionOverrides[d.id]={idleBob:.35+(h%11)*.075,idleLean:(((h>>>4)%9)-4)*.028,backArm:(((h>>>8)%13)-6)*.075,frontArm:(((h>>>12)%13)-6)*.07,attackLean:(((h>>>16)%9)-4)*.045,attackReach:(((h>>>20)%9)-4)*.06,weaponReady:(((h>>>24)%9)-4)*.055,weaponStrike:(((h>>>5)%9)-4)*.06,smashLean:(((h>>>9)%9)-4)*.065,specialLean:(((h>>>14)%9)-4)*.055,airCurl:(((h>>>18)%9)-4)*.06,dodgeTilt:(((h>>>22)%9)-4)*.06};
 }
}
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
const ALT_LOOKS={"mario":[{"color":"#f3eee1","accent":"#c84d42","fx":"fire","gear":"lab-coat","mark":"M"},{"color":"#edc64d","accent":"#5d438d","fx":"impact","gear":"purple-overalls","mark":"zigzag"},{"color":"#3f78b9","accent":"#e4e9ee","fx":"plasma","gear":"blue-armor","mark":"M"}],"donkey-kong":[{"color":"#554339","accent":"#c0b4a0","fx":"impact","gear":"fur","mark":"DK"},{"color":"#d8c09a","accent":"#6f8299","fx":"ice","gear":"winter-parka","mark":"DK"},{"color":"#ad4644","accent":"#e7d2a7","fx":"fire","gear":"fur","mark":"DK"}],"link":[{"color":"#414252","accent":"#c05e65","fx":"dark","gear":"shadow-tunic","mark":"red-eyes"},{"color":"#d4d9db","accent":"#6d94a0","fx":"ice","gear":"tribal-armor","mark":"triangle"},{"color":"#cfae56","accent":"#4c78a5","fx":"light","gear":"royal-tunic","mark":"triangle"}],"samus":[{"color":"#5b91bd","accent":"#c5e8eb","fx":"plasma","gear":"blue-armor","mark":"glow"},{"color":"#8166a2","accent":"#d8b6e0","fx":"dark","gear":"dark-armor","mark":"glow"},{"color":"#c5cdd5","accent":"#d74f4e","fx":"metal","gear":"power-suit","mark":"glow"}],"yoshi":[{"color":"#d54b4c","accent":"#f2e9dd","fx":"fire","gear":"saddle","mark":"red-shell"},{"color":"#4a91c9","accent":"#f3eee1","fx":"ice","gear":"saddle","mark":"red-shell"},{"color":"#e5c747","accent":"#e9e0cf","fx":"star","gear":"saddle","mark":"red-shell"}],"kirby":[{"color":"#e5d9a9","accent":"#d44f68","fx":"star","gear":"pink-body","mark":"cheeks"},{"color":"#7eb77c","accent":"#d65b6c","fx":"nature","gear":"pink-body","mark":"cheeks"},{"color":"#7eb5d5","accent":"#d24b62","fx":"ice","gear":"pink-body","mark":"cheeks"}],"fox":[{"color":"#aeb8c3","accent":"#a64c4d","fx":"plasma","gear":"flight-jacket","mark":"comms"},{"color":"#b6a19c","accent":"#d2b96d","fx":"fire","gear":"flight-suit","mark":"feathers"},{"color":"#d8dde0","accent":"#5788b8","fx":"ice","gear":"flight-jacket","mark":"comms"}],"pikachu":[{"color":"#dfe4e1","accent":"#d64e4c","fx":"electric","gear":"electric","mark":"cheeks"},{"color":"#e6aabe","accent":"#f3d16d","fx":"heart","gear":"electric","mark":"cheeks"},{"color":"#999da8","accent":"#e8ce6d","fx":"electric","gear":"electric","mark":"cheeks"}],"peach":[{"color":"#e5a04b","accent":"#f3dfb1","hair":"gold","fx":"heart","gear":"royal-gown","mark":"gem"},{"color":"#d9e2e9","accent":"#91b4d0","hair":"white","fx":"ice","gear":"royal-gown","mark":"gem"},{"color":"#b88ac4","accent":"#f1d8e7","hair":"purple","fx":"arcane","gear":"royal-gown","mark":"gem"}],"bowser":[{"color":"#dedfd8","accent":"#939ba7","fx":"ice","gear":"spiked-shell","mark":"belly"},{"color":"#496d9f","accent":"#d7ddea","fx":"ice","gear":"spiked-shell","mark":"belly"},{"color":"#292d3a","accent":"#c74d53","fx":"dark","gear":"spiked-shell","mark":"belly"}],"sonic":[{"color":"#d8dbdf","accent":"#cf4f4e","fx":"light","gear":"gloves-shoes","mark":"red-shoes"},{"color":"#252a36","accent":"#d5b861","fx":"chaos","gear":"black-shoes","mark":"red-stripes"},{"color":"#c99b4c","accent":"#f5e7c7","fx":"star","gear":"gloves-shoes","mark":"red-shoes"}],"lucario":[{"color":"#a1a0ad","accent":"#b9a9d6","fx":"aura","gear":"blue-fur","mark":"aura"},{"color":"#e5e3d9","accent":"#ae8f7b","fx":"light","gear":"blue-fur","mark":"aura"},{"color":"#37577d","accent":"#8ce0e7","fx":"psychic","gear":"blue-fur","mark":"aura"}],"shantae":[{"color":"#29283a","accent":"#c6a8e6","hair":"purple","fx":"dark","gear":"black-dress","mark":"red-ribbon"},{"color":"#d5a748","accent":"#714f9d","hair":"gold","fx":"arcane","gear":"red-harem","mark":"gold-belt"},{"color":"#5b87b0","accent":"#e8d8bd","hair":"blue","fx":"ice","gear":"red-harem","mark":"gold-belt"}],"geno":[{"color":"#d9e1e8","accent":"#e2cb73","fx":"light","gear":"wooden-cloak","mark":"star-buttons"},{"color":"#9b5c57","accent":"#e8bf6b","fx":"fire","gear":"wooden-cloak","mark":"star-buttons"},{"color":"#344477","accent":"#e6d16e","fx":"star","gear":"wooden-cloak","mark":"star-buttons"}],"sans":[{"color":"#d7d8d2","accent":"#a8a8b0","fx":"light","gear":"blue-hoodie","mark":"one-blue-eye"},{"color":"#343642","accent":"#8bcdf4","fx":"blue-magic","gear":"blue-hoodie","mark":"one-blue-eye"},{"color":"#80657b","accent":"#e8c88f","fx":"dark","gear":"blue-hoodie","mark":"one-blue-eye"}],"marth":[{"color":"#b44e5a","accent":"#ead9b9","fx":"slash","gear":"royal-tunic","mark":"cape"},{"color":"#785f9b","accent":"#e4d0e0","fx":"arcane","gear":"royal-tunic","mark":"cape"},{"color":"#e2e5e8","accent":"#859eb7","fx":"light","gear":"royal-tunic","mark":"cape"}],"mewtwo":[{"color":"#d7d6d2","accent":"#aaa8ba","fx":"light","gear":"smooth-lilac","mark":"forehead"},{"color":"#4c4b58","accent":"#bd7c8b","fx":"dark","gear":"smooth-lilac","mark":"forehead"},{"color":"#94a7ac","accent":"#e0d7b8","fx":"psychic","gear":"smooth-lilac","mark":"forehead"}],"meta-knight":[{"color":"#c0cad4","accent":"#ae9865","fx":"light","gear":"blue-armor","mark":"bat-wings"},{"color":"#9b4e61","accent":"#e3d0c1","fx":"dark","gear":"dark-armor","mark":"bat-wings"},{"color":"#5487ba","accent":"#e7c95c","fx":"slash","gear":"blue-armor","mark":"bat-wings"}],"mega-man":[{"color":"#d7dce3","accent":"#d84e4d","fx":"metal","gear":"blue-armor","mark":"helmet-gem"},{"color":"#a2a3b0","accent":"#d6b15c","fx":"tech","gear":"blue-armor","mark":"helmet-gem"},{"color":"#4c899b","accent":"#e4e7dd","fx":"ice","gear":"blue-armor","mark":"helmet-gem"}],"ryu":[{"color":"#303746","accent":"#c84b4e","fx":"dark","gear":"dark-gi","mark":"red-headband"},{"color":"#d7d4c7","accent":"#719a98","fx":"wind","gear":"white-gi","mark":"red-headband"},{"color":"#7a4e69","accent":"#dac38f","fx":"chaos","gear":"dark-gi","mark":"red-aura"}],"ridley":[{"color":"#d8d4dc","accent":"#a28eb9","fx":"light","gear":"purple-scales","mark":"bone-wings"},{"color":"#b2bec3","accent":"#69a4ae","fx":"ice","gear":"purple-scales","mark":"bone-wings"},{"color":"#302d3f","accent":"#b0586a","fx":"dark","gear":"purple-scales","mark":"bone-wings"}]};
const ALT_LABELS={"mario":["ベース","ファイア","W風","メカ風"],"link":["勇者","ダークリンク風","英傑風","ゴールド"],"samus":["パワー","フュージョン風","ダーク風","シルバー"],"pikachu":["ノーマル","ライト","ピンク","グレー"],"peach":["ピーチ","デイジー風","アイス","パープル"],"bowser":["クッパ","ドライ風","ブルー","ダーク"],"shantae":["シャンティ","ネガ風","ゴールド","ブルー"],"geno":["ジーノ","スター","ファイア","ネイビー"],"sans":["サンズ","スノー","ナイト","パープル"],"sonic":["ソニック","シルバー","ダーク","ゴールド"],"lucario":["ルカリオ","シャドウ風","ライト","ナイト"],"donkey-kong":["DK","クラシック","スノー","レッド"],"yoshi":["ヨッシー","レッド","ブルー","イエロー"],"kirby":["カービィ","イエロー","グリーン","ブルー"]};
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
const rigBySpecies={
 ape:{width:1.14,height:1.05,head:1.12,torsoWidth:1.28,torsoHeight:1.1,armLength:1.22,armWidth:1.3,legLength:.96,legWidth:1.24,legSpread:1.26},
 elf:{width:.96,height:1.04,head:.94,torsoWidth:.9,torsoHeight:1.04,armLength:1.1,armWidth:.86,legLength:1.12,legWidth:.88,legSpread:.96},
 armor:{width:1.12,height:1.08,head:.92,torsoWidth:1.2,torsoHeight:1.12,armLength:1.08,armWidth:1.28,legLength:1.06,legWidth:1.2,legSpread:1.14},
 dino:{width:1.08,height:.98,head:1.18,torsoWidth:1.1,torsoHeight:.92,armLength:.94,armWidth:1.08,legLength:.9,legWidth:1.12,legSpread:1.18},
 puff:{width:.84,height:.84,head:1.34,torsoWidth:1.22,torsoHeight:1.18,armLength:.72,armWidth:1.02,legLength:.72,legWidth:1.18,legSpread:1.3},
 fox:{width:1,height:1.04,head:1.08,torsoWidth:.92,torsoHeight:1.0,armLength:1.08,armWidth:.9,legLength:1.1,legWidth:.92,legSpread:1.02},
 mouse:{width:.86,height:.9,head:1.16,torsoWidth:.9,torsoHeight:.88,armLength:.78,armWidth:.88,legLength:.88,legWidth:1.0,legSpread:1.18},
 child:{width:.9,height:.96,head:1.12,torsoWidth:.9,torsoHeight:.94,armLength:.9,armWidth:.88,legLength:.98,legWidth:.9,legSpread:1.02},
 hero:{width:1,height:1.08,head:.96,torsoWidth:1.02,torsoHeight:1.08,armLength:1.12,armWidth:1.0,legLength:1.12,legWidth:.96,legSpread:1.02},
 princess:{width:.94,height:1.03,head:1.06,torsoWidth:.84,torsoHeight:.98,armLength:.94,armWidth:.84,legLength:1.1,legWidth:.86,legSpread:.92},
 turtle:{width:1.22,height:1.08,head:1.04,torsoWidth:1.28,torsoHeight:1.14,armLength:1.12,armWidth:1.34,legLength:1.0,legWidth:1.36,legSpread:1.28},
 climber:{width:.94,height:.94,head:1.14,torsoWidth:1.0,torsoHeight:.96,armLength:.92,armWidth:1.0,legLength:.94,legWidth:1.02,legSpread:1.12},
 doctor:{width:.98,height:1.02,head:1.04,torsoWidth:1.0,torsoHeight:1.02,armLength:1.02,armWidth:1.0,legLength:1.04,legWidth:.96,legSpread:1},
 bird:{width:.96,height:1.04,head:1.08,torsoWidth:.94,torsoHeight:1.0,armLength:1.06,armWidth:.9,legLength:1.12,legWidth:.9,legSpread:1.02},
 demon:{width:1.14,height:1.08,head:1.04,torsoWidth:1.2,torsoHeight:1.12,armLength:1.14,armWidth:1.26,legLength:1.08,legWidth:1.2,legSpread:1.18},
 psychic:{width:.94,height:1.12,head:1.1,torsoWidth:.82,torsoHeight:1.12,armLength:1.08,armWidth:.8,legLength:1.14,legWidth:.84,legSpread:.94},
 flat:{width:.9,height:.96,head:1.05,torsoWidth:.84,torsoHeight:1.12,armLength:.86,armWidth:.72,legLength:1,legWidth:.7,legSpread:.88},
 knight:{width:.9,height:.92,head:1.12,torsoWidth:1.06,torsoHeight:.94,armLength:.94,armWidth:1.1,legLength:.88,legWidth:1.14,legSpread:1.16},
 'heavy-human':{width:1.14,height:1.02,head:1.04,torsoWidth:1.2,torsoHeight:1.1,armLength:1.08,armWidth:1.26,legLength:1.02,legWidth:1.2,legSpread:1.16},
 soldier:{width:1.02,height:1.04,head:.94,torsoWidth:1.02,torsoHeight:1.06,armLength:1.1,armWidth:1.0,legLength:1.08,legWidth:.98,legSpread:1.02},
 hedgehog:{width:.98,height:1.04,head:1.18,torsoWidth:.86,torsoHeight:.92,armLength:1.04,armWidth:.84,legLength:1.2,legWidth:.88,legSpread:1.04},
 'tiny-space':{width:.72,height:.82,head:1.16,torsoWidth:.9,torsoHeight:.9,armLength:.8,armWidth:.86,legLength:.82,legWidth:.86,legSpread:1.12},
 wolf:{width:1.02,height:1.08,head:1.12,torsoWidth:.92,torsoHeight:1.06,armLength:1.12,armWidth:.92,legLength:1.12,legWidth:.94,legSpread:1.02},
 robot:{width:1.08,height:1.04,head:1.12,torsoWidth:1.22,torsoHeight:1.08,armLength:1.04,armWidth:1.18,legLength:1.06,legWidth:1.12,legSpread:1.2},
 'robot-hero':{width:1.02,height:1.04,head:1.08,torsoWidth:1.02,torsoHeight:1.05,armLength:1.06,armWidth:1.08,legLength:1.04,legWidth:1.04,legSpread:1.08},
 boxer:{width:.9,height:.98,head:.94,torsoWidth:.92,torsoHeight:1.02,armLength:1.04,armWidth:1.12,legLength:1.02,legWidth:1.04,legSpread:.96},
 orb:{width:.88,height:.88,head:1.28,torsoWidth:1.2,torsoHeight:1.2,armLength:.7,armWidth:1.0,legLength:.72,legWidth:1.12,legSpread:1.24},
 duckdog:{width:1.02,height:1.0,head:1.18,torsoWidth:1.06,torsoHeight:.98,armLength:.96,armWidth:1.0,legLength:.9,legWidth:1.06,legSpread:1.12},
 martial:{width:1.02,height:1.04,head:.94,torsoWidth:1.04,torsoHeight:1.08,armLength:1.12,armWidth:1.06,legLength:1.08,legWidth:1.0,legSpread:1.04},
 dragon:{width:1.22,height:1.18,head:1.1,torsoWidth:1.04,torsoHeight:1.08,armLength:1.28,armWidth:1.12,legLength:1.2,legWidth:1.04,legSpread:1.18},
 bearbird:{width:1.12,height:1.04,head:1.16,torsoWidth:1.14,torsoHeight:1.04,armLength:1.08,armWidth:1.18,legLength:1,legWidth:1.18,legSpread:1.2},
 star:{width:.9,height:.92,head:1.28,torsoWidth:.96,torsoHeight:1.02,armLength:1.12,armWidth:.82,legLength:.8,legWidth:.9,legSpread:1.18},
 mushroom:{width:.88,height:.92,head:1.3,torsoWidth:.96,torsoHeight:.88,armLength:.78,armWidth:.88,legLength:.84,legWidth:.9,legSpread:1.14},
 'tall-human':{width:1.02,height:1.14,head:.9,torsoWidth:.9,torsoHeight:1.06,armLength:1.18,armWidth:.88,legLength:1.2,legWidth:.9,legSpread:.96},
 echidna:{width:1.02,height:1.02,head:1.14,torsoWidth:.94,torsoHeight:.96,armLength:1.12,armWidth:1.08,legLength:1.08,legWidth:1.0,legSpread:1.08},
 rider:{width:1.02,height:1.08,head:.92,torsoWidth:1.0,torsoHeight:1.08,armLength:1.08,armWidth:1.0,legLength:1.12,legWidth:1.02,legSpread:1.02},
 bomber:{width:.94,height:.98,head:1.18,torsoWidth:.98,torsoHeight:.98,armLength:.9,armWidth:.98,legLength:.9,legWidth:1.0,legSpread:1.1},
 blob:{width:.9,height:.9,head:1.2,torsoWidth:1.2,torsoHeight:1.05,armLength:.82,armWidth:1.1,legLength:.75,legWidth:1.0,legSpread:1.16},
 'fighter-woman':{width:.94,height:1.04,head:1.02,torsoWidth:.9,torsoHeight:1.02,armLength:1.08,armWidth:.88,legLength:1.12,legWidth:.9,legSpread:.98},
 'ghost-human':{width:.92,height:1.04,head:1.08,torsoWidth:.92,torsoHeight:1.0,armLength:1.02,armWidth:.9,legLength:1.0,legWidth:.88,legSpread:1},
 'mech-pilot':{width:1.18,height:.92,head:.9,torsoWidth:1.24,torsoHeight:.94,armLength:1.16,armWidth:1.32,legLength:.88,legWidth:1.28,legSpread:1.28},
 limbless:{width:.9,height:.9,head:1.22,torsoWidth:1.08,torsoHeight:.98,armLength:1.28,armWidth:.82,legLength:.72,legWidth:.82,legSpread:1.1},
 puppet:{width:.94,height:1.02,head:1.16,torsoWidth:.9,torsoHeight:1.06,armLength:1.04,armWidth:.9,legLength:1.02,legWidth:.88,legSpread:.98},
 serpent:{width:.98,height:.98,head:1.18,torsoWidth:.88,torsoHeight:.96,armLength:.82,armWidth:.82,legLength:.78,legWidth:.82,legSpread:.9},
 lawyer:{width:.96,height:1.08,head:1.02,torsoWidth:.9,torsoHeight:1.08,armLength:1.06,armWidth:.9,legLength:1.12,legWidth:.9,legSpread:.96},
 witch:{width:.94,height:1.08,head:1.14,torsoWidth:.86,torsoHeight:1.0,armLength:1.04,armWidth:.86,legLength:1.1,legWidth:.86,legSpread:.98},
 'plant-monster':{width:1.22,height:1.06,head:1.2,torsoWidth:1.14,torsoHeight:1.05,armLength:1.18,armWidth:1.1,legLength:.92,legWidth:1.1,legSpread:1.2},
 'balloon-man':{width:.94,height:1.04,head:1.12,torsoWidth:.92,torsoHeight:1.0,armLength:.98,armWidth:.88,legLength:1.02,legWidth:.9,legSpread:1.04},
 bandicoot:{width:1.02,height:1.0,head:1.14,torsoWidth:.98,torsoHeight:1.0,armLength:1.06,armWidth:1.0,legLength:1.02,legWidth:1.0,legSpread:1.08},
 rabbit:{width:.94,height:1.08,head:1.08,torsoWidth:.9,torsoHeight:1.0,armLength:1.04,armWidth:.88,legLength:1.1,legWidth:.9,legSpread:1.02},
 dancer:{width:.96,height:1.04,head:1.12,torsoWidth:.88,torsoHeight:1.0,armLength:1.08,armWidth:.86,legLength:1.12,legWidth:.9,legSpread:.98},
 block:{width:1.04,height:1,head:1.1,torsoWidth:1.2,torsoHeight:1.18,armLength:.9,armWidth:1.1,legLength:.9,legWidth:1.1,legSpread:1.15},
 'toy-robot':{width:1.02,height:1.0,head:1.12,torsoWidth:1.12,torsoHeight:1.08,armLength:1.06,armWidth:1.08,legLength:.98,legWidth:1.08,legSpread:1.12},
 mage:{width:.92,height:1.06,head:1.12,torsoWidth:.88,torsoHeight:1.0,armLength:1.06,armWidth:.88,legLength:1.06,legWidth:.86,legSpread:.98},
 beetle:{width:1.14,height:1.02,head:1.12,torsoWidth:1.1,torsoHeight:1.0,armLength:1.04,armWidth:1.2,legLength:1.0,legWidth:1.15,legSpread:1.2},
 'mushroom-creature':{width:.88,height:.9,head:1.28,torsoWidth:.98,torsoHeight:.9,armLength:.82,armWidth:.9,legLength:.82,legWidth:.92,legSpread:1.16},
 'bat-creature':{width:1.02,height:.96,head:1.14,torsoWidth:1.0,torsoHeight:.96,armLength:1.05,armWidth:.9,legLength:.86,legWidth:.9,legSpread:1.04},
 hunter:{width:1.02,height:1.08,head:.96,torsoWidth:1.02,torsoHeight:1.08,armLength:1.14,armWidth:1.0,legLength:1.12,legWidth:.96,legSpread:1.02},
 balloon:{width:.92,height:.98,head:1.12,torsoWidth:.94,torsoHeight:.96,armLength:.92,armWidth:.9,legLength:.92,legWidth:.92,legSpread:1.06},
 insect:{width:1.14,height:1.02,head:1.12,torsoWidth:1.08,torsoHeight:1.02,armLength:1.08,armWidth:1.28,legLength:1.02,legWidth:1.2,legSpread:1.2},
 skeleton:{width:.88,height:.94,head:1.16,torsoWidth:.86,torsoHeight:.92,armLength:.9,armWidth:.84,legLength:.82,legWidth:.84,legSpread:.9}
};
for(const d of FIGHTERS)if(!rigOverrides[d.id]){
 const identity=design[d.id]||{},base=rigBySpecies[identity.species]||rigByArchetype[d.archetype]||rigByArchetype.brawler;
 const bulk=identity.bulk||1,size=identity.size||1,seed=stableFighterHash(d.id);
 const bias=shift=>1+((((seed>>>shift)%13)-6)*.006);
 rigOverrides[d.id]={
  width:base.width*size*(1+(bulk-1)*.32)*bias(0),
  height:base.height*size*(1+(bulk-1)*.12)*bias(3),
  head:base.head*(identity.species==='armor'||identity.species==='robot'||identity.species==='robot-hero' ? .94 : 1)*bias(6),
  torsoWidth:base.torsoWidth*(1+(bulk-1)*.55)*bias(9),
  torsoHeight:base.torsoHeight*(1+(bulk-1)*.28)*bias(12),
  armLength:base.armLength*(identity.wings?1.05:1)*bias(15),
  armWidth:base.armWidth*(1+(bulk-1)*.4)*bias(18),
  legLength:base.legLength*(identity.species==='limbless' ? .82 : 1)*bias(21),
  legWidth:base.legWidth*(1+(bulk-1)*.32)*bias(24),
  legSpread:base.legSpread*(identity.tail||identity.wings?1.04:1)*bias(27)
 };
}
function mix(hex,other,ratio){
 const a=[1,3,5].map(n=>parseInt(hex.slice(n,n+2),16)),b=[1,3,5].map(n=>parseInt(other.slice(n,n+2),16));
 return '#'+a.map((v,i)=>Math.round(v*(1-ratio)+b[i]*ratio).toString(16).padStart(2,'0')).join('');
}
function moveEffect(name,fallback){
 const n=String(name||'').toLowerCase();
 if(/電撃|雷|サンダー|ボルト|スパーク|thunder|lightning|volt|electric|shock/.test(n))return 'electric';
 if(/炎|火炎|ファイア|フレイム|ブレス|火球|烈火|fire|flame|blaze|breath|burn/.test(n))return 'fire';
 if(/氷|冷気|ブリザード|フリーズ|アイス|ice|freeze|blizzard|frost/.test(n))return 'ice';
 if(/斬|剣|ソード|ブレード|カッター|slash|sword|blade|cut/.test(n))return 'slash';
 if(/ビーム|レーザー|砲|ミサイル|ロケット|ショット|blast|beam|laser|cannon|missile|rocket|shot/.test(n))return 'plasma';
 if(/波動|オーラ|念力|サイコ|テレポート|瞬間移動|psi|psychic|aura|teleport|magic/.test(n))return 'psychic';
 if(/竜巻|旋風|風|エア|ウィンド|wind|tornado|gust|air/.test(n))return 'wind';
 if(/葉|リーフ|花|ツタ|植物|nature|leaf|vine|flower|plant/.test(n))return 'nature';
 if(/爆発|爆弾|ボム|バースト|bomb|explosion|explode|burst/.test(n))return 'explosion';
 if(/スター|星|流星|star|meteor/.test(n))return 'star';
 if(/ハート|愛|ラブ|heart|love/.test(n))return 'heart';
 if(/音|歌|メロディ|ミュージック|music|song|melody/.test(n))return 'music';
 if(/影|闇|ダーク|シャドウ|dark|shadow|chaos/.test(n))return 'dark';
 if(/光|聖|ホーリー|ライト|light|holy/.test(n))return 'light';
 if(/毒|スライム|グー|goo|poison|slime/.test(n))return 'goo';
 return fallback||'impact';
}
fxOverrides['nega-shantae']='dark';
export const VISUALS=Object.fromEntries(FIGHTERS.map((d,i)=>{
 const v={...fallback(d,i),...(design[d.id]||{})};
 const fx=fxOverrides[d.id]||fxByArchetype[d.archetype]||'impact';
 const moves=d.moves||[];
 return [d.id,{...v,id:d.id,archetype:d.archetype,rig:{...(rigByArchetype[d.archetype]||rigByArchetype.brawler),...(rigOverrides[d.id]||{})},motion:{...(motionByArchetype[d.archetype]||motionByArchetype.brawler),...(motionOverrides[d.id]||{})},specialFx:{neutral:moveEffect(moves[0],fx),side:moveEffect(moves[1],fx),up:moveEffect(moves[2],fx),down:moveEffect(moves[3],fx)},blinkOffset:(i%13)*.23,fx,color:d.color,light:mix(d.color,'#ffffff',.42),shade:mix(d.color,'#10182b',.48),accent:identityAccent[d.id]||palette[i%palette.length],size:v.size||1}];
}));
function generatedAltGear(v,variant){
 const machine=['robot','armor','robot-hero','toy-robot','mech-pilot'];
 const beast=['ape','gorilla','bearbird','fox','wolf','hedgehog','dragon','dino','turtle','beetle','insect','rabbit','echidna','duckdog'];
 const human=['human','child','hero','doctor','princess','fighter-woman','tall-human','martial','soldier','knight','mage','elf','climber','rider','bomber','hunter','puppet','ghost-human','boxer','demon'];
 const index=((variant%3)+3)%3;
 if(machine.includes(v.species))return ['power-suit','white-armor','dark-armor'][index];
 if(beast.includes(v.species))return ['fur','winter-parka','tribal-armor'][index];
 if(human.includes(v.species))return ['racing-suit','white-armor','dark-armor'][index];
 return v.gear;
}
const extendedAltThemes=[
 {blend:'#edf1e8',accent:'#df6b58',mark:'gold-trim',fx:'light',hair:'gold',label:'クラシック'},
 {blend:'#25324c',accent:'#a879db',mark:'red-eyes',fx:'dark',hair:'purple',label:'シャドウ'},
 {blend:'#c8a655',accent:'#72b6d1',mark:'glow',fx:'plasma',hair:'white',label:'スター'},
 {blend:'#d66d83',accent:'#f0d6e5',mark:'rose-mark',fx:'heart',hair:'rose',label:'サクラ'},
 {blend:'#6794af',accent:'#d8f3ec',mark:'crystal',fx:'ice',hair:'silver',label:'アイス'},
 {blend:'#849453',accent:'#e0cf74',mark:'leaf-mark',fx:'nature',hair:'green',label:'フォレスト'},
 {blend:'#33333e',accent:'#e4e0b8',mark:'chrome',fx:'metal',hair:'black',label:'クローム'}
];
for(const d of FIGHTERS){
 const v=VISUALS[d.id];
 ALT_LOOKS[d.id]=ALT_LOOKS[d.id]||[];
 while(ALT_LOOKS[d.id].length<7){
  const index=ALT_LOOKS[d.id].length,theme=extendedAltThemes[index];
  ALT_LOOKS[d.id].push({
   color:mix(v.color,theme.blend,.58),accent:theme.accent,gear:generatedAltGear(v,index),
   mark:theme.mark,fx:theme.fx,hair:theme.hair
  });
 }
 ALT_LABELS[d.id]=ALT_LABELS[d.id]||[d.name];
 const labels=ALT_LABELS[d.id];
 while(labels.length<8)labels.push(extendedAltThemes[labels.length-1]?.label||'COLOR '+labels.length);
 const usedLabels=new Set();
 for(let i=0;i<labels.length;i++){
  const base=String(labels[i]||'ALT '+(i+1));
  let label=base,suffix=2;
  while(usedLabels.has(label))label=base+' '+suffix++;
  labels[i]=label;usedLabels.add(label);
 }
}
export function visual(id,variant=0,formId='base'){
 const base=VISUALS[id]||VISUALS[FIGHTERS[0].id];
 let v=base;
 if(variant){
  const look=ALT_LOOKS[id]?.[variant-1]||{};
  const tint=look.color||['#e7edf8','#f0b16a','#a990e8'][(FIGHTERS.findIndex(f=>f.id===id)+variant)%3];
  const color=look.color||mix(base.color,tint,.42);
  v={...base,...look,color,light:mix(color,'#ffffff',.42),shade:mix(color,'#10182b',.48),accent:look.accent||mix(base.accent,tint,.25),variant};
 }
 const form=getFormDefinition(id,formId);
 if(!form)return {...v,formId:'base'};
 const visual=form.visual||{},color=visual.color||v.color;
 const fx=visual.fx||v.fx;
 const specialFx=form.moves
  ?{neutral:moveEffect(form.moves[0],fx),side:moveEffect(form.moves[1],fx),up:moveEffect(form.moves[2],fx),down:moveEffect(form.moves[3],fx)}
  :fx==='impact'?{neutral:'impact',side:'impact',up:'impact',down:'impact'}:v.specialFx;
 return {...v,...visual,formId,formLabel:form.label,formDescription:form.description,
  formMoves:form.moves||null,
  color,light:visual.light||mix(color,'#ffffff',.42),shade:visual.shade||mix(color,'#10182b',.48),
  accent:visual.accent||v.accent,fx,specialFx};
}
export function variantLabel(id,variant){return (ALT_LABELS[id]||[FIGHTERS.find(f=>f.id===id)?.name||'Fighter','クラシック','シャドウ','スター','サクラ','アイス','フォレスト','クローム'])[variant]||'ALT '+String(variant+1);}
