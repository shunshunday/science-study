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
 ],
 'donkey-kong':[
 '....TTTTTT....','...TTTTTTTT...','..TTTTKKTTTT..','..TSSSTTSSSTT.','..TTSSSSSSTT..',
 '..TTTTTTTTTT..','...TTKKTTTT...','....TTTT......','...TTTTTT.....',
 '..TTTTTTTTT...','..TTTRTTTTT...','...TTTRTT.....','...TTTTTT.....',
 '..TTT..TTT.....','..TTT..TTT.....','..TTT..TTT.....','..TTT..TTT.....','...TT..TT......'
 ],
 fox:[
 '....OOOO......','...OOOOOOOO...','..OOOOKKOOOO..','..OOOWWWOOOO..','..OOWSSSWWOOO.',
 '..OOSSKSSSOOO.','...OOOOOOOOO..','....OOOOOO....','...OOOOOOOO...',
 '..OOOBBBBBBO..','..OOOBBBBBBO..','...OOOOOOOO...','...OOO..OOO....',
 '..OOO....OOO...','..OOO....OOO...','..OOO....OOO...','..OOO....OOO...','..OOO....OOO...'
 ],
 bowser:[
 '...YYYY..YYYY..','..YYGGYYYYGGYY.','.GGGGGKKGGGGGG.','.GGGSSSSSSGGG..',
 '..GGSSKKSSGG...','..GGGGGGGGGG...','.GGGGGGGGGGGG..','..GGGGGGGGGG...','...GGGGGGGG....',
 '..GGGYYYYGGG...','..GGGGYYYYGG...','...GGGGGGGG....','..GGGGGGGGGG...',
 '..GGG..GGGG.....','..GGG..GGGG.....','..GGG..GGGG.....','..TTT..TTTT.....','..TTT..TTTT.....'
 ],
 peach:[
 '.....YYYY......','....YYGYY......','...YYYYYYYY....','..YYYYKKYYYY...',
 '..SSSSSSSSSS...','..SKSSSSSSKS...','..SSSSSSSSSS...','...SSKKSSSS....',
 '....PPPPPP.....','...PPPPPPPP....','..PPPPPPPPPP...','..PPPPPPPPPP...',
 '...PPPPPPPP....','....PPPPPP.....','...PP..PP......','...PP..PP......',
 '..TT....TT.....','..TT....TT.....'
 ],
 ness:[
 '....RRRRRR....','...RRRRRRRR...','..RRRRKKRRRR..','..SSSSSSSSSS..',
 '..SKSSSSSKSS..','..SSSSSSSSSS..','...SSKKSSSS...','....BBBB......',
 '...BBBBBBBB...','..BBBBYYYYBB..','..BBBBYYYYBB..','...BBBBBBBB...',
 '...BBBBBBBB...','...BBBBBBBB...','...BB..BB......','...BB..BB......',
 '..TT....TT.....','..TT....TT.....'
 ],
 'captain-falcon':[
 '....BBBBBB....','...BBBBBBBB...','..BBBBKKBBBB..','..BBYYYYYYBB..',
 '..BBRRRRRRBB..','...BBBBBBBB...','....BBBBBB....','...BBBBBBBB...',
 '..BBBBBBBBBB..','..BBBBYYYYBB..','...BBBBBBBB...','...BBBBBBBB...',
 '...BBBBBBBB...','...BB....BB....','...BB....BB....','..BB......BB...',
 '..TT......TT...','..TT......TT...'
 ],
 jigglypuff:[
 '.......PP.....','.....PPPPPP...','....PPPPPPPP..','...PPPPPPPPPP.',
 '..PPPPKKPPPPPP.','..PPPPPPPPPPPP.','...PPPPPPPPPP.','....PPPPPPPP..',
 '.....PPPPPP....','....PPPPPPPP...','...PPPPPPPPPP..','...PPPPPPPPPP..',
 '....PPPPPPPP....','.....PPPPPP.....','....RR....RR....','....RR....RR....',
 '...RR......RR...','...............'
 ],
 marth:[
 '....BBBBBB....','...BBBBBBBB...','..BBBBKKBBBB..','..SSSSSSSSSS..',
 '..SKSSSSSKSS..','..SSSSSSSSSS..','...SSKKSSSS...','....BBBB......',
 '...BBBBBBBB...','..BBBBYYYYBB..','...BBBBBBBB...','...BBBBBBBB...',
 '...BBBBBBBB...','...BBBBBBBB...','...BB..BB......','...BB..BB......',
 '..TT..TT.......','..TT..TT.......'
 ],
 'dr-mario':[
 '....WWWWWW....','...WWWWWWWW...','..WWWWKKWWWW..','..SSSSSSSSSS..',
 '..SKSSSSSKSS..','..SSSSSSSSSS..','...SSKKSSSS...','....WWRR......',
 '...WWWRRRW....','..WWWWRRRRW...','...WWWWWWWW...','...WWWWWWWW...',
 '...WWWWWWWW...','..WWWWWWWWWW..','..WW..WW.......','..WW..WW.......',
 '..TT..TT.......','..TT..TT.......'
 ],
 pichu:[
 '...YY....YY...','..YYY....YYY..','..YYYY..YYYY..','...YYYYYYYY...',
 '...YYKKYYKKY...','..YYYYYYYYYY..','..YYYRYYYYYY..','...YYYYYYYY...',
 '....YYYYYY.....','...YYYYYYYY....','...YYYYYYYY....','....YYYYYY.....',
 '.....YYYY......','.....YYYY......','....YY..YY.....','....YY..YY.....',
 '...YY....YY....','..............'
 ],
 falco:[
 '....BBBBBB....','...BBBBBBBB...','..BBBBKKBBBB..','..BBOWWWWBBB..',
 '..BBWWWWWWBB..','...BBBKKBBBB...','....BBBBBB....','...BBBBBBBB...',
 '..BBBBBBBBBB..','..BBBBYYYYBB..','...BBBBBBBB...','...BBBBBBBB...',
 '...BBBBBBBB...','...BB..BBBB....','...BB..BBBB....','..BB....BBBB...',
 '..TT....TT.....','..TT....TT.....'
 ],
 ganondorf:[
 '....PPPPPP....','...PPPPPPPP...','..PPPPKKPPPP..','..SSSSSSSSSS..',
 '..SKSSSSSKSS..','..SSSSSSSSSS..','...SSKKSSSS...','....PPYY......',
 '...PPYYYYPP....','..PPPPYYYYPP...','..PPPPPPPPPP...','..PPPPYYYYPP...',
 '...PPPPPPPP....','...PPPPPPPP....','..PP..PP.......','..PP..PP.......',
 '..TT..TT.......','..TT..TT.......'
 ],
 mewtwo:[
 '......PP......','.....PPPP.....','....PPPPPP....','...PPPKKPPPP...',
 '..PPPPPPPPPP..','..PPPLLLLPPPP.','...PPPPPPPPPP.','....PPPPPPPP..',
 '....PPKKPP.....','...PPPPPPPP....','..PPPPPPPPPP...','..PPPPPPPPPP...',
 '...PPPPPPPP....','....PPPPPP.....','....PP..PP.....','...PP....PP....',
 '..PP......PP...','..PP......PP...'
 ],
 'mr-game-watch':[
 '.....KKKK.....','....KKKKKK....','...KKKKKKKK...','...KKWWKKKK...',
 '...KKWWKKKK...','...KKKKKKKK...','....KKKKKK....','.....KKKK.....',
 '....KKKKKK.....','...KKKKKKKK....','...KKKKKKKK....','....KKKKKK.....',
 '.....KKKK......','.....KKKK......','....KK..KK......','....KK..KK......',
 '...KK....KK.....','...KK....KK.....'
 ],
 'meta-knight':[
 '....BBBBBB....','...BBBBBBBB...','..BBBBKKBBBB..','..BBYYYYYYBB..',
 '..BBYWWWWYBB..','...BBWWWWBB...','...BBBBBBBB...','....BBBBBB....',
 '...BBBBBBBB....','..BBBBBBBBBB...','..BBPPPPPPBB...','...PPPPPPPP....',
 '...PPPPPPPP....','..BBBBBBBBBB...','..BB..BB........','..BB..BB........',
 '..TT..TT........','..TT..TT........'
 ],
 wario:[
 '....YYYYYY....','...YYYYYYYY...','..YYYYKKYYYY..','..SSSSSSSSSS..',
 '..SKSSSSSKSS..','..SSSSSSSSSS..','...SSKKSSSS...','....YYYY......',
 '...YYYYYYYY....','..YYYYPPPPYY...','..YYYYPPPPYY...','...YYYYYYYY....',
 '...YYYYYYYY....','..YYYYYYYYYY...','..YY..YY........','..YY..YY........',
 '..TT..TT........','..TT..TT........'
 ]
};
for(const [id,rows] of Object.entries(CEL_ROWS)){
 if(rows.length!==18||rows.some(row=>row.length<14||row.length>16||(row.length>14&&!row.endsWith('.'.repeat(row.length-14)))))throw new Error('Invalid 14x18 authored pixel cel: '+id);
}
const CEL_PALETTES={
 mario:{R:'#d93632',B:'#24518f',S:'#efbd91',K:'#182235',Y:'#f2ce55',T:'#634536',W:'#fff0d5'},
 luigi:{G:'#27834f',B:'#294f94',S:'#efbd91',K:'#182235',Y:'#f2ce55',T:'#634536',W:'#fff0d5'},
 link:{G:'#328852',B:'#28538f',S:'#efc59a',K:'#182235',Y:'#e4c65e',T:'#715039',W:'#f8f0d9'},
 samus:{O:'#c36a37',C:'#a8dce7',T:'#214d71',Y:'#f1cf61',K:'#182235',W:'#f2efe3'},
 yoshi:{G:'#62ad45',W:'#fff4de',O:'#e58b37',K:'#182235',R:'#d74e4e'},
 kirby:{P:'#e88cb3',R:'#c74c58',K:'#392735',W:'#fff0dc'},
 pikachu:{Y:'#f1cd43',R:'#d84d52',K:'#272437',W:'#fff3d9'},
 'donkey-kong':{T:'#6d432e',K:'#241a17',S:'#bd865a',R:'#b12e30',Y:'#e4bd53',W:'#f1dfc2'},
 fox:{O:'#c7753e',K:'#253044',S:'#e2b58f',W:'#eee6d5',B:'#4b85b9'},
 bowser:{G:'#519343',K:'#253021',S:'#d77f4d',Y:'#e1c453',T:'#78503a'},
 peach:{Y:'#eecb73',G:'#4a9a67',K:'#403044',S:'#f1c5a0',P:'#e78cae',T:'#8a5a47'},
 ness:{R:'#c84946',K:'#27314a',S:'#e7b48d',B:'#3866a3',Y:'#eccb65',T:'#634536'},
 'captain-falcon':{B:'#3265a2',K:'#1b2335',Y:'#e5bd4f',R:'#bd4949',T:'#674a3c'},
 jigglypuff:{P:'#e99dbd',K:'#463046',R:'#cc555e',W:'#fff1e0'},
 marth:{B:'#3d69a8',K:'#1e2638',S:'#edc29d',Y:'#e8c55b',T:'#664b3b'},
 'dr-mario':{W:'#f4f1e8',K:'#263247',S:'#edbd91',R:'#c84c4d',B:'#426fa5',T:'#674734'},
 pichu:{Y:'#f1d447',K:'#282538',R:'#d94b56',W:'#fff0d3'},
 falco:{B:'#426b9f',K:'#202a40',O:'#d9914a',W:'#e6e6dc',Y:'#e6c35b',T:'#78604c'},
 ganondorf:{P:'#644b86',K:'#282438',Y:'#d6b34e',G:'#3d5947',S:'#bd8866',T:'#47333a'},
 mewtwo:{P:'#a58acb',K:'#4b4261',L:'#ded2e8',W:'#f5eff8'},
 'mr-game-watch':{K:'#182235',W:'#f5f0dc',R:'#cd5054',Y:'#d7bb58'},
 'meta-knight':{B:'#536a9b',K:'#202337',Y:'#d7b75c',W:'#ece9df',P:'#4b4275',T:'#564238'},
 wario:{Y:'#eacb4a',K:'#30243a',S:'#efbe91',P:'#70499b',T:'#56402e'},
 sonic:{B:'#226dbb',K:'#17253d',R:'#d84245',W:'#fff6e4',S:'#edc29a'}
};
export const PIXEL_CEL_STATES=['idle','walk','jump','jab','smash','special-neutral','hurt','victory'];
export const FIGHTER_CEL_IDS=Object.freeze(Object.keys(CEL_ROWS));
function shiftRow(row,offset){return offset>0?'.'.repeat(offset)+row.slice(0,14-offset):offset<0?row.slice(-offset)+'.'.repeat(-offset):row;}
function frameGrid(id,state,frame){
 const rows=CEL_ROWS[id].map(row=>row.length>14?row.slice(0,14):row);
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
