#include "base.h"
#include "renderer.h"
#include "battle.h"
#include "ui.h"
#include "app.h"
#include <emscripten.h>
#include <emscripten/html5.h>
#include <emscripten/console.h>

App app;
static double previousTime=0.0;
static bool audioStarted=false;

static void webFrame(){
 try{
  if(app.quit){emscripten_cancel_main_loop();return;}
  const double now=glfwGetTime();
  const float dt=float(std::min(.10,now-previousTime));
  previousTime=now;

  input.clear();
  glfwPollEvents();
  glfwGetFramebufferSize(window,&width,&height);
  if(width<1||height<1)return;

  aspect=float(width)/float(height);
  // Keep rendering active when the browser tab loses focus. Only sample
  // gameplay input while focused; otherwise the original pause screen can
  // still be drawn and the canvas will not appear permanently blank.
  if(app.focused)input.sample();
  app.handle();
  if(app.focused)app.update(dt);
  app.frame();
  // Read a pixel from the default framebuffer before swapping. This exposes
  // silent WebGL errors and distinguishes a running loop from blank output.
  static int diagnosticFrames=0;
  if((++diagnosticFrames%60)==0){
   GLubyte pixel[4]={0,0,0,0};
   glReadPixels(width/2,height/2,1,1,GL_RGBA,GL_UNSIGNED_BYTE,pixel);
   GLenum glError=glGetError();
   EM_ASM({
    const el=document.getElementById("render-debug");
    if(el)el.textContent="描画ループ稼働中 / 中央ピクセル RGBA("+$0+","+ $1+","+ $2+","+ $3+") / WebGL error: 0x"+$4.toString(16);
   },pixel[0],pixel[1],pixel[2],pixel[3],(int)glError);
  }
  glfwSwapBuffers(window);
 }catch(const std::exception& e){
  note(string("Web frame failed: ")+e.what());
  emscripten_console_error(e.what());
  EM_ASM({
   const overlay=document.getElementById("overlay");
   const status=document.getElementById("status");
   const error=document.getElementById("error");
   if(overlay)overlay.classList.remove("hidden");
   if(status)status.textContent="3D描画を開始できませんでした。";
   if(error){error.hidden=false;error.textContent=UTF8ToString($0);}
  },e.what());
  emscripten_cancel_main_loop();
 }catch(...){
  emscripten_console_error("Unknown PERIHELION rendering error");
  EM_ASM({
   const overlay=document.getElementById("overlay");
   const status=document.getElementById("status");
   const error=document.getElementById("error");
   if(overlay)overlay.classList.remove("hidden");
   if(status)status.textContent="3D描画を開始できませんでした。";
   if(error){error.hidden=false;error.textContent="不明な描画エラー";}
  });
  emscripten_cancel_main_loop();
 }
}

// Web Audio is started only after a real user gesture, as required by browsers.
extern "C" EMSCRIPTEN_KEEPALIVE void startAudio(){
 if(audioStarted)return;
 audio.init(false);
 audioStarted=true;
 app.opt.audioLevel();
 audio.track(MENU,true);
}

int main(){
 try{
  width=1280;height=720;aspect=16.f/9.f;
  logF.open("game.log");
  glfwSetErrorCallback([](int code,const char* desc){
   note(fmt("GLFW %d %s",code,desc?desc:""));
  });
  if(!glfwInit())fail("GLFW initialization failed");

  glfwWindowHint(GLFW_CLIENT_API,GLFW_OPENGL_ES_API);
  glfwWindowHint(GLFW_CONTEXT_VERSION_MAJOR,3);
  glfwWindowHint(GLFW_CONTEXT_VERSION_MINOR,0);
  glfwWindowHint(GLFW_RESIZABLE,GLFW_TRUE);
  window=glfwCreateWindow(width,height,"PERIHELION / 近日点",nullptr,nullptr);
  if(!window)fail("WebGL 2.0 could not be initialized");
  glfwMakeContextCurrent(window);
  glfwSwapInterval(1);

  const auto context=emscripten_webgl_get_current_context();
  if(context){
   const EMSCRIPTEN_RESULT ext=emscripten_webgl_enable_extension(context,"EXT_color_buffer_float");
   floatColorTargets=ext==EMSCRIPTEN_RESULT_SUCCESS;
   note(floatColorTargets?"WebGL floating-point color targets enabled":"WebGL float targets unavailable; using RGBA8 fallback");
  }

  ui.init();
  render.init(nullptr);

  // Keep the original music and sound system dormant until a browser gesture.
  audio.off=true;
  app.config();
  previousTime=glfwGetTime();
  emscripten_set_main_loop(webFrame,0,1);
 }catch(const std::exception& e){
  emscripten_console_error(e.what());
  return 1;
 }
 return 0;
}
