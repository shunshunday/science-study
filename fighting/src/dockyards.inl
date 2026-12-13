 // The three departures share only the movable cradle and the rail gauge.
 // Slipway 2 is a cargo transfer dock. Open gaps in its frames reveal Mars.
 void dryDock(){
  Paint oxide(0xbc5123), ochre(0xd89433), reverse(0x212932), L(0xff7140,3.8f),lime(0xa1f8ca,3.7f);
  box({0,-7.01,0},{105,3.02,414},Paint(0x443832,-2));
  for(float sign:{-1.f,1.f}){
   sub(sc(V(sign,1,1)),[&]{
    // Cable trays, unpainted I beams and ground guides.
    for(float y:{-1.1f,3.f,7.1f,27.9f}){
     body({51,y,0},{3.2,3.2,414},dark);
     box({50,y+1.47,0},{5.9,.31,414},steel);
     rod({48.9,y+.31,207},{48.9,y+.31,-207},.33,bronze);
    }
    for(int j=0;j<17;j++){
     float z=(j-8)*24.f;
     box({6.4,-5.41,z},{.16,.13,22},ochre);
     body({10.7,-5.46,z},{2.71,.31,23.91},black);
     box({10.71,-5.292,z},{.29,.08,21},j%3==0?lit:L);
     for(int k=0;k<9;k++){
      float x=(k-4)*2.57f;
      box({8.9,-5.35,z+x},{.63,.18,2.31},k%2?black:ochre);
      box({15.2,-5.43,z+x},{3.18,.26,1.77},k<2?oxide:steel);
      box({14.3,-5.25,z+x},{.039,.117,1.33},k==4?lit:bronze);
     }
     for(int i:{-1,1})rod({18.35f+i*.61f,-5.28f,z-12},{18.35f+i*.61f,-5.28f,z+12},.19f,steel);
     box({42.52,-.78,z},{14,10,22.5},reverse);
     for(int k=0;k<7;k++)body({35.55,.09,z+(k-3)*2.9f},{1.5,6.3,2.35},k%3?steel:oxide);
     body({37.93,3.71,z},{8,2.3,20.9},dark);
     body({34.31,3.74,z},{1.68,.49,16.7},j%2?L:hot);
     if(j%3){
      // Service ladder with exposed rungs.
      for(float u:{-1.f,1.f})rod({33.37,-4.2,z+u*.67f},{33.37,6.3,z+u*.67f},.094,ochre);
      for(int k=0;k<13;k++)rod({33.32,-4.2+k*.83,z-.67},{33.32,-4.2+k*.83,z+.67},.072,silver);
     }
     // Deep transverse frames, alternately paired and staggered.
     sub(tr({0,0,z}),[&]{
      body({46,12,0},{6.6,36,5.2},oxide);
      sub(tr({37,24,0})*rot(.723f,Z),[&]{
       body(O,{6.7,30,4.1},oxide);
       for(float r:{-1.f,1.f})box({0,0,2.f*r},{6.93,29,.67},steel);
       for(int k=-2;k<=2;k++)box({-3.32f,k*4.37f,0},{.56,3.04,1.39},k==1?ice:lit);
      });
      body({16,36,0},{35,4,5.56},titan);
      box({15,36.01,2.83},{32,2.87,.26},oxide);
      for(int k=0;k<8;k++){
       sub(tr({6.f+k*2.81f,36.f,3.f})*rot(k%2?.78f:-.78f,Z),[&]{box(O,{.41,4.6,.28},dark);});
      }
      box({19.48,33.75,0},{18.2,.69,1.71},j%4==0?hot:lit);
      body({29.2,31.3,0},{5.23,6.84,9.17},steel);
      for(int k=-2;k<=2;k++)box({27.44f,31.3f+k*1.06f,4.68f},{3.4,.61,.54},k==2?lime:dark);
      if(j%2==0){
       for(float a:{-1.f,1.f}){
        rod({42,6,0},{42,26,12*a},.63f,silver);
        rod({41,18,0},{41,6,12*a},.55f,bronze);
        for(int k=0;k<3;k++)rod({44.4f+1.58f*k,24,0},{44.4f+1.58f*k,24,24*a},.62f,k?reverse:oxide);
       }
      }
     });
    }
    for(float x:{5.f,7.f,19.f,23.f}){
     rod({x,40,-205},{x,40,205},1.12,x>13?bronze:steel);
     for(int i=-6;i<=6;i++)rod({x,40,i*32.f-1.7f},{x,40,i*32.f+1.7f},1.52,black);
    }
    // Stacks of interlocked freight, marked handles and vents.
    for(int i=0;i<8;i++)for(int k=0;k<(i%3==1?2:1);k++){
     V mid(28.2f,-2.01f+k*6.99f,-175.f+i*48);
     sub(tr(mid),[&]{
      body(O,{8.7,6.8,17.1},black);
      Paint coat=(k+2*i+(sign<0))%3==0?oxide:(i%2?steel:ochre);
      for(int j=-4;j<=4;j++)body({-4.13,0,1.8f*j},{.64,5.11,1.44},coat);
      for(float y:{-2.89f,2.89f})box({-3.84,y,0},{1.36,.64,17.44},steel);
      for(int j=-2;j<=2;j++)box({j*1.49f,0,8.62},{1.24,6.1,.68},coat);
      box({-3.47,2.36,9.01},{1.32,.42,.19},lime);
      box({0,0,9.01},{1.14,5.64,.23},reverse);
     });
    }
   });
  }
 }
 void hoist(){
  Paint paint(0xf1a339);
  body({0,0,0},{8.4,7.4,10},dark);
  for(float side:{-1.f,1.f}){
   body({side*3.9f,0,0},{1.9,6.6,11},paint);
   box({side*4.74f,.9,0},{.82,1.1,6},hot);
   for(int i=0;i<5;i++)box({side*4.7f,2,2.13f*i-4.3f},{.47,2,1.74},steel);
   for(float z:{-2.2f,2.2f})rod({side*2.28f,-3.27,z},{side*2.28f,-10.96,z},.28,bronze,8);
   body({side*2.28f,-10.9,0},{1.2,1.63,6.82},paint);
   box({side*2.29f,-11.68,0},{.9,.19,4.81},lit);
  }
  for(int j=-3;j<4;j++)sub(tr({j*.92f,-1,5.04})*rot(-.48f,Z),[&]{box(O,{.65,2.91,.24},j%2?black:gold);});
 }
 // The last squadron docks on open rails high above the gas giant. The accelerator
 // cages rotate independently so the planet is visible between the fins.
 void skyway(){
  Paint glaze(0xd1dadc),marine(0x273b5e),lamp(0x8ee7ff,3.7f),amber(0xdb9653);
  box({0,-6.72,0},{30,2.44,414},Paint(0x253749,-2));
  for(float s:{-1.f,1.f})sub(sc(V(s,1,1)),[&]{
   body({14.3,-8.38,0},{5,7,414},marine);
   for(int i=-10;i<=10;i++){
    float z=19.4f*i;
    body({14.51,-5.83,z},{4.67,2.21,18.74},glaze);
    box({12.21,-4.77,z},{.48,.38,17.67},lamp);
    body({15.44,-4.63,z},{1.24,1.47,12.8},navy);
    box({15.42,-3.89,z},{.26,.24,11.63},hot);
    box({8.53,-5.4,z},{1.6,.26,18.51},black);
    for(int k=0;k<10;k++){
     box({8.45,-5.2,z-8.77f+k*1.94f},{1.01,.33,.18},k%4?steel:ice);
     box({10.83,-5.31,z-8.77f+k*1.94f},{1.21,.34,1.84},k==5?bronze:white);
    }
    box({6.34,-5.45,z},{.18,.31,18.61},amber);
    box({16.27,-11,z},{7.1,4.18,8.13},dark);
    for(int k=0;k<3;k++)rod({17.3f+k*1.37f,-10,z-9.7f},{17.3f+k*1.37f,-10,z+9.7f},.53,k?bronze:titan);
   }
   for(int j=-3;j<=3;j++){
    float z=j*56.f-12;
    rod({14,-9,z},{27.2,-23,z},2.97,marine);
    rod({14,-9,z},{26,-21.75,z},1.73,bronze);
    body({22,-15,z},{13,6,15},marine);
    body({19,-14,z},{9.31,8,6},glaze);
    for(int k=0;k<7;k++)box({19,-9.9,z+(k-3)*.73f},{7.5,.21,.38},k%3?amber:ice);
    sub(tr({0,4,z})*rot(PI*.5f,X),[&]{
     band(O,42,1.61,2.17,white,36,-PI*.71f,PI*.96f);
     band(O,41,.31,2.33,lamp,36,-PI*.69f,PI*.93f);
    });
   }
  });
 }
 void stellarGate(){
  Paint pearl(0xbecbd7), edge(0x6abfff,3.12f), violet(0x9983ff,2.23f),amber(0xc18347);
  sub(rot(PI*.5f,X),[&]{
   band(O,38.4,4.92,5.2,navy,96);
   band({0,2.72,0},37.8,.86,.74,amber,96);
   band({0,2.91,0},36.3,.26,.43,edge,96);
   band(O,33.66,.41,5.26,edge,96);
   for(int i=0;i<12;i++){
    float a=i*TW/12;
    sub(rot(a,Y),[&]{
     band(O,40,2.2,7.3,pearl,7,.013f,.467f);
     band(O,40.16,.58,7.51,amber,5,.13f,.16f);
     band({0,3.4f,0},38.69,7.41,2.2,pearl,6,.044f,.258f);
     band({0,4.62f,0},37.15,3.18,.46,navy,6,.052,.237);
     band({0,4.9f,0},36.33,.52,.28,i%3?edge:violet,6,.066,.214);
     band(O,34.41,3.1,8.32,titan,3,.343f,.163f);
     band({0,4.27f,0},34.62,1.1,.48,ice,3,.353f,.138f);
     sub(rot(-.415f,Y)*tr({31.3,0,0}),[&]{
      body(O,{3.1,10.07,3.2},i%3?pearl:bronze);
      body({-.5,0,0},{2.14,11.2,1.72},navy);
      box({-1.53,0,0},{.37,10.64,.41},i%2?edge:lit);
     });
     for(int j=0;j<6;j++)sub(rot(-(.06f+j*.034f),Y)*tr({32.56f,0,0}),[&]{
      body(O,{2.76,7.23,.74},j%3?pearl:amber);
      box({-1.46,0,0},{.27,5,.57},j%2?violet:navy);
     });
    });
   }
  });
 }
