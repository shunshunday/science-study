#pragma once
struct Glyph{float x,y,w,h,bx,by,adv,em;};
struct UV{V2 p,st;V4 col;};
const V4 paper(1,.99f,.97f,1),aqua(.44,.898,1,1),dim(.62,.711,.799,1),sunset(1,.55,.234,1),danger(1,.28,.185,1),nav(.026,.061,.113,.9),ink(.014,.029,.059,1);
V4 op(V4 c,float a){return V4(V(c),c.a*a);}
V2 radial(float a){return {cosf(a),sinf(a)};}
unsigned nextChar(const char*& s){
 unsigned char c=*s++;if(c<128)return c;
 int n=c<224?1:c<240?2:3;
 unsigned u=c&(n==1?31:n==2?15:7);
 while(n--&&*s)u=u*64+(*s++&63);
 return u;
}
struct UI{
 vector<UV> v;
 std::array<Glyph,65536> glyph;
 Program ui;
 float W,H=1080,mid,left,right;
 V2 fix={1.f/2048,1.f/2048},mouse=V2(-100);
 GLuint buf,vao,font;
 void init(){
  font=texture("font.png",1,false,true);
  std::ifstream in("data/glyphs.dat");int k;
  while(in>>k){auto& g=glyph[k];in>>g.x>>g.y>>g.w>>g.h>>g.bx>>g.by>>g.adv>>g.em;}
  glGenVertexArrays(1,&vao);glGenBuffers(1,&buf);glBindVertexArray(vao);glBindBuffer(GL_ARRAY_BUFFER,buf);
  attrib(0,2,sizeof(UV),0);attrib(1,2,sizeof(UV),8);attrib(2,4,sizeof(UV),16);
  ui.init(R"gl(#version 450 core
layout(location=0)in vec2 p;layout(location=1)in vec2 st;layout(location=2)in vec4 c;
out vec2 uv;out vec4 col;uniform vec2 res;
void main(){gl_Position=vec4(p/res*vec2(2,-2)+vec2(-1,1),0,1);uv=st;col=c;}
)gl",R"gl(#version 450 core
in vec2 uv;in vec4 col;out vec4 color;uniform sampler2D src;
void main(){float value=uv.x<.0013&&uv.y<.0013?1.:texture(src,uv).r;color=vec4(col.rgb,col.a*value);}
)gl");
  resize();
 }
 void resize(){W=1080*aspect;mid=W/2;left=glm::max(50.f,(W-2020.f)/2);right=W-left;}
 void end(bool instruments=false){
  if(instruments)render.instruments.bind();else screen();glDisable(GL_DEPTH_TEST);glEnable(GL_BLEND);glBlendFunc(GL_SRC_ALPHA,GL_ONE_MINUS_SRC_ALPHA);
  ui.use();ui.tex("src",0,font);ui.set("res",instruments?V2(1984,384):V2(W,H));glBindVertexArray(vao);glBindBuffer(GL_ARRAY_BUFFER,buf);
  glBufferData(GL_ARRAY_BUFFER,v.size()*sizeof(UV),v.data(),GL_STREAM_DRAW);glDrawArrays(GL_TRIANGLES,0,(int)v.size());v.clear();glDisable(GL_BLEND);
 }
 void triangle(V2 a,V2 b,V2 c,V4 color){v.insert(v.end(),{{a,fix,color},{b,fix,color},{c,fix,color}});}
 void quad(V2 a,V2 b,V2 c,V2 d,V4 color){triangle(a,b,c,color);triangle(a,c,d,color);}
 void grad(float x,float y,float w,float h,V4 a,V4 b,bool hor=true){
  v.insert(v.end(),{{{x,y},fix,a},{{x+w,y},fix,hor?b:a},{{x+w,y+h},fix,b},{{x,y},fix,a},{{x+w,y+h},fix,b},{{x,y+h},fix,hor?a:b}});
 }
 void falloff(float x,float y,float w,float h,V4 c){
  const int segments=18;const float step=1.f/segments;
  auto edge=[&](float p){return UV{{x,y+p*h},fix,op(c,ease(p*3.8f)*ease((1-p)*3.8f))};};
  auto soft=[&](float p){return UV{{x+w,y+p*h},fix,op(c,0)};};
  for(int i=0;i<segments;i++){
   float a=i*step,b=a+step;
   UV A=edge(a),B=edge(b),C=soft(a),D=soft(b);v.insert(v.end(),{A,C,D,A,D,B});
  }
 }
 void rect(float x,float y,float w,float h,V4 c){grad(x,y,w,h,c,c);}
 void line(V2 p,V2 q,float thick,V4 c){
  V2 v=q-p;if(dot(v,v)<.0001)return;V2 d=normalize(V2(-v.y,v.x))*(thick*.5f);
  quad(p+d,q+d,q-d,p-d,c);
 }
 void arc(V2 m,float r,float a,float b,float thick,V4 c,int n=40){
  if(abs(a-b)<.001)return;
  V2 p=m+radial(a)*r;
  for(int j=1;j<=n;j++){V2 q=m+radial(mix(a,b,j/float(n)))*r;line(p,q,thick,c);p=q;}
 }
 void diamond(V2 p,float r,V4 c,float w=2){
  for(int i=0;i<4;i++)line(p+radial(i*PI/2)*r,p+radial((i+1)*PI/2)*r,w,c);
 }
 void bracket(V2 p,float r,float w,V4 c){
  for(float x:{-1.f,1.f})for(float y:{-1.f,1.f}){
   V2 a=p+V2(x,y)*r;line(a,a-V2(x*w,0),2,c);line(a,a-V2(0,y*w),2,c);
  }
 }
 void emblem(float x,float y,float s,V4 c){
  auto p=[=](float a,float b){return V2(x+a*s,y+b*s);};
  arc(p(0,0),s*.76f,2.28f,5.64f,s*.089f,c,25);
  arc(p(0,0),s*.76f,-.37f,1.91f,s*.089f,c,22);
  triangle(p(-.88,.91),p(.43,-1.11),p(.04,-.04),c);
  triangle(p(.43,-1.11),p(.67,.58),p(.13,-.07),c);
 }
 float size(const string& s,float h,float tracking=0){
  float w=0;auto p=s.c_str();
  while(*p){auto k=nextChar(p);if(k>=glyph.size())continue;auto& g=glyph[k];if(g.em)w+=h*g.adv/g.em+tracking;}
  return glm::max(0.f,w-tracking);
 }
 void text(float x,float y,const string& s,float h,V4 color=paper,int align=0,float tracking=0){
  if(align)x-=size(s,h,tracking)*(align==1?.5f:1.f);
  auto p=s.c_str();
  while(*p){
   auto k=nextChar(p);if(k>=glyph.size())continue;
   auto& g=glyph[k];if(!g.em)continue;
   float sc=h/g.em;
   V2 a(x+g.bx*sc,y+g.by*sc+h*(k<128?.356f:.361f));
   V2 b=a+sc*V2(g.w,g.h);
   V2 u=V2(g.x,g.y)/2048.f,t=u+V2(g.w,g.h)/2048.f;
   v.insert(v.end(),{{a,u,color},{{b.x,a.y},{t.x,u.y},color},{b,t,color},{a,u,color},{b,t,color},{{a.x,b.y},{u.x,t.y},color}});
   x+=sc*g.adv+tracking;
  }
 }
 void label(float x,float y,const string& s,float h,V4 c=paper,int align=0,float track=0){
  text(x+1.6f,y+1.75f,s,h,op(ink,.86*c.a),align,track);text(x,y,s,h,c,align,track);
 }
 void key(float x,float y,string code,string title,V4 color=paper){
  float w=glm::max(33.f,size(code,17,1)+18.f);
  rect(x,y-15,w,30,op(color,.14));rect(x,y+14,w,1,op(color,.66));text(x+w/2,y,code,17,color,1,1);text(x+w+13,y,title,18,color);
 }
 void bar(float x,float y,float w,float h,float ratio,V4 c,int count=1){
  rect(x,y,w,h,op(ink,.84));rect(x,y,w*sat(ratio),h,c);
  for(int j=1;j<count;j++)rect(x+j*w/count,y,2,h,op(ink,.83));
 }
 bool hover(float x,float y,float w,float h){return mouse.x>=x&&mouse.x<=x+w&&mouse.y>=y&&mouse.y<=y+h;}
 V2 project(V p,bool& seen,float edge=57){
  V4 q=cam.vp*V4(p,1);
  V2 v=V2(q.x*mid,-q.y*540)/glm::max(.001f,abs(q.w));
  float lim=glm::max(abs(v.x)/(mid-edge),abs(v.y)/(540-edge));
  seen=lim<1.f&&q.w>.01f;
  if(!seen){if(lim<.0001f)v={mid-edge,0};else v/=lim;}
  return V2(mid,540)+v;
 }
 void pointer(V2 p,V4 color){
  V2 n=normalize(p-V2(mid,540)),q=V2(-n.y,n.x);
  triangle(p+n*10.f,p-n*9.f-q*9.f,p-n*9.f+q*9.f,color);
  line(p-n*15.f-q*8.f,p-n*15.f+q*8.f,2,color);
 }
 void bars(float a){rect(0,0,W,a,V4(0,0,0,1));rect(0,1080-a,W,a,V4(0,0,0,1));}
}ui;
string ships[]={"KESTREL","NEEDLE","HARRIER","WRAITH","SCYTHE","GOLIATH"};
string missions[]={"BLUE HOUR","RED SHIFT","LAST LIGHT","SABLE LINE","AFTERBURN"};
string places[]={"地球低軌道","火星小惑星帯","木星軌道要塞","土星環状戦線","無限迎撃戦"};
string modes[]={"CADET","PILOT","ACE"};
string orders(Battle& g){
 if(g.phase==RETURN)return "旗艦から 1,800 m 以上離脱";
 if(g.phase==DUEL)return "中央のコアを破壊";
 if(g.front())return g.phase==SCRAMBLE?"敵巡洋艦を撃沈":g.phase==SPECIAL?"増援部隊を迎撃":"双塔の動力部を破壊";
 if(g.phase==BREACH)return g.zone()==2?"軌道環の動力部を破壊":g.zone()==1?"精錬要塞の炉を止めろ":"旗艦の防壁を解除";
 if(g.phase==SPECIAL)return g.zone()==0?"精鋭部隊を撃墜":g.zone()==1?"救難ビーコンを回収":"青い環を順番に通過";
 return g.zone()==1&&!g.map.mode?"母艦を守れ　重攻撃機を撃墜":"敵戦闘機を迎撃";
}

