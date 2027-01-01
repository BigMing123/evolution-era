// WebGL2 渲染层：精灵（带弯曲变形的网格实例化）+ 发光丝带 + 辉光后期
const Render=(()=>{
const cv=document.getElementById('gl');
const gl=cv.getContext('webgl2',{alpha:false,antialias:false,powerPreference:'high-performance'});
if(!gl)return null;
const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,'#version 300 es\nprecision highp float;\n'+s);gl.compileShader(o);
  if(!gl.getShaderParameter(o,gl.COMPILE_STATUS)&&!gl.isContextLost())throw Error(gl.getShaderInfoLog(o));return o};
const prog=(v,f)=>{const p=gl.createProgram();gl.attachShader(p,sh(gl.VERTEX_SHADER,v));gl.attachShader(p,sh(gl.FRAGMENT_SHADER,f));
  gl.linkProgram(p);const u={};const n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS)||0;
  for(let i=0;i<n;i++){const a=gl.getActiveUniform(p,i);u[a.name]=gl.getUniformLocation(p,a.name)}return{p,u}};

const FS=`out vec2 uv;void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);uv=p;gl_Position=vec4(p*2.-1.,0,1);}`;
// 暗场背景：深青黑 + 缓慢流动的雾
const pBg=prog(FS,`in vec2 uv;out vec4 o;uniform vec2 cam,view;uniform float t,surge,shaft,seed;uniform vec3 c0,c1,c2,c3;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){return n(p)*.55+n(p*2.1+7.)*.3+n(p*4.3+3.)*.15;}
void main(){vec2 w=(uv-.5)*view*vec2(1,-1)+cam*.45;vec2 q=w*.0016;
 float a=fb(q+vec2(t*.012,-t*.008)+fb(q*1.7+t*.01)*.8);
 vec3 c=mix(c0,c1,smoothstep(.3,.85,a));
 float rg=smoothstep(.36,.68,fb(w*.00042+vec2(seed,seed*.37)));c=mix(c,c*.35+c3*(.55+.9*a),rg*.75); // 同一张图里不同海域颜色不同
 c+=c2*smoothstep(.58,.9,fb(q*1.3+31.));
 if(shaft>0.){float sx=(uv.x-.5)*view.x+cam.x*.25+(uv.y)*view.y*-.45;float l=n(vec2(sx*.0052,t*.05))*n(vec2(sx*.0115+9.,t*.08));c+=vec3(.10,.22,.24)*shaft*l*pow(uv.y,1.4);}
 c=mix(c,c*1.25+vec3(.0,.02,.035),surge);
 o=vec4(c,1);}`);
// 精灵
const pSp=prog(`layout(location=0) in vec2 g;layout(location=1) in vec4 i0;layout(location=2) in vec4 i1;layout(location=3) in vec4 i2;layout(location=4) in vec4 i3;layout(location=5) in vec4 i4;
uniform vec2 cam,view;out vec2 vuv;out vec2 q;out vec4 tint;out float fl;out float dotk;
void main(){float x=(g.x*2.-1.)*i0.z,y=(g.y*2.-1.)*i0.w;
 float k=1.-g.x;float w=k*sqrt(k); if(i4.x>0.){ // i4：弯多大、几个波、转弯、头部晃动比例。从头往后一节一节接过去，身体不会被拉长
  vec2 h=vec2(i0.z,0);float n=12.,d=k/n,f=0.;for(float j=0.;j<n;j++){float u=(j+.5)*d;f=i4.x*(i4.w+(1.-i4.w)*u)*sin(i1.z-i4.y*u)+i4.z*u;h-=vec2(cos(f),sin(f))*d*2.*i0.z;}
  f=i4.x*(i4.w+(1.-i4.w)*k)*sin(i1.z-i4.y*k)+i4.z*k;x=h.x-sin(f)*y;y=h.y+cos(f)*y;
 }else{y+=sin(i1.z-k*3.2)*i1.y*w*i0.z;x+=(1.-cos(i1.y*w*2.))*i0.z*.3;}
 float c=cos(i1.x),s=sin(i1.x);vec2 p=vec2(x*c-y*s,x*s+y*c)+i0.xy-cam;
 gl_Position=vec4(p/view*vec2(2,-2),0,1);vuv=i2.xy+g*i2.zw;q=g*2.-1.;tint=i3;fl=i1.w;dotk=i2.z==0.?1.:0.;}`,
`in vec2 vuv;in vec2 q;in vec4 tint;in float fl;in float dotk;out vec4 o;uniform sampler2D tex;uniform float t;
void main(){
 if(dotk>.5){float d=max(0.,1.-length(q));float a=d*d*(1.+2.*d*d*d);o=vec4(tint.rgb*a*tint.a,a*tint.a*.35);return;}
 float e=dot(q,q);vec2 w=vec2(sin(q.y*21.+t*7.),sin(q.x*26.-t*8.))*.0011*smoothstep(.12,.9,e)*step(0.,fl); // 边缘纤毛颤动
 vec4 c=texture(tex,vuv+w);o=vec4(c.rgb*tint.rgb,c.a)*tint.a;o.rgb+=vec3(1.,.92,.85)*c.a*max(fl,0.)*tint.a*.75;}`);
