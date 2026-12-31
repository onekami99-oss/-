/* ---------- ジョーロ（正体不明の黒い影） ----------
   f.wp 次に出る凶器（0 花びん、1 フライパン、2 凍った魚）、A.w いま使っている凶器。
   闇にまぎれる：f.ym 残り時間、f.yv 見えている残り、f.yx 最後の足音の場所、f.ya 足音からの時間。
   暗くなるのは、ジョーロの相手の画面だけ。どの画面がだれの物かは yamiView で決める。試合の計算は、向き（自動で相手を向かない）と、コンピューターのねらう場所だけが変わる */
const YAMI=300,JOWP=[
 {n:'花びん',on:15,off:18,dur:43,reach:60,h:{dmg:15,stun:26,kb:10,w:'ガシャーン'}},
 {n:'フライパン',on:9,off:13,dur:35,reach:70,h:{dmg:11,stun:20,kb:8,w:'カァンッ'}},
 {n:'凍った魚',on:12,off:16,dur:39,reach:114,h:{dmg:9,stun:18,kb:5,w:'ペチーンッ'},slow:150}];
/* 相手ごとの効きぐあい（キャラの番号順）。凶器の威力だけにかかる。考え方は MEW（mend.js）と同じ */
const JORW=[1.03,.39,.39,.46,1.02,.48,.81,1.05,.49,.69,1.08,1.13,1.21,1.25,1.1,1.18,1.08,1.07,1.1,1.21,1.07,1.12,1.15,.93,1.29,1.02,1.1,1.12,1],joW=o=>o.mob?1:JORW[o.ch]??1;
const isJo=f=>CH[f.ch].id==='joro'&&!f.mob;
/* f から見て、闇にまぎれている敵。いなければ undefined */
const yamiBy=f=>FS().find(j=>j.ym>0&&!j.down&&j!==f&&foe(j,f)),yamiSee=j=>j.yv>0||j.down||!!gripOf(j)||holding(j.act);
/* 暗い中では、相手のいるほうへ自動で向かない。左右を入れたほうを向く（コンピューターは足音のほうを向く） */
function yamiFace(f){const j=yamiBy(f);if(!j||yamiSee(j))return 0;if(f.ai?.cpu)return j.yx>=f.x?1:-1;const h=f.held;return h.r&&!h.l?1:h.l&&!h.r?-1:f.face}
/* コンピューターに見えているもの：足音のした場所と、目が光ったときの攻撃だけ */
function yamiEar(f,o){if(!isJo(o)||!(o.ym>0)||yamiSee(o))return o;return{...o,x:o.yx,y:0,vx:0,act:yamiEye(o)?o.act:null}}
const yamiEye=j=>{const A=j.act;if(!A)return 0;const m=A.k==='s'?JOWP[A.w|0]:CH[j.ch][A.k];return A.k!=='x'&&A.t<=(m.off||0)+3?1:0};
function yamiStep(f){f.yx=f.x;f.ya=0;f.yc=0;sfx.step()}
/* 1コマごと。update の先頭から呼ぶ */
function yamiTick(f){if(f.wp===undefined)f.wp=dice(3);if(!(f.ym>0))return;if(G.ph!=='fight'||f.down){f.ym=f.yv=0;return}
 f.ym--;if(f.yv>0)f.yv--;f.ya=(f.ya||0)+1;if(f.y===0&&f.yu)yamiStep(f);else if(f.y===0&&!f.act&&!(f.stun>0)&&Math.abs(f.vx)>.8){f.yc=(f.yc||0)+Math.abs(f.vx);if(f.yc>50)yamiStep(f)}f.yu=f.y<0;if(!f.ym)sfx.warp()}
