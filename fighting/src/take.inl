 // Live 3D replay and photo controls. Timeline units are seconds, measured
 // backwards from the pause point. Composition survives stepping and scrubbing.
 FlightRecorder recorder;
 double delay=0;
 bool running=false,scrubbing=false;
 int actor=0,pinned=-1;
 string caption;
 void beginTake(){
  running=scrubbing=false;delay=0;actor=0;pinned=-1;
  recorder.invalidate();
 }
 double horizon()const{return recorder.span();}
 void timelineKeys(){
  auto* k=input.pushed;
  if(k[GLFW_KEY_END]){running=false;delay=0;}
  if(k[GLFW_KEY_SPACE]){
   if(delay<.00001)delay=horizon();
   running=!running;
  }
  if(k[GLFW_KEY_COMMA]||k[GLFW_KEY_PERIOD]){
   running=false;
   delay=recorder.nudge(delay,k[GLFW_KEY_COMMA]?-1:1);
  }
  if(k[GLFW_KEY_F]){
   int dir=input.held[GLFW_KEY_LEFT_SHIFT]?5:1;
   actor=(actor+dir)%6;pinned=-1;
  }
  if(!input.button[0])scrubbing=false;
  if(showHUD&&(input.button[0]||input.pressed[0])&&horizon()>.0001){
   int w,h;glfwGetWindowSize(window,&w,&h);
   float x=float(input.x/std::max(1,w))*ui.W,y=float(input.y/std::max(1,h))*1080;
   float l=ui.left+44,r=ui.right-44;
   if(input.pressed[0]&&x>=l-9&&x<=r+9&&y>=866&&y<=920)scrubbing=true;
   if(scrubbing){running=false;delay=(1-sat((x-l)/(r-l)))*horizon();}
  }
 }
 void moveTake(float dt){
  auto* k=input.held;
  float direction=float(k[GLFW_KEY_A]-k[GLFW_KEY_D]);
  if(direction!=0){
   running=false;
   delay=glm::clamp(delay+direction*dt*(k[GLFW_KEY_LEFT_SHIFT]||k[GLFW_KEY_RIGHT_SHIFT]?.16:1.72),0.,horizon());
  }else if(running){
   delay=glm::max(0.,delay-dt*.35);
   if(delay<=.000001)running=false;
  }
 }
 int subject(Battle& world){
  int id=0;bool waiting=false;
  if(actor>=4&&world.flight>=0){
   if(actor==4&&(!world.front()||world.arrived)){
    caption=string("FLAGSHIP    /    ")+bossNames[world.zone()];return -2;
   }
   int start=actor==4?4:0;
   for(int i=start;i<start+4;i++){
    auto& hull=world.props[i];if(hull.r<=0)continue;
    for(auto& entry:fleet)if(entry.model==hull.kind){
     caption=string(actor==4?"HOSTILE":"FLEET")+"    /    "+entry.name;break;
    }
    return -3-i;
   }
  }
  if(actor&&world.flight>=0){
   if(actor==1&&world.live(2))id=2;
   if(actor==2&&world.live(4))id=4;
   if(actor==3){
    auto eligible=[&](int i){return world.live(i)&&i<=world.npcCount&&world.units[i].team&&world.units[i].model<=TITAN;};
    if(!eligible(pinned)){
     pinned=world.target;
     if(!eligible(pinned)){
      float close=1.e22f;pinned=-1;
      for(int i=1;i<=world.npcCount;i+=2)if(eligible(i)){
       float d=mag(world.units[i].p-world.me().p);
       if(d<close){close=d;pinned=i;}
      }
     }
    }
    if(eligible(pinned))id=pinned;
   }
  }
  auto& b=world.units[id];
  string tag=actor==1?"KITE":actor==2?"ROOK":actor==3?"HOSTILE":actor==4?"FLAGSHIP":actor==5?"FLEET":"LEAD";
  waiting=actor&&id==0;
  caption=waiting?(tag+"    /    待機中"):(tag+"    /    "+ships[b.model]);
  return id;
 }
 void timelineHUD(float L,float R){
  auto& u=ui;
  float span=float(horizon()),width=R-L;
  float pos=span>0?sat(1.f-float(delay)/span):1;
  float x=L+width*pos,y=896;
  u.grad(0,748,u.W,332,op(ink,0),op(ink,.985),false);
  u.label(L,848,running?"PLAY    /    0.35x":"REPLAY    /    HOLD",20,running?aqua:sunset,0,2.1f);
  u.label(L+260,848,delay<.00001?string("00.00 s"):fmt("-%05.2f s",delay),22,paper,0,1);
  u.label(L+438,848,"F   被写体     "+caption,18,aqua,0,1.24f);
  u.label(R,848,"A D  時間移動      ,  .  コマ送り      SPACE  再生 / 停止      END  現在",18,paper,2);
  u.rect(L,y-2,width,4,op(dim,.51));
  u.rect(L,y-2,width*pos,4,aqua);
  for(int i=0;i<=int(span)&&span>.04;i++){
   float tx=R-width*i/span;
   u.rect(tx-1,y-10,2,14,op(paper,.79));
   if(span>=3.f)for(int k=1;k<5;k++){
    float fx=tx-.2f*k*width/span;
    if(fx>L)u.rect(fx,y-5,1,9,op(dim,.6));
   }
  }
  u.rect(x-2.5f,y-10,5,24,sunset);u.triangle({x-8,y-17},{x+8,y-17},{x,y-8},sunset);
 }
