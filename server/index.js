// 联机服务器：网页 + WebSocket + 房间。只用 Node.js 自带功能。启动：PORT=8080 node index.js
'use strict';
const http=require('http'),fs=require('fs'),path=require('path'),crypto=require('crypto');
const PORT=+process.env.PORT||8080,WEB=process.env.WEB||path.join(__dirname,'web'),MAXP=+process.env.PERROOM||100,BOTS=+process.env.TESTBOTS||0,DELAY=+process.env.DELAY||0,MAXC=+process.env.MAX||250,PERIP=+process.env.PERIP||30,HOST=process.env.HOST||'0.0.0.0';
const createRoom=require('./room.js'); // 所有房间共用一份规则代码，各有各的数据
const store=require('./store.js')(process.env.DATA||path.join(__dirname,'data'));
const rooms=[],conns=new Map(),chars=new Map(),bySlot=new Map();let nid=0,nslot=0;
const toSlot=(slot,str)=>bySlot.get(slot)?.conn?.send(str);
function roomFor(map){let r=rooms.find(r=>r.map===map&&r.s.size<MAXP);if(r)return r;r={map,idle:0};r.s=createRoom(toSlot,slot=>{const h=bySlot.get(slot);if(h){const a=keep(h);out(h);place(h,a)}});r.s.open(map);if(BOTS)r.s.bots(BOTS);rooms.push(r);return r}
// 角色：进场 / 存档 / 离场。存档内容全部由服务器自己算，手机改不了
// pt：这一局玩了多少秒（在场上才算，回主界面就停）。死了不重置，继续往后走。排行榜出来之前的老进度没有计时，记 null，不参加排行
function place(h,a){h.pt=a?a.pt??null:0;h.won=h.told=false;h.slot=++nslot;h.saveT=10;h.away=0;h.room=roomFor(a?.map||1);chars.set(h.key,h);bySlot.set(h.slot,h);h.room.s.enter(h.slot,h.name,a?.me)}
function keep(h){const a=h.room.s.save(h.slot);if(a===undefined)return null;if(a===null){store.del(h.key);return null}a.pt=h.pt===null?null:Math.round(h.pt*100)/100;store.put(h.key,h.name,a);return a}
function out(h){h.room.s.drop(h.slot);bySlot.delete(h.slot);chars.delete(h.key)}
// 打过最后一只霸主的那一刻就记成绩
const tell=(h,on)=>h.conn?.send(JSON.stringify({k:'time',t:h.pt,on}));
let topL=[];function clock(dt){for(const h of chars.values()){if(h.won)continue;if(!h.told){h.told=true;tell(h,1)}if(h.pt===null)continue;const w=h.room.s.won(h.slot);if(!w){h.pt+=dt;continue}h.won=true;tell(h,0);try{const t=Math.round(h.pt*100)/100;const o=store.best(h.key),n=store.clear(h.key,h.name,t,w);topL=[];h.conn?.send(JSON.stringify({k:'rank',t,n,old:o?o[1]:0}))}catch(e){console.error('记成绩出错',e.message)}}}
// 单机通关的成绩：手机传上来用时和进化路线。路线必须是游戏里走得出来的，面板由服务器自己算
let calc=null;function solo(c,m){const no=()=>c.send('{"k":"rank","solo":1,"n":0}'),t=Math.round(+m.t*100)/100,p=m.p;if(!(t>=300&&t<1e7)||!Array.isArray(p)||p.length<30||p.length>36)return no();
 if(!calc){calc=createRoom(()=>{},()=>{});calc.open(12)}let w=null;try{calc.enter(1,'x',{path:p,pq:[],lv:120,xp:0,hp:100,fat:0,done:3,kills:0,diet:{},tk:{},acd:{}});w=calc.won(1,true)}catch{}finally{calc.drop(1)}
 if(!w||w.p.length!==p.length||w.p.some((q,i)=>q.p!==p[i]?.p||q.o!==p[i]?.o))return no();const o=store.best(c.key,1),n=store.clear(c.key,c.name,t,w,1);topL=[];c.send(JSON.stringify({k:'rank',solo:1,t,n,old:o?o[1]:0}))}
