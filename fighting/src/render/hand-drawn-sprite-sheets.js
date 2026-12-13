import {PIXEL_CEL_STATES} from './hand-drawn-pixel-cels.js';

const sheets={mario:{url:new URL('../../assets/hand-drawn-cels/mario-32-frames.png',import.meta.url).href,columns:4,rows:8,cellWidth:56,cellHeight:72}};
const images=new Map(),processedImages=new Map();
function imageFor(id){
 const spec=sheets[id];if(!spec||typeof Image==='undefined')return null;
 let image=images.get(id);
 if(!image){image=new Image();images.set(id,image);image.src=spec.url;return null;}
 if(!image.complete||!image.naturalWidth)return null;
 return image;
}
// The legacy Mario sheet uses palette colour #121c2c for its outer matte.
// Remove only edge-connected matte pixels so the dark outline inside the sprite stays intact.
function transparentEdgeMatte(source){
 if(typeof document==='undefined')return source;
 const cached=processedImages.get('mario');
 if(cached)return cached;
 const canvas=document.createElement('canvas');canvas.width=source.naturalWidth;canvas.height=source.naturalHeight;
 const ctx=canvas.getContext('2d',{willReadFrequently:true});ctx.imageSmoothingEnabled=false;ctx.drawImage(source,0,0);
 const image=ctx.getImageData(0,0,canvas.width,canvas.height),pixels=image.data,w=canvas.width,h=canvas.height,total=w*h;
 const isMatte=index=>pixels[index*4+3]>0&&Math.abs(pixels[index*4]-18)<=1&&Math.abs(pixels[index*4+1]-28)<=1&&Math.abs(pixels[index*4+2]-44)<=1;
 const visited=new Uint8Array(total),queue=new Int32Array(total);let head=0,tail=0;
 const add=index=>{if(index<0||index>=total||visited[index]||!isMatte(index))return;visited[index]=1;queue[tail++]=index;};
 for(let x=0;x<w;x++){add(x);add((h-1)*w+x);}
 for(let y=0;y<h;y++){add(y*w);add(y*w+w-1);}
 while(head<tail){
  const index=queue[head++];pixels[index*4+3]=0;
  const x=index%w,y=(index/w)|0;
  if(x>0)add(index-1);if(x+1<w)add(index+1);if(y>0)add(index-w);if(y+1<h)add(index+w);
 }
 ctx.putImageData(image,0,0);processedImages.set('mario',canvas);return canvas;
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
 const spec=sheets[id],pose=stateFor(id,state),source=imageFor(id);
 if(!spec||!pose||!source)return false;
 const image=id==='mario'?transparentEdgeMatte(source):source;
 const poseIndex=PIXEL_CEL_STATES.indexOf(pose),sample=Math.max(0,Math.min(31,Math.round(sampleIndex)));
 const keyPose=Math.min(3,Math.floor(sample/8)),frameIndex=poseIndex*4+keyPose;
 const sx=(frameIndex%spec.columns)*spec.cellWidth,sy=Math.floor(frameIndex/spec.columns)*spec.cellHeight;
 if(sx+spec.cellWidth>image.naturalWidth||sy+spec.cellHeight>image.naturalHeight)return false;
 ctx.save();ctx.imageSmoothingEnabled=false;
 ctx.drawImage(image,sx,sy,spec.cellWidth,spec.cellHeight,x||0,y||0,w??spec.cellWidth,h??spec.cellHeight);
 ctx.restore();return true;
}
export const HAND_DRAWN_SPRITE_SHEETS=Object.freeze(Object.fromEntries(Object.entries(sheets).map(([id,spec])=>[id,Object.freeze({...spec,frames:spec.columns*spec.rows,states:PIXEL_CEL_STATES.length})])));
