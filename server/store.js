// 存档：硬盘上的一个 SQLite 文件（Node 自带，不用装数据库）。内存里不留账号
'use strict';
const fs=require('fs'),path=require('path'),crypto=require('crypto');
const ew=process.emitWarning;process.emitWarning=(w,...a)=>/SQLite/.test(String(w))?0:ew.call(process,w,...a);
const{DatabaseSync}=require('node:sqlite');
module.exports=dir=>{const bd=path.join(dir,'backup');fs.mkdirSync(bd,{recursive:true,mode:0o700});
 const db=new DatabaseSync(path.join(dir,'save.db'));db.exec('PRAGMA journal_mode=WAL;PRAGMA synchronous=NORMAL;PRAGMA cache_size=-1000;CREATE TABLE IF NOT EXISTS acct(k TEXT PRIMARY KEY,name TEXT,data TEXT,t INTEGER) WITHOUT ROWID;CREATE TABLE IF NOT EXISTS runs(id INTEGER PRIMARY KEY,k TEXT,name TEXT,t REAL,info TEXT,at INTEGER)');
 const G=db.prepare('SELECT data FROM acct WHERE k=?'),P=db.prepare('INSERT INTO acct(k,name,data,t) VALUES(?,?,?,?) ON CONFLICT(k) DO UPDATE SET name=excluded.name,data=excluded.data,t=excluded.t'),D=db.prepare('DELETE FROM acct WHERE k=?'),N=db.prepare('SELECT count(*) n FROM acct');
 // 通关排行榜：每次通关都是一条，同一个人可以占好几个名次。每人最多留最快的 20 条
 try{db.exec('INSERT INTO runs(k,name,t,info,at) SELECT k,name,t,info,at FROM clear;DROP TABLE clear')}catch{} // 第一版的表搬过来
 // m：0 = 在线模式，1 = 离线模式，两个排行榜分开。分开之前的老成绩算在线
 try{db.exec('ALTER TABLE runs ADD COLUMN m INTEGER NOT NULL DEFAULT 0')}catch{}db.exec('CREATE INDEX IF NOT EXISTS runs_m ON runs(m,t,id);CREATE INDEX IF NOT EXISTS runs_km ON runs(k,m,t);DROP INDEX IF EXISTS runs_t;DROP INDEX IF EXISTS runs_k')
 const CI=db.prepare('INSERT INTO runs(k,name,t,info,at,m) VALUES(?,?,?,?,?,?)'),CX=db.prepare('DELETE FROM runs WHERE k=? AND m=? AND id NOT IN(SELECT id FROM runs WHERE k=? AND m=? ORDER BY t,id LIMIT 20)'),CD=db.prepare('SELECT id FROM runs WHERE k=? AND m=? AND t=? AND info=?'),CT=db.prepare('SELECT k,name,t,info,at FROM runs WHERE m=? ORDER BY t,id LIMIT 3'),CG=db.prepare('SELECT id,name n,t,info,at FROM runs WHERE k=? AND m=? ORDER BY t,id LIMIT 1'),CR=db.prepare('SELECT count(*) n FROM runs WHERE m=? AND (t<? OR (t=? AND id<?))'),pos=(m,t,id)=>CR.get(m,t,t,id).n+1;
 // 每天一份备份，留最近 7 天
 function backup(){const f=path.join(bd,'save-'+new Date().toISOString().slice(0,10)+'.db');if(fs.existsSync(f))return;try{fs.rmSync(f+'.tmp',{force:true});db.exec("VACUUM INTO '"+(f+'.tmp').replace(/'/g,"''")+"'");fs.renameSync(f+'.tmp',f);for(const o of fs.readdirSync(bd).filter(x=>/^save-.*\.db$/.test(x)).sort().slice(0,-7))fs.rmSync(path.join(bd,o))}catch(e){console.error('备份失败',e.message)}}
 backup();setInterval(backup,3600e3).unref();
 return{key:id=>crypto.createHash('sha256').update(id).digest('hex'), // 只存身份码的指纹，文件泄露也不能拿来登录
  get(k){const r=G.get(k);if(!r)return null;try{return JSON.parse(r.data)}catch{return null}},put(k,name,d){P.run(k,name,JSON.stringify(d),Date.now())},del(k){D.run(k)},
  // 返回这一次排第几；同一条重复传上来不会记两次
  clear(k,name,t,info,m=0){const x=JSON.stringify(info);let id=CD.get(k,m,t,x)?.id;if(!id){id=Number(CI.run(k,name,t,x,Date.now(),m).lastInsertRowid);CX.run(k,m,k,m)}return pos(m,t,id)},top(m=0){return CT.all(m).map(r=>({k:r.k,n:r.name,t:r.t,at:r.at,...JSON.parse(r.info)}))},best(k,m=0){const r=CG.get(k,m);return r?[pos(m,r.t,r.id),r.t,{n:r.n,t:r.t,at:r.at,...JSON.parse(r.info)}]:null},
  get count(){return N.get().n},close(){db.close()}}};