/* 通信：f の並びの42番目が闇、43番目が次の凶器 */
const yamiOut=f=>f.ym>0?[f.ym,f.yv|0,Math.round(f.yx),Math.min(99,f.ya|0)]:0;
function yamiIn(f,q,w,num){if(!isJo(f))return;if(Array.isArray(q)){f.ym=num(q[0],0,YAMI);f.yv=num(q[1],0,60);f.yx=num(q[2],0,W);f.ya=num(q[3],0,99)}else f.ym=0;if(typeof w==='number')f.wp=num(w,0,2)|0}
/* 入った側の画面。0にするのは、作った側から終わりがとどいた時だけ（先に0にすると、あとからとどいた残りで一瞬また暗くなる） */
const yamiGhost=f=>{if(f.ym>0){if(f.ym>1)f.ym--;if(f.yv>0)f.yv--;f.ya++}};
function joroS(f,o,A){const t=A.t;if(t===1){A.w=f.wp??0;f.wp=dice(3);sfx.swish()}const M=JOWP[A.w];if(A.dur!==M.dur)A.dur=M.dur;if(t===M.on)sfx.swing();if(t>=M.on-4&&t<=M.on&&f.y===0)f.vx=f.face*(A.w===0?4.5:3);
 if(A.hit||t<M.on||t>M.off)return;for(const q of rivals(f)){if(q.down||!near(f,q,M.reach)||overHead(q,f.y-90,9))continue;A.hit=1;const r=hurt(f,q,{...M.h,dmg:M.h.dmg*joW(q)},mid(f,q),q.y-96);if(!f.act)return;
  if(r==='hit'){if(A.w===0){sfx.brk();burst(mid(f,q),q.y-110,18,['#7fb6d8','#fff','#ff7a9a','#6db85a'],8)}else if(A.w===1)sfx.gong();else{sfx.fish();burst(mid(f,q),q.y-96,12,['#bfe8ff','#fff'],6);if(M.slow&&q.hp>0){q.slow=Math.max(q.slow||0,M.slow);word(q.x,q.y-150,'足が重い…','#bfe8ff',22)}}}}}
function joroX(f,o,A){if(A.t===10)sfx.snap();if(A.t!==26)return;f.ym=YAMI;f.yv=0;f.yx=f.x;f.ya=99;f.yc=0;f.yu=f.y<0;sfx.dark();burst(f.x,f.y-80,20,['#1a1026','#6a4fc0','#000'],7);word(f.x,f.y-170,'闇にまぎれる','#cdb8ff',28)}

/* ---------- 画面を暗くする ---------- */
/* この画面を見ている人。観戦と、1つの画面を2人で見るときは、いない */
const yamiView=()=>G.mode==='duo'&&!G.split||watching()?null:G.f[G.split?G.view:mine()];
const yamiK=j=>Math.min(1,(YAMI-j.ym)/10,j.ym/18);
/* 暗くなっている画面なら {v 見ている人, j ジョーロ, k 暗さ}。1つの画面を2人で見るときは、ジョーロの姿だけをかくす */
function yamiNow(){if(G.ph!=='fight')return null;const s=yamiView(),j=s?yamiBy(s):G.mode==='duo'&&!G.split?G.f.find(f=>f.ym>0):null;return j?{v:s||G.f.find(f=>f!==j),j,k:yamiK(j)}:null}
/* 暗い画面では、カメラは自分だけを追う（2人のまん中を映すと、相手の場所が分かってしまう） */
function yamiCam(fn){const Y=yamiNow();if(!Y||G.mode==='duo'&&!G.split)return fn();const o=G.cam;G.cam=lerp(o,camOK(Y.v.x-G.VW/2),jaE(Y.k));fn();G.cam=o}
/* ジョーロの側・味方・観戦の画面：うす暗いだけで、両方見える（キャラの後ろに描く） */
function yamiDim(VW,VH){if(G.ph!=='fight')return;const j=FS().find(f=>f.ym>0);if(!j||yamiNow())return;c.fillStyle=`rgba(8,3,22,${.58*yamiK(j)})`;c.fillRect(-20,-20,VW+40,VH+40)}
/* 足音の輪 */
function yamiRing(j,a){const e=(j.ya||0)/30;if(e>=1)return;c.save();c.globalAlpha=a*(1-e);c.strokeStyle='#b9a4ff';c.lineWidth=3.5*(1-e)+1;c.beginPath();c.ellipse(j.yx,-2,8+e*30,2.5+e*7,0,0,7);c.stroke();if(e<.6)txt('コツ',j.yx+18,-14-e*12,13,'#cdbcff','center',3);c.restore()}
function yamiEyes(j){const A=j.act,x=j.x+j.face*9,y=j.y-131;c.save();c.lineCap='round';sayGlow(x,y,46,'#fff0a0',.55);for(const s of[-1,1]){path('#fff6b0',0,()=>{c.ellipse(x+s*8,y,6.2,3.6,s*.2,0,7)});path('#ffffff',0,()=>c.ellipse(x+s*8,y,3,2,s*.2,0,7))}c.restore()}
function yamiDraw(VW,VH,gy){const Y=yamiNow();if(!Y)return;const{v,j,k}=Y,one=G.mode==='duo'&&!G.split;c.save();c.globalAlpha=k;c.fillStyle='#050209';c.fillRect(-20,-20,VW+40,VH+40);
 if(!calm)for(let i=0;i<5;i++){const x=((i*271+G.frame*(.5+i*.13))%(VW+320))-160,y=VH*(.2+i*.16);sayGlow(x,y,130,'#3a2468',.22*k)}
 c.translate(-G.cam,gy);const s=G.still;G.still=true;c.globalAlpha=k;path('#2a1c48',0,()=>c.ellipse(v.x,1,Math.max(6,38+v.y*.08),6,0,0,7));yamiRing(j,.85*k);
 if(yamiSee(j)){c.globalAlpha=j.yv>0&&!holding(j.act)?clamp(j.yv/8,.2,1)*k:k;draw(j);c.globalAlpha=k}else if(yamiEye(j))yamiEyes(j);
 if(!v.mob)CH[v.ch].under?.(v);draw(v);guardWind(v);if(!G.cut)CH[v.ch].over?.(v);if(yamiSee(j))CH[j.ch].over?.(j);G.still=s;c.restore()}
