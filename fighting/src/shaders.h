#pragma once
const string fullVS=R"gl(#version 450 core
out vec2 uv;
void main(){uv=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(uv*2.-1.,1,1);}
)gl";
const string skyFS=R"gl(#version 450 core
in vec2 uv;
out vec4 color;
uniform mat4 back;
uniform vec3 sun,planet,moon,tint;
uniform sampler2D stars,base,cloud,night,luna,field,belt;
uniform float slip;
const vec3 orbitNormal=vec3(.331042,.877458,.346642);
uniform int sector;
uniform float t;
const float pi=3.14159265;
vec2 polar(vec3 v){return vec2(atan(v.z,v.x)/(2.*pi)+.5,acos(clamp(v.y,-1.,1.))/pi);}
vec3 orb(vec3 rd,vec3 center,float radius,vec3 bg,bool small){
 float dt=dot(center,rd);if(dt<=0.)return bg;
 float b=length(rd*dt-center)/radius;
 float at=small?.002:.0062;
 float limb=exp(-abs(b-1.)/at);
 vec3 rim=small?vec3(.15,.19,.26):sector==0?vec3(.14,.42,.84):sector==1?vec3(.94,.32,.108):vec3(.99,.72,.43);
 vec3 light=vec3(1.12,.976,.86);
 float dusk=clamp(dot(normalize(dt*rd-center),sun)*1.9+.26,.026,1.);
 if(b>1.)return bg+rim*(limb*1.08+pow(limb,.26)*.178)*dusk*smoothstep(0.,.29,dt);
 float h=sqrt(max(0.,1.-b*b));
 vec3 n=normalize((dt-radius*h)*rd-center);
 float ndl=dot(n,sun);
 vec2 st=polar(normalize(vec3(n.y+.25*n.x,n.z*.76-n.x*.65,n.x*.76+n.z*.65)));
 st.x+=small?.68:sector==0?.32:sector==1?.4:.29;
 if(sector==3&&!small){
  vec3 axis=normalize(orbitNormal);
  vec3 equator=normalize(cross(axis,vec3(0,0,1)));
  st=polar(vec3(dot(n,equator),dot(n,axis),dot(n,cross(equator,axis))));
 }
 if(sector==2&&!small)st=polar(normalize(n+vec3(-n.y*.32,n.x*.32,0)))+vec2(.65,0.);
 vec3 albedo=small?texture(luna,st).rrr:texture(base,st).rgb;
 vec3 col=pow(albedo,vec3(2.1))*light*(max(0.,ndl)*1.16+.025);
 if(small)return col*.63+vec3(.008,.01,.019);
 if(sector==0){
  vec2 cq=st+vec2(t*.000044,.005);
  vec2 uv2=vec2(cq.x*6.+.123,.50+.30*sin(cq.y*21.71+1.66));
  float breakup=texture(cloud,uv2).r;
  float cl=texture(cloud,cq).r*.66+breakup*.63;
  float sh=texture(cloud,cq+vec2(.00027,-.00053)).r*.83+texture(cloud,uv2+vec2(.0021,-.0033)).r*.54;
  float micro=texture(field,cq*vec2(32.,16.)).r;
  cl=clamp(cl*(.7+micro*.54),0.,1.);
  float spec=pow(max(dot(reflect(rd,n),sun),0.),83.)*(.34+.46*smoothstep(.02,.2,albedo.b-albedo.r));
  vec3 city=texture(night,st).rgb;
  col*=vec3(.39,.46,.66);
  col+=vec3(.008,.028,.069)*(ndl*.55+.57)+spec*light*.4;
  col*=1.-sh*.67;
  col=mix(col,vec3(.9,.957,1.)*(max(ndl,0.)*.66+.022)*(.77+.23*cl),cl);
  col+=city*city*vec3(2.17,1.06,.41)*(1.-smoothstep(-.24,.06,ndl))*(1.-cl*.66);
  col+=vec3(.0018,.003,.007);
 }else{
  vec3 detail=texture(field,st*vec2(27.,13.)).rgb;
  col*=.66+.42*detail.g;
  col+=vec3(.012,.009,.009);
 }
 if(sector==3){
  vec3 axis=normalize(orbitNormal);
  float u=-dot(n,axis)/dot(sun,axis);
  float shade=(length(n+sun*u)-1.115)/1.211;
  if(u>0.&&shade>0.&&shade<1.)col*=1.-.86*textureLod(belt,vec2(shade,.5),2.).a;
  col+=vec3(.002,.011,.025)*(1.-max(ndl,0.));
 }
 float haze=pow(1.-h,3.);
 vec3 dawn=mix(rim,vec3(1.,.32,.115),.64*exp(-abs(ndl)*13.));
 col=mix(col,dawn*(.41*dusk+.036),haze*.76);
 col+=dawn*limb*(1.16*dusk+.014);
 return col;
}
void main(){
 vec3 rd=normalize((back*vec4(uv*2.-1.,1,1)).xyz);
 vec2 pp=polar(rd);
 vec3 star=texture(stars,pp).rgb;
 vec3 g=normalize(rd+vec3(.28*rd.y,-.28*rd.x,0.));
 vec2 u=polar(g)*vec2(4.,2.);
 vec4 a=texture(field,u*.5);
 vec4 m=texture(field,u+vec2(a.g,a.a)*.23);
 vec3 neb=mix(vec3(.026,.061,.132),tint*.103,smoothstep(.32,.72,a.b));
 float stripe=exp(-abs(g.y-.23+a.a*.36-.18)*3.6);
 vec3 col=vec3(.0014,.0022,.0054)+neb*(.11+pow(a.r*m.r,1.5)*3.3)*stripe;
 col+=star*star*(1.3+star.g*2.);
 col=orb(rd,moon,1.,col,true);
 col=orb(rd,planet,1.,col,false);
 if(sector==3){
  vec3 axis=normalize(orbitNormal);
  float denom=dot(rd,axis);
  float at=dot(planet,axis)/(denom<0.?min(-.00001,denom):max(.00001,denom));
  vec3 p=rd*at-planet;
  float b=(length(p)-1.115)/1.211;
  float dt=dot(planet,rd);
  float h=1.-dot(planet,planet)+dt*dt;
  float cover=dt-sqrt(max(0.,h));
  float lod=clamp(log2(max(.1,fwidth(b)*4096.)),.29,5.6);
  if(at>0.&&b>0.&&b<1.&&(h<0.||cover<=0.||at<cover)){
   float off=dot(sun,-p);
   float shadow=off>0.?smoothstep(.978,1.035,length(p+sun*off)):1.;
   vec4 ring=textureLod(belt,vec2(b,.499),lod);
   float m=1.-pow(max(0.,1.-ring.a),clamp(.84/abs(denom),.4,3.1));
   float sheen=.57+.38*smoothstep(1.,2.9,at);
   vec3 bands=(ring.rgb*vec3(1.221,1.056,.886)*sheen+.034)*(.037+.96*shadow);
   bands+=vec3(.012,.028,.053)*(1.-shadow);
   col=mix(col,bands,m);
  }
 }
 float s=length(rd-sun);
 col+=vec3(1.,.79,.56)*(.00048/(s*s+.0003)+.049*exp(-s*4.)+12.*exp(-s*90.)+35.*(1.-smoothstep(.008,.011,s)));
 if(slip>0.){
  vec2 screen=vec2((uv.x-.5)*1.77778,uv.y-.5);
  float radial=max(.013,length(screen));float azimuth=atan(screen.y,screen.x)/pi;
  vec2 cur=vec2(azimuth,.067/radial+t*.806);
  vec4 dust=texture(field,cur*vec2(2.5,.359));
  vec4 vortex=texture(field,cur*vec2(1.5,.18)+.173*dust.ra);
  vec3 cloud=mix(vec3(.019,.107,.352),vec3(.027,.863,.917),pow(vortex.b,2.6));
  float ripple=.9+.35*sin(.9/radial+11.*t+dust.a*2.7);
  vec3 sky=cloud*(.135+pow(vortex.r*dust.a,2.)*7.6)*ripple;
  sky+=vec3(.9,1.3,1.6)*.00043/(radial*radial+.00012);
  col=mix(col,sky,slip);
 }
 color=vec4(max(col,0.),1.);
}
)gl";
const string hullVS=R"gl(#version 450 core
invariant gl_Position;
layout(location=0)in vec3 p;
layout(location=1)in vec3 n;
layout(location=2)in vec3 c;
layout(location=3)in float surface;
layout(location=4)in mat4 model;
layout(location=8)in vec4 mark;
uniform mat4 vp;
out vec3 pos,normal,base;
out vec4 objectPt;
out vec3 objectN;
out vec2 tile;
flat out float kind;
flat out vec4 flags;
void main(){
 pos=(model*vec4(p,1)).xyz;
 gl_ClipDistance[0]=pos.y+5.1;
 normal=normalize(mat3(model)*n);
 vec3 a=abs(n);
 objectPt=vec4(p,n.y);objectN=n;
 tile=(a.y>=a.x&&a.y>=a.z?p.xz:(a.x>a.z?p.zy:p.xy))*(mark.y>=16.?.0063:mark.y>=10.?.048:mark.y);
 base=c;kind=surface;flags=mark;
 gl_Position=vp*vec4(pos,1.);
}
)gl";
const string shadowVS=R"gl(#version 450 core
invariant gl_Position;
layout(location=0)in vec3 p;
layout(location=4)in mat4 model;
uniform mat4 vp;
void main(){gl_Position=vp*model*vec4(p,1);}
)gl";
const string shadowFS="#version 450 core\nvoid main(){}";
const string hullFS=R"gl(#version 450 core
layout(early_fragment_tests) in;
in vec3 pos,normal,base;
in vec4 objectPt;
in vec3 objectN;
in vec2 tile;
flat in float kind;
flat in vec4 flags;
out vec4 color;
uniform vec3 eye,sun,tint,keyCol,fillCol;
uniform sampler2D plates,field,reflection,paintMask,terrain,spaceMap,lcd;
uniform vec3 sphere;
uniform sampler3D volume;
float cavityAO(int i,vec3 n){
 float scale=i<6?24.:i==8?1552.:i==13?1280.:i==14?1460.:988.;
 vec3 p=objectPt.xyz/scale+.5;
 vec3 at=(p+vec3(i%4,i/4,0))/vec3(4,4,1);
 vec3 stepN=n/(vec3(4,4,1)*192.);
 float a=textureLod(volume,at+stepN*2.3,1.11).r;
 float b=textureLod(volume,at+stepN*4.5,2.17).r;
 float c=textureLod(volume,at+stepN*8.7,3.09).r;
 return clamp(1.13-.57*a-.84*b-1.12*c,.37,1.);
}
vec2 pano(vec3 v){return vec2(atan(v.z,v.x)/6.2831853+.5,acos(clamp(v.y,-1.,1.))/3.14159265);}
vec3 reflectSky(vec3 ray,vec3 dir){
 vec3 stars=textureLod(spaceMap,pano(ray),1.8).rgb;
 float plane=dot(ray,sphere);
 vec3 tang=plane*ray-sphere;
 float disc=length(tang);
 float h=sqrt(max(0.,1.-disc*disc));
 vec3 n=normalize(tang-ray*h);
 vec3 ground=textureLod(terrain,pano(n)+vec2(.35,0.),3.45).rgb;
 float s=max(0.,dot(n,dir));
 vec3 planet=ground*ground*(.114+.94*s)+vec3(.023,.057,.126);
 vec3 sky=vec3(.004,.009,.022)+stars*stars*.96;
 float visibility=smoothstep(0.,.23,plane);
 vec3 col=mix(sky,planet,visibility*(1.-smoothstep(.977,1.021,disc)));
 col+=visibility*exp(-abs(disc-1.)*49.)*vec3(.34,.58,.91)*(.36+s);
 float glint=max(dot(ray,dir),0.);
 col+=vec3(1.42,1.11,.8)*(pow(glint,13.)*.5+pow(glint,152.)*4.+pow(glint,773.)*26.);
 return col;
}
uniform int hangar,zone;
uniform vec2 resolution;
uniform sampler2DShadow depth1,depth2;
uniform mat4 shadow1,shadow2;
uniform vec4 lamps[8],flare[8],avionics;
uniform int lightCount;
uniform float t;
float occlusion(vec3 p,vec3 n){
 vec3 s=(shadow1*vec4(p+n*.035,1)).xyz*.5+.5;
 if(min(s.x,s.y)>.003&&max(s.x,s.y)<.997&&s.z>0.&&s.z<1.){
  s.z-=.00027;
  return (texture(depth1,s+vec3(.00039,.00026,0))+texture(depth1,s+vec3(-.00026,.00039,0))+texture(depth1,s+vec3(.00026,-.00039,0))+texture(depth1,s+vec3(-.00039,-.00026,0)))*.25;
 }
 s=(shadow2*vec4(p+n*.56,1)).xyz*.5+.5;
 return min(s.x,s.y)<.001||max(s.x,s.y)>.999||s.z<=0.||s.z>=1.?1.:texture(depth2,s-vec3(0,0,.00048));
}
void main(){

 vec3 v=eye-pos;float dist=length(v);v/=max(.001,dist);
 vec3 n=normalize(normal);
 if(kind< -6.5){
  vec2 st=base.xy;
  vec3 pix=texture(lcd,st).rgb;
  float fill=.945+.055*sin(st.y*628.318);
  vec3 r=reflect(-v,n);
  float bright=pow(max(dot(r,sun),0.),9.);
  vec3 coat=vec3(.046,.106,.15)*(.53+.47*abs(r.x))*pow(1.-abs(dot(v,n)),1.4);
  color=vec4(pow(max(pix,vec3(.0)),vec3(1.94))*fill*1.27+coat+.052*bright+vec3(.002,.004,.012),1.);
  return;
 }
 if(dot(n,v)<0.)n=-n;
 vec3 dx=dFdx(pos),dy=dFdy(pos);
 vec2 ux=dFdx(tile),uy=dFdy(tile);
 vec3 T=dx*uy.y-dy*ux.y,B=dy*ux.x-dx*uy.x;
 float signD=sign(ux.x*uy.y-ux.y*uy.x);
 vec4 tex=texture(plates,tile);
 vec4 grit=texture(field,tile*2.58);
 vec3 col;
 if(kind>0.){
  float fire=kind>8.?(.96+.11*sin(43.*t+pos.z)):1.;
  col=base*kind*fire*flags.z;
  if(kind>=30.)col=base*(fract(kind)<=avionics[int(kind/10.)-3]?2.66:.026);
 }else{
  bool rock=kind< -2.5,window=kind<-.5&&kind> -1.5;
  if(rock){
   vec3 p=objectPt.xyz*.96;
   vec3 na=abs(objectN);
   na=na*na;na=na*na;na/=max(dot(na,vec3(1.)),.0001);
   vec4 rx=texture(field,p.zy);
   vec4 ry=texture(field,p.xz);
   vec4 rz=texture(field,p.xy);
   grit=rx*na.x+ry*na.y+rz*na.z;
   grit.rg=mix(grit.rg,texture(field,p.xy*4.3+vec2(p.z)).rg,.38);
  }
  bool craft=flags.y>=10.&&flags.y<16.;
  int model=int(flags.y)-10;
  vec2 norm=rock?(grit.xy-.5)*1.94:(tex.rg-.5)*(craft?.66:.92);
  if(!window)n=normalize(n+(T*norm.x+B*norm.y)*signD*inversesqrt(max(max(dot(T,T),dot(B,B)),1e-18)));
  vec3 r=reflect(-v,n);
  float nv=max(dot(n,v),0.),nl=max(dot(n,sun),0.);
  float rough=rock?.81:window?.11:clamp(.39+(tex.a-.5)*.6,.2,.77);
  float fres=pow(1.-nv,4.);
  float oc=nl>.001?occlusion(pos,n):0.;
  float ao=window?1.:rock?.355+.99*grit.b:clamp(tex.b*1.57+.11,.12,1.14);
  float dirt=smoothstep(.32,.91,grit.r*.71+texture(field,tile*.78).b*.54);
  if(!window&&!rock)ao*=1.-dirt*.31;
  vec3 pigment=base;
  if(rock)pigment*=mix(vec3(.72,.74,.78),vec3(1.16,1.12,1.09),smoothstep(.16,.83,grit.a));
  if(model>=6&&model<15&&!window){
   // Separate the large cast sections from the fine plating. The macro
   // level survives at distance and breaks up the repetitive silhouettes.
   vec4 macro=texture(plates,tile*.173+vec2(.31,.17));
   float panel=smoothstep(.32,.73,macro.b);
   float patina=smoothstep(.15,.71,grit.a);
   float accent=fract(flags.y);
   ao=mix(1.,ao,.54)*(.71+.41*panel);
   rough=clamp(.38+.39*(tex.a-.5)+.27*(macro.a-.5)-.044*patina,.29,.71);
   vec3 solid=model==6||model==9||model==10?vec3(.84,.9,.97):vec3(.795,.735,.823);
   pigment*=mix(vec3(.76,.78,.84),solid*1.14,.32+.52*panel+.26*patina);
   pigment=mix(pigment,pigment.bgr,accent*.14);
   float livery=step(.262,accent);
   if(model==6||model==10||model==9){
    if(base.r>1.81*base.g&&base.r>.57)pigment=mix(pigment,vec3(.153,.517,.662),livery*.86);
    if(model==9&&base.r>.66&&base.g>.46&&base.b<.29)pigment=mix(pigment,vec3(.882,.346,.16),livery);
   }else if(model==7||model==11){
    if(base.r>base.g*1.89)pigment=mix(pigment,vec3(.827,.352,.125),livery*.66);
   }
  }
  if(rock&&zone==3){
   float inclusion=smoothstep(.18,.81,grit.a*.6+grit.g*.43);
   pigment=mix(vec3(.175,.263,.364),vec3(.851,.927,.956),inclusion);
   rough=mix(.23,.62,grit.b);
  }
  if(craft&&!window){
   ao=mix(1.,ao,.61);
   float variant=fract(flags.y);
   if(variant>.46&&model<3){
    // Livery is defined on the 3D hull, including the sides of the nacelles
    // and the vertical stabilizers. The decal layer stays aligned in all LODs.
    vec3 q=objectPt.xyz;
    float x=abs(q.x);
    float value=dot(base,vec3(.31,.56,.13));
    bool trim=model==0?base.r>base.g*1.95:model==1?base.g>base.r*2.33:base.r>base.b*1.8&&base.g>.42;
    bool body=value>.521||(model==2&&base.g>base.r&&base.g>base.b*1.12&&base.g>.323);
    if(body||trim){
     float shade=trim?.98:clamp(.55+.58*value,.55,1.09);
     float w=clamp(length(fwidth(q))*.68,.008,.134);
     float diagonal=x*.91+q.z*.31+q.y*.13;
     if(variant<.57){
      // Nocturne: pearlescent blue, split chevrons, phosphor blue tips.
      float wedge=abs(q.z-x*.57+3.61-float(model)*.68);
      float slash=1.-smoothstep(.147-w,.147+w,abs(diagonal-6.12));
      float twin=1.-smoothstep(.068-w,.068+w,abs(diagonal-5.62));
      vec3 shell=mix(vec3(.09,.159,.254),vec3(.243,.352,.46),smoothstep(2.44,2.48,wedge));
      shell=mix(shell,vec3(.367,.658,.866),1.-smoothstep(.097,.134,abs(wedge-2.47)));
      shell=mix(shell,vec3(.139,.823,1.),max(slash,twin));
      pigment=(trim?vec3(.258,.557,.82):shell)*shade;
      rough*=.71;
     }else if(variant<.69){
      // Vermilion: rally bands, red enamel spine and black chequered tips.
      float lane=abs(diagonal-4.84-.18*float(model));
      float flag=mod(floor((q.z+.17)*2.1)+floor(x*2.1),2.);
      float check=smoothstep(6.28-w,6.28+w,x)*mix(flag,.5,smoothstep(.059,.18,w));
      vec3 shell=mix(vec3(.854,.117,.067),vec3(.343,.033,.073),smoothstep(2.46,2.54,x+.31*q.z));
      shell=mix(shell,vec3(.95,.91,.783),1.-smoothstep(.49-w,.49+w,lane));
      shell=mix(shell,vec3(.06,.092,.123),check);
      pigment=(trim?vec3(.929,.683,.233):shell)*shade;
      rough*=.83;
     }else{
      // Whiteout: irregular patterned plates and a cobalt recognition band.
      vec3 grid=floor(q*vec3(1.81,1.65,1.32));
      float cell=fract(dot(grid,vec3(.731,.461,.622))+floor(grid.x*.48)*.311+floor(grid.z*.333)*.83);
      float panelMask=smoothstep(.11,.58,q.y+.46*q.x*.21-.24*q.z);
      vec3 shell=mix(vec3(.937,.984,1.),vec3(.486,.636,.718),step(.63,cell)*panelMask);
      shell=mix(shell,vec3(.246,.388,.55),step(.858,cell)*panelMask);
      shell=mix(shell,vec3(.13,.246,.602),1.-smoothstep(.153-w,.153+w,abs(diagonal-7.14)));
      pigment=(trim?vec3(.089,.188,.375):shell)*shade;
     }
    }
   }else if(variant>.06){
    if(model==0&&base.r>base.g*2.1)pigment=variant<.19?vec3(.133,.46,.71):variant<.31?vec3(.94,.69,.19):vec3(.85,.21,.11);
    if(model==1&&base.g>base.r*2.6)pigment=variant<.19?vec3(.27,.51,.93):variant<.31?vec3(.66,.89,.84):vec3(.22,.77,.72);
    if(model==2&&base.r>.64&&base.b>.36)pigment*=variant<.19?vec3(.79,.87,1.25):vec3(.91,1.,1.16);
    if(model>=3)pigment*=vec3(.79+variant*1.16,.72+variant,1.);
   }
   float edge=smoothstep(.083,.29,length(tex.rg-.5));
   float wear=edge*smoothstep(.51,.76,grit.g)*.72;
   pigment=mix(pigment,vec3(.67,.66,.64),wear);
   if(model<=2&&objectPt.y>-.935){
    vec2 atlas=objectPt.xz*.025+vec2(.25)+vec2(model%2,model/2)*.5;
    vec4 art=texture(paintMask,atlas);
    if(variant>.46&&variant<.69&&dot(art.rgb,vec3(.333))<.4)art.rgb=mix(art.rgb,vec3(.776,.862,.922),.83);
    pigment=mix(pigment,art.rgb,art.a*smoothstep(.38,.86,objectPt.w)*(.991-.63*wear));
   }
  }
  if(kind< -1.5&&!rock&&hangar>0){
   float lane=(zone==0?0.:zone==1?-20.:20.);
   vec2 atlas=vec2(.75)+vec2(lane+clamp(objectPt.x,-8.2,8.2),mod(objectPt.z+32.,64.)-32.)/128.;
   vec4 art=texture(paintMask,atlas);
   pigment=mix(pigment,art.rgb,art.a*.85);
  }
  if(model>=0&&model<15&&!window&&dist<(craft?118.:2210.)){
   vec3 localN=normalize(objectN)*sign(dot(normal,v));
   float influence=1.-smoothstep(.63,1.,dist/(craft?118.:2210.));
   ao*=mix(1.,cavityAO(model,localN),influence*.82);
  }
  vec3 albedo=pow(max(pigment,0.),vec3(2.08))*ao;
  vec3 fill=mix(fillCol,vec3(.066,.089,.145),.5+.5*n.y);
  vec3 env=mix(fillCol,vec3(.018,.032,.085),smoothstep(-.35,.14,r.y));
  env+=keyCol*(pow(max(dot(r,sun),0.),8.)*.89+.42*exp(-abs(r.y+.17)*10.));
  float power=1.55/pow(rough,3.35);
  vec3 spec=(window?vec3(.39):rock?vec3(.018):vec3(.056)+albedo*.12);
  vec3 f=mix(spec,vec3(.87),fres);
  float highlight=pow(max(dot(normalize(v+sun),n),0.),power)*(.25+power*.041);
  col=albedo*(fill+keyCol*nl*oc)*ao+f*(env*(1.2-rough*.51)+keyCol*highlight*nl*oc)*ao;
  col+=vec3(.025,.047,.096)*pow(max(dot(n,normalize(vec3(-.52,.65,.45))),0.),3.)*(.55+albedo)*ao;
  for(int i=0;i<lightCount;i++){
   vec3 l=lamps[i].xyz-pos;float d2=max(dot(l,l),.0001);
   if(d2*lamps[i].w*lamps[i].w>=1.)continue;
   float lum=max(0.,1.-sqrt(d2)*lamps[i].w);
   l*=inversesqrt(d2);
   float shine=pow(max(dot(r,l),0.),mix(54.,8.,rough));
   col+=flare[i].rgb*lum*lum*(albedo*(.13+max(dot(n,l),0.))+f*(.18+shine*4.));
  }
  if(window){
   vec3 mirror=reflectSky(r,sun);
   float film=pow(1.-clamp(nv,0.,1.),2.53);
   vec3 coat=mix(vec3(.25,.68,.98),vec3(1.12,.719,.43),film);
   vec3 inside=vec3(.004,.011,.022)+vec3(.032,.119,.16)*pow(grit.g,2.2)*(.25+.74*nl);
   float frame=exp(-pow(abs(objectPt.z+(model==1?2.84:model==2?3.12:2.48))*4.,2.));
   col=inside*(1.-.68*frame)+mirror*coat*(.54+film*.8)*(.57+.43*oc);
   col+=vec3(.12,.28,.51)*film+vec3(.159,.096,.035)*pow(film,6.);
   col+=vec3(.159,.551,.827)*.082*exp(-abs(objectPt.x)*6.)*smoothstep(.5,.82,grit.g);
  }
  if(kind< -1.5&&!rock)col+=(zone==2?vec3(.098,.37,.89):vec3(.86,.29,.056))*(1.5*pow(max(0.,cos(pos.x*.484)),35.)+.06)*(.11+pow(1.-nv,2.))*ao;
  col+=flags.x*vec3(.93,.095,.009)*(.28+grit.x*grit.x);
  col+=flags.w*vec3(.88,.47,.153);
 }
 if(hangar>0&&pos.z>1824.&&pos.z<2250.&&abs(pos.x)<63.&&pos.y<46.){
   float stripe=pow(abs(cos((pos.z-11.)*.17453292)),6.);
   if(kind<=0.)col*=vec3(.32,.31,.335)+vec3(.26,.185,.124)*stripe;
   else col*=.71;
   col+=vec3(.16,.09,.038)*max(0.,normal.y)*stripe*.27;
   if(kind< -1.5&&kind> -2.5&&hangar==1){
    vec2 st=gl_FragCoord.xy/resolution;
    vec2 a=vec2(.00028,.0068);
    st.x+=(tex.g-.5)*.013;
    st.y+=(tex.r-.5)*.029;
    vec3 b=texture(reflection,st).rgb*.36;
    b+=(texture(reflection,st+a).rgb+texture(reflection,st-a).rgb)*.22;
    b+=(texture(reflection,st+a*2.).rgb+texture(reflection,st-a*2.).rgb)*.1;
    col+=b*vec3(.29,.31,.35)*(.73+grit.r*.46)*(.49+.49*pow(1.-abs(v.y),2.));
   }
  }
  float haze=1.-exp(-dist*.000054);
 col=mix(col,vec3(.052,.089,.148)*.72+tint*.03,haze);
 color=vec4(max(col,vec3(0)),1.);
}
)gl";

