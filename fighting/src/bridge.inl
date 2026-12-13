 // Recessed multifunction displays. Mesh UVs index three regions of a single,
 // live cockpit render target. Thin metal lips shadow their laminated glass.
 void flightDeck(){
  bool fast=type==COCKPIT_SWIFT, heavy=type==COCKPIT_HEAVY;
  Paint edge=fast?Paint(0x268c89):heavy?Paint(0xa27937):Paint(0x495e7b);
  Paint status=fast?Paint(0x38ffc6,1.17f):heavy?Paint(0xff9a33,1.13f):Paint(0x91dcfa,1.33f);
  for(int j=-1;j<=1;j++){
   float s=j;
   float w=j?.248f:.272f,h=j?.150f:.127f;
   float left=j<0?0:j==0?600:1384;
   float right=j<0?600:j==0?1384:1984;
   M m=tr(j?V(s*.481f,-.265f,-.616f):V(0,-.241f,-.512f))*rot(-s*(fast?.31f:heavy?.239f:.282f),Y)*rot(j?-.141f:-.169f,X);
   sub(m,[&]{
    // Glass in the centre of a dark, extruded magnesium bezel.
    body({0,0,-.035},{w+.073,h+.075,.059},titan,.135f);
    body({0,0,-.017},{w+.056,h+.054,.032},black,.115f);
    body({0,0,-.005},{w+.016,h+.019,.009},Paint(0x0c1421),.042f);
    auto screenPoint=[&](float x,float y){
     V p=t({x*w*.5f,y*h*.5f,.0012f});
     V uv((x<0?left+1:right-1)/1984.f,y<0?.003f:.997f,0.f);
     v.push_back({p,unit(mat3(xf)*Z),uv,-7.f});
    };
    screenPoint(-1,-1);screenPoint(1,-1);screenPoint(1,1);
    screenPoint(-1,-1);screenPoint(1,1);screenPoint(-1,1);
    for(float a:{-1.f,1.f}){
     float y=a*(h*.5f+.0091f),x=a*(w*.5f+.01f);
     body({0,y,.002},{w+.012,.013,.013},dark,.2f);
     box({0,y-a*.0067f,.0042f},{w+.001,.0009,.004},steel);
     body({x,0,.0022f},{.017,h+.014,.015},dark);
     box({x-a*.008f,0,.005},{.0012,h,.004},titan);
     for(int k=0;k<6;k++){
      float b=(k-2.5f)*.0218f;
      body({x,b,.01},{.0125,.017,.009},black);
      body({x,b,.0147},{.01,.013,.0041},k%3?titan:edge);
      box({x-a*.0004f,b,.0171},{k%2?.0045:.002,.00117,.001},k%3?white:status);
     }
     for(float b:{-1.f,1.f}){
      V p(x,b*(h*.5f+.01f),.01);
      rod(p-Z*.011f,p,.0104,dark,10);
      rod(p,p+Z*.002f,.0063,silver,12);
      rod(p+Z*.002f,p+Z*.0026f,.0044,black,6);
      box(p+Z*.0028f,{.006,.0011,.0004},titan);
     }
     V p(a*(w*.5f-.011f),-h*.5f-.016f,.0084);
     rod(p-Z*.009f,p,.011,black,14);
     rod(p,p+Z*.016f,.0083,steel,14);
     for(int k=0;k<12;k++){
      V q=p+V(.0084f*cosf(TW*k/12),.0084f*sinf(TW*k/12),.002f);
      rod(q,q+Z*.013f,.00157,black,5);
     }
     rod(p+Z*.016f,p+Z*.019f,.0072,dark,12);
     box(p+V(0,.004,.0193),{.0013,.005,.001},status);
    }
    for(int k=-4;k<=4;k++){
     V p(k*.022f,h*.5f+.00934f,.008f);
     body(p,{.0195,.011,.011},k==0?edge:Paint(0x252f39));
     box(p+Z*.006f,{.012,.00156,.001},k%4?black:status);
     body({k*.021f,-h*.5f-.01f,.01f},{.018,.011,.012},k==-2?edge:dark);
     box({k*.021f,-h*.5f-.01f,.016f},{.007,.0015,.0006},k%3==0?status:silver);
    }
   });
  }
  // Cabling, an anti-glare hood, perforated vents and two banks of switches.
  for(float s:{-1.f,1.f}){
   sub(tr({s*.232f,-.258f,-.603f})*rot(-s*.198f,Y)*rot(-.27f,X),[&]{
    body(O,{.103,.201,.094},dark);
    body({0,0,.039},{.092,.19,.042},black);
    for(int k=0;k<5;k++){
     float y=.067f-k*.033f;
     body({-.003f,y,.059f},{.073,.026,.009},steel);
     for(float d:{-1.f,1.f}){
      V p(d*.019f-.003f,y,.065);
      box(p,{.031,.024,.008},dark);
      if(k>1){
       rod(p+Z*.003f,p+Z*.006f,.0094,black,10);
       V q=p+V(0,k==3?.01f:-.01f,.025f);
       rod(p,q,.0037,silver,8);
       rod(q,q+Z*.003f,.0056,k==2?edge:titan);
      }else {
       box(p+Z*.0042f,{.026,.018,.008},k==1?edge:navy);
       box(p+Z*.0095f,{.017,.004,.003},k==1&&d<0?hot:status);
      }
     }
    }
   });
   for(int j=0;j<5;j++){
    V a(s*(.154f+j*.008f),-.218f,-.55f),b=a+V(s*.056f,-.097f,-.044f);
    rod(a,b,.0039,j%3?black:bronze,7);
   }
   body({s*.159f,-.228f,-.819f},{.288,.079,.245},black);
   body({s*.151f,-.193f,-.803f},{.299,.012,.229},Paint(0x2c384b));
   for(int j=0;j<18;j++){
    V p(s*(.022f+j*.0144f),-.186f,-.806f);
    box(p,{.009,.005,.13},black);
    box(p+Z*.072f,{.012,.004,.004},titan);
   }
   for(int k=0;k<11;k++){
    V p(s*(.304f+k*.023f),-.237f,-.77f);
    body(p,{.022,.118,.093},k%4?dark:titan);
    box(p+V(0,.012f,.048f),{.015,.031,.003},black);
    box(p+V(0,.027f,.05f),{.011,.004,.003},k%3?edge:status);
    box(p+V(0,.006f,.05f),{.008,.008,.003},k==3?hot:silver);
   }
  }
 }
