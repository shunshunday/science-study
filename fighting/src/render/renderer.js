import {fighter} from '../catalog/fighters.js';
export class Renderer{
 constructor(canvas){this.canvas=canvas;this.ctx=canvas.getContext('2d');this.shake=0;}
 draw(state){
  const c=this.ctx,cw=this.canvas.width,ch=this.canvas.height,w=1280,h=720,s=state.stage;c.save();c.scale(cw/1280,ch/720);
  const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,s.palette[0]);g.addColorStop(1,s.palette[1]);c.fillStyle=g;c.fillRect(0,0,w,h);
  c.globalAlpha=.16;c.fillStyle='#ffffff';for(let i=0;i<18;i++){const x=(i*83+state.elapsed*10)%w;c.beginPath();c.arc(x,90+(i*47)%300,2+(i%3),0,Math.PI*2);c.fill();}c.globalAlpha=1;
  for(let i=0;i<7;i++){c.fillStyle=i%2?'#071426':'#0b1c30';c.globalAlpha=.22;c.beginPath();c.moveTo(i*205,510);c.lineTo(i*205+95,240+(i%3)*35);c.lineTo(i*205+200,510);c.fill();}c.globalAlpha=1;
  c.save();if(state.shake>1)c.translate((Math.random()-.5)*state.shake,(Math.random()-.5)*state.shake);
  for(const p of state.platforms){const pg=c.createLinearGradient(0,p.y,0,p.y+p.h);pg.addColorStop(0,'#c7e9e8');pg.addColorStop(.18,'#5c9bb0');pg.addColorStop(1,'#253f60');c.fillStyle=pg;c.beginPath();c.roundRect(p.x,p.y,p.w,p.h,8);c.fill();c.fillStyle='#e2ffff';c.fillRect(p.x+8,p.y+2,p.w-16,3);}
  if(state.waterY!==null&&state.waterY!==undefined){c.fillStyle='rgba(55,171,224,.30)';c.fillRect(0,state.waterY,1280,720-state.waterY);c.strokeStyle='rgba(150,232,255,.9)';c.lineWidth=4;c.beginPath();c.moveTo(0,state.waterY);c.lineTo(1280,state.waterY);c.stroke();}
  for(const item of state.items)this.drawItem(c,item);
  for(const p of state.projectiles)this.drawShot(c,p);
  for(const t of state.targets||[])if(t.hp>0){c.fillStyle='#ffdc77';c.shadowColor='#ffe9a5';c.shadowBlur=16;c.beginPath();c.arc(t.x,t.y,t.r,0,Math.PI*2);c.fill();c.shadowBlur=0;c.fillStyle='#17243a';c.font='bold 15px sans-serif';c.textAlign='center';c.fillText('★',t.x,t.y+5);}
  for(const f of state.players)if(f.alive)this.drawFighter(c,f);
  for(const e of state.effects)this.drawEffect(c,e);
  c.restore();this.drawHUD(c,state);c.restore();
 }
 drawFighter(c,f){
  const d=fighter(f.id),x=f.x,y=f.y;c.save();c.translate(x,y);c.scale(f.facing,1);
  if(f.variant)c.filter='hue-rotate('+(f.variant*72)+'deg)';
  if(f.invul>0){c.strokeStyle='#baf5ff';c.lineWidth=3;c.shadowColor='#8ce9ff';c.shadowBlur=18;c.beginPath();c.ellipse(0,-5,30,43,0,0,Math.PI*2);c.stroke();c.shadowBlur=0;}
  if(f.shield>0){c.fillStyle='#7be4ff33';c.strokeStyle='#a9efff';c.lineWidth=3;c.beginPath();c.ellipse(0,-2,39,46,0,0,Math.PI*2);c.fill();c.stroke();}
  c.fillStyle=d.color;c.strokeStyle='#101a2d';c.lineWidth=3;
  c.beginPath();c.roundRect(-18,-33,36,38,11);c.fill();c.stroke();
  c.fillStyle=d.archetype==='heavy'?'#5d6575':d.archetype==='aerial'?'#f2f4fc':d.color;c.beginPath();c.arc(0,-48,16,0,Math.PI*2);c.fill();c.stroke();
  c.fillStyle='#eff7ff';c.beginPath();c.arc(6,-50,3,0,Math.PI*2);c.fill();c.fillStyle='#18243b';c.beginPath();c.arc(7,-50,1.5,0,Math.PI*2);c.fill();
  if(d.archetype==='sword'){c.strokeStyle='#e9f4ff';c.lineWidth=5;c.beginPath();c.moveTo(17,-12);c.lineTo(35,-60);c.stroke();}
  if(d.archetype==='gunner'||d.archetype==='engineer'){c.strokeStyle=d.color;c.lineWidth=7;c.beginPath();c.moveTo(15,-15);c.lineTo(39,-20);c.stroke();}
  if(d.archetype==='aerial'){c.fillStyle=d.color;c.beginPath();c.moveTo(-13,-22);c.lineTo(-39,-50);c.lineTo(-30,-5);c.fill();}
  if(d.archetype==='heavy'){c.fillStyle='#aeb8c8';c.fillRect(-21,-28,42,8);}
  c.fillStyle='#142039';c.fillRect(-12,3,9,17);c.fillRect(4,3,9,17);
  if(f.attack){c.globalAlpha=.65;c.strokeStyle='#f8ffff';c.lineWidth=f.attack.kind==='smash'?9:5;c.beginPath();c.arc(19,-21,23+f.attack.age*18,-.85,.9);c.stroke();}
  if(f.dodge>0){c.globalAlpha=.23;c.fillStyle='#ffffff';c.beginPath();c.ellipse(-8,0,28,28,0,0,Math.PI*2);c.fill();}
  c.globalAlpha=1;c.filter='none';c.restore();
 }
 drawShot(c,p){c.save();c.fillStyle=p.color||'#fff';c.shadowColor=p.color||'#fff';c.shadowBlur=18;if(p.kind==='laser'){c.fillRect(p.x,p.y-6,56,12);}else{c.beginPath();c.arc(p.x,p.y,p.r||12,0,Math.PI*2);c.fill();}c.restore();}
 drawItem(c,item){c.save();c.fillStyle=item.type==='bomb'?'#f77d57':item.type==='heal'?'#78edb6':item.type==='star'?'#ffdf79':'#73d5ee';c.shadowColor=c.fillStyle;c.shadowBlur=14;c.beginPath();c.arc(item.x,item.y,14,0,Math.PI*2);c.fill();c.restore();}
 drawEffect(c,e){const a=Math.max(0,e.life/e.max);c.save();c.globalAlpha=a;c.strokeStyle=e.color;c.lineWidth=5;c.shadowColor=e.color;c.shadowBlur=20;if(e.type==='ko'){c.fillStyle=e.color;c.fillRect(e.x-5,0,10,720);c.beginPath();c.arc(e.x,e.y,22+(1-a)*100,0,Math.PI*2);c.stroke();}else{c.beginPath();c.arc(e.x,e.y,8+(1-a)*42,0,Math.PI*2);c.stroke();}c.restore();}
 drawHUD(c,state){c.save();const arr=state.players;arr.forEach((f,i)=>{const x=12+(i%3)*250,y=12+Math.floor(i/3)*54,d=fighter(f.id);c.fillStyle='#091225c9';c.beginPath();c.roundRect(x,y,238,45,7);c.fill();c.fillStyle=d.color;c.fillRect(x+7,y+7,7,31);c.fillStyle='#fff';c.font='bold 12px sans-serif';c.textAlign='left';c.fillText(d.name,x+22,y+17);c.font='bold 19px sans-serif';c.fillStyle=f.damage>100?'#ff7089':f.damage>60?'#ffce76':'#eaf7ff';c.fillText(Math.floor(f.damage)+'%',x+22,y+38);c.font='11px sans-serif';c.fillStyle='#b7c9e7';c.fillText('●'.repeat(Math.max(0,f.stocks))+'   KO '+f.kos,x+126,y+29);});c.restore();}
}