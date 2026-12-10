import {fighter} from '../catalog/fighters.js';
import {formLabel} from '../catalog/fighter-forms.js';
import {FighterSpriteRenderer} from './fighter-sprite.js';


function sceneKind(stage){
 const known=stage?.theme;
 if(['sky','water','forge','dream','nature','space','city','castle'].includes(known))return known;
 const n=(stage?.name||'').toLowerCase();
 if(/jungle|forest|flower|garden|green hill|yoshi|tree|leaf|kongo|japes|dinosaur/.test(n))return 'nature';
 if(/castle|temple|tower|fortress|siege|hollow|hyrule|palace|dragon/.test(n))return 'castle';
 if(/city|station|street|district|new donk|sewers|wario|shinjuku|file city|onett|court|nairobi/.test(n))return 'city';
 if(/space|planet|galaxy|sector|fox|great fox|outer space|star|plane|big blue/.test(n))return 'space';
 if(/sea|ocean|beach|island|summit|water|lake|ice cap/.test(n))return 'water';
 if(/bowser|volcano|lava|forge|burned|fire|nether|devil/.test(n))return 'forge';
 if(/dream|magic|arcane|distortion|subcon|magicant|pac|tetris|q\*bert|flatzone/.test(n))return 'dream';
 return ({Sky:'sky',Sea:'water',Forge:'forge',Arcane:'dream',Wild:'nature',Space:'space',City:'city',Castle:'castle'}[stage?.world]||'sky');
}
function pixelCloud(c,x,y,s=1,a=.28){
 c.save();c.globalAlpha=a;c.fillStyle='#fff';c.fillRect(x+5*s,y,20*s,5*s);c.fillRect(x,y+5*s,34*s,7*s);c.fillRect(x+8*s,y+12*s,20*s,4*s);c.restore();
}
function drawSignatureMark(c,p){
 const kind=p.effect||'impact',r=Math.max(9,p.r||16),color=p.color||'#fff';
 c.save();c.globalAlpha=.9;c.lineCap='round';c.lineJoin='round';c.strokeStyle='#fff';c.fillStyle=color;c.lineWidth=2;
 if(kind==='fire'){
  for(let i=0;i<5;i++){const x=(i-2)*r*.42;c.beginPath();c.moveTo(x,r*.45);c.lineTo(x-r*.1,-r*.05);c.lineTo(x+r*.08,-r*.7);c.lineTo(x+r*.24,-r*.18);c.stroke();}
 }else if(kind==='ice'){
  for(let i=0;i<4;i++){const a=i*Math.PI/4;c.beginPath();c.moveTo(-Math.cos(a)*r*.8,-Math.sin(a)*r*.8);c.lineTo(Math.cos(a)*r*.8,Math.sin(a)*r*.8);c.stroke();}
  c.strokeStyle='#d8f7ff';c.beginPath();c.arc(0,0,r*.75,0,Math.PI*2);c.stroke();
 }else if(kind==='electric'){
  c.strokeStyle='#fff5a2';c.lineWidth=3;c.beginPath();c.moveTo(-r,-r*.55);c.lineTo(-r*.15,-r*.12);c.lineTo(-r*.55,r*.2);c.lineTo(r*.6,r*.65);c.lineTo(r*.08,r*.1);c.lineTo(r,r*.05);c.stroke();
 }else if(kind==='slash'){
  c.strokeStyle='#fff';c.lineWidth=4;c.beginPath();c.arc(0,0,r*1.05,-1.05,.8);c.stroke();c.strokeStyle=color;c.lineWidth=2;c.beginPath();c.arc(0,0,r*1.25,-.95,.65);c.stroke();
 }else if(kind==='psychic'){
  for(let i=0;i<3;i++){c.beginPath();c.ellipse(0,0,r*(.5+i*.25),r*(.24+i*.1),i*.45,0,Math.PI*2);c.stroke();}
 }else if(kind==='wind'){
  for(let i=0;i<3;i++){c.beginPath();c.ellipse(0,0,r*(.55+i*.22),r*(.32+i*.15),i*.6,-1.1,1.8);c.stroke();}
 }else if(kind==='nature'){
  for(let i=0;i<4;i++){const x=(i-1.5)*r*.38;c.beginPath();c.ellipse(x,Math.sin(i)*r*.2,r*.16,r*.42,(i%2?-.6:.6),0,Math.PI*2);c.fill();c.stroke();}
 }else if(kind==='star'){
  for(let i=0;i<5;i++){const a=i*Math.PI*2/5,x=Math.cos(a)*r*.85,y=Math.sin(a)*r*.75;c.beginPath();c.moveTo(x-3,y);c.lineTo(x,y-6);c.lineTo(x+3,y);c.lineTo(x,y+6);c.closePath();c.fill();}
 }else if(kind==='explosion'){
  c.lineWidth=3;for(let i=0;i<10;i++){const a=i*Math.PI/5;c.beginPath();c.moveTo(Math.cos(a)*r*.25,Math.sin(a)*r*.25);c.lineTo(Math.cos(a)*r*1.15,Math.sin(a)*r*1.15);c.stroke();}
 }else if(kind==='dark'){
  c.strokeStyle='#38234e';c.lineWidth=4;c.beginPath();c.arc(0,0,r*.95,0,Math.PI*2);c.stroke();
  for(let i=0;i<7;i++){const a=i*Math.PI*2/7;c.beginPath();c.moveTo(Math.cos(a)*r*.5,Math.sin(a)*r*.5);c.lineTo(Math.cos(a)*r*1.25,Math.sin(a)*r*1.25);c.stroke();}
 }else if(kind==='light'){
  c.strokeStyle='#fff5c4';for(let i=0;i<8;i++){const a=i*Math.PI/4;c.beginPath();c.moveTo(Math.cos(a)*r*.42,Math.sin(a)*r*.42);c.lineTo(Math.cos(a)*r*1.2,Math.sin(a)*r*1.2);c.stroke();}
 }else if(kind==='water'){
  for(let i=0;i<3;i++){c.beginPath();c.ellipse(0,(i-1)*r*.28,r*(.8-i*.12),r*.17,0,.05,Math.PI-.05);c.stroke();}
 }else if(kind==='music'){
  c.fillStyle='#fff0bd';c.font='bold '+Math.round(r*.75)+'px sans-serif';c.fillText('♪',-r*.65,r*.4);c.fillText('♫',r*.15,-r*.25);
 }else if(kind==='metal'){
  c.strokeStyle='#e7f0f5';c.lineWidth=3;c.beginPath();c.moveTo(-r*.8,-r*.35);c.lineTo(-r*.35,-r*.8);c.lineTo(r*.4,-r*.8);c.lineTo(r*.8,-r*.25);c.lineTo(r*.65,r*.5);c.lineTo(0,r*.8);c.lineTo(-r*.7,r*.45);c.closePath();c.stroke();
 }else if(kind==='heart'){
  c.fillStyle='#ff9dbd';for(let i=0;i<3;i++){const x=(i-1)*r*.45,y=(i%2)*r*.2;c.beginPath();c.arc(x-r*.12,y, r*.16,Math.PI,0);c.arc(x+r*.12,y,r*.16,Math.PI,0);c.lineTo(x,y+r*.48);c.closePath();c.fill();}
 }else if(kind==='poison'){
  c.strokeStyle='#b7ed9b';for(let i=0;i<5;i++){const x=(i-2)*r*.35,y=(i%2?-.3:.3)*r;c.beginPath();c.arc(x,y,r*(.12+(i%3)*.03),0,Math.PI*2);c.stroke();}
 }else{
  c.strokeStyle=color;c.lineWidth=2;c.beginPath();c.arc(0,0,r*.9,-.8,1.8);c.stroke();
 }
 c.restore();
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
 drawStageLandmarks(c,stage,time);
 c.restore();
}
function stageSeed(stage){
 const raw=String(stage?.id||'stage-01').split('-').pop();
 const n=parseInt(raw,10);
 return Number.isFinite(n)?n:1;
}
function drawProceduralStageIdentity(c,stage,time){
 const id=stageSeed(stage),kind=sceneKind(stage),accent=stage?.accent?.[0]||'#f1d27b',accent2=stage?.accent?.[1]||'#91d6e6';
 const variant=id%5,offset=(id*73)%127;
 c.save();
 if(kind==='nature'){
  // A unique ridge line and grove of blocky trees for every forest stage.
  c.globalAlpha=.36;c.fillStyle=variant%2?'#153f39':'#315d43';c.beginPath();c.moveTo(0,470);
  for(let x=0;x<=1280;x+=40){const wave=Math.sin((x+id*29)*(.007+variant*.001))*35+Math.sin((x+id*13)*.019)*18;c.lineTo(x,320+wave+(Math.floor(x/40)%3)*8);}
  c.lineTo(1280,520);c.closePath();c.fill();c.globalAlpha=.52;
  for(let i=0;i<8+(id%6);i++){const x=(i*181+offset)%1320-20,h=60+((i*37+id*11)%100),w=28+((i*13+id)%34);c.fillStyle=i%2?'#225b45':'#3c7c4c';c.fillRect(x+w*.35,430-h*.45,w*.3,h*.8);c.fillRect(x,430-h,w,h*.65);c.fillRect(x-w*.2,430-h*.58,w*.65,h*.4);}
  c.fillStyle=accent;c.globalAlpha=.23;for(let i=0;i<28;i++){const x=(i*97+offset)%1280,y=320+(i*53+id*17)%150;c.fillRect(x,y,6+(i%4)*3,3);}
 }else if(kind==='castle'){
  c.globalAlpha=.38;c.fillStyle='#27364f';
  for(let i=0;i<4+(id%4);i++){const x=(i*257+offset)%1320-35,w=54+(i*19+id)%70,h=115+(i*43+id*7)%190;c.fillRect(x,470-h,w,h);c.fillRect(x-8,470-h-16,w+16,16);c.fillRect(x+w*.36,470-h-48,w*.28,32);c.fillRect(x+w*.2,470-h+25,8,25);c.fillRect(x+w*.67,470-h+25,8,25);}
  c.globalAlpha=.45;c.fillStyle=accent2;for(let i=0;i<7;i++){const x=(i*181+offset)%1280;c.fillRect(x,360+(i%3)*23,8,4);c.fillRect(x+4,345+(i%3)*23,2,14);}
 }else if(kind==='city'){
  c.globalAlpha=.42;c.fillStyle='#1d2d48';
  for(let i=0;i<10;i++){const x=(i*139+offset)%1320-20,w=44+(i*23+id)%64,h=90+(i*67+id*13)%210;c.fillRect(x,470-h,w,h);c.fillRect(x+8,470-h-13,w-16,13);c.fillRect(x+w*.42,470-h-33,w*.16,20);
   c.fillStyle=i%2?accent:accent2;c.globalAlpha=.4;for(let j=0;j<3+(id%3);j++){const wy=470-h+22+j*27;if(wy<470)c.fillRect(x+7,wy,w-14,3);}c.fillStyle='#1d2d48';c.globalAlpha=.42;
  }
  c.globalAlpha=.45;c.fillStyle=accent;for(let i=0;i<5;i++){const x=(i*243+offset)%1260;c.fillRect(x,270+(i%3)*23,46+(id%4)*7,5);c.fillRect(x+5,278+(i%3)*23,3,16);}
 }else if(kind==='space'){
  c.globalAlpha=.5;c.fillStyle=accent2;
  for(let i=0;i<90;i++){const x=(i*137+id*41)%1280,y=(i*67+id*19)%470,size=1+(i%4);c.fillRect(x,y,size,size);}
  const px=170+(id*97)%940,py=130+(id*31)%130,rx=44+(id%4)*18,ry=23+(id%3)*12;
  c.globalAlpha=.24;c.fillStyle=accent;c.beginPath();c.arc(px,py,rx,0,Math.PI*2);c.fill();c.strokeStyle=accent2;c.lineWidth=5;c.beginPath();c.ellipse(px,py,rx*1.5,ry*1.8,-.25,0,Math.PI*2);c.stroke();
  c.globalAlpha=.32;c.fillStyle='#7189af';c.beginPath();c.moveTo(930+(id%5)*20,410);c.lineTo(1000+(id%3)*15,350);c.lineTo(1080,410);c.lineTo(1040,450);c.lineTo(960,455);c.closePath();c.fill();
 }else if(kind==='water'){
  c.globalAlpha=.38;c.fillStyle='#1b4e6b';c.beginPath();c.moveTo(0,400);for(let x=0;x<=1280;x+=50)c.lineTo(x,350+Math.sin((x+id*19)*.016)*26+Math.sin(x*.041)*9);c.lineTo(1280,520);c.lineTo(0,520);c.closePath();c.fill();
  c.globalAlpha=.42;c.fillStyle=variant%2?'#527c74':'#416c7a';
  for(let i=0;i<5+(id%4);i++){const x=(i*247+offset)%1320-30,h=45+((i*31+id*9)%110);c.beginPath();c.moveTo(x,415);c.lineTo(x+20,415-h);c.lineTo(x+70,415-h-13);c.lineTo(x+122,415);c.closePath();c.fill();}
  c.globalAlpha=.5;c.strokeStyle=accent2;c.lineWidth=3;for(let i=0;i<16;i++){const x=(i*87+offset)%1280,y=440+(i%5)*13;c.beginPath();c.moveTo(x,y);c.lineTo(x+24+(id%4)*6,y-2);c.stroke();}
 }else if(kind==='forge'){
  c.globalAlpha=.42;c.fillStyle='#3b2833';c.beginPath();c.moveTo(0,500);for(let x=0;x<=1280;x+=50){const y=330+Math.abs(Math.sin((x+id*37)*.011))*125+Math.sin(x*.03)*14;c.lineTo(x,y);}c.lineTo(1280,560);c.lineTo(0,560);c.closePath();c.fill();
  c.globalAlpha=.45;c.fillStyle=accent;for(let i=0;i<12;i++){const x=(i*109+offset)%1280,y=420+(i%4)*17;c.fillRect(x,y,27+(id%4)*5,4);c.fillRect(x+8,y-8,4,8);}
  c.fillStyle=accent2;c.globalAlpha=.26;c.beginPath();c.arc(170+(id*51)%940,270+(id%3)*25,25+(id%4)*12,0,Math.PI*2);c.fill();
 }else if(kind==='dream'){
  c.globalAlpha=.42;c.strokeStyle=accent2;c.lineWidth=3;for(let i=0;i<7;i++){const x=(i*199+offset)%1280,y=130+(i*61+id*7)%280,r=24+(i*13+id)%40;c.beginPath();c.moveTo(x,y-r);c.lineTo(x+r*.7,y);c.lineTo(x,y+r);c.lineTo(x-r*.7,y);c.closePath();c.stroke();}
  c.globalAlpha=.26;c.fillStyle=accent;for(let i=0;i<5;i++){const x=(i*253+offset)%1280,y=310+(i%3)*30;c.beginPath();c.ellipse(x,y,58+(id%3)*12,18+(i%2)*8,0,0,Math.PI*2);c.fill();}
 }else{
  c.globalAlpha=.3;c.fillStyle=accent2;for(let i=0;i<9;i++){const x=(i*167+offset)%1320-30,y=210+(i%4)*48,w=70+(id%4)*14;c.fillRect(x,y,w,4);c.fillRect(x+12,y-13,w*.55,13);}
  c.globalAlpha=.25;c.fillStyle=accent;for(let i=0;i<12;i++){const x=(i*107+offset)%1280,y=380+(i%3)*22;c.fillRect(x,y,22+(id%3)*5,3);}
 }
 c.restore();
}
function drawStageLandmarks(c,stage,time){
 const n=stage?.name||'',t=time||0;
 drawProceduralStageIdentity(c,stage,time);
 c.save();
 if(n==='Battlefield'){
  c.fillStyle='rgba(26,45,67,.3)';c.fillRect(0,420,1280,90);
  for(const x of [80,1080]){c.fillStyle='#394c65';c.fillRect(x,325,120,130);c.fillStyle='#6a7887';c.fillRect(x+16,305,88,22);c.fillStyle='#25364c';for(let k=0;k<4;k++)c.fillRect(x+22+k*22,350,10,18);}
  c.fillStyle='#8fbb74';c.fillRect(0,455,1280,13);pixelCloud(c,180,125,1.6,.32);pixelCloud(c,890,175,1.1,.23);
 }else if(n==='Final Destination'){
  c.fillStyle='rgba(7,13,39,.42)';for(let i=0;i<100;i++){const x=(i*137)%1280,y=(i*71)%430;c.fillRect(x,y,2+(i%3),2+(i%2));}
  c.strokeStyle='rgba(174,194,255,.28)';c.lineWidth=5;for(let k=0;k<4;k++){c.beginPath();c.ellipse(640,365,210+k*72,65+k*17,-.08,t*.025+k*.7,t*.025+k*.7+4.2);c.stroke();}
 }else if(n==='Training Room'){
  c.strokeStyle='rgba(155,206,227,.16)';c.lineWidth=1;for(let x=0;x<=1280;x+=64){c.beginPath();c.moveTo(x,0);c.lineTo(x,610);c.stroke();}for(let y=30;y<=610;y+=48){c.beginPath();c.moveTo(0,y);c.lineTo(1280,y);c.stroke();}
  c.strokeStyle='rgba(202,237,250,.28)';c.lineWidth=3;for(const x of [320,640,960]){c.beginPath();c.arc(x,370,36,0,Math.PI*2);c.stroke();}
 }else if(n==='Mushroom Kingdom'){
  c.fillStyle='rgba(40,70,96,.35)';for(let i=0;i<18;i++){const x=i*74;c.fillRect(x,355,54,50);c.fillStyle='#d0a55f';for(let j=0;j<3;j++)c.fillRect(x+6+j*15,365,8,8);c.fillStyle='rgba(40,70,96,.35)';}
  for(const x of [160,990]){c.fillStyle='#2f945a';c.fillRect(x,325,58,135);c.fillStyle='#49b975';c.fillRect(x-8,315,74,17);c.fillStyle='#174f3c';c.fillRect(x+12,345,10,20);c.fillRect(x+34,345,10,20);}
 }else if(n==="Bowser's Castle"||n==='Burned Tower'||n==='Netherworld'){
  c.fillStyle='rgba(35,24,37,.5)';for(let i=0;i<7;i++){const x=i*205-30,h=110+(i%3)*32;c.fillRect(x,440-h,144,h);c.fillRect(x+12,425-h,24,16);c.fillRect(x+102,425-h,24,16);c.fillRect(x+60,455-h,20,35);}
  c.fillStyle='rgba(255,121,65,.42)';for(let i=0;i<20;i++){const x=(i*71)%1280,y=480+(i%4)*13;c.fillRect(x,y,26,4);c.fillRect(x+8,y-7,3,7);}
 }else if(n==='100m'){
  c.fillStyle='rgba(60,40,35,.48)';for(let row=0;row<5;row++)for(let col=0;col<18;col++){const x=col*76+(row%2)*16,y=350+row*25;c.fillRect(x,y,66,18);c.strokeStyle='rgba(245,196,123,.25)';c.strokeRect(x,y,66,18);}
  c.strokeStyle='rgba(232,173,109,.55)';c.lineWidth=7;for(const x of [160,560,960]){c.beginPath();c.moveTo(x,260);c.lineTo(x+20,470);c.stroke();}
 }else if(n==='Rice Beach'){
  c.fillStyle='rgba(218,195,126,.4)';c.beginPath();c.moveTo(0,420);c.lineTo(180,365);c.lineTo(400,415);c.lineTo(610,350);c.lineTo(860,410);c.lineTo(1100,355);c.lineTo(1280,395);c.lineTo(1280,520);c.lineTo(0,520);c.fill();
  c.fillStyle='rgba(25,96,126,.32)';c.fillRect(0,455,1280,90);c.strokeStyle='rgba(210,240,229,.55)';c.lineWidth=3;for(let i=0;i<12;i++){const x=i*118;c.beginPath();c.moveTo(x,470+(i%3)*12);c.lineTo(x+48,467+(i%3)*12);c.stroke();}
 }else if(n==='Forest Maze'||n==='Forgotten Forest'){
  c.fillStyle='rgba(17,55,42,.45)';for(let i=0;i<13;i++){const x=i*106-30,h=95+(i%4)*26;c.fillRect(x+25,360-h,18,h);c.fillRect(x,350-h,68,36);c.fillRect(x+10,322-h,50,30);}
  c.fillStyle='rgba(110,165,80,.3)';for(let i=0;i<30;i++){const x=(i*173)%1280,y=420+(i%5)*12;c.fillRect(x,y,28,4);}
 }else if(n==='Distortion World'||n==='Magicant'){
  c.strokeStyle='rgba(187,162,246,.4)';c.lineWidth=4;for(let i=0;i<9;i++){const x=75+i*140,y=160+(i%3)*74;c.beginPath();c.moveTo(x,y);c.lineTo(x+35,y-65);c.lineTo(x+85,y-10);c.lineTo(x+54,y+54);c.closePath();c.stroke();}
  c.fillStyle='rgba(110,85,170,.3)';c.beginPath();c.ellipse(640,300,120+Math.sin(t)*5,65,0,0,Math.PI*2);c.fill();
 }else if(n==='Green Hill Zone'){
  c.fillStyle='rgba(61,135,88,.48)';for(let i=0;i<5;i++){const x=i*300-80;c.beginPath();c.arc(x+100,430,150,Math.PI,Math.PI*2);c.fill();}
  c.fillStyle='rgba(28,66,81,.46)';for(let i=0;i<34;i++){const x=i*41,y=435+(i%4)*15;c.fillRect(x,y,20,4);c.fillRect(x+9,y-5,8,5);}
  c.fillStyle='#368b55';for(const x of [220,1030]){c.fillRect(x,275,9,150);c.fillRect(x-55,270,120,10);c.fillRect(x-40,250,90,13);}
 }else if(n==='Casino Night Zone'){
  c.fillStyle='rgba(37,27,70,.4)';for(let i=0;i<10;i++){const x=35+i*126;c.fillRect(x,230,82,150);c.strokeStyle=i%2?'#e77bc9':'#78e9f1';c.lineWidth=5;c.strokeRect(x+10,245,62,42);c.fillStyle='#fff2aa';c.fillRect(x+20,260,42,5);}
  c.fillStyle='#ef8bd4';for(let i=0;i<10;i++)c.fillRect(i*134,410+(i%3)*10,70,4);
 }else if(n==='Ice Cap Zone'||n==='Summit'){
  c.fillStyle='rgba(185,218,235,.42)';c.beginPath();c.moveTo(0,420);for(let i=0;i<=1280;i+=80)c.lineTo(i,230+Math.abs(Math.sin(i*.016))*155);c.lineTo(1280,520);c.lineTo(0,520);c.fill();
  c.fillStyle='rgba(224,247,250,.55)';for(let i=0;i<20;i++){const x=i*69;c.beginPath();c.moveTo(x,200+(i%3)*24);c.lineTo(x+25,115+(i%4)*20);c.lineTo(x+53,200+(i%3)*24);c.fill();}
 }else if(n==='Suzaku Castle'||n==='Hyrule Castle'||n==='Castle Siege'){
  c.fillStyle='rgba(48,38,55,.42)';c.fillRect(130,270,1020,190);c.fillRect(180,230,920,45);
  c.fillStyle='rgba(160,109,82,.4)';for(let i=0;i<18;i++){const x=160+i*56;c.fillRect(x,280,34,8);c.fillRect(x+6,318,22,68);}
  c.fillStyle='rgba(220,193,139,.6)';c.fillRect(330,300,620,8);c.fillRect(430,355,420,8);
 }else if(n==='Pac-Maze'||n==='Pac-Land'||n==='Tetris'||n==='Flatzone C'){
  c.strokeStyle='rgba(246,225,142,.42)';c.lineWidth=5;for(let x=120;x<1180;x+=90){c.beginPath();c.moveTo(x,150);c.lineTo(x,410);c.stroke();}for(let y=180;y<430;y+=70){c.beginPath();c.moveTo(100,y);c.lineTo(1180,y);c.stroke();}
  c.fillStyle='rgba(255,229,119,.5)';for(let i=0;i<50;i++){const x=125+(i*83)%1020,y=180+(i*31)%240;c.fillRect(x,y,4,4);}
  if(n==='Tetris'){for(let i=0;i<7;i++){const x=170+i*135;c.fillStyle=['#4eb2e5','#e5c75a','#cf6d83','#78bb7d'][i%4];c.fillRect(x,330-(i%3)*28,40,40);c.fillRect(x+40,330-(i%3)*28,40,40);}}
 }else if(n==='Kongo Jungle'||n==='Jungle Japes'||n==='Dinosaur Land'){
  c.fillStyle='rgba(19,59,40,.38)';for(const x of [100,390,740,1080]){c.fillRect(x,180,20,300);c.fillRect(x-65,225,140,18);c.fillRect(x-38,188,90,18);}
  c.strokeStyle='rgba(155,206,122,.48)';c.lineWidth=4;for(let i=0;i<8;i++){const x=80+i*155;c.beginPath();c.moveTo(x,160);c.quadraticCurveTo(x+60,250+(i%3)*30,x+105,360);c.stroke();}
 }else if(n==='Dream Land'||n==='Fountain of Dreams'){
  c.fillStyle='rgba(227,237,249,.45)';for(let i=0;i<13;i++){const x=i*110-35,y=370+(i%3)*28;c.beginPath();c.arc(x+40,y,54,Math.PI,Math.PI*2);c.fill();}
  c.fillStyle='rgba(124,194,141,.4)';c.fillRect(0,430,1280,50);
  if(n==='Fountain of Dreams'){c.strokeStyle='rgba(165,235,250,.56)';c.lineWidth=10;for(const x of [450,640,830]){c.beginPath();c.moveTo(x,420);c.quadraticCurveTo(x-50,285,x,210);c.stroke();}}
 }else if(n==='Saffron City'||n==='Onett'||n==='Shinjuku Station'||n==='Robot City Arena'){
  c.fillStyle='rgba(33,44,65,.5)';for(let i=0;i<11;i++){const x=i*119-10,h=100+(i%4)*48;c.fillRect(x,450-h,95,h);c.fillStyle='rgba(242,211,123,.65)';for(let y=325-h;y<435-h;y+=28)c.fillRect(x+14,y,9,11);c.fillStyle='rgba(33,44,65,.5)';}
  c.fillStyle='rgba(125,210,220,.4)';c.fillRect(0,458,1280,5);
 }else if(n==='Great Fox'||n==='Outer Space'||n==='Light Plane'){
  c.fillStyle='rgba(129,169,200,.28)';c.beginPath();c.moveTo(170,410);c.lineTo(330,300);c.lineTo(980,300);c.lineTo(1140,410);c.lineTo(1000,430);c.lineTo(280,430);c.closePath();c.fill();
  c.fillStyle='rgba(210,239,247,.48)';c.fillRect(360,315,560,8);c.fillRect(450,335,380,7);
  c.fillStyle='rgba(115,210,233,.5)';for(let i=0;i<8;i++)c.fillRect(340+i*82,375,26,4);
 }else if(n==='Big Blue'||n==='Excitebike Course'){
  c.fillStyle='rgba(24,36,59,.48)';c.fillRect(0,375,1280,95);c.fillStyle='rgba(115,177,211,.5)';c.fillRect(0,378,1280,8);
  c.strokeStyle='rgba(231,235,241,.55)';c.lineWidth=4;c.setLineDash([26,28]);c.beginPath();c.moveTo(0,420);c.lineTo(1280,420);c.stroke();c.setLineDash([]);
  c.fillStyle='rgba(233,118,92,.4)';for(let i=0;i<16;i++)c.fillRect(i*86,440,42,5);
 }else if(n==="Yoshi's Story"){
  c.fillStyle='rgba(173,214,142,.42)';for(let i=0;i<8;i++){const x=i*170;c.beginPath();c.ellipse(x+90,415,105,58,0,0,Math.PI*2);c.fill();}
  c.fillStyle='rgba(253,236,171,.4)';for(let i=0;i<18;i++){const x=i*71;c.fillRect(x,350+(i%3)*24,24,4);}
 }else if(n==='WarioWare, Inc.'||n==='Gamer'){
  c.fillStyle='rgba(39,36,59,.45)';c.fillRect(100,205,1080,240);for(let i=0;i<7;i++){const x=180+i*150;c.fillStyle='rgba(236,128,177,.4)';c.fillRect(x,240,90,90);c.fillStyle='rgba(255,235,180,.6)';c.fillRect(x+16,260,58,9);}
 }else if(n==='The Beginning'||n==='Time Chamber'){
  c.fillStyle='rgba(10,17,42,.45)';for(let i=0;i<7;i++){const x=90+i*180,y=205+(i%3)*35,r=42+(i%2)*18;c.strokeStyle=i%2?'rgba(173,204,255,.5)':'rgba(224,185,255,.5)';c.lineWidth=5;c.beginPath();c.ellipse(x,y,r,r*1.3,0,t*.18+i,t*.18+i+Math.PI*1.7);c.stroke();c.fillStyle='rgba(171,191,238,.18)';c.fillRect(x-r*.7,y+r, r*1.4,80);}
  c.fillStyle='rgba(220,232,255,.4)';for(let i=0;i<24;i++){const x=(i*137)%1280,y=(i*71)%430;c.fillRect(x,y,2+(i%3),2+(i%3));}
 }else if(n==='Meta Crystal'||n==='Cress'){
  c.fillStyle='rgba(48,55,94,.42)';for(let i=0;i<17;i++){const x=i*79-20,h=65+(i*37)%155,w=22+(i*13)%26;c.beginPath();c.moveTo(x,445);c.lineTo(x+w*.3,445-h);c.lineTo(x+w*.55,445-h*.72);c.lineTo(x+w,445);c.closePath();c.fill();}
  c.strokeStyle='rgba(198,225,255,.5)';c.lineWidth=3;for(let i=0;i<9;i++){const x=100+i*135;c.beginPath();c.moveTo(x,310);c.lineTo(x+18,230+(i%3)*24);c.lineTo(x+38,310);c.stroke();}
 }else if(n==="Devil's Machine"||n==='Second Sector'){
  c.fillStyle='rgba(25,35,54,.62)';for(let i=0;i<8;i++){const x=i*165+15;c.fillRect(x,185,105,275);c.fillRect(x+14,160,77,25);c.fillRect(x+26,210,53,130);c.strokeStyle='rgba(122,183,206,.35)';c.lineWidth=4;c.strokeRect(x+26,210,53,130);}
  c.strokeStyle='rgba(234,150,99,.55)';c.lineWidth=6;for(let i=0;i<5;i++){const x=140+i*250;c.beginPath();c.arc(x,360,36,0,Math.PI*2);c.stroke();for(let k=0;k<8;k++){const a=k*Math.PI/4;c.beginPath();c.moveTo(x+Math.cos(a)*35,360+Math.sin(a)*35);c.lineTo(x+Math.cos(a)*48,360+Math.sin(a)*48);c.stroke();}}
 }else if(n==='Silence'){
  c.fillStyle='rgba(221,239,249,.48)';c.beginPath();c.moveTo(0,445);for(let x=0;x<=1280;x+=64)c.lineTo(x,280+Math.sin(x*.014)*48+Math.cos(x*.027)*22);c.lineTo(1280,520);c.lineTo(0,520);c.fill();
  c.fillStyle='rgba(244,251,255,.56)';for(let i=0;i<15;i++){const x=i*92-15,h=65+(i*29)%135;c.beginPath();c.moveTo(x,380);c.lineTo(x+24,380-h);c.lineTo(x+51,380);c.closePath();c.fill();}
  c.strokeStyle='rgba(174,226,246,.48)';c.lineWidth=3;for(let i=0;i<18;i++){const x=i*77;c.beginPath();c.moveTo(x,435+(i%4)*12);c.lineTo(x+34,430+(i%4)*12);c.stroke();}
 }else if(n==="Dragon's Gate"){
  c.fillStyle='rgba(45,45,61,.52)';for(const x of [170,930]){c.fillRect(x,180,28,280);c.fillRect(x-38,180,105,15);c.fillRect(x-25,160,80,12);c.fillRect(x-46,195,120,9);}
  c.fillStyle='rgba(201,80,70,.55)';c.fillRect(115,170,1050,12);c.fillStyle='rgba(234,205,136,.55)';
  for(let i=0;i<7;i++){const x=230+i*125;c.fillRect(x,245+(i%2)*35,6,112);c.beginPath();c.moveTo(x-7,245+(i%2)*35);c.lineTo(x+12,220+(i%2)*35);c.lineTo(x+31,245+(i%2)*35);c.fill();}
  c.strokeStyle='rgba(220,188,125,.5)';c.lineWidth=8;c.beginPath();c.moveTo(190,300);c.bezierCurveTo(360,210,440,430,640,330);c.bezierCurveTo(810,240,930,410,1090,290);c.stroke();
 }else if(n==='Wii Fit Studio'){
  c.fillStyle='rgba(231,242,245,.34)';for(let i=0;i<9;i++){const x=80+i*145;c.fillRect(x,145,112,250);c.strokeStyle='rgba(244,251,255,.45)';c.lineWidth=5;c.strokeRect(x,145,112,250);}
  c.fillStyle='rgba(45,82,101,.28)';c.fillRect(0,410,1280,70);
  c.strokeStyle='rgba(225,246,248,.36)';c.lineWidth=2;for(let x=140;x<1180;x+=130){c.beginPath();c.moveTo(x,410);c.lineTo(x+70,480);c.stroke();}
  c.fillStyle='rgba(245,247,240,.55)';c.fillRect(520,430,240,18);c.fillStyle='rgba(83,180,192,.5)';c.fillRect(530,435,220,4);
 }else if(n==='Path to Glory'||n==='Tenkaichi Budokai'||n==="Whomp's Fortress"){
  c.fillStyle='rgba(42,48,58,.55)';for(let i=0;i<12;i++){const x=i*112+12,h=115+(i%3)*40;c.fillRect(x,440-h,70,h);c.fillRect(x-8,440-h-12,86,12);c.fillRect(x+23,440-h-45,24,33);}
  c.strokeStyle='rgba(235,205,151,.42)';c.lineWidth=4;for(const x of [250,640,1030]){c.beginPath();c.moveTo(x,165);c.lineTo(x,440);c.stroke();c.fillStyle='rgba(180,59,70,.6)';c.fillRect(x+4,190,54,82);}
  c.fillStyle='rgba(224,204,166,.45)';c.fillRect(250,440,780,8);
 }else if(n==='Cross Road'){
  c.fillStyle='rgba(23,34,49,.55)';c.fillRect(0,320,1280,170);c.fillStyle='rgba(221,216,190,.55)';
  for(let x=0;x<1280;x+=95){c.fillRect(x+8,398,48,5);c.fillRect(x+8,428,48,5);}
  c.fillStyle='rgba(99,196,208,.55)';for(const x of [155,1075]){c.fillRect(x,150,9,170);c.fillRect(x-15,190,40,13);c.fillStyle='#d75a53';c.beginPath();c.arc(x+5,196,5,0,Math.PI*2);c.fill();c.fillStyle='rgba(99,196,208,.55)';}
  c.strokeStyle='rgba(242,221,154,.5)';c.lineWidth=3;c.setLineDash([18,18]);c.beginPath();c.moveTo(0,410);c.lineTo(1280,410);c.stroke();c.setLineDash([]);
 }else if(n==='Q*bert'){
  for(let row=0;row<7;row++)for(let col=0;col<=row;col++){const x=640+(col-row/2)*67,y=180+row*34;c.fillStyle=(row+col)%3===0?'rgba(224,165,89,.65)':(row+col)%3===1?'rgba(102,159,191,.6)':'rgba(176,121,177,.55)';c.beginPath();c.moveTo(x,y);c.lineTo(x+31,y+16);c.lineTo(x,y+32);c.lineTo(x-31,y+16);c.closePath();c.fill();c.strokeStyle='rgba(255,255,255,.22)';c.stroke();}
 }else if(n==='Snake'){
  c.fillStyle='rgba(41,57,63,.55)';for(let i=0;i<7;i++){const x=i*185+10;c.fillRect(x,190,145,210);c.fillStyle='rgba(106,139,132,.5)';c.fillRect(x+15,210,115,9);c.fillRect(x+15,360,115,8);c.fillStyle='rgba(41,57,63,.55)';}
  c.strokeStyle='rgba(165,198,175,.5)';c.lineWidth=5;for(const x of [120,480,840,1200]){c.beginPath();c.moveTo(x,145);c.lineTo(x+80,190);c.lineTo(x+80,405);c.stroke();}
  c.fillStyle='rgba(207,222,190,.42)';c.beginPath();c.arc(640,280,65,0,Math.PI*2);c.stroke();c.fillRect(635,210,10,140);
 }else if(n==='Block World'||n==='Tetris'){
  const palette=['rgba(69,155,203,.55)','rgba(220,183,83,.55)','rgba(192,91,112,.55)','rgba(103,170,113,.55)'];
  for(let i=0;i<12;i++){const x=i*110,y=300-(i%4)*35,w=70+(i%3)*12,h=70+(i%4)*18;c.fillStyle=palette[i%4];c.fillRect(x,y,w,h);c.fillStyle='rgba(255,255,255,.18)';c.fillRect(x+4,y+4,w-8,5);c.fillStyle='rgba(20,30,48,.3)';c.fillRect(x+w-7,y+5,7,h-5);}
 }else if(n==='Discord'){
  for(let i=0;i<32;i++){const x=(i*149)%1280,y=130+(i*61)%330,w=22+(i%4)*13,h=14+(i%5)*12;c.fillStyle=i%2?'rgba(198,83,188,.45)':'rgba(89,147,222,.44)';c.fillRect(x,y,w,h);c.fillStyle='rgba(255,255,255,.2)';c.fillRect(x,y,w,2);}
  c.strokeStyle='rgba(215,157,255,.5)';c.lineWidth=4;for(let i=0;i<8;i++){const x=80+i*160;c.beginPath();c.moveTo(x,160);c.lineTo(x+45,255);c.lineTo(x-20,350);c.stroke();}
 }else if(n==='Sewers'){
  c.fillStyle='rgba(33,51,61,.55)';for(let i=0;i<6;i++){const x=i*220-20;c.fillRect(x,180,150,280);c.strokeStyle='rgba(136,170,171,.45)';c.lineWidth=14;c.beginPath();c.arc(x+150,320,62,Math.PI*.5,Math.PI*1.5);c.stroke();}
  c.fillStyle='rgba(71,164,160,.4)';c.fillRect(0,430,1280,55);c.strokeStyle='rgba(170,235,223,.45)';c.lineWidth=3;for(let i=0;i<19;i++){const x=i*70;c.beginPath();c.moveTo(x,440+(i%3)*13);c.lineTo(x+33,437+(i%3)*13);c.stroke();}
 }else if(n==='Subcon'){
  c.fillStyle='rgba(30,40,78,.38)';c.beginPath();c.arc(1010,150,78,0,Math.PI*2);c.fill();c.fillStyle='rgba(246,228,191,.6)';c.beginPath();c.arc(985,130,63,0,Math.PI*2);c.fill();c.fillStyle='rgba(30,40,78,.38)';c.beginPath();c.arc(1013,111,64,0,Math.PI*2);c.fill();
  c.fillStyle='rgba(205,202,238,.42)';for(let i=0;i<12;i++){const x=i*112,y=355+(i%3)*23;c.beginPath();c.ellipse(x+45,y,56,19,0,0,Math.PI*2);c.fill();}
  c.fillStyle='rgba(123,171,159,.4)';for(let i=0;i<20;i++){const x=(i*83)%1280,y=220+(i*57)%190;c.fillRect(x,y,4,4);}
 }else if(n==="Luigi's Mansion"){
  c.fillStyle='rgba(25,31,48,.65)';c.fillRect(225,180,830,285);c.fillRect(175,210,930,24);
  c.fillStyle='rgba(100,138,124,.48)';for(let row=0;row<2;row++)for(let col=0;col<7;col++){const x=270+col*115,y=235+row*100;c.fillRect(x,y,62,58);c.strokeStyle='rgba(202,222,190,.38)';c.strokeRect(x,y,62,58);}
  c.fillStyle='rgba(122,211,168,.52)';for(const x of [320,640,960]){c.beginPath();c.arc(x,410,9,0,Math.PI*2);c.fill();c.fillRect(x-2,419,4,30);}
 }else if(n==='Flower Garden'){
  c.strokeStyle='rgba(108,166,92,.55)';c.lineWidth=5;for(let i=0;i<17;i++){const x=i*78+16,h=75+(i*29)%115;c.beginPath();c.moveTo(x,465);c.quadraticCurveTo(x-12,370,x+8,465-h);c.stroke();c.fillStyle=i%2?'rgba(241,181,108,.62)':'rgba(220,126,174,.62)';for(let k=0;k<6;k++){const a=k*Math.PI/3;c.beginPath();c.ellipse(x+8+Math.cos(a)*9,465-h+Math.sin(a)*9,6,4,a,0,Math.PI*2);c.fill();}c.fillStyle='rgba(246,219,112,.8)';c.beginPath();c.arc(x+8,465-h,4,0,Math.PI*2);c.fill();}
 }else if(n==='Super Happy Tree'){
  c.fillStyle='rgba(99,74,48,.6)';c.fillRect(565,230,150,270);c.fillRect(540,285,200,85);
  c.fillStyle='rgba(99,158,91,.56)';for(const [x,y,r] of [[450,220,115],[600,155,145],[765,205,132],[520,310,105],[700,300,112]]){c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill();}
  c.strokeStyle='rgba(207,224,146,.45)';c.lineWidth=6;for(let i=0;i<11;i++){const x=480+i*31;c.beginPath();c.moveTo(x,300);c.quadraticCurveTo(x-35,365,x+20,445);c.stroke();}
 }else{
  const id=Number((stage?.id||'').split('-').pop())||0;
  c.fillStyle='rgba(255,255,255,.22)';for(let i=0;i<18;i++){const x=(i*89+id*13)%1280,y=350+(i%4)*22;c.fillRect(x,y,18+(i%3)*7,2);}
 }
 c.restore();
}