// 丝带（鞭毛、触须、尖刺、前摇弧线）
const pRb=prog(`layout(location=0) in vec3 a;layout(location=1) in vec4 c;uniform vec2 cam,view;out float s;out vec4 k;
void main(){gl_Position=vec4((a.xy-cam)/view*vec2(2,-2),0,1);s=a.z;k=c;}`,
`in float s;in vec4 k;out vec4 o;void main(){float d=abs(s);float a=smoothstep(1.,.0,d)*.45+smoothstep(.55,.1,d)*.75;o=vec4(k.rgb*k.a*a,k.a*a*.45);}`);
const pDn=prog(FS,`in vec2 uv;out vec4 o;uniform sampler2D tex;uniform vec2 px;void main(){vec3 c=vec3(0);
 for(int i=0;i<4;i++){vec2 d=vec2(i&1,i>>1)*2.-1.;c+=texture(tex,uv+d*px).rgb;}c*=.25;float l=max(c.r,max(c.g,c.b));o=vec4(c*smoothstep(.22,.8,l),1);}`);
const pBl=prog(FS,`in vec2 uv;out vec4 o;uniform sampler2D tex;uniform vec2 px;void main(){vec3 c=texture(tex,uv).rgb*.227;
 c+=(texture(tex,uv+px*1.385).rgb+texture(tex,uv-px*1.385).rgb)*.316;c+=(texture(tex,uv+px*3.231).rgb+texture(tex,uv-px*3.231).rgb)*.0703;o=vec4(c,1);}`);
const pFin=prog(FS,`in vec2 uv;out vec4 o;uniform sampler2D tex,bl;uniform float t,hurt,punch,fade,edge;uniform float glw;uniform vec2 cam,view;uniform vec2 res;uniform vec4 wv[4];
void main(){vec2 d=uv-.5;float r=dot(d,d);vec2 ca=d*(r*.007+punch*.010);vec2 asp=vec2(res.x/res.y,1.);vec2 p=uv;float rim=0.;
 for(int i=0;i<4;i++){if(wv[i].w<=0.)continue;vec2 e=(uv-wv[i].xy)*asp;float l=length(e),k=(l-wv[i].z)/.045;float b=exp(-k*k)*wv[i].w;p-=e/max(l,1e-4)/asp*b*.045;rim+=b*.16;ca+=e*b*.02;}
 vec3 c=vec3(texture(tex,p+ca).r,texture(tex,p).g,texture(tex,p-ca).b);c+=c*rim+vec3(.10,.16,.17)*rim;
 c+=texture(bl,p).rgb*(glw+punch*.18);c*=1.-r*.8;
 {vec2 w=(p-.5)*view*vec2(1,-1)+cam;float R0=length(w),an=atan(w.y,w.x);float wob=sin(an*38.+t*.9)*7.+sin(an*91.-t*1.3)*4.;float d0=R0-edge-wob;
  c*=1.-.82*smoothstep(0.,300.,d0);float l=exp(-d0*d0/70.),g2=exp(-abs(d0)/55.),in2=exp(-max(-d0,0.)/210.)*step(d0,0.);
  float br=.65+.35*sin(an*23.+t*.6);c+=vec3(.55,.88,.90)*l*.5*br+vec3(.10,.25,.27)*g2*.36+vec3(.02,.075,.085)*in2;}c+=vec3(.35,.03,.05)*hurt*smoothstep(.12,.5,r);
 float g=fract(sin(dot(uv*res+fract(t)*91.,vec2(12.9898,78.233)))*43758.5453);c+=(g-.5)*.016;c*=1.-fade;o=vec4(c,1);}`);

