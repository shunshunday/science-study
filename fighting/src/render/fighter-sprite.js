import {FIGHTERS,fighter} from '../catalog/fighters.js';
import {visual} from './fighter-visuals.js';
import {animationState,animationFrame,ANIMATION_CLIPS} from './fighter-animation.js';
import {movesetFor,finalSmashSpec} from '../catalog/fighter-movesets.js';
import {drawPixelMoveEffect,drawPixelWeaponTrail} from './pixel-effects.js';
import {HAND_DRAWN_PIXEL_CEL_COUNT,HAND_DRAWN_PIXEL_CELS_PER_FIGHTER,HAND_DRAWN_PIXEL_CEL_COVERAGE} from './hand-drawn-pixel-cels.js';
import {drawHandDrawnSpriteSheetCel,HAND_DRAWN_SPRITE_SHEETS} from './hand-drawn-sprite-sheets.js';
import {HAND_DRAWN_CEL_ASSETS} from './hand-drawn-cel-assets.js';

const FINAL_SMASH_RENDER_DATA=Object.freeze(Object.fromEntries(FIGHTERS.map(def=>[def.id,finalSmashSpec(def.id)])));
const W=72,H=92,PIXEL_SCALE=1,INK='#182235',WHITE='#f7f5e9';
// Match the native 72×92 drawing buffer exactly: atlas baking must not downsample character pixels.
export const SPRITE_FRAME_WIDTH=W,SPRITE_FRAME_HEIGHT=H;
export const SPRITE_FRAMES_PER_STATE=32;
// The legacy 'dodge' alias is not emitted by animationState; its live equivalents are spot-dodge, roll and air-dodge.
export const SPRITE_FRAME_STATES=Object.freeze(Object.keys(ANIMATION_CLIPS).filter(state=>state!=='dodge'));
export const SPRITE_FRAMES_PER_FIGHTER=SPRITE_FRAME_STATES.length*SPRITE_FRAMES_PER_STATE;
const SPRITE_ATLAS_COLUMNS=32;
const SPRITE_ATLAS_ROWS=Math.ceil(SPRITE_FRAMES_PER_FIGHTER/SPRITE_ATLAS_COLUMNS);
const SPRITE_ATLAS_BATCH_SIZE=8;
const SPRITE_STATE_INDEX=new Map(SPRITE_FRAME_STATES.map((state,index)=>[state,index]));
export function spriteFrameCountForFighter(id){
 return FIGHTERS.some(def=>def.id===id)?SPRITE_FRAMES_PER_FIGHTER:0;
}
function snapSpritePixelGrid(ctx){
 const image=ctx.getImageData(0,0,W,H),pixels=image.data;
 for(let i=0;i<pixels.length;i+=4){
  if(pixels[i+3]<112){pixels[i]=0;pixels[i+1]=0;pixels[i+2]=0;pixels[i+3]=0;continue;}
  pixels[i+3]=255;
  pixels[i]=Math.round(pixels[i]/8)*8;
  pixels[i+1]=Math.round(pixels[i+1]/8)*8;
  pixels[i+2]=Math.round(pixels[i+2]/8)*8;
 }
 ctx.putImageData(image,0,0);
}
function spriteStateTempo(id,state){
 const tempo=movesetFor(id).presentation.animation;
 return state==='idle'?tempo.idle:
  state==='walk'?tempo.walk:
  state==='run'||state==='dash'?tempo.run:
  state.startsWith('special-')?tempo.special:
  state==='spot-dodge'||state==='roll'||state==='air-dodge'?tempo.dodge:
  state==='hurt'||state==='launch'||state==='ko'?tempo.hit:
  state.startsWith('taunt-')?tempo.taunt:
  state==='victory'||state==='intro'||state==='final-smash'?tempo.victory:
  state==='guard'||state==='ledge'?tempo.idle:tempo.attack;
}
export function spriteFrameActor(source,state,sampleIndex){
 const clip=ANIMATION_CLIPS[state]||ANIMATION_CLIPS.idle;
 const sampleRatio=sampleIndex/(SPRITE_FRAMES_PER_STATE-1);
 const phase=sampleRatio*Math.max(0,clip.frames-1);
 const duration=1;
 const f={
  ...source,alive:true,koTimer:0,koClock:0,finalSmashTimer:0,finalSmashClock:0,finalSmashDuration:FINAL_SMASH_RENDER_DATA[source.id]?.duration||1.08,finalSmashEffect:FINAL_SMASH_RENDER_DATA[source.id]?.effect,finalSmashEffectFamily:FINAL_SMASH_RENDER_DATA[source.id]?.effectFamily,finalSmashPattern:FINAL_SMASH_RENDER_DATA[source.id]?.pattern,
  downed:false,downedTimer:0,downedClock:0,downedDuration:.42,getupTimer:0,getupClock:0,getupDuration:.42,getupType:'stand',
  pummelTimer:0,pummelClock:0,pummelDuration:.22,throwTimer:0,throwClock:0,throwDuration:.32,
  grabbing:-1,grabbedBy:-1,grabbedTimer:0,grabClock:0,tauntTimer:0,tauntClock:0,tauntIndex:1,
  ledge:0,dodge:0,dodgeClock:0,dodgeType:'spot',skidTimer:0,skidClock:0,turnTimer:0,turnClock:0,
  crawling:false,crouching:false,spawnTimer:0,spawnClock:0,introTimer:0,introClock:0,victory:false,
  stun:0,hitClock:0,hitDuration:.45,shield:0,specialTimer:0,specialClock:0,specialDuration:duration,
  specialDirection:'neutral',attack:null,attackCd:0,landTimer:0,landClock:0,animClock:0,
  grounded:true,jumps:0,vx:0,vy:0,grabAttempt:0
 };
 const directionalAttack=(kind,dir='side')=>{
  f.attack={kind,moveKey:state,dir,life:duration,maxLife:duration,age:0,windup:0,active:duration,recovery:0,hit:new Set(),hitAt:new Map()};
  f.attack.age=sampleRatio*duration;
 };
 if(state==='walk')f.vx=120;
 else if(state==='run')f.vx=260;
 else if(state==='dash')f.vx=510;
 else if(state==='jump'){f.grounded=false;f.jumps=1;f.vy=-360;}
 else if(state==='doubleJump'){f.grounded=false;f.jumps=2;f.vy=-320;}
 else if(state==='fall'){f.grounded=false;f.vy=320;}
 else if(state==='land'){f.landTimer=.18;f.landClock=sampleRatio*.18;}
 else if(state==='respawn'){f.spawnTimer=.48;f.spawnClock=sampleRatio*.48;}
 else if(state==='intro'){f.introTimer=.68;f.introClock=sampleRatio*.68;}
 else if(state.startsWith('taunt-')){f.tauntTimer=.9;f.tauntClock=sampleRatio*.9;f.tauntIndex=state==='taunt-up'?0:state==='taunt-down'?2:1;}
 else if(state==='crouch')f.crouching=true;
 else if(state==='crawl'){f.crouching=true;f.crawling=true;f.vx=40;}
 else if(state==='turnaround'){f.turnTimer=.12;f.turnClock=sampleRatio*.12;}
 else if(state==='skid'){f.skidTimer=.16;f.skidClock=sampleRatio*.16;}
 else if(state==='spot-dodge'){f.dodge=.24;f.dodgeType='spot';f.dodgeClock=sampleRatio*.24;}
 else if(state==='roll'){f.dodge=.36;f.dodgeType='roll';f.dodgeClock=sampleRatio*.36;f.vx=160;}
 else if(state==='air-dodge'){f.dodge=.31;f.dodgeType='air';f.dodgeClock=sampleRatio*.31;f.grounded=false;}
 else if(state==='guard')f.shield=.2;
 else if(state==='hurt'||state==='launch'){f.stun=.45;f.hitDuration=.45;f.hitClock=sampleRatio*.45;if(state==='launch'){f.vx=460;f.vy=-280;}}
 else if(state==='ledge')f.ledge=.5;
 else if(state==='victory'){f.victory=true;f.victoryClock=0;}
 else if(state==='ko'){f.alive=false;f.koTimer=.9;f.koClock=sampleRatio*.9;}
 else if(state==='downed'){f.downed=true;f.downedTimer=.42;f.downedClock=sampleRatio*.42;}
 else if(state==='getup'||state==='getup-attack'||state==='getup-roll'){
  f.getupTimer=.42;f.getupClock=sampleRatio*.42;f.getupType=state==='getup-attack'?'attack':state==='getup-roll'?'roll':'stand';
 }
 else if(state==='grabbing'){f.grabbing=1;f.grabClock=0;}
 else if(state==='grabbed'){f.grabbedBy=1;f.grabClock=0;}
 else if(state==='pummel'){f.grabbing=1;f.pummelTimer=.22;f.pummelClock=sampleRatio*.22;}
 else if(state==='throw'){f.throwTimer=.32;f.throwClock=sampleRatio*.32;}
 else if(state==='final-smash'){f.finalSmashTimer=1.08;f.finalSmashClock=sampleRatio*1.08;}
 else if(state.startsWith('special-')){
  f.specialTimer=duration;f.specialClock=sampleRatio*duration;
  f.specialDuration=duration;f.specialDirection=state.slice('special-'.length);
 }
 else if(state.startsWith('attack-')||state==='jab'||state==='jab2'||state==='jab3'||state==='rapid'||state==='dash-attack'||state==='strong'||state==='strong-up'||state==='strong-down'||state.startsWith('smash')||state.startsWith('air')||state==='ledge-attack'){
  const moveKey=state.startsWith('attack-')?state.slice(7):state;
  const kind=moveKey==='dash'||moveKey==='dash-attack'?'dash':['fsmash','usmash','dsmash'].includes(moveKey)||moveKey.startsWith('smash')?'smash':['nair','fair','bair','uair','dair'].includes(moveKey)||moveKey.startsWith('air')?'air':['ftilt','utilt','dtilt'].includes(moveKey)||moveKey.startsWith('strong')?'tilt':moveKey==='rapid'?'rapid':moveKey.startsWith('jab')?moveKey:'jab';
  const dir=['usmash','utilt','uair','air-up','strong-up','smash-up'].includes(moveKey)?'up':['dsmash','dtilt','dair','air-down','strong-down','smash-down'].includes(moveKey)?'down':['bair','air-back'].includes(moveKey)?'back':moveKey==='nair'||moveKey==='air'?'neutral':'side';
  directionalAttack(kind,dir);
  if(state.startsWith('attack-'))f.attack.moveKey=moveKey;
  if(state==='ledge-attack')f.attack.ledge=true;
  if(kind==='air'){f.grounded=false;f.vy=-60;}
 }
 const rate=spriteStateTempo(f.id,state);
 const fps=clip.fps*rate;
 const timedStates=new Set(['land','respawn','intro','turnaround','skid','spot-dodge','roll','air-dodge','hurt','launch','ko','downed','getup','getup-attack','getup-roll','taunt-up','taunt-side','taunt-down','pummel','throw','final-smash','special-neutral','special-side','special-up','special-down']);
 if(f.attack&&(state.startsWith('jab')||state==='rapid'||state==='dash-attack'||state==='ledge-attack'||state.startsWith('strong')||state.startsWith('smash')||(state.startsWith('air')&&state!=='air-dodge'))){
  f.attack.age=sampleRatio*duration;
 }else if(!timedStates.has(state)){
  f.animClock=phase/Math.max(1,fps);
  if(state==='victory')f.victoryClock=f.animClock;
  if(state==='grabbing'||state==='grabbed')f.grabClock=f.animClock;
 }
 return f;
}

