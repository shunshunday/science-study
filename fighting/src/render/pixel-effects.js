import {FIGHTERS} from '../catalog/fighters.js';

const P={
 impact:["...B....B...","....B..B....",".....KK.....","..BBKAAKBB..","...KAAAAK...","BKKAAAAAAKK.","..KAAAAAAK..","...KAAAAK...","..BBKAAKBB..",".....KK.....","....B..B....","...B....B..."],
 fire:[".....A......",".....AB.....","....AAB.....","...AABB.....","..AABBB.....",".AABBBBW....","AABBBWWW....","AABBBBW.....",".AABBB.......","..ABB........","...A.........","............"],
 explosion:["....B..B....","...BABAB....","..BAAKKAB...",".BAAKAAKAB..","BAAKAAWAAKB.","BAAKWWWWAKB.","BAAKWWWWAKB.","BAAKAAWAAKB.",".BAAKAAKAB..","..BAAKKAB...","...BABAB....","....B..B...."],
 ice:["....B..B....","...BBWWBB...","..BWWBBWWB..",".BWBBKKBBWB.","BBWBBAABWBBB","..BBAAABB....","BBWBBAABWBBB",".BWBBKKBBWB.","..BWWBBWWB..","...BBWWBB...","....B..B....","............"],
 electric:[".....B......",".....BA.....","....BBA.....","...BBAA.....","..BBAAKK....",".BBAAKK......","BBAAKK.......","..BBAA.......","...BBA.......","....BB.......",".....B.......","............"],
 slash:["..........B.",".........AB.","........AB..",".......AB...","......AB....",".....AB.....","....AB......","...AB.......","..AB........",".AB.........","AB..........","B..........."],
 psychic:["....B..B....","...BBAABB...","..BBAWWAAB..",".BBAWKKWABB.","BBAWKAAK WABB".replaceAll(" ",""),".BBAWKKWABB.","..BBAWWAAB..","...BBAABB...","....B..B....","...A....A...","..A......A..","............"],
 wind:["............","..BBBBBBBB..",".BBWWBBBBB...","BBWW..BBBB...","BBBB...BBB...","BBB.....BBB..","BBB.....BBB..","BBBB...BBB...","BBWW..BBBB...",".BBWWBBBBB...","..BBBBBBBB..","............"],
 tech:["....BBBB....","..BBWWWWBB..",".BBWWKKWWBB.","BBWWKAAKWWBB","BBWKAAAAKWWB","BBWKAAAAKWWB","BBWWKAAKWWBB",".BBWWKKWWBB.","..BBWWWWBB..","....BBBB....","...B....B...","............"],
 nature:["....B..B....","...BBAABB...","..BBAWWAAB..",".BBAWKKWABB.","BBAWKAAKWABB","BBAWAAAAWABB",".BBAWAAWABB.","..BBAWWAAB..","...BBAABB...","....BBBA....","...B...B....","............"],
 star:[".....B......","....BBB.....","..BBWWBBB...","...BWWB.....","..BBBKKBBB..","BBBBKAAKBBBB","..BBBKKBBB..","...BWWB.....","..BBWWBBB...","....BBB.....",".....B......","............"],
 water:["............","...BBBBBB...","..BBWWWWBB..",".BBWWKKWWBB.","BBWWKAAKWWBB","BBWWKAAKWWBB",".BBWWKKWWBB.","..BBWWWWBB..","...BBBBBB...","....BBBB....","...B....B...","............"],
 music:["............","...BB........","..BWB........",".BWB......B..","..BB.....BWB.",".........BWB.",".......BBWB..","......BWB....",".....BWB.....","....BWB......","...BB........","............"],
 heart:["............",".BBBB..BBBB.",".BWWBBBBWWB.",".BWKAAKWKB...", "..BKKAAKKB...", "...BKAAKB....","....BKKB.....",".....BB......","......B......","............","............","............"],
 poison:["............",".....BB.....","....BWWB....","....BKKB....","...BKAAKB...","...BKAAKB...","....BKKB....",".....BB.....","..B.....B...","..BB...BB...","............","............"],
 dark:["............","...BBBBBB...","..BBKKKKBB..",".BKAAAAAAKB.","BKAAKWWKAAKB","BKAAKWWKAAKB",".BKAAAAAAKB.","..BBKKKKBB..","...BBBBBB...","..B......B..",".B........B.","............"],
 light:[".....B......",".....B......","....BBB.....",".....B......","B....B....B..","BB..BBB..BB..","...BBBBB.....","BB..BBB..BB..","B....B....B..",".....B......","....BBB.....",".....B......"],
 metal:["............","...BBBBBB...","..BBWWWWBB..",".BBWWKKWWBB.","BBWWKAAKWWBB","BBWWKAAKWWBB",".BBWWKKWWBB.","..BBWWWWBB..","...BBBBBB...","....BB......","...BBBB.....","............"],
 ink:["............","....BB......","...BWWB.....","..BKAAKB....",".BKAAAAKB...","BKAAAAAAKB..",".BKAAAAKB...","..BKAAKB....","...BWWB.....","....BB......","............","............"],
 glitch:["B...B...B...","...B...B...B.","..B...B...B..","B...B...B...B","...B...B...B..","..B...B...B..","B...B...B...B","...B...B...B..","..B...B...B..","B...B...B...B","...B...B...B..","..B...B...B.."],
 grid:["BBBBBBBBBBBB","B..B..B..B..B","BBBBBBBBBBBB","..B..B..B..B.","BBBBBBBBBBBB","B..B..B..B..B","BBBBBBBBBBBB","..B..B..B..B.","BBBBBBBBBBBB","B..B..B..B..B","BBBBBBBBBBBB","............"],
 arcane:[".....B......","....BBB.....","...BWWWB....","..BWKAKWB...","..BWKAKWB...","...BWWWB....","....BBB.....","..BB...BB....",".BB.....BB...","............","............","............"],
 speed:["............","BB..........","BBBB........","..BBBB......","....BBBB....","......BBBB..","........BBBB","..........BB","............","............","............","............"],
 goo:["............","....BBBB....","..BBWWWWBB..",".BBWWKKWWBB.","BBWWKAAKWWBB","BBWWKAAKWWBB",".BBWWKKWWBB.","..BBWWWWBB..","....BBBB....","...B..B.....","..BB..BB....","............"],
 objection:["....BBBB....","...BWWWWB...","...BKKKKB...","...BKKKKB...","...BKKKKB...","...BKKKKB...","...BKKKKB...","....BBBB....",".....BB.....",".....BB.....","............",".....BB....."],
 retro:["............","..BBBBBBBB..","..BKKKKKKB..","..BKWWWWKB..","..BKWAAWKB..","..BKWWWWKB..","..BKKKKKKB..","..BBBBBBBB..","............","..BB....BB..","............","............"],
quake:["....B..B....","...BB..BB...","..B......B..","BBB.BBBB.BBB","...B.BB.B...","..BB.BB.BB..","BBBBBBBBBBBB","..BB.BB.BB..","...B.BB.B...","BBB.BBBB.BBB","..B......B..","............"],
 ki:[".....B......","....BBB.....","...BAAAB....","..BAWWAAB...","BBAWWWWAABB.","BAWWKKWWAAB.","BAWWKKWWAAB.","BBAWWWWAABB.","..BAWWAAB...","...BAAAB....","....BBB.....",".....B......"],
 smoke:["............","....BBBB....","..BB....BB...","BB...BB...BB.","B...BBBB...B.","B..BB..BB..B.","BB...BB...BB.","..BB....BB...","....BBBB....","...B....B....","............","............"],
 crystal:[".....B......","....BBB.....","...BWWWB....","..BWWKWWB..."," .BWWKAAKWB..".replaceAll(" ",""),"BWWKAAAAKWWB.","BBWKAAAAKWBB."," .BWWKAAKWB..".replaceAll(" ",""),"..BWWKWWB....","...BWWWB.....","....BBB......",".....B......."],
 bubble:["............","...BBBB......","..BWWWWB.....",".BWWKKWWB....",".BWWWWWWB..BBB","..BWWWWB..BWWB","...BBBB...BBBB",".........BWWB.","..........BBB.","............","............","............"],
 rune:["....BBBB....","...BWWWWB...","..BWKAAKWB..",".BWK....KWB.","BWK..BB..KWB.","BW...BB...WB.","BW...BB...WB.","BWK..BB..KWB.",".BWK....KWB..","..BWKAAKWB...","...BWWWWB....","....BBBB....."],
 sand:["............",".....BB.....","....BAAB....","...BAAABB...","..BAABBBAA..",".BAABB..BAAB","BAABB....BAAB",".BAABB..BAAB..","..BAABBBAA...","...BAAABB....","....BBBB.....","............"],
 sonic:["B...........","BB..........","BBB.........","BBBB........","BBBBB.......","BBBBBB......","BBBBBBB.....","BBBBBBBB....","BBBBBBBBB...","BBBBBBBBBB..","BBBBBBBBBBB.","BBBBBBBBBBBB"],
 spectral:["............","....BBBB....","..BBWWWWBB..."," .BWWKKWWB..".replaceAll(" ",""),"BWWKAAKWWB...","BWWAAAAWWB...","BWWKAAKWWB..."," .BWWKKWWB..".replaceAll(" ",""),"..BBWWWWBB...","....BBBB....","...B....B....","............"],
 magma:["............",".....BB.....","....BAAB....","...BAAABB...","..BAABBBBAA..",".BAABBBBBBAAB","BAABBAKKBAABB","BAABBAKKBAABB",".BAABBBBBBAA.","..BAABBBBA....","...BAABBA.....","....BBBB......"],
 steam:["............","....BBBB....","..BB....BB...","..B......B...","....BB.......","...B..B......","..B....B.....",".B......B....","BB........BB.","..BB....BB...","....BBBB.....","............"],
 shard:[".....B......","....BBB.....","...BWWWB....","..BWWKWWB..."," .BWWKAAKWB..".replaceAll(" ",""),"BWWKAAAAKWWB.","BBWKAAAAKWBB.","BWWKAAAAKWWB."," .BWWKAAKWB..".replaceAll(" ",""),"..BWWKWWB....","...BWWWB.....","....BBB......",".....B......"]
};
for(const rows of Object.values(P))for(let i=0;i<rows.length;i++)rows[i]=rows[i].slice(0,12).padEnd(12,'.');
const aliases={fire:"fire",explosion:"explosion",ice:"ice",electric:"electric",slash:"slash",psychic:"psychic",arcane:"arcane","blue-magic":"arcane",dark:"dark",chaos:"dark",aura:"psychic",wind:"wind",speed:"speed",tech:"tech",plasma:"tech",metal:"metal",nature:"nature",goo:"goo",star:"star",light:"light",heart:"heart",music:"music",objection:"objection",retro:"retro",ink:"ink",grid:"grid",glitch:"glitch",water:"water",poison:"poison",impact:"impact",quake:"quake",ki:"ki",smoke:"smoke",crystal:"crystal",bubble:"bubble",rune:"rune",sand:"sand",sonic:"sonic",spectral:"spectral",magma:"magma",steam:"steam",shard:"shard"};
const theme={impact:["#8ca9c4","#d7e9f4","#fff7df"],fire:["#ff704a","#ffc65b","#fff1ba"],explosion:["#e94d46","#ffbf56","#fff4cb"],ice:["#58bfe6","#b6f2ff","#f4ffff"],electric:["#e4c33e","#fff28b","#fffde5"],slash:["#6bc9ed","#d9f8ff","#ffffff"],psychic:["#9c78e7","#d5b5ff","#fbf2ff"],arcane:["#8258c9","#c6a4ff","#fff3ff"],dark:["#633b8f","#9c6ac8","#efdbff"],wind:["#72cce0","#c2f3fb","#ffffff"],speed:["#48b9e7","#c0f5ff","#ffffff"],tech:["#4a9fbd","#9fe6f4","#f3ffff"],nature:["#4f9f56","#9edb7b","#edffd7"],goo:["#66b77a","#b4eaa5","#f4ffe4"],star:["#e6ba4b","#ffe78b","#fffbd8"],light:["#e4c96f","#fff1ad","#fffdf1"],heart:["#dc6488","#ffaac8","#ffeaf1"],music:["#bd7fd7","#edb2ea","#fff0ff"],water:["#438bc8","#8edcf3","#effdff"],poison:["#78ad4b","#b9e879","#f2ffd7"],metal:["#8496a7","#c8d6df","#ffffff"],ink:["#33415e","#748db3","#edf7ff"],glitch:["#6a91d3","#9de6f2","#ffffff"],retro:["#d28b4c","#f3c87a","#fff0ca"],objection:["#d6a345","#ffe27c","#fff9dc"]};
Object.assign(theme,{
 quake:["#71849b","#aebed0","#f3f7ff"],ki:["#e58d48","#ffd18b","#fff4d5"],
 smoke:["#69758a","#b3bdc9","#f3f5f8"],crystal:["#5a9ac4","#a8e2f5","#f4ffff"],
 bubble:["#5fafd0","#a9e9f4","#ffffff"],rune:["#8558bf","#c3a5ed","#fff2ff"],
 sand:["#b17a42","#e5c184","#fff0c9"],sonic:["#3f9fc7","#9fe8f8","#ffffff"],
 spectral:["#6f77b8","#c1c4f5","#ffffff"],magma:["#aa4637","#f08b44","#ffe0a1"],
 steam:["#7b9eb6","#c6e1ef","#ffffff"],shard:["#548cbe","#a9d7fa","#f8ffff"]
});

