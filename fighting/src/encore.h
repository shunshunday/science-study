#pragma once
// Additional featurette. The battle is the same finished sortie as Blue Hour.
// Render only the controls in the retail photo mode. This camera is operated
// by the same virtual mouse events available to a player. Score and effects
// on this clip are a separate editorial mix, as on the main trailer.
void reviewFeature(bool draft){
 auto& g=app.game;
 StateCode saved=stateOf(g);
 if(app.page!=DEBRIEF||g.phase!=WIN||app.horizon()<9.999)fail("Missing recording");
 FILE* pipe=nullptr;
 audio.init(false,true,"../tests/encore.f32");audio.gain(.77,.94,.73);
 audio.track(CRESCENDO,true);
 if(!draft){
  auto cmd=fmt("ffmpeg.exe -y -loglevel error -f rawvideo -pix_fmt rgb24 -s %dx%d -framerate 60 -i pipe:0 -vf vflip,scale=out_color_matrix=bt709:out_range=tv,format=yuv420p -c:v h264_nvenc -colorspace bt709 -color_primaries bt709 -color_trc bt709 -color_range tv -preset p6 -tune hq -rc vbr -b:v 0 -cq 16 -maxrate 44M -bufsize 88M -g 120 -an ../tests/encore.mp4 2>../tests/encore-encode.log",width,height);
  pipe=_popen(cmd.c_str(),"wb");if(!pipe)fail("No feature encoder");
 }
 vector<unsigned char> rgba(width*height*3);glPixelStorei(GL_PACK_ALIGNMENT,1);
 auto key=[](int k){input.reset();input.pushed[k]=true;app.handle();input.clear();};
 int hit=-1;
 for(int f=0;f<1560;f++){
  input.reset();
  float t=f/60.f;
  if(f==0)audio.play(PULSE,.29f,.68f);
  if(f==77){key(GLFW_KEY_V);audio.play(RADIO,.19f,1.3f);}
  if(f==118)audio.play(PASS1,.41f,.73f,-.39f);
  if(f==222){
   for(int k=0;k<4;k++)key(GLFW_KEY_F);
   audio.play(RADIO,.22f,1.07f);
   audio.play(BURST,.36f,.61f,.46f);
  }
  if(f==383)key(GLFW_KEY_F2);
  if(f==1362)key(GLFW_KEY_F2);
  if(f==1464){key(GLFW_KEY_V);audio.play(PULSE,.38f,.86f);}
  if(f>=222&&f<1464){
   float u=sat((t-3.7f)/20.7f);
   float angle=-.81f+1.62f*ease(u),height=.145f+.236f*sinf(PI*u);
   float zoom=31.f-6.1f*ease((t-5.21f)/5.7f)+3.6f*ease((t-14)/7);
   input.button[0]=true;
   input.dx=(app.photoX-angle)/.006f;input.dy=(height-app.photoY)/.006f;
   input.scroll=logf(zoom/app.photoDist)/logf(.849f);
   app.handle();input.reset();
  }
  if(f==311)audio.play(PASS2,.19f,.76f,-.44f);
  if(f==424)audio.play(BOOM,.26f,.59f,.62f);
  if(f==527)audio.play(BURST,.34f,.59f,-.63f);
  app.update(1.f/60);
  float fade=ease(t/.31f)*ease((26-t)/1.9f);
  float tension=ease((t-5)/5.4f);
  audio.gain(.82f*fade,.945f-.235f*tension+.17f*ease((t-13)/6),.78f);
  if(app.page==PHOTO){
   auto& v=app.recorder.sample(g,app.delay);
   if(hit<0&&v.phase==RETURN){
    hit=f;audio.play(THUNDER,.92f,.61f);
    note(fmt("Fracture at %d / 1560, review at -%.3fs",hit,app.delay));
   }
   if(hit>0){
    int j=f-hit;
    if(j==46)audio.play(HEAVY,.66f,.78f,-.23f);
    if(j==127)audio.play(BOOM,.57f,.65f,.39f);
    if(j==238)audio.play(THUNDER,.41f,.88f);
    if(j==345)audio.play(PASS2,.37f,.63f,.41f);
    if(j==537)audio.play(HEAVY,.43f,.91f,-.38f);
    if(j==610)audio.play(PASS1,.36f,.61f,.49f);
   }
  }
  audio.saveFrame();
  if(!draft||f%60==20){
   app.frame();
   if(draft)saveShot(fmt("../tests/enc%02d.png",f/60));
   else{
    glReadPixels(0,0,width,height,GL_RGB,GL_UNSIGNED_BYTE,rgba.data());
    if(fwrite(rgba.data(),1,rgba.size(),pipe)!=rgba.size())fail("Replay encoder closed early");
   }
  }
  if(f%21==0)glfwPollEvents();
 }
 if(pipe&&_pclose(pipe))fail("Replay encoding error");
 audio.stop();
 if(app.page!=DEBRIEF||stateOf(g)!=saved||hit<0)fail("Review state discrepancy");
 note("ENCORE 1560 frames, unchanged sortie result.");
}
