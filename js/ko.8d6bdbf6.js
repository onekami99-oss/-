/* ---------- KO演出 ----------
   KOを取った側の着せ替えで、KOの場面の見た目と音を変える。試合の計算・時間・勝ち負けには関わらない（KOの場面は、付けていてもいなくても G.t が 0〜125）。
   増やすときは KOFX に1つ足すだけ（ガチャの品、着せ替えの欄、試し見、通信は、この表から自動でつながる）：
   { id, ac 飾りの番号（AC2*64 から、ほかと重ならないもの。1つの品に1つの位）, name, q レア度, p ガチャの確率（np と ny を書くと正月の間だけ）,
     icon()   品の絵。原点が中心、だいたい ±24
     back(k)  景色のすぐ手前、キャラのうしろに描く。画面の座標（左上が 0,0）。暗くする・大きな物・光はここ
     front(k,x,y)  いちばん手前に描く。x,y は「K.O.」の字の中心。書かなければ、いつもの「K.O.」が出る。倒れた相手と勝った側にかぶる大きな物は描かない（字を back に描くときも、front は書いておく）
     snd:{コマ:k=>…}  その時刻に鳴らす音（tone・noise・duck）。下げた曲は、終わると元にもどる }
   k：t KOからのコマ数（60で1秒）、big 試合を決めたKO（豪華版）、w 勝った側、l 倒れた側、W・H 画面の大きさ、gy 地面の高さ、lo「動きを減らす」の設定（揺れと光を弱くする） */
/* ---------- 除夜の鐘 ---------- 上から鐘が下り、JOH コマ目に撞木が当たる。鐘・夜空・お寺はキャラのうしろ、字・雪・紙ふぶきだけ手前 */
const JOH=21,JOW=k=>clamp(k.t/9,0,1)*(1-clamp((k.t-117)/8,0,1)),JOE=(t,n)=>1-(1-clamp(t/n,0,1))**3,JOR=n=>{const v=Math.sin(n*127.1+11.7)*43758.5453;return v-Math.floor(v)};
/* 鐘。原点がつり手の上、下のふちが y=190、いちばん広い所で幅140。b は「百八」を入れるか */
function joBell(b){const g=(...C)=>{const G=c.createLinearGradient(-70,0,70,0);C.forEach((k,i)=>G.addColorStop(i/(C.length-1),k));return G},br=g('#3b2a16','#8d6a2c','#e6bd62','#a67a34','#5a401d','#2b1d10'),
  bd=()=>{c.moveTo(-47,40);c.bezierCurveTo(-44,18,-20,13,0,13);c.bezierCurveTo(20,13,44,18,47,40);c.bezierCurveTo(53,90,54,130,62,172);c.lineTo(70,184);c.quadraticCurveTo(0,200,-70,184);c.lineTo(-62,172);c.bezierCurveTo(-54,130,-53,90,-47,40);c.closePath()};
 c.lineJoin=c.lineCap='round';c.strokeStyle=INK;c.lineWidth=13;c.beginPath();c.moveTo(-15,16);c.bezierCurveTo(-17,-8,17,-8,15,16);c.stroke();c.strokeStyle='#c4933f';c.lineWidth=7;c.stroke();
 path(br,4,bd);c.save();c.beginPath();bd();c.clip();
 c.fillStyle='#fff3c02e';c.beginPath();c.moveTo(-26,10);c.bezierCurveTo(-36,70,-36,130,-44,200);c.lineTo(-29,200);c.bezierCurveTo(-24,130,-22,70,-15,10);c.fill();
 for(const[y,h]of[[44,5],[88,4],[128,5],[168,6]]){c.lineWidth=h+3;c.strokeStyle='#2b1d10aa';c.beginPath();c.moveTo(-75,y);c.quadraticCurveTo(0,y+11,75,y);c.stroke();c.lineWidth=h-1;c.strokeStyle='#f0cc7a';c.stroke()}
 c.lineWidth=3;c.strokeStyle='#2b1d1088';c.beginPath();for(const x of[-17,17]){c.moveTo(x,50);c.lineTo(x*1.14,128)}c.stroke();
 for(const m of[-1,1])for(let i=0;i<3;i++)for(let j=0;j<3;j++){const x=m*(25+i*8.6),y=59+j*10-i*1.4;c.fillStyle='#2b1d10';c.beginPath();c.arc(x+.8,y+1.4,3.6,0,7);c.fill();c.fillStyle='#ffe09a';c.beginPath();c.arc(x,y,2.6,0,7);c.fill()}
 c.restore();
 if(b)txt('百八',0,160,29,'#ffe9a0','center',7);else{for(let i=0;i<8;i++){const a=i*.7854;path('#dcae54',1.6,()=>c.ellipse(Math.cos(a)*8,152+Math.sin(a)*8,4.6,3,a,0,7))}path('#ffe09a',1.6,()=>c.arc(0,152,4.4,0,7))}}
