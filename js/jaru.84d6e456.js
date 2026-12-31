/* ---------- ジャルマル（つかんで投げるキャラ） ----------
   つかんでいる間のことは、f.act の中だけで決まる：h つかんだときの t、v つかんだ相手の番号（G.f の何番目か。-1 はなした、-2 相手なしの見本、-3 イベントの敵で A.o が相手）、
   x0 つかんだときの自分の場所、tx 相手の場所、X 決着の場所、d 向き、m 失敗。オンラインでは AX で送るので、受けた側も同じ絵になる。
   つかまれた人は動けず、ほかの攻撃も当たらない（hurt の hd はつかんでいる本人の攻撃の印）。f.mo は平たいもちになっている残り時間 */
const JS0=24,JS1=28,JST=24,JX0=18,JX1=62,JPD=[26,38,50,62,74],JHB=108,JXE=136;
const JB={sR:78,sD:14,xV:10.5,xR:70,xP:3,xF:12,dj:.3};
/* 投げの重さ：重い相手ほど、地面に落ちたときに痛い（キャラの番号順。ジャルマルの投げと頭突きだけに使い、ほかのキャラの強さには関係しない） */
const JW=[.95,.25,.2,.2,.45,.5,.85,1.05,.25,.6,1,1,1.1,1.05,.95,1.15,1.1,1.1,1,.75,1,1.15,1.1,1,1.15,.75,1,1,.9],omosa=o=>o.mob?1:JW[o.ch]??1;
const holding=A=>!!A&&A.v!==undefined&&A.v!==-1,holdee=A=>A.o||G.f[A.v]||null;
const gripOf=d=>{for(const f of FS())if(f!==d&&holding(f.act)&&!f.down&&CH[f.ch]?.grip&&holdee(f.act)===d)return f;return null};
/* 描く順：つかまれている人は、いちばん先（つかんでいる人のうしろ） */
const gripFirst=l=>{const h=l.filter(gripOf);return h.length?[...h,...l.filter(f=>!h.includes(f))]:l};
/* つかんでいる側が動けなくなったら、相手をはなす */
function gripDrop(f){const o=holdee(f.act);f.act=null;f.vy=0;if(o&&!o.down){o.stun=Math.min(o.stun,12);o.vx=o.vy=0}}
/* 走っている間は1発だけ、つかんでいる間はずっと、攻撃を受けてもひるまない（体力は減る） */
function gripArm(d){const A=d.act;if(!A||!CH[d.ch].grip)return false;if(CH[d.ch].soft)return A.k==='x'&&holding(A);if(holding(A))return true;if(A.k==='x'&&A.t>=JX0&&A.t<=JX1&&!A.m&&!A.ar){A.ar=1;word(d.x,d.y-172,'ガマン！','#ffe08a',26);return true}return false}
function gripTry(f,A,R,H){
 if(f.y<0)return false;
 for(const o of rivals(f).filter(o=>{const d=(aim(o)-f.x)*f.face;return !o.down&&o.y>-22&&!gripOf(o)&&(CH[f.ch].near?.(f,o,A)??(d>-16&&d<R))}).sort((a,b)=>Math.abs(a.x-f.x)-Math.abs(b.x-f.x))){
  const r=hurt(f,o,H,mid(f,o),o.y-84);if(r==='none')continue;A.hit=1;if(!f.act)return true; /* はね返された */
  if(r==='hit'&&!o.act&&o.stun>0&&!o.down&&!(o.safe>0)&&!(o.ice>0)){
   const S=CH[f.ch].gset;if(S){A.d=f.face;S(f,A,o);return true}const d=A.d=f.face,g=A.k==='s'?66:62,s=A.k==='s'?-d:d;A.h=A.t;A.o=o;A.v=G.mode==='ev'?-3:G.f.indexOf(o);A.x0=f.x;A.tx=o.x;
   /* 決着の場所。どちらも画面の中に入るように、壁ぎわでは自分がずれる */
   A.X=A.k==='s'?clamp(f.x,s>0?42:42+g,s>0?W-42-g:W-42):clamp(o.x,d>0?42+g:46,d>0?W-46:W-42-g);
   o.vx=o.vy=0;o.dash=0;o.guard=false;o.air=0;o.mo=0;f.vx=0;A.dur=A.h+(A.k==='s'?JST+22:JXE);sfx.grab();return true}
  A.m=1;if(A.k==='x'&&o.hp>0){hurt(f,o,{dmg:JB.xP*3+3,stun:26,kb:9,sup:1,gk:1,ng:1,w:'ドンッ'},mid(f,o),o.y-80)}return true}
 return false}
