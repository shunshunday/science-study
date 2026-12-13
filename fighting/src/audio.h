#pragma once
enum Cue{DRIVE,PASS1,PASS2,HIT,BURST,SHOT,BOOM,HEAVY,THUNDER,WARN,LAUNCH,PULSE,BOOST,RADIO,MENU,BATTLE,CHASE,FINAL,SATURN,CRESCENDO,TRAILER,VICTORY,TONES};
struct Mixer{
 struct Sample{vector<short> pcm;int n=0;};
 struct Voice{int sound=-1;float level=0,left=1,right=1,pitch=1;double pos=0;bool repeat=false;float target=0;};
 Sample samples[TONES]; Voice voice[54];
 ma_device device;bool initialized=false,off=false,record=false;
 std::mutex mutex;std::ofstream output;
 float master=.7f,music=.69f,effects=.85f;
 int score=-1;
 void init(bool silent=false,bool rec=false,const char* path="../tests/mix.f32"){
  off=silent;record=rec;
  if(off)return;
  const char* names[]={"drive","pass1","pass2","hit","burst","shot","boom","heavy","thunder","warning","launch","pulse","boost","radio","menu","battle","chase","final","saturn","crescendo","trailer","victory"};
  int i=0;for(auto name:names){
   std::ifstream file("data/"+string(name)+".wav",std::ios::binary|std::ios::ate);if(!file)fail("Missing sound: "+string(name));
   int n=(int(file.tellg())-44)/4;file.seekg(44);
   samples[i].n=n;samples[i].pcm.resize(n*2);file.read((char*)samples[i].pcm.data(),n*4);i++;
  }
  voice[0]={DRIVE,0,1,1,1,0,true,0};
  if(rec){output.open(path,std::ios::binary);return;}
  ma_device_config cfg=ma_device_config_init(ma_device_type_playback);
  cfg.playback.format=ma_format_f32;cfg.playback.channels=2;cfg.sampleRate=44100;cfg.periodSizeInMilliseconds=12;
  cfg.pUserData=this;cfg.dataCallback=[](ma_device* dev,void* out,const void*,ma_uint32 frames){((Mixer*)dev->pUserData)->mix((float*)out,frames);};
  if(ma_device_init(nullptr,&cfg,&device)==MA_SUCCESS){initialized=true;ma_device_start(&device);}else note("No available audio endpoint");
 }
 void stop(){if(initialized){ma_device_uninit(&device);initialized=false;}if(output)output.close();}
 void track(int which,bool instant=false){
  if(off||score==which)return;
  std::lock_guard l(mutex);score=which;
  int to=voice[1].level<voice[2].level?1:2;
  for(int j=1;j<=2;j++){voice[j].target=0;if(instant)voice[j].level=0;}
  if(which>=0){float vol=which==TRAILER?.99f:which==MENU?.55f:.65f;
   voice[to]={which,instant?vol:0,1,1,1,0,which!=VICTORY&&which!=TRAILER,vol};}
 }
 void engine(float speed,float vol){
  if(off)return;std::lock_guard l(mutex);
  voice[0].pitch=.77f+speed*.52f;voice[0].target=vol;
 }
 void gain(float m,float musicLevel,float fx){
  std::lock_guard l(mutex);master=m;music=musicLevel;effects=fx;
 }
 void play(int s,float level=1,float pitch=1,float pan=0){
  if(off||level<.012f)return;std::lock_guard l(mutex);
  int k=3;float low=2;
  for(int j=3;j<54;j++){
   auto& a=voice[j];if(a.sound<0){k=j;break;}
   float val=a.level*(1.f-float(a.pos/samples[a.sound].n));if(val<low){low=val;k=j;}
  }
  voice[k]={s,level,sqrtf(1.f-sat(pan)),sqrtf(1.f-sat(-pan)),pitch,0,false,level};
 }
 void mix(float* out,int frames){
  std::lock_guard l(mutex);
  memset(out,0,frames*2*sizeof(float));
  for(int j=0;j<54;j++){
   Voice& v=voice[j];if(v.sound<0)continue;
   bool song=j==1||j==2;Sample& sm=samples[v.sound];
   float k=master*(song?music:effects)/32768.f;
   float ramp=j==0?.00074f:.000056f;
   for(int f=0;f<frames;f++){
    if(v.pos>=sm.n-1){
     if(v.repeat)v.pos-=sm.n-1;
     else{v.sound=-1;v.level=0;break;}
    }
    int i=(int)v.pos;float r=float(v.pos-i);v.pos+=v.pitch;
    v.level+=(v.target-v.level)*ramp;
    float a=k*v.level;
    short* x=&sm.pcm[i*2];
    out[f*2]+=a*v.left*(x[0]+(x[2]-x[0])*r);
    out[f*2+1]+=a*v.right*(x[1]+(x[3]-x[1])*r);
   }
   if(song&&v.target==0&&v.level<.0001)v.sound=-1;
  }
  for(int i=0;i<frames*2;i++)out[i]=tanhf(out[i]*1.16f);
 }
 void saveFrame(){float buffer[735*2];mix(buffer,735);output.write((char*)buffer,sizeof buffer);}
}audio;
