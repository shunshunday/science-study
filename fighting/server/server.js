const http=require('node:http');
const {WebSocketServer,WebSocket}=require('ws');
const PORT=Number(process.env.PORT)||8787,MAX=6,rooms=new Map();
const httpServer=http.createServer((req,res)=>{
 res.writeHead(200,{'content-type':'application/json; charset=utf-8','access-control-allow-origin':'*'});
 if(req.url==='/health')return res.end(JSON.stringify({ok:true,rooms:rooms.size,service:'fighting-arena'}));
 res.end(JSON.stringify({service:'FIGHTING Arena WebSocket'}));
});
const wss=new WebSocketServer({server:httpServer,maxPayload:64*1024});
const send=(ws,data)=>{if(ws.readyState===WebSocket.OPEN)ws.send(JSON.stringify(data));};
const roomView=r=>({roomId:r.id,hostId:r.hostId,bots:r.bots,started:r.started,config:r.config,players:[...r.players.values()].map(p=>({id:p.id,slot:p.slot,name:p.name,fighterId:p.fighterId,variant:p.variant,formId:p.formId||'base',ready:p.ready,host:p.id===r.hostId}))});
function broadcast(r,data,except){for(const p of r.players.values())if(p.ws!==except)send(p.ws,data);}
function publish(r){for(const p of r.players.values())send(p.ws,{type:'room',...roomView(r),playerId:p.id});}
function error(ws,message){send(ws,{type:'error',message});}
function leave(ws){
 const p=ws.player;if(!p)return;const r=rooms.get(p.roomId);ws.player=null;if(!r)return;r.players.delete(p.id);
 if(!r.players.size){rooms.delete(r.id);return;}
 if(r.hostId===p.id)r.hostId=r.players.values().next().value.id;
 r.bots=Math.min(r.bots,MAX-r.players.size);publish(r);broadcast(r,{type:'notice',message:p.name+' が退出しました'});
}
function maybeStart(r){
 const enough=r.players.size+r.bots>=2,allReady=[...r.players.values()].every(p=>p.ready);
 if(enough&&allReady&&!r.started){r.started=true;broadcast(r,{type:'start',...roomView(r)});}
}
wss.on('connection',ws=>{
 ws.on('message',raw=>{
  let m;try{m=JSON.parse(raw.toString());}catch{return error(ws,'不正なメッセージです');}
  if(m.type==='create'){
   leave(ws);let id;do{id=Math.random().toString(36).slice(2,8).toUpperCase();}while(rooms.has(id));
   const r={id,hostId:'',bots:0,started:false,config:{stageId:'stage-01',rules:{mode:'ffa',stocks:3,time:300,items:'low',hazards:true}},players:new Map()};
   const p={id:Math.random().toString(36).slice(2),slot:0,name:'Player',fighterId:'mario',variant:0,formId:'base',ready:false,ws,roomId:id};
   r.hostId=p.id;r.players.set(p.id,p);rooms.set(id,r);ws.player=p;send(ws,{type:'created',...roomView(r),playerId:p.id,slot:0});return;
  }
  if(m.type==='join'){
   leave(ws);const id=String(m.roomId||'').toUpperCase().replace(/[^A-Z0-9]/g,'');const r=rooms.get(id);
   if(!r)return error(ws,'ルームが見つかりません');
   if(r.started)return error(ws,'対戦がすでに始まっています');
   if(r.players.size>=MAX)return error(ws,'ルームは満員です');
   const occupied=new Set([...r.players.values()].map(p=>p.slot));let slot=0;while(occupied.has(slot))slot++;
   const p={id:Math.random().toString(36).slice(2),slot,name:String(m.name||'Player').slice(0,16),fighterId:'mario',variant:0,formId:'base',ready:false,ws,roomId:id};
   r.players.set(p.id,p);r.bots=Math.min(r.bots,MAX-r.players.size);ws.player=p;send(ws,{type:'joined',...roomView(r),playerId:p.id,slot});publish(r);return;
  }
  const p=ws.player;if(!p)return error(ws,'先にルームを作るか参加してください');
  const r=rooms.get(p.roomId);if(!r)return error(ws,'ルームが終了しました');
  if(m.type==='bots'&&p.id===r.hostId){r.bots=Math.max(0,Math.min(MAX-r.players.size,5,Number(m.count)||0));publish(r);}
  else if(m.type==='config'&&p.id===r.hostId&&m.config&&typeof m.config==='object'){const cpuSlots=Array.isArray(m.config.cpuSlots)?m.config.cpuSlots.slice(0,5).map(c=>({slot:Math.max(0,Math.min(5,Number(c.slot)||0)),fighterId:String(c.fighterId||'mario').slice(0,30),level:Math.max(1,Math.min(9,Number(c.level)||5)),team:Math.max(0,Math.min(5,Number(c.team)||0)),variant:Math.max(0,Math.min(3,Number(c.variant)||0)),formId:String(c.formId||'base').slice(0,32)})):r.config.cpuSlots||[];r.config={stageId:String(m.config.stageId||'stage-01'),rules:m.config.rules||r.config.rules,cpuSlots};publish(r);}
  else if(m.type==='character'){p.fighterId=String(m.id||'mario').slice(0,30);p.variant=Math.max(0,Math.min(3,Number(m.variant)||0));p.formId=String(m.formId||'base').slice(0,32);p.ready=false;r.started=false;publish(r);}
  else if(m.type==='ready'){
   if(r.started){r.started=false;for(const player of r.players.values())player.ready=false;}
   p.ready=true;publish(r);maybeStart(r);
  }
  else if(m.type==='input'){if(!m.input||typeof m.input!=='object')return;broadcast(r,{type:'input',slot:p.slot,input:m.input},ws);}
  else if(m.type==='snapshot'&&p.id===r.hostId){if(m.snapshot&&JSON.stringify(m.snapshot).length<60000)broadcast(r,{type:'snapshot',snapshot:m.snapshot},ws);}
  else if(m.type==='leave')leave(ws);
 });
 ws.on('close',()=>leave(ws));
});
httpServer.listen(PORT,'0.0.0.0',()=>console.log('FIGHTING Arena WebSocket listening on '+PORT));