function familyOf(name="impact"){
 const value=String(name||"impact").toLowerCase();
 if(aliases[value])return aliases[value];
 const key=Object.keys(aliases).find(k=>value.includes(k));
 return aliases[key]||"impact";
}
export function resolvePixelEffectFamily(name="impact"){
 const family=familyOf(name);
 return Object.hasOwn(P,family)?family:"impact";
}
function paletteFor(family,color,light){const t=theme[family]||theme.impact;return {K:"#172238",D:"#344158",A:color||t[0],B:t[1],S:light||t[2],W:"#fffdf2"};}
function drawBitmap(ctx,rows,x,y,scale,palette,flip=false){for(let row=0;row<rows.length;row++){const data=rows[row];for(let col=0;col<data.length;col++){const fill=palette[data[col]];if(!fill)continue;const px=Math.round(x+(flip?(data.length-1-col):col)*scale),py=Math.round(y+row*scale);ctx.fillStyle=fill;ctx.fillRect(px,py,scale,scale);}}}
function drawBitmapRotated(ctx,rows,cx,cy,scale,palette,angle){
 const width=Math.max(0,...rows.map(row=>row.length)),cos=Math.cos(angle),sin=Math.sin(angle);
 for(let row=0;row<rows.length;row++){
  const data=rows[row];
  for(let col=0;col<data.length;col++){
   const fill=palette[data[col]];if(!fill)continue;
   const dx=(col+.5-width/2)*scale,dy=(row+.5-rows.length/2)*scale;
   const x=cx+dx*cos-dy*sin-scale/2,y=cy+dx*sin+dy*cos-scale/2;
   ctx.fillStyle=fill;ctx.fillRect(Math.round(x/scale)*scale,Math.round(y/scale)*scale,scale,scale);
  }
 }
}
export const PIXEL_EFFECT_FAMILIES=Object.freeze(Object.keys(P));
export const PIXEL_EFFECT_PATTERN_COUNT=Object.values(P).reduce((n,rows)=>n+rows.length,0);

