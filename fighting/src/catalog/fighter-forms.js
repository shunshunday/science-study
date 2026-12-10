import {FIGHTERS} from './fighters.js';
// Crusade-inspired alternate playstyles and transformations.
// Artwork is drawn by the project's own Canvas renderer; no original game sprites are bundled.
export const FIGHTER_FORMS = {
 'ice-climbers': [
  {id:'popo-solo',label:'ポポ単独',category:'solo-climber',description:'ポポ1人で戦う単独形態。連射しやすいIce Shot、吸い寄せるBlizzard、単独専用Condor復帰を使用。',moves:['Rapid Ice Shot','Squall Hammer','Condor','Blizzard Pull'],stats:{power:1.22,speed:1.08,weight:.96,hitboxWidth:1,hitboxHeight:1},mechanics:{soloClimber:true,climber:'popo'},visual:{color:'#77a8d2',accent:'#f0eee5',head:'fur-hood',gear:'blue-parka',species:'climber'}},
  {id:'nana-solo',label:'ナナ単独',category:'solo-climber',description:'ナナ1人で戦う単独形態。ポポと同じ技・移動性能で、ナナだけ少し軽い。',moves:['Rapid Ice Shot','Squall Hammer','Condor','Blizzard Pull'],stats:{power:1.22,speed:1.08,weight:.86,hitboxWidth:1,hitboxHeight:1},mechanics:{soloClimber:true,climber:'nana'},visual:{color:'#d58db3',accent:'#f4e5ed',head:'pink-hood',gear:'pink-parka',species:'climber'}}
 ],
 marth: [
  {id:'spread',label:'Spread Marth',category:'marth-playstyle',description:'剣の中間距離を中心に、安定した威力と攻撃範囲を持つ形態。',stats:{damage:1.1,reach:1,knockback:1},mechanics:{marthMode:'spread',tipper:false},visual:{accent:'#b9d0ec'}},
  {id:'centered',label:'Centered Marth',category:'marth-playstyle',description:'剣先を正確に当てることを重視した形態。',stats:{damage:1.08,reach:.94,knockback:1.08},mechanics:{marthMode:'centered'},visual:{accent:'#e6d39a'}}
 ],
 'mr-game-watch': [
  {id:'classic',label:'Classic Mr. Game & Watch',category:'classic-form',description:'クラシックなLCD風の描画と、コマ送りの動きを強調した形態。',stats:{speed:1.03,weight:.98},mechanics:{frameStep:3},visual:{color:'#111820',accent:'#d7e6c7',fx:'retro'}}
 ],
 lucario: [
  {id:'auraless',label:'Auraless Lucario',category:'aura-playstyle',description:'オーラ蓄積による威力変動をなくし、一定の攻撃力で戦う形態。',stats:{power:1.12},mechanics:{aura:false,fixedPower:1.12},visual:{accent:'#c4d2de',fx:'impact',mark:'none'}}
 ],
 'mega-man': [
  {id:'mega-man-smash',label:'Smash Mega Man',category:'moveset-form',description:'Smash系の特殊技構成。メタルブレード、クラッシュボム、ラッシュコイル、リーフシールドを使う。',moves:['Metal Blade','Crash Bomber','Rush Coil','Leaf Shield'],stats:{speed:1.02},mechanics:{moveset:'mega-smash'},visual:{color:'#2876bf',accent:'#a9e7f0',gear:'blue-armor',prop:'arm-cannon'}}
 ],
 'little-mac': [
  {id:'little-mac-smash',label:'Smash Little Mac',category:'moveset-form',description:'Straight Lunge、Jolt Haymaker、Rising Uppercut、Slip Counterを使う形態。',moves:['Straight Lunge','Jolt Haymaker','Rising Uppercut','Slip Counter'],stats:{speed:1.06,power:.98},mechanics:{moveset:'mac-smash'},visual:{color:'#30945b',accent:'#ebcf62',gear:'boxing-kit',prop:'boxing-gloves'}}
 ],
 shantae: [
  {id:'monkey',label:'Monkey Form',category:'shantae-transform',description:'小柄で素早い。高いジャンプ、壁蹴り、素早い近接攻撃を得る。',moves:['Monkey Paw','Monkey Bullet','Monkey Wall Kick','Monkey Slap'],stats:{speed:1.24,power:.9,weight:.86,jump:1.22,hitboxWidth:.88,hitboxHeight:.86},mechanics:{shantaeForm:'monkey'},visual:{species:'ape',color:'#a66d45',accent:'#eac79e',head:'monkey',hair:'brown',gear:'monkey-fur',prop:'tail',tail:true,size:.9}},
  {id:'elephant',label:'Elephant Form',category:'shantae-transform',description:'大型で重量級。鼻攻撃、突進、踏みつけを得る代わりに移動とジャンプが遅い。',moves:['Trunk Slam','Elephant Charge','Elephant Jump','Elephant Stomp'],stats:{speed:.72,power:1.34,weight:1.42,jump:.72,hitboxWidth:1.28,hitboxHeight:1.22},mechanics:{shantaeForm:'elephant'},visual:{species:'heavy-human',color:'#b7a18a',accent:'#e8d6b8',head:'elephant',gear:'elephant-hide',prop:'tusk',size:1.16}},
  {id:'harpy',label:'Harpy Form',category:'shantae-transform',description:'翼で空中移動し、羽弾・急降下・空中突進を使う飛行形態。',moves:['Harpy Talon','Air Raid','Harpy Ascent','Harpy Drill'],stats:{speed:1.08,power:.94,weight:.88,jump:1.26,hitboxWidth:1.08,hitboxHeight:1.02},mechanics:{shantaeForm:'harpy'},visual:{species:'dancer',color:'#8c4f91',accent:'#d9b6e8',head:'harpy-feathers',gear:'harpy-feathers',prop:'wings',wings:true,size:1.02}}
 ],
 agumon: [
  {id:'greymon',label:'Greymon',category:'digivolution',description:'アグモンが進化した重量級形態。攻撃力と装甲を大きく強化。',moves:['Pepper Breath','Claw Uppercut','Mega Flame','Tail Sweep'],stats:{speed:.9,power:1.42,weight:1.42,jump:.9,hitboxWidth:1.22,hitboxHeight:1.18},mechanics:{digivolution:'greymon'},visual:{species:'dragon',color:'#d8793a',accent:'#f2d7a0',head:'greymon-crest',gear:'orange-dino-armor',prop:'claws',tail:true,wings:false,size:1.14}}
 ]
};