function top(c,b){topL[b]??=store.top(b);const h=c.key&&chars.get(c.key),a=!c.key||h?null:store.get(c.key);return JSON.stringify({k:'top',m:b,l:topL[b].map(r=>({...r,k:undefined,me:r.k===c.key?1:undefined})),my:c.key?store.best(c.key,b):null,cur:b?0:h?h.won?0:h.pt:a?a.pt??null:0})}
const info=a=>JSON.stringify(a?{k:'me',map:a.map,lv:a.me.lv||a.map*10-9}:{k:'me'});
function done(h){let a=null;try{a=keep(h)}finally{out(h)}for(const c of conns.values())if(c.key===h.key&&!c.ch)c.send(info(a))}
// 退出：刚挨过打就多留 5 秒，期间被吃掉按死亡算；否则马上离场
function quit(c){const h=c.ch;if(!h)return;c.ch=null;h.conn=null;if(h.room.s.hot(h.slot)){h.away=5;h.room.s.away(h.slot,true);c.send(info(h.room.s.save(h.slot)))}else done(h)}
const clean=n=>{let o='';for(const c of String(n||'').slice(0,80).replace(/[\u0000-\u001f\u007f<>\u200b-\u200f\u2028-\u202e\u2060-\u206f\ufeff]/g,'').trim()){if(o.length+c.length>12)break;o+=c}return o||'?'};
function onMsg(c,str){let m;try{m=JSON.parse(str)}catch{return}if(!m||typeof m!=='object')return;
 if(m.k==='ping')c.send(JSON.stringify({k:'pong',t:m.t,n:conns.size}));
 else if(m.k==='auth'){if(c.key||typeof m.id!=='string'||!/^[0-9a-f]{40}$/.test(m.id))return;c.key=store.key(m.id);c.name=clean(m.name);const h=chars.get(c.key);c.send(info(h?h.room.s.save(h.slot):store.get(c.key)))}
 else if(m.k==='join'){if(!c.key||c.ch)return;let h=chars.get(c.key);if(h&&!h.conn&&h.room.s.dead(h.slot)){done(h);h=null}
  if(h){if(h.conn){h.conn.ch=null;h.conn.send('{"k":"out"}')}h.conn=c;c.ch=h;h.away=0;h.name=c.name;h.told=false;h.room.s.back(h.slot,h.name)}else{h={key:c.key,name:c.name,conn:c};c.ch=h;place(h,store.get(c.key))}}
 else if(m.k==='leave')quit(c);
 else if(m.k==='top'){const t=Date.now();if(t-(c.topT||0)<400)return;c.topT=t;c.send(top(c,m.m===1?1:0))}
 else if(m.k==='solo'){const t=Date.now();if(!c.key||t-(c.soloT||0)<1500)return;c.soloT=t;try{solo(c,m)}catch(e){console.error('单机成绩出错',e.message)}}
 else if(m.k==='name'){if(c.key&&!c.ch)c.name=clean(m.name)}
 // 新游戏：清掉在线进度，从第 1 图 1 级重来
 else if(m.k==='new'){if(!c.key||c.ch)return;const h=chars.get(c.key);if(h){if(h.conn){h.conn.ch=null;h.conn.send('{"k":"out"}')}out(h)}store.del(c.key);c.send(info(null))}
 else if(c.ch)try{c.ch.room.s.msg(c.ch.slot,str)}catch(e){console.error('消息出错',e.message)}}
// 每个在线角色 10 秒存一次；退出后还留在场上的，到时间或被吃掉就结算
function saves(dt){for(const h of[...chars.values()])try{if(!h.conn){if((h.away-=dt)<=0||h.room.s.dead(h.slot))done(h)}else if((h.saveT-=dt)<=0){h.saveT=10;keep(h);if(!h.won)tell(h,1)}}catch(e){console.error('存档出错',e.message)}}
function bye(){for(const h of chars.values())try{keep(h)}catch(e){console.error(e.message)}store.close();process.exit(0)}
process.on('SIGTERM',bye);process.on('SIGINT',bye);
// 负载：每 2 秒看一次处理器用了几成，忙就让怪算得粗一点，闲了自动恢复
const LV=[2,3,4,6];let span=0,load=0,lod=2,calm=0,elu=performance.eventLoopUtilization();
let last=process.hrtime.bigint();
setInterval(()=>{const n=process.hrtime.bigint(),dt=Math.min(.25,Number(n-last)/1e9);last=n;for(let i=rooms.length-1;i>=0;i--){const r=rooms[i];if(!r.s.size){if((r.idle+=dt)>30)rooms.splice(i,1);continue}r.idle=0;try{r.s.run(dt)}catch(e){console.error('房间出错',e);for(const h of[...chars.values()])if(h.room===r){if(h.conn){h.conn.ch=null;h.conn.close()}bySlot.delete(h.slot);chars.delete(h.key)}rooms.splice(i,1)}}clock(dt);saves(dt);if((span+=dt)>=2){span=0;const e=performance.eventLoopUtilization(),u=performance.eventLoopUtilization(e,elu).utilization;elu=e;load+=(u-load)*.5;
 if(load>.82&&lod<6)lod=LV[LV.indexOf(lod)+1];else if(load<.62&&lod>2&&++calm>=3){lod=LV[LV.indexOf(lod)-1];calm=0}if(load>=.62)calm=0;createRoom.lod(lod)}},1000/60);
