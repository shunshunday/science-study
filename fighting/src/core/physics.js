import {fighter} from '../catalog/fighters.js';
import {formStats,formMechanics} from '../catalog/fighter-forms.js';
import {clamp,rectsOverlap} from './math.js';
import {attackSpec,specialSpec,finalSmashSpec,movesetFor} from '../catalog/fighter-movesets.js';

export function createFighter(slot,def,kind='cpu',level=5,team=slot%2,stocks=3){
 return {slot,id:def.id,kind,level,team,x:250+(slot%3)*390,y:300-Math.floor(slot/3)*55,vx:0,vy:0,w:42,h:66,damage:0,stocks,kos:0,dealt:0,falling:false,grounded:false,coyote:.08,jumps:0,facing:slot%2? -1:1,stun:0,invul:1.2,shield:0,dodge:0,ledge:0,drop:0,attack:null,attackCd:0,specialCd:0,combo:0,comboTimer:0,respawn:0,lastHitBy:-1,variant:0,formId:'base',auraMultiplier:1,evolutionMeter:0,formTimer:0,formReturnTo:'base',alive:true,animClock:0,landTimer:0,landClock:0,specialTimer:0,specialClock:0,koTimer:0,koClock:0,spawnTimer:0,spawnClock:0,hitClock:0,dashTimer:0,fsMeter:0,finalSmashTimer:0,finalSmashClock:0,tauntTimer:0,tauntClock:0,tauntIndex:0,introTimer:.68,introClock:0,grabCooldown:0,grabAttempt:0,grabbing:-1,grabbedBy:-1,grabbedTimer:0,grabEscape:0,grabCommand:'',grabThrowDirection:'forward',pummelCooldown:0,pummelTimer:0,pummelClock:0,throwTimer:0,throwClock:0,turnTimer:0,turnClock:0,skidTimer:0,skidClock:0,dodgeType:'spot',dodgeClock:0,crouching:false,crawling:false,downed:false,downedTimer:0,downedClock:0,downedOnLanding:false,getupTimer:0,getupClock:0,getupType:'stand'};
}
function setMelee(f,kind,dir){
 const d=fighter(f.id),fs=formStats(f.id,f.formId),fm=formMechanics(f.id,f.formId);
 const spec=attackSpec(f.id,kind,dir);
 const aura=f.id==='lucario'&&fm.aura!==false?(f.auraMultiplier||1):1;
 const power=fs.damage||fs.power||1;
 const life=spec.windup+spec.active+spec.recovery;
 f.crouching=false;f.crawling=false;
 f.attack={
  kind,dir,moveKey:kind.startsWith('jab')?kind:kind==='rapid'?'rapid':kind==='dash'?'dash':kind==='tilt'?(dir==='up'?'utilt':dir==='down'?'dtilt':'ftilt'):kind==='smash'?(dir==='up'?'usmash':dir==='down'?'dsmash':'fsmash'):kind==='air'?(dir==='up'?'uair':dir==='down'?'dair':dir==='back'?'bair':dir==='neutral'?'nair':'fair'):'ftilt',
  moveName:spec.label,effectFamily:spec.effectFamily||'impact',life,maxLife:life,age:0,windup:spec.windup,active:spec.active,recovery:spec.recovery,
  damage:spec.damage*power*aura,base:spec.base*(fs.knockback||1)*aura,reach:spec.reach*d.power*(fs.reach||1),
  angle:spec.angle,angleOffset:spec.angleOffset,knockbackScale:spec.knockbackScale,stunScale:spec.stunScale,hitstopScale:spec.hitstopScale,shakeScale:spec.shakeScale,launchStyle:spec.launchStyle,motion:spec.motion,hitHeight:spec.hitHeight,hitboxProfile:spec.hitboxProfile,hit:new Set(),hitAt:new Map(),rehit:kind==='rapid' ? .17 : 0,stun:(kind==='smash'||kind==='jab3') ? .34 : .18,
  formId:f.formId||'base',marthMode:fm.marthMode||null
 };
 f.attackCd=Math.max(.16,spec.windup+spec.active+spec.recovery*.62);
 f.attackAction=f.attack.moveKey;
}

