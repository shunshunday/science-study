import {fighter} from '../catalog/fighters.js';
export function createCpu(level){return {level:Math.max(1,Math.min(9,level|0)),think:0,action:0};}
export function cpuInput(self,allies,dt,state){
 const L=state.level;state.think-=dt;if(state.think>0)return {};
 state.think=L===9?.008:Math.max(.045,.72-L*.073);
 const foes=allies.filter(f=>f.alive&&f.slot!==self.slot&&(self.team===-1||f.team!==self.team));
 if(!foes.length)return {};
 const target=foes.sort((a,b)=>Math.abs(a.x-self.x)-Math.abs(b.x-self.x))[0],dx=target.x-self.x,dy=target.y-self.y,dist=Math.abs(dx),dir=Math.sign(dx)||1;
 const out={left:dx< -18,right:dx>18,up:dy< -95,down:dy>90,dash:dist>170&&L>=4};
 if((self.fsMeter||0)>=100&&L>=4)out.finalSmash=true;
 if(self.y>500||((self.x<80||self.x>1200)&&self.y>380)){out.jump=self.jumps<2;out.special=self.specialCd<.1;out.up=true;return out;}
 if(target.attack&&dist<125&&L>=8&&self.dodge<=0){out.dodge=true;return out;}
 if(target.attack&&dist<90&&L>=5&&Math.random()<.18+L*.07){out.shield=true;return out;}
 if(dist<68){
  if(L>=4&&self.grabCooldown<=0&&Math.random()<.035+L*.006)out.grab=true;
  if(target.damage>85&&L>=5)out.kick=true;else out.punch=true;
  if(L>=6&&self.comboTimer>0)out.punch=true;
 }else if(dist<340&&self.specialCd<.05&&L>=3&&Math.random()<.14+L*.075)out.special=true;
 if(L===9&&target.attackCd>0&&dist<120&&self.attackCd<=.01){if(target.damage>75)out.kick=true;else out.punch=true;}
 const own=fighter(self.id);
 if(own.archetype==='zoner'&&dist>170&&dist<420&&self.specialCd<.05)out.special=true;
 if(own.archetype==='heavy'&&dist<100&&target.damage>60)out.kick=true;
 return out;
}