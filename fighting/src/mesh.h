#pragma once
struct Vertex{V p,n,color;float surface;};
#include "volume.h"
struct Instance{M model;V4 mark;};
struct Mesh{
 GLuint vao=0,buf=0,inst=0;
 int count=0;float bound=0;
 vector<Instance> items;
 void upload(const vector<Vertex>& v){
  count=(int)v.size();for(auto &x:v)bound=std::max(bound,length(x.p));glGenVertexArrays(1,&vao);glBindVertexArray(vao);
  glGenBuffers(1,&buf);glBindBuffer(GL_ARRAY_BUFFER,buf);glBufferData(GL_ARRAY_BUFFER,count*sizeof(Vertex),v.data(),GL_STATIC_DRAW);
  attrib(0,3,sizeof(Vertex),0);attrib(1,3,sizeof(Vertex),12);attrib(2,3,sizeof(Vertex),24);attrib(3,1,sizeof(Vertex),36);
  glGenBuffers(1,&inst);glBindBuffer(GL_ARRAY_BUFFER,inst);
  for(int j=0;j<5;j++)attrib(4+j,4,sizeof(Instance),j*16,1);
 }
 void add(const M& m,float heat=0,float tile=1,float lights=1,float flash=0){items.push_back({m,V4(heat,tile,lights,flash)});}
 void commit(){
  if(items.empty())return;
  glBindBuffer(GL_ARRAY_BUFFER,inst);glBufferData(GL_ARRAY_BUFFER,items.size()*sizeof(Instance),items.data(),GL_STREAM_DRAW);
 }
 void instanceOffset(size_t first){
  glBindBuffer(GL_ARRAY_BUFFER,inst);
  for(int j=0;j<5;j++){
   glEnableVertexAttribArray(4+j);
   glVertexAttribPointer(4+j,4,GL_FLOAT,GL_FALSE,sizeof(Instance),(void*)(first*sizeof(Instance)+size_t(j)*16));
   glVertexAttribDivisor(4+j,1);
  }
 }
 void cast(const M& vp,float span){
  if(items.empty())return;
  int start=-1;bool boundVA=false;
  for(int i=0;i<=(int)items.size();i++){
   bool include=false;
   if(i<(int)items.size()){
    const M& m=items[i].model;
    V p=abs(V(vp*m[3]));
    float extent=1.f+bound*length(V(m[0]))/span;
    include=std::max({p.x,p.y,p.z})<extent;
   }
   if(include){if(start<0)start=i;}
   else if(start>=0){
    if(!boundVA){glBindVertexArray(vao);boundVA=true;}
#if defined(__EMSCRIPTEN__)
    instanceOffset(size_t(start));
    glDrawArraysInstanced(GL_TRIANGLES,0,count,i-start);
#else
    glDrawArraysInstancedBaseInstance(GL_TRIANGLES,0,count,i-start,start);
#endif
    start=-1;
   }
  }
#if defined(__EMSCRIPTEN__)
  if(boundVA)instanceOffset(0);
#endif
 }
 void draw(){if(items.empty())return;glBindVertexArray(vao);glDrawArraysInstanced(GL_TRIANGLES,0,count,(int)items.size());}
};
struct Paint{
 V c;float s;
 Paint(int hex=0xffffff,float surf=0):c(rgb(hex)),s(surf){}
 Paint(V v,float surf=0):c(v),s(surf){}
 Paint operator*(float a)const{return Paint(c*a,s);}
};
Paint steel(0x586475),dark(0x232a35),black(0x10141c),white(0xbcc6ca),snow(0xdce1df),silver(0x8795a1),bronze(0xc58551),titan(0x434956),orange(0xeb481a),red(0x9b1923),navy(0x19314a),gold(0xf2ae3f),glass(0x112031,-1),ice(0x80deff,4),hot(0xffb26b,3),ruby(0xff3120,5),jet(0x42bcff,12),ember(0xff4723,11),lit(0xffebc3,2.8f);
struct Sec{float z,x,y,w,h;};
struct Builder{
 vector<Vertex> v;
 M xf=M(1); RNG rng;
 int lod=0;
 void put(V a,V b,V c,Paint p){
  V n=cross(b-a,c-a);if(mag(n)<1.e-14f)return;n=normalize(n);
  v.push_back({a,n,p.c,p.s});v.push_back({b,n,p.c,p.s});v.push_back({c,n,p.c,p.s});
 }
 V t(V a){return V(xf*V4(a,1));}
 void tri(V a,V b,V c,Paint p){put(t(a),t(b),t(c),p);}
 void quad(V a,V b,V c,V d,Paint p){a=t(a);b=t(b);c=t(c);d=t(d);put(a,b,c,p);put(a,c,d,p);}
 void box(V p,V size,Paint col){
  V x=X*size.x*.5f,y=Y*size.y*.5f,z=Z*size.z*.5f;
  quad(p-x+y+z,p+x+y+z,p+x+y-z,p-x+y-z,col);
  quad(p-x-y-z,p+x-y-z,p+x-y+z,p-x-y+z,col);
  quad(p+x-y+z,p+x-y-z,p+x+y-z,p+x+y+z,col);
  quad(p-x-y-z,p-x-y+z,p-x+y+z,p-x+y-z,col);
  quad(p-x-y+z,p+x-y+z,p+x+y+z,p-x+y+z,col);
  quad(p+x-y-z,p-x-y-z,p-x+y-z,p+x+y-z,col);
 }
 template<class Fn> void sub(const M& m,Fn fn){M prev=xf;xf=xf*m;fn();xf=prev;}
 void loft(std::initializer_list<Sec> s,Paint col,float cut=.36f,bool caps=true){
  V prev[8],now[8];int k=0;
  for(auto r:s){
   V mid(r.x,r.y,r.z);float c=1-cut;
   V2 pts[]={{1,c},{c,1},{-c,1},{-1,c},{-1,-c},{-c,-1},{c,-1},{1,-c}};
   for(int i=0;i<8;i++)now[i]=mid+V(pts[i].x*r.w,pts[i].y*r.h,0);
   for(int i=0;i<8;i++){
    int j=(i+1)%8;
    if(k)quad(prev[i],prev[j],now[j],now[i],col*((i%2)?1.f:.93f));
    if(!k&&caps)tri(mid,now[j],now[i],col);
    if(k==(int)s.size()-1&&caps)tri(mid,now[i],now[j],col);
   }
   std::copy(now,now+8,prev);k++;
  }
 }
 void body(V p,V size,Paint col,float cut=.27f){
  V a=p-size*.5f;loft({{a.z,p.x,p.y,size.x*.5f,size.y*.5f},{p.z+size.z*.5f,p.x,p.y,size.x*.5f,size.y*.5f}},col,cut);
 }
 void cyl(V a,V b,float r,float r2,Paint col,int n=12,bool caps=true){
  V z=unit(b-a,Z),x=unit(cross(abs(z.y)<.95f?Y:X,z)),y=cross(z,x);
  V l=x;
  for(int i=1;i<=n;i++){
   float f=TW*i/n;V m=cosf(f)*x+sinf(f)*y;
   quad(a+l*r,a+m*r,b+m*r2,b+l*r2,col);
   if(caps){tri(a,a+m*r,a+l*r,col);tri(b,b+l*r2,b+m*r2,col);}
   l=m;
  }
 }
 void rod(V a,V b,float r,Paint c,int n=8){cyl(a,b,r,r,c,n);}
 void band(V p,float r,float w,float h,Paint col,int n=48,float start=0,float span=TW){
  for(int i=0;i<n;i++){
   float a=start+i*span/n,b=start+(i+1)*span/n;V i0(cosf(a),0,sinf(a)),i1(cosf(b),0,sinf(b));
   V q=Y*h*.5f,A=p+r*i0,B=p+r*i1,C=p+(r-w)*i1,D=p+(r-w)*i0;
   quad(A+q,D+q,C+q,B+q,col);quad(A-q,B-q,C-q,D-q,col);
   quad(A-q,A+q,B+q,B-q,col);quad(C-q,C+q,D+q,D-q,col);
   if(i==0&&span<TW)quad(D-q,D+q,A+q,A-q,col);
   if(i==n-1&&span<TW)quad(B-q,B+q,C+q,C-q,col);
  }
 }
 void plane(V a,V b,V c,V d,Paint p){quad(a,b,c,d,p);}
 void finish(Mesh& m){m.upload(v);v.clear();xf=M(1);}
};
enum Model{RAPTOR,SWIFT,MANTIS,FIEND,STING,TITAN,ARK,REAVER,CROWN,TENDER,TRIDENT,ECLIPSE,BASTION,ORACLE,HALO,CORE,ROCK,CRAG,CHIP=ROCK+10,HANGAR,DECK,SHIELD,COCKPIT,COCKPIT_SWIFT,COCKPIT_HEAVY,IRIS,MARS_DOCK,HOIST,JUPITER_DOCK,ACCELERATOR,PUPIL,REGENT,GIMBAL,UPLINK,COUNT};
Mesh models[COUNT][3],wrecks[24];
constexpr int bosses[4]={CROWN,BASTION,ORACLE,REGENT};
const char* bossNames[]={"CROWN","BASTION","ORACLE","REGENT"};
V pieces[4][6]={
 {{-244,0,-295},{267,0,-275},{-222,0,70},{234,0,70},{-162,0,307},{160,0,307}},
 {{-222,-206,46},{222,-206,46},{-207,0,47},{207,0,47},{-212,223,54},{212,223,54}},
 {{0,286,0},{-248,143,0},{-248,-143,0},{0,-286,0},{248,-143,0},{248,143,0}},
 {{-230,-343,-8},{230,-343,-8},{-218,0,6},{218,0,6},{-211,352,-6},{211,352,-6}}
};
struct Nozzle{V pos;float r;};
vector<Nozzle> nozzles[COUNT];
struct Yard:Builder{
 int type;
 void engine(V p,float r,bool foe,bool large=false){
  if(lod==0)nozzles[type].push_back({t(p),r*length(V(xf*V4(X,0)))});
  sub(tr(p)*sc(r),[&]{
   const int n=lod==0?(large?42:36):lod==1?12:7;
   cyl(-Z*2.48f,-Z*.35f,1.08f,1.24f,dark,n);
   cyl(-Z*.46f,-Z*.09f,1.12f,1.f,bronze,n);
   cyl(-Z*.12f,Z*.01f,1.03f,.91f,black,n);
   cyl(O,Z*.03f,.825f,.82f,foe?Paint(0xff4623,3.6f):Paint(0x279dff,3.8f),n);
   if(lod<2){
    cyl(Z*.033f,Z*.046f,.738f,.715f,foe?Paint(0x812212,1.34f):Paint(0x0e5198,1.36f),n);
    cyl(Z*.047f,Z*.055f,.656f,.641f,foe?ember:jet,n);
    cyl(Z*.056f,Z*.061f,.471f,.467f,foe?hot:ice,n);
    if(!lod)for(int j=0;j<12;j++)sub(rot(j*TW/12,Z),[&]{
     box({0,.77,.057},{.043,.23,.055},bronze);
    });
    cyl(-Z*1.74f,-Z*1.57f,1.29f,1.29f,silver,n);
    cyl(-Z*.82f,-Z*.62f,1.26f,1.28f,titan,n);
    for(int i=0;i<n;i++)sub(rot(i*TW/n,Z),[&]{
     box(V(0,1.17,-1.14),V(4.2/n,.22,1.2),i%3==0?slate():steel);
     if(!lod){box(V(0,1.04,-.26),V(3.8/n,.13,.43),silver);box(V(0,1.31,-1.12),V(2.2/n,.056,.64),i%4?dark:bronze);}
    });
   }
   if(!lod){
    cyl(-Z*2.2f,-Z*2.f,1.19,1.23,foe?ruby:ice,n);
    for(int i=0;i<6;i++)sub(rot(i*TW/6,Z),[&]{rod({0,1.3,-2.33},{0,1.35,-.63},.046,bronze);});
   }
  });
 }
 Paint slate(){return Paint(0x383943);}
 void foil(float side,float length,float z,float rise,float kick,float width,Paint shell,Paint accent,bool foe){
  sub(tr({0,0,z})*rot(side*PI*.5f,Y),[&]{
   auto q=[&](float u,float h,float size,float off=0.f){return Sec{u*length,-side*(kick*u+off),rise*u,width*size,h};};
   loft({q(.08,.52,1),q(.46,.36,.86),q(.86,.19,.42),q(1,.08,.18)},shell,.31);
   if(lod<2){
    loft({q(.16,.57,.42,.44f*width),q(.54,.355,.28,.39f*width),q(.96,.145,.15,.095f*width)},dark);
    loft({q(.50,.39,.8),q(.61,.33,.7)},accent);
    loft({q(.84,.222,.47),q(.89,.196,.39)},accent);
    if(!lod)for(int j=0;j<3;j++)loft({q(.635+j*.025,.31-j*.013,.65-j*.015),q(.65+j*.025,.302-j*.013,.64-j*.015)},j==0?white:steel);
   }
  });
  V tip(length*side,rise,z+kick);
  body(tip,V(.29,.38,2.32),dark);
  rod(tip-Z*1.22f,tip-Z*1.95f,.085,steel);
  if(lod<2){
   body(tip+Y*.14f,V(.32,.185,1.36),accent);
   box(tip+Z*1.17f,V(.11,.105,.085),foe?ruby:ice);
   if(!lod)for(int i=0;i<4;i++)rod(tip-Z*(1.24f+i*.17f),tip-Z*(1.33f+i*.17f),.11,bronze);
  }
 }

