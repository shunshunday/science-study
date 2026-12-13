#include "base.h"
#include "renderer.h"
#include "battle.h"
#include "ui.h"
#include "app.h"
namespace fs=std::filesystem;
bool saveShot(string path){
 vector<unsigned char> pixels(width*height*3);
 glPixelStorei(GL_PACK_ALIGNMENT,1);glReadPixels(0,0,width,height,GL_RGB,GL_UNSIGNED_BYTE,pixels.data());
 stbi_flip_vertically_on_write(1);return stbi_write_png(path.c_str(),width,height,3,pixels.data(),width*3)!=0;
}
#include "test.h"
#include "soak.h"
#include "run.h"
#include "cinema.h"
#include "replayTest.h"
#include "encore.h"
#include "reel.h"
#include "fleetTest.h"
#include "coverTest.h"
#include "qa.h"
#include "motionTest.h"
#include "photography.h"
void liveries(){
 audio.init(true);app.config();
 for(int i=0;i<3;i++)for(int j=0;j<4;j++){
  app.opt.livery[i]=j;app.opt.craft=i;app.go(GALLERY);app.selectItem(i);
  app.arcX=-2.48f;app.arcY=.47f;app.dolly=.83f;app.opt.quality=3;app.pendingShot=true;
  app.frame();saveShot(fmt("../tests/livery%02d.png",i*4+j));glfwPollEvents();
  if(i==0&&j==1||i==1&&j==2||i==2&&j==3){
   app.pendingShot=false;app.dolly=1;app.frame();saveShot(fmt("../tests/paint%02d.png",i*2));
   app.go(DEPLOY,4);app.frame();saveShot(fmt("../tests/paint%02d.png",i*2+1));
  }
 }
}
void inspect(){
 for(int i=0;i<18;i++){
  int model=i>=12?i-12:i<6?i:i==6?0:i==7?ARK:i==8?CROWN:i==9?REAVER:i==10?SWIFT:MANTIS;
  float s=model>=ARK?(model==CROWN?90:49):1;
  V p=i==6?V(0,6.3,24):i==7?V(-12,7,-17):i==8?V(7,10,-18):i==9?V(12,5,13):i>11?V(-9,8,-17):i>9?V(-10,6,-14):V(10,7,16);
  cam.set(p*s,O,Y,i==6?58:39);
  render.setup(0,7,2);render.focus=O;
  render.ship(model,M(1),length(p*s),1,1,0,0,true);
  render.draw();saveShot(fmt("../tests/ship%02d.png",i));glfwPollEvents();
 }
}
int main(int argc,char**argv){
#ifdef PERIHELION_RELEASE
 // A standalone build only accepts the read-only smoke-test switch.
 if(argc!=2||string(argv[1])!="--smoke")argc=1;
#endif
 wchar_t exe[4096];GetModuleFileNameW(nullptr,exe,4096);fs::current_path(fs::path(exe).parent_path());
 logF.open("game.log");SetProcessDpiAwarenessContext(DPI_AWARENESS_CONTEXT_PER_MONITOR_AWARE_V2);
 try{
  hidden=argc>1&&string(argv[1])!="--visible";if(argc>=4){width=atoi(argv[2]);height=atoi(argv[3]);aspect=float(width)/height;}
  glfwSetErrorCallback([](int code,const char*desc){note(fmt("GLFW %d %s",code,desc));});
  if(!glfwInit())fail("Failed to initialize GLFW");
  if(hidden)glfwWindowHint(GLFW_DECORATED,GLFW_FALSE);
  glfwWindowHint(GLFW_VISIBLE,GLFW_FALSE);glfwWindowHint(GLFW_CONTEXT_VERSION_MAJOR,4);glfwWindowHint(GLFW_CONTEXT_VERSION_MINOR,5);
  glfwWindowHint(GLFW_OPENGL_PROFILE,GLFW_OPENGL_CORE_PROFILE);
  if(argc==1){const auto* m=glfwGetVideoMode(glfwGetPrimaryMonitor());width=std::min(2560,int(m->width*.89f));height=std::min(width*9/16,int(m->height*.85f));aspect=float(width)/height;}
  window=glfwCreateWindow(width,height,"PERIHELION   /   近日点",0,0);if(!window)fail("OpenGL 4.5 required");
  glfwMakeContextCurrent(window);if(!gladLoadGL((GLADloadfunc)glfwGetProcAddress))fail("Unable to load GL");
  glfwSwapInterval(0);note((const char*)glGetString(GL_RENDERER));note((const char*)glGetString(GL_VERSION));
  ui.init();
  if(!hidden){
   auto m=glfwGetVideoMode(glfwGetPrimaryMonitor());
   glfwSetWindowPos(window,(m->width-width)/2,(m->height-height)/2);glfwShowWindow(window);loading(.025f);
  }
  render.init(hidden?nullptr:loading);string arg=argc>1?argv[1]:"";
#ifdef PERIHELION_RELEASE
  if(arg=="--smoke")smoke();else runApp();
#else
  if(arg=="--encore"||arg=="--recap"||arg=="--playback"||arg=="--reel"||arg=="--rehearsal"||arg=="--endurance"||arg=="--cover"||arg=="--smooth"||arg=="--audit"||arg=="--tour"||arg=="--front"||arg=="--liveries"||arg=="--dockbench"||arg=="--sortie"||arg=="--effects"||arg=="--wing"||arg=="--departures"||arg=="--photographs"||arg=="--film"||arg=="--story"||arg=="--test"||arg=="--pages"||arg=="--inspect"){
   capture=true;captureSurface.make(width,height,false,false,true);
   note(fmt("Taking offscreen captures at %d x %d",width,height));
  }
  timings.on=arg=="--profile";
  if(arg=="--bench"||arg=="--windowbench"||timings.on){
   bool vis=arg=="--windowbench";audio.init(!vis);
   if(vis){
    auto m=glfwGetVideoMode(glfwGetPrimaryMonitor());glfwSetWindowAttrib(window,GLFW_FOCUS_ON_SHOW,GLFW_FALSE);
    glfwSetWindowPos(window,(m->width-width)/2,(m->height-height)/2);
    glfwSetWindowTitle(window,"PERIHELION  /  GPU BENCHMARK");glfwShowWindow(window);glfwPollEvents();
    glfwGetFramebufferSize(window,&width,&height);aspect=float(width)/height;audio.gain(0,.69,.87);
    note(fmt("Window visible=%d audio=%d",glfwGetWindowAttrib(window,GLFW_VISIBLE),int(audio.initialized)));
   }
   for(int j=0;j<4&&!glfwWindowShouldClose(window);j++)benchmark(argc>4?clamp(atoi(argv[4]),0,3):1,j,argc>5?clamp(atoi(argv[5]),100,60000):700,!vis,argc>6?clamp((atoi(argv[6])/2)*2,32,204):132);
  }
  else if(arg=="--story"||arg=="--film")produce(arg=="--story");
  else if(arg=="--audit")storyAudit();
  else if(arg=="--encore"||arg=="--recap")firstSortie(true,arg=="--recap"?1:2);
  else if(arg=="--reel"||arg=="--rehearsal")firstSortie(arg=="--rehearsal");
  else if(arg=="--tour")tourReview();
  else if(arg=="--smooth")motionCheck();
  else if(arg=="--playback")replayValidation();
  else if(arg=="--cover")checkCourse();
  else if(arg=="--endurance")endurance();
  else if(arg=="--quick")quickStart();
  else if(arg=="--front")trials();
  else if(arg=="--liveries")liveries();
  else if(arg=="--dockbench")deckPerformance();
  else if(arg=="--sortie")measureSortie(argc>4?clamp(atoi(argv[4]),0,3):2,argc>5?clamp(atoi(argv[5]),0,3):3,argc>6?clamp(atoi(argv[6]),0,3):0,argc>7?clamp(atoi(argv[7]),0,3):3);
  else if(arg=="--effects")testEffects();
  else if(arg=="--wing")exerciseWing();
  else if(arg=="--departures")departures();
  else if(arg=="--photographs")photographs();
  else if(arg=="--smoke")smoke();
  else if(arg=="--validate")validate();
  else if(arg=="--test")test();
  else if(arg=="--inspect")inspect();
  else if(arg=="--pages")pages();
  else if(arg=="--paced"||arg=="--measure"){
   glfwSetWindowAttrib(window,GLFW_FOCUS_ON_SHOW,GLFW_FALSE);
   auto m=glfwGetVideoMode(glfwGetPrimaryMonitor());
   if(m->width==width&&m->height==height)glfwSetWindowAttrib(window,GLFW_DECORATED,GLFW_FALSE);
   glfwSetWindowPos(window,(m->width-width)/2,(m->height-height)/2);
   glfwShowWindow(window);
   if(arg=="--paced")runApp(true,-1,argc>4?clamp(atoi(argv[4]),0,3):2);else runApp(false,argc>4?clamp(atoi(argv[4]),0,3):2);
  }
  else runApp();
#endif
  audio.stop();note(fmt("glError %d",glGetError()));
  glfwTerminate();return 0;
 }catch(const std::exception&e){if(!hidden)MessageBoxA(nullptr,e.what(),"PERIHELION",MB_OK);return 1;}
}
