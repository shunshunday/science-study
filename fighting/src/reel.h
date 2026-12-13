#pragma once
// A complete, uncut first sortie. Replay keyboard events through App::handle,
// including the title menu, hangar and results, without editing game state.
void firstSortie(bool draft,int encore=0){
 audio.init(draft,!draft,"../tests/play.f32");app.config();ui.resize();
 FILE* pipe=nullptr;
 if(!draft){
  string args=fmt("ffmpeg.exe -y -loglevel error -f rawvideo -pix_fmt rgb24 -s %dx%d -framerate 60 -i pipe:0 -vf vflip,scale=out_color_matrix=bt709:out_range=tv,format=yuv420p -c:v h264_nvenc -colorspace bt709 -color_primaries bt709 -color_trc bt709 -color_range tv -preset p6 -tune hq -rc vbr -b:v 0 -cq 17 -maxrate 34M -bufsize 68M -g 120 -an ../tests/gameplay.mp4 2>../tests/play-encode.log",width,height);
  pipe=_popen(args.c_str(),"wb");if(!pipe)fail("Gameplay encoder missing");
 }
 vector<unsigned char> pixels(width*height*3);glPixelStorei(GL_PACK_ALIGNMENT,1);
 int stage=-1,index=0;
 int lastCommand=0;
 Battle& g=app.game;
 for(int i=0;i<180*60;i++){
  input.reset();
  if(i==98||i==221)input.pushed[GLFW_KEY_ENTER]=true;
  if(app.page==PLAY){
   if(g.phase!=stage){
    stage=g.phase;
    note(fmt("DEMO transition frame %d phase %d score %d stock %d kills %d",i,stage,g.score,g.stock,g.kills));
   }
   if(g.active()){
    auto& held=input.held;auto& key=input.pushed;
    held[GLFW_KEY_SPACE]=g.flight>.64f;
    held[GLFW_KEY_J]=g.flight>.98f&&g.phase!=RETURN;
    held[GLFW_KEY_K]=g.flight>1.27f&&g.phase!=RETURN;
    held[GLFW_KEY_LEFT_SHIFT]=g.phase==RETURN;
    int command=g.phase==SCRAMBLE?(g.flight<6.6?1:2):g.phase==SPECIAL?3:g.phase==RETURN?1:2;
    if(g.phase==DUEL&&g.phaseTime>2.9f)command=3;
    if(command!=lastCommand&&!g.collapseView()){
     key[GLFW_KEY_0+command]=true;lastCommand=command;
    }
    key[GLFW_KEY_E]=g.shield<46.f&&g.pulseCD<=0;
    key[GLFW_KEY_Q]=(g.warning>.80f&&g.warning<1.0f&&g.rollCD<=0)||(g.phase==SCRAMBLE&&g.flight>8.5f&&g.flight<8.54f);
    held[GLFW_KEY_D]=g.warning>.67f;
    int view=g.phase==SCRAMBLE?(g.flight>10.42f&&g.flight<21.4f?1:0):g.phase==SPECIAL?(g.phaseTime<9.34f?2:0):0;
    if(view!=app.mode)key[GLFW_KEY_C]=true;
    if(g.phase==SCRAMBLE&&g.flight>4&&g.flight<4.21f)held[GLFW_KEY_Z]=true;
   }
  }
  app.handle();app.update(1.f/60);
  bool end=app.page==DEBRIEF&&app.elapsed>3.6f;
  if(!encore&&(!draft||i%90==42||end)){
   app.frame();
   if(draft)saveShot(fmt("../tests/flight%02d.png",index++));
   else{
    if(i==520||i==555||i==596||i==632||i==673||i==715||i==747||i==810||i==871||i==926||i==977||i==1024)
     saveShot(fmt("../tests/live%02d.png",index++));
    glReadPixels(0,0,width,height,GL_RGB,GL_UNSIGNED_BYTE,pixels.data());
    if(fwrite(pixels.data(),1,pixels.size(),pipe)!=pixels.size())fail("Gameplay capture interrupted");
   }
  }
  if(!draft)audio.saveFrame();
  if(i%240==0)note(fmt("DEMO %d seconds",i/60));
  if(!(i%15))glfwPollEvents();
  if(end){
   note(fmt("UNCUT %d frames, %.3f sec, AI %d phase %d kills %d score %d wing assists %d stock %d",i+1,(i+1)/60.,g.npcCount,g.phase,g.kills,g.score,g.wingAssists,g.stock));
   break;
  }
 }
 if(encore){reviewFeature(encore==1);return;}
 if(draft){
  StateCode saved=stateOf(g);
  auto tap=[](int k){input.reset();input.pushed[k]=true;app.handle();input.clear();};
  tap(GLFW_KEY_V);
  if(app.page!=PHOTO||app.delay<9.99||!app.running)fail("Review unavailable");
  for(int i=0;i<4;i++)tap(GLFW_KEY_F);
  app.compose(0);
  for(int j=0;j<18;j++){
   app.update(.0167f);app.delay=9.9-j*.57;app.frame();
   if(j==4||j==7||j==9||j==13){
    saveShot(fmt("../tests/finale%02d.png",j));glfwPollEvents();
   }
  }
  app.delay=6.5;app.pendingShot=true;
  if(!highResShot("../tests/finale4k.png"))fail("Cannot save high resolution review");
  app.pendingShot=false;tap(GLFW_KEY_V);app.frame();
  if(app.page!=DEBRIEF||stateOf(g)!=saved)fail("After action mutated sortie");
  note("Final review returned to results, no state change.");
 }
 if(pipe&&_pclose(pipe))fail("Error encoding game");
 audio.stop();
}
