import {fighter} from '../catalog/fighters.js';
import {formStats,formMechanics} from '../catalog/fighter-forms.js';
import {clamp,rectsOverlap} from './math.js';

export function createFighter(slot,def,kind='cpu',level=5,team=slot%2,stocks=3){
 return {slot,id:def.id,kind,level,team,x:250+(slot%3)*390,y:300-Math.floor(slot/3)*55,vx:0,vy:0,w:42,h:66,damage:0,stocks,kos:0,dealt:0,falling:false,grounded:false,coyote:.08,jumps:0,facing:slot%2? -1:1,stun:0,invul:1.2,shield:0,dodge:0,ledge:0,drop:0,attack:null,attackCd:0,specialCd:0,combo:0,comboTimer:0,respawn:0,lastHitBy:-1,variant:0,formId:'base',auraMultiplier:1,evolutionMeter:0,formTimer:0,formReturnTo:'base',alive:true,animClock:0,landTimer:0,landClock:0,specialTimer:0,specialClock:0,koTimer:0,koClock:0,spawnTimer:0,spawnClock:0,hitClock:0,dashTimer:0};
}
function setMelee(f,kind,dir){
 const d=fighter(f.id),isHeavy=kind==='smash',fs=formStats(f.id,f.formId),fm=formMechanics(f.id,f.formId);
 const baseDamage=kind==='jab'?4.5:kind==='tilt'?8.5:kind==='air'?7.2:kind==='smash'?15.5:10;
 const aura=f.id==='lucario'&&fm.aura!==false?(f.auraMultiplier||1):1;
 const damage=baseDamage*(fs.damage||fs.power||1)*aura;
 const reach=(kind==='jab'?42:kind==='smash'?76:58)*d.power*(fs.reach||1);
 const angle=f.id==='marth'&&fm.marthMode==='spread'&&kind==='air'&&dir==='down'?-1.48:(dir==='up'?1.25:dir==='down'?-1.2:.32);
 f.attack={kind,dir,life:kind==='jab'?.19:kind==='smash'?.38:.26,maxLife:kind==='jab'?.19:kind==='smash'?.38:.26,age:0,damage,base:(kind==='smash'?11:kind==='jab'?4.5:7)*(fs.knockback||1)*aura,reach,angle,hit:new Set(),stun:isHeavy?.34:.18,formId:f.formId||'base',marthMode:fm.marthMode||null};
 f.attackCd=kind==='jab'?.18:kind==='smash'?.62:.38;
}
function special(f,input){
 const d=fighter(f.id),direction=input.up?'up':input.down?'down':(input.left||input.right)?'side':'neutral';
 const fs=formStats(f.id,f.formId),fm=formMechanics(f.id,f.formId);
 f.specialTimer=.58;f.specialClock=0;f.specialDirection=direction;
 f.specialCd=direction==='up'?1.0:1.25;
 const setShot=(kind,damage,base,r,life,vx=f.facing*460,vy=0)=>({owner:f.slot,fighterId:f.id,direction,x:f.x+f.facing*35,y:f.y-24,vx,vy,life,r,damage,base,angle:.3,color:d.color,kind,hit:new Set()});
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
 const shot={owner:f.slot,fighterId:f.id,direction,x:f.x+f.facing*35,y:f.y-24,vx:f.facing*460,vy:0,life:1.35,r:14,damage:(direction==='neutral'?11:13)*(fs.damage||fs.power||1)*(f.id==='lucario'&&fm.aura!==false?(f.auraMultiplier||1):1),base:(direction==='neutral'?8:9)*(fs.knockback||1),angle:.3,color:d.color,kind:d.archetype,hit:new Set()};
 if(direction==='down'){f.shield=Math.max(f.shield,.7);shot.kind='field';shot.vx=0;shot.r=34;shot.life=.35;}
 if(d.archetype==='gunner'){shot.kind='laser';shot.damage=9;shot.vx*=1.3;}
 if(d.archetype==='zoner'){shot.kind='seeker';shot.vx*=.7;shot.life=1.8;}
 if(d.archetype==='engineer'){shot.kind='mine';shot.vy=-140;shot.vx*=.55;}
 if(d.archetype==='heavy'){shot.damage=16;shot.base=12;shot.r=19;}
 return shot;
}
export function updateFighter(f,input,dt,platforms){
 if(!f.alive){f.animClock=(f.animClock||0)+dt;f.koClock=(f.koClock||0)+dt;f.koTimer=Math.max(0,(f.koTimer||0)-dt);f.respawn-=dt;if(f.respawn<=0&&f.stocks>0){f.alive=true;f.x=250+(f.slot%3)*390;f.y=300;f.vx=0;f.vy=0;f.damage=0;f.jumps=0;f.invul=1.4;f.attack=null;f.koTimer=0;f.landTimer=0;f.specialTimer=0;if(f.id==='agumon'&&f.formTimer>0){f.formId='base';f.formTimer=0;f.formReturnTo='base';f.evolutionMeter=0;f._evolutionDamageSeen=f.dealt;}f.spawnTimer=.48;f.spawnClock=0;}return null;}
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
 if(f.specialTimer>0){f.specialTimer=Math.max(0,f.specialTimer-dt);f.specialClock=(f.specialClock||0)+dt;}
 if(f.landTimer>0){f.landTimer=Math.max(0,f.landTimer-dt);f.landClock=(f.landClock||0)+dt;}
 f.attackCd=Math.max(0,f.attackCd-dt);f.specialCd=Math.max(0,f.specialCd-dt);f.stun=Math.max(0,f.stun-dt);f.invul=Math.max(0,f.invul-dt);f.shield=Math.max(0,f.shield-dt);f.dodge=Math.max(0,f.dodge-dt);f.comboTimer=Math.max(0,f.comboTimer-dt);f.drop=Math.max(0,f.drop-dt);f.coyote=Math.max(0,f.coyote-dt);
 if(f.attack){f.attack.age+=dt;f.attack.life-=dt;if(f.attack.life<=0)f.attack=null;}
 const pressed=k=>!!input[k]&&!f.prev?.[k],oldX=f.x,oldY=f.y,wasGrounded=f.grounded;
 if(f.stun<=0){
  if(f.id==='shantae'&&fm.shantaeForm==='harpy'&&!f.grounded&&input.jump){f.vy=clamp(f.vy,-260,135);f.vx*=.995;}
  if(pressed('jump')){
   if(input.down&&f.grounded){f.drop=.28;f.y+=10;f.grounded=false;f.coyote=0;}
   else if(f.grounded||f.coyote>0||f.jumps<2){f.vy=-630*d.speed*(fs.jump||1)*(fs.speed||1);f.grounded=false;f.coyote=0;f.ledge=0;f.jumps++;if(f.jumps===2)f.vy*=.93;}
  }
  if(input.shield){f.shield=Math.min(.16,f.shield+dt);f.vx*=Math.pow(.015,dt);}
  if(pressed('dodge')&&f.dodge<=0){f.dodge=.25;f.invul=Math.max(f.invul,.25);f.vx=(input.left?-1:input.right?1:f.facing)*565;}
  const dir=input.left?-1:input.right?1:0;
  if(dir){f.facing=dir;if(input.dash)f.dashTimer=.14;f.vx+=dir*(f.grounded?2200:1200)*dt*d.speed*(fs.speed||1)*(f.speedBoost>0?1.35:1);f.vx=clamp(f.vx,-(input.dash?485:340)*d.speed*(fs.speed||1),(input.dash?485:340)*d.speed*(fs.speed||1));}
  else f.vx*=Math.pow(f.grounded?.0004:.35,dt);
  if(pressed('punch')&&f.attackCd<=0){setMelee(f,f.grounded?'jab':'air',input.up?'up':input.down?'down':'side');f.combo=Math.min(3,f.combo+1);f.comboTimer=.8;}
  if(pressed('kick')&&f.attackCd<=0){setMelee(f,f.grounded?(input.up||input.down?'smash':'tilt'):'air',input.up?'up':input.down?'down':'side');f.combo=0;}
  if(pressed('special')&&f.specialCd<=0&&!f.shield){const p=special(f,input);if(p)return p;}
 }else f.vx*=Math.pow(.5,dt);
 if(f.ledge>0){f.vx=0;f.vy=0;f.ledge-=dt;if(pressed('jump')){f.ledge=0;f.vy=-610;f.vx=-f.facing*260;f.invul=.6;}}
 f.vy=clamp(f.vy+1580*dt,-1000,1100);f.x+=f.vx*dt;f.y+=f.vy*dt;
 f.grounded=false;
 for(const p of platforms){
  if(f.drop>0)continue;
  if(oldY+f.h/2<=p.y+8&&f.y+f.h/2>=p.y&&f.vy>=0&&f.x+f.w/2>p.x&&f.x-f.w/2<p.x+p.w){
   f.y=p.y-f.h/2;f.vy=0;f.grounded=true;f.jumps=0;f.coyote=.1;break;
  }
 }
 if(!wasGrounded&&f.grounded){f.landTimer=.18;f.landClock=0;}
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
 if(blocked){damage*=.16;target.shield=Math.max(0,target.shield-.22);target.vx*=.55;target.vy-=25;}
 else{
  target.damage=clamp(target.damage+damage,0,999);
  const targetForm=formStats(target.id,target.formId),weight=targetForm.weight||1;
  const knock=(attack.base+target.damage*.115)*42/Math.sqrt(weight);
  const direction=Math.sign(target.x-attacker.x)||attacker.facing;
  target.vx=Math.cos(attack.angle??.32)*knock*direction;
  target.vy=-Math.sin(attack.angle??.32)*knock-80;
  target.stun=Math.min(.65,.12+knock*.006);target.hitClock=0;target.hitFlash=.12;target.grounded=false;target.jumps=Math.max(target.jumps,1);
  target.invul=.13;
 }
 attacker.dealt+=damage;
 return true;
}
export function attackBox(f){
 const a=f.attack;if(!a)return null;let x=f.x+f.facing*a.reach*.42,y=f.y-12,w=a.reach,h=60;
 if(a.dir==='up'){x=f.x;y=f.y-60;w=65;h=80;}
 if(a.dir==='down'){x=f.x;y=f.y+24;w=70;h=55;}
 if(a.marthMode==='centered'){
  // Centered stance concentrates its active area toward the blade's outer half.
  w*=.82;x+=f.facing*a.reach*.11;h*=.94;
 }
 return {x:x-w/2,y:y-h/2,w,h};
}
export function tickProjectile(p,dt,fighters,stage){
 p.life-=dt;
 if(p.kind==='seeker'){
  const target=fighters.filter(f=>f.alive&&f.slot!==p.owner).sort((a,b)=>Math.hypot(a.x-p.x,a.y-p.y)-Math.hypot(b.x-p.x,b.y-p.y))[0];
  if(target){p.vx=clamp(p.vx+Math.sign(target.x-p.x)*420*dt,-500,500);p.vy=clamp(p.vy+Math.sign(target.y-p.y)*350*dt,-320,320);}
 }
 if(p.kind==='mine'&&p.y>stage.floor-25){p.y=stage.floor-25;p.vy=0;p.vx=0;}
 p.vy+=(p.kind==='field'||p.kind==='ice-blizzard'?0:1050)*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;
 return p.life>0&&p.x>-260&&p.x<1540&&p.y>-300&&p.y<1000;
}
export function isKO(f,blast){
 return f.alive&&(f.x<blast.left||f.x>blast.right||f.y<blast.top||f.y>blast.bottom);
}
export function knockOut(f){f.stocks--;f.alive=false;f.respawn=1.45;f.koTimer=.9;f.koClock=0;f.attack=null;f.damage=0;f.vx=0;f.vy=0;f.shield=0;f.ledge=0;f.specialTimer=0;return true;}
