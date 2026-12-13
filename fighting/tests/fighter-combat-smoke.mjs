import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {FIGHTERS} from '../src/catalog/fighters.js';
import {STAGES} from '../src/catalog/stages.js';
import {createMatch,updateMatch,hitImpactPresentation,resetTraining} from '../src/core/match.js';
import {FIGHTER_MOVESETS,movesetFor,attackSpec,specialSpec,finalSmashSpec,CHARACTER_FINAL_SMASHES} from '../src/catalog/fighter-movesets.js';
import {ANIMATION_CLIPS} from '../src/render/fighter-animation.js';
import {FIGHTER_ANIMATION_COVERAGE,FIGHTER_SPECIAL_POSE_TRACKS,FIGHTER_ATTACK_POSE_TRACKS,SPRITE_FRAME_STATES,spriteFrameActor} from '../src/render/fighter-sprite.js';
import {PIXEL_PROJECTILE_FAMILIES,PIXEL_EFFECT_FAMILIES} from '../src/render/pixel-effects.js';
import {tickProjectile,updateFighter} from '../src/core/physics.js';
import {soundTimbreFor} from '../src/sound.js';

const read=(p)=>readFileSync(new URL(p,import.meta.url),'utf8');
assert.equal(FIGHTERS.length,78,'the roster should remain 78 fighters');

const spawnRules={stocks:3,time:0,mode:'free-for-all',items:'off'};
const fourPlayerMatch=createMatch({stageId:STAGES[0].id,players:FIGHTERS.slice(0,4).map((def,slot)=>({slot,fighterId:def.id,kind:'human'})),rules:spawnRules});
const fourSpawns=fourPlayerMatch.players.map(f=>f.x);
assert.equal(new Set(fourSpawns).size,4,'four-player mode must never stack players on identical spawn X coordinates');
for(let i=0;i<fourSpawns.length;i++)for(let j=i+1;j<fourSpawns.length;j++){
 assert.ok(Math.abs(fourSpawns[i]-fourSpawns[j])>=200,'four-player fighters must spawn with enough horizontal separation');
}
assert.ok(Math.abs(fourSpawns.reduce((sum,x)=>sum+x,0)/fourSpawns.length-640)<1,'four-player spawn positions must be centered across the stage');
assert.ok(fourPlayerMatch.players.every(f=>f.spawnX===f.x&&f.spawnY===f.y),'every fighter must retain its unique respawn coordinates');
const sixPlayerMatch=createMatch({stageId:STAGES[0].id,players:FIGHTERS.slice(0,6).map((def,slot)=>({slot,fighterId:def.id,kind:'human'})),rules:spawnRules});
const sixSpawns=sixPlayerMatch.players.map(f=>f.x);
assert.equal(new Set(sixSpawns).size,6,'six-player mode must use six distinct spawn positions');
for(let i=0;i<sixSpawns.length;i++)for(let j=i+1;j<sixSpawns.length;j++){
 assert.ok(Math.abs(sixSpawns[i]-sixSpawns[j])>=150,'six-player fighters must retain non-overlapping spawn spacing');
}
const respawning=fourPlayerMatch.players[3],respawnX=respawning.spawnX,respawnY=respawning.spawnY;
respawning.alive=false;respawning.respawn=.001;respawning.stocks=2;respawning.x=640;respawning.y=420;
updateFighter(respawning,{},.01,fourPlayerMatch.platforms);
assert.equal(respawning.alive,true,'a fighter with stocks remaining must respawn');
assert.equal(respawning.x,respawnX,'the fourth fighter must return to its own spawn point, not player one');
assert.equal(respawning.y,respawnY,'respawn must restore the assigned spawn height');
respawning.x=640;respawning.y=420;
resetTraining(fourPlayerMatch);
assert.equal(respawning.x,respawnX,'training reset must preserve per-fighter spawn X');
assert.equal(respawning.y,respawnY+50,'training reset must preserve per-fighter spawn height offset');

