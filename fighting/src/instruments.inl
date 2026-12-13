// All instruments on the three physical displays share a single GPU pass.
// The right monitor renders the same model that is locked in world space.
void displayInstruments(Battle& g){
 auto& u=ui;Ship& a=g.me();
 if(!render.instruments.fb)render.instruments.make(1984,384,true,false,true);
 static Program lidar;
 if(!lidar.id){
  lidar.init(R"gl(#version 450 core
   layout(location=0)in vec3 p;layout(location=1)in vec3 n;
   layout(location=2)in vec3 c;
   uniform mat4 sizeVp,att;
   out vec3 normal,tint;
   void main(){gl_Position=sizeVp*vec4(p,1.);normal=mat3(att)*n;tint=c;}
  )gl",R"gl(#version 450 core
   in vec3 normal,tint;uniform vec3 lamp;out vec4 color;
   void main(){
    vec3 n=normalize(normal);
    if(n.z<0.)n=-n;
    float light=.33+.4*max(dot(n,normalize(vec3(-.43,.73,.62))),0.)+.27*pow(1.-abs(n.z),2.);
    float band=.89+.11*cos(gl_FragCoord.y*1.7);
    color=vec4(lamp*band*(.61+.56*tint)*light+.18*pow(abs(n.y),4.),1.);
   }
  )gl");
 }
 V4 signal=g.map.craft==1?V4(.23,1,.78,1):g.map.craft==2?V4(1,.701,.344,1):aqua;
 V4 muted(.399,.61,.676,1),line(.133,.275,.335,1),deep(.014,.04,.07,1);
 float heading=mod(360.f+degrees(atan2f(a.forward().x,-a.forward().z)),360.f);
 V2 center(183,206);
 u.grad(0,0,1984,384,V4(.036,.096,.138,1),deep,false);
 for(int i=0;i<1984;i+=32)u.rect(i,0,1,384,op(line,.33f));
 for(int i=0;i<384;i+=32)u.rect(0,i,1984,1,op(line,.33f));
 for(float x:{600.f,1384.f})u.rect(x-4,0,8,384,ink);
 // Port display / threat scope, hull and shield.
 u.text(29,34,"TACTICAL",26,signal,0,3.6f);
 u.text(328,34,"2.2 KM",23,muted,2,2);
 u.line({29,55},{328,55},2,line);
 for(int i=1;i<=3;i++)u.arc(center,48.f*i,0,TW,i==3?2.74f:1.5f,i==3?signal:line,72);
 for(int i=0;i<36;i++){V2 d=radial(i*TW/36);u.line(center+d*(i%3?135.f:127.f),center+d*144.f,2.3f,i%3?muted:signal);}
 for(float s:{-1.f,1.f}){
  u.line(center,center+V2(s*94,-107),2.13f,muted);
  u.line(center,center+V2(s*142,0),1.57f,line);
  u.line(center,center+V2(0,s*142),1.57f,line);
 }
 float az=g.time*2.31f;
 for(int k=0;k<16;k++)u.triangle(center,center+radial(az-k*.023f)*144.f,center+radial(az-(k+1)*.023f)*144.f,op(signal,(16-k)/100.f));
 for(auto& b:g.units){
  if(!b.id||!b.live())continue;
  bool chosen=b.id==g.target&&!g.run()&&g.phase<RETURN;
  V q=inverse(g.view)*(b.p-a.p);
  if(!chosen&&length(q)>2200)continue;
  V2 p=V2(q.x,q.z-.179f*q.y);
  p=center+p*glm::min(.083f,136.f/glm::max(1.f,length(p)));
  V4 color=chosen?paper:b.marked?sunset:b.team?danger:aqua;
  if(chosen)u.diamond(p,16,sunset,3);
  if(g.wingID(b.id))u.diamond(p,9,signal,2.42f);
  if(b.team)u.triangle(p+V2(-5,4),p+V2(0,-6),p+V2(5,4),color);
  else u.rect(p.x-3,p.y-3,6,6,color);
 }
 u.triangle(center+V2(-8,7),center+V2(0,-9),center+V2(8,7),paper);
 u.rect(352,27,2,333,line);
 u.text(376,38,ships[a.model],29,paper,0,1.7f);
 u.text(378,87,fmt("RES   %02d",g.stock),26,muted,0,2);
 u.text(378,149,"SHD",25,signal,0,2);
 u.text(567,149,fmt("%03.0f",g.shield),43,paper,2);
 u.bar(380,187,187,13,g.shield*.01f,aqua,10);
 u.text(378,249,"HULL",23,signal,0,2);
 u.text(567,249,fmt("%03d",int(ceilf(a.hp))),40,paper,2);
 u.bar(380,287,187,13,a.hp/a.maxHP,a.hp<a.maxHP*.34f?danger:paper,10);
 u.text(377,340,a.hp<a.maxHP*.34f?"DAMAGE":"LINK  OK",26,a.hp<a.maxHP*.34f?danger:muted,0,2.5);
 // Centre / pitch ladder, bank, course, thrust and fuel.
 V2 origin(992,198);
 u.text(643,47,"VELOCITY",24,signal,0,2);
 u.text(642,120,fmt("%03d",int(g.speed)),73,paper,0,3);
 u.text(674,180,"M / S",24,muted,0,3);
 u.bar(646,215,155,12,g.speed/g.maxSpeed(),signal,12);
 u.text(646,296,g.boost>.3f?"BOOST":g.speed<61?"BRAKE":"DRIVE",27,g.boost>.3f?sunset:signal,0,3);
 for(int k=0;k<12;k++)u.rect(645+k*14,327,9,5,k/12.f<g.boost?sunset:line);
 u.text(1197,47,"BEARING",24,signal,0,2);
 u.text(1193,120,fmt("%03d",int(heading)),68,paper,0,3);
 u.text(1197,180,"DEG",23,muted,0,3);
 u.bar(1194,215,150,12,g.fuel,sunset,10);
 u.text(1194,296,fmt("FUEL %03d",int(g.fuel*100)),26,signal,0,1);
 u.text(1194,333,g.fuel<.10?"RECHARGE":"NOMINAL",20,g.fuel<.10?sunset:muted,0,2);
 u.arc(origin,160,0,TW,3,line,72);
 u.arc(origin,141,0,TW,2,signal,72);
 for(int k=0;k<36;k++){
  V2 d=radial(k*TW/36);
  u.line(origin+d*144.f,origin+d*(k%3?151.f:158.f),k%3?1.5f:3.f,k%3?muted:signal);
 }
 float bank=atan2f((g.view*X).y,(g.view*Y).y);
 V2 x=radial(bank),y=radial(bank+PI*.5f);
 float pitch=degrees(asinf(clamp(a.forward().y,-1.f,1.f)));
 for(int k=-9;k<=9;k++){
  float h=(pitch-k*10)*3.45f;if(abs(h)>95.f)continue;
  V2 c=origin+y*h;
  for(float sign:{-1.f,1.f}){
   float w=k==0?91.f:k%2?42.f:64.f;
   V2 b=c+x*w*sign;
   V4 color=k==0?paper:muted;
   u.line(c+x*sign*21.f,b,2.67,color);u.line(b,b+y*(k<0?-6.f:6.f),2,color);
  }
 }
 for(float s:{-1.f,1.f}){
  u.line(origin+V2(s*29,0),origin+V2(s*99,0),4.1,sunset);
  u.line(origin+V2(s*29,0),origin+V2(s*29,14),4.1,sunset);
 }
 u.diamond(origin,8,sunset,3);
 V2 b=origin-y*128.f;u.triangle(b-x*9.f,b+x*9.f,b-y*13.f,signal);
 u.text(992,304,fmt("%+03d",int(pitch)),26,aqua,1,1.9);
 // Starboard / object identification and three ability clocks.
 bool lock=g.live(g.target)&&!g.run()&&g.phase<RETURN;
 Ship& object=lock?g.units[g.target]:g.me();
 int model=object.model;
 bool system=model==CORE;
 if(system)model=g.sensorModel(g.target);
 V4 accent=lock?sunset:signal;
 u.text(1415,32,lock?"CONTACT":"IDENT",23,accent,0,3);
 u.text(1956,35,system?g.sensorName(g.target):ships[model],30,paper,2,3);
 u.rect(1416,59,540,2,line);
 u.bracket({1541,157},90,16,muted);
 if(lock){
  u.text(1674,107,fmt("%04d  M",int(length(object.p-a.p))),38,paper,0,2);
  u.text(1672,165,g.lock>.99?"LOCK":"SCAN",25,accent,0,2);
  u.bar(1770,157,168,11,g.lock,accent,7);
  u.text(1672,210,"HP",24,muted,0,2);
  u.bar(1770,203,168,11,object.hp/object.maxHP,danger,7);
 }else{
  u.text(1667,115,"ORBITAL",29,paper,0,3);
  u.text(1667,155,"DEFENSE",29,paper,0,3);
  u.text(1667,206,fmt("FLT   0%d",g.zone()+1),26,signal,0,3);
 }
 u.rect(1416,252,536,2,line);
 float cds[]={g.rollCD,g.pulseCD,g.rocketCD};
 float periods[]={g.map.craft==1?1.65f:2.73f,g.map.craft==2?8.5f:11.f,g.map.craft==2?3.47f:2.71f};
 const char* keys[]={"Q","E","RMB"};
 for(int i=0;i<3;i++){
  V2 p(1487+192*i,310);
  V4 tint=cds[i]>0?muted:i==2&&g.lock>=.99f?sunset:signal;
  u.arc(p,47,0,TW,4,line,36);u.arc(p,47,-.5f*PI,PI*1.5f-TW*sat(cds[i]/periods[i]),4,tint,36);
  u.text(p.x,p.y,cds[i]>0?fmt("%.1f",cds[i]):keys[i],i==2?27:32,paper,1,1.3);
 }
 u.end(true);
 glViewport(1448,384-157-91,183,183);
 glEnable(GL_DEPTH_TEST);glDepthMask(GL_TRUE);glClear(GL_DEPTH_BUFFER_BIT);
 lidar.use();auto& hull=models[model][1];float size=std::max(1.f,hull.bound*.98f);
 M angle=rot(.597f,X)*rot(.54f+g.time*.48f,Y);
 lidar.set("att",angle);lidar.set("sizeVp",ortho(-size,size,-size,size,-size*2.f,size*2.f)*angle);
 lidar.set("lamp",V(accent));
 glBindVertexArray(hull.vao);glDrawArrays(GL_TRIANGLES,0,hull.count);
 glDisable(GL_DEPTH_TEST);screen();
}
