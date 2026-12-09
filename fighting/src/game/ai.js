import {getCharacter} from '../data/characters.js';
export function createAI(level=5){return {level:Math.max(1,Math.min(9,Number(level)||5)),think:0,strafing:0,lastAction:0};}
export function thinkAI(f,foes,dt,ai){
 const level=ai.level,delay=level===9?.005:Math.max(.03,.62-level*.065);
 ai.think-=dt;if(ai.think>0)return {};
 ai.think=delay;const alive=foes.filter(x=>x.alive&&x.slot!==f.slot);if(!alive.length)return {};
 const target=alive.sort((a,b)=>Math.abs(a.x-f.x)-Math.abs(b.x-f.x))[0];
 const dx=target.x-f.x,dy=target.y-f.y,dist=Math.abs(dx),dir=Math.sign(dx)||1;
 const high=target.damage>=80,edge=f.x<145||f.x>815;
 const out={left:dx< -22,right:dx>22,up:dy< -90,down:dy>95,dash:level>=5&&dist>170};
 if(f.y>470||edge&&f.y>430){out.jump=f.jumps<2;out.special=level>=4&&f.specialCd<.05&&!!out.up;return out;}
 if(level===9&&target.attack&&dist<145&&f.dodge<=dt){out.dodge=true;return out;}
 if(level===9&&target.attack&&dist<105){out.shield=true;return out;}
 if(level>=7&&level<9&&target.attack&&dist<125&&f.shield<=0&&Math.random()<.35+(level-7)*.2){out.dodge=true;return out;}
 if(level>=4&&level<9&&dist<100&&target.attack&&Math.random()<.18+(level-4)*.1){out.shield=true;return out;}
 if(f.grounded&&f.jumps===0&&Math.random()<.025*level)out.jump=true;
 if(dist<70){
  if(high&&level>=5){out.kick=f.attackCd<=dt;out.up=target.y<f.y-15;}
  else out.punch=f.attackCd<=dt;
  if(level>=6&&f.combo>=1&&f.comboTimer>0&&f.attackCd<=dt)out.punch=true;
 }else if(dist<270&&f.specialCd<.05&&level>=3&&Math.random()<.25+level*.06){out.special=true;}
 if(target.y>f.y+45&&level>=6)out.down=true;
 const c=getCharacter(f.charId);
 if(c.id==='sans'&&dist<160&&f.specialCd<.05&&level>=5)out.special=true;
 if(c.id==='pikachu'&&high&&dist<300&&f.specialCd<.05)out.special=true;
 if(c.id==='gojo'&&dist<300&&f.specialCd<.05&&level>=7)out.special=true;
 if(c.id==='chronos'&&dist>100&&dist<360&&f.specialCd<.05)out.special=true;
 if(level===9&&dist<120&&target.attackCd>0&&f.attackCd<=dt){if(high)out.kick=true;else out.punch=true;}
 return out;
}