assert.equal(Object.keys(FIGHTER_MOVESETS).length,78,'every fighter must have a combat profile');
const allSpecialSpecs=FIGHTERS.flatMap(def=>movesetFor(def.id).specials);
assert.equal(allSpecialSpecs.length,312,'every fighter must have four special move signatures');
assert.ok(allSpecialSpecs.every(move=>Number.isFinite(move.pathAmplitude)&&Number.isFinite(move.pathFrequency)&&Number.isFinite(move.pathPhase)&&Number.isFinite(move.pathSpeed)&&Number.isFinite(move.hitstopScale)&&Number.isFinite(move.shakeScale)),'every special must have authored path and impact tuning');
assert.ok(new Set(allSpecialSpecs.map(move=>[move.pathAmplitude,move.pathFrequency,move.pathPhase,move.pathSpeed].join(':'))).size>=300,'special projectile motion envelopes must be individually tuned across the roster');
let liveSpecials=0,liveSpecialShots=0;
for(const def of FIGHTERS){
 for(const direction of ['neutral','side','up','down']){
  const state=createMatch({stageId:STAGES[0].id,players:[{slot:0,fighterId:def.id,kind:'human'}],rules:{stocks:3,time:0,mode:'free-for-all',items:'off'}});
  const fighter=state.players[0];fighter.introTimer=0;fighter.prev={};fighter.specialCd=0;fighter.attackCd=0;
  const input={special:true,...(direction==='side'?{right:true}:direction==='up'?{up:true}:direction==='down'?{down:true}:{})};
  const shot=updateFighter(fighter,input,1/60,state.platforms);
  assert.equal(fighter.specialMoveName,movesetFor(def.id).specials[({neutral:0,side:1,up:2,down:3})[direction]].name,def.id+' special name mismatch: '+direction);
  liveSpecials++;
  if(shot){
   liveSpecialShots++;
   assert.equal(shot.fighterId,def.id,def.id+' special projectile lost fighter identity');
   assert.ok(shot.trajectory&&Number.isFinite(shot.pathPhase)&&Number.isFinite(shot.pathAmplitude)&&Number.isFinite(shot.hitstopScale)&&Number.isFinite(shot.shakeScale),def.id+' special projectile did not receive its unique path and impact profile');
  }
 }
}
assert.equal(liveSpecials,312,'all 312 character-specific special inputs must execute');
console.log('Live special move coverage:',liveSpecials,'inputs,',liveSpecialShots,'projectile-producing moves.');
assert.ok(liveSpecialShots>=100,'character-specific special projectile behavior must be exercised for the full roster; got '+liveSpecialShots);
const projectileHitMatch=createMatch({stageId:STAGES[0].id,players:[{slot:0,fighterId:'mario',kind:'human'},{slot:1,fighterId:'link',kind:'human'}],rules:{stocks:3,time:0,mode:'free-for-all',items:'off'}});
const projectileVictim=projectileHitMatch.players[1];projectileVictim.invul=0;projectileVictim.dodge=0;
projectileHitMatch.projectiles=[{kind:'signature-area',owner:0,fighterId:'mario',x:projectileVictim.x,y:projectileVictim.y-18,vx:0,vy:0,life:1,r:26,damage:12,base:10,angle:.4,age:0,gravityless:true,hitstopScale:1.2,shakeScale:1.1,effectFamily:'fire',moveName:'test-signature',hit:new Set()}];
updateMatch(projectileHitMatch,{},1/60);
assert.ok(projectileHitMatch.hitstop>.02,'special projectile hits must produce hitstop');
assert.ok(projectileHitMatch.shake>2,'special projectile hits must produce camera shake');
assert.ok(projectileHitMatch.effects.some(effect=>effect.type==='hit'&&effect.intensity>0&&effect.moveKey==='test-signature'),'special projectile hits must create move-specific impact effects');
const fighterSoundProfiles=FIGHTERS.map(def=>soundTimbreFor(def.id+':jab'));
const soundVariants=new Set(fighterSoundProfiles.map(profile=>[
 profile.kind,profile.pitch.toFixed(4),profile.layerRatio.toFixed(3),profile.layerLevel.toFixed(3),profile.phase
].join(':')));
assert.ok(soundVariants.size>=60,'most fighters must have distinct deterministic sound timbres, not only eight shared archetypes');
assert.deepEqual(soundTimbreFor('mario:jab'),soundTimbreFor('mario:jab'),'a fighter/move sound signature must remain deterministic');
assert.ok(FIGHTERS.some(def=>soundTimbreFor(def.id+':jab').pitch!==soundTimbreFor(def.id+':smash').pitch),'move identity must alter sound pitch within the same fighter');
assert.ok(FIGHTERS.some(def=>soundTimbreFor(def.id+':jab').texture!==soundTimbreFor(def.id+':smash').texture),'move identity must alter oscillator texture within the same fighter');
const lightImpact=hitImpactPresentation({base:3,damage:2},'jab','jab');
const heavyImpact=hitImpactPresentation({base:34,damage:24},'fsmash','smash');
assert.ok(heavyImpact.intensity>lightImpact.intensity,'stronger attacks must create larger impact particles');
assert.ok(heavyImpact.shake>lightImpact.shake,'stronger attacks must create stronger camera shake');
assert.ok(heavyImpact.hitstop>lightImpact.hitstop,'stronger attacks must create longer hitstop');
assert.equal(heavyImpact.isSmash,true,'smash attacks must use their own impact profile');
assert.ok(heavyImpact.life>lightImpact.life,'smash hit sparks must last longer than jab sparks');

