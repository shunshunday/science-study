import {fighter} from '../catalog/fighters.js';
import {visual} from './fighter-visuals.js';
import {animationState,animationFrame} from './fighter-animation.js';

const W=72,H=92,PIXEL_SCALE=.5,INK='#182235',WHITE='#f7f5e9';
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
function drawBack(c,v,state,pose){
 if(v.tail||v.prop.includes('tail')){
  let pts=[[40,58],[52,62],[59,69],[54,74],[47,69],[39,68]];
  if(v.species==='mouse')pts=[[40,56],[52,55],[60,47],[65,50],[56,60],[43,64]];
  if(v.species==='hedgehog')pts=[[38,56],[55,53],[64,59],[58,63],[45,64]];
  const tailWag=state==='idle'?Math.sin(pose*1.25)*3:state==='walk'||state==='run'?Math.sin(pose*Math.PI/3)*5:state.startsWith('special-')?-4:0;
  poly(c,pts.map(([x,y])=>[x,y+tailWag]),v.accent);
  if(v.prop.includes('bolt'))poly(c,[[57,49],[64,43],[61,51],[68,54],[59,58]],'#f5d74e');
 }
 if(v.wings||v.prop==='bird-wing'||v.prop==='bat-wings'||v.species==='bird'||v.species==='bat-creature'||v.species==='dragon'){
  const spread=state==='jump'||state==='doubleJump'||state==='fall'||state.startsWith('special-')?10:0;
  const flap=(state==='idle'||state==='walk'||state==='run')?Math.sin(pose*1.2)*4:spread;
  poly(c,[[22,42],[5,33-flap],[10,49-flap*.25],[3,59+flap*.4],[23,58]],v.light);
  poly(c,[[49,42],[66,33-flap],[62,50-flap*.25],[69,59+flap*.4],[49,58]],v.color);
  line(c,[[22,43],[10,53],[22,55]],v.accent,2);line(c,[[49,43],[62,53],[50,55]],v.accent,2);
 }
 if(v.prop==='cape'||v.prop==='red-scarf'){
  poly(c,[[23,34],[11,42],[15,72],[34,59],[47,72],[53,40],[43,34]],v.accent);
  line(c,[[22,39],[34,50],[46,39]],v.light,2);
 }
}
function drawLegs(c,v,pose,phase,scale){
 const run=['walk','run','dash'].includes(pose),air=['jump','fall'].includes(pose),hurt=pose==='hurt';
 const swing=run?Math.sin(phase*Math.PI/3)*(pose==='walk'?.34:pose==='dash'?.82:.62):0;
 const tuck=pose==='doubleJump'?-1.1:air?-.7:pose==='dodge'?.65:pose==='ledge'?.92:pose==='launch'?-1.05:pose==='land'?.48:pose==='ko'?.9:pose==='victory'?-.38:0;
 const x1=v.species==='puff'||v.species==='orb'||v.species==='block'?22:25;
 const x2=v.species==='puff'||v.species==='orb'||v.species==='block'?43:44;
 const col=v.species==='robot'||v.species==='armor'?'#45536a':v.species==='puff'?'#cf4e68':v.accent;
 limbBack(c,x1,68,16,9,tuck+swing,col);
 limbBack(c,x2,68,16,9,tuck-swing,col);
 if(v.species==='puff'||v.species==='orb'){
  ellipse(c,x1+13,75,10,5,v.accent);ellipse(c,x2+13,75,10,5,v.accent);
 }else if(v.species==='robot'||v.species==='armor'||v.species==='toy-robot'){
  rounded(c,x1+8,72,12,7,2,'#7d8b9e');rounded(c,x2+8,72,12,7,2,'#7d8b9e');
 }else{
  rounded(c,x1+8,73,12,6,2,v.gear==='boxing-kit'?'#f0d35e':v.accent);
  rounded(c,x2+8,73,12,6,2,v.gear==='boxing-kit'?'#f0d35e':v.accent);
 }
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
 if(v.gear==='spider-mech'){for(let i=0;i<4;i++){const x=i<2?18:49,y=51+(i%2)*8;line(c,[[x,y],[x+(i<2?-10:10),y+13],[x+(i<2?-14:14),y+17]],'#8996ab',4);}}
 if(v.gear==='space-suit'){rounded(c,27,37,18,22,4,'#e9ecf4');}
 if(v.mark==='gloves'||v.gear==='boxing-kit'){ellipse(c,14,43,9,9,'#df4b4a');ellipse(c,58,43,9,9,'#df4b4a');}
 if(v.mark==='backpack'||v.gear==='flight-jacket'){rounded(c,13,38,10,24,3,v.accent);}
 if(v.mark==='red-balloons'){ellipse(c,19,2,8,12,'#db554d');ellipse(c,53,3,8,12,'#db554d');}
 if(v.mark==='gold-trim'){c.strokeStyle='#f2d46a';c.lineWidth=3;c.strokeRect(20,36,32,29);}
 if(v.mark==='aura'){ellipse(c,36,47,22,25,null,v.accent,3);}
}
function drawProp(c,v,pose,phase){
 const p=v.prop;
 if(p.includes('sword')||p==='thin-sword'||p==='gold-sword'||p==='dark-sword'){
  const swing=pose==='jab'||pose.startsWith('strong')||pose.startsWith('smash')||pose.startsWith('special-')?-.8:pose==='run'?.18:0;
  c.save();c.translate(49,49);c.rotate(swing-.25);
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
 if(p==='green-shorts'){c.fillStyle='#42975a';c.fillRect(22,61,26,9);c.fillStyle='#e6d878';c.fillRect(22,61,26,2);}
 if(p==='white-crescent'){ellipse(c,17,54,6,8,'#f1eee5',null);}
 if(p==='boots'||p==='slippers'||p==='red-feet'){rounded(c,22,72,14,6,2,p==='red-feet'?'#dc4c43':p==='boots'?'#3c4154':'#e8c4a8');rounded(c,40,72,14,6,2,p==='red-feet'?'#dc4c43':p==='boots'?'#3c4154':'#e8c4a8');}
 if(p==='chest-spike'||p==='horn'){poly(c,[[34,45],[38,32],[41,46]],'#e5d4a5');}
 if(p==='back-spikes'){for(let i=0;i<4;i++)poly(c,[[19+i*8,47],[22+i*8,34],[26+i*8,48]],v.accent);}
 if(p==='mech-legs'||p==='base-treads'){rounded(c,20,70,15,7,2,'#78899a');rounded(c,39,70,15,7,2,'#78899a');}
 if(p==='aura'){ellipse(c,36,46,25,29,null,v.accent,2);ellipse(c,36,46,20,24,null,v.light,1);}
 if(p==='round-hands'){ellipse(c,12,47,7,7,v.color);ellipse(c,60,47,7,7,v.color);}
 if(p==='long-limbs'){line(c,[[18,40],[9,58],[11,70]],v.color,6);line(c,[[52,40],[63,58],[61,70]],v.color,6);}
 if(p==='speed-trail'){poly(c,[[12,42],[25,37],[18,48],[29,46],[12,58]],v.accent,null);poly(c,[[8,54],[18,51],[13,61]],v.light,null);}
 if(p==='gold-rings'){ellipse(c,19,47,7,8,null,'#efcf63',3);ellipse(c,56,47,7,8,null,'#efcf63',3);}
 if(p==='spiked-bracelets'){rounded(c,10,40,11,12,2,'#b6c0ca');rounded(c,51,40,11,12,2,'#b6c0ca');for(let i=0;i<3;i++){poly(c,[[11+i*4,40],[13+i*4,32],[15+i*4,40]],'#f1e8c7');poly(c,[[52+i*3,40],[54+i*3,32],[56+i*3,40]],'#f1e8c7');}}
 if(p==='floating-gloves'){ellipse(c,11,44,9,9,'#f0d2b4');ellipse(c,62,48,9,9,'#f0d2b4');}
 if(p==='spring-arms'){line(c,[[18,43],[10,37],[16,31],[8,25]],'#9aaec5',5);line(c,[[54,43],[62,37],[56,31],[64,25]],'#9aaec5',5);}
 if(p==='leaf-sprout'||p==='leaf-arms'||p==='leaf-tail'){poly(c,[[51,48],[60,31],[66,39],[60,51]],'#59ad67');poly(c,[[16,48],[7,34],[18,37],[24,50]],'#59ad67');}
 if(p==='claws'||p==='claw-arms'){for(let i=0;i<3;i++)poly(c,[[54+i*3,46],[60+i*3,42],[58+i*3,53]],'#e5e8d6');}
 if(p==='scarf'||p==='torn-headband'){poly(c,[[39,32],[56,36],[65,46],[54,42],[48,39]],'#d94e52');}
}
function drawFace(c,v){
 if(v.species==='robot'||v.species==='robot-hero'||v.species==='toy-robot'){
  rounded(c,26,18,20,11,2,'#18243c');c.fillStyle=v.accent;c.fillRect(30,22,4,3);c.fillRect(39,22,4,3);return;
 }
 if(v.species==='puff'||v.species==='orb'){ellipse(c,29,34,2.8,5,'#202238',null);ellipse(c,43,34,2.8,5,'#202238',null);ellipse(c,24,40,4,2.5,'#e97891',null);ellipse(c,48,40,4,2.5,'#e97891',null);return;}
 if(v.species==='mouse'){ellipse(c,29,23,2.6,4,'#3a2a28',null);ellipse(c,44,23,2.6,4,'#3a2a28',null);return;}
 if(v.species==='plant-monster'){ellipse(c,29,25,3,4,INK,null);ellipse(c,44,25,3,4,INK,null);line(c,[[27,34],[35,37],[44,33]],'#4a252c',2);return;}
 if(v.species==='skeleton'){ellipse(c,30,20,3.4,4,INK,null);ellipse(c,43,20,3.4,4,INK,null);ellipse(c,43,20,1.4,2,v.accent,null);c.fillStyle=INK;c.fillRect(29,30,15,3);return;}
 if(v.species==='flat'){return;}
 if(v.species==='block'){c.fillStyle=INK;c.fillRect(27,25,4,4);c.fillRect(42,25,4,4);return;}
 c.fillStyle=INK;c.fillRect(29,21,3,4);c.fillRect(42,21,3,4);
 c.fillStyle=WHITE;c.fillRect(30,21,1,1);c.fillRect(43,21,1,1);
 c.fillStyle='#5a3036';c.fillRect(34,31,9,2);
 if(v.prop==='mustache'||v.prop==='angular-moustache')poly(c,[[28,29],[35,32],[36,29],[43,32],[48,28],[43,35],[36,34],[30,35]],'#4d3327',null);
}
function drawParticles(c,v,state,phase){
 const active=state.startsWith('special-')||state.startsWith('smash')||state.startsWith('strong')||state.startsWith('air')||state==='jab';
 const pulse=phase<.5?phase*2:1-(phase-.5)*2;
 if(active){
  const fx=v.fx||'impact',color=v.accent;
  if(fx==='slash'){
   c.save();c.strokeStyle='#f3fbff';c.lineWidth=3;c.shadowColor=color;c.shadowBlur=8;
   c.beginPath();c.arc(35,43,25+pulse*7,-1.05,.92);c.stroke();c.strokeStyle=color;c.lineWidth=5;c.beginPath();c.arc(35,43,31+pulse*7,-.95,.72);c.stroke();c.restore();
  }else if(fx==='electric'){
   for(let i=0;i<4;i++){const x=14+i*13,y=23+(i%2)*37,off=(phase*5+i*7)%10;poly(c,[[x,y],[x+4,y+off],[x+1,y+off+5],[x+8,y+off+11]],'#fff08a',null);}
   ellipse(c,35,45,24+pulse*5,28,null,'#fff0a2',2);
  }else if(fx==='fire'||fx==='explosion'){
   for(let i=0;i<5;i++){const x=12+i*11,y=61-(i%3)*9,flame=8+pulse*7;poly(c,[[x-4,y],[x-2,y-flame],[x+1,y-flame-5],[x+4,y-flame],[x+5,y]],i%2?'#ffdb68':'#ff7546',null);}
   ellipse(c,38,46,22+pulse*6,25,null,'#ffac59',2);
  }else if(fx==='ice'){
   for(let i=0;i<5;i++){const x=9+i*13,y=18+(i%3)*14;poly(c,[[x,y-7],[x+3,y],[x,y+7],[x-3,y]],'#d7f7ff',null);line(c,[[x-5,y],[x+5,y]],'#8ad8f4',1.5);}
   ellipse(c,36,45,28+pulse*4,31,null,'#b7f3ff',2);
  }else if(fx==='psychic'||fx==='arcane'||fx==='blue-magic'||fx==='dark'||fx==='chaos'||fx==='aura'){
   c.save();c.strokeStyle=color;c.lineWidth=2;c.shadowColor=color;c.shadowBlur=9;
   for(let i=0;i<3;i++){c.beginPath();c.ellipse(36,44,20+i*5,17+i*6,phase*.25+i*.7,phase*.4,phase*.4+4.3);c.stroke();}
   for(let i=0;i<4;i++){const ang=phase*1.3+i*Math.PI/2,x=36+Math.cos(ang)*28,y=44+Math.sin(ang)*24;ellipse(c,x,y,2.5,2.5,'#f3eaff',null);}
   c.restore();
  }else if(fx==='wind'||fx==='speed'){
   for(let i=0;i<4;i++){const y=22+i*13,shift=(phase*10+i*12)%17;line(c,[[3+shift,y],[24+shift,y-4],[43+shift,y-2]],i%2?color:'#e5faff',2);}
   c.beginPath();c.strokeStyle=color;c.lineWidth=2;c.arc(35,44,25+pulse*5,-1.1,.8);c.stroke();
  }else if(fx==='tech'||fx==='plasma'||fx==='metal'){
   ellipse(c,36,45,23+pulse*5,26+pulse*5,null,'#b7f6ff',2);
   for(let i=0;i<6;i++){const x=12+(i*11+Math.floor(phase*5))%50,y=14+(i*17)%58;c.fillStyle=i%2?color:'#f4ffff';c.fillRect(x,y,3,3);}
  }else if(fx==='nature'||fx==='goo'){
   for(let i=0;i<5;i++){const x=10+i*12,y=18+(i%3)*13;poly(c,[[x,y],[x+7,y-4],[x+5,y+4],[x,y+7]],i%2?'#b7e888':'#73c77e',null);}
   ellipse(c,36,46,25,25,null,'#9de5ab',2);
  }else if(fx==='star'||fx==='light'||fx==='heart'||fx==='music'||fx==='objection'||fx==='retro'||fx==='ink'||fx==='grid'||fx==='glitch'){
   for(let i=0;i<5;i++){const x=9+(i*17+Math.floor(phase*4))%54,y=11+(i*23)%62;poly(c,[[x,y-5],[x+2,y-1],[x+6,y],[x+2,y+2],[x,y+6],[x-2,y+2],[x-6,y],[x-2,y-1]],i%2?color:'#f8f0bc',null);}
   if(fx==='music'){c.font='bold 14px sans-serif';c.fillStyle='#fff0b8';c.fillText('♪',8,25);c.fillText('♫',51,62);}
   if(fx==='heart'){c.fillStyle='#ff9ebd';c.font='bold 14px sans-serif';c.fillText('♥',8,32);c.fillText('♥',54,20);}
   if(fx==='objection'){c.fillStyle='#fff1a6';c.font='bold 9px sans-serif';c.fillText('!',59,12);}
  }else{
   ellipse(c,36,45,21+pulse*7,23+pulse*7,null,color,2);
   for(let i=0;i<4;i++){const a=phase*Math.PI*2+i*Math.PI/2;ellipse(c,36+Math.cos(a)*26,44+Math.sin(a)*20,2,2,v.light,null);}
  }
 }
 if(state==='dash'){
  for(let i=0;i<3;i++){c.globalAlpha=.28-i*.07;rounded(c,4-i*5,42+i*4,16,5,2,v.light,null);}c.globalAlpha=1;
 }
 if(state==='hurt'||state==='launch'){
  c.fillStyle='#fff4c4';c.fillRect(17,4,3,3);c.fillRect(53,10,3,3);
  if(state==='launch'){c.strokeStyle='#fff0c4';c.lineWidth=2;c.beginPath();c.arc(36,45,26+(phase%2)*4,-2.4,-.2);c.stroke();}
 }
 if(state==='victory'){for(let i=0;i<3;i++){const x=16+i*20,y=8+(i%2)*5;poly(c,[[x,y-4],[x+2,y-1],[x+6,y],[x+2,y+2],[x,y+6],[x-2,y+2],[x-6,y],[x-2,y-1]],'#ffe08b',null);}}
}
export class FighterSpriteRenderer{
 constructor(){
  this.buffer=document.createElement('canvas');this.buffer.width=Math.round(W*PIXEL_SCALE);this.buffer.height=Math.round(H*PIXEL_SCALE);
  this.b=this.buffer.getContext('2d',{alpha:true});this.b.imageSmoothingEnabled=false;this.b.scale(PIXEL_SCALE,PIXEL_SCALE);
 }
 renderBuffer(f,elapsed){
  const c=this.b,v=visual(f.id,f.variant||0),state=animationState(f),clip=animationFrame(f,state,elapsed),frame=clip.frame,phase=clip.phase;
  c.clearRect(0,0,W,H);if(state==='hidden')return null;
  const run=state==='run'||state==='walk'||state==='dash',wave=Math.sin((f.animClock??elapsed)*Math.PI*(state==='dash'?3:state==='walk'?1.25:2));
  const attackProgress=f.attack?Math.min(1,f.attack.age/(f.attack.maxLife||.3)):0;
  const specialProgress=f.specialTimer>0?Math.min(1,(f.specialClock||0)/.58):0;
  const bob=state==='idle'?Math.sin((f.animClock??elapsed)*3.2)*1.2:run?Math.abs(wave)*2:state==='jump'||state==='doubleJump'?-2:state==='land'?2:state==='victory'?-1:0;
  c.save();c.translate(0,bob);
  const lean=state==='dodge'?-0.52:state==='hurt'?.20:state==='launch'?.62:state==='ko'?.85:state==='jump'||state==='doubleJump'?-.12:state==='fall'?.12:run?wave*.06:state==='victory'?-0.14:0;
  c.translate(36,58);c.rotate(lean);c.translate(-36,-58);
  drawBack(c,v,state,phase);
  if(v.species==='ape'||v.species==='gorilla'||v.species==='bearbird'){
   limb(c,15,47,21,15,-.22,v.color);limb(c,57,47,21,15,.22,v.color);
  }else{
   const armSwing=run?wave*.58:state==='jump'||state==='doubleJump'?-.38:state==='fall'?.5:state==='launch'?.95:state==='victory'?-1.2:state==='respawn'?-1.05:0;
   const frontAngle=state==='jab'?(attackProgress<.24?-.52:attackProgress<.72?.02:.48):state.startsWith('strong')?(f.attack?.dir==='up'?-1.65:f.attack?.dir==='down'?1.18:(attackProgress<.35?-.82:attackProgress<.78?-.12:.48)):state.startsWith('smash')?(f.attack?.dir==='up'?-2.05:f.attack?.dir==='down'?1.55:(attackProgress<.5?-1.42:attackProgress<.82?-.05:.58)):state.startsWith('special-')?(f.specialDirection==='up'?-1.72:f.specialDirection==='down'?.82:f.specialDirection==='side'?.12:-.92):state==='guard'?-1.05:state==='hurt'?.5:state==='launch'?1.35:state==='dodge'?.75:state==='ledge'?1.35:state==='respawn'?-1.05:state==='victory'?-1.2:state==='land'?.25:armSwing;
   limb(c,20,43,22,10,Math.PI+armSwing,v.shade);
   limb(c,51,42,23,11,frontAngle,v.color);
  }
  drawLegs(c,v,state,phase,1);
  drawBody(c,v,state,phase);
  drawGear(c,v,state,phase);
  drawHead(c,v,state,phase);
  drawFace(c,v);
  drawProp(c,v,state,phase);
  drawParticles(c,v,state,phase);
  if(state==='guard'){ellipse(c,36,43,30,37,null,'#b4edff',2);ellipse(c,36,43,27,34,null,'#6fcde6',1);}
  if(state==='respawn'){ellipse(c,36,48,26,36,null,'#b6f4ff',2);}
  if(state==='ko'){c.globalAlpha=.55;poly(c,[[13,12],[56,15],[59,26],[15,28]],'#b6c4d8',null);c.globalAlpha=1;}
  if(state==='ledge'){line(c,[[15,66],[25,70],[40,71],[51,67]],v.light,3);}
  c.restore();return {state,frame,v};
 }
 draw(ctx,f,elapsed){
  const result=this.renderBuffer(f,elapsed);if(!result)return;
  const v=result.v,size=v.size*(f.stun>0?.98:1);
  const w=70*size,h=88*size;
  ctx.save();ctx.imageSmoothingEnabled=false;
  ctx.globalAlpha=f.alive?1:Math.max(.12,(f.koTimer||0)/.9);
  ctx.translate(f.x,f.y+f.h/2);ctx.scale(f.facing<0?-1:1,1);
  ctx.drawImage(this.buffer,-w/2,-h+16,w,h);
  ctx.globalAlpha=1;ctx.restore();
 }
 drawPortrait(ctx,f,x,y,size,elapsed=0){
  const r=this.renderBuffer(f,elapsed);if(!r)return;
  ctx.save();ctx.imageSmoothingEnabled=false;
  ctx.drawImage(this.buffer,4*PIXEL_SCALE,0,64*PIXEL_SCALE,80*PIXEL_SCALE,x,y,size,size*1.12);
  ctx.restore();
 }
}