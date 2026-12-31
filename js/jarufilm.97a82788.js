/* ---------- ジャルマルの紹介ムービー ----------
   場面の長さは曲の拍（タイトルの曲は 140BPM）で数える。film.b が流れた拍で、曲が鳴っているときは曲の位置に少しずつ合わせる。だから切りかえも、もちつきも拍に乗る。
   つかみともちつきは、試合と同じ計算（gripView・gripSelf）で描く。ここで動かすのは時間（u）とカメラだけ */
const JBT=60/140,JFILM=[['hair',8],['name',8],['toss',16],['run',8],['mochi',28],['win',8],['last',14]];
const jaList=P=>P.nw?nwList():JFILM.map(([p,b])=>({k:'ja',ja:p,b,n:9e9}));
function jaIn(S){const F=film;G.map=0;G.ph='fight';G.round=1;setup(JARU,0);G.f.forEach(f=>{f.win=0;f.ga=0;f.ac=0;f.x=-900});F.ac={};F.b??=0;F.b0=F.i&&F.sq===F.i-1?F.b0+F.L[F.i-1].b:Math.ceil(F.b);F.sq=F.i;/* 横にすべらせて飛んだときは、次の拍から始める */if(F.b<F.b0)F.b=F.b0;S.on=Math.floor(F.b-F.b0)-1}
/* 拍の時計。曲が別のものや、オフのときは、そのまま60分の1秒ずつ進む */
function jaClock(F){F.b+=1/60/JBT;const T=BGM.title,s=T.a&&!T.buf&&!T.a.paused?T.a.currentTime:T.buf&&T.s&&ac?(T.pos||0)+ac.currentTime-T.t0:0;if(place()==='title'&&s>1){let e=((s-.045)/JBT-F.b)%1;if(e>.5)e-=1;if(e<-.5)e+=1;F.b+=clamp(e*.05,-.012,.012)}}
function jaTick(S){const F=film;G.frame++;jaClock(F);G.shake*=.88;const b=F.b-F.b0,n=Math.floor(b);if(n>S.on){S.on=n;jaBeat(S,n)}F.t=1;
 for(const p of G.fx){p.t++;p.x+=p.vx;p.y+=p.vy;p.vy+=p.g}G.fx=G.fx.filter(p=>p.t<p.life);
 if(b>=S.b){if(++F.i>=F.L.length)return filmEnd();filmIn()}}
/* 拍ごとの音とゆれ */
function jaBeat(S,n){if(S.nw)return nwBeat(S,n);const q=v=>{if(!calm)G.shake=v},k=S.ja;
 if(k==='hair'){if(n===0)sfx.warp();if(n===4)sfx.swing();if(n===7)sfx.glow()}
 if(k==='name'){if(n<4){sfx.hit();q(5)}if(n===4){sfx.quake();sfx.sup();q(14)}}
 if(k==='toss'){if(n===0)sfx.glow();if(n===2)sfx.grab();if(n===4)sfx.swing();if(n===7){sfx.quake();q(14)}if(n>=8&&n%2===0)sfx.grab();if(n>8&&n%2===1){sfx.quake();q(9)}}
 if(k==='run'){if(n===0)sfx.roar();if(n===2)sfx.dash();if(n===4||n===5||n===6){sfx.hit();q(7)}}
 if(k==='mochi'){if(n===0)sfx.grab();if(n===3)sfx.mochi();if(n>=6&&n<=14&&n%2===0){sfx.mochi();sfx.hit();q(9)}if(n===16)sfx.jump();if(n===18)sfx.sup();if(n===21)sfx.dash();if(n===22){sfx.quake();sfx.flash();q(20)}if(n===25){sfx.mochi();q(10)}}
 if(k==='win'){if(n%2===0&&n<4)sfx.hit();if(n===5)sfx.swing()}
 if(k==='last'){if(n===0||n===1||n===2){sfx.mochi();q(6)}if(n===3){sfx.quake();q(12)}if(n===4)sfx.sup()}}
