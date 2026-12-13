 // Solid foreground cover for fighter fire. Large background exchanges are
 // scenery. A mission contact owns its hull so a bolt can reach a glowing
 // contact even where its centre lies within that hull's field.
 int impacts=0,playerImpacts=0;
 float steeringTime=0,routeWait=0;
 V detour=O;
 int routingTo=-1;
 int ownerHull(int selected)const{
  if(selected<=npcCount||!live(selected)||units[selected].model!=CORE)return -1;
  if(cruiser()&&selected>=frontIndex(0)&&selected<frontIndex(4))return 4+selected-frontIndex(0);
  return -2;
 }
 bool obstructed(Beam& b,float dt){
  // Reuse conservative empty distance between queries in open space. The
  // expiry also accounts for moving and rotating capital hulls.
  V step=b.p-b.prev;float span=length(step);
  b.clearSpan-=span+dt*195.f;
  if(b.clearSpan>0)return false;
  int ignore=ownerHull(b.to);
  V point=b.p;
  auto sample=probeAt(point,124,true,ignore);
  b.clearSpan=std::max(0.f,(sample.space-7.f)*.68f);
  if(sample.space>1.2f){
   if(sample.space>span+2.f||span<3.6f)return false;
   point=mix(b.prev,b.p,.5f);
   sample=probeAt(point,span+2.f,true,ignore);
   if(sample.space>1.2f)return false;
  }
  V normal=sample.axis;
  point+=normal*(3.5f-sample.space);b.ttl=0;
  impacts++;if(!b.owner)playerImpacts++;
  if(!b.owner||b.to==0||mag(point-me().p)<sq(1940.f)||fxRand.i(7)==0){
   bool rock=sample.category>=ROCK&&sample.category<CHIP;
   V c=b.team?V(3.94,.491,.17):V(.39,1.84,3.73);
   float r=b.homing?45:b.owner==0?15:10;
   part(point,normal*6.f,c,r,.151,0);
   part(point+normal*2.f,normal*9.f,rock?V(.43,.34,.26):V(.63,.52,.44),r,.46,3,fxRand.v(0,17));
   for(int j=0;j<(!b.owner?8:3);j++){
    V d=fxRand.dir();if(dot(d,normal)<0)d=-d;
    V vel=(d+normal*.167f)*fxRand.v(22.f,83.f);
    part(point,vel,rock?V(1.91,.735,.193):V(3.114,1.273,.35),.45f,fxRand.v(.14f,.46f),1);
   }
   if(!b.owner&&!isDemo&&mag(point-me().p)<sq(560))emit(b.homing?BOOM:HIT,point,b.homing?.22f:.089f,b.homing?1.21f:1.71f,175);
  }
  return true;
 }
 // Tracking assistance can slide around a hull without affecting the aim
 // vector. It disengages immediately when the pilot commands a sidestep.
 V clearRoute(V p,V to,int selected,float dt){
  routeWait-=dt;
  V delta=to-p;float dist=length(delta);
  V d=unit(delta);
  if(routeWait<=0||selected!=routingTo){
   routeWait=.093f;routingTo=selected;
   int ignore=ownerHull(selected);
   float reach=glm::min(dist-31.f,1790.f);
   bool found=false;
   for(float t=13;t<reach;){
    auto s=probeAt(p+d*t,162.f,true,ignore);
    float clearance=t<185.f?32.f:10.f;
    if(s.space<clearance){
     V lateral=s.axis-d*dot(d,s.axis);
     if(mag(lateral)<.035f)lateral=mag(detour)>.04f?detour:view*Y;
     lateral=unit(lateral);
     // Prefer the previously chosen side when passing a ridge or corner.
     if(mag(detour)>.05f&&dot(detour,lateral)<-.46f)lateral=detour;
     detour=unit(lateral+detour*.68f);
     found=true;break;
    }
    t+=glm::max(6.f,(s.space-clearance)*.79f);
   }
   if(!found)detour=O;
  }
  if(mag(detour)<.1f)return O;
  steeringTime+=dt;
  V side=unit(detour-dot(detour,d)*d,view*Y);
  return side*128.f;
 }
