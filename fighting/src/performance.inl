 // Measured wall-clock intervals from the swap loop, including simulation and audio.
 struct Metric{
  double average=0,p99=0,low=0,seconds=0;
  int frames=0;
 };
 std::array<Metric,4> scores;
 vector<double> intervals;
 int leg=0,sx=0,sy=0,sceneW=0,sceneH=0;
 double restartTime=0,legTime=0,stamp=0;
 bool logging=false;
 void beginLeg(){
  intervals.clear();intervals.reserve(12000);
  game.init({leg,leg%3,1,0,204,false},false,3917591u);
  mode=0;go(MEASURE);
  audio.track(BATTLE+leg);audio.engine(0,.06f);
  game.radioT=0;assisting=true;
  sx=width;sy=height;logging=false;
  restartTime=glfwGetTime();legTime=0;stamp=0;
 }
 void measure(){
  scores={};leg=0;
  glfwSwapInterval(0);beginLeg();
 }
 void stopMeasure(bool success){
  glfwSwapInterval(opt.vsync);audio.track(MENU);audio.engine(0,.045f);
  go(success?REPORT:HOME,success?0:5);
 }
 void commitBench(){
  std::ofstream file(hidden?"../tests/measured.txt":"benchmark.txt");
  auto log=[&](string row){note(row);if(file)file<<row<<"\n";};
  log("PERIHELION   /   FLIGHT PERFORMANCE");
  log((const char*)glGetString(GL_RENDERER));log((const char*)glGetString(GL_VERSION));
  log(fmt("%dx%d window, %dx%d internal, %s, Vsync OFF, unlimited, 204 AI + pilot, warmup 2s per scene",sx,sy,sceneW,sceneH,qualityNames[opt.quality].c_str()));
  for(int k=0;k<4;k++){
   auto& m=scores[k];
   log(fmt("DISPLAY %s  %d frames, %.2fs, %.2f FPS, worst 1%% %.2f FPS, p99 %.3fms",missions[k].c_str(),m.frames,m.seconds,m.average,m.low,m.p99));
  }
  log("1% low = reciprocal of the mean frame duration among the slowest 1% of frames.");
 }
 void meter(){
  if(page!=MEASURE)return;
  if(sx!=width||sy!=height){measure();return;}
  double now=glfwGetTime();
  if(!logging){
   if(now-restartTime<2.)return;
   glFinish();logging=true;
   legTime=stamp=glfwGetTime();sceneW=render.w;sceneH=render.h;return;
  }
  bool last=now-legTime>=10.&&intervals.size()>100;
  if(last){glFinish();now=glfwGetTime();}
  intervals.push_back((now-stamp)*1000);stamp=now;
  if(!last)return;
  std::sort(intervals.begin(),intervals.end());int n=int(intervals.size());
  int tail=std::max(1,n/100);
  double worst=std::accumulate(intervals.end()-tail,intervals.end(),0.)/tail;
  scores[leg]={n/(now-legTime),intervals[n*99/100],1000./worst,now-legTime,n};
  if(leg<3){leg++;beginLeg();}
  else{commitBench();stopMeasure(true);}
 }
 void benchmarkHud(){
  auto& u=ui;
  if(page==MEASURE){
   hud(game,0,true,false);float m=u.mid;
   float remaining=logging?10.f-float(stamp-legTime):10.f;
   u.rect(m-287,24,574,69,op(ink,.76f));
   u.text(m-256,56,fmt("BENCHMARK    /    0%d   OF   04",leg+1),18,paper,0,2);
   if(logging)u.text(m+256,56,fmt("%.0f  FPS",fps),22,aqua,2,2);
   else u.text(m+256,56,"WARMUP",17,sunset,2,2);
   u.bar(m-287,89,574,4,(leg+1.f-remaining*.1f)/4.f,aqua,4);
   u.label(m,1010,"性能テスト     /     ESC  中止",18,paper,1,2);
   return;
  }
  u.rect(0,0,u.W,1080,op(ink,.88));
  header("描画性能テスト","IN-FLIGHT   /   BENCHMARK");
  float l=u.left+44,r=u.right-44,x=r-809;
  u.text(l,315,(const char*)glGetString(GL_RENDERER),25,paper,0,1.6);
  u.text(l,369,qualityNames[opt.quality]+fmt("     /     %d x %d     /     205 機     /     垂直同期 OFF",sceneW,sceneH),21,dim,0,1.4);
  u.text(l,486,"作戦",18,dim);u.text(x,486,"平均 FPS",18,dim,2);
  u.text(r-404,486,"1% LOW",18,dim,2,1.6);u.text(r,486,"99% フレーム時間",18,dim,2);
  for(int i=0;i<4;i++){
   auto& score=scores[i];float y=550.f+69*i;
   u.rect(l,y-34,r-l,1,op(paper,.23));
   u.text(l,y,"0"+std::to_string(1+i)+"     /     "+missions[i],24,paper,0,2);
   u.text(x,y,fmt("%.1f",score.average),33,score.average>=100?aqua:sunset,2);
   u.text(r-404,y,fmt("%.1f",score.low),33,paper,2);
   u.text(r,y,fmt("%.2f ms",score.p99),28,paper,2);
  }
  u.rect(l,799,r-l,1,op(paper,.23));
  u.text(l,855,"各宙域 10 秒間の描画を計測。1% LOW は最も遅い 1% の平均フレーム時間から算出。",19,dim,0,1);
  button(0,l,945,381,"タイトルへ","ENTER",true);
  u.text(r,944,"R    もう一度計測",19,paper,2,1.3);
 }