// 网格
const GX=18,GY=2,gv=[];
for(let x=0;x<GX;x++)for(let y=0;y<GY;y++){const a=x/GX,b=(x+1)/GX,c=y/GY,d=(y+1)/GY;gv.push(a,c,b,c,a,d,a,d,b,c,b,d)}
const vaoS=gl.createVertexArray();gl.bindVertexArray(vaoS);
let b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(gv),gl.STATIC_DRAW);
gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
const MAXS=1500,F=20,sd=new Float32Array(MAXS*F),sb=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,sb);gl.bufferData(gl.ARRAY_BUFFER,sd.byteLength,gl.DYNAMIC_DRAW);
for(let i=0;i<5;i++){gl.enableVertexAttribArray(i+1);gl.vertexAttribPointer(i+1,4,gl.FLOAT,false,80,i*16);gl.vertexAttribDivisor(i+1,1)}
const vaoR=gl.createVertexArray();gl.bindVertexArray(vaoR);
const MAXR=30000,rd=new Float32Array(MAXR*7),rb=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,rb);gl.bufferData(gl.ARRAY_BUFFER,rd.byteLength,gl.DYNAMIC_DRAW);
gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.FLOAT,false,28,0);gl.enableVertexAttribArray(1);gl.vertexAttribPointer(1,4,gl.FLOAT,false,28,12);
const vaoF=gl.createVertexArray();

const tex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tex);
gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(4));
const TEXH=4096;let dirty=false,shelves=[],top0=0;
const wipe=(x,y,w,h)=>{gl.bindTexture(gl.TEXTURE_2D,tex);gl.texSubImage2D(gl.TEXTURE_2D,0,x,y,w,h,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(w*h*4))};
function clearDyn(){for(const k in SPR)if(k[0]==='$')delete SPR[k];const y0=ATLAS_H+4;if(top0>y0)wipe(0,ATLAS_H,ATLAS_W,Math.min(TEXH,top0+4)-ATLAS_H);shelves=[];top0=y0}
// 贴图分层摆放：每层记着哪些格子空着，走了的生物把格子让出来
function room(w,h){const W=w+4,H=Math.ceil((h+4)/12)*12;let b=null;for(const q of shelves)if(q.h>=h+4&&(!b||q.h<b.h)&&q.f.some(f=>f[1]>=W))b=q;
  if(!b||b.h>H*1.5)if((top0||(top0=ATLAS_H+4))+H<=TEXH-4){b={y:top0,h:H,f:[[2,ATLAS_W-4]]};shelves.push(b);top0+=H}
  if(!b)return null;const i=b.f.findIndex(f=>f[1]>=W),f=b.f[i],x=f[0];f[0]+=W;f[1]-=W;if(f[1]<4)b.f.splice(i,1);return[x,b.y,W]}
function free(n){const m=SPR[n],c=m&&m.c;if(!c)return;delete SPR[n];wipe(m[0],m[1],m[2],m[3]);const q=shelves.find(q=>q.y===m[1]);if(!q)return;q.f.push([m[0],c]);q.f.sort((a,b)=>a[0]-b[0]);for(let i=1;i<q.f.length;)if(q.f[i-1][0]+q.f[i-1][1]>=q.f[i][0]){q.f[i-1][1]+=q.f[i][1];q.f.splice(i,1)}else i++;
  const nil=q=>q.f.length===1&&q.f[0][1]>=ATLAS_W-8;for(let i=1;i<shelves.length;)if(nil(shelves[i])&&nil(shelves[i-1])){shelves[i-1].h+=shelves[i].h;shelves.splice(i,1)}else i++;const l=shelves[shelves.length-1];if(l&&nil(l)){top0=l.y;shelves.pop()}}