const rounded=(c,x,y,w,h,r,fill,stroke=INK,lw=2)=>{
 c.beginPath();c.roundRect(x,y,w,h,r);if(fill){c.fillStyle=fill;c.fill();}if(stroke){c.lineWidth=lw;c.strokeStyle=stroke;c.stroke();}
};
const poly=(c,pts,fill,stroke=INK,lw=2)=>{
 c.beginPath();c.moveTo(pts[0][0],pts[0][1]);for(let i=1;i<pts.length;i++)c.lineTo(pts[i][0],pts[i][1]);c.closePath();
 if(fill){c.fillStyle=fill;c.fill();}if(stroke){c.lineWidth=lw;c.strokeStyle=stroke;c.stroke();}
};
const ellipse=(c,x,y,rx,ry,fill,stroke=INK,lw=2)=>{
 c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);if(fill){c.fillStyle=fill;c.fill();}if(stroke){c.lineWidth=lw;c.strokeStyle=stroke;c.stroke();}
};
const line=(c,pts,color,width=3)=>{
 c.beginPath();c.moveTo(pts[0][0],pts[0][1]);for(let i=1;i<pts.length;i++)c.lineTo(pts[i][0],pts[i][1]);c.strokeStyle=INK;c.lineWidth=width+2;c.lineCap='square';c.lineJoin='round';c.stroke();c.strokeStyle=color;c.lineWidth=width;c.stroke();
};
function limb(c,x,y,len,width,angle,color,hand=true){
 c.save();c.translate(x,y);c.rotate(angle);
 rounded(c,0,-width/2,len,width,Math.max(2,width/3),color,INK,2);
 rounded(c,len-5,-width/2-1,9,width+2,3,'#f1e8da',INK,2);
 if(hand){ellipse(c,len+2,0,5,5,'#f3d8be',INK,1.5);}
 c.restore();
}
function limbBack(c,x,y,len,width,angle,color){
 c.save();c.translate(x,y);c.rotate(angle);rounded(c,0,-width/2,len,width,3,color,INK,2);c.restore();
}
function drawBack(c,v,state,pose,motion){
 if(v.id==='ice-climbers'&&(v.formId||'base')==='base'){
  // Nana is a second, pink-parka silhouette, offset left and behind Popo.
  c.save();c.translate(-4,-2);c.globalAlpha=.98;
  ellipse(c,13,22,10,10,'#e7c9d9',INK,1.4);
  poly(c,[[4,20],[5,9],[13,5],[22,9],[24,20],[18,16],[10,17]],'#f3edf0',INK,1.2);
  rounded(c,4,29,20,25,5,'#cc6a9a',INK,1.5);
  rounded(c,3,30,22,6,3,'#f2e9e8',INK,1);
  poly(c,[[7,35],[14,40],[21,35],[20,50],[6,50]],'#d99cbd',INK,1);
  line(c,[[14,40],[14,52]],'#f3dce9',1.4);
  rounded(c,5,44,6,8,2,'#e9b8d1',INK,1);rounded(c,17,44,6,8,2,'#e9b8d1',INK,1);
  ellipse(c,10,22,1.35,1.9,INK,null);ellipse(c,16,22,1.35,1.9,INK,null);
  line(c,[[11,27],[14,28],[17,27]],'#8d526e',1);
  rounded(c,6,52,7,12,2,'#a66f96',INK,1);rounded(c,15,52,7,12,2,'#a66f96',INK,1);
  rounded(c,4,62,10,5,2,'#b4a9b6',INK,1);rounded(c,15,62,10,5,2,'#b4a9b6',INK,1);
  line(c,[[5,38],[1,47],[7,50]],'#f0dce6',3);ellipse(c,3,49,3,3,'#f3e9e5',INK,.8);
  c.restore();
 }
 if(v.id==='duck-hunt'){
  // A separate duck rides behind the dog instead of collapsing the duo into one head.
  const flap=Math.sin(pose*1.5)*2.2;
  ellipse(c,55,17,7,6,'#b98751',INK,1.1);
  ellipse(c,60,15,4,4,'#d9b26d',INK,.8);
  poly(c,[[62,17],[71,18],[63,21]],'#e6b748',INK,.8);
  ellipse(c,60,14,1,1.5,INK,null);
  poly(c,[[50,21],[44,17-flap],[47,26],[56,24]],'#9b6e42',INK,1);
  line(c,[[54,22],[57,20-flap]],'#e8c57b',1.2);
 }
 if(v.id==='olimar'){
  // Three tiny Pikmin follow at different heights and keep their own head colours.
  const pikmin=[['#d94c49',8,58],['#4b91c7',17,64],['#e1c44e',26,59]];
  for(let i=0;i<pikmin.length;i++){
   const [color,x,y]=pikmin[i],bob=Math.sin(pose*1.2+i*1.7)*1.5;
   line(c,[[x+3,y-7+bob],[x+3,y-12+bob]],'#6ca85a',1.2);
   ellipse(c,x+3,y-14+bob,2.3,3,color,INK,.7);
   poly(c,[[x+3,y-16+bob],[x+6,y-22+bob],[x+5,y-15+bob]],'#6da65a',INK,.6);
   rounded(c,x,y-10+bob,6,9,2,color,INK,.8);
   line(c,[[x+1,y-3+bob],[x,y+1+bob]],'#4e596b',1);
   line(c,[[x+5,y-3+bob],[x+6,y+1+bob]],'#4e596b',1);
   ellipse(c,x+1,y-11+bob,.7,1,INK,null);ellipse(c,x+4,y-11+bob,.7,1,INK,null);
  }
 }
 if(v.tail||v.prop.includes('tail')){
  const tailWag=state==='idle'?Math.sin(pose*1.25)*3:state==='walk'||state==='run'?Math.sin(pose*Math.PI/3)*5:state.startsWith('special-')?-4:state.startsWith('attack-')?Math.sin(pose*.8)*2:0;
  if(v.id==='mewtwo'){
   c.beginPath();c.moveTo(41,61);c.bezierCurveTo(59,70,66,58,59,48);c.bezierCurveTo(53,39,46,43,49,34);c.bezierCurveTo(51,28,60,29,63,24);
   c.strokeStyle=INK;c.lineWidth=7;c.lineCap='round';c.stroke();c.strokeStyle='#9b82c9';c.lineWidth=4.5;c.stroke();
   ellipse(c,63,23,3.5,4,'#bca5df',INK,1);
  }else if(v.id==='tails'){
   poly(c,[[40,59],[51,55+tailWag],[63,47+tailWag],[68,50+tailWag],[61,61+tailWag],[50,66]],'#e99c45',INK,1.4);
   poly(c,[[39,62],[52,63-tailWag],[65,65-tailWag],[68,70-tailWag],[58,72-tailWag],[47,68]],'#e99c45',INK,1.4);
   poly(c,[[62,48+tailWag],[68,50+tailWag],[61,57+tailWag]],'#f3ead7',null);
   poly(c,[[63,66-tailWag],[68,70-tailWag],[59,70-tailWag]],'#f3ead7',null);
  }else if(v.id==='bowser'){
   poly(c,[[39,56],[50,57+tailWag],[63,64+tailWag],[67,70+tailWag],[58,72+tailWag],[47,66]],'#8eaa4e',INK,1.5);
   for(let i=0;i<3;i++)poly(c,[[48+i*6,60+tailWag],[51+i*6,52+tailWag],[55+i*6,62+tailWag]],'#e6dfc7',INK,1);
  }else if(v.id==='snivy'){
   poly(c,[[40,59],[51,55+tailWag],[63,48+tailWag],[68,43+tailWag],[64,58+tailWag],[53,68+tailWag]],'#6caf67',INK,1.4);
   poly(c,[[56,58+tailWag],[64,42+tailWag],[68,45+tailWag],[65,60+tailWag]],'#a9d77a',INK,1);
   line(c,[[44,62],[61,52+tailWag]],'#d8e99a',1.4);
  }else if(v.id==='lucario'){
   poly(c,[[39,57],[50,57+tailWag],[62,63+tailWag],[66,67+tailWag],[55,68+tailWag],[44,64]],'#314e88',INK,1.4);
   line(c,[[46,61],[60,64+tailWag]],'#8ca8d3',1.2);
  }else if(v.id==='yoshi'||v.id==='agumon'){
   const base=v.id==='yoshi'?'#5cae59':'#dc873d';
   poly(c,[[39,57],[49,58+tailWag],[60,64+tailWag],[63,70+tailWag],[53,70+tailWag],[43,65]],base,INK,1.3);
   if(v.id==='yoshi')poly(c,[[47,59+tailWag],[53,53+tailWag],[56,62+tailWag]],'#d94d4d',INK,1);
   else line(c,[[49,62+tailWag],[58,66+tailWag]],'#f7c06e',2);
  }else if(v.id==='sonic'||v.id==='shadow'){
   const spike=v.id==='shadow'?'#2b3140':'#287db2';
   poly(c,[[39,56],[51,56+tailWag],[63,61+tailWag],[58,65+tailWag],[49,63],[42,65]],spike,INK,1.3);
   poly(c,[[47,57+tailWag],[55,51+tailWag],[55,60+tailWag]],v.accent,INK,1);
  }else{
   let pts=[[40,58],[52,62],[59,69],[54,74],[47,69],[39,68]];
   if(v.species==='mouse')pts=[[40,56],[52,55],[60,47],[65,50],[56,60],[43,64]];
   if(v.species==='hedgehog')pts=[[38,56],[55,53],[64,59],[58,63],[45,64]];
   poly(c,pts.map(([x,y])=>[x,y+tailWag]),v.accent);
  }
  if(v.prop.includes('bolt'))poly(c,[[57,49],[64,43],[61,51],[68,54],[59,58]],'#f5d74e');
 }
 if(v.wings||v.prop==='bird-wing'||v.prop==='bat-wings'||v.species==='bird'||v.species==='bat-creature'||v.species==='dragon'){
  const spread=motion?.wing??(state==='jump'||state==='doubleJump'||state==='fall'||state.startsWith('special-')?10:0);
  const flap=(state==='idle'||state==='walk'||state==='run')?Math.sin(pose*1.2)*4:spread;
  if(v.id==='ridley'){
   poly(c,[[23,43],[12,22-flap],[2,17-flap],[7,39-flap*.3],[2,55+flap*.4],[13,65+flap*.3],[24,58]],'#805273',INK,1.5);
   poly(c,[[49,43],[60,22-flap],[70,17-flap],[65,39-flap*.3],[70,55+flap*.4],[59,65+flap*.3],[48,58]],'#805273',INK,1.5);
   for(let k=0;k<4;k++){line(c,[[22,44],[8+k*2,25+k*7-flap*.4]],'#c8a8c4',1.4);line(c,[[50,44],[64-k*2,25+k*7-flap*.4]],'#c8a8c4',1.4);}
   line(c,[[9,39],[14,56],[23,59]],'#d8c1d5',1.2);line(c,[[63,39],[58,56],[49,59]],'#d8c1d5',1.2);
  }else if(v.id==='meta-knight'){
   poly(c,[[24,43],[14,29-flap],[4,24-flap],[8,43],[2,52+flap*.25],[9,62+flap*.35],[17,57],[24,63]],'#39456f',INK,1.5);
   poly(c,[[48,43],[58,29-flap],[68,24-flap],[64,43],[70,52+flap*.25],[63,62+flap*.35],[55,57],[48,63]],'#39456f',INK,1.5);
   for(let k=0;k<4;k++){line(c,[[23,45],[7+k*3,31+k*6-flap*.3]],'#8795c3',1.3);line(c,[[49,45],[65-k*3,31+k*6-flap*.3]],'#8795c3',1.3);}
   line(c,[[18,58],[23,62]],'#d8bd72',1.5);line(c,[[54,62],[59,58]],'#d8bd72',1.5);
  }else if(v.id==='patamon'){
   poly(c,[[24,43],[14,30-flap],[4,19-flap],[6,42],[3,55+flap*.3],[17,61+flap*.35],[25,56]],'#e7a04a',INK,1.4);
   poly(c,[[48,43],[58,30-flap],[68,19-flap],[66,42],[69,55+flap*.3],[55,61+flap*.35],[47,56]],'#e7a04a',INK,1.4);
   line(c,[[19,43],[8,31-flap]],'#f3d39c',2);line(c,[[53,43],[64,31-flap]],'#f3d39c',2);
   for(let k=0;k<3;k++){line(c,[[14+k*3,49],[10+k*3,57+flap*.2]],'#f7d7a2',1);line(c,[[58-k*3,49],[62-k*3,57+flap*.2]],'#f7d7a2',1);}
  }else if(v.id==='banjo-kazooie'||v.prop==='bird-wing'){
   poly(c,[[42,41],[49,28-flap],[58,22-flap],[60,35-flap],[68,39],[59,47],[51,54]],'#c94b45',INK,1.4);
   poly(c,[[48,42],[57,33-flap],[66,32-flap],[61,44],[54,51]],'#e9b34e',INK,1);
   for(let k=0;k<4;k++)line(c,[[48+k*2,44],[57+k*2,31+k*3-flap]],'#f1c96e',1.1);
  }else if(v.id==='balloon-fighter'){
   const bob=Math.sin(pose*1.4)*2;
   line(c,[[23,41],[18,26-bob],[18,17-bob]],'#d6dce3',1.2);line(c,[[49,41],[55,26+bob],[55,17+bob]],'#d6dce3',1.2);
   ellipse(c,18,14-bob,8,10,'#d94b4b',INK,1);ellipse(c,55,14+bob,8,10,'#4c8cc4',INK,1);
   ellipse(c,15,10-bob,2,2,'#f4a7a1',null);ellipse(c,52,10+bob,2,2,'#a9d9ed',null);
  }else if(v.species==='bird'){
   poly(c,[[22,42],[6,30-flap],[4,43-flap*.2],[9,57+flap*.3],[23,59]],v.light,INK,1.2);
   poly(c,[[49,42],[66,30-flap],[68,43-flap*.2],[63,57+flap*.3],[49,59]],v.color,INK,1.2);
   for(let k=0;k<3;k++){line(c,[[21,45+k*3],[8+k*2,34+k*6-flap*.25]],v.accent,1.1);line(c,[[50,45+k*3],[64-k*2,34+k*6-flap*.25]],v.accent,1.1);}
  }else{
   poly(c,[[22,42],[5,33-flap],[10,49-flap*.25],[3,59+flap*.4],[23,58]],v.light,INK,1.2);
   poly(c,[[49,42],[66,33-flap],[62,50-flap*.25],[69,59+flap*.4],[49,58]],v.color,INK,1.2);
   line(c,[[22,43],[10,53],[22,55]],v.accent,2);line(c,[[49,43],[62,53],[50,55]],v.accent,2);
  }
 }
 if(v.prop==='cape'||v.prop==='red-scarf'||v.mark==='cape'||v.mark==='red-scarf'){
  const scarf=v.prop==='red-scarf'||v.mark==='red-scarf';
  poly(c,[[23,34],[11,42],[15,72],[34,59],[47,72],[53,40],[43,34]],scarf?'#d94e52':v.accent);
  line(c,[[22,39],[34,50],[46,39]],scarf?'#f2c7a8':v.light,2);
 }
 if(v.mark==='red-shell'){
  ellipse(c,17,49,10,16,'#d94e4b',INK,2);
  for(let i=0;i<3;i++)line(c,[[11+i*5,38],[15+i*5,59]],'#f4dc9a',1.3);
 }
 if(v.mark==='bone-wings'){
  for(let side of [-1,1])for(let i=0;i<3;i++){
   const x=36+side*(13+i*5),y=39+i*5;
   line(c,[[36,45],[x,y]],'#e9e3d4',2);
   ellipse(c,x,y,2,3,'#e9e3d4',null);
  }
 }
 if(v.mark==='green-back-scales'){
  for(let i=0;i<4;i++)poly(c,[[28+i*5,43],[31+i*5,33],[35+i*5,44]],'#54a95d');
 }
}
function drawLegs(c,v,pose,phase,motion,rig={}){
 const spread=rig.legSpread||1;
 const x1=(['puff','orb','block','blob','star'].includes(v.species)?22:25)/spread;
 const x2=72-x1;
 const base=v.species==='blob'||v.species==='limbless'?0:Math.PI/2;
 const backOffset=motion?.legs?.[0]??0,frontOffset=motion?.legs?.[1]??0;
 const len=(v.species==='tiny-space'||v.species==='puff'||v.species==='orb'?11:16)*(rig.legLength||1);
 const width=(v.species==='heavy-human'||v.species==='ape'||v.species==='turtle'?11:8)*(rig.legWidth||1);
 const col=v.species==='robot'||v.species==='armor'||v.species==='toy-robot'?'#45536a':v.species==='puff'?'#cf4e68':v.accent;
 const drawLeg=(x,offset,front)=>{
  const angle=base+offset;
  limbBack(c,x,66,len,width,angle,front?v.color:v.shade);
  const fx=x+Math.cos(angle)*len,fy=66+Math.sin(angle)*len;
  if(v.species==='puff'||v.species==='orb'||v.species==='blob'){
   ellipse(c,fx+2,fy,8,4,v.id==='jigglypuff'?'#d9567e':v.accent);
  }else if(v.species==='robot'||v.species==='armor'||v.species==='toy-robot'){
   rounded(c,fx-3,fy-2,12,7,2,'#7d8b9e');
   c.fillStyle='#c6d6df';c.fillRect(fx,fy-1,5,2);
  }else if(v.id==='bowser'||v.id==='ridley'||v.id==='agumon'){
   const claw=v.id==='bowser'?'#d4c1a1':v.id==='ridley'?'#b9a6bb':'#dc934f';
   poly(c,[[fx-3,fy-2],[fx+4,fy-4],[fx+9,fy],[fx+7,fy+4],[fx-1,fy+3]],claw,INK,1);
   for(let k=0;k<3;k++)poly(c,[[fx+2+k*2,fy+1],[fx+5+k*2,fy+1],[fx+7+k*2,fy+5]],'#eee4d2',INK,.7);
  }else if(['ryu','evil-ryu'].includes(v.id)){
   ellipse(c,fx+3,fy+1,7,3.3,'#e9bd9e',INK,1);
   for(let k=0;k<3;k++)ellipse(c,fx+7+k*1.7,fy+1.5,1.1,.8,'#f2d1b3',null);
  }else if(v.id==='chun-li'){
   rounded(c,fx-3,fy-3,14,8,2,'#eee8df',INK,1.3);
   c.fillStyle='#d8dce7';c.fillRect(fx-1,fy-1,8,2);
  }else if(v.id==='pikachu'||v.id==='pichu'){
   ellipse(c,fx+3,fy,7,3.2,'#ad7a4c',INK,.8);
   for(let k=0;k<3;k++)ellipse(c,fx+6+k*2,fy+1,1,1,'#e4c38b',null);
  }else if(v.id==='mewtwo'){
   ellipse(c,fx+3,fy,7,3.2,'#a78cc7',INK,.9);
   for(let k=0;k<3;k++)line(c,[[fx+5+k*2,fy],[fx+6+k*2,fy+3]],'#e1d0f2',.8);
  }else if(v.id==='lucario'){
   poly(c,[[fx-3,fy],[fx+2,fy-4],[fx+9,fy-1],[fx+7,fy+4],[fx,fy+3]],'#314b79',INK,1);
   for(let k=0;k<3;k++)ellipse(c,fx+5+k*2,fy+1,1,1,'#d7e6f0',null);
  }else if(v.id==='donkey-kong'){
   rounded(c,fx-3,fy-2,13,7,3,'#6c4936',INK,1);
   c.fillStyle='#b58b5f';c.fillRect(fx,fy-1,6,1);
  }else{
   let boot=v.mark==='red-shoes'?'#d64c46':v.mark==='white-boots'?'#e8e8e0':v.gear==='boxing-kit'?'#f0d35e':v.shade;
   if(v.id==='yoshi'||v.id==='crash')boot='#df643f';
   if(v.id==='sonic'||v.id==='shadow')boot='#d64b45';
   if(v.id==='meta-knight')boot='#5d6380';
   if(v.id==='ice-climbers')boot='#b7cbdc';
   rounded(c,fx-3,fy-3,13,7,2,boot,INK,1.5);
   c.fillStyle=v.light;c.fillRect(fx,fy-2,5,1);
  }
 };
 drawLeg(x1,backOffset,false);drawLeg(x2,frontOffset,true);
}
function drawBody(c,v,pose,phase){
 const bulky=['heavy-human','ape','turtle','armor','mech-pilot','plant-monster','demon','echidna','boxer'].includes(v.species);
 const roundBody=['puff','orb','blob','star','balloon','mushroom-creature'].includes(v.species);
 const x=roundBody?15:bulky?14:19,w=roundBody?42:bulky?44:34;
 const y=roundBody?35:33,h=roundBody?36:36;
 if(v.species==='block'){
  poly(c,[[14,31],[54,31],[60,41],[60,73],[14,73]],v.color);
  poly(c,[[14,31],[24,22],[64,22],[54,31]],v.light);
  poly(c,[[54,31],[64,22],[64,63],[60,73]],v.shade);
  c.strokeStyle=INK;c.lineWidth=2;c.strokeRect(14,31,46,42);
  for(let a=0;a<2;a++)for(let b=0;b<2;b++)rounded(c,19+a*19,39+b*16,15,13,1,v.accent,null);
  return;
 }
 if(v.species==='flat'){
  poly(c,[[24,31],[47,31],[51,68],[19,68]],'#20232b','#151923',1);
  ellipse(c,36,24,13,13,'#20232b','#151923',1);c.fillStyle='#f5df9a';c.fillRect(29,20,3,3);c.fillRect(40,20,3,3);return;
 }
 if(v.species==='limbless'){
  ellipse(c,36,48,18,22,v.color);
  return;
 }
 if(v.species==='plant-monster'){
  poly(c,[[28,38],[36,30],[44,38],[48,72],[24,72]],'#5cae55');
  ellipse(c,36,28,23,19,'#65b951');
  return;
 }
 if(v.species==='psychic'){
  poly(c,[[29,30],[43,30],[48,43],[43,69],[29,69],[24,43]],v.color);
  ellipse(c,36,48,11,18,v.light,null);poly(c,[[28,38],[35,43],[43,38],[41,58],[31,58]],v.shade,null);
  c.fillStyle=v.accent;c.fillRect(31,37,10,3);return;
 }
 if(v.species==='demon'){
  poly(c,[[18,33],[28,27],[44,27],[54,33],[58,52],[51,69],[21,69],[14,52]],v.color);
  poly(c,[[20,37],[29,31],[35,40],[29,58],[19,58]],v.shade,null);poly(c,[[52,37],[43,31],[37,40],[43,58],[53,58]],v.shade,null);
  ellipse(c,36,47,6,7,v.accent,INK,1);return;
 }
 if(v.species==='rabbit'||v.species==='echidna'){
  poly(c,[[21,34],[49,34],[55,48],[49,69],[21,69],[15,48]],v.color);
  if(v.species==='echidna'){ellipse(c,15,49,8,13,v.shade);ellipse(c,57,49,8,13,v.shade);}
  return;
 }
 if(v.species==='robot'||v.species==='robot-hero'||v.species==='toy-robot'||v.species==='armor'||v.species==='mech-pilot'){
  poly(c,[[20,33],[51,33],[57,45],[53,69],[19,69],[15,45]],v.color);
  rounded(c,22,39,28,19,3,v.light,INK,2);
  c.fillStyle=v.accent;c.fillRect(26,43,20,4);c.fillRect(28,52,4,3);c.fillRect(40,52,4,3);
  c.fillStyle='#8796aa';c.fillRect(12,43,9,13);c.fillRect(51,43,9,13);
  c.fillStyle=v.shade;c.fillRect(26,62,20,5);return;
 }
 if(v.species==='dino'||v.species==='dragon'||v.species==='serpent'||v.species==='wolf'||v.species==='fox'||v.species==='hedgehog'||v.species==='bandicoot'||v.species==='beetle'||v.species==='insect'||v.species==='ape'||v.species==='gorilla'||v.species==='bearbird'||v.species==='duckdog'||v.species==='mushroom-creature'||v.species==='rabbit'||v.species==='echidna'){
  const animal=v.color;
  poly(c,[[20,34],[49,32],[55,46],[50,69],[20,69],[15,49]],animal);
  if(['dino','dragon','serpent','beetle','insect'].includes(v.species)){
   poly(c,[[22,37],[31,27],[39,35],[47,28],[52,42]],v.accent);
   line(c,[[24,41],[46,41],[48,58],[25,58]],v.light,2);
  }
  if(v.species==='ape'||v.species==='gorilla'||v.species==='bearbird'){
   ellipse(c,16,47,9,15,v.shade);ellipse(c,56,47,9,15,v.shade);
   if(v.species==='gorilla')poly(c,[[27,49],[45,49],[43,61],[29,61]],'#f0c8a2');
  }
  return;
 }
 if(v.species==='puff'||v.species==='orb'||v.species==='blob'||v.species==='star'||v.species==='balloon'){
  const breath=Math.sin(phase*Math.PI/2)*1.8;
  ellipse(c,36,49,v.species==='star'?21:23+breath,v.species==='balloon'?22:24-breath,v.color);
  ellipse(c,28,29,6,7,v.light,null);return;
 }
 if(v.species==='balloon-man'){
  rounded(c,23,35,26,34,9,v.color);
  ellipse(c,23,13,8,12,'#e75c52');ellipse(c,48,10,8,12,'#e75c52');
  line(c,[[23,24],[27,35],[48,23],[45,35]],'#eee0b9',1.5);return;
 }
 if(v.species==='duckdog'){
  ellipse(c,36,49,22,23,v.color);ellipse(c,49,27,13,11,'#c48c4f');
  poly(c,[[55,27],[67,31],[55,34]],'#dfad55');return;
 }
 rounded(c,x,y,w,h,roundBody?14:9,v.color,INK,2);
 rounded(c,x+5,y+5,w-10,8,4,v.light,null);
 if(v.species==='heavy-human'||v.species==='turtle')rounded(c,17,54,38,15,5,v.shade,INK,2);
 if(v.gear==='overalls'||v.gear==='green-overalls'||v.gear==='purple-overalls'||v.gear==='lab-coat'||v.gear==='royal-tunic'||v.gear==='tunic'){
  c.fillStyle=v.shade;c.fillRect(25,49,22,19);c.fillStyle=v.accent;c.fillRect(26,52,20,3);
 }
 if(v.gear==='boxing-kit'){c.fillStyle='#263a64';c.fillRect(23,56,26,11);c.fillStyle='#e6d05b';c.fillRect(25,58,22,3);}
 if(v.gear==='white-gi'||v.gear==='orange-gi'||v.gear==='dark-gi'){poly(c,[[26,34],[36,44],[46,34],[48,67],[24,67]],v.light);line(c,[[36,43],[37,65]],v.shade,3);c.fillStyle=v.accent;c.fillRect(26,53,22,4);}
 if(v.gear==='royal-gown'||v.gear==='black-dress'||v.gear==='blue-qipao')poly(c,[[24,36],[48,36],[58,71],[15,71]],v.color);
 if(v.gear==='tactical'||v.gear==='motor-suit'){c.fillStyle=v.shade;for(let i=0;i<3;i++)c.fillRect(25+i*9,40,5,7);}
 if(v.mark==='red-tie'||v.mark==='blue-sash'){poly(c,[[34,37],[40,37],[42,53],[36,59],[31,53]],v.accent,null);}
 if(v.mark==='spiked-shell'){ellipse(c,36,48,24,19,'#648f43');for(let a=0;a<5;a++)poly(c,[[18+a*8,39],[22+a*8,25],[26+a*8,40]],'#e9e0b0');}
}
function drawBodyWithRig(c,v,pose,phase,rig){
 c.save();c.translate(36,51);c.scale(rig.torsoWidth||1,rig.torsoHeight||1);c.translate(-36,-51);
 drawBody(c,v,pose,phase);c.restore();
}
function drawMaterialHighlights(c,v,state,phase){
 const g=v.gear||'',s=v.species||'',t=.35+.15*Math.sin(phase*1.2);
 if(['power-suit','blue-armor','dark-armor','white-armor','robot-body','red-metal','red-blue-panels','tribal-armor','space-suit'].includes(g)||['armor','robot','robot-hero','toy-robot','mech-pilot'].includes(s)){
  line(c,[[22,40],[28,36],[33,39]],'#eaf6ff',1.4);line(c,[[39,39],[45,36],[50,40]],'#eaf6ff',1.4);
  line(c,[[24,55],[29,58],[33,56]],v.light,1.2);line(c,[[39,56],[44,58],[48,55]],v.light,1.2);
  for(const [x,y] of [[23,44],[49,44],[28,63],[44,63]])ellipse(c,x,y,1.2,1.2,'#e9f3f6',null);
 }else if(['fur','winter-parka','brown-fur','orange-fur'].includes(g)||['ape','gorilla','bearbird','fox','wolf','hedgehog','dino','dragon','bandicoot'].includes(s)){
  for(let i=0;i<5;i++){const x=22+i*7,y=38+(i%2)*3;line(c,[[x,y],[x+2,y-3],[x+4,y]],v.light,1);}
  line(c,[[25,58],[30,61],[34,60]],v.light,1);line(c,[[39,60],[44,61],[48,58]],v.light,1);
 }else if(['royal-gown','black-dress','blue-qipao','red-harem','winter-parka','overalls','green-overalls','purple-overalls','lab-coat','orange-gi','white-gi','dark-gi','tunic','royal-tunic'].includes(g)){
  line(c,[[26,39],[30,47],[28,56]],v.light,1.3);line(c,[[45,39],[42,47],[45,56]],v.light,1.3);
  c.globalAlpha=t;c.fillStyle='#fff';c.fillRect(30,61,12,1);c.globalAlpha=1;
  if(g==='overalls'||g==='green-overalls'||g==='purple-overalls'){c.fillStyle='#f4d56a';c.fillRect(29,46,2,2);c.fillRect(42,46,2,2);}
 }else if(['human','child','hero','doctor','princess','martial','fighter-woman','boxer','lawyer','witch'].includes(s)){
  line(c,[[25,40],[29,44],[30,49]],v.light,1.1);line(c,[[47,40],[43,44],[42,49]],v.light,1.1);
  ellipse(c,26,55,1.2,2,v.light,null);ellipse(c,46,55,1.2,2,v.light,null);
 }
 if(v.tail||v.wings){c.globalAlpha=.42;c.strokeStyle=v.light;c.lineWidth=1.2;c.beginPath();c.moveTo(43,60);c.quadraticCurveTo(55,62,62,70);c.stroke();c.globalAlpha=1;}
 if(state==='hurt'||state==='launch'){c.fillStyle='#fff4d0';c.fillRect(18,39,2,2);c.fillRect(52,44,2,2);}
}
function drawBodyIdentity(c,v,state,phase){
 const id=v.id,pulse=Math.sin(phase*Math.PI*2);
 if(id==='mario'||id==='luigi'||id==='dr-mario'){
  const blue=id==='dr-mario'?'#dfe8eb':'#3d6da8';
  rounded(c,25,43,22,23,3,blue,INK,1.5);line(c,[[27,43],[36,51],[45,43]],'#f4e7cf',2);
  c.fillStyle='#f0d66a';c.fillRect(28,48,3,3);c.fillRect(41,48,3,3);
  c.fillStyle=id==='luigi'?'#3b9a62':id==='mario'?'#d94b45':'#6a9db8';c.fillRect(33,54,6,8);
  if(id==='dr-mario'){poly(c,[[25,39],[33,48],[36,44],[40,48],[48,39]],'#f4f4ec',INK,1);line(c,[[42,44],[47,54]],'#d84d4d',2);}
 }
 if(id==='link'||id==='toon-link'||id==='dark-link'||id==='marth'){
  const tunic=id==='marth'?'#345b91':id==='dark-link'?'#43394e':'#438b56';
  poly(c,[[21,37],[29,34],[36,41],[43,34],[51,37],[47,65],[25,65]],tunic,INK,1.5);
  line(c,[[36,43],[36,63]],'#e6d7ad',1.5);
  line(c,[[23,48],[30,52],[36,48],[43,52],[49,48]],v.light,1.5);
  line(c,[[22,61],[50,61]],'#8f6843',4);rounded(c,32,58,8,7,1,'#e3c66f',INK,1);
  if(id==='marth'){poly(c,[[21,37],[15,43],[23,51]],'#d44a52',INK,1);poly(c,[[51,37],[57,43],[49,51]],'#d44a52',INK,1);}
 }
 if(id==='samus'||id==='mega-man'||id==='rob'||id==='porky'){
  const base=id==='samus'?'#c17b3f':id==='mega-man'?'#397fc1':id==='rob'?'#8295a7':'#6f829a';
  poly(c,[[20,39],[27,33],[33,38],[39,38],[46,33],[53,39],[48,67],[24,67]],base,INK,2);
  poly(c,[[24,41],[31,38],[35,42],[41,38],[49,41],[45,49],[27,49]],v.light,INK,1);
  rounded(c,31,48,10,11,2,v.accent,INK,1);
  for(const x of [23,49]){ellipse(c,x,56,2.7,3,'#d2e1e9',INK,1);ellipse(c,x,63,2,2,'#d2e1e9',INK,1);}
  if(id==='samus'){c.fillStyle='#f3c66d';c.fillRect(27,54,18,3);ellipse(c,36,50,3,3,'#9ef4ff','#fff',1);}
  if(id==='mega-man'){c.fillStyle='#a9e9f3';c.fillRect(27,58,18,5);c.fillStyle='#e4f4f5';c.fillRect(34,47,4,3);}
  if(id==='rob'){c.fillStyle='#d84a4b';c.fillRect(28,44,16,4);c.fillStyle='#aebdcc';c.fillRect(29,62,14,4);}
  if(id==='porky'){rounded(c,25,42,22,19,4,'#2c4867','#c8d7e7',2);ellipse(c,36,50,6,5,'#8be7f3',null);}
 }
 if(id==='fox'||id==='falco'||id==='krystal'||id==='saki'){
  poly(c,[[21,38],[29,35],[36,42],[43,35],[51,38],[47,66],[25,66]],id==='saki'?'#315a8c':'#4d647e',INK,1.5);
  line(c,[[27,43],[36,50],[45,43]],'#e7edf1',2);
  c.fillStyle=v.accent;c.fillRect(26,54,20,3);c.fillRect(30,60,4,5);c.fillRect(40,60,4,5);
  if(id==='krystal'){ellipse(c,36,47,4,4,'#7dd8ed','#e9ffff',1);}
  if(id==='saki'){line(c,[[25,39],[46,65]],'#d9e4ec',2);line(c,[[47,39],[26,65]],'#d9e4ec',2);}
 }
 if(id==='ness'||id==='lucas'){
  poly(c,[[22,38],[30,34],[36,40],[42,34],[50,38],[48,65],[24,65]],'#d4b25f',INK,1.3);
  for(let y=43;y<=59;y+=6){c.fillStyle=(y/6)%2?'#e9e5d6':'#d4514e';c.fillRect(25,y,22,3);}
  c.fillStyle='#8f6446';c.fillRect(28,61,16,3);
  if(id==='lucas'){line(c,[[24,42],[16,52],[19,60]],'#d5a84c',3);}
 }
 if(id==='peach'||id==='jigglypuff'||id==='shantae'||id==='chun-li'){
  if(id==='peach'){
   poly(c,[[25,39],[36,46],[47,39],[55,70],[17,70]],'#e58bae',INK,1.5);
   poly(c,[[29,40],[36,47],[43,40],[42,54],[30,54]],'#f0d6e4',INK,1);
   ellipse(c,36,49,3,3,'#65bad8','#fff2d2',1);line(c,[[22,63],[50,63]],'#f6cee0',2);
  }else if(id==='chun-li'){
   poly(c,[[24,38],[36,44],[48,38],[51,67],[21,67]],'#3b70b4',INK,1.5);
   line(c,[[24,43],[48,43]],'#f3e9db',2);line(c,[[36,47],[36,66]],'#f3e9db',2);
   c.fillStyle='#e7e9ef';c.fillRect(26,54,20,3);c.fillStyle='#d8c7ac';c.fillRect(25,62,22,3);
  }else if(id==='shantae'){
   poly(c,[[25,39],[36,45],[47,39],[48,66],[24,66]],'#a34a76',INK,1.3);
   line(c,[[27,43],[45,43]],'#f5d5a6',2);poly(c,[[30,51],[36,57],[42,51]],'#d9ae63',INK,1);
  }
 }
 if(id==='bowser'||id==='ridley'||id==='agumon'||id==='heracross'||id==='scizor'){
  const armor=id==='bowser'?'#698f47':id==='ridley'?'#825574':id==='agumon'?'#d87e35':id==='heracross'?'#4d70a9':'#b24d4d';
  poly(c,[[19,38],[29,33],[36,39],[43,33],[53,38],[49,66],[23,66]],armor,INK,1.7);
  for(let i=0;i<5;i++)poly(c,[[20+i*8,42],[24+i*8,35-(i%2)*4],[28+i*8,43]],v.light,INK,1);
  if(id==='bowser'){ellipse(c,36,54,11,9,'#e6c8a2',INK,1);for(const x of [20,52])poly(c,[[x,49],[x-4,42],[x+4,43]],'#efe5cf');}
  if(id==='ridley'){for(let i=0;i<4;i++)line(c,[[26+i*5,45],[29+i*5,61]],'#d1a9c8',1.5);}
  if(id==='agumon')ellipse(c,36,55,10,7,'#efb665',INK,1);
  if(id==='scizor'){for(const x of [22,50])poly(c,[[x,45],[x+7,40],[x+8,50],[x,53]],'#d8d8d4',INK,1);}
 }
 if(id==='ryu'||id==='goku'||id==='evil-ryu'||id==='vegeta'||id==='little-mac'){
  const gi=id==='vegeta'?'#4f76a7':id==='little-mac'?'#3c9054':id==='goku'?'#e88732':'#eee9dc';
  poly(c,[[22,38],[30,34],[36,42],[42,34],[50,38],[48,66],[24,66]],gi,INK,1.6);
  line(c,[[36,43],[36,63]],'#a9afba',2);c.fillStyle=v.accent;c.fillRect(24,54,24,4);
  if(id==='vegeta'){rounded(c,24,42,24,13,3,'#9ab1c9',INK,1);c.fillStyle='#e6d8b2';c.fillRect(33,46,6,5);}
  if(id==='little-mac'){c.fillStyle='#e9ce62';c.fillRect(25,61,22,4);}
 }
 if(id==='snake'||id==='dante'||id==='ganondorf'||id==='waluigi'||id==='weegee'){
  const coat=id==='dante'?'#8c3038':id==='ganondorf'?'#44374e':id==='waluigi'?'#6c4993':id==='weegee'?'#326d4b':'#586b55';
  poly(c,[[21,36],[28,33],[36,40],[44,33],[51,36],[50,70],[22,70]],coat,INK,1.6);
  poly(c,[[28,36],[36,46],[31,53],[23,42]],v.light,INK,1);poly(c,[[44,36],[36,46],[41,53],[49,42]],v.light,INK,1);
  line(c,[[36,46],[36,68]],v.accent,2);
  if(id==='snake'){line(c,[[24,41],[48,62]],'#d7c99a',3);rounded(c,32,57,8,7,1,'#d5bd72',INK,1);}
  if(id==='ganondorf'){for(const x of [27,45])ellipse(c,x,43,2,2,'#f2d46c',null);}
  if(id==='weegee'){c.globalAlpha=.55;c.fillStyle='#a6e6ac';c.fillRect(27,56,19,5);c.globalAlpha=1;}
  if(id==='dante'){line(c,[[24,65],[49,43]],'#c6cbd4',2);}
 }
 if(id==='olimar'){
  ellipse(c,36,51,13,16,'#ecede5',INK,1.5);rounded(c,27,41,18,11,3,'#d7e6ea',INK,1);c.fillStyle='#d94b49';c.fillRect(32,54,8,5);
  line(c,[[36,36],[36,25]],'#d94b49',2);ellipse(c,36,24,3,3,'#d94b49',null);
 }
 if(id==='lucario'||id==='mewtwo'||id==='snivy'||id==='patamon'){
  const chest=id==='mewtwo'?'#a98bc9':id==='snivy'?'#a7cd7d':id==='patamon'?'#f0e7d8':'#344e84';
  poly(c,[[22,39],[29,34],[36,41],[43,34],[50,39],[47,67],[25,67]],v.color,INK,1.5);
  ellipse(c,36,51,8,10,chest,INK,1);
  if(id==='lucario')poly(c,[[36,41],[42,51],[36,62],[30,51]],'#cbdbe5',INK,1);
  if(id==='mewtwo')line(c,[[36,62],[44,70],[48,75]],v.color,4);
  if(id==='snivy'){poly(c,[[22,50],[11,42],[17,59]],'#69b66b',INK,1);poly(c,[[50,50],[61,42],[55,59]],'#69b66b',INK,1);}
  if(id==='patamon'){line(c,[[27,61],[36,66],[45,61]],'#bca98f',2);}
 }
 if(id==='donkey-kong'||id==='banjo-kazooie'||id==='crash'||id==='knuckles'){
  const fur=id==='donkey-kong'?'#8b6049':id==='banjo-kazooie'?'#986d45':id==='crash'?'#d87c39':'#bc5145';
  ellipse(c,36,50,17,17,fur,INK,1.5);
  if(id==='donkey-kong'||id==='banjo-kazooie'){poly(c,[[25,37],[36,44],[47,37],[44,49],[28,49]],'#d74b45',INK,1);line(c,[[29,44],[43,44]],'#f3d46d',2);}
  if(id==='crash'){c.fillStyle='#2c84b4';c.fillRect(24,56,24,9);c.fillStyle='#e7cd60';c.fillRect(24,57,24,3);}
  if(id==='knuckles'){for(let i=0;i<3;i++)poly(c,[[22+i*6,39],[25+i*6,30],[28+i*6,39]],'#eee9dc',INK,1);}
 }
 if(id==='rob'||id==='sukapon'||id==='bomberman'||id==='tetromino'){
  c.fillStyle=id==='bomberman'?'#eee9e7':id==='tetromino'?'#4d91bd':'#8695a6';c.fillRect(22,38,28,28);
  c.strokeStyle=INK;c.lineWidth=2;c.strokeRect(22,38,28,28);
  for(const [x,y] of [[27,43],[45,43],[27,59],[45,59]])ellipse(c,x,y,2,2,'#e9e0c6',INK,1);
  if(id==='sukapon'){line(c,[[25,49],[47,49]],'#c7d2df',2);ellipse(c,36,54,5,5,v.accent,INK,1);}
  if(id==='bomberman'){ellipse(c,36,51,7,7,'#1a2637',INK,1);ellipse(c,33,48,2,2,'#f8f3df',null);}
  if(id==='tetromino'){c.fillStyle='#b6e9f3';c.fillRect(28,45,16,16);c.fillStyle='#4a8fb9';c.fillRect(31,48,10,10);}
 }
 if(id==='marth'||id==='geno'||id==='black-mage'||id==='ashley'||id==='phoenix-wright'){
  const robe=id==='marth'?'#42699c':id==='geno'?'#294a91':id==='phoenix-wright'?'#343c52':id==='ashley'?'#3e3559':'#25283a';
  poly(c,[[22,37],[29,34],[36,40],[43,34],[50,37],[55,70],[17,70]],robe,INK,1.5);
  poly(c,[[29,38],[36,48],[43,38],[40,61],[32,61]],'#e9e7dc',INK,1);
  if(id==='phoenix-wright'){poly(c,[[33,43],[39,43],[37,56],[35,56]],'#d84d4d',INK,1);}
  if(id==='geno'){ellipse(c,36,52,5,6,'#f0d47c','#fff0bf',1);line(c,[[24,60],[48,60]],'#e7c76c',2);}
  if(id==='black-mage'||id==='ashley'){c.fillStyle=v.accent;c.fillRect(27,55,18,4);ellipse(c,36,64,3,3,'#f3da88',null);}
 }
 if(id==='toad'||id==='goomba'||id==='petey-piranha'){
  if(id==='toad'){poly(c,[[21,39],[30,35],[36,42],[42,35],[51,39],[49,66],[23,66]],'#3479ac',INK,1.5);c.fillStyle='#f2d9b9';c.fillRect(26,44,20,5);c.fillStyle='#e5cb62';c.fillRect(27,58,18,3);}
  if(id==='goomba'){ellipse(c,36,51,13,12,'#8f6547',INK,1);poly(c,[[23,47],[30,42],[36,47],[42,42],[49,47]],'#eadbbd',INK,1);}
  if(id==='petey-piranha'){ellipse(c,36,50,17,15,'#74b84b',INK,1);poly(c,[[20,42],[9,33],[26,37]],'#58a04a');poly(c,[[52,42],[63,33],[46,37]],'#58a04a');}
 }
 if(id==='ristar'||id==='gooey'||id==='pac-man'){
  if(id==='ristar'){poly(c,[[36,36],[42,45],[54,46],[45,54],[47,68],[36,61],[25,68],[27,54],[18,46],[30,45]],'#d94944',INK,1.5);ellipse(c,36,51,7,7,'#f3d56f',INK,1);}
  if(id==='gooey'){ellipse(c,36,49,19,20,'#4e84bd',INK,1);ellipse(c,29,42,3,4,'#fff',null);ellipse(c,43,42,3,4,'#fff',null);line(c,[[30,59],[36,62],[43,58]],'#e9799a',2);}
  if(id==='pac-man'){ellipse(c,36,50,17,17,'#f1ca4d',INK,1.5);poly(c,[[36,50],[53,41],[53,59]],'#1b2436',null);}
 }
 if(id==='mach-rider'||id==='captain-falcon'){
  poly(c,[[21,37],[28,33],[36,40],[44,33],[51,37],[48,68],[24,68]],'#334d71',INK,1.5);
  line(c,[[25,43],[47,43]],'#e6c96a',3);line(c,[[28,57],[44,57]],'#d94b4b',3);
  rounded(c,31,46,10,8,2,'#bfcbd4',INK,1);
 }
 if(id==='wario'||id==='waluigi'){
  poly(c,[[22,38],[29,34],[36,40],[43,34],[50,38],[48,66],[24,66]],id==='wario'?'#6e4a88':'#70469c',INK,1.5);
  c.fillStyle='#e7cb58';c.fillRect(25,43,22,4);c.fillStyle='#e7cb58';c.fillRect(31,54,10,10);
 }
 if(id==='shadow'||id==='tails'){
  poly(c,[[22,39],[29,34],[36,41],[43,34],[50,39],[48,67],[24,67]],id==='shadow'?'#252b3c':'#d88a42',INK,1.5);
  line(c,[[26,44],[46,61]],id==='shadow'?'#d94b4b':'#f0e5d1',2.5);
  if(id==='shadow'){for(const x of [27,45])ellipse(c,x,59,4,4,'#e9c85a',INK,1);}
  else{ellipse(c,36,50,7,7,'#e7e4da',INK,1);}
 }
 if(id==='dante'||id==='vegeta'){
  c.fillStyle=id==='dante'?'#8c3239':'#c6d0df';c.fillRect(25,39,22,28);line(c,[[27,41],[45,65]],'#e5e9f0',2);
  if(id==='vegeta'){rounded(c,25,40,22,13,3,'#aabccd',INK,1);c.fillStyle='#e8e5db';c.fillRect(29,46,14,3);}
 }
 if(id==='goku'){
  // Orange gi panels over a deep-blue undershirt, with wrist wraps and the tied sash.
  poly(c,[[20,39],[29,35],[36,42],[43,35],[52,39],[48,69],[24,69]],'#e88732',INK,1.5);
  poly(c,[[27,38],[36,46],[45,38],[42,53],[30,53]],'#244e9b',INK,1.2);
  line(c,[[25,41],[31,50],[36,47],[42,50],[48,41]],'#f5b45b',2);
  c.fillStyle='#2f62bd';c.fillRect(23,63,26,4);poly(c,[[42,63],[54,68],[49,72],[42,68]],'#2f62bd',INK,1);
  rounded(c,16,47,8,7,2,'#2b55a7',INK,1);rounded(c,48,47,8,7,2,'#2b55a7',INK,1);
  c.fillStyle='#e9a45a';c.fillRect(20,40,4,6);c.fillRect(48,40,4,6);
 }
 if(id==='vegeta'){
  // White Saiyan battle armor over the blue body suit, with separate shoulder shells.
  poly(c,[[21,39],[29,34],[36,41],[43,34],[51,39],[48,68],[24,68]],'#426b9e',INK,1.5);
  poly(c,[[26,39],[36,46],[46,39],[43,62],[29,62]],'#e7e8e2',INK,1.4);
  poly(c,[[25,38],[17,35],[13,43],[21,49],[29,44]],'#e8e9e3',INK,1.4);
  poly(c,[[47,38],[55,35],[59,43],[51,49],[43,44]],'#e8e9e3',INK,1.4);
  poly(c,[[31,44],[36,50],[41,44]],'#b5c5d5',INK,1);
  c.fillStyle='#d6b34d';c.fillRect(32,58,8,3);
  rounded(c,15,47,8,8,2,'#dce3e8',INK,1);rounded(c,49,47,8,8,2,'#dce3e8',INK,1);
 }
 if(id==='yoshi'){
  ellipse(c,36,52,15,17,'#6fbf4a',INK,1.5);ellipse(c,36,55,9,11,'#f1e6c5',INK,1);
  rounded(c,28,39,16,8,3,'#e34d4b',INK,1);c.fillStyle='#f7e8c5';c.fillRect(26,61,20,3);
  rounded(c,21,73,14,6,3,'#e68a36',INK,1);rounded(c,39,73,14,6,3,'#e68a36',INK,1);
 }
 if(id==='kirby'){
  ellipse(c,36,52,19,17,'#e995c3',INK,1.5);ellipse(c,36,54,11,10,'#f7c7dd',INK,1);
  ellipse(c,16,58,8,6,'#d77aa5',INK,1);ellipse(c,56,58,8,6,'#d77aa5',INK,1);
  rounded(c,20,68,13,7,4,'#d85d89',INK,1);rounded(c,39,68,13,7,4,'#d85d89',INK,1);
 }
 if(id==='pikachu'||id==='pichu'){
  const color=id==='pichu'?'#edcf53':'#e8c83e';
  ellipse(c,36,53,14,17,color,INK,1.5);ellipse(c,36,56,8,10,'#f6e7bd',INK,1);
  if(id==='pikachu'){poly(c,[[47,49],[59,42],[55,54],[65,57],[55,65],[50,58]],color,INK,1.2);c.fillStyle='#8c5136';c.fillRect(54,53,5,3);}
  else{ellipse(c,24,72,5,5,color,INK,1);ellipse(c,48,72,5,5,color,INK,1);}
 }
 if(id==='ice-climbers'){
  const coat=v.variant%2?'#b85b84':'#477eae',trim='#e8e6df';
  poly(c,[[21,38],[27,34],[36,41],[45,34],[51,38],[48,68],[24,68]],coat,INK,1.5);
  poly(c,[[28,40],[36,48],[44,40],[41,63],[31,63]],trim,INK,1);
  c.fillStyle='#e8e6df';c.fillRect(23,42,5,5);c.fillRect(45,42,5,5);
  line(c,[[24,65],[48,65]],'#7e5a4e',2);
 }
 if(id==='mr-game-watch'){
  c.fillStyle='#15191f';c.fillRect(28,39,17,28);c.fillRect(25,43,5,15);c.fillRect(43,43,5,15);
  c.fillRect(31,34,11,7);c.fillStyle='#f5e8c1';c.fillRect(32,46,3,3);c.fillRect(39,46,3,3);
  c.fillStyle='#15191f';c.fillRect(30,68,4,7);c.fillRect(40,68,4,7);
 }
 if(id==='meta-knight'){
  poly(c,[[22,39],[28,34],[36,41],[44,34],[51,39],[49,68],[23,68]],'#384b7c',INK,1.5);
  rounded(c,26,42,20,14,4,'#b6c3d3',INK,1.2);poly(c,[[28,43],[36,47],[44,43],[42,53],[30,53]],'#4b5a7b',INK,1);
  c.fillStyle='#e7c66c';c.fillRect(33,56,6,5);
  for(let i=0;i<4;i++)poly(c,[[25+i*7,58],[28+i*7,49],[31+i*7,59]],'#6c88b4',INK,1);
 }
 if(id==='sonic'){
  ellipse(c,36,52,14,17,'#238bc4',INK,1.5);poly(c,[[24,44],[15,38],[25,54]],'#267db6',INK,1);poly(c,[[47,44],[59,36],[53,56]],'#267db6',INK,1);
  ellipse(c,36,55,8,9,'#efd5b3',INK,1);c.fillStyle='#d84b48';c.fillRect(22,72,13,6);c.fillRect(39,72,13,6);
  line(c,[[31,63],[36,65],[41,63]],'#5c3e36',1.4);
 }
 if(id==='duck-hunt'){
  ellipse(c,36,52,15,16,'#986e49',INK,1.4);ellipse(c,36,57,10,8,'#e0c6a2',INK,1);
  poly(c,[[27,43],[33,35],[38,43],[45,37],[48,49]],'#b07848',INK,1);
  ellipse(c,21,50,8,7,'#ad754c',INK,1);ellipse(c,52,45,9,7,'#d6bd6e',INK,1);
  c.fillStyle='#d2a04e';c.fillRect(49,47,9,3);
 }
 if(id==='rayman'){
  ellipse(c,36,52,14,18,'#e5bf9b',INK,1.3);c.fillStyle='#f2d16a';c.fillRect(27,42,18,5);
  ellipse(c,19,50,6,6,'#d9a47a',INK,1);ellipse(c,53,50,6,6,'#d9a47a',INK,1);
  c.fillStyle='#d74c4c';c.fillRect(28,66,16,5);
 }
 if(id==='tingle'){
  poly(c,[[20,40],[36,34],[52,40],[48,66],[24,66]],'#58a65b',INK,1.5);
  c.fillStyle='#d64c4a';c.fillRect(24,61,24,8);c.fillStyle='#e7cf62';c.fillRect(29,46,14,4);
  line(c,[[36,42],[36,60]],'#e7d5b2',2);
 }
 if(id==='klonoa'){
  poly(c,[[22,40],[29,35],[36,41],[43,35],[51,40],[48,67],[24,67]],'#426da5',INK,1.5);
  ellipse(c,36,51,8,11,'#f0d8b4',INK,1);c.fillStyle='#eacb70';c.fillRect(26,42,20,4);
  poly(c,[[25,42],[17,50],[25,58]],'#4d8ec2',INK,1);poly(c,[[47,42],[56,50],[47,58]],'#4d8ec2',INK,1);
 }
 if(id==='balloon-fighter'){
  poly(c,[[22,38],[30,34],[36,41],[42,34],[50,38],[48,67],[24,67]],'#4b789d',INK,1.5);
  c.fillStyle='#e6e9e3';c.fillRect(27,42,18,5);c.fillStyle='#c44a53';c.fillRect(29,51,14,4);
  line(c,[[29,40],[23,28]],'#e6e0d4',1.2);line(c,[[43,40],[50,27]],'#e6e0d4',1.2);
 }
 if(id==='sans'){
  poly(c,[[21,38],[27,34],[36,40],[45,34],[51,38],[48,66],[24,66]],'#4d85bd',INK,1.5);
  poly(c,[[27,40],[36,47],[45,40],[42,57],[30,57]],'#252a38',INK,1);
  line(c,[[24,42],[48,42]],'#a8d9f4',2.2);c.fillStyle='#e8f3f7';c.fillRect(26,45,5,2);c.fillRect(43,45,5,2);
  c.fillStyle='#282d3b';c.fillRect(25,66,22,5);
 }

 if(id==='tetromino'){for(let i=0;i<4;i++)c.fillRect(24+(i%2)*11,43+Math.floor(i/2)*11,10,10);}
 if(id==='nega-shantae'){
  poly(c,[[22,38],[29,34],[36,41],[43,34],[50,38],[48,68],[24,68]],'#382744',INK,1.5);
  poly(c,[[28,39],[36,47],[44,39],[42,65],[30,65]],'#a34a86',INK,1);
  line(c,[[25,46],[47,46]],'#d26b9f',2);line(c,[[36,47],[36,65]],'#e0a8ca',1.5);
  ellipse(c,36,54,4,5,'#4e2c5f',INK,1);
 }
}
function drawHeadWithRig(c,v,pose,phase,rig){
 c.save();c.translate(36,20);c.scale(rig.head||1,rig.head||1);c.translate(-36,-20);
 drawHead(c,v,pose,phase);c.restore();
}
function drawHead(c,v,pose,phase){
 const y=v.species==='puff'||v.species==='orb'||v.species==='blob'?32:20;
 const rx=v.species==='ape'||v.species==='gorilla'||v.species==='bearbird'?18: v.species==='robot'||v.species==='armor'||v.species==='robot-hero'?16:14;
 const ry=v.species==='puff'||v.species==='orb'?17:15;
 if(v.species==='dino'||v.species==='dragon'||v.species==='serpent'||v.species==='wolf'||v.species==='fox'||v.species==='hedgehog'||v.species==='bandicoot'||v.species==='beetle'||v.species==='insect'||v.species==='ape'||v.species==='gorilla'||v.species==='bearbird'||v.species==='duckdog'||v.species==='mushroom-creature'){
  ellipse(c,36,y,rx,ry,v.color);
  ellipse(c,48,y+6,12,7,v.light);
  c.fillStyle=INK;c.fillRect(39,y-5,3,3);c.fillStyle=WHITE;c.fillRect(39,y-6,2,2);
  if(v.species==='ape'||v.species==='gorilla'){ellipse(c,22,y+1,7,8,v.shade);ellipse(c,50,y+1,7,8,v.shade);}
  if(v.species==='fox'||v.species==='wolf'||v.species==='bandicoot'||v.species==='rabbit'||v.species==='echidna'){poly(c,[[24,y-8],[18,y-23],[31,y-13]],v.color);poly(c,[[42,y-13],[55,y-25],[52,y-7]],v.color);}
  if(v.species==='dino'||v.species==='dragon'){poly(c,[[27,y-9],[24,y-22],[34,y-13],[42,y-23],[46,y-7]],v.accent);}
  if(v.species==='hedgehog'||v.species==='echidna'){for(let n=0;n<5;n++)poly(c,[[25+n*5,y-8],[18+n*5,y-23-(n%2)*4],[32+n*5,y-13]],v.color);}
  if(v.species==='beetle'||v.species==='insect'){poly(c,[[28,y-10],[36,y-29],[43,y-10]],v.accent);}
  if(v.species==='serpent'){poly(c,[[24,y-6],[20,y-24],[37,y-11],[47,y-22],[49,y-3]],v.accent);}
  if(v.species==='duckdog'){poly(c,[[31,y-8],[38,y-21],[45,y-8]],v.accent);}
 }else if(v.species==='block'){
  rounded(c,18,12,36,27,3,v.color,INK,2);
 }else if(v.species==='mushroom'||v.species==='mushroom-creature'){
  rounded(c,23,19,26,22,8,'#f0d9b0');
 }else if(v.species==='plant-monster'){
  ellipse(c,36,24,23,19,'#68be57');poly(c,[[17,25],[11,5],[27,17]],'#4c9c52');poly(c,[[53,25],[62,5],[44,17]],'#4c9c52');
  ellipse(c,29,25,3,4,INK,null);ellipse(c,44,25,3,4,INK,null);
 }else if(v.species==='flat'){
  return;
 }else if(v.species==='balloon-man'){
  ellipse(c,36,27,10,12,'#e7bf99');
 }else if(v.species==='lawyer'||v.species==='witch'||v.species==='princess'||v.species==='fighter-woman'||v.species==='dancer'||v.species==='human'||v.species==='child'||v.species==='doctor'||v.species==='hero'||v.species==='tall-human'||v.species==='martial'||v.species==='soldier'||v.species==='knight'||v.species==='mage'||v.species==='elf'||v.species==='climber'||v.species==='rider'||v.species==='bomber'||v.species==='hunter'||v.species==='puppet'||v.species==='tiny-space'||v.species==='ghost-human'||v.species==='mech-pilot'||v.species==='boxer'||v.species==='demon'){
  ellipse(c,36,y,rx,ry,'#edc7a5');
  c.fillStyle=INK;c.fillRect(42,y-5,3,4);c.fillStyle=WHITE;c.fillRect(42,y-6,2,2);
 }else{
  ellipse(c,36,y,rx,ry,v.color);
  ellipse(c,31,y-4,3,4,WHITE,null);ellipse(c,42,y-4,3,4,WHITE,null);
 }
 // Headgear, hair and face identity.
 const h=v.head;
 if(h.includes('cap')||h.includes('pilot')||h.includes('helmet')||h.includes('hood')||h.includes('hat')||h.includes('crown')||h.includes('visor')){
  const capColor=h.includes('green')?'#369b5d':h.includes('yellow')?'#e3c84e':h.includes('purple')?'#7751a5':h.includes('black')?'#252334':v.accent;
  if(h==='crown')poly(c,[[21,16],[23,1],[31,11],[36,-1],[42,11],[51,1],[52,16]],'#f4d35e');
  else if(h==='visor-helmet'||h==='full-helmet'||h==='blue-helmet'||h==='falcon-helmet'||h==='mask-helmet') {
   rounded(c,20,7,32,20,6,capColor,INK,2);rounded(c,23,17,26,7,2,'#83d9e8',INK,1);
  }else{
   poly(c,[[20,17],[24,7],[43,4],[51,13],[55,17]],capColor);
   c.fillStyle=v.light;c.fillRect(26,8,18,3);
  }
 }
 if(h.includes('spike')||h.includes('swoop')||h.includes('hair')||h.includes('tuft')||h.includes('ponytail')||h.includes('bun')||h==='red-dread'){
  const hair=v.hair==='gold'?'#f1d675':v.hair==='purple'?'#8050a8':v.hair==='red'?'#c94f4c':v.hair==='dark'?'#2b3146':v.hair==='brown'?'#6d432e':v.color;
  for(let i=0;i<5;i++)poly(c,[[22+i*6,13],[17+i*6,1-(i%2)*4],[29+i*6,9]],hair);
 }
 if(v.id==='goku'){
  const hair='#202129';
  poly(c,[[20,16],[19,7],[27,10],[25,-3],[34,8],[38,-7],[42,9],[51,-4],[49,12],[59,5],[54,18],[44,16],[37,20],[29,16]],hair,INK,1.4);
  poly(c,[[23,9],[21,3],[27,8]],'#464754',null);poly(c,[[38,8],[39,0],[43,8]],'#464754',null);
 }
 if(v.id==='vegeta'){
  const hair='#202129';
  poly(c,[[21,16],[22,6],[29,0],[34,8],[37,-7],[42,7],[49,0],[53,11],[50,17],[43,14],[36,22],[30,14]],hair,INK,1.4);
  poly(c,[[29,8],[34,3],[36,11],[40,4],[45,10],[40,16],[36,22],[32,15]],'#343540',null);
 }
 if(v.ears||h.includes('ears')||h==='long-ears'||h==='short-ears'||h==='twin-tail'){
  const earH=h==='long-ears'?28:h==='short-ears'?14:20;
  poly(c,[[25,15],[19,15-earH],[31,8]],v.color);poly(c,[[43,15],[52,15-earH],[42,8]],v.color);
  if(h!=='short-ears'){poly(c,[[24,12],[21,15-earH+7],[29,11]],v.accent);poly(c,[[44,11],[50,15-earH+7],[43,14]],v.accent);}
 }
 if(v.species==='mouse'){poly(c,[[21,9],[15,-8],[30,3]],v.color);poly(c,[[44,7],[57,-8],[53,13]],v.color);ellipse(c,24,28,4,4,'#e65a4a',null);ellipse(c,47,28,4,4,'#e65a4a',null);}
 if(v.species==='turtle'){poly(c,[[25,17],[18,2],[32,12]],'#dfaa43');poly(c,[[43,17],[54,2],[48,19]],'#dfaa43');}
 if(v.species==='skeleton'||h==='skull'){
  ellipse(c,36,20,15,16,'#eee8d7');ellipse(c,30,19,3,4,INK,null);ellipse(c,42,19,3,4,INK,null);rounded(c,31,29,10,4,2,INK,null);
 }
 if(v.prop==='mustache'||v.prop==='angular-moustache') {poly(c,[[31,30],[36,33],[41,30],[47,32],[40,35],[36,34],[31,35],[25,32]],'#49342c',null);}
 if(v.prop==='one-blue-eye'){ellipse(c,42,21,3,5,'#45bfff',null);}
 if(v.mark==='M'||v.mark==='L'){c.fillStyle='#fff4dd';c.font='bold 7px sans-serif';c.textAlign='center';c.fillText(v.mark,35,15);}
 if(v.mark==='DK'){c.fillStyle='#f5d56a';c.font='bold 7px sans-serif';c.textAlign='center';c.fillText('DK',36,48);}
 if(v.mark==='red-headband'||h==='bandana'){c.fillStyle='#d84b4b';c.fillRect(19,12,34,5);poly(c,[[46,15],[62,22],[50,20]],'#d84b4b',null);}
 if(h==='wide-hat'||h==='black-hat'||h==='pointed-hood'){poly(c,[[12,13],[36,-5],[60,13]],'#242338');c.fillStyle='#252338';c.fillRect(8,12,56,4);}
 if(h==='mushroom-cap'||h==='angry-mushroom'){
  ellipse(c,36,12,24,13,'#e85d52');ellipse(c,26,8,4,4,'#fff2d9',null);ellipse(c,43,6,5,4,'#fff2d9',null);
 }
 if(h==='falcon-helmet'||h==='pilot-bird'){c.fillStyle=v.accent;c.fillRect(20,17,32,4);}
 if(v.mark==='glowing-eyes'||v.mark==='red-eyes'||v.mark==='glitch-eyes'){c.fillStyle=v.accent;c.fillRect(27,20,7,3);c.fillRect(39,20,7,3);}
}
function drawGear(c,v,pose,phase){
 const g=v.gear,m=v.mark;
 if(g==='spider-mech'){for(let i=0;i<4;i++){const x=i<2?18:49,y=51+(i%2)*8;line(c,[[x,y],[x+(i<2?-10:10),y+13],[x+(i<2?-14:14),y+17]],'#8996ab',4);}}
 if(g==='space-suit'){rounded(c,27,37,18,22,4,'#e9ecf4');rounded(c,29,41,14,10,2,'#6f8ba5');c.fillStyle='#72dbe5';c.fillRect(33,44,6,3);}
 if(g==='spiked-shell'){ellipse(c,36,48,24,18,'#668f45',INK,2);for(let i=0;i<5;i++)poly(c,[[18+i*8,40],[22+i*8,27],[26+i*8,41]],'#e5dfbf');}
 if(['racing-suit','flight-suit','flight-jacket','tactical','blue-combat','motor-suit','combat-suit'].includes(g)){
  line(c,[[36,36],[36,66]],'#d8e1eb',1.5);
  for(let i=0;i<2;i++){rounded(c,22+i*19,49,8,9,1,v.shade,INK,1);c.fillStyle=v.light;c.fillRect(24+i*19,51,4,1);}
  if(g==='racing-suit'){line(c,[[22,39],[30,45],[36,39],[42,45],[50,39]],'#f2d36c',2);}
 }
 if(['power-suit','blue-armor','dark-armor','white-armor','robot-body','red-metal','red-blue-panels','tribal-armor'].includes(g)){
  poly(c,[[19,39],[25,32],[32,37],[40,37],[47,32],[53,39],[47,49],[25,49]],v.shade);
  poly(c,[[22,40],[27,35],[32,39],[40,39],[45,35],[50,40],[44,46],[28,46]],v.light,null);
  rounded(c,31,45,10,8,2,v.accent,INK,1);
 }
 if(['royal-gown','black-dress','blue-qipao','red-harem','winter-parka'].includes(g)){
  line(c,[[22,43],[27,52],[36,57],[45,52],[50,43]],v.light,2);
  for(let i=0;i<3;i++)ellipse(c,27+i*9,64,2,2,v.accent,null);
 }
 if(['fur','winter-parka','brown-fur','orange-fur'].includes(g)){
  for(let i=0;i<6;i++){const x=20+i*6;ellipse(c,x,36+(i%2)*2,2.1,2.5,'#eadfc8',null);}
 }
 if(['overalls','green-overalls','purple-overalls'].includes(g)){
  rounded(c,24,38,7,23,2,v.accent,INK,1);rounded(c,41,38,7,23,2,v.accent,INK,1);
  ellipse(c,27,43,1.7,1.7,'#f4d56a',null);ellipse(c,45,43,1.7,1.7,'#f4d56a',null);
 }
 if(m==='gloves'||m==='fingerless-gloves'||g==='boxing-kit'){
  ellipse(c,14,43,9,9,'#df4b4a');ellipse(c,58,43,9,9,'#df4b4a');
  if(m==='fingerless-gloves'){c.fillStyle='#e8c8a9';c.fillRect(11,40,6,5);c.fillRect(55,40,6,5);}
 }
 if(m==='backpack'||g==='flight-jacket'){rounded(c,13,38,10,24,3,v.accent);rounded(c,14,42,7,11,2,v.light,null);}
 if(m==='red-balloons'||m==='twin-balloons'){ellipse(c,19,2,8,12,'#db554d');ellipse(c,53,3,8,12,'#db554d');line(c,[[19,14],[26,36]],'#eee5d4',1);line(c,[[53,15],[44,35]],'#eee5d4',1);}
 if(m==='gold-trim'){c.strokeStyle='#f2d46a';c.lineWidth=3;c.strokeRect(20,36,32,29);}
 if(m==='aura'||m==='red-aura'||m==='gold-aura'){ellipse(c,36,47,22+Math.sin(phase)*2,25,null,m==='gold-aura'?'#f4d36e':v.accent,3);}
 if(m==='triangle'){poly(c,[[36,42],[42,53],[30,53]],'#e5d16e','#fff0b4',1);}
 if(m==='glow'||m==='gem'||m==='helmet-gem'){ellipse(c,36,46,5,6,m==='glow'?'#8af5ff':'#f2d36c','#fff2b7',1);ellipse(c,36,46,2,3,'#ffffff',null);}
 if(m==='belly'){ellipse(c,36,53,12,9,'#e2c49b',INK,1);}
 if(m==='fur-trim'){line(c,[[20,35],[26,39],[36,38],[46,39],[52,35]],'#f2eee1',4);}
 if(m==='stethoscope'){line(c,[[28,36],[28,49],[36,55],[44,49],[44,36]],'#d9e0e6',2);ellipse(c,36,56,3,3,'#c9d3df');}
 if(m==='feathers'){for(let i=0;i<4;i++)poly(c,[[27+i*5,18],[24+i*5,5-(i%2)*4],[31+i*5,14]],v.accent);}
 if(m==='gold-jewels'){for(const x of [25,36,47])poly(c,[[x,40],[x+3,44],[x,48],[x-3,44]],'#f3d46c');}
 if(m==='forehead'){poly(c,[[36,14],[40,19],[36,24],[32,19]],'#78c9ee','#e7fbff',1);}
 if(m==='belt'){line(c,[[22,60],[50,60]],'#e5d5a9',4);rounded(c,33,57,7,7,1,'#f0d16a');}
 if(m==='cowlick'){poly(c,[[36,12],[31,-1],[40,8],[44,-4],[45,15]],v.color);}
 if(m==='red-shoes'){rounded(c,22,74,14,6,2,'#d84b45');rounded(c,40,74,14,6,2,'#d84b45');}
 if(m==='red-antenna'){line(c,[[36,12],[36,0]],'#d84b45',2);ellipse(c,36,-1,3,4,'#d84b45');}
 if(m==='red-eyes'||m==='glitch-eyes'||m==='glowing-eyes'){c.fillStyle=m==='red-eyes'?'#ff5e5e':m==='glitch-eyes'?'#d7a5ff':'#9bf6ff';c.fillRect(26,20,8,3);c.fillRect(39,20,8,3);}
 if(m==='mouth'){ellipse(c,36,36,7,5,'#20202a',null);c.fillStyle='#f7f0d4';c.fillRect(33,33,7,2);}
 if(m==='collar'||m==='yellow-collar'){poly(c,[[25,34],[36,43],[47,34],[43,45],[36,48],[29,45]],m==='yellow-collar'?'#eacb4e':'#e6e9e9');}
 if(m==='red-headband'||m==='red-scarf'){c.fillStyle='#d84b4b';c.fillRect(19,12,34,5);poly(c,[[46,15],[62,22],[50,20]],'#d84b4b',null);}
 if(m==='blue-sash'){line(c,[[24,43],[47,65]],'#3c72be',4);line(c,[[47,43],[24,65]],'#3c72be',3);}
 if(m==='star-eyes'){for(const x of [29,43])poly(c,[[x,18],[x+2,22],[x+6,23],[x+2,25],[x,29],[x-2,25],[x-6,23],[x-2,22]],'#fff1a3',null);}
 if(m==='spots'){for(const [x,y] of [[25,10],[36,6],[46,11]])ellipse(c,x,y,3,3,'#f7eee2',null);}
 if(m==='white-muzzle'){ellipse(c,36,29,10,6,'#f1e9da',null);}
 if(m==='angular-moustache'){poly(c,[[26,27],[34,31],[36,27],[44,31],[49,27],[44,36],[36,33],[29,36]],'#352a2a',null);}
 if(m==='spiked-knuckles'){for(let i=0;i<3;i++)poly(c,[[10+i*4,43],[12+i*4,34],[15+i*4,43]],'#e8dfc7');}
 if(m==='visor'){rounded(c,20,17,32,7,2,'#28394f');c.fillStyle='#9ceaf2';c.fillRect(24,19,24,2);}
 if(m==='black-face'){rounded(c,25,16,22,14,3,'#1b2231');ellipse(c,31,22,2,2,'#e8eeee',null);ellipse(c,41,22,2,2,'#e8eeee',null);}
 if(m==='long-tongue'){poly(c,[[39,30],[46,30],[54,43],[50,55],[44,45]],'#e97889');}
 if(m==='white-trim'){line(c,[[23,41],[27,61],[36,66],[45,61],[49,41]],'#eee6d7',2);}
 if(m==='cockpit'){rounded(c,25,39,22,17,4,'#324e6b','#b9d1e6',2);ellipse(c,36,46,6,5,'#89e6f1',null);}
 if(m==='red-stripes'){for(let i=0;i<3;i++)line(c,[[24+i*9,42],[29+i*9,65]],'#cb4b4b',2);}
 if(m==='star-buttons'){for(const [x,y] of [[29,44],[43,55],[31,62]])poly(c,[[x,y-3],[x+1,y-1],[x+4,y],[x+1,y+1],[x,y+4],[x-1,y+1],[x-4,y],[x-1,y-1]],'#f5d36f',null);}
 if(m==='red-tie'){poly(c,[[33,36],[40,36],[42,51],[36,57],[31,51]],'#d64e4e',null);}
 if(m==='red-ribbon'){line(c,[[24,16],[15,9],[21,22]],'#d74c58',3);line(c,[[45,16],[55,8],[48,23]],'#d74c58',3);}
 if(m==='white-petals'){for(let i=0;i<6;i++){const a=i*Math.PI/3;ellipse(c,36+Math.cos(a)*18,29+Math.sin(a)*15,5,8,'#f7f1e5',null);}}
 if(m==='gold-belt'){line(c,[[21,61],[51,61]],'#dfb84b',4);rounded(c,33,57,8,8,1,'#f8df75');}
 if(m==='grid'){for(let x=22;x<51;x+=7)line(c,[[x,38],[x,68]],'#18253a',1);for(let y=39;y<68;y+=7)line(c,[[20,y],[52,y]],'#18253a',1);}
 if(m==='joint-bolts'){for(const [x,y] of [[23,40],[49,40],[24,63],[48,63]])ellipse(c,x,y,2.3,2.3,'#e6dcae',INK,1);}
 if(m==='wing-covers'){poly(c,[[20,37],[10,29],[12,55],[22,60]],'#c94e4c');poly(c,[[51,37],[62,29],[60,55],[50,60]],'#c94e4c');}
 if(m==='frown'){line(c,[[27,33],[36,29],[45,33]],'#33242c',2);}
 if(m==='blue-eyes'){ellipse(c,29,22,3,4,'#5cc6ee');ellipse(c,43,22,3,4,'#5cc6ee');}
 if(m==='white-armor'){rounded(c,20,38,12,13,3,'#f2f2ec');rounded(c,40,38,12,13,3,'#f2f2ec');}
 if(m==='yellow-eyes'){ellipse(c,29,22,3,3,'#f4e36e');ellipse(c,43,22,3,3,'#f4e36e');}
}
function drawProp(c,v,pose,phase,motion){
 const p=v.prop;
 const armAngle=motion?.armFront??0,handX=51+Math.cos(armAngle)*23,handY=42+Math.sin(armAngle)*23;
 c.save();c.translate(handX-51,handY-42);
 if(p.includes('sword')||p==='thin-sword'||p==='gold-sword'||p==='dark-sword'){
  const swing=motion?.weapon??(pose==='jab'||pose.startsWith('strong')||pose.startsWith('smash')||pose.startsWith('special-')?-.8:pose==='run' ? .18 : 0);
  c.save();c.translate(51,42);c.rotate(swing-.25);
  poly(c,[[0,3],[5,-1],[8,-34],[4,-39],[0,-32]],'#d8edf7',INK,1.5);c.fillStyle=v.accent;c.fillRect(-2,0,12,4);c.fillStyle='#eee0a6';c.fillRect(3,-4,3,9);c.restore();
 }
 if(p.includes('shield')){poly(c,[[12,43],[23,39],[25,60],[18,69],[11,60]],'#7cadd2');c.fillStyle=v.accent;c.fillRect(16,48,7,3);}
 if(p.includes('cannon')||p==='blaster'||p==='rifle'||p==='energy-rifle'||p==='twin-pistols'){
  rounded(c,45,43,20,11,2,'#56657c');c.fillStyle=v.accent;c.fillRect(60,46,7,4);c.fillStyle='#9ce9f5';c.fillRect(54,44,4,3);
 }
 if(p==='staff'||p==='crystal-staff'||p==='spellbook'){line(c,[[53,32],[62,70]],'#ae8a5b',3);ellipse(c,53,30,6,6,v.accent);}
 if(p==='bat'||p==='legal-file'||p==='map'){rounded(c,49,40,7,31,2,p==='bat'?'#9b6946':'#52729b');}
 if(p==='bomb'||p==='clay-pigeon'){ellipse(c,57,45,8,8,'#252e3d');c.fillStyle='#e75e50';c.fillRect(54,35,6,4);}
 if(p==='arm-cannon'){rounded(c,45,38,22,18,4,'#718ba2');ellipse(c,65,47,5,7,v.accent);}
 if(p==='bolt-tail'||p==='tiny-bolt-tail')poly(c,[[49,56],[58,51],[55,58],[66,60],[57,65],[53,61]],'#efd94b');
 if(p==='red-tie')poly(c,[[34,35],[40,35],[42,50],[36,56],[31,50]],'#d64e4e');
 if(p==='gloves'){ellipse(c,13,44,8,8,'#e5d45c');ellipse(c,59,44,8,8,'#e5d45c');}
 if(p==='long-hair'||p==='two-tails'){
  line(c,[[25,22],[15,33],[9,46]],v.color,6);if(p==='two-tails')line(c,[[46,23],[58,34],[66,46]],v.color,6);
 }
 if(p.includes('hammer')){
  line(c,[[49,43],[61,72]],'#8a6744',4);rounded(c,48,35,18,13,3,'#c8d4df');c.fillStyle=v.accent;c.fillRect(50,38,14,3);
 }
 if(p==='parasol'){
  line(c,[[48,36],[57,73]],'#8d6849',3);poly(c,[[34,38],[43,25],[55,27],[65,40],[50,37]],'#ed6e91');line(c,[[34,38],[50,37],[65,40]],'#fff0ce',1);
 }
 if(p==='pill'){
  c.save();c.translate(57,48);c.rotate(-.55);rounded(c,-5,-11,10,22,5,'#f4f4ec');c.fillStyle='#e45d67';c.fillRect(-5,-11,10,11);c.strokeStyle=INK;c.lineWidth=1.5;c.strokeRect(-5,-11,10,22);c.restore();
 }
 if(p==='yo-yo'){
  line(c,[[48,34],[57,48],[56,61]],'#e6e3d4',1.5);ellipse(c,57,64,7,7,'#d64d4b');ellipse(c,57,64,3,3,'#f8db65');
 }
 if(p==='wind-ring'){ellipse(c,56,49,11,11,null,'#9be8f2',3);ellipse(c,56,49,6,6,null,v.accent,1.5);}
 if(p==='motor-bike'){
  ellipse(c,49,69,9,9,'#303a4f');ellipse(c,65,69,9,9,'#303a4f');line(c,[[49,69],[55,54],[65,69],[49,69]],'#d94c4c',3);rounded(c,52,48,13,8,2,'#4d6b91');
 }
 if(p==='air-pump'){rounded(c,51,42,9,25,3,'#54768e');line(c,[[56,42],[62,35],[65,36]],'#e5edf3',2);}
 if(p==='flat-tool'){rounded(c,50,39,10,23,2,'#25262c');ellipse(c,55,39,7,4,'#25262c');}
 if(p==='ghost-flame'){poly(c,[[50,55],[47,45],[54,39],[53,31],[61,40],[63,51],[58,58]],'#9cdbff',null);poly(c,[[54,53],[54,45],[58,42],[57,51]],'#eaffff',null);}
 if(p==='dark-flame'){
  const flicker=Math.sin(phase*1.65)*2.5;
  poly(c,[[48,57],[44,49],[49,43],[47,35],[55,40],[58,29],[63,42],[65,51],[60,61]],'#30213f',INK,1);
  poly(c,[[51,55],[49,48],[54,43],[53,36-flicker],[59,44],[61,37],[64,48],[61,56]],'#8749b0',null);
  poly(c,[[55,54],[55,48],[59,44-flicker],[60,51]],'#e5a0ee',null);
  for(let i=0;i<4;i++){const x=49+((i*7+Math.floor(phase*3))%18),y=31+((i*11+Math.floor(phase*5))%23);c.fillStyle=i%2?'#bf72dc':'#f2c8fa';c.fillRect(Math.round(x/2)*2,Math.round(y/2)*2,2,2);}
 }
 if(p==='green-shorts'){c.fillStyle='#42975a';c.fillRect(22,61,26,9);c.fillStyle='#e6d878';c.fillRect(22,61,26,2);}
 if(p==='white-crescent'){ellipse(c,17,54,6,8,'#f1eee5',null);}
 if(p==='boots'||p==='slippers'||p==='red-feet'||p==='feet'){const shoe=p==='red-feet'?'#dc4c43':p==='boots'?'#3c4154':p==='feet'?'#d95877':'#e8c4a8';rounded(c,22,72,14,6,2,shoe);rounded(c,40,72,14,6,2,shoe);if(p==='feet'){c.fillStyle='#f4a4b5';c.fillRect(24,73,9,2);c.fillRect(42,73,9,2);}}
 if(p==='chest-spike'||p==='horn'){poly(c,[[34,45],[38,32],[41,46]],'#e5d4a5');}
 if(p==='back-spikes'){for(let i=0;i<4;i++)poly(c,[[19+i*8,47],[22+i*8,34],[26+i*8,48]],v.accent);}
 if(p==='mech-legs'||p==='base-treads'){rounded(c,20,70,15,7,2,'#78899a');rounded(c,39,70,15,7,2,'#78899a');}
 if(p==='aura'){ellipse(c,36,46,25,29,null,v.accent,2);ellipse(c,36,46,20,24,null,v.light,1);}
 if(p==='round-hands'){ellipse(c,12,47,7,7,v.color);ellipse(c,60,47,7,7,v.color);}
 if(p==='long-limbs'){line(c,[[18,40],[9,58],[11,70]],v.color,6);line(c,[[52,40],[63,58],[61,70]],v.color,6);}
 if(p==='speed-trail'){poly(c,[[12,42],[25,37],[18,48],[29,46],[12,58]],v.accent,null);poly(c,[[8,54],[18,51],[13,61]],v.light,null);}
 if(p==='tail-blade'||p==='long-tail'){poly(c,[[42,54],[53,58],[62,68],[58,73],[50,67],[41,64]],v.accent);if(p==='tail-blade')poly(c,[[58,68],[69,61],[63,75]],'#d7e5ef');}
 if(p==='stretch-arms'){line(c,[[17,44],[10,48],[15,54],[8,60]],v.color,6);line(c,[[54,44],[62,48],[57,54],[65,60]],v.color,6);ellipse(c,8,60,5,5,'#f2d5b9');ellipse(c,65,60,5,5,'#f2d5b9');}
 if(p==='magic-sleeve'){poly(c,[[48,39],[61,40],[66,51],[58,58],[49,52]],v.accent);for(let i=0;i<3;i++)ellipse(c,57+i*2,45+i*3,2,2,'#f6e59e',null);}
 if(p==='spin-shoes'){for(const x of [16,55]){rounded(c,x,70,12,7,3,'#d84a45');line(c,[[x+2,68],[x+10,68]],'#f4e7d4',2);}}
 if(p==='cube'){c.save();c.translate(57,48);poly(c,[[0,-10],[10,-5],[10,7],[0,12],[-10,7],[-10,-5]],'#58a8d4');line(c,[[-10,-5],[0,0],[10,-5]],'#e8f5ff',2);line(c,[[0,0],[0,12]],'#e8f5ff',2);c.restore();}
 if(p==='tiny-feet'){ellipse(c,28,78,5,3,'#d64c4a');ellipse(c,44,78,5,3,'#d64c4a');}
 if(p==='gold-aura'){ellipse(c,36,45,25,28,null,'#f3d36c',2);for(let i=0;i<6;i++){const x=12+i*9;poly(c,[[x,22],[x+3,15],[x+4,25]],'#ffe9a2',null);}}
 if(p==='gold-rings'){ellipse(c,19,47,7,8,null,'#efcf63',3);ellipse(c,56,47,7,8,null,'#efcf63',3);}
 if(p==='spiked-bracelets'){rounded(c,10,40,11,12,2,'#b6c0ca');rounded(c,51,40,11,12,2,'#b6c0ca');for(let i=0;i<3;i++){poly(c,[[11+i*4,40],[13+i*4,32],[15+i*4,40]],'#f1e8c7');poly(c,[[52+i*3,40],[54+i*3,32],[56+i*3,40]],'#f1e8c7');}}
 if(p==='floating-gloves'){ellipse(c,11,44,9,9,'#f0d2b4');ellipse(c,62,48,9,9,'#f0d2b4');}
 if(p==='spring-arms'){line(c,[[18,43],[10,37],[16,31],[8,25]],'#9aaec5',5);line(c,[[54,43],[62,37],[56,31],[64,25]],'#9aaec5',5);}
 if(p==='leaf-sprout'||p==='leaf-arms'||p==='leaf-tail'){poly(c,[[51,48],[60,31],[66,39],[60,51]],'#59ad67');poly(c,[[16,48],[7,34],[18,37],[24,50]],'#59ad67');}
 if(p==='claws'||p==='claw-arms'){for(let i=0;i<3;i++)poly(c,[[54+i*3,46],[60+i*3,42],[58+i*3,53]],'#e5e8d6');}
 if(p==='scarf'||p==='torn-headband'){poly(c,[[39,32],[56,36],[65,46],[54,42],[48,39]],'#d94e52');}
 c.restore();
}
function drawFace(c,v,elapsed=0){
 const blink=(elapsed+(v.blinkOffset||0))%4.2>4.02;
 if(v.species==='robot'||v.species==='robot-hero'||v.species==='toy-robot'){
  rounded(c,26,18,20,11,2,'#18243c');c.fillStyle=v.accent;c.fillRect(30,22,4,3);c.fillRect(39,22,4,3);return;
 }
 if(v.species==='puff'||v.species==='orb'){if(blink){line(c,[[26,35],[31,35]],'#202238',2);line(c,[[40,35],[45,35]],'#202238',2);}else{ellipse(c,29,34,2.8,5,'#202238',null);ellipse(c,43,34,2.8,5,'#202238',null);}ellipse(c,24,40,4,2.5,'#e97891',null);ellipse(c,48,40,4,2.5,'#e97891',null);return;}
 if(v.species==='mouse'){if(blink){line(c,[[26,23],[32,23]],'#3a2a28',2);line(c,[[41,23],[47,23]],'#3a2a28',2);}else{ellipse(c,29,23,2.6,4,'#3a2a28',null);ellipse(c,44,23,2.6,4,'#3a2a28',null);}return;}
 if(v.species==='plant-monster'){if(blink){line(c,[[25,25],[33,25]],INK,2);line(c,[[40,25],[48,25]],INK,2);}else{ellipse(c,29,25,3,4,INK,null);ellipse(c,44,25,3,4,INK,null);}line(c,[[27,34],[35,37],[44,33]],'#4a252c',2);return;}
 if(v.species==='skeleton'){if(blink){line(c,[[26,20],[34,20]],INK,2);line(c,[[39,20],[47,20]],INK,2);}else{ellipse(c,30,20,3.4,4,INK,null);ellipse(c,43,20,3.4,4,INK,null);ellipse(c,43,20,1.4,2,v.accent,null);}c.fillStyle=INK;c.fillRect(29,30,15,3);return;}
 if(v.species==='flat'){return;}
 if(v.species==='block'){c.fillStyle=INK;c.fillRect(27,25,4,4);c.fillRect(42,25,4,4);return;}
 if(blink){line(c,[[27,23],[34,23]],INK,2);line(c,[[40,23],[47,23]],INK,2);}else{c.fillStyle=INK;c.fillRect(29,21,3,4);c.fillRect(42,21,3,4);c.fillStyle=WHITE;c.fillRect(30,21,1,1);c.fillRect(43,21,1,1);}
 c.fillStyle='#5a3036';c.fillRect(34,31,9,2);
 if(v.prop==='mustache'||v.prop==='angular-moustache')poly(c,[[28,29],[35,32],[36,29],[43,32],[48,28],[43,35],[36,34],[30,35]],'#4d3327',null);
}
function drawFaceIdentity(c,v,elapsed=0){
 const id=v.id,ink='#292631',skin='#f2c9a9',blue='#65d8ff',red='#d94c4c';
 const brow=(x1,y1,x2,y2,color=ink,width=2)=>line(c,[[x1,y1],[x2,y2]],color,width);
 const pupil=(x,y,color='#fff4d9')=>ellipse(c,x,y,1.15,1.4,color,null);
 const cheek=(x,y,color='#d96c72')=>ellipse(c,x,y,2.4,1.4,color,null);
 if(['mario','luigi','dr-mario'].includes(id)){
  brow(26,17,33,16,id==='luigi'?'#68422f':ink,2);brow(39,16,46,17,id==='luigi'?'#68422f':ink,2);
  if(id==='dr-mario'){ellipse(c,29,22,5,5,null,'#d9e5ed',1.3);ellipse(c,43,22,5,5,null,'#d9e5ed',1.3);line(c,[[34,22],[38,22]],'#d9e5ed',1.2);}
  else {pupil(30,22);pupil(43,22);cheek(23,29,'#e99a87');cheek(49,29,'#e99a87');}
 }
 if(id==='ness'||id==='lucas'){
  brow(26,17,33,18,'#76513b',1.6);brow(40,18,47,17,'#76513b',1.6);
  ellipse(c,36,26,1.6,1.8,'#d99c78',null);
  for(const x of [25,29,43,47])ellipse(c,x,29,1,1,'#bd7665',null);
  if(id==='lucas'){brow(27,15,34,14,'#a16b3c',1.5);brow(40,14,46,15,'#a16b3c',1.5);}
 }
 if(id==='peach'||id==='chun-li'||id==='shantae'||id==='nega-shantae'||id==='ashley'){
  const eye=id==='ashley'?'#a83650':'#4d3543';
  for(const x of [28,44]){
   line(c,[[x-3,20],[x,18],[x+3,20]],eye,1.4);
   ellipse(c,x,22,1.7,2.8,eye,null);ellipse(c,x+.5,22,0.7,1.2,'#fff4e4',null);
  }
  line(c,[[33,32],[36,33],[39,32]],id==='ashley'?'#8f3548':'#a64c65',1.3);
  cheek(24,30,'#e98d9d');cheek(48,30,'#e98d9d');
  if(id==='chun-li'){brow(27,16,33,15,'#25283b',1.5);brow(40,15,46,16,'#25283b',1.5);}
  if(id==='shantae'||id==='nega-shantae'){line(c,[[30,34],[36,36],[42,34]],id==='shantae'?'#8b3f62':'#5b2c65',1.5);}
 }
 if(id==='marth'||id==='link'||id==='toon-link'||id==='dark-link'){
  brow(26,17,33,16,id==='dark-link'?'#6b2939':'#463a35',1.7);brow(40,16,47,17,id==='dark-link'?'#6b2939':'#463a35',1.7);
  ellipse(c,30,22,1.7,2.5,id==='dark-link'?'#c94752':'#527db2',null);
  ellipse(c,43,22,1.7,2.5,id==='dark-link'?'#c94752':'#527db2',null);
  if(id==='marth'){line(c,[[33,31],[36,32],[39,31]],'#9c5a5a',1.2);}
 }
 if(id==='ganondorf'){
  brow(25,17,34,20,'#3c2639',3);brow(39,20,48,17,'#3c2639',3);
  c.fillStyle='#db454c';c.fillRect(28,22,5,2);c.fillRect(40,22,5,2);
  line(c,[[49,20],[46,29],[50,32]],'#7b3947',1.5);
 }
 if(id==='wario'||id==='waluigi'){
  brow(25,17,34,19,'#4b302c',2.5);brow(39,19,48,17,'#4b302c',2.5);
  ellipse(c,29,22,2.2,2.8,'#25212b',null);ellipse(c,43,22,2.2,2.8,'#25212b',null);
  line(c,[[30,37],[36,39],[43,36]],'#5a2630',2);
  for(const x of [25,47])cheek(x,30,'#c97e72');
 }
 if(id==='captain-falcon'||id==='mach-rider'||id==='saki'){
  rounded(c,23,18,27,8,2,id==='saki'?'#263e62':'#1a2b40','#a7dce8',1);
  c.fillStyle='#bffaff';c.fillRect(27,20,18,2);
  if(id==='captain-falcon')c.fillStyle='#e9c24e';
 }
 if(id==='snake'){
  brow(26,17,34,17,'#4c463a',2.4);brow(39,17,47,18,'#4c463a',2.4);
  line(c,[[27,30],[30,32],[33,30],[36,32],[39,30],[42,32],[45,30]],'#765c49',1.4);
  line(c,[[24,25],[28,24]],'#b19a79',1);
 }
 if(id==='ryu'||id==='evil-ryu'||id==='little-mac'){
  brow(25,17,34,19,id==='evil-ryu'?'#53252e':'#47352f',2.8);brow(39,19,48,17,id==='evil-ryu'?'#53252e':'#47352f',2.8);
  c.fillStyle=id==='evil-ryu'?'#f14e5c':'#382b27';c.fillRect(29,22,4,2);c.fillRect(41,22,4,2);
  if(id==='ryu'||id==='evil-ryu')line(c,[[46,24],[49,29],[46,32]],'#a96e5b',1.3);
  else {for(const x of [25,29,43,47])ellipse(c,x,30,1,1,'#b77768',null);line(c,[[32,34],[36,35],[40,34]],'#6a3836',1.4);}
 }
 if(id==='goku'||id==='vegeta'){
  brow(25,17,34,20,'#302a2c',3);brow(39,20,48,17,'#302a2c',3);
  c.fillStyle='#211f26';c.fillRect(29,22,4,2);c.fillRect(41,22,4,2);
  line(c,[[31,33],[36,34],[41,33]],'#7a3b39',1.4);
  if(id==='goku'){cheek(23,29,'#d28e71');cheek(49,29,'#d28e71');}
  else{line(c,[[31,18],[36,21],[41,18]],'#2b2529',2);}
 }
 if(id==='dante'||id==='phoenix-wright'){
  brow(25,16,34,17,'#493c38',2);brow(39,17,48,16,'#493c38',2);
  if(id==='phoenix-wright'){line(c,[[31,34],[36,36],[42,34]],'#8c4444',1.6);pupil(30,22);pupil(43,22);}
  else {line(c,[[44,23],[47,27],[44,30]],'#a55e56',1.2);}
 }
 if(id==='tingle'){
  ellipse(c,29,22,3.1,3.5,'#fff7e8',null);ellipse(c,43,22,3.1,3.5,'#fff7e8',null);
  ellipse(c,30,22,1.2,2,'#25242a',null);ellipse(c,44,22,1.2,2,'#25242a',null);
  cheek(23,30,'#e56e75');cheek(49,30,'#e56e75');ellipse(c,36,28,2.2,2.2,'#e3a47f',null);
 }
 if(id==='sans'){
  ellipse(c,42,21,3.4,4.2,blue,null);ellipse(c,42,21,1.4,2.3,'#fff8d7',null);
  ellipse(c,30,21,3.4,4.2,'#161b2b',null);
  c.fillStyle='#30303b';c.fillRect(28,29,17,5);c.fillStyle='#f3f0df';
  for(let x=29;x<44;x+=4)c.fillRect(x,29,2,3);
  c.fillStyle='#3d9ce6';c.fillRect(44,27,2,3);
 }
 if(id==='fox'||id==='falco'||id==='krystal'){
  brow(26,17,33,16,id==='falco'?'#243047':'#4b3a2f',1.5);
  brow(40,16,47,17,id==='falco'?'#243047':'#4b3a2f',1.5);
  ellipse(c,36,29,3.2,2.1,'#e7d5b7',null);
  c.fillStyle='#302a2b';c.fillRect(34,28,4,2);
  line(c,[[29,33],[36,35],[43,33]],'#6c463c',1.3);
 }
 if(id==='bowser'||id==='ridley'||id==='agumon'){
  c.fillStyle=id==='bowser'?'#db4b40':'#2a252c';
  c.fillRect(27,19,6,2);c.fillRect(40,19,6,2);
  ellipse(c,28,22,1.6,2.2,'#f6f0dc',null);ellipse(c,44,22,1.6,2.2,'#f6f0dc',null);
  if(id==='agumon'){ellipse(c,36,30,2,2,'#342b2a',null);line(c,[[31,34],[41,34]],'#603d36',1);}
  else if(id==='bowser'){poly(c,[[31,31],[36,36],[42,31]],'#5b292f',null);}
 }
 if(id==='donkey-kong'||id==='banjo-kazooie'||id==='crash'||id==='knuckles'){
  brow(25,17,34,18,'#342a27',2);brow(39,18,48,17,'#342a27',2);
  ellipse(c,36,27,5,3.5,'#f0e1ca',null);
  ellipse(c,34,27,1.1,1,'#322b2d',null);ellipse(c,38,27,1.1,1,'#322b2d',null);
  if(id==='crash'){line(c,[[31,34],[36,36],[42,33]],'#743a31',1.5);}
 }
 if(id==='mewtwo'||id==='lucario'){
  c.fillStyle=id==='mewtwo'?'#5d4b78':'#263b69';c.fillRect(27,21,7,2);c.fillRect(40,21,7,2);
  c.fillStyle=id==='mewtwo'?'#e2c9f7':'#d2eff8';c.fillRect(29,22,3,2);c.fillRect(42,22,3,2);
 }
 if(id==='mega-man'||id==='rob'||id==='bomberman'||id==='sukapon'){
  c.fillStyle=id==='rob'?'#e8494c':'#8be9f3';c.fillRect(27,22,7,3);c.fillRect(40,22,7,3);
  c.fillStyle='#f5f6ef';c.fillRect(29,22,2,1);c.fillRect(42,22,2,1);
 }
 if(id==='samus'){
  c.fillStyle='#132b45';c.fillRect(25,18,23,8);c.fillStyle='#9df2fa';c.fillRect(27,20,19,3);c.fillStyle='#e9faf8';c.fillRect(29,20,3,1);
 }
 if(id==='yoshi'){
  ellipse(c,32,22,2,3,'#1d2830',null);ellipse(c,40,22,2,3,'#1d2830',null);
  ellipse(c,35,30,1.3,1.3,'#3e3431',null);ellipse(c,39,30,1.3,1.3,'#3e3431',null);
  cheek(24,29,'#e86d77');cheek(48,29,'#e86d77');
 }
 if(id==='kirby'||id==='jigglypuff'){
  ellipse(c,29,34,2.5,5,'#202238',null);ellipse(c,43,34,2.5,5,'#202238',null);
  ellipse(c,30,33,1,1.7,'#fff',null);ellipse(c,44,33,1,1.7,'#fff',null);
  cheek(22,41,'#ee7b95');cheek(50,41,'#ee7b95');
  line(c,[[34,42],[36,43],[39,42]],'#9e4e65',1.2);
 }
 if(id==='pikachu'||id==='pichu'){
  ellipse(c,29,22,2.5,3.4,'#292c31',null);ellipse(c,43,22,2.5,3.4,'#292c31',null);
  ellipse(c,30,21,1,1.2,'#fff',null);ellipse(c,44,21,1,1.2,'#fff',null);
  cheek(22,33,'#e64d49');cheek(50,33,'#e64d49');ellipse(c,36,30,1.1,1.1,'#34272a',null);
 }
 if(id==='ice-climbers'){
  brow(27,19,33,19,'#584a46',1.7);brow(40,19,46,19,'#584a46',1.7);
  ellipse(c,30,23,1.7,2.2,'#1f2737',null);ellipse(c,43,23,1.7,2.2,'#1f2737',null);
  line(c,[[31,31],[36,32],[41,31]],'#8e5860',1.2);
  c.fillStyle='#f4f1e9';for(let x=23;x<=48;x+=5)c.fillRect(x,14,3,2);
 }
 if(id==='mr-game-watch'){
  c.fillStyle='#fff2b1';c.fillRect(28,22,5,3);c.fillRect(41,22,5,3);
  c.fillStyle='#111a24';c.fillRect(30,23,2,2);c.fillRect(43,23,2,2);
 }
 if(id==='meta-knight'){
  c.fillStyle='#1b2235';c.fillRect(24,18,25,12);
  c.fillStyle='#f3d36f';c.fillRect(27,22,7,2);c.fillRect(40,22,7,2);
  c.fillStyle='#e5c65e';c.fillRect(35,31,3,3);
 }
 if(id==='sonic'||id==='shadow'){
  ellipse(c,29,22,4,3.5,'#f5f3e9',null);ellipse(c,43,22,4,3.5,'#f5f3e9',null);
  c.fillStyle=id==='shadow'?'#e3414a':'#3b9a66';c.fillRect(29,21,3,4);c.fillRect(42,21,3,4);
  ellipse(c,36,30,2,1.7,'#252832',null);
 }
 if(id==='olimar'){
  ellipse(c,36,23,2.2,3,'#342c36',null);ellipse(c,36,22,1,1,'#fff',null);
  c.fillStyle='#a44d45';c.fillRect(32,30,8,2);
 }
 if(id==='pac-man'){
  ellipse(c,44,20,2,2,'#1d2530',null);ellipse(c,44,20,0.8,.8,'#fff',null);
 }
 if(id==='duck-hunt'){
  ellipse(c,31,23,2,2.5,'#29242c',null);ellipse(c,44,22,2.5,3,'#29242c',null);
  poly(c,[[46,28],[57,30],[47,34]],'#d9a34d',INK,.8);
  ellipse(c,26,30,2.2,1.6,'#a45d4d',null);
 }
 if(id==='ristar'){
  for(const x of [29,43]){ellipse(c,x,24,2.8,3.8,'#f9eea3',null);ellipse(c,x,24,1.1,2,'#282a36',null);}
  ellipse(c,36,33,2,2,'#df7d68',null);
 }
 if(id==='toad'){
  ellipse(c,29,23,2,3,'#2b2930',null);ellipse(c,43,23,2,3,'#2b2930',null);
  cheek(23,30,'#d96b78');cheek(49,30,'#d96b78');
 }
 if(id==='tails'){
  ellipse(c,29,22,2.4,3,'#2b2930',null);ellipse(c,43,22,2.4,3,'#2b2930',null);
  ellipse(c,36,30,5,3.5,'#f0e4d1',null);ellipse(c,36,29,1.4,1.2,'#302833',null);
 }
 if(id==='gooey'){
  ellipse(c,29,24,2.7,3.3,'#fff8ef',null);ellipse(c,43,24,2.7,3.3,'#fff8ef',null);
  ellipse(c,30,24,1.1,2,'#262534',null);ellipse(c,44,24,1.1,2,'#262534',null);
  line(c,[[29,34],[36,37],[44,34]],'#ed8aa6',1.4);
 }
 if(id==='weegee'){
  c.fillStyle='#17202d';c.fillRect(27,21,7,3);c.fillRect(40,21,7,3);
  c.fillStyle='#f3e9d3';c.fillRect(29,22,2,1);c.fillRect(42,22,2,1);
  line(c,[[29,33],[36,30],[43,33]],'#302b36',2);
 }
 if(id==='porky'){
  rounded(c,24,15,25,14,4,'#26354c','#9caebe',1.2);
  c.fillStyle='#e95b63';c.fillRect(29,20,5,3);c.fillRect(40,20,5,3);
  c.fillStyle='#e3f6ff';c.fillRect(32,21,2,1);c.fillRect(42,21,2,1);
 }
 if(id==='rayman'){
  ellipse(c,29,22,2.2,3,'#fff8ef',null);ellipse(c,43,22,2.2,3,'#fff8ef',null);
  ellipse(c,30,22,1,2,'#242636',null);ellipse(c,44,22,1,2,'#242636',null);
  line(c,[[32,33],[36,35],[40,33]],'#542e42',1.3);
 }
 if(id==='geno'){
  c.fillStyle='#161d31';c.fillRect(25,19,23,9);
  c.fillStyle='#f0d36e';c.fillRect(29,22,5,2);c.fillRect(40,22,5,2);
  c.fillStyle='#f6e9c7';c.fillRect(33,31,6,2);
 }
 if(id==='snivy'){
  ellipse(c,30,23,2.8,3.6,'#f5f4dc',null);ellipse(c,43,23,2.8,3.6,'#f5f4dc',null);
  ellipse(c,31,23,1.1,2.3,'#3b6a54',null);ellipse(c,44,23,1.1,2.3,'#3b6a54',null);
  line(c,[[32,34],[37,35],[42,33]],'#387c57',1.2);
 }
 if(id==='petey-piranha'){
  ellipse(c,29,22,3,4,'#fff5df',null);ellipse(c,43,22,3,4,'#fff5df',null);
  ellipse(c,30,22,1.4,2.3,'#222632',null);ellipse(c,44,22,1.4,2.3,'#222632',null);
  c.fillStyle='#f4f1dc';for(let x=29;x<=44;x+=5)c.fillRect(x,33,3,4);
 }
 if(id==='klonoa'){
  ellipse(c,29,22,2.5,3.4,'#fff3db',null);ellipse(c,43,22,2.5,3.4,'#fff3db',null);
  ellipse(c,30,22,1.2,2.1,'#2d3240',null);ellipse(c,44,22,1.2,2.1,'#2d3240',null);
  cheek(23,30,'#e68a90');cheek(49,30,'#e68a90');
 }
 if(id==='tetromino'){
  c.fillStyle='#f3f3e9';c.fillRect(28,23,5,3);c.fillRect(41,23,5,3);
  c.fillStyle='#202b3c';c.fillRect(30,24,2,2);c.fillRect(43,24,2,2);
 }
 if(id==='black-mage'){
  c.fillStyle='#e6c55a';c.fillRect(27,22,7,3);c.fillRect(40,22,7,3);
  c.fillStyle='#fff4be';c.fillRect(29,22,2,1);c.fillRect(42,22,2,1);
 }
 if(id==='heracross'){
  ellipse(c,29,22,2.2,3,'#fff0c9',null);ellipse(c,43,22,2.2,3,'#fff0c9',null);
  ellipse(c,30,22,1,2,'#222b38',null);ellipse(c,44,22,1,2,'#222b38',null);
 }
 if(id==='goomba'){
  ellipse(c,29,23,3,4,'#fff4da',null);ellipse(c,43,23,3,4,'#fff4da',null);
  ellipse(c,30,24,1.2,2.3,'#222532',null);ellipse(c,44,24,1.2,2.3,'#222532',null);
  brow(25,18,34,20,'#694635',2);brow(39,20,48,18,'#694635',2);
 }
 if(id==='patamon'){
  ellipse(c,29,24,2.7,3.5,'#423c3e',null);ellipse(c,43,24,2.7,3.5,'#423c3e',null);
  ellipse(c,30,23,1,'#fff',null);ellipse(c,44,23,1,'#fff',null);
  line(c,[[31,34],[36,36],[41,34]],'#93756e',1.3);
 }
 if(id==='balloon-fighter'){
  ellipse(c,29,23,2.5,3.3,'#273044',null);ellipse(c,43,23,2.5,3.3,'#273044',null);
  c.fillStyle='#dae7ed';c.fillRect(25,17,23,4);c.fillStyle='#bb3f4d';c.fillRect(27,18,19,2);
 }
 if(id==='scizor'){
  c.fillStyle='#262e3d';c.fillRect(26,20,8,3);c.fillRect(39,20,8,3);
  c.fillStyle='#f6e2a1';c.fillRect(28,21,4,2);c.fillRect(41,21,4,2);
 }

 if(id==='mario'||id==='luigi'||id==='dr-mario'){} // Their moustache and cap details are composed in separate passes.
}
function drawFaceExpression(c,v,state,phase){
 const id=v.id,attack=state.startsWith('attack-')||state==='jab'||state==='jab2'||state==='jab3'||state==='rapid'||state.includes('smash')||state.startsWith('strong')||state.startsWith('air')||state.startsWith('special-');
 const hurt=state==='hurt'||state==='launch'||state==='ko',victory=state==='victory';
 const ink='#292631',white='#fff7e7';
 if(hurt){
  if(id==='sans'){
   ellipse(c,43,22,4.2,5,'#72d8ff',null);ellipse(c,43,22,1.7,2.4,'#fff',null);
  }else{
   line(c,[[25,17],[34,19]],'#9c3346',2.5);line(c,[[39,19],[48,17]],'#9c3346',2.5);
   ellipse(c,30,22,2.3,1.2,white,null);ellipse(c,43,22,2.3,1.2,white,null);
  }
  ellipse(c,36,33,4.2,3.4,'#34242c',null);
 }else if(attack){
  const brow=id==='goku'||id==='vegeta'||id==='ryu'||id==='evil-ryu'||id==='little-mac'||id==='sonic'||id==='shadow'?'#31262a':ink;
  line(c,[[25,18],[34,15]],brow,2.4);line(c,[[39,15],[48,18]],brow,2.4);
  if(id==='sans'||id==='mewtwo'||id==='geno'){
   ellipse(c,id==='sans'?43:30,22,3.2,4.2,id==='sans'?'#65d8ff':id==='mewtwo'?'#cda7ff':'#f5d66f',null);
  }else{
   line(c,[[31,34],[36,32],[41,34]],'#5b3035',1.6);
  }
 }else if(victory){
  line(c,[[26,18],[33,16]],'#3c2b2b',1.5);line(c,[[40,16],[47,18]],'#3c2b2b',1.5);
  if(id==='sans'){
   ellipse(c,43,21,3.5,4.5,'#75e4ff',null);ellipse(c,43,21,1.4,2.2,white,null);
  }else{
   line(c,[[30,33],[36,36],[43,33]],'#8d4651',2);
   ellipse(c,23,29,2.4,1.4,'#e58e86',null);ellipse(c,49,29,2.4,1.4,'#e58e86',null);
  }
 }
 if(id==='sonic'||id==='shadow'){
  if(attack||victory){line(c,[[27,18],[33,16]],'#273b52',2);line(c,[[40,16],[46,18]],'#273b52',2);}
 }
 if(id==='mewtwo'&&(attack||state.startsWith('taunt-'))){
  ellipse(c,30,22,2.2,3.1,'#d6a9ff',null);ellipse(c,43,22,2.2,3.1,'#d6a9ff',null);
  c.globalAlpha=.45+.35*Math.sin(phase*1.6);ellipse(c,36,26,13,9,null,'#d9b9ff',1);c.globalAlpha=1;
 }
 if((id==='goku'||id==='vegeta')&&attack){
  c.fillStyle='#fff0b2';c.fillRect(27,21,5,2);c.fillRect(40,21,5,2);
 }
 if(id==='bowser'||id==='ridley'){
  if(attack||state.startsWith('special-')){
   line(c,[[24,17],[34,20]],'#39252c',3);line(c,[[39,20],[49,17]],'#39252c',3);
   c.fillStyle=id==='bowser'?'#ed563d':'#c8a7d4';c.fillRect(28,22,5,2);c.fillRect(40,22,5,2);
   poly(c,[[29,32],[34,35],[37,31],[41,35],[46,31],[42,39],[35,38]],'#f0e2c8',INK,1);
  }else if(victory){
   line(c,[[26,18],[33,15]],'#39252c',2);line(c,[[40,15],[47,18]],'#39252c',2);
   poly(c,[[29,31],[36,35],[43,31],[40,37],[33,37]],'#f0e2c8',INK,1);
  }
 }
 if(id==='yoshi'){
  if(attack){ellipse(c,31,22,2.7,2.2,'#202c2f',null);ellipse(c,41,22,2.7,2.2,'#202c2f',null);line(c,[[33,31],[36,33],[40,31]],'#68433b',1.5);}
  else if(victory){line(c,[[28,22],[32,24]],'#27333a',2);line(c,[[40,24],[44,22]],'#27333a',2);ellipse(c,36,32,3,2,'#6f4443',null);}
 }
 if(id==='kirby'||id==='jigglypuff'||id==='gooey'){
  if(attack||state.startsWith('special-')){
   ellipse(c,29,22,3.2,5,'#202238',null);ellipse(c,43,22,3.2,5,'#202238',null);
   ellipse(c,36,34,3.8,4.5,'#652e48',null);ellipse(c,36,35,2.3,1.6,'#f28da7',null);
  }else if(victory){
   line(c,[[25,23],[30,20],[34,23]],'#202238',2);line(c,[[39,23],[43,20],[48,23]],'#202238',2);
   line(c,[[31,34],[36,37],[42,34]],'#8b466e',1.6);
  }
 }
 if(id==='pikachu'||id==='pichu'){
  const glow=.55+.35*Math.sin(phase*2.6);
  if(attack||state.startsWith('special-')){
   c.globalAlpha=glow;ellipse(c,23,29,6,5,null,'#ffe36b',2);ellipse(c,49,29,6,5,null,'#ffe36b',2);c.globalAlpha=1;
   line(c,[[26,17],[33,15]],'#3a2a28',2.2);line(c,[[40,15],[47,17]],'#3a2a28',2.2);
  }else if(hurt){line(c,[[26,17],[34,21]],'#a63f43',2);line(c,[[40,21],[48,17]],'#a63f43',2);}
 }
 if(id==='fox'||id==='falco'||id==='duck-hunt'){
  if(attack){line(c,[[25,18],[34,15]],'#293144',2.4);line(c,[[39,15],[48,18]],'#293144',2.4);line(c,[[31,34],[36,36],[42,33]],'#694b43',1.5);}
  if(hurt){ellipse(c,30,22,2.5,1.5,'#fff3dc',null);ellipse(c,43,22,2.5,1.5,'#fff3dc',null);}
 }
 if(id==='meta-knight'){
  const eye=attack||state.startsWith('special-')?'#b7f6ff':'#75d6f3';
  c.fillStyle=eye;c.fillRect(27,20,7,2);c.fillRect(39,20,7,2);
  if(attack||victory){c.globalAlpha=.65+.25*Math.sin(phase*2);c.fillRect(29,23,3,1);c.fillRect(41,23,3,1);c.globalAlpha=1;}
 }
 if(id==='mewtwo'){
  if(attack||state.startsWith('special-')){
   ellipse(c,30,22,2.7,3.8,'#d9b7ff',null);ellipse(c,43,22,2.7,3.8,'#d9b7ff',null);
   c.globalAlpha=.55+.3*Math.sin(phase*2);ellipse(c,36,29,12,7,null,'#c5a2f0',1.3);c.globalAlpha=1;
  }else if(victory){line(c,[[26,20],[33,18]],'#49345c',2);line(c,[[40,18],[47,20]],'#49345c',2);}
 }
 if(id==='goomba'){
  if(attack||hurt){line(c,[[24,20],[33,23]],'#37252b',2.7);line(c,[[39,23],[48,20]],'#37252b',2.7);poly(c,[[29,34],[36,31],[43,34],[40,37],[32,37]],'#f0e3d1',INK,1);}
  else if(victory){line(c,[[27,20],[33,18]],'#4d332a',1.7);line(c,[[40,18],[46,20]],'#4d332a',1.7);}
 }
 if(id==='pac-man'){
  if(attack||state.startsWith('special-')){poly(c,[[34,31],[46,28],[46,39],[34,35]],'#273042',null);ellipse(c,28,24,2.2,2.5,'#243044',null);}
  else if(victory){ellipse(c,28,25,2,3,'#263044',null);line(c,[[32,34],[38,38],[44,34]],'#8c5533',2);}
 }
 if(id==='black-mage'||id==='geno'){
  if(attack||state.startsWith('special-')){
   c.globalAlpha=.7+.25*Math.sin(phase*2);ellipse(c,29,22,4,2,'#ffe28a',null);ellipse(c,43,22,4,2,'#ffe28a',null);c.globalAlpha=1;
  }
 }
 if(id==='donkey-kong'){
  if(attack){ellipse(c,36,32,6,5,'#352a2b',null);c.fillStyle='#f4ead8';c.fillRect(30,29,12,2);c.fillRect(32,36,8,1);}
  else if(victory){line(c,[[27,33],[36,37],[45,33]],'#32252a',2);}
 }
 if(id==='peach'||id==='chun-li'||id==='shantae'||id==='ashley'){
  if(attack){line(c,[[27,18],[34,16]],'#4d3543',2);line(c,[[39,16],[46,18]],'#4d3543',2);line(c,[[32,34],[36,32],[41,34]],'#8e4055',1.5);}
  else if(victory){line(c,[[26,21],[29,18],[33,21]],'#4d3543',1.5);line(c,[[40,21],[43,18],[47,21]],'#4d3543',1.5);line(c,[[30,33],[36,37],[43,33]],'#a34f67',1.5);}
 }
}
function drawSignatureDetails(c,v,state,phase){
 const id=v.id;
 if(id==='mario'||id==='dr-mario'||id==='luigi'){
  const cap=id==='luigi'?'#369653':'#d9433f';
  poly(c,[[20,16],[23,7],[42,4],[52,11],[56,17],[45,16],[37,13],[27,17]],cap,INK,1.5);
  poly(c,[[20,16],[36,14],[55,17],[51,21],[25,20]],cap,INK,1.2);
  ellipse(c,37,11,4.1,3.5,'#fff4e3',INK,1);
  c.fillStyle=cap;c.font='bold 5px sans-serif';c.textAlign='center';c.fillText(id==='luigi'?'L':'M',37,13);
 }
 if(id==='link'||id==='toon-link'||id==='dark-link'){
  const cap=id==='dark-link'?'#343344':'#3d9859';
  poly(c,[[22,15],[27,6],[42,7],[51,14],[48,19],[36,16],[27,19]],cap,INK,1.3);
  poly(c,[[27,14],[16,17],[8,29],[18,25],[31,18]],cap,INK,1.3);
  poly(c,[[24,18],[17,25],[14,34],[22,29]],'#d6ad79',INK,1);
 }
 if(id==='pikachu'||id==='pichu'){
  poly(c,[[24,13],[18,-3],[29,7]],v.color,INK,1.2);
  poly(c,[[43,11],[56,-2],[51,16]],v.color,INK,1.2);
  poly(c,[[20,1],[18,-3],[22,-1]],'#292b37',null);
  poly(c,[[52,1],[56,-2],[54,3]],'#292b37',null);
  ellipse(c,23,37,4.2,3.2,'#e45b51',null);ellipse(c,49,37,4.2,3.2,'#e45b51',null);
  ellipse(c,36,29,1.5,1.5,INK,null);
 }
 if(id==='sonic'||id==='shadow'){
  const q=id==='shadow'?'#262b39':'#278bc7';
  poly(c,[[27,12],[12,7],[20,20],[8,25],[24,27]],q,INK,1.5);
  poly(c,[[38,11],[54,3],[49,19],[65,24],[45,27]],q,INK,1.5);
  poly(c,[[28,30],[39,30],[46,35],[38,39],[27,37]],'#f1d9b7',INK,1);
 }
 if(id==='samus'){
  rounded(c,22,15,29,9,3,'#78d9e8','#1b3044',1.2);
  c.fillStyle='#d9fbff';c.fillRect(26,18,20,2);
 }
 if(id==='captain-falcon'){
  poly(c,[[24,12],[31,1],[40,8],[47,1],[51,15]],'#e6bf48',INK,1.5);
  rounded(c,24,17,25,5,2,'#8bd9e7',INK,1);
 }
 if(id==='bowser'){
  poly(c,[[23,15],[17,1],[31,8],[36,0],[42,8],[55,1],[49,18]],'#e7d9b5',INK,1.5);
  ellipse(c,36,53,12,9,'#e4c59a',INK,1);
 }
 if(id==='fox'||id==='falco'||id==='krystal'){
  poly(c,[[24,15],[17,1],[31,9]],v.color,INK,1.2);
  poly(c,[[43,10],[56,0],[51,18]],v.color,INK,1.2);
  poly(c,[[39,27],[53,30],[47,35],[36,34]],'#e7d0b2',INK,1);
 }
 if(id==='marth'){
  for(let i=0;i<4;i++)poly(c,[[24+i*6,12],[20+i*6,1-(i%2)*3],[31+i*6,8]],'#416da5',INK,1);
 }

 if(id==='ness'||id==='lucas'){
  poly(c,[[22,14],[26,5],[45,6],[52,15],[48,19],[25,19]],id==='ness'?'#d8b06c':'#e9c36d',INK,1.2);
  c.fillStyle='#e5e2d7';c.fillRect(25,42,22,4);c.fillStyle='#c64d52';c.fillRect(25,47,22,4);c.fillStyle='#e5e2d7';c.fillRect(25,52,22,4);
  if(id==='ness'){rounded(c,15,42,9,19,2,'#a66e48',INK,1);c.fillStyle='#d7b56f';c.fillRect(17,45,5,2);}
  else{poly(c,[[35,10],[40,1],[44,10]],'#d4a84b',INK,1);}
 }
 if(id==='jigglypuff'){
  ellipse(c,36,12,7,5,'#f5c2dc',INK,1.2);poly(c,[[30,13],[25,7],[33,9]],'#f5c2dc',INK,1);poly(c,[[42,13],[48,7],[40,9]],'#f5c2dc',INK,1);
  ellipse(c,36,35,3,2,'#8b466e',null);ellipse(c,28,42,4,2.5,'#ef8ea9',null);ellipse(c,44,42,4,2.5,'#ef8ea9',null);
 }
 if(id==='peach'){
  for(const x of [29,43])ellipse(c,x,10,2.1,2.1,'#6cc1d8','#fff0c7',1);
  poly(c,[[25,39],[36,47],[47,39],[51,67],[21,67]],'#ec92b7',INK,1.2);
  line(c,[[36,49],[36,65]],'#f8d7e5',1.5);ellipse(c,36,46,4,4,'#6ac2df',INK,1);
 }
 if(id==='ice-climbers'){
  ellipse(c,25,17,5,5,'#f4ece0',INK,1);ellipse(c,47,17,5,5,'#f4ece0',INK,1);
  poly(c,[[21,16],[23,5],[36,1],[49,6],[52,16]],'#78a9c8',INK,1.5);
  rounded(c,25,41,23,18,'#7a9fc3',INK,1.5);line(c,[[28,45],[36,51],[45,45]],'#e9f3f4',2);
 }
 if(id==='wario'||id==='waluigi'){
  const purple=id==='waluigi';poly(c,[[20,14],[23,5],[47,5],[54,16]],purple?'#7540a0':'#e2c744',INK,1.5);
  poly(c,[[24,30],[32,33],[37,29],[45,33],[49,28],[43,37],[36,35],[28,36]],'#40302b',null);
  c.fillStyle=purple?'#eee0ed':'#fff0d4';c.fillRect(27,10,18,2);
  if(purple){c.fillStyle='#f1e4d5';c.fillRect(31,60,10,4);}
 }
 if(id==='snake'){
  c.fillStyle='#c9504d';c.fillRect(20,13,34,4);poly(c,[[46,15],[62,20],[52,21]],'#c9504d',null);
  rounded(c,22,39,28,24,'#596c55',INK,1);line(c,[[27,44],[36,51],[45,44]],'#c7d1b7',2);
  c.fillStyle='#d6c38b';c.fillRect(28,61,18,3);c.fillRect(33,59,7,7);
 }
 if(id==='olimar'){
  ellipse(c,36,21,19,19,'rgba(180,229,245,.25)','#e1f4fb',1.5);
  line(c,[[36,10],[36,-5]],'#d94b48',2);ellipse(c,36,-5,3,3,'#d94b48',null);
  c.fillStyle='#e7e9df';c.fillRect(28,41,16,20);c.fillStyle='#d84c4b';c.fillRect(33,43,6,5);
 }
 if(id==='lucario'){
  poly(c,[[24,19],[17,1],[31,13]],'#385b9e',INK,1.2);poly(c,[[45,18],[57,1],[51,22]],'#385b9e',INK,1.2);
  poly(c,[[30,43],[36,34],[42,43],[39,50],[33,50]],'#343d59',INK,1);
  ellipse(c,36,48,4,4,'#c4d8e8',INK,1);
 }
 if(id==='mega-man'){
  rounded(c,20,8,32,24,'#2f78b9',INK,2);ellipse(c,36,11,4,3,'#8be4f0','#e9ffff',1);
  c.fillStyle='#e2f5f7';c.fillRect(25,18,21,3);rounded(c,49,40,17,13,3,'#456c99',INK,1.5);
  c.fillStyle='#a7eef9';c.fillRect(62,44,5,5);
 }
 if(id==='pac-man'){
  ellipse(c,36,39,19,19,'#f4ca46',INK,2);poly(c,[[36,39],[56,29],[56,49]],'#172238',INK,1);
  c.fillStyle='#26324a';c.fillRect(28,25,4,5);
  rounded(c,23,70,12,7,2,'#34394c',INK,1);rounded(c,41,70,12,7,2,'#34394c',INK,1);
 }
 if(id==='duck-hunt'){
  ellipse(c,37,28,13,10,'#b98652',INK,1.5);ellipse(c,45,20,9,8,'#a8794b',INK,1);
  poly(c,[[48,21],[62,25],[49,28]],'#e5b64c',INK,1);ellipse(c,47,18,2,2,'#fff',INK,1);ellipse(c,47,18,1,1,INK,null);
  c.fillStyle='#e6c45c';c.fillRect(26,47,20,4);
 }
 if(id==='ryu'||id==='evil-ryu'||id==='chun-li'){
  c.fillStyle=id==='evil-ryu'?'#8e3541':'#d54c4b';c.fillRect(18,12,36,4);
  poly(c,[[46,15],[63,22],[52,20]],c.fillStyle,null);
  if(id==='chun-li'){ellipse(c,21,13,5,5,'#252f4d',INK,1);ellipse(c,51,13,5,5,'#252f4d',INK,1);line(c,[[23,39],[36,48],[49,39]],'#d9dce7',2);}
  else{rounded(c,10,42,13,12,'#e8e7de',INK,1);rounded(c,51,42,13,12,'#e8e7de',INK,1);}
 }
 if(id==='banjo-kazooie'){
  rounded(c,24,42,25,21,'#95673e',INK,2);rounded(c,16,37,10,20,'#95673e',INK,1);
  rounded(c,25,7,25,22,'#b98550',INK,1.5);ellipse(c,48,40,7,9,'#c94c4c',INK,1);
  poly(c,[[46,34],[54,24],[59,35],[52,40]],'#d94d4a',INK,1);
 }
 if(id==='goku'||id==='vegeta'){
  for(let i=0;i<7;i++)poly(c,[[20+i*5,13],[14+i*5,-1-(i%2)*4],[28+i*5,8]],'#282631',INK,1);
  if(id==='goku'){
   poly(c,[[22,38],[29,34],[36,41],[43,34],[50,38],[48,67],[24,67]],'#e88732',INK,1.6);
   poly(c,[[29,37],[36,45],[43,37],[40,47],[32,47]],'#315f9e',INK,1);
   c.fillStyle='#315f9e';c.fillRect(23,59,26,5);c.fillRect(18,45,7,6);c.fillRect(47,45,7,6);
   line(c,[[25,42],[36,57],[47,42]],'#315f9e',3);
  }else{
   c.fillStyle='#3c71b7';c.fillRect(23,59,26,4);
   line(c,[[25,42],[36,57],[47,42]],'#3f79c4',3);
  }
 }
 if(id==='ridley'){
  poly(c,[[18,44],[4,27],[9,57],[23,63]],'#875577',INK,1);poly(c,[[53,43],[68,27],[63,58],[49,63]],'#875577',INK,1);
  for(let i=0;i<4;i++)poly(c,[[25+i*6,46],[28+i*6,36],[32+i*6,47]],'#d6c2d1',INK,1);
 }
 if(id==='shantae'){
  for(let i=0;i<5;i++)line(c,[[26+i*4,17],[19+i*4,35],[14+i*5,55]],'#a44879',3);
  ellipse(c,36,43,8,11,'#f0c6a4',null);
 }
 if(id==='geno'){
  poly(c,[[21,17],[30,2],[42,6],[51,17],[46,21],[27,21]],'#294c9b',INK,1.5);
  ellipse(c,36,25,12,12,'#f0d6a5',INK,1);c.fillStyle='#f5df9b';c.fillRect(27,39,18,20);
  ellipse(c,36,50,3,3,'#f6df86',null);
 }
 if(id==='rayman'){
  ellipse(c,36,26,14,13,'#e6c29a',INK,1);c.fillStyle='#fff';c.fillRect(29,23,3,4);c.fillRect(41,23,3,4);
  ellipse(c,12,48,8,8,'#f0d8c3',INK,1);ellipse(c,60,48,8,8,'#f0d8c3',INK,1);
 }
 if(id==='dante'){
  poly(c,[[21,18],[28,3],[43,6],[52,18],[47,24],[29,22]],'#8b3437',INK,1.5);
  line(c,[[20,38],[35,49],[50,38]],'#aeb9c7',2);c.fillStyle='#8e3138';c.fillRect(23,60,25,6);
 }

 // Final roster-specific silhouettes: these eight fighters also receive
 // unmistakable landmarks instead of relying on palette alone.
 if(id==='yoshi'){
  ellipse(c,36,51,13,16,'#f3eadb',INK,1.5);
  poly(c,[[23,39],[29,34],[36,40],[43,34],[49,40],[45,47],[27,47]],'#d94d4d',INK,1.2);
  ellipse(c,48,27,12,8,'#f3eadb',INK,1.2);
  ellipse(c,47,25,1.5,2,INK,null);ellipse(c,54,26,1.5,2,INK,null);
  rounded(c,22,76,13,7,3,'#e56d38',INK,1);rounded(c,39,76,13,7,3,'#e56d38',INK,1);
 }
 if(id==='kirby'){
  ellipse(c,36,49,21,22,'#efa3bd',null);
  ellipse(c,14,53,7,6,'#efa3bd',INK,1);ellipse(c,58,53,7,6,'#efa3bd',INK,1);
  poly(c,[[33,39],[36,42],[39,39]],'#a94b72',null);
  rounded(c,16,72,16,9,4,'#d94b55',INK,1.5);rounded(c,40,72,16,9,4,'#d94b55',INK,1.5);
  c.fillStyle='#f7a9b7';c.fillRect(20,76,7,2);c.fillRect(44,76,7,2);
 }
 if(id==='mr-game-watch'){
  // Preserve the flat, one-plane silhouette: no volume shading or rounded anatomy.
  c.fillStyle='#111722';c.fillRect(25,39,22,28);c.fillRect(19,44,8,5);c.fillRect(45,44,8,5);
  c.fillStyle='#e8edf2';c.fillRect(29,26,3,3);c.fillRect(40,26,3,3);
  if(state.startsWith('attack-')||state==='jab'||state.startsWith('smash')||state.startsWith('special-')){
   line(c,[[50,43],[61,30],[64,34]],'#202733',4);ellipse(c,64,29,5,5,'#202733',null);
  }else{
   line(c,[[50,48],[60,39]],'#202733',3);ellipse(c,61,37,4,4,'#202733',null);
  }
 }
 if(id==='meta-knight'){
  ellipse(c,36,20,16,15,'#6a7190',INK,2);
  poly(c,[[20,17],[14,8],[26,10],[36,2],[46,10],[58,8],[52,18]],'#6a7190',INK,1.5);
  rounded(c,23,17,26,7,3,'#202b49',INK,1);
  c.fillStyle='#76e5ff';c.fillRect(27,19,6,2);c.fillRect(39,19,6,2);
  poly(c,[[33,24],[36,29],[39,24]],'#e5c56d',INK,1);
  poly(c,[[25,37],[36,42],[47,37],[52,70],[20,70]],'#433e68',INK,1.5);
  line(c,[[36,43],[36,66]],'#d7c17c',2);
 }
 if(id==='tingle'){
  poly(c,[[24,18],[29,-2],[36,9],[44,-2],[49,18]],'#3b9b58',INK,1.5);
  poly(c,[[22,17],[36,12],[50,17],[47,23],[25,23]],'#3b9b58',INK,1.3);
  ellipse(c,36,26,4,6,'#e1a87d',INK,1);
  rounded(c,24,43,24,22,7,'#4caa64',INK,1.5);
  rounded(c,27,60,18,5,2,'#d8bd54',INK,1);
  ellipse(c,36,53,7,8,'#e0a3ad',INK,1);
  c.fillStyle='#f2d56c';c.fillRect(31,61,10,2);
 }
 if(id==='klonoa'){
  // Long rabbit ears, blue cap, cheek muzzle and wind-emblem vest.
  poly(c,[[22,15],[26,6],[45,6],[52,16],[46,20],[26,20]],'#3d77b8',INK,1.4);
  poly(c,[[27,9],[36,1],[45,9]],'#e7ca65',INK,1);
  ellipse(c,36,21,3,3,'#e8cb68',INK,1);
  ellipse(c,43,28,7,5,'#ead8c0',INK,1);
  poly(c,[[24,39],[30,35],[36,41],[43,35],[49,39],[48,67],[24,67]],'#477ab7',INK,1.5);
  poly(c,[[29,43],[36,50],[43,43],[40,57],[32,57]],'#e4c66c',INK,1);
  line(c,[[22,53],[10,60],[17,67]],'#d84d4d',3);
 }
 if(id==='balloon-fighter'){
  rounded(c,22,8,28,13,5,'#3b73a8',INK,1.5);
  rounded(c,26,14,20,7,3,'#87d8e6',INK,1);
  ellipse(c,27,18,2,2,'#e8e9de',null);ellipse(c,45,18,2,2,'#e8e9de',null);
  poly(c,[[22,39],[29,34],[36,40],[43,34],[50,39],[47,67],[25,67]],'#397bb6',INK,1.5);
  line(c,[[36,43],[36,65]],'#e7e9df',2);
  rounded(c,22,68,13,8,2,'#d6e4ed',INK,1);rounded(c,37,68,13,8,2,'#d6e4ed',INK,1);
 }
 if(id==='sans'){
  // Skull, blue zip hoodie, black shorts and oversized slippers read together.
  poly(c,[[18,38],[26,33],[36,39],[46,33],[54,38],[50,66],[22,66]],'#4e78a7',INK,1.5);
  poly(c,[[27,38],[36,45],[45,38],[42,64],[30,64]],'#83a8ce',INK,1);
  line(c,[[36,45],[36,64]],'#d9e5f1',1.5);
  ellipse(c,30,49,2,2,'#e8edf2',null);ellipse(c,42,49,2,2,'#e8edf2',null);
  rounded(c,24,63,24,8,2,'#252a38',INK,1);
  rounded(c,17,76,17,7,3,'#e7e4dc',INK,1);rounded(c,38,76,17,7,3,'#e7e4dc',INK,1);
  c.fillStyle='#aab8c7';c.fillRect(21,79,8,1);c.fillRect(42,79,8,1);
 }

 if(id==='nega-shantae'){
  for(let i=0;i<6;i++)poly(c,[[20+i*5,15],[17+i*5,3-(i%2)*4],[29+i*5,11]],'#302139',INK,1);
  poly(c,[[19,17],[27,8],[45,8],[54,18],[47,22],[27,22]],'#3d2a4a',INK,1.4);
  ellipse(c,35,26,3,4,'#edb3d2',INK,1);
  c.fillStyle='#e25b85';c.fillRect(27,21,7,2);c.fillStyle='#8b7ee6';c.fillRect(39,21,7,2);
  line(c,[[26,42],[36,52],[47,42]],'#a74b85',2);
 }
 if(id==='agumon'&&v.formId!=='greymon'){
  poly(c,[[26,15],[23,2],[35,10],[46,1],[48,18]],'#e69b45',INK,1.5);
  ellipse(c,36,51,11,8,'#f08a39',INK,1);poly(c,[[46,49],[57,43],[54,58],[46,57]],'#f09b4a',INK,1);
 }
 // Expanded fighter-by-fighter landmarks: silhouette and costume cues, not palette swaps.
 if(id==='donkey-kong'){
  line(c,[[24,38],[29,42],[36,39],[43,42],[49,38]],'#e3bd8a',3);
  rounded(c,31,44,10,20,2,'#d74742',INK,1.5);
  poly(c,[[31,44],[36,51],[41,44],[39,59],[36,64],[33,59]],'#f2dfc1',INK,1);
  c.fillStyle='#f0d06b';c.font='bold 6px sans-serif';c.textAlign='center';c.fillText('DK',36,56);
 }
 if(id==='ganondorf'){
  poly(c,[[20,37],[27,32],[36,39],[45,32],[53,37],[49,66],[23,66]],'#533b55',INK,1.5);
  poly(c,[[21,38],[29,40],[36,48],[43,40],[51,38],[46,51],[36,57],[26,51]],'#b18a45',INK,1.3);
  ellipse(c,36,49,4,4,'#f4d66f','#fff0b5',1);line(c,[[26,60],[36,65],[46,60]],'#d3ad5c',2);
  if(state==='idle'||state==='victory')poly(c,[[17,38],[7,48],[14,73],[29,62]],'#49344f',INK,1.2);
 }
 if(id==='mewtwo'){
  poly(c,[[28,39],[36,33],[44,39],[48,65],[36,70],[24,65]],'#aa8dca',INK,1.4);
  ellipse(c,36,51,8,9,'#d9c5ee','#eee2fa',1);ellipse(c,36,51,3,4,'#8b70bb',null);
  line(c,[[29,43],[24,51],[29,58]],'#e2d5f0',1.4);line(c,[[43,43],[48,51],[43,58]],'#e2d5f0',1.4);
  poly(c,[[31,17],[36,8],[41,17]],'#b49bd9',INK,1);
 }
 if(id==='rob'){
  rounded(c,25,16,22,10,3,'#b7c5d0',INK,1.4);
  c.fillStyle='#ef4a4a';c.fillRect(29,19,5,3);c.fillRect(38,19,5,3);
  line(c,[[25,43],[19,50],[24,57]],'#d4dce4',3);line(c,[[47,43],[53,50],[48,57]],'#d4dce4',3);
  rounded(c,28,47,16,14,2,'#7f91a6',INK,1);
  c.fillStyle='#e1a94f';c.fillRect(32,51,8,3);c.fillStyle='#5de0e8';c.fillRect(34,57,4,2);
 }
 if(id==='ristar'){
  poly(c,[[36,4],[42,17],[57,18],[46,28],[50,42],[36,34],[22,42],[26,28],[15,18],[30,17]],'#e8c84e',INK,1.5);
  ellipse(c,31,23,2,3,'#fff',INK,1);ellipse(c,41,23,2,3,'#fff',INK,1);
  poly(c,[[29,42],[36,47],[43,42],[47,66],[25,66]],'#d64e49',INK,1.3);
  rounded(c,15,45,10,12,5,'#e8c84e',INK,1);rounded(c,47,45,10,12,5,'#e8c84e',INK,1);
 }
 if(id==='toad'){
  ellipse(c,36,14,25,16,'#e34b4b',INK,1.5);
  for(const [x,y,r] of [[25,11,4],[42,7,5],[48,20,3],[29,22,3]])ellipse(c,x,y,r,r,'#fff1df',INK,.7);
  rounded(c,23,38,26,27,5,'#e9e7df',INK,1.4);
  poly(c,[[25,43],[36,48],[47,43],[45,62],[27,62]],'#4f79b8',INK,1);
  rounded(c,29,64,14,5,2,'#d84d4d',INK,1);
 }
 if(id==='tails'){
  poly(c,[[22,16],[17,1],[31,10]],'#e59a43',INK,1.2);poly(c,[[43,12],[57,-1],[53,18]],'#e59a43',INK,1.2);
  ellipse(c,36,27,11,9,'#f5e8d4',INK,1);
  poly(c,[[31,40],[36,46],[42,40],[45,66],[27,66]],'#e9a14c',INK,1.2);
  ellipse(c,36,54,7,7,'#f4e4c8',null);
  rounded(c,22,71,13,7,3,'#e8e7db',INK,1);rounded(c,39,71,13,7,3,'#e8e7db',INK,1);
  if(state==='run'||state==='jump'||state==='doubleJump'){poly(c,[[48,58],[61,47],[66,52],[59,63]],'#e9aa54',INK,1);poly(c,[[47,64],[63,60],[66,66],[54,70]],'#e9aa54',INK,1);}
 }
 if(id==='knuckles'){
  for(let n=0;n<4;n++)poly(c,[[23+n*7,16],[16+n*7,4-(n%2)*4],[30+n*7,12]],'#d84d43',INK,1);
  poly(c,[[24,39],[36,45],[48,39],[48,66],[24,66]],'#d94d42',INK,1.5);
  ellipse(c,36,51,6,7,'#eee4d3',INK,1);
  for(const x of [17,48]){rounded(c,x,44,9,14,2,'#ece8dc',INK,1);for(let n=0;n<3;n++)poly(c,[[x+1+n*3,45],[x+2+n*3,38],[x+4+n*3,46]],'#f6f0e2',INK,.7);}
 }
 if(id==='mach-rider'){
  rounded(c,19,7,34,24,7,'#35475d',INK,2);
  poly(c,[[20,18],[28,9],[44,9],[53,18],[48,25],[24,25]],'#b6c5d2',INK,1);
  rounded(c,23,19,27,7,2,'#6ecbe0',INK,1);
  poly(c,[[24,39],[31,34],[41,37],[51,42],[47,67],[25,67]],'#39495c',INK,1.5);
  line(c,[[29,43],[44,62]],'#d5b85d',2);rounded(c,28,49,16,8,2,'#242d3a',INK,1);
  c.fillStyle='#db4948';c.fillRect(32,52,8,2);
 }
 if(id==='bomberman'){
  ellipse(c,36,19,17,16,'#f4f0e5',INK,2);
  rounded(c,23,18,26,10,3,'#25384b',INK,1.5);
  c.fillStyle='#e8f7fa';c.fillRect(28,21,5,2);c.fillRect(39,21,5,2);
  poly(c,[[26,39],[36,44],[46,39],[48,67],[24,67]],'#e8e8e2',INK,1.5);
  ellipse(c,36,53,7,7,'#d84945',INK,1);c.fillStyle='#f1d16a';c.fillRect(34,48,4,2);
  line(c,[[36,46],[36,41]],'#f0c34b',2);
 }
 if(id==='saki'){
  rounded(c,22,7,28,19,5,'#304c71',INK,2);poly(c,[[22,16],[36,10],[50,16],[46,26],[26,26]],'#7fd0df',INK,1);
  poly(c,[[22,38],[29,34],[36,40],[43,34],[50,38],[47,66],[25,66]],'#395d8d',INK,1.5);
  line(c,[[25,42],[47,62]],'#dde5e8',2);line(c,[[47,42],[25,62]],'#d84c4a',2);
  rounded(c,31,53,10,8,2,'#bd4d48',INK,1);
 }
 if(id==='gooey'){
  ellipse(c,36,52,18,19,'#408acb',INK,1.5);
  ellipse(c,28,48,3,4,'#f2f4f0',INK,1);ellipse(c,44,48,3,4,'#f2f4f0',INK,1);
  c.fillStyle='#182235';c.fillRect(28,48,2,3);c.fillRect(43,48,2,3);
  ellipse(c,36,60,6,3,'#e85b65',null);
  poly(c,[[24,64],[19,72],[31,70]],'#3f80c0',INK,1);poly(c,[[48,64],[53,72],[41,70]],'#3f80c0',INK,1);
 }
 if(id==='snivy'){
  poly(c,[[23,17],[18,3],[31,11],[36,0],[42,11],[54,4],[48,20]],'#69ab63',INK,1.5);
  poly(c,[[25,39],[36,44],[47,39],[45,66],[27,66]],'#75b76b',INK,1.5);
  rounded(c,28,43,16,6,2,'#e6d05b',INK,1);
  poly(c,[[47,58],[61,53],[65,59],[52,66]],'#6caf67',INK,1.2);
  line(c,[[29,55],[36,60],[43,55]],'#d9eea2',1.5);
 }
 if(id==='phoenix-wright'){
  for(let n=0;n<5;n++)poly(c,[[24+n*5,15],[18+n*5,3-(n%2)*3],[31+n*5,11]],'#292c3b',INK,1);
  poly(c,[[23,38],[30,34],[36,41],[43,34],[50,38],[47,68],[25,68]],'#315b91',INK,1.5);
  poly(c,[[31,39],[36,47],[41,39],[39,59],[33,59]],'#f0e9df',INK,1);
  poly(c,[[35,47],[40,52],[36,60],[32,52]],'#cf4d4e',INK,1);
  rounded(c,45,43,7,6,1,'#d9b85b',INK,1);
  if(state.startsWith('taunt')||state.startsWith('attack-')){line(c,[[52,39],[62,30],[65,32]],'#efc99a',4);ellipse(c,65,31,3,3,'#efc99a',INK,1);}
 }
 if(id==='ashley'){
  poly(c,[[12,16],[20,5],[36,-3],[52,5],[60,16]],'#292438',INK,1.7);c.fillStyle='#b84a4d';c.fillRect(8,15,56,4);
  poly(c,[[25,19],[30,4],[36,12],[43,1],[50,20]],'#b94b52',INK,1.2);
  poly(c,[[24,39],[36,44],[48,39],[51,69],[21,69]],'#242236',INK,1.5);
  line(c,[[25,45],[36,54],[47,45]],'#b34b54',2);ellipse(c,36,57,3,3,'#d95b63',INK,1);
  rounded(c,48,53,13,12,1,'#55447a',INK,1.3);line(c,[[51,56],[58,61]],'#e4c76e',1);
 }
 if(id==='petey-piranha'){
  ellipse(c,36,23,22,17,'#75bb55',INK,2);
  poly(c,[[14,23],[5,10],[22,15]],'#f0e7d4',INK,1);poly(c,[[58,23],[67,10],[50,15]],'#f0e7d4',INK,1);
  poly(c,[[18,30],[36,38],[54,30],[48,41],[24,41]],'#e8e0cd',INK,1);
  for(let n=0;n<4;n++)ellipse(c,25+n*7,51+(n%2)*5,2,2,'#f4e6a6',INK,.5);
  poly(c,[[24,43],[16,58],[22,70],[31,57]],'#69a84e',INK,1);poly(c,[[48,43],[56,58],[50,70],[41,57]],'#69a84e',INK,1);
  c.fillStyle='#e2bf62';c.fillRect(32,61,8,7);
 }
 if(id==='crash'){
  for(let n=0;n<5;n++)poly(c,[[22+n*6,14],[16+n*6,2-(n%2)*4],[30+n*6,9]],'#e27a35',INK,1);
  poly(c,[[25,39],[36,45],[47,39],[47,66],[25,66]],'#d87d36',INK,1.4);
  poly(c,[[27,47],[35,51],[45,47],[43,57],[29,57]],'#eee4cf',INK,1);
  rounded(c,27,61,18,5,2,'#4f76b2',INK,1);c.fillStyle='#d8e5ec';c.fillRect(29,63,14,1);
  rounded(c,22,72,12,8,2,'#e95c38',INK,1);rounded(c,38,72,12,8,2,'#e95c38',INK,1);
 }
 if(id==='tetromino'){
  rounded(c,25,16,22,18,2,'#cc78b4',INK,1.5);
  rounded(c,20,35,15,14,1,'#55a6d0',INK,1);rounded(c,36,35,15,14,1,'#e1bb49',INK,1);
  rounded(c,25,50,22,14,1,'#65b86a',INK,1);
  for(const [x,y,col] of [[27,18,'#f4c9ea'],[39,18,'#9b4b8c'],[23,38,'#b7e5f0'],[39,38,'#f4df8a'],[29,53,'#b6e8aa']]){c.fillStyle=col;c.fillRect(x,y,6,4);}
  c.strokeStyle='#eef3ed';c.lineWidth=1;c.strokeRect(25,16,22,18);
 }
 if(id==='sukapon'){
  rounded(c,23,13,26,25,7,'#e9e2dc',INK,2);ellipse(c,36,26,10,8,'#9bd5e4',INK,1);
  c.fillStyle='#232d43';c.fillRect(31,24,3,3);c.fillRect(39,24,3,3);
  rounded(c,26,42,20,20,4,'#d94e4d',INK,1.5);c.fillStyle='#497eb1';c.fillRect(29,47,14,9);
  line(c,[[26,47],[15,39],[11,45],[23,56]],'#e7e0d8',4);line(c,[[46,47],[57,39],[61,45],[49,56]],'#e7e0d8',4);
  ellipse(c,13,44,5,5,'#e8c86f',INK,1);ellipse(c,59,44,5,5,'#e8c86f',INK,1);
 }
 if(id==='black-mage'){
  poly(c,[[9,19],[19,2],[36,-7],[53,2],[63,19]],'#29365d',INK,1.7);c.fillStyle='#283253';c.fillRect(7,17,58,5);
  ellipse(c,36,28,11,10,'#161d30',INK,1.2);c.fillStyle='#f5d76f';c.fillRect(28,26,5,3);c.fillRect(39,26,5,3);
  poly(c,[[21,39],[36,45],[51,39],[54,72],[18,72]],'#354b88',INK,1.5);
  line(c,[[36,46],[36,70]],'#d9c46d',2);ellipse(c,36,58,4,4,'#f2d46c',INK,1);
  for(let n=0;n<3;n++){c.fillStyle='#e6cb73';c.fillRect(25+n*10,47+(n%2)*7,2,2);}
 }
 if(id==='heracross'){
  poly(c,[[22,18],[26,5],[36,13],[46,5],[51,18]],'#436a9c',INK,1.5);
  poly(c,[[36,4],[42,19],[36,26],[30,19]],'#d8d5b6',INK,1.5);
  ellipse(c,30,24,2,3,'#f4e7c8',INK,1);ellipse(c,42,24,2,3,'#f4e7c8',INK,1);
  poly(c,[[23,39],[36,45],[49,39],[47,66],[25,66]],'#406ba0',INK,1.5);
  rounded(c,18,44,9,14,2,'#3d679e',INK,1);rounded(c,45,44,9,14,2,'#3d679e',INK,1);
  c.fillStyle='#a9c8e2';c.fillRect(23,47,3,4);c.fillRect(46,47,3,4);
 }
 if(id==='goomba'){
  ellipse(c,36,51,19,19,'#9a6b4c',INK,1.5);
  ellipse(c,23,38,7,6,'#9a6b4c',INK,1);ellipse(c,49,38,7,6,'#9a6b4c',INK,1);
  poly(c,[[21,42],[31,45],[36,42],[41,45],[51,42]],'#5a392d',INK,1);
  c.fillStyle=INK;c.fillRect(27,48,4,5);c.fillRect(41,48,4,5);
  poly(c,[[29,63],[36,59],[43,63],[40,66],[32,66]],'#efe3d2',INK,1);
  rounded(c,20,69,13,8,3,'#5b433b',INK,1);rounded(c,39,69,13,8,3,'#5b433b',INK,1);
 }
 if(id==='patamon'){
  poly(c,[[24,30],[5,15],[8,38],[25,45]],'#e7a04a',INK,1.4);
  poly(c,[[48,30],[67,15],[64,38],[47,45]],'#e7a04a',INK,1.4);
  ellipse(c,36,31,13,12,'#e8ad59',INK,1.5);
  ellipse(c,31,29,2,3,'#fff',INK,1);ellipse(c,42,29,2,3,'#fff',INK,1);
  c.fillStyle='#283449';c.fillRect(31,29,2,3);c.fillRect(42,29,2,3);
  ellipse(c,36,52,15,15,'#e5a04e',INK,1.4);
  rounded(c,21,68,12,7,3,'#e6e1d8',INK,1);rounded(c,39,68,12,7,3,'#e6e1d8',INK,1);
 }
 if(id==='little-mac'){
  poly(c,[[25,15],[29,7],[36,11],[44,5],[49,16]],'#262c3b',INK,1.4);
  rounded(c,22,6,27,10,2,'#3c995d',INK,1.2);
  poly(c,[[24,39],[36,44],[48,39],[45,65],[27,65]],'#3f8d55',INK,1.5);
  c.fillStyle='#eddc78';c.fillRect(28,48,16,3);
  rounded(c,15,39,14,13,4,'#48a26c',INK,1.3);rounded(c,43,39,14,13,4,'#48a26c',INK,1.3);
  for(const x of [18,46]){c.fillStyle='#e5f0d9';c.fillRect(x,42,7,2);c.fillRect(x+2,46,3,2);}
  rounded(c,28,66,16,5,2,'#292f3d',INK,1);
 }
 if(id==='weegee'){
  poly(c,[[19,17],[23,5],[47,5],[54,17],[47,21],[25,21]],'#4f985b',INK,1.4);
  rounded(c,25,9,22,7,2,'#d8eedb',INK,1);c.fillStyle='#d8eedb';c.font='bold 5px sans-serif';c.textAlign='center';c.fillText('L',36,14);
  poly(c,[[23,39],[29,35],[36,40],[43,35],[50,39],[48,68],[24,68]],'#608d68',INK,1.5);
  poly(c,[[28,31],[36,34],[44,31],[46,35],[26,35]],'#d8c5ac',INK,1);
  poly(c,[[29,30],[36,33],[43,30],[40,35],[32,35]],'#372f30',INK,1);
  c.globalAlpha=.35;ellipse(c,36,49,25,34,null,'#a7efb7',2);c.globalAlpha=1;
 }
 if(id==='porky'){
  rounded(c,20,31,32,35,8,'#c45d91',INK,2);
  poly(c,[[25,35],[36,43],[47,35],[46,58],[26,58]],'#e0a0bd',INK,1);
  ellipse(c,36,51,8,7,'#77dbe5',INK,1.4);
  rounded(c,24,10,24,17,5,'#e1b4c1',INK,1.4);
  poly(c,[[25,12],[30,4],[36,10],[42,4],[48,12]],'#d7dce1',INK,1.2);
  c.fillStyle='#ecdc83';c.fillRect(18,44,5,8);c.fillRect(49,44,5,8);
  line(c,[[26,65],[19,74],[31,74]],'#8fa2b4',3);line(c,[[46,65],[53,74],[41,74]],'#8fa2b4',3);
 }
 if(id==='scizor'){
  poly(c,[[23,39],[30,34],[36,41],[43,34],[50,39],[47,66],[25,66]],'#bc4b4b',INK,1.5);
  poly(c,[[19,43],[7,37],[10,56],[23,58]],'#c7cbd0',INK,1.5);
  poly(c,[[53,43],[65,37],[62,56],[49,58]],'#c7cbd0',INK,1.5);
  for(const [x,y] of [[12,45],[60,45]]){poly(c,[[x-5,y],[x,y-7],[x+5,y],[x,y+7]],'#e2d6a7',INK,1);c.fillStyle='#243249';c.fillRect(x-1,y-1,2,2);}
  poly(c,[[27,16],[36,7],[45,16],[42,32],[30,32]],'#bd4848',INK,1.5);
  c.fillStyle='#f1d56f';c.fillRect(31,24,10,3);
 }
}
function drawFormDetails(c,v,state,phase){
 const form=v.formId||'base',pulse=Math.sin(phase*Math.PI*2);
 if(state==='final-smash'){
  if(v.id==='goku'||v.id==='vegeta'){
   for(let i=0;i<7;i++){const x=18+i*6,y=13-(i%2)*5;poly(c,[[x,y+8],[x-2,y-1],[x+2,y-8-(i%3)*2],[x+6,y-1],[x+5,y+8]],'#f4d35c',INK,1);}
   c.strokeStyle='#ffe69c';c.lineWidth=3;c.beginPath();c.ellipse(36,48,28,37,0,-1.2,1.4);c.stroke();
   c.strokeStyle='#fff2b0';c.lineWidth=1.4;c.beginPath();c.ellipse(36,48,23,32,0,-1.1,1.2);c.stroke();
  }else if(v.id==='sonic'){
   for(let i=0;i<6;i++)poly(c,[[22+i*5,20],[17+i*5,4-(i%2)*4],[29+i*5,15],[31+i*5,25]],'#f5d84e',INK,1);
   ellipse(c,36,48,24,31,null,'#fff1a0',2);c.strokeStyle='#d6f7ff';c.lineWidth=2;c.beginPath();c.ellipse(36,49,30,36,0,-1.5,1.6);c.stroke();
  }else if(v.id==='geno'){
   poly(c,[[20,38],[27,30],[45,30],[53,38],[52,69],[20,69]],'#8b6f45',INK,2);
   rounded(c,27,41,22,22,4,'#c3d9f5',INK,2);c.fillStyle='#f9e8a0';c.fillRect(31,47,14,6);
   c.fillStyle='#708eaf';c.fillRect(45,48,22,9);c.fillStyle='#dff7ff';c.fillRect(62,50,6,5);
   for(let i=0;i<4;i++){const x=24+i*8;c.fillStyle='#e7cf7b';c.fillRect(x,35,3,4);}
  }else if(v.id==='mewtwo'){
   poly(c,[[23,19],[28,4],[34,15],[42,1],[49,18]],'#c1a2ef',INK,1.2);
   ellipse(c,36,45,28,34,null,'#bd8af1',2);c.strokeStyle='#f0ddff';c.lineWidth=2;c.beginPath();c.arc(36,45,31,-1.4,1.3);c.stroke();
  }else if(v.id==='little-mac'){
   ellipse(c,13,45,12,12,'#d4a84e',INK,2);ellipse(c,59,45,12,12,'#d4a84e',INK,2);
   c.strokeStyle='#f9e17c';c.lineWidth=3;c.beginPath();c.ellipse(36,49,28,35,0,-1.1,1.3);c.stroke();
  }else if(v.id==='agumon'){
   poly(c,[[17,20],[18,0],[30,12],[36,-3],[44,12],[57,0],[55,23]],'#f2e7d0',INK,2);
   poly(c,[[22,40],[15,54],[25,53],[31,44]],'#efbf76',INK,1);poly(c,[[50,40],[58,54],[48,53],[41,44]],'#efbf76',INK,1);
   c.strokeStyle='#ffce71';c.lineWidth=3;c.beginPath();c.ellipse(36,49,28,35,0,-1.1,1.2);c.stroke();
  }else if(v.id==='yoshi'){
   poly(c,[[20,45],[4,25],[10,60],[24,67]],'#69be52',INK,1.5);poly(c,[[52,45],[68,25],[62,60],[48,67]],'#69be52',INK,1.5);
   c.strokeStyle='#ffe39a';c.lineWidth=3;c.beginPath();c.ellipse(36,48,30,35,0,-1.1,1.2);c.stroke();
  }else if(v.id==='meta-knight'){
   poly(c,[[18,20],[7,6],[29,11],[36,-3],[45,11],[66,6],[54,23]],'#6b5da5',INK,2);
   c.strokeStyle='#e3cbff';c.lineWidth=3;c.beginPath();c.arc(36,47,30,-1.5,1.2);c.stroke();
  }else if(v.id==='samus'){
   c.strokeStyle='#ff9e9d';c.lineWidth=3;c.beginPath();c.ellipse(36,48,31,37,0,-1.2,1.4);c.stroke();
   c.fillStyle='#f4a86b';rounded(c,19,36,34,34,8,'#dd8f51',INK,1.5);
   c.fillStyle='#aaf4ff';c.fillRect(29,45,14,5);
  }else if(v.id==='pac-man'){
   ellipse(c,36,49,27,27,null,'#ffe76e',3);c.fillStyle='#ffe76e';c.beginPath();c.arc(36,49,21,-.65,.65);c.lineTo(36,49);c.closePath();c.fill();
   for(let i=0;i<5;i++){c.fillStyle='#fff1ad';c.fillRect(14+i*10,17+(i%2)*5,3,3);}
  }
 }
 if(form==='popo-solo'||form==='nana-solo'){
  const hood=form==='popo-solo'?'#6b9ecb':'#d987b0',trim=form==='popo-solo'?'#e5eff7':'#fff0f5';
  poly(c,[[18,15],[22,4],[36,0],[50,5],[54,17],[47,24],[25,24]],hood,INK,1.5);
  line(c,[[21,17],[51,17]],trim,3);
  ellipse(c,30,23,1.8,2,INK,null);ellipse(c,42,23,1.8,2,INK,null);
  line(c,[[26,42],[36,49],[47,42]],trim,2);
  rounded(c,17,75,18,7,3,form==='popo-solo'?'#536d9d':'#bd7197',INK,1);
  rounded(c,38,75,18,7,3,form==='popo-solo'?'#536d9d':'#bd7197',INK,1);
  if(state==='special-up'){
   // Solo Condor recovery: a large bird silhouette carries the lone climber upward.
   c.save();c.globalAlpha=.9;
   poly(c,[[21,47],[4,31],[0,14],[15,24],[28,33],[36,29],[45,33],[58,24],[72,14],[68,34],[51,48],[43,55],[29,55]],'#6d8f9c',INK,1.5);
   ellipse(c,36,37,12,13,'#d9d5c8',INK,1.4);
   poly(c,[[43,35],[54,39],[44,42]],'#e7bf62',INK,1);
   ellipse(c,39,33,1.4,1.4,INK,null);
   c.restore();
  }
 }
 if(form==='spread'){
  line(c,[[52,43],[67,17],[65,11]],'#c8e5ff',3);
  line(c,[[53,43],[68,15]],'#f4e6b4',1);
 }
 if(form==='centered'){
  line(c,[[53,42],[67,10]],'#e9d7a0',2);
  ellipse(c,67,10,2.2,2.2,'#fff4c8',null);
 }
 if(form==='classic'){
  // Classic monochrome LCD panel and hard one-pixel posture changes.
  c.save();c.globalAlpha=.8;c.strokeStyle='#a8b79a';c.lineWidth=1;c.strokeRect(10,7,52,75);
  c.fillStyle='#d2dfbd';c.fillRect(13,10,2,2);c.fillRect(57,76,2,2);c.restore();
 }
 if(form==='mega-man-smash'&&v.id==='mega-man'){
  rounded(c,48,39,18,15,3,'#2465a6',INK,1.5);
  c.fillStyle='#8de7fa';c.fillRect(61,43,6,7);
  poly(c,[[21,40],[28,34],[36,40],[44,34],[51,40],[48,48],[24,48]],'#4b96d0',INK,1);
  c.fillStyle='#f0d16b';c.fillRect(30,53,12,3);
 }
 if(form==='little-mac-smash'&&v.id==='little-mac'){
  ellipse(c,14,43,9,8,'#e4c84c',INK,1.5);ellipse(c,58,43,9,8,'#e4c84c',INK,1.5);
  c.fillStyle='#2b7a50';c.fillRect(25,59,22,9);
  line(c,[[26,61],[46,61]],'#e6d270',2);
 }
 if(form==='auraless'){
  // Deliberately no aura halo; keep the silhouette and hit flash clean.
  c.globalAlpha=.95;c.fillStyle='#dfeaf1';c.fillRect(31,47,10,2);c.globalAlpha=1;
 }
 if(form==='monkey'){
  ellipse(c,23,24,6,6,'#c98b55',INK,1);ellipse(c,49,24,6,6,'#c98b55',INK,1);
  poly(c,[[48,57],[60,56],[66,64],[61,68],[55,64]],'#9a643f',INK,1.5);
  line(c,[[24,42],[19,54],[22,62]],'#e8c29d',2);
 }
 if(form==='elephant'){
  ellipse(c,36,22,17,14,'#b8a28e',INK,1.5);
  poly(c,[[46,26],[58,31],[57,50],[50,58],[47,49]],'#b8a28e',INK,1.5);
  poly(c,[[24,28],[17,40],[22,45]],'#eee0c4',INK,1);
  poly(c,[[48,30],[57,39],[50,43]],'#eee0c4',INK,1);
  ellipse(c,25,21,4,5,'#8c7466',INK,1);
  line(c,[[20,61],[52,61]],'#eadac0',3);
 }
 if(form==='harpy'){
  const wing=4+Math.sin(phase*5)*2;
  poly(c,[[23,41],[5,22-wing],[10,50],[3,64],[24,58]],'#d7bddf',INK,1.5);
  poly(c,[[49,41],[67,22-wing],[62,50],[69,64],[48,58]],'#8e6bb2',INK,1.5);
  for(let i=0;i<3;i++){line(c,[[23+i*2,72],[17+i*4,81]],'#e8d5ed',2);line(c,[[49-i*2,72],[55-i*4,81]],'#e8d5ed',2);}
 }
 if(form==='greymon'){
  poly(c,[[20,16],[21,0],[31,9],[36,-2],[43,9],[54,1],[51,19]],'#e7e1cc',INK,1.7);
  poly(c,[[26,39],[32,30],[39,36],[46,30],[52,42]],'#d8d0bd',INK,1.5);
  poly(c,[[22,49],[15,59],[26,57]],'#e7e1cc',INK,1);
  poly(c,[[50,49],[57,59],[46,57]],'#e7e1cc',INK,1);
  for(let i=0;i<3;i++)poly(c,[[26+i*7,55],[28+i*7,47],[32+i*7,56]],'#f1d49a',INK,1);
 }
 if(v.id==='nega-shantae'&&form==='base'){
  for(let i=0;i<3;i++)poly(c,[[21+i*14,38],[24+i*14,30],[28+i*14,39]],'#a34a85',INK,1);
  // Nega's attacks briefly borrow her animal silhouettes, then return to her
  // base genie sprite on the next neutral frame.
  const attackMove=state.startsWith('attack-')?state.slice(7):state;
  const attackState=state.startsWith('attack-')||state==='jab'||state==='dash'||state==='smash'||state.startsWith('smash-')||state.startsWith('air')||state.startsWith('strong')||state.startsWith('special-');
  if(attackState){
   if(['jab','jab2','jab3','rapid','dash','ftilt'].includes(attackMove)||state==='special-side'){
    poly(c,[[23,15],[18,1],[30,9]],'#7f4b95',INK,1.2);
    poly(c,[[43,12],[57,-1],[51,17]],'#7f4b95',INK,1.2);
    poly(c,[[44,58],[57,60],[66,69],[61,73],[52,68]],'#a85dc0',INK,1.2);
   }else if(['nair','fair','bair','uair','dair'].includes(attackMove)||state==='special-up'){
    poly(c,[[22,41],[5,20],[11,51],[2,67],[25,59]],'#9e72b2',INK,1.2);
    poly(c,[[50,41],[67,20],[61,51],[70,67],[47,59]],'#714b91',INK,1.2);
    for(let k=0;k<3;k++){line(c,[[24+k*2,67],[18+k*4,82]],'#d8b0e8',2);line(c,[[48-k*2,67],[54-k*4,82]],'#d8b0e8',2);}
   }else if(attackMove.includes('smash')||state==='special-down'){
    poly(c,[[24,16],[14,8],[24,6],[31,15]],'#47324f',INK,1.2);
    poly(c,[[48,16],[58,8],[48,6],[41,15]],'#47324f',INK,1.2);
    poly(c,[[46,27],[57,31],[55,48],[49,56],[46,47]],'#a58aa9',INK,1.2);
    poly(c,[[25,27],[15,31],[17,48],[23,56],[26,47]],'#a58aa9',INK,1.2);
   }else{
    ellipse(c,36,49,26,30,null,'#9d5cc4',2);
    for(let k=0;k<4;k++)poly(c,[[18+k*12,32],[21+k*12,22],[24+k*12,33]],'#a65bc0',INK,1);
   }
  }
 }
 if(v.id==='lucario'&&form==='auraless')return;
 if(pulse>.93&&state==='idle'&&form==='greymon')ellipse(c,36,12,24,26,null,'#f4c779',1.2);
}
export function weaponTrailTypeForProp(prop=''){
 const p=String(prop||'').toLowerCase();
 if(p.includes('sword'))return 'sword';
 if(p.includes('staff')||p==='air-pump')return 'staff';
 if(p.includes('hammer'))return 'hammer';
 if(p.includes('claw'))return 'claw';
 if(/cannon|blaster|rifle|pistols/.test(p))return 'gun';
 if(/bolt-tail|tail-blade|long-tail|leaf-tail/.test(p))return 'tail';
 if(/bird-wing|bat-wings|wing/.test(p))return 'wing';
 if(/long-hair|two-tails|scarf|torn-headband|stretch-arms|long-limbs|yo-yo/.test(p))return 'whip';
 if(/parasol|wind-ring|spellbook|magic-sleeve|ghost-flame/.test(p))return 'fan';
 if(/^(bat|legal-file|flat-tool|map|clay-pigeon|cube)$/.test(p))return 'club';
 return '';
}
function drawWeaponTrail(c,v,state,phase,progress=0){
 const p=v.prop||'',weapon=weaponTrailTypeForProp(p);
 if(!weapon)return;
 const color=weapon==='sword'?'#d9f4ff':weapon==='staff'||weapon==='fan'?'#b9efff':weapon==='hammer'||weapon==='club'?'#ffe19a':weapon==='gun'?'#bfeaff':v.accent;
 drawPixelWeaponTrail(c,{phase,progress,color,light:v.light,weapon,state});
}
function drawParticles(c,v,state,phase,finalFamily){
 const attackFx=state==='jab'||state==='jab2'||state==='jab3'||state==='rapid'||state==='dash-attack'||
  state==='grab'||state==='pummel'||state==='throw'||state==='getup-attack'||state==='ledge-attack'||
  state.startsWith('strong')||state.startsWith('smash')||state.startsWith('air')||state.startsWith('attack-')||state.startsWith('special-');
 if(attackFx){
  const direction=state.startsWith('special-')?state.slice(8):null;
  const grapple=state==='grab'||state==='pummel'||state==='getup-attack'||state==='ledge-attack';
  const family=grapple?'impact':(direction&&v.specialFx?.[direction])||v.fx||'impact';
  drawPixelMoveEffect(c,family,phase,v.accent,v.light,v.id,state);
 }
 if(state==='dash')drawPixelMoveEffect(c,'speed',phase,v.accent,v.light,v.id,state);
 if(state==='hurt'||state==='launch'){
  const tick=Math.floor(phase*2)%4;
  for(let i=0;i<7;i++){
   const x=11+((i*17+tick*9)%51),y=10+((i*13+tick*7)%61),size=i%3===0?4:2;
   c.fillStyle=i%2?'#fff4c4':v.light;c.fillRect(Math.round(x/2)*2,Math.round(y/2)*2,size,size);
  }
  if(state==='launch')drawPixelMoveEffect(c,'impact',phase,'#fff0c4','#fff',v.id,state);
 }
 if(state==='victory'){
  drawPixelMoveEffect(c,'star',phase,'#f5d77d','#fff5c7',v.id,state);
  if(v.id==='sonic'||v.id==='goku'||v.id==='vegeta')drawPixelMoveEffect(c,v.id==='sonic'?'speed':'fire',phase,v.accent,v.light,v.id,state);
 }
 if(state==='final-smash')drawPixelMoveEffect(c,finalFamily||v.fx||'star',phase,v.accent,v.light,v.id,state);
}
const POSE_TRACKS={
 idle:[[0,0,.12,-.08,0,0,0,1,0],[1,-.02,.02,-.02,.03,-.03,.01,1.015,1],[0,0,-.08,.1,0,0,0,1,0],[-1,.02,.05,-.02,-.03,.03,-.01,.985,-1]],
 walk:[[0,.04,.42,-.28,-.42,.36,.12,1,0],[1,.02,.18,-.08,-.18,.16,.06,1.02,0],[0,-.04,-.24,.38,.34,-.42,-.09,1,0],[-1,-.02,-.4,.18,.46,-.28,-.12,.985,0]],
 run:[[0,.16,.82,-.75,-.88,.62,.24,1.02,0],[-2,.08,.42,-.24,-.5,.32,.14,1.04,0],[0,-.12,-.42,.84,.72,-.86,-.2,.98,0],[2,-.16,-.82,.46,.9,-.5,-.25,.96,0],[0,.08,-.25,.72,.5,-.72,-.1,1.03,0],[-1,.14,.7,-.72,-.78,.7,.2,1.02,0]],
 dash:[[1,-.24,1.05,-.92,-1.05,.72,.32,.92,0],[0,-.3,.85,-.75,-.9,.55,.25,.94,0],[-1,-.25,.62,-.5,-.6,.35,.18,.97,0],[0,-.18,1.05,-.92,-1.05,.72,.32,.92,0]],
 'dash-attack':[[0,-.18,-.75,-.25,-.4,.22,-.2,.98,0],[-2,-.28,-1.0,-.72,-.65,.42,-.38,.94,0],[-4,-.34,-1.25,-1.12,-.82,.55,-.62,.9,0],[1,-.12,-.1,-1.45,.18,-.12,-.82,1.04,0],[0,-.06,.16,-.3,.08,-.05,-.16,1,0]],
 jump:[[-2,-.12,.65,-.48,-.72,.62,-.18,.97,8],[-5,-.18,.88,-.72,-.95,.72,-.25,.94,12],[-3,-.1,.72,-.54,-.75,.6,-.18,.98,7]],
 doubleJump:[[-5,-.2,1.15,-.9,-1.1,.82,-.4,.92,15],[-8,-.28,1.25,-1.02,-1.25,.92,-.46,.9,18],[-4,-.16,.92,-.76,-.86,.72,-.3,.95,12],[0,-.08,.55,-.35,-.6,.48,-.16,1,6]],
 fall:[[1,.1,.9,-.78,.85,-.82,.12,1,6],[2,.16,1.05,-.92,1.05,-.95,.18,1.02,8]],
 land:[[2,.12,-.25,.3,-.7,.65,.12,.84,0],[1,.05,-.05,.08,-.35,.32,.04,.91,0],[0,0,.08,-.08,0,0,0,1,0]],
 jab:[[0,-.04,-.35,.18,-.1,.1,-.12,1,0],[0,-.12,-.82,-.28,-.18,.12,-.35,1,0],[1,.18,.16,-1.35,.22,-.12,-1.02,1.03,0],[0,.06,.12,-.2,.05,-.02,-.2,1,0]],
 strong:[[0,-.08,-.65,-.3,-.16,.1,-.38,1,0],[-1,-.13,-.9,-.58,-.22,.16,-.55,1,0],[1,.22,.12,-1.52,.22,-.18,-1.18,1.02,0],[0,.1,.28,-.75,.1,-.1,-.55,1,0],[0,0,.08,-.12,0,0,0,1,0]],
 'strong-up':[[0,-.08,-.35,.05,-.18,.1,-.15,1,0],[-2,-.16,-.8,-.42,-.15,.12,-.25,1,0],[-5,-.2,-1.4,-1.1,-.45,.35,-.6,.97,0],[-2,-.1,-.8,-.45,-.15,.12,-.2,1,0],[0,0,.08,-.08,0,0,0,1,0]],
 'strong-down':[[0,.06,-.2,.12,.1,-.12,.05,1,0],[2,.12,-.75,.3,.55,-.45,.25,.98,0],[5,.2,-1.1,.7,.95,-.85,.55,.94,0],[2,.12,-.45,.3,.45,-.35,.2,.98,0],[0,0,.08,-.08,0,0,0,1,0]],
 smash:[[0,-.08,-.6,-.8,-.1,.1,-.65,1,0],[-2,-.17,-1.2,-1.05,-.2,.18,-1.0,1,0],[-4,-.25,-1.45,-1.2,-.35,.3,-1.3,.98,0],[-2,.25,.2,-1.65,.2,-.1,-1.55,1.06,0],[2,.2,.55,-.65,.6,-.55,-.55,1.02,0],[1,.06,.25,-.22,.25,-.2,-.2,1,0],[0,0,.08,-.08,0,0,0,1,0]],
 'smash-up':[[0,-.06,-.4,-.5,0,0,-.3,1,0],[-2,-.2,-1.2,-1.25,-.1,.1,-.9,1,0],[-5,-.28,-1.6,-1.7,-.35,.2,-1.4,.96,0],[-6,-.32,-1.7,-1.9,-.5,.3,-1.55,.95,0],[-2,-.12,-.8,-.6,-.1,.1,-.4,1,0],[0,0,.08,-.08,0,0,0,1,0],[0,0,.08,-.08,0,0,0,1,0]],
 'smash-down':[[0,.08,-.25,.12,0,0,.1,1,0],[2,.18,-.8,.5,.2,-.2,.35,.98,0],[5,.25,-1.1,1.2,.65,-.65,.95,.92,0],[7,.3,-1.4,1.5,.9,-.8,1.2,.88,0],[3,.16,-.65,.55,.5,-.4,.4,.96,0],[0,0,.08,-.08,0,0,0,1,0],[0,0,.08,-.08,0,0,0,1,0]],
 air:[[0,-.1,.95,-1.05,-.65,.7,-.5,1,10],[-2,-.16,1.1,-1.3,-.8,.82,-.7,.96,12],[0,.08,-.45,.55,.75,-.8,.3,1,8],[1,.1,-.9,.9,.85,-.9,.4,1,10],[0,0,.08,-.08,0,0,0,1,0]],
 'air-up':[[0,-.15,.5,-.65,-.5,.45,-.3,1,8],[-3,-.22,-.85,-1.25,-.4,.35,-.8,.96,12],[-6,-.24,-1.3,-1.65,-.25,.2,-1.1,.94,15],[-1,-.12,-.35,-.8,-.1,.1,-.6,1,8],[0,0,.08,-.08,0,0,0,1,0]],
 'air-down':[[0,.12,-.3,.35,.2,-.1,.25,1,4],[2,.2,-.9,.9,.75,-.75,.85,.96,2],[4,.28,-1.2,1.25,1.3,-1.2,1.15,.92,0],[2,.16,-.45,.65,.7,-.6,.6,.98,0],[0,0,.08,-.08,0,0,0,1,0]],
 'special-neutral':[[0,-.1,-.5,-.55,0,0,-.25,1,0],[-2,-.16,-.95,-.9,-.12,.12,-.65,.98,0],[-3,-.18,-1.15,-1.25,-.18,.18,-.95,.96,0],[-1,-.08,-.55,-.65,0,0,-.5,1,0],[0,0,.08,-.08,0,0,0,1,0]],
 'special-side':[[0,-.1,-.5,.12,-.15,.1,.1,1,0],[-1,-.18,-.9,-.5,-.35,.25,-.45,.98,0],[-2,-.24,-.8,-1.4,-.6,.55,-1.05,.95,0],[-1,-.2,-.55,-1.1,-.45,.42,-.75,.96,0],[0,-.08,.1,-.4,0,0,-.25,1,0]],
 'special-up':[[0,-.18,.9,-.8,-.6,.5,-.35,.96,10],[-4,-.24,1.2,-1.2,-.95,.78,-.8,.92,14],[-7,-.28,1.35,-1.45,-1.1,.88,-1.1,.9,18],[-5,-.22,1.1,-1.05,-.8,.65,-.6,.94,15],[-1,-.1,.5,-.4,-.3,.25,-.2,1,5]],
 'special-down':[[0,.12,-.3,.35,.1,-.1,.2,1,0],[3,.2,-.8,.8,.6,-.5,.65,.96,0],[6,.28,-1.1,1.35,1.1,-1,.95,.9,0],[4,.2,-.65,.8,.7,-.65,.7,.94,0],[0,0,.08,-.08,0,0,0,1,0]],
 guard:[[0,-.06,-.15,-.8,0,0,-.1,1,0],[0,-.08,-.2,-.88,0,0,-.12,1,0],[0,-.06,-.15,-.8,0,0,-.1,1,0]],
 dodge:[[0,-.28,.45,-.55,-.65,.65,-.4,.95,0],[-2,-.5,.95,-.95,-.95,.9,-.7,.9,0],[-1,-.48,1.0,-.9,-.8,.8,-.65,.92,0],[0,-.18,.2,-.3,-.2,.2,-.2,1,0]],
 hurt:[[0,.22,1.0,.6,.4,-.35,.4,.96,0],[1,.28,1.25,.85,.55,-.45,.55,.94,0],[0,.12,.5,.4,.2,-.2,.2,1,0]],
 launch:[[-2,.55,1.4,1.25,.85,-.75,1.0,.94,0],[-4,.68,1.55,1.4,1.05,-.9,1.2,.9,0],[-3,.72,1.65,1.48,.9,-.8,1.25,.92,0],[0,.45,1.05,.9,.5,-.5,.75,.96,0]],
 ledge:[[4,-.18,1.4,-1.2,.65,-.2,-.5,.94,0],[4,-.16,1.35,-1.18,.6,-.15,-.45,.94,0]],
 respawn:[[-8,-.1,.5,-.45,-.6,.55,-.2,.82,8],[-5,-.08,.7,-.6,-.35,.32,-.3,.9,9],[-2,-.04,.4,-.2,-.15,.15,-.1,.96,4],[0,0,.08,-.08,0,0,0,1,0]],
 victory:[[0,-.1,-.2,-1.1,-.1,.1,-.4,1,0],[-2,-.16,-.6,-1.4,-.3,.2,-.7,.98,0],[-4,-.2,-.8,-1.55,-.4,.25,-.9,.96,0],[-2,-.12,-.45,-.8,-.2,.15,-.3,1,0]],
 ko:[[0,.45,1.4,.9,.5,-.4,.7,.96,0],[3,.72,1.6,1.2,.9,-.8,1.0,.9,0],[5,.82,1.7,1.3,1.2,-1.0,1.15,.86,0]]
};
export const CHARACTER_POSE_TRACKS={
 mario:{
  idle:[[0,0,.26,-.3,-.08,.06,0,1,0],[1,-.02,.08,-.12,.12,-.08,0,1.02,0],[0,.01,.32,-.22,-.12,.1,0,1,0]],
  jab:[[0,-.04,-.2,.12,-.1,.08,-.08,1,0],[0,-.16,-.95,-.3,-.22,.12,-.28,1,0],[1,.16,.1,-1.5,.16,-.08,-.95,1.03,0],[0,.06,.2,-.22,.08,-.04,-.15,1,0]],
  smash:[[0,-.1,-.8,-.7,-.1,.08,-.2,1,0],[-2,-.2,-1.1,-1.25,-.25,.15,-.6,1,0],[1,.2,.25,-1.7,.2,-.15,-1.15,1.05,0],[0,.04,.12,-.25,.04,0,-.1,1,0]],
  'special-side':[[0,-.08,.1,-.35,-.15,.1,-.1,1,0],[-2,-.18,.6,-.8,-.4,.3,-.5,.96,0],[-1,-.15,.9,-1.25,-.6,.4,-.85,.94,0],[0,-.04,.2,-.35,-.1,.08,-.25,1,0]]
 },
 'donkey-kong':{
  idle:[[0,.12,.55,-.65,.08,-.05,0,1.02,0],[1,.1,.38,-.5,.08,-.05,0,1,0],[0,.12,.58,-.62,.08,-.05,0,1.02,0]],
  jab:[[0,.05,-.1,-.3,-.12,.1,0,1,0],[-1,.18,.5,-1.25,-.22,.18,-.2,1,0],[1,.3,.18,-1.6,.2,-.1,-.4,1.08,0],[0,.08,.35,-.55,.1,-.05,0,1,0]],
  smash:[[0,.15,-.2,-.4,-.25,.18,0,1,0],[-3,.25,-.8,-1.1,-.45,.3,0,.98,0],[-5,.36,-1.1,-1.8,-.6,.45,0,.92,0],[1,.25,.15,-1.2,.5,-.3,0,1.08,0],[0,.08,.3,-.45,.12,-.08,0,1,0]],
  'special-side':[[0,.05,.4,-.2,.05,0,0,1,0],[1,.2,.8,-.7,-.25,.15,0,.98,0],[2,.28,1.1,-1.3,-.45,.25,0,.94,0],[0,.1,.35,-.35,.1,-.05,0,1,0]]
 },
 link:{
  idle:[[0,-.03,.2,-.6,.02,-.02,-.65,1,0],[0,-.04,.12,-.7,.02,-.02,-.7,1,0],[0,-.02,.18,-.55,.02,-.02,-.62,1,0]],
  jab:[[0,-.05,.05,-.7,-.12,.08,-.45,1,0],[-1,-.12,-.15,-1.0,-.18,.1,-.95,1,0],[0,.15,-.05,-1.35,.1,-.05,-1.25,1.02,0],[0,.02,.12,-.45,0,0,-.2,1,0]],
  smash:[[0,-.08,-.1,-.85,-.08,.06,-.6,1,0],[-2,-.16,-.5,-1.4,-.2,.12,-1.25,1,0],[-3,-.2,.4,-1.8,-.2,.14,-1.65,.98,0],[1,.12,.2,-1.2,.12,-.08,-1.4,1.03,0],[0,.02,.08,-.35,0,0,-.2,1,0]],
  'special-side':[[0,-.04,.18,-.5,-.1,.05,-.4,1,0],[-1,-.12,-.25,-1.1,-.2,.15,-.9,.98,0],[-1,-.18,-.05,-1.55,-.3,.2,-1.3,.96,0],[0,-.02,.15,-.5,0,0,-.3,1,0]]
 },
 samus:{
  idle:[[0,-.08,.2,-.55,.04,-.02,-.25,1,0],[0,-.1,.14,-.62,.04,-.02,-.25,1,0],[0,-.06,.22,-.5,.04,-.02,-.22,1,0]],
  jab:[[0,-.08,.1,-.45,-.08,.05,-.18,1,0],[0,-.12,.3,-1.0,-.18,.1,-.35,1,0],[0,.06,.16,-1.4,.08,-.04,-.55,1.02,0],[0,0,.14,-.55,0,0,-.2,1,0]],
  smash:[[0,-.12,.1,-.4,-.12,.08,-.2,1,0],[-2,-.22,-.3,-1.1,-.25,.15,-.45,.98,0],[-3,-.26,.15,-1.7,-.3,.2,-.75,.96,0],[0,.08,.32,-1.35,.12,-.08,-.9,1.03,0],[0,0,.12,-.5,0,0,-.2,1,0]],
  'special-neutral':[[0,-.12,.2,-.65,0,0,-.25,1,0],[-1,-.12,.22,-.9,0,0,-.45,1,0],[-1,-.15,.25,-1.1,0,0,-.65,1,0],[0,-.04,.2,-.65,0,0,-.3,1,0]]
 },
 yoshi:{
  idle:[[1,0,.1,-.1,-.02,.02,0,1.02,0],[2,-.02,.05,-.08,.02,-.02,0,1.04,0],[1,0,.12,-.1,-.02,.02,0,1.02,0]],
  jab:[[0,-.04,.1,-.25,-.12,.08,0,1,0],[0,-.16,-.25,-.95,-.2,.1,0,1,0],[1,.1,.1,-1.35,.15,-.1,0,1.02,0],[0,.02,.08,-.2,0,0,0,1,0]],
  smash:[[0,-.08,-.2,-.35,-.15,.1,0,1,0],[-2,-.2,-.6,-.85,-.3,.18,0,.98,0],[-4,-.25,-.8,-1.5,-.4,.25,0,.94,0],[1,.12,.05,-1.3,.15,-.1,0,1.04,0],[0,0,.1,-.22,0,0,0,1,0]],
  'special-side':[[0,-.04,.1,-.2,-.08,.05,0,1,0],[-1,-.12,-.1,-.8,-.15,.1,0,.98,0],[-1,-.12,.3,-1.0,-.2,.12,0,.96,0],[0,0,.12,-.25,0,0,0,1,0]]
 },
 kirby:{
  idle:[[1,0,.02,-.02,0,0,0,1.02,0],[2,0,0,0,0,0,0,1.05,0],[1,0,.02,-.02,0,0,0,1.02,0]],
  jab:[[0,0,-.2,.2,0,0,0,1,0],[0,-.12,-.7,-.8,-.1,.08,0,1,0],[1,.08,.1,-1.2,.08,-.08,0,1.02,0],[0,0,.05,-.1,0,0,0,1,0]],
  smash:[[0,0,-.4,-.35,0,0,0,1,0],[-2,-.08,-.9,-1.0,-.1,.1,0,.98,0],[-3,-.12,-1.2,-1.6,-.1,.1,0,.94,0],[1,.08,.1,-1.3,.1,-.1,0,1.05,0],[0,0,.04,-.1,0,0,0,1,0]],
  'special-side':[[0,0,.1,-.1,0,0,0,1,0],[-1,-.05,.4,-.35,-.1,.08,0,.98,0],[-2,-.1,.85,-.8,-.12,.08,0,.92,0],[0,0,.08,-.08,0,0,0,1,0]]
 },
 pikachu:{
  idle:[[1,-.08,.1,-.12,-.05,.05,0,1.02,0],[2,-.1,.05,-.08,.05,-.05,0,1.04,0],[1,-.08,.12,-.1,-.05,.05,0,1.02,0]],
  jab:[[0,-.08,-.1,.1,-.12,.1,0,1,0],[0,-.18,-.5,-.55,-.2,.15,0,1,0],[1,.12,.15,-1.2,.1,-.08,0,1.02,0],[0,-.03,.05,-.12,0,0,0,1,0]],
  smash:[[0,-.08,-.2,-.35,-.1,.1,0,1,0],[-2,-.18,-.8,-1.15,-.3,.2,0,.97,0],[-3,-.22,-1.25,-1.55,-.4,.25,0,.94,0],[1,.1,.15,-1.2,.15,-.1,0,1.03,0],[0,0,.08,-.12,0,0,0,1,0]],
  'special-side':[[0,-.12,.1,-.22,-.06,.06,0,1,0],[-2,-.2,-.2,-.75,-.2,.2,0,.96,0],[-3,-.28,-.4,-1.2,-.35,.3,0,.9,0],[0,-.04,.12,-.18,0,0,0,1,0]]
 },
 fox:{
  idle:[[0,-.12,.1,-.52,.02,-.02,-.2,1,0],[0,-.14,.06,-.58,.02,-.02,-.2,1,0],[0,-.1,.12,-.48,.02,-.02,-.18,1,0]],
  jab:[[0,-.1,.05,-.58,-.12,.08,-.18,1,0],[0,-.18,-.15,-1.0,-.2,.12,-.32,1,0],[1,.12,.06,-1.35,.1,-.05,-.5,1.02,0],[0,0,.08,-.5,0,0,-.15,1,0]],
  smash:[[0,-.1,.05,-.62,-.12,.08,-.22,1,0],[-1,-.2,-.3,-1.3,-.3,.18,-.48,.98,0],[-2,-.24,.1,-1.7,-.3,.2,-.75,.94,0],[0,.06,.3,-1.3,.1,-.05,-.85,1.04,0],[0,0,.1,-.5,0,0,-.2,1,0]],
  'special-neutral':[[0,-.12,.05,-.62,0,0,-.2,1,0],[-1,-.14,.1,-.75,0,0,-.4,1,0],[-1,-.14,.15,-.95,0,0,-.6,1,0],[0,-.06,.08,-.6,0,0,-.2,1,0]]
 },
 'captain-falcon':{
  idle:[[0,-.1,.42,-.4,.04,-.02,0,1,0],[0,-.12,.55,-.55,.04,-.02,0,1,0],[0,-.08,.35,-.3,.04,-.02,0,1,0]],
  jab:[[0,-.06,-.1,-.15,-.1,.08,0,1,0],[0,-.2,-.55,-.8,-.2,.12,0,1,0],[1,.18,.2,-1.45,.18,-.1,0,1.04,0],[0,.02,.1,-.2,0,0,0,1,0]],
  smash:[[0,-.08,-.35,-.42,-.12,.08,0,1,0],[-2,-.18,-.8,-1.1,-.3,.18,0,.98,0],[-3,-.28,-1.2,-1.6,-.45,.25,0,.94,0],[1,.2,.3,-1.75,.2,-.12,0,1.05,0],[0,0,.1,-.2,0,0,0,1,0]],
  'special-side':[[0,-.1,.25,-.35,-.12,.1,0,1,0],[-2,-.2,.75,-.95,-.35,.2,0,.97,0],[-3,-.28,1.1,-1.35,-.5,.3,0,.92,0],[0,-.08,.25,-.35,0,0,0,1,0]]
 },
 bowser:{
  idle:[[0,.14,.52,-.62,.12,-.08,0,1.02,0],[1,.16,.62,-.72,.12,-.08,0,1.04,0],[0,.14,.5,-.6,.12,-.08,0,1.02,0]],
  jab:[[0,.12,.2,-.25,-.12,.08,0,1,0],[0,.2,.65,-.8,-.25,.15,0,1,0],[2,.28,1.0,-1.2,-.35,.22,0,1.05,0],[0,.1,.25,-.3,0,0,0,1,0]],
  smash:[[0,.1,.35,-.25,-.18,.1,0,1,0],[-2,.24,.9,-.65,-.3,.15,0,.98,0],[-4,.35,1.25,-1.2,-.45,.25,0,.92,0],[2,.3,1.1,-1.6,-.5,.3,0,.9,0],[0,.12,.3,-.3,0,0,0,1,0]],
  'special-side':[[0,.1,.2,-.15,-.08,.04,0,1,0],[1,.22,.8,-.55,-.2,.12,0,.98,0],[2,.3,1.1,-1.0,-.35,.2,0,.94,0],[0,.12,.25,-.2,0,0,0,1,0]]
 },
 marth:{
  idle:[[0,-.05,.12,-.68,.02,-.02,-.72,1,0],[0,-.06,.08,-.76,.02,-.02,-.78,1,0],[0,-.04,.14,-.62,.02,-.02,-.68,1,0]],
  jab:[[0,-.05,.05,-.72,-.12,.08,-.55,1,0],[-1,-.12,-.25,-1.05,-.18,.1,-1.0,1,0],[0,.12,-.1,-1.45,.08,-.04,-1.28,1.02,0],[0,0,.08,-.55,0,0,-.25,1,0]],
  smash:[[0,-.08,-.15,-.8,-.1,.05,-.7,1,0],[-2,-.2,-.6,-1.3,-.25,.12,-1.25,.98,0],[-3,-.24,.1,-1.8,-.35,.18,-1.65,.96,0],[1,.12,.3,-1.6,.12,-.05,-1.45,1.04,0],[0,0,.08,-.45,0,0,-.2,1,0]],
  'special-side':[[0,-.06,.1,-.62,-.1,.05,-.58,1,0],[-1,-.14,-.4,-1.2,-.2,.12,-1.05,.98,0],[-1,-.16,.05,-1.55,-.3,.18,-1.32,.96,0],[0,-.03,.1,-.5,0,0,-.2,1,0]]
 },
 sonic:{
  idle:[[0,-.2,-.4,-.22,.04,-.03,0,1,0],[0,-.22,-.48,-.18,.04,-.03,0,1,0],[0,-.18,-.36,-.2,.04,-.03,0,1,0]],
  jab:[[0,-.18,-.5,-.25,-.15,.1,0,1,0],[0,-.3,-1.0,-.6,-.25,.18,0,.98,0],[1,-.05,-.05,-1.15,.12,-.1,0,1.04,0],[0,-.16,-.4,-.2,0,0,0,1,0]],
  smash:[[0,-.22,-.55,-.35,-.1,.08,0,1,0],[-2,-.3,-1.0,-1.1,-.28,.17,0,.97,0],[-3,-.36,-1.3,-1.5,-.4,.22,0,.92,0],[1,-.05,.05,-1.55,.12,-.08,0,1.05,0],[0,-.16,-.3,-.2,0,0,0,1,0]],
  'special-side':[[0,-.22,-.3,-.18,-.05,.04,0,1,0],[-2,-.35,-.65,-.55,-.3,.25,0,.94,0],[-4,-.45,-1.0,-.95,-.5,.35,0,.88,0],[-1,-.25,-.3,-.25,-.1,.08,0,.98,0]]
 },
 ryu:{
  idle:[[0,-.1,-.72,-.55,.04,-.03,0,1,0],[0,-.12,-.82,-.62,.04,-.03,0,1,0],[0,-.08,-.65,-.5,.04,-.03,0,1,0]],
  jab:[[0,-.08,-.8,-.55,-.12,.1,0,1,0],[-1,-.18,-1.1,-.9,-.2,.15,0,.98,0],[0,.14,-.35,-1.7,.12,-.08,0,1.04,0],[0,-.04,-.7,-.5,0,0,0,1,0]],
  smash:[[0,-.1,-.85,-.62,-.15,.1,0,1,0],[-2,-.22,-1.25,-1.1,-.25,.16,0,.97,0],[-3,-.26,-1.5,-1.5,-.4,.25,0,.92,0],[1,.18,-.1,-1.9,.15,-.1,0,1.06,0],[0,-.04,-.65,-.5,0,0,0,1,0]],
  'special-side':[[0,-.1,-.65,-.5,-.1,.05,0,1,0],[-2,-.2,-1.0,-.85,-.25,.15,0,.98,0],[-4,-.28,-1.35,-1.3,-.4,.25,0,.92,0],[0,-.08,-.65,-.5,0,0,0,1,0]]
 },
 'mega-man':{
  idle:[[0,-.08,.08,-.58,.02,-.02,-.2,1,0],[0,-.1,.06,-.62,.02,-.02,-.25,1,0],[0,-.06,.1,-.54,.02,-.02,-.18,1,0]],
  jab:[[0,-.08,.04,-.55,-.12,.08,-.2,1,0],[0,-.15,-.18,-.95,-.2,.12,-.35,1,0],[0,.1,.08,-1.3,.1,-.06,-.55,1.02,0],[0,0,.08,-.5,0,0,-.18,1,0]],
  smash:[[0,-.1,.06,-.65,-.12,.08,-.25,1,0],[-2,-.2,-.25,-1.2,-.25,.14,-.45,.98,0],[-2,-.22,.1,-1.7,-.3,.18,-.8,.96,0],[0,.06,.25,-1.45,.12,-.08,-.95,1.04,0],[0,0,.08,-.5,0,0,-.18,1,0]],
  'special-neutral':[[0,-.1,.05,-.62,0,0,-.2,1,0],[-1,-.13,.1,-.8,0,0,-.38,1,0],[-1,-.15,.2,-1.0,0,0,-.65,1,0],[0,-.05,.08,-.58,0,0,-.22,1,0]]
 },
 luigi:{
  idle:[[0,-.08,.2,-.15,-.02,.02,0,1,0],[1,-.1,.25,-.08,.02,-.02,0,1.02,0],[0,-.07,.18,-.2,-.02,.02,0,1,0]],
  jab:[[0,-.08,.1,-.2,-.1,.08,0,1,0],[1,-.18,-.2,-.8,-.2,.14,0,.98,0],[0,.13,.2,-1.35,.12,-.08,0,1.03,0],[0,0,.15,-.25,0,0,0,1,0]],
  smash:[[0,-.12,-.1,-.25,-.1,.05,0,1,0],[-2,-.24,-.65,-.9,-.25,.16,0,.98,0],[-3,-.3,-.85,-1.5,-.38,.22,0,.93,0],[1,.1,.18,-1.55,.1,-.08,0,1.05,0],[0,-.04,.15,-.28,0,0,0,1,0]],
  'special-up':[[0,-.15,.4,-.4,-.3,.3,0,1,0],[-3,-.22,1.1,-1.0,-.7,.6,0,.93,6],[-6,-.3,1.35,-1.3,-1,.8,0,.88,13],[-2,-.14,.65,-.55,-.5,.38,0,.96,6],[0,-.04,.15,-.15,0,0,0,1,0]]
 },
 peach:{
  idle:[[0,-.04,.05,-.12,-.02,.02,0,1.01,0],[1,-.04,.1,-.12,.02,-.02,0,1.02,0],[0,-.03,.06,-.1,-.02,.02,0,1.01,0]],
  jab:[[0,-.02,-.1,-.2,-.08,.06,0,1,0],[0,-.1,-.4,-.7,-.1,.08,0,1,0],[0,.08,.05,-1.2,.08,-.05,0,1.02,0],[0,0,.08,-.18,0,0,0,1,0]],
  smash:[[0,-.05,-.2,-.2,-.1,.08,0,1,0],[-1,-.12,-.55,-.85,-.2,.15,0,.99,0],[-2,-.16,-.8,-1.35,-.3,.2,0,.96,0],[0,.08,.2,-1.45,.12,-.08,0,1.04,0],[0,0,.06,-.18,0,0,0,1,0]],
  'special-neutral':[[0,-.02,.1,-.25,0,0,0,1,0],[-1,-.05,.25,-.55,-.05,.05,0,1,0],[-1,-.06,.42,-.8,-.1,.1,0,1,0],[0,-.02,.12,-.25,0,0,0,1,0]]
 },
 ganondorf:{
  idle:[[0,.16,.55,-.7,.08,-.06,-.1,1.02,0],[1,.17,.6,-.78,.08,-.06,-.1,1.03,0],[0,.16,.5,-.66,.08,-.06,-.1,1.02,0]],
  jab:[[0,.12,.35,-.35,-.12,.08,-.08,1,0],[-1,.2,.75,-.9,-.25,.15,-.15,.98,0],[2,.28,1.05,-1.5,-.35,.2,-.35,1.06,0],[0,.1,.35,-.45,0,0,-.08,1,0]],
  smash:[[0,.12,.5,-.4,-.18,.1,-.12,1,0],[-2,.28,1.0,-.85,-.3,.18,-.3,.98,0],[-5,.4,1.3,-1.35,-.55,.32,-.5,.9,0],[2,.3,1.1,-1.65,-.5,.3,-.45,1.08,0],[0,.12,.35,-.45,0,0,-.1,1,0]],
  'special-neutral':[[0,.12,.5,-.55,0,0,-.15,1,0],[-1,.2,.8,-.9,-.1,.1,-.4,.98,0],[-2,.26,1.1,-1.35,-.2,.16,-.7,.95,0],[0,.12,.35,-.5,0,0,-.2,1,0]]
 },
 mewtwo:{
  idle:[[0,-.08,.12,-.5,.06,-.04,-.2,1,0],[0,-.12,.05,-.6,.05,-.03,-.25,1,0],[-1,-.08,.16,-.45,.06,-.04,-.18,1,0]],
  jab:[[0,-.06,.1,-.5,-.1,.08,-.2,1,0],[-1,-.12,-.25,-.9,-.2,.12,-.45,1,0],[0,.08,.1,-1.3,.12,-.08,-.7,1.02,0],[0,0,.1,-.45,0,0,-.2,1,0]],
  smash:[[0,-.1,.2,-.55,-.12,.08,-.25,1,0],[-2,-.18,.55,-1.1,-.25,.15,-.55,.98,0],[-4,-.25,.9,-1.55,-.38,.22,-.95,.94,0],[1,.08,.45,-1.75,.16,-.1,-1.15,1.04,0],[0,0,.15,-.5,0,0,-.3,1,0]],
  'special-neutral':[[0,-.08,.35,-.6,0,0,-.2,1,0],[-1,-.12,.7,-1.0,0,0,-.55,.98,0],[-2,-.16,.9,-1.3,0,0,-.85,.95,0],[0,-.05,.25,-.6,0,0,-.3,1,0]]
 },
 'meta-knight':{
  idle:[[0,-.1,.45,-.75,.03,-.02,-.78,1,0],[0,-.12,.52,-.82,.03,-.02,-.85,1,0],[0,-.08,.42,-.68,.03,-.02,-.72,1,0]],
  jab:[[0,-.08,.35,-.8,-.12,.08,-.75,1,0],[-1,-.16,.05,-1.15,-.2,.12,-1.15,1,0],[0,.12,.15,-1.55,.12,-.08,-1.55,1.03,0],[0,0,.25,-.65,0,0,-.6,1,0]],
  smash:[[0,-.08,.22,-.75,-.1,.06,-.7,1,0],[-2,-.2,-.1,-1.2,-.25,.15,-1.25,.98,0],[-3,-.24,.3,-1.75,-.35,.22,-1.8,.96,0],[1,.12,.45,-1.8,.12,-.08,-1.7,1.04,0],[0,0,.18,-.6,0,0,-.55,1,0]],
  'special-side':[[0,-.12,.4,-.8,-.1,.08,-.7,1,0],[-2,-.2,.8,-1.15,-.35,.2,-1.2,.96,0],[-3,-.25,1.0,-1.55,-.45,.25,-1.7,.93,0],[0,-.06,.3,-.7,0,0,-.65,1,0]]
 },
 wario:{
  idle:[[0,.1,.52,-.5,.08,-.05,.05,1.02,0],[1,.13,.65,-.55,.08,-.05,.05,1.04,0],[0,.1,.48,-.45,.08,-.05,.05,1.02,0]],
  jab:[[0,.12,.4,-.3,-.12,.08,0,1,0],[0,.18,.7,-.95,-.2,.12,0,1,0],[1,.25,.3,-1.4,.16,-.08,0,1.04,0],[0,.1,.4,-.35,0,0,0,1,0]],
  smash:[[0,.12,.5,-.3,-.18,.12,0,1,0],[-2,.25,1.0,-.85,-.3,.2,0,.98,0],[-4,.36,1.3,-1.4,-.45,.28,0,.92,0],[2,.32,.95,-1.65,-.45,.25,0,.9,0],[0,.12,.4,-.35,0,0,0,1,0]],
  'special-down':[[0,.15,.3,-.2,0,0,0,1,0],[2,.25,.65,-.75,.15,-.1,0,.98,0],[5,.35,.8,-1.15,.3,-.2,0,.93,0],[2,.22,.35,-.55,.1,-.05,0,.97,0],[0,.1,.15,-.2,0,0,0,1,0]]
 },
 snake:{
  idle:[[0,-.12,-.2,-.55,.05,-.03,-.1,1,0],[0,-.14,-.25,-.62,.05,-.03,-.1,1,0],[0,-.1,-.15,-.5,.05,-.03,-.1,1,0]],
  jab:[[0,-.12,-.3,-.45,-.1,.08,-.1,1,0],[-1,-.2,-.65,-.95,-.2,.12,-.2,.98,0],[0,-.05,-.1,-1.25,.1,-.06,-.25,1.02,0],[0,-.1,-.22,-.42,0,0,-.1,1,0]],
  smash:[[0,-.14,-.3,-.55,-.15,.1,-.1,1,0],[-2,-.25,-.65,-1.0,-.3,.18,-.25,.98,0],[-3,-.28,-.35,-1.45,-.4,.2,-.45,.94,0],[0,.06,.1,-1.55,.12,-.08,-.5,1.04,0],[0,-.1,-.2,-.45,0,0,-.1,1,0]],
  'special-neutral':[[0,-.12,-.2,-.55,0,0,-.1,1,0],[-1,-.14,-.25,-.7,0,0,-.25,1,0],[-1,-.15,-.35,-.85,0,0,-.4,1,0],[0,-.1,-.2,-.55,0,0,-.1,1,0]]
 },
 lucario:{
  idle:[[0,-.1,.35,-.55,.04,-.03,-.25,1,0],[0,-.12,.4,-.62,.04,-.03,-.3,1,0],[0,-.08,.32,-.5,.04,-.03,-.22,1,0]],
  jab:[[0,-.1,.2,-.35,-.12,.08,-.1,1,0],[-1,-.18,.4,-.95,-.25,.15,-.3,1,0],[1,.08,.6,-1.4,.15,-.1,-.6,1.03,0],[0,-.04,.2,-.4,0,0,-.15,1,0]],
  smash:[[0,-.12,.35,-.4,-.15,.1,-.18,1,0],[-2,-.24,.8,-.9,-.3,.2,-.5,.98,0],[-4,-.3,1.1,-1.4,-.45,.3,-.85,.94,0],[1,.1,.7,-1.7,.18,-.1,-1.0,1.05,0],[0,-.05,.25,-.4,0,0,-.15,1,0]],
  'special-neutral':[[0,-.1,.32,-.55,0,0,-.15,1,0],[-1,-.16,.55,-.9,0,0,-.42,.98,0],[-2,-.2,.75,-1.2,0,0,-.7,.95,0],[0,-.06,.32,-.55,0,0,-.18,1,0]]
 },
 'little-mac':{
  idle:[[0,-.12,-.7,-.95,.08,-.06,0,1,0],[0,-.14,-.78,-1.02,.08,-.06,0,1,0],[0,-.1,-.62,-.9,.08,-.06,0,1,0]],
  jab:[[0,-.12,-.75,-.92,-.12,.1,0,1,0],[-1,-.2,-1.0,-1.2,-.2,.16,0,1,0],[1,.1,-.25,-1.65,.12,-.08,0,1.03,0],[0,-.08,-.65,-.9,0,0,0,1,0]],
  smash:[[0,-.12,-.8,-.9,-.15,.12,0,1,0],[-2,-.22,-1.2,-1.35,-.25,.18,0,.98,0],[-4,-.28,-1.5,-1.65,-.4,.25,0,.94,0],[1,.12,-.15,-1.85,.14,-.08,0,1.06,0],[0,-.08,-.7,-.88,0,0,0,1,0]],
  'special-side':[[0,-.12,-.65,-.9,-.1,.08,0,1,0],[-2,-.22,-1.0,-1.25,-.25,.16,0,.98,0],[-4,-.3,-1.35,-1.6,-.42,.28,0,.93,0],[0,-.08,-.65,-.9,0,0,0,1,0]]
 },
 ridley:{
  idle:[[0,.05,.5,-.3,.1,-.08,-.1,1,5],[1,.08,.55,-.35,.12,-.1,-.12,1,9],[0,.04,.45,-.28,.1,-.08,-.1,1,5]],
  jab:[[0,.04,.4,-.2,-.12,.1,-.05,1,4],[-1,.12,.7,-.8,-.2,.16,-.2,.98,8],[1,.2,1.0,-1.2,.15,-.1,-.35,1.03,13],[0,.05,.4,-.28,0,0,-.05,1,5]],
  smash:[[0,.08,.5,-.25,-.18,.12,-.05,1,5],[-2,.2,.9,-.8,-.3,.22,-.3,.97,10],[-5,.3,1.2,-1.4,-.48,.34,-.65,.92,16],[2,.18,.7,-1.7,.2,-.14,-.9,1.04,10],[0,.05,.42,-.28,0,0,-.05,1,5]],
  'special-side':[[0,.04,.55,-.25,-.1,.08,0,1,7],[-2,.14,.9,-.95,-.3,.2,-.3,.97,12],[-4,.24,1.3,-1.5,-.5,.3,-.7,.92,17],[0,.05,.5,-.3,0,0,0,1,7]]
 },
 'banjo-kazooie':{
  idle:[[0,.02,.3,-.2,.12,-.08,0,1.01,0],[1,.03,.4,-.25,.14,-.1,0,1.03,0],[0,.02,.28,-.2,.12,-.08,0,1.01,0]],
  jab:[[0,.04,.2,-.15,-.12,.1,0,1,0],[-1,.12,.65,-.8,-.22,.18,0,.98,0],[1,.18,.2,-1.25,.2,-.12,0,1.04,0],[0,.02,.2,-.15,0,0,0,1,0]],
  smash:[[0,.05,.3,-.15,-.15,.12,0,1,0],[-2,.14,.8,-.75,-.3,.2,0,.98,0],[-3,.22,1.1,-1.3,-.4,.3,0,.94,0],[2,.14,.2,-1.5,.22,-.14,0,1.05,0],[0,.02,.25,-.2,0,0,0,1,0]],
  'special-neutral':[[0,.02,.22,-.2,0,0,0,1,0],[-1,.08,.5,-.5,0,0,0,.98,0],[-2,.12,.75,-.85,0,0,0,.95,0],[0,.02,.2,-.2,0,0,0,1,0]]
 },
 jigglypuff:{
  idle:[[1,0,.02,-.02,0,0,0,1.03,0],[2,0,.01,-.01,0,0,0,1.06,0],[1,0,.02,-.02,0,0,0,1.03,0]],
  jab:[[0,0,-.15,.15,0,0,0,1,0],[0,-.05,-.45,-.45,-.08,.08,0,1,0],[1,.02,.05,-.85,.08,-.08,0,1.02,0],[0,0,.03,-.1,0,0,0,1,0]],
  smash:[[0,0,-.25,-.2,0,0,0,1,0],[-1,-.04,-.65,-.75,-.08,.08,0,.98,0],[-2,-.08,-.9,-1.1,-.1,.1,0,.94,0],[1,.04,.08,-1.15,.1,-.08,0,1.04,0],[0,0,.03,-.1,0,0,0,1,0]],
  'special-neutral':[[0,0,.08,-.08,0,0,0,1,0],[1,-.02,.15,-.2,0,0,0,1,0],[2,-.03,.2,-.3,0,0,0,1,0],[1,0,.08,-.08,0,0,0,1,0]]
 },
 ness:{
  idle:[[0,-.03,.22,-.2,.02,-.02,0,1,0],[1,-.04,.15,-.12,.02,-.02,0,1.02,0],[0,-.02,.25,-.18,.02,-.02,0,1,0]],
  jab:[[0,-.02,.1,-.15,-.08,.06,0,1,0],[-1,-.1,-.3,-.72,-.16,.1,0,1,0],[0,.12,.1,-1.28,.12,-.08,0,1.02,0],[0,-.02,.1,-.16,0,0,0,1,0]],
  smash:[[0,-.04,-.2,-.18,-.1,.08,0,1,0],[-2,-.16,-.6,-.8,-.22,.14,0,.98,0],[-4,-.2,-.8,-1.45,-.35,.22,0,.94,0],[1,.08,.1,-1.65,.13,-.08,0,1.04,0],[0,-.02,.1,-.2,0,0,0,1,0]],
  'special-side':[[0,-.04,.1,-.2,0,0,0,1,0],[-1,-.1,.2,-.6,0,0,0,.98,0],[-2,-.15,.35,-1.0,0,0,0,.95,0],[0,-.03,.1,-.2,0,0,0,1,0]]
 },
 'pac-man':{
  idle:[[0,0,.05,-.05,0,0,0,1.02,0],[1,0,.02,-.02,0,0,0,1.05,0],[0,0,.05,-.05,0,0,0,1.02,0]],
  jab:[[0,0,-.08,.08,0,0,0,1,0],[0,-.04,-.4,-.35,-.05,.05,0,1,0],[1,.04,.08,-.8,.06,-.06,0,1.02,0],[0,0,.04,-.05,0,0,0,1,0]],
  smash:[[0,0,-.1,.1,0,0,0,1,0],[-1,-.05,-.5,-.5,-.08,.08,0,.98,0],[-2,-.08,-.9,-.9,-.12,.12,0,.94,0],[1,.04,.08,-1.1,.08,-.08,0,1.04,0],[0,0,.04,-.05,0,0,0,1,0]],
  'special-neutral':[[0,0,.05,-.05,0,0,0,1,0],[0,-.03,.3,-.35,0,0,0,.98,0],[-1,-.05,.55,-.6,0,0,0,.95,0],[0,0,.05,-.05,0,0,0,1,0]]
 }
};