/* 相手がいない所（ガチャや着せ替えの見本）では、もちだけで同じ動きをする */
const gripShow=(f,o,A)=>{if(!o||!o.ghost||G.mode==='ev')return false;const d=A.d=f.face;A.hit=1;A.h=A.t;A.v=-2;A.x0=f.x;A.tx=f.x+d*50;A.X=A.k==='s'?f.x:clamp(f.x+d*62,46,W-46);f.vx=0;A.dur=A.h+(A.k==='s'?JST+22:JXE);return true};
const jaE=k=>k*k*(3-2*k);
/* つかんだあとの、自分の場所 */
function gripSelf(f,A){if(CH[f.ch].gself)return CH[f.ch].gself(f,A);const u=A.t-A.h,d=A.d;if(A.k==='s')return{x:lerp(A.x0,A.X,jaE(clamp(u/JST,0,1))),y:0};
 const s=A.X-d*62,a=clamp((u-80)/14,0,1),b=clamp((u-94)/14,0,1),e=clamp((u-JHB)/18,0,1);
 if(u<80)return{x:lerp(A.x0,s,jaE(clamp(u/16,0,1))),y:0};
 if(u<94)return{x:lerp(s,A.X-d*78,a),y:-178*Math.sin(a*1.5708)};
 if(u<JHB)return{x:lerp(A.X-d*78,A.X-d*72,b),y:lerp(-178,-176,b)};
 return{x:lerp(A.X-d*72,s-d*12,e),y:-176*(1-e*e)}}
/* つかまれた相手の見え方：体のまん中の場所 x,y、回転 r、つぶれ sx,sy、もちになった度合い k */
const JSQ=[[1,1],[1.1,.8],[1.2,.63],[1.32,.49],[1.42,.37],[1.52,.28]];
function gripView(f,A,o){if(CH[f.ch].gview)return CH[f.ch].gview(f,A,o);const u=A.t-A.h,d=A.d,T=o?(o.mob?o.M.h:CH[o.ch].tall)||150:86,h=T/2;
 if(A.k==='s'){const q=clamp(u/JST,0,1),w=q*q*(2.2-1.2*q),S=gripSelf(f,A),R=lerp(Math.abs(A.tx-A.x0)||50,66,q);return{x:clamp(S.x+d*Math.cos(w*Math.PI)*R,42,W-42),y:lerp(-h,-26,w)-Math.sin(w*Math.PI)*lerp(96,122,q),r:-d*w*4.712,sx:1,sy:1,k:o?0:1,h}}
 const q=clamp(u/16,0,1);if(q<1)return{x:lerp(A.tx,A.X,jaE(q)),y:lerp(-h,-18-h,q)-Math.sin(q*Math.PI)*96,r:d*jaE(q)*6.283,sx:1,sy:1,k:o?0:1,h};
 let n=0;for(const p of JPD)if(u>=p)n++;const e=n?Math.exp(-(u-JPD[n-1])/4):Math.exp(-(u-16)/4),a=JSQ[n],sy=a[1]*(1-.3*e)*(1+.05*Math.sin(u*.7)*(1-e)),sx=a[0]*(1+.2*e);
 return{x:A.X,y:-20-h*sy,r:0,sx,sy,k:o?n/5:1,h}}