// 上传一张现场画的图，返回能否放下
function put(n,c){free(n);const w=c.width,h=c.height,r=room(w,h);if(!r)return false;gl.bindTexture(gl.TEXTURE_2D,tex);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);if(c.data)gl.texSubImage2D(gl.TEXTURE_2D,0,r[0],r[1],w,h,gl.RGBA,gl.UNSIGNED_BYTE,c.data);else gl.texSubImage2D(gl.TEXTURE_2D,0,r[0],r[1],gl.RGBA,gl.UNSIGNED_BYTE,c);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);const m=SPR[n]=[r[0],r[1],w,h];m.c=r[2];dirty=true;return true}
// 把一只生物的全部贴图让出来
function drop(k){for(const n in SPR)if(n===k+'b'||n.startsWith(k+'l'))free(n)}
const img=new Image();const ready=new Promise((ok,no)=>{img.onload=()=>{gl.bindTexture(gl.TEXTURE_2D,tex);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,ATLAS_W,TEXH,0,gl.RGBA,gl.UNSIGNED_BYTE,null);gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,gl.RGBA,gl.UNSIGNED_BYTE,img);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);
  gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);ok()};img.onerror=no;img.src=ATLAS_SRC});

let fb=[],W=0,H=0;
function target(w,h){const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
  for(const[k,v]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v);
  const f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);return{t,f,w,h}}
function resize(w,h){if(w===W&&h===H)return;W=w;H=h;cv.width=w;cv.height=h;for(const x of fb){gl.deleteTexture(x.t);gl.deleteFramebuffer(x.f)}
  const q=[Math.max(1,w>>2),Math.max(1,h>>2)];fb=[target(w,h),target(...q),target(...q)]}

const edge=2945;let sea={c0:[.012,.082,.098],c1:[.028,.145,.155],c2:[.02,.018,0],c3:[.02,.1,.1]};let ns=0,nr=0,mode=0,cam=[0,0],view=[1,1],T=0;
let draws=0;function flush(){if(ns||nr)draws++;
  if(mode===1&&ns){gl.useProgram(pSp.p);gl.bindVertexArray(vaoS);gl.bindBuffer(gl.ARRAY_BUFFER,sb);gl.bufferData(gl.ARRAY_BUFFER,sd.byteLength,gl.DYNAMIC_DRAW);gl.bufferSubData(gl.ARRAY_BUFFER,0,sd,0,ns*F);
    gl.uniform2f(pSp.u.cam,...cam);gl.uniform2f(pSp.u.view,...view);gl.uniform1f(pSp.u.t,T);gl.bindTexture(gl.TEXTURE_2D,tex);gl.drawArraysInstanced(gl.TRIANGLES,0,GX*GY*6,ns)}
  if(mode===2&&nr){gl.useProgram(pRb.p);gl.bindVertexArray(vaoR);gl.bindBuffer(gl.ARRAY_BUFFER,rb);gl.bufferData(gl.ARRAY_BUFFER,rd.byteLength,gl.DYNAMIC_DRAW);gl.bufferSubData(gl.ARRAY_BUFFER,0,rd,0,nr*7);
    gl.uniform2f(pRb.u.cam,...cam);gl.uniform2f(pRb.u.view,...view);gl.drawArrays(gl.TRIANGLES,0,nr)}
  ns=nr=0}
function begin(c,v,t,surge){if(dirty){gl.bindTexture(gl.TEXTURE_2D,tex);gl.generateMipmap(gl.TEXTURE_2D);dirty=false}cam=c;view=v;T=t%1000;gl.bindFramebuffer(gl.FRAMEBUFFER,fb[0].f);gl.viewport(0,0,W,H);gl.disable(gl.BLEND);
  gl.useProgram(pBg.p);gl.bindVertexArray(vaoF);gl.uniform2f(pBg.u.cam,...c);gl.uniform2f(pBg.u.view,...v);gl.uniform1f(pBg.u.t,T);gl.uniform1f(pBg.u.surge,surge);gl.uniform1f(pBg.u.shaft,sea.shaft||0);gl.uniform3fv(pBg.u.c0,sea.c0);gl.uniform3fv(pBg.u.c1,sea.c1);gl.uniform3fv(pBg.u.c2,sea.c2);gl.uniform3fv(pBg.u.c3,sea.c3);gl.uniform1f(pBg.u.seed,sea.seed||0);gl.drawArrays(gl.TRIANGLES,0,3);
  gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA)}
