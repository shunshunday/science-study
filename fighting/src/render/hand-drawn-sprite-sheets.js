import {PIXEL_CEL_STATES} from './hand-drawn-pixel-cels.js';

const sheets={mario:{url:new URL('../../assets/hand-drawn-cels/mario-32-frames.png',import.meta.url).href,columns:4,rows:8,cellWidth:56,cellHeight:72}};
const images=new Map();
function imageFor(id){
 const spec=sheets[id];if(!spec||typeof Image==='undefined')return null;
 let image=images.get(id);
 if(!image){image=new Image();images.set(id,image);image.src=spec.url;return null;}
 if(!image.complete||!image.naturalWidth)return null;
 return image;
}
function stateFor(id,state){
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
 const spec=sheets[id],pose=stateFor(id,state),image=imageFor(id);
 if(!spec||!pose||!image)return false;
 const poseIndex=PIXEL_CEL_STATES.indexOf(pose),sample=Math.max(0,Math.min(31,Math.round(sampleIndex)));
 const keyPose=Math.min(3,Math.floor(sample/8)),frameIndex=poseIndex*4+keyPose;
 const sx=(frameIndex%spec.columns)*spec.cellWidth,sy=Math.floor(frameIndex/spec.columns)*spec.cellHeight;
 if(sx+spec.cellWidth>image.naturalWidth||sy+spec.cellHeight>image.naturalHeight)return false;
 ctx.save();ctx.imageSmoothingEnabled=false;
 ctx.drawImage(image,sx,sy,spec.cellWidth,spec.cellHeight,x||0,y||0,w??spec.cellWidth,h??spec.cellHeight);
 ctx.restore();return true;
}
export const HAND_DRAWN_SPRITE_SHEETS=Object.freeze(Object.fromEntries(Object.entries(sheets).map(([id,spec])=>[id,Object.freeze({...spec,frames:spec.columns*spec.rows,states:PIXEL_CEL_STATES.length})])));