function jaruS(f,o,A){const t=A.t;
 if(t===1){A.d=f.face;sfx.glow()}if(t>=16&&t<JS0&&f.y===0)f.vx=f.face*2.6;
 if(!A.hit&&t>=JS0&&t<=JS1){if(t===JS0)sfx.swing();if(!gripShow(f,o,A))gripTry(f,A,JB.sR,{dmg:2,stun:40,kb:0,ng:1,nk:1,w:'ガシッ'})}
 if(t===JS1+1&&!A.hit){A.m=1;word(f.x,f.y-168,'スカッ','#cfe2ff',24)}
 if(A.h===undefined||!f.act)return;const u=t-A.h,S=gripSelf(f,A);if(u<=JST){f.x=S.x;f.vx=0}
 if(!holding(A))return;const v=holdee(A);if(u===4)sfx.swing();
 if(u<JST){if(v){const q=gripView(f,A,v);v.x=clamp(q.x,42,W-42);v.y=Math.min(0,q.y+q.h);v.vx=v.vy=0}return}
 const x=clamp(f.x-A.d*66,42,W-42);A.v=-1;sfx.quake();if(!calm)G.shake=Math.max(G.shake,7);burst(x,-8,14,['#fff','#e8c9a0','#c98d5b'],7);
 if(v){A.o=null;v.x=x;v.y=0;hurt(f,v,{dmg:v.hp<=1.01?9:JB.sD*omosa(v),stun:26,kb:5.5,up:4,ng:1,w:'ドシーンッ'},x,-40)}else word(x,-60,'ドシーンッ','#fff36b',28)}
function jaruX(f,o,A){const t=A.t;
 if(t===1)A.d=f.face;if(t===10)sfx.roar();if(t<JX0&&t%4===0)G.fx.push({x:f.x+rnd(-40,40),y:-2,vx:0,vy:-rnd(1,2.4),r:rnd(3,6),col:'#ffe9a0',t:0,life:26,g:0});
 if(!A.hit&&!A.m&&t>=JX0&&t<=JX1){if(t===JX0)sfx.dash();f.face=A.d;f.vx=A.d*JB.xV;f.walk+=.32;if(t%5===0)burst(f.x-A.d*20,-6,3,['#fff','#e8c9a0'],4);
  if(t>=34&&gripShow(f,o,A));else gripTry(f,A,JB.xR,{dmg:3,stun:60,kb:0,sup:1,gk:1,ng:1,nk:1,w:'ガシッ'});if(!f.act)return;if(A.m)A.dur=t+26;
  else if(!A.hit&&(t===JX1||A.d>0&&f.x>W-44||A.d<0&&f.x<44)){A.m=1;A.hit=1;A.dur=t+36;word(f.x,f.y-168,'スカッ','#cfe2ff',24)}}
 if(A.h===undefined)return;const u=t-A.h,S=gripSelf(f,A);f.x=clamp(S.x,42,W-42);f.y=S.y;f.vx=f.vy=0;
 if(u===16){sfx.mochi();burst(A.X,-46,10,['#fff','#fff4dc'],5)}if(u===80)sfx.jump();if(u===95)sfx.dash();if(u===JHB+18){f.y=0;sfx.hit()}
 if(!holding(A))return;const v=holdee(A);if(v){v.x=A.X;v.y=u<16?Math.min(0,gripView(f,A,v).y+gripView(f,A,v).h):0;v.vx=v.vy=0}
 if(JPD.includes(u)){sfx.mochi();burst(A.X,-54,8,['#fff','#fff4dc','#ffd9e4'],6);if(v)hurt(f,v,{dmg:JB.xP,stun:50,kb:0,sup:1,gk:1,ng:1,nk:1,hd:1,w:'ペッタン'},A.X,-92);else word(A.X,-120,'ペッタン','#fff36b',28)}
 if(u<JHB)return;
 A.v=-1;sfx.quake();sfx.flash();if(!calm)G.shake=Math.max(G.shake,13);burst(A.X,-50,20,['#fff','#ffd24a','#ffb0c8'],10);
 if(v){A.o=null;v.x=clamp(A.X,42,W-42);v.y=-10;v.mo=58;hurt(f,v,{dmg:v.hp<=1.01?99:JB.xF*clamp(omosa(v),.6,1.25),stun:44,kb:14,up:11,sup:1,gk:1,ng:1,w:'ビターンッ'},A.X,-60);if(v.stun<9&&!v.down)v.mo=0}else word(A.X,-120,'ビターンッ','#fff36b',34)}