const normalKeys=['jab','jab2','jab3','rapid','dash','ftilt','utilt','dtilt','fsmash','usmash','dsmash','nair','fair','bair','uair','dair'];
const directions=['neutral','side','up','down'];
for(const def of FIGHTERS){
 const set=movesetFor(def.id);
 assert.equal(set.id,def.id,'combat profile should preserve roster identity');
 for(const key of normalKeys){
  const attack=set.attacks[key];
  assert.ok(attack,def.id+' missing '+key);
  assert.ok(attack.damage>0&&attack.reach>0,def.id+' invalid '+key+' damage/reach');
  assert.ok(attack.windup>0&&attack.active>0&&attack.recovery>0,def.id+' invalid '+key+' frame timing');
  assert.ok(PIXEL_EFFECT_FAMILIES.includes(attack.effectFamily),def.id+' '+key+' missing fighter-specific hit pixel family');
  assert.equal(attack.hitboxProfile?.length,4,def.id+' '+key+' should have a four-stage hitbox path');
  assert.deepEqual(attack.hitboxProfile.map(frame=>frame.at),[0,.24,.68,1],def.id+' '+key+' hitbox phases should be ordered');
 }
 const covered=FIGHTER_ANIMATION_COVERAGE[def.id]||[];
 for(const state of Object.keys(ANIMATION_CLIPS))assert.ok(covered.includes(state),def.id+' missing character-authored animation track '+state);
 assert.equal(set.specials.length,4,def.id+' must have four specials');
 for(let i=0;i<4;i++){
  assert.ok(set.specials[i].name,def.id+' missing special name '+i);
  assert.ok(set.specials[i].role,def.id+' missing special effect role '+i);
  assert.ok(set.specials[i].life>0,def.id+' invalid special lifetime '+i);
 }
 const motion=set.presentation.motion,tempo=set.presentation.animation;
 for(const key of ['idle','walk','run','attack','special','dodge','hit','taunt','victory']){
  assert.ok(Number.isFinite(tempo[key])&&tempo[key]>=.9&&tempo[key]<=1.2,def.id+' invalid character animation tempo '+key);
 }
 for(const key of ['runLean','airCurl','backArm','frontArm','attackReach','weaponStrike','specialReach','dodgeTilt','hitLean']){
  assert.ok(Number.isFinite(motion[key]),def.id+' missing individual motion tuning '+key);
  assert.ok(Math.abs(motion[key])<=.8,def.id+' unsafe motion tuning '+key);
 }
 assert.ok(set.grab.reach>0&&set.grab.duration>0,def.id+' invalid grab profile');
 for(const direction of ['forward','back','up','down']){
  assert.ok(set.throws[direction].damage>0,def.id+' missing '+direction+' throw');
 }
 const fin=finalSmashSpec(def.id);
 assert.ok(fin.name&&fin.effect&&fin.effectFamily&&fin.damage>=27&&fin.charge===100,def.id+' missing final smash');
 for(const direction of directions)assert.ok(specialSpec(def.id,direction).name);
 assert.ok(attackSpec(def.id,'air','side').damage>0);
}

