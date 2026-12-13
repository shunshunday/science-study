 // Query the same hull field for cameras, AI and contact resolution.
 // The rock grid keeps queries local even in the thickest belt.
 static constexpr int tiles=32;
 vector<vector<int>> bins;
 int tile(float x)const{return clamp(int(floorf(x/400.f))+tiles/2,0,tiles-1);}
 void indexRocks(){
  bins.resize(tiles*tiles);
  for(int j=46;j<(int)props.size();j++){
   auto& l=props[j];if(l.kind<ROCK)continue;
   float pad=123.f+l.r;
   for(int x=tile(l.p.x-pad);x<=tile(l.p.x+pad);x++)
    for(int z=tile(l.p.z-pad);z<=tile(l.p.z+pad);z++)bins[x+tiles*z].push_back(j);
  }
 }
 struct Gap{float space;V axis;int category;};
 Gap probeAt(V p,float within=85,bool withRocks=true,int ignore=-1) const {
  Gap gap{within,Y,-1};
  auto narrow=[&](int model,V point,const mat3& rotation,float scale){
   V local=transpose(rotation)*(p-point)/(scale*scale);
   V normal;auto& cv=clearance[model==REGENT?14:model];
   float distance=scale*cv.sample(local,normal);
   if(distance<gap.space)gap={distance,(rotation*normal)/scale,model};
  };
  for(int j=0;j<46;j++){
   const auto& l=props[j];if(l.r<=0||j==ignore)continue;
   if(mag(l.p-p)>sq(l.r+within+13.f*l.size))continue;
   narrow(l.kind,l.p,mat3(l.model),l.size);
  }
  if(zone()==2&&ignore!=-2){
   V d=p-gate;
   if(mag(d)<sq(860+within)){
    V radial=unit(V(d.x,d.y,0),X);
    V delta=d-radial*666.f;
    float separation=length(delta)-74;
    if(separation<gap.space)gap={separation,unit(delta,Z),HALO};
   }
  }
  if(ignore!=-2&&(!front()||arrived)&&(phase<RETURN||phase==LOST)&&mag(p-boss)<sq(788.f+within))narrow(bosses[zone()],boss,mat3_cast(bossQ),1);
  if(withRocks&&!bins.empty())for(int i:bins[tile(p.x)+tiles*tile(p.z)]){
   const auto& l=props[i];V d=p-l.p;
   if(mag(d)>sq(l.r+within))continue;
   float separation=length(d)-l.size*.95f;
   if(separation<gap.space)gap={separation,unit(d,Y),l.kind};
  }
  return gap;
 }
 // A shallow penetration slides tangentially. A ship spawning inside geometry
 // is moved straight to the nearest exterior until it has room for its wings.
 void guideAround(Ship& a,float dt){
  if(!a.live())return;
  const float radius=a.radius()+2.7f;
  const float safe=radius+47.f;
  auto b=probeAt(a.p,safe);
  if(b.space>=safe)return;
  float speed=length(a.vel);
  if(b.space<radius){
   V n=b.axis;
   a.p+=n*(radius-b.space+.42f);
   if(a.life<dt*1.5f&&b.space<0)for(int j=0;j<4;j++){
    Gap more=probeAt(a.p,radius);
    if(more.space>=radius)break;
    a.p+=more.axis*(radius-more.space+.58f);
   }
  }
  if(speed<1||a.stun>0)return;
  float approach=dot(b.axis,a.vel);
  float opacity=ease((safe-b.space)/47.f);
  if(approach>speed*.22f)return;
  V sliding=a.vel-b.axis*approach;
  if(mag(sliding)<sq(speed*.14f))sliding+=unit(cross(b.axis,abs(b.axis.y)<.8?Y:X))*speed*.64f;
  V course=unit(sliding+b.axis*speed*.22f);
  a.vel=mix(a.vel,course*speed,opacity*sat(dt*11.34f));
  if(b.space<=radius+4.f)a.vel+=b.axis*glm::max(0.f,-dot(a.vel,b.axis)+speed*.11f);
  float turning=opacity*sat(dt*5.55f);
  a.q=normalize(slerp(a.q,face(unit(a.vel))*angleAxis(a.bank,Z),turning));
 }
 void contactHull(){
  Ship& a=me();
  constexpr float radius=13.f;
  for(int pass=0;pass<3;pass++){
   auto gap=probeAt(a.p,radius);
   if(gap.space>=radius)break;
   V n=gap.axis;
   if(dot(a.vel,n)<-14&&invinc<=0){hurtPilot(19,a.p-n*radius);invinc=.8f;}
   a.vel+=n*glm::max(0.f,-dot(a.vel,n)+12.f);
   a.p+=n*(radius-gap.space+.015f);
  }
 }
 V keepViewClear(V anchor,V proposed)const{
  V ray=proposed-anchor;
  float lengthRay=length(ray);
  if(lengthRay<3)return proposed;
  V step=ray/lengthRay;
  // Sphere trace from the subject. Shortening the boom at an occlusion
  // keeps the subject visible when strafing beside a bridge or rock.
  float d=3.7f;
  for(int i=0;i<36&&d<lengthRay+3.f;i++){
   Gap b=probeAt(anchor+step*d,98);
   if(b.space<3.82f)return anchor+step*std::min(lengthRay,glm::max(6.1f,d-1.67f));
   d+=glm::max(.81f,(b.space-2.9f)*.78f);
  }
  return proposed;
 }