// 画一个精灵：中心、角度、x/y 缩放
const E0=[0,0,0,0];
function spr(n,x,y,rot,sx,sy,o={}){if(mode!==1||ns>=MAXS){flush();mode=1}const m=SPR[n];if(!m)return;const i=ns++*F,c=o.tint||[1,1,1],e=o.eel||E0;
  sd.set([x,y,m[2]/2*sx,m[3]/2*sy,rot,o.amp||0,o.ph||0,o.flash||0,m[0]/ATLAS_W,m[1]/TEXH,m[2]/ATLAS_W,m[3]/TEXH,c[0],c[1],c[2],o.a??1,e[0],e[1],e[2],e[3]],i)}
function dot(x,y,r,c,a){if(mode!==1||ns>=MAXS){flush();mode=1}sd.set([x,y,r,r,0,0,0,0,0,0,0,0,c[0],c[1],c[2],a,0,0,0,0],ns++*F)}
function rib(p,w0,w1,c,a0,a1){const n=p.length>>1;if(mode!==2||nr+n*6>MAXR){flush();mode=2}
  let lx,ly,rx,ry,la;for(let i=0;i<n;i++){const j=Math.min(i,n-2)*2;let dx=p[j+2]-p[j],dy=p[j+3]-p[j+1];const l=Math.hypot(dx,dy)||1,k=i/(n-1),w=w0+(w1-w0)*k,al=a0+(a1-a0)*k;dx*=w/l;dy*=w/l;
    const x=p[i*2],y=p[i*2+1],ax=x-dy,ay=y+dx,bx=x+dy,by=y-dx;
    if(i){for(const v of[[lx,ly,-1,la],[rx,ry,1,la],[ax,ay,-1,al],[ax,ay,-1,al],[rx,ry,1,la],[bx,by,1,al]]){const q=nr++*7;rd[q]=v[0];rd[q+1]=v[1];rd[q+2]=v[2];rd[q+3]=c[0];rd[q+4]=c[1];rd[q+5]=c[2];rd[q+6]=v[3]}}
    lx=ax;ly=ay;rx=bx;ry=by;la=al}}
function end(hurt,punch=0,waves=[],fade=0){flush();gl.disable(gl.BLEND);gl.bindVertexArray(vaoF);
  const pass=(p,src,dst,px,py)=>{gl.bindFramebuffer(gl.FRAMEBUFFER,dst?dst.f:null);gl.viewport(0,0,dst?dst.w:W,dst?dst.h:H);gl.useProgram(p.p);gl.bindTexture(gl.TEXTURE_2D,src.t);if(p.u.px)gl.uniform2f(p.u.px,px,py)};
  pass(pDn,fb[0],fb[1],1/W,1/H);gl.drawArrays(gl.TRIANGLES,0,3);
  const q=fb[1];for(const s of[1,2.2]){pass(pBl,fb[1],fb[2],s/q.w,0);gl.drawArrays(gl.TRIANGLES,0,3);pass(pBl,fb[2],fb[1],0,s/q.h);gl.drawArrays(gl.TRIANGLES,0,3)}
  pass(pFin,fb[0],null);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,fb[1].t);gl.activeTexture(gl.TEXTURE0);
  gl.uniform1i(pFin.u.bl,1);gl.uniform1i(pFin.u.tex,0);gl.uniform1f(pFin.u.t,T);gl.uniform1f(pFin.u.glw,sea.glow??.62);gl.uniform1f(pFin.u.hurt,hurt);gl.uniform1f(pFin.u.punch,punch);gl.uniform1f(pFin.u.fade,fade);gl.uniform1f(pFin.u.edge,edge);gl.uniform2f(pFin.u.cam,...cam);gl.uniform2f(pFin.u.view,...view);const wa=new Float32Array(16);waves.slice(-4).forEach((w,i)=>wa.set(w,i*4));gl.uniform4fv(pFin.u['wv[0]'],wa);gl.uniform2f(pFin.u.res,W,H);gl.drawArrays(gl.TRIANGLES,0,3);mode=0}
return{put,drop,clearDyn,setSea:s=>sea=s,get draws(){const d=draws;draws=0;return d},cv,gl,img,ready,resize,begin,spr,dot,rib,end}})();