/* 足音は、左右と近さが分かるように鳴らす */
function stepSound(){if(!ac||!sound)return;const j=G.f.find(f=>f.ym>0),v=yamiView(),d=j&&v?j.x-v.x:0,t=ac.currentTime,g=ac.createGain(),P=ac.createStereoPanner?.(),n=clamp(1.15-Math.abs(d)/620,.28,1);if(P){P.pan.value=clamp(d/260,-1,1);g.connect(P).connect(fxOut())}else g.connect(fxOut());
 for(const[f,q,w,m]of[[210,70,0,.5],[1150,420,0,.12],[180,80,.055,.22]]){const o=ac.createOscillator(),e=ac.createGain();o.type=w||f<400?'sine':'triangle';o.frequency.setValueAtTime(f,t+w);o.frequency.exponentialRampToValueAtTime(q,t+w+.07);e.gain.setValueAtTime(m*n,t+w);e.gain.exponentialRampToValueAtTime(.001,t+w+.09);o.connect(e).connect(g);o.start(t+w);o.stop(t+w+.1)}}

/* ---------- 絵 ---------- */
/* 影の形を2回描く。1回目はふちの光（紫）、2回目は黒。ふちがあるので、暗い背景でも見える */
function shadeOf(rimCol,fn){const a=ink,b=inkw;ink=rimCol;inkw=4.4;fn(0);ink='#07050c';inkw=0;fn(1);ink=a;inkw=b}
/* 凶器の絵。にぎる所が原点、右（前）へのびる */
function weapon(w){c.save();if(w===0){c.rotate(.2);c.translate(6,-20);
  for(const[x,y,q]of[[-8,-42,'#ff7a9a'],[8,-46,'#ffd24a'],[0,-56,'#ff9a5a']]){c.strokeStyle='#3f8f4a';c.lineWidth=3;c.beginPath();c.moveTo(0,-22);c.lineTo(x,y);c.stroke();for(let i=0;i<5;i++){const a=i*1.257;path(q,1.2,()=>c.arc(x+Math.cos(a)*4.6,y+Math.sin(a)*4.6,3.9,0,7))}path('#fff4b0',0,()=>c.arc(x,y,3,0,7))}
  path('#5b9bc8',3,()=>{c.moveTo(-9,-26);c.lineTo(9,-26);c.quadraticCurveTo(6,-16,17,-4);c.quadraticCurveTo(22,14,9,24);c.lineTo(-9,24);c.quadraticCurveTo(-22,14,-17,-4);c.quadraticCurveTo(-6,-16,-9,-26)});c.strokeStyle='#eaf6ff';c.lineWidth=3;c.beginPath();c.moveTo(-15,4);c.quadraticCurveTo(0,10,16,4);c.stroke();path('#ffffff90',0,()=>c.ellipse(-8,4,3,9,.2,0,7))}
 else if(w===1){path('#6a4128',2.5,()=>c.roundRect(-8,-4,30,8,4));path('#2c2f38',3,()=>c.ellipse(42,0,23,23,0,0,7));path('#474b58',1.5,()=>c.ellipse(42,0,16.5,16.5,0,0,7));c.strokeStyle='#ffffff70';c.lineWidth=3;c.beginPath();c.arc(42,0,12,3.6,4.8);c.stroke()}
 else{path('#8fc4dc',3,()=>{c.moveTo(-10,-9);c.lineTo(6,-3);c.quadraticCurveTo(30,-18,66,-10);c.quadraticCurveTo(82,-5,84,1);c.quadraticCurveTo(80,8,64,12);c.quadraticCurveTo(30,18,6,4);c.lineTo(-10,11);c.lineTo(-4,1);c.closePath()});path('#e6f7ff',0,()=>{c.moveTo(10,5);c.quadraticCurveTo(34,14,66,9);c.quadraticCurveTo(34,8,10,5)});path('#fff',1.8,()=>c.arc(70,-3,4.6,0,7));path(INK,0,()=>c.arc(71,-3,2,0,7));c.strokeStyle='#5a94b0';c.lineWidth=2;c.beginPath();c.arc(56,0,9,-1.1,1.1);c.stroke();for(const[x,h]of[[18,9],[32,13],[46,8]])path('#dff6ff',1.4,()=>{c.moveTo(x-4,11);c.lineTo(x+4,11);c.lineTo(x,11+h);c.closePath()})}c.restore()}
