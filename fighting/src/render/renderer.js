import {fighter} from '../catalog/fighters.js';
import {FighterSpriteRenderer} from './fighter-sprite.js';


function sceneKind(stage){
 const n=(stage?.name||'').toLowerCase();
 if(/jungle|forest|flower|garden|green hill|yoshi|tree|leaf|kongo|japes/.test(n))return 'nature';
 if(/castle|temple|tower|fortress|siege|hollow|hyrule|palace/.test(n))return 'castle';
 if(/city|station|street|district|new donk|sewers|wario|shinjuku|file city/.test(n))return 'city';
 if(/space|planet|galaxy|sector|fox|great fox|outer space|star/.test(n))return 'space';
 if(/sea|ocean|beach|island|summit|water|lake/.test(n))return 'water';
 if(/bowser|volcano|lava|forge|burned|fire|nether/.test(n))return 'forge';
 if(/dream|magic|arcane|distortion|subcon|magicant/.test(n))return 'dream';
 return ({Sky:'sky',Sea:'water',Forge:'forge',Arcane:'dream',Wild:'nature',Space:'space'}[stage?.world]||'sky');
}
function pixelCloud(c,x,y,s=1,a=.28){
 c.save();c.globalAlpha=a;c.fillStyle='#fff';c.fillRect(x+5*s,y,20*s,5*s);c.fillRect(x,y+5*s,34*s,7*s);c.fillRect(x+8*s,y+12*s,20*s,4*s);c.restore();
}
function drawPixelBackdrop(c,stage,time){
 const kind=sceneKind(stage);c.save();
 if(kind==='nature'){
  c.fillStyle='rgba(14,65,57,.28)';c.beginPath();c.moveTo(0,490);for(let x=0;x<=1280;x+=64)c.lineTo(x,290+Math.sin(x*.012)*36+Math.sin(x*.031)*18);c.lineTo(1280,520);c.closePath();c.fill();
  c.fillStyle='rgba(30,104,67,.45)';for(let i=0;i<18;i++){const x=i*78-20,y=370+(i%4)*18;c.fillRect(x+12,y-42,10,52);c.fillRect(x,y-62,34,25);c.fillRect(x+6,y-77,22,17);c.fillRect(x-5,y-45,16,18);c.fillRect(x+18,y-50,22,18);}
  c.fillStyle='rgba(174,215,126,.6)';for(let i=0;i<42;i++){const x=(i*97)%1280,y=475+(i%5)*13;c.fillRect(x,y,12,3);c.fillRect(x+4,y-4,3,7);}
 }else if(kind==='castle'){
  c.fillStyle='rgba(34,42,67,.32)';for(let i=0;i<7;i++){const x=i*205-30,h=125+(i%3)*54;c.fillRect(x,430-h,135,h);for(let j=0;j<4;j++)c.fillRect(x+j*36+10,420-h,18,18);c.fillRect(x+55,350-h,28,70);}
  c.fillStyle='rgba(202,211,224,.34)';for(let i=0;i<12;i++){const x=i*112+20;c.fillRect(x,395-(i%3)*19,5,70);c.fillRect(x-7,390-(i%3)*19,19,5);}
 }else if(kind==='city'){
  c.fillStyle='rgba(18,34,59,.42)';for(let i=0;i<17;i++){const x=i*82-10,h=95+(i*47)%190;c.fillRect(x,470-h,62,h);c.fillRect(x+8,455-h,46,15);}
  c.fillStyle='rgba(232,220,157,.65)';for(let i=0;i<17;i++)for(let r=0;r<4;r++){const x=i*82+8+(r%2)*8,y=315-r*36+(i*19)%60;if(y<450)c.fillRect(x,y,5,8);}
  c.fillStyle='rgba(101,198,214,.22)';c.fillRect(0,466,1280,4);
 }else if(kind==='space'){
  c.fillStyle='rgba(8,15,39,.35)';for(let i=0;i<100;i++){const x=(i*131)%1280,y=(i*67)%475;c.fillRect(x,y,2+(i%3),2+(i%2));}
  c.globalAlpha=.22;c.fillStyle='#b7d8f1';c.beginPath();c.arc(1030,180,78,0,Math.PI*2);c.fill();c.strokeStyle='#e6e4f2';c.lineWidth=5;c.beginPath();c.ellipse(1030,180,112,29,-.25,0,Math.PI*2);c.stroke();c.globalAlpha=1;
 }else if(kind==='water'){
  c.fillStyle='rgba(22,84,119,.28)';c.fillRect(0,375,1280,180);
  c.fillStyle='rgba(210,244,245,.28)';for(let i=0;i<30;i++){const x=i*47,y=405+(i%6)*17;c.fillRect(x,y,25+(i%4)*6,3);}
  c.fillStyle='rgba(29,75,90,.33)';for(let i=0;i<7;i++){const x=i*210-40;c.fillRect(x,335+(i%3)*19,120,22);c.fillRect(x+22,310+(i%3)*19,75,25);}
 }else if(kind==='forge'){
  c.fillStyle='rgba(77,37,33,.38)';c.beginPath();c.moveTo(0,500);c.lineTo(140,290);c.lineTo(300,430);c.lineTo(470,215);c.lineTo(650,465);c.lineTo(850,260);c.lineTo(1050,450);c.lineTo(1170,225);c.lineTo(1280,410);c.lineTo(1280,560);c.lineTo(0,560);c.closePath();c.fill();
  c.fillStyle='rgba(255,164,77,.28)';for(let i=0;i<18;i++){const x=(i*73)%1280,y=430+(i%5)*16;c.fillRect(x,y,18,4);}
 }else{
  c.fillStyle='rgba(16,42,73,.24)';for(let i=0;i<12;i++){const x=i*120-40;c.fillRect(x,365+(i%3)*18,84,4);c.fillRect(x+20,350+(i%3)*18,45,15);}
  pixelCloud(c,90+(time*5)%380,105,1.2,.18);pixelCloud(c,680+(time*3)%420,190,1,.14);
 }
 if(kind==='dream'){for(let i=0;i<24;i++){const x=(i*173+Math.floor(time*12))%1280,y=70+(i*79)%330;c.fillStyle=i%3?'rgba(255,239,178,.5)':'rgba(255,255,255,.7)';c.fillRect(x,y,3,3);}}
 c.restore();
}
function platformPalette(stage){
 const kind=sceneKind(stage);
 if(kind==='nature')return ['#6a9f4a','#9dd56c','#654b35','#3a3b34'];
 if(kind==='castle')return ['#5d6a82','#aebbd0','#39465c','#242e40'];
 if(kind==='city')return ['#586f83','#b6d2db','#344a61','#202d40'];
 if(kind==='space')return ['#516c8d','#9dc6e9','#263e5b','#18243a'];
 if(kind==='water')return ['#5c9caa','#b9edf0','#365d77','#244253'];
 if(kind==='forge')return ['#8b5343','#e49a5e','#4b2e34','#2b202b'];
 if(kind==='dream')return ['#7869a8','#cec0ed','#493e73','#282344'];
 return ['#5987a8','#c9eff3','#34566f','#1e334c'];
}