/* ---------- 絵 ---------- */
/* もち。w 半分の幅、h 高さ、face 顔の絵 */
function mochi(w,h,face,mark=0){
 path('#fffdf6',3,()=>{c.moveTo(-w,0);c.bezierCurveTo(-w*1.12,-h*.62,-w*.62,-h,0,-h);c.bezierCurveTo(w*.62,-h,w*1.12,-h*.62,w,0);c.quadraticCurveTo(0,h*.12,-w,0)});
 c.save();c.globalAlpha*=.9;path('#ecdfc8',0,()=>{c.moveTo(-w*.94,-2);c.quadraticCurveTo(0,-h*.2,w*.94,-2);c.quadraticCurveTo(0,h*.1,-w*.94,-2)});c.restore();
 path('#ffffff',0,()=>c.ellipse(-w*.4,-h*.74,w*.2,h*.08,-.3,0,7));
 if(face){const r=Math.min(w*.52,Math.max(h*.62,13));c.save();c.translate(0,-h*.5);c.scale(1,Math.min(1,h*.42/r));c.beginPath();c.arc(0,0,r,0,7);c.save();c.clip();c.drawImage(face,-r*1.04,-r*1.04,r*2.08,r*2.08);c.restore();c.lineWidth=2.5;c.strokeStyle='#fffdf6';c.stroke();c.restore()}
 if(mark)for(const s of[-1,1])path('#ffb9c9',0,()=>c.ellipse(s*w*.72,-h*.36,w*.1,h*.09,0,0,7))}
const faceOf=o=>o&&!o.mob?faces[o.ch]:null;
/* つかまれている人の絵。draw() から呼ばれ、体のまん中を軸に回して、つぶして描く */
function heldDraw(o,f,body){const A=f.act,q=gripView(f,A,o);if(q.hide)return;c.save();c.translate(q.x,q.y);c.rotate(q.r);c.scale(q.sx,q.sy);
 if(q.k<1){c.globalAlpha=clamp((.9-q.k)*4,0,1);c.save();c.translate(-o.x,q.h-o.y);body();c.restore()}
 c.restore();if(q.k>0){const n=q.k;c.save();c.lineJoin=c.lineCap='round';c.translate(q.x,A.k==='s'?q.y:-22);c.rotate(q.r);mochi((30+n*14)*q.sx/1.15,Math.max(24,q.h*2*q.sy*(.22+.78*Math.min(1,n*1.25))+(n>.7?5:0)),n>.7?faceOf(o):null,1);c.restore()}}
/* 頭突きのあとの、平たいもち。残りわずかになると、のびて元にもどる */
function flatDraw(o,body){const m=o.mo,air=o.y<-3,T=o.mob?0:0;c.save();c.lineJoin=c.lineCap='round';
 if(m<10&&!o.down){const k=1-m/10,e=.25+.75*k+Math.sin(k*3.1)*.22;c.translate(o.x,o.y);c.scale(1+.5*(1-k),e);c.translate(-o.x,-o.y);body();c.restore();return}
 c.translate(o.x,o.y);const dir=o.vx>=0?1:-1;if(air){c.translate(0,-20);c.rotate(o.y*.03*dir);const s=1+.12*Math.sin(G.frame*.7);c.scale(s,1/s);c.translate(0,10)}else{const s=1+.05*Math.sin(G.frame*.5)*(m>20?1:.3);c.scale(s,1/s)}
 mochi(56,24,faceOf(o),1);c.restore()}
