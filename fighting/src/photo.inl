 // Framing is a projection shift. The camera still orbits the ship, so the
 // subject stays on the focal plane even at wide angles and with bokeh on.
 int composition=0;
 V2 photoOffset={0,0};
 float lensDistance=0;
 void compose(int id){
  struct Shot{float x,y,d,roll,fov;V2 offset;};
  const Shot shots[]={
   {-.57f,.355f,29,0,46,{0,0}},
   {2.356f,.317f,31.f,.185f,39,{.31f,-.14f}},
   {-1.247f,.17f,36,.31f,38,{-.27f,.067f}},
   {-.191f,.129f,54,.19f,54,{.141f,-.32f}},
   {2.872f,1.208f,28,.43f,53,{.045f,.09f}},
   {.741f,.185f,19,0,46,{-.19f,-.03f}}
  };
  composition=id%6;
  auto a=shots[composition];photoX=a.x;photoY=a.y;photoRoll=a.roll;
  photoDist=a.d;photoFov=a.fov;photoOffset=a.offset;
 }
 void posePhoto(Battle& world,int id){
  V pos;Q rotation;float scale;
  if(id>=0){
   Ship& focus=world.units[id];pos=focus.p;rotation=focus.q;scale=focus.size;
  }else if(id==-2){
   pos=world.boss;rotation=world.bossQ*angleAxis(PI,Y);
   const float span[]={58.5f,53.6f,50.5f,53.3f};scale=span[world.zone()];
   if(world.phase==RETURN||world.phase==WIN)scale+=glm::min(61.f,world.phaseTime*4.85f);
  }else{
   auto& hull=world.props[-3-id];pos=hull.p;
   rotation=normalize(quat_cast(mat3(hull.model)*(1.f/hull.size)))*angleAxis(PI,Y);
   scale=34.f*hull.size;
  }
  V d(cosf(photoY)*sinf(photoX),sinf(photoY),cosf(photoY)*cosf(photoX));
  V dir=rotation*d,delta=dir*photoDist*scale;
  if(id<0)delta=dir*clamp(photoDist*scale,scale*10.5f,7250.f);
  if(!id&&world.flight<.51f&&world.map.hangar&&!world.front()){
   // Keep the camera in the open path of the moving cradle. Prevent going
   // under the flight deck or passing through the ring and hangar gantries.
   const float side=world.zone()==2?22.f:15.7f;
   delta.x=clamp(delta.x,-side,side);
   delta.y=clamp(delta.y,-3.69f,18.1f);
   delta.z=clamp(delta.z,-163.f,158.f);
   if(world.zone()==2){
    const float width=length(V2(delta.x,delta.y-4));
    if(width>24.5f){delta.x*=24.5f/width;delta.y=(delta.y-4)*24.5f/width+4;}
   }
   if(length(delta)<11.f){
    float ext=sqrtf(glm::max(0.f,121.f-sq(delta.y)));
    float radius=length(V2(delta.x,delta.z));
    if(radius>.00001f){delta.x*=ext/radius;delta.z*=ext/radius;}
    else delta.z=ext;
   }
  }
  V eye=id<0?pos+delta:world.keepViewClear(pos,pos+delta);
  // Large-ship pivots are intentionally inside the geometry. Keep the camera
  // outside the target and adjacent hulls without tracing from inside a hull.
  if(id<0||length(eye-pos)<9.8f*scale){
   for(int i=0;i<12;i++){
    auto gap=world.probeAt(eye,24);
    if(gap.space<9.f)eye+=gap.axis*(9.3f-gap.space);
    if(id>=0&&length(eye-pos)<9.8f*scale)eye=pos+unit(eye-pos)*9.81f*scale;
    else if(gap.space>=9.f)break;
   }
  }
  lensDistance=length(eye-pos);
  cam.set(eye,pos,angleAxis(photoRoll,unit(eye-pos))*(rotation*Y),photoFov,id<0?1.45f:.15f);
  cam.proj[2].x=-photoOffset.x;cam.proj[2].y=-photoOffset.y;
  cam.vp=cam.proj*cam.view;
  render.exposure=exp2f(photoEV);
  render.aperture=aperture==0?0:aperture==1?4.8f:aperture==2?11.4f:17.8f;
  render.focalPlane=lensDistance;
 }
