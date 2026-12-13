#pragma once
// Repeatable, off-screen cost test of a complete mission. Advances 1/120 sec
// of game time per drawn frame. Every submitted frame renders to a full-size
// framebuffer. There is no display swap or audio callback in this test.
// Read timestamp N-2 after issuing timestamp N. This bounds pre-rendering
// to three frames. Report the intervals between GPU completion timestamps,
// not the time taken by the CPU to enqueue a frame.
void deckPerformance(){
 audio.init(true);int sector=1;
 for(int trial=0;trial<5;trial++){
  Battle g;g.init({sector,sector,1,0,204,true},false,6512+sector*157);render.zOrder=trial;
  auto frame=[&](){
   g.step(1.f/120,{});g.camera();render.setup(sector,g.time,3);g.scene();render.boost=g.boost*.63f;render.draw();hud(g,0,true,true);ui.end();
  };
  for(int i=0;i<47;i++)frame();
  saveShot(fmt("../tests/depth%02d.png",trial));glFinish();
  GLuint q[3]={};glGenQueries(3,q);GLuint64 last=0;
  glQueryCounter(q[0],GL_TIMESTAMP);glGetQueryObjectui64v(q[0],GL_QUERY_RESULT,&last);
  vector<double> stats;double start=glfwGetTime();
  auto done=[&](int i){
   GLuint64 end=0;glGetQueryObjectui64v(q[i%3],GL_QUERY_RESULT,&end);
   stats.push_back(double(end-last)*1.e-6);last=end;
  };
  int n=425;
  for(int i=0;i<n;i++){
   frame();
   glQueryCounter(q[i%3],GL_TIMESTAMP);glFlush();
   if(i>=2)done(i-2);if(i%30==0)glfwPollEvents();
  }
  done(n-2);done(n-1);glFinish();double sec=glfwGetTime()-start;glDeleteQueries(3,q);
  std::sort(stats.begin(),stats.end());
  note(fmt("BENCH DOCK pass=%d FPS=%.2f median %.3f p95 %.3f p99 %.3f worst %.3f",trial,n/sec,stats[n/2],stats[n*95/100],stats[n*99/100],stats.back()));
 }
}
void measureSortie(int quality,int viewMode,int firstZone=0,int lastZone=3){
 audio.init(true);
 note(fmt("FULL offscreen %dx%d quality %d mode %d, dt=1/120, no audio, includes launch, GPU completion intervals, queue <= 3",width,height,quality,viewMode));
 for(int z=firstZone;z<=lastZone;z++){
  Battle g;auto reset=[&](){g.init({z,z%3,1,0,204,true},false,6512+z*157);};
  int mode=0;
  auto frame=[&](int f){
   float dt=1.f/120;
   Pilot pilot;g.autoFly(pilot);
   if(f==558)g.orderWing(1);if(f==1370)g.orderWing(2);if(f==2330)g.orderWing(3);if(f==3530)g.orderWing(2);
   g.step(dt,pilot);
   mode=viewMode==3?(g.flight<0?0:(int(g.flight)/8)%3):viewMode;
   g.camera(mode);render.setup(z,g.time,quality);
   g.scene(true,mode);
   render.impact=g.hurt*(g.shield>0?.47f:1.f);render.boost=g.boost*.63f;render.cinema=g.collapseView()?1:0;
   render.draw();hud(g,mode,true,true);ui.end();
   if((f%32)==0)glfwPollEvents();
  };
  reset();
  for(int j=0;j<95;j++)frame(j);
  g.flight=9;
  for(int j=0;j<160;j++)frame(j);
  vector<double> elapsed[8];
  std::string stage[]={"LAUNCH","FLIGHT","COCKPIT","WIDE","CORE","COLLAPSE","ESCAPE","ALL"};
  for(auto& set:elapsed)set.reserve(22000);
  reset();glFinish();
  GLuint q[3]={};glGenQueries(3,q);int history[3]={};
  GLuint64 last=0;
  glQueryCounter(q[0],GL_TIMESTAMP);glGetQueryObjectui64v(q[0],GL_QUERY_RESULT,&last);
  double start=glfwGetTime();
  int n=0,slow=0,slower=0;double peak=0;int when=0;
  auto finishFrame=[&](int f){
   GLuint64 now=0;glGetQueryObjectui64v(q[f%3],GL_QUERY_RESULT,&now);
   double ms=double(now-last)*1.0e-6;last=now;
   int group=history[f%3];elapsed[group].push_back(ms);elapsed[7].push_back(ms);
   if(ms>10)slow++;if(ms>16.67)slower++;
   if(ms>peak){peak=ms;when=f;}
  };
  for(int f=0;f<120*303&&!g.ended();f++){
   frame(f);n++;
   history[f%3]=g.flight<0?0:g.collapseView()?5:g.phase==RETURN?6:g.phase==DUEL?4:mode+1;
   glQueryCounter(q[f%3],GL_TIMESTAMP);glFlush();
   if(f>=2)finishFrame(f-2);
  }
  for(int f=std::max(n-2,0);f<n;f++)finishFrame(f);
  glFinish();double stop=glfwGetTime();glDeleteQueries(3,q);
  note(fmt("ZONE %d phase=%d time=%.2f kills=%d assisted=%d %d frames, actual time %.3fs, over10ms %d (%.3f%%) over16.67ms %d worst %.2fms at %.3fs",z,g.phase,g.time,g.kills,g.wingAssists,n,stop-start,slow,100.*slow/n,slower,peak,when/120.));
  for(int k=0;k<8;k++){
   auto& v=elapsed[k];if(v.empty())continue;
   int count=int(v.size()),tail=std::max(1,count/100);
   std::sort(v.begin(),v.end());
   double worst=std::accumulate(v.end()-tail,v.end(),0.)/tail;
   double total=std::accumulate(v.begin(),v.end(),0.);
   note(fmt("STAGE %d %-10s %d avg %.2f 1pct %.2f median %.3f p99 %.3f",z,stage[k].c_str(),count,count*1000./total,1000./worst,v[count/2],v[count*99/100]));
  }
 }
}