/* 石の灯籠。原点が足元 */
function joLamp(x,y,z,f){c.save();c.translate(x,y);c.scale(z,z);const S='#6d7390',D='#474c68';uiGlow(0,-56,58,'#ffb347',.55*f);path(D,2.5,()=>c.rect(-17,-8,34,8));path(S,2.5,()=>c.rect(-6,-38,12,30));path(S,2.5,()=>c.rect(-15,-45,30,8));path('#ffdf8a',2.5,()=>c.rect(-11,-67,22,22));c.fillStyle='#fffbe0';c.fillRect(-5,-62,10,14);path(D,2.5,()=>{c.moveTo(-23,-65);c.quadraticCurveTo(-9,-71,-5,-83);c.lineTo(5,-83);c.quadraticCurveTo(9,-71,23,-65);c.closePath()});path(S,2,()=>c.arc(0,-87,4.5,0,7));c.fillStyle='#f4f7ff';c.beginPath();c.moveTo(-21,-66);c.quadraticCurveTo(-8,-73,-4,-83);c.lineTo(4,-83);c.quadraticCurveTo(8,-76,11,-73);c.quadraticCurveTo(-4,-73,-21,-66);c.fill();c.restore()}
/* お寺。原点が石だんの下のまん中、幅は約520 */
function joTera(){const W='#ffc65a',K='#1a1838',P='#4a2340';
 for(let i=0;i<3;i++)path(['#2b2c50','#33355c','#3c3f68'][i],2,()=>c.rect(-190+i*14,-10-i*9,380-i*28,10));
 path(P,2.5,()=>c.rect(-150,-98,300,70));for(let i=0;i<6;i++){const x=-140+i*48;c.fillStyle=W;c.fillRect(x,-86,40,52);c.strokeStyle='#5b2a22';c.lineWidth=2;c.beginPath();for(let j=1;j<4;j++){c.moveTo(x+j*10,-86);c.lineTo(x+j*10,-34)}c.moveTo(x,-60);c.lineTo(x+40,-60);c.stroke()}
 const roof=(y,w,h,t)=>{const s=()=>{c.moveTo(-w,y-7);c.quadraticCurveTo(-w*.62,y-h*.2,-t,y-h);c.lineTo(t,y-h);c.quadraticCurveTo(w*.62,y-h*.2,w,y-7);c.quadraticCurveTo(w*.6,y+7,0,y+7);c.quadraticCurveTo(-w*.6,y+7,-w,y-7);c.closePath()};path(K,3,s);c.strokeStyle='#3b3a70';c.lineWidth=2;c.beginPath();for(let i=-5;i<=5;i++){c.moveTo(i*t/5.5,y-h+4);c.quadraticCurveTo(i*w/9,y-h*.35,i*w/6.6,y+1)}c.stroke();c.strokeStyle='#e8eefc';c.lineWidth=5;c.beginPath();c.moveTo(-t,y-h);c.lineTo(t,y-h);c.stroke();c.lineWidth=3;c.beginPath();c.moveTo(-w,y-8);c.quadraticCurveTo(-w*.62,y-h*.2-2,-t,y-h);c.moveTo(w,y-8);c.quadraticCurveTo(w*.62,y-h*.2-2,t,y-h);c.stroke()};
 roof(-94,226,48,120);path(P,2.5,()=>c.rect(-96,-162,192,22));c.fillStyle=W;for(let i=0;i<5;i++)c.fillRect(-86+i*36,-157,28,13);roof(-158,168,62,58)}
