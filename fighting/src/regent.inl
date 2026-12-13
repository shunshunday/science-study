 // Sable Line / REGENT. A pair of vertical citadels tethered by a flywheel.
 void regent(){
  Paint obsidian(0x282937),umber(0x765238),brass(0xc49556),porcelain(0xc6bca5),oxide(0x375859),jade(0x27d6aa,1.91f),pearl(0xffe6b9,2.7f);
  int n=lod==2?24:lod==1?48:96;
  for(float side:{-1.f,1.f}){
   // Tall outer keels and staggered backing plates. Vertical is local +Z.
   sub(rot(-PI*.5f,X),[&]{
    auto keel=[&](float z,float w,float d,float depth,float x=226.f){return Sec{z,side*x,d,w,depth};};
    loft({keel(-554,7,32,12,183),keel(-412,43,8,64,199),keel(-255,79,13,111,222),keel(-82,61,18,102),keel(128,67,16,106),keel(296,76,33,113,218),keel(442,52,18,70,202),keel(653,6,47,12,184)},obsidian,.49f);
    loft({keel(-497,7,75,9,189),keel(-318,31,106,27,218),keel(-162,34,96,29),keel(282,31,131,32,219),keel(444,21,75,26,203),keel(626,5,57,7,184)},umber,.42f);
    loft({keel(-526,5,59,8,189),keel(-314,14,137,11,216),keel(-97,14,117,16),keel(263,15,151,19,218),keel(456,11,91,12,203),keel(638,3,56,4,184)},brass,.28f);
    loft({keel(-372,2,-36,7,272),keel(-195,34,-96,65,302),keel(18,25,-121,74,325),keel(368,29,-76,41,306),keel(524,4,-3,8,260)},oxide,.61f);
    loft({keel(-319,4,-91,7,293),keel(-186,28,-73,18,322),keel(18,25,-102,42,332),keel(352,21,-55,19,312),keel(475,4,-21,6,278)},brass,.6f);
    loft({keel(-339,9,-116,12,233),keel(-186,55,-129,72,247),keel(111,63,-137,79,251),keel(341,27,-86,38,230)},titan,.49f);
    for(float sg:{-1.f,1.f}){
     V a(side*196,65,sg<0?-433:511),b(side*184,50,sg<0?-573:669);
     rod(a,b,lod==2?4.1:2.6,brass,8);rod(b,b+Z*sg*8.f,2.85,jade,8);
     V h(side*218,58,sg*315);
     body(h,{116,198,97},obsidian,.44);
     body(h+Y*101.f,{112,30,77},umber,.49);
     if(lod<2)for(int q=0;q<8;q++){
      V p0=h+V(52*side,92,(q-3.5)*9);
      rod(p0,p0+Y*40.f-X*side*16.f,2.5,q%3?brass:pearl,6);
     }
    }
    for(int j=-4;j<=5;j++){
     float f=j*65.f-11;
     float x=side*(277-abs(f)*.022f);
     V v(x,-34,f);
     body(v,{56,204,52},j==-3||j==4?porcelain:obsidian,.41);
     body(v+X*side*28.f+Y*16.f,{16,152,44},j%3?titan:brass);
     box(v+Y*101.f,{38,6,23},black);
     box(v+Y*106.f,{28,5,4.2},j%3?jade:hot);
     if(!lod)for(int k=-5;k<=5;k++){
      V q=v+V(side*39.f,k*12.f+21,0);
      box(q,{11,7,28},k%4?umber:dark);
      box(q+X*side*6.f,{2.6,3,19},k%4?bronze:pearl);
     }
    }
   });
   for(float up:{-1.f,1.f}){
    // Axial extensions are deliberately unequal.
    float h=up<0?359:410;
    V arch(side*105,up*251,64);
    rod({side*175,up*h,35},{0,up*194,43},32,obsidian,n/3);
    rod({side*183,up*(h-44),-3},{0,up*172,9},11.6,brass,n/4);
    rod({side*186,up*(h-71),-11},{0,up*155,0},4,jade,8);
    rod({side*241,up*239,-31},{side*340,up*94,41},23,umber,n/4);
    rod({side*301,up*169,-21},{side*443,up*92,53},9,brass,9);
    V tip(side*443,up*92,53);
    loft({{-124,side*465,up*76,2,4},{-33,side*452,up*81,9,13},{65,tip.x,tip.y,17,24},{113,side*412,up*99,12,9}},obsidian,.46);
    rod({side*465,up*76,-132},{side*465,up*76,-115},2.5,jade,7);
    V hub(side*220,up*315,-159);
    sub(tr(hub)*rot(PI*.5f,X),[&]{
     band(O,77,21,35,obsidian,n);
     band(-Y*13.f,65,14,24,brass,n);
     band(-Y*22.f,53,4,12,jade,n);
     cyl(Y*6.f,-Y*8.f,61,55,dark,n);
     band(-Y*13.f,42,5,8,titan,n);band(-Y*18.f,31,4,7,brass,n);
     cyl(-Y*10.f,-Y*19.f,16,12,oxide,n);cyl(-Y*19.f,-Y*20.f,9,7,jade,n);
     if(lod<2)for(int r=0;r<12;r++)sub(rot(TW*r/12,Y),[&]{
      box({0,-21,38},{4,9,19},r%3?slate():hot);
     });
     if(lod<2)for(int k=0;k<16;k++)sub(rot(k*TW/16,Y),[&]{
      body({0,-4,72},{14,39,17},k%4?oxide:porcelain,.25f);
      box({0,-25,72},{6,4,12},k%4?umber:hot);
     });
    });
    engine({side*245,up*123,238},38,true,true);
    engine({side*296,up*42,201},21,true,true);
    if(lod<2){
     for(int i=0;i<10;i++){
      V p=mix(V(0,up*173,5),V(side*182,up*(h-52),-4),.1f*i);
      body(p,{15,27,83},i%4?steel:brass);
      box(p-Z*43.f,{6,18,4},i%3?obsidian:pearl);
     }
     for(int k=0;k<5;k++){
      float y=up*(451+k*21.f),x=side*(195-k*2.f);
      rod({x-13,y,-83},{x+13,y,-83},2.4,k==3?jade:brass,6);
     }
    }
   }
   if(lod<2)for(int i=-7;i<=7;i++){
    V p(side*206,i*31.f+8,-118-i*2.7f);
    body(p,{78,26,54},i%5?titan:oxide,.42f);
    body(p+Z*-28.f,{69,19,10},i%2?obsidian:umber);
    for(int j=-2;j<=2;j++)box(p+V(j*11.f,0,-34),{6,9,3},(i+j)%4==0?jade:brass);
   }
   if(!lod){
    sub(tr({side*250,15,192})*rot(.5f*PI,X),[&]{city(O,79,397,26,obsidian,10,29,true);});
    sub(tr({side*201,5,-140})*rot(-.5f*PI,X),[&]{city(O,78,443,18,titan,9,38,true);});
    for(int k=0;k<4;k++){
     V p((165+k*9)*side,411-k*9,72);
     rod(p,p+Y*(77.f+k*21),2.4,brass);box(p+Y*(77.f+k*21),{4,6,4},pearl);
    }
   }
   cabin({side*227,380,-6},1.23,true);
  }
  sub(rot(.5f*PI,X),[&]{
   band(O,192,36,68,obsidian,n);
   band(O,169,9,93,brass,n);
   band(O,151,5,76,obsidian,n);band(-Y*33.f,149,4,8,jade,n);band(Y*33.f,149,4,8,jade,n);
   if(lod<2)for(int i=0;i<64;i++)sub(rot(TW*i/64,Y),[&]{
    body({0,0,181},{11,104,33},i%4?oxide:brass,.4);
    box({0,-54,181},{4.3,5,21},i%3?jade:pearl);
   });
  });
 }
 void gimbal(){
  Paint jade(0x1ad9b4,1.21f);
  band(O,134,14,17,slate(),72);
  band(O,137,5,10,bronze,72);
  band(O,122,4,18,dark,72);
  for(int k=0;k<8;k++)band(O,119,3,17,jade,8,k*PI/4,.592f);
  for(int i=0;i<16;i++)sub(rot(i*TW/16,Y),[&]{
   body({0,0,128},{14,26,33},i%4?steel:gold);
   box({0,-14,128},{5,4,22},jade);
   box({0,14,128},{5,4,22},jade);
  });
 }