function special(f,input){
 const d=fighter(f.id),direction=input.up?'up':input.down?'down':(input.left||input.right)?'side':'neutral';
 const fs=formStats(f.id,f.formId),fm=formMechanics(f.id,f.formId),move=specialSpec(f.id,direction);
 const moveDuration=move.windup+move.active+move.recovery;
 f.specialTimer=moveDuration;f.specialClock=0;f.specialDuration=moveDuration;
 f.specialWindup=move.windup;f.specialActive=move.active;f.specialRecovery=move.recovery;
 f.specialDirection=direction;f.specialMoveName=move.name;
 f.specialCd=Math.max(direction==='up'?1.0:1.1,moveDuration*.9+.55);
 const setShot=(kind,damage,base,r,life,vx=f.facing*460,vy=0)=>({
  owner:f.slot,fighterId:f.id,direction,x:f.x+f.facing*35,y:f.y-24,vx,vy,life,r,damage,base,angle:move.angle??.3,color:d.color,kind,fxKind:kind,
  effect:move.effect,effectFamily:move.effect,startup:move.windup,active:move.active,moveName:move.name,
  trajectory:move.trajectory,behavior:move.behavior,homing:move.trajectory==='homing',returning:move.trajectory==='returning',
  returnAt:move.returnAt,returnSpeed:Math.max(560,move.pathSpeed||move.speed||460),
  pathOriginX:f.x+f.facing*35,pathOriginY:f.y-24,pathAmplitude:move.pathAmplitude,pathFrequency:move.pathFrequency,pathPhase:move.pathPhase,
  pathSpeed:move.pathSpeed,pathRadius:move.pathRadius,pathYRadius:(move.pathAmplitude||r*.82)*.72,duration:life,
  gravity:move.trajectory==='lob'?980:move.trajectory==='arc'?780:0,gravityless:!['lob','arc'].includes(move.trajectory),
  baseRadius:r,hitstopScale:move.hitstopScale,shakeScale:move.shakeScale,
  ricochetsRemaining:move.behavior==='ricochet'?(move.ricochets||2):0,splitCount:move.splitCount||4,splitAt:.14,splitDone:false,
  piercing:move.behavior==='pierce',pierceRemaining:move.behavior==='pierce'?2:0,hit:new Set()
 });
 if(f.id==='sonic'){
  if(direction==='neutral'){const shot=setShot('seeker',10,7,14,.95,f.facing*520,-24);shot.moveName='ホーミングアタック';return shot;}
  if(direction==='side'){f.vx=f.facing*790;f.vy-=65;f.invul=Math.max(f.invul,.12);setMelee(f,'smash','side');f.attack.damage*=.82;return null;}
  if(direction==='up'){f.vy=-845;f.jumps=2;f.grounded=false;f.invul=Math.max(f.invul,.12);return setShot('spring-ring',5,3,16,.5,0,-90);}
  f.speedBoost=3.2;f.vx*=.35;return {...setShot('spin-charge',8,6,26,.48,0,0),kind:'field'};
 }
 if(f.id==='mewtwo'){
  if(direction==='neutral')return {...setShot('mewtwo-shadow-ball',13,9,19,1.15,f.facing*470,-8),moveName:'シャドーボール'};
  if(direction==='side')return {...setShot('mewtwo-confusion',8,5,48,.42,0,0),kind:'field',pullRadius:0,moveName:'ねんりき'};
  if(direction==='up'){f.x=clamp(f.x+f.facing*205,65,1215);f.y=Math.max(95,f.y-24);f.invul=Math.max(f.invul,.38);f.vx=0;return null;}
  return {...setShot('mewtwo-disable',9,7,34,.5,f.facing*240,0),moveName:'かなしばり'};
 }
 if(f.id==='geno'){
  if(direction==='neutral')return {...setShot('geno-beam',12,9,15,1.05,f.facing*600,0),moveName:'ジェノビーム'};
  if(direction==='side'){f.vx=f.facing*640;f.vy-=40;setMelee(f,'smash','side');f.attack.moveName='ジェノワール';f.attack.damage*=.9;return null;}
  if(direction==='up'){f.vy=-790;f.jumps=2;f.grounded=false;f.invul=Math.max(f.invul,.18);return null;}
  return {...setShot('geno-flash',17,13,30,.82,f.facing*340,-55),moveName:'ジェノフラッシュ'};
 }
 if(f.id==='link'||f.id==='toon-link'||f.id==='dark-link'){
  if(direction==='neutral')return {...setShot('hero-arrow',9,7,10,1.35,f.facing*650,-16),moveName:'勇者の弓'};
  if(direction==='side')return {...setShot('hero-boomerang',8,6,13,1.18,f.facing*510,-35),returning:true,returnAt:.46,returnSpeed:690,gravityless:true,moveName:'ブーメラン'};
  if(direction==='up'){f.vy=-760;f.jumps=2;f.grounded=false;f.invul=Math.max(f.invul,.16);setMelee(f,'smash','up');f.attack.damage*=.8;return null;}
  return {...setShot('hero-bomb',12,9,18,1.5,f.facing*365,-120),kind:'bomb',moveName:'爆弾'};
 }
 if(f.id==='samus'){
  if(direction==='neutral')return {...setShot('samus-charge-shot',14,10,16,1.15,f.facing*610,0),moveName:'チャージショット'};
  if(direction==='side')return {...setShot('samus-missile',10,8,13,1.55,f.facing*380,-10),kind:'seeker',moveName:'ミサイル'};
  if(direction==='up'){f.vy=-790;f.jumps=2;f.grounded=false;f.invul=Math.max(f.invul,.2);return setShot('samus-screw',8,6,28,.5,f.facing*180,-360);}
  return {...setShot('samus-bomb',8,6,15,1.1,0,100),kind:'bomb',moveName:'ボム'};
 }
 if(f.id==='yoshi'){
  if(direction==='neutral')return {...setShot('yoshi-egg',10,7,15,1.05,f.facing*410,-240),moveName:'たまご投げ'};
  if(direction==='side'){f.vx=f.facing*590;f.vy-=25;f.invul=Math.max(f.invul,.12);setMelee(f,'smash','side');f.attack.damage*=.82;return null;}
  if(direction==='up'){f.vy=-690;f.jumps=2;f.grounded=false;f.invul=Math.max(f.invul,.14);return setShot('yoshi-wing-flutter',4,3,18,.45,0,-120);}
  f.vy=610;f.grounded=false;return {...setShot('yoshi-ground-pound',12,10,30,.42,0,180),kind:'field'};
 }
 if(f.id==='meta-knight'){
  if(direction==='neutral')return {...setShot('meta-tornado',9,6,30,.8,0,0),kind:'field',moveName:'マッハトルネイド'};
  if(direction==='side'){f.vx=f.facing*660;f.vy-=25;f.invul=Math.max(f.invul,.1);setMelee(f,'air','side');f.attack.moveName='ドリルラッシュ';return null;}
  if(direction==='up'){f.vy=-840;f.jumps=2;f.grounded=false;f.invul=Math.max(f.invul,.12);setMelee(f,'air','up');f.attack.moveName='シャトルループ';return null;}
  f.x=clamp(f.x-f.facing*125,65,1215);f.invul=Math.max(f.invul,.42);return null;
 }
 if(f.id==='toad'){
  if(direction==='neutral')return {...setShot('toad-turnip',9,6,13,.95,f.facing*490,-190),moveName:'カブ投げ'};
  if(direction==='side'){f.vx=f.facing*690;f.vy-=35;setMelee(f,'dash','side');return null;}
  if(direction==='up'){f.vy=-835;f.jumps=2;f.grounded=false;return null;}
  return {...setShot('toad-spore',8,5,36,.62,0,0),kind:'field',moveName:'スポアバースト'};
 }
 if(f.id==='goku'){
  if(direction==='neutral')return setShot('kamehameha',14,10,19,1.05,f.facing*640,0);
  if(direction==='side'){f.vx=f.facing*690;f.vy-=90;f.invul=Math.max(f.invul,.16);setMelee(f,'smash','side');return null;}
  if(direction==='up'){f.x=clamp(f.x+f.facing*135,80,1200);f.vy=-80;f.invul=Math.max(f.invul,.3);return null;}
  return setShot('spirit-bomb',16,12,23,1.15,f.facing*255,-190);
 }
 if(f.id==='vegeta'){
  if(direction==='neutral')return setShot('galick-gun',14,10,18,1.05,f.facing*630,0);
  if(direction==='side')return setShot('big-bang-attack',17,12,25,1.0,f.facing*420,-12);
  if(direction==='up')return setShot('final-flash',16,11,23,.82,f.facing*250,-180);
  f.vx=f.facing*520;f.invul=Math.max(f.invul,.1);setMelee(f,'smash','side');return null;
 }
 if(f.id==='sans'){
  if(direction==='neutral')return setShot('gaster-blaster',13,9,23,.9,f.facing*520,0);
  if(direction==='side')return setShot('bone-rush',10,7,15,.82,f.facing*610,-10);
  if(direction==='up'){f.x=clamp(f.x+f.facing*155,80,1200);f.y=Math.max(110,f.y-45);f.invul=Math.max(f.invul,.34);return null;}
  return {...setShot('dark-curse',5,3,39,.5,0,0),pullRadius:0};
 }
 if(f.id==='ice-climbers'&&fm.soloClimber){
  if(direction==='up'){f.vy=-760*d.speed*(fs.jump||1);f.jumps=2;f.grounded=false;f.invul=Math.max(f.invul,.22);f.vx+=f.facing*80;return null;}
  if(direction==='side'){f.vx=f.facing*625*d.speed;f.vy-=65;setMelee(f,'tilt','side');return null;}
  if(direction==='down'){f.shield=Math.max(f.shield,.4);return {...setShot('ice-blizzard',9,6,34,.72,0,0),pullRadius:116};}
  f.specialCd=.72;
  return setShot('ice-shard',8.5,5.5,11,.9,f.facing*570,-24);
 }
 if(f.id==='agumon'&&direction==='down'&&(f.formId||'base')==='base'&&f.evolutionMeter>=100){
  f.formId='greymon';f.formTimer=8;f.formReturnTo='base';f.evolutionMeter=0;f._evolutionDamageSeen=f.dealt;f.invul=Math.max(f.invul,.45);return null;
 }
 if(f.id==='agumon'&&fm.digivolution==='greymon'){
  if(direction==='up'){f.vy=-720;f.jumps=2;f.grounded=false;f.invul=Math.max(f.invul,.18);return null;}
  if(direction==='side'){f.vx=f.facing*510;setMelee(f,'smash','side');return null;}
  if(direction==='down')return setShot('greymon-quake',12,9,38,.7,0,0);
  return setShot('mega-flame',11,7,17,1.15,f.facing*455,-18);
 }

 if(f.id==='mega-man'&&fm.moveset==='mega-smash'){
  if(direction==='up'){f.vy=-760;f.jumps=2;f.grounded=false;return null;}
  if(direction==='side')return setShot('sticky-bomb',10,5,12,1.8,f.facing*390,-20);
  if(direction==='down'){f.shield=Math.max(f.shield,.65);return setShot('field',4,3,31,.55,0,0);}
  return setShot('metal-blade',8,5,10,1.15,f.facing*560,-25);
 }
 if(f.id==='little-mac'&&fm.moveset==='mac-smash'){
  if(direction==='up'){f.vy=-810;f.jumps=2;f.grounded=false;setMelee(f,'smash','up');return null;}
  if(direction==='side'){f.vx=f.facing*690;f.vy=-210;f.invul=Math.max(f.invul,.1);setMelee(f,'smash','side');return null;}
  if(direction==='down'){f.shield=Math.max(f.shield,.65);return setShot('counter',7,8,25,.35,0,0);}
  f.vx=f.facing*410;setMelee(f,'smash','side');return null;
 }
 if(f.id==='shantae'&&fm.shantaeForm==='monkey'){
  if(direction==='neutral'){setMelee(f,'jab','side');return null;}
  if(direction==='side'){f.vx=f.facing*650;f.vy-=40;f.invul=Math.max(f.invul,.12);setMelee(f,'tilt','side');return null;}
  if(direction==='up'){f.vy=-825;f.jumps=2;f.grounded=false;f.invul=Math.max(f.invul,.12);return null;}
  setMelee(f,'smash','down');return null;
 }
 if(f.id==='shantae'&&fm.shantaeForm==='elephant'){
  if(direction==='neutral'){setMelee(f,'smash','side');return null;}
  if(direction==='side'){f.vx=f.facing*430;f.invul=Math.max(f.invul,.16);setMelee(f,'smash','side');return null;}
  if(direction==='up'){f.vy=-590;f.jumps=2;f.grounded=false;return null;}
  f.vy=720;setMelee(f,'smash','down');return null;
 }
 if(f.id==='shantae'&&fm.shantaeForm==='harpy'){
  if(direction==='neutral')return setShot('harpy-talon',8,5,8,.7,f.facing*760,-30);
  if(direction==='side'){f.vx=f.facing*610;f.vy=-145;f.grounded=false;setMelee(f,'air','side');return null;}
  if(direction==='up'){f.vy=-420;f.vx+=f.facing*120;f.grounded=false;f.invul=Math.max(f.invul,.12);return null;}
  f.vy=650;f.grounded=false;setMelee(f,'air','down');return null;
 }
 if(f.id==='nega-shantae'){
  if(direction==='neutral')return setShot('dark-fire',10,7,13,.9,f.facing*500,-12);
  if(direction==='side'){f.vx=f.facing*675;f.vy-=35;f.invul=Math.max(f.invul,.14);setMelee(f,'smash','side');return setShot('monkey-bullet',7,4,11,.55,f.facing*625,-10);}
  if(direction==='up'){f.vy=-720;f.jumps=2;f.grounded=false;f.invul=Math.max(f.invul,.2);return null;}
  f.shield=Math.max(f.shield,.65);return setShot('dark-curse',5,3,34,.5,0,0);
 }
 if(direction==='up'){
  f.vy=-680*d.speed*(fs.jump||1)*(fs.speed||1);f.jumps=2;f.grounded=false;f.ledge=0;f.invul=Math.max(f.invul,.28);
  if(d.archetype==='trickster'||d.archetype==='aerial')f.vx+=f.facing*220;
  if(d.archetype==='heavy')f.vy=-585;
  return null;
 }
 if(direction==='side'&&(d.archetype==='rush'||d.archetype==='trickster'||d.archetype==='brawler')){
  f.vx=f.facing*(580+80*d.speed*(fs.speed||1));f.vy-=75;f.invul=Math.max(f.invul,.14);return null;
 }
 const signature=specialSpec(f.id,direction);
 const power=(fs.damage||fs.power||1)*(f.id==='lucario'&&fm.aura!==false?(f.auraMultiplier||1):1);
 if(signature.role==='mobility'&&direction==='neutral'){
  if(!f.grounded){f.vy=clamp(f.vy,-260,120);f.vx+=f.facing*90;f.invul=Math.max(f.invul,.08);}
  else{f.vx=f.facing*420;f.dashTimer=.16;}
  f.specialMoveName=signature.name;return null;
 }
 if(signature.role==='mobility'&&direction==='side'){
  f.vx=f.facing*Math.max(420,signature.speed||0);f.vy-=70;f.invul=Math.max(f.invul,.16);f.dashTimer=.18;return null;
 }
 if(signature.role==='mobility'&&direction==='down'){
  f.dodgeType=f.grounded?'spot':'air';f.dodge=Math.max(f.dodge,.18);f.dodgeClock=0;f.invul=Math.max(f.invul,.18);f.vx*=.25;f.vy*=.35;return null;
 }
 if(signature.role==='rush'){
  setMelee(f,'tilt','side');
  const life=signature.windup+signature.active+signature.recovery;
  Object.assign(f.attack,{moveKey:'signature-'+direction,moveName:signature.name,maxLife:life,life,age:0,windup:signature.windup,active:signature.active,recovery:signature.recovery,damage:signature.damage*power,base:signature.base*(fs.knockback||1),reach:Math.max(f.attack.reach,signature.radius*2),angle:signature.angle,hitHeight:signature.radius*2,hit:new Set(),hitAt:new Map(),rehit:0});
  f.attackCd=Math.max(.2,life);return null;
 }
 if(signature.behavior==='dash'&&signature.role==='rush'){
  f.vx=f.facing*Math.max(560,(signature.speed||460)*1.16);f.vy-=52;f.invul=Math.max(f.invul,.13);
  setMelee(f,'dash','side');f.attack.damage=signature.damage;f.attack.base=signature.base;
  f.attack.moveName=signature.name;f.attack.effectFamily=signature.effect;return null;
 }
 const trajectory=signature.trajectory||'linear';
 const projectileKind=trajectory==='homing'?'signature-area':trajectory==='returning'?'signature-area':signature.role==='beam'?'signature-beam':signature.role==='rush'?'signature-rush':signature.role==='trap'?'signature-trap':signature.role==='guard'?'signature-guard':'signature-area';
 const shot={owner:f.slot,fighterId:f.id,direction,x:f.x+f.facing*35,y:f.y-24,vx:trajectory==='orbit'||trajectory==='field'?0:f.facing*(signature.pathSpeed||signature.speed||460),vy:trajectory==='lob'||trajectory==='arc'?-185:0,life:signature.life,r:signature.radius,damage:signature.damage*power,base:signature.base*(fs.knockback||1),angle:signature.angle,color:d.color,kind:projectileKind,fxKind:projectileKind,effect:signature.effect,effectFamily:signature.effect,moveName:signature.name,hitstopScale:signature.hitstopScale,shakeScale:signature.shakeScale,startup:signature.windup,active:signature.active,trajectory,homing:trajectory==='homing',returning:trajectory==='returning',returnAt:signature.returnAt||.42,returnSpeed:Math.max(560,(signature.pathSpeed||signature.speed||460)*1.18),gravityless:!['lob','arc'].includes(trajectory),gravity:trajectory==='lob'?980:trajectory==='arc'?780:0,duration:signature.life,pathOriginX:f.x+f.facing*35,pathOriginY:f.y-24,pathAmplitude:signature.pathAmplitude||signature.radius*(trajectory==='wave'?.9:trajectory==='arc'?1.55:.62),pathFrequency:signature.pathFrequency||(trajectory==='orbit'?7.2:trajectory==='wave'?8.4:0),pathPhase:signature.pathPhase||0,pathSpeed:signature.pathSpeed||signature.speed,pathRadius:signature.pathRadius||signature.radius*1.35,pathYRadius:(signature.pathAmplitude||signature.radius*.82)*.72,behavior:signature.behavior||'spread',baseRadius:signature.radius,piercing:signature.behavior==='pierce',pierceRemaining:signature.behavior==='pierce'?2:0,ricochetsRemaining:signature.behavior==='ricochet'?(signature.ricochets||2):0,splitCount:signature.splitCount||4,splitAt:.14,splitDone:false,gravity:signature.behavior==='mine'?1180:undefined,gravityless:signature.behavior==='mine'?false:undefined,hit:new Set()};
 if(trajectory==='field')shot.vx=0;
 if(signature.behavior==='mine'){shot.kind='mine';shot.vx=0;shot.vy=-60;shot.gravityless=false;}
 if(signature.behavior==='burst'){shot.vx=0;shot.vy=0;shot.gravityless=true;shot.life=Math.min(shot.life,.62);}
 if(signature.behavior==='pierce'){shot.piercing=true;shot.pierceRemaining=2;}
 if(signature.behavior==='charge')shot.maxSpeed=Math.max(720,(signature.speed||460)*1.65);
 if(signature.behavior==='ricochet'){shot.gravityless=true;shot.ricochetsRemaining=2;}
 if(signature.behavior==='split'||signature.behavior==='spread'){shot.splitCount=signature.splitCount|| (signature.behavior==='split'?4:3);shot.splitDone=false;}
 if(direction==='down'&&signature.role==='guard'){f.shield=Math.max(f.shield,.7);shot.kind='field';shot.vx=0;shot.r=Math.max(30,signature.radius);shot.life=.45;}
 if(direction==='down'&&signature.role!=='guard'&&signature.role!=='mobility'&&trajectory==='linear'){shot.vx*=.35;shot.vy=-110;}
 return shot;
}
export function updateFighter(f,input,dt,platforms){
 if(!f.alive){f.animClock=(f.animClock||0)+dt;f.koClock=(f.koClock||0)+dt;f.koTimer=Math.max(0,(f.koTimer||0)-dt);f.respawn-=dt;if(f.respawn<=0&&f.stocks>0){f.alive=true;f.x=Number.isFinite(f.spawnX)?f.spawnX:250+(f.slot%3)*390;f.y=Number.isFinite(f.spawnY)?f.spawnY:300;f.vx=0;f.vy=0;f.damage=0;f.jumps=0;f.invul=1.4;f.attack=null;f.koTimer=0;f.landTimer=0;f.specialTimer=0;if(f.id==='agumon'&&f.formTimer>0){f.formId='base';f.formTimer=0;f.formReturnTo='base';f.evolutionMeter=0;f._evolutionDamageSeen=f.dealt;}f.spawnTimer=.48;f.spawnClock=0;}return null;}
 const d=fighter(f.id);
 f.animClock=(f.animClock||0)+dt;
 if(f.formTimer>0){f.formTimer=Math.max(0,f.formTimer-dt);if(f.formTimer===0)f.formId=f.formReturnTo||'base';}
 const fs=formStats(f.id,f.formId),fm=formMechanics(f.id,f.formId);
 const formKey=f.formId||'base';
 const bodyW=42*(fs.hitboxWidth||1),bodyH=66*(fs.hitboxHeight||1);
 if(f._formShapeId!==formKey){
  const oldH=f.h||66,wasGrounded=f.grounded;
  f.w=bodyW;f.h=bodyH;
  if(wasGrounded)f.y-=(bodyH-oldH)/2;
  f._formShapeId=formKey;
 }else{f.w=bodyW;f.h=bodyH;}
 f.spawnTimer=Math.max(0,(f.spawnTimer||0)-dt);
 if(f.introTimer>0){f.introTimer=Math.max(0,f.introTimer-dt);f.introClock=(f.introClock||0)+dt;}
 if(f.downed&&f.grounded){f.downedTimer=Math.max(0,(f.downedTimer||0)-dt);f.downedClock=(f.downedClock||0)+dt;}
 if(f.getupTimer>0){f.getupTimer=Math.max(0,f.getupTimer-dt);f.getupClock=(f.getupClock||0)+dt;if(f.getupTimer===0)f.getupType='stand';}
 if(f.tauntTimer>0){f.tauntTimer=Math.max(0,f.tauntTimer-dt);f.tauntClock=(f.tauntClock||0)+dt;}
 if(f.finalSmashTimer>0){f.finalSmashTimer=Math.max(0,f.finalSmashTimer-dt);f.finalSmashClock=(f.finalSmashClock||0)+dt;}
 if(f.throwTimer>0){f.throwTimer=Math.max(0,f.throwTimer-dt);f.throwClock=(f.throwClock||0)+dt;}
 if(f.pummelTimer>0){f.pummelTimer=Math.max(0,f.pummelTimer-dt);f.pummelClock=(f.pummelClock||0)+dt;}
 if(f.turnTimer>0){f.turnTimer=Math.max(0,f.turnTimer-dt);f.turnClock=(f.turnClock||0)+dt;}
 if(f.skidTimer>0){f.skidTimer=Math.max(0,f.skidTimer-dt);f.skidClock=(f.skidClock||0)+dt;}
 f.grabCooldown=Math.max(0,(f.grabCooldown||0)-dt);f.pummelCooldown=Math.max(0,(f.pummelCooldown||0)-dt);
 if(f.specialTimer>0){f.specialTimer=Math.max(0,f.specialTimer-dt);f.specialClock=(f.specialClock||0)+dt;}
 if(f.landTimer>0){f.landTimer=Math.max(0,f.landTimer-dt);f.landClock=(f.landClock||0)+dt;}
 f.attackCd=Math.max(0,f.attackCd-dt);f.specialCd=Math.max(0,f.specialCd-dt);f.stun=Math.max(0,f.stun-dt);f.invul=Math.max(0,f.invul-dt);f.shield=Math.max(0,f.shield-dt);f.dodge=Math.max(0,f.dodge-dt);if(f.dodge>0)f.dodgeClock=(f.dodgeClock||0)+dt;f.comboTimer=Math.max(0,f.comboTimer-dt);f.drop=Math.max(0,f.drop-dt);f.coyote=Math.max(0,f.coyote-dt);
 if(f.attack){f.attack.age+=dt;f.attack.life-=dt;if(f.attack.life<=0)f.attack=null;}
 if(f.grabAttempt>0)f.grabAttempt=Math.max(0,f.grabAttempt-dt);
 const pressed=k=>(f.introTimer||0)<=0&&!!input[k]&&!f.prev?.[k],oldX=f.x,oldY=f.y,wasGrounded=f.grounded,facingAtInput=f.facing;
 if(f.grabbedBy>=0){
  f.vx=0;f.vy=0;f.grabbedTimer=Math.max(0,(f.grabbedTimer||0)-dt);
  if(pressed('jump')||pressed('punch')||pressed('kick'))f.grabEscape=(f.grabEscape||0)+1;
  f.prev={...input};return null;
 }
 if(f.finalSmashTimer>0){f.vx*=Math.pow(.12,dt);f.vy*=Math.pow(.25,dt);f.prev={...input};return null;}
 if(f.downed&&f.grounded){
  f.vx*=Math.pow(.02,dt);f.vy=0;
  if(pressed('punch')||pressed('kick')){
   f.downed=false;f.downedTimer=0;f.getupTimer=.48;f.getupClock=0;f.getupDuration=.48;f.getupType='attack';
   setMelee(f,'jab3','side');f.attack.moveKey='getup-attack';f.attack.moveName='起き上がり攻撃';f.attack.damage*=.9;f.attack.base*=.9;
  }else if(pressed('dodge')||pressed('left')||pressed('right')){
   const rollDir=input.left?-1:input.right?1:-f.facing;
   f.downed=false;f.downedTimer=0;f.getupTimer=.42;f.getupClock=0;f.getupDuration=.42;f.getupType='roll';
   f.vx=rollDir*430;f.facing=rollDir;f.invul=Math.max(f.invul,.24);
  }else if(pressed('jump')||f.downedTimer<=0){
   f.downed=false;f.downedTimer=0;f.getupTimer=.34;f.getupClock=0;f.getupDuration=.34;f.getupType='stand';f.invul=Math.max(f.invul,.12);
  }
  f.prev={...input};return null;
 }
 if(f.grabbing>=0){
  if(pressed('punch'))f.grabCommand='pummel';
  if(pressed('kick')||pressed('grab')){f.grabCommand='throw';f.grabThrowDirection=input.up?'up':input.down?'down':input.left||input.right?(input.left=== (f.facing>0)?'back':'forward'):'forward';}
  f.vx=0;f.vy=0;f.prev={...input};return null;
 }
 if(f.stun<=0&&f.ledge<=0){
  if(f.id==='shantae'&&fm.shantaeForm==='harpy'&&!f.grounded&&input.jump){f.vy=clamp(f.vy,-260,135);f.vx*=.995;}
  if(pressed('taunt')){f.tauntIndex=input.up?0:input.down?2:1;f.tauntTimer=.9;f.tauntClock=0;f.tauntName=movesetFor(f.id).presentation.taunts[f.tauntIndex];}
  if(pressed('grab')&&f.grabCooldown<=0){f.grabAttempt=.14;f.grabCooldown=.48;f.grabCommand='';}
  if(pressed('finalSmash')&&(f.fsMeter||0)>=100){
   const fin=finalSmashSpec(f.id);f.fsMeter=0;f.finalSmashTimer=fin.duration;f.finalSmashClock=0;f.finalSmashDuration=fin.duration;f.finalSmashName=fin.name;f.finalSmashEffect=fin.effect;f.finalSmashEffectFamily=fin.effectFamily;f.finalSmashPattern=fin.pattern;f.invul=Math.max(f.invul,.7);
   const pattern=fin.pattern||'beam',originX=f.x+f.facing*40,originY=f.y-20;
   const finalShot={
    owner:f.slot,fighterId:f.id,direction:'side',x:originX,y:originY,
    vx:f.facing*(pattern==='rush'||pattern==='drill'?860:pattern==='beam'||pattern==='cross'?760:pattern==='arc'?470:pattern==='rain'?250:pattern==='bounce'?560:pattern==='orbit'||pattern==='burst'||pattern==='spiral'||pattern==='column'?0:560)*(fin.pathSpeed||1),
    vy:pattern==='arc'?-330:pattern==='rain'?-80:pattern==='column'?-440:0,
    life:Math.max(.88,fin.duration*.82),duration:Math.max(.88,fin.duration*.82),
    r:fin.radius,baseRadius:fin.radius,damage:fin.damage,base:fin.base,angle:pattern==='arc'?-.62:.28,
    color:fin.color,kind:'final-smash',effect:fin.effect,effectFamily:fin.effectFamily,moveName:fin.name,
    hitstopScale:fin.hitstopScale,shakeScale:fin.shakeScale,angleOffset:fin.angleOffset,launchStyle:fin.launchStyle,
    pattern,pathOriginX:originX,pathOriginY:originY,pathInitialVx:f.facing*(pattern==='rush'||pattern==='drill'?860:pattern==='beam'||pattern==='cross'?760:pattern==='arc'?470:pattern==='rain'?250:pattern==='bounce'?560:pattern==='orbit'||pattern==='burst'||pattern==='spiral'||pattern==='column'?0:560)*(fin.pathSpeed||1),pathSpeed:fin.radius*8.5*(fin.pathSpeed||1),pathFacing:f.facing,pathPhase:fin.pathPhase||0,
    pathAmplitude:(pattern==='sweep'?86:pattern==='wave'?46:pattern==='boomerang'?30:pattern==='cross'?fin.radius*.48:pattern==='bounce'?fin.radius*.92:pattern==='drill'?fin.radius*.2:0)*(fin.pathAmplitude||1),
    pathFrequency:(pattern==='sweep'?7.4:pattern==='wave'?11.5:pattern==='orbit'?8.5:pattern==='spiral'?9.2:pattern==='cross'?16:pattern==='bounce'?11.5:pattern==='drill'?25:0)*(fin.pathFrequency||1),
    orbitRadius:fin.radius*1.12,orbitYRadius:fin.radius*.72,turnAt:Math.max(.28,fin.duration*.38),
    gravityless:!['arc','rain'].includes(pattern),gravity:pattern==='rain'?280:pattern==='arc'?780:0,
    startup:.12,active:fin.duration*.52,fxKind:'final-smash',hit:new Set()
   };
   f.prev={...input};return finalShot;
  }
  if(pressed('jump')){
   if(input.down&&f.grounded){f.drop=.28;f.y+=10;f.grounded=false;f.coyote=0;}
   else if(f.grounded||f.coyote>0||f.jumps<2){f.vy=-630*d.speed*(fs.jump||1)*(fs.speed||1);f.grounded=false;f.coyote=0;f.ledge=0;f.jumps++;if(f.jumps===2)f.vy*=.93;}
  }
  if(input.shield&&(f.introTimer||0)<=0){f.shield=Math.min(.16,f.shield+dt);f.vx*=Math.pow(.015,dt);}
  if(pressed('dodge')&&f.dodge<=0){
   if(!f.grounded){f.dodgeType='air';f.dodge=.31;f.dodgeClock=0;f.invul=Math.max(f.invul,.22);f.vx=(input.left?-1:input.right?1:0)*420;f.vy=input.up?-230:input.down?240:0;}
   else if(input.left||input.right){const rollDir=input.left?-1:1;f.dodgeType='roll';f.dodge=.36;f.dodgeClock=0;f.invul=Math.max(f.invul,.31);f.vx=rollDir*690;f.facing=rollDir;}
   else{f.dodgeType='spot';f.dodge=.24;f.dodgeClock=0;f.invul=Math.max(f.invul,.24);f.vx=0;}
  }
  const dir=input.left?-1:input.right?1:0;
  f.crouching=!!(f.grounded&&input.down&&!f.attack&&f.dodge<=0);
  f.crawling=!!(f.crouching&&dir!==0);
  const aerialBackInput=!f.grounded&&(pressed('punch')||pressed('kick'))&&((dir<0&&facingAtInput>0)||(dir>0&&facingAtInput<0));
  if(dir&&(f.introTimer||0)<=0&&f.dodge<=0){
   if(f.grounded&&f.vx*dir< -210&&Math.abs(f.vx)>260){f.skidTimer=.16;f.skidClock=0;f.vx*=.56;}
   if(!aerialBackInput&&!(f.attack?.kind==='air'&&f.attack.dir==='back')){
    if(f.facing!==dir&&f.grounded&&!f.attack){f.turnTimer=.12;f.turnClock=0;}
    f.facing=dir;
   }
   if(input.dash)f.dashTimer=.14;
   const maxSpeed=f.crouching?116:input.dash?485:340,accel=f.crouching?650:(f.grounded?2200:1200);
   f.vx+=dir*accel*dt*d.speed*(fs.speed||1)*(f.speedBoost>0?1.35:1);
   f.vx=clamp(f.vx,-maxSpeed*d.speed*(fs.speed||1),maxSpeed*d.speed*(fs.speed||1));
  }else if(f.dodge>0)f.vx*=.99;
  else f.vx*=Math.pow(f.grounded ? .0004 : .35,dt);
  if(pressed('punch')&&f.attackCd<=0){
   const grounded=f.grounded,fast=Math.abs(f.vx)>250,vertical=input.up||input.down;
   const chain=grounded&&!fast&&!vertical&&f.comboTimer>0&&f.combo>0;
   const jabStep=chain?Math.min(4,f.combo+1):1;
   const kind=grounded?(fast?'dash':vertical?'tilt':jabStep===2?'jab2':jabStep===3?'jab3':jabStep>=4?'rapid':'jab'):'air';
   const attackDir=input.up?'up':input.down?'down':!grounded?(dir===0?'neutral':dir===-facingAtInput?'back':'side'):'side';
   setMelee(f,kind,attackDir);
   if(kind.startsWith('jab')||kind==='rapid'){f.combo=kind==='rapid'?4:jabStep;f.comboTimer=(kind==='jab3'||kind==='rapid') ? .52 : .8;}
   else{f.combo=0;f.comboTimer=0;}
  }
  if(pressed('kick')&&f.attackCd<=0){const kind=f.grounded?(input.dash||input.up||input.down?'smash':'tilt'):'air';const attackDir=input.up?'up':input.down?'down':!f.grounded?(dir===0?'neutral':dir===-facingAtInput?'back':'side'):'side';setMelee(f,kind,attackDir);f.combo=0;f.comboTimer=0;}
  if(pressed('special')&&f.specialCd<=0&&!f.shield){const p=special(f,input);if(p)return p;}
 }else f.vx*=Math.pow(.5,dt);
 if(f.ledge>0){
  f.vx=0;f.vy=0;f.ledge=Math.max(0,f.ledge-dt);
  if(pressed('jump')){f.ledge=0;f.vy=-610;f.vx=-f.facing*260;f.invul=.6;}
  else if((pressed('punch')||pressed('kick'))&&f.attackCd<=0){
   setMelee(f,pressed('kick')?'smash':'jab','side');f.attack.ledge=true;f.ledge=0;f.y-=18;f.vx=f.facing*245;f.invul=Math.max(f.invul,.22);
  }else if(pressed('dodge')){f.ledge=0;f.dodgeType='roll';f.dodge=.28;f.dodgeClock=0;f.invul=Math.max(f.invul,.34);f.vx=f.facing*390;f.y-=12;}
  else if(input.left||input.right){f.ledge=0;f.x+=(input.left?-1:1)*28;f.y-=12;f.invul=Math.max(f.invul,.34);}
 }
 f.vy=clamp(f.vy+1580*dt,-1000,1100);f.x+=f.vx*dt;f.y+=f.vy*dt;
 f.grounded=false;
 for(const p of platforms){
  if(p.hidden||f.drop>0)continue;
  if(oldY+f.h/2<=p.y+8&&f.y+f.h/2>=p.y&&f.vy>=0&&f.x+f.w/2>p.x&&f.x-f.w/2<p.x+p.w){
   f.y=p.y-f.h/2;
   if(p.spring){f.vy=-880;f.grounded=false;f.jumps=1;f.springLaunch=true;f.springClock=0;}
   else{f.vy=0;f.grounded=true;f.jumps=0;f.coyote=.1;}
   break;
  }
 }
 if(!wasGrounded&&f.grounded){
  f.landTimer=.18;f.landClock=0;
  if(f.downedOnLanding){f.downed=true;f.downedTimer=.42;f.downedClock=0;f.downedDuration=.42;f.downedOnLanding=false;f.attack=null;f.shield=0;}
 }
 if(!f.grounded&&f.vy>0&&f.y>390&&f.y<550&&(f.x<145||f.x>1135)&&f.ledge<=0){f.ledge=.5;f.y=390;f.vy=0;f.invul=.2;}
 f.x=clamp(f.x,-430,1710);
 if(f.damage>0)f.damage=clamp(f.damage,0,999);
 f.prev={...input};return null;
}
export function hitFighter(target,attack,attacker){
 if(!target.alive||target.invul>0||target.dodge>0)return false;
 if(target.team===attacker.team&&target.team!==-1)return false;
 const blocked=target.shield>0;
 let damage=attack.damage;
 if(blocked){damage*=.16;target.shield=Math.max(0,target.shield-.22);target.vx*=.55;target.vy-=25;target.fsMeter=Math.min(100,(target.fsMeter||0)+damage*.45);}
 else{
  target.damage=clamp(target.damage+damage,0,999);
  const targetForm=formStats(target.id,target.formId),weight=targetForm.weight||1;
  const knock=(attack.base+target.damage*.115)*42/Math.sqrt(weight)*(attack.knockbackScale||1);
  const direction=Math.sign(target.x-attacker.x)||attacker.facing;
  const launchAngle=(attack.angle??.32)+(attack.angleOffset||0);
  const launchStyle=attack.launchStyle||'standard';
  const styleScale=launchStyle==='meteor'?1.12:launchStyle==='spike'?1.08:launchStyle==='float'?.86:1;
  target.vx=Math.cos(launchAngle)*knock*direction*styleScale;
  target.vy=-Math.sin(launchAngle)*knock*(launchStyle==='lift'?1.18:1)-80;
  if(launchStyle==='sweep')target.vx*=1.12;
  if(launchStyle==='burst'){target.vx*=1.08;target.vy-=36;}
  if(launchStyle==='pop')target.vy-=44;
  if(launchStyle==='float')target.vy-=28;
  if(launchStyle==='meteor')target.vy+=35;
  target.launchStyle=launchStyle;target.launchClock=0;
  target.stun=Math.min(.72,(.12+knock*.006)*(attack.stunScale||1));target.hitDuration=target.stun;target.hitClock=0;target.hitFlash=.12;target.grounded=false;target.jumps=Math.max(target.jumps,1);
  if(knock>370){target.downedOnLanding=true;target.downed=false;target.getupTimer=0;}
  target.invul=.13;target.fsMeter=Math.min(100,(target.fsMeter||0)+damage*.82);
 }
 attacker.dealt+=damage;attacker.fsMeter=Math.min(100,(attacker.fsMeter||0)+damage*.34);
 return true;
}
export function attackBox(f){
 const a=f.attack;if(!a||a.age<a.windup||a.age>a.windup+a.active)return null;
 const phase=clamp((a.age-a.windup)/Math.max(.001,a.active),0,1);
 const frames=a.hitboxProfile||[
  {at:0,x:.22,y:0,w:.72,h:.84},
  {at:.35,x:.42,y:0,w:1,h:1},
  {at:.72,x:.52,y:0,w:1.12,h:1.04},
  {at:1,x:.3,y:0,w:.78,h:.88}
 ];
 let left=frames[0],right=frames[frames.length-1];
 for(let i=1;i<frames.length;i++){
  if(phase<=frames[i].at){left=frames[i-1];right=frames[i];break;}
 }
 const mix=(a,b,t)=>a+(b-a)*t;
 const t=right.at===left.at?1:clamp((phase-left.at)/(right.at-left.at),0,1);
 const point={
  x:mix(left.x,right.x,t),
  y:mix(left.y,right.y,t),
  w:mix(left.w,right.w,t),
  h:mix(left.h,right.h,t)
 };
 const back=a.dir==='back',face=f.facing*(back?-1:1),vertical=a.dir==='up'||a.dir==='down';
 const centerX=vertical?f.x+f.facing*a.reach*point.x*.18:f.x+face*a.reach*point.x;
 const baseY=f.y-12+(a.hitHeight||60)*point.y;
 const directionY=a.dir==='up'?-(a.hitHeight||78)*.52:a.dir==='down'?(a.hitHeight||55)*.58:0;
 let w=a.reach*point.w*(vertical ? .9 : 1),h=(a.hitHeight||60)*point.h;
 let y=baseY+directionY;
 if(a.moveKey==='dair'||a.moveKey==='dsmash'||a.moveKey==='dtilt')y+=4*Math.sin(Math.PI*phase);
 if(a.moveKey==='uair'||a.moveKey==='usmash'||a.moveKey==='utilt')y-=5*Math.sin(Math.PI*phase);
 if(a.marthMode==='centered'){
  w*=.82;h*=.94; 
 }
 return {x:centerX-w/2,y:y-h/2,w,h,phase,profilePhase:phase,damageScale:.9+.2*Math.sin(Math.PI*phase)};
}
export function grabBox(f){
 if(!f||!f.alive||f.grabAttempt<=0||f.grabbing>=0)return null;
 return {x:f.x+f.facing*24-20,y:f.y-24,w:44,h:48};
}
export function tickProjectile(p,dt,fighters,stage){
 p.age=(p.age||0)+dt;
 if(p.age<(p.startup||0))return p.life>0;
 p.life-=dt;
 if(p.kind==='seeker'||p.homing){
  const target=fighters.filter(f=>f.alive&&f.slot!==p.owner).sort((a,b)=>Math.hypot(a.x-p.x,a.y-p.y)-Math.hypot(b.x-p.x,b.y-p.y))[0];
  if(target){p.vx=clamp(p.vx+Math.sign(target.x-p.x)*420*dt,-500,500);p.vy=clamp(p.vy+Math.sign(target.y-p.y)*350*dt,-320,320);}
 }
 if(p.kind==='mine'||p.behavior==='mine'){
  if(!p.armed){
   p.vy+=(p.gravity??1050)*dt;
   p.x+=p.vx*dt;
   p.y+=p.vy*dt;
   const restY=stage.floor-Math.max(8,p.r||10)-2;
   if(p.y>=restY){p.y=restY;p.vx=0;p.vy=0;p.armed=true;}
  }else{p.vx=0;p.vy=0;}
  return p.life>0;
 }
 const gravityless=p.gravityless??['field','ice-blizzard','final-smash','signature-beam','signature-guard','signature-area'].includes(p.kind);
 if(p.behavior==='charge'&&Math.abs(p.vx)>0)p.vx=clamp(p.vx+Math.sign(p.vx)*420*dt,-(p.maxSpeed||900),p.maxSpeed||900);
 p.vy+=(gravityless?0:(p.gravity??1050))*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;
 if(p.behavior==='burst'){p.vx=0;p.vy=0;p.r=(p.baseRadius||p.r||10)*(.42+Math.min(1.4,(p.age||0)*1.65));}
 if(p.behavior==='ricochet'&&(p.ricochetsRemaining||0)>0&&(p.x<74||p.x>1206)){
  p.x=clamp(p.x,74,1206);p.vx=-p.vx;p.ricochetsRemaining--;
 }
 if(p.trajectory==='orbit'){
  const angle=(p.age||0)*(p.pathFrequency||7.2)+(p.pathPhase||0),cx=p.pathOriginX??p.x,cy=p.pathOriginY??p.y;
  p.x=cx+Math.cos(angle)*(p.pathRadius||p.r*1.35);
  p.y=cy+Math.sin(angle)*(p.pathYRadius||p.r*.82);
 }else if(p.trajectory==='wave'){
  p.y=(p.pathOriginY??p.y)+Math.sin((p.age||0)*(p.pathFrequency||8.4)+(p.pathPhase||0))*(p.pathAmplitude||p.r*.8);
 }else if(p.trajectory==='arc'){
  const progress=Math.max(0,Math.min(1,(p.age||0)/Math.max(.01,p.duration||p.life||1)));
  p.y=(p.pathOriginY??p.y)-Math.sin(progress*Math.PI+(p.pathPhase||0)*.16)*(p.pathAmplitude||p.r*1.2);
 }
 if(p.returning&&p.kind!=='final-smash'){
  if(p.age>=(p.returnAt??.52))p.returningHome=true;
  if(p.returningHome){
   const owner=fighters.find(f=>f.slot===p.owner&&f.alive);
   if(owner){
    const dx=owner.x-p.x,dy=(owner.y-18)-p.y,distance=Math.hypot(dx,dy),speed=p.returnSpeed||700;
    if(distance<owner.w*.58+12){p.caught=true;p.life=0;}
    else{p.vx=dx/distance*speed;p.vy=dy/distance*speed;}
   }else p.returningHome=false;
  }
 }
 return p.life>0&&p.x>-260&&p.x<1540&&p.y>-300&&p.y<1000;
}
export function isKO(f,blast){
 return f.alive&&(f.x<blast.left||f.x>blast.right||f.y<blast.top||f.y>blast.bottom);
}
export function knockOut(f){f.stocks--;f.alive=false;f.respawn=1.45;f.koTimer=.9;f.koClock=0;f.attack=null;f.damage=0;f.vx=0;f.vy=0;f.shield=0;f.ledge=0;f.specialTimer=0;f.grabbedBy=-1;f.grabbing=-1;f.grabAttempt=0;f.fsMeter=0;f.downed=false;f.downedOnLanding=false;f.downedTimer=0;f.getupTimer=0;return true;}