const FIGHTER_GLYPH_INDEX=new Map(FIGHTERS.map((def,index)=>[def.id,index]));
function glyphHash(value){
 let hash=2166136261;
 for(let i=0;i<value.length;i++){hash^=value.charCodeAt(i);hash=Math.imul(hash,16777619);}
 return hash>>>0;
}
export function pixelCharacterGlyphRows(id,family='impact',state='',phase=0){
 const index=FIGHTER_GLYPH_INDEX.get(id);
 if(index===undefined)return [];
 const familyKey=familyOf(family),seed=glyphHash(id+':'+familyKey+':'+state),shape=seed%10;
 const grid=Array.from({length:16},()=>Array(16).fill('.'));
 const put=(x,y,color)=>{if(x>=0&&x<16&&y>=0&&y<16)grid[y][x]=color;};
 const cx=7.5,cy=7.5,tick=Math.floor(Math.max(0,phase||0)*3);
 for(let y=1;y<=14;y++)for(let x=1;x<=14;x++){
  const dx=x-cx,dy=y-cy,ax=Math.abs(dx),ay=Math.abs(dy),man=ax+ay,cheb=Math.max(ax,ay),rad=Math.hypot(dx,dy);
  let on=false,inner=false;
  if(shape===0){on=(man>=5.1&&man<=7.1)||(ax<1&&ay<5.5)||(ay<1&&ax<5.5);inner=man<3.2;}
  else if(shape===1){on=(Math.abs(ax-ay)<.8&&ax+ay>2.5)||(ax<.8&&ay>3)||(ay<.8&&ax>3);inner=ax<2.2&&ay<2.2;}
  else if(shape===2){on=Math.abs(dy+dx*.72)<.9||Math.abs(dy+dx*.72-3.5)<.8||Math.abs(dy+dx*.72+3.5)<.8;inner=rad<2.3;}
  else if(shape===3){const width=2+Math.max(0,6-ay)*.36;on=ay<6&&ax<width&&(dy<2||ax<1.1);inner=ay<3&&ax<1.4;}
  else if(shape===4){on=(rad>3.1&&rad<4.4)||(ay<.8&&ax<5)||(ax<.8&&ay<5);inner=rad<2.4;}
  else if(shape===5){on=(cheb>4.2&&cheb<5.7)||(ax<.9&&ay<6)||(ay<.9&&ax<6);inner=cheb<2.8;}
  else if(shape===6){on=Math.abs(rad-4.5)<.9||Math.abs(dx)<.8&&ay<5;inner=rad<2.7;}
  else if(shape===7){on=Math.abs(dy-Math.sin(dx*.72+seed%5)*2.1)<.85||Math.abs(dy-Math.sin(dx*.72+seed%5)*2.1-3)<.7;inner=ax<2&&ay<2;}
  else if(shape===8){on=(x<8&&ax+ay>4&&ax+ay<8)||(x>7&&Math.abs(dy)<1)||(Math.abs(dx)<.8&&ay<5);inner=ax<2&&ay<2;}
  else {on=(ax<.85&&ay<5.6)||(ay<.85&&ax<5.6)||(ax>2.5&&ax<3.5&&ay>2&&ay<5);inner=rad<2.3;}
  if(on)put(x,y,inner?'W':((x+y+seed)%4===0?'S':(x+y)%3===0?'B':'A'));
 }
 // Seven roster bits form a tiny maker's mark; every fighter gets a distinct silhouette code.
 for(let bit=0;bit<7;bit++){
  const on=((index>>bit)&1)===1,row=4+bit;
  put(0,row,on?'W':'B');put(15,row,on?'B':'W');
 }
 put(7,0,'S');put(8,0,'W');put(7,15,'B');put(8,15,'A');
 const flicker=(tick+((seed>>>9)%5))%4;
 put(7+flicker%2,2+(flicker>>1),'W');
 put(8-flicker%2,13-(flicker>>1),'S');
 return grid.map(row=>row.join(''));
}
export function drawPixelCharacterGlyph(ctx,id,family='impact',state='',phase=0,x=-8,y=-8,scale=1,palette=null,alpha=.94){
 const rows=pixelCharacterGlyphRows(id,family,state,phase);
 if(!rows.length)return false;
 const pal=palette||paletteFor(familyOf(family));
 ctx.save();ctx.globalAlpha=(ctx.globalAlpha??1)*alpha;
 drawBitmap(ctx,rows,x,y,scale,pal,false);
 ctx.restore();
 return true;
}

