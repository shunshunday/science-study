import {fighter} from '../catalog/fighters.js';
import {visualFor} from './visuals.js';
import {resolveAnimation} from './animation.js';

const W=72,H=88,cache=new Map(),MAX_CACHE=2200;
const hex=n=>Math.max(0,Math.min(255,Math.round(n))).toString(16).padStart(2,'0');
function rgb(color){
 const c=String(color||'#ffffff').replace('#','');
 return [parseInt(c.slice(0,2),16)||0,parseInt(c.slice(2,4),16)||0,parseInt(c.slice(4,6),16)||0];
}
function shade(color,amount){
 const [r,g,b]=rgb(color),t=amount>=0?255:0,a=Math.abs(amount);
 return '#'+hex(r+(t-r)*a)+hex(g+(t-g)*a)+hex(b+(t-b)*a);
}
function path(c,points,fill,stroke='#1a2031',lw=2){
 c.beginPath();c.moveTo(points[0][0],points[0][1]);
 for(let i=1;i<points.length;i++)c.lineTo(points[i][0],points[i][1]);
 c.closePath();c.fillStyle=fill;c.fill();if(stroke){c.lineWidth=lw;c.strokeStyle=stroke;c.lineJoin='miter';c.stroke();}
}
function rect(c,x,y,w,h,fill,stroke='#1a2031',lw=2){
 c.fillStyle=fill;c.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h));
 if(stroke){c.strokeStyle=stroke;c.lineWidth=lw;c.strokeRect(Math.round(x)+.5,Math.round(y)+.5,Math.round(w)-1,Math.round(h)-1);}
}
function line(c,x1,y1,x2,y2,color,width=3){
 c.beginPath();c.moveTo(Math.round(x1)+.5,Math.round(y1)+.5);c.lineTo(Math.round(x2)+.5,Math.round(y2)+.5);
 c.strokeStyle=color;c.lineWidth=width;c.lineCap='square';c.stroke();
}
function ellipse(c,x,y,rx,ry,fill,stroke='#1a2031',lw=2){
 c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fillStyle=fill;c.fill();if(stroke){c.strokeStyle=stroke;c.lineWidth=lw;c.stroke();}
}
function segment(c,x,y,length,angle,width,color,outline='#172033'){
 const r=angle*Math.PI/180,ex=x+Math.sin(r)*length,ey=y+Math.cos(r)*length;
 line(c,x,y,ex,ey,outline,width+3);line(c,x,y,ex,ey,color,width);return [ex,ey];
}
const HAIR={
 brown:'#5b3528',blond:'#f0ce66',black:'#252333',blue:'#4769c3',red:'#a93d35',white:'#e7e8ed',
 cream:'#e9d5aa',gold:'#e6b84d',orange:'#d7773f',purple:'#663c9b',dark:'#332d42',none:'#000000'
};
const SKIN='#f1c6a6',OUTFIT={
 overalls:['#2655a6','#d74a3e'],tunic:['#3d9859','#e6c46a'],pilot:['#4e6d89','#d6dfe7'],
 'power-armor':['#d47939','#f1ba57'],'striped-shirt':['#e7bd4d','#e95d4d'],
 'royal-dress':['#e98db6','#f7d4e3'],'turtle-armor':['#7c9b43','#d5a04a'],
 parka:['#8ab7d7','#f2f3ef'],'lab-coat':['#eceee9','#5e91c6'],'royal-tunic':['#4162a7','#e5d7a9'],
 'warlord-armor':['#66527e','#c68a4c'],armor:['#65788e','#d9e6f0'],biker:['#e4b43b','#5d8b32'],
 tactical:['#566b56','#c1a778'],runner:['#2878cf','#ed3d46'],'blue-armor':['#3c85cf','#62cce9'],
 'boxing-kit':['#334e9f','#e8b5a2'],gi:['#ece4d1','#cc4b42'],'orange-gi':['#e87937','#2f6ab6'],
 vest:['#d6d7e7','#cf4c4b'],'athletic-suit':['#6b3c9c','#f1d6dd'],'dark-gi':['#3d2c3d','#a64a4d'],
 'rider-suit':['#3c4659','#d5b348'],'bomber-suit':['#e5e8e8','#d84e40'],'tribal-armor':['#426e9b','#d1b875'],
 'combat-suit':['#3c546c','#d0d9df'],flat:['#171717','#171717'],'royal-pilot':['#a34c66','#d8d3df'],
 'floating-torso':['#3a85ba','#eac65c'], 'dancer':['#9b3c86','#e5b94e'],
 'dino':['#73b94d','#e9d8b5'],'tetris-block':['#54a9d6','#e9d65b'],'toy-robot':['#70a6b6','#d94e4c'],
 'wizard-robe':['#332b59','#edbd48'],'insect-armor':['#546a9b','#e4ba4c'],'brown-fur':['#a77b4f','#ead09b'],
 'round-fur':['#b9c0d1','#e8ebf1'],'saiyan-armor':['#f1ece1','#31518c'],'shadow-tunic':['#39394f','#9a334c'],
 'long-coat':['#a54443','#e5e5e6'],'flight-suit':['#7a8b9f','#e8d45f'],'crab-armor':['#cf4f3f','#f2d54a']
};
const BUILD={tiny:.78,small:.88,short:.91,slim:.94,lean:.96,average:1,athletic:1.04,tall:1.08,stocky:1.15,round:1.12,huge:1.32,heavy:1.22,robot:1.1,flat:1,block:1};
function getPalette(d,v){
 let base=d.color||'#4e90c8';
 if(v===1)base=shade(base,.32);else if(v===2)base=shade(base,-.25);else if(v===3)base=shade(base,.12);
 const secondary=shade(base,-.3),light=shade(base,.42),dark=shade(base,-.55);
 return {main:base,secondary,light,dark,ink:'#182033',skin:('#'+['e9b89e','c98f71','f2d2b4','b87764'][v%4])};
}
function drawCape(c,v,p){
 const color=v.back?.includes('dark')?'#403348':v.back?.includes('blue')?'#3154a4':p.secondary;
 if(['wings','kazooie-wings'].includes(v.back)){
  path(c,[[26,33],[7,17],[11,42],[19,54],[30,46]],shade(p.main,.15));
  path(c,[[43,33],[62,17],[58,42],[50,54],[40,46]],shade(p.main,.15));
  line(c,9,20,23,43,shade(p.main,.55),2);line(c,60,20,45,43,shade(p.main,.55),2);
 }else if(v.back!=='none'){
  path(c,[[23,31],[8,37],[12,62],[26,54],[32,39],[42,39],[49,55],[62,63],[64,38],[44,29]],color);
  path(c,[[29,39],[17,44],[21,57],[31,48],[36,41]],shade(color,.28),null);
 }
 if(v.back==='balloons'){
  ellipse(c,13,8,6,8,'#e85a5a');ellipse(c,54,9,6,8,'#57a3e4');line(c,14,16,28,37,'#e7d7c3',1);line(c,54,17,43,36,'#e7d7c3',1);
 }
}
function drawTail(c,v,p){
 if(v.tail==='none'||!v.tail)return;
 if(v.tail==='bolt'){
  path(c,[[44,51],[59,48],[54,57],[64,57],[48,71],[50,61],[42,61]],'#e9c941');
 }else if(v.tail==='spiked'){
  path(c,[[42,49],[58,54],[63,65],[55,62],[50,72],[47,60]],p.main);
  for(let i=0;i<3;i++)path(c,[[51+i*3,56+i*3],[57+i*3,52+i*3],[55+i*3,61+i*3]],p.light,null);
 }else if(v.tail==='twin-tails'){
  path(c,[[42,47],[62,51],[67,63],[57,59],[45,55]],'#e5a23e');
  path(c,[[39,53],[55,63],[57,77],[48,68],[37,61]],'#e5a23e');
 }else{
  const t=v.tail==='yoshi'?'#e85d4d':p.main;
  path(c,[[42,48],[57,54],[63,68],[53,64],[47,59]],t);
  line(c,53,58,60,65,shade(t,.3),2);
 }
}
function drawLeg(c,v,p,pose,side){
 const isFront=side==='front',x=isFront?37:28,angle=pose[isFront?4:5],len=v.build==='tiny'?11:17;
 const end=segment(c,x,54+pose[0],len,angle,7,p.secondary);
 rect(c,end[0]-4,end[1]-1,9,5,v.gear==='none'?'#34364b':p.dark,p.ink,1);
 if(v.shape==='robot'){rect(c,x-4,56+pose[0],8,12,'#8799a9','#20283a',1);ellipse(c,end[0],end[1],4,3,'#dbe7ee','#20283a',1);}
}
function drawArm(c,v,p,pose,side,bodyY){
 const front=side==='front',x=front?43:21,y=34+bodyY,angle=pose[front?2:3];
 const len=v.build==='huge'?17:15;
 const end=segment(c,x,y,len,angle,front?7:6,front?p.main:p.secondary);
 ellipse(c,end[0],end[1],4,4,v.gear?.includes('glove')?'#f4eee3':p.skin,p.ink,1);
 return end;
}
function torsoColors(v,p){
 const pair=OUTFIT[v.body]||[p.main,p.secondary];
 return {base:pair[0],trim:pair[1]};
}
function drawTorso(c,v,p,pose){
 const y=32+pose[0],{base,trim}=torsoColors(v,p),wide=['huge','stocky','round','heavy','robot'].includes(v.build)?24:19;
 path(c,[[32-wide/2,y],[32+wide/2,y],[32+wide/2-2,y+23],[32+wide/2-5,y+28],[32-wide/2+5,y+28],[32-wide/2+2,y+23]],base);
 rect(c,32-wide/2,y,wide,3,shade(base,.35),null);
 rect(c,32-wide/2+2,y+8,wide-4,3,trim,null);
 if(v.body==='overalls'){
  rect(c,25,y+2,5,19,trim,null);rect(c,34,y+2,5,19,trim,null);
  rect(c,27,y+7,3,3,'#f2ce4a','#5b422d',1);rect(c,36,y+7,3,3,'#f2ce4a','#5b422d',1);
 }else if(v.body==='striped-shirt'){
  for(let yy=3;yy<24;yy+=7)rect(c,24,y+yy,16,2,trim,null);
 }else if(v.body==='power-armor'||v.body==='saiyan-armor'||v.body==='armor'||v.body==='crab-armor'){
  path(c,[[24,y+4],[29,y],[35,y],[41,y+4],[39,y+14],[25,y+14]],shade(base,.18));
  rect(c,29,y+9,6,4,'#dce6ef','#29364b',1);
 }else if(v.body==='royal-dress'||v.body==='kung-fu-dress'||v.body==='witch-dress'){
  path(c,[[24,y+4],[40,y+4],[47,y+28],[17,y+28]],base);
  for(let i=0;i<3;i++)rect(c,22+i*7,y+18,3,4,trim,null);
 }else if(v.body==='tactical'||v.body==='rider-suit'||v.body==='combat-suit'){
  rect(c,25,y+4,14,4,shade(base,.2),null);rect(c,29,y+13,7,4,'#46516a',null);
  for(let i=0;i<3;i++)rect(c,24+i*7,y+20,4,4,'#b5a77b',null);
 }else if(v.body==='lab-coat'){
  path(c,[[24,y],[31,y+7],[32,y+27],[21,y+24]],'#f1f2ed','#8792a2',1);
  path(c,[[40,y],[33,y+7],[32,y+27],[43,y+24]],'#f1f2ed','#8792a2',1);
  rect(c,34,y+7,2,14,'#5e83b5',null);
 }else if(v.body==='gi'||v.body==='orange-gi'||v.body==='dark-gi'){
  path(c,[[25,y],[32,y+9],[39,y]],shade(base,.22),null);
  path(c,[[32,y+9],[27,y+15],[36,y+18]],'#f2eadb',null);
  rect(c,24,y+22,16,4,trim,null);
 }else if(v.body==='robot'||v.body==='toy-robot'){
  rect(c,25,y+3,14,20,'#8fabbc','#26344a',2);
  rect(c,29,y+8,6,6,'#3a5064','#17263a',1);
  rect(c,31,y+10,2,2,'#84f5ee',null);
 }else if(v.body==='hoodie'){
  rect(c,24,y+2,16,4,shade(base,.25),null);rect(c,29,y+12,6,9,shade(base,-.2),null);
 }else if(v.body==='wizard-robe'||v.body==='green-suit'||v.body==='long-coat'){
  path(c,[[24,y],[40,y],[45,y+28],[19,y+28]],base);
  rect(c,30,y+3,4,20,trim,null);
 }
 // Character-specific chest sigils, buckles, ties and emblems.
 if(v.effect==='fire'||v.effect==='ki')path(c,[[32,y+5],[29,y+11],[32,y+15],[35,y+11]],'#ffe5a1',null);
 else if(v.effect==='electric')path(c,[[30,y+5],[27,y+12],[32,y+10],[29,y+17],[37,y+8],[33,y+10]],'#fff19a',null);
 else if(v.effect==='psychic'||v.effect==='psi')rect(c,30,y+8,4,6,'#b4a9ff',null);
 else rect(c,30,y+9,4,4,shade(trim,.35),null);
}
function drawHead(c,v,p){
 const shape=v.shape,skin=['human','elf','dark-human','human','tiny-human','witch','limbless'].includes(shape)?p.skin:p.main;
 let rx=11,ry=12;
 if(['ape','dragon','dinosaur','plant-monster','mushroom-monster','bear-bird'].includes(shape)){rx=13;ry=11;}
 if(['orb','star','blob','block','flat'].includes(shape)){rx=14;ry=13;}
 if(['tiny'].includes(v.build)){rx-=1;ry-=1;}
 const headY=21;
 if(shape==='orb'||shape==='star'||shape==='blob'||shape==='block'||shape==='flat'){
  if(shape==='star')path(c,[[32,6],[37,16],[49,17],[40,25],[43,38],[32,31],[21,38],[24,25],[15,17],[27,16]],p.main);
  else if(shape==='block')rect(c,20,9,24,24,p.main,p.ink,2);
  else if(shape==='flat')path(c,[[27,9],[37,9],[40,15],[39,26],[35,33],[28,32],[23,26],[22,16]],'#11131b','#07090d',2);
  else ellipse(c,32,headY,rx,ry,skin,p.ink,2);
 }else{
  if(['mouse','fox','dinosaur','dragon','bird','ape','hedgehog','jackal','fox','mushroom','cat','dino','serpent','beetle','insect','skeleton','robot','alien','mushroom-monster','bat-beast'].includes(shape)){
   ellipse(c,32,headY,rx,ry,skin,p.ink,2);
  }else{
   path(c,[[21,13],[25,8],[38,8],[43,14],[42,28],[36,34],[27,33],[21,27]],skin);
   line(c,25,10,39,10,shade(skin,.3),2);
  }
 }
 // Creature muzzles, beaks and snouts.
 if(['ape','fox','bear-bird','dog','dinosaur','dragon','dino','mushroom-monster','jackal','cat','beetle','insect','bat-beast'].includes(shape)){
  const snout=shape==='ape'?'#b68d69':shape==='dinosaur'||shape==='dino'||shape==='dragon'?'#e7bf93':shade(skin,.38);
  ellipse(c,32,27,7,4,snout,p.ink,1);
  rect(c,29,25,2,2,p.ink,null);rect(c,35,25,2,2,p.ink,null);
 }
 if(shape==='skeleton'){
  ellipse(c,32,20,13,13,'#e7e4d8','#343647',2);
  rect(c,24,17,7,4,'#161b2b',null);rect(c,34,17,7,4,'#161b2b',null);
  rect(c,27,29,10,3,'#25283a',null);for(let x=28;x<37;x+=3)rect(c,x,29,1,3,'#e7e4d8',null);
 }else if(shape==='mouse'){
  ellipse(c,21,10,6,9,skin,p.ink,2);ellipse(c,43,10,6,9,skin,p.ink,2);
  ellipse(c,21,10,2,5,shade(p.main,-.25),null);ellipse(c,43,10,2,5,shade(p.main,-.25),null);
  ellipse(c,32,25,3,2,'#47343c',null);ellipse(c,25,27,3,2,'#e97979',null);ellipse(c,39,27,3,2,'#e97979',null);
 }else if(shape==='bird'){
  path(c,[[39,21],[51,25],[39,29]],'#e6b44e');
 }else if(shape==='dragon'||shape==='dinosaur'||shape==='dino'){
  path(c,[[23,13],[17,3],[28,10]],p.main);path(c,[[40,13],[47,3],[37,10]],p.main);
 }else if(shape==='hedgehog'){
  path(c,[[20,19],[8,4],[19,10],[17,0],[28,10],[34,1],[38,12],[49,4],[43,21]],p.main);
 }else if(shape==='elf'||shape==='jackal'||shape==='cat'){
  path(c,[[22,16],[12,5],[13,25]],skin);path(c,[[42,16],[52,5],[51,25]],skin);
 }
 // Hair is silhouette, not a flat circular head accessory.
 const hair=HAIR[v.hair]||HAIR.none;
 if(v.hair&&v.hair!=='none'){
  if(['spiky-hair','widow-spike','spines'].includes(v.head)||v.gear==='none'&&['hedgehog','jackal'].includes(shape)){
   path(c,[[19,18],[17,5],[25,12],[28,1],[34,12],[41,3],[42,15],[50,9],[43,23],[22,23]],hair);
  }else if(v.head==='long-hair'||v.gear==='hair-buns'){
   path(c,[[20,13],[23,5],[39,5],[45,13],[44,36],[39,40],[40,23],[24,24],[24,38],[19,30]],hair);
  }else if(v.head==='mane'){
   path(c,[[18,10],[25,3],[40,5],[47,14],[44,31],[39,25],[23,25],[20,31]],hair);
  }else{
   path(c,[[20,17],[22,7],[29,4],[39,6],[44,14],[40,17],[25,16]],hair);
  }
 }
 // Hats, crowns, masks, helmets, hoods, crests and other identity markers.
 switch(v.gear){
  case 'cap-red':case 'red-cap':case 'cap-green':case 'cap-yellow':case 'purple-cap':
   {const col=v.gear==='cap-green'?'#2a9a54':v.gear==='cap-yellow'?'#e9c33d':v.gear==='purple-cap'?'#673e9b':v.gear==='red-cap'?'#a94a46':'#c84d40';
    path(c,[[18,14],[20,5],[29,1],[40,4],[46,14],[43,18],[22,18]],col);
    rect(c,26,10,12,2,shade(col,.25),null);ellipse(c,33,10,4,4,'#f2ede3',null);}
   break;
  case 'green-cap':case 'dark-cap':case 'hat':
   path(c,[[18,15],[23,3],[39,3],[47,15],[43,18],[20,18]],v.gear==='dark-cap'?'#313145':'#388b52');rect(c,22,16,25,3,shade(p.main,-.2),null);
   break;
  case 'crown':path(c,[[19,12],[17,1],[26,8],[32,0],[38,8],[48,1],[45,16],[20,16]],'#edc94e');rect(c,21,14,23,4,'#bd8843',null);break;
  case 'helmet':case 'orange-helmet':case 'blue-helmet':case 'falcon-helmet':case 'motor-helmet':case 'flight-helmet':case 'pilot-cap':
   {const col=v.gear==='blue-helmet'?'#3677bd':v.gear==='orange-helmet'?'#c86b35':v.gear==='falcon-helmet'?'#c7cdd9':v.gear==='flight-helmet'?'#7893a9':'#9c9eaa';
    path(c,[[18,17],[18,7],[24,1],[39,1],[46,9],[45,19],[20,20]],col);
    rect(c,22,15,22,5,'#24374b',null);rect(c,25,16,16,2,'#76c9e5',null);}
   break;
  case 'hood':case 'fur-hood':path(c,[[18,23],[16,8],[25,1],[39,1],[48,9],[46,27],[41,35],[22,34]],'#43617c');rect(c,23,8,18,3,'#b7d6e5',null);break;
  case 'headband':case 'red-headband':case 'black-headband':rect(c,19,12,27,4,v.gear==='black-headband'?'#25202a':'#bd4240',null);path(c,[[20,15],[10,20],[20,19]],'#bf4544',null);break;
  case 'visor':case 'goggles':case 'headset':rect(c,19,16,27,6,'#33485d',null);rect(c,22,17,9,3,'#9ce2ed',null);rect(c,34,17,9,3,'#9ce2ed',null);break;
  case 'witch-hat':path(c,[[18,15],[32,-3],[47,15]],'#302546');rect(c,15,14,35,4,'#44315e',null);rect(c,30,13,5,4,'#e3bf52',null);break;
  case 'wide-hat':path(c,[[19,12],[32,-2],[45,12]],'#22233e');rect(c,11,12,43,4,'#272742',null);break;
  case 'visor':break;
  case 'hood':break;
  case 'gold-mask':case 'mask':rect(c,20,15,24,13,'#aebacb','#263348',2);rect(c,22,20,8,3,'#dbd8be',null);rect(c,34,20,8,3,'#dbd8be',null);break;
  case 'falcon-helmet':break;
  case 'horns':path(c,[[23,12],[16,0],[27,8]],'#e8d5ad');path(c,[[41,12],[48,0],[37,8]],'#e8d5ad');break;
  case 'spotted-cap':ellipse(c,32,8,17,9,'#e9e6df','#263244',1);ellipse(c,22,7,3,3,'#cf4b4a',null);ellipse(c,39,7,3,3,'#cf4b4a',null);break;
  case 'curl':ellipse(c,32,6,5,5,'#e5c16b',p.ink,1);break;
  case 'red-cheeks':ellipse(c,20,25,4,3,'#f2765d',null);ellipse(c,44,25,4,3,'#f2765d',null);break;
  case 'spikes':case 'spiked-gloves':path(c,[[22,11],[17,1],[27,8],[32,-1],[37,8],[47,1],[42,13]],'#b9c7d4');break;
  case 'antenna':case 'antenna-leaf':line(c,32,8,33,0,'#c9e7a4',2);ellipse(c,34,-1,3,5,'#81d15c',null);break;
  case 'antenna-ball':line(c,32,9,32,1,'#e8e7da',2);ellipse(c,32,-1,4,4,'#e05a4f');break;
  case 'hair-buns':ellipse(c,18,9,6,6,hair);ellipse(c,46,9,6,6,hair);break;
  case 'goggles':break;
  default:break;
 }
 // Facial expression, brows and signature moustache.
 if(!['flat','blob','block','robot'].includes(shape)){
  const eye=v.gear==='gold-mask'||v.gear==='mask'?'#e8eff7':'#20283b';
  if(shape==='skeleton'||shape==='mushroom-monster'||shape==='goomba'){ellipse(c,27,20,2,3,eye,null);ellipse(c,37,20,2,3,eye,null);}
  else{rect(c,25,19,3,4,eye,null);rect(c,36,19,3,4,eye,null);rect(c,26,18,3,1,'#ffffff',null);rect(c,37,18,3,1,'#ffffff',null);}
  if(v.mustache){path(c,[[23,25],[27,23],[32,26],[37,23],[42,25],[39,29],[34,27],[31,29],[27,27]],'#51352b',null);}
  if(shape==='human'||shape==='elf'||shape==='witch')line(c,28,30,36,30,'#8d4c4b',1);
 }else if(shape==='robot'){rect(c,24,18,16,8,'#263b4d',null);rect(c,27,20,3,3,'#79e5e9',null);rect(c,35,20,3,3,'#79e5e9',null);}
}
function drawWeapon(c,v,p,hand,pose){
 const w=v.weapon;if(!w||w==='none')return;
 const [hx,hy]=hand,angle=pose[6]||0;
 const start=[hx,hy],dir=angle*Math.PI/180;
 const ex=hx+Math.sin(dir)*19,ey=hy+Math.cos(dir)*19;
 if(w.includes('sword')||w==='greatsword'||w==='dark-sword'){
  line(c,hx,hy,ex,ey,'#5a382c',4);
  line(c,hx-4,hy-2,hx+4,hy+2,'#e3be63',3);
  line(c,hx-1,hy,ex+3,ey-5,'#eff6ff',5);
  line(c,hx+1,hy-1,ex+3,ey-5,'#8ac5dc',2);
  rect(c,ex,ey-7,4,4,'#f8f5df',null);
 }else if(w==='staff'||w==='wand'||w==='wind-ring'){
  line(c,hx,hy,ex,ey,'#9a7047',4);ellipse(c,ex,ey,5,5,p.light);ellipse(c,ex,ey,2,2,'#ffffff',null);
 }else if(w.includes('gun')||w==='blaster'||w==='rifle'||w==='arm-cannon'||w==='mega-buster'||w==='cannon-arm'||w==='mech-cannon'){
  rect(c,hx-1,hy-4,23,9,'#4a6179','#172438',2);rect(c,hx+12,hy-2,12,4,p.light,null);rect(c,hx+3,hy+4,5,7,'#33465c',null);
 }else if(w==='mallet'||w==='bat'||w==='tennis-racket'){
  line(c,hx,hy,ex,ey,'#8d633e',4);if(w==='mallet')rect(c,ex-6,ey-5,13,9,'#b08a58','#29273a',2);else if(w==='tennis-racket'){ellipse(c,ex,ey,6,9,'#b8d4de','#26364c',2);line(c,ex-3,ey-4,ex+3,ey+4,'#eff5ed',1);}else rect(c,ex-3,ey-7,6,12,'#92633c','#30283a',1);
 }else if(w==='bow'){
  path(c,[[hx,hy],[ex+3,ey-9],[ex+7,ey],[ex+3,ey+9]],'#b58b4b');line(c,hx,hy,ex+3,ey,'#f0e2c6',1);
 }else if(w==='shield'||w==='sword-shield'){
  path(c,[[hx-2,hy-7],[hx+11,hy-5],[hx+10,hy+7],[hx+4,hy+13],[hx-2,hy+6]],'#4a84af','#e1d4a4',2);
 }else if(w==='glove'||w==='fist'||w==='spring-fist'){
  ellipse(c,hx+4,hy+1,7,6,w==='glove'?'#f1e9d8':p.main,p.ink,2);rect(c,hx+1,hy-1,8,3,p.light,null);
 }else if(w==='bone'){
  line(c,hx,hy,ex,ey,'#ece5da',5);ellipse(c,ex,ey,4,4,'#ece5da',null);ellipse(c,hx,hy,4,4,'#ece5da',null);
 }else if(w==='fist'||w==='pincer'){
  ellipse(c,hx+5,hy,7,5,p.light,p.ink,1);
 }else if(w==='parasol'){
  line(c,hx,hy,ex,ey,'#8a5845',2);path(c,[[ex-9,ey],[ex,ey-8],[ex+9,ey],[ex,ey+2]],'#e8a2c3');
 }else if(w==='bomb'||w==='egg'||w==='pill'||w==='turnip'){
  ellipse(c,hx+9,hy,6,7,w==='egg'?'#e8dfcb':p.light,p.ink,1);rect(c,hx+8,hy-9,3,4,'#65a86d',null);
 }else{
  line(c,hx,hy,ex,ey,p.light,4);
 }
}
function drawAura(c,v,p,key,frame){
 const effect=v.effect;if(effect==='none')return;
 if(key==='idle'&&frame%2===0)return;
 c.save();c.globalAlpha=.68;
 const color=effect==='fire'||effect==='ki'?'#ffad54':effect==='electric'?'#fff084':effect==='ice'?'#b1f3ff':effect==='dark'||effect==='chaos'?'#b68cff':effect==='psychic'||effect==='psi'?'#bd9cff':effect==='plant'?'#9be67c':effect==='wind'?'#c4f5ff':p.light;
 if(['specialNeutral','specialSide','specialUp','specialDown','smash','launch','victory'].includes(key)){
  c.strokeStyle=color;c.lineWidth=2;
  for(let i=0;i<3;i++){const a=(frame*.9+i*2.1),rx=22+i*3,ry=29+i*2;c.beginPath();c.ellipse(32,43,rx,ry,a*.15,a,a+2.25);c.stroke();}
  if(effect==='electric'||effect==='fire'||effect==='ki'){
   path(c,[[47,25],[54,13],[52,25],[60,19],[53,34]],color,null);
  }else if(effect==='star'||effect==='magic'||effect==='psychic'||effect==='psi'){
   for(let i=0;i<4;i++){const x=12+(i*13+frame*3)%47,y=12+(i*19)%38;path(c,[[x,y-3],[x+1,y-1],[x+4,y],[x+1,y+1],[x,y+4],[x-1,y+1],[x-4,y],[x-1,y-1]],color,null);}
  }
 }
 c.restore();
}
function drawCharacter(ctx,d,v,poseInfo,variant=0){
 const p=getPalette(d,variant),scale=BUILD[v.build]||1,pose=poseInfo.pose||[0,0,0,0,0,0];
 const key=poseInfo.key,frame=poseInfo.frame,c=document.createElement('canvas');c.width=W;c.height=H;
 const x=c.getContext('2d');x.imageSmoothingEnabled=false;x.lineJoin='miter';
 x.save();drawAura(x,v,p,key,frame);
 const bodyY=pose[0],tilt=pose[1],armFront=pose[2],armBack=pose[3],legFront=pose[4],legBack=pose[5];
 const centerX=32,baseY=75;
 x.translate(centerX,baseY);x.scale(scale,scale);x.translate(-centerX,-baseY);
 x.translate(32,43+bodyY);x.rotate(tilt*Math.PI/180);x.translate(-32,-(43+bodyY));
 drawCape(x,v,p);drawTail(x,v,p);
 drawLeg(x,v,p,pose,'back');
 drawLeg(x,v,p,pose,'front');
 const backHand=drawArm(x,v,p,pose,'back',bodyY);
 drawTorso(x,v,p,pose);
 // shoulders and segmented arm silhouettes
 const frontHand=drawArm(x,v,p,pose,'front',bodyY);
 // head, costume trim, hair, face and equipment
 drawHead(x,v,p);
 if(v.gear==='headset'){rect(x,18,17,5,11,'#6d849b',null);rect(x,43,17,5,11,'#6d849b',null);}
 if(v.gear==='red-cheeks'){ellipse(x,20,27,3,2,'#e75e59',null);ellipse(x,44,27,3,2,'#e75e59',null);}
 if(v.gear==='black-collar'){path(x,[[23,31],[32,38],[41,31],[38,35],[32,33],[26,35]],'#292d40',null);}
 if(v.gear==='spiked-gloves'){for(let i=0;i<3;i++)path(x,[[frontHand[0]+i*2,frontHand[1]-4],[frontHand[0]+i*2+1,frontHand[1]-10],[frontHand[0]+i*2+3,frontHand[1]-3]],'#e1e8f0',null);}
 if(v.gear==='antenna-leaf'){path(x,[[33,6],[40,0],[38,9]],'#79c55d',null);}
 drawWeapon(x,v,p,frontHand,pose);
 // Pixel highlights and dark contour accents.
 rect(x,26,48,3,2,shade(p.main,.52),null);rect(x,39,49,3,2,shade(p.main,.34),null);
 if(v.body==='racing-suit')rect(x,31,33,3,15,'#f0c94d',null);
 if(v.body==='tactical')for(let i=0;i<3;i++)rect(x,24+i*8,52,3,4,'#b6a57e',null);
 if(v.shape==='robot'){rect(x,25,27,14,3,'#dce8ee',null);rect(x,30,39,4,6,'#72d8de',null);}
 if(v.shape==='hedgehog'){for(let i=0;i<3;i++)path(x,[[24+i*7,12],[19+i*7,0],[28+i*7,9]],p.main);}
 if(v.shape==='orb'){ellipse(x,20,48,2,2,p.light,null);ellipse(x,43,51,2,2,p.light,null);}
 // Ground-shadow cue baked into the frame.
 x.restore();
 ctx.drawImage(c,0,0,W,H);
}
function frameCanvas(id,variant,key,frame){
 const cacheKey=id+'|'+variant+'|'+key+'|'+frame;
 if(cache.has(cacheKey))return cache.get(cacheKey);
 const d=fighter(id),v=visualFor(id);
 const {ANIMATIONS}=animationRef;
 const def=ANIMATIONS[key]||ANIMATIONS.idle,pose=def.poses[Math.min(frame,def.poses.length-1)]||def.poses[0];
 const holder=document.createElement('canvas');holder.width=W;holder.height=H;
 drawCharacter(holder.getContext('2d'),d,v,{key,frame,pose},variant);
 if(cache.size>=MAX_CACHE)cache.delete(cache.keys().next().value);
 cache.set(cacheKey,holder);return holder;
}
import {ANIMATIONS} from './animation.js';
const animationRef={ANIMATIONS};
export function drawFighterSprite(ctx,f,time=0,scale=1){
 const anim=resolveAnimation(f,time),sprite=frameCanvas(f.id,f.variant||0,anim.key,anim.frame);
 ctx.save();if(f.facing<0)ctx.scale(-1,1);
 const w=W*scale,h=H*scale;
 if(f.invul>0){ctx.shadowColor='#94eaff';ctx.shadowBlur=9;}
 ctx.imageSmoothingEnabled=false;
 ctx.drawImage(sprite,-w/2,-h+13,w,h);
 ctx.restore();
}
export function drawFighterPortrait(ctx,id,variant=0){
 const anim={key:'idle',frame:1,pose:ANIMATIONS.idle.poses[1]};
 const sprite=frameCanvas(id,variant,'idle',1);
 ctx.save();ctx.imageSmoothingEnabled=false;ctx.drawImage(sprite,0,0,ctx.canvas.width,ctx.canvas.height);ctx.restore();
}
export function clearSpriteCache(){cache.clear();}
export function spriteCacheSize(){return cache.size;}
