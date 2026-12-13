#pragma once
// The fixed-rate flight model and the monitor are independent clocks. Keep
// the last two physical poses. Only interpolate for the duration of drawing
// and restore the simulation bit-for-bit, including after a capture.
struct Motion {
 struct Pose { V p; Q q; int serial; bool alive; };
 struct Hull { V p; M model; };
 struct Sample {
  vector<Pose> craft;
  std::array<Hull,46> hulls;
  Q view=ID;
  float clock=0,flight=0,phaseTime=0,bank=0,boost=0;
  Phase state=SCRAMBLE;
  int timer=-1;
  void take(const Battle& g){
   timer=g.timer;view=g.view;clock=g.time;flight=g.flight;
   bank=g.bank;boost=g.boost;state=g.phase;phaseTime=g.phaseTime;
   craft.resize(g.units.size());
   for(size_t i=0;i<craft.size();i++){
    auto& u=g.units[i];craft[i]={u.p,u.q,u.serial,u.live()};
   }
   for(size_t i=0;i<hulls.size();i++){
    auto& p=g.props[i];hulls[i]={p.p,p.model};
   }
  }
  void restore(Battle& g)const{
   g.view=view;g.time=clock;g.flight=flight;g.bank=bank;
   g.boost=boost;g.phaseTime=phaseTime;g.renderLag=0;
   for(size_t i=0;i<craft.size();i++){
    auto& u=g.units[i];u.p=craft[i].p;u.q=craft[i].q;
   }
   for(size_t i=0;i<hulls.size();i++){
    auto& p=g.props[i];p.p=hulls[i].p;p.model=hulls[i].model;
   }
  }
 } previous,latest;
 float dt=0;
 void clear(){previous.timer=-1;dt=0;}
 void before(const Battle& g,float step){
  previous.take(g);dt=step;
 }
 bool begin(Battle& g,double remainder){
  const auto& a=previous;
  if(dt<=0||a.timer+1!=g.timer||a.state!=g.phase||a.craft.size()!=g.units.size()
      ||a.craft[0].alive!=g.live(0)||(g.flight<0)!=(a.flight<0)||g.ended()
      ||mag(a.craft[0].p-g.me().p)>sq(42))return false;
  latest.take(g);
  float alpha=sat(float(remainder/dt));
  g.renderLag=(1-alpha)*dt;
  g.time=mix(a.clock,g.time,alpha);g.flight=mix(a.flight,g.flight,alpha);
  g.phaseTime=mix(a.phaseTime,g.phaseTime,alpha);
  g.view=normalize(slerp(a.view,g.view,alpha));g.bank=mix(a.bank,g.bank,alpha);
  g.boost=mix(a.boost,g.boost,alpha);
  for(size_t i=0;i<a.craft.size();i++){
   auto& u=g.units[i];auto& was=a.craft[i];
   // No interpolation across loss, reinforcement, teleport or target change.
   if(!u.live()||!was.alive||was.serial!=u.serial||mag(was.p-u.p)>sq(42))continue;
   u.p=mix(was.p,u.p,alpha);u.q=normalize(slerp(was.q,u.q,alpha));
  }
  for(size_t i=0;i<a.hulls.size();i++){
   auto& hull=g.props[i];auto& q=a.hulls[i];
   if(hull.r<=0||mag(hull.p-q.p)>sq(17))continue;
   hull.p=mix(q.p,hull.p,alpha);
   // Angular steps are below 0.003 radians, even for the sinking cruisers.
   for(int j=0;j<4;j++)hull.model[j]=mix(q.model[j],hull.model[j],alpha);
  }
  return true;
 }
 struct Scope{
  Motion& h;Battle& g;bool active;
  Scope(Motion& history,Battle& sim,double remainder,bool use):
   h(history),g(sim),active(use&&h.begin(g,remainder)){}
  ~Scope(){if(active)h.latest.restore(g);}
  Scope(const Scope&)=delete;
 };
};