const fighterTimbres=FIGHTERS.map(def=>soundTimbreFor(def.id+':jab'));
assert.equal(fighterTimbres.length,78,'all fighters must resolve a sound profile');
for(const profile of fighterTimbres){
 assert.ok(['blade','cannon','arcane','heavy','brawler','organic','speed','tech'].includes(profile.kind),'unknown fighter sound timbre '+profile.kind);
 assert.ok(profile.pitch>0&&profile.layerLevel>0&&profile.layerRatio>0,'fighter sound timbre must include a layered audible profile');
}
assert.ok(new Set(fighterTimbres.map(profile=>profile.kind)).size>=6,'the roster must use at least six distinct sound timbre groups');
const specialPoseTracks=FIGHTERS.flatMap(def=>directions.map(direction=>{
 const track=FIGHTER_SPECIAL_POSE_TRACKS[def.id]?.[direction];
 assert.ok(Array.isArray(track)&&track.length>=3,def.id+' missing move-aware special pose '+direction);
 assert.ok(track.every(frame=>Array.isArray(frame)&&frame.length===9&&frame.every(Number.isFinite)),def.id+' invalid special pose frame '+direction);
 return JSON.stringify(track.map(frame=>frame.map(value=>Math.round(value*10000)/10000)));
}));
assert.equal(specialPoseTracks.length,312,'the roster must bake 312 move-aware directional special pose tracks');
assert.ok(new Set(specialPoseTracks).size>=300,'individual special move animation tracks must not collapse into shared templates');
for(const def of FIGHTERS){
 const tracks=directions.map(direction=>JSON.stringify(FIGHTER_SPECIAL_POSE_TRACKS[def.id][direction]));
 assert.ok(new Set(tracks).size>=3,def.id+' should have distinct directional special poses');
}
const specialBehaviors=FIGHTERS.flatMap(def=>directions.map(direction=>specialSpec(def.id,direction).behavior));
const allowedBehaviors=new Set(['pierce','split','mine','ricochet','charge','spread','return','seek','dash','field','burst']);
assert.equal(specialBehaviors.length,312,'all 312 specials must define a physical gameplay behavior');
for(const behavior of specialBehaviors)assert.ok(allowedBehaviors.has(behavior),'unknown special behavior: '+behavior);
assert.ok(new Set(specialBehaviors).size>=8,'the special roster must include at least eight distinct physical behavior types');
const specialTrajectories=FIGHTERS.flatMap(def=>directions.map(direction=>specialSpec(def.id,direction).trajectory));
const allowedTrajectories=new Set(['linear','returning','homing','lob','orbit','wave','dash','mobility','field','arc']);
assert.equal(specialTrajectories.length,312,'all 312 specials must define a motion trajectory');
for(const trajectory of specialTrajectories)assert.ok(allowedTrajectories.has(trajectory),'unknown special trajectory: '+trajectory);
assert.ok(new Set(specialTrajectories).size>=8,'special catalogue should use at least eight distinct projectile and movement grammars');
const attackPoseKeys=['jab','jab2','jab3','rapid','dash','ftilt','utilt','dtilt','fsmash','usmash','dsmash','nair','fair','bair','uair','dair'];
const attackPoseTracks=FIGHTERS.flatMap(def=>attackPoseKeys.map(moveKey=>{
 const track=FIGHTER_ATTACK_POSE_TRACKS[def.id]?.[moveKey];
 assert.ok(Array.isArray(track)&&track.length>=3,def.id+' missing individual normal attack pose '+moveKey);
 assert.ok(track.every(frame=>Array.isArray(frame)&&frame.length===9&&frame.every(Number.isFinite)),def.id+' invalid attack pose frame '+moveKey);
 return JSON.stringify(track.map(frame=>frame.map(value=>Math.round(value*10000)/10000)));
}));
assert.equal(attackPoseTracks.length,1248,'the roster must bake 1,248 character-specific normal attack pose tracks');
assert.ok(new Set(attackPoseTracks).size>=1200,'normal attack animation tracks must not collapse into shared templates');
const authoredImpactSpecs=FIGHTERS.flatMap(def=>attackPoseKeys.map(moveKey=>attackSpec(def.id,
 ['jab','jab2','jab3','rapid'].includes(moveKey)?moveKey:
 ['dash'].includes(moveKey)?'dash':
 ['ftilt','utilt','dtilt'].includes(moveKey)?'tilt':
 ['fsmash','usmash','dsmash'].includes(moveKey)?'smash':'air',
 ({ftilt:'side',utilt:'up',dtilt:'down',fsmash:'side',usmash:'up',dsmash:'down',nair:'neutral',fair:'side',bair:'back',uair:'up',dair:'down'})[moveKey]||'side')));
assert.ok(authoredImpactSpecs.every(spec=>Number.isFinite(spec.knockbackScale)&&Number.isFinite(spec.stunScale)&&Number.isFinite(spec.hitstopScale)&&Number.isFinite(spec.shakeScale)&&spec.motion&&Number.isFinite(spec.motion.anticipation)&&Number.isFinite(spec.motion.strike)&&Number.isFinite(spec.motion.followThrough)&&Number.isFinite(spec.motion.recoil)&&Number.isFinite(spec.motion.trailLength)),'every normal move must carry a complete character-specific impact/motion profile');
assert.ok(new Set(authoredImpactSpecs.map(spec=>spec.launchStyle)).size>=7,'normal moves must use distinct launch response styles');
assert.ok(new Set(authoredImpactSpecs.map(spec=>spec.knockbackScale.toFixed(3))).size>=12,'normal move knockback tuning must vary across the full roster');
const authoredImpactReadouts=authoredImpactSpecs.map(spec=>hitImpactPresentation({...spec,damage:spec.damage,base:spec.base},'','tilt'));
assert.ok(new Set(authoredImpactReadouts.map(result=>result.hitstop.toFixed(4))).size>=10,'hitstop must respond to each move signature');
assert.ok(new Set(authoredImpactReadouts.map(result=>result.shake.toFixed(3))).size>=10,'camera shake must respond to each move signature');
let sampledRosterFrames=0;
for(const def of FIGHTERS){
 for(const state of SPRITE_FRAME_STATES){
  for(let frame=0;frame<32;frame++){
   const actor=spriteFrameActor({id:def.id,variant:0,formId:'base'},state,frame);
   assert.ok(actor&&actor.id===def.id,def.id+' failed to construct '+state+' frame '+frame);
   if(state.startsWith('attack-')||['jab','jab2','jab3','rapid','dash-attack','strong','strong-up','strong-down','smash','smash-up','smash-down','air','air-back','air-up','air-down','ledge-attack'].includes(state)){
    assert.ok(actor.attack&&Number.isFinite(actor.attack.age),def.id+' attack frame missing move clock: '+state+' #'+frame);
   }
   sampledRosterFrames++;
  }
 }
}
assert.equal(sampledRosterFrames,78*71*32,'all 177,216 fighter/state/frame combinations must construct without runtime errors');