const string glowFS=R"gl(#version 450 core
in vec2 uv;out vec4 color;
uniform sampler2D src;
uniform vec2 stepUV;
uniform float threshold;
void main(){
 vec2 d=stepUV;
 vec3 c=texture(src,uv).rgb*4.;
 c+=(texture(src,uv+vec2(0,d.y)).rgb+texture(src,uv-vec2(0,d.y)).rgb+texture(src,uv+vec2(d.x,0)).rgb+texture(src,uv-vec2(d.x,0)).rgb)*2.;
 c+=texture(src,uv+d).rgb+texture(src,uv-d).rgb+texture(src,uv+vec2(d.x,-d.y)).rgb+texture(src,uv+vec2(-d.x,d.y)).rgb;
 c*=.0625;
 float l=max(c.r,max(c.g,c.b));
 color=vec4(min(vec3(22.),c*(1.-threshold+threshold*smoothstep(.2,1.48,l))),1.);
}
)gl";
const string postFS=R"gl(#version 450 core
in vec2 uv;out vec4 color;
uniform sampler2D src,b0,b1,b2,b3,b4,zbuf,scattering;
uniform float radiance,exposure;
uniform vec2 pixel;
uniform float clip;
float depthAt(vec2 st){return clip/max(1.-textureLod(zbuf,st,0.).x,1.e-7);}
float cavity(float z){
 if(z>4300.)return 1.;
 float radius=clamp(184./z+7.,6.,20.);
 float total=0.;
 for(int i=0;i<6;i++){
  float a=float(i)*2.39996;
  vec2 d=vec2(cos(a),sin(a))*pixel*radius*(.15+.16*float(i));
  float delta=(z-depthAt(uv+d))/z;
  float opposite=(z-depthAt(uv-d))/z;
  float edge=max(abs(delta),abs(opposite));
  float ao=smoothstep(.0004,.031,delta+opposite)*(1.-smoothstep(.042,.16,edge));
  total+=ao;
 }
 return 1.-total*.087;
}
uniform float clock,zoom,impact,fade,film,quality,shock;

