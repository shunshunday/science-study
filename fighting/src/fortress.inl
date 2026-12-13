 // Mars: the stripped skeleton of a refinery, built around four furnace bays.
 void bastion(){
  Paint paint(0x873524),rust(0xad5223),ivory(0xa7a19a),ink(0x2a2b34),smoke(0x44444f),clay(0x733c2d);
  int sides=lod==0?32:lod==1?16:10;
  for(float sign:{-1.f,1.f}){
   // Offset cargo supports, external radiators and a long copper service spine.
   V p(sign*212.f,0,0);
   sub(tr(p),[&]{
    body({0,0,69},{182,640,296},ink,.19);
    body({0,0,186},{141,581,194},paint,.38);
    for(int k=-3;k<=3;k++){
     float y=k*88;
     body({0,y,202},{192,77,97},k==1?rust:smoke,.26);
     box({0,y,254},{112,11,4},black);
     if(k%2==1)box({0,y+1,257},{89,3.1,2},hot);
    }
    for(float up:{-1.f,1.f}){
     float height=up>0?328:291;
     float dist=up*height;
     for(float t:{1.f,-1.f}){
      cyl({t*65,0,0},{t*65,dist,0},56,65,smoke,sides);
      cyl({t*65,dist,0},{t*65,dist+up*27,0},59,48,rust,sides);
      cyl({t*65,dist+up*27,0},{t*65,dist+up*33,0},34,34,dark,sides);
     }
     body({0,up*193,-105},{245,237,99},paint,.34);
     body({0,up*193,-152},{218,214,29},smoke,.34);
     V center(0,up*191,-163);
     sub(tr(center)*rot(PI*.5f,X),[&]{
      band(O,105,25,42,ink,sides);band(-Y*17.f,96,9,27,bronze,sides);
      band(-Y*22.f,77,5,19,hot,sides);band(-Y*8.f,63,17,27,rust,sides);
      rod(O,-Y*23.f,38,black,sides);rod(-Y*22.f,-Y*25.f,29,ember,sides);
      if(lod<2)for(int i=0;i<18;i++)sub(rot(TW*i/18,Y),[&]{
       body({0,-20,91},{15,32,23},i%5?slate():ivory);
       box({0,-38,92},{4,6,17},i%5?bronze:lit);
       box({0,-19,51},{5,11,22},i%2?dark:red);
      });
     });
     if(lod==0){
      city({0,dist,123},176,128,31,smoke,13,19,true);
      for(int j=0;j<13;j++)rod({sign*(j*7.f+12),up*107.f,106},{sign*(j*7.f+12),dist,106},1.9,j%2?bronze:dark,5);
     }
     // Paired trusses converge at the upper and lower structural bridges.
     body({-sign*99,up*287,54},{218,62,176},ink);
     body({-sign*126,up*289,-26},{212,42,57},rust);
     box({-sign*125,up*295,-59},{150,7,12},red);
     if(lod<2)for(int j=-7;j<=7;j++){
      V q(-sign*115+j*11,up*294,-68);
      box(q,{6,28,14},j%4?steel:ivory);
      box(q-Z*8.f,{2.4,11,4},j%3?lit:ruby);
     }
     engine({0,up*174,313},34,true,true);
    }
    rod({sign*122,-293,63},{sign*122,312,63},47,ink,sides);
    for(int j=0;j<9;j++){
     float y=-268+j*68;Paint coat=j==2||j==7?ivory:j%3==1?clay:rust;
     body({sign*127,y,50},{128,62,224},coat,.25);
     if(lod<2){
      body({sign*182,y,50},{24,39,201},smoke);
      box({sign*196,y,50},{5,23,166},dark);
      for(int k=-4;k<=4;k++)box({sign*201,y,k*18.f+52},{5,14,9},k%4?bronze:hot);
      body({sign*127,y,-68},{87,32,38},dark);
      box({sign*127,y,-89},{64,16,6},black);
      for(int k=-3;k<=3;k++)box({sign*127+k*9,y,-94},{5,11,6},k%3?steel:hot);
     }
    }
    if(lod<2){
     for(int j=0;j<5;j++){
      V edge(sign*(136+j*9),0,-97);
      rod(edge-Y*311.f,edge+Y*332.f,j==2?5.3:2.9,j==2?bronze:steel);
      for(int k=-2;k<=2;k++)box(edge+Y*(k*136.f),{11,12,16},ink);
     }
     for(int j=-10;j<=10;j++){
      V seg(-sign*106,j*23.f,47);
      box(seg,{24,15,236},j%4?titan:bronze);box(seg-X*sign*14.f,{6,5,191},j%5?hot:ruby);
     }
    }
    body({0,0,-84},{207,93,144},smoke);
    for(int j=-2;j<=2;j++)body({j*38.f,0,-156},{28,68,44},j==0?paint:dark);
    if(lod<2)for(int i=-3;i<=3;i++)box({0,i*7.f,-179},{147,3,3},i==0?hot:steel);
   });
   if(lod<2){
    cabin({sign*196,343,21},1.37,true);
    for(int j=0;j<3;j++)pylon({sign*(98.f+j*93),332,-64},1.44,true);
   }
  }
  cabin({51,318,-33},1.19,true);
  for(int j=0;j<7;j++){
   float h=39+21*(j%3);
   V a(181.f-21*j,323,139);
   rod(a,a+Y*h,3.1,steel);box(a+Y*h,{3,4,3},ruby);
  }
  sub(rot(PI*.5f,X),[&]{
   band(O,156,39,47,slate(),sides);
   band(O,133,5,63,hot,sides);
   band(O,123,9,34,red,sides);
  });
 }
 // Jupiter: radial buttresses frame the rotating iris, with a hollow central axis.
 void oracle(){
  Paint pearl(0xb1b2bf),oil(0x363441),copper(0xad7041),amethyst(0x624667),violet(0xe955b4,3.6f);
  int n=lod==2?36:lod==1?72:120;
  sub(rot(PI*.5f,X),[&]{
   band(O,318,88,140,oil,n);band(O,322,17,89,copper,n);
   band(O,233,28,122,titan,n);band(O,207,8,86,violet,n);
   band(O,189,33,51,oil,n);band(O,156,7,41,hot,n);
   for(float d:{1.f,-1.f}){
    band(Y*d*62.f,308,13,25,pearl,n);band(Y*d*63.f,245,9,24,red,n);
    band(Y*d*64.f,233,4,24,hot,n);
   }
   if(lod<2)for(int j=0;j<80;j++)sub(rot(j*TW/80,Y),[&]{
    body({0,0,195},{9,144,56},j%5?steel:copper);
    box({0,-76,197},{4.6,5,29},j%4?ruby:lit);
    body({0,0,323},{18,115,16},j%2?titan:dark);
    box({0,-59,328},{6,4,7},violet);
   });
  });
  for(int i=0;i<6;i++)sub(rot(TW*i/6,Z),[&]{
   // Six ivory spines reach around the eye. The side faces form a stepped arch.
   loft({{-386,48,429,4,12},{-237,24,365,24,61},{-24,0,298,73,102},{94,2,293,89,88},{272,-13,356,42,51},{356,-26,408,16,15}},oil,.61);
   loft({{-391,48,435,5,11},{-171,25,425,18,27},{49,0,401,44,42},{238,-9,366,29,21}},pearl,.47);
   loft({{-282,16,398,6,5},{-122,23,359,46,39},{39,4,328,70,67},{187,-12,363,45,35}},copper,.34);
   loft({{-275,23,426,3,7},{-58,22,396,13,18},{171,-9,391,7,16}},red,.36);
   loft({{-302,41,387,4,5},{-194,32,352,11,11},{-120,22,314,9,19}},violet);
   engine({-11,352,313},28,true,true);
   for(float s:{-1.f,1.f}){
    loft({{-206,s*173,281,4,3},{-82,s*103,281,22,32},{16,s*115,253,38,68},{197,s*121,269,21,36},{286,s*167,326,3,7}},amethyst);
    loft({{-165,s*153,281,3,3},{-19,s*124,296,11,26},{178,s*127,289,14,21}},pearl);
    if(lod<2){
     for(int j=0;j<16;j++){
      float t=j/15.f;V q(s*(68+31*t),317,-60+t*168);
      box(q,{31,98-t*36,8},j%5?steel:copper);
      box(q+X*s*17.f,{7,71-t*33,4},j%3?hot:violet);
     }
     rod({s*62,253,-103},{s*158,294,-171},5,copper);
    }
   }
   if(!lod){
    city({0,413,-22},68,136,31,oil,8,23,true);
    city({48,344,87},32,184,12,steel,5,32,true);
    cabin({0,435,64},.63,true);
    for(int j=0;j<13;j++)box({17,436,-95.f+j*10},{12,3,5},j%3?pearl:violet);
   }
  });
 }
 void iris(){
  Paint shell(0x685668),hotPink(0xff76c4,3.53f);
  loft({{-51,0,172,33,14},{-31,0,133,42,34},{0,0,119,31,41},{54,0,164,20,14}},shell,.36);
  loft({{-82,0,196,4,7},{-38,0,161,23,21},{14,0,163,34,14}},silver,.42);
  body({0,101,-37},{12,68,8},hotPink);
  for(float s:{-1.f,1.f})rod({s*31,97,-37},{s*37,156,-51},4,bronze);
  for(int j=0;j<6;j++)body({0,139+j*7.f,-67+j*-1.f},{35-j*3.f,5,7},j%2?dark:gold);
 }