const fighterIds=new Set(FIGHTERS.map(f=>f.id));
const invalidFormParents=Object.keys(FIGHTER_FORMS).filter(id=>!fighterIds.has(id));
const formOptionIds=Object.values(FIGHTER_FORMS).flat().map(form=>form.id);
const duplicateFormIds=formOptionIds.filter((id,index)=>formOptionIds.indexOf(id)!==index);
const malformedMoveSets=Object.values(FIGHTER_FORMS).flat().filter(form=>form.moves&&form.moves.length!==4);
const malformedVisuals=Object.values(FIGHTER_FORMS).flat().filter(form=>!form.visual||typeof form.visual!=='object');
const invalidBodyScales=Object.values(FIGHTER_FORMS).flat().filter(form=>['hitboxWidth','hitboxHeight'].some(key=>form.stats?.[key]!==undefined&&(!Number.isFinite(form.stats[key])||form.stats[key]<=0)));

if(invalidFormParents.length)throw new Error('Form parent missing from fighter roster: '+invalidFormParents.join(', '));
if(duplicateFormIds.length)throw new Error('Duplicate fighter form IDs: '+duplicateFormIds.join(', '));
if(malformedMoveSets.length)throw new Error('Form move sets must contain four directions: '+malformedMoveSets.map(form=>form.id).join(', '));
if(malformedVisuals.length)throw new Error('Form visual profiles are missing: '+malformedVisuals.map(form=>form.id).join(', '));
if(invalidBodyScales.length)throw new Error('Invalid transformed hitbox scales: '+invalidBodyScales.map(form=>form.id).join(', '));

export function formsForFighter(fighterId){
 return FIGHTER_FORMS[fighterId]||[];
}
export function getFormDefinition(fighterId,formId='base'){
 return formsForFighter(fighterId).find(form=>form.id===formId)||null;
}
export function formLabel(fighterId,formId='base'){
 return getFormDefinition(fighterId,formId)?.label||'通常形態';
}
export function formStats(fighterId,formId='base'){
 return getFormDefinition(fighterId,formId)?.stats||{};
}
export function formMechanics(fighterId,formId='base'){
 return getFormDefinition(fighterId,formId)?.mechanics||{};
}
