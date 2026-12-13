 // Laminated wraparound canopy, laminated sill and bulkhead hoops.
 void canopy(std::initializer_list<Sec> profiles,int arch,Paint trim){
  if(lod){loft(profiles,glass,.56);return;}
  vector<Sec> p(profiles);
  int count=(int)p.size();
  int m=20;
  auto point=[&](int i,int j,float add=0.f){
   auto a=p[i];float angle=PI*j/m;
   return V(a.x+cosf(angle)*(a.w+add),a.y+sinf(angle)*(a.h+add),a.z);
  };
  auto vert=[&](int i,int j){
   float a=PI*j/m;
   V across(-sinf(a)*p[i].w,cosf(a)*p[i].h,0);
   V along=unit(point(i,j)-point(glm::max(i-1,0),j),O)+unit(point(glm::min(i+1,count-1),j)-point(i,j),O);
   V normal=unit(cross(across,along));
   v.push_back({t(point(i,j)),unit(mat3(xf)*normal),glass.c,glass.s});
  };
  for(int i=0;i<count-1;i++){
   for(int j=0;j<m;j++){
    vert(i,j);vert(i,j+1);vert(i+1,j+1);vert(i,j);vert(i+1,j+1);vert(i+1,j);
   }
   for(int j:{0,m}){
    V a=point(i,j),b=point(i+1,j);
    V outward=(j==0?1.f:-1.f)*X;
    quad(a,b,b-Y*.39f,a-Y*.39f,dark);
    quad(a-Y*.31f,b-Y*.31f,b-outward*.17f-Y*.48f,a-outward*.17f-Y*.48f,trim);
    rod(a,b,.082,black,8);
    rod(a+outward*.056f,b+outward*.056f,.04,steel,8);
    rod(a+outward*.026f-Y*.12f,b+outward*.026f-Y*.12f,.022,bronze,6);
    for(int k=0;k<6;k++){
     V q=mix(a,b,(k+.5f)/6.f)+outward*.086f-Y*.021f;
     rod(q,q+outward*.022f,.025,k==1?bronze:silver,6);
    }
   }
  }
  for(int i:{0,count-1}){
   V mid(p[i].x,p[i].y,p[i].z);
   for(int j=0;j<m;j++)tri(mid,point(i,j),point(i,j+1),dark);
   quad(point(i,0),point(i,m),point(i,m)-Y*.39f,point(i,0)-Y*.39f,dark);
  }
  for(int i:{0,arch,count-1})for(int j=0;j<m;j++){
   V a=point(i,j),b=point(i,j+1);
   rod(a,b,i==arch?.053f:.09f,black,7);
   rod(point(i,j,.042f),point(i,j+1,.042f),i==arch?.028f:.056f,i==arch?titan:trim,7);
   if(i==arch&&j%3==1)rod(point(i,j,.068f),point(i,j,.083f),.017,silver,6);
  }
  for(int i=0;i<count-1;i++)for(int j:{2,m-2})
   rod(point(i,j,.009f),point(i+1,j,.009f),.016,dark,6);
  if(type==MANTIS)for(int i=0;i<count-1;i++)
   rod(point(i,m/2,.018f),point(i+1,m/2,.018f),.052,titan,8);
 }
 void craftTrim(){
  // Inspection ports, fairings and cast recesses on the near mesh.
  if(lod)return;
  auto service=[&](V a,float r,Paint edge,Paint c){
   cyl(a-Y*(r*.12f),a+Y*(r*.21f),r*1.15,r,edge,18);
   cyl(a+Y*(r*.22f),a+Y*(r*.24f),r*.81,r*.78,dark,18);
   cyl(a+Y*(r*.24f),a+Y*(r*.28f),r*.67,r*.62,c,14);
   for(int j=0;j<8;j++)sub(tr(a)*rot(TW*j/8,Y)*sc(r),[&]{box({0,.203,.89},{.11,.065,.097},black);});
  };
  for(float s:{-1.f,1.f}){
   if(type<=MANTIS){
    float x=type==MANTIS?3.19f:type==RAPTOR?2.26f:2.67f;
    float y=type==MANTIS?-1.28f:type==RAPTOR?-.954f:-.638f;
    float k=type==MANTIS?1.08f:type==RAPTOR?.86f:.63f;
    sub(tr({x*s,y,type==MANTIS?.37f:1.02f})*sc(k),[&]{
     body(O,{1.37,.43,3.46},slate(),.41);
     body({0,-.22,0},{1.164,.19,3.217},black);
     for(int i=-1;i<=1;i+=2){
      V p(i*.254,-.31,-.071);
      body(p,{.449,.082,2.74},i>0?steel:titan);
      box(p+V(.119,-.053,-.832),{.045,.044,.771},i>0?gold:bronze);
      for(int j=-2;j<=2;j++)box(p+V(-.095,-.043,.411+j*.21),{.134,.045,.078},dark);
      rod({i*.585f,-.21,-1.42},{i*.585f,-.221,1.39},.073,bronze,7);
     }
     for(int j=0;j<5;j++)body({0,-.272,1.57f+j*.176f},{.904,.217,.101},j==0?orange:dark);
     box({0,-.32,-1.419},{.57,.07,.14},lit);
    });
    float u=type==RAPTOR?.43f:type==MANTIS?.866f:.31f;
    float bottom=type==RAPTOR?-.875f:type==MANTIS?-1.21f:-.899f;
    float z=type==RAPTOR?-.49f:type==MANTIS?-1.98f:-2.1f;
    body({s*u,bottom+.17,z},{u*1.52f,.586,2.06},dark,.37);
    for(int j=0;j<5;j++)box({s*u,bottom-.126,z-.71+j*.346},{u*1.06f,.067,.152},j==0?bronze:titan);
    box({s*u,bottom-.157,z+.714f},{u*.87f,.031,.089},s>0?ice:ruby);
   }
   if(type==RAPTOR){
    sub(tr({s*2.26f,.434,-1.426})*rot(-.334,X),[&]{
     body({0,.095,-.44},{.92,.17,.68},titan);
     for(int j=0;j<5;j++)box({s*(j-2)*.148f,.181,-.462},{.073,.04,.48},j==1?bronze:steel);
    });
    // Secondary heat exchanger behind the canopy.
    for(int j=0;j<4;j++){
     V a(s*(1.75f+.202f*j),1.171,2.914);
     rod(a,a+V(.008,-.11,.42),.052,j%2?steel:bronze,7);
     rod(a+V(.008,-.11,.42),a+V(.008,-.36,.826),.052,j%2?steel:bronze,7);
    }
    body({s*.99f,.71,-2.11},{.74,.34,1.36},dark);
    for(int j=0;j<7;j++)box({s*1.073f,.87,-2.48+j*.135},{.419,.107,.071},j==0?orange:steel);
    body({s*.82f,.66,-3.29},{.307,.32,.68},orange);
    box({s*.82f,.82,-3.37},{.224,.039,.153},lit);
    service({s*2.265f,1.38,2.153},.192,black,titan);
    for(int j=0;j<3;j++){
     float x=3.57f+j*.156f,z=1.28f+j*.09f;
     rod({x*s,.061,z},{x*s,.023,z+1.11f},.072,j==0?bronze:steel,7);
    }
    // The outer slats have an actual trailing edge and red/green formation lights.
    V u(s*5.7f,-.54,4.45);
    sub(tr(u)*rot(-s*.09f,Z)*rot(-s*.19f,Y),[&]{
     body(O,{3.35,.13,.33},dark);body({0,.047,.09},{3.08,.082,.246},steel);
     for(int i=-2;i<=2;i++)box({i*.61f,.096,.12},{.11,.09,.38},bronze);
    });
    for(int j=0;j<3;j++)box({s*(5.7f+.23f*j),-.218-j*.033f,2.256+j*.19f},{.146,.082,.27},j==2?orange:slate());
    body({s*8.15f,-.546,4.46},{.17,.068,.223},s>0?Paint(0x4bffc5,3):ruby);
   }else if(type==SWIFT){
    // Sleek, low-profile housings carry the teardrop canopy.
    if(s>0)loft({{-6.33,0,.094,.41,.18},{-4.96,0,.21,.79,.41},{-3.23,0,.35,.99,.49},{-.49,0,.27,1.11,.79}},navy,.43);
    loft({{-5.8,s*.47f,.31,.082,.051},{-3.16,s*.88f,.618,.142,.21},{-.64,s*.956f,.859,.143,.126}},Paint(0x218a8e));
    for(int j=0;j<9;j++)box({s*(1.004f+j*.014f),.657+j*.02,-2.84+j*.212},{.213,.093,.105},j==2?bronze:titan);
    service({s*2.66f,.596,-.773},.149,steel,black);
    for(int j=0;j<7;j++){
     V a(2.18f*s,.112f+j*.065f,-2.13f+j*.247f);
     body(a,{.29,.201,.155},j==2?bronze:titan);
     box(a+Y*.109f,{.17,.069,.062},j==1?ice:steel);
    }
    loft({{-5.31,2.942f*s,-.57,.083,.073},{-1.54,3.11f*s,-.199,.123,.22},{1,3.35f*s,.092,.064,.31}},Paint(0x1b9597));
    rod({2.695f*s,-.31,-4.5},{2.751f*s,-.49,-5.58},.093,slate());
    rod({2.73f*s,-.38,-5.08},{2.743f*s,-.453,-5.46},.114,bronze);
    body({s*1.117f,.1,1.42},{.66,1.22,2.31},titan);
    for(int j=0;j<7;j++)box({s*1.18f,.73,1.01+j*.208},{.39,.116,.121},j%3?dark:bronze);
    rod({s*.56f,1.224,.582},{s*.46f,1.04,2.93},.054,steel);
   }else if(type==MANTIS){
    // Broad mechanical ribs and ceramic covers on the heavy chassis.
    for(int j=0;j<8;j++){
     V a(s*(1.57f+j*.031f),1.18,-3.16+j*.274);
     body(a,{.33,.31,.141},j==1?gold:titan);
     box(a+Y*.17f,{.216,.083,.075},j%3?black:bronze);
    }
    loft({{-5.63,s*.84f,.21,.17,.16},{-4.05,s*1.31f,.62,.24,.38},{-1.24,s*1.47f,.92,.25,.41}},steel,.26);
    box({s*3.18f,-.163,-5.41},{.848,.53,.084},dark);
    for(int i=-2;i<=2;i++){
     box({s*(3.18f+i*.148f),-.163,-5.46},{.057,.417,.099},i==0?hot:bronze);
    }
    body({s*7.95f,1.68,-2.11},{1.21,.684,.217},titan);
    box({s*7.95f,1.72,-2.26},{.81,.32,.12},black);
    for(int i=0;i<3;i++)box({s*(7.71f+i*.234f),1.754,-2.331},{.092,.188,.058},i==0?ice:steel);
    rod({s*6.93f,1.59,-1.96},{s*6.93f,1.68,1.31},.11,dark);
    for(int j=0;j<6;j++)box({s*6.93f,1.72,-1.66+j*.43},{.318,.15,.156},bronze);
    service({s*7.964f,2.179,1.13},.29,black,steel);
    for(int j=0;j<5;j++)box({s*2.097f,1.39,1.57+j*.327},{.296,.42,.15},j==3?gold:titan);
    for(int j=0;j<3;j++)body({s*(3.18f+j*.13f),1.116,3.814f},{.108,.096,1.28},j%2?steel:bronze);
   }else if(type==STING){
    loft({{-3.44,s*4.8f,-.4,.075,.16},{-.52,s*4.48f,.51,.37,.39},{3.59,2.53f*s,.49,.44,.26}},slate(),.36);
    for(int j=0;j<8;j++){
     V a(s*(4.45f-j*.201f),.9,-.25+j*.452);
     body(a,{.512,.14,.21},j%3?steel:red);
     box(a+Y*.093f,{.236,.06,.079},j==2?ruby:dark);
    }
    rod({s*.61f,.62,-3.11},{s*.92f,1.126,.6},.093,bronze);
    for(int j=0;j<6;j++)body({s*.417f,1.18f+j*.027f,.351f+j*.284f},{.55,.18,.17},j<4?titan:ruby);
   }else if(type==TITAN){
    for(float d:{-1.f,1.f}){
     for(int j=0;j<11;j++){
      V a(s*(3.77f+j*.048f),d*(4.16f+j*.149f),-3.97+j*.53);
      body(a,{1.12,.45,.31},j==2?red:slate());
      box(a+Y*(d*.24f),{.56,.064,.144},j==1?ruby:steel);
     }
     for(int i=0;i<3;i++)rod({s*(2.416f+i*.21f),d*2.03f,-3.42},{s*(3.2f+i*.33f),d*3.72f,3.48},.124,i%2?bronze:steel);
     rod({s*3,d*2,-6.67},{s*3,d*2,-6.74},.29,ruby);
    }
    for(int j=0;j<8;j++)body({s*.92f,1.56,-3.64+j*.93},{1.45,.43,.53},j==4?bronze:titan);
   }
  }
  if(type==FIEND)for(int i=0;i<3;i++)sub(rot(i*TW/3,Z),[&]{
   for(float s:{-1.f,1.f}){
    rod({s*.51f,4.29,-4.15},{s*1.21f,2.92,.13},.107,bronze);
    rod({s*.39f,5.276,-4.81},{s*.72f,4.2,-.5},.084,ruby);
    for(int j=0;j<7;j++)body({s*.953f,3.29-j*.121,-.228+j*.394},{.52,.77,.21},j==2?red:titan);
   }
   for(int k=-2;k<=2;k++)sub(rot(k*.236f,Z),[&]{
    body({0,1.96,1.49},{.34,.65,.53},k==0?red:steel);
    box({0,1.84,1.78},{.117,.43,.106},k%2?ruby:bronze);
   });
  });
 }