function usuBack(x,k){c.save();c.translate(x,0);c.scale(1,k);path('#5a3a20',3,()=>c.ellipse(0,-46,46,11,0,0,7));path('#3e2714',0,()=>c.ellipse(0,-45,39,8,0,0,7));c.restore()}
function usuFront(x,k){c.save();c.translate(x,0);c.scale(1,k);
 path('#b9793f',3.5,()=>{c.moveTo(-46,-46);c.quadraticCurveTo(-48,-28,-31,-19);c.quadraticCurveTo(-30,-9,-40,2);c.lineTo(40,2);c.quadraticCurveTo(30,-9,31,-19);c.quadraticCurveTo(48,-28,46,-46);c.quadraticCurveTo(0,-26,-46,-46)});
 c.strokeStyle='#8a5528';c.lineWidth=2;for(const y of[-30,-24]){c.beginPath();c.moveTo(-36,y);c.quadraticCurveTo(0,y+13,36,y);c.stroke()}path('#e2a968',0,()=>c.ellipse(-26,-33,7,3,.35,0,7));
 c.strokeStyle='#e8dcb8';c.lineWidth=5;c.beginPath();c.moveTo(-31,-15);c.quadraticCurveTo(0,-7,31,-15);c.stroke();for(const s of[-1,0,1])path('#fff',1.5,()=>{const a=s*14;c.moveTo(a-3,-10);c.lineTo(a+4,-10);c.lineTo(a+1,-5);c.lineTo(a+5,-1);c.lineTo(a-3,-1);c.closePath()});c.restore()}
const usuK=u=>clamp(u/10,0,1)*clamp((JXE-u)/9,0,1);
/* 手前の拳の上がりぐあい（0 下、1 上） */
const fistUp=u=>{let k=u<16?0:.55;for(const p of JPD){const v=u-p;if(v>=-11&&v<0)k=Math.sin((v+11)/11*2.6)*1.02;else if(v>=0&&v<3)k=0}return clamp(k,0,1)};
function jaruPose(A,p){const t=A.t,u=A.h===undefined?-1:t-A.h;
 if(A.m){const k=A.k==='s'?t-JS1:t-(A.dur||98)+36,w=Math.sin(k*.42);p.l=clamp(14-k*.2,3,14)+w*5;p.ff=[26+w*4,0];p.fb=[-20,Math.min(0,-9+k*.5)];p.hf=[36+w*8,-70+w*22];p.hb=[-30+w*8,-86-w*22];p.d=5;return}
 if(A.k==='s'){
  if(u<0){if(t<JS0){const k=Math.min(1,t/12);p.d=8*k;p.l=-6*k;p.hf=[30+8*k,-96-10*k];p.hb=[-26-8*k,-98-10*k];p.ff=[23,0];p.fb=[-23,0]}else{p.d=6;p.l=15;p.hf=[54,-86];p.hb=[46,-74];p.ff=[29,0];p.fb=[-24,0]}}
  else{const q=clamp(u/JST,0,1),w=q*q*(2.2-1.2*q)*Math.PI;p.ff=[24,0];p.fb=[-26,0];if(u<JST+6){p.d=q<.3?9:2;p.l=lerp(12,-20,q);p.hf=[Math.cos(w)*44,-92-Math.sin(w)*64];p.hb=[Math.cos(w)*36-6,-88-Math.sin(w)*66]}else{p.d=4;p.l=2}}return}
 if(u<0){if(t<JX0){const s=Math.sin(t*.7)*3;p.d=10;p.l=-3;p.ff=[27,t>8&&t<14?-14:0];p.fb=[-25,0];p.hf=[24,-88+s];p.hb=[14,-80-s]}else{const s=Math.sin(t*.55),q=Math.cos(t*.55);p.d=5+2*Math.abs(q);p.l=17;p.ff=[s*30,Math.min(0,-q*16)];p.fb=[-s*30,Math.min(0,q*16)];p.hf=[54,-98];p.hb=[46,-78]}return}
 if(u<16){const q=u/16;p.l=lerp(10,4,q);p.ff=[24,0];p.fb=[-24,0];p.hf=[44-20*Math.sin(q*3.1),-90-66*Math.sin(q*3.1)];p.hb=[36-20*Math.sin(q*3.1),-84-66*Math.sin(q*3.1)]}
 else if(u<80){const k=fistUp(u);p.ff=[25,0];p.fb=[-24,0];p.d=lerp(9,0,k);p.l=lerp(17,-7,k);p.hf=[lerp(60,14,k),lerp(-58,-162,k)];p.hb=[30,-52]}
 else if(u<94){const a=(u-80)/14;p.r=a*.5;p.l=0;p.ff=[14,-16*a];p.fb=[-12,-26*a];p.hf=[22,-130];p.hb=[-18,-128]}
 else if(u<JHB){const b=(u-94)/14;p.r=.5+2.05*jaE(b);p.ff=[8,-10];p.fb=[-8,-18];p.hf=[-14,-62];p.hb=[-24,-66]}
 else{const e=clamp((u-JHB)/18,0,1);p.r=2.55*(1-jaE(e));p.ff=[18,-14*(1-e)];p.fb=[-18,-20*(1-e)];p.hf=[30,-104];p.hb=[-26,-100];p.d=e>.95?9:0}}
