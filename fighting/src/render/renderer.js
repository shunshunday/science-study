import {fighter} from '../catalog/fighters.js';
import {FighterSpriteRenderer} from './fighter-sprite.js';

export class Renderer{
 constructor(canvas){
  this.canvas=canvas;this.ctx=canvas.getContext('2d');this.sprites=new FighterSpriteRenderer();this.flash=0;
 }
 draw(state){
  const c=this.ctx,cw=this.canvas.width,ch=this.canvas.height,w=1280,h=720,s=state.stage;
  c.save();c.scale(cw/1280,ch/720);
  const sky=c.createLinearGradient(0,0,0,h);sky.addColorStop(0,s.palette[0]);sky.addColorStop(.58,s.palette[1]);sky.addColorStop(1,'#72b9cb');
  c.fillStyle=sky;c.fillRect(0,0,w,h);
  // Atmosphere and distant clouds.
  c.globalAlpha=.17;c.fillStyle='#fff';
  for(let i=0;i<12;i++){
   const x=(i*137+state.elapsed*7)%1480-80,y=42+(i*61)%250;
   c.beginPath();c.ellipse(x,y,42+(i%3)*11,8+(i%4)*3,0,0,Math.PI*2);c.fill();
  }
  c.globalAlpha=.22;c.fillStyle='#091b32';
  for(let i=0;i<8;i++){
   const x=i*185-45;c.beginPath();c.moveTo(x,500);c.lineTo(x+70,250+(i%3)*32);c.lineTo(x+165,500);c.fill();
  }
  c.globalAlpha=1;
  c.save();if(state.shake>1)c.translate((Math.random()-.5)*state.shake,(Math.random()-.5)*state.shake);
  for(const p of state.platforms)this.drawPlatform(c,p);
  if(state.waterY!==null&&state.waterY!==undefined){
   c.fillStyle='rgba(55,171,224,.30)';c.fillRect(0,state.waterY,1280,720-state.waterY);
   c.strokeStyle='rgba(150,232,255,.9)';c.lineWidth=4;c.beginPath();c.moveTo(0,state.waterY);c.lineTo(1280,state.waterY);c.stroke();
  }
  for(const item of state.items)this.drawItem(c,item);
  for(const p of state.projectiles)this.drawShot(c,p);
  for(const t of state.targets||[])if(t.hp>0){
   c.fillStyle='#ffdc77';c.shadowColor='#ffe9a5';c.shadowBlur=16;c.beginPath();c.arc(t.x,t.y,t.r,0,Math.PI*2);c.fill();c.shadowBlur=0;
   c.fillStyle='#17243a';c.font='bold 15px sans-serif';c.textAlign='center';c.fillText('★',t.x,t.y+5);
  }
  for(const f of state.players){
   f.victory=!!(state.finished&&state.winner&&state.winner.slot===f.slot);
   if(f.victory)f.victoryClock=state.visualElapsed||0;
   if(!f.alive&&!(f.koTimer>0))continue;
   c.save();c.globalAlpha=f.alive?1:Math.max(.15,f.koTimer/.9);
   c.fillStyle='rgba(5,12,24,.28)';c.beginPath();c.ellipse(f.x,f.y+34,22,5,0,0,Math.PI*2);c.fill();
   this.sprites.draw(c,f,state.elapsed);
   c.restore();
  }
  for(const e of state.effects)this.drawEffect(c,e);
  c.restore();this.drawHUD(c,state);
  if(this.flash>0){c.fillStyle='rgba(255,255,255,'+(this.flash*.45)+')';c.fillRect(0,0,w,h);this.flash=Math.max(0,this.flash-.08);}
  c.restore();
 }
 drawPlatform(c,p){
  const g=c.createLinearGradient(0,p.y,0,p.y+p.h+14);g.addColorStop(0,'#e4fbf9');g.addColorStop(.18,'#78bdc9');g.addColorStop(1,'#29445f');
  c.save();c.shadowColor='#8fe3ef';c.shadowBlur=13;c.fillStyle=g;c.beginPath();c.roundRect(p.x,p.y,p.w,p.h+9,8);c.fill();c.shadowBlur=0;
  c.fillStyle='#efffff';c.fillRect(p.x+7,p.y+2,p.w-14,3);c.fillStyle='#315675';c.fillRect(p.x+8,p.y+p.h+5,p.w-16,3);c.restore();
 }
 drawShot(c,p){
  c.save();c.fillStyle=p.color||'#fff';c.shadowColor=p.color||'#fff';c.shadowBlur=18;
  if(p.kind==='laser'){c.fillRect(p.x,p.y-6,56,12);c.fillStyle='#fff';c.fillRect(p.x,p.y-2,52,4);}
  else{c.beginPath();c.arc(p.x,p.y,p.r||12,0,Math.PI*2);c.fill();c.fillStyle='rgba(255,255,255,.7)';c.beginPath();c.arc(p.x-3,p.y-3,Math.max(2,(p.r||12)*.32),0,Math.PI*2);c.fill();}
  c.restore();
 }
 drawItem(c,item){
  c.save();c.fillStyle=item.type==='bomb'?'#f77d57':item.type==='heal'?'#78edb6':item.type==='star'?'#ffdf79':'#73d5ee';
  c.shadowColor=c.fillStyle;c.shadowBlur=14;c.beginPath();c.arc(item.x,item.y,14,0,Math.PI*2);c.fill();c.restore();
 }
 drawEffect(c,e){
  const a=Math.max(0,e.life/e.max);c.save();c.globalAlpha=a;c.strokeStyle=e.color||'#fff';c.fillStyle=e.color||'#fff';c.lineWidth=5;c.shadowColor=e.color||'#fff';c.shadowBlur=20;
  if(e.type==='ko'){c.fillRect(e.x-5,0,10,720);c.beginPath();c.arc(e.x,e.y,22+(1-a)*100,0,Math.PI*2);c.stroke();}
  else{c.beginPath();c.arc(e.x,e.y,8+(1-a)*42,0,Math.PI*2);c.stroke();}
  c.restore();
 }
 drawHUD(c,state){
  const list=state.players,n=list.length;if(!n)return;
  const gap=9,w=Math.min(202,(1248-gap*(Math.min(n,6)-1))/Math.min(n,6)),total=w*Math.min(n,6)+gap*(Math.min(n,6)-1),start=(1280-total)/2;
  list.forEach((f,i)=>{
   const x=start+i*(w+gap),y=625,d=fighter(f.id),team=state.rules.mode==='team'?['#61cfff','#ff7ba0','#f2d36f','#9ce38a'][f.team%4]:d.color;
   c.save();
   c.fillStyle='rgba(6,13,27,.88)';c.beginPath();c.roundRect(x,y,w,79,8);c.fill();
   c.strokeStyle=team;c.lineWidth=2;c.stroke();
   c.fillStyle=team;c.fillRect(x+7,y+8,4,62);
   this.sprites.drawPortrait(c,f,x+14,y+10,48,state.elapsed);
   c.textAlign='left';c.font='bold 12px sans-serif';c.fillStyle='#f5f8ff';c.fillText(d.name,x+69,y+20);
   c.font='900 26px Impact,Arial Narrow,sans-serif';c.fillStyle=f.damage>=130?'#ff5b76':f.damage>=80?'#ffc36c':'#e8f5ff';c.fillText(Math.floor(f.damage)+'%',x+68,y+51);
   c.font='bold 10px sans-serif';c.fillStyle='#c3d2ed';c.fillText('KO '+f.kos,x+68,y+67);
   const stocks=Math.max(0,Math.min(8,f.stocks));for(let k=0;k<stocks;k++){c.fillStyle='#d5e7ff';c.beginPath();c.arc(x+w-13-(k%4)*10,y+15+Math.floor(k/4)*10,3.5,0,Math.PI*2);c.fill();}
   if(!f.alive&&f.stocks<=0){c.fillStyle='#ff6679';c.font='bold 9px sans-serif';c.fillText('OUT',x+w-34,y+67);}
   c.restore();
  });
 }
}