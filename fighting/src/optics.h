#pragma once
// Radiance of the solar disk, masked by geometry and scattered across the lens.
const string opticsFS=R"gl(#version 450 core
in vec2 uv;out vec4 color;
uniform vec2 solar;
uniform sampler2D zbuf;
uniform float aspect;
const vec3 warm=vec3(1.,.672,.34);
float clearDisk(vec2 p){
 return smoothstep(.999991,.9999998,textureLod(zbuf,p,0.).r);
}
void main(){
 float occ=0.;
 vec2 shape=vec2(aspect,1.);
 for(int i=0;i<12;i++){
  float k=float(i),a=2.4*k;
  occ+=clearDisk(solar+.011*sqrt(k/12.)*vec2(cos(a),sin(a))/shape);
 }
 occ/=12.;
 vec2 q=(uv-solar)*shape;
 float d=length(q);vec2 axis=(solar-.5)*shape;
 vec3 col=vec3(0.);
 if(d<.58){
  float radiance=0.;
  float shift=fract(79.16*fract(dot(gl_FragCoord.xy,vec2(.0741,.01533))));
  for(int i=0;i<18;i++){
   float r=(float(i)+shift)/18.;
   radiance+=clearDisk(mix(solar,uv,r*r))*(1.-r*.66);
  }
  radiance/=12.;
  float angle=atan(q.y,q.x);
  float blades=.087*pow(max(cos(angle*8.),0.),17.)+.049*pow(max(cos(angle*16.),0.),6.);
  col+=warm*(radiance*(.132*exp(-d*6.)+.35*exp(-d*16.))+(blades*occ)*exp(-d*13.))*(1.-smoothstep(.38,.58,d));
 }
 vec2 v=(uv-.5)*shape;
 vec3 streak=vec3(1.,.731,.51)*exp(-abs(q.y)*247.-abs(q.x)*3.91)*.34;
 streak+=vec3(.23,.47,.86)*exp(-abs(q.y)*987.-abs(q.x)*2.43)*.42;
 float a=length(v+axis*.786);
 vec3 ghosts=vec3(.042,.067,.092)*(1.-smoothstep(.048,.062,a));
 ghosts+=vec3(.034,.056,.048)*exp(-abs(a-.075)*228.);
 ghosts+=vec3(.087,.041,.025)*(1.-smoothstep(.082,.103,length(v+axis*.613)));
 ghosts+=vec3(.059,.077,.107)*exp(-length(v+axis*.176)*88.);
 ghosts+=vec3(.079,.052,.029)*exp(-abs(length(v+axis*1.13)-.182)*92.);
 ghosts+=vec3(.094,.126,.176)*exp(-abs(length(v-axis*.592)-.016)*203.);
 col+=(streak+ghosts*smoothstep(.11,.51,length(axis))*.69)*occ;
 float rim=1.-smoothstep(.448,.501,max(abs(solar.x-.5),abs(solar.y-.5)));
 color=vec4(col*rim,1.);
}
)gl";
// Frozen-frame lens. Full-resolution spiral gather keeps bright out-of-focus
// engine plumes on their own depth layer and preserves an in-focus silhouette.
const string bokehFS=R"gl(#version 450 core
in vec2 uv;out vec4 color;
uniform sampler2D src,zbuf;
uniform vec2 pixel;
uniform float aperture,focus,clip;
float z(vec2 p){return clip/max(1.-textureLod(zbuf,p,0.).r,.0000005);}
void main(){
 float target=focus>0.?focus:z(vec2(.5));
 float dist=z(uv);
 float amount=clamp((abs(target/dist-1.)-.134)*1.19,0.,1.);
 vec3 center=textureLod(src,uv,0.).rgb;
 if(amount<.035){color=vec4(center,1.);return;}
 vec3 c=vec3(0.);
 float total=0.;
 vec2 ray=vec2(1.,0.);
 float radius=aperture*amount;
 const mat2 spiral=mat2(-.73736888,.67549029,-.67549029,-.73736888);
 for(int i=0;i<80;i++){
  float f=sqrt((float(i)+.5)/80.);
  vec2 v=uv+pixel*ray*radius*f;
  float sampleZ=z(v);
  float weight=1.-smoothstep(.03,.16,(dist-sampleZ)/dist);
  vec3 p=textureLod(src,v,0.).rgb;
  float lum=max(p.r,max(p.g,p.b));
  weight*=.74+.57*smoothstep(.2,2.,lum);
  c+=p*weight;total+=weight;
  ray=spiral*ray;
 }
 color=vec4(mix(center,c/max(total,.0001),smoothstep(.035,.11,amount)),1.);
}
)gl";