/* 勝ったとき：力こぶ → 髪をかき上げる、をくり返す */
function jaruWin(p,f){const T=G.frame%190;p.ff=[21,0];p.fb=[-21,0];if(T<96){const s=Math.abs(Math.sin(T*.13))*5;p.hf=[32,-124-s];p.hb=[-34,-124-s];p.d=2-s*.3}else{const k=jaE(clamp((T-96)/26,0,1)),o=clamp((T-140)/14,0,1);p.hf=[lerp(24,lerp(16,-10,o),k),lerp(-112,-146,k)];p.hb=[-24,-58];p.l=lerp(0,-7,k);p.d=1}return p}
/* おかっぱ。sw は横のなびき */
function okappa(x,h,sw,lift,hr,hi){
 const y0=h-24,s=sw,l=lift;
 path(hr,3,()=>{c.moveTo(x-22,h-8);c.bezierCurveTo(x-28,y0-14,x-10,y0-17,x+1,y0-16);c.bezierCurveTo(x+16,y0-17,x+29,y0-8,x+24,h-9);c.lineTo(x+24+s*.12,h-9);c.lineTo(x-8,h-9);
  c.quadraticCurveTo(x-9+s*.3,h+6,x-9+s*.7,h+17-l);c.quadraticCurveTo(x-18+s,h+22-l*1.3,x-27+s*1.25,h+16-l*1.5);c.quadraticCurveTo(x-28+s*.5,h+2,x-22,h-8)});
 path(hr,2.5,()=>{c.moveTo(x+18,h-7);c.lineTo(x+25,h-9);c.quadraticCurveTo(x+27+s*.2,h+3,x+25+s*.5,h+14-l);c.quadraticCurveTo(x+21+s*.5,h+17-l,x+18+s*.42,h+13-l);c.quadraticCurveTo(x+19+s*.2,h+3,x+18,h-7)});
 c.strokeStyle='#00000055';c.lineWidth=1.6;for(let i=0;i<5;i++){c.beginPath();c.moveTo(x-3+i*5.2,h-18);c.lineTo(x-3+i*5.2,h-10);c.stroke()}
 c.strokeStyle=hi;c.lineWidth=4;c.beginPath();c.moveTo(x-15,h-23);c.quadraticCurveTo(x,h-36,x+16,h-24);c.stroke()}