const MIME={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.json':'application/json','.png':'image/png','.bin':'application/octet-stream'};
const web=http.createServer((q,s)=>{let u;try{u=decodeURIComponent(q.url.split('?')[0])}catch{s.statusCode=400;s.end();return}if(u==='/health'){s.end(JSON.stringify({ok:true,people:conns.size,accounts:store.count,load:Math.round(load*100),lod,memory:Math.round(process.memoryUsage().rss/1e6),rooms:rooms.map(r=>[r.map,r.s.size])}));return}
 if(u==='/config.js'){s.setHeader('content-type',MIME['.js']);s.end("window.EVO_SERVER='same';");return}
 const f=path.normalize(path.join(WEB,u==='/'?'index.html':u));if(!f.startsWith(path.resolve(WEB)+path.sep)||/(^|\/)\./.test(u)){s.statusCode=403;s.end();return}fs.readFile(f,(e,b)=>{if(e){s.statusCode=404;s.end('404');return}s.setHeader('content-type',MIME[path.extname(f)]||'application/octet-stream');if(/^\/p\//.test(u)){s.setHeader('cache-control','public,max-age=31536000,immutable');s.setHeader('access-control-allow-origin','*')}else s.setHeader('cache-control','no-cache');s.end(b)})});
// WebSocket（RFC 6455 的最小实现：文字消息、心跳、关闭）
web.on('upgrade',(q,k)=>{const key=q.headers['sec-websocket-key'];if(q.url.split('?')[0]!=='/ws'||!key){k.destroy();return}
 // 满员、同一地址开太多连接：直接拒绝
 const ip=String(q.headers['x-forwarded-for']||q.socket.remoteAddress||'').split(',').pop().trim();let same=0;for(const c of conns.values())if(c.ip===ip)same++;if(conns.size>=MAXC||same>=PERIP||load>.93&&lod===6&&conns.size>20){k.end('HTTP/1.1 503 Full\r\nConnection: close\r\n\r\n');return}
 k.write('HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Accept: '+crypto.createHash('sha1').update(key+'258EAFA5-E914-47DA-95CA-C5AB0DC85B11').digest('base64')+'\r\n\r\n');k.setNoDelay(true);
 const frame=(op,b)=>{const n=b.length,h=n<126?Buffer.from([128|op,n]):n<65536?Buffer.from([128|op,126,n>>8,n&255]):(()=>{const h=Buffer.alloc(10);h[0]=128|op;h[1]=127;h.writeBigUInt64BE(BigInt(n),2);return h})();if(!k.destroyed)k.write(n?Buffer.concat([h,b]):h)};
 const later=f=>DELAY?setTimeout(f,DELAY/2):f();
 let rt=0,rn=0;const c={id:++nid,ip,key:null,ch:null,seen:Date.now(),send(s){if(k.writableLength>1e6){k.destroy();return}later(()=>typeof s==='string'?frame(1,Buffer.from(s)):frame(2,s))},close(){frame(8,Buffer.alloc(0));k.end()},ping(){frame(9,Buffer.alloc(0))}};conns.set(c.id,c);
 let buf=Buffer.alloc(0),msg=[];const bye=()=>{if(!conns.delete(c.id))return;try{quit(c)}catch(e){console.error(e.message)}k.destroy()};
 k.on('data',d=>{c.seen=Date.now();buf=buf.length?Buffer.concat([buf,d]):d;for(;;){if(buf.length<2)return;const fin=buf[0]&128,op=buf[0]&15;let n=buf[1]&127,o=2;if(!(buf[1]&128)){bye();return}if(n===126){if(buf.length<4)return;n=buf.readUInt16BE(2);o=4}else if(n===127){bye();return}if(n>4096){bye();return}if(buf.length<o+4+n)return;
  const m=buf.subarray(o,o+4),p=Buffer.from(buf.subarray(o+4,o+4+n));for(let i=0;i<n;i++)p[i]^=m[i&3];buf=buf.subarray(o+4+n);
  if(op===8){bye();return}if(op===9){frame(10,p);continue}if(op===10)continue;{const t=Date.now();if(t-rt>1000){rt=t;rn=0}if(++rn>120){bye();return}}msg.push(p);if(msg.length>16){bye();return}if(fin){const s=Buffer.concat(msg).toString();msg=[];later(()=>{if(conns.has(c.id))onMsg(c,s)})}}});
 k.on('close',bye);k.on('end',bye);k.on('error',bye)});
setInterval(()=>{for(const c of conns.values()){if(Date.now()-c.seen>30000)c.close();else c.ping()}},10000);
web.listen(PORT,HOST,()=>console.log('服务器已启动，端口 '+PORT));