#include "instruments.inl"
void hud(Battle& g,int view,bool assist,bool hints){
 auto& u=ui;float m=u.mid,L=u.left+6,R=u.right-6,W=u.W;
 auto& a=g.me();bool seen;V2 center=u.project(a.p+a.forward()*1406.f,seen);
 u.grad(0,0,W,184,op(ink,.64),op(ink,0),false);
 u.grad(0,850,W,230,op(ink,0),op(ink,.76),false);
 if(g.collapseView()){
  u.bars(89);
  u.label(L+21,852,bossNames[g.zone()],42,paper,0,6);
  u.label(L+21,921,"連鎖崩壊を確認    /    離脱準備",20,sunset,0,2);
  u.label(R-19,921,"ENTER    スキップ",18,paper,2);
  return;
 }
 if(g.flight<0){
  float k=ease(-g.flight*.83f);u.bars(k*77.f);
  u.falloff(0,668,L+537,320,op(ink,.87f));
  u.falloff(u.W,804,-(u.W-R+339),260,op(ink,.57f));
  u.label(L+19,796,g.map.mode?"05    /    AFTERBURN":"0"+std::to_string(g.zone()+1)+"    /    "+missions[g.zone()],21,sunset,0,4);
  u.label(L+19,846,places[g.zone()],41,paper,0,4);
  u.rect(L+20,893,267,2,op(paper,.23));u.rect(L+20,893,267*sat(1+g.flight/4.6f),2,aqua);
  u.label(L+309,893,fmt("T  -  %.1f",-g.flight),19);
  u.label(R-19,930,"ENTER    発進をスキップ",18,dim,2);
  return;
 }
 if(!a.live()){u.label(m,484,"SIGNAL LOST",54,paper,1,8);u.label(m,555,fmt("予備機で再出撃    %.1f",a.respawn),26,sunset,1,2);return;}
 string counter;
 switch(g.phase){
  case SCRAMBLE:counter=g.front()?fmt("%d  /  4",4-g.pads):fmt("%02d  /  %02d",g.phaseKills,g.required);break;
  case SPECIAL:counter=g.front()?fmt("%d  /  6",6-g.pads):g.zone()==0?fmt("%d  /  3",3-g.pads):fmt("%d  /  5",g.gateIndex);break;
  case BREACH:counter=fmt("残り  %d",g.pads);break;
  case DUEL:counter="";break;
  case RETURN:counter=fmt("%.1f s",glm::max(0.f,26-g.phaseTime));break;
  default:break;
 }
 u.rect(L,51,4,60,sunset);
 u.label(L+20,59,g.map.mode?fmt("AFTERBURN    /    WAVE %02d",g.wave):fmt("0%d    /    %s",g.zone()+1,missions[g.zone()].c_str()),17,op(sunset,.97),0,3.1);
 u.label(L+19,95,orders(g),25,paper,0,1);
 u.label(L+36+u.size(orders(g),25,1),96,counter,24,sunset);
 if(g.zone()==1&&!g.map.mode&&g.phase==SCRAMBLE){
  u.label(L+20,136,"母艦",17);u.bar(L+76,132,181,7,g.friendly*.01f,aqua,10);
 }
 if(g.front()&&g.phase<RETURN){
  u.grad(0,114,L+398,91,op(ink,.74f),op(ink,0));
  u.label(L+20,138,"護衛",17,paper);
  u.label(L+340,137,fmt("+%.1f/s",(4-g.down)*1.085f),15,aqua);
  for(int i=0;i<4;i++){
   float x=L+76+i*66;
   V4 col=g.fleetHP[i]<28?danger:g.fleetHP[i]<55?sunset:aqua;
   u.bar(x,135,57,6,g.fleetHP[i]*.01f,col,4);
   if(g.fleetHP[i]<=0)u.line({x,138},{x+57,138},1.45f,op(danger,.7f));
   if(g.repairFx>0&&g.repaired==i)u.rect(x,144,57,2,op(aqua,sat(g.repairFx)));
  }
  bool charging=g.repairCD>0;
  u.label(L+20,173,charging?fmt("R   艦隊補修     %.1f s",g.repairCD):"R   艦隊補修    /    READY",17,charging?dim:aqua,0,1);
 }
 u.label(R,60,fmt("%08d",g.score),33,paper,2,2.4);
 u.label(R,102,fmt("KILLS   %02d    /    %02d:%02d",g.kills,int(g.time)/60,int(g.time)%60),18,dim,2,2);
 if(g.phase==DUEL&&g.pads>0){
  Ship& b=g.units[g.npcCount+6];
  u.label(m,59,string(bossNames[g.zone()])+"     /     コア",19,paper,1,1);
  u.bar(m-186,83,372,6,b.hp/b.maxHP,sunset,10);
 }
 if(g.wingOrder||g.wingTime>0){
  string orderNames[]={"自由行動","編隊飛行","集中攻撃","自機を援護"};
  float a0=g.wingOrder?1.f:sat(g.wingTime);
  u.grad(0,713,L+368,114,op(ink,.84f*a0),op(ink,0));
  u.rect(L,728,3,82,op(aqua,.85f*a0));
  u.label(L+17,737,fmt("FLIGHT   /   %s",orderNames[g.wingOrder].c_str()),17,op(aqua,a0),0,1.3);
  for(int i=0;i<2;i++){
   auto& b=g.units[i==0?2:4];float y=772.f+i*26.f;
   u.label(L+17,y,i?"ROOK":"KITE",15,op(paper,a0),0,1.41f);
   u.bar(L+87,y-2,84,4,b.live()?b.hp/b.maxHP:0.f,op(b.hp>b.maxHP*.3f?aqua:sunset,a0),6);
   string unit=b.live()?fmt("%04d m",int(length(a.p-b.p))):fmt("+ %.1f s",b.respawn);
   u.label(L+268,y,unit,15,op(b.live()?paper:sunset,a0),2,1);
  }
 }
 // Circular scope in the pilot's frame. Vertical position shows relative elevation.
 V2 radar(L+82,941);if(view!=1){for(int i=0;i<40;i++){float a=i*TW/40;u.triangle(radar,radar+radial(a)*84.f,radar+radial(a+TW/40)*84.f,op(ink,.53f));}u.arc(radar,79,0,TW,1.45,op(paper,.44),68);u.arc(radar,42,0,TW,1,op(paper,.22));}
 if(view!=1)for(int j=0;j<16;j++){V2 n=radial(j*TW/16);u.line(radar+n*75.f,radar+n*81.f,1.52f,op(paper,.5));}
 if(view!=1)for(float s:{-1.f,1.f})u.line(radar,radar+V2(s*52,-59),1,op(aqua,.48));
 if(view!=1)u.triangle(radar+V2(-5,5),radar+V2(0,-7),radar+V2(5,5),paper);
 int count=0;
 for(auto& b:g.units){
  if(!b.live()||b.id==0)continue;
  bool chosen=g.target==b.id&&!g.run()&&g.phase<RETURN;
  V rel=inverse(g.view)*(b.p-a.p);float d=length(rel);
  V4 c=!b.team?aqua:b.marked?sunset:danger;
  if(view!=1&&(d<2200||chosen||b.marked)){
   V2 q=V2(rel.x,rel.z-.24f*rel.y);
   float factor=glm::min(.048f,74.f/glm::max(1.f,length(q)));
   q=radar+q*factor;
   if(chosen)u.diamond(q,7,paper,1.45);
   float w=chosen||b.marked?5:3;
   u.rect(q.x-w*.5,q.y-w*.5,w,w,op(c,chosen?1:.85f));
  }
  if(g.wingOrder&&g.wingID(b.id)&&d<1660){
   V2 badge=u.project(b.p,seen,110);
   badge.y-=clamp(11200.f/std::max(d,1.f),26.f,129.f);
   if(seen&&badge.y>178&&badge.y<824&&length(badge-center)>148)
    u.label(badge.x,badge.y,b.id==2?"02   KITE":"03   ROOK",14,op(aqua,.87),1,1.85f);
  }
  if(!chosen&&!b.marked&&(d>1160||!b.team||count>=12))continue;
  V2 p=u.project(b.p,seen,94);
  if(!seen){if(chosen)u.pointer(p,c);continue;}
  if(!chosen){
   if(b.marked)u.diamond(p,14,op(sunset,.92),2);
   else if(length(p-center)>85){u.line(p+V2(-5,-18),p+V2(0,-14),2,c);u.line(p+V2(5,-18),p+V2(0,-14),2,c);count++;}
   continue;
  }
  float r=clamp(b.radius()*970.f/d+13,27.f,111.f);V4 hi=g.lock>.98f?sunset:paper;
  u.bracket(p+V2(1.3f,1.6f),r,11,op(ink,.65f));
  u.bracket(p,r,11,hi);
  if(g.lock>.02)u.arc(p,r+7,-PI*.5f,TW*g.lock-PI*.5f,3.95f,op(ink,.42));
  if(g.lock>.02)u.arc(p,r+7,-PI*.5f,TW*g.lock-PI*.5f,1.86f,op(hi,.78));
  u.bar(p.x-r,p.y-r-13,2*r,4,b.hp/b.maxHP,c);
  string title=b.model==CORE?(g.phase==DUEL?"CORE":g.cruiser()?g.sensorName(b.id):"RELAY"):ships[b.model];
  u.label(p.x,p.y-r-32,title,17,paper,1,1.5);
  u.label(p.x,p.y+r+25,fmt("%d m",int(d)),18,b.model==CORE&&d>1720?danger:hi,1);
  if(b.model!=CORE){
   V2 mark=u.project(g.lead(b,a.p,1790),seen);
   if(seen&&length(mark-p)>r+14){
    u.line(p+normalize(mark-p)*r,mark,1.15,op(hi,.63));u.arc(mark,7.1,0,TW,1.7f,hi,18);
   }
  }
 }
 if(g.run()||g.phase==RETURN){
  V dest=g.run()?g.hoops[g.gateIndex]:a.p+unit(a.p-g.boss)*2000.f;
  V2 p=u.project(dest,seen,103);
  if(!seen)u.pointer(p,aqua);
  else{u.diamond(p,22,aqua);u.label(p.x,p.y+52,g.run()?fmt("%d m",int(length(dest-a.p))):fmt("離脱   %d / 1800 m",int(length(g.boss-a.p))),18,paper,1);}
 }
 // Flight vector, heat arc and boost reserve.
 for(float s:{-1.f,1.f}){
  float theta=s>0?0.f:PI;
  u.arc(center,103,theta-.54f,theta+.54f,5.83,op(ink,.33));
  u.arc(center,103,theta-.54f,theta+.54f,2,op(paper,.33));
  float ratio=s>0?g.fuel:g.shield*.01f;
  u.arc(center,103,theta+.54f*s,theta+s*(.54f-1.08f*ratio),3.44f,s>0?op(paper,.8):aqua);
  for(int i=-2;i<=2;i++){V2 d=radial(theta+i*.25f);u.line(center+d*108.f,center+d*(i?112.f:118.f),1.37f,op(paper,.75));}
  u.line(center+V2(11*s,0),center+V2(24*s,0),2.1,paper);
 }
 u.rect(center.x-1.6,center.y-1.6,3.2,3.2,paper);
 u.line(center+V2(0,-19),center+V2(0,-12),2,paper);
 if(assist){
  bool routing=mag(g.detour)>.1f;
  u.label(center.x,center.y+83,routing?"迂回中":"TRACK",routing?17:14,routing?sunset:aqua,1,2.8);
 }
 if(g.hit>0)for(int i=0;i<4;i++){
  V2 n=radial(PI*.25f+i*PI*.5f);u.line(center+n*9.f,center+n*17.f,2.2,op(sunset,sat(g.hit*9.f)));
 }
 if(g.hurt>0)u.arc(center,215,g.damageDir-1.92f,g.damageDir-1.22f,6,op(danger,g.hurt*1.8f));
 if(g.warning>.02&&g.phase!=RETURN){
  u.label(m,332,(g.phase==BREACH||g.phase==DUEL)?"回避  /  Q":"作戦宙域に戻れ",23,danger,1,3);
 }
 if(g.blink>0&&g.noticeT<=0){
  u.label(m,center.y-153,fmt("+ %d     x%d",g.credits,glm::min(5,g.combo)),22,op(sunset,sat(g.blink*2)),1,1.2);
 }
 if(g.noticeT>0)u.label(m,208,g.notice,28,op(paper,sat(g.noticeT*2)),1,4);
 if(g.radioT>0){
  float w=u.size(g.radio,19)+59,x=m-w/2;
  u.rect(x,111,w,67,op(ink,.68));u.rect(x,111,3,67,aqua);
  u.text(x+23,128,g.call,14,aqua,0,2);
  u.text(x+23,155,g.radio,19,paper);
 }
 if(view!=1){
 float x=L+195;
 u.label(x,909,ships[g.map.craft],19,paper,0,2.57);u.label(x+226,909,fmt("RES   %02d",g.stock),16,dim,2,1.2);
 u.bar(x,938,226,8,g.shield*.01f,aqua,10);u.bar(x,953,226,10,a.hp/a.maxHP,a.hp<a.maxHP*.34f?danger:paper);
 u.label(x,993,fmt("%03d",int(g.speed)),32,paper);u.label(x+71,997,"M/S",16,dim,0,1.5);
 u.label(x+226,995,fmt("HP   %03d",int(ceilf(a.hp))),18,paper,2,1);
 string controls[]={"Q","E","RMB"};string items[]={"回避","パルス","追尾弾"};float cd[]={g.rollCD,g.pulseCD,g.rocketCD};
 for(int j=0;j<3;j++){
  V2 a(R-260+j*105,954);

  V4 c=cd[j]>0?dim:j==2&&g.lock>.98?sunset:paper;
  u.arc(a,34,0,TW,2,op(c,.34));
  u.arc(a,34,-PI*.5f,-PI*.5f+TW*(1.f-cd[j]/(j==0?(g.map.craft==1?1.65f:2.73f):j==1?(g.map.craft==2?8.5f:11.f):(g.map.craft==2?3.47f:2.71f))),2.65f,c);
  u.label(a.x,a.y,cd[j]>0?fmt("%.1f",cd[j]):controls[j],20,c,1);
  u.label(a.x,a.y+56,items[j],17,c,1);
 }
 }
 if(hints&&view!=1){
  if(g.cruiser())u.label(m,1008,"SPACE  追尾    /    射程  1,720 m    /    TAB  敵艦切替    /    R  補修",18,paper,1);
  else if(g.time<19)u.label(m,1008,"SPACE 長押し  追尾旋回     /     左クリック  連射     /     F1  操作一覧",18,paper,1);
  else if(g.run())u.label(m,1008,"SPACE 長押しで航路を追従    /    SHIFT  加速",18,aqua,1);
  else if(g.phase==BREACH||g.phase==DUEL)u.label(m,1008,"SPACE  距離を維持    /    射程  1,720 m    /    赤い予告線で Q",18,paper,1);
  else if(g.phase==RETURN)u.label(m,1008,"SPACE ＋ SHIFT   緊急離脱",20,sunset,1,1);
  else if(g.time<31||g.wingTime>0)u.label(m,1008,"僚機指示     1  編隊飛行     /     2  集中攻撃     /     3  自機を援護",18,aqua,1);
 }
}