function jaruDraw(f,P){
 const v=f.alt,A=f.act,hr=v?'#7a3f22':'#231c28',tp=v?'#2a2a34':'#fbf8f0',td=v?'#17171f':'#dcd5c6',sp=v?'#c9372c':'#2f9a4f',sd2=v?'#8f221b':'#1f6d37',ln=v?'#ffd24a':'#ffffff';
 /* 髪のゆれ：動いた分だけ遅れてついてくる */
 if(P.sw===undefined){P.sw=P.sv=0}if(!G.still){const dy=f.y-(P.y0??f.y);P.y0=f.y;const t=clamp(-f.vx*f.face*2.6,-20,16)+Math.sin(G.frame*.05)*1.4+(P.r>.6?14:0)+(A&&A.k==='p'&&A.t>7&&A.t<14?-12:0),q=Math.min(2,RDT);P.sv=(P.sv+(t-P.sw)*.13*q)*(1-.16*q);P.sw=clamp(P.sw+P.sv*q,-26,22);P.lf=lerp(P.lf||0,clamp(dy*1.5,-8,12),ez(.25))}
 const flip=f.cheer&&G.frame%190>138&&G.frame%190<176?Math.sin((G.frame%190-138)/38*3.14):0,sw=(P.sw||0)-flip*17,lift=(P.lf||0)+flip*13;
 human(f,P,{sk:'#f0b487',sd:'#d9956a',sy:-101,hy:-50,w:30,ww:18,arm:27,leg:26,aw:17,lw:15,hr:10,hh:25,bare:true,top:tp,td,pt:'#f0b487',pd:'#d9956a',shoe:v?'#ffd24a':'#d8372c',fl:28,
  chest(L,sy,hy,sk,sd){
   path(sk,2.5,()=>{c.moveTo(L-30,sy+3);c.quadraticCurveTo(L-24,sy-9,L-13,sy-8);c.lineTo(L-15,sy+6);c.quadraticCurveTo(L-17,sy+14,L-23,sy+18);c.quadraticCurveTo(L-30,sy+14,L-30,sy+3)});
   path(sk,2.5,()=>{c.moveTo(L-7,sy-9);c.lineTo(L+15,sy-8);c.quadraticCurveTo(L+12,sy+7,L+5,sy+8);c.quadraticCurveTo(L-4,sy+7,L-7,sy-9)});
   c.strokeStyle=td;c.lineWidth=3;c.beginPath();c.moveTo(L-15,sy+22);c.quadraticCurveTo(L-3,sy+30,L+5,sy+20);c.quadraticCurveTo(L+14,sy+29,L+24,sy+19);c.moveTo(L*.6+4,sy+30);c.lineTo(3,hy-6);c.stroke();
   const a=clamp(P.ff[0]*.42,-8,18),b=clamp(P.fb[0]*.42,-18,8);path(sd2,2.5,()=>{c.moveTo(-18,hy-4);c.lineTo(2,hy-4);c.lineTo(b+8,hy+21);c.lineTo(b-14,hy+19);c.closePath()});path(sp,3,()=>{c.moveTo(-18,hy-5);c.lineTo(19,hy-5);c.lineTo(a+18,hy+21);c.lineTo(a-9,hy+23);c.lineTo(-2,hy+9);c.lineTo(-17,hy+8);c.closePath()});
   c.strokeStyle=ln;c.lineWidth=3;c.beginPath();c.moveTo(14,hy-2);c.lineTo(a+12,hy+19);c.stroke();path(ln,2,()=>c.roundRect(-18,hy-8,37,6,2))},
  head(x,h,sk,sd){face0(x,h,sk);path(sd,0,()=>c.ellipse(x+15,h+8,3.4,2.4,0,0,7));eyes(x+7,h+5,8,f);
   c.strokeStyle='#1a1216';c.lineWidth=6.2;c.lineCap='round';const m=A||f.guard?2.2:0;c.beginPath();c.moveTo(x-7,h-6-m*.2);c.lineTo(x+4,h-4.5+m*.6);c.moveTo(x+11,h-4.5+m*.6);c.lineTo(x+21,h-6-m*.2);c.stroke();
   lip(f,x+3,h+2.5);okappa(x,h,sw,lift,hr,v?'#c98a5a':'#6a5c7c')},
  hand(H){path(f.poison>0?'#bfa6cf':'#f0b487',2.5,()=>c.ellipse(lerp(P.l+21,H[0],.42),lerp(-95+P.d,H[1],.42)-2,11.5,10,Math.atan2(H[1]+95,H[0]-P.l-21),0,7))}});
 if(A&&A.k==='s'&&A.h===undefined&&A.t>1&&A.t<=JS1){const k=Math.min(1,A.t/7),b=.7+.3*Math.sin(A.t*1.1);for(const[H,s]of[[P.hb,-15],[P.hf,21]]){sayGlow(H[0],H[1],46*k,'#fff0a0',.95*b*k);c.save();c.globalAlpha=.75*b*k;c.strokeStyle='#fffbe0';c.lineWidth=8;c.beginPath();c.moveTo(P.l+s,-94+P.d);c.lineTo(H[0],H[1]);c.stroke();c.restore();ball(H[0],H[1],10.5,'#fffbe0')}}}
