#pragma once
#include "mesh.h"
#include "shaders.h"
#include "optics.h"
#include "fields.h"
#include "timings.h"
struct FVertex{V p;V2 st;V4 c;V type;};
struct Effects{
 vector<FVertex> v;
 GLuint vao=0,buf=0;
 void quad(V a,V b,V c,V d,V4 color,V data){
  v.insert(v.end(),{{a,{-1,-1},color,data},{b,{1,-1},color,data},{c,{1,1},color,data},{a,{-1,-1},color,data},{c,{1,1},color,data},{d,{-1,1},color,data}});
 }
 void sprite(V p,float r,V c,int type=0,float u=0,float seed=0,float alpha=1,float ratio=1){
  V x=cam.right*r,y=cam.up*r*ratio;
  quad(p-x-y,p+x-y,p+x+y,p-x+y,V4(c,alpha),V(type,u,seed));
 }
 void line(V a,V b,float w,V col,int type=1,float u=0,float seed=0){
  V y=unit(cross(b-a,cam.eye-a),cam.up)*w;
  quad(a-y,b-y,b+y,a+y,V4(col,1),V(type,u,seed));
 }
 // The ends of consecutive quads share both corners and brightness. Unlike
 // individual sprites these strips remain continuous when viewed side-on.
 void ribbon(V a,V b,V tangentA,V tangentB,float ra,float rb,V ca,V cb){
  V aa=unit(cross(tangentA,cam.eye-a),cam.up)*ra;
  V bb=unit(cross(tangentB,cam.eye-b),cam.up)*rb;
  if(dot(aa,bb)<0)bb=-bb;
  V data(9,0,0);V4 c(ca,1),d(cb,1);
  v.insert(v.end(),{{a-aa,{-1,-1},c,data},{b-bb,{1,-1},d,data},{b+bb,{1,1},d,data},
                    {a-aa,{-1,-1},c,data},{b+bb,{1,1},d,data},{a+aa,{-1,1},c,data}});
 }
 void draw(){
  if(v.empty())return;
  if(!vao){
   glGenVertexArrays(1,&vao);glBindVertexArray(vao);glGenBuffers(1,&buf);glBindBuffer(GL_ARRAY_BUFFER,buf);
   attrib(0,3,sizeof(FVertex),0);attrib(1,2,sizeof(FVertex),12);attrib(2,4,sizeof(FVertex),20);attrib(3,3,sizeof(FVertex),36);
  }
  glBindVertexArray(vao);glBindBuffer(GL_ARRAY_BUFFER,buf);
  glBufferData(GL_ARRAY_BUFFER,sizeof(FVertex)*v.size(),v.data(),GL_STREAM_DRAW);glDrawArrays(GL_TRIANGLES,0,(int)v.size());v.clear();
 }
};
struct MultiTarget{
 GLuint fbo=0,color=0,depth=0;
 void resize(int w,int h,int samples){
  if(fbo){glDeleteFramebuffers(1,&fbo);glDeleteRenderbuffers(1,&color);glDeleteRenderbuffers(1,&depth);fbo=0;}
  if(!samples)return;
  glGenFramebuffers(1,&fbo);glBindFramebuffer(GL_FRAMEBUFFER,fbo);
  auto make=[&](GLuint& id,GLenum format,GLenum attachment){
   glGenRenderbuffers(1,&id);glBindRenderbuffer(GL_RENDERBUFFER,id);
   glRenderbufferStorageMultisample(GL_RENDERBUFFER,samples,format,w,h);
   glFramebufferRenderbuffer(GL_FRAMEBUFFER,attachment,GL_RENDERBUFFER,id);
  };
  make(color,GL_R11F_G11F_B10F,GL_COLOR_ATTACHMENT0);make(depth,GL_DEPTH_COMPONENT32F,GL_DEPTH_ATTACHMENT);
  if(glCheckFramebufferStatus(GL_FRAMEBUFFER)!=GL_FRAMEBUFFER_COMPLETE)fail("MSAA surface unavailable");
 }
 void resolve(Target& out){
  if(!fbo)return;
  glBindFramebuffer(GL_READ_FRAMEBUFFER,fbo);glBindFramebuffer(GL_DRAW_FRAMEBUFFER,out.fb);
  glBlitFramebuffer(0,0,out.w,out.h,0,0,out.w,out.h,GL_COLOR_BUFFER_BIT|GL_DEPTH_BUFFER_BIT,GL_NEAREST);
 }
};
struct Renderer{
 MultiTarget ms;
 Program sky,hull,post,glow,fx,shadow,optics,bokeh,prepass;
 // The deck has dozens of layers of overlapping geometry at 4K.
 // Use the same vertex shader for both passes to keep depth invariant.
 int zOrder=1;
 Target lens,defocus,instruments;
 float slip=0,shock=0,transient=1;
 float exposure=1,aperture=0,focalPlane=0;
 bool dock=false;
 Target reflection,main,blur[5],nearSh,farSh;
 Effects alpha,add;
 GLuint empty=0,planet[4],ring,moon,stars,night,cloud,field,plates,stencils;
 V sun,world,satell,tint,key,fill;
 V4 lamps[8],flare[8],avionics=V4(0);
 int nl=0,sector=-1,q=2,w=0,h=0;float clock=0,fade=1,impact=0,boost=0,cinema=0;
 V focus=O;float detail=1;
 void init(void (*progress)(float)=nullptr){
  glGenVertexArrays(1,&empty);
  deflectors.init();optics.init(fullVS,opticsFS);bokeh.init(fullVS,bokehFS);
  sky.init(fullVS,skyFS);hull.init(hullVS,hullFS);glow.init(fullVS,glowFS);post.init(fullVS,postFS);fx.init(fxVS,fxFS);shadow.init(shadowVS,shadowFS);prepass.init(hullVS,shadowFS);
  if(progress)progress(.13f);
  plates=texture("plates.png");stencils=texture("stencils.png");field=texture("field.png");
  if(progress)progress(.22f);
  stars=texture("8k_stars_milky_way.jpg",3);moon=texture("8k_moon.jpg",1);
  if(progress)progress(.41f);
  night=texture("8k_earth_nightmap.jpg",3);cloud=texture("8k_earth_clouds.jpg",1);
  if(progress)progress(.62f);
  planet[0]=texture("8k_earth_daymap.jpg",3);planet[1]=texture("8k_mars.jpg",3);planet[2]=texture("8k_jupiter.jpg",3);
  planet[3]=texture("8k_saturn.jpg",3);ring=texture("8k_saturn_ring_alpha.png",4);
  if(progress)progress(.87f);
  Yard yard;yard.init();note("Meshes ready");
 }
 void setup(int location,float time,int quality){
  slip=shock=0;exposure=1;aperture=0;focalPlane=0;
  dock=false;sector=location;q=quality;clock=time;nl=0;
  int W=glm::min(width,q==0?1600:q==1?1920:q==2?2560:4096),H=glm::max(1,int(W/aspect+.5f));
  if(W!=w||H!=h||detail!=q+1.f){
   w=W;h=H;detail=q+1.f;
   lens.make(glm::max(w/5,1),glm::max(h/5,1));
   reflection.make(w/2,h/2,true);main.make(w,h,true);glBindTexture(GL_TEXTURE_2D,main.depth);glTexParameteri(GL_TEXTURE_2D,GL_TEXTURE_COMPARE_MODE,GL_NONE);
#if defined(__EMSCRIPTEN__)
   // Multisampled floating-point renderbuffers are optional in WebGL 2.
   // Render directly into the main texture on the web build.
   ms.resize(w,h,0);
#else
   ms.resize(w,h,q>=2?4:0);
#endif
   for(int i=0;i<5;i++)blur[i].make(glm::max(1,w>>(i+1)),glm::max(1,h>>(i+1)));
   int r=q==0?1024:q==1?1536:q==2?2048:3072;
   nearSh.make(r,r,true,true);farSh.make(r,r,true,true);screen();
  }
  if(location==0){
   sun=unit(V(-.61,.48,-.66));world=unit(V(-.22,-1,-.323))*1.054f;satell=unit(V(.61,.33,-1))*8.9f;
   tint=V(.64,.25,.137);key=V(2.51,2.05,1.57);fill=V(.134,.233,.394);
  }else if(location==1){
   sun=unit(V(.79,.36,-.6));world=unit(V(-.92,-.71,-.7))*1.33f;satell=unit(V(.91,.56,-1))*5.9f;
   tint=V(1.04,.24,.048);key=V(2.82,1.72,.94);fill=V(.41,.176,.107);
  }else if(location==2){
   sun=unit(V(-.81,.21,-.46));world=unit(V(.97,.45,-1.21))*1.42f;satell=unit(V(-.4,-1,-.46))*1.15f;
   tint=V(.42,.21,.84);key=V(2.86,2.31,1.67);fill=V(.165,.21,.43);
  }else{
   sun=unit(V(.781,.338,.445));world=unit(V(-.498,.26,-1.92))*2.749f;satell=unit(V(.86,-.56,-1))*6.56f;
   tint=V(.29,.81,.754);key=V(2.471,2.136,1.604);fill=V(.142,.287,.391);
  }
 }
 void light(V pos,V color,float r){if(nl>=8)return;lamps[nl]=V4(pos,1.f/r);flare[nl++]=V4(color,1);}
 void ship(int model,M m,float distance,float size=1,float throttle=1,float burn=0,float flash=0,bool hero=false,int finish=0){
  bool big=model>=ARK,enemy=(model>=FIEND&&model<=TITAN)||model==REAVER||model==ECLIPSE||model==CROWN||model==BASTION||model==ORACLE||model==REGENT;
  float d=distance/size;
  int lod=hero?0:d<(big?1080:105)*(q==0?.6:1.)?0:d<(big?3700:430)?1:2;
  float livery=hero?(finish>0?.375f+finish*.125f:0.f):float((int(size*157.41f)+model)%4)*.125f;
  models[model][lod].add(m,burn,10.f+(model==REGENT?14:model)+livery,1,flash);
  if(model==FIEND&&lod==0){
   models[PUPIL][0].add(m*tr({0,0,-1.78})*rot(-1.21f*clock,Z),burn,.088f,1,flash);
   models[PUPIL][0].add(m*tr({0,0,1.57})*rot(.82f*clock+.588f,Z)*rot(PI,X),burn,.088f,1,flash);
  }
  if(model==ARK&&lod<2){
   models[UPLINK][0].add(m*tr({-69,156,66})*rot(clock*.434f,Y),burn,.027f,1,flash);
  }
  if(model==TRIDENT&&lod<2)models[UPLINK][0].add(m*tr({0,118,111})*rot(clock*.38f+2.15f,Y)*sc(.81f),burn,.027f,1,flash);
  if(model==TENDER&&lod<2)models[UPLINK][0].add(m*tr({0,119,-163})*rot(clock*.253f,Y)*sc(.72f),burn,.027f,1,flash);
  if(big&&lod<2&&q>0){
   auto signal=[&](V loc,float rate,float shift,bool warm){
    float pulse=fract(clock*rate+shift);
    float strength=expf(-sq((pulse-.27f)*22.f))+expf(-sq((pulse-.412f)*32.f))*.57f;
    if(strength<.03f)return;
    V src=V(m*V4(loc,1));
    V col=warm?V(4.8,.159,.044):V(.052,2.4,2.56);
    add.sprite(src,size*18.7f,col*strength);
    add.sprite(src,size*61.f,col*.7f*strength,6,0,0,1,.05f);
   };
   if(model==ARK){signal({-74,181,50},.512,.3,true);signal({41,66,-96},.68,.64,false);}
   if(model==TRIDENT)signal({0,148,-31},.39,.416,false);
   if(model==REAVER)signal({0,202,117},.54,.193,true);
   if(model==CROWN)signal({0,167,357},.61,.8,true);
  }
  if(model==REGENT){
   models[GIMBAL][0].add(m*rot(clock*.26f,Z)*rot(1.3f+clock*.56f,X),0,.014f);
   models[GIMBAL][0].add(m*rot(-clock*.71f,Z)*rot(.74f,Y)*rot(1.16f,X)*sc(.78f),0,.016f);
  }
  if(model==ORACLE){
   for(int k=0;k<12;k++){
    float u=clock*.31f+k*TW/12;
    float open=(.5f+.5f*sinf(clock*1.68f))*.32f;
    models[IRIS][0].add(m*rot(u,Z)*tr({0,open*40,-58})*rot(-open,X),0,.0063);
   }
  }
  if(throttle<=0)return;
  V z=unit(V(m[2]),Z);
  for(auto e:nozzles[model]){
   V p=V(m*V4(e.pos,1));
   float f=sat(dot(unit(cam.eye-p),z)*1.25f+.1f),r=e.r*size;
   V c=enemy?V(1,.096,.018):V(.046,.396,1);
   float k=throttle*(.94f+.067f*sinf(clock*67+p.x*.8f));
   float fac=glm::max(1.f,distance*.0028f/r);
   add.sprite(p+z*r*.44f,3.39f*r*fac,c*(.49f+.57f*k)*f/sqrtf(fac));
   if(lod==0)add.sprite(p+z*r*.43f,r*6.2f,c*f*.56f,6,0,0,1,.091f);
   add.line(p,p+z*r*(1.16f+k*3.71f),r*1.48f,c*(1.4f+.68f*k),2,clock*2,e.pos.x);
   if(hero&&f>.08f)light(p+z*r*.83f,c*1.82f,3.65f*r);
  }
 }
 void batch(){for(auto& piece:wrecks)piece.draw();for(auto& a:models)for(auto& m:a)m.draw();}
 void deckDepth(const M& vp,bool clip=false){
  prepass.use();prepass.set("vp",vp);
#if defined(__EMSCRIPTEN__)
  prepass.set("clipEnabled",clip?1:0);
#endif
  glColorMask(GL_FALSE,GL_FALSE,GL_FALSE,GL_FALSE);
  batch();
  glColorMask(GL_TRUE,GL_TRUE,GL_TRUE,GL_TRUE);
  glDepthFunc(GL_LEQUAL);hull.use();
 }
 M shadows(Target &tar,V p,float r){
  tar.bind();glClear(GL_DEPTH_BUFFER_BIT);
  M m=ortho(-r,r,-r,r,.1f,r*5.f)*lookAt(p+sun*r*2.5f,p,Y);
  shadow.set("vp",m);
  for(auto& a:models)for(auto& b:a)b.cast(m,r);
  for(auto& b:wrecks)b.cast(m,r);
  return m;
 }
 void draw(){
  timings.stage(0);
  for(auto& a:models)for(auto& m:a)m.commit();for(auto& piece:wrecks)piece.commit();
  glDisable(GL_BLEND);glEnable(GL_DEPTH_TEST);glDepthMask(GL_TRUE);glEnable(GL_POLYGON_OFFSET_FILL);glPolygonOffset(1.8,2);
  timings.stage(1);
  shadow.use();
  M a=shadows(nearSh,focus,41),b=shadows(farSh,cam.eye+cam.forward*511.f,1360);
  timings.stage(2);
  glDisable(GL_POLYGON_OFFSET_FILL);
  main.bind();if(ms.fbo)glBindFramebuffer(GL_FRAMEBUFFER,ms.fbo);glClear(GL_DEPTH_BUFFER_BIT);
  hull.use();
  hull.set("vp",cam.vp);hull.set("shadow1",a);hull.set("shadow2",b);hull.tex("depth1",2,nearSh.depth);hull.tex("depth2",3,farSh.depth);
  hull.tex("plates",0,plates);hull.tex("field",1,field);hull.set("tint",tint);
  hull.set("eye",cam.eye);hull.set("sun",sun);hull.set("keyCol",key);hull.set("fillCol",fill);hull.set("t",clock);
  hull.set("avionics",avionics);hull.set("lightCount",nl);glUniform4fv(hull.at("lamps"),nl,value_ptr(lamps[0]));glUniform4fv(hull.at("flare"),nl,value_ptr(flare[0]));
  volume.bind(hull);hull.tex("paintMask",7,stencils);hull.tex("lcd",11,instruments.color?instruments.color:plates);hull.tex("terrain",8,planet[sector]);hull.tex("spaceMap",9,stars);hull.set("sphere",world);
  hull.set("zone",sector);hull.set("resolution",V2(w,h));hull.tex("reflection",6,plates);
  if(dock){
   reflection.bind();glClearColor(.002,.005,.009,1);glClear(GL_COLOR_BUFFER_BIT|GL_DEPTH_BUFFER_BIT);
   if(zOrder>=3&&cam.up.y>.985f&&abs(cam.forward.y)<.075f){glEnable(GL_SCISSOR_TEST);glScissor(0,0,reflection.w,int(reflection.h*.69f));}
   M mirror=cam.vp*tr({0,-11,0})*sc(V(1,-1,1));
   hull.set("vp",mirror);hull.set("hangar",2);hull.set("eye",V(cam.eye.x,-11-cam.eye.y,cam.eye.z));
#if defined(__EMSCRIPTEN__)
   hull.set("clipEnabled",1);
#else
   glEnable(GL_CLIP_DISTANCE0);
#endif
   if(zOrder==2||zOrder==4)deckDepth(mirror,true);
   batch();
#if defined(__EMSCRIPTEN__)
   hull.set("clipEnabled",0);prepass.set("clipEnabled",0);
#else
   glDisable(GL_CLIP_DISTANCE0);
#endif
   glDisable(GL_SCISSOR_TEST);glDepthFunc(GL_LESS);
   main.bind();if(ms.fbo)glBindFramebuffer(GL_FRAMEBUFFER,ms.fbo);
   hull.set("vp",cam.vp);hull.set("eye",cam.eye);hull.tex("reflection",6,reflection.color);
  }
  hull.set("hangar",dock?1:0);
  if(dock&&zOrder>0)deckDepth(cam.vp);
  batch();glDepthFunc(GL_LESS);
  for(auto& a:models)for(auto& m:a)m.items.clear();for(auto& piece:wrecks)piece.items.clear();
  timings.stage(3);
  glDepthMask(GL_FALSE);glDepthFunc(GL_LEQUAL);
  sky.use();glBindVertexArray(empty);
  sky.set("back",inverse(cam.proj*M(mat3(cam.view))));
  sky.set("sun",sun);sky.set("planet",world);sky.set("moon",satell);sky.set("t",clock);sky.set("sector",sector);sky.tex("belt",6,ring);sky.set("slip",slip);sky.set("tint",tint);
  sky.tex("stars",0,stars);sky.tex("base",1,planet[sector]);sky.tex("cloud",2,cloud);sky.tex("night",3,night);sky.tex("luna",4,moon);sky.tex("field",5,field);
  tri();
  glDepthFunc(GL_LESS);glDepthMask(GL_TRUE);
  timings.stage(4);
  fx.use();fx.set("pulseLevel",transient);fx.tex("field",0,field);fx.set("vp",cam.vp);
  glEnable(GL_BLEND);glDepthMask(GL_FALSE);
  glBlendFunc(GL_SRC_ALPHA,GL_ONE_MINUS_SRC_ALPHA);alpha.draw();
  glBlendFunc(GL_ONE,GL_ONE);add.draw();deflectors.draw();
  glDepthMask(GL_TRUE);glDisable(GL_BLEND);glDisable(GL_DEPTH_TEST);
  timings.stage(5);
  ms.resolve(main);glBindVertexArray(empty);
  timings.stage(6);
  V4 lamp=cam.vp*V4(sun,0.f);
  bool visible=q>0&&lamp.w>.001f&&std::max(abs(lamp.x),abs(lamp.y))<lamp.w;
  if(visible){
   lens.bind();optics.use();
   optics.set("solar",V2(lamp)*(.5f/lamp.w)+.5f);optics.set("aspect",aspect);optics.tex("zbuf",0,main.depth);
   tri();
  }
  GLuint image=main.color;
  if(aperture>.01f){
   if(defocus.w!=w||defocus.h!=h)defocus.make(w,h);
   defocus.bind();bokeh.use();bokeh.set("clip",cam.nearP);
   bokeh.tex("src",0,main.color);bokeh.tex("zbuf",1,main.depth);
   bokeh.set("pixel",1.f/V2(w,h));bokeh.set("aperture",aperture*h/1080);bokeh.set("focus",focalPlane);tri();
   image=defocus.color;
  }
  glow.use();
  for(int i=0;i<5;i++){
   blur[i].bind();glow.tex("src",0,i?blur[i-1].color:image);
   glow.set("stepUV",.63f/V2(blur[i].w,blur[i].h));glow.set("threshold",i?0.f:1.f);tri();
  }
  timings.stage(7);
  screen();post.use();post.set("clock",clock);post.set("impact",impact*sqrtf(transient));post.set("fade",fade);post.set("film",cinema);post.set("zoom",boost);post.set("pixel",1.f/V2(w,h));post.set("quality",float(q));post.tex("src",0,image);post.set("exposure",exposure);post.set("shock",shock*transient);post.set("radiance",visible?1.f:0.f);post.tex("scattering",7,lens.color);post.tex("zbuf",6,main.depth);post.set("clip",cam.nearP);
  for(int i=0;i<5;i++)post.tex(fmt("b%d",i),i+1,blur[i].color);
  tri();timings.stage(8);timings.stage(9);
 }
}render;