function joBack(k){const{t,W,H,gy,lo,big}=k,a=JOW(k),X=W/2,z=H*.6/190,u=t-JOH,hit=u<0?0:Math.exp(-u/30);c.globalAlpha=a;
 {const g=c.createLinearGradient(0,-20,0,H);g.addColorStop(0,'#070a24');g.addColorStop(.62,big?'#2a2560':'#1c2656');g.addColorStop(gy/H,big?'#4a3570':'#2b3a70');g.addColorStop(Math.min(1,gy/H+.01),'#171a3c');g.addColorStop(1,'#0c0e26');c.globalAlpha=a*(big?1:.9);c.fillStyle=g;c.fillRect(-20,-20,W+40,H+40)}
 c.fillStyle='#fff';for(let n=0;n<46;n++){c.globalAlpha=a*(.35+.5*JOR(n+90));const r=.8+JOR(n+50)*1.1;c.fillRect(JOR(n)*W,JOR(n+20)*gy*.62,r,r)}c.globalAlpha=a;
 if(big){uiGlow(W*.17,H*.36,H*.3,'#ffeec0',.5*a);c.globalAlpha=a;c.fillStyle='#fff3cf';c.beginPath();c.arc(W*.17,H*.36,H*.075,0,7);c.fill();
  c.save();c.translate(X,gy+2);const s=Math.max(H/330,W/760)*1.12;c.scale(s,s);uiGlow(0,-60,250,'#ff9a3c',.4*a);c.globalAlpha=a;joTera();c.restore();
  const F=lo?1:.9+.1*Math.sin(t*.5);for(const[m,q]of[[.47,.92],[.355,.74]])for(const s of[-1,1]){joLamp(X+s*W*m,gy+3,H/330*q,F*a);c.globalAlpha=a}}
 /* 光の輪。鐘の打たれた所から広がる */
 if(u>=0){const cy=H*.42;uiGlow(X,cy,H*(.5+.25*JOE(u,20)),'#ffd97a',(lo?.22:.62)*hit*a);if(!lo&&u<70){c.globalAlpha=1;uiRays(X,cy,W,18,`rgba(255,226,150,${.13*hit*a})`,u*.004)}
  for(let i=0;i<3;i++){const v=u-i*9;if(v<0||v>52)continue;const e=1-v/52;c.globalAlpha=a*e*(lo?.35:.85);c.strokeStyle=i%2?'#fff6d8':'#ffce5e';c.lineWidth=2+e*9;c.beginPath();c.arc(X,cy,H*.14+JOE(v,52)*W*.62,0,7);c.stroke()}}
 /* 鐘と撞木 */
 const dn=(1-JOE(t,15))*-H*.95,sw=u<0?0:Math.sin(u*.17)*Math.exp(-u/34)*(lo?.02:.07);c.globalAlpha=a;
 const rope=(x0,y0,x1,y1,w)=>{c.lineCap='round';c.strokeStyle=INK;c.lineWidth=w+4;c.beginPath();c.moveTo(x0,y0);c.lineTo(x1,y1);c.stroke();c.strokeStyle='#d8b070';c.lineWidth=w;c.stroke()};
 c.save();c.translate(X,H*.085+dn);rope(0,-H,0,3*z,6*z);c.rotate(-sw);c.scale(z,z);joBell(big);if(u>=0&&u<26&&!lo){c.globalAlpha=a*.5*(1-u/26);c.fillStyle='#fff3b8';c.beginPath();c.moveTo(-47,40);c.bezierCurveTo(-40,13,40,13,47,40);c.lineTo(62,172);c.lineTo(70,184);c.quadraticCurveTo(0,200,-70,184);c.lineTo(-62,172);c.fill()}c.restore();
 {const p=clamp((t-7)/(JOH-7),0,1),d=u<0?230*(1-p*p):64*JOE(u,16)+10*Math.sin(u*.09)*Math.exp(-u/60),x=X+(62+d)*z,y=H*.085+150*z-Math.abs(d)*.05*z;c.globalAlpha=a*clamp((t-3)/5,0,1);
  for(const o of[34,112])rope(x+(o+10)*z,-20,x+o*z,y,3*z);
  const g=c.createLinearGradient(0,y-13*z,0,y+13*z);g.addColorStop(0,'#c98d52');g.addColorStop(.45,'#9a5f30');g.addColorStop(1,'#5a3218');path(g,3.5,()=>c.roundRect(x,y-12*z,150*z,24*z,5*z));for(const o of[8,30,108])path('#e2ab3a',2,()=>c.rect(x+o*z,y-13*z,7*z,26*z));path('#e8bf86',2.5,()=>c.ellipse(x+1*z,y,4*z,11*z,0,0,7))}
 c.globalAlpha=a;if(u>=0&&u<9){c.globalAlpha=a*(lo?.1:.4)*(1-u/9);c.fillStyle='#fff6d8';c.fillRect(-20,-20,W+40,H+40)}
 joText(k)}