/* じょうろ。持ち手が原点 */
function canOf(col,x,y,r){c.save();c.translate(x,y);c.rotate(r);path(col,3,()=>{c.moveTo(-13,6);c.lineTo(13,6);c.lineTo(15,28);c.lineTo(-15,28);c.closePath()});path(col,3,()=>{c.moveTo(12,22);c.lineTo(32,4);c.lineTo(28,-1);c.lineTo(41,-6);c.lineTo(41,7);c.lineTo(35,8);c.lineTo(14,28);c.closePath()});c.strokeStyle=ink;c.lineWidth=8+inkw;c.beginPath();c.arc(0,7,11,3.2,6.2);c.stroke();c.strokeStyle=col;c.lineWidth=4;c.stroke();c.restore()}
function joroDraw(f,P){const v=f.alt,A=f.act,bk='#0c0914',rm=v?'#4fc0b0':'#9d82f2',dk=v?'#123a38':'#2a2048',ey=v?'#ff8a7a':'#fff2a0',doll=G.f[1]?.ghost&&G.mode!=='ev';
 /* 見本の画面では、闇にまぎれている間、姿をうすくする */
 if(f.ym>0&&doll)c.globalAlpha*=.16;
 if(P.cw===undefined)P.cw=0;if(!G.still)P.cw=lerp(P.cw,clamp(-f.vx*f.face*2.4,-16,20)+Math.sin(G.frame*.07)*2,ez(.2));const w=P.cw,arm=A&&A.k==='s',free=!A&&!f.guard&&!(f.stun>0)&&!f.down&&!f.cheer;
 P.hb2=free&&f.y===0?[-25+w*.2,-58+P.d+Math.abs(Math.sin(f.walk*2.2))*2]:P.hb;const pour=f.cheer?.75:0,cn=[P.hb2[0],P.hb2[1]];
 const body=n=>{canOf(bk,cn[0],cn[1],pour+(free?w*.01:0));
  human(f,P,{sk:bk,sd:bk,sy:-107,hy:-56,w:21,ww:14,arm:29,leg:29,aw:12,lw:12,hr:8,hh:25,top:bk,td:bk,pt:bk,pd:bk,shoe:bk,glove:bk,fl:27,
   chest(L,sy,hy){
    /* 長いコート：すそが動きに遅れてなびく */
    path(bk,3,()=>{c.moveTo(-15,hy-10);c.lineTo(16,hy-10);c.quadraticCurveTo(22,hy+14,19-w*.25,hy+33);c.lineTo(6-w*.5,hy+27);c.lineTo(-4-w*.8,hy+36);c.lineTo(-13-w,hy+28);c.lineTo(-25-w*1.2,hy+34);c.quadraticCurveTo(-21-w*.4,hy+10,-15,hy-10)});
    if(n){c.strokeStyle=dk;c.lineWidth=2.4;c.beginPath();c.moveTo(L+6,sy);c.lineTo(6,hy-2);c.lineTo(8-w*.3,hy+24);c.moveTo(-14,hy-3);c.lineTo(16,hy-3);c.stroke()}
    /* 立てたえり */
    path(bk,3,()=>{c.moveTo(L-17,sy+2);c.lineTo(L-19,sy-19);c.lineTo(L-4,sy-6);c.lineTo(L+8,sy-5);c.lineTo(L+22,sy-18);c.lineTo(L+19,sy+3);c.closePath()})},
   head(x,h){path(bk,3,()=>c.roundRect(x-16,h-18,34,40,14));
    /* 帽子 */
    path(bk,3,()=>{c.moveTo(x-34,h-9);c.quadraticCurveTo(x-6,h-19,x+37,h-10);c.quadraticCurveTo(x+40,h-5,x+34,h-4);c.quadraticCurveTo(x,h-10,x-31,h-3);c.quadraticCurveTo(x-37,h-4,x-34,h-9)});
    path(bk,3,()=>{c.moveTo(x-19,h-13);c.quadraticCurveTo(x-20,h-37,x-9,h-39);c.quadraticCurveTo(x+1,h-34,x+10,h-39);c.quadraticCurveTo(x+22,h-36,x+22,h-13);c.quadraticCurveTo(x,h-18,x-19,h-13)});
    if(n){c.strokeStyle=v?'#2f8f85':'#5a42a8';c.lineWidth=4;c.beginPath();c.moveTo(x-18,h-17);c.quadraticCurveTo(x,h-22,x+21,h-17);c.stroke();
     /* 光る目だけが見える */
     if(f.stun>0||f.down){c.strokeStyle=ey;c.lineWidth=2.6;for(const e of[x-1,x+14]){c.beginPath();c.moveTo(e-4,h-2);c.lineTo(e+4,h+5);c.moveTo(e+4,h-2);c.lineTo(e-4,h+5);c.stroke()}}
     else{const b=G.frame%170>164?.15:1,hot=A&&A.k!=='x'||f.guard?1.15:1;sayGlow(x+7,h+1,25,ey,.34);for(const s of[-1,1])path(ey,0,()=>{const e=x+7+s*8;c.moveTo(e-s*6*hot,h+1.4);c.quadraticCurveTo(e,h-3.6*b,e+s*6.4*hot,h-3*b);c.quadraticCurveTo(e+s*2,h+5.4*b,e-s*6*hot,h+1.4)})}}}})};
 shadeOf(f.poison>0?'#c78aff':rm,body);
 if(arm&&A.w!==undefined){const M=JOWP[A.w|0],k=A.t<M.on-3?-1.9:A.t<M.off+4?[.5,.1,.06][A.w|0]:.8,H=P.hf;P.wr=G.still?k:lerp(P.wr??k,k,ez(.55));c.save();c.translate(H[0],H[1]);c.rotate(P.wr);weapon(A.w|0);c.restore();shadeOf(rm,()=>ball(H[0],H[1],8,bk))}else P.wr=undefined;
 if(f.cheer){c.fillStyle='#8fd4ff';for(let i=0;i<7;i++){const e=(G.frame*.03+i/7)%1;c.globalAlpha=1-e*.5;c.beginPath();c.arc(cn[0]+31+i%3*4+e*9,cn[1]+24+e*e*44,2.3,0,7);c.fill()}c.globalAlpha=1;const g=clamp((G.frame%150)/90,0,1);c.save();c.translate(cn[0]+42,-1);c.scale(g,g);c.strokeStyle=INK;c.lineWidth=5.5;c.beginPath();c.moveTo(0,0);c.lineTo(0,-24);c.stroke();c.strokeStyle='#4f9a4a';c.lineWidth=3;c.stroke();path('#6db85a',1.8,()=>c.ellipse(7,-10,7,3.4,-.5,0,7));for(let i=0;i<5;i++){const a=i*1.257+G.frame*.01;path('#b79aff',1.6,()=>c.arc(Math.cos(a)*6,-28+Math.sin(a)*6,5,0,7))}path('#ffe08a',1.4,()=>c.arc(0,-28,4,0,7));c.restore()}
 if(f.ym>0&&doll){c.globalAlpha/=.16;c.save();c.translate(P.l+10,-131+P.d);for(const s of[-1,1])path(ey,0,()=>c.ellipse(s*8,0,6,3.4,s*.2,0,7));c.restore()}}
