/* ---------- メンダー（つかんで離さないキャラ） ----------
   つかみのしくみは jaru.js と同じ（A.h つかんだ時刻、A.v 相手の番号）。ここで足すもの：
   A.n なぐった回数、A.e はなすときの時刻（相手がボタンを連打すると早まる）、A.w 最後になぐった時刻（必殺では 1＝車の中）、A.sum つかんでいる間に与えた威力の合計。
   ジャルマルの投げとちがって、技でつかまれている間は味方が追い打ちできる（soft）。合計は MB.cap で止まる。f.gs はもう一度つかめるようになるまでの残り */
const MB={sR:66,gap:64,g:1,p:5.5,k:8,cap:26,max:150,min:38,tap:9,safe:90,xR:94,xg:3,xh:3,xt:14,dj:.3};
const MS0=20,MS1=23,MX0=14,MX1=34,MX2=52,MX3=56,MHIT=[32,46,60,74],MOUT=92,MXE=128;
/* 相手ごとの効きぐあい（キャラの番号順）。技のパンチ・キックと必殺の威力だけにかかる。どの相手とも、だいたい五分になるように決めた数字で、ほかのキャラの強さには関係しない */
const MEW=[1.12,.35,.2,.27,.54,.39,.75,1.35,.32,.38,1.05,1.07,1.06,1.06,1.11,1.2,1.13,1.23,.98,.71,1.19,.87,1.19,1.16,1.24,.87,.83,1,.85],menW=o=>o.mob?1:MEW[o.ch]??1;
/* 技でつかまれている人への追い打ち。威力の合計に上限がある */
function gripHit(a,d,o,g,x,y){const A=g.act,m=(a.pow>0?CH[a.ch].buff.atk:1)*(a.am||1)*(G.mode==='t2'&&o.sup?.8:1),dmg=Math.min(o.dmg*m,MB.cap-(A.sum||0));if(d.hp<=0||G.ph!=='fight'||dmg<.05)return'none';
 A.sum=(A.sum||0)+dmg;d.hp=Math.max(0,d.hp-dmg);if(!o.sup&&!o.nog)a.ga=clamp(a.ga+dmg,0,100);d.ga=clamp(d.ga+dmg*.72,0,100);G.stop=4;burst(x,y,8,['#fff','#ffc62b','#ff6a3a']);if(o.w)word(x,y-26,o.w,'#fff36b',25);sfx.hit();if(d.hp<=0)ko(a,d);return'hit'}
const mendWho=v=>v.ai?.cpu?[.028,.05,.075,.1][Math.min(3,Math.round(v.ai.lv??1))]:v.mob?.05:0;
/* つかんだ瞬間に決めること */
function mendSet(f,A,o){const d=A.d;A.h=A.t;A.o=o;A.v=G.mode==='ev'?-3:G.f.indexOf(o);A.x0=f.x;A.tx=o.x;o.vx=o.vy=0;o.dash=0;o.guard=false;o.air=0;o.mo=0;f.vx=0;sfx.grab();
 if(A.k==='s'){A.X=clamp(f.x+d*MB.gap,42,W-42);A.n=0;A.w=A.t;A.sum=MB.g;A.e=A.t+MB.max;A.dur=A.e+40;o.ms=0;o.y=0;o.buf={}}else A.dur=A.h+MXE}
