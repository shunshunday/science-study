export class ArenaSocket extends EventTarget{
 constructor(){super();this.socket=null;this.playerId='';this.roomId='';this.slot=-1;this.host=false;this.connected=false;}
 connect(url){return new Promise((resolve,reject)=>{
  if(this.socket?.readyState===WebSocket.OPEN){resolve();return;}
  let ws;try{ws=new WebSocket(url);}catch(e){reject(e);return;}this.socket=ws;
  const timer=setTimeout(()=>{ws.close();reject(new Error('サーバーへの接続がタイムアウトしました'));},8000);
  ws.addEventListener('open',()=>{clearTimeout(timer);this.connected=true;resolve();});
  ws.addEventListener('message',ev=>{let m;try{m=JSON.parse(ev.data);}catch{return;}if(m.playerId){this.playerId=m.playerId;this.host=m.playerId===m.hostId;}if(m.slot!==undefined&&m.type==='joined')this.slot=m.slot;if(m.roomId)this.roomId=m.roomId;this.dispatchEvent(new CustomEvent(m.type,{detail:m}));});
  ws.addEventListener('close',()=>{this.connected=false;this.dispatchEvent(new Event('disconnected'));});
  ws.addEventListener('error',()=>{clearTimeout(timer);reject(new Error('WebSocket接続に失敗しました'));});
 });}
 send(type,data={}){if(this.socket?.readyState===WebSocket.OPEN)this.socket.send(JSON.stringify({type,...data}));}
 create(){this.send('create',{name:'Player'});}
 join(roomId){this.send('join',{roomId,name:'Player'});}
 setBots(count){this.send('bots',{count});}
 character(id,variant,formId='base'){this.send('character',{id,variant,formId});}
 sendConfig(config){this.send('config',{config});}
 ready(){this.send('ready');}
 input(input){this.send('input',{input});}
 snapshot(snapshot){this.send('snapshot',{snapshot});}
 leave(){this.send('leave');this.socket?.close();this.playerId='';this.roomId='';this.slot=-1;this.host=false;}
}