 #include "fortress.inl"
 #include "regent.inl"
 #include "fixtures.inl"
 #include "finish.inl"
 #include "variants.inl"
 void fighter(){
  if(type>=FIEND){specter();return;}
  if(type==SWIFT){harrier();return;}
  if(type==MANTIS){bulwark();return;}
  bool foe=type>=FIEND,heavy=type==MANTIS||type==TITAN,swift=type==SWIFT||type==STING;
  Paint coat=foe?(type==STING?red:titan):(heavy?Paint(0x6a817e):swift?navy:white);
  Paint stripe=foe?(type==STING?black:red):heavy?gold:swift?Paint(0x37b3b1):orange;
  float spread=heavy?3.05f:swift?1.65f:2.26f,er=heavy?1.05f:swift?.66f:.83f;
  float len=swift?9.f:foe?5.6f:7.55f;
  loft({{-len,0,-.29,.15,.12},{-4,0,-.07,.77,.59},{-.7,0,0,1.41,.95},{2.9,0,.035,1.66,.9},{4.53,0,.12,.96,.53}},dark,.52);
  loft({{-len-.04f,0,-.24,.14,.11},{-3.91,0,.2,.79,.42},{-.76,0,.36,1.5,.61},{2.92,0,.4,1.58,.68},{4.2,0,.43,.98,.28}},coat,.58);
  canopy({{-4.24,0,.542,.375,.135},{-3.68,0,.747,.542,.394},{-2.93,0,.931,.698,.668},{-2.48,0,1.034,.736,.743},{-1.627,0,1.098,.779,.824},{-.79,0,1.147,.728,.76}},3,steel);
  loft({{-.82,0,1.17,.78,.72},{-.5,0,1.18,.748,.686},{1.42,0,1.08,.58,.45},{3.75,0,.76,.38,.19}},coat,.54);
  if(lod<2){

   loft({{-len,0,-.22,.085,.14},{-4.24,0,.366,.22,.23}},stripe);
   loft({{-.83,0,1.7,.228,.205},{1.16,0,1.47,.19,.13},{3.7,0,.928,.13,.057}},stripe);
   body({0,.06,4.26},{1.88,.82,.65},black);
   for(int j=0;j<5;j++)box({0,-.24f+j*.141f,4.61},{1.35,.055,.1},steel);
   box({0,.51,4.4},{1.08,.074,.08},foe?ruby:ice);
  }
  for(float s:{-1.f,1.f}){
   if(foe){
    foil(s,swift?7.9:8.65,1.15,heavy?2.7:-1.92,-(swift?7.4:4.3),2.15,coat,stripe,true);
    if(!swift)foil(s,heavy?6.7:5.6,1.6,heavy?-1.92:2.76,-2.8,1.4,coat,stripe,true);
   }else{
    foil(s,heavy?9.f:swift?7.3f:8.15f,.48,heavy?.69:swift?-1.4:-.73,heavy?1.41:swift?4.4:3.97,heavy?3.08:2.4,coat,stripe,false);
    if(swift)foil(s,5.08,-2.6,.42,1.4,.95,coat,stripe,false);
   }
   float x=spread*s;
   loft({{-4.18,x*.63f,-.32,.24,.19},{-1.79,x,0,er*1.04f,er*1.03f},{2.42,x,.09,er*1.47f,er*1.4f},{3.3,x,0,er*1.35f,er*1.26f}},titan,.48);
   loft({{-2.32,x,.17,.72f*er,.51f*er},{-.27,x,.48,.97f*er,er*.86f},{2.23,x,.59,1.45f*er,.91f*er},{2.86,x,.61,er*1.13f,er*.7f}},coat,.41);
   engine({x,0,4.93f},er,foe);
   if(heavy)engine({x+s*2.14f,-.1f,4.14f},er*.71f,foe);
   float h=heavy?3.3f:swift?2.18f:3.04f;
   if(!foe||heavy)sub(tr({x+s*.36f,.61f,1.32f})*rot(-s*(swift?.95f:.47f),Z)*rot(-PI*.5f,X),[&]{
    loft({{0,0,-.91,.235,1.84},{h*.72f,0,-2.08,.102,.93},{h,0,-2.62,.057,.61}},coat,.29);
    loft({{h*.64f,0,-1.96,.134,1.06},{h*.87f,0,-2.37,.094,.81}},stripe,.3);
    if(lod<2){box({0,-2.6,h},{.111,1.13,.05},dark);box({0,-3.14,h},{.086,.16,.079},s>0?ice:ruby);}
   });
   if(lod<2){
    V a(x,0,0);
    body(a+V(0,.2,-1.96),V(1.36*er,er,.62),black);
    for(int j=0;j<5;j++)box(a+V(0,er*.52+j*.09,-1.76+j*.196),V(.78*er,.125,.136),j%2?steel:dark);
    loft({{-4.9,s*.72f,-.24,.19,.27},{-3.15,s*1.06f,.012,.28,.42},{.17,s*1.51f,.46,.53,.54},{2.31,s*1.52f,.38,.44,.57}},stripe);
    body({s*1.11f,-.52,-3.58},{.59,.53,2.58},dark);
    rod({s*1.11f,-.52,-4.4},{s*1.11f,-.52,-6.37},.126,steel);
    box({x,.175,2.61f},{1.91*er,.18,.5},bronze);
    if(!lod){
     for(int j=0;j<7;j++){
      box({s*.69f,1.035,1.58+j*.241},{.35,.117,.148},j==6?bronze:dark);
      box({s*.69f,1.113,1.58+j*.241},{.273,.051,.049},silver);
      box({s*1.314f,.21,-1.28+j*.23},{.251,.431,.14},dark);
     }
     for(int j=0;j<3;j++){
      float cx=s*(1.05f+j*.175f);
      rod({cx,1.08,.72},{cx,1.041,2.84},.066,j==0?bronze:steel);
      rod({cx,1.041,2.84},{cx,.74,3.56},.066,j==0?bronze:steel);
      box({x+s*.24f,1.33f,1.9f-.219f*j},{.53,.083,.11},stripe);
     }
     box({s*.784f,1.08,.86},{.38,.079,.155},foe?ruby:ice);
     box({s*.79f,.38,4.37},{.133,.069,.145},hot);
    }
   }
  }
  if(!lod)for(float s:{-1.f,1.f}){
  emblem(s,navy,{s*3.21f,.168, .84},-s*.13f,1.12);
  for(int j=0;j<3;j++){
   body({s*(3.27f+.29f*j),.131f-j*.041f,2.02f+j*.157f},{.215,.247,1.49},navy);
   box({s*(3.27f+.29f*j),.268f-j*.041f,2.64f+j*.157f},{.112,.055,.16},j==0?ice:bronze);
  }
 }
 }
 // Dock structures, service galleries and heat sinks.
 void city(V a,float w,float l,float h,Paint color,int nx,int nz,bool foe){
  if(lod==2)return;
  if(lod==1){nx=glm::max(1,nx/3);nz=glm::max(1,nz/3);}
  float sx=w/nx,sz=l/nz;
  for(int i=0;i<nx;i++)for(int j=0;j<nz;j++){
   float hh=h*rng.v(.13,1);if(rng.i(13)==0)continue;
   V b=a+V(-w/2+(i+.5f)*sx,hh/2,-l/2+(j+.5f)*sz);
   box(b,V(sx*rng.v(.52,.97),hh,sz*rng.v(.61,.99)),color*rng.v(.44,1.38));
   if(!lod&&rng.i(8)<2)box(b+Y*(hh*.54f),V(sx*.58,hh*.16,sz*.27),rng.i(4)==1?(foe?ruby:hot):steel);
  }
 }
 void cabin(V p,float s,bool foe){
  sub(tr(p)*sc(s),[&]{
   body({0,4,0},{28,12,36},titan);
   loft({{-21,0,11,9,1},{-9,0,14,24,5},{15,0,14,21,5}},dark);
   box({0,15,0},{41,2.7,25},foe?ruby:lit);
   body({0,19,1},{49,6,28},foe?steel:white);
   if(lod<2)for(int j=-4;j<=4;j++){
    float x=4*j;box({x,15,-12.86},{1.15,5,1.5},titan);
    float h=rng.v(4,28);
    rod({x,21,2},{x,21+h,2},.44,silver);
    if(j%3==0)box({x,21+h,2},{.84,1.35,.84},ruby);
   }
  });
 }
 void pylon(V p,float scale,bool foe){
  sub(tr(p)*sc(scale),[&]{
   rod(O,Y*4.f,9,black,14);cyl(Y*4.f,Y*8.f,10,7,titan,12);body({0,9,0},{18,8,19},foe?steel:white);
   for(float s:{-1.f,1.f}){
    rod({s*4,9,0},{s*4,12,-29},1.76,dark);
    if(!lod){
     rod({s*4,11,-22},{s*4,12,-28},2.09,silver);
     rod({s*4,12,-28},{s*4,12,-29.4},1.57,foe?ruby:ice);
     box({s*8,8,1},{4,5,12},bronze);
    }
   }
  });
 }
 void liner(bool foe){
  Paint coat=foe?slate():silver, stripe=foe?red:orange;
  loft({{-362,0,0,18,14},{-274,0,0,53,36},{-107,0,0,63,47},{180,0,0,79,56},{289,0,0,68,45}},dark,.39);
  loft({{-348,0,12,21,7},{-224,0,29,46,14},{100,0,36,63,29},{233,0,24,57,29}},coat,.44);
  cabin({0,57,141},1.32,foe);
  if(lod<2){
   city({0,48,50},86,228,24,coat,14,29,foe);
   pylon({0,66,24},1.14f,foe);
  }
  for(float s:{-1.f,1.f}){
   float a=foe?104:76;
   loft({{-329,s*32,0,13,11},{-225,s*52,0,24,24},{-49,a*s,0,34,26},{216,a*s,0,49,35},{275,a*s,0,39,30}},dark);
   for(float d:{-1.f,1.f}){
    loft({{-339,s*31,11*d,11,5},{-235,s*53,18*d,30,9},{-48,a*s,24*d,41,14},{213,a*s,32*d,55,18},{267,a*s,23*d,43,13}},coat);
    if(lod<2)for(int j=0;j<14;j++){
     float f=j/14.f,z=-38+f*246;
     body({s*a,(35+f*11)*d,z},{70+f*21,10,15.6},j==4||j==5?stripe:coat*rng.v(.79,1.08));
    }
   }
   engine({s*a,0,327},32,foe,true);
   for(float d:{-1.f,1.f})engine({s*29,d*24,309},19,foe,true);
   if(lod<2){
    for(int i=0;i<18;i++){
     float f=i/18.f,z=-36+f*257;
     V b(s*(a+31+f*15),0,z);
     box(b,V(13,44,10),i%4?steel:bronze);
     box(b+X*s*7.f,V(3,25,6),dark);
     for(int k=0;k<3;k++)box(b+V(9*s,k*6.f-6,0),V(1.3,1.25,4.3),foe?ruby:lit);
    }
    for(int j=0;j<3;j++)pylon({s*a,40.f+j*3,-4.f+j*75},.86,foe);
    if(!lod){
     city({s*a,46,97},57,305,12,steel,9,62,foe);
     city({s*54,23,-172},31,221,15,titan,6,42,foe);
     for(int j=0;j<6;j++)rod({s*(a+38+j),16,-49},{s*(a+48+j),16,210},1.14f,j==1?hot:bronze);
    }
   }
  }
 }