function mendOff(f,A,v){A.v=-1;A.o=null;A.m=3;A.w=A.t;A.dur=A.t+18;if(!v)return;v.stun=0;v.vx=A.d*8;f.vx=-A.d*6;v.gs=MB.safe;v.buf={};sfx.dash();burst((f.x+v.x)/2,-92,10,['#fff','#ffe3b0'],6);word(v.x,-168,'振りほどいた！','#bfe8f0',24)}
/* 相手がいない所（ガチャや着せ替えの見本）では、ネクタイをしめたサンドバッグが相手 */
function mendShow(f,o,A){if(!o||!o.ghost||G.mode==='ev')return false;const d=A.d=f.face;A.hit=1;A.h=A.t;A.v=-2;A.x0=f.x;f.vx=0;if(A.k==='s'){A.tx=A.X=f.x+d*MB.gap;A.n=0;A.w=A.t;A.e=A.t+70;A.dur=A.e+40;sfx.grab()}else{A.tx=A.X;A.dur=A.h+MXE}return true}
function mendS(f,o,A){const t=A.t;
 if(t===1){A.d=f.face;word(f.x-f.face*34,f.y-182,'ちょっと待てや','#fff',25);sfx.oi()}
 if(t>=10&&t<MS0&&f.y===0)f.vx=f.face*2.6;
 if(!A.hit&&t>=MS0&&t<=MS1){if(t===MS0)sfx.swing();if(!mendShow(f,o,A))gripTry(f,A,MB.sR,{dmg:MB.g,stun:40,kb:0,ng:1,nk:1,w:'ガシッ'})}
 if(t===MS1+1&&!A.hit){A.m=1;A.hit=1;word(f.x,f.y-168,'スカッ','#cfe2ff',24)}
 if(A.h===undefined||!f.act||!holding(A))return;
 const v=holdee(A),u=t-A.h,q=jaE(clamp(u/7,0,1)),X=A.X-A.d*MB.gap;f.x=clamp(lerp(A.x0,X,q),42,W-42);f.vx=0;
 if(v){if(v.down){A.v=-1;A.o=null;A.m=2;A.w=t-6;A.dur=t+16;return}v.x=lerp(A.tx,A.X,q);v.y=0;v.vx=v.vy=0;v.stun=8;v.act=null;
  if(v.ms>0){A.e-=v.ms*MB.tap;v.ms=0}if(Math.random()<mendWho(v))A.e-=MB.tap;A.e=Math.max(A.e,A.h+MB.min)}
 if(f.ai.cpu&&!f.buf.p&&!f.buf.k){const L=lvOf(f.ai.lv??1);if(A.n<3&&Math.random()<.04+L.atk*.12)tap(f,'p');else if((A.n>2||A.e-t<16)&&Math.random()<.1+L.atk*.25)tap(f,'k')}
 if(!v&&A.m===undefined){if(A.n<3?t-A.w>=16:0)tap(f,'p');else if(A.n>2&&t-A.w>=18)tap(f,'k')}
 if(A.m===undefined&&u>=6){
  if(f.buf.k&&(!A.n||t-A.w>5)){delete f.buf.k;A.m=2;A.w=t;sfx.swing()}
  else if(f.buf.p&&A.n<3&&t-A.w>=(A.n?15:5)){delete f.buf.p;A.n++;A.w=t;sfx.swing()}}
 if(A.m===2){if(t-A.w<6)return;const x=A.X;A.v=-1;A.o=null;A.dur=t+20;if(!calm)G.shake=Math.max(G.shake,6);if(v){v.gs=MB.safe;hurt(f,v,{dmg:Math.max(.1,Math.min(MB.k*menW(v),MB.cap-A.sum)),stun:22,kb:13,up:4,ng:1,hd:1,w:'失せろ！'},x,-80)}else{word(x,-120,'失せろ！','#fff36b',28);sfx.hit()}return}
 if(A.n>0&&t-A.w===5){if(v){const m=Math.min(MB.p*menW(v),MB.cap-A.sum);if(m>.05){A.sum+=m;hurt(f,v,{dmg:m,stun:20,kb:0,ng:1,hd:1,w:'ゴッ'},A.X-A.d*8,-118)}}else{word(A.X,-120,'ゴッ','#fff36b',26);sfx.hit();burst(A.X,-110,8,['#fff','#ffc62b'])}return}
 if(t>=A.e)mendOff(f,A,v)}
