 // The gallery uses the flight meshes with their finest level of detail.
 struct CatalogEntry{int model;const char* name;const char* group;const char* info;const char* code;float scale;};
 const std::array<CatalogEntry,15> fleet={{
  {RAPTOR,"KESTREL","制空戦闘機","低軌道防衛群の主力。双発の推進器と後退翼を持ち、旋回と加速の釣り合いがいい。","ODF   /   07",1.f},
  {SWIFT,"NEEDLE","高速迎撃機","長い機首を挟む二本の細い艇体。軽量な機体で回避から素早く復帰する。","ODF   /   12",.94f},
  {MANTIS,"HARRIER","重攻撃機","横一列に並んだ四つの噴口が目印。重装甲と四連射撃で正面から突破する。","ODF   /   33",.94f},
  {FIEND,"WRAITH","環状戦闘機","炉心を囲む三枚の翼が特徴。正面から近づくと中央に赤い環が見える。","NIGHT   /   01",.94f},
  {STING,"SCYTHE","軽迎撃機","鎌のように湾曲した翼を機首の両側に持つ。鋭い旋回で背後に回り込む。","NIGHT   /   02",1.06f},
  {TITAN,"GOLIATH","重攻撃機","四本の装甲艇を中央の機関部で束ねた重装機。火星では母艦に迫る編隊を率いる。","NIGHT   /   03",.84f},
  {ARK,"ARK","航空母艦","オーロラ隊の母艦。長い両舷に格納庫と発艦レーンを持ち、戦域に予備機を送る。","ODF   /   CV",.021f},
  {TRIDENT,"TRIDENT","護衛巡洋艦","両側の翼と高い艦橋を結ぶ光の環が目印。母艦の前方を横切る。","ODF   /   CA",.019f},
  {TENDER,"TENDER","補給艦","上下二段に並ぶ貨物区画を四つの推進器で運ぶ。外周から艦隊を支える。","ODF   /   AOE",.027f},
  {REAVER,"REAVER","強襲巡洋艦","艦尾から上下に伸びる装甲板と舷側に連なる発光部で識別できる。","NIGHT   /   CR",.019f},
  {ECLIPSE,"ECLIPSE","中継巡洋艦","円形の船体が艦隊の中継点を担う。中央の空間は小型機が通過できる。","NIGHT   /   EC",.023f},
  {CROWN,"CROWN","敵旗艦","二本の長い船体で中央のコアを覆う。防壁が消えた後の連鎖崩壊に注意。","NIGHT   /   CC",.0115f},
  {BASTION,"BASTION","精錬要塞","四基の炉を組み込んだ巨大な精錬施設。赤い岩石の帯に潜み、母艦を脅かす。","NIGHT   /   BS",.0134f},
  {ORACLE,"ORACLE","軌道要塞","木星の軌道環の奥に浮かぶ六枚の外殻。中央に回転する絞りが見える。","NIGHT   /   OR",.0123f},
  {REGENT,"REGENT","指揮要塞","土星の環に出現した双塔型の移動要塞。四隅の動力部が中央の二重環を支えている。","NIGHT   /   RG",.0116f}
 }};
 int item=0,skyID=0;
 bool turntable=true;
 float arcX=-2.47f,arcY=.31f,dolly=1;
 void selectItem(int i){
  item=(i+15)%15;dolly=1;arcX=-2.46f;arcY=.355f;
  if(item==14){arcX=-2.68f;arcY=.117f;}
  if(item==5||item==3)arcY=.147f;
  if(item==8||item==7)arcX=-.65f;
  audio.play(RADIO,.115f,1.4f+item*.067f);
 }
 void galleryControl(){
  auto& in=input;auto* k=in.pushed;
  if(k[GLFW_KEY_A]||k[GLFW_KEY_LEFT])selectItem(item-1);
  if(k[GLFW_KEY_D]||k[GLFW_KEY_RIGHT]||k[GLFW_KEY_TAB])selectItem(item+1);
  if(k[GLFW_KEY_C])skyID=(skyID+1)%4;
  if(k[GLFW_KEY_SPACE]||k[GLFW_KEY_ENTER])turntable=!turntable;
  if(in.pressed[0]&&selection>=0){selectItem(selection);return;}
  if(in.button[0]&&in.move){turntable=false;arcX-=in.dx*.0063f;arcY+=in.dy*.0063f;}
  dolly=clamp(dolly*powf(.876f,(float)in.scroll),.46f,1.48f);
 }
 void moveGallery(float dt){
  float ax=input.analog(2),ay=input.analog(3);
  auto* k=input.held;
  if(abs(ax)+abs(ay)>.01)turntable=false;
  arcX+=dt*(turntable?.166f:ax*2.6f);
  arcY=clamp(arcY+dt*ay*1.8f,-1.48f,1.48f);
  dolly=clamp(dolly*expf(dt*(k[GLFW_KEY_S]+k[GLFW_KEY_DOWN]-k[GLFW_KEY_W]-k[GLFW_KEY_UP]+input.analog(1))),.46f,1.48f);
 }
 void showcase(){
  auto entry=fleet[item];auto& g=render;
  g.setup(skyID,clock,opt.quality);
  int id=entry.model;
  float size=entry.scale;
  V eye=V(sinf(arcX)*cosf(arcY),sinf(arcY),cosf(arcX)*cosf(arcY))*26.f*dolly;
  V pivot=V(0,0,id==SWIFT?-1.56:id==FIEND?-1.33:id==STING?-1.42:id==CROWN?-1.68:0);
  cam.set(pivot+eye,pivot,Y,40,.095);
  g.focus=O;
  g.light(cam.eye*.35f+cam.up*7.f+cam.right*9.f,V(1.1f,1.32f,1.84f),27);
  g.light(-cam.forward*5.f-cam.up*5.f-cam.right*12.f,V(1.55f,.49f,.19f),26);
  g.light(cam.forward*8.f+cam.up*13.f,V(1.61f,2.12f,2.58f),28);
  g.ship(id,sc(size),length(eye),size,.4f,0,0,true,id<3?opt.livery[id]:0);
 }
 void paintChoices(float r,float y,int craft){
  if(craft<0||craft>2)return;
  auto& u=ui;int v=opt.livery[craft];
  const char* styles[]={"AURORA","NOCTURNE","VERMILION","WHITEOUT"};
  int swatch[]={craft==0?0xff6639:craft==1?0x47d6c7:0xffb655,0x5cbdff,0xef4525,0xe8f5ff};
  int paint[]={0xe2e3dd,0x152a46,0x73101a,0x6f90aa};
  int edge[]={0x445564,0x6bd8ed,0xf2cb68,0x1d3874};
  float x=r-244;
  u.grad(r-612,y-32,612,64,op(ink,.0),op(ink,.53));
  u.label(x-20,y,string("F    /    塗装       ")+styles[v],18,paper,2,1.44f);
  for(int j=0;j<4;j++){
   bool hover=u.hover(x+62*j,y-25,59,50);
   if(hover)selection=300+j;
   V2 p(x+62*j+4,y-12);
   u.rect(p.x-1,p.y-1,54,26,op(ink,.91));
   u.rect(p.x,p.y,52,24,V4(rgb(paint[j]),1));
   u.quad(p+V2(0,24),p+V2(21,0),p+V2(42,0),p+V2(21,24),V4(rgb(swatch[j]),1));
   u.quad(p+V2(26,24),p+V2(47,0),p+V2(51,0),p+V2(30,24),V4(rgb(edge[j]),1));
   u.rect(p.x,p.y+30,52,3,j==v?sunset:op(paper,hover?.89f:.21f));
  }
 }
 void galleryHUD(){
  if(!showHUD||pendingShot)return;
  auto& u=ui;float l=u.left+44,r=u.right-44;
  auto e=fleet[item];bool foe=(item>=3&&item<6)||item>=9;V4 accent=foe?sunset:aqua;
  u.grad(0,0,u.W,221,op(ink,.89),op(ink,0),false);
  u.grad(0,713,u.W,367,op(ink,0),op(ink,.98),false);
  u.emblem(l+19,84,23,accent);
  u.label(l+63,84,"機体図鑑",26,paper,0,4);u.text(l+245,87,"FLEET ARCHIVE",17,dim,0,3);
  u.label(r,84,fmt("%02d    /    15",item+1),23,paper,2,3);
  if(item<3)paintChoices(r,779,item);
  u.label(l,787,e.code,19,accent,0,4);u.label(l-2,855,e.name,62,paper,0,4);
  u.label(l,922,string(e.group)+"    /    "+e.info,21,paper);
  float step=38,x=r-step*15;
  for(int j=0;j<15;j++){
   bool within=u.hover(x+j*step,827,step,66);
   if(within)selection=j;
   u.rect(x+step*j,878,31,3,j==item?accent:op(paper,within?.98:.32));
   u.label(x+step*j+15.5,853,fmt("%02d",j+1),16,j==item?accent:within?paper:dim,1);
  }
  u.rect(l,960,r-l,1,op(paper,.32));
  u.key(l,1009,"A D","機体");u.key(l+164,1009,"SPACE",turntable?"回転を止める":"自動回転");
  u.key(l+450,1009,"C","宙域");u.key(l+593,1009,"F2","表示");u.key(l+749,1009,"F12","撮影");u.key(l+918,1009,"SHIFT + F12","4K");
  u.label(r,1009,"ドラッグ  回転    ホイール  距離    ESC  戻る",18,paper,2);
 }