// Per-character secondary signature tracks use tuned stance and strike parameters.
// These are complete keyframe clips, not a simple global tint or frame-rate multiplier.
function buildSignatureTracks(p){
 const b=p.back||0,f=p.front||0,l=p.lean||0,r=p.reach||0,w=p.weapon||0,bo=p.bob||0,c=p.curl||0,wing=p.wing||0;
 const idle=[
  [0,l,b,f,0,0,w*.2,1,wing],
  [bo,l*.82,b*.86,f*.9,.02,-.02,w*.28,1.015,wing*.7],
  [0,l,b,f,0,0,w*.2,1,wing]
 ];
 const jab=[
  [0,l+.04,b*1.12,f*.55,-.12,.08,w*.25,1,wing*.25],
  [-1,l-.02,b*.45,f+r*.45,-.18,.12,w*.55,.99,wing*.45],
  [bo*.35,l-.12,b*.12,f+r,w*.2,-.12,w,1.025,wing],
  [0,l*.3,b*.7,f*.7,0,0,w*.25,1,wing*.2]
 ];
 const smash=[
  [0,l+.04,b*1.2,f*.4,-.15,.1,w*.25,1,wing*.3],
  [-2,l-.04,b*.65,f+r*.15,-.28,.18,w*.5,.98,wing*.55],
  [-3,l-.12,b*.25,f+r,w*.35,-.2,w*.85,.94,wing],
  [1,l-.18,b*.1,f+r*1.15,w*.25,-.15,w*1.15,1.05,wing],
  [0,l*.25,b*.65,f*.65,0,0,w*.25,1,wing*.2]
 ];
 const special=(dir)=>[
  [0,l,b*.95,f*.45,dir==='up' ? .1 : 0,dir==='down' ? .1 : 0,w*.25,1,wing*.25],
  [dir==='up'?-2:dir==='down'?2:-1,l-.08,b*.5,f+r*.55,-.18,.12,w*.65,.98,wing*.65],
  [dir==='up'?-5:dir==='down'?4:-2,l-.16,b*.2,f+r,w*.3,-.18,w,dir==='up' ? .92 : dir==='down' ? .95 : 1,wing+Math.abs(c)*8],
  [0,l*.35,b*.75,f*.65,0,0,w*.25,1,wing*.2]
 ];
 const walk=[
  [0,l,b*.75,f*.72,-.38,.34,w*.18,1,wing*.5],
  [bo*.35,l*.8,b*.3,f*1.05,.26,-.28,w*.12,1.01,wing*.7],
  [0,l,b*.75,f*.72,.38,-.34,w*.18,1,wing*.5],
  [-bo*.25,l*.8,b*1.05,f*.3,-.26,.28,w*.12,.99,wing*.7]
 ];
 const run=[
  [-1,l-.16,b*1.15,-.9,-.9,.72,w*.3,.97,wing*.8],
  [bo*.5,l-.22,b*.35,f*.6,-.45,.34,w*.2,.94,wing],
  [1,l-.12,-.45,f*1.12,.82,-.8,-w*.2,1.04,wing*.7],
  [bo*.4,l-.2,-b*.9,f*.35,.45,-.4,-w*.12,.96,wing],
  [-1,l-.16,b*1.15,-.9,-.9,.72,w*.3,.97,wing*.8]
 ];
 const dash=[[1,l-.32,b*1.2,-1.1,-1.05,.88,w*.35,.9,wing],[-1,l-.36,b*.9,-.85,-.9,.72,w*.3,.92,wing],[0,l-.28,b*1.05,-1.05,-1,.86,w*.32,.91,wing]];
 const jump=[[-2,l-.12,b*.8,f*.9,-.48,.32,w*.2,.96,wing*.6],[-4,l-.18,b*1.08,f*1.05,-.28,.2,w*.1,.92,wing],[-3,l-.1,b*.75,f*.75,-.2,.14,w*.15,.96,wing*.8]];
 const doubleJump=[[-4,l-.2,b*1.2,f*1.12,-.72,.56,w*.22,.9,wing+4],[-7,l-.24,b*1.35,f*1.25,-.52,.4,w*.25,.88,wing+8],[-3,l-.14,b*.8,f*.8,-.2,.16,w*.1,.96,wing+2],[0,l-.06,b*.45,f*.42,.2,-.16,w*.05,1,wing]];
 const fall=[[1,l+.12,b*.9,f*.85,.42,-.4,w*.08,1.02,wing*.8],[0,l+.16,b*1.05,f*.95,.5,-.46,w*.08,1.04,wing],[1,l+.1,b*.8,f*.8,.35,-.3,w*.08,1.02,wing*.7]];
 const airBack=[[0,l-.08,b*.9,-f*.55,.38,-.34,-w*.12,1,wing*.5],[-1,l-.16,b*1.05,-f*.92,.62,-.58,-w*.2,.96,wing*.8],[1,l-.12,b*.72,-f*1.12,.48,-.46,-w*.16,.98,wing],[0,l*.25,b*.7,f*.35,0,0,w*.08,1,wing*.2]];
 const land=[[2,l+.12,-b*.2,f*.25,-.7,.65,w*.12,.82,wing*.4],[1,l+.08,b*.15,f*.35,-.35,.3,w*.1,.91,wing*.2],[0,l*.3,b*.45,f*.6,0,0,w*.1,1,0]];
 const jab2=[[0,l+.08,-b*.25,f*.4,-.12,.08,w*.2,1,wing*.2],[-1,l-.08,b*.2,f+r*.72,-.2,.14,w*.55,.98,wing*.3],[0,l-.1,b*.05,f+r*1.05,.18,-.12,w*.85,1.02,wing*.6],[0,l*.4,b*.7,f*.7,0,0,w*.2,1,0]];
 const jab3=[[0,l+.06,-b*.2,f*.25,-.2,.12,w*.2,1,wing*.2],[-2,l-.12,b*.85,-f*.2,-.42,.3,w*.4,.94,wing*.7],[-3,l-.2,b*.15,f+r*1.25,.32,-.2,w*1.2,.9,wing],[2,l-.1,b*.05,f+r*.7,.2,-.1,w*.95,1.08,wing*.5],[0,l*.2,b*.7,f*.6,0,0,w*.2,1,0]];
 const rapid=[
  [0,l+.04,b*.24,f*.12,-.06,.05,w*.12,1,wing*.2],
  [0,l-.08,b*.18,f+r*.9,-.16,.1,w*.62,.98,wing*.25],
  [0,l+.02,b*.52,f+r*.94,-.08,.08,w*.68,1,wing*.2],
  [-1,l-.1,b*.12,f+r*1.05,.12,-.08,w*.72,.98,wing*.3],
  [0,l+.02,b*.56,f+r*.96,-.08,.08,w*.68,1,wing*.2],
  [0,l-.1,b*.14,f+r*1.08,.14,-.1,w*.74,.98,wing*.3],
  [-1,l-.18,b*.05,f+r*1.25,.28,-.18,w*.95,.94,wing*.6],
  [0,l*.2,b*.7,f*.7,0,0,w*.18,1,0]
 ];
 const dashAttack=[[1,l-.25,b*.8,-f*.2,-.75,.55,w*.2,.92,wing*.5],[-1,l-.3,b*.3,f+r*1.2,-.25,.2,w*.9,.95,wing],[-2,l-.2,b*.1,f+r,.45,-.3,w*.65,1.02,wing*.5],[0,l*.2,b*.7,f*.7,0,0,w*.15,1,0]];
 const guard=[[0,l+.08,b*.82,f*1.05,.05,-.05,w*.08,.98,wing*.15],[0,l+.1,b*.88,f*1.12,.05,-.05,w*.08,.97,wing*.15],[0,l+.08,b*.82,f*1.05,.05,-.05,w*.08,.98,wing*.15]];
 const crouch=[[3,l+.18,b*.7,f*.7,.18,.18,w*.1,.76,wing*.2],[4,l+.22,b*.8,f*.75,.2,.2,w*.1,.74,wing*.2]];
 const crawl=[[4,l+.25,b*.9,f*.65,.48,-.2,w*.08,.7,wing*.2],[4,l+.22,b*.6,f*.9,-.2,.48,w*.08,.72,wing*.2]];
 const turnaround=[[0,l+.08,-f*.65,b*.65,-.1,.1,w*.1,1,wing*.2],[-1,l-.04,b*.6,-f*.65,.06,-.06,w*.2,.98,wing*.2],[0,l,b*.75,f*.75,0,0,w*.15,1,wing*.2]];
 const skid=[[1,l-.3,b*.8,f*.3,-.6,.6,w*.2,.9,wing*.4],[0,l-.34,b*.65,f*.25,-.4,.45,w*.15,.92,wing*.3],[-1,l-.12,b*.45,f*.55,.1,-.1,w*.1,1,wing*.2]];
 const spotDodge=[[0,l+.25,b*1.0,f*.8,-.4,.5,w*.1,.84,wing*.6],[1,l+.32,b*.2,f*1.1,-.2,.2,w*.1,.78,wing],[0,l+.12,b*.8,f*.8,.1,-.1,w*.1,1,wing*.2]];
 const roll=[[1,l+.45,b*.35,f*.55,-.65,.7,w*.1,.72,wing*.4],[2,l+.55,b*.2,f*.35,-.95,.9,w*.08,.66,wing*.6],[1,l+.4,b*.55,f*.65,-.4,.35,w*.1,.82,wing*.4],[0,l+.18,b*.8,f*.75,0,0,w*.1,1,wing*.2]];
 const airDodge=[[0,l-.12,b*1.1,f*.9,-.45,.45,w*.2,.9,wing],[-1,l-.05,b*.6,f*.5,-.2,.2,w*.1,.94,wing*.8],[0,l+.1,b*.95,f*.85,.3,-.25,w*.1,1,wing*.6]];
 const ledge=[[3,l+.12,-b*.2,-f*.3,.45,-.4,w*.1,.85,wing*.3],[3,l+.1,-b*.2,-f*.3,.42,-.4,w*.1,.85,wing*.3]];
 const ledgeAttack=[[1,l-.22,b*.2,f+r,-.6,.5,w*.65,.9,wing],[0,l-.15,b*.1,f+r*1.15,.35,-.2,w,1.02,wing],[0,l*.2,b*.7,f*.7,0,0,w*.2,1,0]];
 const grabbing=[[0,l-.1,b*.5,f*.8,-.1,.1,w*.15,1,wing*.2],[0,l-.12,b*.4,f*.95,-.1,.1,w*.2,1,wing*.2],[0,l-.1,b*.5,f*.8,0,0,w*.15,1,wing*.2]];
 const grabbed=[[0,l+.12,b*.7,f*.7,.1,-.1,w*.1,.96,wing*.2],[1,l+.18,b*.5,f*.55,-.1,.1,w*.1,.92,wing*.2]];
 const pummel=[[0,l-.16,b*.1,f*.75,-.08,.08,w*.1,1,wing*.2],[-1,l-.2,b*.05,f+r*.9,-.2,.12,w*.4,.98,wing*.3],[0,l-.12,b*.6,f*.8,0,0,w*.1,1,wing*.2]];
 const throwPose=[[0,l-.3,b*.2,f*.5,-.25,.15,w*.5,1,wing*.3],[-2,l-.38,b*.1,f+r*1.15,-.5,.3,w, .94,wing],[1,l-.1,b*.1,-f*.45,.5,-.3,w*.6,1.04,wing*.3],[0,l*.2,b*.7,f*.7,0,0,w*.15,1,0]];
 const intro=[[0,l-.12,b*.65,f*.75,-.12,.12,w*.2,.96,wing*.8],[-2,l-.2,b*.25,f+r*.55,-.3,.2,w*.55,.92,wing+3],[-1,l-.08,b*.4,f*.95,.2,-.15,w*.35,1.02,wing]];
 const tauntUp=[[0,l-.1,b*.2,f*.4,-.1,.1,w*.1,1,wing],[ -2,l-.2,b*.8,f*1.2,-.25,.18,w*.5,.96,wing+3],[-1,l-.12,b*.65,f*1.1,-.1,.1,w*.4,.98,wing+2]];
 const tauntSide=[[0,l+.12,b*.45,f*.35,-.08,.08,w*.1,1,wing*.5],[0,l-.08,b*.2,f+r*.8,.1,-.08,w*.7,1.02,wing],[0,l+.08,b*.55,f*.2,0,0,w*.2,1,wing*.4]];
 const tauntDown=[[0,l+.18,b*.6,f*.65,.12,-.12,w*.1,1,wing*.3],[3,l+.24,b*.1,f*.2,.35,-.2,w*.05,.88,wing],[1,l+.15,b*.45,f*.45,.1,-.1,w*.1,.95,wing*.4]];
 const finalSmash=[[0,l-.18,b*.9,f*.9,-.3,.2,w*.2,.92,wing+4],[-3,l-.28,b*.35,f+r*1.15,-.4,.3,w*.8,.86,wing+9],[-1,l-.2,b*.15,f+r*1.4,-.1,.1,w*1.2,.9,wing+7],[1,l-.08,b*.1,f*.8,.2,-.1,w*.6,1.06,wing+2],[0,l*.25,b*.7,f*.7,0,0,w*.15,1,wing]];
 const hurt=[[0,l+.16,b*.1,f*.1,.05,-.05,w*.1,.96,wing*.3],[1,l+.3,b*-.3,f*-.2,-.2,.2,w*.1,.92,wing*.2],[0,l+.12,b*.35,f*.3,.12,-.12,w*.1,1,wing*.2]];
 const launch=[[-2,l+.32,b*-.6,f*-.7,-.6,.55,w*.15,.9,wing*.8],[-4,l+.4,b*-.8,f*-.8,-.8,.7,w*.2,.86,wing],[1,l+.28,b*-.35,f*-.45,.65,-.55,w*.1,.92,wing*.6]];
 const respawn=[[2,l-.08,b*.2,f*.2,-.2,.2,w*.1,.86,wing+2],[-2,l-.16,b*.5,f*.5,-.1,.1,w*.2,.92,wing+4],[0,l-.08,b*.7,f*.7,0,0,w*.1,1,wing]];
 const victory=[[0,l-.12,b*.2,f*.4,-.1,.08,w*.2,1,wing*.3],[-1,l-.2,b*.75,f+r*.85,-.25,.18,w*.75,.96,wing+2],[-2,l-.16,b*.2,f+r,-.18,.12,w,1.03,wing+1],[0,l*.2,b*.65,f*.65,0,0,w*.2,1,wing*.2]];
 const ko=[[1,l+.2,b*.05,f*.05,.1,-.1,w*.1,1.02,wing*.2],[3,l+.3,b*-.4,f*-.4,.5,-.4,w*.1,.84,wing],[5,l+.4,b*-.6,f*-.6,.7,-.6,w*.1,.75,wing]];
 const downed=[[7,l+.3,b*.05,f*.05,.7,-.7,w*.12,.68,wing*.1],[7,l+.32,b*.02,f*.02,.8,-.8,w*.12,.66,wing*.1],[7,l+.3,b*.05,f*.05,.7,-.7,w*.12,.68,wing*.1]];
 const getup=[[6,l+.25,b*.1,f*.1,.55,-.55,w*.12,.72,wing*.2],[4,l+.18,b*.25,f*.35,.35,-.3,w*.1,.82,wing*.3],[2,l+.1,b*.55,f*.6,.15,-.12,w*.1,.92,wing*.4],[0,l*.3,b*.7,f*.7,0,0,w*.1,1,wing*.2],[0,l*.2,b*.75,f*.75,0,0,w*.1,1,wing*.2]];
 const getupAttack=[[5,l+.18,b*.15,f*.2,.5,-.5,w*.15,.8,wing*.3],[2,l-.08,b*.1,f+r*1.05,-.2,.15,w*.75,.96,wing*.5],[0,l-.1,b*.05,f+r*1.25,.2,-.12,w,1.02,wing*.6],[0,l*.2,b*.7,f*.7,0,0,w*.1,1,wing*.2]];
 const getupRoll=[[6,l+.38,b*.3,f*.3,-.7,.72,w*.08,.65,wing*.2],[5,l+.42,b*.1,f*.15,-.95,.9,w*.08,.62,wing*.3],[3,l+.25,b*.4,f*.4,-.5,.45,w*.08,.78,wing*.3],[1,l+.1,b*.7,f*.7,.1,-.1,w*.08,.95,wing*.2],[0,l*.2,b*.75,f*.75,0,0,w*.1,1,wing*.2]];
 return {
  idle,walk,run,dash,jump,doubleJump,fall,land,jab,jab2,jab3,rapid,smash,
  'dash-attack':dashAttack,'strong':jab2,'strong-up':tauntUp,'strong-down':tauntDown,
  'smash-up':smash,'smash-down':smash,'air':jab2,'air-back':airBack,'air-up':tauntUp,'air-down':tauntDown,
  'special-neutral':special('neutral'),'special-side':special('side'),'special-up':special('up'),'special-down':special('down'),
  crouch,crawl,turnaround,skid,'spot-dodge':spotDodge,roll,'air-dodge':airDodge,'ledge-attack':ledgeAttack,
  grabbing,grabbed,pummel,throw:throwPose,'final-smash':finalSmash,intro,downed,getup,'getup-attack':getupAttack,'getup-roll':getupRoll,
  'taunt-up':tauntUp,'taunt-side':tauntSide,'taunt-down':tauntDown,guard,dodge:spotDodge,hurt,launch,ledge,respawn,victory,ko
 };
}
const secondaryPoseTuning={
 pichu:{bob:1.8,lean:-.12,back:.05,front:-.1,reach:-.3,weapon:-.04,curl:-.5},
 falco:{bob:.45,lean:-.1,back:-.15,front:-.52,reach:-.08,weapon:-.5},
 lucas:{bob:.8,lean:-.05,back:.12,front:-.3,reach:-.18,weapon:-.08},
 olimar:{bob:.45,lean:-.04,back:-.08,front:-.4,reach:-.12,weapon:-.4},
 tails:{bob:.9,lean:-.05,back:.18,front:-.12,reach:-.18,weapon:-.08,wing:5,curl:-.3},
 knuckles:{bob:.45,lean:.1,back:.45,front:-.65,reach:-.35,weapon:.04},
 goku:{bob:.75,lean:-.1,back:-.55,front:-.42,reach:-.32,weapon:-.08},
 shantae:{bob:.75,lean:-.04,back:.12,front:-.15,reach:-.22,weapon:-.1,wing:1},
 rayman:{bob:.95,lean:0,back:.22,front:-.1,reach:-.28,weapon:0,curl:-.48},
 bomberman:{bob:.45,lean:0,back:.2,front:-.2,reach:-.1,weapon:0},
 'chun-li':{bob:.45,lean:-.08,back:-.5,front:-.42,reach:-.3,weapon:0},
 sans:{bob:.25,lean:.12,back:.2,front:.08,reach:-.12,weapon:.18,curl:-.2},

 'ice-climbers':{bob:.55,lean:-.1,back:-.3,front:-.22,reach:-.2,weapon:-.72,curl:-.2},
 'dr-mario':{bob:.58,lean:.02,back:.35,front:-.28,reach:-.22,weapon:-.62},
 'mr-game-watch':{bob:.12,lean:0,back:.06,front:-.2,reach:-.08,weapon:.45},
 rob:{bob:.28,lean:0,back:-.02,front:-.46,reach:-.15,weapon:-.62},
 'toon-link':{bob:.98,lean:-.08,back:.14,front:-.5,reach:-.22,weapon:-.78,curl:-.35},
 'duck-hunt':{bob:.82,lean:-.12,back:.22,front:-.28,reach:-.18,weapon:-.18,curl:-.3},
 ristar:{bob:1.35,lean:-.1,back:.35,front:-.25,reach:-.46,weapon:-.08,curl:-.65},
 toad:{bob:1.05,lean:-.08,back:-.2,front:-.18,reach:-.3,weapon:-.02,curl:-.45},
 waluigi:{bob:.82,lean:.18,back:.5,front:-.46,reach:-.34,weapon:-.12,curl:-.2},
 'evil-ryu':{bob:.32,lean:.1,back:-.62,front:-.56,reach:-.3,weapon:-.16,curl:-.12},
 'mach-rider':{bob:.2,lean:-.2,back:-.1,front:-.48,reach:-.2,weapon:-.48,curl:-.15},
 krystal:{bob:.62,lean:-.06,back:.12,front:-.55,reach:-.22,weapon:-.78,curl:-.3},
 saki:{bob:.3,lean:-.13,back:-.22,front:-.52,reach:-.12,weapon:-.68,curl:-.1},
 gooey:{bob:.64,lean:.02,back:.25,front:-.1,reach:-.32,weapon:-.12,curl:-.72},
 weegee:{bob:.34,lean:.16,back:.28,front:.02,reach:-.1,weapon:.18,curl:-.2},
 porky:{bob:.14,lean:.24,back:.52,front:-.56,reach:.12,weapon:-.42,curl:-.05},
 shadow:{bob:.42,lean:-.2,back:-.22,front:-.52,reach:-.26,weapon:-.12,curl:-.42},
 geno:{bob:.72,lean:-.04,back:-.16,front:-.42,reach:-.2,weapon:-.82,curl:-.28},
 snivy:{bob:1.02,lean:-.15,back:-.12,front:-.12,reach:-.36,weapon:-.02,curl:-.6},
 'phoenix-wright':{bob:.24,lean:-.12,back:.12,front:-.42,reach:-.12,weapon:-.24,curl:-.12},
 ashley:{bob:.62,lean:-.1,back:.02,front:-.42,reach:-.16,weapon:-.85,curl:-.25},
 'petey-piranha':{bob:.24,lean:.22,back:.68,front:-.58,reach:.12,weapon:-.04,curl:.12},
 tingle:{bob:1.42,lean:.1,back:.48,front:-.16,reach:-.12,weapon:-.32,curl:-.3},
 crash:{bob:1.48,lean:-.2,back:.12,front:-.34,reach:-.46,weapon:-.12,curl:-.55},
 klonoa:{bob:1.08,lean:-.1,back:-.12,front:-.18,reach:-.34,weapon:-.32,wing:3,curl:-.4},
 agumon:{bob:.68,lean:.07,back:.32,front:-.24,reach:-.24,weapon:-.12,curl:.1},
 tetromino:{bob:.14,lean:0,back:.32,front:-.32,reach:-.16,weapon:-.2,curl:0},
 sukapon:{bob:.62,lean:0,back:.42,front:-.22,reach:-.22,weapon:-.12,curl:-.22},
 'black-mage':{bob:.22,lean:-.1,back:-.06,front:-.42,reach:-.16,weapon:-.92,curl:-.12},
 heracross:{bob:.42,lean:.12,back:.48,front:-.54,reach:-.42,weapon:-.08,curl:.08},
 goomba:{bob:.32,lean:.22,back:.12,front:-.14,reach:-.16,weapon:-.04,curl:-.2},
 patamon:{bob:1.22,lean:-.08,back:.12,front:-.12,reach:-.3,weapon:-.12,wing:7,curl:-.56},
 vegeta:{bob:.3,lean:-.14,back:-.58,front:-.54,reach:-.32,weapon:-.18,curl:-.1},
 'dark-link':{bob:.44,lean:-.1,back:.14,front:-.58,reach:-.24,weapon:-.78,curl:-.26},
 dante:{bob:.52,lean:-.08,back:-.26,front:-.54,reach:-.3,weapon:-.82,curl:-.24},
 'balloon-fighter':{bob:.92,lean:-.1,back:.02,front:-.2,reach:-.26,weapon:-.22,wing:3,curl:-.45},
 scizor:{bob:.32,lean:.1,back:.7,front:-.7,reach:-.42,weapon:-.5,curl:.06},
 'nega-shantae':{bob:.78,lean:-.14,back:.2,front:-.38,reach:-.28,weapon:-.3,curl:-.25}
};
for(const [id,tuning] of Object.entries(secondaryPoseTuning))CHARACTER_POSE_TRACKS[id]=buildSignatureTracks(tuning);
// Hand-authored signature tracks for three characters whose silhouette is built around iconic energy and bone attacks.
CHARACTER_POSE_TRACKS.goku={
 idle:[[0,-.12,-.72,-.5,-.04,.04,0,1,0],[1,-.16,-.9,-.62,-.06,.06,0,1.02,0],[0,-.12,-.72,-.5,-.04,.04,0,1,0]],
 walk:[[0,-.08,-.55,-.32,.28,-.28,0,1,0],[0,-.06,-.25,-.62,-.28,.28,0,1,0],[0,-.08,-.55,-.32,.28,-.28,0,1,0]],
 jump:[[-1,-.12,-.75,-.8,-.35,.24,0,.96,0],[-2,-.16,-1.1,-.9,-.22,.2,0,.92,0],[-1,-.1,-.8,-.65,-.2,.16,0,.96,0]],
 fall:[[1,.08,-.22,-.1,.25,-.24,0,1.03,0],[0,.12,-.18,-.02,.22,-.2,0,1,0]],
 jab:[[0,-.08,-.48,-.42,-.12,.1,0,1,0],[-1,-.18,-1.05,-.72,-.22,.18,-.2,.98,0],[1,-.12,.1,-1.6,.22,-.12,-.6,1.04,0],[0,-.06,-.55,-.38,0,0,0,1,0]],
 smash:[[0,-.2,-.95,-.8,-.3,.22,0,.98,0],[-2,-.28,-1.4,-1.05,-.42,.3,-.2,.93,0],[-4,-.34,-1.55,-1.8,-.48,.35,-.65,.9,0],[2,-.08,.22,-1.75,.34,-.2,-.95,1.08,0],[0,-.08,-.58,-.42,0,0,0,1,0]],
 'special-neutral':[[0,-.16,-.9,-.75,-.22,.14,-.1,.98,0],[-2,-.24,-1.3,-1.0,-.38,.22,-.35,.94,0],[-3,-.25,-1.5,-1.4,-.48,.28,-.72,.92,0],[-3,-.06,-1.6,-1.6,-.1,.08,-1.15,.9,0],[-1,.06,-.12,-1.35,.25,-.18,-.82,1.02,0],[1,-.02,.14,-.52,.12,-.08,-.2,1.04,0],[0,-.1,-.5,-.38,0,0,0,1,0]],
 'special-side':[[0,-.15,-.7,-.5,-.22,.16,0,1,0],[-2,-.25,-1.2,-.9,-.4,.25,-.2,.96,0],[-5,-.4,-1.1,-1.5,-.55,.38,-.5,.91,0],[-4,-.38,-.5,-1.45,-.3,.22,-.7,.94,0],[1,-.1,.3,-1.2,.35,-.2,-.7,1.05,0],[0,-.05,-.45,-.45,0,0,0,1,0]],
 'special-up':[[0,-.12,-.6,-.5,-.2,.12,0,1,0],[-3,-.2,-1.1,-.85,-.3,.2,-.2,.95,0],[-6,-.22,-1.35,-1.2,-.25,.15,-.5,.9,0],[-4,-.12,-.9,-.8,.1,-.1,-.15,.95,0],[0,-.04,-.3,-.4,0,0,0,1,0]],
 'special-down':[[0,-.1,-.8,-.65,-.18,.12,-.1,1,0],[-2,-.2,-1.1,-1.0,-.3,.2,-.35,.96,0],[-3,-.12,-1.3,-1.2,-.35,.22,-.65,.94,0],[-1,.08,-.15,-1.1,.25,-.16,-.45,1.02,0],[0,-.06,-.55,-.4,0,0,0,1,0]],
 guard:[[0,-.18,-.75,-1.0,.08,-.06,0,.98,0],[0,-.18,-.8,-1.05,.08,-.06,0,.98,0],[0,-.16,-.72,-.95,.08,-.06,0,.99,0]],
 victory:[[0,-.12,-.5,-.35,-.1,.08,0,1,0],[-1,-.22,-1.3,-1.2,-.3,.2,-.45,.98,0],[-2,-.28,-1.5,-1.5,-.42,.3,-.7,.94,0],[1,-.08,-.35,-1.6,.3,-.2,-1.1,1.08,0],[0,-.08,-.55,-.55,0,0,-.2,1,0]]
};
CHARACTER_POSE_TRACKS.vegeta={
 idle:[[0,-.12,-.8,-.78,-.03,.03,-.1,1,0],[0,-.14,-.85,-.82,-.04,.04,-.1,1.01,0],[0,-.12,-.8,-.78,-.03,.03,-.1,1,0]],
 walk:[[0,-.08,-.62,-.5,.24,-.24,-.1,1,0],[0,-.06,-.2,-.75,-.24,.24,-.1,1,0],[0,-.08,-.62,-.5,.24,-.24,-.1,1,0]],
 jump:[[-1,-.14,-.85,-.82,-.3,.22,-.1,.97,0],[-2,-.18,-1.15,-.95,-.25,.18,-.1,.93,0],[-1,-.12,-.85,-.72,-.18,.14,-.1,.97,0]],
 jab:[[0,-.12,-.7,-.6,-.12,.08,-.1,1,0],[-1,-.2,-1.0,-.9,-.22,.16,-.2,.98,0],[1,-.1,.1,-1.55,.24,-.12,-.65,1.04,0],[0,-.1,-.68,-.58,0,0,-.1,1,0]],
 smash:[[0,-.2,-1.0,-.95,-.3,.2,-.15,.97,0],[-2,-.3,-1.35,-1.25,-.42,.28,-.35,.93,0],[-4,-.34,-1.7,-1.7,-.5,.32,-.8,.9,0],[2,-.1,.25,-1.8,.32,-.2,-1.1,1.08,0],[0,-.08,-.62,-.56,0,0,-.1,1,0]],
 'special-neutral':[[0,-.16,-1.0,-.85,-.2,.14,-.1,.98,0],[-2,-.25,-1.45,-1.15,-.38,.24,-.3,.94,0],[-3,-.25,-1.65,-1.45,-.48,.3,-.7,.92,0],[-3,-.1,-1.7,-1.7,-.1,.08,-1.2,.9,0],[-1,.02,-.1,-1.25,.25,-.16,-.8,1.02,0],[0,-.1,-.65,-.55,0,0,-.1,1,0]],
 'special-side':[[0,-.12,-.85,-.7,-.18,.12,-.1,1,0],[-2,-.25,-1.3,-1.1,-.35,.24,-.3,.95,0],[-3,-.3,-1.55,-1.5,-.48,.3,-.75,.91,0],[-1,-.06,-.2,-1.75,.3,-.18,-1.0,1.04,0],[0,-.08,-.6,-.6,0,0,-.1,1,0]],
 'special-up':[[0,-.12,-.75,-.65,-.2,.12,-.1,1,0],[-2,-.2,-1.1,-1.0,-.25,.15,-.4,.95,0],[-4,-.18,-1.45,-1.35,-.2,.12,-.8,.9,0],[-2,-.04,-.35,-1.2,.24,-.18,-.45,.98,0],[0,-.08,-.6,-.55,0,0,-.1,1,0]],
 'special-down':[[0,-.12,-.75,-.72,-.15,.1,-.1,1,0],[-1,-.18,-1.1,-1.0,-.3,.2,-.25,.97,0],[-3,-.25,-1.4,-1.45,-.45,.28,-.65,.92,0],[-1,.1,.1,-1.2,.32,-.2,-.75,1.04,0],[0,-.08,-.65,-.58,0,0,-.1,1,0]],
 guard:[[0,-.16,-.9,-.85,.06,-.05,-.1,.98,0],[0,-.18,-.95,-.9,.06,-.05,-.1,.98,0],[0,-.16,-.9,-.85,.06,-.05,-.1,.99,0]],
 victory:[[0,-.12,-.6,-.55,-.12,.08,-.1,1,0],[-1,-.2,-1.1,-1.25,-.25,.18,-.35,.97,0],[-3,-.22,-1.6,-1.75,-.42,.28,-.8,.92,0],[1,-.04,-.2,-1.8,.28,-.18,-1.1,1.08,0],[0,-.08,-.6,-.58,0,0,-.1,1,0]]
};
CHARACTER_POSE_TRACKS.sans={
 idle:[[0,.16,.18,.12,-.03,.03,.14,1,0],[0,.19,.25,.08,-.04,.04,.18,1.01,0],[0,.16,.18,.12,-.03,.03,.14,1,0]],
 walk:[[0,.12,.3,.2,.25,-.24,.16,1,0],[0,.1,.08,.3,-.25,.24,.16,1,0],[0,.12,.3,.2,.25,-.24,.16,1,0]],
 jump:[[-1,.1,.4,.18,-.28,.2,.2,.98,0],[-2,.08,.5,.22,-.18,.14,.2,.94,0],[-1,.12,.3,.12,-.16,.12,.18,.98,0]],
 fall:[[1,.22,.12,.22,.2,-.18,.18,1.02,0],[0,.2,.18,.15,.18,-.16,.18,1,0]],
 jab:[[0,.12,.22,.1,-.1,.08,.12,1,0],[-1,.18,.45,.05,-.18,.12,.3,.98,0],[1,.12,.1,-.82,.2,-.12,.45,1.03,0],[0,.16,.2,.1,0,0,.12,1,0]],
 smash:[[0,.18,.35,.1,-.22,.16,.2,.98,0],[-2,.26,.68,.02,-.32,.22,.5,.94,0],[-3,.28,.75,-.65,-.45,.28,.9,.91,0],[1,.14,.15,-1.05,.28,-.18,.95,1.04,0],[0,.14,.24,.08,0,0,.16,1,0]],
 'special-neutral':[[0,.18,.28,.12,-.18,.1,.18,1,0],[-1,.24,.55,.02,-.28,.16,.45,.98,0],[-2,.2,.72,-.12,-.35,.2,.72,.94,0],[-2,.08,.4,-.9,-.08,.08,1.0,.94,0],[0,.12,.18,-.35,.18,-.12,.8,1,0],[0,.16,.2,.08,0,0,.16,1,0]],
 'special-side':[[0,.16,.25,.1,-.16,.1,.18,1,0],[-2,.26,.65,-.1,-.3,.2,.45,.96,0],[-4,.28,.45,-.75,-.5,.34,.65,.91,0],[-2,.18,.15,-1.0,.25,-.16,.75,1.02,0],[0,.14,.2,.08,0,0,.16,1,0]],
 'special-up':[[0,.14,.25,.18,-.2,.14,.18,1,0],[-2,.05,.5,.08,-.28,.2,.32,.96,0],[-5,-.08,.7,.18,-.18,.12,.4,.9,0],[-3,.02,.35,.1,.18,-.12,.25,.94,0],[0,.12,.2,.12,0,0,.16,1,0]],
 'special-down':[[0,.18,.3,.12,-.16,.1,.18,1,0],[-1,.22,.55,.08,-.28,.18,.45,.97,0],[-3,.3,.75,-.35,-.38,.24,.7,.92,0],[-1,.14,.2,-.6,.24,-.18,.6,1.03,0],[0,.14,.2,.1,0,0,.16,1,0]],
 guard:[[0,.2,.22,.2,.04,-.04,.12,1,0],[0,.22,.2,.18,.04,-.04,.12,1,0],[0,.2,.22,.2,.04,-.04,.12,1,0]],
 dodge:[[0,.12,.3,.22,-.4,.38,.15,.96,0],[1,.26,.15,.08,-.55,.5,.18,.92,0],[0,.12,.25,.18,.2,-.18,.14,1,0]],
 victory:[[0,.18,.25,.12,-.08,.06,.15,1,0],[0,.22,.6,-.2,-.18,.12,.55,.96,0],[-1,.12,.25,-.75,.28,-.16,.85,1.04,0],[0,.16,.2,.1,0,0,.16,1,0]]
};