function mendX(f,o,A){const t=A.t;
 if(t===1){A.d=f.face;A.X=f.x+f.face*60;word(f.x,f.y-180,'事務所、行こか','#ffd24a',28)}if(t===8)sfx.snap();
 if(t<=MX1&&o)A.X=clamp(o.ghost?f.x+A.d*70:aim(o),70,W-70);
 if(t===MX0){G.shots.push({k:'kuruma',o:f,x:A.d>0?-170:W+170,y:0,vx:0,vy:0,r:0});sfx.engine()}if(t===MX2-12)sfx.brake();
 const s=G.shots.find(s=>s.k==='kuruma'&&s.o===f&&Math.abs(s.y)<3);
 /* 車が横を通るときに飛び乗る */
 if(!A.w&&t>MX0&&t<=MX2&&(s&&(s.x+A.d*30-f.x)*A.d>=0||t===MX2)){A.w=1;sfx.door()}
 if(A.w){f.x=clamp(s&&t<MX2?s.x:A.X,42,W-42);f.y=0;f.vx=f.vy=0}
 if(!A.hit&&t>=MX2&&t<=MX3){if(!mendShow(f,o,A))gripTry(f,A,0,{dmg:MB.xg,stun:60,kb:0,sup:1,gk:1,ng:1,nk:1,w:'グイッ'});if(!f.act)return}
 if(t===MX3+1&&!A.hit){A.m=1;A.hit=1;word(A.X,-160,'乗らんのかい','#cfe2ff',24)}if(t===MX3+1&&A.m===1)A.dur=t+46;
 if(A.m===1){if(t===MX3+12){A.w=0;sfx.door()}return}
 if(A.h===undefined)return;const u=t-A.h,v=holding(A)?holdee(A):null;
 if(v){v.x=u<12?lerp(A.tx,A.X,jaE(u/12)):A.X;v.y=0;v.vx=v.vy=0;v.stun=Math.max(v.stun,8)}
 if(u===12)sfx.door();
 const n=MHIT.indexOf(u);if(n>=0){if(!calm)G.shake=Math.max(G.shake,8);if(n%2)sfx.brk();if(v)hurt(f,v,{dmg:MB.xh*menW(v),stun:50,kb:0,sup:1,gk:1,ng:1,nk:1,hd:1,w:n%2?'バキッ':'ドカッ'},A.X+(n%2?-40:36),-126);else{sfx.hit();word(A.X+(n%2?-40:36),-150,n%2?'バキッ':'ドカッ','#fff36b',28)}burst(A.X,-110,8,['#fff','#cfd6e4'],5)}
 if(u===MOUT){A.v=-1;sfx.door();sfx.quake();if(!calm)G.shake=Math.max(G.shake,11);if(v){A.o=null;v.x=clamp(A.X+A.d*34,42,W-42);v.y=-24;hurt(f,v,{dmg:v.hp<=1.01?99:MB.xt*menW(v),stun:44,kb:14,up:9,sup:1,gk:1,ng:1,w:'ポイッ'},v.x,-90)}else word(A.X+A.d*40,-120,'ポイッ','#fff36b',32)}
 if(u===MOUT+8)A.w=0}
/* 車。y は場面（1 来る、2 止まっている、3 去る。向きが左ならマイナス）、r は時間 */
SHOT.kuruma={r:-1,R:1,far:1,move(s){s.r++;const f=s.o,A=f.act,p=Math.abs(s.y),on=!!A&&A.k==='x'&&A.t>=MX0&&!f.down&&G.ph==='fight';if(!s.d)s.d=A&&A.d||f.face;const d=s.d;
 if(p<3){const go=on&&(A.m===1?A.t>=MX3+18:A.h!==undefined&&A.t-A.h>=MOUT+14);if(!on||go){s.y=3*d;s.r=0;s.vx=0;return}
  const q=clamp((A.t-MX0)/(MX2-MX0),0,1),x=lerp(d>0?-170:W+170,A.X,1-(1-q)**2.3);s.vx=s.px===undefined?0:x-s.px;s.x=s.px=x;s.y=(q<1?1:2)*d;if(q>=1)s.vx=0;return}
 if(s.r===4)sfx.wink();if(s.r===22)sfx.wink();if(s.r===36)sfx.engine();s.vx=s.r>34?d*Math.min(15,(s.r-34)*.55):0;if(s.x<-190||s.x>W+190||s.r>200)s.dead=1},draw(){}};

