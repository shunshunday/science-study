export const STAGE = {
 width:960,height:540,blast:{left:-95,right:1055,top:-145,bottom:690},
 platforms:[
  {x:130,y:454,w:700,h:28,kind:'main'},
  {x:290,y:342,w:165,h:16,kind:'float'},
  {x:505,y:280,w:165,h:16,kind:'float'},
  {x:70,y:385,w:115,h:14,kind:'float'},
  {x:775,y:385,w:115,h:14,kind:'float'}
 ],
 spawn:[{x:330,y:410},{x:630,y:410},{x:455,y:220},{x:505,y:220}]
};
export function platformBelow(f,platforms,oldY){return platforms.find(p=>f.x+f.w/2>p.x&&f.x-f.w/2<p.x+p.w&&oldY+f.h/2<=p.y+8&&f.y+f.h/2>=p.y&&f.vy>=0&&f.dropTimer<=0);}