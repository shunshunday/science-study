#pragma once
App app;
bool highResShot(string name){
 int lastW=width,lastH=height,lastQ=app.opt.quality;
 float lastAR=aspect;bool wasCapturing=capture;
 capture=true;width=3840;height=2160;aspect=16.f/9;app.opt.quality=3;
 if(captureSurface.w!=width||captureSurface.h!=height)captureSurface.make(width,height,false,false,true);
 app.frame();
 bool valid=saveShot(name);
 capture=wasCapturing;width=lastW;height=lastH;aspect=lastAR;app.opt.quality=lastQ;
 if(wasCapturing&&(captureSurface.w!=width||captureSurface.h!=height))captureSurface.make(width,height,false,false,true);
 screen();ui.resize();
 return valid;
}
void pages(){
 audio.init(true);app.config();
 int i=0;
 auto shot=[](int n){app.frame();saveShot(fmt("../tests/page%02d.png",n));glfwPollEvents();};
 app.update(.016);shot(i++);
 app.go(DEPLOY,4);shot(i++);
 app.opt.craft=1;app.opt.mission=1;app.clock=8;shot(i++);
 app.opt.craft=2;app.opt.mission=2;app.clock=30;shot(i++);
 app.go(HOME);app.go(GUIDE);shot(i++);app.back();app.go(OPTIONS);shot(i++);app.back();
 app.opt.craft=0;app.opt.mission=0;
 app.start(false);app.go(PAUSE);shot(i++);app.go(PHOTO);shot(i++);app.go(PLAY);app.mode=1;shot(i++);
 app.mode=2;shot(i++);app.game.finish(true,"旗艦の崩壊を確認");app.go(DEBRIEF);shot(i++);
 app.go(SHOW);app.update(2.7f);shot(i++);
 app.go(GALLERY);
 for(int j=0;j<14;j++){app.selectItem(j);app.skyID=(j/3)%3;shot(i++);}
 for(int j=1;j<3;j++){app.opt.craft=app.opt.mission=j;app.start(false);app.mode=1;
  for(int f=0;f<125;f++)app.game.step(1.f/120,{});
  shot(i++);}
 app.go(PHOTO);app.aperture=2;app.photoRoll=.18;app.photoEV=-.21;shot(i++);
 app.arcX=2.f;app.go(GALLERY);app.skyID=0;
 app.arcX=2.16;app.arcY=-.41f;shot(i++);
 app.selectItem(1);app.pendingShot=true;highResShot("../tests/hiresView.png");
 app.pendingShot=false;shot(i++);
 app.selectItem(14);app.skyID=3;shot(31);app.arcX=2.93f;app.arcY=-.13f;app.pendingShot=true;shot(32);app.pendingShot=false;
}
void loading(float amount){
 if(hidden)return;
 screen();glClearColor(.006,.017,.039,1);glClear(GL_COLOR_BUFFER_BIT);ui.resize();
 ui.emblem(ui.mid,412,56,sunset);ui.text(ui.mid,558,"PERIHELION",52,paper,1,10);
 ui.rect(ui.mid-180,660,360,2,op(dim,.29));ui.rect(ui.mid-180,659,360*amount,3,sunset);
 ui.text(ui.mid,703,fmt("ORBITAL SYSTEMS    /    %02d %%",int(amount*100)),15,dim,1,3);
 ui.end();glfwSwapBuffers(window);glfwPollEvents();
}
struct FramePacer{
 HANDLE timer=CreateWaitableTimerExW(nullptr,nullptr,0x00000002,TIMER_ALL_ACCESS);
 FramePacer(){timeBeginPeriod(1);}
 ~FramePacer(){if(timer)CloseHandle(timer);timeEndPeriod(1);}
 void wait(double deadline){
  double left=deadline-glfwGetTime();
  if(timer&&left>.0008){
   LARGE_INTEGER due;due.QuadPart=-LONGLONG((left-.00052)*1e7);
   if(SetWaitableTimer(timer,&due,0,nullptr,nullptr,FALSE))WaitForSingleObject(timer,35);
  }else if(!timer&&left>.0025){
   Sleep(DWORD((left-.0015)*1000.));
  }
  while(glfwGetTime()<deadline)YieldProcessor();
 }
};
void runApp(bool probe=false,int tests=-1,int probeQuality=2){
 bool autoBenchmark=tests>=0;
 FramePacer pacer;
 glfwSetWindowSizeLimits(window,960,540,GLFW_DONT_CARE,GLFW_DONT_CARE);
 glfwSetWindowAspectRatio(window,16,9);
 const auto* v=glfwGetVideoMode(glfwGetPrimaryMonitor());
 glfwSetWindowPos(window,(v->width-width)/2,(v->height-height)/2);
 loading(.96f);audio.init(false);app.config();if(!hidden)glfwFocusWindow(window);
 double last=glfwGetTime();
 vector<double> series; double start=last;
 if(autoBenchmark){app.opt.volume=0;app.opt.audioLevel();app.opt.quality=tests;app.measure();}
 if(probe){app.opt.volume=0;app.opt.audioLevel();app.opt.limit=1;app.opt.quality=probeQuality;app.opt.density=2;app.opt.mission=0;app.opt.craft=0;app.showFPS=true;app.start(false);app.first=true;}
 while(!glfwWindowShouldClose(window)&&!app.quit){
  double now=glfwGetTime();float dt=float(std::min(.10,now-last));last=now;
  input.clear();glfwPollEvents();glfwGetFramebufferSize(window,&width,&height);
  if(width<1||height<1||(!app.focused&&!probe&&!autoBenchmark)){glfwWaitEventsTimeout(.09);last=glfwGetTime();continue;}
  aspect=float(width)/height;
  if(probe){
   input.held[GLFW_KEY_SPACE]=true;input.held[GLFW_KEY_J]=true;input.held[GLFW_KEY_K]=true;
   if(now-start>.92)series.push_back(dt*1000.);
   if(now-start>21.0)break;
  }else if(!autoBenchmark){input.sample();app.handle();}
  app.update(dt);app.frame();
  if(app.pendingShot){
   std::error_code ec;fs::create_directories("Screenshots",ec);
   SYSTEMTIME a;GetLocalTime(&a);
   app.shotName=fmt("Screenshots/%04d%02d%02d-%02d%02d%02d-%03d.png",a.wYear,a.wMonth,a.wDay,a.wHour,a.wMinute,a.wSecond,a.wMilliseconds);
   bool large=(app.page==GALLERY||app.page==PHOTO)&&(input.held[GLFW_KEY_LEFT_SHIFT]||input.held[GLFW_KEY_RIGHT_SHIFT]);
   app.savedPhoto=!ec&&(large?highResShot(app.shotName):saveShot(app.shotName));
   app.pendingShot=false;app.shotTime=2.3f;
  }
  if(autoBenchmark&&app.page==REPORT){
   saveShot("../tests/metrics"+std::to_string(tests)+".png");
   break;
  }
  bool measuring=app.page==MEASURE;
  glfwSwapBuffers(window);
  if(measuring){app.meter();continue;}
  int cap=caps[app.opt.limit];if(app.page!=PLAY&&app.page!=SHOW)cap=cap?std::min(60,cap):60;
  if(cap&&!app.opt.vsync){
   pacer.wait(now+1./cap);
  }
 }
 if(!probe)app.opt.save();
 else if(series.size()>100){
  std::sort(series.begin(),series.end());int n=int(series.size());
  int over=int(series.end()-std::upper_bound(series.begin(),series.end(),10.));
  note(fmt("SYSTEM quality %d, audio active %d, ring %.3fs, cap 144 fps, samples over10ms %d, max %.2fms",probeQuality,int(audio.initialized),app.horizon(),over,series.back()));
  double total=std::accumulate(series.begin(),series.end(),0.);
  double worst=std::accumulate(series.end()-n/100,series.end(),0.)/(n/100);
  note(fmt("PACED %dx%d scene %dx%d %d frames %.1f seconds %.2f FPS p95 %.2f ms p99 %.2f ms 1%% %.2f FPS AI %d kills %d",width,height,render.w,render.h,n,total/1000,n*1000./total,series[n*95/100],series[n*99/100],1000/worst,app.game.npcCount,app.game.kills));
 }
}
