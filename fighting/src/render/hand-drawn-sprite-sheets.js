import {FIGHTER_CEL_IDS,PIXEL_CEL_STATES,authoredPixelCelFrame,CEL_PALETTES} from './hand-drawn-pixel-cels.js';

// Each roster member receives a separate 4x8 pixel-cel atlas. The 32 frames are
// derived from that fighter's own authored 14x18 pixel design and state-specific
// pose transformations; they are generated cels, not individually hand-painted frames.
const CELL_W=72,CELL_H=92,COLUMNS=4,ROWS=8,PIXEL=5;
const specs=Object.fromEntries(FIGHTER_CEL_IDS.map(id=>[id,Object.freeze({
 columns:COLUMNS,rows:ROWS,cellWidth:CELL_W,cellHeight:CELL_H,frames:32,states:PIXEL_CEL_STATES.length
})]));
const images=new Map();
function svgFor(id){
 const palette=CEL_PALETTES[id]||{},nodes=[];
 for(let stateIndex=0;stateIndex<PIXEL_CEL_STATES.length;stateIndex++){
  const state=PIXEL_CEL_STATES[stateIndex];
  for(let frame=0;frame<4;frame++){
   const rows=authoredPixelCelFrame(id,state,frame*8);
   const ox=(frame%4)*CELL_W+1,oy=stateIndex*CELL_H+1;
   for(let y=0;y<rows.length;y++)for(let x=0;x<14;x++){
    const color=palette[rows[y][x]];
    if(color)nodes.push('<rect x="'+(ox+x*PIXEL)+'" y="'+(oy+y*PIXEL)+'" width="'+PIXEL+'" height="'+PIXEL+'" fill="'+color+'"/>');
   }
  }
 }
 return '<svg xmlns="http://www.w3.org/2000/svg" width="'+(CELL_W*COLUMNS)+'" height="'+(CELL_H*ROWS)+'" viewBox="0 0 '+(CELL_W*COLUMNS)+' '+(CELL_H*ROWS)+'">'+nodes.join('')+'</svg>';
}
function imageFor(id){
 if(!specs[id]||typeof Image==='undefined')return null;
 let image=images.get(id);
 if(!image){
  image=new Image();images.set(id,image);
  image.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svgFor(id));
  return null;
 }
 if(!image.complete||!image.naturalWidth)return null;
 return image;
}
function stateFor(state){
 if(state==='walk'||state==='run'||state==='dash')return 'walk';
 if(state==='jump'||state==='doubleJump'||state==='fall')return 'jump';
 if(state==='victory')return 'victory';
 if(state==='hurt'||state==='launch'||state==='ko')return 'hurt';
 if(state.startsWith('special-'))return 'special-neutral';
 if(state.startsWith('attack-'))return state.includes('smash')?'smash':'jab';
 if(state.startsWith('jab')||state==='rapid'||state==='dash-attack'||state.startsWith('strong')||state.startsWith('air'))return state.includes('smash')?'smash':'jab';
 if(state.startsWith('smash'))return 'smash';
 return PIXEL_CEL_STATES.includes(state)?state:null;
}
export function drawHandDrawnSpriteSheetCel(ctx,id,state,sampleIndex,x,y,w,h){
 const spec=specs[id],pose=stateFor(state),source=imageFor(id);
 if(!spec||!pose||!source)return false;
 const poseIndex=PIXEL_CEL_STATES.indexOf(pose),sample=Math.max(0,Math.min(31,Math.round(sampleIndex)));
 const keyPose=Math.min(3,Math.floor(sample/8)),frameIndex=poseIndex*4+keyPose;
 const sx=(frameIndex%spec.columns)*spec.cellWidth,sy=Math.floor(frameIndex/spec.columns)*spec.cellHeight;
 ctx.save();ctx.imageSmoothingEnabled=false;
 ctx.drawImage(source,sx,sy,spec.cellWidth,spec.cellHeight,x||0,y||0,w??spec.cellWidth,h??spec.cellHeight);
 ctx.restore();return true;
}
export const HAND_DRAWN_SPRITE_SHEETS=Object.freeze(specs);
