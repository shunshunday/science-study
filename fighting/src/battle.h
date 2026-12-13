#pragma once
#include "audio.h"
struct Battle;
void displayInstruments(Battle& g);
enum Phase{SCRAMBLE,SPECIAL,BREACH,DUEL,RETURN,WIN,LOST};
struct Pilot{
 bool fire=false,secondary=false,chase=false,accel=false,brake=false,boost=false,evade=false,pulse=false,cycle=false;
 float yaw=0,pitch=0,strafe=0,roll=0;
};
struct Ship{
 int model=0,team=0,id=0,prey=-1,serial=0;
 V p=O,vel=O,dest=O;Q q=ID;
 float size=1,hp=0,maxHP=1,hit=0,fire=0,decision=0,respawn=0,stun=0,life=0,bank=0;
 bool marked=false;
 V strike=Z;float wave=0;
 bool live()const{return hp>0;}
 V forward()const{return q*F;}
 float radius()const{return size*(model==CORE?43.f:model==TITAN?9:7);}
};
struct WakePoint{V p=O,dir=F;float w=0,time=-1;};
struct Beam{V p,vel,prev;float age,ttl,power;int owner,to,serial,team;bool homing;WakePoint last;float clearSpan=0;};
struct Particle{V p,v,c;float size,age,ttl,s;int kind;};
struct JetTrail{V p,end,c,dir,tangent;float r,previous,life,t,gap;};
struct Landmark{M model;int kind;V p;float size,r;V origin;Q orient;};
struct Trap{V p,end;float age,ttl;int kind;bool hurt;};
struct Debris{V p,v,axis;float size,age,ttl;};
struct StarMap{
 int mission=0,craft=0,difficulty=1,mode=0,count=132;
 bool hangar=true;
 int livery=0;
};
struct Battle{
 StarMap map;
 RNG rng,fxRand;
 vector<Ship> units;
 vector<Beam> shots;vector<Particle> sparks;vector<JetTrail> trails;vector<Landmark> props;vector<Trap> traps;vector<Debris> debris;
 Phase phase=SCRAMBLE;
 int score=0,kills=0,combo=0,best=0,stock=2,phaseKills=0,wave=1,required=7,target=-1,selectID=-1,currentSerial=-1,credits=0,pads=0,streakHits=0,fired=0;
 float renderLag=0,time=0,flight=0,phaseTime=0,hurt=0,rattle=0,hit=0,hitLock=0,shield=100,lastDamage=0,burst=0,speed=145,boost=0,fuel=1,roll=0,rollT=0,rollCD=0,pulseCD=0,invinc=0;
 float lock=0,rocketCD=0,blink=0,comboT=0,noticeT=0,radioT=0,dodgeX=1,bank=0,warning=0,bossFire=0,largeGun=0,flyby=0,fade=0,finTime=0,damageDir=0,passTimer=0;
 float friendly=100,damageQuota=0,extraction=0,shipAngle=0,backing=0,tag=0;
 V boss,port,home,gate,launchP,travel,shakeV=O;
 Q bossQ=ID,view=ID;
 string radio,call,notice,result;
 bool skipped=false;
 bool collapseView()const{return phase==RETURN&&!isDemo&&!cinematic&&phaseTime<2.37f&&!skipped;}
 bool manual=false,cloak=false,cinematic=false,isDemo=false,shooting=false;
 int timer=0,npcCount=0,gateIndex=0; V hoops[5]{}; float objectiveTime=0;
 Ship& me(){return units[0];}
 bool live(int i)const{return i>=0&&i<(int)units.size()&&units[i].live();}
 bool ended()const{return phase>=WIN;}
 bool run()const{return phase==SPECIAL&&zone()>0&&!front();}
 bool active()const{return !ended()&&flight>=0&&live(0);}
 float power()const{return map.craft==0?1.f:map.craft==1?.81f:1.32f;}
 float turn()const{return map.craft==0?2.29f:map.craft==1?2.96f:1.79f;}
 int zone()const{return map.mission;}
 float maxSpeed()const{return map.craft==1?535.f:map.craft==2?360.f:440.f;}
 void say(string sender,string text,float seconds=4.6f){
  call=sender;radio=text;radioT=seconds;if(!isDemo)audio.play(RADIO,.13f,1.08f);
 }
 void ping(string text,float sec=2.f){notice=text;noticeT=sec;}
 void emit(int sound,V p,float amp,float rate=1,float fall=550){
  if(isDemo)return;
  V r=p-cam.eye;float d=length(r);if(d>fall*5)return;
  audio.play(sound,amp/(1+sq(d/fall)),rate,d>1?dot(r/d,cam.right)*.92f:0);
 }
 void part(V p,V vel,V c,float r,float t,int kind,float seed=0){
  if(sparks.size()<7500)sparks.push_back({p,vel,c,r,0,t,seed,kind});
 }
 void flash(V p,float r,bool hot=false){
  part(p,O,hot?V(2.91,.51,.073):V(.24,1.13,2.87),r,.14,0);
  for(int j=0;j<6;j++)part(p,fxRand.dir()*fxRand.v(19,82),hot?V(6,1.6,.14):V(2,3,4),.56,fxRand.v(.11,.42),1);
 }
 void explode(V p,float r,V inherited=O,bool quiet=false){
  if(!quiet)emit(r>=45?HEAVY:BOOM,p,r>=45?.98f:.78f,fxRand.v(.79f,1.23f),r>=45?1300:620);
  rattle=glm::max(rattle,sat(2*r/(34+length(p-me().p))));
  part(p,O,{8,2.81,.64},r*2.7f,.41f,0);
  if(r>203||r<57&&fxRand.i(9)==0)part(p,O,{1.6,.43,.14},r*5.7,.42,5);
  part(p,O,{2.62,1.13,.38},r*7.5,.36,6);
  for(int i=0;i<(r>25?17:8);i++){
   V d=fxRand.dir();float f=fxRand.v(.45,1);
   part(p+d*r*.21f,d*r*fxRand.v(.24,.61)+inherited*.22f,V(1,.91,.92)*(r>64?.77f:1.f),r*f,fxRand.v(.83,1.83),3,fxRand.v(0,19));
  }
  for(int i=0;i<(r>30?47:28);i++)
   part(p+fxRand.dir()*r*.23f,fxRand.dir()*r*fxRand.v(.64,5.8)+inherited*.26f,{6.5,1.83,.24},fxRand.v(.4,.93)*sqrtf(r)*.25f,fxRand.v(.33,1.6),1);
  for(int i=0;i<8;i++)debris.push_back({p,fxRand.dir()*r*fxRand.v(.66,3.1)+inherited*.46f,fxRand.dir(),r*fxRand.v(.029,.128),0,fxRand.v(1.6,4.1)});
 }
 #include "wing.inl"
 #include "front.inl"
 #include "routing.inl"
 #include "wake.inl"
 #include "cover.inl"
 void spawn(int i,bool start=false,bool elite=false){
  Ship& a=units[i];int serial=a.serial+1;
  a=Ship{};a.serial=serial;a.id=i;a.team=i%2;
  a.model=(a.team?FIEND:0)+(elite?2:rng.i(8)<4?0:rng.i(2)+1);
  a.marked=elite;
  a.size=(elite?3.11f:rng.v(1.24,1.78))*(a.model==TITAN?1.22f:1.f);
  a.maxHP=a.hp=(elite?179.f:a.model==TITAN?119:a.model==STING?51:82)*(a.team?1:1.13f);
  float side=a.team?-1.f:1.f;
  if(map.mode&&a.team){a.maxHP*=1.f+.055f*std::min(wave-1,12);a.hp=a.maxHP;}
  a.p=V(rng.v(-1790,1790),rng.v(-650,750),rng.v(-490,390)+side*(start?680.f:2190.f));
  if(i<31&&start)a.p=V(rng.v(-580,580),rng.v(-235,294),a.team?rng.v(-691,127):rng.v(680,1290));
  if(elite)a.p=V(rng.v(-740,740),rng.v(-181,280),start?-1530.f:-1890.f)+rng.dir()*311.f;
  if(start&&i==1)a.p={88,59,421};
  if(start&&i==3)a.p={-81,-43,281};
  if(start&&(i==2||i==4))a.p=V(i==2?79:-86,-24,1360);
  a.q=face(unit(V(0,0,-side)+rng.dir()*.32f));a.vel=a.forward()*rng.v(103,196);a.fire=rng.v(.17,1.91);
  a.dest=a.p+a.vel*4.f;
  if(!isDemo&&wingID(i)){
   assignWing(a);
   if(start&&map.hangar){
    a.p=home+slotOf(i)+F*67.f;a.q=ID;a.vel=F*78.f;
   }
  }
 }
 V bossPoint(V local){return boss+bossQ*local;}
 void addBody(int model,V p,float scale,Q rot,float rad){
  props.push_back({pose(p,rot,scale),model,p,scale,rad*scale,p,rot});
 }
 void init(StarMap m,bool demo=false,unsigned seed=472418){
  *this=Battle{};map=m;isDemo=demo;rng.u=seed+177*m.mission;fxRand.u=seed+920;
  stock=m.difficulty==0?4:m.difficulty==1?2:1;
  flight=demo||!m.hangar?0:-4.6f;

  boss=V(35,63,-2140);bossQ=angleAxis(PI+.33f,Y);
  if(zone()==1){boss=V(157,-74,-2180);bossQ=angleAxis(PI-.21f,Y);}
  if(zone()==2){boss=V(0,25,-2365);bossQ=angleAxis(PI,Y);}
  if(front()){boss=V(0,0,-2470);bossQ=angleAxis(PI,Y);}
  port=V(-735,-202,1020);home={0,0,1770};gate=V(0,25,-1420);
  launchP={0,0,2035};travel=V(0,0,-1);
  required=m.mode?12:m.mission==0?14:m.mission==1?6:16;
  npcCount=m.count;
  units.resize(npcCount+1+9);auto& a=me();a.hp=a.maxHP=m.craft==2?186:m.craft==1?86:120;a.model=m.craft;a.serial=1;
  a.p=flight<0?launchP:home;a.q=view=ID;speed=148;
  for(int i=1;i<=npcCount;i++)spawn(i,true,!m.mode&&m.mission==1&&i%2&&i<=11);
  for(int i=0;i<9;i++){auto& b=units[1+npcCount+i];b.id=1+npcCount+i;b.team=1;b.model=CORE;}
  addBody(ARK,port,1.54,angleAxis(.49f,Y),395);
  addBody(zone()==2?TENDER:TRIDENT,zone()==0?V(696,218,411):zone()==1?V(1239,-311,980):V(-1115,137,90),1.05,angleAxis(.67f,Y)*angleAxis(.2f,Z),395);
  addBody(REAVER,zone()==0?V(-956,107,-542):zone()==1?V(-1172,-267,-1701):V(-1741,383,-1726),1.08,angleAxis(PI-.98f,Y)*angleAxis(-.13f,Z),439);
  addBody(ECLIPSE,zone()==0?V(1210,-240,-861):zone()==1?V(815,299,-1265):V(1152,87,114),1.26,angleAxis(PI+.42f,Y),439);
  for(int i=0;i<42;i++){
   int types[]={TRIDENT,ECLIPSE,ARK,REAVER,TENDER,TRIDENT,REAVER,ARK,TENDER,REAVER};int model=types[(i+zone())%10];float s=rng.v(.61,2.17);
   V p=rng.dir()*rng.v(3200,9700);p.y*=.55f;
   if(abs(p.x)<1750&&p.z>-3400&&p.z<2600)p.x+=p.x<0?-1720:1720;
   addBody(model,p,s,face(unit(-p+V(rng.v(-2530,2530),rng.v(-400,400),rng.v(-2200,2200)))),405);
  }
  if(zone()==2)addBody(HALO,gate,1,angleAxis(PI*.5f,X),812);
  if(front())assembleLine();
  int ast=front()?1650:zone()==1?915:zone()==2?180:115;
  for(int i=0;i<ast;i++){
   float a=rng.v(0,TW),r=rng.v(zone()==1?550.f:3100.f,7900.f);
   V p(cosf(a)*r,rng.v(-650,650)+cosf(a)*r*.28f,sinf(a)*r);
   float s=rng.v(6,zone()==1?171:70);
   if(front()){
    p=V(cosf(a)*r,0,sinf(a)*r);
    p.y=-(p.x*.331f+p.z*.347f)*1.14f+rng.v(-276,276);
    p.y-=1365;
    s*=rng.v(.11,.86);
   }
   if(r<2750)s*=.43;
   if(abs(p.x)<405&&abs(p.y)<260)continue;
   if(zone()==1&&p.x>700&&p.x<2020&&abs(p.z)<1380&&abs(p.y)<380&&s>26)continue;
   addBody(ROCK+rng.i(CHIP-ROCK),p,s,angleAxis(a,rng.dir()),1.35);
  }
  indexRocks();
  for(int i=1;i<=npcCount;i++)guideAround(units[i],0.f);
  shakeV=O;
  if(!isDemo){
   if(flight<0)audio.play(LAUNCH,.74f,.88f);
   say("KITE   /   02",m.mode?"遊撃宙域に到着。帰投命令はない。":zone()==0?"発進を許可する。直掩隊と合流し、敵機を迎撃せよ。":zone()==1?"赤い標識は重攻撃機だ。母艦への接近を阻止せよ。":front()?"味方四隻を守れ。敵巡洋艦の橙色の発光部を狙う。":"軌道環の外周に敵影。制宙権を奪回せよ。",front()?9.f:6.f);
  }
 }
 int choose(bool next=false){
  if(front()&&next&&phase<DUEL){
   int n=int(units.size());
   for(int k=1;k<=n;k++){
    int j=(target+k+n)%n;
    if(units[j].live()&&units[j].team&&units[j].marked)return j;
   }
  }
  V d=me().forward();float best=-1.e9f;int k=-1;
  for(int i=1;i<(int)units.size();i++){
   auto& a=units[i];if(!a.live()||!a.team||(next&&i==target))continue;
   V dp=a.p-me().p;float r=length(dp);float f=dot(unit(dp),d);
   float val=f*2.9f-std::min(2.f,r*.00059f)+(a.marked?1.23f:0)+(a.model==CORE?(phase==DUEL?2.7f:1.24f):0);
   if(r<48)val-=1.f;
   if(a.marked&&!run()&&!map.mode)val+=phase==SCRAMBLE?4.4f:8.f;
   if(val>best){best=val;k=i;}
  }
  return k;
 }
 V lead(const Ship& a,V from,float projectile){
  V dp=a.p-from;float t=length(dp)/projectile;
  t=length(dp+a.vel*t)/projectile;return a.p+a.vel*t;
 }
 void lockOn(float dt,Pilot& input){
  if(!live(target)||currentSerial!=units[target].serial){target=-1;manual=false;}
  int candidate=choose(input.cycle);
  if(input.cycle||target<0||(!manual&&!input.chase&&hitLock<=0&&candidate>=0&&candidate!=target&&dot(unit(units[target].p-me().p),me().forward())<.974f)){
   if(candidate!=target&&candidate>=0){target=candidate;currentSerial=units[target].serial;lock=0;hitLock=.14f;}
   manual=input.cycle;
  }
  if(target>=0){
   V dp=units[target].p-me().p;
   bool valid=dot(me().forward(),unit(dp))>.805&&mag(dp)<sq(2450);
   lock=sat(lock+dt*(valid?2.67f:-2.f));
  }else lock=0;
 }
 void fire(Ship& a,int i,V pos,V velocity,float damage,bool rocket=false){
  int serial=live(i)?units[i].serial:0;
  shots.push_back({pos,velocity,pos,0,rocket?4.65f:1.73f,damage,a.id,i,serial,a.team,rocket});
 }
 void scoreHit(Ship& a){
  if(ended())return;
  if(a.model!=CORE){
   kills++;if(phase==SCRAMBLE&&(map.mode||zone()!=1||a.marked))phaseKills++;
  }
  combo=comboT>0?combo+1:1;comboT=5.2f;best=std::max(best,combo);
  credits=(a.model==CORE?800:a.marked?450:a.model==TITAN?240:125)*std::min(combo,5);
  score+=credits;blink=1.43f;
  shield=std::min(100.f,shield+(a.model==CORE?31:12));
  if(me().live())me().hp=std::min(me().maxHP,me().hp+3.5f);
 }
 void hurtPilot(float delta,V source){
  if(ended()||collapseView()||!active()||invinc>0||rollT>.09||isDemo)return;
  delta*=map.difficulty==0?.49f:map.difficulty==1?.8f:1.21f;
  float d=std::min(shield,delta);shield-=d;me().hp-=delta-d;
  if(d>0){me().wave=1;me().strike=unit(inverse(me().q)*(source-me().p),Z);}
  if(hurt<.32)audio.play(HIT,.34f,rng.v(.89,1.13));
  if(lastDamage<.14f||delta>16){V local=inverse(view)*(source-me().p);damageDir=atan2f(local.x,local.y);}
  hurt=.53f;lastDamage=3.65f;rattle=std::max(rattle,.23f);
  if(me().hp<=0){
   explode(me().p,35,me().vel);me().respawn=2.47f;combo=0;
   if(stock==0){finish(false,"予備機が尽きた");return;}
   stock--;say("CONTROL","機体喪失。予備機を緊急発進。",2.35f);
  }
 }
 void finish(bool success,string reason){
  if(ended())return;
  phase=success?WIN:LOST;result=reason;finTime=0;noticeT=radioT=0;
  if(!isDemo){audio.track(success?VICTORY:-1);audio.play(success?PULSE:HEAVY,.7f,success?1.f:.63f);}
 }
 void hurtNPC(Ship& a,float n,bool player,bool alliedBarrage=false){
  if(!a.live())return;
  if(player&&a.model==CORE&&length(a.p-me().p)>1720.f){if(noticeT<=0)ping("OUT OF RANGE",1.2);return;}
  if(!player&&!alliedBarrage&&(a.marked||a.model==CORE))n=std::min(n*.25f,std::max(0.f,a.hp-21.f));
  a.hp-=n;a.hit=.16f;
  if(player&&a.model!=CORE&&a.hp>0){
   a.strike=unit(inverse(a.q)*(me().p-a.p),Z);a.wave=1;
  }
  if(player){hit=.174f;streakHits++;if(tag<=0){audio.play(HIT,.118f,1.91f);tag=.14f;}}
  if(a.hp<=0){
   if(player)scoreHit(a);
   explode(a.p,a.model==CORE?102.f:a.size*17.f,a.vel);
   a.respawn=rng.v(1.3,4.8);if(a.model==CORE||phase==SPECIAL&&(zone()==0||front())&&a.marked)pads--;
  }
 }
 void objective(Ship& a,V p,float health,float s){
  a.p=p;a.hp=a.maxHP=health;a.size=s;a.marked=true;a.hit=0;a.serial++;
 }
 void nextPhase(){
  phaseTime=0;target=-1;manual=false;phaseKills=0;
  if(map.mode){
   wave++;required=7+wave*2;stock=std::min(4,stock+(wave%3==0));me().hp=me().maxHP;shield=100;
   ping(fmt("WAVE  %02d",wave));say("KITE   /   02","増援を確認。こちらも機体の補給を受けた。");
   return;
  }
  if(phase==SCRAMBLE){
   phase=SPECIAL;
   if(zone()==0){
    pads=3;ping("BLACK FLIGHT",2.5);
    for(int j=0;j<3;j++){
     int i=1+j*2;spawn(i,false,true);auto& b=units[i];b.p=V(-945+j*820,440-j*152,-1530-j*232);b.model=FIEND+j;b.size=2.6f;b.maxHP=b.hp=367+j*68;
    }
    say("KITE   /   02","敵の精鋭三機が急接近。橙の目標を優先して叩く。");
   }else{
    gateIndex=0;objectiveTime=0;pads=5;
    for(auto& b:units)b.marked=false;
    if(zone()==1){
     hoops[0]={1050,170,1050};hoops[1]={1780,150,151};hoops[2]={1380,-230,-721};hoops[3]={376,-513,-1167};hoops[4]={-510,-123,-1286};
     ping("RESCUE SIGNAL",2.6);
     say("CONTROL","漂流する救難ビーコンを五つ回収せよ。青い環に接近すれば回収できる。",6);
    }else{
     hoops[0]={-1160,426,660};hoops[1]={-186,-372,1366};hoops[2]={518,311,637};hoops[3]={612,78,-563};hoops[4]=gate;
     ping("RUN THE GATE",2.6);
     say("KITE   /   02","進入経路を送る。五つの青い環を順番に抜けて、要塞を突破しろ！",6);
    }
   }
  }else if(phase==SPECIAL){
   phase=BREACH;pads=zone()==0?3:4;
   for(int j=0;j<pads;j++){
    float a=TW*j/pads+.78f;
    V p=zone()==2?gate+V(cosf(a)*654,sinf(a)*654,91):bossPoint(j<2?V(j?291:-291,119,-147):j==2?V(0,202,318):V(0,-158,163));
    if(zone()==1)p=bossPoint(V((j%2?1.f:-1.f)*212,j<2?191:-191,-226));
    if(front())p=bossPoint(V((j%2?1.f:-1.f)*220,j<2?315:-315,-206));
    objective(units[npcCount+1+j],p,front()?589:zone()==1?360:311,front()?1.13f:1.03f);
   }
   bossFire=3;ping("BREAK THE SHIELD",3.1);
   say("CONTROL",zone()==2?"軌道環に発光点が四つ。全て破壊して艦隊を通せ。":zone()==1?"精錬要塞の四つの炉を止めろ。橙の印が目標だ。":"敵旗艦の防壁を解除する。橙色の発光部を全て狙え。");
  }else if(phase==BREACH){
   phase=DUEL;pads=1;bossFire=2.2;
   objective(units[npcCount+6],bossPoint({0,0,4}),zone()==0?1050:zone()==1?1370:front()?3090:1680,1.86);
   ping("CORE EXPOSED",2.7);
   say("KITE   /   02","防壁が消えた。中央のコアを撃て！　赤い予告線に注意！");
  }else if(phase==DUEL){
   phase=RETURN;score+=3000;bossFire=0;extraction=0;traps.clear();
   ping("EVACUATE",2.8);say("CONTROL","連鎖崩壊が始まる。旗艦から 1,800 m 離脱せよ！");
   explode(boss,283);audio.play(THUNDER,1,.73f);
  }
 }