function poseTuningFor(id){
 const d=fighter(id),v=visual(id),rig=v.rig||{},m=movesetFor(id).presentation.motion||{};
 const mix=(a,b,t)=>a+(b-a)*t;
 return {
  bob:m.idleBob??.45,lean:m.idleLean??0,
  back:m.backArm??mix(-.4,.4,((rig.armLength||1)-.8)/.55),
  front:m.frontArm??mix(-.5,.5,((rig.armWidth||1)-.8)/.55),
  reach:m.attackReach??-mix(.1,.38,((rig.armLength||1)-.8)/.65),
  weapon:m.weaponReady??mix(-.8,.2,((rig.armWidth||1)-.8)/.55),
  curl:m.airCurl??mix(-.55,.12,((rig.legLength||1)-.75)/.55),
  wing:v.wings?5:v.tail?1:0
 };
}
function specializeSpecialTrack(track,move,direction,fighterId){
 const role=move.role||'rush',name=String(move.name||''),effect=String(move.effect||'impact');
 const poses={
  beam:{lean:-.12,back:-.32,front:-.62,reach:.52,weapon:-.3,legs:.04,squash:.96,wing:0},
  rush:{lean:-.24,back:-.3,front:-.72,reach:.72,weapon:-.35,legs:.28,squash:.92,wing:0},
  mobility:{lean:-.06,back:-.48,front:-.5,reach:.14,weapon:-.12,legs:-.34,squash:1.04,wing:2},
  guard:{lean:.12,back:-.18,front:-.22,reach:-.12,weapon:.08,legs:.18,squash:.9,wing:0},
  trap:{lean:.18,back:.12,front:.34,reach:-.18,weapon:-.1,legs:.22,squash:.88,wing:0},
  area:{lean:-.1,back:-.42,front:-.42,reach:.22,weapon:-.28,legs:.12,squash:.94,wing:1}
 };
 const pose=poses[role]||poses.rush;
 const signature=(fighterId+':'+direction+':'+name+':'+effect).split('').reduce((n,ch)=>Math.imul(n^ch.charCodeAt(0),16777619)>>>0,2166136261);
 const identity=((signature%101)-50)/2500;
 const intensity=Math.max(.72,Math.min(1.3,(move.damage||8)/9.5));
 const familyBias=/fire|flame|magma|electric|lightning|thunder/i.test(effect)?-.035:
  /ice|water|wind|frost/i.test(effect)?.035:
  /dark|poison|shadow/i.test(effect)?.055:0;
 const dirBias=direction==='up'?-.05:direction==='down'?.06:direction==='side'?-.025:0;
 const frames=track&&track.length?track:[[0,0,0,0,0,0,0,1,0],[0,0,0,0,0,0,0,1,0],[0,0,0,0,0,0,0,1,0]];
 return frames.map((source,index)=>{
  const frame=[...source],t=frames.length<=1?1:index/(frames.length-1);
  const wind=Math.sin(t*Math.PI),release=Math.sin(Math.max(0,(t-.38)/.62)*Math.PI);
  const prep=1-t,active=wind*(.65+.35*intensity),recoil=Math.max(0,(t-.68)/.32);
  frame[1]+=(pose.lean+dirBias+identity)*wind+(role==='rush'?-recoil*.08:0);
  frame[2]+=pose.back*active+familyBias*prep;
  frame[3]+=(pose.front+identity*.7)*active+pose.reach*release;
  frame[4]+=pose.legs*wind+(direction==='up'?-wind*.18:direction==='down'?wind*.2:0);
  frame[5]-=pose.legs*wind*.72+(direction==='side'?wind*.12:0);
  frame[6]+=pose.weapon*active+((signature>>>9)%9-4)*.006*release;
  frame[7]+=(pose.squash-1)*wind+(role==='area'?-wind*.025:0);
  frame[8]+=pose.wing*wind+(effect==='wind'?wind*1.6:effect==='electric'?wind*.6:0);
  return frame;
 });
}
const SPECIAL_DIRECTIONS=['neutral','side','up','down'];
function specializeAttackTrack(track,spec,moveKey,fighterId){
 const frames=track&&track.length?track:[[0,0,0,0,0,0,0,1,0],[0,0,0,0,0,0,0,1,0],[0,0,0,0,0,0,0,1,0]];
 const signature=(fighterId+':'+moveKey+':'+(spec.label||'attack')).split('').reduce((n,ch)=>Math.imul(n^ch.charCodeAt(0),16777619)>>>0,2166136261);
 const prop=visual(fighterId)?.prop||'',weaponStyle=weaponTrailTypeForProp(prop)||'fist';
 const damage=Math.max(.7,Math.min(1.5,(spec.damage||7)/9));
 const reach=Math.max(-.2,Math.min(.65,((spec.reach||48)-45)/70));
 const high=spec.angle>.82,low=spec.angle<-.35,aerial=['nair','fair','bair','uair','dair'].includes(moveKey);
 const smash=moveKey.includes('smash'),rapid=moveKey==='rapid',dash=moveKey==='dash';
 const motion=spec.motion||{};
 const launch=spec.launchStyle||'standard';
 return frames.map((source,index)=>{
  const frame=[...source],t=frames.length<=1?1:index/(frames.length-1);
  const anticipation=Math.sin(t*Math.PI)*(motion.anticipation||1),strike=Math.sin(Math.max(0,Math.min(1,(t-.2)/.8))*Math.PI)*(motion.strike||1),recoil=Math.max(0,(t-.7)/.3)*(motion.recoil||1);
  const spread=(signature>>>0)%11-5,guard=(signature>>>6)%13-6,follow=((signature>>>12)%13-6)*(motion.followThrough||1)*(motion.trailLength||1);
  const legs=(signature>>>18)%9-4,weapon=(signature>>>23)%9-4;
  frame[1]+=(-.035-damage*.045+(spread*.008))*anticipation+(dash?-recoil*.12:recoil*.035);
  frame[2]+=(guard*.012-(smash?.26:rapid?.05:.1)*damage)*strike+(aerial?.06:0)*anticipation;
  frame[3]+=(reach*.6+damage*.18+follow*.009)*strike+(moveKey==='bair'?-.16:0)*anticipation;
  frame[4]+=(high?-.3:low?.24:0)*strike+(aerial?-.1:0)*anticipation+legs*.009*anticipation;
  frame[5]+=(low?-.22:high?.12:0)*strike+(dash?.16:0)*anticipation+((signature>>>27)%7-3)*.009*anticipation;
  frame[6]+=(weapon*.012+(spec.reach||48)/500)*strike+(smash?-.1:0)*anticipation;
  frame[7]+=(-.025*damage+(smash?-.045:0)+(aerial?.025:0))*anticipation;
  frame[8]+=((signature>>>3)%5-2)*.05*anticipation;
  if(launch==='spike'||launch==='meteor'){frame[4]+=.1*strike;frame[5]+=.08*strike;}
  if(launch==='lift'){frame[2]-=.12*strike;frame[3]-=.08*strike;}
  if(launch==='sweep'){frame[1]-=.08*strike;frame[3]+=.1*strike;}
  if(launch==='burst'||launch==='pop'){frame[7]-=.035*strike;}
  // Give the same move family a different body silhouette according to the fighter's actual equipment.
  if(weaponStyle==='sword'){frame[1]-=.055*strike;frame[3]+=.14*strike;frame[6]-=.18*strike;}
  else if(weaponStyle==='gun'){frame[1]-=.025*anticipation;frame[3]+=.24*strike;frame[6]+=.2*strike;}
  else if(weaponStyle==='staff'||weaponStyle==='fan'){frame[2]-=.13*anticipation;frame[3]-=.2*strike;frame[6]-=.24*strike;frame[8]+=.08*strike;}
  else if(weaponStyle==='hammer'||weaponStyle==='club'){frame[1]+=.08*anticipation;frame[3]-=.18*strike;frame[6]+=.12*strike;frame[7]-=.025*strike;}
  else if(weaponStyle==='claw'){frame[2]-=.12*strike;frame[3]-=.16*strike;frame[4]+=.04*strike;}
  else if(weaponStyle==='tail'){frame[1]+=.04*strike;frame[3]+=.08*strike;frame[8]+=.12*strike;}
  else if(weaponStyle==='wing'){frame[2]+=.06*strike;frame[3]-=.12*strike;frame[8]+=.28*anticipation;}
  else if(weaponStyle==='whip'){frame[1]-=.06*strike;frame[3]+=.2*strike;frame[6]+=.16*strike;}
  else{frame[1]-=.025*strike;frame[3]+=.08*strike;}
  return frame;
 });
}
for(const def of FIGHTERS){
 const id=def.id,existing=CHARACTER_POSE_TRACKS[id]||{};
 const generated=buildSignatureTracks(secondaryPoseTuning[id]||poseTuningFor(id));
 CHARACTER_POSE_TRACKS[id]={...generated,...existing};
 const specials=movesetFor(id).specials;
 for(let index=0;index<SPECIAL_DIRECTIONS.length;index++){
  const direction=SPECIAL_DIRECTIONS[index],state='special-'+direction;
  CHARACTER_POSE_TRACKS[id][state]=specializeSpecialTrack(CHARACTER_POSE_TRACKS[id][state],specials[index],direction,id);
 }
 const attackBases={jab:'jab',jab2:'jab2',jab3:'jab3',rapid:'rapid',dash:'dash-attack',
  ftilt:'strong',utilt:'strong-up',dtilt:'strong-down',fsmash:'smash',usmash:'smash-up',dsmash:'smash-down',
  nair:'air',fair:'air',bair:'air-back',uair:'air-up',dair:'air-down'};
 const attacks=movesetFor(id).attacks;
 for(const [moveKey,baseState] of Object.entries(attackBases)){
  CHARACTER_POSE_TRACKS[id]['attack-'+moveKey]=specializeAttackTrack(CHARACTER_POSE_TRACKS[id][baseState],attacks[moveKey],moveKey,id);
 }
}
export const FIGHTER_ATTACK_POSE_TRACKS=Object.freeze(Object.fromEntries(FIGHTERS.map(def=>[def.id,
 Object.freeze(Object.fromEntries(Object.keys(movesetFor(def.id).attacks).map(moveKey=>[moveKey,
  Object.freeze(CHARACTER_POSE_TRACKS[def.id]['attack-'+moveKey].map(frame=>Object.freeze([...frame])))
 ])))
])));
export const FIGHTER_SPECIAL_POSE_TRACKS=Object.freeze(Object.fromEntries(FIGHTERS.map(def=>[def.id,
 Object.freeze(Object.fromEntries(SPECIAL_DIRECTIONS.map(direction=>[direction,
  Object.freeze(CHARACTER_POSE_TRACKS[def.id]['special-'+direction].map(frame=>Object.freeze([...frame])))
 ])))
])));
export {HAND_DRAWN_PIXEL_CEL_COUNT,HAND_DRAWN_PIXEL_CELS_PER_FIGHTER,HAND_DRAWN_PIXEL_CEL_COVERAGE};
export const FIGHTER_ANIMATION_COVERAGE=Object.freeze(Object.fromEntries(FIGHTERS.map(d=>[d.id,Object.freeze(Object.keys(CHARACTER_POSE_TRACKS[d.id]))])));
const missingCharacterPoseProfiles=FIGHTERS.map(d=>d.id).filter(id=>!CHARACTER_POSE_TRACKS[id]);
if(missingCharacterPoseProfiles.length)throw new Error('Missing character-specific pose profiles: '+missingCharacterPoseProfiles.join(', '));