function accentOf(stage){return stage?.accent?.[0]||'#9de1f0';}
function platformPalette(stage){
 const kind=sceneKind(stage),accent=stage?.accent||['#d5e6c8','#7ea9bd'];
 const tables={nature:['#648d4f','#a8d67a','#5b5037','#2b3b32'],castle:['#69778f','#d5d9e0','#44536a','#252e40'],city:['#657d8c','#d0e4e8','#43566b','#263748'],space:['#5d709b','#c3d9ed','#334668','#202c48'],water:['#5e9cad','#c4eff2','#386b83','#244657'],forge:['#8b5343','#e9a36a','#4b2d35','#2b1f2a'],dream:['#7869a8','#d5c6ef','#4d4276','#2c2648'],sky:['#5e8ca9','#d5eff1','#3d627a','#263f54']};
 const base=tables[kind]||tables.sky;
 return [accent[0]||base[0],accent[1]||base[1],base[2],base[3]];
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
   if(f.specialTimer>0&&f.specialMoveName){c.save();c.globalAlpha=Math.min(1,f.specialTimer/.12);c.textAlign='center';c.font='900 12px sans-serif';c.lineWidth=3;c.strokeStyle='#10182a';c.strokeText(f.specialMoveName,f.x,f.y-f.h-13,170);c.fillStyle='#fff';c.fillText(f.specialMoveName,f.x,f.y-f.h-13,170);c.restore();}
   if(f.finalSmashTimer>0&&f.finalSmashName){c.save();c.textAlign='center';c.font='900 17px sans-serif';c.lineWidth=4;c.strokeStyle='#111827';c.strokeText(f.finalSmashName,f.x,f.y-f.h-29,220);c.fillStyle='#ffe49b';c.fillText(f.finalSmashName,f.x,f.y-f.h-29,220);c.restore();}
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
  // Theme-specific platform materials: each arena's floor now reads as part of its world.
  const pid=stageSeed(stage);
  if(kind==='nature'){
   c.fillStyle='#c6ec85';for(let x=p.x+12;x<p.x+p.w-12;x+=31){c.fillRect(x,p.y-3,2,4);c.fillRect(x+4,p.y-1,2,3);}
   c.fillStyle='rgba(33,72,43,.32)';for(let x=p.x+8;x<p.x+p.w-12;x+=42){c.fillRect(x,p.y+Math.max(7,p.h*.44),2,p.h*.32);c.fillRect(x+3,p.y+Math.max(8,p.h*.72),8,2);}
   c.fillStyle='#8dbd62';for(let x=p.x+12;x<p.x+p.w-12;x+=63){c.fillRect(x,p.y+p.h+7,2,5);c.fillRect(x+3,p.y+p.h+8,3,3);}
  }else if(kind==='castle'){
   c.fillStyle='rgba(225,233,242,.24)';for(let x=p.x+9;x<p.x+p.w-8;x+=34){c.fillRect(x,p.y+Math.max(7,p.h*.48),29,1);c.fillRect(x+14,p.y+Math.max(8,p.h*.48),1,Math.max(3,p.h*.38));}
   c.fillStyle='rgba(30,39,57,.3)';for(let x=p.x+17;x<p.x+p.w-14;x+=54){c.fillRect(x,p.y+Math.max(6,p.h*.42),3,Math.max(4,p.h*.45));c.fillRect(x+7,p.y+Math.max(6,p.h*.42),3,Math.max(4,p.h*.45));}
   c.fillStyle='#c4d0dc';for(let x=p.x+12;x<p.x+p.w-16;x+=47)c.fillRect(x,p.y-2,13,2);
  }else if(kind==='city'){
   c.fillStyle='#8de3ea';for(let x=p.x+18;x<p.x+p.w-12;x+=38){c.fillRect(x,p.y+4,7,2);c.fillRect(x+2,p.y+7,3,Math.max(2,p.h*.38));}
   c.fillStyle='rgba(12,25,43,.46)';for(let x=p.x+10;x<p.x+p.w-16;x+=62){c.fillRect(x,p.y+Math.max(8,p.h*.48),38,Math.max(3,p.h*.28));}
   c.fillStyle='#f4c86b';for(let x=p.x+15;x<p.x+p.w-12;x+=76)c.fillRect(x,p.y+Math.max(8,p.h*.5),2,2);
  }else if(kind==='space'){
   c.fillStyle='#b9e8f3';for(let x=p.x+16;x<p.x+p.w-12;x+=48)c.fillRect(x,p.y+3,3,2);
   c.strokeStyle='rgba(177,229,248,.42)';c.lineWidth=1;for(let x=p.x+12;x<p.x+p.w-12;x+=32){c.strokeRect(x,p.y+Math.max(6,p.h*.42),25,Math.max(4,p.h*.45));}
   c.fillStyle=accentOf(stage);for(let x=p.x+23;x<p.x+p.w-20;x+=96)c.fillRect(x,p.y+p.h+2,18,2);
  }else if(kind==='forge'){
   c.fillStyle='rgba(255,120,61,.48)';for(let x=p.x+14;x<p.x+p.w-12;x+=51){const off=(pid*7+x)%19;c.fillRect(x,p.y+Math.max(6,p.h*.42),Math.max(12,27-off),2);c.fillRect(x+10,p.y+Math.max(8,p.h*.72),3,Math.max(2,p.h*.2));}
   c.fillStyle='rgba(255,194,108,.72)';for(let x=p.x+25;x<p.x+p.w-16;x+=83)c.fillRect(x,p.y+2,17,1);
   c.fillStyle='rgba(32,24,34,.42)';for(let x=p.x+8;x<p.x+p.w-8;x+=58)c.fillRect(x,p.y+p.h+4,29,5);
  }else if(kind==='water'){
   c.fillStyle='rgba(205,247,251,.72)';for(let x=p.x+8;x<p.x+p.w-15;x+=45){const wave=Math.sin((elapsed*2+x+pid)*.025)*1.4;c.fillRect(x,p.y+1+wave,24,1);c.fillRect(x+7,p.y+3+wave,13,1);}
   c.fillStyle='rgba(31,94,124,.3)';for(let x=p.x+17;x<p.x+p.w-12;x+=57)c.fillRect(x,p.y+Math.max(7,p.h*.5),22,2);
   c.fillStyle='rgba(173,229,235,.4)';for(let x=p.x+22;x<p.x+p.w-15;x+=91)c.fillRect(x,p.y+p.h+6,29,2);
  }else if(kind==='dream'){
   c.fillStyle='rgba(237,222,255,.35)';for(let x=p.x+17;x<p.x+p.w-16;x+=42){c.fillRect(x,p.y+Math.max(7,p.h*.48),13,1);c.fillRect(x+6,p.y+Math.max(9,p.h*.7),1,Math.max(2,p.h*.2));}
   c.fillStyle='#f5d78a';for(let x=p.x+20;x<p.x+p.w-16;x+=74){c.fillRect(x,p.y+2,3,3);c.fillRect(x+3,p.y+4,3,1);}
  }else{
   c.fillStyle='rgba(238,249,255,.46)';for(let x=p.x+16;x<p.x+p.w-12;x+=58){c.fillRect(x,p.y+1,24,1);c.fillRect(x+5,p.y+4,14,1);}
   c.fillStyle='rgba(58,107,141,.3)';for(let x=p.x+11;x<p.x+p.w-14;x+=66)c.fillRect(x,p.y+Math.max(8,p.h*.48),2,Math.max(2,p.h*.24));
  }
  c.restore();
 }
 drawShot(c,p){
  c.save();
  const kind=p.fxKind||p.kind;
  const dir=p.vx<0?-1:1;
  c.translate(p.x,p.y);c.scale(dir,1);
  c.fillStyle=p.color||'#fff';c.shadowColor=p.color||'#fff';c.shadowBlur=18;
  const orb=(r,core,halo)=>{const g=c.createRadialGradient(-r*.3,-r*.35,1,0,0,r);g.addColorStop(0,'#fff');g.addColorStop(.34,core);g.addColorStop(1,halo);c.fillStyle=g;c.beginPath();c.arc(0,0,r,0,Math.PI*2);c.fill();};
  if(kind==='final-smash'){
   const r=(p.r||48)*(1+Math.sin((p.life||0)*18)*.07),style=p.effect||'limit-break';
   c.globalAlpha=.2;c.fillStyle=p.color||'#fff';c.beginPath();c.arc(0,0,r*1.7,0,Math.PI*2);c.fill();c.globalAlpha=1;
   c.lineCap='round';c.lineJoin='round';
   if(style==='sky-break'||style==='lightning-combo'){
    c.strokeStyle=style==='sky-break'?'#b9f2ff':'#fff18a';c.lineWidth=5;
    for(let i=0;i<3;i++){const a=-.85+i*.85;c.beginPath();c.arc(-r*.2,0,r*(.9+i*.13),a,a+1.9);c.stroke();}
    if(style==='lightning-combo'){c.strokeStyle='#fff';c.lineWidth=2;for(let i=0;i<7;i++){const x=-r+i*r*.3;c.beginPath();c.moveTo(x,-r*.7);c.lineTo(x+r*.18,-r*.12);c.lineTo(x-r*.05,r*.45);c.stroke();}}
   }else if(style==='star-cannon'||style==='hyper-barrage'){
    c.fillStyle=p.color||'#fff';c.globalAlpha=.35;c.fillRect(-r*2,-r*.55,r*2,r*1.1);c.globalAlpha=1;
    c.fillStyle='#fff';c.fillRect(-r*1.8,-r*.16,r*1.8,r*.32);
    for(let i=0;i<(style==='hyper-barrage'?9:5);i++){const y=(i-(style==='hyper-barrage'?4:2))*r*.19;c.fillStyle=i%2?'#fff':'#b9edff';c.fillRect(-r*(.55+(i%3)*.24),y, r*.5,2);}
   }else if(style==='titan-crash'||style==='primal-roar'){
    c.fillStyle=p.color||'#fff';for(let i=0;i<9;i++){const a=i*Math.PI*2/9,inner=r*.45,outer=r*(1.05+(i%3)*.22);c.beginPath();c.moveTo(Math.cos(a)*inner,Math.sin(a)*inner);c.lineTo(Math.cos(a+.16)*outer,Math.sin(a+.16)*outer);c.lineTo(Math.cos(a+.34)*inner,Math.sin(a+.34)*inner);c.closePath();c.fill();}
    c.strokeStyle='#fff';c.lineWidth=2;c.beginPath();c.arc(0,0,r*.72,-.5,2.6);c.stroke();
   }else if(style==='cross-slash'){
    c.strokeStyle='#fff';c.lineWidth=6;c.beginPath();c.moveTo(-r*1.25,-r*.9);c.lineTo(r*1.15,r*.85);c.moveTo(-r*1.25,r*.9);c.lineTo(r*1.15,-r*.85);c.stroke();
    c.strokeStyle=p.color||'#fff';c.lineWidth=3;c.beginPath();c.arc(0,0,r*.92,0,Math.PI*2);c.stroke();
   }else if(style==='overdrive'){
    c.strokeStyle=p.color||'#fff';c.lineWidth=4;for(let i=0;i<3;i++){c.beginPath();c.arc(0,0,r*(.58+i*.25),(p.life||0)*4+i,(p.life||0)*4+i+4.4);c.stroke();}
    c.fillStyle='#fff';for(let i=0;i<8;i++){const a=i*Math.PI/4;c.fillRect(Math.cos(a)*r*.9-3,Math.sin(a)*r*.9-3,6,6);}
   }else if(style==='phantom-parade'){
    c.globalAlpha=.35;for(let i=0;i<4;i++){c.strokeStyle=i%2?'#fff':p.color||'#fff';c.lineWidth=3;c.beginPath();c.ellipse(-r*.35-i*r*.13,0,r*(.75+i*.12),r*(1.05+i*.12),0,-1.2,1.2);c.stroke();}c.globalAlpha=1;
   }else if(style==='radiant-judgment'){
    c.strokeStyle='#fff3bd';c.lineWidth=4;c.beginPath();c.arc(0,0,r*.95,Math.PI,Math.PI*2);c.stroke();c.strokeStyle=p.color||'#fff';c.lineWidth=3;c.beginPath();c.ellipse(0,r*.2,r*1.1,r*.48,0,0,Math.PI*2);c.stroke();
    for(let i=0;i<12;i++){const a=i*Math.PI/6;c.beginPath();c.moveTo(Math.cos(a)*r*.55,Math.sin(a)*r*.55);c.lineTo(Math.cos(a)*r*1.2,Math.sin(a)*r*1.2);c.stroke();}
   }else if(style==='dragon-fist'){
    c.strokeStyle='#ffe7a2';c.lineWidth=5;c.beginPath();c.arc(-r*.25,0,r*.9,-1.5,1.2);c.stroke();
    c.fillStyle='#f5a34d';c.beginPath();c.moveTo(-r*.15,-r*.55);c.lineTo(r*1.45,-r*.2);c.lineTo(r*.7,r*.18);c.lineTo(r*1.2,r*.72);c.lineTo(-r*.18,r*.4);c.closePath();c.fill();
    c.strokeStyle='#fff4ce';c.lineWidth=3;c.beginPath();c.arc(0,0,r*1.22,-.8,1.15);c.stroke();
   }else if(style==='final-explosion'){
    c.strokeStyle='#f5bb7a';c.lineWidth=5;for(let i=0;i<16;i++){const a=i*Math.PI/8;c.beginPath();c.moveTo(Math.cos(a)*r*.28,Math.sin(a)*r*.28);c.lineTo(Math.cos(a)*r*(1.1+(i%3)*.18),Math.sin(a)*r*(1.1+(i%3)*.18));c.stroke();}
    c.strokeStyle='#fff';c.lineWidth=3;c.beginPath();c.arc(0,0,r*.7,0,Math.PI*2);c.stroke();
   }else if(style==='super-sonic-rush'){
    c.strokeStyle='#8deaff';c.lineWidth=4;for(let i=0;i<7;i++){const y=(i-3)*r*.22;c.beginPath();c.moveTo(-r*2,y);c.lineTo(r*.85,y-r*.12);c.stroke();}
    c.strokeStyle='#fff';c.lineWidth=3;c.beginPath();c.arc(0,0,r*.88,0,Math.PI*2);c.stroke();
    c.strokeStyle='#f6d87d';c.lineWidth=2;c.beginPath();c.arc(0,0,r*1.2,-1.4,1.2);c.stroke();
   }else if(style==='psystrike'){
    c.strokeStyle='#d8b7ff';c.lineWidth=4;c.beginPath();c.ellipse(0,0,r*1.25,r*.42,0,0,Math.PI*2);c.stroke();
    c.beginPath();c.moveTo(-r*1.1,0);c.lineTo(r*1.1,0);c.moveTo(0,-r*1.15);c.lineTo(0,r*1.15);c.stroke();
    c.strokeStyle='#fff';c.lineWidth=2;c.beginPath();c.arc(0,0,r*.72,-1.2,2.2);c.stroke();
   }else if(style==='geno-flash-cannon'){
    c.fillStyle='#c39b67';c.fillRect(-r*1.7,-r*.34,r*1.8,r*.68);
    c.fillStyle='#f7e2a4';c.fillRect(-r*1.3,-r*.18,r*1.2,r*.36);
    c.fillStyle='#486da8';c.fillRect(-r*.3,-r*.56,r*.48,r*1.12);
    c.strokeStyle='#fff1ae';c.lineWidth=4;c.beginPath();c.arc(r*.18,0,r*.64,-1.2,1.2);c.stroke();
   }else if(style==='final-judgment'){
    c.strokeStyle='#e8f5ff';c.lineWidth=3;c.beginPath();c.arc(0,0,r*.9,-1.1,1.1);c.stroke();
    c.fillStyle='#f8f4e8';c.beginPath();c.arc(-r*.12,0,r*.5,0,Math.PI*2);c.fill();
    c.fillStyle='#182235';c.fillRect(-r*.34,-r*.1,r*.13,r*.1);c.fillRect(r*.05,-r*.1,r*.13,r*.1);
    c.strokeStyle='#a7e5ff';c.lineWidth=3;for(let i=0;i<5;i++){c.beginPath();c.moveTo(r*.55,-r*.5+i*r*.22);c.lineTo(r*1.45,-r*.5+i*r*.22);c.stroke();}
   }else if(style==='pow-block'){
    c.fillStyle='#d94a46';c.fillRect(-r*.72,-r*.72,r*1.44,r*1.44);c.strokeStyle='#fff2cb';c.lineWidth=5;c.strokeRect(-r*.72,-r*.72,r*1.44,r*1.44);
    c.fillStyle='#fff';c.font='900 '+Math.round(r*.72)+'px Impact';c.textAlign='center';c.textBaseline='middle';c.fillText('POW',0,0);
    c.strokeStyle='#f4d37a';c.lineWidth=3;for(let i=0;i<8;i++){const a=i*Math.PI/4;c.beginPath();c.moveTo(Math.cos(a)*r*.9,Math.sin(a)*r*.9);c.lineTo(Math.cos(a)*r*1.45,Math.sin(a)*r*1.45);c.stroke();}
   }else if(style==='super-dragon'){
    c.strokeStyle='#ffb16d';c.lineWidth=5;c.beginPath();c.moveTo(-r*1.2,r*.3);c.quadraticCurveTo(-r*.2,-r*1.35,r*1.2,-r*.2);c.quadraticCurveTo(r*.45,r*.25,r*1.35,r*.8);c.stroke();
    c.fillStyle='#f4a55a';c.beginPath();c.moveTo(-r*.65,-r*.25);c.lineTo(-r*1.45,-r*1.15);c.lineTo(-r*.15,-r*.72);c.closePath();c.fill();
    c.strokeStyle='#fff3c8';c.lineWidth=2;c.beginPath();c.arc(0,0,r*.85,-1.1,1.4);c.stroke();
   }else if(style==='galaxia-darkness'){
    c.strokeStyle='#c8afff';c.lineWidth=8;c.beginPath();c.arc(0,0,r*.95,-1.35,1.25);c.stroke();
    c.strokeStyle='#fff';c.lineWidth=2;c.beginPath();c.arc(0,0,r*1.28,-1.1,1.05);c.stroke();
    c.fillStyle='#372b5a';c.beginPath();c.arc(0,0,r*.4,0,Math.PI*2);c.fill();
   }else if(style==='giga-mac'){
    c.fillStyle='#d85a51';c.beginPath();c.roundRect(-r*.42,-r*.78,r*.9,r*1.25,r*.22);c.fill();
    c.strokeStyle='#f4d18a';c.lineWidth=5;c.beginPath();c.arc(r*.15,-r*.08,r*.68,-1.2,1.45);c.stroke();
    c.strokeStyle='#fff';c.lineWidth=3;c.beginPath();c.moveTo(-r*1.25,r*.72);c.lineTo(r*1.25,-r*.72);c.stroke();
   }else if(style==='maze-fever'){
    c.strokeStyle='#ffe66e';c.lineWidth=4;for(let i=-2;i<=2;i++){c.beginPath();c.moveTo(-r*1.2,i*r*.42);c.lineTo(r*1.2,i*r*.42);c.moveTo(i*r*.42,-r*1.2);c.lineTo(i*r*.42,r*1.2);c.stroke();}
    c.fillStyle='#ffe24a';c.beginPath();c.arc(0,0,r*.52,0,Math.PI*2);c.fill();
    c.fillStyle='#111827';c.beginPath();c.moveTo(0,0);c.lineTo(r*.58,-r*.25);c.arc(0,0,r*.58,-.4,.4);c.closePath();c.fill();
   }else if(style==='brave-tornado'){
    c.strokeStyle='#ffbd67';c.lineWidth=5;for(let i=0;i<5;i++){c.beginPath();c.ellipse(0,0,r*(.38+i*.18),r*(.6+i*.2),0,-1.5,1.5);c.stroke();}
    c.fillStyle='#ff8b4f';c.beginPath();c.moveTo(0,-r*1.2);c.lineTo(r*.7,r*.7);c.lineTo(-r*.7,r*.7);c.closePath();c.fill();
   }else if(style==='triforce-rush'){
    c.fillStyle='#f5d66e';for(const [x,y] of [[0,-r*.6],[-r*.52,r*.3],[r*.52,r*.3]]){c.beginPath();c.moveTo(x,y-r*.42);c.lineTo(x-r*.38,y+r*.3);c.lineTo(x+r*.38,y+r*.3);c.closePath();c.fill();}
    c.strokeStyle='#fff5c5';c.lineWidth=3;c.beginPath();c.moveTo(-r*1.25,r*.85);c.lineTo(0,-r*1.1);c.lineTo(r*1.25,r*.85);c.closePath();c.stroke();
   }else if(style==='zero-laser'){
    c.globalAlpha=.3;c.fillStyle='#f05a74';c.fillRect(-r*2,-r*.8,r*3.5,r*1.6);c.globalAlpha=1;
    c.fillStyle='#ff6680';c.fillRect(-r*2,-r*.25,r*3.3,r*.5);
    c.fillStyle='#fff';c.fillRect(-r*1.8,-2,r*3.0,4);
    c.strokeStyle='#ffd5de';c.lineWidth=3;c.beginPath();c.arc(0,0,r*.75,-1.3,1.3);c.stroke();
   }else if(style==='limit-break'){
    c.strokeStyle=p.color||'#fff';c.lineWidth=4;c.beginPath();c.arc(0,0,r*1.28,-.9,2.3);c.stroke();
    c.strokeStyle='#fff';c.lineWidth=2;for(let i=0;i<12;i++){const a=i*Math.PI/6+(p.life||0)*2;c.beginPath();c.moveTo(Math.cos(a)*r*.62,Math.sin(a)*r*.62);c.lineTo(Math.cos(a)*r*(1.15+(i%3)*.1),Math.sin(a)*r*(1.15+(i%3)*.1));c.stroke();}
   }else{
    c.strokeStyle=p.color||'#fff';c.lineWidth=4;c.beginPath();c.arc(0,0,r*1.28,-.9,2.3);c.stroke();
    c.strokeStyle='#fff';c.lineWidth=2;for(let i=0;i<12;i++){const a=i*Math.PI/6+(p.life||0)*2;c.beginPath();c.moveTo(Math.cos(a)*r*.62,Math.sin(a)*r*.62);c.lineTo(Math.cos(a)*r*(1.15+(i%3)*.1),Math.sin(a)*r*(1.15+(i%3)*.1));c.stroke();}
   }
   orb(Math.max(18,r*.48),style==='sky-break'?'#c6f5ff':style==='titan-crash'?'#ffd58a':style==='radiant-judgment'?'#fff0b8':'#f5e8ff',p.color||'#71cce8');
   if(p.effectFamily)drawSignatureMark(c,{effect:p.effectFamily,color:p.color||'#fff',r:r*.9});
  }else if(kind==='signature-beam'){
   const r=p.r||14;c.globalAlpha=.28;c.fillStyle=p.color||'#fff';c.fillRect(-105,-r*1.2,105,r*2.4);c.globalAlpha=.85;c.fillStyle=p.color||'#fff';c.fillRect(-90,-r*.38,90,r*.76);c.fillStyle='#fff';c.fillRect(-84,-2,84,4);orb(r,'#fff',p.color||'#6ecde8');
  }else if(kind==='signature-rush'){
   const r=p.r||17;c.globalAlpha=.4;c.strokeStyle=p.color||'#fff';c.lineWidth=5;for(let i=0;i<3;i++){c.beginPath();c.moveTo(-r*3,-r+i*r);c.lineTo(-r*.35,-r*.25+i*r*.48);c.stroke();}c.globalAlpha=1;orb(r*.75,'#fff',p.color||'#6ecde8');
  }else if(kind==='signature-trap'){
   const r=p.r||18;c.rotate((1.3-(p.life||0))*3);c.fillStyle=p.color||'#f3b76a';c.strokeStyle='#fff';c.lineWidth=2;c.beginPath();c.moveTo(0,-r);c.lineTo(r*.85,0);c.lineTo(0,r);c.lineTo(-r*.85,0);c.closePath();c.fill();c.stroke();c.fillStyle='#1a2638';c.fillRect(-3,-3,6,6);
  }else if(kind==='signature-guard'){
   const r=p.r||32;c.globalAlpha=.24;c.fillStyle=p.color||'#fff';c.beginPath();c.arc(0,0,r,0,Math.PI*2);c.fill();c.globalAlpha=1;c.strokeStyle=p.color||'#fff';c.lineWidth=3;c.beginPath();c.arc(0,0,r*.88,.2,Math.PI*1.8);c.stroke();c.beginPath();c.arc(0,0,r*.54,Math.PI,Math.PI*2);c.stroke();
  }else if(kind==='signature-area'){
   const r=p.r||26;c.globalAlpha=.22;c.fillStyle=p.color||'#fff';c.beginPath();c.arc(0,0,r,0,Math.PI*2);c.fill();c.globalAlpha=1;c.strokeStyle=p.color||'#fff';c.lineWidth=3;c.beginPath();c.arc(0,0,r*.9,0,Math.PI*2);c.stroke();for(let i=0;i<8;i++){const a=i*Math.PI/4;c.beginPath();c.moveTo(Math.cos(a)*r*.45,Math.sin(a)*r*.45);c.lineTo(Math.cos(a)*r*1.18,Math.sin(a)*r*1.18);c.stroke();}orb(r*.28,'#fff',p.color||'#6ecde8');
  }
  if(kind==='mewtwo-shadow-ball'){
   const r=p.r||18;orb(r,'#e3c1ff','#59339c');c.strokeStyle='#f3e6ff';c.lineWidth=2;c.beginPath();c.ellipse(0,0,r*1.45,r*.58,-.35,0,Math.PI*2);c.stroke();
   for(let i=0;i<5;i++){const a=(p.life||0)*3+i*Math.PI*2/5;c.fillStyle='#d6aaff';c.fillRect(Math.cos(a)*r*1.25-2,Math.sin(a)*r*.75-2,4,4);}
  }else if(kind==='mewtwo-confusion'||kind==='mewtwo-disable'){
   const r=p.r||36;c.strokeStyle=kind==='mewtwo-disable'?'#f5e7ff':'#b9a0f3';c.lineWidth=3;
   for(let i=0;i<3;i++){c.beginPath();c.ellipse(0,0,r*(.45+i*.25),r*(.2+i*.12),(p.life||0)*3+i,0,Math.PI*2);c.stroke();}
   c.fillStyle='#fff';c.beginPath();c.arc(0,0,5,0,Math.PI*2);c.fill();
  }else if(kind==='geno-beam'||kind==='geno-flash'){
   const r=p.r||16;c.fillStyle='rgba(255,220,120,.28)';c.fillRect(-r*5,-r*.75,r*5,r*1.5);
   c.fillStyle=kind==='geno-flash'?'#f8d66e':'#9bc7ff';c.fillRect(-r*4,-r*.3,r*4,r*.6);
   c.fillStyle='#fff';c.fillRect(-r*3.8,-2,r*3.8,4);
   if(kind==='geno-flash'){c.strokeStyle='#fff0ae';c.lineWidth=4;c.beginPath();c.arc(0,0,r*1.6,-1.2,1.2);c.stroke();}
   orb(r*.75,'#fff',p.color||'#7199d5');
  }else if(kind==='hero-arrow'){
   c.fillStyle='#d7e3e8';c.fillRect(-(p.r||11)*1.8,-2,(p.r||11)*3.6,4);
   c.fillStyle='#a9b7c2';c.beginPath();c.moveTo((p.r||11)*1.8,0);c.lineTo((p.r||11)*.9,-(p.r||11)*.55);c.lineTo((p.r||11)*.9,(p.r||11)*.55);c.closePath();c.fill();
   c.fillStyle='#f3d37c';c.fillRect(-(p.r||11)*1.4,-5,7,2);c.fillRect(-(p.r||11)*1.4,3,7,2);
  }else if(kind==='hero-boomerang'){
   const r=p.r||14;c.strokeStyle='#d9c18a';c.lineWidth=6;c.lineCap='round';c.beginPath();c.arc(0,0,r*1.2,-1.4,1.25);c.stroke();c.strokeStyle='#fff0bd';c.lineWidth=2;c.beginPath();c.arc(0,0,r*.9,-1.3,1.1);c.stroke();
  }else if(kind==='hero-bomb'||kind==='samus-bomb'){
   const r=p.r||15;c.fillStyle=kind==='samus-bomb'?'#e45b50':'#596f9b';c.beginPath();c.arc(0,0,r,0,Math.PI*2);c.fill();c.strokeStyle='#fff0c4';c.lineWidth=2;c.stroke();c.fillStyle='#f5d77b';c.fillRect(-3,-r-5,6,5);
  }else if(kind==='yoshi-egg'){
   c.save();c.rotate(-.24);c.fillStyle='#f1f2e8';c.strokeStyle='#b8d8c3';c.lineWidth=2;c.beginPath();c.ellipse(0,0,(p.r||15)*.78,p.r||15,0,0,Math.PI*2);c.fill();c.stroke();
   c.fillStyle='#e95762';for(let i=0;i<4;i++){const a=i*Math.PI/2;c.beginPath();c.ellipse(Math.cos(a)*5,Math.sin(a)*8,3,4,0,0,Math.PI*2);c.fill();}c.restore();
  }else if(kind==='samus-charge-shot'){
   const r=p.r||16;c.globalAlpha=.28;c.fillStyle='#65dcf5';c.beginPath();c.arc(0,0,r*1.8,0,Math.PI*2);c.fill();c.globalAlpha=1;
   orb(r,'#e9ffff','#2d9fc6');c.strokeStyle='#b8f7ff';c.lineWidth=3;c.beginPath();c.arc(0,0,r*1.35,(p.life||0)*4,2.5+(p.life||0)*4);c.stroke();
  }else if(kind==='samus-missile'){
   const r=p.r||13;c.fillStyle='#bdc7d4';c.beginPath();c.moveTo(-r*1.6,-r*.42);c.lineTo(r*.8,-r*.42);c.lineTo(r*1.35,0);c.lineTo(r*.8,r*.42);c.lineTo(-r*1.6,r*.42);c.closePath();c.fill();c.fillStyle='#f27954';c.fillRect(-r*1.8,-r*.2,r*.45,r*.4);
  }else if(kind==='samus-screw'){
   const r=p.r||24;c.strokeStyle='#82e7ff';c.lineWidth=4;for(let i=0;i<4;i++){c.beginPath();c.ellipse(0,0,r*(.5+i*.18),r*(.9+i*.16),(p.life||0)*6+i,0,Math.PI*2);c.stroke();}
  }else if(kind==='sonic-spin'||kind==='spin-charge'||kind==='spring-ring'||kind==='sonic-homing'){
   const r=p.r||18;orb(r*.8,'#78dfff','#216cc3');c.strokeStyle='#f3e7a7';c.lineWidth=3;for(let i=0;i<3;i++){c.beginPath();c.arc(0,0,r*(1+i*.22),(p.life||0)*8+i,(p.life||0)*8+i+4.4);c.stroke();}
  }else if(kind==='meta-tornado'){
   const r=p.r||28;c.strokeStyle='#c7d5ed';c.lineWidth=4;for(let i=0;i<5;i++){c.beginPath();c.ellipse(0,0,r*(.42+i*.14),r*(.95+i*.15),(p.life||0)*2+i*.3,-1.2,1.5);c.stroke();}
   c.fillStyle='#f1f5fb';c.beginPath();c.moveTo(0,-r*1.2);c.lineTo(r*.35,r*.6);c.lineTo(-r*.35,r*.6);c.closePath();c.fill();
  }else if(kind==='toad-turnip'||kind==='toad-spore'){
   const r=p.r||14;if(kind==='toad-turnip'){c.fillStyle='#efe9d8';c.beginPath();c.arc(0,0,r*.8,0,Math.PI*2);c.fill();c.strokeStyle='#f3fff0';c.lineWidth=3;c.beginPath();c.moveTo(0,-r*.8);c.lineTo(-r*.4,-r*1.35);c.moveTo(0,-r*.8);c.lineTo(r*.45,-r*1.25);c.stroke();}
   else{c.fillStyle='rgba(132,227,139,.32)';c.beginPath();c.arc(0,0,r*1.25,0,Math.PI*2);c.fill();c.fillStyle='#a8ec91';for(let i=0;i<8;i++){const a=i*Math.PI/4;c.fillRect(Math.cos(a)*r,Math.sin(a)*r,4,4);}}
  }else if(kind==='kamehameha'){
   c.fillStyle='rgba(54,157,255,.46)';c.fillRect(-88,-13,88,26);c.fillStyle='#70dfff';c.fillRect(-92,-6,91,12);orb(19,'#83eaff','#1769dc');
   c.strokeStyle='#d6fbff';c.lineWidth=2;c.beginPath();c.arc(0,0,23,-1.1,1.1);c.stroke();
  }else if(kind==='galick-gun'){
   c.fillStyle='rgba(183,76,255,.43)';c.fillRect(-94,-11,94,22);c.fillStyle='#e39aff';c.fillRect(-100,-4,98,8);orb(18,'#f0c5ff','#7135d8');
   c.strokeStyle='#ffd9ff';c.lineWidth=2;c.beginPath();c.arc(0,0,22,-1.1,1.1);c.stroke();
  }else if(kind==='big-bang-attack'){
   orb(Math.max(19,p.r*.95),'#f2c6ff','#7134c4');c.strokeStyle='#e5a6ff';c.lineWidth=3;c.beginPath();c.ellipse(0,0,p.r*1.45,p.r*.62,.2,0,Math.PI*2);c.stroke();
   c.strokeStyle='#fff0ff';c.lineWidth=2;c.beginPath();c.arc(0,0,p.r*1.15,-1.35,.9);c.stroke();
  }else if(kind==='final-flash'){
   c.fillStyle='rgba(255,226,116,.35)';c.fillRect(-96,-20,96,40);c.fillStyle='#fff2ad';c.fillRect(-104,-8,104,16);orb(20,'#fff7bf','#e9a62e');
   c.strokeStyle='#fff';c.lineWidth=3;c.beginPath();c.arc(0,0,25,-1.1,1.1);c.stroke();
  }else if(kind==='spirit-bomb'){
   orb(Math.max(20,p.r),'#d6fff1','#276dbb');c.strokeStyle='#a4f1d7';c.lineWidth=3;c.beginPath();c.ellipse(0,0,p.r*1.55,p.r*.62,-.25,0,Math.PI*2);c.stroke();
   for(let i=0;i<8;i++){const ang=i*Math.PI/4+((p.life||0)*.7),x=Math.cos(ang)*p.r*1.5,y=Math.sin(ang)*p.r*.8;c.fillStyle='#dbfff2';c.fillRect(x-2,y-2,4,4);}
  }else if(kind==='gaster-blaster'){
   c.shadowColor='#65bfff';c.shadowBlur=18;
   c.fillStyle='#e7e5d9';c.beginPath();c.moveTo(-22,-14);c.lineTo(-8,-21);c.lineTo(9,-16);c.lineTo(24,-7);c.lineTo(17,9);c.lineTo(3,19);c.lineTo(-16,15);c.closePath();c.fill();
   c.fillStyle='#202333';c.beginPath();c.ellipse(-5,-3,6,8,0,0,Math.PI*2);c.fill();c.beginPath();c.ellipse(12,-4,6,8,0,0,Math.PI*2);c.fill();
   c.fillStyle='#f7f3e7';for(let x=-13;x<=12;x+=7)c.fillRect(x,12,3,6);
   c.fillStyle='#68c9ff';c.fillRect(-3,-7,4,7);c.fillStyle='#9beaff';c.fillRect(10,-9,4,4);
   c.fillStyle='rgba(94,196,255,.5)';c.fillRect(-58,-6,36,12);c.fillStyle='#d6f8ff';c.fillRect(-54,-2,32,4);
  }else if(kind==='bone-rush'){
   c.shadowColor='#9cddff';c.shadowBlur=14;c.fillStyle='#f1eedf';
   c.fillRect(-18,-4,36,8);c.beginPath();c.arc(-20,0,7,0,Math.PI*2);c.arc(20,0,7,0,Math.PI*2);c.fill();
   c.fillStyle='#fff';c.fillRect(-12,-2,24,4);
  }else if(kind==='dark-curse'){
   c.shadowColor='#aa5add';c.shadowBlur=22;c.fillStyle='rgba(50,21,77,.55)';c.beginPath();c.arc(0,0,p.r||35,0,Math.PI*2);c.fill();
   c.strokeStyle='#c68bff';c.lineWidth=3;for(let i=0;i<6;i++){const a=i*Math.PI/3;c.beginPath();c.moveTo(Math.cos(a)*9,Math.sin(a)*9);c.lineTo(Math.cos(a)*p.r,Math.sin(a)*p.r);c.stroke();}
   c.strokeStyle='#f0d8ff';c.lineWidth=2;c.beginPath();c.arc(0,0,(p.r||35)*.62,0,Math.PI*2);c.stroke();
  }else if(kind==='ice-shard'){
   c.fillStyle='#d7faff';c.strokeStyle='#70cdec';c.lineWidth=2;c.beginPath();c.moveTo(-p.r,-2);c.lineTo(-3,-p.r);c.lineTo(p.r*.7,-p.r*.45);c.lineTo(p.r,0);c.lineTo(2,p.r);c.lineTo(-p.r*.8,p.r*.45);c.closePath();c.fill();c.stroke();
   c.fillStyle='#fff';c.fillRect(-2,-p.r*.55,4,p.r*1.1);
  }else if(kind==='metal-blade'){
   c.translate(0,Math.sin((p.life||0)*18)*2);c.rotate((p.life||0)*14);c.fillStyle='#b9c9d9';c.strokeStyle='#f5f8ff';c.lineWidth=2;
   c.beginPath();for(let i=0;i<8;i++){const a=i*Math.PI/4,r=i%2?p.r*.45:p.r;c.lineTo(Math.cos(a)*r,Math.sin(a)*r);}c.closePath();c.fill();c.stroke();c.fillStyle='#e9faff';c.beginPath();c.arc(0,0,3,0,Math.PI*2);c.fill();
  }else if(kind==='mega-flame'||kind==='dark-fire'){
   const r=p.r||15;c.fillStyle='rgba(255,109,56,.35)';c.beginPath();c.ellipse(-r*.6,0,r*1.4,r*.9,0,0,Math.PI*2);c.fill();
   c.fillStyle=kind==='dark-fire'?'#a85ed3':'#ff7847';c.beginPath();c.moveTo(-r,0);c.lineTo(-r*.25,-r*.5);c.lineTo(-r*.1,-r*1.25);c.lineTo(r*.28,-r*.75);c.lineTo(r,0);c.lineTo(r*.2,r*.85);c.closePath();c.fill();
   c.fillStyle='#fff0b8';c.beginPath();c.arc(0,0,r*.35,0,Math.PI*2);c.fill();
  }else if(kind==='laser'){
   c.fillRect(-56,-6,56,12);c.fillStyle='#fff';c.fillRect(-52,-2,52,4);
  }else if(kind==='seeker'){
   orb(p.r||12,'#e5f8ff',p.color||'#6198dc');c.strokeStyle=p.color||'#8beaff';c.lineWidth=2;c.beginPath();c.arc(0,0,(p.r||12)*1.5,-1.2,1.2);c.stroke();
  }else if(kind==='mine'||kind==='sticky-bomb'||kind==='bomb'){
   const r=p.r||14;c.fillStyle=p.color||'#ed8558';c.beginPath();c.arc(0,0,r,0,Math.PI*2);c.fill();c.fillStyle='#28364a';c.fillRect(-r*.28,-r*.28,r*.56,r*.56);c.fillStyle='#fff';c.fillRect(-2,-r-4,4,4);
  }else if(kind==='ice-blizzard'||kind==='field'||kind==='counter'){
   const r=p.r||20;c.fillStyle='rgba(118,205,241,.2)';c.beginPath();c.arc(0,0,r,0,Math.PI*2);c.fill();c.strokeStyle=p.color||'#a9e9ff';c.lineWidth=3;c.beginPath();c.arc(0,0,r*.85,0,Math.PI*2);c.stroke();
  }else if(kind==='rock'){
   c.fillStyle='#b8b3a7';c.beginPath();c.moveTo(-p.r,-3);c.lineTo(-p.r*.5,-p.r);c.lineTo(p.r*.6,-p.r*.7);c.lineTo(p.r,p.r*.4);c.lineTo(0,p.r);c.closePath();c.fill();c.strokeStyle='#ebe6da';c.lineWidth=2;c.stroke();
  }else if(kind==='harpy-talon'){
   c.fillStyle='#f0e8da';c.strokeStyle='#9dabc3';c.lineWidth=2;c.beginPath();c.moveTo(-p.r,0);c.lineTo(-2,-p.r);c.lineTo(4,-p.r*.35);c.lineTo(p.r,0);c.lineTo(3,p.r*.55);c.closePath();c.fill();c.stroke();
  }else{
   const r=p.r||12;orb(r,'#fff',p.color||'#7ecde3');
  }
  if(kind.startsWith('signature-'))drawSignatureMark(c,p);
  c.restore();
 }
 drawItem(c,item){
  c.save();c.fillStyle=item.type==='bomb'?'#f77d57':item.type==='heal'?'#78edb6':item.type==='star'?'#ffdf79':'#73d5ee';
  c.shadowColor=c.fillStyle;c.shadowBlur=14;c.beginPath();c.arc(item.x,item.y,14,0,Math.PI*2);c.fill();c.restore();
 }
 drawEffect(c,e){
  const a=Math.max(0,e.life/e.max);c.save();c.globalAlpha=a;c.strokeStyle=e.color||'#fff';c.fillStyle=e.color||'#fff';c.lineWidth=5;c.shadowColor=e.color||'#fff';c.shadowBlur=20;
  if(e.type==='ko'){c.fillRect(e.x-5,0,10,720);c.beginPath();c.arc(e.x,e.y,22+(1-a)*100,0,Math.PI*2);c.stroke();}
  else if(e.type==='final-smash'){
   const radius=34+(1-a)*116;c.lineWidth=7;c.strokeStyle='#fff5cb';c.beginPath();c.arc(e.x,e.y,radius,0,Math.PI*2);c.stroke();
   c.lineWidth=3;c.strokeStyle=e.color||'#fff';c.beginPath();c.arc(e.x,e.y,radius*.68,0,Math.PI*2);c.stroke();
   c.lineWidth=2;for(let i=0;i<16;i++){const angle=i*Math.PI/8;c.beginPath();c.moveTo(e.x+Math.cos(angle)*radius*.72,e.y+Math.sin(angle)*radius*.72);c.lineTo(e.x+Math.cos(angle)*radius*1.35,e.y+Math.sin(angle)*radius*1.35);c.stroke();}
   drawSignatureMark(c,{effect:e.effectFamily||'impact',color:e.color||'#fff',r:radius*.48});
  }else{c.beginPath();c.arc(e.x,e.y,8+(1-a)*42,0,Math.PI*2);c.stroke();}
  c.restore();
 }
 drawHUD(c,state){
  const list=state.players,n=list.length;if(!n)return;
  const count=Math.min(n,6),gap=count>=5?4:8,w=(1240-gap*(count-1))/count,total=w*count+gap*(count-1),start=(1280-total)/2;
  const drawPlate=(x,y,pw,ph,cut,fill,stroke,lineWidth=2)=>{
   c.beginPath();c.moveTo(x+cut,y);c.lineTo(x+pw,y);c.lineTo(x+pw-cut*.6,y+ph);c.lineTo(x,y+ph);c.closePath();c.fillStyle=fill;c.fill();if(stroke){c.strokeStyle=stroke;c.lineWidth=lineWidth;c.stroke();}
  };
  c.save();c.fillStyle='rgba(5,12,25,.6)';c.fillRect(0,0,1280,74);
  c.fillStyle='rgba(7,13,24,.82)';c.fillRect(28,14,240,38);c.fillRect(1012,14,240,38);
  c.textAlign='left';c.font='bold 13px sans-serif';c.fillStyle='#e6f1fa';c.fillText((state.stage?.name||'ARENA').toUpperCase(),42,39,210);
  c.textAlign='right';c.fillStyle='#c6d8ea';c.fillText((state.mode==='training'?'TRAINING':state.rules.mode||'BRAWL').toUpperCase(),1238,39);
  const clock=state.remaining>0?state.remaining:state.elapsed||0,mins=Math.floor(clock/60),secs=Math.floor(clock%60),tenths=Math.floor((clock%1)*10);
  c.textAlign='center';c.save();c.shadowColor='#000';c.shadowBlur=8;c.lineJoin='round';c.lineWidth=7;c.strokeStyle='#182335';c.font='900 43px Impact,Arial Narrow,sans-serif';
  const clockText=String(mins).padStart(2,'0')+':'+String(secs).padStart(2,'0')+'.'+tenths;c.strokeText(clockText,640,53);c.fillStyle='#f1f5fa';c.fillText(clockText,640,53);c.restore();
  c.fillStyle='rgba(226,238,248,.22)';c.fillRect(530,62,220,3);c.fillStyle='#f5d56f';c.fillRect(530,62,220*Math.max(0,Math.min(1,(state.remaining>0?state.remaining:state.elapsed%60)/60)),3);c.restore();
  list.slice(0,count).forEach((f,i)=>{
   const x=start+i*(w+gap),y=612,d=fighter(f.id),team=state.rules.mode==='team'?['#57c9ed','#f27a91','#e6c65e','#8acc7a'][f.team%4]:d.color;
   c.save();c.shadowColor='rgba(0,0,0,.6)';c.shadowBlur=12;c.shadowOffsetY=3;
   const grad=c.createLinearGradient(x,y,x,y+94);grad.addColorStop(0,'rgba(27,39,57,.98)');grad.addColorStop(1,'rgba(5,11,21,.98)');
   drawPlate(x,y,w,96,16,grad,team,2.5);c.shadowBlur=0;c.shadowOffsetY=0;
   c.fillStyle=team;c.beginPath();c.moveTo(x+16,y+2);c.lineTo(x+w-3,y+2);c.lineTo(x+w-11,y+7);c.lineTo(x+9,y+7);c.closePath();c.fill();
   c.fillStyle='rgba(3,8,16,.75)';c.fillRect(x+8,y+12,59,65);c.strokeStyle='rgba(255,255,255,.42)';c.lineWidth=1;c.strokeRect(x+8,y+12,59,65);
   this.sprites.drawPortrait(c,f,x+9,y+9,57,state.elapsed);
   const nameY=y+12,nameX=x+74,nameW=w-83;
   c.beginPath();c.moveTo(nameX+9,nameY);c.lineTo(nameX+nameW,nameY);c.lineTo(nameX+nameW-8,nameY+20);c.lineTo(nameX,nameY+20);c.closePath();c.fillStyle='#e5edf6';c.fill();
   const formName=f.formId&&f.formId!=='base'?' · '+formLabel(f.id,f.formId):'';
   c.textAlign='left';c.font='900 9px sans-serif';c.fillStyle='#152239';c.fillText(d.name+formName,nameX+7,nameY+14,Math.max(36,nameW-14));
   const damage=Math.floor(f.damage),damageColor=damage>=130?'#ff5b63':damage>=80?'#ffd06d':'#f7f8fb';
   c.font='900 37px Impact,Arial Narrow,sans-serif';c.lineWidth=4;c.strokeStyle='#0b1422';c.lineJoin='round';c.strokeText(damage+'%',nameX+6,y+62,Math.max(70,nameW-9));c.fillStyle=damageColor;c.fillText(damage+'%',nameX+6,y+62,Math.max(70,nameW-9));
   c.font='bold 9px sans-serif';c.fillStyle='#c8d4e3';c.fillText('KO '+f.kos,nameX+8,y+77);
   // Final-smash charge is visible for every fighter, not only when a special form is active.
   const fsMeter=Math.max(0,Math.min(100,f.fsMeter||0)),fsX=x+w-8,fsY=y+30,fsH=47;
   c.fillStyle='rgba(0,0,0,.58)';c.fillRect(fsX-1,fsY-1,5,fsH+2);
   c.fillStyle='rgba(255,255,255,.2)';c.fillRect(fsX,fsY,3,fsH);
   c.fillStyle=fsMeter>=100?'#ffe17a':'#61d9ed';c.fillRect(fsX,fsY+fsH*(1-fsMeter/100),3,fsH*fsMeter/100);
   c.fillStyle=fsMeter>=100?'#ffe17a':'#a8c6d8';c.font='bold 6px sans-serif';c.textAlign='center';c.fillText('FS',fsX+1,fsY-3);
   if(f.id==='agumon'&&(f.formId||'base')==='base'){
    const meter=Math.max(0,Math.min(100,f.evolutionMeter||0)),mx=nameX+7,my=y+83,mw=Math.max(42,nameW-16);
    c.font='bold 7px sans-serif';c.fillStyle='#e7d7a8';c.fillText('DIGIVOLVE',mx,my-2);
    c.fillStyle='rgba(255,255,255,.18)';c.fillRect(mx,my,mw,3);
    c.fillStyle=meter>=100?'#f3d06b':'#79d6c6';c.fillRect(mx,my,mw*meter/100,3);
   }
   const stocks=Math.max(0,Math.min(8,f.stocks));for(let k=0;k<stocks;k++){const sx=x+15+k*12,sy=y+(f.id==='agumon'&&(f.formId||'base')==='base'?91:86);c.fillStyle='#f6e7bf';c.beginPath();c.arc(sx,sy,4.2,0,Math.PI*2);c.fill();c.fillStyle=team;c.beginPath();c.arc(sx,sy,2,0,Math.PI*2);c.fill();}
   if(!f.alive&&f.stocks<=0){c.fillStyle='#ff6e7b';c.font='900 10px sans-serif';c.fillText('OUT',x+w-34,y+82);}
   c.restore();
  });
 }
}