export function drawPixelEffectMark(ctx,p={}){const family=familyOf(p.effect||p.effectFamily||"impact"),rows=P[family]||P.impact,radius=Math.max(9,p.r||16),scale=Math.max(1,Math.min(7,Math.round(radius/8))),size=12*scale,pal=paletteFor(family,p.color,p.light);ctx.save();ctx.globalAlpha=p.alpha??.96;drawBitmap(ctx,rows,-size/2,-size/2,scale,pal,Boolean(p.flip));for(let i=0;i<8;i++){const a=(i*Math.PI/4)+(p.phase||0)*.08,dist=radius*(.72+(i%3)*.19),x=Math.round(Math.cos(a)*dist/scale)*scale,y=Math.round(Math.sin(a)*dist/scale)*scale;ctx.fillStyle=i%2?pal.A:pal.S;ctx.fillRect(x,y,scale,scale);}ctx.restore();}
function drawPixelStroke(ctx,points,color,size=2){
 for(let i=1;i<points.length;i++){
  const [x1,y1]=points[i-1],[x2,y2]=points[i],distance=Math.max(1,Math.hypot(x2-x1,y2-y1));
  const steps=Math.ceil(distance/Math.max(1,size));
  for(let n=0;n<=steps;n++){
   const t=n/steps,px=Math.round((x1+(x2-x1)*t)/size)*size,py=Math.round((y1+(y2-y1)*t)/size)*size;
   ctx.fillStyle=color;ctx.fillRect(px,py,size,size);
  }
 }
}
function drawFamilyAccent(ctx,family,cx,cy,radius,palette,frame,seed){
 const wobble=(frame%4)-1.5,step=2;
 if(family==="slash"||family==="shard"||family==="metal"){
  for(let k=0;k<3;k++){
   const shift=k*5+wobble;
   drawPixelStroke(ctx,[[cx-radius*.75,cy+radius*.4+shift],[cx-radius*.25,cy-radius*.15+shift],[cx+radius*.32,cy-radius*.35+shift],[cx+radius*.72,cy-radius*.68+shift]],k===1?palette.S:palette.A,step);
  }
 }else if(family==="fire"||family==="magma"){
  for(let k=0;k<5;k++){
   const x=cx-radius*.48+k*radius*.23+((frame+k)%3-1)*2,top=cy-radius*.72+((seed+k)%3)*3;
   drawPixelStroke(ctx,[[x,cy+radius*.58],[x-3,cy+radius*.18],[x+3,top+5],[x,top]],k%2?palette.B:palette.S,step);
  }
 }else if(family==="electric"){
  for(let k=0;k<4;k++){
   const x=cx-radius*.5+k*radius*.32;
   drawPixelStroke(ctx,[[x,cy-radius*.62],[x-4,cy-radius*.18],[x+4,cy+2],[x-3,cy+radius*.42]],k%2?palette.S:palette.B,2);
  }
 }else if(family==="quake"){
  for(let k=0;k<3;k++){
   const y=cy+radius*.18+k*4;
   drawPixelStroke(ctx,[[cx-radius*.8,y],[cx-radius*.35,y-3],[cx-radius*.12,y+3],[cx+radius*.12,y-4],[cx+radius*.42,y+2],[cx+radius*.8,y-2]],k===1?palette.S:palette.A,2);
  }
 }else if(family==="ice"||family==="crystal"){
  for(let k=0;k<5;k++){
   const x=cx-radius*.65+k*radius*.32,h=radius*(.4+((k+frame)%3)*.12);
   drawPixelStroke(ctx,[[x-h*.35,cy+radius*.4],[x,cy-h],[x+h*.35,cy+radius*.4]],k%2?palette.S:palette.B,2);
  }
 }else if(family==="wind"||family==="speed"||family==="sonic"){
  for(let k=0;k<4;k++){
   const y=cy-radius*.42+k*radius*.27+((frame+k)%2)*2;
   drawPixelStroke(ctx,[[cx-radius*.85, y+4],[cx-radius*.15,y],[cx+radius*.65,y-5]],k%2?palette.S:palette.B,2);
  }
 }else if(family==="psychic"||family==="arcane"||family==="rune"||family==="spectral"||family==="ki"){
  for(let ring=0;ring<2;ring++){
   const r=radius*(.54+ring*.25),segments=16+ring*8,phase=frame*.19+seed*.03;
   for(let i=0;i<segments;i+=2){
    const a=i/segments*Math.PI*2+phase,x=Math.round((cx+Math.cos(a)*r)/step)*step,y=Math.round((cy+Math.sin(a)*r*.72)/step)*step;
    ctx.fillStyle=ring?palette.S:palette.B;ctx.fillRect(x,y,step,step);
   }
  }
 }else if(family==="nature"||family==="sand"||family==="bubble"){
  for(let k=0;k<7;k++){
   const a=k*Math.PI/3.5+frame*.1,dist=radius*(.4+(k%3)*.16),x=cx+Math.cos(a)*dist,y=cy+Math.sin(a)*dist*.7;
   ctx.fillStyle=k%2?palette.B:palette.S;ctx.fillRect(Math.round(x/3)*3,Math.round(y/3)*3,3,3);
  }
 }else if(family==="smoke"||family==="steam"||family==="goo"||family==="poison"){
  for(let k=0;k<8;k++){
   const a=k*Math.PI/4+frame*.16,r=radius*(.42+(k%3)*.13),x=cx+Math.cos(a)*r,y=cy+Math.sin(a)*r*.7;
   ctx.fillStyle=k%2?palette.A:palette.B;ctx.fillRect(Math.round(x/4)*4,Math.round(y/4)*4,4,4);
  }
 }else{
  for(let k=0;k<8;k++){
   const a=k*Math.PI/4+frame*.13,r=radius*(.52+(k%3)*.14),x=cx+Math.cos(a)*r,y=cy+Math.sin(a)*r*.7;
   ctx.fillStyle=k%2?palette.S:palette.A;ctx.fillRect(Math.round(x/step)*step,Math.round(y/step)*step,step,step);
  }
 }
}
export function drawPixelMoveEffect(ctx,effect,phase=0,color,light,id="",state=""){
 const family=familyOf(effect),rows=P[family]||P.impact,pal=paletteFor(family,color,light);
 const tick=Math.floor((phase||0)*2.4),frame=((tick%6)+6)%6,seed=String(id).split("").reduce((n,ch)=>n+ch.charCodeAt(0),0);
 const step=frame<2?2:frame<4?3:2,centerX=state==="special-side"?48:state==="special-up"?36:state==="special-down"?36:state.startsWith("smash")?36:36;
 const centerY=state==="special-up"?29:state==="special-down"?58:state.startsWith("smash")?42:45;
 const radius=(state.startsWith("smash")?24:state.startsWith("special-")?22:17)+(frame%3)*2;
 const size=12*step;
 ctx.save();
 ctx.globalAlpha=.92-(frame%3)*.035;
 drawBitmap(ctx,rows,Math.round(centerX-size/2),Math.round(centerY-size/2)+(frame%2?2:-1),step,pal,Boolean((seed+frame)&1));
 // A smaller offset echo creates a layered, moving pixel silhouette rather than a static badge.
 const echoX=centerX+(frame%2?radius*.54:-radius*.54),echoY=centerY+((frame%3)-1)*7;
 drawBitmap(ctx,rows.slice(frame%3,10-(frame%3)),Math.round(echoX-8),Math.round(echoY-8),2,{...pal,A:pal.B,B:pal.S},Boolean(seed&2));
 drawFamilyAccent(ctx,family,centerX,centerY,radius,pal,frame,seed);
 drawPixelCharacterGlyph(ctx,id,family,state,phase,centerX+radius*.48-8,centerY-radius*.7-8,.9,pal,.92);
 for(let i=0;i<14;i++){
  const a=(i*Math.PI/7)+(frame*.24)+(seed%11)*.03,dist=radius*(.8+(i%4)*.16),x=Math.round((centerX+Math.cos(a)*dist)/step)*step,y=Math.round((centerY+Math.sin(a)*dist*.72)/step)*step,s=i%4===0?3:2;
  ctx.fillStyle=i%3===0?pal.S:i%2?pal.A:pal.B;ctx.fillRect(x,y,s,s);
 }
 ctx.restore();
}
export const PIXEL_WEAPON_TRAIL_TYPES=Object.freeze(["sword","staff","hammer","claw","fist","gun","whip","club","tail","wing","fan"]);
export function drawPixelWeaponTrail(ctx,{phase=0,progress=0,color="#e7f4ff",light="#fff",weapon="sword",state=""}={}){
 const moveKey=state.startsWith("attack-")?state.slice(7):state;
 const active=state.startsWith("attack-")||state==="jab"||state==="jab2"||state==="jab3"||state==="rapid"||state==="dash-attack"||state==="pummel"||state==="throw"||state.startsWith("strong")||state.startsWith("smash")||state.startsWith("air")||state.startsWith("special-")||state==="getup-attack"||state==="ledge-attack";
 if(!active)return;
 const kind=PIXEL_WEAPON_TRAIL_TYPES.includes(String(weapon).toLowerCase())?String(weapon).toLowerCase():"fist";
 const p=Math.max(0,Math.min(1,progress)),power=moveKey.includes("smash")||moveKey==="jab3"?1.3:moveKey==="rapid"?.72:1;
 const radius=kind==="hammer"?28:kind==="staff"?31:kind==="claw"?24:kind==="fist"?18:kind==="gun"?18:kind==="club"?29:kind==="tail"?27:kind==="wing"?25:kind==="fan"?30:34;
 const sweep=-1.22+p*1.55+phase*.018,step=2,alpha=.9*power;
 ctx.save();ctx.globalAlpha=alpha;
 if(kind==="sword"){
  for(let layer=0;layer<3;layer++){
   const points=[];
   for(let i=0;i<=24;i++){const t=i/24,a=sweep+t*1.18,rr=radius-layer*4;points.push([51+Math.cos(a)*rr,42+Math.sin(a)*rr*.78]);}
   drawPixelStroke(ctx,points,layer===1?light:color,step);
  }
  for(let i=0;i<7;i++){const t=i/7,a=sweep+t*1.18,x=51+Math.cos(a)*radius,y=42+Math.sin(a)*radius*.78;ctx.fillStyle=light;ctx.fillRect(Math.round(x/2)*2,Math.round(y/2)*2,3,3);}
 }else if(kind==="hammer"||kind==="club"){
  const multiplier=kind==="club"?1.16:1,impactX=51+Math.cos(sweep+.62)*radius*multiplier,impactY=42+Math.sin(sweep+.62)*radius*.78*multiplier;
  for(let i=0;i<12;i++){
   const x=impactX+(i%4-1.5)*5,y=impactY+(Math.floor(i/4)-1)*6;
   ctx.fillStyle=i%3?color:light;ctx.fillRect(Math.round(x/3)*3,Math.round(y/3)*3,kind==="club"?3:4,4);
  }
  drawPixelStroke(ctx,[[51,42],[impactX-13,impactY-7],[impactX,impactY],[impactX+11,impactY+8]],color,kind==="club"?3:4);
  for(let i=0;i<8;i++){const a=i*Math.PI/4;ctx.fillStyle=light;ctx.fillRect(Math.round((impactX+Math.cos(a)*15)/2)*2,Math.round((impactY+Math.sin(a)*15)/2)*2,3,3);}
 }else if(kind==="staff"){
  const tipX=51+Math.cos(sweep+.7)*radius,tipY=42+Math.sin(sweep+.7)*radius*.78;
  for(let ring=0;ring<2;ring++)for(let i=0;i<18;i+=2){const a=i/18*Math.PI*2+phase*.08+ring*.4,x=tipX+Math.cos(a)*(7+ring*5),y=tipY+Math.sin(a)*(7+ring*5);ctx.fillStyle=ring?color:light;ctx.fillRect(Math.round(x/2)*2,Math.round(y/2)*2,2,2);}
  for(let i=0;i<8;i++){const a=i*Math.PI/4+phase*.1;ctx.fillStyle=i%2?light:color;ctx.fillRect(Math.round((tipX+Math.cos(a)*16)/2)*2,Math.round((tipY+Math.sin(a)*12)/2)*2,3,3);}
 }else if(kind==="claw"){
  for(let claw=0;claw<3;claw++){const offset=(claw-1)*6;drawPixelStroke(ctx,[[51,42+offset],[45,34+offset],[38,26+offset],[31,19+offset]],claw===1?light:color,2);drawPixelStroke(ctx,[[48,45+offset],[42,39+offset],[36,32+offset]],color,2);}
 }else if(kind==="gun"){
  const muzzleX=63,muzzleY=44+Math.sin(phase*.13)*2;
  for(let i=0;i<5;i++){const spread=(i-2)*3;drawPixelStroke(ctx,[[muzzleX,muzzleY],[muzzleX+6,muzzleY+spread*.25],[muzzleX+13,muzzleY+spread]],i===2?light:color,2);}
  for(let i=0;i<8;i++){const x=muzzleX+((i*7+phase*3)%19),y=muzzleY+((i*5)%11)-5;ctx.fillStyle=i%3?color:light;ctx.fillRect(Math.round(x/2)*2,Math.round(y/2)*2,2,2);}
 }else if(kind==="whip"){
  const points=[];for(let i=0;i<=18;i++){const t=i/18,x=51+t*30,y=42+Math.sin(t*Math.PI*1.5+sweep)*radius*.46;points.push([Math.round(x/2)*2,Math.round(y/2)*2]);}
  drawPixelStroke(ctx,points,color,3);drawPixelStroke(ctx,points.map(([x,y],i)=>[x,y-3]),light,2);
  const [tx,ty]=points[points.length-1];for(let i=0;i<7;i++){const a=i*Math.PI/3.5+phase*.09;ctx.fillStyle=i%2?color:light;ctx.fillRect(Math.round((tx+Math.cos(a)*5)/2)*2,Math.round((ty+Math.sin(a)*5)/2)*2,3,3);}
 }else if(kind==="tail"){
  const points=[];for(let i=0;i<=16;i++){const t=i/16,x=40+t*30,y=48+Math.sin(t*Math.PI*1.2+sweep)*radius*.34-t*5;points.push([Math.round(x/2)*2,Math.round(y/2)*2]);}
  drawPixelStroke(ctx,points,color,4);drawPixelStroke(ctx,points.map(([x,y],i)=>[x,y-3+(i%3)]),light,2);
  const [tx,ty]=points.at(-1);for(let i=0;i<5;i++){ctx.fillStyle=i%2?light:color;ctx.fillRect(tx+(i-2)*3,ty+(i%2)*3,3,3);}
 }else if(kind==="wing"){
  for(let feather=0;feather<5;feather++){const offset=feather*4;drawPixelStroke(ctx,[[51,47+offset],[43,38+offset],[34,30+offset],[25,25+offset]],feather===2?light:color,3);ctx.fillStyle=light;ctx.fillRect(24-offset*.2,23+offset,3,3);}
 }else if(kind==="fan"){
  const cx=52+Math.cos(sweep)*9,cy=42+Math.sin(sweep)*8;
  for(let blade=0;blade<7;blade++){const a=sweep-.88+blade*.29,x=cx+Math.cos(a)*radius,y=cy+Math.sin(a)*radius*.72;drawPixelStroke(ctx,[[cx,cy],[x,y]],blade%3===0?light:color,2);}
  drawPixelStroke(ctx,[[cx-5,cy+2],[cx,cy-4],[cx+5,cy+2]],light,2);
 }else{
  const x=51+Math.cos(sweep+.6)*radius,y=42+Math.sin(sweep+.6)*radius*.75;
  for(let i=0;i<12;i++){const a=i*Math.PI/6+phase*.06,dist=4+(i%3)*3;ctx.fillStyle=i%3?color:light;ctx.fillRect(Math.round((x+Math.cos(a)*dist)/2)*2,Math.round((y+Math.sin(a)*dist)/2)*2,3,3);}
  drawPixelStroke(ctx,[[x-12,y+4],[x-5,y-2],[x+3,y-5]],light,2);
 }
 ctx.restore();
}
export const PIXEL_PROJECTILE_FAMILIES=Object.freeze({
 'kamehameha':'tech','galick-gun':'psychic','big-bang-attack':'explosion','final-flash':'light',
 'spirit-bomb':'star','gaster-blaster':'dark','bone-rush':'dark','dark-curse':'dark',
 'mewtwo-shadow-ball':'psychic','mewtwo-confusion':'psychic','mewtwo-disable':'psychic',
 'geno-beam':'tech','geno-flash':'light','hero-arrow':'metal','hero-boomerang':'wind','hero-bomb':'explosion',
 'samus-charge-shot':'tech','samus-missile':'tech','samus-screw':'electric','yoshi-egg':'nature',
 'meta-tornado':'wind','toad-turnip':'nature','toad-spore':'nature','spin-charge':'wind','spring-ring':'wind',
 'sky-break':'light','lightning-combo':'electric','star-cannon':'star','hyper-barrage':'tech',
 'titan-crash':'explosion','primal-roar':'nature','cross-slash':'slash','overdrive':'electric',
 'phantom-parade':'dark','radiant-judgment':'light','dragon-fist':'fire','final-explosion':'explosion',
 'super-sonic-rush':'speed','psystrike':'psychic','geno-flash-cannon':'tech','final-judgment':'light',
 'pow-block':'impact','super-dragon':'fire','galaxia-darkness':'dark','giga-mac':'impact',
 'maze-fever':'star','brave-tornado':'wind','triforce-rush':'light','zero-laser':'electric',
 'final-smash':'impact','limit-break':'impact','signature-beam':'tech','signature-rush':'speed','signature-trap':'metal',
 'signature-guard':'light','signature-area':'psychic'
});
export const PIXEL_PROJECTILE_KINDS=Object.freeze(Object.keys(PIXEL_PROJECTILE_FAMILIES));
export const PROJECTILE_BITMAPS=Object.freeze({
 arrow:["............",".........BBB","BBBBBBBBBBBB",".........BBB","............","............","............","............","............","............","............","............"],
 egg:["....BBBB....","..BBWWWWBB..",".BBWWWWWWBB.",".BWWWWWWWWB.","BWWWWWWWWWWB","BWWWWWWWWWWB",".BWWWWWWWWB.",".BBWWWWWWBB.","..BBWWWWBB..","...BBWWBB...","....BBBB....","............"],
 bomb:["....BBBB....","..BBWWWWBB..",".BBWWKKWWBB.","BBWWKAAKWWBB","BBWKAAAAKWBB","BBWKAAAAKWBB","BBWWKAAKWWBB",".BBWWKKWWBB.","..BBWWWWBB..","....BBBB....","...B..B.....","............"],
 skull:["....BBBB....","..BBWWWWBB..",".BWWWWWWWWB.","BWWKWWWWKWWB","BWWKWWWWKWWB","BWWWWWWWWWWB","BWWKAAKAAKWB",".BWWWWWWWWB.","..BBWWWWBB..","...BWWWWB...","....BBBB....","............"],
 bone:["............","BB..BB..BB..","BBBBBBBBBBBB","BB..BB..BB..","............","............","............","............","............","............","............","............"],
 pow:["BBBBBBBBBBBB","BWWWWWWWWWWB","BWWKKKKKKWWB","BWWKWWWWKWWB","BWWKWWWWKWWB","BWWKWWWWKWWB","BWWKKKKKKWWB","BWWWWWWWWWWB","BWWKKKKKKWWB","BWWKWWWWKWWB","BWWWWWWWWWWB","BBBBBBBBBBBB"],
boomerang:["......BBBB..","....BBBWWB..","..BBB....B..",".BB......B..","BB.......B..","BB.......B..",".BB......B..","..BBB....B..","....BBBWWB..","......BBBB..","............","............"],
 missile:["....BBBB....","...BWWWWB...","..BWWKKWWB..","BWWKAAAAKWWB","BWWKAAAAKWWB","BWWKAAAAKWWB","BWWKAAAAKWWB","BWWKAAAAKWWB","..BWWKKWWB..","...BWWWWB...","....BBBB....","...B..B....."],
 turnip:["....BBBB....","...BWWWWB...","..BWWAAAAWB..",".BWWAAAAAAWB.","BWWAAAAAAKWWB","BWWAAAAAAKWWB",".BWWAAAAAAWB.","..BWWAAAAWB..","...BWWWWB...","....BBBB....","..B...B......","...BBB........"],
 spore:["............",".....BB.....","...BBWWSBB...","..BWWKWWWB..",".BWWKAAKWWWB.","BWWAAAAAAWWS.","BWWAAAAAAWWB.",".BWWKAAKWWWB.","..BWWKWWWB...","...BBWWSBB...",".....BB.....","............"],
 tornado:[".....BB.....","....BBBB....","...BB..BB....","..BB....BB...","....BBBB.....",".....BB......","....BBBB.....","...BB..BB....","..BB....BB...","...BBBB......","....BB.......","............"],
 spring:["............","..BBBBBBBB..",".BW......WB.",".BW.BBBB.WB.","..BW....WB..","...BW..WB...","....BBBB....","....B..B.....","...BBBBBB....","..BB....BB...","............","............"],
 starburst:[".....B......","...BBWWBB...","..BWWWWWWB..","BBBWWKKWWBBB","..BWWWWWWB..","...BBWWBB...",".....B......","....BBB.....","...B...B....","..B.....B...","............","............"],
 capsule:["............","...BBBBBB...","..BWWWWWWB..",".BWWKKKKWWB.", "BWWKAAAAKWWB","BWWKAAAAKWWB","BWWKAAAAKWWB",".BWWKKKKWWB..","..BWWWWWWB...","...BBBBBB....","............","............"],
 fireball:["............",".....BB.....","....BAAB....","...BAAABB...","..BAABBBBAA..",".BAABBBBBAAB.","BAABBBBBBAABB","BAABBBBBBAABB",".BAABBBBBAAB.","..BAABBBBAA...","...BAAABB....","....BBBB....."],
 meteor:[".....BBBB...","...BBWWWWBB.","..BWWKKWWWWB.","BWWKAAAAKWWBB","BWWKAAAAKWWBB",".BWWKAAAAKWB.","..BWWKAAKWB..","...BWWWWB....","....BBBB.....",".....BB......","....BBBB.....","...BB..BB...."],
 blade:["..........BB",".........BWWB","........BWWB.",".......BWWB..","......BWWB...",".....BWWB....","....BWWB.....","...BWWB......","..BWWB.......",".BWWB........","BWWB.........","BB............"],
 leaf:[".....B......","....BBB.....","...BBWWB....","..BBWWKWB...",".BBWWKAAWB..","BBWWKAAAKWB.","BBWWKAAAKWB..",".BBWWKAAWB....","..BBWWKWB.....","...BBWWB......","....BBB.......",".....B........"],
 hammer:["............","...BBBBBB...","..BWWWWWWB..","..BWWKKWWB..","...BBBBBB...","....BBBB.....",".....BB......",".....BB......","...BBBBBB....","..BB....BB...","............","............"],
 shield:["....BBBB....","..BBWWWWBB..",".BWWKKKKWWB.","BWWKAAAAKWWB","BWWKAAAAKWWB","BWWKAAAAKWWB",".BWWKAAKWWB..","..BWWKWWB...","...BWWB.....","....BB......","............","............"],
 orb:["............","....BBBB....","..BBWWWWBB..",".BWWKKKKWWB.","BWWKAAAAKWWB","BWWKAAAAKWWB","BWWKAAAAKWWB",".BWWKKKKWWB..","..BBWWWWBB...","....BBBB.....","............","............"],
 shard:[".....B......","....BBB.....","...BWWWB....","..BWWKWWB..."," .BWWKAAKWB..".replaceAll(" ",""),"BWWKAAAAKWWB.","BBWKAAAAKWBB.","BWWKAAAAKWWB."," .BWWKAAKWB..".replaceAll(" ",""),"..BWWKWWB....","...BWWWB.....","....BBB......"],
 beam:[".....BBBB...","...BBWWWWBB.","..BWWKKKKWWB.","BWWKAAAAAAKWWB","BWWKAAAAAAKWWB","BWWKAAAAAAKWWB","BWWKAAAAAAKWWB","..BWWKKKKWWB..","...BBWWWWBB...",".....BBBB.....","....B....B....","............"],
 bolt:["....B.......","...BBB......","....BB......","...BB........","..BBB........","...BB....BB..","....BB..BBB..",".....BBBB....","......BB.....",".....BB......","....BB.......","....B........"],
 beast:["....BBBB....","..BBWWWWBB..",".BWWKKWWWWB.", "BWWKAAAAKWWBB","BWWKAAAAKWWBB","BWWKAAAKWWWB.","BWWKAAAAKWWB."," .BWWWWWWWB..".replaceAll(" ",""),"..BWWKKWWB...","...BBBBBB....","..BB....BB...","............"],
 ghost:["....BBBB....","..BBWWWWBB..",".BWWKKWWKWB.","BWWKAAAAKWWB.","BWWKAAAAKWWB.","BWWKWWKWWKWB.","BWWKAAAAKWWB.","BWWWWWWWWWWB.","BWKWBWWBWKWB.","BWWWWWWWWWWB.","..BB....BB...","............"],
 maze:["BBBBBBBBBBBB","B..B...B....B","B..BBB.BB.B..B","B.....B...B..B","BBB.BBB.BBB.BB","B...B...B....B","B.BBB.BBB.BB.B","B...B....B...B","B.B.BBBB.B.B.B","B.B....B...B.B","B...BBBBBBB..B","BBBBBBBBBBBB"],
 fist:["....BBBB....","...BWWWWB...","..BWWKKWWB..","..BWWAAAAWB.",".BWWAAAAAAWB","BWWKAAAAAAWWB","BWWKAAAAAAWWB",".BWWAAAAAAWB.","..BWWAAAAWB..","...BWWWWB...","....BBBB....","...BB..BB..."],
 rune:["....BBBB....","...BWWWWB...","..BWKAAKWB..",".BWK....KWB.","BWK..BB..KWB.","BW...BB...WB.","BW...BB...WB.","BWK..BB..KWB.",".BWK....KWB..","..BWKAAKWB...","...BWWWWB....","....BBBB....."],
 aura:["............","....BBBB....","..BBWWWWBB..",".BWWKKKKWWB.","BWWKAAAAKWWB","BWKAAAAAAKWB.","BWWKAAAAKWWB."," .BWWKKWWB...".replaceAll(" ",""),"..BBWWWWBB...","....BBBB.....","............","............"],
 wave:["............","............","..BBBB....BBBB","..BWWBB..BBWWB","...BBBWWWWBBB.","......BBB......","....BBBB....BBBB","....BWWBB..BBWWB",".....BBBWWWWBBB.","..........BBB..","............","............"],
 halo:["....BBBB....","..BB....BB..",".B........B.","B....BB....B","B...BWWB...B","B...BWWB...B","B....BB....B",".B........B.","..BB....BB..","....BBBB....","............","............"],
 sonic:["B...........","BB..........","BBB.........","BBBB........","BBBBB.......","BBBBBB......","BBBBBBB.....","BBBBBBBB....","BBBBBBBBB...","BBBBBBBBBB..","BBBBBBBBBBB.","BBBBBBBBBBBB"]
,
 gem:[".....BBBB...","...BBWWWWBB.","..BWWKKKKWWB.","..BWWKAAKWWB..","BWWKAAAAAAKWWB","BWWKAAAAAAKWWB","..BWWKAAKWWB..","..BWWKKKKWWB..","...BBWWWWBB...",".....BBBB.....","......BB......","............"],
 mask:["....BBBB....","..BBWWWWBB..",".BWWKKWWKWB.","BWWKAAAAKWWB.","BWWKAAAAKWWB.","BWKWBWWBWKWB.","BWKWBWWBWKWB.","BWWKAAAAKWWB.","..BWWKKKKWB..","..BBWWWWBB...","...BBBB......","............"]
});