/* ---------- 絵 ---------- */
/* 黒い車。d 向き、roll 車輪の回転、o：door 開きぐあい、jolt ゆれ、wink ウインカー、face 窓に押しつけられた顔 */
function kuruma(x,d,o={}){c.save();c.translate(x,0);c.scale(d,1);c.lineJoin=c.lineCap='round';const j=o.jolt||0,bk='#1b1a22',hi='#4a4a5c',wheel=X=>{c.save();c.translate(X,-20);path('#15131a',3,()=>c.arc(0,0,21,0,7));path('#c9ced8',2,()=>c.arc(0,0,11,0,7));c.rotate(o.roll||0);c.strokeStyle='#5a5f6c';c.lineWidth=2.5;for(let i=0;i<5;i++){c.rotate(1.2566);c.beginPath();c.moveTo(0,0);c.lineTo(0,-10);c.stroke()}path('#ffd24a',1,()=>c.arc(0,0,3,0,7));c.restore()};
 path('#00000038',0,()=>c.ellipse(0,1,158,8,0,0,7));
 c.save();c.translate(j?Math.sin(G.frame*1.9)*j:0,-Math.abs(j?Math.sin(G.frame*1.3)*j*.9:0));c.rotate(j?Math.sin(G.frame*1.1)*j*.0035:(o.dip||0));
 /* 屋根と窓 */
 path(bk,3.5,()=>{c.moveTo(-104,-74);c.quadraticCurveTo(-92,-122,-62,-128);c.lineTo(30,-128);c.quadraticCurveTo(54,-126,84,-74);c.closePath()});
 const win=(a,b,e,g)=>path('#2c3346',2.5,()=>{c.moveTo(a,-78);c.lineTo(b,-119);c.lineTo(e,-119);c.lineTo(g,-78);c.closePath()});win(-90,-68,-14,-14);win(-4,-4,28,66);
 if(o.face){c.save();c.beginPath();c.moveTo(-90,-78);c.lineTo(-68,-119);c.lineTo(-14,-119);c.lineTo(-14,-78);c.closePath();c.clip();const k=o.fk||0;c.translate(-46-k*3,-97);c.scale(d*(1+.16*k),1-.1*k);c.drawImage(o.face,-24,-24,48,48);c.restore();c.strokeStyle='#ffffff55';c.lineWidth=3;c.beginPath();c.moveTo(-74,-84);c.lineTo(-56,-114);c.stroke()}
 else{c.strokeStyle='#ffffff30';c.lineWidth=4;c.beginPath();c.moveTo(-72,-84);c.lineTo(-54,-113);c.moveTo(16,-84);c.lineTo(30,-108);c.stroke()}
 if(o.driver){path('#0c0b10',0,()=>{c.arc(22,-92,10,0,7);c.rect(10,-84,26,8)});path('#ffd24a',0,()=>c.rect(18,-94,14,3.4))}
 /* 車体 */
 path(bk,3.5,()=>{c.moveTo(-146,-66);c.quadraticCurveTo(-140,-78,-104,-78);c.lineTo(84,-78);c.quadraticCurveTo(134,-74,146,-56);c.lineTo(148,-26);c.quadraticCurveTo(147,-18,136,-18);c.lineTo(-138,-18);c.quadraticCurveTo(-149,-20,-148,-34);c.closePath()});
 c.strokeStyle=hi;c.lineWidth=3;c.beginPath();c.moveTo(-138,-66);c.quadraticCurveTo(0,-74,130,-60);c.stroke();path('#e8c24a',1.5,()=>c.rect(-140,-39,280,4));
 for(const X of[-14,62]){c.strokeStyle='#08070b';c.lineWidth=2;c.beginPath();c.moveTo(X,-76);c.lineTo(X,-22);c.stroke()}path('#e8c24a',1,()=>c.roundRect(-32,-58,13,4,2));path('#e8c24a',1,()=>c.roundRect(44,-58,13,4,2));
 path('#fff6c8',2,()=>c.ellipse(140,-50,6,9,0,0,7));path('#c9281c',2,()=>c.roundRect(-149,-60,8,16,3));path('#dfe3ea',2,()=>c.roundRect(141,-36,10,12,2));
 if(o.wink){for(const X of[128,-134])path('#ffae2a',1.5,()=>c.roundRect(X-6,-34,13,8,3));sayGlow(128,-30,34,'#ffae2a',.9);sayGlow(-134,-30,34,'#ffae2a',.9)}
 /* うしろのドア：開いているときは中が見える */
 if(o.door>0){path('#08070b',2.5,()=>{c.moveTo(-88,-76);c.lineTo(-66,-118);c.lineTo(-14,-118);c.lineTo(-14,-24);c.lineTo(-84,-24);c.closePath()});path('#7a1f2a',2,()=>c.roundRect(-76,-54,52,14,5));const e=o.door*46;path(bk,3,()=>{c.moveTo(-88,-76);c.lineTo(-88-e,-84);c.lineTo(-88-e,-14);c.lineTo(-86,-22);c.closePath()});path('#2c3346',2,()=>{c.moveTo(-88,-80);c.lineTo(-88-e*.94,-88);c.lineTo(-76-e*.7,-116);c.lineTo(-70,-116);c.closePath()})}
 c.restore();wheel(-92);wheel(94);c.restore()}
