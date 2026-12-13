#pragma once
// Hash values, never raw structures containing padding. This is an in-memory
// regression test of the simulation, independent of the framebuffer.
using StateCode=unsigned long long;
StateCode stateOf(Battle& g){
 StateCode h=823132821422286ULL;
 auto add=[&](const auto& n){
  auto p=(const unsigned char*)&n;
  for(size_t i=0;i<sizeof(n);i++){h^=p[i];h*=1099511628211ULL;}
 };
 add(g.phase);add(g.time);add(g.timer);add(g.rng.u);add(g.fxRand.u);add(g.score);add(g.stock);
 add(g.target);add(g.kills);add(g.shield);add(g.view);add(g.wingOrder);add(g.wingAssists);
 add(g.repairs);add(g.speed);add(g.fuel);add(g.hurt);add(g.flight);
 for(auto& a:g.units){add(a.model);add(a.p);add(a.q);add(a.vel);add(a.serial);add(a.hp);add(a.prey);add(a.hit);}
 for(int j=0;j<46;j++){add(g.props[j].p);add(g.props[j].model);}
 for(auto& a:g.shots){add(a.p);add(a.prev);add(a.vel);add(a.ttl);}
 for(auto& a:g.debris){add(a.p);add(a.v);add(a.age);}
 for(auto& a:g.sparks){add(a.p);add(a.size);add(a.ttl);}
 for(auto& a:g.trails){add(a.p);add(a.end);add(a.life);}
 for(auto& a:g.traps){add(a.p);add(a.end);add(a.age);}
 return h;
}
void replayValidation(){
 audio.init(true);app.config();ui.resize();auto& g=app.game;auto& rec=app.recorder;
 auto tap=[](int key){input.clear();input.pushed[key]=true;app.handle();input.clear();};
 for(int z=0;z<4;z++){
  app.opt.mission=z;app.opt.craft=z%3;app.opt.density=2;
  app.start();g.init({z,z%3,0,0,204,true},false,8765+z*273);
  if(rec.size||rec.now!=0||rec.span())fail("Stale history");
  vector<double> moment;
  vector<StateCode> hash;
  for(int j=0;j<2016;j++){
   input.clear();auto* k=input.pushed;auto* h=input.held;
   if(z==1&&j==496)k[GLFW_KEY_ENTER]=true;
   h[GLFW_KEY_J]=h[GLFW_KEY_K]=h[GLFW_KEY_SPACE]=g.flight>.23f;
   h[GLFW_KEY_LEFT_SHIFT]=j>=810&&j<958;
   h[GLFW_KEY_D]=j>1350&&j<1500;
   input.dx=j%7*.025f;input.dy=sinf(j*.009f)*.7f;
   if(j==877||j==1946)k[GLFW_KEY_1]=true;
   if(j==1301)k[GLFW_KEY_2]=true;
   if(j==1652)k[GLFW_KEY_3]=true;
   if(j==1594)k[GLFW_KEY_TAB]=true;
   if(j==792||j==1658)k[GLFW_KEY_Q]=true;
   if(j==1172)k[GLFW_KEY_E]=true;
   if(j==1423)k[GLFW_KEY_R]=true;
   app.handle();
   app.opt.limit=((j<1238)^(z%2==1))?1:0;
   moment.push_back(rec.now);hash.push_back(stateOf(g));
   app.update(app.opt.limit==1?1.f/144:1.f/120);
   if(g.timer!=j+1)fail("Timeline tick discrepancy");
   if(!(j%120))glfwPollEvents();
  }
  input.reset();
  if(rec.span()<9.99)fail("Recorder horizon");
  tap(GLFW_KEY_V);
  int count=0;
  StateCode end=stateOf(g);
  double at=0;
  for(int j=int(hash.size())-1;j>=0;j--){
   if(rec.now-moment[j]>=rec.span()-.000001)break;
   double step=rec.nudge(at,-1);
   if(std::abs(step-(rec.now-moment[j]))>1.e-6)fail(fmt("Cursor step %d",j));
   if(std::abs(rec.nudge(step,1)-at)>1.e-6)fail("Cursor step forwards");
   at=step;
   if(j%7&&j!=1652&&j!=1423&&j!=1238&&j!=877)continue;
   auto& reconstructed=rec.sample(g,at);
   if(stateOf(reconstructed)!=hash[j])fail(fmt("History divergence at zone %d timer %d, replay timer %d",z,j,reconstructed.timer));
   count++;
   if(!(count%32))glfwPollEvents();
  }
  app.delay=3.99;
  for(int i=0;i<6;i++){
   app.compose(i==0||i>=4?0:i==1?1:i==2?2:1);
   if(i)tap(GLFW_KEY_F);
   app.frame();saveShot(fmt("../tests/track%02d.png",6*z+i));
   if(i==3){
    app.pendingShot=true;app.frame();saveShot(fmt("../tests/enemyPortrait%02d.png",z));
    app.pendingShot=false;
   }
   if(i>=4){
    auto& scene=rec.sample(g,app.delay);
    for(int j=0;j<6;j++){
     app.compose(j);app.frame();
     saveShot(fmt("../tests/heavy%02d.png",12*z+6*(i-4)+j));
     if(scene.probeAt(cam.eye,20).space<6.f)fail("Camera in ship");
    }
   }
   if(!std::isfinite(cam.eye.x)||app.lensDistance<5)fail("Replay shot invalid");
   note(fmt("PHOTO %d subject %s distance %.2f",z,app.caption.c_str(),app.lensDistance));
   glfwPollEvents();
  }
  tap(GLFW_KEY_END);tap(GLFW_KEY_SPACE);
  if(!app.running||app.delay<9.95)fail("Replay play");
  app.compose(0);
  for(int j=0;j<173;j++){
   app.update(1.f/60);app.frame();
   if(j%40==0)glfwPollEvents();
  }
  if(std::abs(app.delay-(10.-.35*173/60.))>.0005)fail("Replay clock");
  tap(GLFW_KEY_SPACE);
  tap(GLFW_KEY_V);
  if(app.page!=PLAY||stateOf(g)!=end||!audio.off)fail("State changed");
  note(fmt("REPLAY sector %d samples %d verified, 10s at %d blocks, live state preserved",z,count,rec.size));
 }
}
