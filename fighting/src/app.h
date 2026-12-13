#pragma once
#include "motion.h"
#include "replay.h"
enum Page{HOME,DEPLOY,OPTIONS,GUIDE,PLAY,PAUSE,PHOTO,DEBRIEF,SHOW,GALLERY,MEASURE,REPORT};
struct Settings{
 int craft=0,mission=0,level=0,quality=2,volume=68,music=70,sfx=84,sense=8,invert=0,shake=7,tips=1,full=0,limit=1,density=2,vsync=0,glare=0;
 int high[5]={},clears=0,livery[3]={};

 void load(){
  std::ifstream f("pilot.ini");string ver;if(f>>ver&&(ver=="PHX3"||ver=="PHX2")){
   Settings a;
   if(f>>a.craft>>a.mission>>a.level>>a.quality>>a.volume>>a.music>>a.sfx>>a.sense>>a.invert>>a.shake>>a.tips>>a.full>>a.limit>>a.density>>a.vsync>>a.high[0]>>a.high[1]>>a.high[2]>>a.high[3]){
    if(ver=="PHX3"){if(!(f>>a.high[4]))return;}else{a.high[4]=a.high[3];a.high[3]=0;if(a.mission==3)a.mission=4;}
    if(!(f>>a.clears)||a.clears<0||a.clears>15)return;
    int r=0,s=0,t=0;
    if(f>>r>>s>>t){a.livery[0]=clamp(r,0,3);a.livery[1]=clamp(s,0,3);a.livery[2]=clamp(t,0,3);if(f>>t)a.glare=clamp(t,0,2);}
    if(a.sense>0&&a.sense<=20&&a.invert>=0&&a.invert<=1&&a.shake>=0&&a.shake<=10&&a.full>=0&&a.full<=1&&a.vsync>=0&&a.vsync<=1&&a.tips>=0&&a.tips<=1&&a.craft>=0&&a.craft<3&&a.mission>=0&&a.mission<5&&a.level>=0&&a.level<3&&a.quality>=0&&a.quality<4&&a.limit>=0&&a.limit<=3&&a.density>=0&&a.density<3&&a.volume>=0&&a.volume<=100&&a.sfx>=0&&a.sfx<=100&&a.music>=0&&a.music<=100)*this=a;
   }
  }
 }
 void save(){
  if(hidden)return;
  std::ofstream f("pilot.ini");
  f<<"PHX3 "<<craft<<" "<<mission<<" "<<level<<" "<<quality<<" "<<volume<<" "<<music<<" "<<sfx<<" "<<sense<<" "<<invert<<" "<<shake<<" "<<tips<<" "<<full<<" "<<limit<<" "<<density<<" "<<vsync;
  for(int n:high)f<<" "<<n;f<<" "<<clears;
  for(int n:livery)f<<" "<<n;f<<" "<<glare;
 }
 void audioLevel(float v=1){audio.gain(volume*.01f*v,music*.01f,sfx*.01f);}
};
struct Input{
 bool held[520]{},pushed[520]{},button[10]{},pressed[10]{};
 bool pad=false,move=false;
 int wing=0;
 float dx=0,dy=0;double x=0,y=0,scroll=0;int last[20]={};GLFWgamepadstate gp{};
 void clear(){for(auto& k:pushed)k=false;for(auto& k:pressed)k=false;dx=dy=0;scroll=0;move=false;wing=0;}
 void reset(){clear();for(auto& k:held)k=false;for(auto& k:button)k=false;}
 void sample(){
#if defined(__EMSCRIPTEN__)
  // The bundled GLFW WebGL port does not expose joystick polling.
  pad=false;
#else
  if(!glfwGetGamepadState(GLFW_JOYSTICK_1,&gp)){pad=false;return;}
  pad=true;
  int keys[]={GLFW_KEY_ENTER,GLFW_KEY_ESCAPE,GLFW_KEY_Q,GLFW_KEY_E,GLFW_KEY_TAB,GLFW_KEY_LEFT_SHIFT,GLFW_KEY_F1,GLFW_KEY_ESCAPE,0,GLFW_KEY_C,GLFW_KEY_F2,GLFW_KEY_UP,GLFW_KEY_RIGHT,GLFW_KEY_DOWN,GLFW_KEY_LEFT};
  for(int i=0;i<=GLFW_GAMEPAD_BUTTON_LAST;i++){
   if(gp.buttons[i]&&!last[i]&&keys[i]){
    pushed[keys[i]]=true;
    if(i==GLFW_GAMEPAD_BUTTON_DPAD_LEFT)wing=1;
    if(i==GLFW_GAMEPAD_BUTTON_DPAD_UP)wing=2;
    if(i==GLFW_GAMEPAD_BUTTON_DPAD_RIGHT)wing=3;
    if(i==GLFW_GAMEPAD_BUTTON_DPAD_DOWN)wing=4;
   }
   last[i]=gp.buttons[i];
  }
#endif
 }
 float analog(int i){
  if(!pad)return 0;
  float n=gp.axes[i];return abs(n)>.17f?sign(n)*(abs(n)-.17f)/.83f:0;
 }
}input;
string qualityNames[]={"PERFORMANCE  /  900p","BALANCED  /  1080p","HIGH  /  1440p","ULTRA  /  4K"};
int caps[]={0,144,120,60},populations[]={82,132,204};
struct App{
 Page page=HOME,prev=HOME;
 Settings opt;
 Battle game,preview;
 Motion history;
 float clock=0,elapsed=0,framesTime=0,sensitivity=1,fps=0,smooth=0;
 float photoDist=25,photoX=.64,photoY=.28,moveYaw=0,movePitch=0,shotTime=0,hover=0;
 int sel=0,mode=0,prevSel=0,frames=0,selection=-1,shotNo=0;
 bool showFPS=false,showHUD=true,pendingShot=false,wasPaused=false,assisting=false,recorded=false,quit=false,muted=false;
 float photoEV=0,photoRoll=0,photoFov=46;
 int aperture=0;
 bool savedPhoto=false,afterAction=false;
 bool singleFire=false,singleAlt=false;bool focused=true,cursor=false,first=true,cycle=false,pulse=false,evade=false;
 int savedW=1920,savedH=1080,savedX=80,savedY=100;
 double accumulator=0;
 string shotName;
 #include "take.inl"
 #include "photo.inl"
 #include "tour.inl"
 #include "gallery.inl"
 #include "performance.inl"
 void config(){
  if(!hidden)opt.load();
  opt.audioLevel();audio.track(MENU);
  if(opt.full&&!hidden){opt.full=0;fullscreen();}
  preview.init({0,0,1,0,82,false},true,1629);
  const auto w=window;
  glfwSetWindowUserPointer(w,this);
  glfwSetKeyCallback(w,[](GLFWwindow*,int k,int,int action,int){
   if(k<0||k>=520)return;
   input.held[k]=action!=GLFW_RELEASE;if(action==GLFW_PRESS)input.pushed[k]=true;
  });
  glfwSetMouseButtonCallback(w,[](GLFWwindow*,int k,int a,int){if(k<10&&k>=0){input.button[k]=a!=GLFW_RELEASE;if(a==GLFW_PRESS)input.pressed[k]=true;}});
  glfwSetCursorPosCallback(w,[](GLFWwindow* w,double x,double y){
   auto self=(App*)glfwGetWindowUserPointer(w);
   if(!self->first){input.dx+=float(x-input.x);input.dy+=float(y-input.y);input.move=true;}
   input.x=x;input.y=y;self->first=false;
  });
  glfwSetScrollCallback(w,[](GLFWwindow*,double,double y){input.scroll+=y;});
  glfwSetWindowFocusCallback(w,[](GLFWwindow* w,int f){
   auto* app=(App*)glfwGetWindowUserPointer(w);app->focused=!!f;
   input.reset();app->first=true;
   if(!f&&!hidden&&app->page==MEASURE)app->stopMeasure(false);
   if(!f&&!hidden&&app->page==PLAY)app->go(PAUSE);
   app->opt.audioLevel(f?1.f:0.f);
  });
  glfwSwapInterval(opt.vsync);note("Controls ready");
 }
 void fullscreen(){
  if(hidden)return;
  opt.full=!opt.full;
  if(opt.full){
   glfwGetWindowPos(window,&savedX,&savedY);glfwGetWindowSize(window,&savedW,&savedH);
   auto mon=glfwGetPrimaryMonitor();const auto* v=glfwGetVideoMode(mon);int x=0,y=0;glfwGetMonitorPos(mon,&x,&y);
   glfwSetWindowAttrib(window,GLFW_DECORATED,GLFW_FALSE);glfwSetWindowPos(window,x,y);glfwSetWindowSize(window,v->width,v->height);
  }else{
   glfwSetWindowAttrib(window,GLFW_DECORATED,GLFW_TRUE);glfwSetWindowSize(window,savedW,savedH);glfwSetWindowPos(window,savedX,savedY);
  }
  opt.save();first=true;
 }
 void go(Page next,int index=0){
  history.clear();
  if(next==GUIDE||next==OPTIONS){prev=page;prevSel=sel;}
  if(next==SHOW){showHUD=true;tourSlow=false;goShot(opt.mission<4?opt.mission*5:0);}
  if(next==GALLERY){turntable=true;skyID=0;selectItem(opt.craft);showHUD=true;}
  if(next==PHOTO){afterAction=page==DEBRIEF;beginTake();if(afterAction){delay=horizon();running=delay>0;}wasPaused=page==PAUSE;showHUD=true;photoEV=0;aperture=0;compose(0);}
  page=next;sel=index;elapsed=0;selection=-1;first=true;accumulator=0;
  movePitch=moveYaw=0;cycle=pulse=evade=singleFire=singleAlt=false;
  if(next==HOME||next==DEPLOY){audio.track(MENU);audio.engine(0,.045f);opt.audioLevel();}
  if(next==PLAY){audio.track(game.front()&&game.phase>=BREACH?CRESCENDO:BATTLE+game.zone());opt.audioLevel();}
  if(next==PAUSE||next==PHOTO)opt.audioLevel(.42f);
  if(next!=PLAY&&next!=PHOTO&&next!=DEBRIEF&&!hidden)audio.play(RADIO,.12f,1.82f);
  if(!hidden){
   cursor=next==PLAY;glfwSetInputMode(window,GLFW_CURSOR,cursor?GLFW_CURSOR_DISABLED:GLFW_CURSOR_NORMAL);
   if(glfwRawMouseMotionSupported())glfwSetInputMode(window,GLFW_RAW_MOUSE_MOTION,cursor);
  }
 }
 void start(bool dock=true){
  recorder.clear();
  int zone=opt.mission==4?(opt.craft+opt.clears)%3:opt.mission;
  game.init({zone,opt.craft,opt.level,opt.mission==4,populations[opt.density],dock,opt.livery[opt.craft]},false,48175+int(clock*1000));
  opt.save();mode=0;showHUD=true;recorded=false;go(PLAY);
 }
 void back(){
  switch(page){
   case MEASURE:stopMeasure(false);break;
   case REPORT:go(HOME,5);break;
   case OPTIONS:case GUIDE:opt.save();go(prev,prevSel);break;
   case PLAY:go(PAUSE);break;
   case PAUSE:go(PLAY);break;
   case PHOTO:showHUD=true;if(afterAction){go(DEBRIEF);opt.audioLevel();}else go(wasPaused?PAUSE:PLAY);break;
   case DEPLOY:case DEBRIEF:case SHOW:showHUD=true;go(HOME);break;
   case GALLERY:showHUD=true;go(HOME,2);break;
   case HOME:sel=6;break;
  }
 }
 void adjust(int n,int dir){
  auto change=[&](int& ref,int max){ref=(ref+dir+max)%max;};
  if(page==DEPLOY){
   if(n==0)change(opt.mission,5);
   if(n==1)change(opt.craft,3);
   if(n==2)change(opt.level,3);
   if(n==3)change(opt.density,3);
  }
  if(page==OPTIONS){
   if(n==0)change(opt.quality,4);
   if(n==1)change(opt.limit,4);
   if(n==2)fullscreen();
   if(n==3){opt.vsync=!opt.vsync;glfwSwapInterval(opt.vsync);}
   if(n==4)opt.sense=clamp(opt.sense+dir,1,20);
   if(n==5)opt.invert=!opt.invert;
   if(n==6)opt.shake=clamp(opt.shake+dir,0,10);
   if(n==7)opt.tips=!opt.tips;
   if(n==11)change(opt.glare,3);
   if(n>=8&&n<11){int& a=n==8?opt.volume:n==9?opt.music:opt.sfx;a=clamp(a+dir*5,0,100);opt.audioLevel();}
  }
  audio.play(RADIO,.105f,2.25f);opt.save();
 }
 void confirm(int n){
  switch(page){
   case HOME:if(n==0)go(DEPLOY,4);else if(n==1)go(SHOW);else if(n==2)go(GALLERY);else if(n==3)go(GUIDE);else if(n==4)go(OPTIONS);else if(n==5)measure();else quit=true;break;
   case DEPLOY:if(n==4)start();else if(n==5)back();else adjust(n,1);break;
   case GUIDE:back();break;
   case OPTIONS:if(n==12)back();else adjust(n,1);break;
   case PAUSE:if(n==0)back();else if(n==1)go(PHOTO);else if(n==2)go(GUIDE);else if(n==3)go(OPTIONS);else if(n==4)start(false);else go(HOME);break;
   case DEBRIEF:if(n==0){if(game.phase==WIN&&opt.mission<3){opt.mission++;go(DEPLOY,4);}else start(false);}else if(n==1)go(DEPLOY,4);else go(HOME);break;
   case SHOW:back();break;
   default:break;
  }
 }
 void handle(){
  auto& in=input;auto* k=in.pushed;auto* h=in.held;
  if(page==MEASURE){if(k[GLFW_KEY_ESCAPE]||k[GLFW_KEY_BACKSPACE]||in.pressed[1])back();return;}
  if(k[GLFW_KEY_F11])fullscreen();
  if(k[GLFW_KEY_F3])showFPS=!showFPS;
  if(k[GLFW_KEY_F12])pendingShot=true;
  if(k[GLFW_KEY_F2])showHUD=!showHUD;
  if(k[GLFW_KEY_ESCAPE]||k[GLFW_KEY_BACKSPACE]||in.pressed[1]&&(page!=PLAY&&page!=PHOTO)){back();return;}
  if(k[GLFW_KEY_F1]){
   if(page==GUIDE)back();else if(page==PLAY||page==HOME||page==PAUSE)go(GUIDE);
   return;
  }
  if(page==PLAY){
   if(k[GLFW_KEY_P]){go(PAUSE);return;}
   if(k[GLFW_KEY_V]){go(PHOTO);return;}
   if(k[GLFW_KEY_R]||in.wing||k[GLFW_KEY_1]||k[GLFW_KEY_2]||k[GLFW_KEY_3]||
      (k[GLFW_KEY_ENTER]&&(game.flight<0||game.collapseView())))recorder.cut=true;
   if(k[GLFW_KEY_R]||in.wing==4)game.repairFleet();
   if(k[GLFW_KEY_C])mode=(mode+1)%3;
   for(int i=1;i<=3;i++)if(k[GLFW_KEY_0+i]||in.wing==i)game.orderWing(i);
   if(k[GLFW_KEY_ENTER]&&game.collapseView())game.skipped=true;
   if(k[GLFW_KEY_ENTER]&&game.flight<0){history.clear();game.flight=0;game.me().p=game.home;game.speed=151;game.invinc=2;game.boost=0;}
   if(elapsed>.14){
    float factor=opt.sense*.00028f;
    moveYaw=clamp(moveYaw+in.dx*factor,-.94f,.94f);
    movePitch=clamp(movePitch-in.dy*factor*(opt.invert?-1:1),-.89f,.89f);
   }
   singleFire|=in.pressed[0]||k[GLFW_KEY_J];singleAlt|=in.pressed[1]||k[GLFW_KEY_K];cycle|=k[GLFW_KEY_TAB];pulse|=k[GLFW_KEY_E];evade|=k[GLFW_KEY_Q];return;
  }
  if(page==PHOTO){
   if(k[GLFW_KEY_V]){back();return;}
   timelineKeys();
   if(k[GLFW_KEY_C])aperture=(aperture+1)%4;
   if(k[GLFW_KEY_R])photoFov=photoFov>41&&photoFov<60?32:photoFov>26&&photoFov<=41?22:photoFov<=26?66:46;
   if(k[GLFW_KEY_TAB])compose(composition+(h[GLFW_KEY_LEFT_SHIFT]?5:1));
   if(k[GLFW_KEY_HOME]){compose(0);aperture=0;photoEV=0;}
   if(in.button[1]){
    int w,h;glfwGetWindowSize(window,&w,&h);
    photoOffset=glm::clamp(photoOffset+V2(2*in.dx/std::max(w,1),-2*in.dy/std::max(h,1)),V2(-.86),V2(.86));
   }
   if(in.button[0]&&!scrubbing){photoX-=in.dx*.006f;photoY+=in.dy*.006f;}
   photoY=clamp(photoY,-1.43f,1.43f);photoDist=clamp(photoDist*powf(.849f,(float)in.scroll),11.f,480.f);return;
  }
  if(page==DEBRIEF&&horizon()>.01&&(k[GLFW_KEY_V]||(in.pressed[0]&&selection==407))){go(PHOTO);return;}
  if(page==REPORT){
   if(k[GLFW_KEY_R])measure();else if(k[GLFW_KEY_ENTER]||k[GLFW_KEY_SPACE]||in.pressed[0])back();return;
  }
  if(page==DEPLOY||page==GALLERY){
   int id=page==DEPLOY?opt.craft:item;
   if(id<3&&(k[GLFW_KEY_F]||k[GLFW_KEY_Q]||(in.pressed[0]&&selection>=300))){
    int n=in.pressed[0]&&selection>=300?selection-300:(opt.livery[id]+(h[GLFW_KEY_LEFT_SHIFT]?3:1))%4;
    opt.livery[id]=clamp(n,0,3);
    audio.play(RADIO,.121f,1.46f+opt.livery[id]*.13f);opt.save();
    return;
   }
  }
  if(page==GALLERY){galleryControl();return;}
  if(page==SHOW){tourControl();return;}
  int n=page==HOME?7:page==PAUSE||page==DEPLOY?6:page==OPTIONS?13:page==DEBRIEF?3:1;
  bool prev=k[GLFW_KEY_UP]||k[GLFW_KEY_W],next=k[GLFW_KEY_DOWN]||k[GLFW_KEY_S]||k[GLFW_KEY_TAB];
  if(prev||next){
   sel=(sel+n+(prev?-1:1))%n;
   audio.play(RADIO,.093f,2.41f);
  }
  if(k[GLFW_KEY_LEFT]||k[GLFW_KEY_A])adjust(sel,-1);
  if(k[GLFW_KEY_RIGHT]||k[GLFW_KEY_D])adjust(sel,1);
  if(k[GLFW_KEY_ENTER]||k[GLFW_KEY_SPACE]){confirm(sel);return;}
  if(in.pressed[0]&&selection>=0){if(selection>=100)adjust(selection-100,-1);else confirm(selection);}
 }
 void update(float dt){
  framesTime+=dt;frames++;
  if(framesTime>.33){fps=frames/framesTime;frames=0;framesTime=0;}
  clock+=dt;elapsed+=dt;shotTime-=dt;
  if(page==MEASURE){
   accumulator+=std::min(.091f,dt);
   while(accumulator>=1./120){
    if(accumulator<2./120)history.before(game,1.f/120);
    Pilot p;game.autoFly(p);game.step(1.f/120,p);
    accumulator-=1./120;
   }
   return;
  }
  if(page==GALLERY)moveGallery(dt);
  if(page==SHOW){tourHint-=dt;if(tourSlow)dt*=.25f;tourTime+=dt;if(tourTime>=8.f)goShot(tourIndex+1,false);}
  if(page==PHOTO){
   moveTake(dt);
   auto* k=input.held;
   photoRoll+=dt*1.45f*(k[GLFW_KEY_E]-k[GLFW_KEY_Q]);
   photoEV=clamp(photoEV+dt*1.4f*(k[GLFW_KEY_W]-k[GLFW_KEY_S]),-2.f,2.f);
   photoX+=dt*(input.analog(2)+k[GLFW_KEY_RIGHT]-k[GLFW_KEY_LEFT])*1.61f;
   photoY=clamp(photoY+dt*(input.analog(3)+k[GLFW_KEY_UP]-k[GLFW_KEY_DOWN])*1.33f,-1.43f,1.43f);
  }
  if(page==PLAY){
   auto& in=input;auto* h=in.held;auto& gp=in.gp;
   const float tick=opt.limit==1?1.f/144:1.f/120;accumulator+=std::min(.091f,dt);
   while(accumulator>=tick){
    Pilot p;
    p.fire=singleFire||in.button[0]||h[GLFW_KEY_J]||(in.pad&&gp.axes[5]>-.24f);
    p.secondary=singleAlt||in.button[1]||h[GLFW_KEY_K]||(in.pad&&gp.axes[4]>-.24f);
    singleFire=singleAlt=false;
    p.chase=h[GLFW_KEY_SPACE]||(in.pad&&gp.buttons[0]);assisting=p.chase;
    p.accel=h[GLFW_KEY_W]||in.analog(1)<-.41f;p.brake=h[GLFW_KEY_S]||in.analog(1)>.41f;p.boost=h[GLFW_KEY_LEFT_SHIFT]||h[GLFW_KEY_RIGHT_SHIFT]||(in.pad&&gp.buttons[5]);
    p.strafe=clamp(float(h[GLFW_KEY_D]-h[GLFW_KEY_A])+in.analog(0),-1.f,1.f);
    p.roll=h[GLFW_KEY_X]-h[GLFW_KEY_Z];
    p.evade=evade;p.pulse=pulse;p.cycle=cycle;evade=pulse=cycle=false;
    float speed=game.turn()*tick;
    float mx=clamp(moveYaw*.166f,-speed,speed),my=clamp(movePitch*.166f,-speed,speed);moveYaw-=mx;movePitch-=my;
    p.yaw=mx+speed*(in.analog(2)+h[GLFW_KEY_RIGHT]-h[GLFW_KEY_LEFT]);
    p.pitch=my+speed*((opt.invert?1:-1)*in.analog(3)+h[GLFW_KEY_UP]-h[GLFW_KEY_DOWN]);
    if(accumulator<2.*tick)history.before(game,tick);
    recorder.record(game,tick,p);
    game.step(tick,p);accumulator-=tick;
    if(game.ended()&&game.finTime>1.7f){
     if(!recorded){
      recorded=true;opt.high[opt.mission]=std::max(opt.high[opt.mission],game.score);
      if(game.phase==WIN)opt.clears|=1<<opt.mission;opt.save();
     }
     go(DEBRIEF);break;
    }
   }
  }
  if(page==HOME||page==DEPLOY||page==SHOW||((page==GUIDE||page==OPTIONS)&&prev==HOME)){
   accumulator+=dt;
   while(accumulator>=1./60){
    if(page==SHOW&&accumulator<2./60)history.before(preview,1.f/60);
    preview.step(1.f/60,{});accumulator-=1./60;
   }
  }
 }