function mendUnder(f){for(const s of G.shots)if(s.k==='kuruma'&&s.o===f){const A=f.act,p=Math.round(Math.abs(s.y)),d=s.y<0||p<1&&f.face<0?-1:1,O={roll:s.x*.05*d,driver:1};
  if(p<=1){if(Math.abs(s.vx)<9)O.dip=.02}else if(p===2&&A&&A.k==='x'){
   if(A.m===1){const u=A.t-MX3;O.door=clamp(u/6,0,1)*clamp((17-u)/4,0,1);O.wink=G.frame%16<8}
   else{const u=A.h===undefined?0:A.t-A.h;O.door=A.h===undefined?clamp((A.t-MX2+6)/5,0,1):u<8?1:u<12?1-(u-8)/4:u<MOUT-5?0:clamp((u-MOUT+5)/5,0,1)*clamp((MOUT+13-u)/4,0,1);
    if(u>=12&&u<MOUT-5){let n=0;for(const m of MHIT)if(u>=m)n++;const e=n?u-MHIT[n-1]:99;O.jolt=2.2+(e<9?(9-e)*1.1:0);O.fk=e<9?1-e/9:0;const v=holding(A)?holdee(A):null;O.face=v?faceOf(v):null}}}
  else if(p===3)O.wink=s.r<34?G.frame%14<7:s.r<60&&G.frame%14<7;
  kuruma(s.x,d,O);
  /* ドアから出る白いそで。相手の胸ぐらをつかんで引きこむ */
  if(p===2&&A&&A.h!==undefined&&A.v!==-1&&A.t-A.h<11){const u=A.t-A.h,v=holding(A)?holdee(A):null,X=v?v.x:lerp(A.tx,A.X,u/12);c.save();c.lineCap='round';for(const[w,q]of[[19,INK],[14,'#f7f3ea']]){c.strokeStyle=q;c.lineWidth=w;c.beginPath();c.moveTo(A.X-d*50,-82);c.lineTo(X-d*6,-96);c.stroke()}ball(X-d*4,-97,9,'#e8ad7e');c.restore()}}}
/* 見本の相手：ネクタイをしめたサンドバッグ */
function sandbag(){path('#a8683c',3,()=>c.roundRect(-23,-60,46,112,16));path('#8a5230',2,()=>c.roundRect(-24,-34,48,9,3));path('#8a5230',2,()=>c.roundRect(-24,26,48,9,3));path('#fff',2,()=>{c.moveTo(-12,-22);c.lineTo(12,-22);c.lineTo(0,-10);c.closePath()});path('#c9281c',2,()=>{c.moveTo(-4,-14);c.lineTo(4,-14);c.lineTo(8,16);c.lineTo(0,24);c.lineTo(-8,16);c.closePath()});c.strokeStyle=INK;c.lineWidth=3;for(const x of[-9,9]){c.beginPath();c.moveTo(x-4,-50);c.lineTo(x+4,-42);c.moveTo(x+4,-50);c.lineTo(x-4,-42);c.stroke()}}
/* つかまれた相手の見え方 */
function mendView(f,A,o){const u=A.t-A.h,T=o?(o.mob?o.M.h:CH[o.ch].tall)||150:120,h=T/2,d=A.d;
 if(A.k==='x')return{x:lerp(A.tx,A.X,jaE(clamp(u/12,0,1))),y:-h-Math.sin(clamp(u/12,0,1)*3.14)*16,r:-d*.5*clamp(u/8,0,1),sx:1,sy:1,k:0,h,hide:u>=11};
 const q=jaE(clamp(u/7,0,1)),e=A.t-A.w-5,hit=A.n>0&&e>=0&&e<9?1-e/9:0,w=Math.sin(G.frame*.9)*1.6*(o&&(o.ms>0||A.e-A.t<40)?1.6:.7);
 return{x:lerp(A.tx,A.X,q)+d*hit*9+w,y:-h-10*q,r:d*(.05-.02*q)+d*hit*.2,sx:1-hit*.05,sy:1+hit*.03,k:0,h}}
function mendOver(f){const A=f.act;if(!A||A.h===undefined||!holding(A))return;if(A.v===-2){const q=mendView(f,A,null);if(!q.hide){c.save();c.translate(q.x,q.y);c.rotate(q.r);sandbag();c.restore()}}if(A.k!=='s')return;
 /* 残り時間。つかまれている人の画面では「連打！」と出す */
 const v=holdee(A);if(!v||A.v===-2)return;const k=clamp((A.e-A.t)/MB.max,0,1),x=A.X,y=-((v.mob?v.M.h:CH[v.ch].tall)||150)-28,duo=G.mode==='duo'||G.mode==='promo',me=!watching()&&(duo||v===G.f[mine()]);
 path('#22090a',2.5,()=>c.roundRect(x-31,y-5,62,10,5));path(k<.3?'#ff8a5a':'#ffc62b',0,()=>c.roundRect(x-29,y-3,58*k,6,3));if(me){const s=G.frame%10<5?1.12:1;c.save();c.translate(x,y-13);c.scale(s,s);txt('連打！',0,0,24,'#fff36b','center',7);c.restore()}}