/* 筆の字「K.O.」。1画を、少しずつずれた細い毛の線の束で描く（入りは太く、抜けはかすれる）。[出始めのコマ, かかるコマ, 点の列, 太さ] */
const JOS=(()=>{const L=(a,b,q,n=12)=>Array.from({length:n+1},(_,i)=>{const t=i/n,s=1-t;return[s*s*a[0]+2*s*t*q[0]+t*t*b[0],s*s*a[1]+2*s*t*q[1]+t*t*b[1]]}),O=Array.from({length:31},(_,i)=>{const a=-2.05-i/30*5.95;return[44+Math.cos(a)*41,-1+Math.sin(a)*43]});
 return[[0,5,L([-116,-54],[-113,52],[-106,0]),25,.12],[4,5,L([-46,-56],[-106,10],[-66,-22]),18,.2],[8,6,L([-96,-6],[-34,53],[-72,22]),25,.3],[13,2,L([-14,40],[-8,47],[-10,42],3),19,0],[14,9,O,23,.3],[22,2,L([105,40],[111,47],[109,42],3),19,0]].map(([s,d,P,w,dry],m)=>{const B=[];
  for(let j=0;j<9;j++){const o=(j-4)/4.5,A=dry*JOR(m*9+j)*.9,n=P.length-1,q=Math.max(2,Math.round(n*(1-A))),R=[];let l=0;for(let i=0;i<=q;i++){const[x0,y0]=P[Math.max(0,i-1)],[x1,y1]=P[Math.min(n,i+1)],r=Math.hypot(x1-x0,y1-y0)||1,f=i/n,h=w/2*(1.08-.34*f+.1*Math.sin(f*7+m))*o;R.push([P[i][0]-(y1-y0)/r*h,P[i][1]+(x1-x0)/r*h]);if(i)l+=Math.hypot(R[i][0]-R[i-1][0],R[i][1]-R[i-1][1])}B.push({R,l,w:w*.2*(1-Math.abs(o)*.25)})}return{s,d,B}})})();
