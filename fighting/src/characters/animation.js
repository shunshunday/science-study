const ANIM={
 idle:{fps:5,loop:true,poses:[[0,0,0,0,0,0],[1,-2,2,-2,-1,1],[0,0,0,0,0,0],[-1,2,-2,1,2,-1]]},
 walk:{fps:10,loop:true,poses:[[0,-9,9,16,-16,0],[0,-4,4,8,-8,1],[0,6,-6,-8,8,0],[0,10,-10,-16,16,1],[0,5,-5,-7,7,0],[0,-6,6,10,-10,1]]},
 run:{fps:14,loop:true,poses:[[3,-25,13,28,-18,-2],[1,-12,20,13,-9,-4],[-2,8,28,-15,21,-2],[0,24,12,-24,16,1],[3,5,23,-7,9,3],[1,-22,15,23,-20,1]]},
 jump:{fps:9,loop:false,poses:[[-4,-45,18,15,-10,-4],[-8,-58,29,10,-14,-6],[-6,-65,34,8,-12,-6]]},
 fall:{fps:5,loop:true,poses:[[5,-25,25,35,-25,5],[3,-18,18,25,-18,3]]},
 land:{fps:12,loop:false,poses:[[7,-30,12,-12,12,3],[0,-12,8,5,-4,0],[0,0,0,0,0,0]]},
 jab:{fps:16,loop:false,poses:[[0,-35,10,4,-4,-2],[0,-78,18,5,-7,-4],[1,-112,18,-4,8,-2],[0,-40,12,0,0,0]]},
 tilt:{fps:12,loop:false,poses:[[0,-42,12,3,-4,-2],[0,-98,16,-3,9,-4],[0,-126,19,-6,12,-2],[0,-82,12,0,0,0],[0,-34,8,0,0,0]]},
 smash:{fps:10,loop:false,poses:[[0,-32,12,2,-2,0],[-3,-65,18,-5,7,-4],[-8,-145,30,-12,14,-8],[-3,-195,28,-8,10,-5],[5,-145,8,15,-18,4],[2,-65,10,8,-8,2],[0,-32,10,0,0,0]]},
 air:{fps:11,loop:false,poses:[[0,-85,15,16,-14,-4],[-5,-128,28,18,-10,-6],[1,-148,4,-15,17,2],[0,-72,-8,-7,6,1],[0,-25,10,0,0,0]]},
 specialNeutral:{fps:11,loop:false,poses:[[0,-30,5,0,0,0],[0,-75,15,-3,4,-2],[0,-115,20,-8,10,-3],[0,-90,14,-4,5,-2],[0,-30,5,0,0,0]]},
 specialSide:{fps:12,loop:false,poses:[[0,-45,15,15,-10,0],[0,-135,22,24,-18,-4],[1,-165,17,28,-20,-3],[0,-85,8,8,-5,0],[0,-35,8,0,0,0]]},
 specialUp:{fps:13,loop:false,poses:[[-4,-35,30,8,-5,-5],[-8,-70,36,16,-12,-9],[-10,-65,45,15,-13,-8],[-7,-55,35,12,-10,-6],[0,-25,15,3,-2,0]]},
 specialDown:{fps:10,loop:false,poses:[[0,25,-12,-7,7,3],[4,75,-28,-13,12,8],[8,110,-38,-15,12,11],[2,30,-12,-6,6,2]]},
 shield:{fps:7,loop:true,poses:[[0,-28,28,2,-2,-2],[1,-25,25,2,-2,-1]]},
 dodge:{fps:15,loop:false,poses:[[0,-65,40,20,-15,-4],[-10,-145,65,30,-25,-12],[-8,-175,70,28,-24,-14],[0,-65,40,10,-8,-3]]},
 hurt:{fps:12,loop:false,poses:[[0,55,-18,-6,8,5],[1,38,-8,-4,5,3],[0,15,0,0,0,0]]},
 launch:{fps:9,loop:true,poses:[[-12,130,80,25,-30,-13],[-18,160,95,42,-45,-18],[-12,95,65,20,-25,-12],[0,45,35,-5,10,-5]]},
 ledge:{fps:5,loop:true,poses:[[8,-80,-20,18,-18,7],[8,-75,-17,18,-18,7],[7,-70,-15,17,-16,7]]},
 respawn:{fps:10,loop:false,poses:[[0,-12,12,0,0,0],[-3,-25,20,4,-3,-2],[-2,-18,15,0,0,-1],[0,0,0,0,0,0]]},
 victory:{fps:7,loop:true,poses:[[0,-28,15,0,0,0],[-2,-65,30,8,-7,-2],[-4,-90,40,12,-11,-4],[-1,-45,20,3,-3,-1]]},
 ko:{fps:6,loop:false,poses:[[0,75,-30,8,-8,6],[10,110,-55,15,-18,9],[15,145,-70,20,-24,12],[18,150,-75,22,-25,14]]}
};
const idx=poses=>poses;
export function resolveAnimation(f,time=0){
 let key='idle',progress=0;
 if(!f.alive){key=f.stocks>0?'respawn':'ko';progress=f.respawn>0?1-f.respawn/1.45:0;}
 else if(f.victory){key='victory';}
 else if(f.specialAnim&&f.specialAnim.life>0){key='special'+f.specialAnim.direction[0].toUpperCase()+f.specialAnim.direction.slice(1);progress=1-f.specialAnim.life/f.specialAnim.duration;}
 else if(f.attack){key=f.attack.kind==='jab'?'jab':f.attack.kind==='tilt'?'tilt':f.attack.kind==='smash'?'smash':'air';progress=f.attack.age/(f.attack.kind==='jab'?.19:f.attack.kind==='smash'?.38:.26);}
 else if(f.dodge>0){key='dodge';progress=1-f.dodge/.25;}
 else if(f.shield>0){key='shield';progress=time*7;}
 else if(f.ledge>0){key='ledge';progress=time*5;}
 else if(f.launchTimer>0){key='launch';progress=time*9;}
 else if(f.hitTimer>0){key='hurt';progress=1-f.hitTimer/.22;}
 else if(!f.grounded){key=f.vy<-45?'jump':'fall';progress=f.vy<-45?Math.min(1,Math.max(0,(f.vy+680)/-680)):time*5;}
 else if(Math.abs(f.vx)>300){key='run';progress=time*14;}
 else if(Math.abs(f.vx)>35){key='walk';progress=time*10;}
 else{key='idle';progress=time*5;}
 const a=ANIM[key]||ANIM.idle,frame=Math.max(0,Math.min(a.poses.length-1,Math.floor(a.loop?progress%a.poses.length:progress*(a.poses.length-1))));
 return {key,frame,pose:a.poses[frame],progress,fps:a.fps};
}
export const ANIMATION_NAMES=Object.keys(ANIM);
export const ANIMATIONS=ANIM;