function mendPose(A,p){const t=A.t;
 if(A.k==='s'){const u=A.h===undefined?-1:t-A.h;
  if(A.m===1){const k=t-MS1,w=Math.sin(k*.45);p.l=12-k*.15+w*4;p.d=4;p.hf=[44,-84+w*14];p.hb=[-24,-66];p.ff=[24,0];p.fb=[-20,0];return}
  if(A.m===2){const e=t-A.w;p.hf=[34,-96];p.hb=[-20,-84];if(e<6){p.ff=[14,-44];p.l=-4}else if(e<15){p.ff=[66,-72];p.l=-15}else{p.ff=[22,0]}return}
  if(A.m===3){p.l=-13;p.hf=[22,-112];p.hb=[-30,-106];p.ff=[16,0];p.fb=[-24,0];return}
  if(u<0){const k=clamp(t/MS0,0,1);if(t<MS0){p.hf=[lerp(18,36,k),lerp(-70,-108,k)];p.hb=[-16,-60];p.l=-3+k*5;p.ff=[20+Math.sin(t*.5)*4,0]}else{p.hf=[60,-98];p.hb=[-18,-66];p.l=13;p.ff=[26,0]}return}
  p.hf=[62,-106];p.l=9;p.ff=[24,0];p.fb=[-22,0];const e=A.n>0?t-A.w:99;if(e<4){p.hb=[-34,-112];p.l=3}else if(e<10){p.hb=[60,-122];p.l=17}else p.hb=[-22,-92];return}
 const out=A.m===1?t-MX3-12:A.h!==undefined?t-A.h-MOUT-8:-1;
 if(out>=0){if(A.m===1){p.hf=[20,-84];p.hb=[-22,-56];p.l=-3;p.d=2;return}const s=Math.sin(t*.8)*7;p.hf=[22,-88+s];p.hb=[14,-84-s];p.l=-2;return}
 if(t<14){p.hf=t<8?[18,-120]:[28,-136];p.hb=[-22,-56];p.l=-6}else{p.hf=[18,-82];p.hb=[-4,-78];p.l=-4;p.d=1}}
/* 勝ったとき：しゃがんで、道のネコをなでる */
function mendWin(p){const s=Math.sin(G.frame*.12);p.d=27;p.l=15;p.ff=[20,0];p.fb=[-22,0];p.hf=[52+s*6,-46+Math.abs(s)*2];p.hb=[6,-44];return p}
function strayCat(x,y){const s=Math.sin(G.frame*.12),t=G.frame*.07;c.save();c.translate(x,y);const f='#e9a24e',d='#c47a2c';
 c.strokeStyle=INK;c.lineWidth=11;c.beginPath();c.moveTo(22,-8);c.quadraticCurveTo(44,-12,38+Math.sin(t)*6,-36);c.stroke();c.strokeStyle=f;c.lineWidth=6.5;c.stroke();
 path(f,2.5,()=>{c.moveTo(-15,0);c.quadraticCurveTo(-18,-27,2,-27);c.quadraticCurveTo(27,-27,26,0);c.closePath()});c.strokeStyle=d;c.lineWidth=3;for(const a of[4,11,18]){c.beginPath();c.moveTo(a,-25);c.lineTo(a+2,-15);c.stroke()}
 c.translate(-9,-30+Math.abs(s)*1.5);c.rotate(s*.09);path(f,2.5,()=>{c.moveTo(-15,-6);c.lineTo(-13,-20);c.lineTo(-5,-13);c.lineTo(5,-13);c.lineTo(13,-20);c.lineTo(15,-6);c.quadraticCurveTo(15,10,0,10);c.quadraticCurveTo(-15,10,-15,-6)});path('#fff4e0',0,()=>c.ellipse(-1,4,8,5,0,0,7));c.strokeStyle=INK;c.lineWidth=2;for(const e of[-7,6]){c.beginPath();c.arc(e,-2,3.4,3.3,6.1);c.stroke()}path('#e0708a',0,()=>c.arc(-1,2,1.8,0,7));c.strokeStyle='#8a5a3a';c.lineWidth=1.3;for(const q of[-1,1]){c.beginPath();c.moveTo(q*9,3);c.lineTo(q*20,1);c.moveTo(q*9,5);c.lineTo(q*20,7);c.stroke()}c.restore();
 for(let i=0;i<2;i++){const e=(G.frame*.012+i*.5)%1,X=x+8+i*16+Math.sin(e*7)*4,Y=y-52-e*34;c.save();c.globalAlpha*=1-e;c.translate(X,Y);c.scale(.55+e*.3,.55+e*.3);path('#ff7a9a',2,()=>{c.moveTo(0,8);c.bezierCurveTo(-16,-4,-7,-14,0,-5);c.bezierCurveTo(7,-14,16,-4,0,8)});c.restore()}}
