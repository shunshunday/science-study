#pragma once
#include "clearance.h"
// Self-occlusion volume for each high detail hull. Samples use object coordinates,
// keeping contact shadows stable when a ship spins in front of a distant planet.
struct HullVolume {
 static constexpr int side=192,levels=5,n=15,rows=4,cols=4;
 GLuint id=0;
 void init(){
  glGenTextures(1,&id);glBindTexture(GL_TEXTURE_3D,id);
  glTexStorage3D(GL_TEXTURE_3D,levels,GL_R8,side*cols,side*rows,side);
  glTexParameteri(GL_TEXTURE_3D,GL_TEXTURE_MIN_FILTER,GL_LINEAR_MIPMAP_LINEAR);
  glTexParameteri(GL_TEXTURE_3D,GL_TEXTURE_MAG_FILTER,GL_LINEAR);
  for(int t:{GL_TEXTURE_WRAP_S,GL_TEXTURE_WRAP_T,GL_TEXTURE_WRAP_R})glTexParameteri(GL_TEXTURE_3D,t,GL_CLAMP_TO_EDGE);
 }
 void add(int index, const vector<Vertex>& v){
  vector<unsigned char> field(side*side*side,0);
  const float scale=side/(index<6?24.f:index==8?1552.f:index==13?1280.f:index==14?1460.f:988.f);
  for(size_t i=0;i<v.size();i+=3){
   V a=v[i].p*scale+V(side*.5f),b=v[i+1].p*scale+V(side*.5f),c=v[i+2].p*scale+V(side*.5f);
   int banks=1+int(1.8f*std::max(length(a-b),length(a-c)));
   int steps=1+int(1.8f*length(b-c));
   for(int j=0;j<=banks;j++){
    float f=float(j)/banks;
    V from=mix(a,b,f);
    int len=1+int(steps*f);
    V delta=(c-b)*(f/len);
    for(int k=0;k<=len;k++){
     ivec3 p(from+delta*float(k));
     if(p.x>=0&&p.x<side&&p.y>=0&&p.y<side&&p.z>=0&&p.z<side)field[(p.z*side+p.y)*side+p.x]=255;
    }
   }
  }
  if(index>=6)clearance[index].build(field,scale);
  glBindTexture(GL_TEXTURE_3D,id);
  glTexSubImage3D(GL_TEXTURE_3D,0,(index%cols)*side,(index/cols)*side,0,side,side,side,GL_RED,GL_UNSIGNED_BYTE,field.data());
 }
 void finish(){glBindTexture(GL_TEXTURE_3D,id);glGenerateMipmap(GL_TEXTURE_3D);}
 void bind(Program& p){
  glActiveTexture(GL_TEXTURE10);glBindTexture(GL_TEXTURE_3D,id);p.set("volume",10);
 }
}volume;
