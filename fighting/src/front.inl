 // 4th operation. Eight live capital hulls use the same world matrices as
 // the surrounding ships. Their fire control, HP and wreck paths are persistent.
 bool front() const {return zone()==3;}
 float fleetHP[4]={100,100,100,100},fleetDelay[8]{},fleetSink[8]{},repairCD=0,repairFx=0,arrival=0,volley=0;
 int repaired=-1,repairs=0,down=0;
 bool arrived=false;
 bool cruiser() const {return front()&&phase==SCRAMBLE;}
 int frontIndex(int k) const {return npcCount+1+k;}
 int sensorModel(int k) const {
  if(!cruiser()||k<frontIndex(0)||k>=frontIndex(4))return bosses[zone()];
  return props[k-frontIndex(0)+4].kind;
 }
 const char* sensorName(int k)const{
  int hull=sensorModel(k);
  return hull==ECLIPSE?"ECLIPSE":hull==REAVER?"REAVER":bossNames[zone()];
 }
 float strength(int i) const {
  if(i<4)return fleetHP[i]*.01f;
  if(!cruiser())return 0;
  auto& a=units[frontIndex(i-4)];return sat(a.hp/a.maxHP);
 }
 V relayPoint(int k)const{
  auto& l=props[4+k];
  V hardpoint=l.kind==REAVER?V(0,104,-207):V(k==1?-151:151,92,-72);
  return V(l.model*V4(hardpoint,1));
 }
 void assembleLine(){
  const V pos[]={{-835,-178,955},{757,264,678},{-1851,238,255},{1661,-325,-212},
    {-1270,381,-1212},{-533,-185,-746},{744,74,-1002},{1577,-332,-1495}};
  const int code[]={ARK,TRIDENT,TENDER,TRIDENT,REAVER,ECLIPSE,REAVER,ECLIPSE};
  const float ang[]={-.34f,.61f,-.85f,.09f,PI+.62f,PI+.21f,PI-.64f,PI-.13f};
  const float sizes[]={1.45f,1.17f,1.54f,.89f,1.29f,1.51f,1.33f,1.21f};
  for(int i=0;i<8;i++){
   Q q=angleAxis(ang[i],Y)*angleAxis((i%3-1)*.15f,Z);
   props[i]={pose(pos[i],q,sizes[i]),code[i],pos[i],sizes[i],458*sizes[i],pos[i],q};
   fleetDelay[i]=.14f+i*.233f;
  }
  required=pads=4;
  for(int k=0;k<4;k++){
   auto& b=units[frontIndex(k)];
   objective(b,relayPoint(k),props[4+k].kind==REAVER?1740:1430,1.3f);
  }
  if(isDemo)arrived=true;
 }
 int weakest()const{
  int k=-1;for(int j=0;j<4;j++)if(fleetHP[j]>0&&(k<0||fleetHP[j]<fleetHP[k]))k=j;
  return k;
 }
 int nearestHull(V p,int side)const{
  float d=1e10;int who=-1;
  for(int i=4*side;i<4*side+4;i++)if(strength(i)>0){
   float v=mag(props[i].p-p);
   if(v<d){d=v;who=i;}
  }
  return who;
 }
 void repairFleet(){
  if(!front()||isDemo||!active()||phase>=RETURN||repairCD>0)return;
  int i=weakest();if(i<0||fleetHP[i]>98)return;
  repairs++;repaired=i;repairCD=map.difficulty==0?14.f:18.f;repairFx=3.25f;
  fleetHP[i]=glm::min(100.f,fleetHP[i]+39.f);
  V p=props[i].p;
  part(p,O,{.22,1.74,2.4},568,.93,5);
  flash(p,130);audio.play(PULSE,.42f,1.37f);
  say("ROOK   /   03",fmt("補修班を %02d 番艦に転送。残存艦を援護する。",i+1),2.73f);
 }
 void takeFleetDamage(int i,float amount){
  if(i<0||fleetHP[i]<=0||isDemo||phase>=RETURN)return;
  fleetHP[i]=glm::max(0.f,fleetHP[i]-amount*(map.difficulty==0?.61f:map.difficulty==1?1.f:1.28f));
  if(fleetHP[i]==0){
   down++;ping("FRIENDLY LOST",1.83f);
   say("CONTROL",fmt("%02d 番艦の反応が消失。残り %d 隻を守れ！",i+1,4-down),3.4f);
  }
 }
 void changeFront(){
  if(pads>0||phase>=RETURN)return;
  if(phase==SCRAMBLE){
   if(live(0))shield=100;
   phase=SPECIAL;target=-1;manual=false;phaseTime=0;phaseKills=0;
   pads=6;arrival=3.8f;volley=6.8f;
   for(int j=0;j<6;j++){
    int i=2*j+1;spawn(i,false,true);auto& b=units[i];
    float a=j*TW/6;
    b.p=boss+V(779*cosf(a),465*sinf(a),433+56*j);
    b.size=2.41f;b.model=j%3==0?STING:j%3==1?FIEND:TITAN;
    b.hp=b.maxHP=j%3==2?316:245;
    b.decision=0;
   }
   ping("INBOUND   /   REGENT",2.1f);
   say("KITE   /   02","奥に大型の反応！　増援六機が味方艦を狙っている。",5);
   audio.play(THUNDER,.54f,.76f);
  }else{
   nextPhase();
   if(phase==BREACH){
    arrived=true;audio.track(CRESCENDO);
    if(down<=1){
     stock=std::min(stock+1,4);
     say("ROOK   /   03","船団から予備機が到着した。双塔の発光部を四つ破壊せよ。",5.1f);
    }else say("ROOK   /   03","船団を維持しながら、双塔の発光部を四つ破壊せよ。",4.8f);
   }
  }
 }
 void capitalHit(V from,V to,bool enemy,bool heavy=false){
  traps.push_back({from,to,0,heavy?.76f:.44f,enemy?2:1,false});
  flash(to,heavy?98:57,enemy);
  explode(to,heavy?45:24,O,!heavy&&fxRand.i(4)!=0);
  V v=unit(to-from)*1530.f;
  for(int j=0;j<3;j++){
   V p=from+fxRand.dir()*27.f-v*(j*.12f);
   shots.push_back({p,v,p,0,length(to-p)/1530.f,0,-1,-1,0,enemy?1:0,false});
  }
 }
 void fleetStep(float dt){
  if(isDemo||flight<0||ended())return;
  if(active()&&phase<RETURN)shield=std::min(100.f,shield+(4-down)*dt*1.085f);
  repairCD=glm::max(0.f,repairCD-dt);repairFx=glm::max(0.f,repairFx-dt);
  if(cruiser())for(int i=0;i<4;i++){
   auto& a=units[frontIndex(i)];
   if(!a.live())continue;
   V p=relayPoint(i);a.vel=(p-a.p)/dt;
   if(mag(a.vel)>sq(106))a.vel=O;
   a.p=p;
  }
  for(int i=0;i<8;i++){
   auto& obj=props[i];
   float hp=strength(i);
   if(hp<=0){
    float& t=fleetSink[i];
    if(!t)explode(obj.p,162);
    t+=dt;
    float spin=i%2?.12f:-.18f;
    obj.p+=V(16*t*spin,-19*t-2*t*t,7*t);
    obj.model=pose(obj.p,obj.orient*angleAxis(spin*t,Z)*angleAxis(t*.084f,X),obj.size);
    if(t<5.45f&&timer%34==i){
     V q=V(obj.model*V4(fxRand.v(-73,73),fxRand.v(-62,71),fxRand.v(-225,211),1));
     explode(q,fxRand.v(42,92),O,t>2);
    }
    if(t>=9.f){obj.r=-1;obj.p=V(0,-32000,0);}
    continue;
   }
   if(hp<.52f&&timer%35==i)part(obj.p+obj.orient*V(41,64,132),{16,44,9},V(1,.64,.38),73,2.18,3,fxRand.v(0,17));
   if(phase>=RETURN)continue;
   fleetDelay[i]-=dt;
   if(fleetDelay[i]>0)continue;
   bool hostile=i>=4;
   V from=V(obj.model*V4(fxRand.v(-48,48),54,fxRand.v(-141,99),1));
   int k=nearestHull(from,hostile?0:1);
   if(k>=0){
    V to=V(props[k].model*V4(fxRand.v(-59,59),27,fxRand.v(-183,154),1));
    capitalHit(from,to,hostile);
    if(hostile)takeFleetDamage(k,5.77f);
    else hurtNPC(units[frontIndex(k-4)],27,false,true);
   }else if(!hostile&&phase==SPECIAL){
    int prey=-1;float range=1e10;
    for(int j=1;j<=11;j+=2)if(live(j)&&units[j].marked&&mag(units[j].p-from)<range){
     range=mag(units[j].p-from);prey=j;
    }
    if(prey>=0){capitalHit(from,units[prey].p,false);hurtNPC(units[prey],52,false);}
   }else if(!hostile&&(phase==BREACH||phase==DUEL)){
    int k=phase==DUEL?npcCount+6:frontIndex(i);
    if(!live(k))for(int j=0;j<4;j++)if(live(frontIndex(j))){k=frontIndex(j);break;}
    if(live(k)){capitalHit(from,units[k].p,false);hurtNPC(units[k],55,false);}
   }
   fleetDelay[i]=1.69f+.121f*(i%4)+fxRand.v(.04f,.43f);
  }
  if(phase==SPECIAL&&arrival>0){
   arrival-=dt;
   if(!arrived&&arrival<1.71f){
    arrived=true;
    part(boss,O,V(.28,3.1,2.89),1386,1.5,5);part(boss,O,V(.64,1.84,1.93),2214,.74,6);
    audio.play(BOOST,.53f,.64f);rattle=.57f;
   }
  }
  if(phase==SPECIAL||phase==BREACH||phase==DUEL){
   volley-=dt;
   if(volley<=0){
    int i=nearestHull(boss,0);
    if(i>=0){
     bool starboard=props[i].p.x<0;
     V from=bossPoint({starboard?217:-217,fxRand.i(2)?315:-315,-175});
     V to=V(props[i].model*V4(0,57,fxRand.v(-182,121),1));
     capitalHit(from,to,true,true);
     takeFleetDamage(i,phase==SPECIAL?4.1f+pads*.78f:8.9f);
    }
    volley=phase==SPECIAL?3.25f:phase==DUEL?3.51f:4.41f;
   }
  }
  friendly=0;for(float v:fleetHP)friendly+=v*.25f;
 }
 void drawJump(){
  auto& g=render;auto& a=me();
  float u=ease((flight+1.76f)/.51f);
  g.slip=1-u;g.shock=.86f*expf(-sq((flight+1.44f)*5.48f));
  if(g.slip<.01)return;
  g.light(a.p-F*8.f+Y*11.f,V(.37,2.31,4.1)*g.slip,56);
  g.light(a.p+F*10.f-Y*6.f,V(.113,1.18,2.11)*g.slip,26);
  for(int i=0;i<468;i++){
   float b=fract(i*.03818f+.142f),t=fract(i*.14274f-time*(.82f+b*.8f));
   float theta=i*2.39f+i*.0007f;
   float radius=42.f+fract(i*.171f)*229.f;
   V side=V(cosf(theta),sinf(theta),0);
   V p=a.p+F*(t*1110.f-64.f)+side*radius;
   V col=mix(V(.067,.51,1.71),V(.47,2.08,1.92),b);
   g.add.line(p,p+F*(71.f+b*144),.21f+b*.42f,col*g.slip*(.16f+sq(b)),8);
  }
 }
 void drawFleet(){
  auto& g=render;
  if(arrival>0){
   float u=ease(1.f-arrival/3.8f);
   float w=sinf(u*PI);
   g.add.sprite(boss,1544*w,V(.37,1.76,2.12)*w,6,0,0,1,.095f);
   if(w>.05)deflectors.add(tr(boss)*sc(V(453,833,354)*w),V(.26,1.43,1.86),Z,u,2);
  }
  if(repaired>=0&&repairFx>0&&fleetHP[repaired]>0){
   auto& obj=props[repaired];
   deflectors.add(obj.model*sc(V(265,181,437)),V(.11,1.76,1.12),Y,time,3);
   g.add.sprite(obj.p,570,V(.072,.85,.58)*sat(repairFx));
  }
  if(arrived&&phase<RETURN){
   for(float s:{-1.f,1.f})for(float m:{-1.f,1.f})g.add.sprite(bossPoint({s*217,m*316,-182}),132,V(.18,1.09,.88));
   if(phase<DUEL)g.add.sprite(boss,253,V(.08,.91,.73));
  }
 }