/* 頭の上の小さな印：次に出る凶器 */
function joroOver(f){if(f.ym>0&&FS().some(j=>j===f)&&!f.down)yamiRing(f,.5);if(f.wp===undefined||f.down||f.cheer||gripOf(f)||G.ph!=='fight'||G.scr!=='fight')return;const x=f.x-f.face*2,y=f.y-CH[f.ch].tall-32,r=f.cd>0?.55:1;c.save();c.globalAlpha=r;path('#120c20d8',2.5,()=>c.roundRect(x-17,y-16,34,32,9));path('#120c20d8',0,()=>{c.moveTo(x-5,y+15);c.lineTo(x+5,y+15);c.lineTo(x,y+22);c.closePath()});c.translate(x,y);const z=[.36,.5,.33][f.wp];c.scale(z,z);c.translate(...[[-3,29],[-29,0],[-37,-2]][f.wp]);weapon(f.wp);c.restore()}
function joroPose(A,p){const t=A.t;if(A.k==='s'){const M=JOWP[A.w|0];if(t<M.on-3){p.hf=[4,-126];p.hb=[-22,-72];p.l=-9;p.ff=[18,0]}else if(t<M.off+4){p.hf=[A.w===0?50:46,A.w===0?-84:-92];p.hb=[-26,-66];p.l=15;p.ff=[27,0];p.fb=[-24,0]}else{p.hf=[34,-70];p.l=4}return}
 if(t<12){p.hf=[28,-124];p.hb=[-22,-60];p.l=-3}else if(t<26){const k=(t-12)/14;p.hf=[lerp(28,-18,k),-104];p.hb=[lerp(-22,24,k),-96];p.d=4*k}else{const k=clamp((t-26)/8,0,1);p.hf=[lerp(-18,50,k),lerp(-104,-112,k)];p.hb=[lerp(24,-46,k),lerp(-96,-108,k)];p.d=2;p.l=-4}}
