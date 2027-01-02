// 存档：硬盘上的一个 SQLite 文件（Node 自带，不用装数据库）。内存里不留账号
'use strict';
const fs=require('fs'),path=require('path'),crypto=require('crypto');
const ew=process.emitWarning;process.emitWarning=(w,...a)=>/SQLite/.test(String(w))?0:ew.call(process,w,...a);
const{DatabaseSync}=require('node:sqlite');
module.exports=dir=>{const bd=path.join(dir,'backup');fs.mkdirSync(bd,{recursive:true,mode:0o700});
 const db=new DatabaseSync(path.join(dir,'save.db'));db.exec('PRAGMA journal_mode=WAL;PRAGMA synchronous=NORMAL;PRAGMA cache_size=-1000;CREATE TABLE IF NOT EXISTS acct(k TEXT PRIMARY KEY,name TEXT,data TEXT,t INTEGER) WITHOUT ROWID;CREATE TABLE IF NOT EXISTS clear(k TEXT PRIMARY KEY,name TEXT,t REAL,info TEXT,at INTEGER) WITHOUT ROWID;CREATE INDEX IF NOT EXISTS clear_t ON clear(t,at)');
 const G=db.prepare('SELECT data FROM acct WHERE k=?'),P=db.prepare('INSERT INTO acct(k,name,data,t) VALUES(?,?,?,?) ON CONFLICT(k) DO UPDATE SET name=excluded.name,data=excluded.data,t=excluded.t'),D=db.prepare('DELETE FROM acct WHERE k=?'),N=db.prepare('SELECT count(*) n FROM acct');
 // 通关排行榜：每人只留最快的一次
 const CP=db.prepare('INSERT INTO clear(k,name,t,info,at) VALUES(?,?,?,?,?) ON CONFLICT(k) DO UPDATE SET name=excluded.name,t=excluded.t,info=excluded.info,at=excluded.at WHERE excluded.t<clear.t'),CT=db.prepare('SELECT k,name,t,info,at FROM clear ORDER BY t,at LIMIT 10'),CG=db.prepare('SELECT t,at FROM clear WHERE k=?'),CR=db.prepare('SELECT count(*) n FROM clear WHERE t<? OR (t=? AND at<?)');
 // 每天一份备份，留最近 7 天
 function backup(){const f=path.join(bd,'save-'+new Date().toISOString().slice(0,10)+'.db');if(fs.existsSync(f))return;try{fs.rmSync(f+'.tmp',{force:true});db.exec("VACUUM INTO '"+(f+'.tmp').replace(/'/g,"''")+"'");fs.renameSync(f+'.tmp',f);for(const o of fs.readdirSync(bd).filter(x=>/^save-.*\.db$/.test(x)).sort().slice(0,-7))fs.rmSync(path.join(bd,o))}catch(e){console.error('备份失败',e.message)}}
 backup();setInterval(backup,3600e3).unref();
 return{key:id=>crypto.createHash('sha256').update(id).digest('hex'), // 只存身份码的指纹，文件泄露也不能拿来登录
  get(k){const r=G.get(k);if(!r)return null;try{return JSON.parse(r.data)}catch{return null}},put(k,name,d){P.run(k,name,JSON.stringify(d),Date.now())},del(k){D.run(k)},
  clear(k,name,t,info){CP.run(k,name,t,JSON.stringify(info),Date.now())},top(){return CT.all().map(r=>({k:r.k,n:r.name,t:r.t,at:r.at,...JSON.parse(r.info)}))},best(k){const r=CG.get(k);return r?[CR.get(r.t,r.t,r.at).n+1,r.t]:null},
  get count(){return N.get().n},close(){db.close()}}};