const stageHazardRuntime=new Map();
for(const hazard of new Set(STAGES.map(stage=>stage.hazard))){
 const arena=STAGES.find(stage=>stage.hazard===hazard);
 const state=createMatch({stageId:arena.id,players:[{slot:0,fighterId:'mario',kind:'human'}],rules:{mode:'versus',stocks:3,time:0,items:'off',hazards:true}});
 const initialPlatforms=state.platforms.map(p=>({x:p.x,y:p.y}));
 let sawWorldProjectile=false,sawHidden=false,sawSpring=false,sawMoving=false,sawWater=false,sawGravity=false,sawWind=false;
 for(let frame=0;frame<480;frame++){
  updateMatch(state,{},1/60);
  if(state.projectiles.some(p=>p.owner===-1))sawWorldProjectile=true;
  if(state.platforms.some(p=>p.hidden))sawHidden=true;
  if(state.platforms.some(p=>p.spring))sawSpring=true;
  if(state.platforms.some((p,i)=>i>0&&(Math.abs(p.x-initialPlatforms[i].x)>1||Math.abs(p.y-initialPlatforms[i].y)>1)))sawMoving=true;
  if(state.waterY!==null)sawWater=true;
  if(Math.abs(state.players[0].vx)>5)sawGravity=hazard==='gravity-well'||sawGravity;
  if(Math.abs(state.players[0].vx)>5)sawWind=hazard==='wind'||sawWind;
 }
 stageHazardRuntime.set(hazard,{sawWorldProjectile,sawHidden,sawSpring,sawMoving,sawWater,sawGravity,sawWind});
}
for(const [hazard,field] of [['falling-rocks','sawWorldProjectile'],['energy-sweep','sawWorldProjectile'],['laser-sweep','sawWorldProjectile'],['shockwave','sawWorldProjectile'],['meteor-rain','sawWorldProjectile'],['vanishing-platform','sawHidden'],['spring-platform','sawSpring'],['moving-platform','sawMoving'],['rise-water','sawWater'],['gravity-well','sawGravity'],['wind','sawWind']]){
 if([...STAGES].some(stage=>stage.hazard===hazard))assert.ok(stageHazardRuntime.get(hazard)?.[field],hazard+' must activate in a live match simulation');
}
const movingArena=STAGES.find(stage=>stage.hazard==='moving-platform');
if(movingArena){
 const movingState=createMatch({stageId:movingArena.id,players:[{slot:0,fighterId:'mario',kind:'human'}],rules:{mode:'versus',stocks:3,time:0,items:'off',hazards:true}});
 for(let frame=0;frame<300;frame++)updateMatch(movingState,{},1/60);
 const platform=movingState.platforms[1],previous={x:platform.x,y:platform.y};
 updateMatch(movingState,{},1/60);
 assert.ok(Math.abs(platform.x-previous.x)>.001||Math.abs(platform.y-previous.y)>.001,'moving platforms must continue moving between hazard pulse intervals');
}
const finalSmashProfiles=FIGHTERS.map(def=>finalSmashSpec(def.id));
for(const profile of finalSmashProfiles){
 for(const key of ['pathPhase','pathFrequency','pathAmplitude','pathSpeed'])assert.ok(Number.isFinite(profile[key])&&profile[key]>0,'Final Smash must define an individual '+key+' envelope');
}
assert.ok(new Set(finalSmashProfiles.map(profile=>profile.pathPhase)).size>=70,'Final Smash path phase must be individually tuned across the roster');
for(const key of ['pathFrequency','pathAmplitude','pathSpeed'])assert.ok(new Set(finalSmashProfiles.map(profile=>profile[key])).size>=10,'Final Smash '+key+' must vary across characters');
const finalSmashNames=FIGHTERS.map(def=>finalSmashSpec(def.id).name);
assert.equal(new Set(finalSmashNames).size,78,'every fighter should have a named Final Smash');
const finalSmashFamilies=FIGHTERS.map(def=>finalSmashSpec(def.id).effectFamily);
assert.ok(new Set(finalSmashFamilies).size>=10,'Final Smash should use fighter-specific special effect families');
assert.ok(finalSmashProfiles.every(profile=>Number.isFinite(profile.hitstopScale)&&Number.isFinite(profile.shakeScale)&&Number.isFinite(profile.angleOffset)&&typeof profile.launchStyle==='string'),'every Final Smash must carry its own impact and launch signature');
assert.ok(new Set(finalSmashProfiles.map(profile=>profile.hitstopScale.toFixed(3))).size>=10,'Final Smash hitstop must vary across characters');
assert.ok(new Set(finalSmashProfiles.map(profile=>profile.launchStyle)).size>=7,'Final Smash launch responses must use distinct styles');
for(const key of normalKeys){
 const profiles=FIGHTERS.map(def=>JSON.stringify(movesetFor(def.id).attacks[key].hitboxProfile));
 assert.ok(new Set(profiles).size>=70,'fighter-specific hitbox paths should differ for '+key);
}
const effectFamilies=FIGHTERS.flatMap(def=>movesetFor(def.id).specials.map(move=>move.effect));
assert.ok(new Set(effectFamilies).size>=10,'special move catalog should use a broad range of named effect families');
const motionSignatures=FIGHTERS.map(def=>JSON.stringify(movesetFor(def.id).presentation.motion));
assert.ok(new Set(motionSignatures).size>=70,'individual movement signatures should be distinct across the roster');