/* 字は、鐘の手前・キャラのうしろ（勝った側のポーズにかぶせない）。消えるときは、上へ抜ける */
function joText(k){const{t,W,H,lo,big}=k,u=t-JOH-1,o=clamp((t-117)/8,0,1);if(u<0||lo&&o>.5)return;
 const m=clamp(H/330,1,1.2),x=W/2,y=H*.315-(lo?0:o*o*H*.6);c.save();uiGlow(x,y,130*m,'#ffb02e',(lo?.25:.42)*clamp(u/16,0,1)*(1-o));c.globalAlpha=1;const z=m*(big?.9:.82)*(lo||u<24?1:1+.12*Math.exp(-(u-24)/7));c.translate(x,y);c.scale(z,z);c.rotate(-.035);c.lineCap=c.lineJoin='round';
 const g=c.createLinearGradient(0,-56,0,56);g.addColorStop(0,'#fff8cf');g.addColorStop(.42,'#ffd24a');g.addColorStop(.75,'#f0a322');g.addColorStop(1,'#c97a14');
 for(const[col,w]of[[INK,13],[g,0]]){c.strokeStyle=col;for(const S of JOS){const p=clamp((u-S.s)/S.d,0,1);if(!p)continue;for(const b of S.B){c.lineWidth=b.w+w;if(p<1)c.setLineDash([b.l*p,999]);c.beginPath();b.R.forEach(([X,Y],i)=>i?c.lineTo(X,Y):c.moveTo(X,Y));c.stroke();c.setLineDash([])}}}
 c.restore()}
function joFront(k){const{t,W,H,lo,big}=k,a=JOW(k),u=t-JOH-1;
 /* 雪 */
 c.fillStyle='#fff';for(let n=0;n<(big?64:44);n++){const v=.5+JOR(n+7),r=1.3+JOR(n+31)*2.2,q=clamp((t-8-JOR(n+3)*26)/12,0,1);if(!q)continue;c.globalAlpha=a*q*.85;c.beginPath();c.arc(((JOR(n)*(W+60)+Math.sin(t*.03+n)*14-t*.35*v)%(W+60)+W+60)%(W+60)-30,(JOR(n+60)*H+t*v*(lo?.5:1.15))%(H+10)-5,r,0,7);c.fill()}
 /* 金の紙ふぶき（試合を決めたとき） */
 if(big&&u>=0)for(let n=0;n<(lo?22:64);n++){const s=JOR(n+200)<.5?-1:1,p=.4+JOR(n+210)*.9,w=u*(lo?.5:1),X=W/2+s*(W*.5-JOE(w,46)*W*(.08+.44*JOR(n+220))),Y=H*.62-JOE(w,30)*H*(.35+.5*JOR(n+230))*p+Math.max(0,w-14)**1.5*.17*p;if(Y>H+8)continue;c.save();c.translate(X+Math.sin(w*.08+n)*8,Y);c.rotate(n+w*.07*s);c.scale(1,Math.cos(w*.17+n));c.globalAlpha=a;c.fillStyle=['#ffe08a','#ffc62b','#fff6c8','#e2ab3a'][n%4];c.fillRect(-4.5,-3,9,6);c.restore()}
}
const KOFX=[
 {id:'joya',ac:AC2*64,name:'除夜の鐘',q:'SSR',np:1,ny:1,icon(){c.translate(0,-25);c.scale(.27,.27);joBell(0)},back:joBack,front:joFront,snd:{
  0(){duck(.3);noise(.34,420,.14)},
  /* ゴーン：低い音を少しだけずらして2つ重ね、うなりを作る。スマホの小さなスピーカーでも聞こえるように、上の音も足す */
  [JOH](k){if(!k.lo)G.shake=Math.max(G.shake,k.big?13:9);noise(.07,1100,.3);noise(.3,240,.26);for(const[f,d,v,t]of[[98,4.2,.2],[99.3,4.2,.18],[196,3.6,.15],[197.7,3.4,.12],[264,2.6,.09],[392,1.9,.06],[531,1.1,.045],[790,.5,.035]])tone(f,f*.995,d,'sine',v)},
  34(k){if(k.big)[1568,2093,2637,3136].forEach((f,i)=>tone(f,f,.5,'sine',.03,i*.07))}}},
];
for(const K of KOFX){KOS[2]|=ac2(K.ac);NEWAC[K.ac]=K.icon}
/* いま出すKO演出。同時に倒れたとき・時間切れ・イベントの面・紹介ムービーは null（ふつうのK.O.）。2対2は、とどめを刺した人（G.kf）の物 */
function koFx(){
 if(!KOFX.length||G.ph!=='ko'||G.msg!=='K.O.'||G.mode==='ev'||G.scr==='promo')return null;let w,l;
 if(G.mode==='t2'){w=G.f[G.kf];l=w&&G.f.filter(f=>f.sd!==w.sd);if(!w||!l.every(f=>f.down)||G.f.every(f=>f.down))return null;l=l[0]}
 else{const[a,b]=G.f;if(!a.down===!b.down)return null;[w,l]=a.down?[b,a]:[a,b]}
 const K=KOFX.find(K=>acHas(w.ac,K.ac));return K?{K,w,l,t:G.t,big:w.win>1||G.round>=5,W:G.VW,H:G.VH,gy:G.gy,lo:calm}:null}
