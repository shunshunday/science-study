// Original low-resolution character pixel designs. Each 14x18 glyph is authored
// as a fixed pixel grid; live pose phases produce the 32 reviewable cel samples.
const CEL_ROWS={
 mario:[
 '....RRRRRR....','...RRRRRRRR...','..RRRRKKRRRR..','..SSSSSSSSSS..',
 '..SKSSSSSKSS..','..SSSSSSSSSS..','...SSKKSSSS...','....RRRR......',
 '...RRRRRRR....','..RRRRRRRRR...','..RRRYYYRRR...','...BBBBBB.....',
 '...BBBBBB.....','..BBBBBBBB....','..BB..BB.......','..BB..BB.......',
 '..TT..TT.......','..TT..TT.......'
 ],
 luigi:[
 '....GGGGGG....','...GGGGGGGG...','..GGGGKKGGGG..','..SSSSSSSSSS..',
 '..SKSSSSSKSS..','..SSSSSSSSSS..','...SSKKSSSS...','....GGGG......',
 '...GGGGGGG....','..GGGGGGGGG...','..GGGYYYGGG...','...BBBBBB.....',
 '...BBBBBB.....','..BBBBBBBB....','..BB..BB.......','..BB..BB.......',
 '..TT..TT.......','..TT..TT.......'
 ],
 link:[
 '....GGGGGGG...','...GGGGGGGGG..','..GGGGKKGGGG..','..SSSSSSSSSS..',
 '..SKSSSSSKSS..','..SSSSSSSSSS..','...SSKKSSSS...','....GGGG......',
 '...GGGGGGG....','..GGGGGGGGG...','..GGGYYYGGG...','...GGGGGG.....',
 '...GGGGGG.....','..GGGGGGGG....','..BB..BB.......','..BB..BB.......',
 '..TT..TT.......','..TT..TT.......'
 ],
 samus:[
 '....OOOOOO....','...OOOOOOOO...','..OOOCCCOOOO..','..OCCCTTCCCO..',
 '..OCTTTTTTCO..','..OOOCCCCOOO..','...OOCCCCOO...','....OOOO......',
 '...OOOOOOOO...','..OOOOYYYYOO..','..OOOYYYYOOO..','...OOOOOOOO...',
 '...OOOOOOOO...','..OOOOOOOOOO..','..OO..OO.......','..OO..OO.......',
 '..TT..TT.......','..TT..TT.......'
 ],
 yoshi:[
 '.....GGGG.....','...GGGGGGGG...','..GGGGGGGGGG..','..GGWWGGGGGG..',
 '.GGGWWWWGGGG..','.GGGWWWWWWGG..','..GGGGGGGGGG..','...GGGGGGGG...',
 '....GGGGGG.....','...GGGGGGGG....','..GGGGGGGGGG...','..GGGGGGGGGG...',
 '...GGGGGGGG....','...GGGGGGGG....','..GG..GG.......','..GG..GG.......',
 '..OO..OO.......','..OO..OO.......'
 ],
 kirby:[
 '......PP......','....PPPPPP....','...PPPPPPPP...','..PPPPPPPPPP..',
 '..PPPPPPPPPP..','..PPPPPPPPPP..','...PPPPPPPP...','....PPPPPP....',
 '...RRPPPPPP....','..RRRPPPPPPP...','...PPPPPPPP....','...PPPPPPPP....',
 '...PPPPPPPP....','....PPPPPP.....','...RR....RR....','...RR....RR....',
 '....RR..RR.....','...............'
 ],
 pikachu:[
 '...YY....YY...','...YY....YY...','...YY....YY...','...YYYYYYYY...',
 '..YYYYYYYYYY..','..YYYYKKYYYY..','..YYYYYYYYYY..','...YYYYYYYY...',
 '...YYRYYYYYY...','...YYYYYYYYY...','....YYYYYYY....','...YYYYYYYYY...',
 '..YYYYYYYYYYY..','..YYY....YYY...','..YY......YY...','..YY......YY...',
 '..YY......YY...','........YY.....'
 ],
 sonic:[
 '....BBBB......','...BBBBBBB....','..BBBBBBBBBB..','..BBKKBBBBBB..',
 '.BBBKKBBBBBBB.','.BBBBBBBBBBBB.','..BBBBBBBBBB..','...BBBBBBBB...',
 '....BBBBBBBB...','...BBBBBBBBB...','..BBBBBBBBBB...','..BBBBBBBBBB...',
 '...BBBBBBBB....','...BB..BBBB....','..RRR..RRRR....','..RRR..RRRR....',
 '...WW...WW.....','...WW...WW.....'
 ]
};
for(const [id,rows] of Object.entries(CEL_ROWS)){
 if(rows.length!==18||rows.some(row=>row.length!==14&&!(row.length===15&&row.endsWith('.'))))throw new Error('Invalid 14x18 authored pixel cel: '+id);
}
const CEL_PALETTES={
 mario:{R:'#d93632',B:'#24518f',S:'#efbd91',K:'#182235',Y:'#f2ce55',T:'#634536',W:'#fff0d5'},
 luigi:{G:'#27834f',B:'#294f94',S:'#efbd91',K:'#182235',Y:'#f2ce55',T:'#634536',W:'#fff0d5'},
 link:{G:'#328852',B:'#28538f',S:'#efc59a',K:'#182235',Y:'#e4c65e',T:'#715039',W:'#f8f0d9'},
 samus:{O:'#c36a37',C:'#a8dce7',T:'#214d71',Y:'#f1cf61',K:'#182235',W:'#f2efe3'},
 yoshi:{G:'#62ad45',W:'#fff4de',O:'#e58b37',K:'#182235',R:'#d74e4e'},
 kirby:{P:'#e88cb3',R:'#c74c58',K:'#392735',W:'#fff0dc'},
 pikachu:{Y:'#f1cd43',R:'#d84d52',K:'#272437',W:'#fff3d9'},
 sonic:{B:'#226dbb',K:'#17253d',R:'#d84245',W:'#fff6e4',S:'#edc29a'}
};
export const PIXEL_CEL_STATES=['idle','walk','jump','jab','smash','special-neutral','hurt','victory'];
export const FIGHTER_CEL_IDS=Object.freeze(Object.keys(CEL_ROWS));
function shiftRow(row,offset){return offset>0?'.'.repeat(offset)+row.slice(0,14-offset):offset<0?row.slice(-offset)+'.'.repeat(-offset):row;}
function frameGrid(id,state,frame){
 const rows=CEL_ROWS[id].map(row=>row.length===15?row.slice(0,14):row);
 const cycle=Math.floor((frame%32)/8),upper=(cycle===0?0:cycle===1?1:cycle===2?0:-1);
 if(state==='idle'||state==='victory'){
  for(let y=0;y<7;y++)rows[y]=shiftRow(rows[y],upper);
 }
 if(state==='walk'||state==='run'||state==='dash'){
  rows[14]=shiftRow(rows[14],cycle===0?-1:cycle===2?1:0);
  rows[15]=shiftRow(rows[15],cycle===0?1:cycle===2?-1:0);
  rows[16]=shiftRow(rows[16],cycle===1?-1:cycle===3?1:0);
 }
 if(state==='jump'||state==='doubleJump'||state==='fall'){
  rows[14]=shiftRow(rows[14],-1);rows[15]=shiftRow(rows[15],1);
  rows[16]=shiftRow(rows[16],-1);rows[17]=shiftRow(rows[17],1);
 }
 if(state==='jab'||state.startsWith('attack-')||state.startsWith('special-')){
  for(let y=7;y<12;y++)rows[y]=shiftRow(rows[y],cycle===0?0:cycle===1?1:cycle===2?2:1);
 }
 if(state==='smash'||state.startsWith('smash')){
  for(let y=6;y<13;y++)rows[y]=shiftRow(rows[y],cycle===0?-1:cycle===1?0:cycle===2?2:1);
  rows[3]=shiftRow(rows[3],cycle===2?1:0);
 }
 if(state==='hurt'||state==='launch'||state==='ko'){
  for(let y=4;y<15;y++)rows[y]=shiftRow(rows[y],cycle%2?1:-1);
 }
 return rows;
}
export function drawAuthoredPixelCel(ctx,id,state,sampleIndex,x,y,w,h,facing=1){
 if(!CEL_ROWS[id])return false;
 const frame=Math.max(0,Math.min(31,Math.round(sampleIndex))),pose=state==='special-side'||state==='special-up'||state==='special-down'?'special-neutral':state;
 const rows=frameGrid(id,pose,frame),palette=CEL_PALETTES[id],sx=(w||56)/56,sy=(h||72)/72;
 ctx.save();ctx.imageSmoothingEnabled=false;ctx.translate(x||0,y||0);ctx.scale(sx*(facing<0?-1:1),sy);
 for(let r=0;r<rows.length;r++)for(let c=0;c<14;c++){
  const key=rows[r][c],color=palette[key];if(!color)continue;
  ctx.fillStyle=color;ctx.fillRect(c*4,r*4,4,4);
 }
 ctx.restore();return true;
}
export const HAND_DRAWN_PIXEL_CEL_COVERAGE=Object.freeze(Object.fromEntries(FIGHTER_CEL_IDS.map(id=>[id,Object.freeze([...PIXEL_CEL_STATES]) ])));
export const HAND_DRAWN_PIXEL_CELS_PER_FIGHTER=PIXEL_CEL_STATES.length*4;
export const HAND_DRAWN_PIXEL_CEL_COUNT=FIGHTER_CEL_IDS.length*HAND_DRAWN_PIXEL_CELS_PER_FIGHTER;