 void player(Pilot input,float dt){
  auto& a=me();
  if(flight<0){
   float u=sat((flight+4.6f)/4.6f);
   a.p=launchP+F*(265*u*u*u);speed=173*u*u;invinc=1.7;boost=ease((u-.39f)*1.74f);
   if(flight+dt>=0){audio.play(BOOST,.57f,1.24f);ping("WEAPONS FREE",1.65f);}
   return;
  }
  if(!a.live()){
   if(a.respawn<=0){a.p=home;a.q=view=ID;bank=rollT=0;speed=156;a.hp=a.maxHP;shield=100;invinc=4;target=-1;lock=0;fuel=1;lastDamage=0;hurt=0;}
   return;
  }
  if(lastDamage<=0)shield=std::min(100.f,shield+12.5f*dt);
  if(rollT<=0&&input.evade&&rollCD<=0){
   rollT=.69f;rollCD=map.craft==1?1.65f:2.73f;dodgeX=input.strafe<0?-1.f:1.f;
   audio.play(PASS2,.38f,1.49f);
  }
  if(input.pulse&&pulseCD<=0){
   pulseCD=map.craft==2?8.5f:11;
   audio.play(PULSE,.88f);rattle=.47f;invinc=glm::max(invinc,.62f);
   part(a.p,O,V(.23,1.9,3.4),570,.74,7);shield=glm::min(100.f,shield+25.f);
   for(auto& p:shots)if(p.team&&mag(p.p-a.p)<sq(600))p.ttl=0;
   for(auto& b:units)if(b.team&&b.live()&&mag(b.p-a.p)<sq(535)){
    b.stun=3.f;flash(b.p,28);hurtNPC(b,27*power(),true);
   }
  }
  lockOn(dt,input);
  float vBoost=input.boost&&fuel>.001f?1.f:0.f;
  if(vBoost>0)fuel=glm::max(0.f,fuel-dt*.257f);else if(!input.boost)fuel=sat(fuel+dt*.188f);
  if(vBoost>0&&boost<.08f)audio.play(BOOST,.46f,1.22f);
  boost=mix(boost,vBoost,1-expf(-dt*6));
  float cruise=input.brake?32.f:input.accel?233.f:153.f;
  if(map.craft==1)cruise*=1.21f;if(map.craft==2)cruise*=.88f;
  bool seek=input.chase&&(live(target)||phase==RETURN||run());
  V wanted=F,slide=O;
  if(seek){
   V aim=run()?hoops[gateIndex]:phase==RETURN?a.p+unit(a.p-boss)*4000.f:lead(units[target],a.p,1790);
   wanted=unit(aim-a.p);float dist=length(a.p-aim);
   if(dist<550&&!input.accel&&!run())cruise=glm::min(cruise,clamp((dist-130)*.47f,16.f,242.f));
   if(dist>1590&&!input.brake)cruise=244;
   if(!run()&&phase!=RETURN&&units[target].model==CORE&&!input.accel&&!input.boost){
    float standoff=phase==DUEL?646.f:478.f;
    cruise=clamp((dist-standoff)*1.06f,0.f,cruise);
   }
   if(run())cruise=263;
   if(abs(input.strafe)<.02f&&!input.boost&&rollT<=0)
    slide=clearRoute(a.p,aim,run()?-7-gateIndex:phase==RETURN?-21:target,dt);
   else{detour=O;routeWait=0;}
   if(dot(view*F,wanted)<.28)cruise=glm::min(cruise,83.f);
  }
  if(!seek){detour=O;routeWait=0;}
  speed=mix(speed,mix(cruise,maxSpeed(),boost),1-expf(-dt*3.77f));
  float yaw=input.yaw,pitch=input.pitch;
  float mx=turn()*(1.f-.29f*boost)*dt;
  if(seek){
   V d=inverse(view)*wanted;
   yaw+=atan2f(d.x,-d.z)*.98f;pitch+=asinf(clamp(d.y,-1.f,1.f))*.98f;
   yaw*=1-expf(-dt*10.5f);pitch*=1-expf(-dt*10.5f);
  }
  yaw=clamp(yaw,-mx,mx);pitch=clamp(pitch,-mx,mx);
  view=normalize(view*angleAxis(-yaw,Y)*angleAxis(pitch,X)*angleAxis(-input.roll*2.46f*dt,Z));
  float lean=atan2f((view*X).y,(view*Y).y);
  if(abs(input.roll)<.01&&abs((view*F).y)<.978&&rollT<=0)
   view=normalize(view*angleAxis(-lean*(1.f-expf(-1.31f*dt)),Z));
  bank=mix(bank,-yaw/mx*.83f-input.strafe*.31f,1-expf(-dt*6.7f));
  roll=rollT>0?ease(rollT/.69f)*TW*dodgeX:0;
  a.q=normalize(view*angleAxis(bank+roll,Z));
  V f=a.forward(),right=view*X;
  V v=f*speed+slide+right*(input.strafe*88+(rollT>0?dodgeX*335*sinf(rollT/.69f*PI):0));
  a.vel=mix(a.vel,v,1-expf(-dt*(rollT>0?13:7.8f)));
  a.p+=a.vel*dt;
  if(mag(a.p)>sq(4870)){
   if(warning<=0){ping("RETURN TO ORBIT");warning=3;}
   if(mag(a.p)>sq(5580)){
    view=face(-a.p);a.p=unit(a.p)*5360.f;a.vel=view*F*210.f;
   }
  }
  shooting=input.fire;
  int to=target;float dotMin=map.difficulty==0?.94f:.972f;
  if(input.fire&&a.fire<=0){
   float vel=1790;
   V w=a.p+f*1850.f;
   if(live(to)){
    V q=lead(units[to],a.p,vel);V rel=q-a.p;
    if(dot(unit(rel),f)>dotMin||length(rel)<90)w=q;else to=-1;
   }else to=-1;
   int cnt=map.craft==2?4:2;
   for(int i=0;i<cnt;i++){
    V p=a.p+(a.q*X)*((i%2?1.f:-1.f)*(map.craft==1?2.6f:map.craft==0?5.24f:i<2?7.96f:3.14f))+f*4.7f;
    fire(a,to,p,unit(w-p)*vel,(map.craft==1?6.5f:map.craft==2?9.6f:9.f));
    part(p,a.vel,V(.27,1.27,2.53),2.7,.066,0);fired++;
   }
   a.fire=map.craft==2?.219f:map.craft==1?.097f:.138f;
   audio.play(SHOT,map.craft==2?.34f:.27f,rng.v(.94,1.27)*(map.craft==2?.76f:map.craft==1?1.22f:1.f));
   hitLock=.19f;
  }
  if(input.secondary&&rocketCD<=0&&lock>=.99f&&live(target)){
   int count=map.craft==2?5:3;
   for(int n=0;n<count;n++){
    V v=unit(f+(view*X)*(.32f*(n-(count-1)*.5f))+(view*Y)*(n%2?.17f:-.18f));
    fire(a,target,a.p+v*8.f,v*388.f,33,true);
   }
   rocketCD=map.craft==2?3.47f:2.71f;lock=0;audio.play(BURST,.56f,.61f);
  }
 }
 void ai(Ship& a,float dt){
  if(!a.live()){
   if(a.respawn<=0){
    spawn(a.id);
    if(wingID(a.id)&&wingOrder==2&&active()&&live(target)&&!run()&&phase<RETURN)a.prey=target;
   }
   return;
  }
  a.life+=dt;if(a.stun>0){a.stun-=dt;a.p+=a.vel*dt;a.vel*=expf(-1.4f*dt);return;}
  if(wingID(a.id)&&!isDemo&&!cinematic&&active()){
   if(wingOrder){steerWing(a,dt);return;}
   if(map.hangar&&flight<2.3f){
    float s=a.id==2?-1.f:1.f,u=ease(flight/2.3f);
    a.vel=mix(F*78.f,view*F*247.f+view*X*s*139.f+Y*44.f,u);
    a.p+=a.vel*dt;
    a.q=normalize(slerp(a.q,face(unit(a.vel))*angleAxis(-s*u*.74f,Z),1-expf(-dt*5.f)));
    return;
   }
  }
  bool siege=a.marked&&phase==SCRAMBLE&&zone()==1&&!map.mode;
  bool hunter=a.team&&(a.id%(map.mode?std::max(8,24-2*wave):front()?30:22)==1||phase==SPECIAL&&a.marked&&(!front()||a.model==STING))&&!isDemo;
  a.decision-=dt;
  if(a.decision<=0||!live(a.prey)){
   a.decision=rng.v(.62,1.87);
   int k=-1;float score=1e12;
   for(int i=1+a.team;i<=npcCount;i+=2){
    Ship& b=units[i];if(!b.live()||a.team==b.team)continue;
    V rel=b.p-a.p;float dist=mag(rel);
    float val=dist*(1.31f-.54f*dot(a.forward(),unit(rel)))*rng.v(.84,1.16);
    if(val<score){score=val;k=i;}
   }
   if(hunter&&active()&&a.life>.6f)k=0;
   a.prey=k;a.dest=rng.dir()*rng.v(250,1210);a.dest.y*=.37f;
  }
  V wish=a.dest;float dist=1e6;
  bool has=live(a.prey);
  if(has){
   Ship& b=units[a.prey];dist=length(b.p-a.p);
   if(dist>177)wish=lead(b,a.p,690.f);
   else wish=a.p+a.forward()*428.f+a.dest*.4f;
  }
  if(a.life<1.7f)wish=a.p+a.forward()*500.f;
  if(siege){
   wish=port+V(sinf(a.id*1.82f)*210,78,47);
   if(length(a.p-wish)<260){
    friendly-=map.difficulty==0?12:19;explode(a.p,64);a.p.z=-2060;a.p.x=rng.v(-905,551);a.life=0;
    say("CONTROL","母艦が被弾！　重攻撃機を最優先で止めろ。",2.7);
   }
  }
  if(front()&&phase==SPECIAL&&a.marked&&a.model!=STING){
   int k=nearestHull(a.p,0);
   if(k>=0){
    auto& hull=props[k];has=false;
    wish=hull.p+V((a.id%4==1?1:-1)*133,121,-36);
    dist=length(a.p-wish);
    if(dist<530)wish=hull.p+unit(a.p-hull.p)*670.f+a.dest*.71f;
    if(dist<1420&&a.fire<=0){
     capitalHit(a.p,hull.p+fxRand.dir()*81.f,true);
     takeFleetDamage(k,1.53f);a.fire=2.95f;
    }
   }
  }
  if(mag(a.p)>sq(3240)&&!hunter)wish=O;
  V f=a.forward();V goal=unit(wish-a.p);
  for(int j=0;j<5;j++){
   V p=j==4?boss:props[j].p;
   V q=a.p+f*108.f-p;float r=j==4?358:198;
   if(mag(q)<sq(r)&&!siege)goal=unit(goal+unit(q)*1.74f);
  }
  float turnRate=a.model==TITAN?.97f:a.model==STING?1.98f:1.41f;
  V lateral=goal-f*dot(goal,f);
  V d=unit(f+unit(lateral,a.q*X)*glm::min(turnRate*dt,acosf(clamp(dot(f,goal),-1.f,1.f))));
  a.bank=mix(a.bank,clamp(dot(a.q*X,goal)*-2.f,-1.24f,1.24f),dt*2.7f);
  a.q=normalize(face(d)*angleAxis(a.bank,Z));
  float s=siege?(map.difficulty==0?48:66):(a.model==TITAN?112:a.model==STING?224:163)*(dist<320?.84f:1.13f);
  a.vel=mix(a.vel,d*s,1-expf(-dt*4.4f));a.p+=a.vel*dt;
  if(has&&a.fire<=0&&dist<1720){
   auto& b=units[a.prey];V dir=unit(lead(b,a.p,810)-a.p);
   if(dot(dir,f)>(siege?-.1:.72)){
    float spread=a.prey==0?(map.difficulty==2?.029f:.041f):.027f;
    for(float side:{1.f,-1.f})fire(a,a.prey,a.p+a.q*X*side*4.f*a.size,unit(dir+rng.dir()*rng.v(.004,spread))*810.f,a.prey==0?6.f:7.8f);
    a.fire=rng.v(.25,.64)*(a.prey==0?1.34f:1.f);
    if(dist<540&&rng.i(6)==0)emit(BURST,a.p,.21f,rng.v(.66,1.16),408);
   }else a.fire=.09f;
  }
  float dst=mag(a.p-me().p);
  if(flyby<=0&&dst<sq(165)&&dot(a.vel-me().vel,a.p-me().p)<0&&mag(a.vel-me().vel)>sq(138)){
   emit(rng.i(2)?PASS1:PASS2,a.p,.5f,rng.v(.85,1.24),291);flyby=1.16f;
  }
 }
 void ordnance(float dt){
  for(auto& b:shots){
   b.age+=dt;b.prev=b.p;
   bool seek=live(b.to)&&units[b.to].serial==b.serial;
   if(b.homing){
    if(seek){
     V next=unit(lead(units[b.to],b.p,884)-b.p);
     float v=std::min(926.f,length(b.vel)+1292*dt);
     b.vel=unit(mix(unit(b.vel),next,1-expf(-dt*(b.age<.25?5.2f:19.f))))*v;
    }
    if(timer%2==0)stream(b.last,b.p,unit(b.vel),V(1.18,.445,.156),1.56,.49,dt);
   }
   b.p+=b.vel*dt;
   if(b.ttl<=0||b.power==0||obstructed(b,dt))continue;
   auto test=[&](int k){
    Ship& a=units[k];if(!a.live()||a.team==b.team)return false;
    float r=a.radius()+(b.homing?14:b.owner==0?4:k==0?2:1);
    V d=b.p-b.prev,pre=a.p-b.prev;
    if(mag(pre-d*sat(dot(d,pre)/glm::max(.001f,mag(d))))>r*r)return false;
    if(!k)hurtPilot(b.power*(map.mode?1.f+.067f*std::min(wave,10):1.f),b.prev);else{
     bool cover=wingOrder&&wingID(b.owner)&&!a.marked&&a.model!=CORE&&a.team&&phase<RETURN;
     hurtNPC(a,b.power,b.owner==0||cover);
     if(cover&&!a.live())wingAssists++;
    }
    if(b.owner==0||!k||rng.i(3)==0)flash(b.p,b.homing?38.f:13.f,a.team);
    b.ttl=0;return true;
   };
   if(seek&&test(b.to))continue;
   if(b.owner==0&&!b.homing)for(int i=1;i<(int)units.size();i++)if(test(i))break;
   if(b.power>0&&b.team&&b.to!=0&&mag(b.p-me().p)<sq(22))test(0);
  }
  std::erase_if(shots,[](auto& a){return a.age>=a.ttl;});
 }