/* 1コマごとに、時刻が来た音を鳴らす。オンラインでは、それぞれの端末が自分で鳴らす（送らない）。S は前に鳴らしたところまでの控え */
const KT={t:-1,on:0};
function koTick(S=KT){const k=koFx();if(!k){if(S.on){S.on=0;S.t=-1;duck(1)}return}
 S.on=1;for(let t=Math.max(S.t+1,k.t-12);t<=k.t;t++)k.K.snd?.[t]?.(k);S.t=Math.max(S.t,k.t)}
const koBack=()=>{const k=koFx();if(k&&k.K.back){c.save();k.K.back(k);c.restore()}};
function koText(x,y){const k=koFx();if(k&&k.K.front){c.save();k.K.front(k,x,y);c.restore()}else txt(G.msg,x,y,G.msg==='K.O.'?84:54,'#fff36b','center',15)}
/* ---------- 試し見 ---------- 着せ替えの「キャラだけ見る」から、相手を倒す所を流す。1回目はふつうのラウンド、次は試合を決めたKO、と交互 */
const KV={S:null,big:0};
function koShow(){const S=doll(GA.preview,bag.ac),[a,b]=S.g.f;b.ghost=0;b.x=a.x+64;a.win=KV.big;S.g.map=lobMap();S.g.round=1+KV.big;S.kt={t:-1,on:0};S.n=0;KV.big^=1;KV.S=S;$('wview').classList.add('kv')}
function koStop(){if(!KV.S)return;if(KV.S.kt.on)duck(1);KV.S=null;$('wview').classList.remove('kv')}
function koStep(){const S=KV.S;if(!S)return;if(G.scr!=='gacha'||$('wview').hidden)return koStop();let end=0;inDoll(S,()=>{
 const slow=G.stop<=0&&koSlow();if(!slow)for(const p of G.fx){p.t++;p.x+=p.vx;p.y+=p.vy;p.vy+=p.g;if(p.y>0&&p.g){p.y=0;p.vy*=-.3;p.vx*=.6}}G.fx=G.fx.filter(p=>p.t<p.life);if(!slow)for(const w of G.words)w.t++;G.words=G.words.filter(w=>w.t<36);G.shake*=.86;
 if(G.stop>0){G.stop--;return}const[a,b]=G.f;G.t++;S.n++;
 if(G.ph==='fight'){b.hp=1;b.stun=0;a.hp=100;if(S.n===30)a.buf={p:18};if(S.n>70)hurt(a,b,{dmg:9,stun:20,kb:6},b.x,b.y-80)}
 if(!koSlow()){update(a,b);update(b,a);shots()}if(G.ph==='ko'){if(G.t===52)a.cheer=true;if(G.t>125)end=1}koTick(S.kt)});if(end)koStop()}
/* 対戦と同じ描き方で、見本の画面に描く */
function koView(w,h){const S=KV.S,g=S.g,z=Math.min(h/330,w/400),o=[LC.on,G.sl,G.sr,G.safe,G.paused,G.warm];g.VW=w/z;g.VH=h/z;const[a,b]=g.f;g.cam=(a.x+b.x)/2-g.VW/2;c.save();c.scale(z,z);LC.on=0;G.sl=G.sr=G.safe=0;G.paused=G.warm=false;try{inDoll(S,scene)}finally{[LC.on,G.sl,G.sr,G.safe,G.paused,G.warm]=o;c.restore()}}
