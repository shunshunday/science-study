#pragma once
// A set of key-art photographs staged in the engine. HUD-free, 16:9.
void photographs(){
 audio.init(true);
 for(int zone=0;zone<4;zone++){
  Battle g;g.init({zone,zone%3,1,0,204,false},true,718412+zone*189);
  for(int f=0;f<560;f++)g.step(1.f/120,{});
  for(int off=0;off<4;off++){
   for(int f=0;f<62;f++)g.step(1.f/120,{});
   V p(153,211,1682),aim(11,53,-1181);
   float roll=-.185;
   if(zone==1){p={437,328,1080};aim={-115,7,-1320};roll=.411;}
   if(zone==2){p={-89,111,582};aim={37,125,-1458};roll=-.31;}
   if(off==1){
    if(zone==0){p={127,222,1181};aim={-514,133,-1286};roll=-.246;}
    if(zone==1){p={-361,51,-498};aim={201,-129,-2241};roll=-.25;}
    if(zone==2){p={348,143,-634};aim={-71,151,-1932};roll=.211;}
   }
   if(off==2){
    if(zone==0){p={338,143,2040};aim={-381,-41,-760};roll=.29;}
    if(zone==1){p={240,-56,1269};aim={-418,-176,-388};roll=-.186;}
    if(zone==2){p={-57,157,1089};aim={40,-53,-1400};roll=.31;}
   }
   if(off==3){
    p=g.boss+V(zone==1?-779:834,304,zone==0?968:956);aim=g.boss;roll=zone==0?.187:-.17;
    g.explode(g.bossPoint({-214,122,-254}),91,O,true);
    g.explode(g.bossPoint({234,125,-140}),72,O,true);
    for(int f=0;f<38;f++)g.step(1.f/120,{});
   }
   if(zone==3){
    if(off==0){p={77,259,2270};aim={166,-164,-1374};roll=-.303;}
    if(off==1){p={221,78,1782};aim={-591,77,-1213};roll=.186;}
    if(off==2){p={-231,283,1003};aim={-481,-136,-1412};roll=-.21;}
    if(off==3){p=g.boss+V(-571,67,1419);aim=g.boss+V(86,0,0);roll=-.32;}
   }
   float fov=off==3?55:49;
   cam.set(p,aim,unit(Y+X*roll),fov);
   render.setup(zone,g.time,3);
   render.exposure=zone==1?.93f:1.f;
   g.scene(false);
   auto cast=[&](int kind,float x,float y,float z,float heading,float pitch,float bank,float size,bool focus=false){
    V pos=p+(cam.forward+cam.right*x*tanf(radians(fov*.5f))*aspect+cam.up*y*tanf(radians(fov*.5f)))*z;
    Q angle=face(cam.forward,cam.up)*angleAxis(heading,Y)*angleAxis(pitch,X)*angleAxis(bank,Z);
    if(focus){
     render.focus=pos;
     render.light(pos+cam.right*16.f+cam.up*6.f-cam.forward*4.f,V(.3,.64,1.04),27.f);
     render.light(pos-cam.right*14.f+cam.up*8.f,V(1.3,.62,.26),24.f);
    }
    render.ship(kind,pose(pos,angle,size),z,size,focus?.87f:1.55f,0,0,true,zone==3?1+off%3:0);
   };
   if(zone==3){
    if(off==0){
     cast(SWIFT,.32,-.23,29,2.44,-.13,-.41,1.17,true);
     cast(RAPTOR,-.612,.21,79,2.66,-.02,-.28,1.13);
     cast(MANTIS,-.474,.414,161,2.53,-.08,-.34,1.27);
    }else if(off==1){
     cast(MANTIS,-.398,-.266,26,-.87,.24,.38,1.08,true);
     cast(SWIFT,.486,.381,97,-.72,.18,.44,1.33);
     cast(RAPTOR,.784,.106,122,-.82,.1,.57,1.12);
    }else if(off==2){
     cast(RAPTOR,.306,-.241,26,.772,.238,.43,1.205,true);
     cast(SWIFT,-.601,.44,96,.611,.169,.396,1.34);
     cast(MANTIS,-.749,.073,141,.546,.125,.608,1.33);
    }else{
     cast(SWIFT,.637,-.362,64,.61,.376,.398,1.76,true);
     cast(RAPTOR,-.649,.437,131,-.48,-.193,.21,1.78);
     cast(RAPTOR,-.53,.591,174,-.45,-.171,.19,1.71);
    }
   }else if(off==0){
    cast(zone,.336,-.192,25.4,2.24,-.19,.44,1.15,true);
    cast((zone+1)%3,-.657,.26,83,2.55,-.009,.56,1.11);
    cast((zone+2)%3,-.375,.402,151,2.31,.041,.58,1.01);
   }else if(off==1){
    cast(zone,-.373,-.18,24,-.791,.06,-.32,1.067,true);
    cast((zone+2)%3,.54,.412,96,-.33,.06,-.427,1.14);
    cast((zone+1)%3,.731,.31,156,-.387,.13,-.309,1.16);
   }else if(off==2){
    cast(zone,.296,-.13,26,.678,.159,.04,1.22,true);
    cast((zone+2)%3,-.599,.27,69,.93,.082,.17,1.27);
    cast((zone+1)%3,-.711,.494,138,.809,.043,.201,1.11);
   }else{
    cast(zone,.518,-.42,53.7,.276,.361,.426,1.56,true);
    cast((zone+2)%3,-.531,.538,122,-.16,.155,.23,1.82);
   }
   render.draw();saveShot(fmt("../tests/art%02d.png",zone*4+off));glfwPollEvents();
  }
 }
}
