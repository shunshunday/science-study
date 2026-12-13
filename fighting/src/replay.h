#pragma once
// The last ten seconds of an actual flight. Every block starts with a complete
// deterministic checkpoint. Rebuild at most 12 fixed steps into a private world.
// No video frames, disk I/O, worker threads or changes to the active sortie.
struct FlightRecorder{
 static constexpr int stride=12,capacity=132;
 struct Block{
  Battle begin;
  Pilot controls[stride];
  double stamp=0;
  float dt=0;
  int used=0;
 };
 std::array<Block,capacity> block;
 int head=-1,size=0;
 bool cut=true;
 double now=0;
 Battle past;
 Motion interpolation;
 double part=0;
 int cachedBlock=-1,cachedFrame=-1;
 void invalidate(){cachedBlock=cachedFrame=-1;interpolation.clear();}
 void clear(){head=-1;size=0;now=0;cut=true;invalidate();}
 double span()const{return size?glm::min(now-block[(head-size+1+capacity)%capacity].stamp,10.):0.;}
 void record(const Battle& live,float tick,const Pilot& p){
  if(cut||head<0||block[head].used>=stride||block[head].dt!=tick){
   head=(head+1)%capacity;
   auto& b=block[head];
   b.begin=live;b.used=0;b.stamp=now;b.dt=tick;
   cut=false;size=std::min(size+1,capacity);
  }
  auto& b=block[head];b.controls[b.used++]=p;
  now+=tick;cachedBlock=-1;
 }
 // A positive delay means a look into the past. The live simulation always
 // stays parked at the moment the player opened photo mode.
 int find(double second)const{
  int i=head;
  for(int j=1;j<size&&block[i].stamp>second+1.e-8;j++)i=(i+capacity-1)%capacity;
  return i;
 }
 double nudge(double delay,int direction)const{
  if(!size)return 0;
  double t=now-delay;
  int i=find(t-(direction<0?.00005:0));auto& b=block[i];
  double k=(t-b.stamp)/b.dt;
  double to=b.stamp+(direction<0?ceil(k-.00001)-1:floor(k+.00001)+1)*b.dt;
  return glm::clamp(now-to,0.,span());
 }
 Battle& sample(Battle& live,double delay){
  if(delay<=.000001||!size){invalidate();return live;}
  double t=now-glm::min(delay,span());
  int i=find(t);auto& b=block[i];
  double x=glm::clamp((t-b.stamp)/b.dt,0.,double(b.used));
  int n=int(ceil(x-1.e-6));
  part=glm::clamp((x-n+1)*b.dt,0.,double(b.dt));
  if(i==cachedBlock&&n==cachedFrame)return past;
  // Suppress event dispatch on this thread only. The audio callback continues
  // mixing the paused soundtrack, with no reconstruction events in the mix.
  struct Silent{bool saved=audio.off;Silent(){audio.off=true;}~Silent(){audio.off=saved;}} silent;
  int first=0;
  if(i!=cachedBlock||n<cachedFrame)past=b.begin;
  else first=cachedFrame;
  interpolation.clear();
  for(int k=first;k<n;k++){
   if(k+1==n)interpolation.before(past,b.dt);
   past.step(b.dt,b.controls[k]);
  }
  cachedBlock=i;cachedFrame=n;
  return past;
 }
};
