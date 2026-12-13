#pragma once
// Controlled scenes test the foreground collision rule independently of
// combat luck. A second craft is directly behind a hull, a rock, the rim
// of an orbital gate, or its opening.
struct ScreenTrial{
 Battle g;
 V from,to;
 void init(int fixture,bool hostile=false,bool guided=false){
  int zone=fixture==1?1:fixture>1?2:0;
  g.init({zone,0,1,0,82,false},false,51665);
  g.props.resize(46);g.bins.clear();for(auto& l:g.props)l.r=0;
  g.gate=O;
  if(fixture==0)g.props[0]={M(1),ARK,O,1,429,O,ID};
  if(fixture==1){g.addBody(ROCK+3,O,102,ID,1.35);g.indexRocks();}
  if(fixture>=2)g.addBody(HALO,O,1,angleAxis(PI*.5f,X),812);
  for(size_t i=2;i<g.units.size();i++)g.units[i].hp=0;
  auto& b=g.units[1];
  from=V(fixture==2?666:0,0,520);
  to=from+F*1040.f;
  g.me().p=from;g.me().vel=O;g.me().q=g.view=ID;
  b.p=to;b.vel=O;b.hp=b.maxHP=104;b.q=face(Z);
  g.target=1;g.currentSerial=b.serial;g.manual=true;
  if(hostile)g.fire(b,0,to,Z*810.f,13,guided);
  else g.fire(g.me(),1,from,F*(guided?397.f:1790.f),13,guided);
 }
 void run(){
  for(int k=0;k<235&&!g.shots.empty();k++){g.timer++;g.time+=1.f/120;g.ordnance(1.f/120);}
 }
};
void checkCourse(){
 audio.init(true);
 int image=0;
 for(int n=0;n<4;n++){
  ScreenTrial sim;sim.init(n);auto& g=sim.g;
  sim.run();
  V spot=g.sparks.empty()?O:g.sparks[0].p;
  note(fmt("OCCLUSION %d blocked %d at %.2f %.2f %.2f",n,g.impacts,spot.x,spot.y,spot.z));
  if((n!=3)!=(g.impacts==1))fail("Line test");
  for(int j=0;j<7;j++)g.updateFx(1.f/120);
  V eye=spot+V(137,68,177);if(n==0)eye=spot+V(182,166,209);
  cam.set(eye,spot,Y,47);
  render.setup(g.zone(),g.time,3);g.scene(true);render.focus=spot;render.draw();
  saveShot(fmt("../tests/block%02d.png",image++));
  sim.init(n);g.shots.clear();g.invinc=99;
  float closest=1e5f;
  for(int f=0;f<1440;f++){
   Pilot a;a.chase=true;
   g.player(a,1.f/120);
   closest=std::min(closest,g.probeAt(g.me().p,136).space);
   g.contactHull();g.time+=1.f/120;
   if(f==65||f==367){
    g.camera();render.setup(g.zone(),g.time,3);g.scene();render.draw();hud(g,0,true,true);ui.end();
    saveShot(fmt("../tests/block%02d.png",image++));glfwPollEvents();
   }
  }
  float end=length(g.me().p-sim.to);
  note(fmt("ROUTE %d steering %.2f closest %.3f arrival %.2f",n,g.steeringTime,closest,end));
 }
}
