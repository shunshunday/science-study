import {getCharacter} from '../data/characters.js';
import {platformBelow,STAGE} from './stage.js';
export const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export function createFighter(slot,charId,kind='cpu',level=5){
 const c=getCharacter(charId),p=STAGE.spawn[slot%4];
 return {slot,charId,kind,level,x:p.x,y:p.y,vx:0,vy:0,w:34,h:52,damage:0,stocks:3,kos:0,dealt:0,facing:slot%2?-1:1,jumps:0,grounded:false,ledge:false,dropTimer:0,stun:0,invul:1.1,shield:0,dodge:0,attack:null,attackCd:0,specialCd:0,combo:0,comboTimer:0,respawn:0,alive:true,prev:{},status:'',style:c.style};
}
export function startAttack(f,kind,dir='side'){
 if(f.attackCd>0||f.stun>0||f.ledge||f.shield>0||f.dodge>0)return false;
 const c=getCharacter(f.charId),scale=c.range||1;
 if(kind==='punch'){
  f.attack={kind,dir,life:.16,age:0,damage:5.2,base:4.5,reach:34*scale,knock:5.4,angle:dir==='up'?1.15:dir==='down'?-1.15:.3,stun:.13};
  f.attackCd=.21;f.combo=Math.min(3,f.combo+1);f.comboTimer=.8;
 }else{
  f.attack={kind:'kick',dir,life:.29,age:0,damage:dir==='up'?13:dir==='down'?10:15,base:8.8,reach:55*scale,knock:9.4,angle:dir==='up'?1.18:dir==='down'?-1.25:.24,stun:.28};
  f.attackCd=.58;f.combo=0;
 }
 return true;
}
export function useSpecial(f,input){
 if(f.specialCd>0||f.stun>0||f.ledge||f.shield>0)return null;
 const c=getCharacter(f.charId),dir=input.up?'up':input.down?'down':(input.left||input.right)?'side':'neutral';
 const base={owner:f.slot,charId:f.charId,life:1.25,x:f.x+f.facing*25,y:f.y-12,vx:f.facing*410,vy:0,r:10,damage:10,base:7,angle:.28,color:c.light,kind:'orb'};
 f.specialCd=dir==='up'?1.05:1.25;
 if(dir==='up'){
  f.vy=-690*(c.jump||1);f.vx+=(input.left?-1:input.right?1:0)*140;f.jumps=2;f.ledge=false;f.invul=Math.max(f.invul,.22);
  if(c.id==='sans'){f.x+=f.facing*105;f.y-=35;}
  if(c.id==='pikachu'){f.vx=f.facing*530;f.vy=-420;f.status='2段ダッシュ';}
  if(c.id==='gojo'){f.x=clamp(f.x+f.facing*125,40,920);f.invul=.6;}
  if(c.id==='rimuru'){f.vy=-540;f.status='滑空';}
  if(c.id==='shadow'||c.id==='demon'||c.id==='arcana'){f.x=clamp(f.x+f.facing*90,40,920);f.invul=.45;}
  return null;
 }
 if(dir==='side'){
  if(c.id==='pikachu'||c.id==='nova'||c.id==='shadow'){f.vx=f.facing*650;f.vy=-75;f.invul=.22;return null;}
  if(c.id==='titan')return {...base,kind:'rocket',damage:17,base:10,r:14,vx:f.facing*570};
  if(c.id==='chronos')return {...base,kind:'grenade',damage:13,base:8,r:13,vx:f.facing*330,vy:-190,life:1.45};
  if(c.id==='arcana')return {...base,kind:'gravity',damage:11,base:7,r:20,vx:f.facing*360,color:'#c2a4ff'};
  if(c.id==='sans')return {...base,kind:'bones',damage:5,base:4,life:.9,r:17,vx:f.facing*320};
  if(c.id==='valkyrie'||c.id==='rimuru'||c.id==='demon'){f.attack={kind:'special',dir:'side',life:.33,age:0,damage:13,base:10,reach:85,knock:11,angle:.22,stun:.3};f.vx=f.facing*470;return null;}
  return {...base,kind:'wave',damage:c.id==='gojo'?18:12,base:9,r:16,vx:f.facing*490,color:c.id==='gojo'?'#ff5b86':c.accent};
 }
 if(dir==='down'){
  if(c.id==='gojo'){f.shield=.75;return {...base,kind:'purple',damage:16,base:10,r:22,vx:f.facing*300,color:'#b28cff'};}
  if(c.id==='rimuru'||c.id==='chronos'){f.shield=1.05;return {...base,kind:'absorb',damage:9,base:7,r:16,vx:f.facing*260};}
  if(c.id==='pikachu')return {...base,kind:'thunder',damage:19,base:12,r:30,vx:0,vy:430,angle:-1.5,color:'#fff079'};
  if(c.id==='sans'){f.vy=620;f.invul=.3;return null;}
  f.shield=.55;return {...base,kind:'field',damage:12,base:8,r:28,vx:0,color:c.accent};
 }
 if(c.id==='sans')return {...base,kind:'beam',damage:18,base:11,r:25,vx:f.facing*620,life:1.4,color:'#70d5ff'};
 if(c.id==='pikachu')return {...base,kind:'electric',damage:9,base:6,r:11,vx:f.facing*365,vy:0,color:'#fff079'};
 if(c.id==='gojo')return {...base,kind:'pull',damage:9,base:5,r:19,vx:f.facing*360,life:1.35,color:'#7c9fff'};
 if(c.id==='rimuru')return {...base,kind:'blackflame',damage:13,base:8,r:17,vx:f.facing*470,life:1.3,color:'#80b8ff'};
 if(c.id==='arcana')return {...base,kind:'homing',damage:11,base:7,r:12,vx:f.facing*250,life:1.65,color:'#d4b6ff'};
 if(c.id==='nova')return {...base,kind:'fire',damage:14,base:9,r:17,vx:f.facing*435,life:1.25,color:'#ff9a54'};
 if(c.id==='demon')return {...base,kind:'dark',damage:14,base:9,r:20,vx:f.facing*430,life:1.35,color:'#e16bff'};
 return {...base,kind:'beam',damage:13,base:9,r:24,vx:f.facing*560,color:c.light,life:1.4};
}
export function updateFighter(f,input,dt,platforms){
 if(!f.alive){f.respawn-=dt;if(f.respawn<=0&&f.stocks>0){const p=STAGE.spawn[f.slot%4];f.alive=true;f.x=p.x;f.y=p.y;f.vx=0;f.vy=0;f.damage=0;f.jumps=0;f.invul=1.3;}return null;}
 const c=getCharacter(f.charId);f.dropTimer=Math.max(0,f.dropTimer-dt);f.invul=Math.max(0,f.invul-dt);f.stun=Math.max(0,f.stun-dt);f.attackCd=Math.max(0,f.attackCd-dt);f.specialCd=Math.max(0,f.specialCd-dt);f.comboTimer=Math.max(0,f.comboTimer-dt);f.shield=Math.max(0,f.shield-dt);f.dodge=Math.max(0,f.dodge-dt);
 if(f.attack){f.attack.age+=dt;f.attack.life-=dt;if(f.attack.life<=0)f.attack=null;}
 const pressed=k=>!!input[k]&&!f.prev[k],oldY=f.y;
 if(f.stun<=0){
  if(pressed('jump')){
   if(input.down&&f.grounded){f.dropTimer=.28;f.y+=8;f.grounded=false;}
   else if(f.grounded||f.jumps<2){f.vy=-560*(c.jump||1);f.grounded=false;f.ledge=false;f.jumps++;}
  }
  if(input.shield){f.shield=Math.max(f.shield,.04);f.vx*=Math.pow(.06,dt);}
  if(pressed('dodge')&&f.dodge<=0&&f.shield<=.06){f.dodge=.28;f.invul=Math.max(f.invul,.22);f.vx=(input.left?-1:input.right?1:f.facing)*540;}
  if(input.left||input.right){const dir=input.left?-1:1;f.facing=dir;const accel=f.grounded?1850:1050;f.vx+=dir*accel*dt*(c.speed||1);f.vx=clamp(f.vx,-(input.dash?410:300)*(c.speed||1),(input.dash?410:300)*(c.speed||1));}
  else f.vx*=Math.pow(f.grounded?0.0009:0.22,dt);
  if(pressed('punch'))startAttack(f,'punch',input.up?'up':input.down?'down':'side');
  if(pressed('kick'))startAttack(f,'kick',input.up?'up':input.down?'down':'side');
  if(pressed('special'))f.pendingSpecial=useSpecial(f,input);
 }else f.vx*=Math.pow(.45,dt);
 if(f.ledge){f.vx=0;f.vy=0;f.y=Math.min(f.y,STAGE.platforms[0].y-27);if(pressed('jump')){f.ledge=false;f.vy=-570;f.vx=-f.facing*260;f.invul=.65;}}
 f.vy+=1450*dt;f.vy=clamp(f.vy,-900,950);f.x+=f.vx*dt;f.y+=f.vy*dt;
 if(f.y+f.h/2>=STAGE.platforms[0].y&&f.vy>=0&&f.x>STAGE.platforms[0].x-20&&f.x<STAGE.platforms[0].x+STAGE.platforms[0].w+20&&oldY+f.h/2<=STAGE.platforms[0].y+10){f.y=STAGE.platforms[0].y-f.h/2;f.vy=0;f.grounded=true;f.jumps=0;f.ledge=false;}
 else{const p=platformBelow(f,platforms,oldY);if(p){f.y=p.y-f.h/2;f.vy=0;f.grounded=true;f.jumps=0;}else f.grounded=false;}
 if(f.y>470&&f.y<545&&!f.grounded&&f.vy>0&&Math.min(Math.abs(f.x-130),Math.abs(f.x-830))<22){f.ledge=true;f.y=STAGE.platforms[0].y-28;}
 f.prev={...input};
 const spawned=f.pendingSpecial||null;f.pendingSpecial=null;return spawned;
}
export function applyHit(target,attack,attacker){
 if(target.invul>0||target.dodge>0||target.shield>0)return 0;
 const actual=Math.min(999,target.damage+attack.damage),power=attack.base+actual*.105,angle=attack.angle??.25,dir=Math.sign(target.x-attacker.x)||attacker.facing;
 target.damage=actual;target.vx=Math.cos(angle)*power*43*dir;target.vy=-Math.sin(angle)*power*43-80;target.stun=Math.min(.7,.13+power*.018);target.grounded=false;target.jumps=Math.max(target.jumps,1);target.invul=.16;
 if(getCharacter(attacker.charId).id==='sans'){target.kr=(target.kr||0)+2;target.krTimer=2;}
 attacker.dealt+=attack.damage;return attack.damage;
}
export function respawnOrKO(f){
 if(!f.alive)return false;f.stocks--;f.alive=false;f.respawn=1.45;f.attack=null;f.damage=0;f.vx=0;f.vy=0;f.kr=0;return true;
}