/* 役者：場面の間は同じ人を使う（髪のゆれが続くように） */
const jaA=(id,ch)=>{const f=film.ac[id]||(film.ac[id]=fighter(ch,0,1));f.ac=0;return f};
/* つかみの u コマ目の形にする。k は s か x */
function jaHold(f,o,k,u,x){const free=k==='s'?u>=JST:u>=JHB,A=f.act={k,t:u+JS0,h:JS0,v:free?-1:0,o:free?null:o,d:1,x0:x,tx:x+52,X:k==='s'?x:x+66,dur:JS0+(k==='s'?JST+22:JXE)};f.face=1;f.stand=0;const s=gripSelf(f,A);f.x=s.x;f.y=s.y;o.face=-1;o.x=x+52;o.y=0;o.stun=9;o.act=null;return A}
function jaStage(m,cx,z,r,fn,dim){const{VW,VH}=G,gy=VH-VH*.17;G.cam=clamp(cx-VW/2,0,Math.max(0,W-VW));G.gy=gy;c.save();c.translate(VW/2+(G.shake>.5?rnd(-G.shake,G.shake):0),gy+(G.shake>.5?rnd(-G.shake,G.shake)*.6:0));c.rotate(r);c.scale(z,z);const s=cx-G.cam;c.translate(-clamp(s,VW*.5/z,VW-VW*.5/z),-gy);MAPS[m].draw(gy);if(dim){c.fillStyle=dim;c.fillRect(-60,-400,VW+120,VH+800)}c.translate(-G.cam,gy);fn();c.restore()}
function jaBars(k){const{VW,VH}=G;c.fillStyle='#22090a';c.fillRect(0,0,VW,k);c.fillRect(0,VH-k,VW,k+1)}
const jaFlash=(a,col='#fffaf0')=>{if(a<=0)return;const{VW,VH}=G;c.globalAlpha=Math.min(1,a)*(calm?.35:.9);c.fillStyle=col;c.fillRect(0,0,VW,VH);c.globalAlpha=1};
function jaSay(q,x,y,z,w,col='#fffaf0',al='center',e=1){if(e<=0)return;c.save();c.globalAlpha=Math.min(1,e*1.4);const s=1+(1-ease(e*10,10))*.5;c.translate(x,y);c.scale(s,s);txt(q,0,0,fitZ(q,z,w),col,al,z*.24);c.restore()}
/* 紙ふぶき。最後の画面は長く見せるので、同じ物をくり返し落とす */
function jaPaper(n,t,cols=['#ffd24a','#fffaf0','#ff7a8a','#7fd08a','#ffb0c8']){const{VW,VH}=G;for(let i=0;i<n;i++){const v=1.1+i*37%10*.16,y=((i*71%100)/100*VH*1.3+t*v)%(VH*1.2)-VH*.1,x=(i*53.7%100)/100*VW+Math.sin(t*.03+i)*18;c.save();c.translate(x,y);c.rotate(t*.05+i);c.scale(1,Math.cos(t*.12+i));c.fillStyle=cols[i%cols.length];c.fillRect(-5,-3,10,6);c.restore()}}
function jaMoon(x,y,r,k=1){for(let i=4;i>0;i--){c.globalAlpha=.09*k;c.fillStyle='#ffe9a0';c.beginPath();c.arc(x,y,r*(1+i*.22),0,7);c.fill()}c.globalAlpha=1;path('#ffeeb0',0,()=>c.arc(x,y,r,0,7));c.globalAlpha=.35;for(const[a,b,s]of[[-.3,-.2,.2],[.35,.1,.14],[-.05,.42,.17]])path('#e8c878',0,()=>c.arc(x+a*r,y+b*r,s*r,0,7));c.globalAlpha=1}
function jaScene(){
 if(film.L[film.i].nw)return nwScene();
 const F=film,S=F.L[F.i],b=clamp(F.b-F.b0,0,S.b),{VW,VH}=G,k=Math.min(1.25,VH/320,VW/560),J=jaA('j',JARU),pu=calm?0:Math.exp(-(b%1)*5),T=G.frame;
 J.act=null;J.cheer=false;J.vx=0;J.y=0;J.x=0;J.face=1;J.hp=J.show=100;J.stand=1;c.lineJoin=c.lineCap='round';G.f=[J,G.f[1]];
 const big=(x,y,z,r,f=J)=>{c.save();c.translate(x,y);c.rotate(r||0);c.scale(z,z);draw(f);c.restore()};
 if(S.ja==='hair'){ /* 月あかりの中で、髪だけがなびく */
  const g=c.createLinearGradient(0,0,0,VH);g.addColorStop(0,'#0b1f18');g.addColorStop(1,'#1f5a35');c.fillStyle=g;c.fillRect(0,0,VW,VH);const late=b>=4,e=late?(b-4)/4:b/4;
  jaMoon(VW*(late?.3:.64),VH*.46,VH*(late?.36:.42)+pu*6);J.vx=late?3.2+Math.sin(b*3)*2:5.5+Math.sin(b*2.4)*2.4;J.walk=0;const st=J.vx;J.P0=0;
  c.save();const z=(late?lerp(4.2,4.8,e):lerp(2.5,2.9,e))*VH/330;c.translate(late?VW*.62-lerp(0,14,e):VW*.42+lerp(0,20,e),VH*.56);c.rotate(late?.04:-.05);c.scale(z,z);c.translate(0,128);J.x=0;J.held={};J.act={k:'x',t:4,d:1};J.vx=st;draw(J);J.act=null;c.restore();
  if(!calm)for(let i=0;i<16;i++){const x=VW-((i*97+T*(3+i%4))%(VW+80))+40,y=(i*61)%VH;c.save();c.translate(x,y+Math.sin(T*.05+i)*9);c.rotate(T*.06+i);path(i%3?'#ffb7c9':'#ffe08a',0,()=>c.ellipse(0,0,6,3,0,0,7));c.restore()}
  if(b>6.8&&b<7.9){const s=1-Math.abs(b-7.3)/.6;if(s>0){c.save();c.translate(VW*.7,VH*.55);c.rotate(b*1.2);c.fillStyle='#fff';for(let i=0;i<4;i++){c.rotate(1.571);c.beginPath();c.moveTo(-5*s*k,0);c.lineTo(0,-64*s*k);c.lineTo(5*s*k,0);c.fill()}c.restore()}}
  jaBars(VH*.1);jaSay(late?'もう、つかまれている。':'その髪が、なびいたら',VW/2,VH*.88,31*k,VW*.86,late?'#ffc62b':'#fffaf0','center',clamp((b%4-.3)/.7,0,1));jaFlash(1-b*1.2,'#0b1f18');jaFlash(late?1-(b-4)*4:0);
 }else if(S.ja==='name'){ /* 1拍ごとに、まゆ・腕・胸・足。5拍目で全身と名前 */
  if(b<4){const n=Math.floor(b),e=b%1,V=[[0,-126,6.2,'まゆ'],[18,-104,4.6,'腕'],[-2,-86,4.4,'胸'],[4,-34,4,'足']][n],col=['#3aa657','#d92e1c','#ffc62b','#2f8f9d'][n];rays(VW/2,VH/2,col,'#ffffff40',16);J.stand=0;if(n===1||n===2)J.cheer=true;G.frame=n===1||n===2?T-T%190+40:T;const z=V[2]*VH/330*(1+.1*(1-ease(e*10,10))+e*.03);c.save();c.translate(VW*(n%2?.6:.42)+rnd(-1,1)*G.shake*.6,VH*.5);c.rotate((n%2?1:-1)*.05);c.scale(z,z);c.translate(-V[0],-V[1]);draw(J);c.restore();G.frame=T;
   const w=['太い','分厚い','でかい','動じない'][n];c.save();c.translate(VW*(n%2?.23:.77),VH*.46);c.rotate(n%2?-.08:.08);const s=1+(1-ease(e*9,9))*1.3;c.scale(s,s);txt(w,0,-26*k,fitZ(w,34*k,VW*.34),'#fffaf0','center',9*k);txt(V[3],0,54*k,fitZ(V[3],86*k,VW*.3),'#fff36b','center',18*k);c.restore();jaFlash(1-e*5);
  }else{const e=ease((b-4)*12,14);rays(VW*.3,VH*.5,'#12803a','#7fe08a60',18);streaks('#ffffff22');const y=VH*.55,h=VH*.5;c.save();c.translate((1-e)*VW,0);path('#123d20',5,()=>{c.moveTo(-20,y-h/2+26);c.lineTo(VW+20,y-h/2-26);c.lineTo(VW+20,y+h/2-26);c.lineTo(-20,y+h/2+26);c.closePath()});c.restore();
   J.cheer=true;G.frame=T-T%190+Math.floor((b-4)*20);big(VW*.24-(1-e)*VW*.6+rnd(-1,1)*G.shake*.4,VH*.97,VH/182*(1+pu*.02));G.frame=T;const X=VW*.46,u=ease((b-4)*12-5,12);tag('新キャラ',X+(1-u)*VW,y-50*k,20*k);c.save();c.translate(X+(1-u)*VW,y+18*k);c.rotate(-.02);txt('ジャルマル',0,0,fitZ('ジャルマル',74*k,VW*.5),'#ffc62b','left',15*k);c.restore();
   if(b>5.5)jaSay('つかんで投げる、おかっぱの肉体派',X,y+56*k,19*k,VW*.5,'#fffaf0','left',clamp((b-5.5)/.5,0,1));jaFlash(1-(b-4)*4)}
 }else if(S.ja==='toss'){
  if(b<8){ /* 光る→つかむ→いちばん高い所でゆっくり→たたきつける */
   const o=jaA('o',0),x=520;o.guard=b<2;let u=-1;if(b<2){J.act={k:'s',t:3+b*10,d:1};J.x=x;o.x=x+54;o.y=0;o.face=-1;o.stun=0;o.act=null}else{u=b<3?(b-2)*7:b<6?7+(b-3)*3.2:b<7?16.6+(b-6)*7.4:24+(b-7)*9;jaHold(J,o,'s',u,x);if(u>=JST){o.x=x-66-(b-7)*30;o.y=-Math.max(0,Math.sin((b-7)*3.1)*16);o.face=1;o.stun=9;o.ps.r=-1.3+(b-7)*.5}}
   G.f=[J,o];const z=b<2?lerp(1.1,1.45,ease(b*6,12)):b<3?lerp(1.45,1.12,ease((b-2)*12,12)):b<7?1.12:1.4,r=calm?0:b<2?0:b<6?-(b-2)*.035:b<7?-.14+(b-6)*.2:.02;
   jaStage(1,b<7?x+(b<2?20:lerp(20,-20,(b-2)/5)):x-40,z,r,()=>{draw(o);draw(J);jaruOver(J);if(b>=7&&b<7.8)for(let i=0;i<10;i++){const a=i/10*3.14,q=(b-7)*150+20;path('#fff',2,()=>c.arc(x-66-Math.cos(a)*q,-Math.sin(a)*q*.45,10*(1-(b-7)),0,7))}},b<7?'#22090a55':0);
   if(b>=3&&b<6)streaks('#ffffff2a');jaBars(VH*.09);if(b<2.2)jaSay('ガードしていても、',VW*.5,VH*.89,30*k,VW*.8,'#fffaf0','center',clamp(b/.4,0,1));else if(b<7)jaSay('つかむ。',VW*.8,VH*.3,54*k,VW*.36,'#fff36b','center',clamp((b-2.1)/.4,0,1));else{c.save();c.translate(VW*.72,VH*.42);c.rotate(-.08);jaSay('ドシーンッ',0,0,70*k,VW*.52,'#fff36b','center',clamp((b-7)/.3,0,1));c.restore()}jaFlash(b<2.4&&b>2?1-(b-2)*4:0);jaFlash(b>=7?1-(b-7)*5:0);
  }else{const n=Math.floor((b-8)/2),e=(b-8)%2,o=jaA('t'+n,[8,18,9,1][n]),x=520,u=e<1?4+e*20:24+(e-1)*12;jaHold(J,o,'s',u,x);if(u>=JST){o.x=x-66-(e-1)*36;o.ps.r=-1.3+(e-1)*.6;o.face=1}G.f=[J,o];
   jaStage([0,4,6,2][n],x-10,e<1?1.12:1.3,calm?0:(n%2?1:-1)*.07*(1-e*.6),()=>{draw(o);draw(J);jaruOver(J)});jaBars(VH*.09);const w=['ネコでも','ネコ好きでも','お嬢さまでも','たまごでも'][n];jaSay(e<1?w:'投げる！',VW*.78,VH*.4,(e<1?36:48)*k,VW*.38,e<1?'#fffaf0':'#ffc62b','center',clamp(e%1/.3,0,1));jaFlash(1-e*6);
   const a='技　ぶっこぬき';txt(a,18+G.sl,VH*.9,fitZ(a,24*k,VW*.6),'#ffc62b','left',7)}
 }else if(S.ja==='run'){ /* 撃たれても止まらない */
  const go=b<2?0:(b-2),x=170+go*128;J.x=x;J.act=b<2?{k:'x',t:4+b*6,d:1}:{k:'x',t:30,d:1};J.vx=b<2?0:10;J.walk=b*1.1;const hit=b>=4&&b<7?b%1:9,E=[];for(let i=0;i<3;i++){const o=jaA('r'+i,[5,11,16][i]);o.x=850+i*78;o.face=-1;o.act=b>3?{k:'p',t:6}:null;E.push(o)}G.f=[J,E[0]];
  jaStage(5,b<2?x+60:x+90,b<2?lerp(1.35,1.5,b/2):1.25,calm?0:b<2?.02:-.05,()=>{for(const o of E)draw(o);if(b>=3&&b<7){const q=b%1,X=lerp(860,x+40,q);if(b<6.98)for(const d of[0,1]){path('#fffbe0',3,()=>c.arc(X+d*46,-84-d*26,11,0,7));sayGlow(X+d*46,-84-d*26,34,'#ffb04a',.8)}}draw(J);jaruOver(J);if(hit<.45)for(let i=0;i<9;i++){const a=i*.7,q=18+hit*90;c.strokeStyle=i%2?'#fff36b':'#fff';c.lineWidth=7*(1-hit*2);c.beginPath();c.moveTo(x+30+Math.cos(a)*q,-86+Math.sin(a)*q);c.lineTo(x+30+Math.cos(a)*q*1.6,-86+Math.sin(a)*q*1.6);c.stroke()}});
  if(b>=2)streaks('#ffffff40');jaBars(VH*.09);if(b<2)jaSay('走りだしたら',VW/2,VH*.88,32*k,VW*.8,'#fffaf0','center',clamp(b/.4,0,1));else if(b>=4){c.save();c.translate(VW*.5,VH*.27);c.rotate(-.05);jaSay('止まらない！',0,0,62*k,VW*.8,'#ffc62b','center',clamp((b-4)/.3,0,1));c.restore()}jaFlash(b>=2?1-(b-2)*4:0);
 }else if(S.ja==='mochi'){
  /* 0〜3 臼へ、6・8・10・12・14 でペッタン、16 で跳ぶ、22 で頭突き、25 で画面に貼りつく */
  const o=jaA('m',0),x=500,X=x+66,hits=[6,8,10,12,14];let u;if(b<3)u=b/3*16;else if(b<16){u=20;for(let i=0;i<5;i++){const h=hits[i];if(b>=h-1)u=b<h?JPD[i]-11*(1-(b-h+1)):JPD[i]+Math.min(1,(b-h)/(i<4?1:2))*(i<4?.9:4)}if(b>=3&&b<5)u=17+(b-3)*.5}else if(b<18)u=80+(b-16)*7;else if(b<21)u=94;else if(b<22)u=94+(b-21)*14;else u=JHB+Math.min(27,(b-22)*13);
  const A=jaHold(J,o,'x',u,x);A.X=X;G.f=[J,o];const n=hits.filter(h=>b>=h).length,cut=Math.max(0,n-1),up=b>=16&&b<21.4;
  if(up){ /* 月まで跳ぶ */
   const g=c.createLinearGradient(0,0,0,VH);g.addColorStop(0,'#0d0b2e');g.addColorStop(1,'#4a2a6a');c.fillStyle=g;c.fillRect(0,0,VW,VH);for(let i=0;i<40;i++){c.fillStyle=i%5?'#fffaf0aa':'#ffe08a';c.fillRect((i*137.5)%VW,(i*71+b*60)%VH,2+i%2,2+i%2)}const e=clamp((b-16)/2,0,1),h=clamp((b-18)/3,0,1);jaMoon(VW*.5,VH*lerp(.1,.47,ease(e*10,10)),VH*.38+pu*7);
   J.act={k:'x',t:JS0+lerp(82,92,e),h:JS0,v:-1,d:1,x0:0,tx:0,X:66};J.x=0;J.y=0;c.save();c.translate(VW*.47,VH*lerp(1.5,.8,ease(e*10,9)));const z=VH/330*lerp(1.2,1.4,h);c.scale(z,z);draw0(J);c.restore();if(b<18)for(let i=0;i<14;i++){const X=(i*.618%1)*VW;c.strokeStyle='#ffffff66';c.lineWidth=3;c.beginPath();const y=((i*83+b*900)%(VH*1.4))-VH*.2;c.moveTo(X,y);c.lineTo(X,y+70);c.stroke()}
   jaBars(VH*.09);if(b>=18){jaSay('必殺',VW*.17,VH*.3,40*k,VW*.3,'#fffaf0','center',clamp((b-18)/.3,0,1));jaSay('人間もちつき',VW*.5,VH*.87,62*k,VW*.84,'#ffc62b','center',clamp((b-18.2)/.4,0,1))}jaFlash(b>=18?1-(b-18)*3.5:0);
  }else if(b<25){const C=b<3?[X-30,1.12,0]:b<5.9?[X-10,1.35,0]:b<16?[[X-18,1.5,-.04],[X+30,1.95,.05],[X-26,1.45,.03],[X+24,2.3,-.06],[X-14,1.4,0]][cut]:b<22?[X-10,1.4,.06]:[X+30,1.35,-.03],zz=C[1]*(1+pu*(b>=6&&b<16?.05:0));if(b>=22){o.y=-Math.sin(clamp((b-22)/2.6,0,1)*2.4)*130-14;o.x=X+(b-22)*70;o.mo=50;o.vx=6}else o.mo=0;
   jaStage(1,C[0],zz,calm?0:C[2],()=>{ /* 見物の人たちも、拍に合わせてはねる */
    for(let i=0;i<8;i++){const ch=[2,7,17,19,5,20,23,12][i],f=jaA('c'+i,ch),q=(i-3.5)*76+X-20;f.x=q;f.y=-Math.abs(Math.sin((b+i*.5)*3.1416))*11;f.face=q<X?1:-1;f.cheer=b>=6&&n>0;c.save();c.globalAlpha=1;c.translate(q*.18,-16);c.scale(.82,.82);draw(f);c.restore()}
    c.fillStyle='#22090a4a';c.fillRect(0,-600,W,900);jaruUnder(J);draw(o);draw(J);jaruOver(J);if(n&&b<16){const h=(b-hits[n-1]);if(h<.6)for(let i=0;i<11;i++){const a=-i/10*3.14,q=24+h*100;path(i%3?'#fff':'#ffd9e4',2,()=>c.ellipse(X+Math.cos(a)*q,-54+Math.sin(a)*q*.75+h*h*60,7*(1-h),5*(1-h),a,0,7))}}});
   if(b>=6&&b<16){const h=b-hits[n-1];c.save();c.translate(VW*[.79,.22,.8,.22,.74][cut],VH*(cut===4?.27:.3));c.rotate([.08,-.08,.06,-.06,0][cut]);const s=1+Math.max(0,.35-h)*2;c.scale(s,s);txt('ペッタン',0,0,fitZ('ペッタン',(cut===4?64:52)*k,VW*.4),['#fffaf0','#ffe08a','#ffc62b','#ff9a5a','#ff5a4a'][cut],'center',13*k);c.restore();txt(`${n}`,VW*.5,VH*.94,30*k,'#fff36b','center',8*k);jaFlash(.7-h*4)}
   jaBars(VH*.07);if(b>=22){c.save();c.translate(VW*.36,VH*.3);c.rotate(-.1);jaSay('ビターンッ',0,0,78*k,VW*.62,'#fff36b','center',clamp((b-22)/.3,0,1));c.restore();jaFlash(1.3-(b-22)*2.2)}else if(b<3)jaSay('つかまったら、',VW/2,VH*.92,30*k,VW*.8,'#fffaf0','center',clamp(b/.4,0,1));else if(b<6)jaSay('ついて、ついて、つきまくる',VW/2,VH*.92,30*k,VW*.86,'#fffaf0','center',clamp((b-3)/.4,0,1))
  }else{ /* もちが飛んできて、画面に貼りつく */
   const e=b-25;rays(VW/2,VH/2,'#d92e1c','#ffc62b55',18);const s=lerp(.2,1,ease(e*18,10)),sl=Math.max(0,e-1.3),sz=1+Math.sin(e*14)*.12*Math.exp(-e*2.4);c.save();c.translate(VW/2,VH*.5+sl*sl*VH*.12);c.scale(s*VH/330*sz,s*VH/330/sz*(1+sl*.12));c.rotate(-.05);
   path('#fffdf6',5,()=>{for(let i=0;i<=40;i++){const a=i/40*6.2832,r=126+9*Math.sin(a*5+1)+6*Math.sin(a*8);c[i?'lineTo':'moveTo'](Math.cos(a)*r*1.55,Math.sin(a)*r*.98)}c.closePath()});c.save();c.beginPath();c.ellipse(0,-4,98,84,0,0,7);c.clip();c.drawImage(faces[0],-104,-92,208,184);c.restore();c.strokeStyle='#ecdfc8';c.lineWidth=5;c.beginPath();c.ellipse(0,-4,98,84,0,0,7);c.stroke();for(const s of[-1,1])path('#ffb9c9',0,()=>c.ellipse(s*138,34,22,13,0,0,7));c.restore();
   if(e>1)jaSay('…もちになりました',VW/2,VH*.93,30*k,VW*.8,'#fffaf0','center',clamp((e-1)/.4,0,1));jaFlash(1-e*4)}
 }else if(S.ja==='win'){ /* 力こぶ、そして髪をかき上げる */
  const late=b>=4,e=late?b-4:b;rays(VW*.5,VH*.55,late?'#1f7a40':'#d9861c',late?'#a8f0b060':'#ffe08a60',20);J.cheer=true;const q=late?96+clamp(e/3,0,1)*88:20+b*18;G.frame=T-T%190+Math.floor(q);const z=VH/330*(late?lerp(3,3.3,e/4):lerp(2.1,2.3,b/4)+(b%2<1?.12*pu:0));c.save();c.translate(VW*.5,VH*.56);c.rotate(late?.04:0);c.scale(z,z);c.translate(0,late?122:96);draw(J);c.restore();G.frame=T;
  if(late){const s=clamp(1-Math.abs(e-2)/1.2,0,1);for(let i=0;i<7;i++){const a=T*.02+i*.9,r=(90+i%3*34)*k;c.save();c.translate(VW*.45+Math.cos(a)*r*1.5,VH*.42+Math.sin(a)*r);c.rotate(a);c.fillStyle='#fffbe0';for(let j=0;j<4;j++){c.rotate(1.571);c.beginPath();c.moveTo(-3*s,0);c.lineTo(0,-20*s*k);c.lineTo(3*s,0);c.fill()}c.restore()}}
  jaPaper(calm?14:46,T);jaBars(VH*.09);jaSay(late?'サラッ':'力こぶ、よし。',late?VW*.8:VW/2,late?VH*.34:VH*.89,(late?46:32)*k,VW*(late?.3:.8),late?'#fffaf0':'#ffc62b','center',clamp((e-(late?1:0))/.4,0,1));jaFlash(1-e*4);
 }else{ /* 最後の1枚：鏡もちの上に立つ */
  const s=VH/330,cx=VW*(VW/VH>1.6?.29:.3),dr=i=>{const e=clamp((b-i)*2.2,0,1);return e<=0?null:[(1-e*e)*-VH,1+Math.sin(Math.max(0,b-i-.45)*13)*.12*Math.exp(-Math.max(0,b-i-.45)*3)]};rays(cx,VH*.42,'#d92e1c','#ffc62b55',20);c.save();if(G.shake>.5)c.translate(rnd(-1,1)*G.shake*.5,rnd(-1,1)*G.shake*.4);
  c.save();c.translate(cx,VH*.97);c.scale(s,s);path('#8a2a1c',4,()=>c.roundRect(-118,-22,236,26,4));path('#e2ab3a',3,()=>c.roundRect(-128,-34,256,16,4));
  for(const[i,w,h,y,ch]of[[0,106,64,-34,24],[1,82,54,-88,0]]){const d=dr(i);if(!d)continue;c.save();c.translate(0,y+d[0]/s);c.scale(1/Math.sqrt(d[1]),d[1]);mochi(w,h,faces[ch],1);c.restore()}
  const d=dr(2.5);if(d){J.cheer=true;G.frame=T-T%190+(b<9?20+Math.floor(b*9):96+Math.min(80,Math.floor((b-9)*22)));c.save();c.translate(0,-140+d[0]/s);c.scale(.98,.98*d[1]);draw(J);c.restore();G.frame=T}c.restore();c.restore();
  const X=VW*.52,w=VW*.45,u=ease((b-4)*12,14);if(b>3.9){c.save();c.translate((1-u)*VW,0);tag('新キャラ',X,VH*.3,19*k);txt('ジャルマル',X,VH*.3+64*k,fitZ('ジャルマル',72*k,w),'#ffc62b','left',15*k);const m='技 ぶっこぬき　必殺 人間もちつき';txt(m,X,VH*.3+96*k,fitZ(m,19*k,w),'#fff36b','left',6);c.restore()}
  if(b>5.5)jaSay('通常ガチャの SSR で登場！',X,VH*.3+140*k,28*k,w,'#fffaf0','left',clamp((b-5.5)/.5,0,1));if(b>6.5)jaSay('1月1日から、ずっと',X,VH*.3+170*k,20*k,w,'#fffaf0','left',clamp((b-6.5)/.5,0,1));
  if(b>3)jaPaper(calm?16:60,T);jaFlash(1-b*4)}
 J.act=null;J.y=0;J.stand=0}
