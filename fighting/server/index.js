const http=require('node:http');
const {WebSocketServer,WebSocket}=require('ws');
const PORT=Number(process.env.PORT)||8787;
const rooms=new Map();
const server=http.createServer((req,res)=>{
 res.writeHead(200,{'content-type':'application/json; charset=utf-8','access-control-allow-origin':'*'});
 if(req.url==='/health')return res.end(JSON.stringify({ok:true,service:'fighting-ws',rooms:rooms.size}));
 res.end(JSON.stringify({service:'FIGHTING online relay'}));
});
const wss=new WebSocketServer({server,maxPayload:32*1024});
const safe=(ws,obj)=>{if(ws.readyState===WebSocket.OPEN)ws.send(JSON.stringify(obj));};
function publicRoom(room){return {roomId:room.id,hostId:room.hostId,bots:room.bots,players:[...room.players.values()].map(p=>({id:p.id,slot:p.slot,name:p.name,charId:p.charId,variant:p.variant,ready:!!p.ready,host:p.id===room.hostId}))};}
function broadcast(room,obj,except=null){for(const p of room.players.values())if(p.ws!==except)safe(p.ws,obj);}
function broadcastRoom(room){const info=publicRoom(room);for(const p of room.players.values())safe(p.ws,{type:'room',...info,playerId:p.id});}
function leave(ws){const p=ws.player;if(!p)return;const room=rooms.get(p.roomId);ws.player=null;if(!room)return;room.players.delete(p.id);if(room.players.size===0){rooms.delete(room.id);return;}if(room.hostId===p.id)room.hostId=room.players.values().next().value.id;broadcastRoom(room);broadcast(room,{type:'notice',message:p.name+' が退出しました'});}
function sendError(ws,message){safe(ws,{type:'error',message});}
function readyIfComplete(room){
 const enough=room.players.size>=2||room.bots>=1;
 const ready=[...room.players.values()].every(p=>p.ready);
 if(enough&&ready&&!room.started){room.started=true;broadcast(room,{type:'start',...publicRoom(room)});}
}
wss.on('connection',ws=>{
 ws.on('message',raw=>{
  let m;try{m=JSON.parse(raw.toString());}catch{return sendError(ws,'通信データが不正です');}
  if(m.type==='create'){
   leave(ws);let id;do{id=Math.random().toString(36).slice(2,7).toUpperCase();}while(rooms.has(id));
   const room={id,hostId:'',bots:0,started:false,players:new Map()};
   const p={id:Math.random().toString(36).slice(2),slot:0,name:String(m.name||'Player').slice(0,16),charId:'sans',variant:0,ready:false,ws,roomId:id};
   room.hostId=p.id;room.players.set(p.id,p);rooms.set(id,room);ws.player=p;safe(ws,{type:'created',...publicRoom(room),playerId:p.id});return;
  }
  if(m.type==='join'){
   leave(ws);const id=String(m.roomId||'').toUpperCase().replace(/[^A-Z0-9]/g,'');const room=rooms.get(id);
   if(!room)return sendError(ws,'ルームが見つかりません');
   if(room.started)return sendError(ws,'この対戦はすでに開始されています');
   if(room.players.size>=4)return sendError(ws,'このルームは満員です');
   const used=new Set([...room.players.values()].map(p=>p.slot));let slot=0;while(used.has(slot))slot++;
   const p={id:Math.random().toString(36).slice(2),slot,name:String(m.name||'Player').slice(0,16),charId:'sans',variant:0,ready:false,ws,roomId:id};
   room.players.set(p.id,p);room.bots=Math.min(room.bots,4-room.players.size);ws.player=p;safe(ws,{type:'joined',...publicRoom(room),slot,playerId:p.id});broadcastRoom(room);return;
  }
  const p=ws.player;if(!p)return sendError(ws,'先にルームへ参加してください');
  const room=rooms.get(p.roomId);if(!room)return sendError(ws,'ルームが終了しました');
  if(m.type==='character'){p.charId=String(m.charId||'sans').slice(0,24);p.variant=Math.max(0,Math.min(3,Number(m.variant)||0));p.ready=false;broadcastRoom(room);}
  else if(m.type==='bots'&&p.id===room.hostId){room.bots=Math.max(0,Math.min(3,4-room.players.size,Number(m.count)||0));broadcastRoom(room);}
  else if(m.type==='ready'){
   if(room.started){room.started=false;for(const player of room.players.values())player.ready=false;}
   p.ready=true;broadcastRoom(room);readyIfComplete(room);
  }
  else if(m.type==='start'&&p.id===room.hostId){p.ready=true;broadcastRoom(room);readyIfComplete(room);}
  else if(m.type==='input'){if(!m.input||typeof m.input!=='object')return;broadcast(room,{type:'remote-input',slot:p.slot,input:m.input},ws);}
  else if(m.type==='snapshot'&&p.id===room.hostId){if(m.snapshot&&JSON.stringify(m.snapshot).length<24000)broadcast(room,{type:'snapshot',snapshot:m.snapshot},ws);}
  else if(m.type==='leave')leave(ws);
 });
 ws.on('close',()=>leave(ws));
});
server.listen(PORT,'0.0.0.0',()=>console.log('FIGHTING WebSocket server listening on '+PORT));