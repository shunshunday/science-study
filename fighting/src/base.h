#pragma once
#define GLFW_INCLUDE_NONE
#if defined(__EMSCRIPTEN__)
#include <GLES3/gl3.h>
#else
#include <windows.h>
#include <timeapi.h>
#include <glad/gl.h>
#endif
#include <GLFW/glfw3.h>
#include <glm/glm.hpp>
#include <glm/gtc/matrix_transform.hpp>
#include <glm/gtc/quaternion.hpp>
#include <glm/gtc/type_ptr.hpp>
#include <algorithm>
#include <array>
#include <map>
#include <fstream>
#include <vector>
#include <string>
#include <sstream>
#include <thread>
#include <mutex>
#include <random>
#include <chrono>
#include <filesystem>
#include <cstdio>
#include <cmath>
#include <numeric>
#include "stb_image.h"
#include "stb_image_write.h"
#define MA_NO_ENGINE
#define MA_NO_NODE_GRAPH
#define MA_NO_RESOURCE_MANAGER
#define MA_NO_ENCODING
#define MA_NO_GENERATION
#include "miniaudio.h"
using namespace glm;
using std::vector;
using std::string;
using V=vec3;using Q=quat;using M=mat4;using V2=vec2;using V4=vec4;
constexpr float PI=3.141592654f,TW=PI*2;
constexpr V X(1,0,0),Y(0,1,0),Z(0,0,1),O(0),F(0,0,-1);
constexpr Q ID(1,0,0,0);
float sat(float a){return glm::clamp(a,0.f,1.f);}
float sq(float a){return a*a;}
float mag(V a){return dot(a,a);}
float ease(float x){x=sat(x);return x*x*(3-2*x);}
V unit(V a,V fallback=F){return mag(a)>1.e-10f?normalize(a):fallback;}
M tr(V p){return translate(M(1),p);}
M rot(float angle,V axis){return rotate(M(1),angle,axis);}
M sc(V s){return scale(M(1),s);}
M sc(float s){return sc(V(s));}
M pose(V p,Q q,float s=1){return tr(p)*mat4_cast(q)*sc(s);}
Q face(V f,V up=Y){f=unit(f);return quatLookAtRH(f,abs(dot(f,up))>.998f?(abs(f.x)<.9f?X:Z):up);}
V rgb(int c){return V(c>>16,(c>>8)&255,c&255)/255.f;}
string fmt(const char* f,...){char a[2048];va_list args;va_start(args,f);vsnprintf(a,sizeof a,f,args);va_end(args);return a;}
struct RNG{
 unsigned u=7341;
 unsigned next(){u^=u<<13;u^=u>>17;u^=u<<5;return u;}
 float v(float a=0,float b=1){return mix(a,b,(next()&0xffffff)/16777216.f);}
 int i(int n){return next()%n;}
 V dir(){float y=v(-1,1),a=v(0,TW),s=sqrtf(1-y*y);return {s*cosf(a),y,s*sinf(a)};}
};
std::ofstream logF;
void note(string m){logF<<m<<std::endl;}
[[noreturn]] void fail(string s){note(s);throw std::runtime_error(s);}
GLFWwindow* window;
int width=1920,height=1080;float aspect=16.f/9.f;
bool hidden=false, capture=false,bench=false;
#if defined(__EMSCRIPTEN__)
// Set after asking the browser for EXT_color_buffer_float.
bool floatColorTargets=false;
#endif
struct Camera{
 V eye=O,forward=F,up=Y,right=X;
 float fov=61,nearP=.32f;
 M view,proj,vp;
 void set(V p,V look,V u=Y,float deg=61,float zn=.32f){
  eye=p;forward=unit(look-p);right=unit(cross(forward,u),X);up=cross(right,forward);fov=deg;nearP=zn;
  view=lookAt(eye,eye+forward,up);proj=perspective(radians(fov),aspect,nearP,90000.f);vp=proj*view;
 }
 bool sees(V p,float r)const{
  V d=p-eye;float z=dot(forward,d),h=z*tanf(radians(fov)*.5f);
  // A shifted lens is used for the sortie menu and photo composition.
  return z>-r&&abs(dot(d,up)-proj[2].y*h)<h+r*1.6f&&abs(dot(d,right)-proj[2].x*h*aspect)<h*aspect+r*2.5f;
 }
}cam;
struct Program{
 GLuint id=0;std::map<string,int> loc;
 void init(const string& vs,const string& fs){
  string vertex=vs,fragment=fs;
#if defined(__EMSCRIPTEN__)
  auto replaceAll=[](string& value,const string& from,const string& to){
   size_t at=0;while((at=value.find(from,at))!=string::npos){value.replace(at,from.size(),to);at+=to.size();}
  };
  const string esVersion="#version 300 es\nprecision highp float;\nprecision highp int;\nprecision highp sampler2D;\nprecision highp sampler3D;\n";
  replaceAll(vertex,"#version 450 core",esVersion);
  replaceAll(fragment,"#version 450 core",esVersion);
  replaceAll(fragment,"layout(early_fragment_tests) in;","");
  if(vertex.find("gl_ClipDistance[0]")!=string::npos){
   replaceAll(vertex,"gl_ClipDistance[0]=pos.y+5.1;","periClip=pos.y+5.1;");
   size_t vp=vertex.find("void main()");
   if(vp==string::npos)fail("WebGL shader entry point missing");
   vertex.insert(vp,"out float periClip;\n");
   size_t fp=fragment.find("void main()");
   if(fp==string::npos)fail("WebGL fragment entry point missing");
   fragment.insert(fp,"in float periClip;\nuniform int clipEnabled;\n");
   replaceAll(fragment,"void main(){","void main(){if(clipEnabled!=0&&periClip<0.0)discard;");
  }
#endif
  id=glCreateProgram();
  auto add=[&](GLenum type,const string&s){
   GLuint sh=glCreateShader(type);const char* p=s.c_str();glShaderSource(sh,1,&p,nullptr);glCompileShader(sh);
   int ok;glGetShaderiv(sh,GL_COMPILE_STATUS,&ok);
   if(!ok){char msg[4096];glGetShaderInfoLog(sh,sizeof msg,0,msg);fail("Shader: "+string(msg));}
   glAttachShader(id,sh);glDeleteShader(sh);
  };
  add(GL_VERTEX_SHADER,vertex);add(GL_FRAGMENT_SHADER,fragment);glLinkProgram(id);
  int ok;glGetProgramiv(id,GL_LINK_STATUS,&ok);if(!ok){char msg[4096];glGetProgramInfoLog(id,sizeof msg,0,msg);fail(msg);}
 }
 void use(){glUseProgram(id);}
 int at(const string& n){auto i=loc.find(n);if(i!=loc.end())return i->second;return loc[n]=glGetUniformLocation(id,n.c_str());}
 void set(string n,int v){glUniform1i(at(n),v);}
 void set(string n,float v){glUniform1f(at(n),v);}
 void set(string n,V2 v){glUniform2fv(at(n),1,value_ptr(v));}
 void set(string n,V v){glUniform3fv(at(n),1,value_ptr(v));}
 void set(string n,V4 v){glUniform4fv(at(n),1,value_ptr(v));}
 void set(string n,const M& v){glUniformMatrix4fv(at(n),1,GL_FALSE,value_ptr(v));}
 void tex(string n,int u,GLuint t){glActiveTexture(GL_TEXTURE0+u);glBindTexture(GL_TEXTURE_2D,t);set(n,u);}
};
GLuint texture(string name,int count=4,bool tile=true,bool mip=true){
 int w,h,c;auto p=stbi_load(("data/"+name).c_str(),&w,&h,&c,count);if(!p)fail("Missing asset: "+name);
 GLuint t;glGenTextures(1,&t);glBindTexture(GL_TEXTURE_2D,t);
 glPixelStorei(GL_UNPACK_ALIGNMENT,1);glTexImage2D(GL_TEXTURE_2D,0,count==1?GL_R8:count==3?GL_RGB8:GL_RGBA8,w,h,0,count==1?GL_RED:count==3?GL_RGB:GL_RGBA,GL_UNSIGNED_BYTE,p);stbi_image_free(p);
 if(mip)glGenerateMipmap(GL_TEXTURE_2D);
 glTexParameteri(GL_TEXTURE_2D,GL_TEXTURE_MIN_FILTER,mip?GL_LINEAR_MIPMAP_LINEAR:GL_LINEAR);glTexParameteri(GL_TEXTURE_2D,GL_TEXTURE_MAG_FILTER,GL_LINEAR);
 for(int d:{GL_TEXTURE_WRAP_S,GL_TEXTURE_WRAP_T})glTexParameteri(GL_TEXTURE_2D,d,tile?GL_REPEAT:GL_CLAMP_TO_EDGE);
#if !defined(__EMSCRIPTEN__)
 if(GLAD_GL_EXT_texture_filter_anisotropic&&mip)glTexParameterf(GL_TEXTURE_2D,GL_TEXTURE_MAX_ANISOTROPY_EXT,4.f);
#endif
 return t;
}
void attrib(int a,int n,int stride,size_t off,int div=0){glEnableVertexAttribArray(a);glVertexAttribPointer(a,n,GL_FLOAT,GL_FALSE,stride,(void*)off);glVertexAttribDivisor(a,div);}
struct Target{
 GLuint fb=0,color=0,depth=0;int w,h;
 void make(int W,int H,bool z=false,bool only=false,bool srgbOutput=false){
  w=W;h=H;if(fb){glDeleteFramebuffers(1,&fb);glDeleteTextures(1,&color);glDeleteTextures(1,&depth);}
  glGenFramebuffers(1,&fb);glBindFramebuffer(GL_FRAMEBUFFER,fb);
  auto attach=[&](GLuint& t,bool dep){
   glGenTextures(1,&t);glBindTexture(GL_TEXTURE_2D,t);
#if defined(__EMSCRIPTEN__)
   // WebGL 2 guarantees RGBA8 and DEPTH_COMPONENT24. Keep HDR when the
   // optional float color-buffer extension is available.
   const GLenum format=dep?GL_DEPTH_COMPONENT24:(srgbOutput||!floatColorTargets?GL_RGBA8:GL_R11F_G11F_B10F);
#else
   const GLenum format=dep?GL_DEPTH_COMPONENT32F:srgbOutput?GL_RGBA8:GL_R11F_G11F_B10F;
#endif
   glTexStorage2D(GL_TEXTURE_2D,1,format,w,h);
   for(int p:{GL_TEXTURE_MIN_FILTER,GL_TEXTURE_MAG_FILTER})glTexParameteri(GL_TEXTURE_2D,p,GL_LINEAR);
   for(int p:{GL_TEXTURE_WRAP_S,GL_TEXTURE_WRAP_T})glTexParameteri(GL_TEXTURE_2D,p,GL_CLAMP_TO_EDGE);
   if(dep){glTexParameteri(GL_TEXTURE_2D,GL_TEXTURE_COMPARE_MODE,GL_COMPARE_REF_TO_TEXTURE);glTexParameteri(GL_TEXTURE_2D,GL_TEXTURE_COMPARE_FUNC,GL_LEQUAL);}
   glFramebufferTexture2D(GL_FRAMEBUFFER,dep?GL_DEPTH_ATTACHMENT:GL_COLOR_ATTACHMENT0,GL_TEXTURE_2D,t,0);
  };
  if(only){
#if defined(__EMSCRIPTEN__)
   GLenum none=GL_NONE;glDrawBuffers(1,&none);
#else
   glDrawBuffer(GL_NONE);
#endif
   glReadBuffer(GL_NONE);
  }else attach(color,false);
  if(z)attach(depth,true);
  if(glCheckFramebufferStatus(GL_FRAMEBUFFER)!=GL_FRAMEBUFFER_COMPLETE)fail("Invalid render target");
 }
 void bind(){glBindFramebuffer(GL_FRAMEBUFFER,fb);glViewport(0,0,w,h);}
};
Target captureSurface;
void screen(){glBindFramebuffer(GL_FRAMEBUFFER,capture?captureSurface.fb:0);glViewport(0,0,width,height);}
void tri(){glDrawArrays(GL_TRIANGLES,0,3);}
