#pragma once
// Hull-space ripples. An incoming hit excites the near cells of the shell
// before propagating tangentially into the rest of the shield.
struct Deflectors{
 struct Wave{M m;V color,contact;float age;int kind;};
 vector<Wave> waves;
 Program layer;
 GLuint vao=0,buf=0;
 GLsizei verts=0;
 void init(){
  layer.init(R"gl(#version 450 core
   layout(location=0)in vec3 p;
   uniform mat4 vp,m;
   out vec3 uvw;
   void main(){uvw=p;gl_Position=vp*m*vec4(p,1.);}
  )gl",R"gl(#version 450 core
   in vec3 uvw;out vec4 color;
   uniform int kind;
   uniform vec3 contact,energy,observer;
   uniform float k;
   float hex(vec2 p){
    const vec2 g=vec2(1.,1.73205);
    vec2 a=mod(p,g)-g*.5;
    vec2 b=mod(p+g*.5,g)-g*.5;
    vec2 d=abs(dot(a,a)<dot(b,b)?a:b);
    return .5-max(d.x,dot(d,vec2(.5,.866025)));
   }
   void main(){
    vec3 n=normalize(uvw);
    vec3 v=normalize(observer-uvw);
    float nv=dot(n,v);
    float rim=pow(max(0.,1.-abs(nv)),2.83);
    float distance=length(n-contact);
    float front=nv<0.?.45:1.;
    vec3 w=n*n;w*=w;w/=max(.01,dot(w,vec3(1)));
    vec3 p=n*(kind==3?11.:kind==2?19.:6.4);
    vec3 hatch=vec3(hex(p.yz),hex(p.xz),hex(p.xy));
    float aa=clamp(length(fwidth(p))*.48,.012,.24);
    vec3 layer=1.-smoothstep(vec3(0.),vec3(.036+aa),hatch);
    float grid=dot(layer,w)*(.035/(.035+aa));
    float value;
    if(kind==2){
     // An expanding electromagnetic pulse with two travelling caustics.
     float q=abs(n.y+.025*sin(n.x*23.+k*5.)+.018*sin(36.*n.z-4.*k));
     float s=.5+.44*cos(49.*q-13.*k);
     float c=exp(-q*31.)*.58+.14*exp(-abs(q-.076)*97.);
     value=(rim*(.59+1.36*grid)+.075*grid+c*s)*pow(max(0.,1.-k),1.45);
     front=nv<0.?.71:1.;
    }else if(kind==3){
     float sweep=exp(-abs(n.y-sin(k*.83))*17.);
     float seam=pow(abs(sin(4.*n.x+8.*n.y-2.*k)),21.);
     value=(.042*grid+.051*seam+.34*rim+.091*sweep)*(.81+.12*sin(2.*k)+.71*grid);
    }else{
     float peak=exp(-distance*distance*3.4);
     float crest=exp(-abs(distance-1.94*k)*14.);
     float echo=exp(-abs(distance-1.49*k+.27)*19.);
     value=((.16+grid*2.1)*peak+(.19+.52*grid)*crest+.156*echo+rim*(.35+.78*grid)+.056*grid)*(1.-k)*(1.-k);
    }
    color=vec4(energy*front*value,1.);
   }
  )gl");
  vector<V> shape;
  auto pt=[](int i,int j){
   float lat=(j/28.f-.5f)*PI,lon=i*(TW/56.f);
   return V(cosf(lon)*cosf(lat),sinf(lat),sinf(lon)*cosf(lat));
  };
  for(int j=0;j<28;j++)for(int i=0;i<56;i++){
   V a=pt(i,j),b=pt(i+1,j),c=pt(i+1,j+1),d=pt(i,j+1);
   shape.insert(shape.end(),{a,b,c,a,c,d});
  }
  verts=int(shape.size());
  glGenVertexArrays(1,&vao);glBindVertexArray(vao);glGenBuffers(1,&buf);glBindBuffer(GL_ARRAY_BUFFER,buf);
  glBufferData(GL_ARRAY_BUFFER,shape.size()*sizeof(V),shape.data(),GL_STATIC_DRAW);attrib(0,3,sizeof(V),0);
 }
 void add(const M& transform,V glow,V local,float life,int type=0){
  if(waves.size()<40)waves.push_back({transform,glow,local,life,type});
 }
 void draw(){
  if(waves.empty())return;
  layer.use();layer.set("vp",cam.vp);
  glBindVertexArray(vao);
  for(auto& field:waves){
   layer.set("m",field.m);layer.set("contact",field.contact);layer.set("k",field.age);
   layer.set("energy",field.color);layer.set("kind",field.kind);
   layer.set("observer",V(inverse(field.m)*V4(cam.eye,1)));
   glDrawArrays(GL_TRIANGLES,0,verts);
  }
  waves.clear();
 }
}deflectors;
