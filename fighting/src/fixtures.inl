 // Articulated structures and service details. Lengths use the hull's local frame.
 void uplinkDish(){
  const Paint glaze(0xb5bfc5),graphite(0x1d2a37);
  int n=28;
  cyl({0,-26,0},{0,0,0},4.5,3.2,graphite,8);
  cyl({0,-15,0},{0,-11,0},6.2,5.9,bronze,8);
  sub(rot(.37f,X),[&]{
   cyl({0,0,6},{0,0,0},4,18,steel,n,false);
   cyl({0,0,5},{0,0,-.3f},3.8,18,glaze,n,false);
   band(O,1,.4,1,black,6);
   for(int i=0;i<9;i++)sub(rot(i*TW/9,Z),[&]{
    rod({0,2,7},{0,18,.6},.61,graphite,5);
    if(i%3==0)rod({0,15,.3},{0,1,-8},.36,dark,5);
   });
   rod({0,0,-6},{0,0,-11},1.83,black);
   rod({0,0,-10},{0,0,-11.5},.92,ruby);
   sub(rot(.5f*PI,X),[&]{band(O,18.5,1.22,1.48,bronze,n);});
  });
 }
 void capDeck(){
  Paint ivory(0xbdbfbe),slate(0x3e505e),slab(0x869198),ash(0x4d5662),resin(0xd05c26),strobe(0x75d6ff,2.12f);
  // Raised bow runway. The illuminated throat continues into the shoulder
  // superstructure. The roof stops short of the approach lines.
  const float deck=48;
  loft({{-316,0,24,31,5},{-258,0,33,44,17},{-103,0,37,54,16},{-45,0,44,69,16}},slab,.18);
  body({0,deck,-174},{79,8,190},ash,.15);
  body({0,deck+2,-174},{70,4.6,189},dark,.15);
  body({0,62,-69},{98,46,39},slate,.12);
  box({0,64,-91},{66,23,8},black);
  body({0,79,-86},{97,11,57},ivory,.21);
  body({0,86,-64},{76,7,46},resin,.37);
  for(float s:{-1.f,1.f}){
   body({s*42,64,-91},{17,28,37},slate,.21);
   box({s*34,64,-103},{4,18,7},ice);
   body({s*37.5f,53,-172},{5,5,187},resin,.32);
   box({s*26,52.49,-183},{1.37,.33,168},ivory);
   box({s*7,52.55,-180},{.83,.31,171},ivory);
  }
  box({0,73,-103},{68,2,4},lit);
  if(lod==2){
   body({-74,79,55},{48,81,90},slab);
   body({-70,122,55},{33,18,54},steel);
   box({-70,115,55},{43,4,72},lit);
   for(float s:{-1.f,1.f}){
    body({s*121,0,41},{34,65,229},steel);
    box({s*139,18,41},{5,7,207},lit);
   }
   return;
  }
  for(int j=-2;j<=2;j++){
   box({j*12,62,-96},{10,7,3},navy);
   box({j*12,65,-98},{9,1.42,2},j%2?hot:ice);
   box({j*12,79,-115},{8,4,2},j%2?titan:dark);
  }
  for(int j=0;j<15;j++){
   float z=-257+j*10.5f;
   box({0,52.47,z},{1.55,.42,6},j%3?white:hot);
   for(float s:{-1.f,1.f}){
    box({s*32,52.55,z},{2,.82,4.1},j<4?hot:strobe);
    body({s*40,55,z},{8,6,7},j%3?slate:steel,.35);
    if(!lod){
     box({s*40,58.4,z},{6,1.5,2.7},j%4==0?strobe:black);
     for(int k=-1;k<=1;k++)box({s*(10+k*1.57f),52.53,z},{.7,.37,3.8},j%3==2?resin:slab);
    }
   }
  }
  sub(tr({0,52.8,-246}),[&]{
   for(float s:{-1.f,1.f})for(int j=0;j<3;j++)
    sub(tr({s*17,0,8.f*j})*rot(-s*.37f,Y),[&]{box(O,{11,.42,3},ivory);});
  });
  // Port-side island with cut windows and projecting observation deck.
  sub(tr({-74,38,58}),[&]{
   loft({{-106,8,14,15,9},{-62,0,31,26,31},{30,0,34,26,31},{48,0,27,16,15}},ash,.51);
   body({0,53,2},{57,14,95},ivory,.46);
   body({0,64,-1},{43,12,69},dark);
   for(int i=0;i<3;i++){
    float yy=63+i*6.f;
    body({0,yy,-4},{48-3.f*i,2.7,73-5.f*i},i==2?resin:slab,.26);
    body({0,yy+1.8f,-4},{44-3.f*i,1.3,70-5.f*i},i==1?strobe:lit,.26);
   }
   body({0,81,0},{37,8,62},ivory,.37);
   body({4,88,-4},{24,12,35},ash);
   body({4,96,-5},{31,7,47},dark);
   body({4,102,-5},{36,4,49},slab);
   cyl({5,100,8},{5,118,8},5,4,slate,12);
   if(!lod){
    for(int k=-5;k<=5;k++){
     box({k*3.42f,69.8f,-39.5},{.8,12,6},titan);
     box({-22.74f,69.8f,k*5.f-3},{6,13,1.2},ash);
    }
    for(int i=0;i<6;i++){
     V a(-9+i*3,103,-24+i*2);V b=a+Y*(18.f+19*(i%3));
     rod(a,b,.84,steel,5);box(b,{1.19,1.5,1.19},i%3?hot:ruby);
     rod(a+Y*11.f,a+Y*13.f,1.47,bronze,5);
    }
   }
  });
  for(float s:{-1.f,1.f}){
   // Recessed ship galleries, paired access decks and an outboard keel.
   V centre(s*121,0,41);
   body(centre,{29,62,229},steel,.35f);
   box(centre+X*s*15.f,{4,42,205},black);
   for(float up:{-1.f,1.f}){
    V p=centre+V(14*s,up*27,2);
    body(p,{24,14,235},slab,.49);
    box(p+X*s*13.f,{1,3,209},up>0?resin:ash);
    box(p+V(9*s,-up*8,0),{4,1.8,199},up>0?lit:strobe);
   }
   for(int j=0;j<7;j++){
    V p=centre+V(18*s,0,-89+j*29);
    body(p,{7,53,4},slate,.28f);
    box(p+V(4*s,0,0),{3,18,2},j%3?resin:hot);
    if(j<6){
     box(p+V(1*s,-7,15),{3,13,22},navy);
     for(int k=0;k<3;k++)box(p+V(3*s,k*5,14),{2,1.77,17},k==2?strobe:ivory);
    }
   }
   if(!lod){
    for(int k=0;k<9;k++){
     V p(s*(70.f+2.1f*k),-14,-220+k*18);
     rod(p+V(-s*14,0,1),p+V(s*6,0,3),1.67,bronze);
     body(p+X*s*6.f,{4,18,4},ash);
     box(p+X*s*8.7f,{2.3,6,2},k%2?ice:hot);
    }
    V p(s*98,49,197);
    for(int k=-3;k<=3;k++)body(p+V(k*5,4,k*2),{3,11,26},k%2?steel:bronze);
    for(int k=0;k<6;k++){
     float z=-303.f+k*8;
     body({s*(28+k*2.25f),23,z},{12,15,6.2f},k==3?resin:ash);
     box({s*(34+k*2.25f),23,z},{2,2,4},k%2?lit:slab);
    }
   }
  }
 }
 void escortTrim(){
  const Paint armor(0x526273),polar(0xcbd0cf),umber(0x674537),foil(0xc88a48),oxide(0xbb3421),ash(0x343440),brake(0xeb531c,2.8f),halo(0xffc196,2.6f);
  if(type==REAVER){
   // An armoured vaned hull with staggered fins, exposed ribs and heat vents.
   for(float s:{-1.f,1.f}){
    loft({{-361,0,31*s,6,8},{-201,0,91*s,22,16},{-106,0,119*s,26,16},{78,0,150*s,18,9},{186,0,174*s,14,7}},oxide,.44f);
    loft({{-341,s*108,-8,5,8},{-242,s*118,0,14,32},{-112,s*92,1,20,24},{45,s*101,0,10,6}},ash,.45);
    loft({{-331,s*116,-9,3,4},{-248,s*127,1,6,18},{-183,s*122,1,4,12}},red,.27);
    if(lod<2){
     for(float d:{-1.f,1.f}){
      loft({{-302,19*s,38*d,3,6},{-198,32*s,51*d,5,14},{-91,43*s,75*d,7,18},{113,47*s,99*d,8,29},{280,17*s,179*d,3,6}},titan,.47);
      loft({{-229,30*s,44*d,2,4},{-84,49*s,71*d,3,11},{109,52*s,96*d,5,22},{274,21*s,164*d,3,6}},black);
      rod({s*37,d*94,-141},{s*44,d*123,118},3,bronze,7);
      rod({s*44,d*123,118},{s*11,d*211,293},2.62,foil,7);
      for(int j=0;j<13;j++){
       float z=-113+j*18.f;V l((44.f+j*.82f)*s,(68.f+2.75f*j)*d,z);
       body(l,{10,31+j*.46f,13},j%4?ash:umber,.41);
       box(l+X*6.f*s,{3,23,5},j%4?bronze:brake);
       if(!lod){
        V p=l+Y*18.f*d;
        box(p,{8,12,8},armor);
        for(int k=-1;k<2;k++)box(p+V(5*s,3*k,0),{2,1.5,6},k?slate():halo);
        rod(l-X*s*2.f-Y*12.f*d,l-X*14.f*s-Y*41.f*d,2.7,steel,5);
       }
      }
      for(int j=0;j<6;j++){
       float a=j*.16667f;
       V q=V(s*(128-12*a),d*(16-5*a),-258+59*a);
       body(q,{14,15.f-5*a,7},j%3?armor:red,.21);
       box(q+X*s*7.18f,{2.5,6,3.6},j==3?brake:umber);
      }
     }
     for(int i=0;i<9;i++){
      V p(s*(97+1.27f*i),9,-153+i*37);
      body(p,{19,24,19},i%3?titan:red);
      box(p+X*s*10.f,{3,8,10},black);
      box(p+X*s*12.f,{2,1.7,8},halo);
     }
    }
   }
  }
  if(type==TRIDENT){
   // Stiffening strakes along the wing roots. Wide vents open toward the tail.
   loft({{-402,0,-5,13,8},{-309,0,14,18,16},{-181,0,35,37,17},{-72,0,44,43,16}},armor);
   body({0,57,-168},{68,19,65},ash);
   for(float s:{-1.f,1.f}){
    loft({{-379,s*14,0,7,7},{-251,s*21,36,8,5},{-112,s*44,55,14,8}},polar);
    loft({{-331,s*35,18,3,4},{-165,s*68,47,15,14},{10,s*92,48,18,10}},armor,.47);
    loft({{-71,s*153,4,9,4},{57,s*183,13,33,19},{260,s*171,2,16,8},{328,s*166,-7,4,4}},armor);
    loft({{-83,s*126,7,7,7},{34,s*184,21,27,17},{88,s*186,21,22,14},{249,s*174,5,6,7}},oxide);
    if(lod==2)continue;
    loft({{-258,s*44,31,5,3},{-129,s*62,58,7,5},{50,s*74,64,9,5},{179,s*95,42,4,3}},polar);
    rod({s*38,13,-290},{s*73,23,-138},3,bronze);
    for(int j=0;j<12;j++){
     float z=-100+20.f*j;
     V q=V(s*(82+4.35f*j),50-j*.26f,z);
     body(q,{48,17,17},j==6||j==7?oxide:armor,.22f);
     box(q+Y*9.f,{22,2,11},dark);
     box(q+Y*11.f,{5,1,7},j%4?steel:ice);
     if(!lod)for(int k=-2;k<=2;k++)box(q+V(k*3,11,0),{1,2,8},k==0?foil:steel);
    }
    for(int i=0;i<10;i++){
     float z=88+i*14;
     V q(s*(199-i*1.6),2-i*.28f,z);
     body(q,{20,42-1.55f*i,11},i%5?slate():polar,.31f);
     box(q+X*s*11.f,{4,14,5},i%3?lit:bronze);
    }
    for(int i=0;i<5;i++){
     V q(s*(19+4*i),26+4*i,-295+i*23);
     body(q,{11,12,18},i%4?armor:oxide);
     box(q+Y*6.6f,{7,2,9},dark);
    }
   }
   if(lod<2)for(int j=-4;j<5;j++){
    V q(j*6.2f,66,-168);body(q,{5,3,51},j%4?armor:bronze);
    box(q+Y*2.f,{2,2,37},j%3?black:ice);
   }
  }
  if(type==TENDER){
   // Paired spools, pressure cylinders, trusses and the forward logistics unit.
   body({0,15,-257},{113,81,44},titan,.38);
   body({0,25,-278},{79,34,19},polar,.39);
   box({0,25,-289},{73,15,7},dark);
   for(float s:{-1.f,1.f}){
    rod({s*33,45,-91},{s*33,45,153},9,umber,12);
    body({s*66,9,-213},{31,84,73},armor,.27);
    if(lod==2)continue;
    for(int i=0;i<6;i++){
     V p(s*92,0,-104+53*i);
     body(p,{14,134,9},i==1||i==4?gold:slate(),.36);
     for(float d:{-1.f,1.f}){
      V q=p+Y*d*60.f;
      body(q-X*39.f*s,{96,9,8},titan,.28);
      box(q+X*7.f*s,{3,7,4},i%2?ice:hot);
      if(i==5)continue;
      V r=p+V(0,32*d,26);
      rod(q,p+Z*48.f,1.87,armor,6);
      if(!lod){
       for(int h=0;h<5;h++)box(r+V(2.6*s,22*d,4*(h-2)),{2.8,4,1.91},h==2?black:bronze);
       body(q+V(-s*11,6*d,22),{14,9,33},i==0?oxide:slate());
       box(q+V(-s*11,11*d,24),{6,4,13},i==2?lit:foil);
      }
     }
    }
    for(int k=0;k<8;k++){
     float x=s*(k*4+2.f);
     box({x,25,-294},{2.9,7.2,5},k%2?lit:navy);
    }
    for(int k=-3;k<=3;k++){
     V p(s*85,k*9.f,-214);body(p,{13,7,58},k%2?armor:bronze);
     box(p+X*7.f*s,{4,3,47},k%4?black:lit);
    }
   }
  }
 }
 void ringTrim(){
  Paint ash(0x424352),oxide(0x922a32),pewter(0x778093),copper(0xc78a4e),slit(0xff8d57,2.3f);
  sub(rot(PI*.5f,X),[&]{
   int n=lod==2?36:lod==1?72:108;
   band(O,179,26,109,ash,n);band(O,158,9,117,copper,n);
   band(O,151,4,123,black,n);
   for(float side:{-1.f,1.f}){
    for(int i=0;i<6;i++){
     float phase=i*TW/6+.0873f;
     band(Y*66.f*side,198,27,11,i%3?ash:oxide,12,phase,.966f);
     band(Y*72.f*side,182,4,4,bronze,12,phase,.922f);
     if(lod<2)band(Y*77.f*side,177,2.01,3,i%3?slit:ruby,12,phase,.822f);
    }
    if(lod<2)for(int i=0;i<36;i++)sub(rot(TW*i/36,Y),[&]{
     body({0,side*73,199},{21,11,26},i%3?dark:oxide,.33f);
     box({0,side*79,200},{17,3,18},black);
     box({0,side*81,200},{8,2,9},i%6?pewter:slit);
     body({0,side*60,158},{13,9,22},i%4?titan:copper,.23);
     if(!lod){
      for(int j=-2;j<=2;j++)box({j*2.7f,side*83,200},{1,5,15},j?steel:slit);
      box({0,side*65,157},{6,3.5,17},black);
      box({0,side*68,157},{2.5,2,15},i%3?slit:red);
     }
    });
   }
  });
  for(float s:{-1.f,1.f}){
   loft({{-305,0,s*142,5,8},{-147,0,s*208,21,22},{-37,0,223*s,32,22},{83,0,s*202,17,6}},oxide,.42);
   if(lod<2){
    for(int k=0;k<9;k++){
     V q(0,s*(179.f+k*6.2f),-225.f+k*17.f);
     body(q,{27+3.8f*k,12,14},k%3?ash:copper);
     box(q+Y*s*6.7f,{20,2,7},k%3?dark:slit);
    }
    for(float d:{-1.f,1.f}){
     for(int j=0;j<8;j++){
      V q(s*(181-j*1.56f),d*(91-j*3.f),41+j*17.f);
      body(q,{25,54-j*1.56f,13},j<3?ash:pewter);
      box(q+X*13.f*s,{4,26,8},j%3?dark:copper);
      box(q+X*15.f*s,{2,11,3},j%3?slit:oxide);
     }
    }
   }
  }
 }
 void crownTrim(){
  Paint ink(0x262534),wine(0x922034),plate(0x555363),acc(0xbe8544),light(0xff6843,2.7f);
  for(float s:{-1.f,1.f}){
   for(float d:{-1.f,1.f}){
    loft({{-555,s*354,d*38,14,3},{-354,s*314,d*61,31,6},{-148,s*289,d*95,63,7},{152,s*249,d*119,74,9},{321,s*212,d*91,42,11}},wine,.37);
    loft({{-516,s*377,d*19,7,7},{-237,s*364,d*49,28,17},{-101,s*361,d*69,26,31},{134,s*362,d*72,25,29},{251,s*331,d*72,34,26}},plate,.47);
    if(lod==2)continue;
    for(int j=0;j<15;j++){
     float v=j/15.f;
     V p(s*(360-56*v),d*(41+52*v),-523+v*376);
     body(p,{21+67*v,10+13*v,21},j>=4&&j<=6?acc:j%4?plate:ink,.45f);
     box(p+Y*d*(6.f+v*7),{14+54*v,2,6},j%3?ink:light);
     if(!lod)for(int k=-1;k<=1;k++)box(p+V(k*9*v,d*(6.f+v*9),0),{3,3,16},k?acc:red);
    }
    for(int k=0;k<12;k++){
     float u=k/12.f;
     V p(s*(228-67*u),d*(83+23*u),-127.f+u*313);
     body(p,{22,28,19},k%4?plate:bronze,.33);
     box(p+Y*d*14.f,{16,6,13},ink);
     box(p+Y*d*18.f,{5,3,11},k%5?light:bronze);
    }
   }
   if(lod<2)for(int i=0;i<22;i++){
    float u=i/22.f;
    body({s*(346-84*u),0,-483.f+350*u},{38+43*u,17+14*u,11},i%2?bronze:ink);
    box({s*(326-104*u),0,-483.f+350*u},{6,8,8},i%3?red:light);
   }
  }
 }
