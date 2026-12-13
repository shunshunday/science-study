 // Cube sphere with fixed world-space impact basins at every LOD.
 void rock(){
  int variant=type-ROCK;
  RNG local;local.u=0x13ec551u+variant*316387u;
  struct Basin{V axis;float radius,depth;};
  Basin holes[13];for(auto& h:holes)h={local.dir(),local.v(.09,.37),local.v(.038,.126)};
  V skew=V(local.v(.69,1.33),local.v(.62,1.09),local.v(.67,1.21));
  V facets[6];for(V& q:facets)q=local.dir();
  V tint=rgb(std::array<int,10>{0x796963,0x76727c,0x605555,0x75695b,0x686b71,0x5f5653,0x8e7e74,0x655451,0x796460,0x5e5a58}[variant]);
  auto point=[&](V r){
   V q=normalize(r);float k=variant*4.353f+.41f;
   float f=.975f;
   for(int b=0;b<6;b++){
    float phase=(b*3.219f+k);
    f+=sinf(dot(q,facets[b])*(3.72f*exp2f(b))+phase)*cosf(dot(q,facets[(b+2)%6])*(4.6f+b*2.31f)+k)*(.186f*powf(.587f,float(b)));
   }
   for(auto& h:holes){
    float t=length(q-h.axis)/h.radius;
    if(t<1.52f)f+=h.depth*(.31f*expf(-sq((t-.938f)*5.f))-ease(1.05f-t));
   }
   for(int b=0;b<5;b++)f-=glm::max(0.f,f*dot(facets[b],q)-.758f)*.644f;
   return q*skew*f;
  };
  int n=lod==0?32:lod==1?10:4;
  for(int face=0;face<6;face++){
   V a=(face<2?X:face<4?Y:Z)*(face%2?1.f:-1.f);
   V x=abs(a.y)>.65f?X:Y,y=cross(a,x);
   vector<V> pts,normal;
   for(int j=0;j<=n;j++)for(int i=0;i<=n;i++){
    V u=a+x*(2.f*i/n-1)+y*(2.f*j/n-1);
    V q=point(u);pts.push_back(q);
    if(lod==2){normal.push_back(unit(q));continue;}
    float delta=1.01f/n;
    V N=unit(cross(point(u+x*delta)-point(u-x*delta),point(u+y*delta)-point(u-y*delta)),unit(q));
    normal.push_back(N);
   }
   auto bed=[&](int i,int j,int k){
    V faceN=unit(cross(pts[j]-pts[i],pts[k]-pts[i]));
    for(int h:{i,j,k}){
     V p=pts[h],n=unit(mix(normal[h],faceN,lod==0?.211f:.33f));
     float strata=sinf(dot(p,facets[0])*15+sinf(p.y*8.f)*2.1f+variant);
     float ao=clamp(.79f*length(p/skew)+.192f+.061f*strata,.54f,1.12f);
     v.push_back({p,n,tint*ao,-3});
    }
   };
   for(int j=0;j<n;j++)for(int i=0;i<n;i++){
    int a=j*(n+1)+i,b=a+n+1;
    bed(a,a+1,b+1);bed(a,b+1,b);
   }
  }
 }