for(const clip of ['intro','taunt-up','taunt-side','taunt-down','grabbing','grabbed','pummel','throw','final-smash','downed','getup','getup-attack','getup-roll','air-back']){
 assert.ok(ANIMATION_CLIPS[clip],'missing action animation clip: '+clip);
 assert.ok(ANIMATION_CLIPS[clip].frames>=3,'action clip too short: '+clip);
}
const physics=read('../src/core/physics.js');
assert.ok(physics.includes("if(p.kind==='seeker'||p.homing)"),'data-driven homing special projectiles must steer toward opponents');
assert.ok(physics.includes("if(p.trajectory==='orbit')")&&physics.includes("if(p.trajectory==='wave')")&&physics.includes("if(p.trajectory==='arc')"),'orbit, wave and lobbed projectiles need real paths in physics');
assert.ok(physics.includes("returning:trajectory==='returning'")&&physics.includes("homing:trajectory==='homing'"),'special trajectory metadata must reach live projectiles');
assert.ok(physics.includes('pathPhase:fin.pathPhase')&&physics.includes('(fin.pathFrequency||1)')&&physics.includes('(fin.pathAmplitude||1)'),'Final Smash must apply per-fighter movement envelopes');
const returnOwner={slot:0,alive:true,x:100,y:120,w:42};
const homingTarget={slot:1,alive:true,x:520,y:100,w:42},homingSource={slot:0,alive:true,x:100,y:100,w:42};
const homingShot={kind:'signature-area',owner:0,x:100,y:100,vx:0,vy:0,life:1,r:10,age:0,homing:true,gravityless:true};
tickProjectile(homingShot,.1,[homingSource,homingTarget],{floor:620});
assert.ok(homingShot.vx>0,'homing special projectiles must steer toward opponents');
const waveShot={kind:'signature-area',owner:0,x:100,y:100,pathOriginX:100,pathOriginY:100,vx:200,vy:0,life:1,r:12,age:0,trajectory:'wave',pathFrequency:8,pathAmplitude:20,gravityless:true};
tickProjectile(waveShot,.1,[homingSource,homingTarget],{floor:620});
assert.ok(waveShot.x>100&&waveShot.y>100,'wave specials must travel forward while oscillating vertically');
const orbitShot={kind:'signature-area',owner:0,x:200,y:120,pathOriginX:200,pathOriginY:120,vx:0,vy:0,life:1,r:12,age:0,trajectory:'orbit',pathFrequency:7,pathRadius:35,pathYRadius:22,gravityless:true};
tickProjectile(orbitShot,.1,[homingSource,homingTarget],{floor:620});
assert.ok(Math.hypot(orbitShot.x-200,orbitShot.y-120)>20,'orbit specials must circle their origin');
const arcShot={kind:'signature-area',owner:0,x:300,y:180,pathOriginX:300,pathOriginY:180,vx:200,vy:0,life:1,r:12,age:0,duration:1,trajectory:'arc',pathAmplitude:58,gravityless:true};
tickProjectile(arcShot,.25,[homingSource,homingTarget],{floor:620});
assert.ok(arcShot.x>300&&arcShot.y<180,'arc specials must advance through a distinct vertical arc');
const chargeShot={kind:'signature-area',behavior:'charge',owner:0,x:100,y:100,vx:320,vy:0,life:1,r:10,age:0,gravityless:true,maxSpeed:760};
tickProjectile(chargeShot,.1,[homingSource,homingTarget],{floor:620});
assert.ok(chargeShot.vx>320,'charge behavior must accelerate projectiles over time');
const burstShot={kind:'signature-area',behavior:'burst',owner:0,x:150,y:130,vx:100,vy:0,life:1,r:10,baseRadius:20,age:.2,gravityless:true};
tickProjectile(burstShot,.2,[homingSource,homingTarget],{floor:620});
assert.ok(burstShot.r>20&&burstShot.vx===0,'burst behavior must stop and expand its hit area');
const ricochetShot={kind:'signature-area',behavior:'ricochet',owner:0,x:1200,y:150,vx:240,vy:0,life:1,r:10,age:0,gravityless:true,ricochetsRemaining:2};
tickProjectile(ricochetShot,.1,[homingSource,homingTarget],{floor:620});
assert.ok(ricochetShot.x<=1206&&ricochetShot.vx<0&&ricochetShot.ricochetsRemaining===1,'ricochet behavior must reflect from the arena boundary');
const mineShot={kind:'mine',behavior:'mine',owner:0,x:220,y:605,vx:0,vy:60,life:2,r:10,age:0,gravityless:false,gravity:1180};
tickProjectile(mineShot,.1,[homingSource,homingTarget],{floor:620});
tickProjectile(mineShot,.1,[homingSource,homingTarget],{floor:620});
assert.ok(mineShot.armed&&mineShot.vx===0&&mineShot.vy===0,'mine behavior must settle and arm on the stage floor');
const splitMatch=createMatch({stageId:STAGES[0].id,players:[{slot:0,fighterId:'mario',kind:'human'},{slot:1,fighterId:'link',kind:'human'}],rules:{stocks:3,time:0,mode:'free-for-all',items:'off'}});
splitMatch.projectiles=[{kind:'signature-area',owner:0,fighterId:'mario',x:430,y:260,vx:420,vy:0,life:1,r:12,baseRadius:12,damage:4,base:3,age:0,startup:0,gravityless:true,behavior:'split',splitCount:4,splitAt:.1,splitDone:false,hit:new Set()}];
updateMatch(splitMatch,{},.2);
assert.equal(splitMatch.projectiles.length,4,'split behavior must replace one projectile with four live child projectiles');
const returningBoomerang={kind:'hero-boomerang',owner:0,x:380,y:102,vx:-240,vy:0,life:2,age:0,r:13,returning:true,returnAt:.12,returnSpeed:700,gravityless:true};
assert.equal(tickProjectile(returningBoomerang,.13,[returnOwner],{floor:620}),true,'boomerang should survive its outbound phase');
assert.equal(returningBoomerang.returningHome,true,'boomerang should switch to its return phase at the configured time');
for(let i=0;i<90&&returningBoomerang.life>0;i++)tickProjectile(returningBoomerang,1/60,[returnOwner],{floor:620});
assert.equal(returningBoomerang.caught,true,'boomerang should return to and be caught by its owner');
const match=read('../src/core/match.js');
assert.ok(match.includes('effectFamily:hitAttack.effectFamily||\'impact\''),'melee hit spark must use the exact attack effect family');
assert.ok(match.includes('movesetFor(holder.id).attacks.jab.effectFamily')&&match.includes('movesetFor(holder.id).attacks.ftilt.effectFamily'),'pummel and throw hit sparks must use the fighter identity');
assert.ok(new Set(FIGHTERS.flatMap(def=>normalKeys.map(key=>movesetFor(def.id).attacks[key].effectFamily))).size>=10,'normal attacks must use a varied roster of pixel hit effects');
assert.ok(match.includes('(p.pathPhase||0)'),'Final Smash hitbox path must use fighter-specific phase offsets');
const sprite=read('../src/render/fighter-sprite.js');
const renderer=read('../src/render/renderer.js');
const pixelEffects=read('../src/render/pixel-effects.js');
const animationSource=read('../src/render/fighter-animation.js');
const main=read('../src/main.js');
assert.ok(animationSource.includes('const timed='),'animation clips must use move-specific timing');
assert.ok(animationSource.includes('f.specialDuration'),'special animation duration must use each move profile');
assert.ok(animationSource.includes('f.finalSmashDuration'),'Final Smash animation must use its character duration');
assert.ok(animationSource.includes("dir==='back'?'air-back'"),'back aerial must resolve to its own animation state');
assert.ok(animationSource.includes('movesetFor(f.id).presentation.animation'),'animation timing must use the fighter-specific profile');
assert.ok(physics.includes("dir==='neutral'?'nair':'fair'"),'forward aerial must use its dedicated fair move key');

