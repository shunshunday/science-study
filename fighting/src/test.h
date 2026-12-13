#pragma once
void testEffects(){
 audio.init(true);int n=0;
 for(int z=0;z<4;z++){
  Battle g;g.init({z,z%3,1,0,204,false},false,8826+z*452);
  g.orderWing(1);
  for(int f=0;f<840;f++){
   Pilot pilot;
   if(f==250||f==480){g.invinc=0;g.hurtPilot(8,g.me().p+V(z?-7:6,1,6));}
   if(f==323)pilot.pulse=true;
   if(f>399){pilot.chase=pilot.fire=pilot.secondary=true;}
   g.step(1.f/120,pilot);
   if(f==259||f==275||f==326||f==354||f==495||f==716){
    int view=f==495;
    g.camera(view);render.setup(z,g.time,3);g.scene(true,view);render.impact=g.hurt;render.draw();hud(g,view,pilot.chase,true);ui.end();
    saveShot(fmt("../tests/fx%02d.png",n++));glfwPollEvents();
   }
  }
 }
}
void exerciseWing(){
 audio.init(true);int n=0;
 for(int z=0;z<4;z++){
  Battle g;g.init({z,z%3,1,0,204,false},false,6512+z*157);int matched=0,engaging=0,absent=0,fresh=0,unresolved=0;
  float precision=0;
  for(int f=0;f<120*160&&!g.ended();f++){
   if(f==0)g.orderWing(1);
   if(f==791)g.orderWing(2);
   if(f==1630)g.orderWing(3);
   if(f==2520)g.orderWing(1);
   if(f==4220)g.orderWing(2);
   Pilot pilot;if(f>600)g.autoFly(pilot);
   g.step(1.f/120,pilot);
   for(int id:{2,4})if(g.live(id)){
    auto& b=g.units[id];if(!std::isfinite(b.p.x))fail("Wing unstable");
    if(f==580)precision=std::max(precision,length(b.p-g.me().p-g.view*g.slotOf(id)));
    if(g.wingOrder==2&&g.live(g.target)&&!g.run()&&g.phase<RETURN){
     engaging++;matched+=b.prey==g.target;
     if(b.prey!=g.target){if(!g.active())absent++;else if(b.life<=0)fresh++;else unresolved++;}
    }
   }
   if(f==580||f==1081||f==2040||f==3033){
    g.camera();render.setup(z,g.time,2);g.scene();render.draw();hud(g,0,true,true);ui.end();
    saveShot(fmt("../tests/wing%02d.png",n++));glfwPollEvents();
   }
  }
  note(fmt("WING gap leaderDown %d birthFrame %d unexplained %d",absent,fresh,unresolved));
  note(fmt("WING stage %d phase %d t %.2f formation %.2fm target %d/%d assists %d score %d",z,g.phase,g.time,precision,matched,engaging,g.wingAssists,g.score));
 }
}
void departures(){
 audio.init(true);
 for(int z=0;z<4;z++){
  Battle g;g.init({z,z%3,1,0,132,true});int n=0;
  for(int f=0;f<558;f++){
   g.step(1.f/120,{});
   if(f==51||f==247||f==363||f==431||f==497||f==545){
    g.camera();render.setup(z,g.time,3);render.boost=g.boost*.63f;g.scene();render.draw();hud(g,0,true,true);ui.end();
    saveShot(fmt("../tests/dock%02d.png",6*z+n++));glfwPollEvents();
   }
  }
 }
}
void test(){
 audio.init(true);
 for(int mission=0;mission<5;mission++){
  Battle g;g.init({mission==4?0:mission,mission==4?0:mission%3,1,mission==4?1:0,132,true});int id=0;
  bool snap[5]={};
  for(int f=0;f<90*230&&!g.ended();f++){
   Pilot p;g.autoFly(p);g.step(1.f/90,p);
   if(f%900==0)note(fmt("t=%.1f  op=%d stage=%d kills=%d pads=%d hull=%.0f shields=%.0f spares=%d target=%d dist=%.1f carrier=%.1f",g.time,mission,g.phase,g.phaseKills,g.pads,g.me().hp,g.shield,g.stock,g.target,g.live(g.target)?length(g.me().p-g.units[g.target].p):0,g.friendly));
   if(mission<4&&g.phase<WIN&&!snap[g.phase]&&g.phaseTime>(g.phase==RETURN?1.61f:.79f)){
    snap[g.phase]=true;g.camera();render.setup(g.zone(),g.time,2);g.scene();render.draw();hud(g,0,true,true);ui.end();
    saveShot(fmt("../tests/stage%d_%02d.png",mission,int(g.phase)));glfwPollEvents();
   }
   if((mission<4&&(f==35||f==302||f==415||f==515||f==668||f==1080||f==1680||f==2450||f==3000||f==4120||f==6120||f==7900))){
    g.camera();render.setup(g.zone(),g.time,2);g.scene();render.draw();hud(g,0,true,true);ui.end();
    saveShot(fmt("../tests/op%d_%02d.png",mission,id++));glfwPollEvents();
   }
  }
  note(fmt("COVER %d contacts %d personal %d detours %.2f",mission,g.impacts,g.playerImpacts,g.steeringTime));
  note(fmt("RESULT op %d phase %d t=%.2f kills=%d points=%d shots=%d",mission,g.phase,g.time,g.kills,g.score,g.fired));
 }
}
void benchmark(int q,int mission,int frames,bool shots=true,int n=132){
 Battle g;g.init({mission,0,1,0,n,false});
 vector<double> ms;double t0=0,p=0;double seconds=0;
 int drawn=0;audio.track(BATTLE);
 for(int i=-130;i<frames;i++){
  Pilot control;g.autoFly(control);g.step(1.f/120,control);if(frames>2800)g.step(1.f/120,control);
  g.camera();render.setup(g.zone(),g.time,q);render.boost=g.boost;render.impact=g.hurt;g.scene();render.draw();hud(g,0,true,true);ui.label(ui.mid,28,fmt("BENCHMARK    /    %d    /    %d",i+130,frames+130),16,aqua,1,2);ui.end();
  if(i<0&&shots&&(i==-111||i==-46||i==-10))saveShot(fmt("../tests/run%d_%02d.png",mission,i==-111?0:i==-46?1:2));
  glfwSwapBuffers(window);glfwPollEvents();
  if(glfwWindowShouldClose(window))return;
  if(i==-1){glFinish();t0=p=glfwGetTime();}
  else if(i>=0){
   if(i==frames-1)glFinish();
   double t=glfwGetTime();ms.push_back(1000*(t-p));p=t;seconds=t-t0;
  }
 }
 timings.report();
 std::sort(ms.begin(),ms.end());double worst=std::accumulate(ms.end()-frames/100,ms.end(),0.)/(frames/100);
 note(fmt("BENCH op=%d quality=%d output=%dx%d scene=%dx%d frames=%d sec=%.3f FPS=%.2f median=%.3fms p95=%.3fms p99=%.3fms worst1pctFPS=%.1f actors=%d",mission,q,width,height,render.w,render.h,frames,seconds,frames/seconds,ms[frames/2],ms[frames*95/100],ms[frames*99/100],1000/worst,g.npcCount));
}
void validate(){
 audio.init(true);
 int total=0,wins=0,defeat=0;
 for(int z=0;z<4;z++)for(int model=0;model<3;model++)for(int seed=0;seed<4;seed++){
  Battle g;g.init({z,model,1,0,seed==1?82:seed==3?204:132,false},false,51670+seed*392);
  int f=0;
  for(;f<120*300&&!g.ended();f++){
   Pilot a;g.autoFly(a);g.step(1.f/120,a);
   if(!std::isfinite(g.me().p.x)||g.shots.size()>5000||g.trails.size()>25000)fail("simulation diverged");
  }
  note(fmt("COVER %d contacts %d personal %d detours %.2f",z,g.impacts,g.playerImpacts,g.steeringTime));
  note(fmt("CASE %d %d %d ai%d t=%.1f phase=%d hp=%.0f pads=%d dist=%.1f target=%d kills=%d spares=%d",z,model,seed,g.npcCount,g.time,g.phase,g.me().hp,g.pads,g.live(g.target)?length(g.me().p-g.units[g.target].p):0,g.target,g.kills,g.stock));
  total++;if(g.phase==WIN)wins++;if(g.phase==LOST)defeat++;
 }
 note(fmt("TESTS %d WIN %d LOST %d TIMEOUT %d",total,wins,defeat,total-wins-defeat));
}
