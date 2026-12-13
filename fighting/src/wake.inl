 // Sample at the physics rate, not at the presentation rate. A point is
 // shared exactly by adjacent strips, including the emission time, intensity
 // and tangent. Never connect two spawns of the same simulation slot.
 vector<WakePoint> wake;
 void stream(WakePoint& last,V p,V dir,V color,float width,float duration,float dt){
  float step=time-last.time;
  if(step>0&&step<dt*3.5f&&mag(p-last.p)<sq(44.f)){
   if(mag(p-last.p)>.0009f)
    trails.push_back({p,last.p,color,dir,last.dir,width,last.w,duration,duration,step});
  }
  last={p,dir,width,time};
 }
 void contrails(float dt){
  if(wake.empty())wake.resize(npcCount+13);
  for(int i=0;i<=npcCount;i++){
   auto& a=units[i];
   if(!a.live()||i&&a.life<=.11f||!i&&isDemo)continue;
   bool nearWing=wingID(i)&&!isDemo;
   V tangent=unit(a.vel,a.forward());
   V c=a.team?V(1.61,.143,.044):V(.056,.61,1.53);
   float speed=length(a.vel);
   float throttle=smoothstep(.8f,55.f,speed);
   if(i==0||nearWing){
    int n=0;
    for(auto& e:nozzles[a.model]){
     int j=npcCount+1+i*2+n++;
     if(n>4)break;
     V p=a.p+a.q*(e.pos+Z*.32f);
     float w=(i==0?.398f+boost*.419f:.44f)*glm::min(1.08f,e.r*1.23f);
     stream(wake[j],p,tangent,c*throttle,w,i==0?.21f+boost*.18f:.54f,dt);
    }
   }else{
    V p=a.p-a.forward()*a.size*4.74f;
    stream(wake[i],p,tangent,c*throttle,a.size*.58f,.54f,dt);
   }
  }
 }
 void drawTrails(){
  for(const auto& e:trails){
   if(!cam.sees(e.p,29))continue;
   float k=sat((e.life+renderLag)/e.t),h=sat((e.life+renderLag-e.gap)/e.t);
   float a=length(cam.eye-e.p),b=length(cam.eye-e.end);
   // Crossing a wake at the near plane used to cover an entire frame.
   float c=smoothstep(2.f,glm::max(9.f,e.r*11),a);
   float d=smoothstep(2.f,glm::max(9.f,e.previous*11),b);
   if(c+d<=.001f)continue;
   float wa=glm::max(e.r*2.12f,a*.00133f),wb=glm::max(e.previous*2.12f,b*.00133f);
   render.add.ribbon(e.p,e.end,e.dir,e.tangent,wa,wb,e.c*(.556f*c*sq(k)),e.c*(.556f*d*sq(h)));
  }
 }