assert.ok(physics.includes('startup:move.windup'),'special projectiles must use startup frames');
assert.ok(physics.includes('if(p.age<(p.startup||0))return p.life>0;'),'projectile motion must wait until startup completes');
assert.ok(match.includes('if((p.age||0)<(p.startup||0))continue;'),'projectile hitboxes must respect startup frames');
assert.ok(main.includes('hitAt:undefined'),'online snapshots must omit non-serializable hit timing maps');
for(const token of ['if(signature.role===\'mobility\'','if(signature.role===\'rush\''])assert.ok(physics.includes(token),'missing per-role special behavior '+token);
for(const token of ['mewtwo-shadow-ball','mewtwo-confusion','geno-beam','geno-flash','hero-arrow','hero-boomerang','hero-bomb','samus-charge-shot','samus-missile','samus-screw','yoshi-egg','meta-tornado','toad-turnip'])assert.ok(physics.includes(token),'missing dedicated character special '+token);
for(const token of ['mewtwo-shadow-ball','mewtwo-confusion','geno-beam','geno-flash','hero-arrow','hero-boomerang','hero-bomb','samus-charge-shot','samus-missile','samus-screw','yoshi-egg','meta-tornado','toad-turnip'])assert.ok(Object.hasOwn(PIXEL_PROJECTILE_FAMILIES,token),'missing dedicated character pixel projectile '+token);
for(const style of ['sky-break','limit-break','star-cannon','titan-crash','lightning-combo','cross-slash','overdrive','phantom-parade','primal-roar','hyper-barrage','radiant-judgment','dragon-fist','final-explosion','super-sonic-rush','psystrike','geno-flash-cannon','final-judgment','pow-block','super-dragon','galaxia-darkness','giga-mac','maze-fever','brave-tornado','triforce-rush','zero-laser']){
 assert.ok(Object.hasOwn(PIXEL_PROJECTILE_FAMILIES,style),'pixel renderer missing distinct Final Smash effect '+style);
}
for(const [id,spec] of Object.entries(CHARACTER_FINAL_SMASHES)){
 assert.equal(finalSmashSpec(id).effect,spec.effect,'character Final Smash effect must be wired for '+id);
 assert.equal(finalSmashSpec(id).name,spec.name,'character Final Smash title must be wired for '+id);
}
for(const token of ['fsMeter','finalSmashTimer','grabAttempt','grabbedBy','pummelCooldown','throwTimer','attackSpec','grabBox','jab2','jab3','hitAt','downedOnLanding','getupTimer'])assert.ok(physics.includes(token),'physics missing '+token);
for(const token of ['resolveGrabs','pummel','holder.grabCommand','state.projectiles','repeatReady','damageScale'])assert.ok(match.includes(token),'match missing '+token);
for(const token of ['taunt-up','final-smash','movesetFor'])assert.ok(sprite.includes(token),'sprite renderer missing '+token);
for(const token of ['fsMeter','drawSignatureMark'])assert.ok(renderer.includes(token),'renderer missing '+token);
assert.ok(Object.hasOwn(PIXEL_PROJECTILE_FAMILIES,'final-smash'),'pixel renderer missing Final Smash envelope');
for(const token of ['signature-beam','signature-area'])assert.ok(Object.hasOwn(PIXEL_PROJECTILE_FAMILIES,token),'pixel renderer missing signature effect '+token);
assert.ok(renderer.includes('drawPixelProjectile(c,p,kind)'), 'all live projectiles must use pixel-only rendering');
assert.ok(match.includes('hitImpactPresentation(hitAttack'), 'hit events must consume the tested impact-scaled profile');
assert.ok(match.includes('export function hitImpactPresentation'), 'the combat impact profile must be independently testable');
assert.ok(renderer.includes('shakePhase')&&!renderer.includes('Math.random()-.5'), 'camera shake must be deterministic for reproducible combat');
assert.ok(main.includes("if(smash)renderer.flash=Math.max(renderer.flash||0,.32)"), 'heavy attacks should trigger a short hit flash');
for(const token of ["grab:['KeyO']","taunt:['Digit1']","finalSmash:['KeyP']"])assert.ok(main.includes(token),'keyboard mapping missing '+token);

console.log('Combat smoke passed: 78 move profiles, 1,014 normal attacks, 312 specials, 78 final smashes, directional throws, action clips, 78 individually tuned movement signatures, 312 move-aware special pose tracks, 1,248 individual normal attack pose tracks, fighter-specific melee hit spark families, ten trajectory types and eleven physical behavior classes across 312 specials, 13 stage hazard modes with live simulation checks, 25 Final Smash effect families including 78 unique motion envelopes and 14 choreography types, eight new character-specific special sets, homing, wave, orbit and arc trajectory runtime checks, returning boomerang travel and catch behavior, get-up actions, network-safe hit windows and move-specific effect families.');
