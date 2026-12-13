#pragma once
#if defined(__EMSCRIPTEN__)
struct Timings{
 bool on=false;
 void stage(int){}
 void report(){}
}timings;
#else
struct Timings{
 bool on=false;
 static constexpr int span=32,n=10;
 GLuint ids[span][n]={};
 double last[n]={};int frame=0;
 vector<double> data[n];
 void stage(int i){
  if(!on)return;
  int k=frame%span;
  if(!i){
   if(!ids[k][0])glGenQueries(n,ids[k]);
   else{
    GLuint64 ticks[n]={};
    for(int j=0;j<n;j++)glGetQueryObjectui64v(ids[k][j],GL_QUERY_RESULT,&ticks[j]);
    if(frame>span+96){
     for(int j=1;j<n;j++)data[j].push_back(double(ticks[j]-ticks[j-1])*1e-6);
     data[0].push_back(double(ticks[n-1]-ticks[0])*1e-6);
    }
   }
  }
  glQueryCounter(ids[k][i],GL_TIMESTAMP);
  if(i==n-1)frame++;
 }
 void report(){
  if(!on)return;
  const char* names[]={"TOTAL","batches","shadows","hulls","space","sprite","resolve","bloom","composite","end"};
  for(int j=0;j<n;j++){
   auto& v=data[j];if(v.empty())continue;
   std::sort(v.begin(),v.end());
   note(fmt("GPU %-10s mean %.3fms p90 %.3fms p99 %.3fms max %.3fms",names[j],std::accumulate(v.begin(),v.end(),0.)/v.size(),v[v.size()*9/10],v[v.size()*99/100],v.back()));
   v.clear();
  }
  frame=0;
 }
}timings;

#endif