export const PIXEL_PROJECTILE_SHAPES=Object.freeze({
 "hero-arrow":"arrow","hero-boomerang":"boomerang","hero-bomb":"bomb","yoshi-egg":"egg","gaster-blaster":"skull","bone-rush":"bone","pow-block":"pow",
 "samus-missile":"missile","samus-charge-shot":"capsule","samus-screw":"starburst","toad-turnip":"turnip","toad-spore":"spore","meta-tornado":"tornado",
 "spring-ring":"spring","spin-charge":"starburst","star-cannon":"starburst","spirit-bomb":"meteor","dragon-fist":"fireball","super-dragon":"fireball",
 "cross-slash":"blade","triforce-rush":"shield","titan-crash":"hammer","brave-tornado":"tornado","mewtwo-shadow-ball":"orb","geno-beam":"capsule",
 "geno-flash":"starburst","signature-beam":"capsule","signature-rush":"starburst","signature-trap":"shield","signature-guard":"shield","signature-area":"orb",
 "kamehameha":"beam","galick-gun":"beam","big-bang-attack":"gem","final-flash":"beam","dark-curse":"mask",
 "mewtwo-confusion":"aura","mewtwo-disable":"rune","sky-break":"halo","lightning-combo":"bolt",
 "hyper-barrage":"beam","primal-roar":"beast","overdrive":"halo","phantom-parade":"ghost",
 "radiant-judgment":"gem","final-explosion":"halo","super-sonic-rush":"sonic","psystrike":"aura",
 "geno-flash-cannon":"beam","final-judgment":"rune","galaxia-darkness":"blade","giga-mac":"fist",
 "maze-fever":"maze","zero-laser":"beam","final-smash":"halo","limit-break":"aura"
});