function mendDraw(f,P){const v=f.alt,A=f.act,su=v?'#2f3240':'#f7f3ea',sd2=v?'#1e202b':'#d6cebd',sh=v?'#e2a42a':'#c8372d',fl=v?'#8a2f6a':'#ffd24a',hr='#17131a',ln=v?'#4a3a8a':'#8a4a1a',sk='#e8ad7e',dk='#c98a5e';
 if(f.cheer)strayCat(58,0);
 human(f,P,{sk,sd:dk,sy:-105,hy:-55,w:24,ww:16,arm:28,leg:28,aw:13,lw:14,hr:9,hh:26,top:su,td:sd2,pt:su,pd:sd2,shoe:v?'#c9372c':'#2a1518',fl:30,
  chest(L,sy,hy){
   /* 柄シャツ（大きくあいた胸もと）、金のネックレス、えり */
   c.save();c.beginPath();c.moveTo(L-9,sy-8);c.lineTo(L+18,sy-6);c.lineTo(L*.4+9,hy+1);c.lineTo(L*.4-1,hy+1);c.closePath();c.fillStyle=sh;c.fill();c.lineWidth=2.5;c.strokeStyle=INK;c.stroke();c.clip();c.fillStyle=fl;for(let i=0;i<9;i++){const x=L-8+(i*11)%26,y=sy+2+i*5.4;for(let j=0;j<5;j++){const a=j*1.257+i;c.beginPath();c.arc(x+Math.cos(a)*2.6,y+Math.sin(a)*2.6,1.9,0,7);c.fill()}}c.restore();
   path(f.poison>0?'#bfa6cf':sk,2,()=>{c.moveTo(L-5,sy-8);c.lineTo(L+14,sy-7);c.lineTo(L+5,sy+16);c.closePath()});
   c.strokeStyle=INK;c.lineWidth=5.5;c.beginPath();c.moveTo(L-6,sy-6);c.quadraticCurveTo(L+4,sy+19,L+15,sy-5);c.stroke();c.strokeStyle='#ffd24a';c.lineWidth=3;c.setLineDash([4,2.4]);c.stroke();c.setLineDash([]);path('#ffd24a',1.5,()=>c.arc(L+5,sy+9,3.4,0,7));
   for(const s of[0,1])path(su,2.5,()=>{const x=s?L+17:L-10,b=s?L*.4+10:L*.4-3;c.moveTo(x,sy-8);c.lineTo(x+(s?7:-7),sy+10);c.lineTo(x+(s?1:0),sy+15);c.lineTo(b,hy-2);c.lineTo(b+(s?-3:3),hy-4);c.closePath()});
   /* すその広がった上着、ベルト */
   const w=clamp(-f.vx*f.face*1.3,-7,10);path(su,3,()=>{c.moveTo(-18,hy-3);c.lineTo(3,hy-1);c.lineTo(1,hy+17);c.lineTo(-22-w,hy+15);c.closePath()});path(su,3,()=>{c.moveTo(12,hy-1);c.lineTo(19,hy-4);c.lineTo(23-w*.3,hy+14);c.lineTo(14,hy+16);c.closePath()});path('#ffd24a',2,()=>c.roundRect(3,hy-4,10,8,2));path('#e05a7a',1.5,()=>{c.moveTo(L-17,sy+13);c.lineTo(L-9,sy+11);c.lineTo(L-12,sy+20);c.closePath()})},
  head(x,h,S,D){face0(x,h,S);path(D,0,()=>c.ellipse(x+16,h+7,3.6,2.4,0,0,7));
   if(f.stun>0||f.down)eyes(x+7,h+2,8,f);else{for(const e of[x-1,x+14]){path('#fff',1.6,()=>c.ellipse(e,h+2.5,5,4.4,0,0,7));path(INK,0,()=>c.arc(e+1.7,h+2.6,2.3,0,7))}}
   /* 色つきメガネ：上が濃く、下がうすい茶色のレンズ。金のふち */
   const lens=e=>{c.moveTo(e-9,h-4);c.lineTo(e+8,h-4);c.quadraticCurveTo(e+9,h+9,e,h+9.5);c.quadraticCurveTo(e-9,h+9,e-9,h-4)};
   for(const e of[x-2,x+15]){c.save();c.globalAlpha*=.72;const g=c.createLinearGradient(0,h-4,0,h+10);g.addColorStop(0,ln);g.addColorStop(1,ln+'50');c.fillStyle=g;c.beginPath();lens(e);c.fill();c.restore();for(const[q,w]of[[INK,3.8],['#f0c24a',1.5]]){c.strokeStyle=q;c.lineWidth=w;c.beginPath();lens(e);c.stroke()}c.strokeStyle='#ffffffb0';c.lineWidth=1.8;c.beginPath();c.moveTo(e-4,h+5);c.lineTo(e+1,h-1);c.stroke()}c.strokeStyle=INK;c.lineWidth=2.8;c.beginPath();c.moveTo(x+5,h-2);c.lineTo(x+7,h-2);c.moveTo(x-11,h-2);c.lineTo(x-16,h);c.stroke();
   c.strokeStyle='#1a1216';c.lineWidth=4.4;c.beginPath();c.moveTo(x-9,h-11);c.lineTo(x+4,h-7.5);c.moveTo(x+10,h-7.5);c.lineTo(x+21,h-11);c.stroke();
   c.strokeStyle='#1a1216';c.lineWidth=2.6;c.beginPath();if(f.cheer){c.arc(x+8,h+12,6,.3,2.8)}else if(A){c.ellipse(x+9,h+15,6,3.4,0,0,7)}else{c.moveTo(x+2,h+16);c.quadraticCurveTo(x+9,h+12,x+16,h+15)}c.stroke();c.lineWidth=2.2;c.beginPath();c.moveTo(x+6,h+21);c.lineTo(x+11,h+21);c.stroke();
   /* オールバック：おでこを出して、うしろへなでつける */
   path(hr,3,()=>{c.moveTo(x+17,h-18);c.quadraticCurveTo(x+17,h-27,x+5,h-30);c.quadraticCurveTo(x-15,h-33,x-26,h-19);c.quadraticCurveTo(x-34,h-4,x-28,h+10);c.quadraticCurveTo(x-25,h+17,x-18,h+16);c.quadraticCurveTo(x-19,h+8,x-18,h);c.quadraticCurveTo(x-15,h-3,x-14,h-9);c.quadraticCurveTo(x-6,h-17,x+17,h-18)});
   c.strokeStyle='#7a6f8c';c.lineWidth=2;for(const[a,b,e]of[[11,-20,-24],[4,-19,-14],[-3,-17,-4]]){c.beginPath();c.moveTo(x+a,h+b);c.quadraticCurveTo(x+a-14,h+b-7,x-26+Math.abs(e)*.12,h+e*.55+2);c.stroke()}
   path(S,2,()=>c.ellipse(x-14,h+5,4.4,6,0,0,7));path('#ffd24a',1,()=>c.arc(x-14,h+12,2,0,7))},
  hand(H){path('#ffd24a',1.5,()=>c.arc(lerp(P.l+17,H[0],.86),lerp(-99+P.d,H[1],.86),7,0,7))}})}
