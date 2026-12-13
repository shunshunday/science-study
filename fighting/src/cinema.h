#pragma once
// Fixed-frame capture. The film is rendered through the same shaders as play.
struct Film{
 Battle game;
 float cuts[18]={0,2.36,4.78,7.17,9.31,12.13,14.45,19.24,21.76,24.03,26.57,28.94,31.27,33.64,36.13,38.49,40.84,43.19};
 int index=-1;
 float t=0,elapsed=0,a=0,span=0;
 bool onBoard=false,liveHUD=false,inspect=false;
 float tight=5000;int touched=0,obstacle=-1;
 void cut(int k){
  index=k;
  bool play=k==2||k==3||k==6||k==8||k==11||k==13;
  int sector=k==16?3:k==7||k==8||k==9?1:k>=10&&k<=15?2:0;
  int craft=sector==1?1:sector==2?2:0;
  if(k!=3){
   game.init({sector,craft,1,0,k==4||k==11?204:132,k==2},true,35812+k*314);
   game.flight=k==2?-4.6f:0;
   game.isDemo=!play;game.cinematic=true;
   if(k==2){game.me().p=game.launchP;audio.play(LAUNCH,.67,.8);}
   if(k==6||k==8||k==11){
    game.time=20.f;game.invinc=14;game.speed=207;game.me().vel=F*201.f;
   }
   if(k==13){
    game.phase=BREACH;game.nextPhase();game.time=42;game.invinc=12;game.me().p=game.boss+V(-210,205,1229);
    game.view=game.me().q=face(game.boss-game.me().p);
   }
   if(k==14){
    game.phase=RETURN;game.phaseTime=0;game.explode(game.boss,349,O,true);
   }
  }
  if(k==0){audio.play(THUNDER,.54,.62);audio.engine(.37f,.21f);}
  if(k==1)audio.play(PASS1,.37,.73);
  if(k==4){audio.play(BOOST,.74,.83);audio.play(THUNDER,.63,1.21);}
  if(k==5)audio.play(PASS2,.38,1.03);
  if(k==7){audio.play(PASS1,.48,.98);audio.play(HIT,.22,.72);}
  if(k==9){audio.play(BURST,.47,.78);audio.play(PASS2,.52,1.42);}
  if(k==10)audio.play(THUNDER,.53,.82);
  if(k==12)audio.play(PULSE,.65,.81);
  if(k==14){audio.play(HEAVY,.87,.75);audio.play(THUNDER,.58,1.21);}
  if(k==15){game.phase=RETURN;game.phaseTime=2.4;audio.play(BOOST,.41,.81);audio.play(PASS1,.42,.61);}
  if(k==16){audio.play(THUNDER,.49,.88);audio.play(PASS2,.29,1.17);}
  if(k==17){audio.play(PULSE,.28,1.12);audio.engine(0,0);}
 }
 void drift(V from,V to,V lookA,V lookB,float tiltA,float tiltB,float fov,float fovB){
  float u=.69f*a+.31f*ease(a);
  cam.set(mix(from,to,u),mix(lookA,lookB,u),unit(Y+X*mix(tiltA,tiltB,u)),mix(fov,fovB,u));
 }
 void squad(int m,V p,float yaw,float pitch,float bank,float thrust,float size=1,int num=0){
  Q q=angleAxis(yaw,Y)*angleAxis(pitch,X)*angleAxis(bank,Z);
  for(int i=0;i<=num;i++){
   int row=(i+1)/2;
   V pos=p+q*V((i%2?-1:1)*row*23,3.f*row,28.f*row)*size;
   if(inspect){auto sample=game.probeAt(pos,119);if(sample.space<tight){tight=sample.space;obstacle=sample.category;}if(sample.space<size*5.6f)touched++;}
   render.ship(m,pose(pos,q,size),length(cam.eye-pos),size,thrust,0,0,i==0);
  }
  render.focus=p;
 }
 void advance(int frame){
  t=frame/60.f;int k=0;while(k<17&&t>=cuts[k+1])k++;
  elapsed=t-cuts[k];span=(k==17?48:cuts[k+1])-cuts[k];a=elapsed/span;
  if(index!=k)cut(k);
  if(k==17)return;
  Pilot input;
  if(k==6||k==8||k==11||k==13){
   input.chase=true;input.fire=elapsed>.21f;input.secondary=elapsed>.76f;
   if(k==11){input.roll=elapsed<.53f?.71f:0;input.boost=a<.37f;}
   if(k==6){input.evade=elapsed>2.81&&elapsed<2.84;input.strafe=elapsed<1.12?-.51f:0;}
  }
  if(k==4&&elapsed>.58&&elapsed<.6)audio.play(PASS1,.47,1.43);
  if(k==5&&elapsed>.74&&elapsed<.76)audio.play(BOOM,.45,1.08);
  if(k==14&&elapsed>.78&&elapsed<.8)audio.play(BOOM,.68,.81);
  if(k==12&&a<.007)game.explode(game.bossPoint({251,134,-126}),78,O,true);
  if(k==15&&a<.004)game.explode(game.boss,397,O,true);
  for(int i=0;i<2;i++){
   float scale=k==0?.24f:k==1?.36f:k==4?.85f:k==5?.62f:k==9?.61f:k==15?.34f:1.f;
   game.step(scale/120.f,input);
  }
 }
 void draw(){
  int k=index;auto& g=game;auto& r=render;V b=g.boss,p=g.me().p;float u=a;
  liveHUD=k==6||k==8||k==11;onBoard=k==8;
  if(k==17){
   screen();glClearColor(.003,.009,.019,1);glClear(GL_COLOR_BUFFER_BIT);
   float fade=ease(a*23)*ease((1-a)*4.1f),mid=ui.mid;
   ui.emblem(mid,370-10*u,53+7*u,op(sunset,fade));
   ui.text(mid,541,"PERIHELION",109+4*u,op(paper,fade),1,17+7*u);
   ui.text(mid,673,"近   日   点",27,op(dim,fade),1,6+u*4);
   ui.end();return;
  }
  r.setup(g.zone(),g.time,3);r.cinema=1;r.impact=0;r.boost=0;r.fade=1;
  if(k==0){
   drift({511,288,2475},{261,209,2237},{-323,233,672},{-219,152,675},-.02,.16,42,50);
   r.fade=ease(t*1.72f);
  }
  if(k==1){
   drift({-816,187,1438},{-482,133,1140},{-785,-36,1122},{-635,24,611},.22,.069,41,51);
  }
  if(k==2){
   drift(g.launchP+V(-17.3,3.8,-18),g.launchP+V(-13,4.3,-57),g.me().p,g.me().p,-.06,.03,38,46);
  }
  if(k==3){g.camera();r.boost=g.boost*.41f;}
  if(k==4){
   drift({-322,172,2106},{134,16,919},{0,25,-950},{65,130,-770},.15,-.23,58,68);
  }
  if(k==5){
   drift({1141,461,741},{883,451,248},{591,216,361},{34,107,-609},-.22,.28,53,59);
  }
  if(k==6||k==8||k==11||k==13){
   g.camera(onBoard?1:0,.65f);r.impact=g.hurt;r.boost=.44f*g.boost;
  }
  if(k==7){
   drift({-482,91,1388},{-762,-53,676},{-797,-122,145},{-348,146,-921},-.47,.41,57,48);
  }
  if(k==9){
   drift({1201,-115,1422},{1040,-151,1054},{639,-37,379},{365,6,544},.13,.41,40,49);
  }
  if(k==10){
   drift({529,463,1096},{-137,147,102},{-220,-78,-2141},{8,59,-1264},-.26,.32,49,61);
  }
  if(k==12){
   drift(b+V(-503,164,822),b+V(161,74,782),b+V(-188,81,61),b+V(42,39,-190),.15,-.21,51,56);
  }
  if(k==14){
   drift(b+V(307,256,1321),b+V(58,259,1678),b,b-Y*91.f,.11,-.14,54,61);
  }
  if(k==15){
   V P(0,166,-638);
   drift(P+V(-7,7,21),P+V(20,23,94),P,P+V(-9,3,6),.17,-.05,39,49);
   r.fade=ease((1-u)*13.f);
  }
  if(k==16){
   drift({-323,266,2275},{288,56,942},{-160,112,-2259},{38,1,-2401},-.32,.081,57,48);
   r.fade=ease(u*19.f)*ease((1-u)*7.1f);
  }
  g.scene(!g.isDemo,onBoard?1:0);
  if(k==0)squad(RAPTOR,{236-u*72,253,2090-u*681},.13,.02,-.18,1.17,2.3,4);
  if(k==1)squad(SWIFT,cam.eye+cam.forward*(99+u*u*388)+cam.right*(8-u*82)+cam.up*(3+u*42),.41,.21,-.47,.98,1.16,2);
  if(k==4)squad(RAPTOR,cam.eye+cam.forward*(54+u*156)+cam.right*(18-94*u)+cam.up*(-9+46*u),.33,-.07,-.4+u*.7,1.2,1.76,2);
  if(k==7)squad(SWIFT,cam.eye+cam.forward*(39+u*13)+cam.right*(18-u*34)+cam.up*(-2+u*5),.78f-u,.21,-.28f-u*.41f,1.34,1.6);
  if(k==9)squad(STING,cam.eye+cam.forward*(52+u*52)+cam.right*(-23+u*61)+cam.up*(11-u*19),PI+.15f-u*.64f,-.04f,.32-u*1.1f,.96,2.06,2);
  if(k==10)squad(MANTIS,cam.eye+cam.forward*(120+u*343)+cam.right*(-48+u*104)-cam.up*15.f,-.14,-.25,.45f-u,1.36,2.2,4);
  if(k==12)squad(FIEND,cam.eye+cam.forward*(131+u*434)+cam.up*(21-122*u)+cam.right*(95-196*u),.44,-.18,u*2.1f,1.3,2.63,3);
  if(k==15)squad(RAPTOR,V(0,166,-638)+V(sinf(u*3)*-12,8*u*u,22*u*u),2.53f-u*.15f,.05,.39f-u*.74f,1.29,1);
  if(k==16)squad(SWIFT,cam.eye+cam.forward*(69+u*293)+cam.right*(36-178*u)+cam.up*(-14+71*u),.39,.15,.5f-u*.63f,1.47,1.91,4);
  r.draw();
  if(liveHUD){
   g.radioT=0;g.noticeT=0;hud(g,onBoard?1:0,true,false);
  }else{
   ui.bars(99);
   if(k==0||k==7||k==10||k==16){
    float a=ease(elapsed*4)*ease((1-u)*4);int n=k==0?0:k==7?1:k==16?3:2;
    ui.rect(121,820,42,3,op(sunset,a));ui.label(122,866,places[n],36,op(paper,a),0,4);
    ui.label(123,918,missions[n],17,op(dim,a),0,5);
   }
  }
  ui.end();
 }
};
void produce(bool draft){
 Film film;audio.init(false,true);audio.gain(.79,.95,.62);audio.track(TRAILER,true);ui.resize();
 FILE* pipe=nullptr;
 if(!draft){
  string cmd=fmt("ffmpeg.exe -y -loglevel error -f rawvideo -pix_fmt rgb24 -s %dx%d -framerate 60 -i pipe:0 -vf vflip,scale=out_color_matrix=bt709:out_range=tv,format=yuv420p -c:v h264_nvenc -colorspace bt709 -color_primaries bt709 -color_trc bt709 -color_range tv -preset p6 -tune hq -rc vbr -b:v 0 -cq 15 -g 120 -an ../tests/film.mp4 2>../tests/encode.log",width,height);
  pipe=_popen(cmd.c_str(),"wb");if(!pipe)fail("Encoder missing");
 }
 vector<unsigned char> frame(width*height*3);glPixelStorei(GL_PACK_ALIGNMENT,1);
 for(int i=0;i<48*60;i++){
  film.advance(i);audio.saveFrame();
  if(!draft||i%60==29){
   film.draw();glfwPollEvents();
   if(draft)saveShot(fmt("../tests/cut%02d.png",i/60));
   else{
    glReadPixels(0,0,width,height,GL_RGB,GL_UNSIGNED_BYTE,frame.data());
    if(fwrite(frame.data(),1,frame.size(),pipe)!=frame.size())fail("Write to encoder failed");
   }
  }
  if(i%240==0)note(fmt("Film  %d / 2880",i));
 }
 if(pipe&&_pclose(pipe))fail("Error encoding stream");
 audio.stop();
}
void storyAudit(){
 audio.init(true);Film film;film.inspect=true;
 int prev=-1,intersections=0,category=-1;float margin=140;
 auto dump=[&](){
  if(prev>=0)note(fmt("CHECK cut %02d eye %.1f clips %d model %d, craft %.2f clips %d model %d",prev,margin,intersections,category,film.tight,film.touched,film.obstacle));
 };
 for(int i=0;i<48*60;i++){
  film.advance(i);
  if(prev!=film.index){
   dump();prev=film.index;film.tight=119;film.touched=0;film.obstacle=category=-1;margin=119;intersections=0;
  }
  if(prev==17)break;
  film.draw();
  auto gap=film.game.probeAt(cam.eye,119);
  if(gap.space<margin){margin=gap.space;category=gap.category;}
  if(gap.space<2.8f)intersections++;
  if(i%32==0)glfwPollEvents();
 }
}