const loopPoseStates=new Set(['idle','walk','run','dash','jump','fall','guard','ledge','crouch','crawl','grabbing','grabbed']);
function authoredPixelCelState(state){
 if(state==='idle'||state==='victory')return state;
 if(state==='walk'||state==='run'||state==='dash')return 'walk';
 if(state==='jump'||state==='doubleJump'||state==='fall')return 'jump';
 if(state==='hurt'||state==='launch'||state==='ko')return 'hurt';
 if(state.startsWith('special-'))return 'special-neutral';
 if(state.startsWith('attack-'))return state.includes('smash')?'smash':'jab';
 if(['jab','jab2','jab3','rapid','dash-attack'].includes(state))return 'jab';
 if(state.startsWith('smash'))return 'smash';
 if(state.startsWith('strong')||state.startsWith('air'))return 'jab';
 return null;
}
const ATTACK_POSE_TRACKS=Object.freeze({
 jab:'jab',jab2:'jab',jab3:'jab',rapid:'jab',dash:'dash-attack',
 ftilt:'strong',utilt:'strong-up',dtilt:'strong-down',
 fsmash:'smash',usmash:'smash-up',dsmash:'smash-down',
 nair:'air',fair:'air',bair:'air',uair:'air-up',dair:'air-down'
});
export function poseTrackKeyFor(state){
 if(state.startsWith('attack-'))return ATTACK_POSE_TRACKS[state.slice(7)]||'jab';
 if(state==='dash-attack')return 'dash-attack';
 if(state==='doubleJump')return 'jump';
 if(state==='spot-dodge'||state==='roll'||state==='air-dodge')return 'dodge';
 return state;
}
export function poseTrackForFighter(fighterId,state){
 const fighterTracks=CHARACTER_POSE_TRACKS[fighterId];
 const trackKey=poseTrackKeyFor(state);
 // Exact per-move tracks are generated from each fighter's moveset and must win.
 // Aliases are only fallbacks for states that do not have a dedicated authored track.
 return fighterTracks?.[state]||fighterTracks?.[trackKey]||POSE_TRACKS[state]||POSE_TRACKS[trackKey]||POSE_TRACKS.idle;
}
function samplePose(state,phase,clipFrames,fighterId){
 const frames=poseTrackForFighter(fighterId,state);
 const t=loopPoseStates.has(state)?((phase%Math.max(1,clipFrames))/Math.max(1,clipFrames))*frames.length:Math.max(0,Math.min(frames.length-1,(phase/Math.max(1,clipFrames-1))*(frames.length-1)));
 const i=Math.min(frames.length-1,Math.floor(t)),j=loopPoseStates.has(state)?(i+1)%frames.length:Math.min(frames.length-1,i+1),mix=t-Math.floor(t);
 return frames[i].map((value,index)=>value+(frames[j][index]-value)*mix);
}
export class FighterSpriteRenderer{
 constructor(){
  this.buffer=document.createElement('canvas');this.buffer.width=Math.round(W*PIXEL_SCALE);this.buffer.height=Math.round(H*PIXEL_SCALE);
  this.b=this.buffer.getContext('2d',{alpha:true});this.b.imageSmoothingEnabled=false;this.b.scale(PIXEL_SCALE,PIXEL_SCALE);
  this.frameAtlasCache=new Map();this.frameAtlasJobs=new Map();
  this.frameAtlasLastError=null;
  this.authoredCelAssets={};this.authoredAtlases={};this.authoredCelRevision=null;this.authoredCelImages=new Map();this.authoredAtlasImages=new Map();
 }
 atlasKey(f){return f.id+':'+(f.variant||0)+':'+(f.formId||'base');}
 scheduleFrameAtlas(f){
  const key=this.atlasKey(f);
  if(this.frameAtlasCache.has(key)||this.frameAtlasJobs.has(key)||this.frameAtlasJobs.size>=6||typeof requestAnimationFrame!=='function')return;
  const canvas=document.createElement('canvas');
  canvas.width=SPRITE_ATLAS_COLUMNS*SPRITE_FRAME_WIDTH;canvas.height=SPRITE_ATLAS_ROWS*SPRITE_FRAME_HEIGHT;
  const ctx=canvas.getContext('2d',{alpha:true});ctx.imageSmoothingEnabled=false;
  const job={key,canvas,ctx,source:{...f},cursor:0};
  this.frameAtlasJobs.set(key,job);
  const step=()=>{
   if(!this.frameAtlasJobs.has(key))return;
   try{
    for(let n=0;n<SPRITE_ATLAS_BATCH_SIZE&&job.cursor<SPRITE_FRAMES_PER_FIGHTER;n++,job.cursor++){
     const stateIndex=Math.floor(job.cursor/SPRITE_FRAMES_PER_STATE),sampleIndex=job.cursor%SPRITE_FRAMES_PER_STATE;
     const state=SPRITE_FRAME_STATES[stateIndex],actor=spriteFrameActor(job.source,state,sampleIndex);
     this.renderBuffer(actor,actor.animClock||0);
     snapSpritePixelGrid(this.b);
     const x=(job.cursor%SPRITE_ATLAS_COLUMNS)*SPRITE_FRAME_WIDTH,y=Math.floor(job.cursor/SPRITE_ATLAS_COLUMNS)*SPRITE_FRAME_HEIGHT;
     ctx.drawImage(this.buffer,x,y,SPRITE_FRAME_WIDTH,SPRITE_FRAME_HEIGHT);
    }
    if(job.cursor>=SPRITE_FRAMES_PER_FIGHTER){
     this.frameAtlasJobs.delete(key);this.frameAtlasCache.set(key,{canvas,frames:SPRITE_FRAMES_PER_FIGHTER,columns:SPRITE_ATLAS_COLUMNS});
     while(this.frameAtlasCache.size>6)this.frameAtlasCache.delete(this.frameAtlasCache.keys().next().value);
    }else requestAnimationFrame(step);
   }catch(error){
    this.frameAtlasLastError=String(error?.stack||error);
    this.frameAtlasJobs.delete(key);
   }
  };
  requestAnimationFrame(step);
 }
 refreshAuthoredCelAssets(){
  let revision='bundled',local={},localAtlases={};
  try{
   if(typeof localStorage!=='undefined'){
    revision=localStorage.getItem('fighting-handdrawn-cels-revision')||'0';
    const parsed=JSON.parse(localStorage.getItem('fighting-handdrawn-cels-v1')||'{}');
    const atlasParsed=JSON.parse(localStorage.getItem('fighting-handdrawn-atlases-v1')||'{}');
    if(parsed&&typeof parsed==='object')local=parsed;
    if(atlasParsed&&typeof atlasParsed==='object')localAtlases=atlasParsed;
   }
  }catch{}
  const stamp=revision+':'+Object.keys(HAND_DRAWN_CEL_ASSETS.cels||{}).length+':'+Object.keys(localAtlases).join(',');
  if(stamp!==this.authoredCelRevision){
   const merged={...(HAND_DRAWN_CEL_ASSETS.cels||{})};
   for(const [id,states] of Object.entries(local)){
    merged[id]={...(merged[id]||{})};
    for(const [state,frames] of Object.entries(states||{})){
     merged[id][state]={...(merged[id][state]||{}),...(frames||{})};
    }
   }
   this.authoredCelAssets=merged;
   this.authoredAtlases={...(HAND_DRAWN_CEL_ASSETS.atlases||{}),...localAtlases};
   this.authoredCelRevision=stamp;
   this.authoredCelImages.clear();
   this.authoredAtlasImages.clear();
  }
  return true;
 }
 drawAuthoredFrameIndex(ctx,f,state,sampleIndex,x,y,w,h){
  this.refreshAuthoredCelAssets();
  const id=f.id,frame=Math.max(0,Math.min(31,Math.round(sampleIndex)));
  const source=this.authoredCelAssets?.[id]?.[state]?.[String(frame)];
  if(typeof source==='string'&&source.startsWith('data:image/png;base64,')){
   const key=id+'/'+state+'/'+frame;
   let image=this.authoredCelImages.get(key);
   if(!image){
    if(typeof Image!=='undefined'){image=new Image();this.authoredCelImages.set(key,image);image.src=source;}
   }else if(image.complete&&image.naturalWidth){
    ctx.save();ctx.imageSmoothingEnabled=false;ctx.drawImage(image,x,y,w??SPRITE_FRAME_WIDTH,h??SPRITE_FRAME_HEIGHT);ctx.restore();
    return true;
   }
  }
  return false;
 }
 drawAuthoredAtlasFrame(ctx,f,state,sampleIndex,x,y,w,h){
  this.refreshAuthoredCelAssets();
  const source=this.authoredAtlases?.[f.id],stateIndex=SPRITE_STATE_INDEX.get(state);
  if(typeof source!=='string'||!source.startsWith('data:image/png;base64,')||stateIndex===undefined)return false;
  let image=this.authoredAtlasImages.get(f.id);
  if(!image){
   if(typeof Image==='undefined')return false;
   image=new Image();this.authoredAtlasImages.set(f.id,image);image.src=source;return false;
  }
  if(!image.complete||!image.naturalWidth||image.naturalWidth!==SPRITE_FRAMES_PER_STATE*SPRITE_FRAME_WIDTH||image.naturalHeight!==SPRITE_FRAME_STATES.length*SPRITE_FRAME_HEIGHT)return false;
  const frame=Math.max(0,Math.min(SPRITE_FRAMES_PER_STATE-1,Math.round(sampleIndex)));
  ctx.save();ctx.imageSmoothingEnabled=false;
  ctx.drawImage(image,frame*SPRITE_FRAME_WIDTH,stateIndex*SPRITE_FRAME_HEIGHT,SPRITE_FRAME_WIDTH,SPRITE_FRAME_HEIGHT,x,y,w??SPRITE_FRAME_WIDTH,h??SPRITE_FRAME_HEIGHT);
  ctx.restore();return true;
 }
 getFrameAtlas(f){return this.frameAtlasCache.get(this.atlasKey(f))?.canvas||null;}
 getFrameAtlasStatus(f){const key=this.atlasKey(f);return this.frameAtlasCache.has(key)?'ready':this.frameAtlasJobs.has(key)?'building':this.frameAtlasLastError?'error':'missing';}
 drawFrameCell(ctx,f,state,sampleIndex,x,y,w,h){
  if(this.drawAuthoredFrameIndex(ctx,f,state,sampleIndex,x,y,w,h))return true;
  if(this.drawAuthoredAtlasFrame(ctx,f,state,sampleIndex,x,y,w,h))return true;
  if(drawHandDrawnSpriteSheetCel(ctx,f.id,state,Math.max(0,Math.min(31,Math.round(sampleIndex))),x,y,w,h))return true;
  const atlas=this.frameAtlasCache.get(this.atlasKey(f));if(!atlas)return false;
  const stateIndex=SPRITE_STATE_INDEX.get(state);if(stateIndex===undefined)return false;
  const sample=Math.max(0,Math.min(SPRITE_FRAMES_PER_STATE-1,Math.round(sampleIndex)));
  const index=stateIndex*SPRITE_FRAMES_PER_STATE+sample,sx=(index%atlas.columns)*SPRITE_FRAME_WIDTH,sy=Math.floor(index/atlas.columns)*SPRITE_FRAME_HEIGHT;
  ctx.save();ctx.imageSmoothingEnabled=false;ctx.drawImage(atlas.canvas,sx,sy,SPRITE_FRAME_WIDTH,SPRITE_FRAME_HEIGHT,x,y,w??SPRITE_FRAME_WIDTH,h??SPRITE_FRAME_HEIGHT);ctx.restore();
  return true;
 }
 atlasFrame(state,phase,frames){
  const stateIndex=SPRITE_STATE_INDEX.get(state)??SPRITE_STATE_INDEX.get('idle')??0;
  const ratio=Math.max(0,Math.min(1,(phase||0)/Math.max(1,(frames||1)-1)));
  const sample=Math.round(ratio*(SPRITE_FRAMES_PER_STATE-1));
  return stateIndex*SPRITE_FRAMES_PER_STATE+sample;
 }
 renderBuffer(f,elapsed){
  const c=this.b,v=visual(f.id,f.variant||0,f.formId||'base'),state=animationState(f),clip=animationFrame(f,state,elapsed),frame=clip.frame,phase=clip.phase;
  c.clearRect(0,0,W,H);if(state==='hidden')return null;
  const samplePhase=v.id==='mr-game-watch'&&v.formId==='classic'?Math.floor(phase/3)*3:phase;
  const motion=samplePose(state,samplePhase,clip.frames,v.id),rig=v.rig||{},style={...(v.motion||{}),...movesetFor(v.id).presentation.motion};
  const costume=v.variant||0,cosmeticWave=Math.sin(phase*.8);
  if(costume===1){
   motion[1]+=(state==='idle'?.025:0);motion[6]-=.08;
  }else if(costume===2){
   motion[1]-=.12;motion[2]-=.24;motion[3]-=.28;motion[7]=Math.min(motion[7]||1,.96);
   if(state==='idle'||state==='walk')motion[0]+=cosmeticWave*.35;
  }else if(costume===3){
   motion[0]+=cosmeticWave*.8;motion[8]+=2.5;
   if(state==='idle'||state==='victory'){motion[2]-=.12;motion[3]-=.16;}
  }else if(costume===4){
   motion[1]+=.08;motion[2]+=.15;motion[3]-=.18;motion[6]-=.12;
   if(state==='idle'||state.startsWith('taunt'))motion[0]+=cosmeticWave*.55;
  }else if(costume===5){
   motion[1]+=.035;motion[2]-=.08;motion[3]+=.08;motion[7]=Math.min(motion[7]||1,.985);
   if(state==='run'||state==='dash')motion[1]-=.08;
  }else if(costume===6){
   motion[1]+=.1;motion[2]-=.15;motion[3]+=.12;motion[4]+=.08;motion[5]-=.08;
   if(state==='idle'||state==='land')motion[0]+=cosmeticWave*.42;
  }else if(costume===7){
   motion[1]+=.12;motion[2]-=.18;motion[3]+=.18;motion[7]=Math.min(motion[7]||1,.97);
   if(state==='idle'||state==='guard')motion[0]+=Math.sin(phase*1.8)*.22;
  }
  if(state==='idle'){
   motion[0]+=style.idleBob||0;motion[1]+=style.idleLean||0;motion[2]+=style.backArm||0;motion[3]+=style.frontArm||0;motion[6]+=style.weaponReady||0;
  }
  if(state==='walk'||state==='run'||state==='dash'){
   motion[1]+=style.runLean??style.idleLean??0;motion[2]+=(style.backArm||0)*.22;motion[3]+=(style.frontArm||0)*.2;motion[6]+=(style.weaponReady||0)*.35;
  }
  if(state==='jump'||state==='doubleJump'||state==='fall'){
   motion[1]+=(style.airCurl||0)*.55;motion[2]+=(style.backArm||0)*.16;motion[3]+=(style.frontArm||0)*.16;
  }
  if(state==='land'){motion[1]+=(style.idleLean||0)*.3;motion[7]=Math.min(motion[7]||1,.96);}
  if(state==='downed'){motion[0]+=8;motion[1]+=.92;motion[7]=Math.min(motion[7]||1,.68);motion[2]+=.7;motion[3]-=.7;}
  if(state==='getup'){motion[0]+=4;motion[1]+=.26;motion[7]=Math.min(motion[7]||1,.84);}
  if(state==='getup-attack'){motion[1]-=.3;motion[3]-=1.0;motion[6]-=.5;}
  if(state==='getup-roll'){motion[1]+=.55;motion[7]=Math.min(motion[7]||1,.72);}
  if(state==='crouch'){motion[0]+=4;motion[1]+=.2;motion[7]=Math.min(motion[7]||1,.76);motion[4]+=.18;motion[5]+=.18;}
  if(state==='crawl'){motion[0]+=4;motion[1]+=.18;motion[7]=Math.min(motion[7]||1,.72);motion[2]+=.45;motion[3]-=.35;motion[4]+=.12;motion[5]-=.12;}
  if(state==='turnaround'){motion[1]+=.16;motion[2]-=.75;motion[3]+=.72;motion[6]+=.18;}
  if(state==='skid'){motion[1]-=.34;motion[2]+=.65;motion[3]+=.35;motion[4]=-.5;motion[5]=.65;motion[7]=Math.min(motion[7]||1,.93);}
  if(state==='ledge-attack'){motion[1]-=.32;motion[2]-=.55;motion[3]-=.95;motion[6]-=.4;motion[7]=.94;}
  if(state.startsWith('jab')||state==='rapid'||state==='dash-attack'||state.startsWith('strong')||state.startsWith('air')){
   motion[1]+=style.attackLean||0;motion[3]+=style.attackReach||0;motion[6]+=style.weaponStrike||0;
  }
  if(state.startsWith('smash')){
   motion[1]+=style.smashLean||style.attackLean||0;motion[3]+=style.attackReach||0;motion[6]+=style.weaponStrike||0;
  }
  if(state.startsWith('special-')){
   motion[1]+=style.specialLean||0;motion[3]+=style.specialReach||0;motion[6]+=style.weaponStrike||0;
  }
  if(state.startsWith('attack-')){
   const moveKey=state.slice(7),isSmash=moveKey.includes('smash');
   motion[1]+=(isSmash?style.smashLean:style.attackLean)||0;
   motion[3]+=style.attackReach||0;motion[6]+=style.weaponStrike||0;
  }
  if(state==='intro'){
   const intro=movesetFor(v.id).presentation.intro;
   motion[0]-=Math.sin(Math.min(1,phase/clip.frames)*Math.PI)*2.4;motion[1]-=.22;motion[2]-=.65;motion[3]+=.45;motion[8]=/sky|glide|descent/.test(intro)?13:8;
   if(/ground-impact|power-step|iron-pose/.test(intro)){motion[1]+=.22;motion[7]=.91;}
   if(/focus|cast|system|target/.test(intro)){motion[2]-=.45;motion[3]-=.5;motion[6]-=.3;}
  }
  if(state.startsWith('taunt-')){
   const taunt=movesetFor(v.id).presentation.taunts[f.tauntIndex||0]||'';
   motion[0]+=Math.sin(phase*.72)*1.3;
   if(/wing|air|spin|dance/.test(taunt))motion[8]=10;
   if(/blade|sword|weapon|staff/.test(taunt))motion[6]-=.8;
   if(/fist|guard|clench|challenge/.test(taunt)){motion[2]-=.4;motion[3]-=.5;}
   if(/coin|fake|vanish|side-grin/.test(taunt)){motion[1]+=.18;motion[2]+=.35;}
  
   if(state==='taunt-up'){motion[2]-=.8;motion[3]-=1.05;motion[1]-=.12;}
   else if(state==='taunt-down'){motion[2]+=.55;motion[3]+=.55;motion[1]+=.18;}
   else{motion[2]+=.35;motion[3]-=.72;motion[1]-=.08;}
  }
  if(state==='grabbing'||state==='grabbed'||state==='pummel'){
   motion[1]+=.12;motion[2]-=.5;motion[3]-=.7;
   if(state==='grabbed'){motion[7]=.94;motion[1]-=.1;}
   if(state==='pummel'){motion[3]-=.85;motion[1]-=.18;}
  }
  if(state==='throw'){motion[1]-=.36;motion[2]-=.5;motion[3]-=1.0;motion[6]-=.7;}
  if(state==='final-smash'){
   const plan=f.finalSmashPattern||FINAL_SMASH_RENDER_DATA[v.id]?.pattern||'beam';
   motion[0]+=Math.sin(phase*(plan==='orbit'?1.2:plan==='wave'?1.8:.7))*1.4;
   motion[1]-=.28;motion[2]-=.8;motion[3]-=.9;motion[8]=13;
   if(plan==='rush'){motion[1]-=.42;motion[3]-=.4;motion[4]-=.18;motion[5]+=.18;}
   else if(plan==='beam'){motion[2]-=.35;motion[3]-=.35;motion[6]-=.6;}
   else if(plan==='orbit'){motion[2]-=.8;motion[3]+=.38;motion[6]+=.45;}
   else if(plan==='burst'){motion[0]-=1.8;motion[7]=Math.min(motion[7]||1,.86);}
   else if(plan==='rain'||plan==='arc'){motion[1]+=.16;motion[2]-=.25;motion[3]-=.25;motion[4]-=.24;motion[5]-=.12;}
   else if(plan==='boomerang'){motion[2]+=.3;motion[3]-=1.2;motion[6]-=.35;}
   else if(plan==='wave'||plan==='sweep'){motion[1]+=Math.sin(phase*1.1)*.18;motion[2]-=.25;motion[3]+=.25;}
  }
  if(state==='guard'){
   motion[1]+=(style.idleLean||0)*.35;motion[2]+=(style.backArm||0)*.55;motion[3]+=(style.frontArm||0)*.6;
  }
  if(state==='spot-dodge'){motion[1]+=.42;motion[2]+=.7;motion[3]-=.72;motion[7]=.86;}
  if(state==='roll'){motion[1]+=.72;motion[2]+=.1;motion[3]-=.12;motion[7]=.82;}
  if(state==='air-dodge'){motion[1]-=.2;motion[2]+=.85;motion[3]-=.85;motion[4]=-.6;motion[5]=.7;}
  if(state==='dodge'){motion[1]+=style.dodgeTilt||0;motion[2]+=(style.backArm||0)*.25;motion[3]+=(style.frontArm||0)*.25;}
  if(state==='launch'||state==='hurt'){motion[1]+=style.hitLean??style.attackLean??0;motion[2]+=(style.backArm||0)*.2;motion[3]+=(style.frontArm||0)*.2;}
  if(state==='victory'){
   const victory=movesetFor(v.id).presentation.victory;
   motion[1]+=(style.idleLean||0)*.5;motion[2]+=(style.backArm||0)*.6;motion[3]-=(style.frontArm||0)*.5;
   if(victory==='weapon-pose')motion[6]-=.85;
   if(victory==='celebration'){motion[2]-=.7;motion[3]-=.85;motion[0]-=1.1;}
  }
  if(state==='ledge'){motion[2]+=(style.backArm||0)*.3;motion[3]+=(style.frontArm||0)*.3;}
  const attackProgress=f.attack?Math.min(1,f.attack.age/(f.attack.maxLife||.3)):0;
  const specialProgress=f.specialTimer>0?Math.min(1,(f.specialClock||0)/.58):0;
  const bob=motion[0],lean=motion[1],squash=motion[7]||1;
  c.save();c.translate(36,78);c.scale(rig.width||1,(rig.height||1)*squash);c.translate(-36,-78);c.translate(0,bob);
  c.translate(36,58);c.rotate(lean);c.translate(-36,-58);
  drawBack(c,v,state,phase,{wing:motion[8]});
  if(v.species==='ape'||v.species==='gorilla'||v.species==='bearbird'){
   limb(c,15,47,21,15,-.22,v.color);limb(c,57,47,21,15,.22,v.color);
  }else{
   limb(c,20,43,22*(rig.armLength||1),10*(rig.armWidth||1),Math.PI+motion[2],v.shade);
   limb(c,51,42,23*(rig.armLength||1),11*(rig.armWidth||1),motion[3],v.color);
  }
  drawLegs(c,v,state,phase,{legs:[motion[4],motion[5]]},rig);
  drawBodyWithRig(c,v,state,phase,rig);
  drawGear(c,v,state,phase);
  drawBodyIdentity(c,v,state,phase);
  drawMaterialHighlights(c,v,state,phase);
  drawHeadWithRig(c,v,state,phase,rig);
  drawFace(c,v,elapsed);
  drawFaceIdentity(c,v,elapsed);
  drawFaceExpression(c,v,state,phase);
  drawSignatureDetails(c,v,state,phase);
  drawFormDetails(c,v,state,phase);
  drawProp(c,v,state,phase,{weapon:motion[6],armFront:motion[3]});
  drawWeaponTrail(c,v,state,phase,attackProgress);
  drawParticles(c,v,state,phase,f.finalSmashEffectFamily||FINAL_SMASH_RENDER_DATA[v.id]?.effectFamily);
  if(state==='intro'){
   const t=Math.min(1,phase/clip.frames),r=16+t*26;c.globalAlpha=.42*(1-t*.45);c.strokeStyle=v.light;c.lineWidth=2;c.beginPath();c.ellipse(36,50,r,r*1.25,0,0,Math.PI*2);c.stroke();c.globalAlpha=1;
   if(v.id==='sonic'){
    c.strokeStyle='#8eeaff';c.lineWidth=2;c.beginPath();c.ellipse(36,53,25+t*15,14+t*8,0,0,Math.PI*2);c.stroke();
    for(let i=0;i<5;i++){const a=phase*.8+i*Math.PI*2/5;ellipse(c,36+Math.cos(a)*31,53+Math.sin(a)*17,2,2,'#fff3a6',null);}
   }else if(v.id==='mewtwo'||v.id==='geno'){
    c.strokeStyle=v.id==='geno'?'#ffe28b':'#c9a5ff';c.lineWidth=2;
    for(let i=0;i<3;i++){c.beginPath();c.ellipse(36,48,18+i*8,12+i*5,phase*.12+i*.5,phase*.25,phase*.25+4.4);c.stroke();}
   }else if(v.id==='goku'||v.id==='vegeta'||v.id==='sans'){
    const col=v.id==='sans'?'#78dfff':v.id==='vegeta'?'#a6dfff':'#ffce67';
    c.strokeStyle=col;c.lineWidth=2;
    for(let i=0;i<5;i++){const x=12+i*11,y=67-(i%3)*9;c.beginPath();c.moveTo(x,y);c.lineTo(x-3,y-8-(phase%3)*2);c.lineTo(x+2,y-15-(phase%2)*2);c.stroke();}
   }else if(v.id==='mario'||v.id==='luigi'||v.id==='toad'){
    c.fillStyle='#f4d37b';for(let i=0;i<6;i++){const x=12+i*10;c.fillRect(x,24+(i%3)*10,3,3);}
   }
  }
  if(state.startsWith('taunt-')){
   const pulse=3+Math.sin(phase*1.3)*2;c.fillStyle=v.light;c.globalAlpha=.85;c.fillRect(56,18-pulse,3,3);c.fillRect(12,29+pulse,2,2);c.globalAlpha=1;
   if(v.id==='sonic'){
    c.strokeStyle='#8ce9ff';c.lineWidth=2;c.beginPath();c.arc(36,45,24+pulse*2,phase,phase+4.4);c.stroke();
    c.fillStyle='#ffe28a';c.fillRect(53,21-pulse,4,4);
   }else if(v.id==='goku'||v.id==='vegeta'){
    c.strokeStyle=v.id==='goku'?'#ffb35a':'#9ddfff';c.lineWidth=2;
    for(let i=0;i<3;i++){c.beginPath();c.ellipse(36,47,23+i*4,29+i*5,phase*.04+i*.5,-.8+i*.2,2.2+i*.2);c.stroke();}
   }else if(v.id==='sans'){
    c.fillStyle='#79ddff';c.globalAlpha=.75;c.fillRect(54,17-pulse,4,7);c.fillRect(14,33+pulse,3,5);c.globalAlpha=1;
   }else if(v.id==='link'||v.id==='marth'||v.id==='meta-knight'){
    c.strokeStyle='#f5dfa2';c.lineWidth=2;c.beginPath();c.arc(54,34,9+pulse,phase,phase+2.7);c.stroke();
   }
  }
  if(state==='final-smash'){
   const pulse=26+Math.sin(phase*.72)*5;c.globalAlpha=.58;c.strokeStyle=v.accent;c.lineWidth=3;c.beginPath();c.ellipse(36,48,pulse,pulse*1.28,0,0,Math.PI*2);c.stroke();c.strokeStyle=v.light;c.lineWidth=1.5;c.beginPath();c.ellipse(36,48,pulse*.72,pulse*.92,0,0,Math.PI*2);c.stroke();c.globalAlpha=1;
  }
  if(state==='guard'){ellipse(c,36,43,30,37,null,'#b4edff',2);ellipse(c,36,43,27,34,null,'#6fcde6',1);}
  if(state==='respawn'){ellipse(c,36,48,26,36,null,'#b6f4ff',2);}
  if(state==='ko'){c.globalAlpha=.55;poly(c,[[13,12],[56,15],[59,26],[15,28]],'#b6c4d8',null);c.globalAlpha=1;}
  if(state==='ledge'||state==='ledge-attack'){line(c,[[15,66],[25,70],[40,71],[51,67]],v.light,3);}
  if(state==='crouch'||state==='crawl'){c.globalAlpha=.18;c.fillStyle=v.shade;c.fillRect(16,72,40,3);c.globalAlpha=1;}
  c.restore();return {state,frame,phase,frames:clip.frames,v};
 }
 draw(ctx,f,elapsed){
  const state=animationState(f),clip=animationFrame(f,state,elapsed);
  if(state==='hidden')return;
  const key=this.atlasKey(f),atlas=this.frameAtlasCache.get(key);
  const rendered=atlas?null:this.renderBuffer(f,elapsed);
  if(!atlas&&rendered)snapSpritePixelGrid(this.b);
  const v=atlas?visual(f.id,f.variant||0,f.formId||'base'):rendered?.v;
  if(!v)return;
  const size=v.size*(f.stun>0 ? .98 : 1),w=72*size,h=92*size;
  ctx.save();ctx.imageSmoothingEnabled=false;
  ctx.globalAlpha=f.alive?1:Math.max(.12,(f.koTimer||0)/.9);
  ctx.translate(f.x,f.y+f.h/2);ctx.scale(f.facing<0?-1:1,1);
  const authoredFrame=Math.round(Math.max(0,Math.min(1,(clip.phase||0)/Math.max(1,(clip.frames||1)-1)))*(SPRITE_FRAMES_PER_STATE-1));
  if(this.drawAuthoredFrameIndex(ctx,f,state,authoredFrame,-w/2,-h+8,w,h)||
     this.drawAuthoredAtlasFrame(ctx,f,state,authoredFrame,-w/2,-h+8,w,h)||
     drawHandDrawnSpriteSheetCel(ctx,f.id,state,authoredFrame,-w/2,-h+8,w,h)){
   ctx.globalAlpha=1;ctx.restore();return;
  }
  if(atlas){
   const index=this.atlasFrame(state,clip.phase,clip.frames),sx=(index%atlas.columns)*SPRITE_FRAME_WIDTH,sy=Math.floor(index/atlas.columns)*SPRITE_FRAME_HEIGHT;
   ctx.drawImage(atlas.canvas,sx,sy,SPRITE_FRAME_WIDTH,SPRITE_FRAME_HEIGHT,-w/2,-h+8,w,h);
  }else ctx.drawImage(this.buffer,-w/2,-h+8,w,h);
  ctx.globalAlpha=1;ctx.restore();
 }
 drawPortrait(ctx,f,x,y,size,elapsed=0){
  const r=this.renderBuffer(f,elapsed);if(!r)return;
  const v=r.v,h=size*1.12,seed=v.id.split('').reduce((n,ch)=>n+ch.charCodeAt(0),0),species=v.species||'human';
  ctx.save();ctx.imageSmoothingEnabled=false;
  const g=ctx.createLinearGradient(x,y,x+size*.22,y+h);
  g.addColorStop(0,v.shade||'#202a42');g.addColorStop(.46,v.color||'#53657d');g.addColorStop(1,'#0c1423');
  ctx.fillStyle=g;ctx.fillRect(x,y,size,h);
  ctx.save();ctx.beginPath();ctx.rect(x+1,y+1,size-2,h-2);ctx.clip();
  ctx.globalAlpha=.24;ctx.fillStyle=v.accent||'#d7e6f4';
  for(let i=0;i<5;i++){const sx=x+((seed+i*37)%(Math.max(1,Math.floor(size))));ctx.beginPath();ctx.moveTo(sx,y);ctx.lineTo(sx+size*.16,y);ctx.lineTo(sx-size*.22,y+h);ctx.lineTo(sx-size*.38,y+h);ctx.closePath();ctx.fill();}
  ctx.globalAlpha=.38;ctx.strokeStyle=v.light||'#eaf6ff';ctx.lineWidth=Math.max(1,size*.022);
  if(['psychic','mage','ghost-human','witch','skeleton'].includes(species)){
   for(let i=0;i<3;i++){ctx.beginPath();ctx.ellipse(x+size*.5,y+h*.47,size*(.29+i*.12),h*(.25+i*.1),0,0,Math.PI*2);ctx.stroke();}
  }else if(['robot','robot-hero','armor','mech-pilot','toy-robot'].includes(species)){
   for(let i=0;i<4;i++){ctx.strokeRect(x+size*(.08+i*.2),y+h*.12,size*.16,h*.7);ctx.fillRect(x+size*(.1+i*.2),y+h*.18,size*.08,2);}
  }else if(['ape','gorilla','bearbird','wolf','dragon','dino','beast'].includes(species)){
   for(let i=0;i<3;i++){ctx.beginPath();ctx.moveTo(x+size*(.08+i*.12),y+h*.18);ctx.lineTo(x+size*(.26+i*.12),y+h*.34);ctx.lineTo(x+size*(.12+i*.12),y+h*.58);ctx.stroke();}
  }else{
   for(let i=0;i<4;i++){ctx.beginPath();ctx.moveTo(x+size*(.12+i*.2),y+h*.82);ctx.lineTo(x+size*(.3+i*.18),y+h*.12);ctx.stroke();}
  }
  ctx.globalAlpha=1;
  const cropW=(species==='puff'||species==='orb'||species==='star'||species==='mushroom')?68:64;
  const cropX=Math.max(0,(W-cropW)/2)*PIXEL_SCALE;
  ctx.drawImage(this.buffer,cropX,0,cropW*PIXEL_SCALE,74*PIXEL_SCALE,x-size*.025,y-size*.035,size*1.05,h*1.04);
  ctx.restore();
  const frame=v.variant===0?'#e9f1fb':v.accent||'#e8d58b';
  ctx.strokeStyle='rgba(0,0,0,.75)';ctx.lineWidth=3;ctx.strokeRect(x+1.5,y+1.5,size-3,h-3);
  ctx.strokeStyle=frame;ctx.lineWidth=1.5;ctx.strokeRect(x+2.5,y+2.5,size-5,h-5);
  ctx.fillStyle=v.light||'#fff';ctx.globalAlpha=.8;ctx.fillRect(x+4,y+4,Math.max(3,size*.18),2);ctx.fillRect(x+size*.82,y+h-6,Math.max(3,size*.13),2);
  ctx.restore();
 }
}