/* 勝ったとき：じょうろで水をやると、花が咲く */
function joroWin(p){p.hb=[24,-74+Math.sin(G.frame*.08)*2];p.hf=[-14,-62];p.l=5;p.ff=[18,0];p.fb=[-15,0];p.d=1;return p}
CH.push({id:'joro',name:'ジョーロ',bgm:null,col:'#4b3a8c',dark:'#150e2c',speed:4.2,tall:174,bust:[5,-126,1.42],cut:306,hat:[4,-163,1.12],tough:.86,
 p:{dur:14,on:4,off:7,reach:60,dmg:5,stun:15,kb:4,w:'スッ'},
 k:{dur:22,on:6,off:10,reach:70,dmg:8,stun:21,kb:7,w:'ヒュッ'},
 s:{name:'凶器はどれだ',note:'花びん・フライパン・凍った魚のどれかで殴る。次の物は頭の上に見える。フライパンは弾を打ち返す',dur:43,cd:42,far:0,max:104,run:joroS},
 x:{name:'闇にまぎれる',note:'5秒間、相手の画面が真っ暗に。手がかりは足音と、光る目だけ',dur:48,dodge:'n',ok:()=>true,run:joroX},
 /* コンピューターが動かすとき：次の凶器がとどく所なら、使いにいく */
 plan(f,o,d,L){if(f.cd>0||o.y<-40||f.wp===undefined||d>JOWP[f.wp].reach-2||Math.random()>L.atk*.6)return false;tap(f,'s');return true},
 bat:A=>!!A&&A.k==='s'&&A.w===1&&A.t>=3&&A.t<=22,
 pose:joroPose,win:joroWin,draw:joroDraw,over:joroOver});
const JORO=CH.length-1;
