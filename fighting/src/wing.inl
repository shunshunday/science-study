 // Paired wing command. Both members are ordinary simulated fighters from the
 // existing reserve. Radio orders change their steering and selection rules.
 int wingOrder=0, wingAssists=0;
 float wingTime=0;
 bool wingID(int id)const{return id==2||id==4;}
 V slotOf(int id)const{return id==2?V(-33,6,-37):V(38,2,-45);}
 void orderWing(int n){
  if(n<1||n>3||!active()||collapseView())return;
  wingOrder=n==wingOrder?0:n;wingTime=3.8f;
  for(int i:{2,4})units[i].decision=0;
  audio.play(RADIO,.18f,wingOrder?1.65f:.93f);
 }
 void assignWing(Ship& b){
  b.model=(map.craft+(b.id==2?1:2))%3;
  b.size=1.f;b.hp=b.maxHP=b.model==MANTIS?197.f:b.model==RAPTOR?132.f:96.f;
 }
 void steerWing(Ship& b,float dt){
  Ship& a=me();
  bool formation=wingOrder==1;
  float side=b.id==2?-1.f:1.f;
  V desired=a.p+view*slotOf(b.id);
  b.decision-=dt;
  if(wingOrder==2&&live(target)&&!run()&&phase<RETURN)b.prey=target;
  else if(b.decision<0||!live(b.prey)||units[b.prey].model==CORE){
   // When covering the leader, prefer pursuers bearing down on the player.
   float best=1e11f;int id=-1;
   for(int i=1;i<=npcCount;i+=2){
    auto& enemy=units[i];if(!enemy.live())continue;
    V delta=enemy.p-a.p;float d=mag(delta);
    float tracking=dot(enemy.forward(),unit(-delta));
    if(wingOrder==3)d*=(enemy.prey==0?.032f:1.f)*(1.11f-.65f*tracking);
    if(formation)d*=1.12f-dot(unit(delta),a.forward());
    d+=mag(enemy.p-b.p)*.07f;
    if(d<best){best=d;id=i;}
   }
   b.prey=id;b.decision=.35f;
  }
  bool enemy=live(b.prey)&&phase<RETURN;
  V intercept=enemy?lead(units[b.prey],b.p,1020):desired;
  if(!formation&&enemy){
   V goal=units[b.prey].p;
   if(wingOrder==3&&mag(goal-a.p)>sq(1280))goal=a.p+a.forward()*334.f;
   V sideAxis=unit(cross(Y,unit(goal-a.p)),view*X);
   V chase=goal+sideAxis*side*126.f+unit(a.p-goal)*263.f+Y*(26+side*49);
   desired=mix(desired,chase,wingOrder==2?.78f:.56f);
  }
  // Damped pursuit with restrained closing speed keeps the pair from passing
  // through the player when the leader reverses or rolls.
  V offset=desired-b.p;
  V v=unit(offset)*glm::min(length(offset)*(formation?5.6f:2.64f),492.f)+a.vel*(formation?1.f:.71f);
  v=unit(v)*std::min(628.f,length(v));
  V closest=b.p-a.p;
  if(mag(closest)<sq(39))v+=unit(closest,view*X*side)*(39-length(closest))*12.f;
  V gaze=formation?mix(a.forward(),unit(offset,a.forward()),smoothstep(47.f,280.f,length(offset))):unit(intercept-b.p);
  if(!enemy)gaze=unit(v,a.forward());
  for(int k=0;k<int(props.size());k++){
   auto& obstacle=props[k];float radius=obstacle.r;
   if(mag(b.p-obstacle.p)>sq(radius+193.f))continue;
   V d=b.p+v*.17f-obstacle.p;
   if(obstacle.kind>=ROCK)radius=obstacle.size*.89f+13.f;
   else if(obstacle.kind==HALO||obstacle.kind==ECLIPSE){
    V f=obstacle.kind==HALO?Z:unit(V(obstacle.model[2]));
    d-=unit(d-f*dot(f,d),Y)*(obstacle.kind==HALO?663.f:177.f*obstacle.size);
    radius=obstacle.kind==HALO?83.f:66.f*obstacle.size;
   }else{
    V f=unit(V(obstacle.model[2]));float h=245*obstacle.size;
    d-=f*clamp(dot(d,f),-h,h);
    radius=113.f*obstacle.size;
   }
   if(mag(d)<sq(radius+26.f))v+=unit(d)*sat((radius+26.f-length(d))*.031f)*346.f;
  }
  b.vel=mix(b.vel,v,1-expf(-dt*7.61f));b.p+=b.vel*dt;
  V up=formation?view*Y:Y;
  float lean=clamp(dot(b.q*X,gaze)*-2.f,-.95f,.95f);
  b.bank=mix(b.bank,formation?.75f*bank+lean*.45f:lean,dt*4.7f);
  Q wanted=face(gaze,up)*angleAxis(b.bank,Z);
  b.q=normalize(slerp(b.q,wanted,1-expf(-dt*(formation?10.f:6.3f))));
  if(enemy&&b.fire<=0){
   V aim=intercept-b.p;
   if(mag(aim)<sq(1590)&&dot(unit(aim),b.forward())>(formation?.93f:.77f)){
    for(float x:{1.f,-1.f}){
     V p=b.p+b.q*X*x*4.75f+b.forward()*3.f;
     fire(b,b.prey,p,unit(intercept-p)*1020.f,b.model==MANTIS?8.8f:6.1f);
    }
    b.fire=b.model==SWIFT?.23f:.34f;
    if(mag(a.p-b.p)<sq(115))emit(BURST,b.p,.089f,b.model==SWIFT?1.14f:.88f,120.f);
   }
  }
 }