 void environment(float dt){
  auto& a=me();
  // Orbits are analytic so radar, traces, contact and rendering share the same transform.
  for(int i=0;i<(int)props.size();i++){
   auto& obj=props[i];
   if(obj.kind==HALO||i<8&&front()&&ended())continue;
   if(obj.kind>=ROCK&&obj.kind<CHIP){
    if(mag(obj.p-a.p)<sq(1460.f+obj.size*9))
     obj.model=pose(obj.p,obj.orient*angleAxis((i%2?-.045f:.033f)*time,Y),obj.size);
    continue;
   }
   float v=i==0?.022f:i<4?.04f:.024f;
   float k=time*v,dir=(i%2)?1.f:-1.f;float amount=i==0?177.f:i<4?288.f:575.f;
   obj.p=obj.origin+obj.orient*V((1-cosf(k))*amount*.24f*dir,sinf(.63f*k)*43*dir,-sinf(k)*amount);
   obj.model=pose(obj.p,obj.orient*angleAxis(.28f*sinf(k*.81f)*dir,Y)*angleAxis(.084f*sinf(k)*dir,Z),obj.size);
  }
  if(front())fleetStep(dt);
  port=props[0].p;
  auto avoid=[&](V p,float r){
   V d=a.p-p;float l=length(d);if(l>=r)return;
   V n=unit(d);a.p=p+n*r;
   if(dot(a.vel,n)<-14&&invinc<=0){hurtPilot(19,p);invinc=.8f;}
   a.vel+=n*glm::max(0.f,-dot(a.vel,n)+12);
  };
  if(active()){
   contactHull();
   if(phase==BREACH||phase==DUEL||cruiser()){
    for(int k=npcCount+1;k<(int)units.size();k++)if(live(k)){
     auto& b=units[k];if(mag(a.p-b.p)<sq(b.size*67.f+8))avoid(b.p,b.size*67.f+8);
    }
   }
  }
  largeGun-=dt;
  if(largeGun<=0){
   largeGun=rng.v(.047,.138);
   int n=rng.i(6)?rng.i(4):rng.i(46);
   int k=n<2?2+rng.i(2):rng.i(2);
   if(n>3)k=rng.i(4);
   if(front()&&!isDemo){
    n=8+rng.i(38);k=8+rng.i(38);
    auto friendShip=[](int m){return m==ARK||m==TENDER||m==TRIDENT;};
    for(int t=0;t<12&&friendShip(props[n].kind)==friendShip(props[k].kind);t++)k=8+rng.i(38);
   }
   auto& l=props[n];auto& m=props[k];
   V from=V(l.model*V4(rng.v(-87,87),rng.v(47,89),rng.v(-235,184),1));
   V to=V(m.model*V4(rng.v(-73,73),rng.v(40,96),rng.v(-245,239),1));
   if(rng.i(5)==0)traps.push_back({from,to,0,rng.v(.21,.52),(l.kind==ARK||l.kind==TRIDENT||l.kind==TENDER)?1:2,false});
   else{
    V v=unit(to-from)*rng.v(1180,2050);
    for(int i=0;i<3;i++)shots.push_back({from-v*(i*.081f),v,from,0,length(to-from)/length(v),0,-1,-1,0,(l.kind==ARK||l.kind==TRIDENT||l.kind==TENDER)?0:1,false});
   }
   if(rng.i(5)==0)explode(to,rng.v(12,39),O,rng.i(4)!=0);
  }
  if((phase==DUEL||phase==BREACH)&&active()){
   bossFire-=dt;
   if(bossFire<=0){
    float side=rng.i(2)?1:-1;
    V from=bossPoint(zone()==0?V(side*279,72,-283):zone()==1?V(side*218,0,-194):front()?V(side*220,315,-183):V(side*271,181,-143));
    V to=a.p+a.vel*.89f;
    traps.push_back({from,from+unit(to-from)*6600.f,0,2.1,0,false});bossFire=(phase==DUEL?3.27f:5.6f)*(map.difficulty==0?1.35f:1);
    if(zone()==1){
     V alt=bossPoint({-side*218,0,-194});V q=to+(view*X)*side*118.f;
     traps.push_back({alt,alt+unit(q-alt)*6600.f,0,2.06,0,false});
    }else if(front()){
     for(int h=1;h<4;h++){
      V alt=bossPoint({(h%2?-side:side)*220,h==1?315:-315,-183});
      V q=to+(view*X)*float(h==1?-142:h==2?142:0)+(view*Y)*float(h==3?-196:86);
      traps.push_back({alt,alt+unit(q-alt)*6600.f,0,2.24f,0,false});
     }
    }else if(zone()==2&&phase==DUEL){
     for(float u:{-1.f,1.f}){
      V alt=bossPoint({-side*266,162*u,-126});V q=to+(view*X)*u*248.f;
      traps.push_back({alt,alt+unit(q-alt)*6600.f,0,2.16,0,false});
     }
    }
    warning=1.42;audio.play(WARN,.27f,1.28f);
   }
  }
  for(auto& b:traps){
   b.age+=dt;
   if(b.kind==0&&b.age>=1.32f&&!b.hurt){
    if(b.age-dt<1.32f)audio.play(BURST,.55f,.54f);
    V dir=unit(b.end-b.p);V d=a.p-b.p;float miss=length(d-dir*clamp(dot(d,dir),0.f,6600.f));
    if(miss<78){hurtPilot(47,b.p);b.hurt=true;}
   }
  }
  std::erase_if(traps,[](auto& f){return f.age>f.ttl;});
  if(phase==RETURN||phase==WIN){
   if(phaseTime<6.1&&timer%13==0){
    V mark=V(rng.v(-290,290),rng.v(-87,91),rng.v(-370,421));
    if(zone()==1)mark=V(mark.x<0?-206:206,mark.z*.76f,mark.y*1.57f);
    if(front())mark=V(mark.x<0?-212:212,mark.z*1.12f,mark.y*1.27f);
    if(zone()==2)mark=unit(V(mark.x,mark.z,0))*311.f+Z*mark.y;
    V p=bossPoint(mark);
    explode(p,rng.v(64,172),O,timer%35!=0);
   }
   if(phase==RETURN&&phaseTime>4&&phaseTime<=26&&a.live()&&length(a.p-boss)>1800){if(front())score+=(4-down)*1200;finish(true,"旗艦の崩壊を確認");}
   if(phase==RETURN&&phaseTime>26)finish(false,"崩壊圏から離脱できなかった");
  }
 }
 void updateFx(float dt){
  for(auto& p:sparks){p.age+=dt;p.p+=p.v*dt;if(p.kind==1||p.kind==3)p.v*=expf(-dt*1.2f);}
  for(auto& a:trails)a.life-=dt;
  for(auto& a:debris){a.age+=dt;a.p+=a.v*dt;}
  std::erase_if(sparks,[](auto&p){return p.age>=p.ttl;});
  std::erase_if(trails,[](auto&p){return p.life<=0;});
  std::erase_if(debris,[](auto&p){return p.age>=p.ttl;});
 }
 void step(float dt,Pilot input){
  timer++;time+=dt;phaseTime+=dt;flight+=dt;
  if(ended())finTime+=dt;
  for(float* f:{&wingTime,&comboT,&radioT,&noticeT,&hurt,&invinc,&hit,&hitLock,&rollCD,&rollT,&rocketCD,&pulseCD,&lastDamage,&blink,&warning,&flyby,&tag})*f=glm::max(0.f,*f-dt);
  rattle*=expf(-dt*5.6f);
  for(auto& a:units){a.wave=glm::max(0.f,a.wave-dt*2.67f);a.hit=glm::max(0.f,a.hit-dt);a.fire-=dt;a.respawn-=dt;}
  if(!ended()&&!isDemo){
   if(collapseView()){me().vel*=expf(-2.8f*dt);me().p+=me().vel*dt;boost=0;}
   else player(input,dt);
  }
  if(flight>=0||isDemo){
   for(int i=1;i<=npcCount;i++){ai(units[i],dt);guideAround(units[i],dt);}
   for(int i=npcCount+1;i<(int)units.size();i++)if(live(i))units[i].q=angleAxis(time*.53f,unit(V(.31,.77,.12)));
   ordnance(dt);
   if(timer%2==0)contrails(dt);
  }
  environment(dt);updateFx(dt);
  if(!isDemo&&!ended()){
   if(run()){
    objectiveTime+=dt;
    if(length(me().p-hoops[gateIndex])<(zone()==1?245.f:192.f)&&active()){
     V p=hoops[gateIndex];part(p,O,V(.18,1.3,2.5),208,.58,5);
     gateIndex++;pads--;score+=930;shield=100;fuel=1;audio.play(RADIO,.42f,1.75f);
     if(pads>0)ping(fmt("SIGNAL   %02d / 05",gateIndex),1.22f);
    }
   }
   if(friendly<=0)finish(false,front()?"護衛船団が全滅した":"母艦の防衛に失敗");
   else if(front())changeFront();
   else if((phase==SCRAMBLE&&phaseKills>=required)||((phase==BREACH||phase==DUEL||phase==SPECIAL)&&pads<=0))nextPhase();
  }
  if(!isDemo&&timer%6==0)audio.engine(speed/230,.14f+boost*.206f);
 }
 void autoFly(Pilot& p,bool pro=true){
  p.chase=true;p.fire=phase!=RETURN;p.secondary=true;p.boost=phase==RETURN;
  if(pro&&front()&&weakest()>=0&&fleetHP[weakest()]<65)repairFleet();
  if(pro){p.pulse=shield<39;p.evade=warning>.91f&&warning<1.06f;p.strafe=warning>.67f?1:0;}
 }
 void camera(int mode=0,float shake=1,float extraFov=0){
  Ship& a=me();V f=view*F,u=view*Y,right=view*X;
  float x=sinf(time*112.4f)+sinf(time*71.18f),y=cosf(time*115.7f);
  V raw=(right*x+u*y)*shake*(.52f*rattle+boost*.052f);
  float dolly=mode==2?48:35.6f;
  if(collapseView()){
   float k=ease(phaseTime/2.37f);
   V eye=boss+(zone()==0?V(704-391*k,291+k*72,1288+k*396):zone()==1?V(-732+431*k,169-230*k,966+k*259):V(461-621*k,257-411*k,1186+k*163));
   cam.set(eye+raw*4.f,boss+Y*(34.f-91.f*k),unit(Y+X*(.136f-.27f*k)),52+k*11);
   return;
  }
  if(!a.live()){cam.set(a.p+V(33,19,64)+f*(a.respawn*15),a.p,Y,62);return;}
  if(mode==1){
   cam.set(a.p+f*1.16f+u*1.83f+raw*.039f,a.p+f*50.f+u*1.83f,normalize(u+right*bank*.39f),72+boost*15+extraFov,.08f);return;
  }
  float lift=mode==2?11.1f:8.7f;
  float launch=flight<0?ease(-flight/3.f):0;
  V eye=a.p-f*(dolly+boost*3.5f-launch*6.f)+u*(lift-launch*3.4f)-right*bank*1.71f+raw;
  V look=a.p+f*430.f+right*bank*6.f+u*(launch*12.f);
  if(flight>=0)eye=keepViewClear(a.p,eye);
  cam.set(eye,look,normalize(u+right*bank*.177f),59+boost*14-launch*10+extraFov);
 }
 void scene(bool self=true,int mode=0,int featured=-1){
  auto& g=render;auto& a=me();
  g.focus=featured>0?units[featured].p:featured==-2?boss:featured< -2?props[-3-featured].p:a.p;
  if(front()&&flight<0)drawJump();
  if(flight<.51&&map.hangar&&!front()){
   g.dock=true;
   for(float s:{-1.f,1.f})models[DECK][0].add(tr(launchP+V(s*3.08f,-2.92f-3.2f*ease((flight+4.56f)*1.25f),.42f))*rot(s>0?0:PI,Y),0,.18);
   if(zone()==0){
    models[HANGAR][0].add(tr(launchP-F*6.f),0,.029);
    for(float s:{-1.f,1.f})for(int j=0;j<4;j++)g.ship((j+1)%3,tr(launchP+V(27*s,-2,-140+j*81))*rot(s*.57f,Y),120,1,0);
    g.light(a.p+V(0,27,-11),V(3.3,2.11,1.24),68);
    g.light(a.p+V(16,8,13),V(.33,1.61,3.76),43);
    g.light(a.p+V(-8,6,3),V(3.37,.81,.12),23);
   }else if(zone()==1){
    models[MARS_DOCK][0].add(tr(launchP-F*6.f),0,.041f);
    for(int j=0;j<9;j++){
     float z=6.f+(j-6)*24;
     V p=launchP+V(sinf(time*.74f+j*2.32f)*16.f,30,z);
     models[HOIST][0].add(tr(p),0,.105f);
     g.add.sprite(p-V(0,11,-2),3,V(1.32,.57,.11));
    }
    for(float s:{-1.f,1.f})for(int j=0;j<4;j++)g.ship(j%2?MANTIS:RAPTOR,tr(launchP+V(26.41*s,-2.83,-151+j*96))*rot(s*.61f,Y),120,1,0);
    g.light(a.p+V(0,23,-8),V(3.61,2.39,1.11),64);
    g.light(a.p+V(-12,6,1),V(6.32,.83,.13),29);
    g.light(a.p+V(11,4,8),V(.52,2.25,3.55),34);
    for(float s:{-1.f,1.f})for(int i=0;i<10;i++)for(int k=0;k<3;k++){
     float u=fract(time*.613f+i*.33f+k*.32f);
     V p=launchP+V(s*(26-u*7.4f),-4.11f+u*10.4f,32.f-i*23.f+u*4);
     g.alpha.sprite(p,4.7f+u*7.8f,{8.7,7.2,6.5},4,u,i*.432f+s*21+k*.56f,.28f*ease(u*5));
    }
   }else{
    models[JUPITER_DOCK][0].add(tr(launchP-F*6.f),0,.034f);
    for(int j=-2;j<=4;j++){
     float z=6.f-12.f-j*56.f;
     float r=(j%2==0?1.f:-1.f)*(.1f*j+time*.095f+ease((flight+2.85f)*.57f)*1.61f);
     M hoop=tr(launchP+V(0,4,z))*rot(r,Z);
     float glow=.8f+expf(-sq((a.p.z-launchP.z-z)*.046f))*1.52f;
     models[ACCELERATOR][0].add(hoop,0,.036f,glow);
     for(int h=0;h<12;h++){
      float v=h*PI/6+.415f;
      g.add.sprite(V(hoop*V4(29.8f*cosf(v),29.8f*sinf(v),4,1)),4.19f,V(.13,.57,1.27)*glow);
     }
    }
    for(float s:{-1.f,1.f}){
     V p=launchP+V(s*(55+time*12),6+time*5,-71-time*(s>0?46:63));
     g.ship(s>0?RAPTOR:SWIFT,tr(p)*rot(-s*.33f,Y)*rot(s*(.18f+time*.11f),Z),97,1,1.55f);
    }
    g.light(a.p+V(0,27,-11),V(2.9,2.09,1.62),64);
    g.light(a.p+V(8,3,-3),V(.34,1.73,5.51),27);
    g.light(a.p+V(-13,5,3),V(2.31,.61,3.7),38);
   }
   for(int j=0;j<23;j++)for(float s:{-1.f,1.f}){
    float z=12.f-j*9.f;
    float k=1.f-ease(abs(fract(j*.0625f-time*.98f)-.5f)*6.3f);
    V tint=zone()==0?V(.109,.75,1.24):zone()==1?V(1.85,.33,.046):V(.41,.66,1.7);
    V p=launchP+V(s*6.45f,-5.22f,z);
    g.add.line(p,p-Z*3.61f,.341f,k*tint*2.8f);
    g.add.sprite(p,1.36f,k*tint*.337f);
   }
  }
  if(a.live()&&self&&(!collapseView()||featured!=-1)){
   if(mode==1){
    displayInstruments(*this);
    float optics=tanf(radians(cam.fov*.5f))/tanf(radians(36.f));
    M m=tr(cam.eye)*M(mat3(cam.right,cam.up,-cam.forward))*sc(V(1.07f*optics,1.13f*optics,1));
    g.avionics=V4(shield*.01f,fuel,speed/maxSpeed(),lock);
    models[COCKPIT+map.craft][0].add(m,0,.51f,.85f,hurt*.51f);
   }else{
    g.ship(map.craft,pose(a.p,a.q),length(a.p-cam.eye),1,.66f+boost*1.47f,0,hurt*.24f,true,map.livery);
    if(a.wave>0)deflectors.add(pose(a.p,a.q)*sc(V(11.35f,5.61f,11.92f)),V(.19,1.38,2.43),a.strike,1-a.wave);
   }
  }
  if(front()){
   if(flight<0){
    for(int i:{2,4}){
     float t=ease((flight+1.94f)*.515f);
     V p=mix(a.p+slotOf(i)+Y*sinf(time*2.79f+i)*2.84f,units[i].p,t);
     g.ship(units[i].model,pose(p,angleAxis((i==2?.16f:-.16f)*(1.f-t),Z)),length(cam.eye-p),1,1.9f);
    }
    if(flight< -1.46f)return;
   }
   drawFleet();
  }
  if(run())for(int j=gateIndex;j<5;j++){
   V p=hoops[j];V axis=unit(j==0?home-p:hoops[j-1]-p);
   M m=tr(p)*mat4_cast(face(axis))*rot(time*.38f,Z)*rot(PI*.5f,X);
   if(zone()==1)models[CORE][1].add(m*sc(.63f),0,.052f);
   for(int n=0;n<44;n++){
    float r=zone()==1?214.f:182.f;float u=n*TW/44;
    V a=V(m*V4(cosf(u)*r,0,sinf(u)*r,1)),b=V(m*V4(cosf(u+.128f)*r,0,sinf(u+.128f)*r,1));
    g.add.line(a,b,12,V(.095,2.88,4.32)*(j==gateIndex?1.f:.19f));
    if(n%4==0)g.add.sprite(a,25,V(.14,1.91,2.88));
   }
  }
  if((phase==RETURN||phase==WIN)&&phaseTime>.34f){
   float t=phaseTime-.34f;
   auto& chunks=pieces[zone()];
   for(int j=0;j<6;j++){
    V axis=unit(V(sinf(61.f*j),cosf(j*31.1f),sinf(j*8.4f)));
    V q=chunks[j]+unit(chunks[j])*t*(47.f+j*4.1f)+Y*(sinf(3.7f*j)*76*t-t*t*5.2f);
    if(zone()==1)q+=Z*(j%2?-57.f:35.f)*t;
    if(zone()==2)q=chunks[j]*(1.f+.29f*t)+Z*(j%2?111.f:-123.f)*t;
    M rock=tr(boss)*mat4_cast(bossQ)*tr(q)*rot(t*(j%2?.26f:.13f),axis);
    wrecks[zone()*6+j].add(rock,.18f+.071f*cosf(t*5+j),.0063f,.29f);
    g.add.sprite(V(rock[3]),176,V(.61,.07,.009)*(.63f+.26f*sinf(j+t*2)));
   }
  }else if((!front()||arrived)&&cam.sees(boss,771)){
   float d=length(cam.eye-boss);float t=phase==RETURN||phase==WIN?phaseTime:0;
   g.ship(bosses[zone()],pose(boss-Y*t*t*10.f,bossQ*angleAxis(t*.086f,Z)),featured==-2?605.f:d,1,1,glm::min(1.f,t*.33f));
   if(zone()==2){
    for(int i=0;i<3;i++){
     float k=time*.191f+i*TW/3;
     V n=V(cosf(k),sinf(k),0);
     g.add.sprite(bossPoint(n*221.f-Z*97.f),72,V(.69,.08,.6));
    }
   }
   if(!map.mode&&phase<DUEL&&!front()){
    M rotRing=tr(bossPoint({0,0,4}))*rot(.76f*time,unit(V(.7,.11,.32)))*sc(.213f);
    models[HALO][1].add(rotRing,0,.015f);
    g.add.sprite(bossPoint({0,4,4}),224,V(.88,.073,.026));
    deflectors.add(pose(bossPoint({0,0,4}),bossQ,zone()==2?172.f:192.f),zone()==2?V(.73,.11,1.89):V(1.62,.24,.038),Z,time,3);
   }
  }
  for(auto& l:props){
   if(l.r<=0||!cam.sees(l.p,l.r))continue;
   float dist=length(cam.eye-l.p);
   if(featured< -2 && &l==&props[-3-featured])dist=452.f*l.size;
   if(l.kind>=ROCK&&l.kind<CHIP){
    float d=dist/l.size;if(d>394)continue;
    models[l.kind][d<9?0:d<36?1:2].add(l.model,0,.72f);
   }else if(l.kind==HALO)models[HALO][dist<1140?0:1].add(l.model,0,.009f);
   else if(front() && &l<props.data()+8&&!isDemo){int j=int(&l-props.data());float hp=strength(j);g.ship(l.kind,l.model,dist,l.size,.64f*hp,.43f*sat(1-hp*1.41f));}
   else g.ship(l.kind,l.model,dist,l.size,.64f);
  }
  for(int i=1;i<(int)units.size();i++){
   if(front()&&flight<0&&wingID(i))continue;
   auto& b=units[i];if(!b.live())continue;
   V drawP=b.p;
   if(flight<0&&i<=npcCount){
    // Extrapolation into the approach keeps the contact crossing the view
    // before weapons release. The curve reaches its exact start velocity at T=0.
    float k=flight/(1-.31f*flight);
    drawP+=b.vel*k;
    if(wingID(i)&&!front())drawP+=V(i==2?-51:58,17,-51)*ease(-flight);
   }
   if(!cam.sees(drawP,b.radius()*3.1f))continue;
   float dist=length(cam.eye-drawP);
   if(b.model==CORE){
    models[CORE][dist<1100?0:1].add(pose(b.p,b.q,b.size),.06,.013f,1,b.hit*6);
    g.add.sprite(b.p,128*b.size,V(2.1,.24,.047));
    g.light(b.p,V(3.67,.22,.075),b.size*255);
   }else{
    g.ship(b.model,pose(drawP,b.q,b.size),featured==i?glm::min(51.f,dist):dist,b.size,b.stun>0?.13f:1.f,b.hp<b.maxHP*.29?.32f:0,b.hit*(featured==i?.35f:5.f));
    if(flight<0&&dist<3350){
     float side=b.team?1.f:0.f;
     V col=mix(V(.13,1.04,2.43),V(2.43,.15,.071),side);
     V q=drawP-b.forward()*5.31f*b.size;
     g.add.line(q,q-b.vel*.25f,1.03f*b.size,col*.31f,8);
    }
    if(b.wave>0&&dist<1450){
     float width=b.model==FIEND?7.8f:b.model==TITAN?9.84f:10.1f;
     deflectors.add(pose(b.p,b.q,b.size)*sc(V(width,b.model==STING?4.4f:9.1f,10.71f)),V(1.61,.236,.052),b.strike,1-b.wave,1);
    }
    if((b.marked||b.stun>0)&&featured!=i)g.add.sprite(drawP,b.radius()*3.4f,b.stun>0?V(.14,1.55,3.62):V(1.15,.04,.023));
   }
  }
  for(auto& e:debris)if(cam.sees(e.p,10)){
   float lag=glm::min(renderLag,e.age);
   models[CHIP][0].add(tr(e.p-e.v*lag)*rot((e.age-lag)*4,e.axis)*sc(e.size),sat(1-e.age+lag),.4);
  }
  for(auto& trace:shots){
   if(!cam.sees(trace.p,190))continue;
   Beam b=trace;
   if(renderLag>0){
    float lag=glm::min(renderLag,b.age);
    b.p-=b.vel*lag;b.age-=lag;
    if(b.age<.00003f)continue;
   }
   bool large=b.owner<0;float d=length(cam.eye-b.p);
   V c=b.homing?V(4,1.7,.39):b.team?V(5.4,.236,.056):b.owner==0?V(.18,3.97,6.42):V(.18,1.92,4.1);
   V tail=b.p-unit(b.vel)*glm::min(b.age*length(b.vel),large?173.f:b.owner==0?46.f:52.f);
   float w=glm::max(large?4.67f:b.owner==0?.71f:1.73f,d*.00164f);
   c*=large?1.f:b.owner==0?.92f:.31f+.61f/(1.f+sq(d*.00084f));
   g.add.line(tail,b.p,w,c*1.52f);
   g.add.line(tail,b.p,w*3.4f,c*.13f);
   if(b.homing)g.add.sprite(b.p,11,c);
   if(d<77)g.light(b.p,c*.49f,42);
  }
  for(auto& e:traps){
   float k=sat(e.age/e.ttl);V c=e.kind==1?V(.11,1.86,4.3):V(5.3,.26,.073);
   bool charging=e.kind==0&&e.age<1.32f;
   float power=charging?.09f:1.36f;float w=charging?6:e.kind?16:56;
   g.add.line(e.p,e.end,w,c*power);
   g.add.line(e.p,e.end,w*3.1f,c*(power*.18f));
   g.add.sprite(e.p,e.kind?53:147,c);if(e.kind)g.add.sprite(e.end,78,c);
  }
  drawTrails();
  for(auto& spark:sparks){
   if(!cam.sees(spark.p,spark.size))continue;
   auto e=spark;
   float lag=glm::min(e.age,renderLag);
   e.p-=e.v*lag;e.age-=lag;
   float k=e.age/e.ttl;
   float facing=dot(e.p-cam.eye,cam.forward);
   float visibility=smoothstep(.11f,1.27f,facing/std::max(1.f,e.size));
   switch(e.kind){
    case 0:g.add.sprite(e.p,e.size*(.43f+k),e.c*sq(1-k)*(.19f+.81f*visibility));if(e.size>25)g.light(e.p,e.c*sq(1-k)*2.f,e.size*2.78f);break;
    case 1:g.add.line(e.p,e.p-e.v*.071f,glm::max(e.size,length(cam.eye-e.p)*.0017f),e.c*(1-k));break;
    case 3:g.alpha.sprite(e.p,e.size*(.21f+sqrtf(k)*.952f),e.c,3,k,e.s,.19f+.81f*visibility);break;
    case 5:g.add.sprite(e.p,e.size*(.17f+sqrtf(k)),e.c*sq(1-k)*(.22f+.78f*visibility),5,0,0,1,.47);break;
    case 6:g.add.sprite(e.p,e.size,e.c*sq(1-k)*(.15f+.85f*visibility),6,0,0,1,.042);break;
    case 7:{
     float r=e.size*(.021f+1.01f*(1-sq(1-k)));
     deflectors.add(tr(e.p)*mat4_cast(view)*sc(r),e.c,Y,k,2);
     if(k<.53f)g.add.sprite(e.p+cam.forward*(122+k*311),e.size*(.02f+k),e.c*sq(1-1.83f*k),5);
     break;
    }
   }
  }
  if(boost>.11f&&self)for(int i=0;i<102;i++){
   float z=fract(i*.071f-time*2.8f);V side=cam.up*cosf(61.f*i)+cam.right*sinf(61.f*i);
   V p=cam.eye+cam.forward*(z*158+11)+side*(19.f+fract(.343f*i)*34.f);
   g.add.line(p,p+cam.forward*18.f,.137,V(.45,.68,1)*boost);
  }
 }
};
