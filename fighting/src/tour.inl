 // Live fly-through. Each of the five camera paths is evaluated against the
 // current sector and live vessel transforms, including the carrier's heading.
 int tourIndex=0;
 float tourTime=0,tourHint=0;
 bool tourSlow=false;
 void goShot(int n,bool manual=true){
  int old=tourIndex/5;
  tourIndex=(n+20)%20;tourTime=.001f;
  int zone=tourIndex/5;
  if(page!=SHOW||old!=zone){
   history.clear();
   preview.init({zone,0,1,0,populations[opt.density],false},true,781296u);
   audio.track(BATTLE+zone);audio.engine(.27f,.052f);
  }
  if(manual||old!=zone)tourHint=4.3f;
 }
 void tourControl(){
  auto* k=input.pushed;
  if(k[GLFW_KEY_ENTER]||input.pressed[0]){back();return;}
  if(k[GLFW_KEY_C])goShot((tourIndex/5+1)*5);
  if(k[GLFW_KEY_D]||k[GLFW_KEY_RIGHT])goShot(tourIndex+1);
  if(k[GLFW_KEY_A]||k[GLFW_KEY_LEFT])goShot(tourIndex-1);
  if(k[GLFW_KEY_SPACE]){tourSlow=!tourSlow;tourHint=3.8f;}
  if(k[GLFW_KEY_F2])tourHint=3.8f;
 }
 void tourView(bool inspect=false,float* margin=nullptr){
  auto& g=render;
  int zone=tourIndex/5,k=tourIndex%5;
  float t=tourTime*(1.f/8),v=.63f*t+.37f*ease(t);
  V b=preview.boss;
  auto up=[](float angle){return unit(Y+X*angle);};
  V focus=O,hero=O;
  Q tilt=ID;
  if(k==0){
   const V starts[]={{-407,401,2175},{-119,423,2031},{178,357,2011},{-281,311,2438}};
   const V ends[]={{463,129,1351},{-583,-82,997},{-418,-38,920},{211,26,1167}};
   cam.set(mix(starts[zone],ends[zone],v),mix(V(0,85,-1394),b,v),up((v-.5f)*.44f),56-6*v);
  }
  if(k==1){
   V center(zone==1?-40:57,125,1666);
   V travel=unit(V(zone%2?.126:-.112,-.073,-1));
   hero=center+travel*1330.f*v+Y*(35.f*sinf(PI*v));
   tilt=face(travel)*angleAxis((zone%2?-1.f:1.f)*(.35f+.22f*sinf(t*5.16f)),Z);
   V eye=V(17*cosf(v*2.66f),7+6*v,15+34*v);
   cam.set(hero+eye,hero+travel*(4+v*14),up(.397f-v*.72f),45+17*v);
  }
  if(k==2){
   auto& ship=preview.props[zone==2?1:zone==3?2:0];
   auto point=[&](V p){return V(ship.model*V4(p,1));};
   V eye=point({-207-83*sinf(PI*v),135+91*v,-481+822*v});
   if(zone==1)eye=point({364+30*sinf(PI*v),-87+282*v,492-849*v});
   if(zone==2)eye=point({-364+706*v,206-74*v,478-126*v});
   if(zone==3)eye=point({341-209*v,96+101*v,401-673*v});
   V q=point({-19,42,-161+337*v});
   if(zone==1||zone==3)q=point({12,27,80-236*v});
   if(zone==2)q=ship.p;
   cam.set(eye,q,up(-.07f+.21f*v),53-9*v);focus=q;
  }
  if(k==3){
   int index=zone==3?5:zone==1?3:2;
   auto& ship=preview.props[index];
   auto point=[&](V p){return V(ship.model*V4(p,1));};
   V p=point({-517+344*v,287-389*v,-559-64*v});
   if(zone==1)p=point({119+375*v,307-364*v,-446-138*v});
   if(zone==2)p=point({383-745*v,-145+294*v,629-45*v});
   cam.set(p,ship.p,up(-.41f+.64f*v),56-13*v);focus=ship.p;
  }
  if(k==4){
   float spread=zone==0?991:zone==2?566:737;
   V eye=b+V(spread*(1.f-1.87f*v),294-447*v,zone==2?656+58*v:1086-61*v);
   V target=b+V(181-354*v,52-92*v,65);
   cam.set(eye,target,up(.18f-v*.42f),zone==3?63:zone==2?65:57);focus=target;
  }
  if(inspect){
   *margin=std::min(*margin,preview.probeAt(cam.eye,140).space);
   if(k==1)for(int j=0;j<3;j++){
    float side=j==1?-1:1;
    V p=hero+(j?V(side*35,6+3*j,-68-26*j):O);
    *margin=std::min(*margin,preview.probeAt(p,140).space-9.f);
   }
   return;
  }
  preview.scene(false);
  g.focus=focus;
  if(k==1){
   int model=zone<3?zone:opt.craft;
   for(int j=0;j<3;j++){
    float side=j==1?-1:1;
    V p=hero+(j?V(side*35,6+3*j,-68-26*j):O);
    Q q=tilt*angleAxis(.078f*j*cosf(6*v+1.3f*j),Z);
    int id=(model+j)%3;
    g.ship(id,pose(p,q),length(cam.eye-p),1,1.04f,0,0,true,opt.livery[id]);
   }
   g.focus=hero;
   g.light(hero+cam.right*11.f+cam.up*6.f,V(.49,1.13,1.55),21);
  }
  g.cinema=1;g.fade=ease(t*17)*ease((1-t)*17);
 }
 void tourHUD(){
  if(!showHUD||pendingShot)return;
  auto& u=ui;int stage=tourIndex%5,zone=tourIndex/5;
  u.bars(91);
  if(tourHint>0){
   float k=sat(tourHint*1.8f);
   V4 c=op(paper,k);
   const char* titles[]={"全景","編隊","艦隊","巡洋艦","旗艦"};
   u.label(u.left+34,52,fmt("0%d   /   %s",zone+1,missions[zone].c_str()),21,op(sunset,k),0,2.1f);
   u.label(u.right-34,52,places[zone],20,c,2,1);
   u.label(u.left+34,1032,fmt("0%d   %s    /    %s",stage+1,titles[stage],tourSlow?"0.25x":"1.00x"),19,c,0,1.8);
   u.label(u.right-34,1032,"A D    カメラ      C    宙域      SPACE    スロー      F2    表示      ESC    戻る",18,c,2,1);
  }
 }