 bool menuBackground(){return page==HOME||page==DEPLOY||page==SHOW||((page==OPTIONS||page==GUIDE)&&prev==HOME);}
 void background(){
  auto& g=render;g.transient=opt.glare==1?.47f:opt.glare==2?.145f:1.f;g.impact=g.boost=0;g.fade=1;g.cinema=0;
  if(page==GALLERY)showcase();else if(menuBackground()){
   int zone=page==SHOW?tourIndex/5:page==DEPLOY?(opt.mission==4?(opt.craft+opt.clears)%3:opt.mission):0;
   if(preview.zone()!=zone)preview.init({zone,0,1,0,82,false},true,1629);
   g.setup(zone,page==SHOW?preview.time:clock,opt.quality);
   if(page==SHOW){
    tourView();
   }else{
    bool deck=page==DEPLOY;
    int model=opt.craft;
    V p=V(0,146,1335);
    float t=clock;
    float angle=deck?cosf(t*.17f)*.546f+1.991f:.794f+sinf(t*.093f)*.23f;
    float elev=deck?.324f+sinf(t*.18f)*.081f:.196f+.062f*cosf(t*.21f);
    V eye=p+V(0,1.21,27.5);
    cam.set(eye,p,Y,deck?40:36.5f);
    cam.proj[2].x=deck?-.378f:-.333f;cam.proj[2].y=deck?-.039f:.011f;
    cam.vp=cam.proj*cam.view;
    preview.scene(false);
    if(deck){g.aperture=6.4f;g.focalPlane=28;}
    Q q=deck?angleAxis(.069f+.091f*sinf(.26f*t),Z)*angleAxis(elev,X)*angleAxis(angle,Y):angleAxis(angle,Y)*angleAxis(elev,X)*angleAxis(.39f+.096f*sinf(t*.201f),Z);
    g.focus=p;g.ship(model,pose(p,q,deck?.818f:.91f),25,deck?.818f:.91f,.81f,0,0,true,opt.livery[model]);
    g.light(p+V(10,5,3),{1.51,.74,.24},23);
    g.light(p+V(-8,-12,3),{.19,.42,.89},21);
   }
  }else if(page==PHOTO){
   auto& world=recorder.sample(game,delay);
   Motion::Scope take(recorder.interpolation,world,recorder.part,&world!=&game&&recorder.part<recorder.interpolation.dt-1.e-7f);
   g.setup(world.zone(),world.time,opt.quality);
   int id=subject(world);
   posePhoto(world,id);world.scene(true,0,id);
  }else{
   g.setup(game.zone(),game.time,opt.quality);
   game.camera(mode,opt.shake*.1f);
   game.scene(true,mode);
   g.impact=game.hurt*(game.shield>0?.47f:1.f);g.boost=game.boost*.63f;
   if(game.collapseView()){g.cinema=1;g.fade=1.f-.34f*ease((game.phaseTime-2.15f)/.22f);}
  }
  g.draw();
 }
 void header(string label,string caption){
  auto& u=ui;float l=u.left+44;
  u.emblem(l+19,93,22,sunset);u.text(l+61,95,"PERIHELION",24,paper,0,5.2);
  u.text(u.right-22,95,caption,17,op(paper,.81),2,3.4);
  u.rect(l,143,u.W-l*2,1,op(paper,.25));
  u.text(l,218,label,43,paper,0,2);
 }
 void button(int idx,float x,float y,float w,string title,string end="",bool action=false){
  auto& u=ui;bool hit=u.hover(x,y-32,w,64);
  if(hit){selection=idx;if(input.move)sel=idx;}
  bool chosen=sel==idx;V4 color=chosen?ink:paper;
  if(chosen){
   u.quad({x,y-32},{x+w,y-32},{x+w-16,y+31},{x,y+31},action?sunset:paper);
   u.triangle({x+w-49,y-7},{x+w-37,y},{x+w-49,y+7},ink);
  }else{
   u.grad(x,y-32,w,64,op(nav,.57),op(nav,.04));u.rect(x,y+31,w-11,1,op(paper,.183));
   if(action)u.rect(x,y-32,4,63,sunset);
  }
  u.text(x+26,y,title,23.5,color,0,2.5);
  if(end.size())u.text(x+w-75,y,end,15.5f,chosen?op(ink,.68f):dim,2,2.6);
 }
 void choice(int idx,float x,float y,float w,string caption,string val,bool compact=false){
  auto& u=ui;float h=compact?47:69;bool hit=u.hover(x,y-h/2,w,h);
  if(hit){selection=u.mouse.x<x+w*.57f?idx+100:idx;if(input.move)sel=idx;}
  V4 a=sel==idx?sunset:paper;
  if(sel==idx){u.grad(x,y-h/2,w,h,op(paper,.13),op(paper,.04));u.rect(x,y-h/2,3,h,sunset);}
  u.text(x+22,y,caption,compact?20:22,a,0,1);
  u.text(x+w*.67f,y,val,compact?21:24,a,1,1.17);
  float b=x+w*.35f;
  for(float s:{-1.f,1.f}){
   V2 p(s<0?b:x+w-23,y);for(float sign:{1.f,-1.f})u.line(p,p+V2(-s*7,sign*6),2,a);
  }
  u.rect(x,y+h/2,w,1,op(paper,.16));
 }
 void menus(){
  auto& u=ui;float m=u.mid,W=u.W,L=u.left+44,R=u.right-44;
  if(page==MEASURE||page==REPORT){benchmarkHud();return;}
  if(page==GALLERY){galleryHUD();return;}
  if(page==SHOW){tourHUD();return;}
  if(page==PHOTO){
   if(showHUD){
    timelineHUD(L,R);
    u.label(L,947,"フォトモード",25,paper,0,2);
    u.label(L+221,947,fmt("TAB    構図   %02d / 06      HOME    初期化",composition+1),18,dim,0,1.35f);
    u.label(R,947,fmt("FOV   %02d     /    EV  %+.1f     /    BOKEH   %d    /    DIST   %.1f m",int(photoFov),photoEV,aperture,lensDistance),19,aqua,2,2);
    u.rect(L,979,R-L,1,op(paper,.33));
    u.label(L,1018,"左ドラッグ  回転     右ドラッグ  位置     ホイール  距離     Q E  傾き     W S  露出     R  画角     C  背景ぼかし",18,paper);
    u.label(R,1018,"F2  表示    F12  撮影    SHIFT + F12  4K    V  戻る",18,paper,2);
   }return;
  }
  if(page==HOME||page==DEPLOY){
   bool d=page==DEPLOY;
   u.grad(0,0,W*.71f,1080,op(ink,.964),op(ink,0));
   u.grad(0,0,W*.46f,1080,op(ink,.82),op(ink,0));
   u.grad(0,766,W,314,op(ink,0),op(ink,.94),false);
   u.grad(0,0,W,221,op(ink,.55),op(ink,0),false);
   if(!d){
    float y=262;
    u.emblem(L+21,108,26,sunset);
    u.text(L+72,108,"ORBITAL DEFENSE FLEET",17,dim,0,4);
    u.text(R,108,fmt("%02d    /    AURORA   SQUADRON",opt.craft==0?7:opt.craft==1?12:33),17,paper,2,2.9);
    float scale=std::min(1.f,W/1830);
    u.text(L-3,y,"PERIHELION",93*scale,paper,0,6.4f*scale);
    u.rect(L+2,y+71,45,3,sunset);
    u.text(L+66,y+72,"近 日 点    /    軌 道 艦 隊 戦",19,op(paper,.87),0,2.8);
    string a[]={"作戦開始","艦隊を観る","機体図鑑","操縦ガイド","設定","性能テスト","終了"};
    string b[]={"SORTIE","CINEMA","ARCHIVE","CONTROLS","OPTIONS","BENCHMARK","QUIT"};
    for(int i=0;i<7;i++)button(i,L,425+i*72,436,a[i],b[i],i==0);
    u.text(R,930,fmt("A - 0%d     /     %s",opt.craft+1,ships[opt.craft].c_str()),21,paper,2,4);
    u.rect(R-260,958,260,1,op(paper,.41));u.rect(R-63,957,63,3,sunset);
    u.text(R,986,places[0]+"     /     低軌道防衛群",16,dim,2,2);
    u.key(L,977,"W S","選択");u.key(L+162,977,"ENTER","決定");u.key(L+348,977,"F11","全画面");
   }else{
    header("出撃準備","MISSION   /   01 - 05");
    choice(0,L,322,591,"作戦",fmt("0%d   %s",opt.mission+1,missions[opt.mission].c_str()));
    choice(1,L,405,591,"機体",ships[opt.craft]);
    choice(2,L,488,591,"難易度",modes[opt.level]);
    choice(3,L,571,591,"交戦規模",fmt("%d 機",populations[opt.density]+1));
    string brief[]={"精鋭三機を退け、敵旗艦を沈める。","母艦を守り、遭難信号を回収する。","軌道環を突破して要塞の動力を断つ。","味方艦を守り、双塔の指揮要塞を沈める。","撃墜数を伸ばし、増援に耐え続ける。"};
    u.text(L,663,places[opt.mission],26,sunset,0,2);u.text(L,712,brief[opt.mission],21,paper);
    u.text(L,761,fmt("BEST   %08d     %s",opt.high[opt.mission],opt.clears&(1<<opt.mission)?"CLEARED":""),18,dim,0,2);
    button(4,L,859,527,"発進","LAUNCH",true);button(5,L,932,527,"戻る","BACK");
    string info[]={"制空戦闘機   /   扱いやすい標準機","高速迎撃機   /   高速旋回・軽装甲","重攻撃機   /   四連射撃・重装甲"};
    paintChoices(R,727,opt.craft);
    u.label(R,807,ships[opt.craft],42,paper,2,5);u.label(R,866,info[opt.craft],20,dim,2,1);
    string gauges[]={"速度","旋回","耐久"};float num[][3]={{.77,.76,.65},{1,1,.46},{.64,.59,1}};
    for(int j=0;j<3;j++){float x=R-510+j*179;u.text(x,932,gauges[j],17);u.bar(x+51,928,93,7,num[opt.craft][j],aqua,6);}
    u.key(L,1017,"A D","切替");u.key(L+151,1017,"W S","選択");u.key(L+312,1017,"ENTER","決定");
   }
  }else if(page==PAUSE||page==DEBRIEF){
   u.grad(0,0,W,1080,op(ink,.96),op(ink,.29));u.grad(0,0,W*.68,1080,op(ink,.835),op(ink,0));
   if(page==PAUSE){
    header("一時停止","FLIGHT   /   HOLD");
    string titles[]={"再開","フォトモード","操縦ガイド","設定","再出撃","作戦を離脱"};
    for(int i=0;i<6;i++)button(i,L,362+78*i,475,titles[i],"",i==0);
    u.label(R,801,orders(game),26,paper,2);u.label(R,853,missions[opt.mission],21,sunset,2,3);
    u.key(L,978,"ESC","再開");
   }else{
    bool win=game.phase==WIN;header("作戦報告","DEBRIEF   /   "+missions[opt.mission]);
    u.text(L,353,win?"VICTORY":opt.mission==4?"SURVIVAL":"SIGNAL LOST",74,win?paper:sunset,0,5);
    u.text(L,431,game.result,24,dim,0,1);
    u.text(L,532,fmt("%08d",game.score),48,paper,0,3);
    u.text(L+288,539,"SCORE",18,sunset,0,3);
    u.text(L,609,fmt("撃墜  %d      最大コンボ  %d      時間  %02d:%02d",game.kills,game.best,int(game.time)/60,int(game.time)%60),22,paper);
    if(game.front())u.text(L,658,fmt("僚機の撃墜  %d     生還  %d 隻     補修  %d 回",game.wingAssists,4-game.down,game.repairs),19,aqua);
    else if(game.wingAssists>0)u.text(L,658,fmt("うち僚機の撃墜  %d",game.wingAssists),19,aqua);
    button(0,L,747,545,win&&opt.mission<3?"次の作戦へ":"再出撃","ENTER",true);
    button(1,L,821,545,"機体・作戦を変更");button(2,L,895,545,"タイトルへ");
    if(horizon()>.01){
     bool on=u.hover(R-367,906,381,67);
     if(on)selection=407;
     u.grad(R-361,911,369,54,op(ink,.18),op(ink,.71));
     u.key(R-326,938,"V","リプレイ   /   フォトモード",on?sunset:aqua);
    }
   }
  }else if(page==GUIDE){
   u.rect(0,0,W,1080,op(ink,.903));header("操縦ガイド","FLIGHT MANUAL");
   string a[][2]={{"MOUSE","旋回・上昇・下降"},{"LMB   /   J","主砲を連射"},{"RMB   /   K","追尾弾を発射"},{"SPACE","目標へ追尾旋回（長押し）"},{"TAB","別の敵に切り替える"},{"W  /  S","加速・減速"},{"A  /  D","左右にスライド"},{"SHIFT","ブースト"},{"Q","回避ロール　A で左へ"},{"E","パルス・シールド回復"},{"Z  /  X","機体を傾ける"},{"C","追尾・操縦席・遠景の切替"},{"V  /  F12","フォトモード・撮影"},{"F2  /  F3","HUD・FPS 表示"},{"F11","全画面の切替"},{"ESC","一時停止・戻る"}};
   for(int i=0;i<16;i++){
    float x=i<8?L:m+21,y=313+(i%8)*57;
    u.text(x,y,a[i][0],21,aqua,0,1.54);u.text(x+191,y,a[i][1],21,paper);u.rect(x,y+28,m-L-32,1,op(dim,.21));
   }
   u.text(L,798,"橙の目標を優先。中央の円が満ちたら右クリックで追尾弾。コアには 1,720 m 以内まで接近。",21,sunset);
   u.text(L,849,"パッド    右スティック 旋回     左スティック 移動     A 追尾     RT 射撃     LT 追尾弾     RB 加速     X 回避     Y パルス",18,dim);
   u.text(L,892,"僚機指示    1  編隊飛行    2  集中攻撃    3  自機を援護    /    同じキーで解除    /    パッド  左・上・右    /    土星  R・方向キー下  補修",18,aqua);
   button(0,L,966,343,"戻る","ESC");
  }else if(page==OPTIONS){
   u.rect(0,0,W,1080,op(ink,.89));header("設定","SYSTEM   /   OPTIONS");
   string titles[]={"描画品質","上限 FPS","全画面","垂直同期","マウス感度","上下反転","画面の揺れ","操作ヒント","全体音量","音楽","効果音","閃光の強さ"};
   auto yes=[](int x){return x?"ON":"OFF";};
   string vals[]={qualityNames[opt.quality],opt.limit?fmt("%d",caps[opt.limit]):"UNLIMITED",yes(opt.full),yes(opt.vsync),fmt("%02d / 20",opt.sense),yes(opt.invert),fmt("%d / 10",opt.shake),yes(opt.tips),fmt("%d %%",opt.volume),fmt("%d %%",opt.music),fmt("%d %%",opt.sfx),opt.glare==1?"弱め":opt.glare==2?"最小":"標準"};
   for(int i=0;i<12;i++)choice(i,L,290+i*50,735,titles[i],vals[i],true);
   u.label(R,307,fmt("%d  x  %d",render.w,render.h),32,paper,2,3);
   u.text(R,361,"内部描画解像度",19,dim,2,1);
   u.text(R,434,"描画解像度はウィンドウに合わせて制限",18,dim,2);
   u.text(R,472,"設定は自動保存されます",18,dim,2);
   u.text(R,562,"閃光の強さは爆発・跳躍・被弾時の光に反映",18,dim,2);
   button(12,L,932,371,"戻る","ESC");u.key(L+454,932,"A D","数値を変更");
  }
 }
 void frame(){
  ui.resize();int w,h;glfwGetWindowSize(window,&w,&h);
  ui.mouse=V2(float(input.x/std::max(1,w))*ui.W,float(input.y/std::max(1,h))*1080);
  Motion::Scope interpolate(history,page==SHOW?preview:game,accumulator,page==PLAY||page==MEASURE||page==SHOW);
  selection=-1;background();
  if(page==PLAY){if(showHUD&&!game.ended())hud(game,mode,assisting,opt.tips);}
  else if(!pendingShot||page!=PHOTO)menus();
  if(showFPS&&!pendingShot)ui.label(ui.right,22,fmt("%.0f FPS    %d x %d",fps,render.w,render.h),16,aqua,2,1);
  if(shotTime>0&&!pendingShot)ui.label(ui.mid,52,savedPhoto?"保存しました    "+shotName:"画像を保存できませんでした",19,paper,1);
  ui.end();
 }
};