function snap(value,step=2){return Math.round(value/step)*step;}
function pixelBar(ctx,x,y,width,height,color,step=3){
 const left=snap(x,step),top=snap(y,step),right=snap(x+width,step),bottom=snap(y+height,step);
 ctx.fillStyle=color;ctx.fillRect(left,top,Math.max(step,right-left),Math.max(step,bottom-top));
}
function drawPixelProjectileTrail(ctx,p,family,radius,tick,pal,name){
 ctx.save();
 const speed=Math.max(1,Math.hypot(p.vx||0,p.vy||0)),slope=Math.max(-1.4,Math.min(1.4,(p.vy||0)/speed));
 const phase=tick%6,seed=String(name||"shot").split("").reduce((n,ch)=>n+ch.charCodeAt(0),0);
 for(let i=0;i<9;i++){
  const trail=i+1,x=snap(-radius*(.78+trail*.27)),drift=Math.sin((tick+trail+seed%5)*.42)*(1+trail*.18);
  const y=snap(-slope*trail*2+drift),size=trail<3?4:trail<6?3:2;
  if(["slash","shard","metal","crystal"].includes(family)){
   drawPixelStroke(ctx,[[x-size*2,y+size],[x+size,y-size*2]],trail%3?pal.A:pal.S,2);
   if(i%2===0)pixelBar(ctx,x-size,y+size,2,2,pal.B,2);
  }else if(["electric","ki"].includes(family)){
   drawPixelStroke(ctx,[[x-size,y+size],[x,y-size],[x+size,y],[x+size*2,y-size*2]],trail%2?pal.B:pal.S,2);
  }else if(["wind","speed","sonic"].includes(family)){
   drawPixelStroke(ctx,[[x-size*3,y+size],[x-size,y],[x+size*2,y-size]],trail%2?pal.A:pal.S,2);
  }else if(["ice","crystal"].includes(family)){
   pixelBar(ctx,x-size,y-size,size*2,size*3,trail%2?pal.B:pal.S,2);pixelBar(ctx,x-size*2,y-size*2,2,2,pal.W,2);
  }else if(["fire","magma","explosion"].includes(family)){
   drawPixelStroke(ctx,[[x,y+size*2],[x-size,y],[x+size,y-size*2],[x,y-size*3]],trail%2?pal.B:pal.S,2);pixelBar(ctx,x-size,y+size,size,size,pal.A,2);
  }else if(["psychic","arcane","rune","spectral","light","star"].includes(family)){
   const orbit=(trail%3)*Math.PI/3+tick*.18+seed*.02,offset=radius*.14;
   pixelBar(ctx,x+Math.cos(orbit)*offset,y+Math.sin(orbit)*offset,2,2,trail%2?pal.S:pal.W,2);pixelBar(ctx,x-size,y-size,size,size,pal.B,2);
  }else if(["nature","sand","bubble","water"].includes(family)){
   pixelBar(ctx,x,y-size,size,size*2,trail%2?pal.B:pal.S,2);pixelBar(ctx,x-size*2,y+size,2,2,pal.W,2);
  }else if(["dark","smoke","steam","poison","goo"].includes(family)){
   pixelBar(ctx,x-size,y-size,size*2,size*2,trail%2?pal.A:pal.B,2);if(i%2===0)pixelBar(ctx,x+size*2,y-size*2,2,2,pal.S,2);
  }else{
   pixelBar(ctx,x,y,size,size,trail%2?pal.A:pal.S,2);if((i+phase)%3===0)pixelBar(ctx,x-size*2,y+size*2,2,2,pal.W,2);
  }
 }
 ctx.restore();
}
export function drawPixelProjectile(ctx,p={},kind="impact"){
 const name=String(kind||"impact"),radius=Math.max(8,p.r||14),phase=Math.max(0,p.life||0),tick=Math.floor((p.age??phase)*18+(p.pathPhase||0)*4);
 const special=(name==="final-smash"),style=special?(p.effect||p.effectFamily||"impact"):name;
 const beamKinds=["signature-beam","geno-beam","geno-flash","kamehameha","galick-gun","final-flash","zero-laser","laser"];
 const longBurst=["star-cannon","hyper-barrage","zero-laser","geno-flash-cannon","dragon-fist","super-sonic-rush"];
 const map=[
  ["fire",/flame|fire|dragon-fist|mega-flame|dark-fire|final-explosion|brave-tornado/i],
  ["ice",/ice|blizzard|freeze/i],
  ["electric",/electric|thunder|lightning|volt|screw/i],
  ["psychic",/mewtwo|psy|confusion|disable|psystrike|galick|gravity/i],
  ["wind",/tornado|wind|cyclone|sonic|rush|boomerang|spin|spring|homing/i],
  ["nature",/yoshi|turnip|spore|leaf|vine/i],
  ["star",/star|spirit-bomb|galaxy|triforce|maze/i],
  ["dark",/dark|shadow|curse|bone|skull|gaster/i],
  ["metal",/metal|blade|arrow|missile|rock/i],
  ["light",/pow|radiant|judgment|charge-shot|final-flash|zero-laser|laser/i],
  ["explosion",/bomb|mine|explosion|impact|blast|big-bang/i],
  ["water",/water|splash|wave/i],
  ["tech",/geno|plasma|tech|seeker|samus|kamehameha|beam/i]
 ];
 const classifiedName=special?String(style):name;
 let family=special?familyOf(p.effectFamily||p.effect||classifiedName): (p.effectFamily||p.effect?familyOf(p.effectFamily||p.effect):(PIXEL_PROJECTILE_FAMILIES[name]||familyOf(name)));
 if(PIXEL_PROJECTILE_FAMILIES[classifiedName])family=PIXEL_PROJECTILE_FAMILIES[classifiedName];
 if(!P[family])for(const [candidate,re] of map)if(re.test(classifiedName)){family=candidate;break;}
 const pal=paletteFor(family,p.color,p.light),stampName=special?String(style):name;
 const beam=beamKinds.includes(name)||(special&&(p.pattern==='beam'||longBurst.some(s=>String(style).includes(s))));
 if(!beam)drawPixelProjectileTrail(ctx,p,family,radius,tick,pal,stampName);
 const shapeKey=PIXEL_PROJECTILE_SHAPES[stampName]||(["bomb","hero-bomb","samus-bomb","sticky-bomb","mine"].includes(stampName)?"bomb":"");
 const rows=PROJECTILE_BITMAPS[shapeKey]||null;
 ctx.save();ctx.shadowBlur=0;ctx.globalAlpha=.98;
 if(beam){
  const len=Math.min(210,Math.max(72,radius*6.2)),step=3+((tick%2)*1);
  for(let x=-len;x<=-radius*.36;x+=step*2){
   const progress=(x+len)/Math.max(1,len),wave=Math.sin(progress*Math.PI*5+tick*.3);
   const thickness=Math.max(step*2,step*(3+Math.round(Math.abs(wave)*2)));
   pixelBar(ctx,x,-thickness*.5,step*2,thickness,progress>.78?pal.A:pal.B,step);
   pixelBar(ctx,x,-step,step*2,step*2,pal.W,step);
  }
  for(let i=0;i<16;i++){
   const x=-len+((i*19+tick*5)%(len||1)),y=((i*11+tick*3)%17)-8;
   pixelBar(ctx,x,y,step,step,i%3===0?pal.S:pal.A,step);
  }
 }
 if(rows){
  const scale=Math.max(2,Math.min(5,Math.round(radius/8))),size=12*scale;
  if(stampName==='hero-boomerang')drawBitmapRotated(ctx,rows,0,0,scale,pal,(p.age||0)*13);else drawBitmap(ctx,rows,-size/2,-size/2,scale,pal,false);
 }else{
  const markRows=P[family]||P.impact,scale=Math.max(2,Math.min(5,Math.round(radius/9))),size=12*scale;
  if(stampName==='hero-boomerang')drawBitmapRotated(ctx,markRows,0,0,scale,pal,(p.age||0)*13);else drawBitmap(ctx,markRows,-size/2,-size/2,scale,pal,(tick&1)===1);
 }
 if(special&&p.pattern){
  const step=2,phase=(p.age||0)*.42;
  if(p.pattern==='orbit'){
   const rx=radius*1.36,ry=radius*.82;
   for(let i=0;i<36;i++){
    const a=i*Math.PI/18+phase,x=snap(Math.cos(a)*rx),y=snap(Math.sin(a)*ry);
    if(i%4!==0)pixelBar(ctx,x,y,step*2,step*2,i%3?pal.S:pal.A,step);
   }
  }else if(p.pattern==='rain'){
   for(let i=0;i<11;i++){
    const x=-radius+((i*17+tick*3)%(radius*2||1)),y=-radius*1.45+(i%3)*-5;
    pixelBar(ctx,x,y,step,Math.max(8,step*(4+i%3)),i%3?pal.A:pal.S,step);
   }
  }else if(p.pattern==='wave'||p.pattern==='sweep'){
   for(let i=0;i<18;i++){
    const x=-radius*1.5+i*radius/6,y=Math.sin(i*.62+phase*2)*radius*(p.pattern==='sweep'?.82:.42);
    pixelBar(ctx,x,y,step*2,step*2,i%4===0?pal.W:pal.S,step);
   }
  }else if(p.pattern==='boomerang'){
   for(let i=0;i<25;i++){
    const a=-1.35+i*.115+phase*.35,x=Math.cos(a)*radius*1.5,y=Math.sin(a)*radius*.82;
    pixelBar(ctx,x,y,step*2,step*2,i%3?pal.A:pal.W,step);
   }
  }else if(p.pattern==='burst'){
   for(let i=0;i<20;i++){
    const a=i*Math.PI/10+phase,r=radius*(.72+(i%3)*.22),x=Math.cos(a)*r,y=Math.sin(a)*r;
    pixelBar(ctx,x,y,step*2+(i%4===0?2:0),step*2+(i%4===0?2:0),i%3?pal.A:pal.W,step);
   }
  }else if(p.pattern==='arc'||p.pattern==='rush'){
   for(let i=0;i<9;i++){
    const x=-radius*(1.2-i*.1),y=Math.sin(i*.55+phase)*radius*.26;
    pixelBar(ctx,x,y,step*3,step*2,i%2?pal.S:pal.A,step);
   }
  }
  else if(p.pattern==='spiral'){
   for(let i=0;i<44;i++){
    const t=i/43,a=t*Math.PI*5+phase*1.8,r=radius*(.14+t*.9),x=Math.cos(a)*r,y=Math.sin(a)*r*.72;
    pixelBar(ctx,x,y,i%7===0?step*3:step*2,i%7===0?step*3:step*2,i%5===0?pal.W:i%2?pal.S:pal.A,step);
   }
  }else if(p.pattern==='cross'){
   for(let i=-12;i<=12;i++){
    const t=i*radius/18;
    pixelBar(ctx,t,t*.78,step*2,step*3,i%4===0?pal.W:pal.S,step);
    pixelBar(ctx,t,-t*.78,step*2,step*3,i%4===0?pal.A:pal.B,step);
   }
   pixelBar(ctx,0,0,step*5,step*5,pal.W,step);
  }else if(p.pattern==='column'){
   for(let i=-14;i<=14;i++){
    const y=i*radius/12,x=Math.sin(i*.8+phase)*radius*.12;
    pixelBar(ctx,x,y,step*(i%4===0?4:2),step*(i%4===0?4:2),i%5===0?pal.W:pal.S,step);
   }
   pixelBar(ctx,0,0,step*5,radius*1.55,pal.A,step);
  }else if(p.pattern==='bounce'){
   for(let i=0;i<28;i++){
    const t=i/27,x=(t-.5)*radius*2.4,y=-Math.abs(Math.sin(t*Math.PI*3+phase*.6))*radius*.9;
    pixelBar(ctx,x,y,step*(i%5===0?3:2),step*2,i%4===0?pal.W:pal.A,step);
   }
   pixelBar(ctx,0,radius*.28,step*7,step*2,pal.B,step);
  }else if(p.pattern==='drill'){
   for(let i=0;i<40;i++){
    const t=i/39,a=t*Math.PI*8+phase*2,r=radius*(.12+t*.82),x=(t-.5)*radius*1.4,y=Math.sin(a)*r*.5;
    pixelBar(ctx,x,y,step*3,step*2,i%6===0?pal.W:i%2?pal.S:pal.A,step);
   }
   pixelBar(ctx,0,0,radius*1.7,step*3,pal.W,step);
  }
 }
 // Hard-edged fragments, not a glow: deterministic from projectile age and ID.
 const seed=String(p.kind||name).split("").reduce((n,ch)=>n+ch.charCodeAt(0),0);
 for(let i=0;i<8;i++){
  const a=(i*Math.PI/4)+(tick*.11),dist=radius*(.95+(i%3)*.18),x=snap(Math.cos(a)*dist),y=snap(Math.sin(a)*dist);
  pixelBar(ctx,x,y,i%3===0?4:2,i%3===0?4:2,i%2?pal.S:pal.A,2);
 }
 if(p.fighterId)drawPixelCharacterGlyph(ctx,p.fighterId,family,p.moveName||name,tick,-8,-8,.8,pal,.96);
 ctx.restore();
}
export function drawPixelWorldEffect(ctx,e={}){
 const life=Math.max(0,Math.min(1,(e.life||0)/(e.max||1))),age=1-life;
 const intensity=Math.max(.7,Math.min(2.2,Number(e.intensity)||1));
 const radius=(14+age*52)*intensity,family=familyOf(e.effectFamily||e.effect||(e.type==="final-smash"?"star":"impact"));
 const pal=paletteFor(family,e.color||"#fff",e.light||"#fff"),tick=Math.floor(age*24),seed=String(e.id||e.kind||family).split("").reduce((n,ch)=>n+ch.charCodeAt(0),0);
 ctx.save();ctx.translate(snap(e.x||0),snap(e.y||0));ctx.globalAlpha=Math.max(.18,life);
 if(e.type==="ko"){
  const viewportHeight=ctx.canvas?.height||720;for(let y=0;y<viewportHeight;y+=6)pixelBar(ctx,-5,y,10,6,y%12===0?(e.color||"#fff"):"#293b59",2);
 }else{
  for(let ring=0;ring<3;ring++){
   const r=radius*(.3+ring*.34),segments=ring===0?20:ring===1?28:36,offset=(tick%6)*.012+ring*.07;
   for(let i=0;i<segments;i++){
    if((i+tick+ring)%3===0)continue;
    const a=i/segments*Math.PI*2+offset,x=snap(Math.cos(a)*r),y=snap(Math.sin(a)*r*.78),size=ring===2?2:ring===1?3:4;
    pixelBar(ctx,x,y,size,size,i%5===0?pal.S:i%2?pal.A:pal.B,2);
   }
  }
  drawBitmap(ctx,P[family]||P.impact,-18,-18,3,pal,(tick&1)===1);
  drawFamilyAccent(ctx,family,0,0,radius,pal,tick,seed);
  const particleCount=Math.round(32+Math.max(0,intensity-1)*18);
  for(let i=0;i<particleCount;i++){
   const a=(i*Math.PI/16)+tick*.075+(seed%9)*.02,distance=radius*(.78+(i%5)*.12);
   const x=snap(Math.cos(a)*distance),y=snap(Math.sin(a)*distance*.74),size=i%6===0?4:i%3===0?3:2;
   pixelBar(ctx,x,y,size,size,i%4===0?pal.S:i%2?pal.A:pal.B,2);
   if(i%4===0)pixelBar(ctx,x+size*2,y-size*2,2,2,pal.W,2);
  }
  if(family==="quake"||family==="sand")for(let i=0;i<9;i++){
   const x=(i-4)*Math.max(4,radius*.13),height=4+(i%3)*3;pixelBar(ctx,x,radius*.22-height,2,height,i%2?pal.A:pal.S,2);
  }
  if(e.fighterId)drawPixelCharacterGlyph(ctx,e.fighterId,family,e.type||"hit",tick,-8,-8,.95,pal,.9);
 }
 ctx.restore();
}