vec3 curve(vec3 c){
 c=max(vec3(0.),c-.002);
 vec3 t=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14);
 return pow(clamp(t,0.,1.),vec3(.45455));
}
float luma(vec3 c){return dot(c,vec3(.25,.60,.15));}
void main(){
 vec2 d=uv-.5;float r=dot(d,d);
 vec3 c=texture(src,uv).rgb;
 if(quality>.5){
  float a=luma(texture(src,uv+pixel*vec2(-.66,-.66)).rgb);
  float b=luma(texture(src,uv+pixel*vec2(.66,-.66)).rgb);
  float g=luma(texture(src,uv+pixel*vec2(-.66,.66)).rgb);
  float h=luma(texture(src,uv+pixel*.66).rgb);
  float mx=max(max(a,b),max(g,h)),mn=min(min(a,b),min(g,h));
  if(mx-mn>.18*mx+.014){
   vec2 edge=vec2(g+h-a-b,a+g-b-h);
   vec2 e=clamp(edge/(min(abs(edge.x),abs(edge.y))+.0625*(a+b+g+h)+.006),-4.,4.)*pixel;
   c=.4*c+.3*(texture(src,uv-e*.27).rgb+texture(src,uv+e*.27).rgb);
  }
 }
 if(quality>1.5)c*=cavity(depthAt(uv));
 if(zoom>.03){
  vec2 delta=d*r*.021*zoom;
  for(int k=1;k<=5;k++)c+=texture(src,uv-delta*float(k)).rgb;
  c/=6.;
 }
 vec3 b=texture(b0,uv).rgb*.19+texture(b1,uv).rgb*.24+texture(b2,uv).rgb*.21+texture(b3,uv).rgb*.18+texture(b4,uv).rgb*.25;
 b+=.061*(texture(b3,uv+vec2(.037,0)).rgb+texture(b3,uv-vec2(.037,0)).rgb);
 c+=b*.267;
 if(radiance>.5)c+=texture(scattering,uv).rgb;
 c*=1.-.94*r;
 c+=impact*r*vec3(.98,.042,.012);
 c=curve(c*(1.12*exposure));
 c=mix(vec3(luma(c)),c,1.055);
 c+=vec3(-.001,.002,.009)*(1.-c);
 float grain=fract(52.982*fract(dot(gl_FragCoord.xy+clock,vec2(.06711,.00584))));
 c+=(grain-.5)*(.012+.014*film);
 color=vec4(mix(c,vec3(.772,.936,1.),shock)*fade,1.);
}
)gl";
const string fxVS=R"gl(#version 450 core
layout(location=0)in vec3 pos;
layout(location=1)in vec2 st;
layout(location=2)in vec4 tint;
layout(location=3)in vec3 data;
uniform mat4 vp;centroid out vec2 uv;out vec4 col;flat out vec3 cfg;
void main(){uv=st;col=tint;cfg=data;gl_Position=vp*vec4(pos,1.);}
)gl";
const string fxFS=R"gl(#version 450 core
centroid in vec2 uv;in vec4 col;flat in vec3 cfg;
uniform float pulseLevel;
out vec4 color;
uniform sampler2D field;
void main(){
 float l=length(uv),s=cfg.y,seed=cfg.z;
 int k=int(cfg.x);
 if(k==0){
  float g=exp(-l*l*6.)*.42+exp(-l*l*37.)*.7;
  color=col*g;
 }else if(k==9){
  float y=uv.y*uv.y;
  color=col*(.81*exp(-y*5.7)+.255*exp(-y*24.));
 }else if(k==8){color=col*exp(-uv.y*uv.y*4.7)*(1.-.49*smoothstep(.92,1.,abs(uv.x)));
 }else if(k==1){
  float r=abs(uv.y);
  float g=exp(-r*r*7.)*.25+exp(-r*r*64.)*.86;
  color=vec4(col.rgb*g,col.a)*(1.-smoothstep(.67,1.,abs(uv.x)));
 }else if(k==2){
  float v=clamp(.5-.5*uv.x,0.,1.);
  float y=uv.y/(.16+.84*pow(v,.78));
  float m=texture(field,uv*vec2(.19,.37)+vec2(seed-s,.1)).r;
  y+=.21*(m-.5);
  float diamond=.93+.14*cos(27.*v);y*=diamond;
  color=col*(exp(-y*y*5.)*.82+exp(-y*y*32.)*1.65)*pow(v,1.27)*(.44+m*.91);
 }else if(k==3||k==4){
  if(l>1.)discard;
  vec2 q=uv*(.32-.09*s)+seed;
  vec4 a=texture(field,q+vec2(0,s*.13));
  vec4 b=texture(field,q*2.4+.29*a.gr+vec2(.37*s,-s*.3));
  float den=(1.-l)*1.32+.58*(a.r-.5)+.78*(b.b-.5)+.26*(b.g-.5);
  float alpha=smoothstep(.03,.49,den)*(1.-smoothstep(.76,1.,l))*(1.-smoothstep(.46,1.,s));
  float heat=clamp(den*1.16+.62*b.r-s*1.83+.056,0.,1.);
  vec4 plume=texture(field,q*5.62+b.gb*.57+vec2(s*.43,s*.18));
  float grit=plume.g*.83+plume.a*.17;
  heat=clamp(heat+(grit-.52)*.48,0.,1.);
  float flameEdge=pow(clamp((1.-s)*(1.-l*.45)+.36*(plume.r-.51),0.,1.),1.6);
  vec3 flame=vec3(3.92,.784,.049)*pow(heat,3.)+vec3(3.7,2.6,.911)*pow(heat,13.)*flameEdge+vec3(.61,.067,.002)*heat;
  vec3 soot=mix(vec3(.026,.024,.033),vec3(.081,.071,.072),smoothstep(.29,.74,grit+uv.y*.21))*(.33+a.g*b.r*2.3);
  soot+=exp(-abs(den-.24)*7.)*vec3(.118,.081,.058)*grit;
  alpha*=.79+.21*smoothstep(.08,.32,den+plume.g-.53);
  color=vec4((soot+(k==3?flame:vec3(0)))*col.rgb,alpha*col.a);
 }else if(k==5){
  float g=exp(-abs(l-.79)*52.)+.15*exp(-abs(l-.79)*13.);
  color=col*g;
 }else{
  float g=exp(-abs(uv.y)*11.)*pow(clamp(1.-abs(uv.x),0.,1.),2.);
  color=col*g;
 }
 if(k==3||k==5||k==6)color.rgb*=pulseLevel;
 if(k==0)color.rgb*=mix(.12,1.,pulseLevel);
 if(k==1)color.rgb*=mix(.55,1.,pulseLevel);
}
)gl";