export class Renderer{
 constructor(canvas){
  this.canvas=canvas;this.ctx=canvas.getContext('2d');this.sprites=new FighterSpriteRenderer();this.flash=0;
 }
 draw(state){
  const c=this.ctx,cw=this.canvas.width,ch=this.canvas.height,w=1280,h=720,s=state.stage;
  c.save();c.scale(cw/1280,ch/720);
  const sky=c.createLinearGradient(0,0,0,h);sky.addColorStop(0,s.palette[0]);sky.addColorStop(.62,s.palette[1]);sky.addColorStop(1,'#9ac8c8');
  c.fillStyle=sky;c.fillRect(0,0,w,h);drawPixelBackdrop(c,s,state.elapsed||0);
  c.globalAlpha=.12;c.fillStyle='#fff';for(let i=0;i<16;i++){const x=(i*91+state.elapsed*4)%1360-40,y=55+(i*53)%240;c.fillRect(x,y,20+(i%4)*7,2);}c.globalAlpha=1;
  c.save();if(state.shake>1)c.translate((Math.random()-.5)*state.shake,(Math.random()-.5)*state.shake);
  for(const p of state.platforms)this.drawPlatform(c,p,s,state.elapsed||0);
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
 drawPlatform(c,p,stage,elapsed){
  const [side,top,front,edge]=platformPalette(stage),kind=sceneKind(stage);
  c.save();c.shadowColor='rgba(8,17,30,.48)';c.shadowBlur=11;c.shadowOffsetY=6;
  c.fillStyle=front;c.fillRect(p.x,p.y,p.w,p.h+12);c.shadowBlur=0;c.shadowOffsetY=0;
  c.fillStyle=edge;c.fillRect(p.x,p.y+5,p.w,p.h+7);c.fillStyle=side;c.fillRect(p.x+3,p.y+4,p.w-6,p.h+5);
  c.fillStyle=top;c.fillRect(p.x+2,p.y,p.w-4,Math.max(5,p.h*.36));
  c.fillStyle=front;c.fillRect(p.x+2,p.y+Math.max(5,p.h*.36),p.w-4,p.h+8-Math.max(5,p.h*.36));
  c.fillStyle='#f2fff3';c.fillRect(p.x+4,p.y+1,p.w-8,2);c.fillStyle=edge;c.fillRect(p.x+5,p.y+p.h+5,p.w-10,3);
  const step=Math.max(24,Math.floor(p.w/14));
  for(let x=p.x+10;x<p.x+p.w-12;x+=step){c.fillStyle=top;c.fillRect(x,p.y+4,Math.max(5,step-5),2);c.fillStyle=side;c.fillRect(x+3,p.y+p.h+1,4,3);}
  if(kind==='nature'){c.fillStyle='#c6ec85';for(let x=p.x+12;x<p.x+p.w-12;x+=31){c.fillRect(x,p.y-3,2,4);c.fillRect(x+4,p.y-1,2,3);}}
  else if(kind==='space'){c.fillStyle='#b9e8f3';for(let x=p.x+16;x<p.x+p.w-12;x+=48)c.fillRect(x,p.y+3,3,2);}
  else if(kind==='city'){c.fillStyle='#8de3ea';for(let x=p.x+18;x<p.x+p.w-12;x+=38)c.fillRect(x,p.y+4,7,2);}
  c.restore();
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
  const count=Math.min(n,6),gap=count>=5?5:8,w=Math.min(210,(1248-gap*(count-1))/count),total=w*count+gap*(count-1),start=(1280-total)/2;
  c.save();c.fillStyle='rgba(7,13,25,.68)';c.fillRect(18,16,250,35);c.fillRect(520,12,240,50);c.fillRect(1012,16,250,35);
  c.fillStyle='#c9e0f2';c.font='bold 12px sans-serif';c.textAlign='left';c.fillText((state.stage?.name||'ARENA').toUpperCase(),31,38);
  c.textAlign='right';c.fillStyle='#e5eef7';c.fillText(state.mode==='training'?'TRAINING':(state.rules.mode||'BRAWL').toUpperCase(),1248,38);
  const clock=state.remaining>0?state.remaining:state.elapsed||0,mins=Math.floor(clock/60),secs=Math.floor(clock%60);
  c.textAlign='center';c.fillStyle='#fff';c.font='900 29px Impact,Arial Narrow,sans-serif';c.fillText(String(mins).padStart(2,'0')+':'+String(secs).padStart(2,'0'),640,46);
  c.fillStyle='#8fa9c4';c.fillRect(550,51,180,2);c.fillStyle='#f6d57d';c.fillRect(550,51,180*Math.max(0,Math.min(1,(state.remaining>0?state.remaining:state.elapsed%60)/60)),2);c.restore();
  list.slice(0,count).forEach((f,i)=>{
   const x=start+i*(w+gap),y=620,d=fighter(f.id),team=state.rules.mode==='team'?['#66d9ff','#ff86a8','#f3d77e','#a7e68c'][f.team%4]:d.color;
   c.save();c.fillStyle='rgba(9,15,28,.94)';c.fillRect(x,y,w,82);c.fillStyle=team;c.fillRect(x,y,w,5);c.fillRect(x,y+5,3,77);
   c.fillStyle='rgba(255,255,255,.08)';c.fillRect(x+5,y+7,w-10,1);this.sprites.drawPortrait(c,f,x+8,y+9,54,state.elapsed);
   c.textAlign='left';c.font='bold 10px sans-serif';c.fillStyle='#dbe7f8';c.fillText(d.name,x+67,y+20,Math.max(50,w-72));
   c.font='900 28px Impact,Arial Narrow,sans-serif';c.fillStyle=f.damage>=130?'#ff5c75':f.damage>=80?'#ffd16d':'#f3f8ff';c.fillText(Math.floor(f.damage)+'%',x+66,y+51);
   c.fillStyle='#8295b4';c.font='bold 9px sans-serif';c.fillText('KO '+f.kos,x+67,y+68);
   const stocks=Math.max(0,Math.min(8,f.stocks));for(let k=0;k<stocks;k++){c.fillStyle='#eff5f7';c.fillRect(x+w-12-(k%4)*9,y+13+Math.floor(k/4)*9,5,5);c.fillStyle=team;c.fillRect(x+w-11-(k%4)*9,y+14+Math.floor(k/4)*9,3,3);}
   if(!f.alive&&f.stocks<=0){c.fillStyle='#ff6e7b';c.font='bold 9px sans-serif';c.fillText('OUT',x+w-35,y+68);}
   c.fillStyle=team;c.fillRect(x+66,y+75,w-72,2);c.restore();
  });
 }
}