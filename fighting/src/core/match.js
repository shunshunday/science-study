import {FIGHTERS,fighter} from '../catalog/fighters.js';
import {STAGES,stage} from '../catalog/stages.js';
import {createFighter,updateFighter,hitFighter,attackBox,grabBox,tickProjectile,isKO,knockOut} from './physics.js';
import {movesetFor} from '../catalog/fighter-movesets.js';
import {cpuInput,createCpu} from '../ai/cpu.js';
import {rectsOverlap,clamp} from './math.js';

export function hitImpactPresentation(attack,moveKey='',kind=''){
 const force=Math.max(0,attack?.base||0),power=Math.max(0,attack?.damage||0);
 const intensity=clamp(Math.sqrt(power*.42+force*.2),1,8.5);
 const isSmash=kind==='smash'||kind==='final-smash'||String(moveKey||'').includes('smash');
 const hitstopScale=attack?.hitstopScale||1,shakeScale=attack?.shakeScale||1;
 return Object.freeze({
  intensity,
  shake:clamp((2+intensity*(isSmash?1.15:.72))*shakeScale,2,13),
  hitstop:clamp((.022+power*.0012+force*.0007+(isSmash?.018:0))*hitstopScale,.022,kind==='final-smash'?.14:isSmash?.12:.09),
  life:(isSmash?.48:.32)*(attack?.motion?.followThrough||1),
  isSmash
 });
}

