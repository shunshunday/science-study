import {FIGHTERS,fighter} from '../catalog/fighters.js';
import {STAGES,stage} from '../catalog/stages.js';
import {createFighter,updateFighter,hitFighter,attackBox,grabBox,tickProjectile,isKO,knockOut} from './physics.js';
import {movesetFor} from '../catalog/fighter-movesets.js';
import {cpuInput,createCpu} from '../ai/cpu.js';
import {rectsOverlap,clamp} from './math.js';

export function createMatch(config){
 const selected=stage(config.stageId||STAGES[0].id);
 const players=config.players.map((p,i)=>{
  const def=fighter(p.fighterId||FIGHTERS[i].id);
  const team=config.rules?.mode==='team'?(p.team??(i%2)):(100+(p.slot??i));
  const f=createFighter(p.slot??i,def,p.kind||'cpu',p.level||5,team,config.rules.stocks||3);
  f.variant=p.variant||0;f.formId=p.formId||'base';return f;
 });
 const ai=new Map(players.filter(p=>p.kind==='cpu').map(p=>[p.slot,createCpu(p.level)]));
 const platforms=selected.layout.map((p,i)=>({...p,id:i,baseY:p.y,phase:i*.7}));
 return {mode:config.mode||'versus',rules:{...config.rules},stage:selected,platforms,players,ai,projectiles:[],items:[],effects:[],targets:[],elapsed:0,remaining:config.rules.time||0,hazardClock:0,itemClock:8,waterY:null,score:0,finished:false,winner:null,shake:0,hitstop:0,round:0};
}
function inputFor(f,inputs,state,dt){
 if(f.kind==='cpu')return cpuInput(f,state.players,dt,state.ai.get(f.slot));
 return inputs[f.slot]||{};
}
function resolveGrabs(state){
 for(const target of state.players){
  if(target.grabbedBy<0)continue;
  const holder=state.players.find(f=>f.slot===target.grabbedBy&&f.alive);
  if(!holder||holder.grabbing!==target.slot||target.grabbedTimer<=0||target.grabEscape>=6){
   target.grabbedBy=-1;target.grabbedTimer=0;target.grabEscape=0;
   if(holder&&holder.grabbing===target.slot)holder.grabbing=-1;
   continue;
  }
  target.x=holder.x+holder.facing*34;target.y=holder.y-3;target.vx=0;target.vy=0;target.facing=-holder.facing;
 }
 for(const holder of state.players){
  if(!holder.alive)continue;
  if(holder.grabAttempt>0&&holder.grabbing<0){
   const box=grabBox(holder);
   if(box){
    const target=state.players.find(t=>t.alive&&t.slot!==holder.slot&&t.grabbedBy<0&&t.invul<=0&&
     !(state.rules.mode==='team'&&t.team===holder.team)&&rectsOverlap(box,{x:t.x-t.w/2,y:t.y-t.h/2,w:t.w,h:t.h}));
    if(target){
     holder.grabbing=target.slot;holder.grabAttempt=0;holder.grabCommand='';
     target.grabbedBy=holder.slot;target.grabbedTimer=movesetFor(holder.id).grab.duration;target.grabEscape=0;
     state.effects.push({type:'grab',x:target.x,y:target.y,color:fighter(holder.id).color,fighterId:holder.id,effectFamily:'impact',life:.3,max:.3});
     state.hitstop=Math.max(state.hitstop,.025);
    }
   }
  }
  if(holder.grabbing<0)continue;
  const target=state.players.find(t=>t.slot===holder.grabbing&&t.grabbedBy===holder.slot);
  if(!target){holder.grabbing=-1;holder.grabCommand='';continue;}
  if(holder.grabCommand==='pummel'&&holder.pummelCooldown<=0){
   const spec=movesetFor(holder.id).pummel;target.invul=0;
   hitFighter(target,{damage:spec.damage,base:spec.base,angle:.36},holder);
   target.grabbedBy=holder.slot;target.grabbedTimer=Math.max(target.grabbedTimer,.6);
   holder.pummelCooldown=spec.interval;holder.pummelTimer=.2;holder.pummelClock=0;holder.grabCommand='';
   state.effects.push({type:'hit',x:target.x,y:target.y-10,color:fighter(holder.id).color,fighterId:holder.id,effectFamily:'impact',life:.22,max:.22});
  }else if(holder.grabCommand==='throw'){
   const direction=holder.grabThrowDirection||'forward',spec=movesetFor(holder.id).throws[direction]||movesetFor(holder.id).throws.forward;
   target.grabbedBy=-1;target.grabbedTimer=0;target.grabEscape=0;target.invul=0;
   target.x=holder.x+(direction==='back'?-holder.facing:holder.facing)*30;
   target.y=holder.y+(direction==='up'?-22:direction==='down'?24:-2);
   hitFighter(target,{damage:spec.damage,base:spec.base,angle:spec.angle},holder);
   target.invul=Math.max(target.invul,.18);holder.grabbing=-1;holder.grabCommand='';holder.throwTimer=.32;holder.throwClock=0;
   state.effects.push({type:'hit',x:target.x,y:target.y,color:fighter(holder.id).color,fighterId:holder.id,effectFamily:'impact',life:.42,max:.42});
   state.shake=Math.max(state.shake,4);state.hitstop=Math.max(state.hitstop,.04);
  }
 }
}
function attackResolve(state){
 for(const f of state.players){
  if(!f.alive||!f.attack)continue;
  const box=attackBox(f);if(!box)continue;f.attack.hit=f.attack.hit||new Set();f.attack.hitAt=f.attack.hitAt||new Map();
  for(const t of state.players){
   const lastHit=f.attack.hitAt.get(t.slot);
   const repeatReady=f.attack.rehit>0&&lastHit!==undefined&&f.attack.age-lastHit>=f.attack.rehit;
   if(!t.alive||t.slot===f.slot||(f.attack.rehit>0?(lastHit!==undefined&&!repeatReady):f.attack.hit.has(t.slot)))continue;
   if(state.rules.mode==='team'&&f.team===t.team)continue;
   const other={x:t.x-t.w/2,y:t.y-t.h/2,w:t.w,h:t.h};
   if(rectsOverlap(box,other)){
    let hitAttack={...f.attack,damage:f.attack.damage*(box.damageScale||1),base:f.attack.base*(box.damageScale||1)};
    if(f.id==='marth'&&f.attack.marthMode!=='spread'&&f.attack.dir!=='up'&&f.attack.dir!=='down'){
     const along=(t.x-f.x)*f.facing,tipper=along>=f.attack.reach*.7&&along<=f.attack.reach*1.04;
     const multiplier=tipper?1.32:.86;
     hitAttack={...f.attack,damage:f.attack.damage*multiplier,base:f.attack.base*(tipper?1.28:.9),tipper};
    }
    if(hitFighter(t,hitAttack,f)){f.attack.hit.add(t.slot);f.attack.hitAt.set(t.slot,f.attack.age);t.lastHitBy=f.slot;state.effects.push({type:'hit',x:t.x,y:t.y-12,color:fighter(f.id).color,fighterId:f.id,effectFamily:'impact',life:.32,max:.32});state.shake=Math.max(state.shake,3);state.hitstop=Math.max(state.hitstop,.035);}}
  }
  for(const target of state.targets||[]){
   if(target.hp>0&&rectsOverlap(box,{x:target.x-target.r,y:target.y-target.r,w:target.r*2,h:target.r*2})){target.hp=0;state.score+=100;state.effects.push({type:'hit',x:target.x,y:target.y,color:'#ffe07c',life:.5,max:.5});}
  }
 }
}
function updateShots(state,dt){
 for(const p of state.projectiles){
  if(p.kind==='seeker'){
   const target=state.players.filter(f=>f.alive&&f.slot!==p.owner).sort((a,b)=>Math.hypot(a.x-p.x,a.y-p.y)-Math.hypot(b.x-p.x,b.y-p.y))[0];
   if(target){p.vx=clamp(p.vx+Math.sign(target.x-p.x)*350*dt,-510,510);p.vy=clamp(p.vy+Math.sign(target.y-p.y)*260*dt,-300,300);}
  }
  if(!tickProjectile(p,dt,state.players,{floor:state.stage.layout[0].y}))continue;
  if(p.kind==='final-smash'&&p.pattern){
   const age=p.age||0,progress=Math.max(0,Math.min(1,age/Math.max(.01,p.duration||1)));
   if(p.pattern==='wave'){
    p.y=p.pathOriginY+Math.sin(age*(p.pathFrequency||11.5))* (p.pathAmplitude||46);
   }else if(p.pattern==='sweep'){
    p.y=p.pathOriginY+Math.sin(age*(p.pathFrequency||7.4))* (p.pathAmplitude||86);
   }else if(p.pattern==='orbit'){
    const angle=age*(p.pathFrequency||8.5);
    p.x=p.pathOriginX+Math.cos(angle)*(p.orbitRadius||64);
    p.y=p.pathOriginY+Math.sin(angle)*(p.orbitYRadius||42);
   }else if(p.pattern==='boomerang'){
    if(age>=(p.turnAt||.4)&&!p.returning){p.vx=-(p.pathInitialVx||p.vx);p.returning=true;}
    p.y=p.pathOriginY+Math.sin(age*8)*(p.pathAmplitude||30);
   }else if(p.pattern==='burst'){
    p.x=p.pathOriginX;p.y=p.pathOriginY;
    p.r=(p.baseRadius||p.r)*(.42+progress*1.32);
   }
   else if(p.pattern==='spiral'){
    const angle=age*(p.pathFrequency||9.2),radius=10+Math.min(p.r*1.8,age*92);
    p.x=p.pathOriginX+Math.cos(angle)*radius;
    p.y=p.pathOriginY+Math.sin(angle)*radius*.68;
   }else if(p.pattern==='cross'){
    p.x=p.pathOriginX+(p.pathInitialVx||0)*age;
    p.y=p.pathOriginY+Math.sin(age*(p.pathFrequency||16))*(p.pathAmplitude||26);
   }else if(p.pattern==='column'){
    p.x=p.pathOriginX+Math.sin(age*7)*5;
    p.y=p.pathOriginY-age*(p.pathSpeed||420);
   }else if(p.pattern==='bounce'){
    p.x=p.pathOriginX+(p.pathInitialVx||0)*age;
    p.y=p.pathOriginY-Math.abs(Math.sin(age*(p.pathFrequency||11.5)))*(p.pathAmplitude||48);
   }else if(p.pattern==='drill'){
    p.x=p.pathOriginX+(p.pathInitialVx||0)*age;
    p.y=p.pathOriginY+Math.sin(age*(p.pathFrequency||25))*(p.pathAmplitude||10);
    p.r=(p.baseRadius||p.r)*(.9+.1*Math.sin(age*25));
   }
  }
  if((p.age||0)<(p.startup||0))continue;
  if(p.kind==='ice-blizzard'){
   const radius=p.pullRadius||116;
   for(const target of state.players){
    if(!target.alive||target.slot===p.owner)continue;
    const dx=p.x-target.x,dy=(p.y+18)-target.y,dist=Math.hypot(dx,dy);
    if(dist>0&&dist<radius){
     const pull=260*(1-dist/radius)*dt;
     target.vx+=dx/dist*pull;
     target.vy+=dy/dist*pull*.55;
    }
   }
  }
  for(const f of state.players){
   if(!f.alive||f.slot===p.owner||p.hit?.has(f.slot))continue;
   const d=Math.hypot(f.x-p.x,f.y-18-p.y);
   if(d<f.w*.55+(p.r||10)){
    const owner=state.players.find(x=>x.slot===p.owner)||{slot:-1,team:-2,x:p.x-p.vx,y:p.y,facing:1,dealt:0};
    if(hitFighter(f,p,owner)){p.hit=p.hit||new Set();p.hit.add(f.slot);f.lastHitBy=owner.slot;state.effects.push({type:'hit',x:f.x,y:f.y-12,color:p.color,fighterId:p.fighterId||undefined,effectFamily:p.effectFamily||p.effect||'impact',life:.35,max:.35});}
   }
  }
 }
 state.projectiles=state.projectiles.filter(p=>p.life>0&&(p.kind==='ice-blizzard'||p.kind==='final-smash'||p.kind==='signature-area'||p.kind==='signature-guard'||!p.hit||p.hit.size===0));
}
function updateItems(state,dt){
 if(state.rules.items==='off')return;
 state.itemClock-=dt;
 if(state.itemClock<=0&&state.items.length<4){
  const type=['heal','bomb','star','speed'][Math.floor(Math.random()*4)];
  state.items.push({type,x:160+Math.random()*960,y:90,vx:0,vy:0,life:15,r:16});
  state.itemClock=state.rules.items==='high'?5:state.rules.items==='normal'?9:14;
 }
 for(const item of state.items){
  item.life-=dt;item.vy=(item.vy||0)+1000*dt;item.y+=item.vy*dt;
  const floor=state.stage.layout[0].y-18;if(item.y>floor){item.y=floor;item.vy=0;}
  for(const f of state.players){
   if(!f.alive||Math.hypot(f.x-item.x,f.y-15-item.y)>38)continue;
   if(item.type==='heal')f.damage=Math.max(0,f.damage-28);
   if(item.type==='speed')f.speedBoost=4;
   if(item.type==='star')f.invul=3;
   if(item.type==='bomb')state.projectiles.push({owner:f.slot,x:item.x,y:item.y,vx:f.facing*580,vy:-120,life:1.2,r:21,damage:18,base:14,angle:.5,color:'#ff9858',kind:'bomb'});
   item.life=0;state.effects.push({type:'hit',x:item.x,y:item.y,color:'#ffe28a',life:.45,max:.45});break;
  }
 }
 state.items=state.items.filter(x=>x.life>0);
}
function updateHazards(state,dt){
 if(!state.rules.hazards||state.stage.hazard==='none')return;
 if(state.stage.hazard==='rise-water'){
  state.waterY=state.stage.layout[0].y-15+Math.sin(state.elapsed*1.15)*70;
  for(const f of state.players)if(f.alive&&f.y+f.h/2>state.waterY-5){f.vy-=90*dt;f.damage=Math.min(999,f.damage+dt*1.2);}
  return;
 }
 state.hazardClock+=dt;
 if(state.hazardClock<state.stage.hazardEvery)return;
 state.hazardClock=0;
 if(state.stage.hazard==='wind'){for(const f of state.players)if(f.alive)f.vx+=Math.random()<.5?-160:160;}
 if(state.stage.hazard==='falling-rocks'){for(let i=0;i<3;i++)state.projectiles.push({owner:-1,x:130+Math.random()*1020,y:-30,vx:0,vy:0,life:2.2,r:18,damage:12,base:9,angle:.8,color:'#c2b7a4',kind:'rock',hit:new Set()});}
 if(state.stage.hazard==='energy-sweep'){for(const f of state.players)if(f.alive&&Math.random()<.55)hitFighter(f,{damage:8,base:6,angle:.2},{x:f.x-30,team:-1,facing:-1,dealt:0});}
 if(state.stage.hazard==='moving-platform'){const p=state.platforms[1];if(p)p.y=p.baseY+Math.sin(state.elapsed*1.5)*45;}
}
export function updateMatch(state,inputs,dt){
 if(state.finished)return;
 if(state.hitstop>0){state.hitstop=Math.max(0,state.hitstop-dt);return;}
 state.elapsed+=dt;if(state.remaining>0)state.remaining=Math.max(0,state.remaining-dt);
 const topStocks=Math.max(0,...state.players.map(p=>p.stocks));
 for(const f of state.players){
  if(f.id==='lucario'){
   const deficit=Math.max(0,topStocks-f.stocks);
   f.auraMultiplier=f.formId==='auraless'?1.12:Math.min(1.42,1+Math.min(.28,f.damage/430)+deficit*.06);
  }else f.auraMultiplier=1;
  if(f.id==='agumon'&&(f.formId||'base')==='base'){
   const gained=Math.max(0,f.dealt-(f._evolutionDamageSeen||0));
   f._evolutionDamageSeen=f.dealt;
   f.evolutionMeter=Math.min(100,(f.evolutionMeter||0)+gained*2.2+dt*.6);
  }
 }
 for(const f of state.players){
  if(f.speedBoost>0){f.speedBoost=Math.max(0,f.speedBoost-dt);}
  const input=inputFor(f,inputs,state,dt);
  const shot=updateFighter(f,input,dt,state.platforms);
  if(shot){
   state.projectiles.push(shot);
   if(shot.kind==='final-smash'){
    state.effects.push({type:'final-smash',x:f.x,y:f.y-18,color:shot.color,fighterId:f.id,effectFamily:shot.effectFamily||shot.effect||'impact',life:.52,max:.52});
    state.shake=Math.max(state.shake,13);state.hitstop=Math.max(state.hitstop,.085);
   }
  }
  if(f.krTimer>0){f.krTimer-=dt;f.damage=Math.min(999,f.damage+dt*1.1);}
 }
 resolveGrabs(state);attackResolve(state);updateShots(state,dt);updateItems(state,dt);updateHazards(state,dt);
 for(const f of state.players){
  if(!isKO(f,state.stage.blast||{left:-230,right:1510,top:-250,bottom:950}))continue;
  const last=state.players.find(x=>x.slot===f.lastHitBy);
  knockOut(f);state.effects.push({type:'ko',x:clamp(f.x,25,1255),y:300,color:fighter(f.id).color,fighterId:f.id,effectFamily:'impact',life:.9,max:.9});state.shake=14;
  if(last&&last.slot!==f.slot)last.kos++;
 }
 for(const e of state.effects)e.life-=dt;state.effects=state.effects.filter(e=>e.life>0);
 state.shake*=.88;
 const living=state.players.filter(f=>f.stocks>0);
 for(const f of state.players){if(f.grabbing>=0&&!state.players.some(t=>t.slot===f.grabbing&&t.alive&&t.grabbedBy===f.slot))f.grabbing=-1;}
 if(state.mode==='targets'&&state.targets.every(t=>t.hp<=0)){state.finished=true;state.winner=state.players[0];}
 else if(state.mode!=='training'&&state.mode!=='targets'){
  if(state.rules.time>0&&state.remaining<=0){state.finished=true;state.winner=state.players.slice().sort((a,b)=>b.stocks-a.stocks||a.damage-b.damage)[0];}
  else if(state.rules.mode==='team'){
   const teams=new Set(living.map(f=>f.team));if(teams.size<=1&&state.players.length>1){state.finished=true;state.winner=living[0]||null;}
  }else if(living.length<=1&&state.players.length>1){state.finished=true;state.winner=living[0]||null;}
 }
}
export function resetTraining(state){
 for(const f of state.players){f.damage=0;f.stun=0;f.invul=.3;f.vx=0;f.vy=0;f.x=250+(f.slot%3)*390;f.y=350;f.alive=true;f.stocks=Math.max(1,f.stocks);f.attack=null;f.fsMeter=0;f.finalSmashTimer=0;f.tauntTimer=0;f.grabAttempt=0;f.grabbing=-1;f.grabbedBy=-1;f.grabbedTimer=0;f.grabCommand='';f.throwTimer=0;f.pummelTimer=0;}
 state.projectiles=[];state.items=[];state.finished=false;state.winner=null;
}
export function addTargets(state,count=10){
 state.targets=Array.from({length:count},(_,i)=>({x:180+(i%5)*230,y:150+Math.floor(i/5)*190,r:19,hp:1}));
}