 void crown(){
  // Twin crescents shield a central, suspended reactor.
  for(float s:{-1.f,1.f}){
   loft({{-560,s*356,-33,17,13},{-345,s*298,-20,66,44},{-108,s*284,0,97,79},{258,s*202,0,134,92},{450,s*123,0,110,75}},black,.48);
   for(float d:{1.f,-1.f}){
    loft({{-638,s*375,d*27,7,4},{-420,s*312,d*31,54,21},{-116,s*285,d*53,121,46},{183,s*236,d*72,158,43},{394,s*157,d*61,155,39},{474,s*128,d*46,91,21}},slate(),.41);
    loft({{-597,s*360,d*30,8,5},{-126,s*303,d*94,32,9},{199,s*252,d*113,48,11},{434,s*142,d*79,46,9}},red,.31);
    loft({{-465,s*298,d*37,9,5},{-120,s*210,d*52,37,15},{95,s*135,d*57,44,19},{270,s*101,d*60,48,22}},steel);
    if(lod<2){
     for(int i=0;i<20;i++){
      float a=i/20.f,z=-141+a*392;
      float x=s*(285.f-a*62.f);
      body({x,d*(83+a*19),z},{192.f+a*34,28,18.4},i%9==0?bronze:titan*rng.v(.72,1.2));
      box({x+(56+15*a)*s,d*(99+a*18),z},{17,6,14},dark);
     }
    }
   }
   if(lod<2){
    for(int j=0;j<54;j++){
     float a=j/54.f,z=-162+a*438;
     float x=s*(396.f-a*37.f+sinf(a*PI)*10);
     box({x,0,z},{21,66,7},j%7?steel:bronze);
     box({x+10*s,0,z},{6,53,4},black);
     if(!lod)for(int i=0;i<7;i++)box({x+14*s,-17.f+i*6,z},{2,1.44,4},rng.i(4)?hot:ruby);
    }
    city({s*228,88,166},151,304,34,steel,21,47,true);
    city({s*298,62,-171},85,237,38,titan,13,21,true);
    for(int j=0;j<5;j++)pylon({s*(312-14*j),98.f+j*5,-105.f+j*82},1.75,true);
   }
   engine({s*117,0,565},61,true,true);engine({s*227,0,497},37,true,true);
  }
  loft({{106,0,0,68,38},{216,0,0,186,74},{427,0,0,161,99},{529,0,0,61,56}},titan);
  cabin({0,91,362},2.13,true);
  city({0,73,317},164,172,29,titan,17,25,true);
  band({0,0,4},206,45,53,steel,64);
  band({0,0,4},209,8,11,ruby,64);
  band({0,0,4},159,7,26,bronze,64);
  if(lod<2)for(int j=0;j<48;j++)sub(rot(j*TW/48,Y),[&]{
    body({0,0,183},{19,72,63},titan);
    box({0,38,181},{8,9,46},j%5?dark:ruby);
  });
 }
 void halo(){
  int n=lod==2?36:128;
  band(O,710,71,60,titan,n);band(O,638,32,25,bronze,n);band(O,612,12,50,dark,n);
  band(O,601,8,12,ruby,n);band(O,731,12,35,steel,n);
  for(int j=0;j<48;j++)sub(rot(j*TW/48,Y),[&]{
   body({0,0,676},{74,94,101},j%4?titan:steel);
   if(j%8==0)body({0,0,690},{90,110,220},dark);
   if(lod<2){
    box({0,0,617},{54,35,26},black);
    for(int i=-3;i<=3;i++)box({i*8.f,0,603},{3,23,5},j%8?hot:ruby);
    box({0,0,733},{22,102,28},bronze);
    if(!lod)city({0,47,678},69,83,18,steel,4,5,true);
   }
  });
 }
 void core(){
  rod(-Y*24.f,Y*24.f,36,dark,24);
  for(float s:{-1.f,1.f}){
   cyl(Y*23.f*s,Y*39.f*s,34,20,bronze,20);
   cyl(Y*36.f*s,Y*45.f*s,19,9,ember,16);
   band(Y*25.f*s,46,9,7,steel,32);band(Y*22.f*s,46,5,3,ruby,32);
  }
  for(int i=0;i<18;i++)sub(rot(i*TW/18,Y),[&]{box({0,0,36},{9,34,6},i%3?ember:steel);});
  band(O,61,4,9,red,40);
 }
 void hangar(){
  // Catapult is aligned to -Z; the blast door remains open.
  box({0,-7,0},{128,3,414},Paint(0x36404a,-2));
  box({0,45,0},{123,5,414},dark);
  for(float s:{-1.f,1.f}){
   box({s*59,16,0},{5,58,414},dark);
   for(int j=0;j<23;j++){
    float z=-198+18*j;
    box({s*13,-5.44,z},{1.3,.18,16},dark);
    box({s*13,-5.31,z},{.27,.08,12},hot);
    box({s*6.2,-5.4,z},{.19,.12,16.2},gold);
    box({s*9.5f,-5.46f,z},{3.51f,.13f,17.7f},dark);
    for(int j=0;j<8;j++){
     box({s*9.5f,-5.36f,z-7.4f+j*2.11f},{3.41,.086,.176},titan);
     box({s*8.41f,-5.31f,z-7.4f+j*2.11f},{.44,.097,.113},j%2?bronze:lit);
    }
    body({s*53.1f,14,z-8},{13,14,8},navy);
    for(int n=0;n<7;n++)box({s*46.44f,15,z-11.f+n*.94f},{.55,5,.72},n%5?lit:dark);
    for(int n=0;n<5;n++)rod({s*(21.4f+n*1.26f),36,z-9.1f},{s*(21.4f+n*1.26f),36,z+9.1f},.425f,n%2?bronze:dark);
    for(int n=0;n<5;n++)rod({s*44.3f,7+n*1.1f,z-9.1f},{s*44.3f,7+n*1.1f,z+9.1f},.39f,n%2?titan:bronze);
    for(int n=0;n<4;n++){
     body({s*34,12+n*.48f,z+7},{18,.29,.51},n%2?black:bronze);
     box({s*24.7f,12+n*.48f,z+7},{.56,.17,.225},hot);
    }
    box({s*37,-5.07,z},{25,.96,17.6},steel);
    body({s*48,3,z},{17,16,17.3},titan);
    box({s*39,7,z},{1,1,13},lit);
    box({s*53,14,z},{9,36,7},titan);
    box({s*47.9f,18,z},{1.2,13,2.6},hot);
    box({s*26,41,z},{53,5,5},steel);
    box({s*16,38,z},{19,.52,1.9},lit);
    sub(tr({s*38,31,z})*rot(-s*.8f,Z),[&]{
     body(O,{7,30,6},steel);box({-s*3.6f,0,0},{.45,17,1.1},hot);
    });
    for(int k=0;k<6;k++){
     box({s*(21.f+k*2),-4.55,z},{1.3,.17,6},k%2?dark:gold);
     box({s*39.62f,1,z-7.5f+k*2.5f},{2,7,1.5},bronze);
    }
    for(int k=0;k<4;k++)box({s*49,10,z-4.f+k*2.5f},{8,1,1.5},ice);
   }
   for(int j=0;j<5;j++)rod({s*(8+j*2),39,-205},{s*(8+j*2),39,204},.76,j==1?bronze:titan);
   for(int j=0;j<5;j++){
    V a(31*s,-1.8f,-160+j*72);
    for(int k=0;k<4;k++)sub(tr(a+V(s*rng.v(-2,2),0,k*9)),[&]{
     Paint c=k%3?slate():Paint(0x905026);body(O,{8,6,7},c);
     for(float t:{-1.f,1.f}){
      body({0,0,t*3.33f},{8.18,6.36,.46},titan);
      box({-s*4.12f,.1,t*3.35f},{.186,3.72,.42},black);
      box({-s*4.24f,.89,t*3.35f},{.128,.76,.31},gold);
     }
     box({-s*4.01f,0,0},{.14,4.16,5.68},black);
     for(int j=0;j<9;j++)box({-s*4.085f,0,-2.42f+j*.6f},{.241,3.91,.476},c);
     box({-s*4.26f,1,1.7f},{.04,.71,1.17},white);
     for(int j=0;j<4;j++)box({-s*4.307f,.85f+j*.12f,1.7f},{.05,.064,.78},dark);
    });
   }
  }
 }
 void catapult(){
  body({0,-2.6,0},{2.7,5.2,10},titan);
  for(int k=0;k<3;k++)body({0,-.43f-k*1.17f,0},{2.87,1,9.6f},k==1?gold:dark);
  for(float d:{-1.f,1.f}){
   rod({-.78,-2,d*3.21f},{-.78,.48,d*3.21f},.29,steel,14);
   rod({-.78,.32,d*3.21f},{-.78,1.91,d*3.21f},.192,bronze,14);
   body({-.78,1.91,d*3.21f},{1.27,.37,2.17},dark);
   box({-.79,1.97,d*3.21f},{1.31,.163,1.61},hot);
  }
  for(int j=-6;j<=6;j++)box({-1.44f,-1.61f,j*.721f},{.18,1.3,.385},j%2?gold:steel);
 }
 #include "bridge.inl"
 #include "facets.inl"
 void cockpit(){
  flightDeck();cockpitDetails();
  bool fast=type==COCKPIT_SWIFT,heavy=type==COCKPIT_HEAVY;
  Paint edge=fast?Paint(0x14cea7,2.1f):heavy?Paint(0xff9926,1.7f):ice;
  for(float s:{-1.f,1.f}){
   if(fast){
    V start(.83f*s,-.53f,-1.018f),bend(s*1.049f,.16f,-1.013f),top(.71f*s,.82f,-1.04f);
    rod(start,bend,.049,navy);rod(bend,top,.057,dark);
    rod(bend+Z*.065f,top+Z*.065f,.0061,edge);
    rod(bend-X*s*.073f,top-X*s*.047f,.012f,silver);
    for(int i=0;i<5;i++){
     V a=mix(bend,top,.144f*i);rod(a,a+Z*.065f,.033f,navy);rod(a+Z*.065f,a+Z*.074f,.015f,bronze);
    }
    body({s*.683f,-.472,-.861},{.64,.21,.091},navy);
    box({s*.691f,-.39,-.798},{.58,.018,.04},Paint(0x38ad97));
   }else if(heavy){
    V start(.899f*s,-.54f,-1.03f),c(s*.898f,.352f,-1.03f),end(.471f*s,.69f,-1.006f);
    rod(start,c,.096,dark);rod(c,end,.078,titan);
    rod(c+Z*.053f,end+Z*.053f,.037,steel);
    rod(start-X*s*.108f,c-X*s*.108f,.019,bronze);
    for(int i=0;i<11;i++){
     V a=mix(start,c,.093f*i);
     body(a+Z*.091f,{.134,.07,.062},i<3||i>8?Paint(0xb47a13):steel);
     rod(a+Z*.125f,a+Z*.141f,.022,black,7);
     if(i>6)box(a-X*s*.049f+Z*.13f,{.012,.036,.012},i%2?hot:bronze);
    }
    for(int j=0;j<4;j++)rod({s*(.72f+j*.018f),-.52,-1},{s*(.72f+j*.018f),.34,-1},.009,slate(),5);
    box({s*.902f,-.02,-.895},{.065,.146,.039},black);
    box({s*.902f,-.02,-.871},{.008,.137,.015},edge);
    body({s*.57f,-.49,-.84},{.48,.18,.129},Paint(0x705238));
   }
   rod({s*.83,-.68,-1},{s*1.51,.98,-1},.068,dark);
   rod({s*.75,-.62,-1},{s*1.46,1,-1},.022,bronze);
   rod({s*.57,-.59,-1},{s*1.7,-.083,-1},.16,black);
   rod({s*.54,-.505,-1},{s*1.7,-.028,-1},.044,steel);
   rod({s*.60,-.447,-1},{s*1.7,.016,-1},.008,edge);
   body({s*.55,-.54,-.95},{.43,.32,.23},titan);
   box({s*.55,-.49,-.83},{.32,.159,.04},black);
   for(int j=0;j<8;j++)box({s*(.322+j*.028),-.364,-.78},{.018,.017,.01},Paint(s>0?0xffb663:0x6cdbff,50.f+(j+.28f)/8.f));
  }
  body({0,-.62,-1},{1.18,.4,.61},dark);body({0,-.48,-.84},{.51,.162,.26},black);
  box({0,-.388,-.83},{.36,.012,.018},edge);
  if(heavy){
   body({0,.681,-1.052},{1.67,.19,.16},black);
   rod({-.66,.571,-1.049},{.66,.571,-1.049},.022,bronze);
   for(int j=-8;j<=8;j++)body({j*.073f,.609,-.964},{.047,.04,.08},j%3?titan:edge);
  }else if(fast){
   for(float s:{-1.f,1.f}){
    rod({s*.41,-.492,-.92},{s*.689,-.231,-.948},.022,steel);
    rod({s*.41,-.492,-.891},{s*.689,-.231,-.919},.006,edge);
    for(int i=0;i<4;i++)box({s*(.646f+i*.042f),-.259,-.924},{.026,.011,.033},edge);
   }
  }
 }
 #include "geology.inl"
 #include "dockyards.inl"
 void init(){
  volume.init();
  for(type=0;type<COUNT;type++)for(lod=0;lod<3;lod++){
   rng.u=147+type*43;
   if(type<=TITAN){fighter();craftTrim();facialPlates();}else if(type==REAVER)reaver();else if(type==ARK)liner(false);else if(type==CROWN)crown();else if(type==CORE)core();
   else if(type==BASTION)bastion();else if(type==ORACLE)oracle();else if(type==REGENT)regent();else if(type==GIMBAL)gimbal();else if(type==IRIS)iris();
   else if(type==TRIDENT)trident();else if(type==TENDER)tender();else if(type==ECLIPSE)eclipse();else if(type==HALO)halo();else if(type>=ROCK&&type<CHIP)rock();
   else if(type==CHIP)body(O,{1.13,.27,2.1},titan);
   else if(type==PUPIL)lensCage();else if(type==MARS_DOCK)dryDock();else if(type==HOIST)hoist();else if(type==JUPITER_DOCK)skyway();else if(type==ACCELERATOR)stellarGate();
   else if(type==HANGAR)hangar();else if(type==DECK)catapult();else if(type>=COCKPIT&&type<=COCKPIT_HEAVY)cockpit();
   if(type==UPLINK)uplinkDish();
   if(type==ARK)capDeck();
   if(type==CROWN)crownTrim();
   if(type==ECLIPSE)ringTrim();
   if(type==TENDER||type==REAVER||type==TRIDENT)escortTrim();
   if((type==CROWN||type==BASTION||type==ORACLE||type==REGENT)&&!lod){
    int zone=type==CROWN?0:type==BASTION?1:type==ORACLE?2:3;
    auto& chunks=pieces[zone];
    vector<Vertex> groups[6];
    for(size_t k=0;k+2<v.size();k+=3){
     V m=(v[k].p+v[k+1].p+v[k+2].p)/3.f;
     int n=(m.x>=0)+(m.z< -97?0:m.z<156?2:4);
     if(zone==1)n=(m.x>=0)+(m.y< -94?0:m.y<94?2:4);
     if(zone==3)n=(m.x>=0)+(m.y< -175?0:m.y<175?2:4);
     if(zone==2){
      n=0;for(int k=1;k<6;k++)if(dot(m,chunks[k])>dot(m,chunks[n]))n=k;
     }
     for(int j=0;j<3;j++){auto vertex=v[k+j];vertex.p-=chunks[n];groups[n].push_back(vertex);}
    }
    for(int i=0;i<6;i++)wrecks[zone*6+i].upload(groups[i]);
   }
   if(!lod&&type==REGENT)volume.add(14,v);
   if(!lod&&type<=ORACLE)volume.add(type,v);
   finish(models[type][lod]);if(type>=CHIP&&type!=REGENT)break;
  }
  volume.finish();
 }
};