export function createMatch(config){
 const selected=stage(config.stageId||STAGES[0].id);
 const players=config.players.map((p,i)=>{
  const def=fighter(p.fighterId||FIGHTERS[i].id);
  const team=config.rules?.mode==='team'?(p.team??(i%2)):(100+(p.slot??i));
  const f=createFighter(p.slot??i,def,p.kind||'cpu',p.level||5,team,config.rules.stocks||3);
  f.variant=p.variant||0;f.formId=p.formId||'base';return f;
 });
 // Spread the complete roster across the stage. Slot modulo-three used to put
 // player four directly on top of player one in four-player matches.
 const spawnCount=players.length,spawnLeft=150,spawnRight=1130;
 players.forEach((f,index)=>{
  f.spawnIndex=index;f.spawnX=spawnCount===1?640:spawnLeft+(index+.5)*(spawnRight-spawnLeft)/spawnCount;
  f.spawnY=300;f.x=f.spawnX;f.y=f.spawnY;f.facing=f.x<640?1:-1;
 });
 const ai=new Map(players.filter(p=>p.kind==='cpu').map(p=>[p.slot,createCpu(p.level)]));
 const platforms=selected.layout.map((p,i)=>({...p,id:i,baseX:p.x,baseY:p.y,phase:i*.7,hidden:false,spring:false}));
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
   state.effects.push({type:'hit',x:target.x,y:target.y-10,color:fighter(holder.id).color,fighterId:holder.id,effectFamily:movesetFor(holder.id).attacks.jab.effectFamily||'impact',life:.22,max:.22});
  }else if(holder.grabCommand==='throw'){
   const direction=holder.grabThrowDirection||'forward',spec=movesetFor(holder.id).throws[direction]||movesetFor(holder.id).throws.forward;
   target.grabbedBy=-1;target.grabbedTimer=0;target.grabEscape=0;target.invul=0;
   target.x=holder.x+(direction==='back'?-holder.facing:holder.facing)*30;
   target.y=holder.y+(direction==='up'?-22:direction==='down'?24:-2);
   hitFighter(target,{damage:spec.damage,base:spec.base,angle:spec.angle},holder);
   target.invul=Math.max(target.invul,.18);holder.grabbing=-1;holder.grabCommand='';holder.throwTimer=.32;holder.throwClock=0;
   state.effects.push({type:'hit',x:target.x,y:target.y,color:fighter(holder.id).color,fighterId:holder.id,effectFamily:movesetFor(holder.id).attacks.ftilt.effectFamily||'impact',life:.42,max:.42});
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
    if(hitFighter(t,hitAttack,f)){
     f.attack.hit.add(t.slot);f.attack.hitAt.set(t.slot,f.attack.age);t.lastHitBy=f.slot;
     const presentation=hitImpactPresentation(hitAttack,f.attack.moveKey||'',f.attack.kind);
     state.effects.push({type:'hit',x:t.x,y:t.y-12,color:fighter(f.id).color,fighterId:f.id,effectFamily:hitAttack.effectFamily||'impact',intensity:presentation.intensity,moveKey:f.attack.moveKey||f.attack.kind,life:presentation.life,max:presentation.life});
     state.shake=Math.max(state.shake,presentation.shake);
     state.hitstop=Math.max(state.hitstop,presentation.hitstop);
    }}
  }
  for(const target of state.targets||[]){
   if(target.hp>0&&rectsOverlap(box,{x:target.x-target.r,y:target.y-target.r,w:target.r*2,h:target.r*2})){target.hp=0;state.score+=100;state.effects.push({type:'hit',x:target.x,y:target.y,color:'#ffe07c',life:.5,max:.5});}
  }
 }
}
function updateShots(state,dt){
 const spawned=[];
 for(const p of state.projectiles){
  if(!tickProjectile(p,dt,state.players,{floor:state.stage.layout[0].y}))continue;
  if(p.kind==='final-smash'&&p.pattern){
   const age=p.age||0,progress=Math.max(0,Math.min(1,age/Math.max(.01,p.duration||1)));
   if(p.pattern==='wave'){
    p.y=p.pathOriginY+Math.sin(age*(p.pathFrequency||11.5)+(p.pathPhase||0))* (p.pathAmplitude||46);
   }else if(p.pattern==='sweep'){
    p.y=p.pathOriginY+Math.sin(age*(p.pathFrequency||7.4)+(p.pathPhase||0))* (p.pathAmplitude||86);
   }else if(p.pattern==='orbit'){
    const angle=age*(p.pathFrequency||8.5)+(p.pathPhase||0);
    p.x=p.pathOriginX+Math.cos(angle)*(p.orbitRadius||64);
    p.y=p.pathOriginY+Math.sin(angle)*(p.orbitYRadius||42);
   }else if(p.pattern==='boomerang'){
    if(age>=(p.turnAt||.4)&&!p.returning){p.vx=-(p.pathInitialVx||p.vx);p.returning=true;}
    p.y=p.pathOriginY+Math.sin(age*8+(p.pathPhase||0))*(p.pathAmplitude||30);
   }else if(p.pattern==='burst'){
    p.x=p.pathOriginX;p.y=p.pathOriginY;
    p.r=(p.baseRadius||p.r)*(.42+progress*1.32);
   }
   else if(p.pattern==='spiral'){
    const angle=age*(p.pathFrequency||9.2)+(p.pathPhase||0),radius=10+Math.min(p.r*1.8,age*92);
    p.x=p.pathOriginX+Math.cos(angle)*radius;
    p.y=p.pathOriginY+Math.sin(angle)*radius*.68;
   }else if(p.pattern==='cross'){
    p.x=p.pathOriginX+(p.pathInitialVx||0)*age;
    p.y=p.pathOriginY+Math.sin(age*(p.pathFrequency||16)+(p.pathPhase||0))*(p.pathAmplitude||26);
   }else if(p.pattern==='column'){
    p.x=p.pathOriginX+Math.sin(age*7+(p.pathPhase||0))*5;
    p.y=p.pathOriginY-age*(p.pathSpeed||420);
   }else if(p.pattern==='bounce'){
    p.x=p.pathOriginX+(p.pathInitialVx||0)*age;
    p.y=p.pathOriginY-Math.abs(Math.sin(age*(p.pathFrequency||11.5)+(p.pathPhase||0)))*(p.pathAmplitude||48);
   }else if(p.pattern==='drill'){
    p.x=p.pathOriginX+(p.pathInitialVx||0)*age;
    p.y=p.pathOriginY+Math.sin(age*(p.pathFrequency||25)+(p.pathPhase||0))*(p.pathAmplitude||10);
    p.r=(p.baseRadius||p.r)*(.9+.1*Math.sin(age*25));
   }
  }
  if((p.age||0)<(p.startup||0))continue;
  if(p.splitCount&&!p.splitDone&&(p.age||0)>=(p.splitAt||.14)){
   p.splitDone=true;
   const baseAngle=Math.atan2(p.vy||0,p.vx||1),speed=Math.max(300,Math.hypot(p.vx||0,p.vy||0));
   for(let i=0;i<p.splitCount;i++){
    const offset=(i-(p.splitCount-1)/2)*(p.behavior==='split'?.22:.34),angle=baseAngle+offset;
    spawned.push({...p,x:p.x,y:p.y,vx:Math.cos(angle)*speed,vy:Math.sin(angle)*speed,
     life:Math.min(p.life,.62),damage:p.damage*(p.behavior==='split'?.58:.68),base:p.base*.72,r:Math.max(5,p.r*.72),
     trajectory:'linear',behavior:'none',splitCount:0,splitDone:true,piercing:false,pierceRemaining:0,
     ricochetsRemaining:0,hit:new Set()});
   }
   p.life=0;
  }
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
    if(hitFighter(f,p,owner)){
     p.hit=p.hit||new Set();p.hit.add(f.slot);f.lastHitBy=owner.slot;
     const presentation=hitImpactPresentation(p,p.moveName||'',p.kind||'special');
     state.effects.push({type:'hit',x:f.x,y:f.y-12,color:p.color,fighterId:p.fighterId||undefined,effectFamily:p.effectFamily||p.effect||'impact',intensity:presentation.intensity,moveKey:p.moveName||p.kind,life:presentation.life,max:presentation.life});
     state.shake=Math.max(state.shake,presentation.shake*(p.shakeScale||1));
     state.hitstop=Math.max(state.hitstop,presentation.hitstop*(p.hitstopScale||1));
     if(p.piercing){p.pierceRemaining=Math.max(0,(p.pierceRemaining||0)-1);if(p.pierceRemaining===0)p.life=0;}
    }
   }
  }
 }
 state.projectiles.push(...spawned);
 state.projectiles=state.projectiles.filter(p=>p.life>0&&(p.kind==='ice-blizzard'||p.kind==='mine'||p.kind==='final-smash'||p.kind==='signature-area'||p.kind==='signature-guard'||p.piercing||(p.behavior==='mine'&&p.armed)||!p.hit||p.hit.size===0));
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
 if(!state.rules.hazards)return;
 const hazard=state.stage.hazard,stageIndex=Number(String(state.stage.id||'stage-01').split('-').pop())||1;
 if(hazard==='none')return;
 if(hazard==='rise-water'){
  state.waterY=state.stage.layout[0].y-15+Math.sin(state.elapsed*1.15)*70;
  for(const f of state.players)if(f.alive&&f.y+f.h/2>state.waterY-5){f.vy-=90*dt;f.damage=Math.min(999,f.damage+dt*1.2);}
  return;
 }
 if(hazard==='gravity-well'){
  const cx=640+Math.sin(state.elapsed*.31)*95,cy=265+Math.cos(state.elapsed*.43)*45;
  for(const f of state.players){
   if(!f.alive)continue;
   const dx=cx-f.x,dy=cy-f.y,d=Math.max(70,Math.hypot(dx,dy)),force=Math.max(0,1-d/760);
   f.vx+=dx/d*235*force*dt;f.vy+=dy/d*175*force*dt;
  }
 }
 if(hazard==='conveyor'){
  const direction=(state.stage.hazardDirection||1)*(Math.sin(state.elapsed*.22)>.25?1:Math.sin(state.elapsed*.22)<-.25?-1:0.55);
  for(const f of state.players)if(f.alive&&f.grounded&&f.y>state.stage.layout[0].y-110)f.vx+=direction*125*dt;
 }
 for(const p of state.platforms)if(p.hidden&&state.elapsed>=(p.hiddenUntil||0))p.hidden=false;
 if(hazard==='moving-platform'){
  for(const p of state.platforms.slice(1)){
   p.y=p.baseY+Math.sin(state.elapsed*1.5+p.phase)*45;
   p.x=(p.baseX??p.x)+Math.cos(state.elapsed*1.1+p.phase)*24;
  }
 }
 state.hazardClock+=dt;
 if(state.hazardClock<state.stage.hazardEvery)return;
 state.hazardClock=0;
 const direction=state.stage.hazardDirection||1;
 if(hazard==='wind'){
  const gust=direction*(Math.sin(state.elapsed*.8+stageIndex)*.5+.75);
  for(const f of state.players)if(f.alive)f.vx+=gust*190;
 }
 if(hazard==='falling-rocks'){
  for(let i=0;i<3;i++){
   const x=130+((i*337+Math.floor(state.elapsed*7)*41+stageIndex*29)%1020);
   state.projectiles.push({owner:-1,x,y:-30,vx:(i-1)*38,vy:80,life:2.2,r:18,damage:12,base:9,angle:.8,color:'#c2b7a4',kind:'rock',effect:'metal',gravity:520,hit:new Set()});
  }
 }
 if(hazard==='energy-sweep'||hazard==='laser-sweep'){
  const lane=hazard==='energy-sweep'?190+(stageIndex%4)*78:235+(stageIndex%3)*72;
  state.projectiles.push({owner:-1,x:direction>0?12:1268,y:lane,vx:direction*790,vy:0,life:1.65,r:hazard==='energy-sweep'?26:19,damage:hazard==='energy-sweep'?9:11,base:hazard==='energy-sweep'?7:9,angle:.24,color:state.stage.palette?.[1]||'#8eeaff',kind:'laser',effect:'electric',effectFamily:'electric',gravityless:true,hit:new Set()});
 }
 if(hazard==='vanishing-platform'){
  const candidates=state.platforms.slice(1),platform=candidates[Math.floor(state.elapsed/state.stage.hazardEvery)%Math.max(1,candidates.length)];
  if(platform){platform.hidden=true;platform.hiddenUntil=state.elapsed+1.55;platform.spring=false;}
 }
 if(hazard==='spring-platform'){
  for(const p of state.platforms)p.spring=false;
  const candidates=state.platforms.slice(1),platform=candidates[Math.floor(state.elapsed/state.stage.hazardEvery)%Math.max(1,candidates.length)];
  if(platform)platform.spring=true;
 }
 if(hazard==='shockwave'){
  const floor=state.stage.layout[0].y-16;
  for(const dir of [-1,1])state.projectiles.push({owner:-1,x:dir<0?1240:40,y:floor,vx:dir*-610,vy:0,life:1.95,r:23,damage:8,base:6,angle:.18,color:'#f2db9b',kind:'signature-area',effect:'impact',effectFamily:'impact',gravityless:true,hit:new Set()});
 }
 if(hazard==='meteor-rain'){
  for(let i=0;i<4;i++){
   const x=90+((i*271+Math.floor(state.elapsed*5)*61+stageIndex*47)%1100);
   state.projectiles.push({owner:-1,x,y:-36,vx:direction*(35+i*18),vy:160+i*24,life:2.4,r:22+(i%2)*4,damage:13,base:10,angle:.85,color:'#ff9b58',kind:'rock',effect:'fire',effectFamily:'fire',gravity:690,hit:new Set()});
  }
 }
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
 for(const f of state.players){f.damage=0;f.stun=0;f.invul=.3;f.vx=0;f.vy=0;f.x=Number.isFinite(f.spawnX)?f.spawnX:250+(f.slot%3)*390;f.y=Number.isFinite(f.spawnY)?f.spawnY+50:350;f.alive=true;f.stocks=Math.max(1,f.stocks);f.attack=null;f.fsMeter=0;f.finalSmashTimer=0;f.tauntTimer=0;f.grabAttempt=0;f.grabbing=-1;f.grabbedBy=-1;f.grabbedTimer=0;f.grabCommand='';f.throwTimer=0;f.pummelTimer=0;}
 state.projectiles=[];state.items=[];state.finished=false;state.winner=null;
}
export function addTargets(state,count=10){
 state.targets=Array.from({length:count},(_,i)=>({x:180+(i%5)*230,y:150+Math.floor(i/5)*190,r:19,hp:1}));
}
