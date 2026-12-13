import {movesetFor} from '../catalog/fighter-movesets.js';
const ATTACK_MOVE_KEYS=new Set(['jab','jab2','jab3','rapid','dash','ftilt','utilt','dtilt','fsmash','usmash','dsmash','nair','fair','bair','uair','dair']);
export function animationState(f){
 if(!f.alive)return f.koTimer>0?'ko':'hidden';
 if(f.finalSmashTimer>0)return 'final-smash';
 if(f.downed)return 'downed';
 if(f.getupTimer>0)return f.getupType==='attack'?'getup-attack':f.getupType==='roll'?'getup-roll':'getup';
 if(f.pummelTimer>0)return 'pummel';
 if(f.throwTimer>0)return 'throw';
 if(f.grabbing>=0)return 'grabbing';
 if(f.grabbedBy>=0)return 'grabbed';
 if(f.tauntTimer>0)return 'taunt-'+(f.tauntIndex===0?'up':f.tauntIndex===2?'down':'side');
 if(f.ledge>0)return 'ledge';
 if(f.dodge>0)return f.dodgeType==='air'?'air-dodge':f.dodgeType==='roll'?'roll':'spot-dodge';
 if(f.skidTimer>0)return 'skid';
 if(f.turnTimer>0)return 'turnaround';
 if(f.crawling)return 'crawl';
 if(f.crouching)return 'crouch';
 if(f.spawnTimer>0)return 'respawn';
 if(f.introTimer>0)return 'intro';
 if(f.victory)return 'victory';
 if(f.stun>0)return Math.hypot(f.vx||0,f.vy||0)>330?'launch':'hurt';
 if(f.shield>0)return 'guard';
 if(f.specialTimer>0)return 'special-'+(f.specialDirection||'neutral');
 if(f.attack){
  if(f.attack.ledge)return 'ledge-attack';
  if(ATTACK_MOVE_KEYS.has(f.attack.moveKey))return 'attack-'+f.attack.moveKey;
  if(f.attack.moveKey==='jab2')return 'jab2';
  if(f.attack.moveKey==='jab3')return 'jab3';
  if(f.attack.moveKey==='rapid')return 'rapid';
  const dir=f.attack.dir||'side';
  if(f.attack.kind==='dash')return 'dash-attack';
  if(f.attack.kind==='smash')return dir==='up'?'smash-up':dir==='down'?'smash-down':'smash';
  if(f.attack.kind==='air')return dir==='up'?'air-up':dir==='down'?'air-down':dir==='back'?'air-back':'air';
  if(f.attack.kind==='tilt')return dir==='up'?'strong-up':dir==='down'?'strong-down':'strong';
  return 'jab';
 }
 if(f.dashTimer>0)return 'dash';
 if(!f.grounded&&f.jumps>=2&&f.vy<40)return 'doubleJump';
 if(!f.grounded)return f.vy< -80?'jump':'fall';
 if(f.victory)return 'victory';
 if(f.landTimer>0)return 'land';
 if(Math.abs(f.vx)>390)return 'dash';
 if(Math.abs(f.vx)>190)return 'run';
 if(Math.abs(f.vx)>48)return 'walk';
 return 'idle';
}
const clips={
 intro:{fps:12,frames:9},'taunt-up':{fps:8,frames:7},'taunt-side':{fps:8,frames:7},'taunt-down':{fps:8,frames:7},
 crouch:{fps:5,frames:3},crawl:{fps:8,frames:4},turnaround:{fps:20,frames:3},skid:{fps:18,frames:4},
 downed:{fps:4,frames:3},getup:{fps:12,frames:5},'getup-attack':{fps:18,frames:6},'getup-roll':{fps:17,frames:6},
 'spot-dodge':{fps:16,frames:4},roll:{fps:17,frames:6},'air-dodge':{fps:18,frames:6},'ledge-attack':{fps:20,frames:7},
 grabbing:{fps:9,frames:4},grabbed:{fps:4,frames:3},pummel:{fps:18,frames:4},throw:{fps:20,frames:8},'final-smash':{fps:14,frames:12},
 idle:{fps:5,frames:4},walk:{fps:8,frames:4},run:{fps:12,frames:6},dash:{fps:15,frames:4},
 jump:{fps:8,frames:3},doubleJump:{fps:14,frames:4},fall:{fps:5,frames:2},land:{fps:14,frames:3},respawn:{fps:12,frames:5},
 jab:{fps:21,frames:4},jab2:{fps:20,frames:5},jab3:{fps:18,frames:6},rapid:{fps:18,frames:8},'dash-attack':{fps:18,frames:7},strong:{fps:19,frames:5},smash:{fps:18,frames:7},
 'special-neutral':{fps:12,frames:7},'special-side':{fps:15,frames:9},'special-up':{fps:15,frames:9},'special-down':{fps:12,frames:7},
 'strong-up':{fps:19,frames:5},'strong-down':{fps:19,frames:5},air:{fps:19,frames:5},'air-back':{fps:19,frames:5},'air-up':{fps:19,frames:5},'air-down':{fps:19,frames:5},'smash-up':{fps:18,frames:7},'smash-down':{fps:18,frames:7},
 guard:{fps:7,frames:3},dodge:{fps:16,frames:4},
 hurt:{fps:9,frames:6},launch:{fps:10,frames:6},ledge:{fps:5,frames:2},victory:{fps:7,frames:5},ko:{fps:10,frames:9}
};
const individualAttackClips={
 jab:[21,4],jab2:[20,5],jab3:[18,6],rapid:[18,8],dash:[18,7],
 ftilt:[19,5],utilt:[19,5],dtilt:[19,5],fsmash:[18,7],usmash:[18,7],dsmash:[18,7],
 nair:[19,5],fair:[19,5],bair:[19,5],uair:[19,5],dair:[19,5]
};
for(const [move,[fps,frames]] of Object.entries(individualAttackClips))clips['attack-'+move]={fps,frames};
const looping=new Set(['idle','walk','run','dash','jump','fall','guard','ledge','grabbing','grabbed','crouch','crawl']);
export function animationFrame(f,state,elapsed){
 const baseClip=clips[state]||clips.idle;
 const tempo=movesetFor(f.id).presentation.animation;
 const rate=state==='idle'?tempo.idle:
  state==='walk'?tempo.walk:
  state==='run'||state==='dash'?tempo.run:
  state.startsWith('special-')?tempo.special:
  state==='spot-dodge'||state==='roll'||state==='air-dodge'?tempo.dodge:
  state==='hurt'||state==='launch'||state==='ko'?tempo.hit:
  state.startsWith('taunt-')?tempo.taunt:
  state==='victory'||state==='intro'||state==='final-smash'?tempo.victory:
  state==='guard'||state==='ledge'?tempo.idle:tempo.attack;
 const clip={...baseClip,fps:baseClip.fps*rate};
 let clock=f.animClock??elapsed;
 const timed=(elapsedTime,duration)=>Math.max(0,elapsedTime||0)/Math.max(.001,duration||.3)*clip.frames/clip.fps;
 if(state.startsWith('attack-')||state.startsWith('jab')||state==='rapid'||state==='dash-attack'||state==='ledge-attack'||state.startsWith('strong')||state.startsWith('smash')||state.startsWith('air')){
  clock=timed(f.attack?.age,f.attack?.maxLife||f.attack?.life||.3);
 }
 if(state.startsWith('special-'))clock=timed(f.specialClock,f.specialDuration||.58);
 if(state==='land')clock=timed(f.landClock,.18);
 if(state==='hurt'||state==='launch')clock=timed(f.hitClock,f.hitDuration||.45);
 if(state==='respawn')clock=timed(f.spawnClock,.48);
 if(state==='spot-dodge'||state==='roll'||state==='air-dodge')clock=timed(f.dodgeClock,f.dodgeType==='roll' ? .36 : f.dodgeType==='air' ? .31 : .24);
 if(state==='skid')clock=timed(f.skidClock,.16);
 if(state==='turnaround')clock=timed(f.turnClock,.12);
 if(state==='ko')clock=timed(f.koClock,.9);
 if(state==='intro')clock=timed(f.introClock,.68);
 if(state.startsWith('taunt-'))clock=timed(f.tauntClock,.9);
 if(state==='final-smash')clock=timed(f.finalSmashClock,f.finalSmashDuration||1.08);
 if(state==='throw')clock=timed(f.throwClock,f.throwDuration||.32);
 if(state==='pummel')clock=timed(f.pummelClock,f.pummelDuration||.22);
 if(state==='downed')clock=timed(f.downedClock,f.downedDuration||.42);
 if(state.startsWith('getup'))clock=timed(f.getupClock,f.getupDuration||.42);
 if(state==='victory')clock=f.victoryClock??clock;
 if(state==='grabbing'||state==='grabbed')clock=f.grabClock??clock;
 const raw=Math.max(0,clock)*clip.fps;
 const frame=looping.has(state)?Math.floor(raw)%clip.frames:Math.min(clip.frames-1,Math.floor(raw));
 const phase=looping.has(state)?raw%clip.frames:Math.min(raw,clip.frames-1);
 return {state,frame,phase,frames:clip.frames,complete:!looping.has(state)&&frame===clip.frames-1};
}
export const ANIMATION_CLIPS=clips;
