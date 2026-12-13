#pragma once
// Validate phase continuity at mismatched display and simulation rates. One
// deterministic, straight-line scene, sampled before and after interpolation.
void motionCheck(){
 audio.init(true);app.config();auto& g=app.game;
 for(int fps:{60,100,120,144,165,240,360,500}){
  app.opt.limit=fps==144?1:0;app.start(false);
  g.init({0,0,0,0,204,false},false,71345);g.invinc=13;
  double tick=app.opt.limit==1?1./144:1./120;
  double dt=1./fps;
  int n=0,still=0,miss=0,draws=0;
  float physical=0,visible=0,error=0;
  for(int f=0;f<fps*3;f++){
   app.update(float(dt));
   V p=g.me().p;float clock=g.time,unblended=p.z;
   Q q=g.view;int count=g.timer;
   V hull=g.props[0].p;
   {
    Motion::Scope blend(app.history,g,app.accumulator,true);
    g.camera();
    if(f>fps/2){
     ++n;still+=physical==unblended;miss+=visible==g.me().p.z;
     float dz=visible-g.me().p.z;
     error=glm::max(error,abs(float(dz*fps)+g.me().vel.z));
     if(!std::isfinite(g.view.w)||dz<=0||abs(dot(g.me().q,g.me().q)-1)>1.e-4f)fail("Motion continuity");
    }
    physical=unblended;visible=g.me().p.z;
    if(blend.active)draws++;
   }
   if(p!=g.me().p||q!=g.view||clock!=g.time||count!=g.timer||g.renderLag!=0||hull!=g.props[0].p)fail("Pose restoration");
   if(!(f%256))glfwPollEvents();
  }
  note(fmt("MOTION display %d sim %.0f samples %d duplicates before %d after %d interpolations %d max error %.3f m/s",fps,1./tick,n,still,miss,draws,error));
  if(miss||error>2.2f)fail("Presentation rhythm");
 }
 app.opt.limit=1;
 for(int k=0;k<4;k++){
  app.opt.mission=k;app.opt.craft=k%3;
  app.start();g.init({k,k%3,0,0,204,true},false,528771+k*185);
  app.update(.02f);
  for(int i=0;i<101;i++)app.update(1.f/129);
  app.go(PHOTO);
  for(int j=0;j<6;j++){
   app.compose(j);app.frame();
   saveShot(fmt("../tests/snap%02d.png",k*12+j));glfwPollEvents();
  }
  app.go(PLAY);
  for(int i=0;i<586;i++){
   if(i==502)g.orderWing(1);
   app.update(1.f/129);
   if(i%48==0){
    app.frame();
    if(glGetError()!=GL_NO_ERROR)fail("Render verification");
   }
  }
  app.go(PHOTO);
  for(int j=0;j<6;j++){
   app.compose(j);app.frame();
   saveShot(fmt("../tests/snap%02d.png",k*12+6+j));glfwPollEvents();
  }
  app.go(PLAY);app.mode=1;
  for(int t=0;t<210;t++){
   input.held[GLFW_KEY_RIGHT]=t<55;input.held[GLFW_KEY_J]=true;app.update(1.f/330);
   app.frame();if(!(t%60))glfwPollEvents();
  }
  input.reset();
  note(fmt("PHOTO zone %d full set, interpolated cockpit passed",k));
 }
}

void endurance(){
 // Sustained effects test. This pilot is invulnerable for the stress test.
 // Competitive clear times and scores are measured in the other tests.
 audio.init(true);Battle g;g.init({1,1,1,1,204,false},false,219518);
 int peak[5]={},f=0;
 auto finite=[](V p){return std::isfinite(p.x)&&std::isfinite(p.y)&&std::isfinite(p.z);};
 for(f=0;f<120*600;f++){
  Pilot p;g.autoFly(p);g.invinc=1;
  if(f%989==0)g.orderWing(1+(f/989)%3);
  g.step(1.f/120,p);
  int sizes[5]={int(g.shots.size()),int(g.sparks.size()),int(g.trails.size()),int(g.debris.size()),int(g.traps.size())};
  for(int j=0;j<5;j++)peak[j]=std::max(peak[j],sizes[j]);
  if(g.ended()||peak[2]>25000||peak[0]>5000)fail("Endurance state invalid");
  if(f%60==0){
   for(auto& u:g.units)if(!finite(u.p)||!finite(u.vel)||!finite(u.forward()))fail("Invalid motion");
   for(auto& v:g.shots)if(!finite(v.p))fail("Invalid trace");
   for(auto& e:g.sparks)if(!finite(e.p))fail("Invalid effect");
   int mode=f/600%3;
   g.camera(mode);render.setup(g.zone(),g.time,2);g.scene(true,mode);render.draw();hud(g,mode,true,true);ui.end();glfwPollEvents();
   if(glGetError()!=GL_NO_ERROR)fail("Graphics error");
  }
  if((f+1)%7200==0)note(fmt("ENDURANCE t=%d wave=%d kills=%d objects %d %d %d %d %d",(f+1)/120,g.wave,g.kills,sizes[0],sizes[1],sizes[2],sizes[3],sizes[4]));
 }
 note(fmt("STRESS %d ticks, %d simulated seconds, protected pilot, AI %d wave %d, peak shots %d sparks %d trails %d debris %d traps %d",f,f/120,g.npcCount,g.wave,peak[0],peak[1],peak[2],peak[3],peak[4]));
}
