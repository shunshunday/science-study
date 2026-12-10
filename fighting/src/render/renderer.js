import {fighter} from '../catalog/fighters.js';
import {drawFighterSprite,drawFighterPortrait} from '../characters/sprite-atlas.js';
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
  for(const f of state.players){f.victory=state.finished&&state.winner===f;if(f.alive)this.drawFighter(c,f,state.elapsed);}
  for(const e of state.effects)this.drawEffect(c,e);
  c.restore();this.drawHUD(c,state);c.restore();
 }
 drawFighter(c,f,time=0){
  const d=fighter(f.id),x=f.x,y=f.y+f.h/2;c.save();c.translate(x,y);
  if(f.invul>0){c.strokeStyle='rgba(168,241,255,.78)';c.lineWidth=2;c.shadowColor='#83eaff';c.shadowBlur=16;c.beginPath();c.ellipse(0,-42,34,45,0,0,Math.PI*2);c.stroke();c.shadowBlur=0;}
  if(f.shield>0){const pulse=.5+Math.sin(time*18)*.06;c.fillStyle='rgba(93,196,255,'+(.10+pulse*.08)+')';c.strokeStyle='rgba(168,236,255,.84)';c.lineWidth=2;c.beginPath();c.ellipse(0,-42,39,49,0,0,Math.PI*2);c.fill();c.stroke();}
  drawFighterSprite(c,f,time,1.18);
  if(f.attack){const progress=Math.min(1,f.attack.age/(f.attack.kind==='smash'?.38:f.attack.kind==='jab'?.19:.28));c.save();c.globalAlpha=.8*(1-progress*.35);c.strokeStyle=d.color;c.shadowColor=d.color;c.shadowBlur=15;c.lineWidth=f.attack.kind==='smash'?8:5;c.beginPath();if(f.attack.dir==='up')c.arc(0,-70,42,Math.PI*1.08,Math.PI*1.92);else if(f.attack.dir==='down')c.arc(0,-16,38,.15,Math.PI-.15);else c.arc(f.facing*24,-43,39,-1.08,.82);c.stroke();c.restore();}
  c.restore();
 }
 drawShot(c,p){c.save();c.fillStyle=p.color||'#fff';c.shadowColor=p.color||'#fff';c.shadowBlur=18;if(p.kind==='laser'){c.fillRect(p.x,p.y-6,56,12);}else{c.beginPath();c.arc(p.x,p.y,p.r||12,0,Math.PI*2);c.fill();}c.restore();}
 drawItem(c,item){c.save();c.fillStyle=item.type==='bomb'?'#f77d57':item.type==='heal'?'#78edb6':item.type==='star'?'#ffdf79':'#73d5ee';c.shadowColor=c.fillStyle;c.shadowBlur=14;c.beginPath();c.arc(item.x,item.y,14,0,Math.PI*2);c.fill();c.restore();}
 drawEffect(c,e){const a=Math.max(0,e.life/e.max);c.save();c.globalAlpha=a;c.strokeStyle=e.color;c.lineWidth=5;c.shadowColor=e.color;c.shadowBlur=20;if(e.type==='ko'){c.fillStyle=e.color;c.fillRect(e.x-5,0,10,720);c.beginPath();c.arc(e.x,e.y,22+(1-a)*100,0,Math.PI*2);c.stroke();}else{c.beginPath();c.arc(e.x,e.y,8+(1-a)*42,0,Math.PI*2);c.stroke();}c.restore();}
 drawHUD(c,state){
  c.save();const arr=state.players.slice().sort((a,b)=>a.slot-b.slot),count=arr.length;
  const cols=count>4?3:count>2?3:count, gap=10,pad=12,panelW=Math.min(310,(1280-pad*2-gap*(cols-1))/cols),panelH=66,rows=Math.ceil(count/cols);
  const totalW=cols*panelW+(cols-1)*gap,startX=(1280-totalW)/2,startY=720-(rows*panelH+(rows-1)*7)-10;
  arr.forEach((f,i)=>{
   const col=i%cols,row=Math.floor(i/cols),x=startX+col*(panelW+gap),y=startY+row*(panelH+7),d=fighter(f.id);
   c.fillStyle='rgba(7,13,27,.91)';c.strokeStyle='rgba(172,198,226,.45)';c.lineWidth=1.5;c.beginPath();c.roundRect(x,y,panelW,panelH,7);c.fill();c.stroke();
   c.fillStyle=d.color;c.fillRect(x+5,y+7,5,panelH-14);
   c.save();c.beginPath();c.rect(x+12,y+4,54,panelH-8);c.clip();drawFighterPortrait(c,f.id,f.variant||0);c.restore();
   c.textAlign='left';c.fillStyle='#f2f6ff';c.font='bold 12px system-ui';c.fillText(d.name,x+73,y+19);
   c.font='900 25px system-ui';c.fillStyle=f.damage>=150?'#ff647d':f.damage>=100?'#ff9270':f.damage>=60?'#ffd16f':'#edf5ff';c.fillText(Math.floor(f.damage)+'%',x+72,y+47);
   c.font='bold 10px system-ui';c.fillStyle='#c6d3e8';c.fillText('KO '+f.kos,x+panelW-55,y+17);
   for(let k=0;k<Math.min(8,f.stocks);k++){const sx=x+panelW-53+(k%5)*9,sy=y+30+Math.floor(k/5)*9;c.fillStyle='#d5e7ff';c.beginPath();c.arc(sx,sy,3.5,0,Math.PI*2);c.fill();}
   if(!f.alive){c.fillStyle='rgba(7,9,18,.55)';c.fillRect(x+5,y+5,panelW-10,panelH-10);c.fillStyle='#ff9cae';c.font='bold 13px system-ui';c.fillText('RESPAWN',x+panelW-87,y+panelH-10);}
  });c.restore();
 }
}