function jaruUnder(f){const A=f.act;if(!A||A.k!=='x'||A.h===undefined)return;const u=A.t-A.h;usuBack(A.X,usuK(u))}
function jaruOver(f){const A=f.act;if(!A||A.h===undefined){if(A&&A.k==='x'&&A.t>=JX0&&A.t<=JX1&&!A.m){c.save();c.strokeStyle='#fff';c.lineCap='round';for(let i=0;i<6;i++){c.globalAlpha=.75;c.lineWidth=4+i%2*2;const y=-22-i*24,x=f.x-A.d*(38+(i*23+G.frame*11)%40);c.beginPath();c.moveTo(x,y);c.lineTo(x-A.d*(34+i%3*16),y);c.stroke()}c.restore()}return}
 const u=A.t-A.h;if(A.k==='s'){if(!holding(A)&&u<JST+10){const e=(u-JST)/10,x=f.x-A.d*66;c.save();c.globalAlpha=1-e;c.strokeStyle='#fff';c.lineWidth=5;c.beginPath();c.ellipse(x,-3,20+e*70,5+e*9,0,0,7);c.stroke();c.restore()}else if(A.v===-2)heldDraw(null,f);return}
 if(A.v===-2)heldDraw(null,f);usuFront(A.X,usuK(u));
 if(u>=80&&u<JHB){const k=(u-80)/28;c.save();c.globalAlpha=.5*k;path('#35120d',0,()=>c.ellipse(A.X,3,50*k,6*k,0,0,7));c.restore()}
 if(u>=JHB&&u<JHB+14){const e=(u-JHB)/14;c.save();c.globalAlpha=1-e;for(let i=0;i<12;i++){const a=i/12*6.283,r=40+e*90;c.strokeStyle=i%2?'#fff':'#ffd24a';c.lineWidth=7*(1-e)+1;c.beginPath();c.moveTo(A.X+Math.cos(a)*r*.6,-58+Math.sin(a)*r*.5);c.lineTo(A.X+Math.cos(a)*r,-58+Math.sin(a)*r*.8);c.stroke()}c.restore()}}
CH.push({id:'jaru',name:'ジャルマル',bgm:null,col:'#3aa657',dark:'#123d20',speed:2.8,tall:166,bust:[4,-118,1.6],cut:297,hat:[4,-141,1.12],grip:300,
 p:{dur:24,on:8,off:11,reach:60,dmg:8,stun:18,kb:4.5,w:'ズンッ'},
 k:{dur:33,on:11,off:15,reach:66,dmg:11,stun:24,kb:13,w:'ドゴォッ'},
 s:{name:'ぶっこぬき',note:'つかんで後ろへ投げる。ガード不能。腕が光ったらジャンプでよけられる',dur:72,cd:60,far:0,max:78,gnd:1,run:jaruS},
 x:{name:'人間もちつき',note:'走ってつかみ、臼でついて頭突き。ガード不能。ジャンプでかわせる',dur:98,dodge:'u',gnd:1,ok:o=>o.y===0,run:jaruX},
 pose:jaruPose,win:jaruWin,draw:jaruDraw,under:jaruUnder,over:jaruOver});
const JARU=CH.length-1;
/* コンピューターが、ジャルマルのつかみをジャンプでよける。1回の技につき、よけるかどうかを1回だけ決める */
function gripDodge(f,o,d,L){if(CH[o.ch].gdodge)return CH[o.ch].gdodge(f,o,d,L);const A=o.act,k=A.k;if(A.h!==undefined||A.m||f.y<0||f.act&&f.act.k==='x')return false;if(k==='s'?A.t>JS1||d>150:A.t<JX0||A.t>JX1||d>210||d<40||(f.x-o.x)*A.d<0)return false;
 if(A.dj===undefined)A.dj=Math.random()<L.def*(k==='s'?JB.dj:.5)?1:0;if(A.dj!==1)return false;A.dj=2;delete f.buf.x;tap(f,'u');f.ai.t=10;return true}
/* ジャルマルを動かすコンピューター：相手がガードしていたら、つかみにいく */
function gripThink(f,o,d,L){if(f.cd>0||f.y<0||o.y<0||d>CH[f.ch].s.max-2||o.stand>0||o.gs>0)return false;if(Math.random()<L.atk*(o.guard?.8:.22)){tap(f,'s');return true}return false}
