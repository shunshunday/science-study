export function animationState(f){
 if(!f.alive)return f.koTimer>0?'ko':'hidden';
 if(f.ledge>0)return 'ledge';
 if(f.dodge>0)return 'dodge';
 if(f.stun>0)return 'hurt';
 if(f.shield>0)return 'guard';
 if(f.specialTimer>0)return 'special';
 if(f.attack){
  if(f.attack.kind==='smash')return 'smash';
  if(f.attack.kind==='tilt'||f.attack.kind==='air')return 'strong';
  return 'jab';
 }
 if(!f.grounded)return f.vy< -80?'jump':'fall';
 if(f.landTimer>0)return 'land';
 if(Math.abs(f.vx)>390)return 'dash';
 if(Math.abs(f.vx)>190)return 'run';
 if(Math.abs(f.vx)>48)return 'walk';
 return 'idle';
}
const clips={
 idle:{fps:5,frames:4},walk:{fps:8,frames:4},run:{fps:12,frames:6},dash:{fps:15,frames:4},
 jump:{fps:8,frames:3},fall:{fps:5,frames:2},land:{fps:14,frames:3},
 jab:{fps:24,frames:4},strong:{fps:18,frames:5},smash:{fps:12,frames:6},
 special:{fps:12,frames:6},guard:{fps:7,frames:3},dodge:{fps:16,frames:4},
 hurt:{fps:9,frames:3},ledge:{fps:5,frames:2},ko:{fps:10,frames:6}
};
export function animationFrame(f,state,elapsed){
 const clip=clips[state]||clips.idle;
 let clock=f.animClock??elapsed;
 if(state==='jab'||state==='strong'||state==='smash')clock=f.attack?.age??clock;
 if(state==='special')clock=f.specialClock??clock;
 if(state==='land')clock=f.landClock??clock;
 if(state==='ko')clock=f.koClock??clock;
 return {state,frame:Math.min(clip.frames-1,Math.floor(Math.max(0,clock)*clip.fps)%clip.frames),phase:(Math.max(0,clock)*clip.fps)%clip.frames,frames:clip.frames};
}
export const ANIMATION_CLIPS=clips;
