import {FIGHTERS} from './fighters.js';
import {FINAL_SMASH_SIGNATURES} from './final-smash-signatures.js';

const archetypeFrames={
 aerial:{speed:1.08,reach:1.02,weight:.91,launch:1.03},
 brawler:{speed:1,reach:1.04,weight:1.03,launch:1.08},
 zoner:{speed:.94,reach:1.16,weight:.94,launch:.94},
 heavy:{speed:.82,reach:1.13,weight:1.34,launch:1.16},
 rush:{speed:1.16,reach:.94,weight:.84,launch:1.02},
 sword:{speed:1,reach:1.22,weight:1.02,launch:1.1},
 engineer:{speed:.96,reach:1.08,weight:1.04,launch:.98},
 trickster:{speed:1.1,reach:.96,weight:.88,launch:.96},
 beast:{speed:.96,reach:1.08,weight:1.14,launch:1.12},
 gunner:{speed:.96,reach:1.18,weight:.94,launch:.97},
 support:{speed:.94,reach:1.05,weight:.96,launch:.95}
};
const baseAttacks={
 jab:{label:'通常攻撃1',damage:3.6,base:3.8,reach:43,windup:.045,active:.065,recovery:.12,angle:.28,hitHeight:32},
 jab2:{label:'通常攻撃2',damage:4.1,base:4.2,reach:47,windup:.055,active:.075,recovery:.13,angle:.3,hitHeight:35},
 jab3:{label:'通常攻撃3',damage:6.2,base:6.8,reach:54,windup:.075,active:.095,recovery:.25,angle:.42,hitHeight:42},
 rapid:{label:'連打攻撃',damage:1.15,base:1.15,reach:45,windup:.04,active:.62,recovery:.2,angle:.28,hitHeight:36},
 dash:{label:'ダッシュ攻撃',damage:8.1,base:7.1,reach:58,windup:.075,active:.11,recovery:.27,angle:.28,hitHeight:44},
 ftilt:{label:'横強攻撃',damage:7.4,base:6.8,reach:59,windup:.09,active:.095,recovery:.22,angle:.34,hitHeight:43},
 utilt:{label:'上強攻撃',damage:7.1,base:6.5,reach:53,windup:.09,active:.09,recovery:.24,angle:1.15,hitHeight:66},
 dtilt:{label:'下強攻撃',damage:6.7,base:5.8,reach:56,windup:.085,active:.095,recovery:.23,angle:-.22,hitHeight:30},
 fsmash:{label:'横スマッシュ',damage:14.5,base:12.5,reach:77,windup:.19,active:.12,recovery:.37,angle:.32,hitHeight:54},
 usmash:{label:'上スマッシュ',damage:13.8,base:11.8,reach:67,windup:.18,active:.14,recovery:.36,angle:1.25,hitHeight:82},
 dsmash:{label:'下スマッシュ',damage:12.6,base:11.2,reach:70,windup:.17,active:.13,recovery:.35,angle:-.86,hitHeight:38},
 nair:{label:'空中ニュートラル',damage:7.2,base:6.2,reach:49,windup:.07,active:.2,recovery:.23,angle:.45,hitHeight:52},
 fair:{label:'空中前攻撃',damage:8.2,base:7.1,reach:61,windup:.095,active:.12,recovery:.25,angle:.42,hitHeight:45},
 bair:{label:'空中後攻撃',damage:9.2,base:8.4,reach:60,windup:.08,active:.12,recovery:.26,angle:.48,hitHeight:46},
 uair:{label:'空中上攻撃',damage:8.1,base:7,reach:58,windup:.07,active:.13,recovery:.24,angle:1.35,hitHeight:73},
 dair:{label:'空中下攻撃',damage:9.4,base:8.5,reach:54,windup:.1,active:.12,recovery:.29,angle:-1.35,hitHeight:58}
};
const specialKeywords={
 beam:/ビーム|砲|レーザー|波動|ファイア|フレア|ショット|ブラスター|弓|銃|弾|ブレス|ミサイル|光線|blast|beam|shot|laser/i,
 rush:/ラッシュ|突進|ダッシュ|スピン|ドリル|スティンガー|キック|パンチ|dash|rush|spin|drill/i,
 mobility:/ジャンプ|ワープ|移動|フライト|グライド|回避|テレポート|アセント|jump|warp|teleport|flight/i,
 guard:/ガード|シールド|反射|カウンター|バリア|防御|shield|reflect|counter|guard/i,
 trap:/ボム|爆弾|トラップ|設置|地雷|mine|bomb|trap/i,
 area:/竜巻|旋風|ストーム|衝撃波|爆発|波|サイクロン|storm|wave|burst|quake/i
};
const finalStyles={
 aerial:'sky-break',brawler:'limit-break',zoner:'star-cannon',heavy:'titan-crash',rush:'lightning-combo',
 sword:'cross-slash',engineer:'overdrive',trickster:'phantom-parade',beast:'primal-roar',gunner:'hyper-barrage',support:'radiant-judgment'
};
const introStyles={
 aerial:['sky-entry','glide-in'],brawler:['ready-stance','power-step'],zoner:['focus-cast','energy-gather'],
 heavy:['ground-impact','iron-pose'],rush:['speed-trail','quick-turn'],sword:['blade-draw','guard-stance'],
 engineer:['system-online','weapon-check'],trickster:['vanish-return','coin-flip'],beast:['roar-entry','low-stance'],
 gunner:['target-lock','barrel-check'],support:['light-descent','hands-open']
};
const tauntStyles={
 aerial:['wing-spread','air-salute','light-spin'],brawler:['fist-clench','guard-bounce','challenge'],
 zoner:['energy-orbit','staff-raise','focus-pose'],heavy:['chest-thump','ground-stomp','arms-fold'],
 rush:['quick-dance','shoe-tap','speed-flex'],sword:['blade-flourish','sword-point','sheath-pose'],
 engineer:['device-check','robot-wave','gear-spin'],trickster:['side-grin','fake-out','coin-toss'],
 beast:['snarl','claw-swipe','tail-swing'],gunner:['aim-check','barrel-spin','salute'],
 support:['blessing','hands-together','light-wave']
};
const hash=s=>{let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619);}return h>>>0;};
const round=(n,d=2)=>Math.round(n*10**d)/10**d;
function classifySpecial(name,archetype){
 for(const [role,re] of Object.entries(specialKeywords))if(re.test(name))return role;
 return archetype==='sword'?'rush':archetype==='heavy'?'area':archetype==='zoner'||archetype==='gunner'?'beam':archetype==='support'?'guard':'rush';
}
function classifyEffect(name,role,archetype){
 const families=[
  ['fire',/火|炎|ファイア|フレイム|ブレス|フレア|fire|flame|breath|flare/i],
  ['ice',/氷|アイス|ブリザ|フリーズ|ice|freeze|blizzard/i],
  ['electric',/電|雷|サンダー|ボルト|ボルテッカー|electric|lightning|thunder|volt/i],
  ['slash',/斬|剣|ブレード|ソード|カッター|slash|blade|sword/i],
  ['psychic',/念|波動|サイ|精神|重力|psychic|psy|mind|gravity/i],
  ['wind',/風|旋風|竜巻|トルネード|wind|tornado|cyclone/i],
  ['nature',/葉|草|種|つる|リーフ|leaf|vine|plant|nature/i],
  ['star',/星|スタ|スター|star|cosmic|galaxy/i],
  ['explosion',/爆|ボム|ボンバー|blast|bomb|explosion/i],
  ['dark',/闇|ダーク|シャドウ|カオス|dark|shadow|chaos/i],
  ['light',/光|聖|ライト|radiant|holy|light/i],
  ['water',/水|波|ウォーター|water|wave|splash/i],
  ['music',/歌|音|ミュージック|song|music|melody/i],
  ['metal',/鋼|メタル|鉄|metal|iron|steel/i],
  ['heart',/ハート|愛|癒|ヒール|heart|love|heal/i],
  ['poison',/毒|ポイズン|poison|venom/i]
 ];
 for(const [family,re] of families)if(re.test(name))return family;
 return ({beam:'plasma',rush:archetype==='sword'?'slash':'impact',mobility:'wind',guard:'light',trap:'explosion',area:'impact'}[role]||'impact');
}
const attackEffectOptions={
 aerial:['wind','electric','impact'],brawler:['impact','fire','slash'],zoner:['psychic','star','light'],
 heavy:['metal','quake','explosion'],rush:['speed','wind','electric'],sword:['slash','metal','light'],
 engineer:['tech','electric','metal'],trickster:['glitch','dark','ink'],beast:['nature','poison','impact'],
 gunner:['tech','explosion','electric'],support:['light','heart','music']
};
function attackEffectFamily(def,key){
 const choices=attackEffectOptions[def.archetype]||attackEffectOptions.brawler;
 const seed=hash(def.id+':normal-hit:'+key);
 return choices[(seed>>>5)%choices.length];
}
function tuneAttack(id,archetype,key,base){
 const h=hash(id+':'+key),factor=1+((h% nine())-4)*.012;
 function nine(){return 9;}
 const role=archetypeFrames[archetype]||archetypeFrames.brawler;
 const keySpeed=(h>>>5)%7;
 return {
  ...base,
  damage:round(base.damage*role.launch*factor),
  base:round(base.base*role.launch*factor),
  reach:round(base.reach*role.reach*(.96+((h>>>11)%9)*.01)),
  windup:round(base.windup*(.94+keySpeed*.02),3),
  active:round(base.active*(.94+((h>>>14)%7)*.02),3),
  recovery:round(base.recovery*(.94+((h>>>19)%7)*.02),3),
  angle:round(base.angle+(((h>>>23)%7)-3)*.025),
  knockbackScale:round(.9+((h>>>7)%13)*.018),
  stunScale:round(.9+((h>>>15)%13)*.018),
  angleOffset:round((((h>>>21)% nine())-4)*.022,3),
  hitstopScale:round(.88+((h>>>26)%13)*.02),
  shakeScale:round(.86+((h>>>30)%11)*.028),
  launchStyle:['standard','pop','spike','sweep','burst','float','meteor','lift'][(h>>>9)%8],
  motion:{
   anticipation:round(.7+((h>>>3)%13)*.05),
   strike:round(.78+((h>>>12)%12)*.045),
   followThrough:round(.72+((h>>>20)%14)*.05),
   recoil:round(.65+((h>>>27)%12)*.055),
   trailLength:round(.72+((h>>>6)%15)*.055)
  },
  hitboxProfile:[
   {at:0,x:round(.2+((h>>>2)%8)*.018),y:round((((h>>>6)%7)-3)*.035),w:round(.62+((h>>>9)%7)*.035),h:round(.78+((h>>>12)%6)*.035)},
   {at:.24,x:round(.34+((h>>>15)%8)*.018),y:round((((h>>>18)%7)-3)*.04),w:round(.82+((h>>>21)%7)*.04),h:round(.9+((h>>>24)%5)*.04)},
   {at:.68,x:round(.46+((h>>>5)%8)*.02),y:round((((h>>>11)%7)-3)*.04),w:round(.96+((h>>>14)%8)*.045),h:round(.92+((h>>>20)%5)*.04)},
   {at:1,x:round(.28+((h>>>17)%8)*.018),y:round((((h>>>22)%7)-3)*.035),w:round(.7+((h>>>26)%6)*.035),h:round(.8+((h>>>29)%5)*.035)}
  ]
 };
}
function hitboxTimeline(seed){
 const spread=.88+((seed>>>3)%9)*.035;
 const height=.86+((seed>>>11)%8)*.035;
 const late=.78+((seed>>>19)%8)*.035;
 return [
  {at:0,radiusScale:round(.58+((seed>>>2)%7)*.025)},
  {at:.24,radiusScale:round(spread)},
  {at:.68,radiusScale:round(1.04+((seed>>>15)%8)*.04)},
  {at:1,radiusScale:round(late*height)}
 ];
}
function classifyTrajectory(name,role,index){
 if(/ブーメラン|戻り|リターン|boomerang|returning/i.test(name))return 'returning';
 if(/ホーミング|追尾|誘導|ニキータ|ミサイル|homing|seeker|missile/i.test(name))return 'homing';
 if(/ボム|爆弾|手榴弾|グレネード|たまご|タマゴ|カプセル|投げ|bomb|grenade|egg|capsule|throw/i.test(name))return 'lob';
 if(/トルネード|サイクロン|竜巻|旋風|回転|スピン|tornado|cyclone|spin|orbit/i.test(name))return 'orbit';
 if(/衝撃波|波動|ストーム|ウェーブ|wave|shockwave|storm/i.test(name))return 'wave';
 if(role==='rush')return 'dash';
 if(role==='mobility')return 'mobility';
 if(role==='guard'||role==='trap')return 'field';
 if(role==='area')return 'wave';
 if(role==='beam')return 'linear';
 return index===2?'arc':'linear';
}
function classifySpecialBehavior(name,role,trajectory,seed){
 const n=String(name||'');
 if(/貫通|レーザー|貫く|pierc|laser/i.test(n))return 'pierce';
 if(/分裂|分身|多重|split|clone/i.test(n))return 'split';
 if(/地雷|設置|罠|トラップ|mine|trap/i.test(n))return 'mine';
 if(/反射|跳弾|跳ね返|ricochet|bounce/i.test(n))return 'ricochet';
 if(/チャージ|溜め|ため|charge/i.test(n))return 'charge';
 if(/拡散|散弾|連射|multi.?shot|spread/i.test(n))return 'spread';
 if(trajectory==='returning')return 'return';
 if(trajectory==='homing')return 'seek';
 const family={
  beam:['pierce','charge','spread'],
  rush:['dash','ricochet','charge'],
  mobility:['dash','ricochet','split'],
  guard:['field','burst','mine'],
  trap:['mine','split','pierce'],
  area:['burst','spread','split']
 }[role]||['spread','charge','ricochet'];
 return family[(seed>>>9)%family.length];
}
function signatureMove(def,index){
 const name=def.moves[index]||def.name+'・必殺技';
 const role=classifySpecial(name,def.archetype),seed=hash(def.id+':special:'+index);
 const speed=archetypeFrames[def.archetype]?.speed||1;
 const core={
  beam:{damage:10.5,base:8.3,radius:13,speed:540,life:1.02,angle:.22},
  rush:{damage:11,base:9.4,radius:18,speed:0,life:.28,angle:.35},
  mobility:{damage:0,base:0,radius:0,speed:0,life:.26,angle:1.2},
  guard:{damage:4.8,base:4.5,radius:36,speed:0,life:.45,angle:.55},
  trap:{damage:10.2,base:8.2,radius:21,speed:330,life:1.45,angle:.42},
  area:{damage:12.2,base:10.2,radius:30,speed:360,life:.78,angle:.62}
 }[role];
 return {
  name,role,trajectory:classifyTrajectory(name,role,index),
  behavior:classifySpecialBehavior(name,role,classifyTrajectory(name,role,index),seed),
  damage:round(core.damage*(.94+(seed%11)*.017)*(def.power||1)),
  base:round(core.base*(.96+((seed>>>4)%9)*.018)),
  radius:round(core.radius*(.91+((seed>>>8)%13)*.018)),
  speed:round(core.speed*speed*(.9+((seed>>>13)%11)*.02)),
  life:round(core.life*(.88+((seed>>>18)%13)*.02),3),
  angle:round(core.angle+(((seed>>>24)%9)-4)*.035),
  windup:round(.09+((seed>>>5)%7)*.018,3),
  active:round(.1+((seed>>>11)%8)*.018,3),
  recovery:round(.22+((seed>>>17)%9)*.025,3),
  effect:classifyEffect(name,role,def.archetype),
  pathAmplitude:round(core.radius*(.46+((seed>>>2)%17)*.045)),
  pathFrequency:round(4.8+((seed>>>9)%13)*.38),
  pathPhase:round(((seed>>>14)%360)*Math.PI/180,4),
  pathSpeed:round(core.speed*speed*(.86+((seed>>>20)%11)*.035)),
  pathRadius:round(core.radius*(1.1+((seed>>>25)%7)*.12)),
  returnAt:round(.3+((seed>>>3)%10)*.035,3),
  splitCount:3+((seed>>>12)%3),
  ricochets:1+((seed>>>17)%3),
  hitstopScale:round(.86+((seed>>>22)%15)*.022),
  shakeScale:round(.84+((seed>>>27)%13)*.025),
  hitboxProfile:hitboxTimeline(seed)
 };
}
function build(def){
 const h=hash(def.id),role=archetypeFrames[def.archetype]||archetypeFrames.brawler;
 const attacks=Object.fromEntries(Object.entries(baseAttacks).map(([key,value])=>[key,{...tuneAttack(def.id,def.archetype,key,value),effectFamily:attackEffectFamily(def,key)}]));
 const specials=[0,1,2,3].map(i=>signatureMove(def,i));
 return {
  id:def.id,archetype:def.archetype,attacks,specials,
  grab:{windup:.105+((h>>>3)%5)*.012,reach:41*role.reach,duration:1.15},
  pummel:{damage:1.8+(h%5)*.16,base:1.4,interval:.34},
  throws:{
   forward:{damage:8.4+(h%7)*.3,base:8.8*role.launch,angle:.36},
   back:{damage:9.1+(h%6)*.28,base:9.4*role.launch,angle:.5},
   up:{damage:7.8+(h%6)*.3,base:8.2*role.launch,angle:1.26},
   down:{damage:7.2+(h%7)*.28,base:7.8*role.launch,angle:-.82}
  },
  finalSmash:{
   name:def.name+'・'+(['超必殺奥義','究極アーツ','ファイナルバースト','限界突破'][h%4]),
   effect:finalStyles[def.archetype]||'limit-break',
   damage:27+(h%8)*1.5,base:23+(h%6)*1.8,radius:42+(h%14)*2,
   color:def.color,charge:100,duration:1.08,hitboxProfile:hitboxTimeline(h)
  },
  presentation:{
   intro:introStyles[def.archetype][h%2],
   taunts:tauntStyles[def.archetype].map((name,i)=>name+'-'+((h+i*7)%5+1)),
   victory:['signature-pose','weapon-pose','celebration'][h%3],
   motion:{
    idleLean:round((((h>>>4)%9)-4)*.012),
    idleBob:round(.2+((h>>>8)%8)*.12),
    attackLean:round(-.08-((h>>>12)%8)*.025),
    specialLean:round(-.1-((h>>>16)%8)*.025),
    weaponReady:round(-.1-((h>>>20)%8)*.06),
    runLean:round(-.12-((h>>>3)%9)*.035),
    airCurl:round((((h>>>7)%9)-4)*.055),
    backArm:round((((h>>>10)%11)-5)*.075),
    frontArm:round((((h>>>14)%11)-5)*.085),
    attackReach:round(-.12-((h>>>18)%9)*.045),
    weaponStrike:round(-.18-((h>>>22)%8)*.075),
    specialReach:round(-.1-((h>>>25)%7)*.065),
    dodgeTilt:round((((h>>>28)%7)-3)*.07),
    hitLean:round(-.08-((h>>>12)%8)*.035)
   },
   animation:{
    idle:round(.9+((h>>>2)%9)*.025,3),
    walk:round(.9+((h>>>6)%9)*.025,3),
    run:round(.91+((h>>>10)%9)*.025,3),
    attack:round(.9+((h>>>14)%9)*.025,3),
    special:round(.9+((h>>>18)%9)*.025,3),
    dodge:round(.92+((h>>>22)%7)*.025,3),
    hit:round(.92+((h>>>25)%7)*.025,3),
    taunt:round(.9+((h>>>28)%7)*.025,3),
    victory:round(.9+((h>>>5)%9)*.025,3)
   }
  }
 };
}
export const FIGHTER_MOVESETS=Object.freeze(Object.fromEntries(FIGHTERS.map(def=>[def.id,build(def)])));
export function movesetFor(id){return FIGHTER_MOVESETS[id]||FIGHTER_MOVESETS[FIGHTERS[0].id];}
export function attackSpec(id,kind,dir='side'){
 const set=movesetFor(id).attacks;
 if(kind==='jab')return set.jab;
 if(kind==='jab2')return set.jab2;
 if(kind==='jab3')return set.jab3;
 if(kind==='rapid')return set.rapid;
 if(kind==='dash')return set.dash;
 if(kind==='tilt')return dir==='up'?set.utilt:dir==='down'?set.dtilt:set.ftilt;
 if(kind==='smash')return dir==='up'?set.usmash:dir==='down'?set.dsmash:set.fsmash;
 if(kind==='air')return dir==='up'?set.uair:dir==='down'?set.dair:dir==='back'?set.bair:dir==='neutral'?set.nair:set.fair;
 return set.ftilt;
}
export function specialSpec(id,direction='neutral'){
 const index=direction==='side'?1:direction==='up'?2:direction==='down'?3:0;
 return movesetFor(id).specials[index];
}
const characterFinalSmashes=FINAL_SMASH_SIGNATURES;
export function finalSmashSpec(id){
 const set=movesetFor(id),base=set.finalSmash,custom=characterFinalSmashes[id]||{},seed=hash(id+':final-smash-impact');
 const launchStyles=['standard','pop','spike','sweep','burst','float','meteor','lift'];
 return {
  ...base,...custom,
  hitstopScale:custom.hitstopScale??round(.94+((seed>>>4)%11)*.025),
  shakeScale:custom.shakeScale??round(.96+((seed>>>12)%11)*.035),
  angleOffset:custom.angleOffset??round((((seed>>>21)%9)-4)*.018,3),
  launchStyle:custom.launchStyle||launchStyles[(seed>>>9)%launchStyles.length],
  effectFamily:custom.effectFamily||set.specials[0]?.effect||'impact'
 };
}
export const CHARACTER_FINAL_SMASHES=Object.freeze(characterFinalSmashes);
