import {getCharacter} from '../data/characters.js';
import {STAGE} from './stage.js';
const round=(ctx,x,y,w,h,r)=>{ctx.beginPath();ctx.roundRect(x,y,w,h,r);};
export class Renderer{
 constructor(canvas){this.canvas=canvas;this.ctx=canvas.getContext('2d');this.shake=0;this.flash=0;}
 draw(fighters,projectiles,effects,elapsed){
  const c=this.ctx,w=this.canvas.width,h=this.canvas.height;c.save();if(this.shake>0){c.translate((Math.random()-.5)*this.shake,(Math.random()-.5)*this.shake);this.shake*=.86;}
  const sky=c.createLinearGradient(0,0,0,h);sky.addColorStop(0,'#172b4a');sky.addColorStop(.58,'#2b4567');sky.addColorStop(1,'#10182e');c.fillStyle=sky;c.fillRect(0,0,w,h);
  c.fillStyle='#a4c7dc';c.globalAlpha=.12;c.beginPath();c.arc(760,90,54,0,Math.PI*2);c.fill();c.globalAlpha=1;
  for(let i=0;i<8;i++){const x=i*170-(elapsed*8)%170;c.fillStyle=i%2?'#142842':'#1b3552';c.beginPath();c.moveTo(x,360);c.lineTo(x+65,185+(i%3)*30);c.lineTo(x+140,360);c.fill();}
  for(let i=0;i<24;i++){const x=(i*47+Math.sin(elapsed*.5+i)*9)%w;c.fillStyle='#b9e7ff';c.globalAlpha=.12+((i%4)*.035);c.fillRect(x,(i*73+elapsed*12)%350,2,2);}c.globalAlpha=1;
  this.drawStage(c);for(const p of projectiles)this.drawProjectile(c,p);for(const f of fighters)if(f.alive)this.drawFighter(c,f,elapsed);for(const e of effects)this.drawEffect(c,e);
  this.drawHud(c,fighters,elapsed);if(this.flash>0){c.fillStyle='rgba(255,255,255,'+(this.flash*.4)+')';c.fillRect(0,0,w,h);this.flash*=.8;}c.restore();
 }
 drawStage(c){c.save();c.shadowColor='#50dfe0';c.shadowBlur=24;for(const p of STAGE.platforms){const g=c.createLinearGradient(0,p.y,0,p.y+p.h);g.addColorStop(0,p.kind==='main'?'#8bd7d8':'#b6d9ed');g.addColorStop(1,p.kind==='main'?'#315875':'#46658d');c.fillStyle=g;round(c,p.x,p.y,p.w,p.h,7);c.fill();c.shadowBlur=0;c.fillStyle='#d8ffff';c.fillRect(p.x+8,p.y+3,p.w-16,3);c.shadowBlur=24;c.fillStyle='#4b91a9';c.fillRect(p.x+8,p.y+p.h-4,p.w-16,4);}c.restore();}
 drawFighter(c,f,t){
  const ch=getCharacter(f.charId),x=f.x,y=f.y,flip=f.facing<0?-1:1;c.save();c.translate(x,y);c.scale(flip,1);if(f.variant)c.filter='hue-rotate('+(f.variant*73)+'deg) saturate(1.18)';
  if(f.invul>0){c.strokeStyle='rgba(145,235,255,.85)';c.lineWidth=2;c.shadowColor='#8defff';c.shadowBlur=14;c.beginPath();c.ellipse(0,-2,28,39,0,0,Math.PI*2);c.stroke();c.shadowBlur=0;}
  if(f.shield>0){c.fillStyle='rgba(101,209,255,.18)';c.strokeStyle='rgba(170,237,255,.8)';c.lineWidth=2;c.beginPath();c.ellipse(0,-2,34,39,0,0,Math.PI*2);c.fill();c.stroke();}
  if(f.ledge)c.globalAlpha=.8;
  if(ch.style==='skeleton'){c.fillStyle=ch.color;round(c,-17,-28,34,31,8);c.fill();c.fillStyle='#edf5fa';c.beginPath();c.arc(0,-42,13,0,Math.PI*2);c.fill();c.fillStyle='#202b43';c.fillRect(-9,-45,18,5);c.fillStyle='#6aaef6';c.fillRect(-7,-44,3,3);c.fillStyle='#10192b';c.fillRect(-7,-33,14,3);}
  else{c.fillStyle=ch.color;round(c,-14,-27,28,28,8);c.fill();c.fillStyle=ch.accent;c.fillRect(-12,-2,24,6);c.fillStyle=ch.light;c.beginPath();c.arc(0,-42,13,0,Math.PI*2);c.fill();
   if(ch.style==='electric'){c.fillStyle='#efc441';c.beginPath();c.moveTo(-10,-50);c.lineTo(-19,-70);c.lineTo(-4,-58);c.lineTo(-5,-49);c.fill();c.beginPath();c.moveTo(9,-50);c.lineTo(19,-69);c.lineTo(12,-48);c.fill();c.fillStyle='#8c5725';c.beginPath();c.arc(-5,-42,2,0,Math.PI*2);c.arc(5,-42,2,0,Math.PI*2);c.fill();c.strokeStyle='#e2af39';c.lineWidth=5;c.beginPath();c.moveTo(-12,-4);c.lineTo(-23,-12);c.lineTo(-17,-20);c.stroke();}
   if(ch.style==='blindfold'){c.fillStyle='#f4f7ff';c.beginPath();c.moveTo(-12,-50);c.lineTo(-6,-62);c.lineTo(5,-61);c.lineTo(13,-49);c.lineTo(9,-54);c.lineTo(-12,-54);c.fill();c.fillStyle='#17233b';c.fillRect(-12,-47,24,7);}
   if(ch.style==='swordsman'){c.fillStyle='#8bd9f2';c.beginPath();c.moveTo(-11,-52);c.lineTo(-8,-65);c.lineTo(0,-60);c.lineTo(10,-67);c.lineTo(12,-48);c.fill();c.strokeStyle='#dffaff';c.lineWidth=3;c.beginPath();c.moveTo(16,-12);c.lineTo(28,-50);c.stroke();}
   if(ch.style==='knight'||ch.style==='mech'||ch.style==='hero'){c.fillStyle=ch.accent;c.fillRect(-12,-55,24,8);c.fillStyle=ch.light;c.fillRect(-4,-44,8,3);}
   if(ch.style==='ninja'){c.fillStyle='#f8f8ff';c.fillRect(-12,-47,24,6);c.fillStyle=ch.accent;c.fillRect(6,-39,9,3);}
   if(ch.style==='mage'||ch.style==='demon'){c.fillStyle=ch.color;c.beginPath();c.moveTo(-15,-48);c.lineTo(0,-69);c.lineTo(15,-48);c.fill();c.fillStyle=ch.accent;c.fillRect(-5,-44,10,3);}
   if(ch.style==='gunner'){c.fillStyle='#182538';c.fillRect(-10,-48,20,7);c.strokeStyle=ch.accent;c.lineWidth=4;c.beginPath();c.moveTo(15,-20);c.lineTo(32,-24);c.stroke();}
  }
  c.fillStyle='#172137';c.fillRect(-11,0,8,16);c.fillRect(4,0,8,16);c.fillStyle=ch.accent;c.fillRect(-14,14,12,4);c.fillRect(3,14,12,4);
  if(f.attack){c.strokeStyle=ch.light;c.lineWidth=f.attack.kind==='kick'?7:4;c.globalAlpha=.75;c.beginPath();c.arc(16,-23,20+f.attack.age*16,-.8,.8);c.stroke();}
  if(f.dodge>0){c.globalAlpha=.25;c.fillStyle=ch.light;c.beginPath();c.ellipse(-10,0,26,28,0,0,Math.PI*2);c.fill();}
  if(f.stun>0){c.fillStyle='#ffe99a';for(let i=0;i<3;i++){c.beginPath();c.arc(-10+i*10,-69-Math.sin(t*20+i)*3,2.5,0,Math.PI*2);c.fill();}}
  c.globalAlpha=1;c.filter='none';c.restore();
  const label=f.kind==='cpu'?'CPU Lv.'+f.level:'P'+(f.slot+1);c.font='bold 11px sans-serif';c.textAlign='center';c.fillStyle='rgba(8,14,28,.75)';round(c,x-35,y-91,70,18,6);c.fill();c.fillStyle='#fff';c.fillText(label,x,y-78);
 }
 drawProjectile(c,p){c.save();c.shadowColor=p.color||'#fff';c.shadowBlur=16;c.fillStyle=p.color||'#9df';c.globalAlpha=.85;if(p.kind==='beam'){c.fillRect(p.x-(p.vx>0?0:64),p.y-10,Math.abs(p.vx)*.12+42,20);}else{c.beginPath();c.arc(p.x,p.y,p.r||10,0,Math.PI*2);c.fill();}c.restore();}
 drawEffect(c,e){const a=Math.max(0,e.life/e.maxLife);c.save();c.globalAlpha=a;c.strokeStyle=e.color||'#fff';c.fillStyle=e.color||'#fff';c.lineWidth=4;if(e.type==='burst'){c.shadowColor=e.color;c.shadowBlur=24;c.fillRect(e.x-4,0,8,540);c.beginPath();c.arc(e.x,e.y,22+(1-a)*95,0,Math.PI*2);c.stroke();}else{c.beginPath();c.arc(e.x,e.y,8+(1-a)*36,0,Math.PI*2);c.stroke();}c.restore();}
 drawHud(c,fighters,elapsed){c.save();c.textAlign='left';const sorted=[...fighters].sort((a,b)=>a.slot-b.slot);sorted.forEach((f,i)=>{const x=14+(i%2)*235,y=14+Math.floor(i/2)*58,ch=getCharacter(f.charId);c.fillStyle='rgba(7,12,25,.72)';round(c,x,y,218,48,8);c.fill();c.fillStyle=ch.color;round(c,x+7,y+7,7,34,3);c.fill();c.font='bold 12px sans-serif';c.fillStyle='#fff';c.fillText(ch.name,x+21,y+19);c.font='bold 18px sans-serif';c.fillStyle=f.damage>=100?'#ff6c80':f.damage>=60?'#ffcd70':'#eafaff';c.fillText(Math.floor(f.damage)+'%',x+21,y+40);c.font='11px sans-serif';c.fillStyle='#b3c6e0';c.fillText('●'.repeat(Math.max(0,f.stocks)),x+120,y+31);c.fillStyle='#97abc9';c.fillText('KO '+f.kos,x+165,y+31);});c.restore();}
}