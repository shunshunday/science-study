#pragma once
// A lower-resolution signed field built from each capital ship's actual hull.
// Outside is flood filled, then a 26-neighbour chamfer transform is swept in
// both directions. Distances are stored in eighths of a voxel.
struct ClearanceField{
 static constexpr int w=96,row=w*w,n=row*w;
 vector<short> distance;
 float cell=1,cellInv=1;
 void build(const vector<unsigned char>& source,float scale){
  if(source.size()!=size_t(n)*8)fail("Unexpected collision field dimensions");
  cell=2.f/scale;cellInv=1.f/cell;
  vector<unsigned char> outside(n,0);
  for(int z=0;z<w;z++)for(int y=0;y<w;y++)for(int x=0;x<w;x++){
   int id=(z*w+y)*w+x;
   int k=(z*2*w+y)*4*w+x*2;
   int line=w*2,plane=line*line;
   const auto* q=&source[k];
   if(q[0]|q[1]|q[line]|q[line+1]|q[plane]|q[plane+1]|q[plane+line]|q[plane+line+1])outside[id]=2;
  }
  vector<int> visits;visits.reserve(n);visits.push_back(0);outside[0]=1;
  for(size_t i=0;i<visits.size();i++){
   int j=visits[i];
   // A margin surrounds every model. Treating x and y as linear strides
   // makes wrap-around harmless on the exterior of that empty margin.
   for(int h:{j-1,j+1,j-w,j+w,j-row,j+row})if((unsigned)h<n&&!outside[h]){
    outside[h]=1;visits.push_back(h);
   }
  }
  distance.resize(n);
  for(int i=0;i<n;i++){
   bool exposed=outside[i]==1;
   int d=1200;
   for(int h:{i-1,i+1,i-w,i+w,i-row,i+row}){
    if((unsigned)h<n&&(outside[h]==1)!=exposed){d=4;break;}
   }
   distance[i]=(short)d;
  }
  for(int dir:{1,-1}){
   int off[13]={1,w-1,w,w+1,row-w-1,row-w,row-w+1,row-1,row,row+1,row+w-1,row+w,row+w+1};
   int cost[13]={8,11,8,11,14,11,14,11,8,11,14,11,14};
   for(int& a:off)a*=dir;
   for(int j=0;j<n;j++){
    int i=dir>0?j:n-1-j;int d=distance[i];
    if(d<5)continue;
    for(int k=0;k<13;k++){
     int h=i-off[k];
     if((unsigned)h<n)d=std::min(d,int(distance[h])+cost[k]);
    }
    distance[i]=(short)d;
   }
  }
  for(int j=0;j<n;j++)if(outside[j]!=1)distance[j]=-distance[j];
 }
 float sample(V p,V& normal)const{
  V fp=p*cellInv+V(.5f*w-.5f);
  ivec3 q=ivec3(glm::clamp(fp,V(0),V(w-2)));
  V t=glm::clamp(fp-V(q),V(0),V(1));
  auto v=distance.data()+q.z*row+q.y*w+q.x;
  const float a=v[0],b=v[1],c=v[w],d=v[w+1],e=v[row],f=v[row+1],g=v[row+w],h=v[row+w+1];
  float j=mix(a,b,t.x),k=mix(c,d,t.x),l=mix(e,f,t.x),m=mix(g,h,t.x);
  float r=mix(j,k,t.y),s=mix(l,m,t.y);
  V grad(mix(mix(b-a,d-c,t.y),mix(f-e,h-g,t.y),t.z),mix(k-j,m-l,t.z),s-r);
  V outside=(fp-V(q)-t)*cell;
  normal=unit(grad+outside*cellInv,unit(p,Y));
  return mix(r,s,t.z)*(.125f*cell)+length(outside);
 }
}clearance[15];
