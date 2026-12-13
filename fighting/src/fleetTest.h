#pragma once
void trials(){
 audio.init(true);app.config();
 app.opt.craft=0;app.opt.mission=3;app.opt.quality=3;
 app.go(DEPLOY,0);app.frame();saveShot("../tests/front20.png");
 for(int v=0;v<4;v++){
  Battle& g=app.game;
  g.init({3,v>1?v-1:0,1,0,204,true},false,6512+471);
  app.mode=0;app.go(PLAY);app.assisting=true;
  int phase=-1;bool done[32]{};
  auto shot=[&](int i,int view=0,bool natural=false){
   if(v>0||done[i])return;
   done[i]=true;app.mode=view;app.showHUD=!natural;
   app.frame();saveShot(fmt("../tests/front%02d.png",i));
   glfwPollEvents();app.mode=0;app.showHUD=true;
  };
  for(int f=0;f<120*300&&!g.ended();f++){
   if(f==558)g.orderWing(1);if(f==1370)g.orderWing(2);if(f==2330)g.orderWing(3);if(f==3530)g.orderWing(2);
   Pilot p;float cd=g.repairCD;
   if(v==1)g.repairCD=10;
   g.autoFly(p);if(v==1)g.repairCD=cd;
   g.step(1.f/120,p);
   if(g.phase!=phase||f%1200==48){
    note(fmt("SABLE v%d t%.2f stage%d pads%d distance%.1f strength%.2f hp %.0f %.0f %.0f %.0f repairs %d stock%d",v,g.time,g.phase,g.pads,g.live(g.target)?length(g.me().p-g.units[g.target].p):0,g.friendly,g.fleetHP[0],g.fleetHP[1],g.fleetHP[2],g.fleetHP[3],g.repairs,g.stock));phase=g.phase;
   }
   if(f==96)shot(0);if(f==280)shot(1,0,true);if(f==437)shot(2,2,true);
   if(f==526)shot(3,0,true);if(f==607)shot(4);if(f==682)shot(5,1);
   if(f==1329)shot(6);if(f==2719)shot(7,2);
   if(g.phase==SPECIAL){
    if(g.phaseTime>2.33)shot(8);if(g.phaseTime>5.53)shot(9);
    if(g.pads==2&&!done[10]){shot(10);if(!v){app.opt.glare=1;shot(21);app.opt.glare=2;shot(22);app.opt.glare=0;}}
   }
   if(g.phase==BREACH){
    if(g.phaseTime>2.6)shot(11);if(g.pads==3)shot(12,1);
    if(g.pads==1)shot(13,2);
   }
   if(g.phase==DUEL){if(g.phaseTime>3.48)shot(14);if(g.phaseTime>7.92)shot(15,0,true);}
   if(g.phase==RETURN){if(g.phaseTime>.32)shot(16);if(g.phaseTime>1.46)shot(17);if(g.phaseTime>2.53)shot(18);}
   if(f%250==0)glfwPollEvents();
  }
  note(fmt("SABLE RESULT variant%d end%d t%.2f kills%d repairs%d remaining%d stock%d",v,g.phase,g.time,g.kills,g.repairs,4-g.down,g.stock));
 }
}

void tourReview(){
 audio.init(true);app.config();app.opt.quality=2;app.go(SHOW);
 for(int n=0;n<20;n++){
  app.goShot(n);float margin=140;
  for(int f=0;f<479;f++){
   app.update(1.f/60);app.tourView(true,&margin);
   if(f==57||f==244||f==433){
    app.frame();glfwPollEvents();
    saveShot(fmt("../tests/tour%02d.png",n*3+(f==57?0:f==244?1:2)));
   }
  }
  note(fmt("TOUR camera %02d segment %.2f sector %d clearance %.1f",app.tourIndex,app.tourTime,app.preview.zone(),margin));
 }
}
void quickStart(){
 audio.init(true);int count=0,win=0,loss=0;
 for(int v=0;v<3;v++){
  int successes=0;
  for(int seed=0;seed<12;seed++){
   Battle g;
   g.init({0,0,v==0?0:1,0,204,true},false,49800+94*seed);
   for(int i=0;i<144*168&&!g.ended();i++){
    Pilot p;p.fire=p.secondary=p.chase=g.flight>.84f;p.boost=g.phase==RETURN;
    if(v==2){
     if(g.shield<40)p.pulse=true;
     p.evade=g.warning>.83f&&g.warning<.93f;
     if(i==850)g.orderWing(3);
    }
    g.step(1.f/144,p);
   }
   note(fmt("QUICK pilot%d seed%d phase%d time%.2f spares%d kills%d",v,seed,g.phase,g.time,g.stock,g.kills));
   if(g.phase==WIN){win++;successes++;}else if(g.phase==LOST)loss++;
   count++;glfwPollEvents();
  }
  note(fmt("SUMMARY %d cleared %d out of 12",v,successes));
 }
 note(fmt("TESTS %d WIN %d LOST %d TIMEOUT %d",count,win,loss,count-win-loss));
}