CH.push({id:'mend',name:'メンダー',bgm:null,col:'#8f2f6e',dark:'#3a1030',speed:3,tall:168,bust:[4,-121,1.62],cut:300,hat:[3,-147,1.08],grip:9999,soft:1,tough:.88,
 p:{dur:21,on:6,off:9,reach:63,dmg:7,stun:17,kb:4,w:'ゴスッ'},
 k:{dur:30,on:10,off:14,reach:69,dmg:10,stun:23,kb:8,w:'ドスッ'},
 s:{name:'ちょっと待てや',note:'胸ぐらをつかむ。パンチで3回、キックで突き飛ばす。ガード不能、ジャンプでよけられる',dur:62,cd:80,far:0,max:70,gnd:1,run:mendS},
 x:{name:'事務所、行こか',note:'黒い車に引きずりこむ。ガード不能。ジャンプでかわせる',dur:150,dodge:'u',gnd:1,ok:o=>o.y===0,run:mendX},
 inv:A=>!!A&&A.k==='x'&&A.w===1,vis:f=>f.act&&f.act.k==='x'&&f.act.w===1?0:1,
 near:(f,o,A)=>A.k==='x'?Math.abs(aim(o)-A.X)<MB.xR:!(o.gs>0)&&null,gset:mendSet,gself:f=>({x:f.x,y:f.y}),gview:mendView,
 gdodge(f,o,d,L){const A=o.act,k=A.k;if(A.hit||A.m||f.y<0||f.act&&f.act.k==='x')return false;if(k==='s'?A.t>MS1-2||d>130:k!=='x'||A.t<MX1||A.t>MX3-6||Math.abs(f.x-A.X)>MB.xR+30)return false;if(A.dj===undefined)A.dj=Math.random()<L.def*(k==='s'?MB.dj:.5)?1:0;if(A.dj!==1)return false;A.dj=2;delete f.buf.x;tap(f,'u');f.ai.t=10;return true},
 pose:mendPose,win:mendWin,draw:mendDraw,under:mendUnder,over:mendOver});
const MENDER=CH.length-1;
