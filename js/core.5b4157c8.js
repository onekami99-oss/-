/* ---------- 状態 ---------- */
const G={ph:'title',mode:'cpu',turn:0,pick:[0,1],show:[0,1],t:0,time:60,round:1,lv:1,f:[],shots:[],fx:[],words:[],shake:0,stop:0,cut:null,quake:null,paused:false,mm:false,kb:false,cam:0,edge:0,map:0,safe:0,sl:0,sr:0,VW:640,VH:360,frame:0,msg:''};
const idle=()=>G.ph==='title'||G.ph==='sel';
function fighter(ch,x,face){return{ch,x,y:0,vx:0,vy:0,face,hp:100,show:100,ga:0,stun:0,act:null,guard:false,poison:0,cd:0,win:0,held:{},buf:{},ai:{t:20},walk:0,down:false,cheer:false,slow:0,blind:0,miss:null,nun:0,ps:null,hits:0,hitT:0,gg:100,dg:100,gw:0,brk:false,dash:0,dd:1,seal:0,pow:0,hawk:0,stand:0,ac:0}}
/* 足の速さにかかる倍率。seal はスピード封印（ダッシュもできない）、slow は鈍足 */
/* head：髪の毛を除いた頭のてっぺんの高さ。これより上に当たった攻撃は素通りする（書いていないキャラは今まで通り）。y＝当たる点、R＝その大きさ */
const overHead=(o,y,R)=>CH[o.ch].head&&y+R<o.y-CH[o.ch].head;
const drag=f=>(f.seal>0?.4:f.slow>0?.5:1)*(f.pow>0?CH[f.ch].buff.spd:1);
function setup(a,b){
 const w=G.f.map(f=>f.win),ga=G.f.map(f=>f.ga),h=G.f.map(f=>f.held);
 G.f=[fighter(a,W/2-105,1),fighter(b,W/2+105,-1)];G.f[1].alt=a===b;G.f.forEach((f,i)=>{f.ac=watching()?net.who[i][3]:i===mine()?bag.ac:net?net.opAc||0:0});
 if(G.round>1)G.f.forEach((f,i)=>{f.win=w[i];f.ga=ga[i];f.held=h[i]});
 G.shots=[];G.fx=[];G.words=[];G.quake=null;G.cut=null;G.time=60;G.t=0;G.shake=0;G.stop=0;G.gn=rnd(380,560);
}

/* ---------- 音 ---------- */
let ac=null,sound=true;
function audio(){try{ac=ac||new (window.AudioContext||window.webkitAudioContext)();if(ac.state!=='running')ac.resume().then(()=>music(),()=>{})}catch(e){ac=null}}
/* 効果音の音量。0〜10。初期値5では1.54のキャラ曲と同じ増幅率（25/9倍）。6からは従来の最大値まで均等に上げる */
/* 保存した音量を読む。前の目盛り（2が今の5）で保存してあれば直す */
const rescale=v=>Math.min(10,Math.round(v*2.5)),level=(k,old,initial=5)=>{try{const g=n=>{const v=localStorage[n];return v&&+v>=0&&+v<=10?Math.round(+v):null},v=g(k);if(v!==null)return v;const o=g(old);if(o!==null){localStorage[k]=rescale(o);return rescale(o)}}catch(e){}return initial};
let fxv=level('eggfxv2','eggfxv'),fx=null;
const fxl=()=>{const mid=(5/6)**2;return .455*(fxv<=5?(fxv/6)**2:mid+(1-mid)*(fxv-5)/5)};
function fxOut(){if(!fx){fx=ac.createGain();fx.gain.value=fxl();fx.connect(ac.destination)}return fx}
function tone(f0,f1,d,type='square',v=.12,w=0){if(!ac||!sound)return;const t=ac.currentTime+w,o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(Math.max(20,f1),t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g).connect(fxOut());o.start(t);o.stop(t+d)}
let hiss=null;
function hissBuf(){if(!hiss||hiss.sampleRate!==ac.sampleRate){const n=ac.sampleRate*2|0;hiss=ac.createBuffer(1,n,ac.sampleRate);const a=hiss.getChannelData(0);for(let i=0;i<n;i++)a[i]=Math.random()*2-1}return hiss}
function noise(d,fq,v=.25,w=0){if(!ac||!sound)return;const t=ac.currentTime+w,s=ac.createBufferSource(),l=ac.createBiquadFilter(),g=ac.createGain();s.buffer=hissBuf();s.loop=true;l.type='lowpass';l.frequency.value=fq;g.gain.setValueAtTime(v,t);g.gain.linearRampToValueAtTime(0,t+d);s.connect(l).connect(g).connect(fxOut());s.start(t,Math.random()*1.9);s.stop(t+d)}
const sfx={hit(){noise(.12,1800,.4);tone(180,60,.12)},guard(){tone(700,500,.06,'triangle',.15)},swing(){noise(.08,900,.12)},splat(){noise(.22,600,.45);tone(300,70,.2,'sine',.2)},sup(){[330,440,660,880].forEach((f,i)=>tone(f,f*1.02,.16,'sawtooth',.09,i*.07))},quake(){noise(.45,170,.9);tone(70,30,.4,'sawtooth',.2)},shot(){noise(.09,3200,.4);tone(520,90,.09,'square',.12)},beam(){tone(240,520,.2,'sawtooth',.1);noise(.18,900,.2)},bell(){tone(880,870,.5,'triangle',.2)},ko(){tone(500,50,.9,'sawtooth',.16);noise(.5,500,.4)},jump(){tone(220,440,.1,'sine',.1)}};
sfx.warp=()=>{tone(300,1500,.12,'sine',.16);tone(1400,260,.16,'sine',.12,.13)};sfx.flash=()=>{tone(900,2400,.5,'sine',.14);noise(.4,6000,.16)};sfx.storm=()=>{noise(.34,520,.55);tone(110,55,.3,'sawtooth',.12)};
sfx.cur=()=>tone(660,880,.06,'square',.07);sfx.ok=()=>{tone(520,530,.07,'square',.09);tone(1040,1050,.16,'square',.09,.07)};

/* ---------- 対戦の処理 ---------- */
let net=null;const watching=()=>!!(net&&net.watch),mine=()=>T2&&G.mode==='t2'?T2.me:net&&!net.host&&!net.watch?1:0;
function log(...e){if(T2&&T2.host&&G.mode==='t2'){T2.log.push([++T2.seq,...e]);if(T2.log.length>22)T2.log.shift();return}if(net&&net.host){net.log.push([++net.seq,...e]);if(net.log.length>18)net.log.shift()}}
sfx.roar=()=>{noise(.4,700,.6);tone(190,90,.4,'sawtooth',.2)};sfx.hawk=()=>{tone(1900,1100,.22,'sine',.12);tone(1700,1000,.2,'sine',.09,.12)};sfx.snipe=()=>{noise(.3,900,.5)};
sfx.meow=()=>{tone(620,1080,.13,'triangle',.18);tone(1060,560,.22,'triangle',.16,.12)};sfx.zap=()=>{noise(.22,5200,.25);tone(1500,240,.24,'sawtooth',.1)};sfx.thun=()=>{noise(.5,1400,.7);tone(120,40,.45,'sawtooth',.2)};sfx.wave=()=>{tone(90,420,.5,'sawtooth',.16);noise(.5,900,.35)};
sfx.dash=()=>{noise(.13,1500,.22);tone(260,620,.1,'triangle',.08)};sfx.grab=()=>{noise(.1,900,.4);tone(140,90,.12,'square',.14)};sfx.glow=()=>{tone(420,1250,.26,'triangle',.13)};sfx.mochi=()=>{noise(.09,700,.55);tone(150,52,.16,'sine',.4);tone(760,300,.07,'triangle',.12,.02)};sfx.oi=()=>{tone(150,92,.16,'sawtooth',.2);tone(118,80,.2,'square',.09,.1)};sfx.snap=()=>{noise(.03,6000,.5);tone(1900,900,.04,'triangle',.2)};sfx.engine=()=>{tone(58,96,.5,'sawtooth',.2);noise(.5,320,.4)};sfx.brake=()=>{tone(1500,1150,.3,'sawtooth',.05);noise(.32,3400,.16)};sfx.door=()=>{noise(.07,500,.6);tone(95,48,.12,'sine',.4)};sfx.wink=()=>{for(let i=0;i<2;i++){tone(1250,1240,.02,'square',.07,i*.24);tone(930,920,.02,'square',.06,i*.24+.12)}};
sfx.step=()=>stepSound();sfx.dark=()=>{tone(300,42,.7,'sine',.3);noise(.7,240,.5);tone(1300,180,.5,'triangle',.05)};sfx.swish=()=>noise(.09,2600,.16);sfx.gong=()=>{tone(620,600,.4,'triangle',.2);tone(1485,1450,.26,'sine',.1);noise(.05,3000,.4)};sfx.fish=()=>{noise(.07,3600,.45);tone(1700,520,.09,'triangle',.14)};sfx.brk=()=>{noise(.3,2600,.4);tone(900,120,.32,'sawtooth',.14)};
for(const k in sfx){if(k==='cur'||k==='ok')continue;const o=sfx[k];sfx[k]=()=>{log('s',k);o()}}
function word(x,y,s,col='#fffaf0',size=26){log('w',x|0,y|0,s,col,size);G.words.push({x,y,s,col,size,t:0,r:rnd(-.18,.18)})}
function burst(x,y,n,cols,sp=5){log('b',x|0,y|0,n,cols.join(),sp);spray(x,y,n,cols,sp)}
function spray(x,y,n,cols,sp){for(let i=0;i<n;i++){const a=rnd(0,6.28),v=rnd(1,sp);G.fx.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-2,r:rnd(2,6),col:cols[i%cols.length],t:0,life:rnd(18,38),g:.25})}}
const shoot=(f,k,dx,y,v,vy)=>{G.shots.push({k,o:f,x:f.x+f.face*dx,y:f.y+y,vx:f.face*v,vy,r:0});airDive(f)};
const inSup=f=>!!f.act&&f.act.k==='x';
const EVB={sei:[1.1,.92],mac:[1.16,.88],yokan:[1.22,.81],one:[1.14,.89],peak:[1.1,.92],hanabi:[1.13,.9],mingo:[1.07,.94],rodo:[1.14,.89],nekosuki:[1.03,.97],gojo:[1.18,.87],pq:[1.11,.91],eiha:[1.1,.92],tochigi:[1.12,.9],haruchi:[1.02,.98],yamis:[1.13,.89],yamig:[1.03,.97]},evb=(f,i)=>G.mode==='ev'&&f!==G.f[0]?1:EVB[CH[f.ch]?.id]?.[i]??1;
function hurt(a,d,o,x,y){const h=d.hp,r=hurt1(a,d,o,x,y);stHit(a,d,o,h,r);if(r==='hit'){if(a.ym>0)a.yv=30;if(d.ym>0)d.yv=30}return r}
function hurt1(a,d,o,x,y){
 {const g=!o.hd&&gripOf(d);if(g)return CH[g.ch].soft&&g.act.k==='s'&&!o.env&&G.mode==='t2'?gripHit(a,d,o,g,x,y):'none'} /* つかまれている間は、ほかの攻撃が当たらない */
 if(d.ghost||a.ghost&&!a.flee||a.flee&&E.side(d)===1||d.safe>0&&!o.env)return'none';
 if(G.mode==='ev'){if(d.iv>0&&!o.sup&&d===G.f[0])return'none';if(d.shd>0){d.shd-=o.dmg;o={...o,dmg:o.dmg*.2,stun:Math.min(o.stun,10)};if(d.shd<=0){word(d.x,d.y-150,'盾をこわした！','#fff36b',30);sfx.brk();burst(d.x,d.y-70,20,['#fff','#ffd98a'],8);d.stun=40}else word(x,y-24,'盾','#ffe9a0',20)}if(d.mob){const r=mobGuard(a,d,o);if(r<.3){d.hp=Math.max(0,d.hp-o.dmg*r);sfx.guard();burst(x,y,6,['#fff','#c6cede'],4);word(x,y-20,'カンッ','#dfe6ff',20);G.stop=3;if(!d.hp)ko(a,d);return'guard'}if(r!==1)o={...o,dmg:o.dmg*r}}if(!o.spl&&!o.env)setTimeout0(()=>evSplash(a,d,o))}
 /* 強化中（pow）の倍率と、黒マスクの反射。env はマップの仕掛けで、だれの攻撃でもない */
 {const A=(!o.env&&a.pow>0?CH[a.ch].buff.atk:1)*(a.am||1)*(o.env?1:evb(a,0))*(G.mode==='t2'&&o.sup?.8:1),D=evb(d,1)*(d.pow>0?CH[d.ch].buff.def:1)*(d.dm||1)*(CH[d.ch]?.tough||1);if(A!==1||D!==1)o={...o,dmg:o.dmg*A*D}}
 if(!o.sup&&!o.env&&!o.ref&&d.hp>0&&G.ph==='fight'&&CH[d.ch].mirror?.(d.act)&&!a.mob){word(d.x,d.y-150,'反射！','#dfe6ff',30);sfx.brk();hurt(d,a,{dmg:o.dmg*.9,stun:22,kb:8,ref:1,w:'ハネ返し'},a.x,a.y-84);return'guard'}
 if(d.hp<=0||G.ph!=='fight'||CH[d.ch].inv?.(d.act))return'none';
 if(!o.sup&&!o.env&&!o.ref&&foresight(d)){readAttack(d,a);return'guard'}
 /* スタンド中：本体は無敵。攻撃はスタンドが受け、ダメージだけが本体に返る（ひるまない）。マップの仕掛けは効かない */
 if(d.stand>0){if(o.env)return'none';d.hp=Math.max(0,d.hp-o.dmg);if(!o.sup&&!o.nog)a.ga=clamp(a.ga+o.dmg,0,100);G.stop=3;sfx.guard();burst(standX(d),y,6,['#8ff0e6','#fff'],4);word(standX(d),y-24,'反映','#8ff0e6',22);if(d.hp<=0)ko(a,d);return'guard'}
 const dir=Math.sign(d.x-a.x)||a.face,blocked=d.guard&&!o.ng&&(d.face!==dir||o.env);if(o.ng&&d.guard){d.guard=false;word(d.x,d.y-165,'ガード不能！','#ff9a7a',26)}
 if(o.sup&&o.gk===undefined){if(a.miss)return'miss';if(blocked&&a.miss===null){a.miss=Math.random()<MISS;word(d.x,d.y-135,a.miss?'ミス！':'ガード貫通！',a.miss?'#bfe8f0':'#ff9a7a',26);if(a.miss){stGuard(d);sfx.guard();return'miss'}}}
 else if(blocked){d.hp=Math.max(1,d.hp-o.dmg*(o.gk??.15));d.vx=dir*o.kb*.8;d.ga=clamp(d.ga+o.dmg*.33,0,100);G.stop=3;sfx.guard();stGuard(d);burst(x,y,5,['#fff','#bfe8f0'],4);d.gw=45;d.gg-=(o.gd??9)+o.dmg*1.5;
  if(d.gg<=0){d.gg=0;d.brk=true;d.gw=70;d.guard=false;d.dash=0;d.stun=BREAK;d.act=null;G.stop=9;if(!calm)G.shake=Math.max(G.shake,8);burst(d.x,d.y-80,16,['#bfe8f0','#fff','#4aa8d8'],7);word(d.x,d.y-140,'ガードブレイク！','#8fe0ff',32);sfx.brk()}
  else word(x,y-20,'ガード','#bfe8f0',18);
  return'guard'}
 if(G.mode==='t2'&&!o.spl&&!o.env&&!o.ref){const o1=o;setTimeout0(()=>t2Splash(a,d,o1))}
 const cbo=!o.env&&!o.spl&&!o.ref&&!o.hd;if(cbo)o=comboHit(a,d,o);if(!o.env){a.hits=cbo?d.cb.h:d.stun>0?a.hits+1:1;a.hitT=70}
 d.hp=Math.max(o.nk?Math.min(1,d.hp):0,d.hp-o.dmg);if(G.mode==='ev'&&!E.side(d))d.iv=o.nog?6:20;const bs=G.mode==='ev'&&d!==G.f[0]&&!d.mob&&!d.ally;if(!d.hard&&!(d.ua>0)&&!((o.sup||o.nog||CH[d.ch].armor)&&inSup(d))&&!gripArm(d)){d.stun=d.boss?Math.min(o.stun,26):o.stun;if(bs)d.sk=(d.sk||0)+Math.min(26,o.stun);d.act=null;d.dash=0;d.vx=dir*o.kb;if(o.up)d.vy=-o.up}
 if(!o.sup&&!o.env&&!o.nog)a.ga=clamp(a.ga+o.dmg*1,0,100);d.ga=clamp(d.ga+o.dmg*.72,0,100);
 G.stop=o.dmg>7?7:4;if(!calm)G.shake=Math.max(G.shake,o.dmg*.7);
 burst(x,y,10,['#fff','#ffc62b','#ff6a3a']);if(o.w)word(x,y-26,o.w,'#fff36b',o.dmg>7?32:25);sfx.hit();if(cbo)comboAfter(a,d,o);if(G.mode==='ev'&&d.cl&&a===G.f[0])E.tru++;
 if(d.hp<=0)ko(a,d,o.env);
 return'hit';
}
/* 当たった1発の処理が終わってから、近くの敵にも当てる（イベントだけ） */
let late0=[];const setTimeout0=f=>late0.push(f),flush0=()=>{for(let n=0;late0.length&&n<40;n++)late0.shift()()};
function ko(a,d,env){if(G.mode==='ev')return evKo(a,d);if(G.mode==='t2')return t2Ko(a,d,env);d.down=true;d.vy=-7;d.stun=999;a.win++;G.ph='ko';G.t=0;G.cut=null;G.quake=null;sfx.ko();G.msg='K.O.'}
const COMBO=false;
/* ---------- コンボ ----------
   2.28 で止めた。戻すときは build2.py の COMBO_ON を True にする。
   止めている間も、動けない相手への4手目からの対策（画面端のキック連打）だけは対戦で効かせる。
   攻撃が当たったら（空振り・ガードはだめ）、終わりを待たずに次の技へつなげる。パンチ→パンチ→キック→技→必殺。
   つないだときだけ on になり、威力が下がっていく・合計に上限がある・長く続くと吹き飛んで終わる。つながない攻撃の威力は前と同じ。
   d.cb：受けている側に付く記録 {by 攻撃した人, n 何手目, sum 合計, on つないだ, key いまの手, f 最後に当たったとき} */
/* 空中の相手（または空中から）に2手当てると、そこで終わる。ah がその数。ボスには3発ほどで受け身を取られる（イベントが楽になりすぎないように） */
const CSC=[1,.7,.5,.4,.3,.25],CST=[1,1,1,.9,.75,.6],COMAX=28,CON=6,CSAFE=42;
/* 受けている側が動けるようになったら、update の中で d.cb を消す（mob と必殺中は時間で切る） */
const cbLive=(C,a,d)=>!!C&&C.by===a&&(d.stun>0||d.ice>0||!d.mob&&!inSup(d)||G.frame-C.f<24);
function comboHit(a,d,o){let C=d.cb;if(!cbLive(C,a,d))C=d.cb={by:a,n:0,sum:0,on:0,ah:0,key:null,f:0};
 const key=o.sup?'x':o.nog?C.key||'n':a.act||'b';if(C.key!==key){C.n++;C.key=key;if(COMBO&&!o.sup&&!o.nog&&(d.y<-2||a.y<-2)&&++C.ah>=2)C.on=1}C.f=G.frame;C.h=(C.h||0)+1;
 if(COMBO?(C.n>=3||C.h>=3)&&!o.sup&&!o.nog||C.n>=2&&o.sup:G.mode!=='ev'&&C.n>=4&&!o.sup&&!o.nog)C.on=1; /* ボタンをつながなくても、動けないまま3手目・3発目に入ったらコンボと同じ計算にする（画面端のキック連打の対策） */
 if(C.on){const i=Math.min(C.n,CON)-1,B=!!d.boss,M=B?14:COMAX,k=a.act&&!o.sup&&!o.nog?a.act.k:'';
  const dmg=Math.min(o.dmg*Math.max(o.sup?.4:0,CSC[i]),d.mob||B&&o.sup?999:Math.max(.2,M-C.sum));o={...o,dmg,stun:o.stun*CST[i]};
  if(k==='p')o.kb*=.6;else if(k==='k'){o.kb*=.5;o.up=Math.max(o.up||0,6.5);o.stun+=8}
  if(!o.sup&&!d.mob&&(!COMBO||C.n>=(B?4:CON)||C.ah>=2||C.sum+dmg>=M-.3)){o.stun=26;o.kb=13;o.up=9;C.end=1}}
 C.sum+=o.dmg;return o}
/* キャラごとのつなぎ。sw/xw その技・必殺が当たるまで相手がひるんでいる長さ、sk 技が当たったあと出せるもの、us/ux 相手に当てない技・必殺（構え、移動、強化）の、次へつなげられるコマ */
const CMB={castella:{sk:'k'},soto:{us:13},kuro:{us:6,ux:31},taka:{ux:21},naru:{sw:46,ux:35},yatsu:{sk:'k',ux:23},ojou:{xw:48},sei:{sk:'p'},mac:{sk:'k'},yokan:{us:15,ux:24},one:{sk:'k',xw:54},peak:{sk:'k'},hanabi:{sk:'k',xw:50},mingo:{sk:'k'},rodo:{us:15,xw:50},nekosuki:{sk:'p'},gojo:{us:5,ux:23},pq:{sk:'k'},eiha:{sk:'k'},tochigi:{sk:'k',xw:48},haruchi:{sk:'k'},yamis:{sk:'p'},yamig:{sk:'k'}};
/* 当たったあと。r は当てた技に付ける印（ここから次の技へつなげられる） */
function comboAfter(a,d,o){const C=d.cb;if(!C)return;if(a.act&&!o.nog){a.act.cbOk=1;a.act.cbV=d}a.cbd=C.sum;
 if(C.end){d.cb=null;if(d.hp>0){d.safe=d.boss?75:CSAFE;word(d.x,d.y-150,'受け身！','#bfe8f0',24)}}}
/* CPUは強さに合わせて2〜3発まで。イベントの敵と味方は使わない */
function comboCpu(f,A){if(A.cbD)return;A.cbD=1;const v=f.ai.lv??0,q=A.cbN||0;if(v<1||q>=(v>=2?2:1)||Math.random()>.16+v*.1)return;A.cbG=A.k==='p'?'k':'s';f.buf[A.cbG]=9}
const COR={p:['x','s','k','p'],k:['x','s'],s:['x'],x:[]};
function combo(f){if(!COMBO)return false;const A=f.act,T=CMB[CH[f.ch].id]||{},u=A.cbU&&A.t>=(A.k==='s'?T.us:A.k==='x'?T.ux:999)&&!(A.k==='x'&&f.y<0);if(!A.cbOk&&!u||!COR[A.k]||f.stand>0&&!u||f.down||G.mode==='ev'&&f!==G.f[0])return false;
 /* 空中で出した攻撃からは、1回だけつなげられる */
 if(f.y<0&&(A.cbN||0)>=1&&!u)return false;
 const v=A.cbOk?A.cbV:A.cbU;if(!v||v.down||v.hp<=0||!cbLive(v.cb,f,v))return false;
 if(f.ai.cpu&&(A.k==='p'||A.k==='k'))comboCpu(f,A);
 for(const k of u?['x','k','p']:A.k==='s'&&T.sk?['x',T.sk]:COR[A.k]){if(!f.buf[k]||k===A.k&&k!=='p'||k==='p'&&A.cbP||f.ai.cpu&&k!==A.cbG)continue;f.act=null;if(!start(f,k)){f.act=A;continue}
  delete f.buf[k];f.dash=0;const N=f.act;N.cbP=k==='p'?1:0;N.cbN=(A.cbN||0)+1;v.cb.on=1;f.face=v.x>=f.x?1:-1;
  const ut=k==='s'?T.us:k==='x'?T.ux:0,w=ut?(ut+9)*1.25:k==='x'?T.xw||38:k==='s'?T.sw||0:0;if(ut)N.cbU=v;
  if(w&&v.stun>0)v.stun=Math.max(v.stun,v.boss&&!ut?26:w);
  if(k==='p'||k==='k'){f.vx=f.face*clamp((Math.abs(v.x-f.x)-54)*.32,0,A.k==='s'||u?22:12);burst(f.x+f.face*20,f.y-70,5,['#fff36b','#fff'],4)}
  return true}
 return false}
/* 空中の技と必殺：noAir 出せない人（コンピューター）、airTurn 空中では自動で向きが変わらないので相手のほうを向く、airDive まっすぐ飛ぶ弾を相手の高さへ向けて斜め下に飛ばす */
const noAir=f=>!!f.ai.cpu||G.mode==='ev'&&f!==G.f[0],airTurn=f=>{if(!(f.y<0))return;const y=yamiFace(f);if(y){f.face=y;return}const q=G.mode==='t2'?t2Aim(f):nearTo(rivals(f),f.x);if(q&&q.x!==f.x)f.face=q.x>f.x?1:-1},AIRSH=new Set(['bul','snow','beacon','snp','chalk']),airDive=f=>{const s=G.shots.at(-1);if(f.y>-12||!AIRSH.has(s.k)||yamiFace(f))return;const q=G.mode==='t2'?t2Aim(f):nearTo(rivals(f),f.x),v=Math.abs(s.vx),dx=q?(q.x-s.x)*Math.sign(s.vx):0;if(dx<=0)return;const vy=clamp((Math.min(0,q.y)-f.y)*v/Math.max(90,dx),0,v*.9);if(vy>s.vy){s.vy=vy;s.dv=1}};
function start(f,k){
 const m=f.stand>0&&SPUNCH[k]||CH[f.ch][k];
 if(m.gnd&&f.y<0)return false;if(k==='x'){if(f.ga<100||f.y<0&&noAir(f))return false;airTurn(f);f.ga=0;f.vx=0;f.miss=null;f.sx=1;G.cut={f,t:0};sfx.sup()}
 else if(k==='s'){if(f.cd>0||f.y<0&&!m.air&&noAir(f))return false;{const o=G.mode==='t2'?t2Aim(f):G.f[0]===f?G.f[1]:G.f[0];if(m.seal&&inSup(o)&&o.act.t<=30){delete f.buf.s;word(f.x,f.y-150,'封じられた！','#ffb09a',24);sfx.guard();return false}}f.cd=m.cd;if(!m.air)airTurn(f);sfx.swing()}else sfx.swing();
 if(k==='p'||k==='k')f.last=k;f.act={k,t:0,dur:m.dur,hit:0};return true;
}
function act(f,o){
 const A=f.act,m=f.stand>0&&SPUNCH[A.k]||CH[f.ch][A.k];A.t++;
 if(m.run)m.run(f,o,A);
 else if(!A.hit&&A.t>=m.on&&A.t<=m.off&&near(f,o,m.reach)&&!overHead(o,f.y-(A.k==='p'?90:66),9)){A.hit=1;hurt(f,o,m,mid(f,o),o.y-(A.k==='p'?88:66))}
 if(A.t>=A.dur)f.act=null;
}
/* スタンドが出ているあいだは、スタンドが的になる */
const aim=o=>o.stand>0?standX(o):o.x,near=(f,o,r)=>{const d=(aim(o)-f.x)*f.face;return d>(o.stand>0?-70:-12)&&d<r+18&&Math.abs(o.y-f.y)<72},mid=(f,o)=>aim(o)-f.face*18;
function splat(x,y){burst(x,y,16,['#9db52f','#6d8a1e','#f3ecd2','#c9c24a'],6);sfx.splat()}
function update(f,o){
 if(isJo(f))yamiTick(f);if(f.gs>0)f.gs--;
 for(const k in f.buf)if(--f.buf[k]<=0)delete f.buf[k];
 const fast=(f.timeWarp>0?Math.floor(G.t/2):G.t)%QUICK===0;if(f.cd>0)f.cd-=fast?2:1;if(f.hitT>0)f.hitT--;if(f.safe>0)f.safe--;if(f.slow>0)f.slow--;if(f.blind>0)f.blind--;if(f.seal>0)f.seal--;if(f.pow>0)f.pow--;if(f.stand>0){f.stand--;if(G.ph!=='fight')f.stand=0}if(f.hawk>0&&G.ph==='fight'){f.hawk--;if(f.hawk%75===40&&!o.down){const d=o.x>f.x?1:-1;G.shots.push({k:'hwk',o:f,x:o.x-d*170,y:-330,vx:d*170/32,vy:8.4,r:0});sfx.hawk()}}
 if(f.poison>0&&G.ph==='fight'){stPoison(f);f.poison--;f.hp=Math.max(1,f.hp-.045);if(f.poison%16===0)bubble(f)}
 if(f.tm&&--f.tm.t<=0)f.tm=null;
 f.guard=false;const h=f.held,free=G.ph==='fight';if(holding(f.act)&&(f.stun>0||f.ice>0||f.down||!free))gripDrop(f);if(gripOf(f)){f.vx=0;f.dash=0;f.show=lerp(f.show,f.hp,.07);return}if(f.mk){if(--f.mk.t<=0||f.down)f.mk=null;else if(f.mk.t<56&&f.buf.s&&free&&!f.stun&&!(f.ice>0)&&(!f.act||f.act.k!=='x')){delete f.buf.s;f.act=null;burst(f.x,f.y-70,10,['#fff','#c9a5ff'],5);f.x=clamp(f.mk.x,42,W-42);f.y=0;f.vy=0;f.mk=null;sfx.warp();burst(f.x,-70,10,['#fff','#c9a5ff'],5)}}f.dg=Math.min(100,f.dg+DASHUP);if(!free)f.dash=0;
 if(f.ice>0&&!f.down&&free){if(--f.ice<=0)f.err=0;f.vx=f.vy=0;f.show=lerp(f.show,f.hp,.07);return}
 if(f.cb&&!(f.stun>0)&&!inSup(f))f.cb=null;
 if(f.stun>0){f.stun=Math.max(0,f.stun-(fast?2:1));f.vx*=.88}
 else if(f.act&&free&&(f.act.cbOk||f.act.cbU)&&combo(f)){act(f,o)}
 else if(f.act){
  /* 必殺のほかは、攻撃の途中でもジャンプできる。左右を入れていればその向きに跳ぶ */
  if(free&&f.y===0&&f.buf.u&&f.act.k!=='x'&&!(f.act.k==='s'&&CH[f.ch].s.gnd)){delete f.buf.u;f.vy=-JUMP*(CH[f.ch].jump||1);f.vx=((h.r?1:0)-(h.l?1:0))*CH[f.ch].speed*WALK*drag(f);sfx.jump()}
  else if(f.stand>0&&f.act.k!=='x'){f.vx=((h.r?1:0)-(h.l?1:0))*CH[f.ch].speed*WALK;f.walk+=Math.abs(f.vx)*.09}
  else if(f.y===0)f.vx*=.7;else if(Math.abs(f.vx)>6&&!(f.act.k==='s'&&CH[f.ch].s.air))f.vx*=.9;
  act(f,o);if(fast&&f.act)act(f,o)}
 else if(free){
  if(f.y===0)f.face=yamiFace(f)||(o.x>=f.x?1:-1);
  let did=false;if(f.stand>0)for(const k of['k','p'])if(h[k])f.buf[k]=f.buf[k]||2; /* スタンド中は押しっぱなしで連打 */
  for(const k of['x','s','k','p'])if(f.buf[k]&&start(f,k)){delete f.buf[k];f.dash=0;did=true;break}
  if(!did){
   if(f.buf.d&&f.y===0&&!f.dash&&!f.seal&&f.dg>=DASHC){delete f.buf.d;f.dg-=DASHC;f.dash=DASHT;f.dd=h.r?1:h.l?-1:f.face;sfx.dash();burst(f.x-f.dd*18,f.y-6,7,['#fff','#ffe3b0'],4)}
   if(f.dash>0&&f.y===0){f.dash--;f.vx=f.dd*(DASHV+CH[f.ch].speed)*(f.slow>0?.6:1);f.walk+=.5;if(f.buf.u){delete f.buf.u;f.dash=0;f.vy=-JUMP*(CH[f.ch].jump||1);sfx.jump()}}
   else if(h.g&&f.y===0&&!f.brk){f.guard=true;f.vx*=.6;f.gg-=.12;if(f.gg<=0){f.gg=0;f.brk=true;f.gw=70;f.guard=false;word(f.x,f.y-140,'ガード切れ','#8fe0ff',22)}}
   else{const m=(h.r?1:0)-(h.l?1:0);f.vx=m*CH[f.ch].speed*WALK*drag(f);f.walk+=Math.abs(f.vx)*.09*Math.sign(m*f.face||1);
    if(f.buf.u&&f.y===0){delete f.buf.u;f.vy=-JUMP*(CH[f.ch].jump||1);sfx.jump()}}
  }
  if(f.y===0)f.ga=clamp(f.ga+.022,0,100);
 }else f.vx*=.8;
 if(f.gw>0)f.gw--;else if(!f.guard)f.gg=Math.min(100,f.gg+.4);if(f.brk&&f.gg>=GBACK)f.brk=false;
 if(f.air>0&&!f.down&&free){f.air--;if(f.air===0)f.vy=0;if(!f.stun){f.vy=clamp(f.vy*.68+(h.u?-1.65:h.g?1.6:(-90-f.y)*.018),-5,5);if(f.y< -185)f.vy=Math.max(.8,f.vy);if(G.t%22===0){shoot(f,'hb',12,-50,3.4,3.4);const s=G.shots.at(-1);s.A=f.airA;s.d=3.6;s.c=G.t/22%3|0}}if(f.air===0||f.y===0&&f.air<200){f.air=0;if(f.airA){for(let i=0;i<5;i++){shoot(f,'hb',0,-34,(i-2)*3.4,-4.4+Math.abs(i-2)*.8);const s=G.shots.at(-1);s.A=f.airA;s.d=3;s.g=.16;s.c=i%3}f.airA=null;sfx.pop?.()}}}
 if(f.cl)cloneTick(f);
 f.y+=f.vy;if(f.y<0){if(!f.air)f.vy+=FALL}else{if(f.down&&f.vy>3)f.vy=-f.vy*.3;else f.vy=0;f.y=0}
 f.x+=f.vx;f.show=lerp(f.show,f.hp,.07);f.nun+=.07;
}
function bubble(f){G.fx.push({x:f.x+rnd(-22,22),y:f.y-rnd(50,110),vx:0,vy:-1.1,r:rnd(3,7),col:'#8c4fb3',t:0,life:40,g:0,ring:1})}
function keep(){
 const[a,b]=G.f,far=G.mode!=='duo'?W:G.edge?G.VW*.5:G.VW-90;
 if(Math.abs(a.x-b.x)<46&&Math.abs(a.y-b.y)<70&&!a.down&&!b.down&&!gripOf(a)&&!gripOf(b)){const p=(46-Math.abs(a.x-b.x))/2,s=a.x<=b.x?1:-1;a.x-=p*s;b.x+=p*s}
 const d=Math.abs(a.x-b.x);if(d>far){const p=(d-far)/2,s=a.x<b.x?1:-1;a.x+=p*s;b.x-=p*s}
 for(const f of G.f)f.x=clamp(f.x,42,W-42);
}
SHOT.post={r:-1,R:10,move(s){if(++s.r<40)return;if(s.r===40){sfx.cur();return}if(s.r<46)return;s.dead=1;burst(s.x,-38,15,['#ffd960','#fff'],6);for(const o of rivals(s.o))if(Math.abs(aim(o)-s.x)<82&&o.y>-66)hurt(s.o,o,{dmg:8.5,stun:20,kb:6,w:'ドンッ'},o.x,-50)},draw(s){const k=s.r>30,z=s.r>=40?1.5:1;c.save();c.translate(s.x,-2);c.scale(z,z);box(-3,-38,6,40,'#956833',2);box(-19,-54,38,24,k&&s.r%6<3?'#ffae38':'#edc989',2);txt(k?'！':'返事',0,k?-36:-37,k?18:13,k?'#fff':'#5a3418','center',k?4:0);c.restore()}};
SHOT.light={r:30,R:12,sup:1,move(s){s.r++},hit(s,o){hurt(s.o,o,{dmg:4.5,stun:15,kb:1,sup:1,w:'ポッ'},s.x,s.y)},draw(s){sayGlow(s.x,s.y,54,'#ffd24a',.55);c.save();c.translate(s.x,s.y);trinket(32768);c.restore()}};
SHOT.wood={r:-1,R:20,move(s){s.r++;s.x-=s.vx;if(s.r>105){s.dead=1;burst(s.x,-24,8,['#c98d5b','#8a5a34'],4);return}for(const e of G.shots)if(e!==s&&!e.dead&&foe(e.o,s.o)&&!SHOT[e.k].sup&&!SHOT[e.k].env&&SHOT[e.k].r>0&&Math.abs(e.x-s.x)<34&&e.y>-84){e.dead=s.dead=1;burst(s.x,-34,16,['#c98d5b','#8a5a34','#fff'],6);word(s.x,-80,'ガード','#ffe0b0',19);sfx.guard()}},draw(s){const k=Math.min(1,(s.r+4)/8),b=s.r>85&&s.r%8<4;c.save();c.translate(s.x,0);c.globalAlpha=b?.5:1;for(const[x,y,i]of[[-24,-46,0],[-24,-24,1]]){box(x,y-(1-k)*60*(2-i),48,22,'#c98d5b',3);c.fillStyle='#8a5a34';c.fillRect(x+4,y+9-(1-k)*60*(2-i),40,3)}box(-28,-50,7,50,'#a56d3c',2.5);box(21,-50,7,50,'#a56d3c',2.5);c.restore()}};
SHOT.chalk={r:30,R:5,move(s){s.r++;if(s.y>=-6||s.x<30||s.x>W-30){s.dead=1;markAt(s)}},hit(s,o){hurt(s.o,o,{dmg:8,stun:18,kb:5,w:'カッ'},s.x,s.y);markAt(s)},draw(s){const d=Math.sign(s.vx);c.strokeStyle='#ffffff90';c.lineWidth=6;c.beginPath();c.moveTo(s.x-d*56,s.y-2);c.lineTo(s.x,s.y);c.stroke();c.save();c.translate(s.x,s.y);c.rotate(s.r*.5);box(-10,-4,20,8,'#fff',2.5);c.restore()}};
const markAt=s=>{s.o.tm={x:clamp(s.x,40,W-40),t:180};burst(s.x,-8,8,['#fff','#e8eef2'],4)};
/* 爆撃：r が 0 になるまで地面で点滅し、そのあと落ちる */
SHOT.bmb={r:-1,R:14,sup:1,move(s){s.r++;if(s.r<14)return;s.dead=1;sfx.splat();sfx.quake();if(!calm)G.shake=Math.max(G.shake,7);burst(s.x,-16,18,['#ff8038','#ffe48b','#fff'],8);for(const o of rivals(s.o))if(Math.abs(aim(o)-s.x)<64&&o.y>-84)capHit(s.M?s.A||(s.A={sum:s.M}):s,s.o,o,s.mx||20,{dmg:10,stun:24,kb:5,sup:1,gk:.25,w:'ドカンッ'},o.x,-60)},draw(s){const b=s.r>-18?s.r%4<2:s.r%12<7;if(b){c.strokeStyle='#ff4a2a';c.lineWidth=4;c.beginPath();c.ellipse(s.x,-2,60,9,0,0,7);c.stroke();txt('！',s.x,-14,24,'#ff5a3a','center',5)}if(s.r>=0){const y=-330+s.r*24;path('#372636',3,()=>c.ellipse(s.x,y,10,17,0,0,7));path('#c9442e',2,()=>{c.moveTo(s.x-9,y-12);c.lineTo(s.x-13,y-26);c.lineTo(s.x+13,y-26);c.lineTo(s.x+9,y-12);c.closePath()})}}};
const HBC=['#ff5a4a','#ffd24a','#b98aff'];
SHOT.hb={r:28,R:9,move(s){s.r++;s.vy+=s.g??.07;if(s.r%2===0)G.fx.push({x:s.x,y:s.y,vx:0,vy:.3,r:3,col:HBC[s.c%3||0],t:0,life:16,g:0});if(s.y>=-4){s.dead=1;pop3(s)}},hit(s,o){pop3(s);if(s.A)capHit(s.A,s.o,o,18,{dmg:s.d||3.6,stun:14,kb:3,nog:1,w:'パァンッ'},s.x,s.y);else hurt(s.o,o,{dmg:s.d||3.6,stun:15,kb:3,w:'パァンッ'},s.x,s.y)},draw(s){sayGlow(s.x,s.y,24,HBC[s.c%3||0],.6);ball(s.x,s.y,6,HBC[s.c%3||0]);ball(s.x-1,s.y-1,2.4,'#fff')}};
const pop3=s=>{sfx.pop?.();burst(s.x,s.y,12,[HBC[s.c%3||0],'#fff','#ffe48b'],6)};
SHOT.beacon={r:30,R:10,move(s){s.r++},hit(s,o){if(hurt(s.o,o,{dmg:9,stun:19,kb:5,w:'ピカッ'},s.x,s.y)==='hit')o.slow=Math.max(o.slow,45)},draw(s){const d=Math.sign(s.vx);c.save();c.globalAlpha=.5;path('#ff4a3a',0,()=>{c.moveTo(s.x-d*110,s.y);c.lineTo(s.x,s.y-10);c.lineTo(s.x,s.y+10);c.closePath()});c.restore();sayGlow(s.x,s.y,42,'#ff5a3a',.6);c.save();c.translate(s.x,s.y);c.rotate(s.r*.35);box(-4,-17,8,34,'#fff4cb',2.5);for(let i=-17;i<15;i+=11)box(-4,i,8,6,'#e23a2c',0);c.restore()}};
SHOT.ember={r:-1,R:10,move(s){if(++s.r>70)s.dead=1;if(s.r%22===12)for(const o of rivals(s.o))if(Math.abs(o.x-s.x)<34&&o.y>-26)hurt(s.o,o,{dmg:1,stun:5,kb:1,nog:1,w:''},o.x,-30)},draw(s){const k=Math.min(1,(70-s.r)/20);for(let i=0;i<3;i++)path(['#f2481a','#ff9a2a','#ffe26a'][i],0,()=>{const w=(26-i*7)*k,h=(44-i*12)*k*(1+.2*Math.sin(G.frame*.5+i));c.moveTo(s.x-w,2);c.quadraticCurveTo(s.x-w*.6,-h*.6,s.x+Math.sin(G.frame*.3)*5,-h);c.quadraticCurveTo(s.x+w*.6,-h*.6,s.x+w,2);c.closePath()})}};
/* イベントの敵の弾 */
SHOT.slip={r:26,R:12,move(s){s.r+=.25},hit(s,o){hurt(s.o,o,{dmg:s.d||3,stun:16,kb:4,w:'ペタッ'},s.x,s.y)},draw(s){c.save();c.translate(s.x,s.y);c.rotate(s.r);box(-11,-16,22,32,'#e8473a',2.5);txt('撤去',0,5,11,'#fff','center',0);c.restore()}};
function flake(x,y,R){c.save();c.translate(x,y);c.rotate(G.frame*.14);c.scale(R/18,R/18);c.lineCap='round';for(let i=0;i<6;i++){c.rotate(Math.PI/3);for(let j=0;j<2;j++){c.strokeStyle=j?'#dcffff':'#087fae';c.lineWidth=j?2.5:5;c.beginPath();c.moveTo(0,0);c.lineTo(0,18);c.moveTo(-5,13);c.lineTo(0,8);c.lineTo(5,13);c.stroke()}}c.restore()}
SHOT.snow={r:33,R:14,move(s){s.r++;if(s.y>0)s.dead=1},hit(s,o){hurt(s.o,o,{dmg:8,stun:18,kb:5,w:'シャリッ'},s.x,s.y);burst(s.x,s.y,16,['#fff','#79edff'],6)},draw:s=>flake(s.x,s.y,16)};
SHOT.crate={r:-1,R:14,move(s){s.r++;s.vy+=.43;if(s.y>=-13){s.y=-13;s.vy=0;s.vx*=.93}if(s.x<16||s.x>W-16){s.vx=0;s.x=clamp(s.x,16,W-16)}if(s.r>=65){s.dead=1;sfx.splat();burst(s.x,s.y,18,['#ff8038','#ffe48b','#fff'],8);for(const o of rivals(s.o))if(Math.hypot(aim(o)-s.x,o.y-s.y)<93)hurt(s.o,o,{dmg:s.d||13,stun:20,kb:7,w:'ボンッ'},o.x,o.y-60)}},draw(s){const b=s.r>40&&s.r%(s.r>54?4:8)<(s.r>54?2:4);if(s.r>40){c.strokeStyle='#ff5a3a90';c.lineWidth=3;c.beginPath();c.ellipse(s.x,-1,88,10,0,0,7);c.stroke()}c.save();c.translate(s.x,s.y);box(-14,-14,28,28,b?'#fff':'#ec432c',2.5);box(-14,-4,28,8,'#fff',1);c.restore()}};

function shots(){
 const ev=G.mode==='ev';
 for(const s of G.shots){if(s.dead)continue;const S=SHOT[s.k];if(!S.env&&s.o.timeWarp>0&&G.t%2)continue;s.x+=s.vx;s.y+=s.vy;S.move(s);if(s.y<-460)s.dead=1;if(s.dv&&s.y>-5&&!s.dead){s.dead=1;burst(s.x,-5,5,['#fff','#ffe3b0'],3)}
  const v=S.vr||0;for(const o of ev?rivals(s.o):G.mode==='t2'?S.env?G.f.filter(f=>!f.down):rivals(s.o):G.f[1].ghost?[]:[G.f[0]===s.o?G.f[1]:G.f[0]]){if(s.dead)break;const C=CH[o.ch],T=o.mob?o.M.h:C.th||C.tall;
   if(Math.abs(s.x-(S.env?o.x:aim(o)))<S.r&&s.y+v>o.y-(o.mob?T+14:Math.max(130,T)-38)&&!overHead(o,s.y,S.R)&&!(C.head&&s.y<o.y-72&&Math.abs(s.x-o.x)>16+S.R)&&s.y-v<o.y-9&&!(S.env&&o.stand>0)&&G.ph==='fight'&&!C.inv?.(o.act)){
    if(ev&&E.shield(s,o)){s.dead=1;break}
    if(!S.env&&!S.sup&&(C.mirror?.(o.act)||C.bat?.(o.act))){s.o=o;s.vx*=-1.2;if(s.k==='bul')s.r=0;if(s.vy)s.vy=-Math.abs(s.vy)*.8;word(o.x,o.y-150,'反射！','#dfe6ff',30);sfx.brk();break}s.dead=1;S.hit(s,o)}}
  if((s.x<-60||s.x>W+60)&&!S.far)s.dead=1}
 G.shots=G.shots.filter(s=>!s.dead);
 const q=G.quake;if(q){q.t++;const L=rivals(q.o);if(!calm)G.shake=Math.max(G.shake,7);
  if(q.t%20===1){sfx.quake();dust();const last=q.t>60;
   const H={dmg:last?9:5,stun:26,kb:last?8:1,up:last?9:0,sup:1,w:last?'ドゴォッ':'ゴゴッ'};for(const o of L)if(o.y===0){hurt(q.o,o,H,o.x,-40);if(ev&&o.boss)E.quaked=true}if(q.both&&G.mode!=='t2'&&q.o.y===0&&L[0])hurt(L[0],q.o,H,q.o.x,-40)}
  if(q.t>=78)G.quake=null}
}
function dust(){for(let i=0;i<9;i++)spray(rnd(20,W-20),-3,2,['#8a5a3a','#c98d5b'],7)}
function tap(f,k){f.buf[k]=k==='x'?18:9;if(!f.ai?.cpu)f.ms=(f.ms||0)+1} /* 必殺は押した入力を長めに覚え、同時押しを取りこぼさない */
/* 強さ v は 0〜3。1.5 のような間の強さも作れる */
const lvOf=v=>{const i=Math.min(2,v|0),a=LV[i],b=LV[i+1],k=v-i;return{wait:lerp(a.wait,b.wait,k),atk:lerp(a.atk,b.atk,k),def:lerp(a.def,b.def,k)}};
function think(f,o,v=G.lv){
 o=yamiEar(f,o);
 const B=lvOf(v),L=f.brk||f.gg<22?{...B,def:B.def*.15}:B,C=CH[f.ch],a=f.ai,h=f.held,d=Math.abs(o.x-f.x),to=o.x>f.x?'r':'l',aw=to==='r'?'l':'r';
 const sh=G.shots.find(s=>foe(s.o,f)&&Math.abs(s.x-f.x)<130&&(f.x-s.x)*s.vx>0),ox=o.act&&o.act.k==='x'&&CH[o.ch].x.dodge;
 a.cpu=1;a.lv=v;if(--a.t>0)return;
 a.t=L.wait*rnd(.6,1.4)|0;h.l=h.r=h.g=false;const r=Math.random();
 if(f.stand>0){a.t=3+L.wait*.25|0;if(d>104)h[to]=true;if(d<160)tap(f,r<.7?'p':'k');return}
 const zap=G.shots.find(s=>s.k==='thn'&&s.r<BOLT&&Math.abs(s.x-f.x)<52);if(zap&&r<L.def){h[f.x>=zap.x&&f.x<W-90||f.x<90?'r':'l']=true;a.t=14;return}
 if(f.blind>0){if(r<.45)h[r<.22?'l':'r']=true;else if(r<.75)tap(f,r<.6?'p':'k');return}
 if(CH[o.ch].grip&&o.act&&gripDodge(f,o,d,L))return;
 if((ox==='u'&&!CH[o.ch].grip||G.quake&&(G.quake.o!==f||G.quake.both))&&r<L.def*.45){tap(f,'u');a.t=8;return}
 if(ox==='g'&&r<L.def){h.g=true;a.t=40;return}
 if(sh&&(C.mirror||C.bat&&f.wp===1)&&!f.cd&&r<L.def*.8){tap(f,'s');a.t=30;return}
 if(sh&&r<L.def){h.g=true;a.t=24;return}
 if(o.act&&d<(o.stand>0?185:100)&&r<L.def){h.g=true;a.t=18;return}
 if(f.ga>=100&&(!C.grip||d<C.grip)&&Math.random()<L.atk*.7&&C.x.ok(o)){tap(f,'x');return}
 if(C.grip&&gripThink(f,o,d,L)||C.plan?.(f,o,d,L))return;
 if(d<88){if(Math.random()<L.atk){tap(f,r<.5?'p':r<.8?'k':'s')}else if(r<.35){h[aw]=true;if(f.gg<40&&Math.random()<L.atk)tap(f,'d')}else if(r<.45)tap(f,'u');return}
 if(!f.cd&&d>C.s.far&&d<(C.s.max||999)&&Math.random()<L.atk*.6){tap(f,'s');return}
 if(d>150&&f.dg>=DASHC&&Math.random()<L.atk*.3){h[to]=true;tap(f,'d');return}
 if(r<.78)h[to]=true;else if(r<.88){h[to]=true;tap(f,'u')}else h[aw]=true;
}
const preMirror=f=>{if(CH[f.ch].mirror&&f.buf.s&&G.ph==='fight'&&!f.act&&!f.stun&&!f.down&&!(f.ice>0)&&!f.buf.x&&start(f,'s')){delete f.buf.s;f.dash=0}};
function step(){
 G.frame++;const slow=G.stop<=0&&koSlow();
 if(!slow)for(const p of G.fx){p.t++;p.x+=p.vx;p.y+=p.vy;p.vy+=p.g;if(p.y>0&&p.g){p.y=0;p.vy*=-.3;p.vx*=.6}}G.fx=G.fx.filter(p=>p.t<p.life);
 if(!slow)for(const w of G.words)w.t++;G.words=G.words.filter(w=>w.t<36);G.shake*=.86;
 if(G.cut){if((G.cut.t+=G.mode==='t2'?2:1)>CUT)G.cut=null;return}
 if(G.stop>0){G.stop--;return}
 const[a,b]=G.f;G.t++;for(const f of FS())if(f.mo>0&&!f.down)f.mo--;if(G.mode==='tut')tuTick(a,b);
 if(G.mode==='ev'){flush0();evStep();flush0();return}
 if(G.mode==='t2'){flush0();t2Step();flush0();return}
 if(idle()){dollTick();a.nun+=.07;b.nun+=.07;return}
 if(G.ph==='vs'){if(G.t===26)sfx.quake();if(G.t>88){G.ph='intro';G.t=0}return}
 if(G.ph==='intro'){if(G.t===34)sfx.bell();if(G.t>62){G.ph='fight';G.t=0}}
 if(G.ph==='fight'){
  if(!(b.timeWarp>0&&G.t%2)){
   if(G.mode==='cpu')think(b,a,G.lv);else if(net&&net.r.ai)think(b,a,net.r.ai.lv)
  }
  G.time-=1/60;MAPS[G.map].tick?.();
  if(G.time<=0){G.time=0;G.ph='ko';G.t=0;G.msg='時間切れ';if(Math.abs(a.hp-b.hp)<.5)G.msg='引き分け';else(a.hp>b.hp?a:b).win++}
 }
 if(!koSlow()){for(const f of G.f)preMirror(f);
 for(const f of G.f){
  if(G.ph==='fight'&&f.timeWarp>0){f.timeWarp--;if(G.t%2)continue}
  update(f,f===a?b:a)
 }
 shots();keep()}
 if(G.ph==='ko'){if(G.t===52)for(const f of G.f)if(!f.down&&f.hp>(f===a?b:a).hp)f.cheer=true;
  if(G.t>125){if(a.win>1||b.win>1||G.round>=5)finish();else{G.round++;setup(a.ch,b.ch);G.ph='intro'}}}
 lamp();
}
function lamp(){skLamp();for(const[i,s]of sups.entries()){const g=G.f[G.mode==='net'||G.mode==='t2'?mine():i].ga,v=Math.floor(g/4)*4;if(s._v!==v){s._v=v;s.style.setProperty('--g',v+'%');s.classList.toggle('full',g>=100)}}
 for(const[i,s]of runs.entries()){const f=G.f[G.mode==='net'||G.mode==='t2'?mine():i],g=f.seal>0?0:f.dg,v=Math.floor(g/4)*4;if(s._v!==v){s._v=v;s.style.setProperty('--g',v+'%')}}}

/* ---------- 絵 ---------- */
/* ふちの色と、ふちを太くする量。影だけのキャラ（joro.js の shadeOf）が一時的に変える */
let ink=INK,inkw=0;
function path(col,lw,fn){c.beginPath();fn();if(col){c.fillStyle=col;c.fill()}if(lw){c.lineWidth=lw+inkw;c.strokeStyle=ink;c.stroke()}}
function limb(x1,y1,x2,y2,l,bend,w,col){let dx=x2-x1,dy=y2-y1,d=Math.hypot(dx,dy)||1;if(d>l*2){x2=x1+dx/d*l*2;y2=y1+dy/d*l*2;dx=x2-x1;dy=y2-y1;d=l*2}
 const h=Math.sqrt(Math.max(0,l*l-d*d/4))*bend,mx=(x1+x2)/2-dy/d*h,my=(y1+y2)/2+dx/d*h;
 for(const[s,lw]of[[ink,w+5+inkw],[col,w]]){c.beginPath();c.moveTo(x1,y1);c.lineTo(mx,my);c.lineTo(x2,y2);c.strokeStyle=s;c.lineWidth=lw;c.stroke()}return[x2,y2]}
const ball=(x,y,r,col)=>path(col,2.5,()=>c.arc(x,y,r,0,7));
function pose(f){
 const b=Math.sin(G.frame*.09)*2,A=f.act,p={l:0,d:b,hf:[30,-80],hb:[14,-70],ff:[15,0],fb:[-17,0],r:0};
 if(f.down){p.r=-1.45;p.hf=[20,-110];p.hb=[-16,-116];p.ff=[12,-6];p.fb=[-10,-2];p.d=0;return p}
 if(f.cheer&&CH[f.ch].win)return CH[f.ch].win(p,f);
 if(f.cheer){const u=Math.abs(Math.sin(G.frame*.14))*8;p.hf=[24,-132-u];p.hb=[-24,-130-u];p.d=-u/3;return p}
 if(f.stun>0){p.l=-15;p.hf=[2,-62];p.hb=[-24,-70];p.ff=[20,0];p.d=6;return p}
 if(f.y<0){p.ff=[17,-20];p.fb=[-8,-30]}
 else if(Math.abs(f.vx)>1&&!A&&!f.guard){const s=Math.sin(f.walk*2.2),q=Math.cos(f.walk*2.2);p.ff=[s*20,Math.min(0,-q*10)];p.fb=[-s*20,Math.min(0,q*10)];p.l=5}
 if(CH[f.ch].pic&&!A&&!f.guard&&!f.dash){
   p.hb=[-24,-62];p.hf=[33,-76];
   if(f.y<0){p.hb=[-31,-105];p.hf=[31,-108]}
   else if(Math.abs(f.vx)>1){const s=Math.sin(f.walk*.94),v=Math.cos(f.walk*.94);
    p.ff=[9+s*23,-Math.max(0,v)*15];p.fb=[-9-s*23,-Math.max(0,-v)*15];
    p.hf=[24-22*s,-63-8*Math.abs(s)];p.hb=[-14+22*s,-62-9*Math.abs(s)];p.d=3*Math.abs(s);p.l=5}
  }
 if(f.dash>0&&!A&&f.y===0){const k=f.dd*f.face;p.l=k*17;p.d=5;p.hf=[-14,-74];p.hb=[-30,-66];p.ff=[k*26,-6];p.fb=[-k*30,-10]}
 if(f.guard){p.l=-7;p.d=6;p.hf=CH[f.ch].pic?[33,-92]:[24,-100];p.hb=[20,-84]}
 if(A){const m=CH[f.ch][A.k],t=A.t;
  if(A.k==='p'){if(t<m.on){p.hf=[-8,-90];p.l=-5}else if(t<m.off+5){p.hf=[58,-90];p.l=11}}
  else if(A.k==='k'){p.hf=[8,-76];if(t<m.on){p.ff=[20,-38];p.l=-4}else if(t<m.off+7){p.ff=[66,-66];p.l=-15}}
  else CH[f.ch].pose(A,p);
  if((A.k==='p'||A.k==='k')&&CH[f.ch].atk)CH[f.ch].atk(A,p)}
 return p;
}
function draw(f){
 const g=gripOf(f);if(g){f.hv=0;heldDraw(f,g,()=>draw0(f));f.hv=1;return}if(f.mo>0)return flatDraw(f,()=>draw0(f));
 const A=f.act;if(A&&A.h!==undefined&&CH[f.ch]?.grip){const s=gripSelf(f,A);c.save();c.translate(A.k==='s'&&A.t-A.h>JST?0:s.x-f.x,s.y-f.y);draw0(f);c.restore();return}draw0(f)}
function draw0(f){
 if(f.mob)return mobDraw(f);
 if(f.ac&128){const x=clamp(f.x-53*f.face,18,W-18);c.save();c.translate(x,-16);c.rotate(x/16);whiteBall(16);c.restore()}if(acHas(f.ac,HITSUJI))sheep(f);
 const on=f.ac&32&&!f.down,t=on?ride(f,pose(f)):pose(f);if(!f.ps)f.ps=t;const P=f.ps,q=G.still?0:ez(.42);
 for(const k of['l','d','r'])P[k]=lerp(P[k],t[k],k==='r'?q*.36:q);for(const k of['hf','hb','ff','fb'])P[k]=[lerp(P[k][0],t[k][0],q),lerp(P[k][1],t[k][1],q)];if(f.act&&CH[f.ch].grip)P.r=t.r;else if(f.hv||f.mo>0){P.r=f.down?-1.45:-1.2;f.hv=0}
 if(CH[f.ch].pic)facePose(f,P);if(CH[f.ch].trail)echo(f,P);const v=CH[f.ch].vis?.(f)??1;if(v<.03)return;
 c.save();c.translate(f.x,f.y);c.scale(f.face*v,2-v);c.rotate(P.r);if(P.r<-.2)c.translate(0,-14*Math.min(1,-P.r));c.lineJoin=c.lineCap='round';
 if(f.ac&4)aura(f);if(f.pow>0)glow(f);if(f.ac&32&&P.r>-.2)bike(f);if(on)c.translate(-4,-11);if(f.ac&16)wings(CH[f.ch].tall/166);CH[f.ch].draw(f,P);if(f.ac){if(acHas(f.ac,HAKA))haori(f,P);wear(f,P);extras(f,P);if(acHas(f.ac,HAGO))hagoita(f,P)}if(f.ice>0&&!f.down&&f.err!==2){path(f.err?'#1c3a30c0':'#77ddffa9',3,()=>{c.moveTo(-43,0);c.lineTo(-55,-110);c.lineTo(-21,-168);c.lineTo(29,-158);c.lineTo(52,-89);c.lineTo(38,0);c.closePath()});f.err?(txt('ERROR',0,-84+(G.frame%6<3?2:0),20,G.frame%10<5?'#5dffb4':'#ff5a7a','center',4)):flake(0,-82,26)}if(f.ac&64&&!f.down){c.save();c.translate(-53,-CH[f.ch].tall*.92+Math.sin(G.frame*.06)*5);c.scale(f.face,1);ball8(0,0,23);c.restore()}c.restore();
}
function eyes(x,y,g,f){
 if(f.stun>0||f.down){c.strokeStyle=INK;c.lineWidth=3;for(const e of[x-g,x+g]){c.beginPath();c.moveTo(e-4,y-4);c.lineTo(e+4,y+4);c.moveTo(e+4,y-4);c.lineTo(e-4,y+4);c.stroke()}return}
 for(const e of[x-g,x+g]){path('#fff',2,()=>c.ellipse(e,y,5.5,6.5,0,0,7));path(INK,0,()=>c.arc(e+1.8,y+1,2.6,0,7))}
 c.strokeStyle=INK;c.lineWidth=4;c.beginPath();c.moveTo(x-g-7,y-10);c.lineTo(x-g+6,y-6);c.moveTo(x+g-6,y-6);c.lineTo(x+g+7,y-10);c.stroke();
}
function specs(x,y,g,rx,ry,ear){c.strokeStyle='#1c1418';c.lineWidth=3.2;for(const e of[x-g,x+g]){path('#ffffff38',0,()=>c.roundRect(e-rx,y-ry,rx*2,ry*2,3.5));c.strokeStyle='#1c1418';c.lineWidth=3.2;c.stroke()}
 c.beginPath();c.moveTo(x-g+rx,y-1);c.lineTo(x+g-rx,y-1);c.moveTo(x-g-rx,y-2);c.lineTo(ear,y-3);c.stroke()}
function boss(f,P){
 const Y=CH[f.ch].id==='yamis',sk=Y?'#a898c4':f.poison>0?'#b9a0c9':'#f2b48a',sy=-94+P.d,hy=-50+P.d,L=P.l,ek=f.ac&EKI,red=Y?'#2c1f44':ek?'#2f3a66':f.alt?'#2c6fbb':'#d92e1c',dk=Y?'#150c24':ek?'#222a4c':f.alt?'#1b4579':'#9c1c12';
 limb(L-10,sy+4,(P.hb2||P.hb)[0],(P.hb2||P.hb)[1],25,1,13,dk);ball((P.hb2||P.hb)[0],(P.hb2||P.hb)[1],8,sk);
 limb(-6,hy,P.fb[0],P.fb[1]-6,26,-1,16,Y?'#0f0a1a':'#2b2440');path(Y?'#2a1d3e':'#fffaf0',2.5,()=>c.roundRect(P.fb[0]-9,P.fb[1]-11,25,11,5));
 path(dk,3,()=>{c.moveTo(-15,hy-8);c.quadraticCurveTo(-30-P.l*.5,hy+22,-25-Math.sin(G.frame*.1)*4,hy+34);c.lineTo(8,hy+26);c.lineTo(12,hy-6)});
 limb(6,hy,P.ff[0],P.ff[1]-6,26,-1,17,Y?'#191126':'#3a3154');path(Y?'#2a1d3e':'#fffaf0',2.5,()=>c.roundRect(P.ff[0]-9,P.ff[1]-11,27,11,5));
 path(red,3,()=>{c.moveTo(L-19,sy);c.quadraticCurveTo(L,sy-9,L+18,sy);c.lineTo(15,hy+6);c.lineTo(-17,hy+6);c.closePath()});
 path(Y?'#4a3470':'#fffaf0',0,()=>{c.moveTo(L+3,sy-1);c.lineTo(L+15,sy);c.lineTo(9,sy+24)});
 path(Y?'#6a4a9c':'#ffc62b',2,()=>c.roundRect(-17,hy-1,32,8,3));
 path(Y?'#7a1f3c':'#ffc62b',0,()=>{const x=L-7,y=sy+16;c.moveTo(x,y+7);c.bezierCurveTo(x-11,y-1,x-5,y-8,x,y-2);c.bezierCurveTo(x+5,y-8,x+11,y-1,x,y+7)});
 const hx=L+3,h=sy-26;
 path(sk,3,()=>c.roundRect(hx-18,h-17,37,40,15));
 path(Y?'#8a78aa':'#e59a72',0,()=>c.ellipse(hx+13,h+11,5,3,0,0,7));
 path(Y?'#0e0a16':'#2a2230',3,()=>{c.moveTo(hx-20,h+5);c.quadraticCurveTo(hx-27,h-22,hx-8,h-27);c.quadraticCurveTo(hx+4,h-33,hx+15,h-26);c.quadraticCurveTo(hx+25,h-20,hx+21,h-6);c.lineTo(hx+15,h-12);c.lineTo(hx+10,h-7);c.lineTo(hx+4,h-13);c.lineTo(hx-3,h-7);c.lineTo(hx-10,h-10);c.lineTo(hx-12,h+4);c.closePath()});
 c.strokeStyle='#6b5a75';c.lineWidth=3;c.beginPath();c.moveTo(hx-12,h-18);c.quadraticCurveTo(hx-2,h-25,hx+9,h-22);c.stroke();
 path(sk,2.5,()=>c.ellipse(hx-14,h+6,4.5,6,0,0,7));
 if(Y){for(const e of[hx-2,hx+14])path('#120b1c',0,()=>c.roundRect(e-7,h-3.5,14,13,3.5));specs(hx+6,h+3,8,7,6.5,hx-13);redEyes([[hx-2,h+2],[hx+14,h+2]]);c.strokeStyle='#6a4a9c';c.lineWidth=2.2;c.beginPath();c.moveTo(hx-14,h+18);c.lineTo(hx-7,h+9);c.lineTo(hx-9,h+3);c.moveTo(hx-7,h+9);c.lineTo(hx-3,h+15);c.stroke()}else{eyes(hx+6,h+2,8,f);specs(hx+6,h+3,8,7,6.5,hx-13)}
 c.strokeStyle=INK;c.lineWidth=7;c.beginPath();c.arc(hx-1,sy-6,17,.25,2.9);c.stroke();c.strokeStyle='#e0392a';c.lineWidth=3;c.stroke();
 for(const e of[-13,14]){path('#26222c',2.5,()=>c.ellipse(hx+e,sy+5,7,9,e>0?-.35:.35,0,7));path('#5a5364',0,()=>c.ellipse(hx+e+1,sy+4,3,4.5,e>0?-.35:.35,0,7))}
 c.strokeStyle=INK;c.lineWidth=3;c.beginPath();if(f.cheer||f.act)c.ellipse(hx+8,h+14,5,4,0,0,7);else if(Y){c.moveTo(hx,h+13);c.quadraticCurveTo(hx+8,h+20,hx+18,h+11)}else{c.moveTo(hx+1,h+15);c.quadraticCurveTo(hx+8,h+11,hx+15,h+15)}c.stroke();
 if(ek){for(let i=0;i<3;i++)ball(L*(1-i*.4)+4,sy+12+i*10,2.8,'#ffc93a');path('#262b3a',3,()=>{c.moveTo(hx-23,h-13);c.quadraticCurveTo(hx-30,h-29,hx-18,h-33);c.quadraticCurveTo(hx+4,h-42,hx+25,h-30);c.quadraticCurveTo(hx+29,h-21,hx+22,h-13);c.closePath()});box(hx-23,h-18,46,7,'#e0a52c',2.5);path('#1a1e2a',3,()=>{c.moveTo(hx-2,h-12);c.lineTo(hx+22,h-12);c.quadraticCurveTo(hx+33,h-8,hx+31,h-4);c.quadraticCurveTo(hx+14,h-10,hx-2,h-12)});ball(hx+4,h-25,6,'#ffc93a')}
 const H=limb(L+12,sy+5,P.hf[0],P.hf[1],26,1,14,red);ball(H[0],H[1],9.5,sk);
 if(!Y&&f.act&&f.act.k==='s'&&f.act.t<CH[0].s.at)rotten(H[0]-2,H[1]-14,0);
}
const raise=(f,P)=>{const u=f.ac&32&&!f.down?0:CH[f.ch].up;return u?{...P,d:P.d-u,hf:[P.hf[0],P.hf[1]-u],hb:[P.hb[0],P.hb[1]-u]}:P};
function egg(f,P){
 const sh=f.poison>0?'#d9c8e6':'#fff6e2',cy=-76+P.d,L=P.l*.6,teal=f.ch===10?(f.alt?'#657bdd':'#4dbde4'):f.alt?'#8c4fb3':'#2f8f9d';
 limb(L-24,cy+4,P.hb[0]-8,P.hb[1],22,1,10,'#f0dcb8');ball(P.hb[0]-8,P.hb[1],7.5,teal);
 for(const[a,b,x]of[[P.fb,'#e6cfa6',-10],[P.ff,'#f0dcb8',10]]){limb(x,cy+36,a[0],a[1]-5,f.ch===10?29:23,-1,11,b);path(teal,2.5,()=>c.roundRect(a[0]-8,a[1]-11,25,11,5))}
 c.save();c.translate(L,cy);c.rotate(P.l*.012);
 const shell=()=>{c.moveTo(0,-52);c.bezierCurveTo(25,-52,37,-8,36,12);c.bezierCurveTo(35,36,18,44,0,44);c.bezierCurveTo(-18,44,-35,36,-36,12);c.bezierCurveTo(-37,-8,-25,-52,0,-52)};
 path(sh,3.5,shell);c.save();c.beginPath();shell();c.clip();
 path('#ecd2a4',0,()=>{c.moveTo(-40,-60);c.lineTo(-16,-60);c.bezierCurveTo(-34,0,-20,36,14,46);c.lineTo(-40,50)});
 path(teal,2.5,()=>{c.moveTo(-40,-29);c.quadraticCurveTo(0,-18,40,-29);c.lineTo(40,-16);c.quadraticCurveTo(0,-5,-40,-16);c.closePath()});
 path('#fffaf0',0,()=>c.arc(12,-17,6,0,7));path('#d92e1c',0,()=>c.arc(12,-17,3.4,0,7));
 path('#35120d',0,()=>{c.moveTo(-40,28);c.quadraticCurveTo(0,40,40,28);c.lineTo(40,36);c.quadraticCurveTo(0,48,-40,36)});c.restore();
 if(f.hp<50&&!(G.ph==='menu')){c.strokeStyle=INK;c.lineWidth=2.5;c.beginPath();c.moveTo(-20,-44);c.lineTo(-10,-36);c.lineTo(-17,-29);if(f.hp<25){c.moveTo(-34,8);c.lineTo(-22,12);c.lineTo(-27,22);c.lineTo(-14,27)}c.stroke()}
 const w=Math.sin(G.frame*.12)*5;path(teal,2.5,()=>{c.moveTo(-33,-24);c.quadraticCurveTo(-50,-30+w,-62,-16+w);c.lineTo(-56,-8+w);c.quadraticCurveTo(-46,-20,-34,-17)});
 path('#ffb3a0',0,()=>{c.ellipse(-6,12,5,3.5,0,0,7);c.ellipse(28,12,4,3.5,0,0,7)});
 eyes(12,1,11,f);if(f.ch!==10)specs(12,2,11,9.5,8.5,-30);c.strokeStyle=INK;c.lineWidth=3;c.beginPath();if(f.act||f.cheer)c.ellipse(12,17,6,5,0,0,7);else{c.moveTo(4,17);c.quadraticCurveTo(12,13,20,17)}c.stroke();c.restore();
 const H=limb(L+26,cy+2,P.hf[0]+4,P.hf[1],23,1,11,'#fbe9c8'),A=f.act;
 let a=-1.1+Math.sin(f.nun)*.25,b=1.4+Math.sin(f.nun)*.3;
 if(A){if(A.k==='p'){const t=A.t;a=t<8?-2.4:lerp(-1.6,.15,clamp((t-6)/4,0,1));b=t<8?-2.9:a+.05}
  if(A.k==='s')a=b=-Math.max(0,.35-((A.t-12+70)%7)*.09)*(A.t>=12&&A.t<33)}
 if(f.ch!==10&&!(A&&A.k==='x'))nun(H[0],H[1],a,b);ball(H[0],H[1],8.5,teal);
}
function nun(x,y,a,b,sp){
 if(sp){c.strokeStyle='#ffffffb0';c.lineWidth=9;for(let i=0;i<3;i++){c.beginPath();c.arc(x,y,46-i*9,a-1.6-i,a-i*.6);c.stroke()}}
 const x2=x+Math.cos(a)*24,y2=y+Math.sin(a)*24,x3=x2+Math.cos((a+b)/2)*9,y3=y2+Math.sin((a+b)/2)*9,x4=x3+Math.cos(b)*27,y4=y3+Math.sin(b)*27;
 const st=(p,q,r,s,w,k)=>{c.strokeStyle=k;c.lineWidth=w;c.beginPath();c.moveTo(p,q);c.lineTo(r,s);c.stroke()};
 st(x2,y2,x3,y3,4,INK);for(const s of[[x,y,x2,y2],[x3,y3,x4,y4]]){st(...s,11,INK);st(...s,6.5,'#d92e1c')}
}
function rotten(x,y,r){c.save();c.translate(x,y);c.rotate(r);path('#cfd08a',2.5,()=>c.ellipse(0,0,8.5,11,0,0,7));path('#6d8a1e',0,()=>{c.arc(-3,-3,2.6,0,7);c.arc(3,4,2,0,7)});c.restore();
 c.strokeStyle='#6d8a1e';c.lineWidth=2;for(const i of[-6,5]){c.beginPath();c.moveTo(x+i,y-14);c.quadraticCurveTo(x+i+5,y-19,x+i,y-24);c.stroke()}}
function bullet(s){c.strokeStyle='#fff36ba0';c.lineWidth=5;c.lineCap='round';const d=Math.sign(s.vx);c.beginPath();c.moveTo(s.x-d*34,s.y);c.lineTo(s.x,s.y);c.stroke();path('#e0a32b',2.5,()=>{c.moveTo(s.x-d*8,s.y-5);c.lineTo(s.x+d*3,s.y-5);c.quadraticCurveTo(s.x+d*13,s.y,s.x+d*3,s.y+5);c.lineTo(s.x-d*8,s.y+5);c.closePath()})}
function beam(f){const t=f.act.t,d=f.face,x=f.x+d*(t<24?14:62),y=f.y-(t<24?90:86),w=Math.sin(G.frame*.9)*3;
 if(t<26){const r=Math.min(1,t/20)*17+w;path('#a9adb3',0,()=>c.arc(x,y,Math.max(1,r+6),0,7));path('#dcdfe3',0,()=>c.arc(x,y,Math.max(1,r),0,7));return}
 const k=clamp((t-24)/6,0,1)*clamp((92-t)/8,0,1);if(k<=0)return;const e=d>0?G.cam+G.VW+80:G.cam-80;c.lineCap='round';
 for(const[z,col]of[[58,'#8f949b'],[46,'#b9bdc3'],[28,'#dcdfe3'],[10,'#f6f7f9']]){c.strokeStyle=col;c.lineWidth=Math.max(1,(z+w)*k);c.beginPath();c.moveTo(x,y);for(let i=1;i<=12;i++)c.lineTo(lerp(x,e,i/12),y+Math.sin(i*1.4-G.frame*.7)*3);c.stroke()}
 path('#dcdfe3',0,()=>c.arc(x,y,(24+w)*k,0,7))}
function hen(x,y,i){const b=Math.abs(Math.sin(G.frame*(G.ph==='ko'?.25:.06)+i*1.7))*(G.ph==='ko'?9:3);c.save();c.translate(x,y-b);if(i%2)c.scale(-1,1);
 path(i%3?'#fffaf0':'#e0a36a',2.5,()=>{c.moveTo(-17,-6);c.quadraticCurveTo(-22,-24,-13,-22);c.quadraticCurveTo(-4,-14,4,-20);c.quadraticCurveTo(4,-36,14,-34);c.quadraticCurveTo(22,-31,18,-16);c.quadraticCurveTo(16,2,0,2);c.quadraticCurveTo(-14,2,-17,-6)});
 path('#d92e1c',0,()=>{c.arc(10,-35,3,0,7);c.arc(15,-35,3,0,7)});path('#ffc62b',0,()=>{c.moveTo(20,-28);c.lineTo(27,-25);c.lineTo(19,-23)});path(INK,0,()=>c.arc(15,-28,1.7,0,7));c.restore()}
function beach(gy){
 const{VW,VH,cam}=G,s=c.createLinearGradient(0,0,0,gy-70);s.addColorStop(0,'#f4603c');s.addColorStop(1,'#ffc98a');c.fillStyle=s;c.fillRect(0,0,VW,VH);
 const sx=VW/2-(cam-(W-VW)/2)*.12,sy=gy-Math.min(175,gy*.52),R=clamp(VW*.2,95,125);
 path('#fff3dc',0,()=>{for(let i=0;i<=60;i++){const a=i/60*6.2832,r=R*(1.28+.12*Math.sin(a*3+1)+.08*Math.sin(a*5));c[i?'lineTo':'moveTo'](sx+Math.cos(a)*r*1.15,sy+Math.sin(a)*r*.92)}});
 const y=c.createRadialGradient(sx-R*.25,sy-R*.3,5,sx,sy,R*.8);y.addColorStop(0,'#ffd84a');y.addColorStop(1,'#ff9d1c');path(y,0,()=>c.arc(sx,sy,R*.74,0,7));path('#fff3c4',0,()=>c.ellipse(sx-R*.3,sy-R*.33,R*.16,R*.09,-.6,0,7));
 c.save();c.translate(-cam*.25,0);path('#d9654e',0,()=>{c.moveTo(-60,gy-62);c.quadraticCurveTo(20,gy-160,110,gy-105);c.quadraticCurveTo(170,gy-80,230,gy-62)});path('#c4503f',0,()=>{c.moveTo(500,gy-62);c.quadraticCurveTo(590,gy-190,690,gy-112);c.quadraticCurveTo(780,gy-100,900,gy-62)});c.restore();
 const w=c.createLinearGradient(0,gy-64,0,gy-20);w.addColorStop(0,'#3aa0a4');w.addColorStop(1,'#1f6f82');c.fillStyle=w;c.fillRect(0,gy-64,VW,64);
 c.fillStyle='#ffe1a6';for(let i=0;i<9;i++){const l=(130-i*10)*(1+.12*Math.sin(G.frame*.05+i));c.fillRect(sx-l/2+Math.sin(i*2)*14,gy-61+i*4,l,2)}
 c.save();c.translate(-cam*.7,0);c.fillStyle=INK;c.fillRect(-220,gy-31,W+440,11);c.fillStyle='#d92e1c';c.fillRect(-220,gy-29,W+440,7);for(let x=-174;x<W+174;x+=58){c.fillStyle=INK;c.fillRect(x,gy-38,11,40)}for(let i=-3;i<23;i++)hen(32+i*58,gy-32,i);c.restore();
 c.save();c.translate(-cam,0);const e=c.createLinearGradient(0,gy-12,0,VH);e.addColorStop(0,'#f2cf93');e.addColorStop(1,'#c98d5b');c.fillStyle=e;c.fillRect(-300,gy-12,W+600,VH);c.fillStyle=INK;c.fillRect(-300,gy-14,W+600,3);
 c.strokeStyle='#b97b4b';c.lineWidth=2;for(let i=-9;i<35;i++){c.beginPath();c.moveTo(i*44,gy-11);c.lineTo(W/2+(i*44-W/2)*1.5,VH);c.stroke()}c.restore();
}
/* マップ。広さはどれも同じで、ちがうのは見た目だけ。draw は空〜地面、post は端の壁 */
const FONT='"Dela Gothic One","Hiragino Sans",sans-serif',lay=(k,f)=>{c.save();c.translate(-G.cam*k,0);f();c.restore()},box=(x,y,w,h,col,lw=3)=>path(col,lw,()=>c.rect(x,y,w,h)),grad=(y0,y1,...q)=>{const g=c.createLinearGradient(0,y0,0,y1);q.forEach((v,i)=>g.addColorStop(i/(q.length-1),v));return g};
function festival(gy){
 const{VW,VH}=G,F=G.frame;c.fillStyle=grad(0,gy-40,'#1a1440','#4b2a6b','#c25a6e');c.fillRect(0,0,VW,VH);
 c.fillStyle='#fff3c4';for(let i=0;i<34;i++){const z=1+i%3*.6;c.globalAlpha=.5+.4*Math.sin(F*.04+i*2);c.fillRect((i*137.5)%VW,(i*61)%Math.max(60,gy*.6),z,z)}c.globalAlpha=1;
 const mx=VW*.76-G.cam*.05,my=gy-Math.min(190,gy*.66);path('#fffaf0',0,()=>c.ellipse(mx,my,40,46,.15,0,7));path('#ffc62b',0,()=>c.arc(mx+1,my+7,21,0,7)); /* 月はゆで卵 */
 for(const[o,x,h,col]of[[0,.25,.72,'#ffd84a'],[95,.55,.82,'#ff8a7a'],[170,.9,.6,'#8fe0e8']]){const t=(F+o)%240,e=t-60;if(e<0||e>70)continue;const X=VW*x-G.cam*.1,Y=gy-Math.min(230,gy*h),R=52*(1-(1-e/70)**3);c.globalAlpha=1-e/70;c.fillStyle=col;for(let i=0;i<22;i++){const a=i/22*6.283,q=i%2?1:.6;c.beginPath();c.arc(X+Math.cos(a)*R*q,Y+Math.sin(a)*R*q+e*e*.004,2.4,0,7);c.fill()}c.globalAlpha=1}
 lay(.25,()=>path('#2b1b4d',0,()=>{c.moveTo(-200,gy);for(let x=-200;x<=1300;x+=20)c.lineTo(x,gy-80-Math.sin(x*.009)*34-Math.sin(x*.023)*12);c.lineTo(1300,gy)}));
 lay(.6,()=>{const N=['たまご','わたあめ','金魚','やきそば','お面'],C=['#d92e1c','#2f8f9d','#e58a1a','#5d8f3a','#a8488c'];for(let i=-2;i<9;i++){const x=i*150,k=(i+10)%5;c.fillStyle='#ffcf7a';c.fillRect(x+8,gy-92,114,70);c.fillStyle='#ffe9b8';c.fillRect(x+8,gy-92,114,22);box(x+4,gy-100,7,92,'#7a3a22',2);box(x+119,gy-100,7,92,'#7a3a22',2);box(x,gy-44,130,36,C[k]);
  for(let j=0;j<4;j++)path(j%2?'#fffaf0':'#ffc62b',2,()=>c.ellipse(x+28+j*25,gy-50,8,9,0,0,7));
  for(let j=0;j<6;j++)path(j%2?'#fffaf0':C[k],2,()=>{const a=x-6+j*23.6;c.moveTo(a+5,gy-126);c.lineTo(a+22,gy-126);c.lineTo(a+23.6,gy-98);c.arc(a+11.8,gy-98,11.8,0,Math.PI);c.closePath()});
  c.font=`400 17px ${FONT}`;c.textAlign='center';c.fillStyle='#fffaf0';c.fillText(N[k],x+65,gy-19)}});
 lay(.8,()=>{c.strokeStyle=INK;c.lineWidth=2;for(let i=-3;i<9;i++){const x=i*170,y=gy-172;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+85,y+44,x+170,y);c.stroke();for(let j=0;j<4;j++){const t=(j+.5)/4,X=x+170*t,Y=y+88*t*(1-t)+Math.sin(F*.04+i+j)*1.5;path(j%2?'#ffc62b':'#ff5a3c',2.5,()=>c.ellipse(X,Y+15,10,13,0,0,7));c.fillStyle='#fff3c4aa';c.fillRect(X-4,Y+9,8,12);c.fillStyle=INK;c.fillRect(X-5,Y,10,4);c.fillRect(X-5,Y+26,10,4)}}});
 lay(1,()=>{c.fillStyle=grad(gy-12,VH,'#b98a86','#6b4660');c.fillRect(-400,gy-12,W+800,VH);c.fillStyle=INK;c.fillRect(-400,gy-14,W+800,3);c.strokeStyle='#5a3a55';c.lineWidth=2;for(const[y,o]of[[4,0],[26,35],[56,0]]){c.beginPath();c.moveTo(-400,gy+y);c.lineTo(W+400,gy+y);c.stroke();for(let x=-400+o;x<W+400;x+=70){c.beginPath();c.moveTo(x,gy+y);c.lineTo(x-6,gy+y+(y<20?22:30));c.stroke()}}});
}
function kitchen(gy){
 const{VW,VH}=G,F=G.frame;c.fillStyle='#bfe3dc';c.fillRect(0,0,VW,VH);
 lay(.3,()=>{c.strokeStyle='#9accc4';c.lineWidth=3;for(let x=-240;x<1200;x+=62){c.beginPath();c.moveTo(x,0);c.lineTo(x,gy);c.stroke()}for(let y=gy-28;y>-60;y-=62){c.beginPath();c.moveTo(-240,y);c.lineTo(1200,y);c.stroke()}
  for(const x of[70,560]){const y=gy-250;box(x,y,200,140,'#fffaf0',4);c.fillStyle='#8ed0f0';c.fillRect(x+12,y+12,176,116);path('#fff',0,()=>{const q=x+60+Math.sin(F*.006+x)*22;c.arc(q,y+60,15,0,7);c.arc(q+20,y+52,20,0,7);c.arc(q+44,y+62,14,0,7)});c.fillStyle='#fffaf0';c.fillRect(x+95,y+8,9,124);path('#ffc62b',3,()=>{c.moveTo(x-12,y-12);c.lineTo(x+212,y-12);c.lineTo(x+212,y+22);for(let i=5;i>=0;i--)c.quadraticCurveTo(x-12+(i+.5)*37.3,y+42,x-12+i*37.3,y+22);c.closePath()})}});
 lay(.6,()=>{const egg=(x,y,k,col)=>path(col,3,()=>{c.moveTo(x-18*k,y);c.bezierCurveTo(x-20*k,y-26*k,x-9*k,y-48*k,x,y-48*k);c.bezierCurveTo(x+9*k,y-48*k,x+20*k,y-26*k,x+18*k,y);c.closePath()});
  for(const o of[-330,430,1190]){ /* 卵パック、フライパン、やかん、牛乳 */
   for(let i=0;i<4;i++)egg(o+30+i*42,gy-32,1,i%2?'#e8b98a':'#fffaf0');path('#9a8f86',3,()=>{c.moveTo(o,gy-46);c.lineTo(o+186,gy-46);c.lineTo(o+176,gy-12);c.lineTo(o+10,gy-12);c.closePath()});
   path('#3b3f4a',4,()=>c.ellipse(o+330,gy-96,76,74,0,0,7));path('#565c6b',0,()=>c.ellipse(o+330,gy-96,62,60,0,0,7));path('#fffaf0',0,()=>{for(let i=0;i<=30;i++){const a=i/30*6.283,q=42+5*Math.sin(a*4);c[i?'lineTo':'moveTo'](o+330+Math.cos(a)*q,gy-96+Math.sin(a)*q*.9)}});path('#ffb01f',0,()=>c.arc(o+334,gy-98,17,0,7));path('#fff3c4',0,()=>c.arc(o+328,gy-104,4,0,7));box(o+322,gy-250,16,82,'#7a3a22',4);
   path('#d92e1c',4,()=>{c.moveTo(o+470,gy-12);c.quadraticCurveTo(o+462,gy-92,o+520,gy-96);c.quadraticCurveTo(o+578,gy-92,o+570,gy-12);c.closePath()});path('#d92e1c',4,()=>{c.moveTo(o+568,gy-60);c.lineTo(o+602,gy-86);c.lineTo(o+606,gy-76);c.lineTo(o+570,gy-36);c.closePath()});c.strokeStyle=INK;c.lineWidth=7;c.beginPath();c.arc(o+520,gy-96,34,Math.PI,0);c.stroke();path('#ffc62b',3,()=>c.arc(o+520,gy-100,7,0,7));
   c.fillStyle='#fff';for(let i=0;i<3;i++){const t=(F*.7+i*30)%90;c.globalAlpha=.5*(1-t/90);c.beginPath();c.arc(o+608+Math.sin(t*.08+i)*7,gy-88-t,6+t*.12,0,7);c.fill()}c.globalAlpha=1}});
 lay(1,()=>{c.fillStyle=grad(gy-12,VH,'#fbe3bd','#d9a566');c.fillRect(-400,gy-12,W+800,VH);c.fillStyle=INK;c.fillRect(-400,gy-14,W+800,3);c.strokeStyle='#c98f52';c.lineWidth=2;for(let i=0;i<5;i++){const y=gy+2+i*i*5;c.beginPath();for(let x=-400;x<=W+400;x+=30)c.lineTo(x,y+Math.sin(x*.012+i*2)*(1+i));c.stroke()}
  for(let x=-330;x<W+400;x+=240)path('#fff6e4',0,()=>c.ellipse(x,gy+16,34,4,0,0,7))});
}
function prison(gy){
 const{VW,VH}=G,F=G.frame;c.fillStyle=grad(0,gy,'#2b3040','#4a5264');c.fillRect(0,0,VW,VH);
 lay(.3,()=>{c.strokeStyle='#1f2431';c.lineWidth=2.5;for(let y=gy-26,r=0;y>-40;y-=30,r++){c.beginPath();c.moveTo(-260,y);c.lineTo(1260,y);c.stroke();for(let x=-260+(r%2)*32;x<1260;x+=64){c.beginPath();c.moveTo(x,y);c.lineTo(x,y+30);c.stroke()}}
  for(const x of[60,520]){box(x,gy-236,112,84,'#0e1a3a',5);path('#fff3c4',0,()=>c.arc(x+74,gy-200,15,0,7));path('#0e1a3a',0,()=>c.arc(x+67,gy-204,13,0,7));for(let i=1;i<4;i++)box(x+i*28-4,gy-238,8,88,'#8d95a5',2.5)}});
 lay(.6,()=>{for(let i=-2;i<8;i++){const x=i*210;box(x,gy-172,168,160,'#12151f',4);c.fillStyle='#262c3a';c.fillRect(x+8,gy-50,96,12);c.fillStyle='#5b6478';c.fillRect(x+8,gy-60,30,10);if(i%3===0){for(const e of[0,13])path('#ffd84a',0,()=>c.ellipse(x+118+e,gy-96,3.4,F%200<8?.6:4,0,0,7))}
  for(let k=0;k<7;k++)box(x+10+k*24,gy-174,8,162,'#8d95a5',2.5);box(x-3,gy-112,174,9,'#6f7789',2.5);box(x+72,gy-108,26,30,'#c9a13a',2.5);path(INK,0,()=>c.arc(x+85,gy-95,3.5,0,7));box(x+176,gy-190,26,178,'#59627a',4);
  const L=x+189,y=gy-206;c.globalAlpha=.16+.03*Math.sin(F*.3+i*3);path('#ffe9a0',0,()=>{c.moveTo(L-8,y);c.lineTo(L+8,y);c.lineTo(L+72,gy-12);c.lineTo(L-72,gy-12)});c.globalAlpha=1;path('#ffe9a0',2.5,()=>c.arc(L,y,7,0,7));path('#3a4154',2.5,()=>{c.moveTo(L-17,y);c.quadraticCurveTo(L,y-18,L+17,y);c.closePath()})}});
 lay(1,()=>{c.fillStyle=grad(gy-12,VH,'#8a92a2','#4e5566');c.fillRect(-400,gy-12,W+800,VH);c.fillStyle=INK;c.fillRect(-400,gy-14,W+800,3);c.strokeStyle='#5a6274';c.lineWidth=2.5;c.beginPath();c.moveTo(-400,gy+16);c.lineTo(W+400,gy+16);c.stroke();for(let x=-400;x<W+400;x+=110){c.beginPath();c.moveTo(x,gy-11);c.lineTo(x-14,gy+16);c.moveTo(x+50,gy+16);c.lineTo(x+30,VH);c.stroke()}
  for(let x=-300;x<W+300;x+=330)path('#6d7587',2,()=>c.ellipse(x,gy+10,20,4,0,0,7))});
}
function school(gy){
 const{VW,VH}=G,F=G.frame;c.fillStyle='#f4e6c4';c.fillRect(0,0,VW,VH);
 lay(.6,()=>{c.fillStyle='#8fb79a';c.fillRect(-300,gy-66,1700,60);c.fillStyle='#6f9a7c';c.fillRect(-300,gy-70,1700,5);
  for(let i=-2;i<8;i++){const x=i*190,y=gy-216,br=i%3===1;box(x,y,150,128,'#fffaf0',4);for(const k of[0,1]){const X=x+9+k*69;c.fillStyle='#8ed0f0';c.fillRect(X,y+9,63,110);path('#fff',0,()=>{const q=X+18+Math.sin(F*.005+i)*6;c.arc(q,y+44,8,0,7);c.arc(q+11,y+39,11,0,7);c.arc(q+24,y+45,8,0,7)});c.fillStyle='#e8a8b8';c.beginPath();c.arc(X+14,y+113,20,Math.PI,0);c.arc(X+44,y+117,24,Math.PI,0);c.fill();c.fillStyle='#fffaf0';c.fillRect(X-3,y+119,70,6)}
   if(br){const X=x+110,Y=y+58;path('#cfe9f7',2.5,()=>{for(let j=0;j<14;j++){const a=j/14*6.283,q=j%2?11:27;c[j?'lineTo':'moveTo'](X+Math.cos(a)*q*.95,Y+Math.sin(a)*q)}c.closePath()});c.strokeStyle='#ffffffd0';c.lineWidth=1.8;for(let j=0;j<6;j++){const a=j*1.05+.3;c.beginPath();c.moveTo(X+Math.cos(a)*22,Y+Math.sin(a)*22);c.lineTo(X+Math.cos(a)*30,Y+Math.sin(a)*46);c.stroke()}}
   box(x+160,y+20,22,30,i%2?'#ffd84a':'#ff9a8a',2.5);c.fillStyle='#0003';for(let j=0;j<3;j++)c.fillRect(x+164,y+27+j*7,14,2.5);
   if(i%3===0){path('#fff',3,()=>c.arc(x+171,y-4,15,0,7));c.strokeStyle=INK;c.lineWidth=2.5;c.beginPath();c.moveTo(x+171,y-13);c.lineTo(x+171,y-4);c.lineTo(x+178,y);c.stroke()}if(i%3===2){path('#d92e1c',3,()=>c.roundRect(x+163,gy-52,16,38,5));box(x+167,gy-60,8,8,'#2b2b33',2)}}});
 lay(1,()=>{c.fillStyle=grad(gy-12,VH,'#e3b777','#b07a42');c.fillRect(-400,gy-12,W+800,VH);c.fillStyle=INK;c.fillRect(-400,gy-14,W+800,3);c.strokeStyle='#a8713a';c.lineWidth=2;for(const[y,o]of[[4,0],[24,60],[52,20]]){c.beginPath();c.moveTo(-400,gy+y);c.lineTo(W+400,gy+y);c.stroke();for(let x=-400+o;x<W+400;x+=130){c.beginPath();c.moveTo(x,gy+y);c.lineTo(x-8,gy+y+(y<20?20:28));c.stroke()}}});
}
/* 学校の仕掛け：ときどき窓が割れ、破片が3つ降ってくる（ガードかよけられる）。動かすのは試合を計算する側だけ */
function shards(){if(G.time>56||--G.gn>0)return;G.gn=rnd(380,640);const t=G.f[dice(G.f.length)],x=clamp(t.x+rnd(-90,90),90,W-90),y=-Math.min(220,G.VH*.62);sfx.brk();word(x,y+30,'パリーン！','#d8f4ff',28);burst(x,y,10,['#d8f4ff','#fff'],5);for(let i=0;i<3;i++)G.shots.push({k:'gls',o:G.f[dice(G.f.length)],x:x+(i-1)*24,y,vx:(i-1)*2.3+rnd(-.7,.7),vy:-1.5-rnd(0,1.4),r:i})}
function factory(gy){
 const{VW,VH}=G,F=G.frame;c.fillStyle=grad(0,gy,'#6b5a4c','#8f7358');c.fillRect(0,0,VW,VH);
 lay(.3,()=>{for(let i=-6;i<34;i++){const x=i*42;c.fillStyle=i%2?'#7a624e':'#84694f';c.fillRect(x,0,42,gy);c.fillStyle='#5a4738';c.fillRect(x,0,3,gy)}c.fillStyle='#9a4f2650';for(let i=-3;i<14;i++){c.beginPath();c.ellipse(i*103+20,gy-150-(i*47%90),26,44,0,0,7);c.fill()}
  for(const x of[-150,170,490,810]){box(x,gy-250,170,104,'#ffd9a0',5);c.fillStyle='#f3b56a';c.fillRect(x+3,gy-190,164,41);for(let i=1;i<4;i++)box(x+i*42-3,gy-250,6,104,'#4a3a30',2);box(x,gy-202,170,6,'#4a3a30',2);path('#5b4a3e',2,()=>{const X=x+63,Y=gy-226;for(let j=0;j<12;j++){const a=j/12*6.283,q=j%2?9:21;c[j?'lineTo':'moveTo'](X+Math.cos(a)*q,Y+Math.sin(a)*q)}c.closePath()})}});
 lay(.6,()=>{const gear=(x,y,R,n,a,col)=>{path(col,3.5,()=>{for(let i=0;i<n*4;i++){const q=a+i/(n*4)*6.283,k=i%4<2?R:R*.8;c[i?'lineTo':'moveTo'](x+Math.cos(q)*k,y+Math.sin(q)*k)}c.closePath()});path('#4a3a30',3,()=>c.arc(x,y,R*.32,0,7))};
  for(let i=-1;i<4;i++){const x=i*380;gear(x+70,gy-104,46,10,F*.004,'#a5582c');gear(x+137,gy-70,28,7,-F*.0063+.2,'#8a6a3a');
   box(x+196,gy-150,92,138,'#7f4a2c',4);path('#93583a',3.5,()=>c.ellipse(x+242,gy-150,46,13,0,0,7));for(const y of[-112,-66])box(x+192,gy+y,100,9,'#5c3520',2.5);path('#ffc62b',3,()=>{c.moveTo(x+242,gy-104);c.lineTo(x+262,gy-74);c.lineTo(x+222,gy-74);c.closePath()});txt('!',x+242,gy-78,20,'#35120d','center',0);
   for(let j=0;j<3;j++){path(j%2?'#8a5a34':'#a5582c',3,()=>c.arc(x+318+j*21,gy-22,11,0,7));path('#35231a',0,()=>c.arc(x+318+j*21,gy-22,5.5,0,7))}for(let j=0;j<2;j++){path('#b0683a',3,()=>c.arc(x+328+j*21,gy-41,11,0,7));path('#35231a',0,()=>c.arc(x+328+j*21,gy-41,5.5,0,7))}
   const s=Math.sin(F*.02+i)*7;c.strokeStyle='#3b3028';c.lineWidth=4;c.setLineDash([9,5]);c.beginPath();c.moveTo(x+338,0);c.quadraticCurveTo(x+338,gy-190,x+338+s,gy-148);c.stroke();c.setLineDash([]);c.strokeStyle='#c9a13a';c.lineWidth=7;c.beginPath();c.arc(x+338+s,gy-134,12,-1.4,2.6);c.stroke()}
  box(-300,gy-300,1800,20,'#7a4128',4);for(let x=-280;x<1500;x+=120)box(x,gy-306,14,32,'#5c3520',2.5)});
 lay(1,()=>{c.fillStyle=grad(gy-12,VH,'#8d7f72','#574b42');c.fillRect(-400,gy-12,W+800,VH);c.fillStyle=INK;c.fillRect(-400,gy-14,W+800,3);c.strokeStyle='#5f5248';c.lineWidth=2.5;for(let x=-400;x<W+400;x+=150){c.beginPath();c.moveTo(x,gy-11);c.lineTo(x-26,VH);c.stroke()}for(let x=-330;x<W+400;x+=270){path('#4d5a5a80',0,()=>c.ellipse(x,gy+14,46,5,0,0,7));c.strokeStyle='#473c34';c.lineWidth=2;c.beginPath();c.moveTo(x+110,gy-4);c.lineTo(x+126,gy+3);c.lineTo(x+118,gy+9);c.lineTo(x+140,gy+18);c.stroke()}});
}
function lake(gy){
 const{VW,VH}=G,F=G.frame,T=F%260,fl=calm?0:T<8?1-T/8:T>18&&T<30?.6*(1-(T-18)/12):0,hz=gy-84;c.fillStyle=grad(0,hz,'#141033','#35265f','#7a4a86');c.fillRect(0,0,VW,VH);
 if(fl>0){c.globalAlpha=fl*.28;c.fillStyle='#cbb8ff';c.fillRect(0,0,VW,hz);c.globalAlpha=1}
 lay(.12,()=>{const n=F/260|0,x=120+(n*263)%560;if(T<30){c.globalAlpha=calm?.5*(1-T/30):1-T/30;for(const[w,col]of[[7,'#9a86ff'],[2.6,'#fff']]){c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(x,hz-190);c.lineTo(x-16,hz-140);c.lineTo(x+8,hz-122);c.lineTo(x-12,hz-66);c.lineTo(x+4,hz-52);c.lineTo(x-6,hz);c.moveTo(x+8,hz-122);c.lineTo(x+42,hz-88);c.lineTo(x+36,hz-60);c.stroke()}c.globalAlpha=1}
  for(let i=-2;i<8;i++){const x=i*150+Math.sin(F*.002+i)*14,y=hz-176-(i*37%46);path(i%2?'#3d3468':'#4a3f7a',0,()=>{c.ellipse(x,y,92,30,0,0,7);c.ellipse(x+54,y-16,64,30,0,0,7);c.ellipse(x-50,y-8,56,24,0,0,7)})}});
 lay(.2,()=>path('#241c49',0,()=>{c.moveTo(-200,hz);for(let x=-200;x<=1300;x+=20)c.lineTo(x,hz-20-Math.sin(x*.011)*13-Math.sin(x*.03)*5);c.lineTo(1300,hz)}));
 c.fillStyle=grad(hz,gy,'#4a4a8c','#1f3a66');c.fillRect(0,hz,VW,VH-hz);c.strokeStyle='#a9b4ff60';c.lineWidth=2;for(let i=0;i<20;i++){const y=hz+7+i*i%62,x=((i*131+F*(.12+i%3*.08))%(VW+120))-60;c.beginPath();c.moveTo(x,y);c.lineTo(x+20+i%4*12,y);c.stroke()}
 lay(.6,()=>{for(let i=-1;i<5;i++){const x=i*250,y=gy-48,q=['#d9704a','#4a9a8f','#e0a83a'][(i+3)%3];c.strokeStyle='#2b1a14';c.lineWidth=6;for(const a of[14,58,102,142]){c.beginPath();c.moveTo(x+a,y);c.lineTo(x+a-(a<60?5:-5),gy+4);c.stroke()}box(x+18,y-62,120,58,q,4);box(x+2,y-7,152,9,'#7a4a2c',3);path('#c9a46a',3.5,()=>{c.moveTo(x+4,y-58);c.lineTo(x+40,y-100);c.lineTo(x+116,y-100);c.lineTo(x+152,y-58);c.closePath()});c.strokeStyle='#94713e';c.lineWidth=2;for(let j=0;j<5;j++){c.beginPath();c.moveTo(x+46+j*16,y-97);c.lineTo(x+26+j*27,y-61);c.stroke()}box(x+34,y-46,26,24,'#ffe9a0',3);box(x+92,y-46,24,40,'#5b2f1c',3)}});
 lay(1,()=>{c.fillStyle=grad(gy-12,VH,'#a87a50','#6b4630');c.fillRect(-400,gy-12,W+800,VH);c.fillStyle=INK;c.fillRect(-400,gy-14,W+800,3);c.strokeStyle='#5a3824';c.lineWidth=2.5;for(let x=-400;x<W+400;x+=46){c.beginPath();c.moveTo(x,gy-11);c.lineTo(x+(x-W/2)*.03,VH);c.stroke()}c.fillStyle='#e9d8b040';for(let x=-390;x<W+400;x+=184)c.fillRect(x,gy+3,30,2.5)});
}
const pipes=()=>{if(G.time>56||--G.gn>0)return;G.gn=rnd(330,560);const o=G.f[dice(G.f.length)],t=G.f[0]===o?G.f[1]:G.f[0],d=dice(2)?1:-1,x=clamp(t.x-d*560,-50,W+50);sfx.brk();word(x+d*60,-150,'ガラガラ！','#ffb07a',28);G.shots.push({k:'pip',o,x,y:-rnd(56,84),vx:d*8.2,vy:0,r:0})};
const storm=()=>{if(G.gn>230)G.gn=150;if(G.time>57||--G.gn>0)return;G.gn=rnd(105,200);const t=G.f[dice(G.f.length)];G.shots.push({k:'thn',o:G.f[0],x:clamp(t.x+rnd(-70,70),60,W-60),y:-1,vx:0,vy:0,r:0})};
const MAPS=[
 {name:'海辺の橋',draw:beach,post(x,d){for(const o of[0,34])box(x+d*o-(d<0?22:0),-150+o,22,154,'#8a4a2c',4);c.strokeStyle='#e8c48a';c.lineWidth=6;for(const y of[-40,-84,-126]){c.beginPath();c.moveTo(x+d*10,y);c.lineTo(x+d*320,y+14);c.stroke()}}},
 {name:'夜まつり',draw:festival,post(x,d){box(d<0?x-30:x,-240,30,244,'#c9281c',4);box(d<0?x-34:x-4,-22,38,26,'#2b1b30',4);box(d<0?x-250:x-24,-214,274,20,'#c9281c',4);box(d<0?x-262:x-38,-252,300,22,'#2b1b30',4)}},
 {name:'巨大キッチン',draw:kitchen,post(x,d){const a=d<0?x-120:x;box(a,-190,120,194,'#fffaf0',4);c.fillStyle='#2f8f9d';c.fillRect(a+3,-90,114,60);path('#dfe9ea',4,()=>{c.moveTo(a,-190);c.lineTo(a+22,-226);c.lineTo(a+98,-226);c.lineTo(a+120,-190);c.closePath()});txt('牛乳',a+60,-50,30,'#fffaf0','center',6)}},
 {name:'牢獄',draw:prison,post(x,d){box(d<0?x-150:x,-260,150,264,'#4a5264',4);for(let i=0;i<5;i++)box((d<0?x-150:x)+14+i*27,-214,10,206,'#8d95a5',3);box(d<0?x-150:x,-150,150,12,'#6f7789',3);c.fillStyle='#ffd84a';c.fillRect((d<0?x-150:x)+2,-250,146,22);c.fillStyle=INK;for(let i=0;i<7;i++){const q=(d<0?x-150:x)+4+i*21;c.beginPath();c.moveTo(q,-250);c.lineTo(q+10,-250);c.lineTo(q+1,-228);c.lineTo(q-3,-228);c.fill()}}},
 {name:'学校',draw:school,tick:shards,post(x,d){const a=d<0?x-130:x;for(let i=0;i<3;i++){box(a+i*43,-196,43,200,i%2?'#7f9fb8':'#92b2ca',4);c.fillStyle=INK;for(let j=0;j<3;j++)c.fillRect(a+i*43+10,-180+j*7,22,3);c.fillRect(a+i*43+32,-100,4,16)}}},
 {name:'廃工場',draw:factory,tick:pipes,post(x,d){const a=d<0?x-120:x;box(a,-250,120,254,'#8a4a2a',4);for(const y of[-232,-160,-88,-22])box(a-4,y,128,14,'#6b3720',3);for(let i=0;i<4;i++)for(const y of[-225,-153,-81,-15])path('#c98a5a',1.5,()=>c.arc(a+14+i*31,y,3.2,0,7));c.fillStyle='#ffc62b';c.fillRect(a+3,-140,114,24);c.fillStyle=INK;for(let i=0;i<6;i++){c.beginPath();c.moveTo(a+6+i*20,-140);c.lineTo(a+16+i*20,-140);c.lineTo(a+8+i*20,-116);c.lineTo(a+3+i*19.5,-116);c.fill()}}},
 {name:'マラカイボ湖',draw:lake,tick:storm,post(x,d){for(const o of[0,44]){const a=x+d*o-(d<0?24:0);box(a,-134-o*.4,24,140+o*.4,'#7a4a2c',4);for(const y of[-110,-60])box(a-3,y,30,8,'#e8d2a0',2.5)}c.strokeStyle='#e8d2a0';c.lineWidth=6;c.beginPath();c.moveTo(x+d*12,-106);c.quadraticCurveTo(x+d*34,-84,x+d*58,-122);c.stroke();const l=x+d*12;path('#ffe9a0',3,()=>c.roundRect(l-9,-164,18,24,5));path('#3a2418',2.5,()=>c.roundRect(l-11,-170,22,7,2))}}];
/* 背景：奥はゆっくり、床はキャラと同じ速さで動く。床は絵の下のほうを左右反転でつないでいる */
const bgs={};function bgOf(k){if(!bgs[k]){const i=new Image();i.src='art/'+k+'.webp';bgs[k]={i,f:null}}const B=bgs[k];if(!B.f&&B.i.naturalWidth){const w=B.i.naturalWidth,h=B.i.naturalHeight,y=h*.775|0,e=document.createElement('canvas');e.width=w*2;e.height=h-y;const q=e.getContext('2d');q.drawImage(B.i,0,y,w,h-y,0,0,w,h-y);q.translate(w*2,0);q.scale(-1,1);q.drawImage(B.i,0,y,w,h-y,0,0,w,h-y);B.f=e}return B}
function bgDraw(k,gy,cam,travel){
 const B=bgOf(k),{VW,VH}=G,p=LC.on?.2:.1,H=Math.max(gy/.79,(VH-gy)/.21,(VW+60+travel*p)*9/16),D=H*16/9,y=gy-H*.79;c.fillStyle='#1b1626';c.fillRect(-30,-30,VW+60,VH+60);if(!B.i.naturalWidth)return;
 c.drawImage(B.i,-24-cam*p,y,D,H);const fw=D*2,fy=y+H*.775,fh=H*.225+1;for(let x=-30-((cam+30)%fw+fw)%fw;x<VW+30;x+=fw)if(x+fw>-30)c.drawImage(B.f,x,fy,fw,fh)}
const bgArt=(name,k,extra)=>({name,pic:{src:'art/'+k+'.webp'},post(x,d){const a=d<0?x-26:x;box(a,-210,26,214,'#3a3346',4);box(a-6,-222,38,16,'#5a5068',3)},draw(gy){bgDraw(k,gy,G.cam,W);extra?.(gy)}});

MAPS.push(bgArt('断線ホーム','metro_broken'),bgArt('新建国・城門','city'),bgArt('夕映えの水路','water'),bgArt('湖上の花火','festival'),bgArt('静かな城門','city',gy=>{c.fillStyle='#1a2a6a66';c.fillRect(-30,-30,G.VW+60,G.VH+60);for(let i=0;i<9;i++)sayGlow(((i*173+G.frame*.3)%(G.VW+80))-40,gy-60-(i*47)%150+Math.sin(G.frame*.03+i)*8,16,'#fff2a0',.7)}));
const mapNow=()=>['map','fight','over','promo','tuend'].includes(G.scr)?MAPS[G.map]:MAPS[lobMap()],lobMap=()=>bag&&hasMap(bag.lb)?bag.lb:0;
function stage(gy){const M=mapNow();M.draw(gy);if(G.ph==='title')return;c.save();c.translate(-G.cam,gy);c.fillStyle='#22090a73';c.fillRect(-500,-900,510,1400);c.fillRect(W-10,-900,510,1400);M.post(10,-1);M.post(W-10,1);c.restore()}
function txt(s,x,y,z,col,al='center',lw=5){c.font=`400 ${z}px ${F}`;c.textAlign=al;c.lineJoin='round';c.strokeStyle=INK;c.lineWidth=lw;c.strokeText(s,x,y);c.fillStyle=col;c.fillText(s,x,y)}
/* 残像：少し前の姿を別の板に描いてから薄く重ねる */
let ec=null;
function echo(f,P){
 const T=f.tr=f.tr||[];if(!G.still&&TICK){if(f.act&&f.act.k==='s'){T.push({x:f.x,y:f.y,face:f.face,P:structuredClone(P)});if(T.length>13)T.shift()}else T.shift()}
 if(!ec){ec=document.createElement('canvas');ec.width=ec.height=480}
 const q=ec.getContext('2d'),b=c;for(const[i,a]of[[0,.16],[4,.28],[8,.42]]){const g=T[T.length-13+i];if(!g||Math.abs(g.x-f.x)<3&&!f.act)continue;
  q.setTransform(1,0,0,1,0,0);q.clearRect(0,0,480,480);q.setTransform(2*g.face,0,0,2,240,400);q.lineJoin=q.lineCap='round';c=q;CH[f.ch].draw(f,g.P);c=b;
  c.globalAlpha=a;c.drawImage(ec,g.x-120,g.y-200,240,240)}c.globalAlpha=1}
/* ぼさぼさ髪：半径を交互に変えたギザギザ */
function shag(x,y,r,a0,a1,n,col,out=9){path(col,3,()=>{for(let i=0;i<=n;i++){const a=lerp(a0,a1,i/n),q=r+(i%2?out+(i*7%5)*1.5:-1);c[i?'lineTo':'moveTo'](x+Math.cos(a)*q*1.02,y+Math.sin(a)*q)}c.closePath()})}
function miura(f,P){
 c.save();c.scale(.86,.86);const sk=f.poison>0?'#bfa6cf':'#f4bd94',sy=-88+P.d,hy=-48+P.d,L=P.l,top=f.alt?'#d9822b':'#2f5bd0',td=f.alt?'#96501a':'#1d3a8c',sh='#26232e',foot=(x,y)=>path(sk,2.5,()=>c.roundRect(x-8,y-9,24,9,4.5));
 limb(L-9,sy+4,(P.hb2||P.hb)[0],(P.hb2||P.hb)[1],24,1,12,td);ball((P.hb2||P.hb)[0],(P.hb2||P.hb)[1],8,sk);
 limb(-6,hy,P.fb[0],P.fb[1]-6,26,-1,13,'#dda27a');foot(...P.fb);
 limb(6,hy,P.ff[0],P.ff[1]-6,27,-1,14,sk);foot(...P.ff);
 path(sh,3,()=>{const k=clamp(P.ff[0]*.35,-6,22);c.moveTo(-15,hy-7);c.lineTo(15,hy-7);c.lineTo(18+k*.7,hy+15);c.lineTo(2,hy+12);c.lineTo(-19,hy+16);c.closePath()});
 path(top,3,()=>{c.moveTo(L-17,sy);c.quadraticCurveTo(L,sy-8,L+16,sy);c.lineTo(15,hy+1);c.lineTo(-15,hy+1);c.closePath()});
 path(td,2.5,()=>{c.moveTo(L-15,sy+1);c.quadraticCurveTo(L-22,sy-13,L,sy-12);c.quadraticCurveTo(L+20,sy-12,L+14,sy+2);c.quadraticCurveTo(L,sy+9,L-15,sy+1)});
 c.strokeStyle='#fffaf0';c.lineWidth=2.5;for(const e of[L+1,L+8]){c.beginPath();c.moveTo(e,sy+5);c.lineTo(e,sy+16);c.stroke()}
 const hx=L+2,h=sy-24,hair=f.alt?'#5b3a22':'#33262b';
 shag(hx-3,h-3,25,2.2,6.9,17,hair,10);
 path(sk,3,()=>c.ellipse(hx+2,h+2,19,20,0,0,7));path(sk,2.5,()=>c.ellipse(hx-15,h+6,4.5,6,0,0,7));
 path(hair,2.5,()=>{c.moveTo(hx-19,h+2);c.lineTo(hx-21,h-14);c.lineTo(hx-10,h-23);c.lineTo(hx+8,h-24);c.lineTo(hx+21,h-14);c.lineTo(hx+21,h-3);c.lineTo(hx+15,h-11);c.lineTo(hx+12,h-3);c.lineTo(hx+6,h-12);c.lineTo(hx,h-4);c.lineTo(hx-5,h-12);c.lineTo(hx-11,h-2);c.lineTo(hx-14,h-8);c.closePath()});
 if(f.stun>0||f.down)eyes(hx+6,h+3,8,f);
 else{for(const[e,d]of[[hx-2,-2.2],[hx+14,1.4]]){path('#fff',2,()=>c.ellipse(e,h+4,5.4,6,0,0,7));path(INK,0,()=>c.arc(e+d,h+4.6,2.7,0,7));path('#fff',0,()=>c.arc(e+d+.9,h+3.6,.9,0,7))}
  c.strokeStyle=INK;c.lineWidth=3.2;c.beginPath();c.moveTo(hx-8,h-4);c.lineTo(hx+3,h-2);c.moveTo(hx+9,h-2);c.lineTo(hx+19,h-4);c.stroke()}
 c.strokeStyle=INK;c.lineWidth=2.8;c.beginPath();if(f.act||f.cheer)c.ellipse(hx+7,h+15,4.5,3.5,0,0,7);else{c.moveTo(hx+2,h+14);c.quadraticCurveTo(hx+8,h+17,hx+13,h+13)}c.stroke();
 const H=limb(L+11,sy+5,P.hf[0],P.hf[1],25,1,13,top);ball(H[0],H[1],9,sk);c.restore();
}
function sotou(f,P){
 const sk=f.poison>0?'#b9a0c9':'#eeb088',sd=f.poison>0?'#9c84ad':'#cf8b64',sy=-98+P.d,hy=-54+P.d,L=P.l,pt=f.alt?'#b3261a':'#2c2f45',foot=(x,y)=>path(sk,2.5,()=>c.roundRect(x-8,y-9,25,9,4.5));
 limb(L-12,sy+5,(P.hb2||P.hb)[0],(P.hb2||P.hb)[1],27,1,11,sd);ball((P.hb2||P.hb)[0],(P.hb2||P.hb)[1],8,sk);
 limb(-6,hy+4,P.fb[0],P.fb[1]-6,28,-1,14,sd);foot(...P.fb);
 limb(6,hy+4,P.ff[0],P.ff[1]-6,28,-1,15,sk);foot(...P.ff);
 path(sk,3,()=>{c.moveTo(L-22,sy+2);c.quadraticCurveTo(L-10,sy-8,L+2,sy-8);c.quadraticCurveTo(L+14,sy-8,L+21,sy+2);c.quadraticCurveTo(L+19,sy+20,13,hy+2);c.lineTo(-13,hy+2);c.quadraticCurveTo(L-20,sy+20,L-22,sy+2)});
 c.strokeStyle=sd;c.lineWidth=2.6;c.beginPath();c.moveTo(L-12,sy+14);c.quadraticCurveTo(L-4,sy+19,L+3,sy+14);c.quadraticCurveTo(L+10,sy+19,L+16,sy+13);c.moveTo(L*.5+2,sy+18);c.lineTo(1,hy-3);c.moveTo(-6,hy-13);c.lineTo(9,hy-13);c.stroke();
 path(pt,3,()=>{c.moveTo(-15,hy-2);c.lineTo(15,hy-2);c.lineTo(17,hy+10);c.quadraticCurveTo(8,hy+10,2,hy+17);c.quadraticCurveTo(-6,hy+10,-17,hy+11);c.closePath()});path('#ffc62b',2,()=>c.roundRect(-16,hy-4,32,6,2));
 const hx=L+3,h=sy-28,hair=f.alt?'#6b6470':'#2b2420';
 path(sd,2.5,()=>c.roundRect(hx-8,sy-13,14,12,3));shag(hx-1,h-9,20,2.5,6.75,15,hair,9);
 path(sk,3,()=>{c.moveTo(hx-17,h-16);c.lineTo(hx+17,h-16);c.lineTo(hx+13,h+7);c.quadraticCurveTo(hx+20,h+16,hx+14,h+23);c.quadraticCurveTo(hx+6,h+25,hx,h+20);c.quadraticCurveTo(hx-8,h+13,hx-17,h-16)});
 path(sk,2.5,()=>c.ellipse(hx-15,h-1,4,6,.2,0,7));c.strokeStyle=sd;c.lineWidth=2.2;c.beginPath();c.moveTo(hx+9,h+19);c.lineTo(hx+13,h+18);c.stroke();
 path(hair,2.5,()=>{c.moveTo(hx-18,h-3);c.lineTo(hx-21,h-19);c.lineTo(hx-8,h-27);c.lineTo(hx+9,h-28);c.lineTo(hx+21,h-19);c.lineTo(hx+16,h-11);c.lineTo(hx+12,h-15);c.lineTo(hx+7,h-7);c.lineTo(hx+2,h-15);c.lineTo(hx-4,h-8);c.lineTo(hx-9,h-14);c.lineTo(hx-14,h-5);c.closePath()});
 if(f.stun>0||f.down)eyes(hx+5,h+1,7,f);else{for(const e of[hx-2,hx+11]){path('#fff',2,()=>{c.moveTo(e-6,h-1);c.lineTo(e+5.5,h+.5);c.quadraticCurveTo(e+4,h+6,e,h+6);c.quadraticCurveTo(e-5,h+5,e-6,h-1)});path(INK,0,()=>c.arc(e+1.2,h+2.6,2.2,0,7))}c.strokeStyle=INK;c.lineWidth=4;c.beginPath();c.moveTo(hx-9,h-4);c.lineTo(hx+3,h-.5);c.moveTo(hx+6,h-.5);c.lineTo(hx+17,h-4);c.stroke()}
 c.strokeStyle=INK;c.lineWidth=2.8;c.beginPath();if(f.act||f.cheer)c.ellipse(hx+8,h+12,3.8,3,0,0,7);else{c.moveTo(hx+3,h+12);c.lineTo(hx+12,h+11)}c.stroke();
 const H=limb(L+15,sy+6,P.hf[0],P.hf[1],28,1,12,sk);ball(H[0],H[1],9,sk);
}
function flare(f){const t=f.act.t,x=f.x+f.face*20,y=f.y-142;if(t>44)return;const r=t<28?t/28*20:20+(t-28)*9;c.globalAlpha=t<28?1:Math.max(0,1-(t-28)/16);
 path('#fff7c8',0,()=>c.arc(x,y,r+7,0,7));path('#fff',0,()=>c.arc(x,y,Math.max(1,r),0,7));c.strokeStyle='#fff7c8';c.lineWidth=5;for(let i=0;i<8;i++){const a=i*.785+t*.05;c.beginPath();c.moveTo(x+Math.cos(a)*(r+12),y+Math.sin(a)*(r+12));c.lineTo(x+Math.cos(a)*(r+24),y+Math.sin(a)*(r+24));c.stroke()}c.globalAlpha=1}
const surge=t=>clamp((t-12)/14,0,1)*clamp((106-t)/14,0,1);
function peaks(f){const k=surge(f.act.t);if(k<=0)return;const a=G.cam,w=G.VW;for(const[o,hh,col,cap]of[[.18,190,'#3f5f4a',0],[.82,210,'#3f5f4a',0],[.5,260,'#567a56',1]]){const x=a+w*o,h=hh*k;path(col,4,()=>{c.moveTo(x-170,4);c.lineTo(x-96,-h*.5);c.lineTo(x-70,-h*.45);c.lineTo(x-14,-h);c.lineTo(x+12,-h*.93);c.lineTo(x+70,-h*.52);c.lineTo(x+94,-h*.56);c.lineTo(x+170,4);c.closePath()});
  if(cap)path('#fffaf0',3,()=>{c.moveTo(x-14,-h);c.lineTo(x+12,-h*.93);c.lineTo(x+36,-h*.76);c.lineTo(x+16,-h*.8);c.lineTo(x+2,-h*.7);c.lineTo(x-16,-h*.8);c.lineTo(x-40,-h*.76);c.closePath()})}}
function gale(f){const t=f.act.t,k=surge(t),d=f.face,w=G.VW+240;if(k<=0)return;c.lineCap='round';
 for(let i=0;i<30;i++){const v=9+i%5*3,x=G.cam-120+(((i*113+t*v*d)%w)+w)%w,y=-14-(i*61%250)+Math.sin(t*.16+i)*12;c.globalAlpha=k*.9;
  if(i%3===0){c.save();c.translate(x,y);c.rotate(t*.3+i);path(i%2?'#7fb04a':'#c9a23a',2,()=>c.ellipse(0,0,8,4,0,0,7));c.restore()}
  else if(i%7===1){c.save();c.translate(x,y);c.rotate(t*.2+i);path('#8a6a4a',2.5,()=>{c.moveTo(-10,-3);c.lineTo(-2,-10);c.lineTo(9,-5);c.lineTo(8,7);c.lineTo(-6,9);c.closePath()});c.restore()}
  else{c.strokeStyle=i%2?'#ffffff':'#d6efd0';c.lineWidth=2+i%3*1.5;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x-d*45,y-12,x-d*95,y+4);c.stroke()}}c.globalAlpha=1}
/* ホワイトアウト：見えなくなるのは食らった側の画面だけ。1画面を2人で見るときは、撃った側の姿だけを隠す */
function white(VW,VH,gy){
 const duo=G.mode==='duo'&&!G.split,v=duo?G.f.find(f=>f.blind>0):G.f[G.split?G.view:mine()];if(!v||!(v.blind>0)||G.ph!=='fight')return;
 c.globalAlpha=Math.min(1,(BLIND-v.blind)/12)*Math.min(1,v.blind/60)*.98;c.fillStyle='#fff';c.fillRect(-20,-20,VW+40,VH+40);c.globalAlpha=1;
 if(duo){const s=G.still;G.still=true;c.save();c.translate(-G.cam,gy);draw(v);c.restore();G.still=s}
}
const REST=()=>({l:0,d:0,hf:[30,-72],hb:[10,-66],ff:[15,0],fb:[-17,0],r:0});
/* 新しいキャラ共通の体。o：肩幅w 腰幅ww 肩の高さsy 腰の高さhy 腕arm 足leg と色、head/chest/hand は上に描くもの */
function human(f,P,o){
 const sk=f.poison>0?'#bfa6cf':o.sk,sd=f.poison>0?'#9c84ad':o.sd,sy=o.sy+P.d,hy=o.hy+P.d,L=P.l,w=o.w,ww=o.ww,foot=(x,y)=>path(o.shoe,2.5,()=>c.roundRect(x-9,y-11,o.fl||26,11,5));
 limb(L-w*.55,sy+5,(P.hb2||P.hb)[0],(P.hb2||P.hb)[1],o.arm,1,o.aw,o.bare?sd:o.td);ball((P.hb2||P.hb)[0],(P.hb2||P.hb)[1],o.hr,o.glove||sk);
 limb(-6,hy,P.fb[0],P.fb[1]-6,o.leg,-1,o.lw,o.pd);foot(...P.fb);limb(6,hy,P.ff[0],P.ff[1]-6,o.leg,-1,o.lw+1,o.pt);foot(...P.ff);
 path(o.top,3,()=>{c.moveTo(L-w,sy+2);c.quadraticCurveTo(L-w*.5,sy-8,L,sy-8);c.quadraticCurveTo(L+w*.6,sy-8,L+w,sy+2);c.quadraticCurveTo(L*.5+w*.95,sy+20,ww,hy+5);c.lineTo(-ww-1,hy+5);c.quadraticCurveTo(L*.5-w*.95,sy+20,L-w,sy+2)});
 o.chest?.(L,sy,hy,sk,sd);const hx=L+(o.centered?0:3),h=sy-o.hh;path(sd,2.5,()=>c.roundRect(hx-8,sy-14,15,13,3));o.head(hx,h,sk,sd);
 const H=limb(L+w*.7,sy+6,P.hf[0],P.hf[1],o.arm,o.centered&&!f.act&&Math.abs(f.vx)>1?.5:1,o.aw+1,o.bare?sk:o.top);o.hand?.(H);ball(H[0],H[1],o.hr+1,o.glove||sk);
}
const lip=(f,hx,h,col=INK)=>{c.strokeStyle=col;c.lineWidth=2.8;c.beginPath();if(f.act||f.cheer)c.ellipse(hx+8,h+14,4.5,3.6,0,0,7);else{c.moveTo(hx+3,h+14);c.lineTo(hx+13,h+13)}c.stroke()};
function kuro(f,P){const v=f.alt,hr=v?'#6a5140':'#322d40';
 human(f,P,{sk:'#f3cda8',sd:'#d8a981',sy:-108,hy:-58,w:15,ww:11,arm:30,leg:31,aw:9,lw:11,hr:7,hh:27,top:v?'#6b2f3a':'#2a2c3a',td:v?'#4a1d26':'#191a24',pt:'#3b3e50',pd:'#2a2c3a',shoe:'#e8e8f0',fl:25,
  chest(L,sy,hy){path(v?'#833c49':'#393c4e',2,()=>{c.moveTo(L-9,sy-4);c.quadraticCurveTo(L+2,sy+8,L+13,sy-3);c.quadraticCurveTo(L+3,sy+1,L-9,sy-4)});c.strokeStyle='#11121a';c.lineWidth=2;c.beginPath();c.moveTo(L+3,sy+4);c.lineTo(3,hy+3);c.stroke()},
  head(x,h,sk){path(sk,3,()=>c.roundRect(x-15,h-18,32,40,14));
   eyes(x+6,h,7.5,f);path('#17161d',2.5,()=>{c.moveTo(x-9,h+5);c.quadraticCurveTo(x+6,h+2,x+19,h+6);c.lineTo(x+17,h+17);c.quadraticCurveTo(x+8,h+26,x-2,h+20);c.closePath()});c.strokeStyle='#4a4957';c.lineWidth=1.6;c.beginPath();c.moveTo(x+1,h+11);c.lineTo(x+16,h+11);c.moveTo(x+2,h+16);c.lineTo(x+14,h+16);c.stroke();c.strokeStyle='#17161d';c.lineWidth=2;c.beginPath();c.moveTo(x-8,h+7);c.lineTo(x-14,h+1);c.stroke();
   path(hr,3,()=>{c.moveTo(x-18,h+7);c.quadraticCurveTo(x-30,h-31,x+1,h-32);c.quadraticCurveTo(x+31,h-31,x+22,h-2);c.lineTo(x+18,h-9);c.lineTo(x+15,h-6);c.lineTo(x+10,h-10);c.lineTo(x+5,h-6);c.lineTo(x,h-10);c.lineTo(x-5,h-5);c.lineTo(x-9,h-9);c.lineTo(x-11,h+7);c.quadraticCurveTo(x-15,h+11,x-18,h+7)});c.strokeStyle='#ffffff38';c.lineWidth=3;c.beginPath();c.moveTo(x-11,h-20);c.quadraticCurveTo(x+2,h-27,x+14,h-19);c.stroke();
   for(const e of[x-1.5,x+13.5])path('',4.6,()=>c.ellipse(e,h+1,7.2,6.4,0,0,7));c.strokeStyle='#dfe4f2';c.lineWidth=2.2;for(const e of[x-1.5,x+13.5]){c.beginPath();c.ellipse(e,h+1,7.2,6.4,0,0,7);c.stroke()}c.beginPath();c.moveTo(x-9,h);c.lineTo(x-14,h-1);c.stroke()}})}
/* 刀の向き：構え、上段斬り、下段斬り */
function sword(f,H){const A=f.act,t=A?A.t:0;let a=-1.05,cut=0;if(f.guard)a=-1.9;if(A){if(A.k==='p'){const k=clamp((t-7)/5,0,1);a=lerp(-2.5,.35,k);cut=t>8&&t<17?1:0}else if(A.k==='k'){const k=clamp((t-8)/5,0,1);a=lerp(2.7,.08,k);cut=t>9&&t<18?2:0}else if(A.k==='x')a=-1.57;else a=.9}
 if(cut){c.save();c.globalAlpha=.75*(1-(t-9)/10);c.fillStyle='#fff';c.beginPath();if(cut===1){c.arc(H[0]-26,H[1]-6,84,-1.5,.35);c.arc(H[0]-36,H[1]-10,72,.35,-1.5,true)}else{c.ellipse(H[0]-20,H[1]+2,84,20,0,-.9,1.1);c.ellipse(H[0]-34,H[1]+1,72,11,0,1.1,-.9,true)}c.fill();c.restore()}
 c.save();c.translate(H[0],H[1]);c.rotate(a);path('#e8eef2',2.5,()=>{c.moveTo(8,-3.5);c.quadraticCurveTo(44,-7,76,2);c.quadraticCurveTo(44,3,8,3.5);c.closePath()});path('#ffc62b',2,()=>c.roundRect(5,-8,5,16,2));path('#2b2440',2,()=>c.roundRect(-15,-3.5,20,7,3));c.restore()}
function taka(f,P){const v=f.alt;c.save();c.scale(1.12,.94);
 human(f,P,{sk:'#e2a578',sd:'#bd7f55',sy:-94,hy:-50,w:27,ww:20,arm:27,leg:26,aw:17,lw:19,hr:9.5,hh:25,top:v?'#3f6b52':'#e9e2d2',td:v?'#2c4d3b':'#c9bfa8',pt:v?'#4a3b2a':'#2d3a5c',pd:v?'#35291c':'#1f2943',shoe:'#7a5a3a',fl:28,
  chest(L,sy,hy,sk){path(sk,2,()=>{c.moveTo(L-6,sy-6);c.lineTo(L+14,sy-5);c.lineTo(L*.5+4,sy+22);c.closePath()});path('#7a1f1a',2.5,()=>c.roundRect(-22,hy-6,43,11,3));path('#7a1f1a',2.5,()=>{c.moveTo(10,hy+4);c.lineTo(17,hy+22);c.lineTo(8,hy+20);c.closePath()})},
  head(x,h,sk,sd){path('#1d1818',2.5,()=>{c.moveTo(x-10,h-22);c.quadraticCurveTo(x-24,h-42,x-34,h-30);c.quadraticCurveTo(x-26,h-22,x-14,h-14)});path(sk,3,()=>c.roundRect(x-20,h-18,41,41,13));path(sk,2.5,()=>c.ellipse(x-16,h+4,4.5,6.5,0,0,7));
   path('#1d1818',2.5,()=>{c.moveTo(x-21,h+1);c.quadraticCurveTo(x-25,h-25,x,h-27);c.quadraticCurveTo(x+24,h-26,x+22,h-7);c.quadraticCurveTo(x+4,h-15,x-13,h-7);c.closePath()});path('#c9281c',2.5,()=>{c.moveTo(x-21,h-9);c.quadraticCurveTo(x+2,h-18,x+22,h-10);c.lineTo(x+22,h-4);c.quadraticCurveTo(x+2,h-11,x-21,h-2);c.closePath()});
   eyes(x+7,h+4,8,f);if(!(f.stun>0||f.down)){c.strokeStyle='#1d1818';c.lineWidth=5;c.beginPath();c.moveTo(x-7,h-3);c.lineTo(x+4,h);c.moveTo(x+9,h);c.lineTo(x+20,h-3);c.stroke()}
   path('#1d1818',0,()=>{c.moveTo(x-6,h+20);c.quadraticCurveTo(x+8,h+32,x+18,h+19);c.quadraticCurveTo(x+8,h+24,x-6,h+20)});lip(f,x,h)},hand:H=>sword(f,H)});c.restore()}
function yaju(f,P){const v=f.alt;
 human(f,P,{sk:'#dc9f6c',sd:'#b97a4b',bare:1,sy:-94,hy:-50,w:23,ww:15,arm:26,leg:26,aw:14.5,lw:15,hr:9.5,hh:26,top:v?'#c9d2da':'#23262e',td:'#111',pt:v?'#7a2f2f':'#2f5d8a',pd:v?'#5a2020':'#22456a',shoe:'#f2f2f2',fl:27,
  chest(L,sy,hy,sk,sd){path(sk,2.5,()=>{c.moveTo(L-11,sy-7);c.quadraticCurveTo(L+2,sy+13,L+13,sy-7);c.closePath()});c.strokeStyle='#ffffff28';c.lineWidth=2.5;c.beginPath();c.moveTo(L-11,sy+15);c.quadraticCurveTo(L-2,sy+21,L+3,sy+15);c.quadraticCurveTo(L+9,sy+21,L+17,sy+14);c.stroke()},
  head(x,h,sk,sd){path(sk,3,()=>c.roundRect(x-17,h-19,36,42,13));path(sk,2.5,()=>c.ellipse(x-14,h+3,4.5,6.5,0,0,7));
   path('#17120f',2.5,()=>{c.moveTo(x-18,h-1);c.quadraticCurveTo(x-21,h-24,x+1,h-25);c.quadraticCurveTo(x+21,h-24,x+19.5,h-9);c.lineTo(x+13,h-13);c.lineTo(x-9,h-13);c.lineTo(x-13,h-1);c.closePath()});c.strokeStyle='#ffffff30';c.lineWidth=2.5;c.beginPath();c.moveTo(x-10,h-19);c.quadraticCurveTo(x+1,h-22,x+11,h-19);c.stroke();
   eyes(x+6,h+1,7.5,f);if(!(f.stun>0||f.down)){c.strokeStyle='#17120f';c.lineWidth=4.5;c.beginPath();c.moveTo(x-6,h-7);c.lineTo(x+4,h-5);c.moveTo(x+9,h-5);c.lineTo(x+18,h-8);c.stroke()}
   lip(f,x,h+1)},hand(H){const A=f.act;if(A&&(A.k==='x'?A.t>12&&A.t<64:A.k==='s'&&A.t>10&&A.t<24)){c.save();c.globalAlpha=.75;const z=26+Math.sin(G.frame*1.3)*5;const g=c.createRadialGradient(H[0]+6,H[1],4,H[0]+6,H[1],z);g.addColorStop(0,'#fff6c0');g.addColorStop(.5,'#ff9d1c');g.addColorStop(1,'#ff3a1c00');c.fillStyle=g;c.fillRect(H[0]-30,H[1]-36,72,72);c.restore()}}})}
function naru(f,P){const v=f.alt,on=f.pow>0,h1=v?'#3fae6a':'#ff7a1c',s1=on?'#1c1424':v?'#1f6f82':'#7a35a0',s2=on?'#0f0a14':v?'#154d5a':'#55226f';
 human(f,P,{sk:'#fbf6f0',sd:'#d9cfc8',sy:-98,hy:-53,w:19,ww:14,arm:27,leg:27,aw:12.5,lw:14,hr:8.5,hh:26,top:s1,td:s2,glove:'#fffaf0',pt:s1,pd:s2,shoe:on?'#8a1220':'#d92e1c',fl:33,
  chest(L,sy,hy){path('#fffaf0',2,()=>{c.moveTo(L-5,sy-7);c.lineTo(L+14,sy-6);c.lineTo(6,sy+27);c.closePath()});path(s2,2,()=>{c.moveTo(L-7,sy-7);c.lineTo(L-14,sy+7);c.lineTo(4,sy+30);c.lineTo(L-2,sy+2);c.closePath()});for(const y of[30,38])path('#ffc62b',1.5,()=>c.arc(5,sy+y,2.6,0,7));path(on?'#d9142a':'#ffc62b',2.5,()=>{const x=L+5,y=sy-1;c.moveTo(x,y);c.lineTo(x-13,y-8);c.lineTo(x-13,y+8);c.closePath();c.moveTo(x,y);c.lineTo(x+13,y-8);c.lineTo(x+13,y+8);c.closePath()});path('#d92e1c',2,()=>c.arc(L+5,sy-1,4,0,7))},
  head(x,h,sk){for(const[a,b,q]of[[-20,-6,12],[-23,6,10],[-15,-17,11]])path(h1,2.5,()=>c.arc(x+a,h+b,q,0,7));for(const[a,b,q]of[[19,-13,9],[23,-3,8]])path(h1,2.5,()=>c.arc(x+a,h+b,q,0,7));
   path(sk,3,()=>c.roundRect(x-17,h-21,37,44,16));
   if(on&&!(f.stun>0||f.down)){for(const e of[-1.5,14]){path('#1a0a12',2,()=>c.ellipse(x+e,h,6.5,5,0,0,7));path('#ff2a3c',0,()=>c.arc(x+e+1,h,3,0,7))}c.strokeStyle='#1a0a12';c.lineWidth=4;c.beginPath();c.moveTo(x-9,h-10);c.lineTo(x+4,h-5);c.moveTo(x+9,h-5);c.lineTo(x+20,h-10);c.stroke()}
   else{for(const e of[-1.5,14])path('#3b8fd8',0,()=>{c.moveTo(x+e,h-14);c.lineTo(x+e+5,h);c.lineTo(x+e,h+13);c.lineTo(x+e-5,h);c.closePath()});eyes(x+6,h,7.8,f)}
   path('#e8182c',2.5,()=>c.arc(x+9,h+7,5.5,0,7));path('#d92e1c',2,()=>{c.moveTo(x-4,h+13);c.quadraticCurveTo(x+8,h+19,x+18,h+12);c.quadraticCurveTo(x+9,h+(f.act||f.cheer?28:23),x-4,h+13)})}})}
/* 八つ橋：人の顔をした猫。human を .7 倍で使い、頭だけ大きくする */
function neko(f,P){const v=f.alt,F1=v?'#8d93a3':'#c98a4a',F2=v?'#626878':'#8f5626',F3=v?'#e6e9f0':'#f6e2c0';c.save();c.scale(.7,.7);
 {const w=Math.sin(G.frame*.07)*10;for(const[lw,q]of[[19,INK],[13,F1]]){c.strokeStyle=q;c.lineWidth=lw;c.beginPath();c.moveTo(-14,-48);c.bezierCurveTo(-48,-40,-62,-70,-50+w*.4,-98+w*.5);c.stroke()}c.strokeStyle=F2;c.lineWidth=13;c.beginPath();c.moveTo(-53+w*.3,-84);c.lineTo(-50+w*.4,-98+w*.5);c.stroke()}
 human(f,P,{sk:F1,sd:F2,bare:1,glove:F3,sy:-88,hy:-46,w:21,ww:19,arm:24,leg:23,aw:15,lw:16,hr:11,hh:38,top:F1,td:F2,pt:F1,pd:F2,shoe:F3,fl:28,
  chest(L,sy,hy){path(F3,0,()=>c.ellipse(L*.5+5,(sy+hy)/2+4,12,19,0,0,7));path('#d92e1c',2.5,()=>{c.moveTo(L-17,sy-5);c.quadraticCurveTo(L+2,sy+5,L+20,sy-5);c.lineTo(L+6,sy+17);c.closePath()});path('#ffc62b',2,()=>c.arc(L+5,sy+3,5,0,7))},
  head(x,h){for(const[a,b,q]of[[-31,-11,-1],[31,13,1]]){path(F1,3,()=>{c.moveTo(x+a,h-10);c.lineTo(x+a-q*-3,h-49);c.lineTo(x+b,h-27);c.closePath()});path('#f2a7a0',0,()=>{c.moveTo(x+a*.86,h-20);c.lineTo(x+a*.98,h-40);c.lineTo(x+b*1.25,h-27);c.closePath()})}
   path(F1,3,()=>c.ellipse(x,h,36,32,0,0,7));c.strokeStyle=F2;c.lineWidth=5;for(const a of[-9,0,9]){c.beginPath();c.moveTo(x+a+3,h-30);c.lineTo(x+a*.7+3,h-20);c.stroke()}for(const y of[-2,9]){c.beginPath();c.moveTo(x-35,h+y);c.lineTo(x-26,h+y+1);c.stroke()}
   path('#f1c39c',2.5,()=>{c.moveTo(x-18,h-6);c.quadraticCurveTo(x-14,h-20,x+7,h-19);c.quadraticCurveTo(x+31,h-19,x+31,h);c.quadraticCurveTo(x+29,h+25,x+6,h+26);c.quadraticCurveTo(x-19,h+24,x-18,h-6)});
   eyes(x+8,h,8.4,f);if(!(f.stun>0||f.down)){c.strokeStyle='#4a2c18';c.lineWidth=3.6;c.beginPath();c.moveTo(x-8,h-12);c.quadraticCurveTo(x-1,h-15,x+5,h-11);c.moveTo(x+12,h-11);c.quadraticCurveTo(x+18,h-15,x+25,h-12);c.stroke()}
   path('#dc9c74',2,()=>{c.moveTo(x+9,h+3);c.quadraticCurveTo(x+16,h+11,x+9,h+12);c.quadraticCurveTo(x+4,h+12,x+5,h+8)});c.strokeStyle=INK;c.lineWidth=2.6;c.beginPath();if(f.act||f.cheer)c.ellipse(x+9,h+18,5.5,3.8,0,0,7);else{c.moveTo(x-1,h+16);c.quadraticCurveTo(x+4,h+21,x+9,h+17);c.quadraticCurveTo(x+14,h+21,x+20,h+16)}c.stroke();
   c.lineWidth=1.8;for(const[a,b]of[[-1,8],[-1,13]]){c.beginPath();c.moveTo(x-13,h+b);c.lineTo(x-42,h+b-4+(b-8)*1.4);c.moveTo(x+27,h+b);c.lineTo(x+52,h+b-4+(b-8)*1.4);c.stroke()}}});c.restore()}
/* 八つ橋のスタンド：甲冑を着た大きな猫の霊。別の板に描いてから薄く重ねる */
let sc2=null;
function spirit(f){if(!sc2){sc2=document.createElement('canvas');sc2.width=sc2.height=520}
 const q=sc2.getContext('2d'),b=c,A=f.act,t=A?A.t:0,F=G.frame,on=A&&(A.k==='p'||A.k==='k'),C1='#5fd6d0',C2='#2f8fa0',C3='#d8fffa',lean=on?12:0;
 q.setTransform(1,0,0,1,0,0);q.clearRect(0,0,520,520);q.setTransform(2,0,0,2,190,440);q.lineJoin=q.lineCap='round';c=q;
 path(C2,3,()=>{c.moveTo(-24,-92);c.quadraticCurveTo(-34,-50,-14+Math.sin(F*.12)*6,-22);c.quadraticCurveTo(-26+Math.sin(F*.1)*9,-6,-40+Math.sin(F*.09)*8,-4);c.quadraticCurveTo(6,2,18,-34);c.quadraticCurveTo(26,-60,26,-92);c.closePath()});
 const arm=(x,y,X,Y,k)=>{const H=limb(x,y,X,Y,36,1,19,k?C1:C2);path(k?C3:C1,3,()=>c.roundRect(H[0]-13,H[1]-13,27,26,9));for(const e of[-5,3])path('',2,()=>{c.moveTo(H[0]+13,H[1]+e);c.lineTo(H[0]+5,H[1]+e)})},B=Math.sin(F*.09)*3,al=on?F%3:0;
 if(A&&A.k==='k'){arm(-18,-116,-34,-96,0);const u=t<6?0:1;limb(4,-66,u?74:30,u?-58:-34,38,-1,22,C1);path(C3,3,()=>c.roundRect((u?74:30)-10,(u?-58:-34)-14,34,24,9))}
 else if(on){arm(-14,-116,56+al*9,-128+al*22,0);arm(-6,-112,60,-70-al*10,0)}else arm(-18,-116,24,-92+B,0);
 path(C1,3,()=>{c.moveTo(-32+lean,-122);c.quadraticCurveTo(0+lean,-140,34+lean,-122);c.quadraticCurveTo(34,-92,20,-66);c.lineTo(-20,-66);c.quadraticCurveTo(-34,-92,-32+lean,-122)});path('#2a5f86',2.5,()=>{c.moveTo(-22+lean,-122);c.lineTo(25+lean,-122);c.lineTo(17,-80);c.lineTo(-15,-80);c.closePath()});path('#ffd84a',2.5,()=>c.arc(3+lean*.5,-102,8,0,7));for(const x of[-36,24])path('#2a5f86',2.5,()=>c.ellipse(x+6+lean,-121,15,11,x<0?-.4:.4,0,7));
 const x=6+lean*1.3,h=-154+B*.5;for(const[a,z]of[[-24,-1],[24,1]])path(C1,3,()=>{c.moveTo(x+a,h-8);c.lineTo(x+a+z*4,h-42);c.lineTo(x+a-z*20,h-22);c.closePath()});path(C1,3,()=>c.ellipse(x,h,28,25,0,0,7));path('#2a5f86',2.5,()=>{c.moveTo(x-28,h-4);c.quadraticCurveTo(x-24,h-28,x,h-28);c.quadraticCurveTo(x+25,h-28,x+28,h-6);c.quadraticCurveTo(x+2,h-16,x-28,h-4)});path('#ffd84a',2,()=>{c.moveTo(x-9,h-20);c.quadraticCurveTo(x+4,h-30,x+4,h-46);c.quadraticCurveTo(x+9,h-30,x+19,h-20);c.closePath()});
 for(const e of[-3,14])path('#fff36b',2.5,()=>{c.moveTo(x+e-7,h-3);c.lineTo(x+e+7,h);c.lineTo(x+e,h+6);c.closePath()});c.strokeStyle=INK;c.lineWidth=2.6;c.beginPath();c.moveTo(x-3,h+13);c.lineTo(x+2,h+10);c.lineTo(x+7,h+14);c.lineTo(x+12,h+10);c.lineTo(x+18,h+13);c.stroke();
 if(!(A&&A.k==='k'))arm(20+lean,-114,on?(t<3?20:78):46,on?-104+(1-al)*12:-104+B,1);
 c=b;c.save();c.translate(standX(f),f.y-10+Math.sin(F*.08)*4);c.scale(f.face,1);c.globalAlpha=(f.stand<60&&F%10<5?.4:.84)*Math.min(1,(STAND-f.stand+4)/14);c.drawImage(sc2,-95,-220,260,260);c.restore()}
/* お嬢：がっしりした体にドレス。杖の先に紫の玉 */
function cane(f,H){const A=f.act,t=A?A.t:0;let a=-1.2,cut=0,z=6.5;if(f.guard)a=-1.75;if(f.down)a=.6;
 if(A){if(A.k==='p')a=t<8?-.5:.02;else if(A.k==='k'){const k=clamp((t-10)/4,0,1);a=lerp(2.5,.42,k);cut=t>10&&t<19?2:0}else if(A.k==='s'){const k=clamp((t-11)/3,0,1);a=lerp(-1.9,.25,k);cut=t>11&&t<20?1:0;z=9}else{const k=clamp((t-30)/5,0,1);a=lerp(-1.5,.12,k);z=t<31?7+t*.42:8}}
 if(cut){c.save();c.globalAlpha=.6;c.fillStyle='#d9b0ff';c.beginPath();if(cut===1){c.arc(H[0]-24,H[1],86,-1.3,.3);c.arc(H[0]-34,H[1]-4,72,.3,-1.3,true)}else{c.ellipse(H[0]-18,H[1]+16,82,18,0,-.9,1.1);c.ellipse(H[0]-32,H[1]+15,70,10,0,1.1,-.9,true)}c.fill();c.restore()}
 c.save();c.translate(H[0],H[1]);c.rotate(a);path('#5b2f1c',2.5,()=>c.roundRect(-24,-3.6,82,7.2,3));path('#ffc62b',2,()=>c.roundRect(48,-6,9,12,2));path('#ffc62b',2,()=>c.roundRect(-28,-5,8,10,2));
 if(z>7){const g=c.createRadialGradient(65,0,2,65,0,z*3.2);g.addColorStop(0,'#fff');g.addColorStop(.35,'#c07aff');g.addColorStop(1,'#8a2be200');c.fillStyle=g;c.fillRect(65-z*3.2,-z*3.2,z*6.4,z*6.4)}path('#a850f0',2.5,()=>c.arc(64,0,Math.min(z,13),0,7));path('#f0d8ff',0,()=>c.arc(61.5,-2.6,2.3,0,7));c.restore()}
function ojou(f,P){const v=f.alt,h1=v?'#e58aa8':'#f2c64a',h2=v?'#b85a7c':'#c9962a',d1=v?'#2f6f8f':'#7a3fa8',d2=v?'#1f4c66':'#552680';
 const drill=(x,y,k)=>{for(let i=4;i>=0;i--)path(i%2?h2:h1,2.5,()=>c.ellipse(x+Math.sin(G.frame*.06+i*.5)*i*.5*k,y+i*11,10.5-i*1.5,8,.35*k,0,7))};
 human(f,P,{sk:'#f6cda8',sd:'#d9a47e',bare:1,sy:-97,hy:-54,w:28,ww:17,arm:27,leg:27,aw:17,lw:14,hr:9,hh:26,top:d1,td:d2,glove:'#fffaf0',pt:'#fffaf0',pd:'#e0d6cc',shoe:'#4a1f2b',fl:26,
  chest(L,sy,hy,sk){const k=clamp((P.ff[0]+P.fb[0])*.3,-14,14),a=Math.min(P.fb[0],P.ff[0])*.5-20,b=Math.max(P.fb[0],P.ff[0])*.5+21,y=-15+P.d*.4;path('#fffaf0',2.5,()=>{c.moveTo(-15,hy);c.lineTo(a-2+k*.2,y+7);c.quadraticCurveTo((a+b)/2,y+15,b+2+k*.2,y+6);c.lineTo(16,hy);c.closePath()});
   path(d1,3,()=>{c.moveTo(-16,hy-3);c.quadraticCurveTo(-20,hy+18,a,y);for(let i=1;i<=5;i++){const x0=lerp(a,b,(i-.5)/5),x1=lerp(a,b,i/5);c.quadraticCurveTo(x0,y+9,x1,y)}c.quadraticCurveTo(21,hy+18,17,hy-3);c.closePath()});c.strokeStyle=d2;c.lineWidth=2.4;c.beginPath();c.moveTo(-5,hy+5);c.lineTo(-10,y-3);c.moveTo(7,hy+5);c.lineTo(12,y-3);c.stroke();
   path('#fffaf0',2.5,()=>{c.moveTo(L-14,sy-7);c.quadraticCurveTo(L+3,sy+10,L+18,sy-6);c.quadraticCurveTo(L+15,sy+17,L+3,sy+18);c.quadraticCurveTo(L-11,sy+16,L-14,sy-7)});path(sk,2,()=>{c.moveTo(L-8,sy-8);c.lineTo(L+13,sy-8);c.quadraticCurveTo(L+3,sy+7,L-8,sy-8)});path('#d92e1c',2,()=>{c.moveTo(L+4,sy+9);c.lineTo(L-7,sy+3);c.lineTo(L-7,sy+15);c.closePath();c.moveTo(L+4,sy+9);c.lineTo(L+15,sy+3);c.lineTo(L+15,sy+15);c.closePath()});path('#ffc62b',2.5,()=>c.roundRect(-17,hy-7,34,9,3))},
  head(x,h,sk,sd){drill(x-23,h+3,1);path(h1,3,()=>c.ellipse(x-3,h-5,25,25,0,0,7));path(sk,3,()=>c.roundRect(x-15,h-17,35,39,15));path(sk,2.5,()=>c.ellipse(x-13,h+4,4,6,0,0,7));path('#a850f0',1.5,()=>c.arc(x-13,h+12,3,0,7));
   eyes(x+6,h+1,8,f);if(!(f.stun>0||f.down)){c.strokeStyle=INK;c.lineWidth=2.6;c.beginPath();for(const e of[x-7,x+8]){c.moveTo(e-1,h-5);c.lineTo(e-5,h-8);c.moveTo(e+2,h-7);c.lineTo(e,h-11)}c.stroke();c.strokeStyle=h2;c.lineWidth=3;c.beginPath();c.moveTo(x-8,h-10);c.lineTo(x+2,h-8);c.moveTo(x+9,h-8);c.lineTo(x+18,h-11);c.stroke()}
   path(h1,2.5,()=>{c.moveTo(x-19,h+2);c.quadraticCurveTo(x-24,h-29,x+3,h-30);c.quadraticCurveTo(x+27,h-28,x+22,h-3);c.quadraticCurveTo(x+16,h-10,x+13,h-15);c.quadraticCurveTo(x+4,h-6,x-4,h-15);c.quadraticCurveTo(x-10,h-8,x-19,h+2)});path('#a850f0',2.5,()=>{c.moveTo(x-9,h-28);c.lineTo(x-25,h-39);c.lineTo(x-24,h-20);c.closePath();c.moveTo(x-9,h-28);c.lineTo(x+7,h-39);c.lineTo(x+6,h-20);c.closePath()});path('#ffc62b',2,()=>c.arc(x-9,h-28,4,0,7));
   c.strokeStyle='#c0305a';c.lineWidth=3;c.beginPath();if(f.act||f.cheer)c.ellipse(x+8,h+14,5.5,4,0,0,7);else{c.moveTo(x+2,h+13);c.quadraticCurveTo(x+9,h+18,x+15,h+12)}c.stroke()},hand:H=>cane(f,H)})}
/* お嬢の波動 */
function wave(s,k){const d=Math.sign(s.vx)||1,q=Math.min(1,(s.r+3)/7);c.save();c.translate(s.x,s.y);c.scale(d*k*q,k*q);c.globalAlpha=.4;path('#7a1fd0',0,()=>c.ellipse(-24,0,62,50,0,0,7));c.globalAlpha=.9;
 for(const[w,x,col]of[[50,30,'#8a2be2'],[34,26,'#c07aff'],[17,23,'#fbeeff']]){c.fillStyle=col;c.beginPath();c.moveTo(-26,-w-14);c.quadraticCurveTo(x*2+18,0,-26,w+14);c.quadraticCurveTo(x*.5+Math.sin(s.r*.9)*5,0,-26,-w-14);c.fill()}
 c.strokeStyle='#e8c8ff';c.lineWidth=3;for(let i=0;i<3;i++){const y=(i-1)*34+Math.sin(s.r+i)*8;c.beginPath();c.moveTo(-30,y);c.lineTo(-52,y-7);c.lineTo(-64,y+6);c.lineTo(-88,y);c.stroke()}c.restore()}
/* 落雷：前ぶれは足元の光、落ちた瞬間はギザギザの柱 */
function bolt(s){const t=s.r;if(t<BOLT){const k=t/BOLT;c.save();c.globalAlpha=.35+.45*k;path('#ffe76a',0,()=>c.ellipse(s.x,2,42-10*k,9,0,0,7));c.strokeStyle='#fff';c.lineWidth=3;c.beginPath();c.ellipse(s.x,2,44*(1-k)+8,10*(1-k)+2,0,0,7);c.stroke();c.strokeStyle='#ffe76a';c.lineWidth=2.5;for(let i=0;i<3;i++){const x=s.x+(i-1)*20,y=-6-((t*2+i*17)%40);c.beginPath();c.moveTo(x,y);c.lineTo(x+5,y-8);c.lineTo(x-3,y-11);c.lineTo(x+3,y-20);c.stroke()}txt('！',s.x,-48-6*Math.sin(t*.3),26,'#ffe76a','center',6);c.restore();return}
 const e=(t-BOLT)/16;c.save();c.globalAlpha=1-e;for(const[w,col]of[[30,'#8a7aff'],[15,'#ffe76a'],[6,'#fff']]){c.strokeStyle=col;c.lineWidth=w*(1-e*.6);c.beginPath();c.moveTo(s.x+30,-480);for(let i=1;i<8;i++)c.lineTo(s.x+(i%2?-1:1)*(8+(s.x*7+i*13)%17)*(1-i/9),-480+i*60);c.lineTo(s.x,0);c.stroke()}path('#fff',0,()=>c.ellipse(s.x,0,50*(1-e)+10,12,0,0,7));c.restore()}
function hawk(x,y,k,d,dive){c.save();c.translate(x,y);c.scale(d*k,k);if(dive)c.rotate(.75);const w=dive?-.5:Math.sin(G.frame*.35);path('#6b4423',2.5,()=>{c.moveTo(-4,-2);c.quadraticCurveTo(-22,-14-w*20,-46,-8-w*26);c.quadraticCurveTo(-26,4-w*8,-6,6)});path('#8a5a30',2.5,()=>{c.moveTo(-20,2);c.lineTo(-36,-3);c.lineTo(-34,8);c.closePath();c.ellipse(0,2,20,8.5,.08,0,7)});path('#8a5a30',2.5,()=>{c.moveTo(6,-3);c.quadraticCurveTo(0,-18-w*22,-22,-20-w*30);c.quadraticCurveTo(-12,-2-w*6,-8,5)});path('#fffaf0',2.5,()=>c.arc(18,-3,8,0,7));path('#ffc62b',2,()=>{c.moveTo(24,-6);c.lineTo(34,-1);c.lineTo(24,2);c.closePath()});path(INK,0,()=>c.arc(20,-5,1.9,0,7));c.restore()}
/* ---------- アクセサリー ---------- ac：1 ぬいぐるみ、2 帽子、4 オーラ、8 コーヒー、16 翼、32 バイク、64 黒玉。ぬいぐるみとコーヒーは同じ手に持つので片方だけ。hat は帽子のつばの高さ */
function plush(x,y,k){c.save();c.translate(x,y);c.scale(k,k);path('#e8eef4',2.5,()=>{c.moveTo(-17,4);c.quadraticCurveTo(-28,-4,-29,5);c.quadraticCurveTo(-30,14,-17,10)});path('#f7fafc',2.5,()=>c.ellipse(0,2,20,13.5,-.12,0,7));path('#f7fafc',2.5,()=>c.arc(13,-7,12,0,7));path('#dfe7ee',2,()=>c.ellipse(4,13,8,4,.5,0,7));for(const e of[10,19])path(INK,0,()=>c.arc(e,-9,2.1,0,7));path(INK,0,()=>c.ellipse(15,-4,2.4,1.8,0,0,7));c.fillStyle='#ffb3b8';c.fillRect(5,-5,4,2.4);c.restore()}
function cap(x,y,k,a=0){c.save();c.translate(x,y);c.rotate(a);c.scale(k,k);path('#1f56c0',3,()=>{c.moveTo(-24,2);c.quadraticCurveTo(-26,-27,0,-28);c.quadraticCurveTo(25,-27,24,2);c.closePath()});path('#163f90',3,()=>{c.moveTo(8,3);c.quadraticCurveTo(30,-3,45,4);c.quadraticCurveTo(44,10,24,8);c.lineTo(-23,6);c.lineTo(-24,1);c.closePath()});c.fillStyle='#fff';c.font=`400 19px ${FONT}`;c.textAlign='center';c.fillText('D',4,-5);c.restore()}
const HAT={suzuki:[3,-133,1],egg:[6,-109,1.12],castella:[2,-108,.92],soto:[4,-142,1]};
/* 付けている物は1つの数で持つ。30個を超えたので、続きは 2の32乗の位から先を20個まで使う（ac2）。ビットの計算は下の32けたしか見ないので、付け外しは onAc・acOff、付いているかは acHas を使う */
const EKI=1<<28,KINF=1<<29,LOWM=(1<<30)-1,AC2=2**32,ac2=a=>Math.floor((a||0)/AC2)&0xfffff,HAKA=AC2,SHISHI=AC2*2,KAGAMI=AC2*4,HITSUJI=AC2*8,HAGO=AC2*16,NYF=AC2*32,KOS=['KO演出',0,0],acCut=x=>{x=+x>0?Math.min(Math.floor(+x),2**52-1):0;return(x&LOWM)+(ac2(x)&(63|KOS[2]))*AC2},acHas=(v,a)=>!!(v&a||ac2(v)&ac2(a)),slots=[['ペット',64|128|4096|65536,8],['頭',2|256|8192|1<<27,6],['胴体',4|16|16384|32768|524288|1<<20|1<<21|1<<23|1<<25],['足',32|512],['靴',1024],['手',1|8|2048|131072|262144|1<<22|1<<24|1<<26,16],['衣装',EKI,1],['枠',KINF,32],KOS],slot=a=>slots.find(x=>a&x[1]||ac2(a)&x[2]),acOff=(v,s)=>(v&LOWM&~s[1])+(ac2(v)&~s[2])*AC2,onAc=(v,a)=>acOff(v,slot(a))+a;
/* 相手に送る形：3.14までの版は、知らない番号が1つでも入っていると「全部付けている」と読んでしまう。なので前からの分（acTx）と、続きの位ぜんぶ（acHi）に分けて送り、受け取った側で合わせる（acRx）。知らない番号は acCut が落とす */
const acTx=v=>(v&LOWM)+(ac2(v)&63)*AC2,acHi=v=>ac2(v),acRx=(a,h)=>acCut(Number.isInteger(h)&&h>=0?(acCut(a)&LOWM)+(h&0xfffff)*AC2:a);
const NEWAC={
 [1<<20]:()=>{path('#7a4d28',3,()=>{c.moveTo(-15,-4);c.quadraticCurveTo(-22,20,0,21);c.quadraticCurveTo(22,20,15,-4);c.closePath()});box(-14,-9,28,7,'#a56d3c',2.5);for(const[x,y]of[[-5,8],[6,11]])path('#2fd67a',2,()=>{c.moveTo(x,y-6);c.lineTo(x+5,y);c.lineTo(x,y+6);c.lineTo(x-5,y);c.closePath()});const y=-16-Math.abs(Math.sin(G.frame*.1))*9;path('#5dffa0',2,()=>{c.moveTo(0,y-6);c.lineTo(5,y);c.lineTo(0,y+6);c.lineTo(-5,y);c.closePath()})},
 [1<<21]:()=>{const k=.75+.25*Math.sin(G.frame*.05);for(const d of[-1,1]){c.save();c.scale(d*k,1);path('#c92a2a',3,()=>c.rect(0,-18,24,36));path('#fff6dc',1.5,()=>c.rect(2,-14,18,28));c.fillStyle='#b98a5a';for(let y=-9;y<12;y+=6)c.fillRect(5,y,12,2);c.restore()}box(-2,-18,4,36,'#8a1a1a',1.5)},
 [1<<22]:()=>{box(-16,0,32,16,'#a5703f',2.5);box(-16,4,32,4,'#7a4d28',0);for(const[x,y,q]of[[-10,-6,'#ff7aa8'],[0,-13,'#ffd24a'],[10,-6,'#8ab8ff']]){c.strokeStyle='#3f9a4a';c.lineWidth=3;c.beginPath();c.moveTo(x,2);c.lineTo(x,y);c.stroke();for(let i=0;i<5;i++){const a=i*1.257+G.frame*.02;ball(x+Math.cos(a)*5,y+Math.sin(a)*5,3.4,q)}ball(x,y,2.6,'#fff')}},
 [1<<23]:()=>{c.rotate(-.5);box(-34,-7,68,14,'#b98048',3);box(-6,-7,12,14,'#8a5a30',2);sayGlow(0,0,18,'#ffe08a',.5+.4*Math.sin(G.frame*.08));for(const x of[-24,24])ball(x,0,2.5,'#5a3a20')},
 [1<<24]:()=>{box(-3,-2,6,22,'#2c2a38',2);path('#8f95a8',2.5,()=>c.arc(0,-10,10,0,7));c.strokeStyle='#5a5f72';c.lineWidth=1.5;for(const x of[-4,0,4]){c.beginPath();c.moveTo(x,-18);c.lineTo(x,-2);c.stroke()}ball(0,6,2.6,G.frame%20<10?'#5dff8a':'#1c7a3a')},
 [1<<25]:()=>{c.rotate(Math.sin(G.frame*.07)*.16);path('#4a8fe0',2.5,()=>{c.moveTo(-20,-10);c.lineTo(20,-10);c.lineTo(20,-3);c.arc(20,0,3,-1.57,1.57,true);c.lineTo(20,10);c.lineTo(-20,10);c.closePath()});c.fillStyle='#d8ebff';c.fillRect(-13,-4,20,3);c.fillRect(-13,2,14,3)},
 [1<<26]:()=>{c.rotate(.2);path('#2a3a8a',2.5,()=>{c.moveTo(0,10);c.arc(0,10,30,-2.4,-.74);c.closePath()});for(let i=0;i<5;i++){const a=-2.2+i*.31;ball(Math.cos(a)*21,10+Math.sin(a)*21,(i+(G.frame>>4))%2?2.6:1.8,'#ffe76a')}},
 [1<<27]:()=>{path('#262b3a',2.5,()=>{c.moveTo(-15,2);c.quadraticCurveTo(-18,-12,0,-14);c.quadraticCurveTo(18,-12,15,2);c.closePath()});box(-15,-2,30,5,'#e0a52c',2);path('#1a1e2a',2.5,()=>c.ellipse(5,5,15,4,0,0,7));ball(0,-7,3.4,'#ffc93a')},
 [EKI]:()=>{box(-14,-6,28,24,'#2f3a66',2.5);for(const y of[0,7,14])ball(0,y,2.2,'#ffc93a');NEWAC[1<<27].call();},
 [KINF]:()=>{c.lineWidth=7;c.strokeStyle=INK;c.strokeRect(-20,-20,40,40);c.lineWidth=4;c.strokeStyle='#ffcf3a';c.strokeRect(-20,-20,40,40);box(-6,-26,12,10,'#ffcf3a',2)}
};
/* ---------- 正月の着せ替え（2027年・ひつじ年） ---------- 見た目だけ。当たり判定や強さには関わらない */
/* 頭：原点は帽子のつばの高さ */
function nyHead(f){const q=ac2(f.ac);if(q&4)kagami(f.y<0?Math.min(9,-f.y*.12):0);if(q&2)shishi(f.act?Math.abs(Math.sin(G.frame*.55))*7:G.frame%110<14?Math.abs(Math.sin(G.frame*.45))*4:0)}
function kagami(up=0){c.save();c.translate(0,-15);path('#d8342a',2.5,()=>c.roundRect(-23,-3,46,6,2));for(const[y,w,h]of[[-9,20,8.5],[-22,14.5,7.5]]){path('#fffdf6',2.8,()=>c.ellipse(0,y,w,h,0,0,7));path('#e4e0d4',0,()=>c.ellipse(1,y+h*.52,w*.72,h*.3,0,0,7))}
 for(const d of[-1,1])path('#fff',1.6,()=>{c.moveTo(d*17,0);c.lineTo(d*25,3);c.lineTo(d*20,7);c.lineTo(d*28,11);c.lineTo(d*21,13);c.lineTo(d*14,2);c.closePath()});
 c.translate(0,-up);path('#ff9a1f',2.5,()=>c.ellipse(0,-34,8,7,0,0,7));path('#ffd08a',0,()=>c.ellipse(-3,-36.5,2.4,1.6,-.5,0,7));path('#3f9a3a',1.8,()=>{c.moveTo(0,-41);c.quadraticCurveTo(5,-50,13,-46);c.quadraticCurveTo(9,-39,0,-41)});c.restore()}
/* 獅子舞：open は口の開き */
function shishi(open=0){c.save();c.translate(1,-3);
 path('#1f7d4a',2.8,()=>{c.moveTo(-20,-34);c.quadraticCurveTo(-46,-30,-45,2);c.quadraticCurveTo(-44,22,-54,34);c.quadraticCurveTo(-36,36,-29,20);c.quadraticCurveTo(-24,6,-22,-2);c.closePath()});c.strokeStyle='#fff';c.lineWidth=2.2;for(const[x,y]of[[-34,-14],[-38,10]]){c.beginPath();c.arc(x,y,4.5,0,5);c.stroke()}
 path('#a81a14',2.8,()=>c.roundRect(-20,-10+open,45,11,4));path('#fff1c4',1.4,()=>c.rect(-13,-12+open,36,4));
 path('#d9261c',3,()=>{c.moveTo(-23,-10);c.lineTo(-25,-32);c.quadraticCurveTo(-20,-47,2,-47);c.quadraticCurveTo(24,-46,27,-28);c.lineTo(28,-10);c.closePath()});path('#fff1c4',1.4,()=>c.rect(-14,-12,40,4.5));c.strokeStyle=INK;c.lineWidth=1.3;c.beginPath();for(let x=-7;x<26;x+=7){c.moveTo(x,-12);c.lineTo(x,-7.5)}c.stroke();
 for(const x of[-3,16]){path('#ffd24a',2,()=>c.ellipse(x,-29,7.5,8,0,0,7));path('#fff',0,()=>c.ellipse(x+.5,-28.5,5,5.5,0,0,7));ball(x+2,-28,2.8,INK)}
 path('#1b1b22',0,()=>{c.moveTo(-12,-40);c.quadraticCurveTo(-2,-46,5,-38);c.lineTo(3,-36);c.quadraticCurveTo(-3,-40,-11,-36);c.closePath();c.moveTo(10,-38);c.quadraticCurveTo(18,-45,26,-37);c.lineTo(24,-34);c.quadraticCurveTo(18,-39,11,-36);c.closePath()});path('#ffc62b',2,()=>c.ellipse(10,-18,9,5,0,0,7));ball(7,-17,1.5,INK);ball(13,-17,1.5,INK);
 for(const x of[-19,20])path('#d9261c',2.2,()=>{c.moveTo(x-5,-42);c.lineTo(x+(x<0?-7:7),-54);c.lineTo(x+6,-42);c.closePath()});for(let i=0;i<5;i++)path('#fff',1.6,()=>c.arc(-10+i*5.5,-47+Math.abs(i-2)*1.6,4.2,0,7));c.restore()}
/* 羊：足もとのうしろをついて歩く。勝ったときは跳ねる */
function sheep(f){const x=clamp(f.x-60*f.face,24,W-24),mv=Math.abs(f.vx)>.6,hop=f.cheer||G.ph==='ko'&&f.hp>0&&!f.down?Math.abs(Math.sin(G.frame*.16))*22:mv?Math.abs(Math.sin(G.frame*.3))*3:0;c.save();c.translate(x,-hop);c.scale(f.face,1);path('#0003',0,()=>c.ellipse(0,1+hop,21,4,0,0,7));woolly(mv?Math.sin(G.frame*.3):0);c.restore()}
function woolly(s=0){for(const[x,d]of[[-10,1],[-4,-1],[6,1],[11,-1]])box(x-2,-9,4.5,9+d*s*1.6,'#4a3a34',1.8);for(const[p,w]of[[INK,2.6],['#fffaf0',0]])for(const[x,y,r]of[[-14,-17,7.5],[-9,-25,8],[1,-27,8.5],[9,-22,8],[8,-14,7.5],[-3,-12,8],[-12,-12,7]]){c.fillStyle=p;c.beginPath();c.arc(x,y,r+w,0,7);c.fill()}c.strokeStyle='#e3d8c4';c.lineWidth=1.8;for(const[x,y]of[[-9,-20],[1,-18],[-4,-26]]){c.beginPath();c.arc(x,y,3.4,.4,4.2);c.stroke()}
 path('#5a4640',2.4,()=>c.ellipse(17,-22,7.5,8.5,.15,0,7));for(let i=0;i<3;i++)path('#fffaf0',0,()=>c.arc(12+i*4,-31,3.8,0,7));for(const[x,y]of[[11,-24]]){path('#ffd98a',2,()=>c.arc(x,y,5.2,0,7));c.strokeStyle='#b3762a';c.lineWidth=1.6;c.beginPath();c.arc(x,y,2.6,.5,5);c.stroke()}ball(19,-24,1.8,'#fff');ball(19.4,-24,1.1,INK);path('#ff9aa8',0,()=>c.ellipse(21,-19,2,1.3,0,0,7));path('#e23a2a',1.6,()=>c.roundRect(9,-14,12,3.6,1.8));ball(16,-10,2.8,'#ffcf3a')}
/* 羽子板：パンチのとき、羽根が前へ飛ぶ */
function hagoita(f,P){const H=P.hb2||P.hb,A=f.act;c.save();c.translate(H[0],H[1]-3);c.rotate(A&&A.k==='p'?1.1:.8);c.scale(.82,.82);paddle();c.restore();if(A&&A.k==='p'&&A.t>3){const u=(A.t-3)/22;if(u<1){c.save();c.translate(P.hf[0]+18+u*120,P.hf[1]-8-Math.sin(u*3.1)*34);c.rotate(1.5+u*1.4);shuttle();c.restore()}}}
function paddle(){box(-3,2,6,17,'#c98d4a',2.2);path('#e9b56a',2.6,()=>{c.moveTo(-5,4);c.lineTo(-13,-34);c.lineTo(13,-34);c.lineTo(5,4);c.closePath()});path('#d8342a',0,()=>{c.moveTo(-10.5,-31);c.lineTo(10.5,-31);c.lineTo(7.5,-14);c.lineTo(-7.5,-14);c.closePath()});path('#fff4d0',0,()=>c.arc(0,-22.5,5.5,0,7));c.fillStyle='#2f7d3c';c.fillRect(-6,-11,12,3);c.fillStyle='#ffd24a';c.fillRect(-5.5,-7,11,2)}
function shuttle(){ball(0,6,3.6,'#1c1820');for(const[a,q]of[[-.6,'#ff5a7a'],[0,'#fff'],[.6,'#ffd24a']]){c.save();c.rotate(a);path(q,1.4,()=>c.ellipse(0,-5,3,8,0,0,7));c.restore()}}
/* 紋付きはかま：どのキャラでも、手足の位置に合わせて上から着せる。HK は [肩の高さ, 腰の高さ, 肩幅の半分]（背の高さに対する割合） */
const HK={egg:[.5,.27,.215],sei:[.5,.27,.2],pq:[.52,.29,.17],yatsu:[.5,.29,.165],taka:[.585,.31,.145],yaju:[.585,.31,.14]};
function haori(f,P){const C=CH[f.ch],T=C.tall/(C.sc||1),[a,b,w0]=HK[C.id]||[.585,.31,.125],d=P.d||0,l=P.l||0,sy=-T*a+d,hy=-T*b+d,w=T*w0,x0=l*.55,K='#17151d',ln=(L,q,wd)=>{c.strokeStyle=q;c.lineWidth=wd;c.beginPath();c.moveTo(L[0][0],L[0][1]);for(const p of L.slice(1))c.lineTo(p[0],p[1]);c.stroke()};c.save();if(C.sc)c.scale(C.sc,C.sc);c.lineCap='round';c.lineJoin='round';
 const sleeve=(h,x)=>{const s=[x,sy+w*.42],n=Math.hypot(h[0]-s[0],h[1]-s[1])||1,k=Math.max(.2,(n-w*.62)/n),e=[lerp(s[0],h[0],k),lerp(s[1],h[1],k)];ln([s,e],INK,w*.95+5);ln([s,e],K,w*.95);path(K,2.6,()=>{c.moveTo(lerp(s[0],e[0],.35),lerp(s[1],e[1],.35));c.lineTo(e[0]+w*.12,e[1]);c.lineTo(e[0]-w*.12,e[1]+w*.95);c.lineTo(lerp(s[0],e[0],.35)-w*.2,lerp(s[1],e[1],.35)+w*.85);c.closePath()});ln([[e[0]-w*.3,e[1]-w*.15],[e[0]+w*.2,e[1]+w*.2]],'#fffaf0',2)};
 sleeve(P.hb,x0-w*.55);
 for(const F of[P.fb,P.ff]){const fr=F===P.ff,hx=fr?w*.18:-w*.18,hm=hy-1,dx=F[0]-hx,dy=F[1]-hm,n=Math.hypot(dx,dy)||1,ux=dx/n,uy=dy/n,m=Math.max(6,n-3),ex=hx+ux*m,ey=Math.min(hm+uy*m,-1),pt=(q,e)=>e?[ex-uy*q*w*-1,Math.min(ey+ux*q*w*-1,-.5)]:[hx-uy*q*w*-1,hm+ux*q*w*-1];path(fr?'#8b8f9c':'#6f7380',2.8,()=>{c.moveTo(...pt(-.72));c.lineTo(...pt(.72));c.lineTo(...pt(.84,1));c.lineTo(...pt(-.84,1));c.closePath()});for(const q of[-.4,0,.4])ln([pt(q*.9),pt(q*1.1,1)],'#e6e8ee',1.6)}
 path(K,3,()=>{c.moveTo(x0-w*.72,sy+2);c.quadraticCurveTo(x0,sy-w*.22,x0+w*.8,sy+2);c.lineTo(w*1.06,hy+w*.5);c.lineTo(-w*1.08,hy+w*.5);c.closePath()});
 path('#fffaf0',0,()=>{c.moveTo(x0+w*.02,sy+1);c.lineTo(x0+w*.62,sy+1);c.lineTo(x0*.5+w*.36,hy-w*.1);c.closePath()});path('#8b8f9c',0,()=>{c.moveTo(x0*.6+w*.25,hy-w*.55);c.lineTo(x0*.6+w*.5,hy-w*.55);c.lineTo(w*.52,hy+w*.45);c.lineTo(w*.1,hy+w*.45);c.closePath()});ln([[x0+w*.02,sy+2],[x0*.4+w*.18,hy+w*.42]],'#5a5668',2);ln([[x0+w*.62,sy+2],[x0*.4+w*.56,hy+w*.42]],'#5a5668',2);
 const my=(sy+hy)/2+w*.12;ln([[x0*.7+w*.12,my],[x0*.7+w*.54,my]],'#fff',2.6);ball(x0*.7+w*.33,my+2,w*.17,'#fff');for(const q of[-.42,.8]){const cx=x0+w*q*.86,cy=sy+w*.5;ball(cx,cy,w*.15,'#ffd24a');ball(cx,cy,w*.07,K)}
 sleeve(P.hf,x0+w*.5);c.restore()}
/* 2027年フレーム：紅白のひもと金。x,y,w,h は枠の内がわ。skew は対戦の顔（ななめの枠）用、flip は左右を裏返して描く2P側で、字だけ元の向きにもどす */
function nyFrame(x,y,w,h,skew,flip){const p=()=>{c.beginPath();if(skew){c.moveTo(x,y);c.lineTo(x+w,y);c.lineTo(x+w-8,y+h);c.lineTo(x,y+h)}else c.rect(x,y,w,h);c.closePath()};p();c.lineWidth=4.5;c.strokeStyle='#e0301f';c.stroke();c.save();c.setLineDash([6,6]);c.lineDashOffset=-G.frame*.12;p();c.lineWidth=4.5;c.strokeStyle='#fffaf0';c.stroke();c.restore();p();c.lineWidth=1.2;c.strokeStyle='#ffcf3a';c.stroke();c.save();c.translate(w>150?x+w/2:x+w-(skew?9:4),y+h-3);const k=clamp(w/90,.62,1.25);c.scale(flip?-k:k,k);path('#ffcf3a',2,()=>c.roundRect(-15,-8,30,14,4));c.fillStyle='#a3170b';c.font='900 11px "M PLUS Rounded 1c",sans-serif';c.textAlign='center';c.fillText('2027',0,3);c.restore()}
Object.assign(NEWAC,{[HAKA]:()=>{path('#17151d',2.6,()=>{c.moveTo(-9,-22);c.lineTo(9,-22);c.lineTo(24,-6);c.lineTo(17,3);c.lineTo(12,-2);c.lineTo(12,8);c.lineTo(-12,8);c.lineTo(-12,-2);c.lineTo(-17,3);c.lineTo(-24,-6);c.closePath()});path('#fffaf0',0,()=>{c.moveTo(-4,-22);c.lineTo(4,-22);c.lineTo(0,-4);c.closePath()});path('#8b8f9c',2.4,()=>{c.moveTo(-11,8);c.lineTo(11,8);c.lineTo(16,24);c.lineTo(-16,24);c.closePath()});c.strokeStyle='#e6e8ee';c.lineWidth=1.6;for(const x of[-6,0,6]){c.beginPath();c.moveTo(x*.8,9);c.lineTo(x*1.5,23);c.stroke()}for(const x of[-9,9])ball(x,-13,2.4,'#ffd24a');ball(0,0,2.8,'#fff')},
 [SHISHI]:()=>{c.translate(5,20);c.scale(.8,.8);shishi(4)},[KAGAMI]:()=>{c.translate(0,38);kagami()},[HITSUJI]:()=>{c.translate(-1,19);c.scale(1.15,1.15);woolly()},[HAGO]:()=>{c.translate(-3,12);c.rotate(-.3);paddle();c.rotate(.3);c.translate(19,-22);shuttle()},[NYF]:()=>nyFrame(-19,-19,38,38)});
function whiteBall(r){ball8(0,0,r,true)}
function trinket(a){
 c.save();c.lineJoin='round';
 if(a===128)whiteBall(24);
 else if(a===256){for(const [co,w] of [['#b37412',7],['#fff88d',4]]){c.strokeStyle=co;c.lineWidth=w;c.beginPath();c.ellipse(0,0,23,7,-.1,0,7);c.stroke()}}
 else if(a===512){for(const x of [-16,16])ball(x,6,5,'#36dccd');path('#ff6e48',2,()=>c.roundRect(-29,-4,58,7,4))}
 else if(a===1024){path('#211440',2,()=>c.roundRect(-11,-7,27,12,4));c.fillStyle=grad(-6,5,'#ff5789','#ffff58','#47fff2');c.fillRect(-10,-4,25,8)}
 else if(a===2048){box(-15,-9,30,21,'#25233c',2);c.rotate(-.18);for(let i=-15;i<15;i+=5)box(i,-14,5,6,i%2?'#fff':'#222',.5);box(-11,-2,21,2,'#eee',0)}
 else if(a===4096){box(-7,-21,10,42,'#89b748',2);box(-22,-6,44,12,'#497b45',2);box(-21,-12,5,24,'#b8db66',2);box(7,-5,10,6,'#adffff',1)}
 else if(a===8192){path('#435887',3,()=>c.arc(0,6,24,Math.PI,2*Math.PI));box(-26,3,52,7,'#ffbb39',2);ball(0,-8,9,'#ffe456');path('#435887',0,()=>c.arc(4,-11,8,0,7))}
 else if(a===16384){for(const x of [-12,12]){box(x-2,0,4,23,'#985123',1);box(x-11,-11,22,19,'#efb066',2);box(x-6,-4,12,2,'#885222',0)}}
 else if(a===65536){box(-14,0,28,16,'#221634',2);box(-18,-3,36,6,'#cb3f54',2);ball(0,9,4,'#6affef');for(const d of [-1,1]){c.save();c.rotate(.34*d);box(d<0?-18:0,-16,18,10,'#fff1c4',1);box(d<0?-15:3,-12,12,1,'#af7348',0);c.restore()}}
 else if(a===131072){for(const x of [-12,0,12])ball(x,-4,6,x?'#68ed65':'#ff6528');path('#47e1f3',2,()=>c.arc(0,5,20,Math.PI,2*Math.PI));ball(0,-5,4,'#efffff')}
 else if(a===262144){ball(0,11,5,'#e69521');ball(0,-12,5,'#ffdb42');path('#ffd949',2,()=>{c.moveTo(-15,10);c.quadraticCurveTo(0,-35,15,10);c.closePath()});box(-16,7,32,5,'#ffac27',2)}
 else if(a===524288){box(-14,-13,28,26,'#d42b27',2);box(-14,-5,28,10,'#fff0c8',1);box(-6,-2,12,4,'#422021',0)}
 else if(NEWAC[a])NEWAC[a]();
 else if(a===32768){ball(0,-13,6,'#efb439');box(-11,-12,22,26,'#793926',2);box(-8,-9,16,19,'#ffb02f',1);box(-4,-7,8,15,'#fffca4',0)}
 else{ball(0,0,26,'#24213e');ball(0,0,13,'#fa9f43');txt('♫',1,1,24,'#fff','center',3)}
 c.restore()
}
function extras(f,P){
 const T=CH[f.ch].tall;
 function put(a,x,y,k=1){if(!acHas(f.ac,a))return;c.save();c.translate(x,y);c.scale(k,k);trinket(a);c.restore()}
 if(CH[f.ch].pic&&(f.ac&(2|256|8192|1<<27)||ac2(f.ac)&6)){
  c.save();neckFrame(f,P);
  const offset=0,oy=CH[f.ch].hatY||0;c.translate(0,oy);
  if(f.ac&2)cap(offset,-46,1.04);c.save();c.translate(offset,-31);c.scale(.94,.94);nyHead(f);c.restore();
  put(256,offset,-69);put(8192,offset,-50,1.08);put(1<<27,offset+15,-44,.72);c.restore()
 }else{put(256,P.l,-T-8+P.d);put(8192,P.l,-T+20+P.d);put(1<<27,P.l+12,-T+16+P.d,.72)}
 for(const[a,x,y,k]of[[1<<20,-20,-T*.36,.8],[1<<21,-34,-T*.52,.85],[1<<23,-20,-T*.5,.8],[1<<25,-30,-T*.44,.9]])put(a,x,y,k);for(const a of[1<<22,1<<24,1<<26])put(a,(P.hb2||P.hb)[0],(P.hb2||P.hb)[1]-8,.8);
put(512,0,-5,1.25);
 for(const [x,y] of [P.ff,P.fb])put(1024,x,y-4);
 put(65536,-58,-T*.67+5*Math.sin(G.frame*.06),.85);put(131072,(P.hb2||P.hb)[0],(P.hb2||P.hb)[1]-5,.74);put(262144,(P.hb2||P.hb)[0],(P.hb2||P.hb)[1]+7,.78);put(524288,-21,-T*.35,.75);
 put(2048,...(P.hb2||P.hb));put(4096,-59,-T*.77+6*Math.sin(G.frame*.06));put(16384,-31,-T*.52,.8);put(32768,-23,-T*.32,.74)
}

function wear(f,P){P=raise(f,P);const C=CH[f.ch],H=C.hat||HAT[C.id];c.save();if(C.sc)c.scale(C.sc,C.sc);if((f.ac&2)&&!C.pic)cap(H[0]+P.l*(C.id==='castella'?.86:1),H[1]+P.d,H[2],0);if(!C.pic&&ac2(f.ac)&6){c.save();c.translate(H[0]+P.l*(C.id==='castella'?.86:1),H[1]+P.d);c.scale(H[2],H[2]);nyHead(f);c.restore()}const HB=P.hb2||P.hb,x=HB[0]+(C.id==='egg'?-6:-2),y=HB[1];if(f.ac&8)coffee(x+3,y-9,1);else if(f.ac&1)plush(x,y+6,.95);c.restore()}
/* ハンバーガー屋さん風の紙カップ（ロゴなし） */
function coffee(x,y,k){c.save();c.translate(x,y);c.scale(k,k);path('#fffaf0',2.5,()=>{c.moveTo(-10,-11);c.lineTo(10,-11);c.lineTo(7.5,17);c.lineTo(-7.5,17);c.closePath()});path('#c9281c',2,()=>{c.moveTo(-9.4,-4);c.lineTo(9.4,-4);c.lineTo(8.2,9);c.lineTo(-8.2,9);c.closePath()});path('#7a4a28',1.5,()=>c.ellipse(0,2.6,3.2,4.6,.5,0,7));path('#3a2418',2.5,()=>c.roundRect(-12,-16,24,6,2));path('#3a2418',2,()=>c.roundRect(-9,-20,18,5,2));c.strokeStyle='#ffffffb0';c.lineWidth=2.4;c.beginPath();for(const a of[-4,4]){const q=Math.sin(G.frame*.08+a)*3;c.moveTo(a,-24);c.quadraticCurveTo(a+q+3,-30,a+q,-37)}c.stroke();c.restore()}
/* 黒玉：ユーザーの絵をなぞったもの。R は半径。円の外は何も描かない */
function ball8(x,y,R,inv=false){c.save();c.translate(x,y);c.lineJoin=c.lineCap='round';c.fillStyle=inv?'#fff':'#000';c.strokeStyle='#9a9a9a';c.lineWidth=Math.max(1.1,R*.018);c.beginPath();c.arc(0,0,R,0,7);c.fill();c.stroke();c.fillStyle=inv?'#000':'#fff';for(const[a,b,q]of[[-.409,-.195,.058],[.244,-.428,.06]]){c.beginPath();c.arc(a*R,b*R,Math.max(1.9,q*R),0,7);c.fill()}
 c.strokeStyle=inv?'#000':'#fff';c.lineWidth=Math.max(2.7,R*.088);const L=[[-.698,-.009],[-.505,.051],[-.291,.051],[.009,.019],[.244,-.103],[.405,-.285],[.531,-.527]];c.beginPath();c.moveTo(L[0][0]*R,L[0][1]*R);for(let i=1;i<L.length-1;i++){const e=i===L.length-2?L[i+1]:[(L[i][0]+L[i+1][0])/2,(L[i][1]+L[i+1][1])/2];c.quadraticCurveTo(L[i][0]*R,L[i][1]*R,e[0]*R,e[1]*R)}c.stroke();c.restore()}
/* 漆黒の翼（体のうしろ） */
function wings(k){const w=Math.sin(G.frame*.07)*.13;for(const[d,col]of[[1,'#17131f'],[-1,'#26202f']]){c.save();c.translate(d>0?2:-10,-92*k);c.rotate(d*(w-.05));c.scale(-d*k*(d>0?-.82:-1),k);path(col,3,()=>{c.moveTo(0,0);c.quadraticCurveTo(26,-52,78,-58);c.quadraticCurveTo(98,-48,96,-20);c.lineTo(84,-16);c.lineTo(90,8);c.lineTo(74,6);c.lineTo(76,30);c.lineTo(58,22);c.lineTo(54,44);c.lineTo(38,29);c.lineTo(28,44);c.quadraticCurveTo(10,28,0,14);c.closePath()});c.strokeStyle='#5b4f73';c.lineWidth=2.2;c.beginPath();c.moveTo(6,-2);c.quadraticCurveTo(34,-38,76,-46);for(const[a,b,e,g]of[[30,-24,84,-14],[24,-16,74,8],[18,-8,57,22],[12,0,38,28]]){c.moveTo(a,b);c.quadraticCurveTo((a+e)/2+6,(b+g)/2-8,e,g)}c.stroke();c.restore()}}
/* バイク。乗っているように見せるだけで、当たり判定や速さは変わらない */
function bike(f){const a=f.x*.05*f.face,run=Math.abs(f.vx)>1,j=Math.sin(G.frame*.9)*.7;for(const x of[-41,43]){path('#23212b',3,()=>c.arc(x,-19,19,0,7));path('#b9c0cc',2.5,()=>c.arc(x,-19,11,0,7));c.strokeStyle='#4a4f5c';c.lineWidth=2.5;for(let i=0;i<3;i++){const q=a+i*1.047;c.beginPath();c.moveTo(x-Math.cos(q)*10,-19-Math.sin(q)*10);c.lineTo(x+Math.cos(q)*10,-19+Math.sin(q)*10);c.stroke()}path('#e8edf2',2,()=>c.arc(x,-19,3.5,0,7))}
 c.save();c.translate(0,j);for(const[lw,col]of[[9,INK],[5,'#c3cad6']]){c.strokeStyle=col;c.lineWidth=lw;c.beginPath();c.moveTo(43,-19);c.lineTo(29,-66);c.moveTo(-41,-19);c.lineTo(-6,-25);c.stroke()}path('#4a4f5c',3,()=>c.roundRect(-17,-37,34,22,6));for(let i=0;i<3;i++){c.fillStyle='#8d95a5';c.fillRect(-12,-33+i*6,24,2.5)}
 path('#c3cad6',2.5,()=>{c.moveTo(4,-17);c.lineTo(-46,-13);c.lineTo(-58,-17);c.lineTo(-58,-9);c.lineTo(-44,-6);c.lineTo(4,-10);c.closePath()});path('#d92e1c',3,()=>{c.moveTo(-6,-39);c.lineTo(28,-37);c.quadraticCurveTo(40,-52,31,-62);c.quadraticCurveTo(10,-66,-4,-51);c.closePath()});path('#ff7a5a',0,()=>c.ellipse(17,-56,10,3,.05,0,7));path('#2b2b33',3,()=>{c.moveTo(0,-50);c.quadraticCurveTo(-22,-53,-46,-58);c.lineTo(-50,-51);c.quadraticCurveTo(-30,-40,-4,-40);c.closePath()});path('#d92e1c',2.5,()=>{c.moveTo(-34,-51);c.lineTo(-60,-60);c.lineTo(-54,-47);c.closePath()});
 path('#d92e1c',3,()=>{c.moveTo(24,-42);c.quadraticCurveTo(46,-40,60,-30);c.quadraticCurveTo(48,-46,31,-52);c.closePath()});path('#ffe76a',2.5,()=>c.ellipse(41,-59,6,7,0,0,7));for(const[lw,col]of[[8,INK],[4,'#c3cad6']]){c.strokeStyle=col;c.lineWidth=lw;c.beginPath();c.moveTo(31,-66);c.lineTo(35,-77);c.lineTo(28,-80);c.stroke()}c.restore();
 if(run&&!G.still)for(let i=0;i<3;i++){const t=(G.frame+i*8)%24;c.globalAlpha=.5*(1-t/24);path('#e8e4dc',0,()=>c.arc(-62-t*1.5,-14-t*.5,3+t*.3,0,7))}c.globalAlpha=1}
/* バイクに乗っているときの手足 */
function ride(f,p){const A=f.act,k=A&&A.k;if(k!=='k')p.ff=[12,-19];p.fb=[5,-19];p.d=0;if(!A&&!f.guard&&!(f.stun>0)&&!f.cheer){p.hf=[34,-72];p.hb=[27,-70];p.l=8}return p}
function aura(f){const T=CH[f.ch].tall;c.save();const g=c.createRadialGradient(0,-T*.45,8,0,-T*.45,T*.68);g.addColorStop(0,'#b45cff');g.addColorStop(.55,'#8a2be270');g.addColorStop(1,'#8a2be200');c.globalAlpha=.62+.12*Math.sin(G.frame*.12);c.fillStyle=g;c.fillRect(-T,-T*1.2,T*2,T*1.4);
 for(let i=0;i<11;i++){const t=(G.frame*.02+i/11)%1,x=Math.sin(i*2.4)*44*(1-t*.55),y=-T*(.05+t*.95),q=(12+i%3*4)*(1-t)+3;c.globalAlpha=.8*(1-t);c.fillStyle=i%2?'#a04af0':'#e2b0ff';c.beginPath();c.moveTo(x-q*.6,y);c.quadraticCurveTo(x-q*.7,y-q*.9,x+Math.sin(G.frame*.12+i)*5,y-q*2.3);c.quadraticCurveTo(x+q*.7,y-q*.9,x+q*.6,y);c.quadraticCurveTo(x,y+q*.7,x-q*.6,y);c.fill()}c.restore()}
function glow(f){const B=CH[f.ch].buff,T=CH[f.ch].tall;c.save();c.globalAlpha=(f.pow<60&&G.frame%10<5?.15:.34)+.08*Math.sin(G.frame*.2);const g=c.createRadialGradient(0,-T/2,10,0,-T/2,T*.72);g.addColorStop(0,B.col);g.addColorStop(1,B.col+'00');c.fillStyle=g;c.fillRect(-T,-T*1.3,T*2,T*1.6);c.restore()}
/* 顔アイコンは絵から自動で作る */
// 元画像を高さ300に換算した頭の輪郭。手足と服は共通の関節で描画。
// 頭の支点は首。視線・帽子は表示用で、攻撃の向きや当たり判定には使わない。
// 使うときに初めて1人分だけ作り、作ったものは取っておく（前は、開いたときに全員分をまとめて作っていた）
const lazyArr=(n,mk)=>{const a=[],keep=(i,v)=>Object.defineProperty(a,i,{value:v,writable:true,configurable:true,enumerable:true}),set=i=>Object.defineProperty(a,i,{configurable:true,enumerable:true,get(){const v=mk(i);keep(i,v);return v},set(v){keep(i,v)}});for(let i=0;i<n;i++)set(i);a.redo=set;return a};
/* 顔は、いつ作っても同じ絵になるように、開いた直後と同じ状態で描く */
const still=fn=>{const o=c,q=[G.frame,G.ph,G.mode,G.t,G.cut];G.frame=G.t=0;G.ph='title';G.mode='cpu';G.cut=null;try{return fn()}finally{[G.frame,G.ph,G.mode,G.t,G.cut]=q;c=o}};
const faces=lazyArr(CH.length,i=>still(()=>{const C=CH[i],e=document.createElement('canvas');e.width=e.height=160;c=e.getContext('2d');if(C.pic&&C.pic.naturalWidth){c.lineJoin=c.lineCap='round';c.fillStyle=C.col;c.fillRect(0,0,160,160);c.translate(80,80);c.scale(1.66,1.66);c.translate(0,113);C.draw(fighter(i,0,1),REST());return e}
 const[x,y,s]=C.bust;c.fillStyle=C.dark;c.fillRect(0,0,160,160);c.fillStyle=C.col;c.beginPath();c.moveTo(60,0);c.lineTo(160,0);c.lineTo(160,160);c.lineTo(0,160);c.fill();
 c.scale(160/90,160/90);c.translate(45,45);c.scale(s/1.45,s/1.45);c.translate(-x,-y);c.lineJoin=c.lineCap='round';C.draw(fighter(i,0,1),REST());return e}));
const rim=(x,y,w,h,sk=8)=>{c.beginPath();c.moveTo(x+sk,y);c.lineTo(x+w+sk,y);c.lineTo(x+w-sk,y+h);c.lineTo(x-sk,y+h);c.closePath();c.lineWidth=8;c.strokeStyle=INK;c.stroke();c.lineWidth=5.5;c.strokeStyle='#e8b03c';c.stroke()},rimHex=()=>{const x=G.VW/2;c.beginPath();c.moveTo(x,2);c.lineTo(x+25,14);c.lineTo(x+25,42);c.lineTo(x,54);c.lineTo(x-25,42);c.lineTo(x-25,14);c.closePath();c.lineWidth=11;c.strokeStyle=INK;c.stroke();c.lineWidth=8;c.strokeStyle='#e8b03c';c.stroke();return grad(2,54,'#ff7a4a','#a01410')};
function plate(x,y,w,h,col,sk=8){path(col,3,()=>{c.moveTo(x+sk,y);c.lineTo(x+w+sk,y);c.lineTo(x+w-sk,y+h);c.lineTo(x-sk,y+h);c.closePath()})}
function hud(f,flip){
 const{VW}=G,C=CH[f.ch],off=flip?G.sr:G.sl,bw=VW/2-88-off;c.save();if(flip){c.translate(VW,0);c.scale(-1,1)}c.translate(off,0);
 const x=58,y=17,gauge=(v,col,y,h,w)=>{const q=w*v/100;if(q<=.5)return;const s=h/2.4,e=G.mode==='ev'?x+q:x+w;c.beginPath();c.moveTo(e-q+s,y);c.lineTo(e+s,y);c.lineTo(e-s,y+h);c.lineTo(e-q-s,y+h);c.closePath();c.fillStyle=col;c.fill()};
 rim(x,y,bw,19);plate(x,y,bw,19,'#4a1210');gauge(f.show,'#fff',y+2,15,bw);const hc=f.poison>0?['#c07ae8','#8c4fb3']:f.hp<25?['#ff8a5a','#e8321c']:['#fff07a','#ffb01c'];const g=c.createLinearGradient(0,y,0,y+19);g.addColorStop(0,hc[0]);g.addColorStop(1,hc[1]);gauge(f.hp,g,y+2,15,bw);c.save();c.globalAlpha=.5;c.translate(4,0);gauge(f.hp,'#fff',y+3.5,3.5,bw);c.restore();
 if(G.mode!=='ev')for(let i=0;i<2;i++){path(i<f.win?'#ffc62b':'#5b1a12',2.5,()=>c.ellipse(x+bw-10-i*17,y+31,5.5,7,0,0,7))}
 c.beginPath();c.moveTo(8,8);c.lineTo(58,8);c.lineTo(50,56);c.lineTo(8,56);c.closePath();c.lineWidth=11;c.strokeStyle=INK;c.stroke();c.lineWidth=8;c.strokeStyle='#e8b03c';c.stroke();path(C.col,4,()=>{c.moveTo(8,8);c.lineTo(58,8);c.lineTo(50,56);c.lineTo(8,56);c.closePath()});c.save();c.clip();c.drawImage(faces[f.ch],6,7,50,50);c.restore();c.lineWidth=f.ac&KINF||acHas(f.ac,NYF)?7:4;c.strokeStyle=INK;c.stroke();if(acHas(f.ac,NYF))nyFrame(8,8,50,48,true,flip);if(f.ac&KINF){c.lineWidth=4;c.strokeStyle=G.frame%90<8?'#fff':'#ffcf3a';c.stroke()}
 c.restore();const al=flip?'right':'left',X=v=>flip?VW-v-off:v+off;
 const nm=G.mode==='t2'?t2Name(G.f.indexOf(f)):pshow(flip?1:0);c.font=`400 15px ${F}`;txt(nm,X(62),y+38,Math.min(15,15*(bw-46)/c.measureText(nm).width),'#fffaf0',al);
 const my=G.VH-26,gw=Math.min(150,VW/2-70-off);if(!coarse||G.mode!=='cpu'||G.VW>G.VH*1.3){c.save();if(flip){c.translate(VW,0);c.scale(-1,1)}c.translate(off,0);const gy=66,q=gw*f.ga/100;plate(14,gy,gw,9,'#5b1a12',4);c.beginPath();c.moveTo(18,gy+1.5);c.lineTo(14+q+3,gy+1.5);c.lineTo(14+q-3,gy+7.5);c.lineTo(12,gy+7.5);c.closePath();c.fillStyle=f.ga>=100&&G.frame%16<8?'#fff':'#ff7a2a';if(q>4)c.fill();
  /* ガード（青）とダッシュ（緑、1回ぶんごとに区切り） */
  const bar=(y,v,col)=>{plate(14,y,gw,6,'#5b1a12',3);const q=gw*v/100;if(q>3){c.beginPath();c.moveTo(17,y+1);c.lineTo(14+q+2,y+1);c.lineTo(14+q-2,y+5);c.lineTo(13,y+5);c.closePath();c.fillStyle=col;c.fill()}};
  bar(82,f.gg,f.brk?'#9a8f86':f.gg<35?(G.frame%16<8?'#ff5a3c':'#ffb09a'):'#5cc4f0');bar(97,f.dg,f.dg<DASHC?'#5d8f6a':'#6fdc7c');c.fillStyle=INK;for(let i=1;i*DASHC<100;i++)c.fillRect(14+gw*i*DASHC/100-1,97,2.5,6);
  c.restore();for(const[t,y]of[['ガード',89],['ダッシュ',104.5]])txt(t,X(gw+25),y,10.5,'#fffaf0',al,2.5);if(gdLow(f))shieldIc(X(gw+13),85,.9,f)}
 let ty=124;if(f.ga>=100){txt('必殺OK',X(12),ty,16,'#fff36b',al);ty+=22}for(const[k,n,z]of[['poison','毒','#e3b8ff'],['slow','鈍足','#ffd0a0'],['seal','スピード封印','#d3c4ff'],['blind','目くらまし','#fff'],['pow','強化中','#fff36b'],['hawk','鷹','#ffd84a'],['stand','スタンド','#8ff0e6'],['timeWarp','時の支配','#9fe4ff'],['ice','フリーズ','#a8f0ff'],['mk','もう一度「技」で戻る','#e0c8ff'],['tm','爆撃の印あり','#fff']])if(f[k]>0||f[k]?.t>0){txt(n,X(12),ty,16,z,al);ty+=20}
 if(f.hitT>0&&f.hits>1)txt(f.hits+' HIT',X(16),Math.max(G.VH*.3+20,ty+(ty>124?16:28)),30+Math.max(0,f.hitT-62)*2,'#fff36b',al,8),COMBO&&f.cbd>0&&txt(Math.round(f.cbd)+' ダメージ',X(16),Math.max(G.VH*.3+20,ty+(ty>124?16:28))+25,15,'#fff',al,4);
}
let dots=null;
function halves(slide){
 const{VW,VH}=G,a=G.show[0],b=G.show[1],m=VW/2,k=46*(VW<VH?1:.8),col=(i,n)=>i==null?n:CH[i].col,dk=(i,n)=>i==null?n:CH[i].dark;
 for(const i of[0,1]){const id=i?b:a,s=(1-slide)*VW*(i?1:-1);c.save();c.beginPath();if(i){c.moveTo(m+k+s,0);c.lineTo(VW+s+1,0);c.lineTo(VW+s+1,VH);c.lineTo(m-k+s,VH)}else{c.moveTo(s-1,0);c.lineTo(m+k+s,0);c.lineTo(m-k+s,VH);c.lineTo(s-1,VH)}c.closePath();c.clip();
  const g=c.createLinearGradient(0,0,0,VH);g.addColorStop(0,i&&a===b?'#8c4fb3':col(id,'#6b4a44'));g.addColorStop(1,i&&a===b?'#4a2374':dk(id,'#38211d'));c.fillStyle=g;c.fillRect(0,0,VW,VH);
  c.fillStyle='#ffffff1c';for(let n=0;n<16;n++){const x=((n*97+G.frame*(calm?0:5)*(i?-1:1))%(VW+240)+VW+240)%(VW+240)-120;c.fillRect(x,n*VH/16+8,120,5)}
  if(!dots){const e=document.createElement('canvas');e.width=e.height=16;const q=e.getContext('2d');q.fillStyle='#00000026';q.beginPath();q.arc(4,4,3.2,0,7);q.arc(12,12,3.2,0,7);q.fill();dots=c.createPattern(e,'repeat')}c.fillStyle=dots;c.fillRect(0,VH*.3,VW,VH);c.restore()}
 if(slide>=1){c.strokeStyle=INK;c.lineWidth=12;c.beginPath();c.moveTo(m+k,-5);c.lineTo(m-k,VH+5);c.stroke();c.strokeStyle='#ffc62b';c.lineWidth=5;c.stroke()}
}
function pair(base,s,off,px=0){
 const{VW}=G;for(const i of[0,1]){const e=G.ph==='sel'&&VW>G.VH?.12:.23,x=(px?i?VW-px:px:VW*(i?1-e:e))+off*(i?1:-1);if(G.show[i]==null){txt('？',x,base-60*s,90*s,'#ffffff80','center',10);continue}
  const f=G.f[i],ox=f.x;c.save();c.translate(x,base);c.scale(s,s);path('#00000040',0,()=>c.ellipse(0,2,44,8,0,0,7));f.x=0;draw(f);f.x=ox;c.restore()}
}
let boxAt={};function sideW(){const k=G.scr+G.VW+G.VH;if(boxAt.k!==k||G.frame%40===0){const e=$(G.scr==='room'?'rbox':'sbox'),b=padBox(e);boxAt={k,w:b.w?b.x*G.VW/(L.rot?innerHeight:innerWidth):0}}return boxAt.w}
function selScene(){const{VW,VH}=G,port=VW<VH,w=port?0:sideW()-G.sl;halves(1);pair(port?VH*.42:VH*.9,port?Math.min(1.75,VH/470):Math.min(1.35,VH/250,w>40?w/100:9),0,w>40?(G.sl+w/2+4):0);if(port)txt('VS',VW/2,port?VH*.27:VH*.36,port?44:38,'#ffc62b','center',11)}
function vsScene(){
 const{VW,VH}=G,t=G.t,e=1-(1-clamp(t/22,0,1))**3,port=VW<VH;c.fillStyle='#22090a';c.fillRect(0,0,VW,VH);halves(e);
 const s=port?Math.min(1.9,VH/330):Math.min(1.7,VH/240);pair(VH*(port?.62:.83),s,(1-e)*VW*.6);
 const n=G.show.map(i=>CH[i].name),z=q=>{c.font=`400 34px ${F}`;return Math.min(34,34*(VW*.46)/c.measureText(q).width)},o=(1-e)*200;
 const ny=port?VH*.16:VH-13,el=port?0:G.sl,er=port?0:G.sr;txt(n[0],14+el-o,ny,z(n[0]),'#fff','left',10);txt(n[1],VW-14-er+o,port?VH*.8:ny,z(n[1]),'#fff','right',10);
 for(const i of[0,1]){const q=pname(i);if(q)txt(q,i?VW-16-er+o:16+el-o,port?(i?VH*.8:VH*.16)-34:28,18,'#ffc62b',i?'right':'left',6)}
 if(t>24){const k=1+Math.max(0,34-t)*.18;c.save();c.translate(VW/2,VH*(port?.4:.55));c.scale(k,k);c.rotate(-.08);txt('VS',0,24,96,'#ffc62b','center',18);c.restore()}
 if(t>24&&t<32){c.fillStyle=`rgba(255,255,255,${(32-t)/8})`;c.fillRect(0,0,VW,VH)}
}
function focus(a,b){if(G.mode==='ev'){const d=a.x+a.face*26-E.cx;if(Math.abs(d)>46)E.cx+=(Math.abs(d)-46)*Math.sign(d)*.22;return E.cx}if(G.scr==='promo'&&film)return film.solo?a.x+20:(a.x+b.x)/2;const mid=(a.x+b.x)/2;if(G.mode==='duo'||idle()||watching())return mid;const me=G.f[mine()],fit=G.VW*(G.edge?.52:1)-110;return lerp(mid,me.x,clamp((Math.abs(a.x-b.x)-fit)/140,0,1))}
/* 画面の外にいる相手の方向を、顔つきの矢印で知らせる */
function pointer(gy){if(G.mode==='duo'||G.cut||yamiNow())return;for(const o of watching()?G.f:[G.f[1-mine()]])point1(o,gy)}
function point1(o,gy){const x=o.x-G.cam,l=G.edge?G.VW*.2:0;if(x>-18&&x<G.VW+18)return;const d=x<0?-1:1,X=d<0?34+G.sl+l*0:G.VW-34-G.sr,Y=gy*.42+Math.sin(G.frame*.15)*2;
 path('#ffc62b',4,()=>{c.moveTo(X+d*31,Y);c.lineTo(X+d*14,Y-17);c.lineTo(X+d*14,Y+17);c.closePath()});path(CH[o.ch].col,4,()=>c.arc(X,Y,21,0,7));c.save();c.beginPath();c.arc(X,Y,19,0,7);c.clip();c.drawImage(faces[o.ch],X-21,Y-21,42,42);c.restore()}
function mapScene(){const{VW,VH}=G,gy=VH-(VH>420?66:44);stage(gy);if(!L.port)return;c.save();c.translate(-G.cam,gy);for(const f of G.f)path('#35120d40',0,()=>c.ellipse(f.x,1,36,7,0,0,7));draw(G.f[0]);if(!net&&G.pick[1]===null)txt('？',G.f[1].x,-44,96,'#fffaf0','center',11);else draw(G.f[1]);c.restore()}
let wz=0;try{wz=localStorage.eggwz==='1'?1:0}catch(e){}
const wzOn=()=>wz&&watching()&&G.scr==='fight',ZC={x:0,w:0};
function wzCam(){const[a,b]=G.f,r=cv.height/cv.width,B=G.bw||1000;if(!wzOn()){if(ZC.w){ZC.w=0;size()}return false}const T=ZC.w&&yamiNow()?ZC.w:G.ph==='fight'||G.ph==='ko'?clamp(Math.max(Math.abs(a.x-b.x)+330,(Math.max(...G.f.map(f=>CH[f.ch].tall-Math.max(f.y,-260)))+92)/r),Math.min(B,590),B):B,X=(a.x+b.x)/2;if(!ZC.w){ZC.w=B;ZC.x=G.cam+B/2}if(!G.cut){ZC.w=lerp(ZC.w,T,ez(T>ZC.w?.09:.045));ZC.x=lerp(ZC.x,X,ez(.12))}G.VW=ZC.w;G.VH=ZC.w*r;G.cam=camOK(ZC.x-G.VW/2);return true}
/* 拡大していても、文字や体力の大きさはそのまま描く */
function wzHud(fn){if(!ZC.w||!wzOn())return fn(G.VW,G.VH);const s=ZC.w/G.bw,v=G.VW,u=G.VH;c.save();c.scale(s,s);G.VW=v/s;G.VH=u/s;fn(G.VW,G.VH);G.VW=v;G.VH=u;c.restore()}
$('wz').onclick=()=>{wz=1-wz;try{localStorage.eggwz=wz}catch(e){}audio();sfx.cur();wzLab()};const wzLab=()=>{$('wz').textContent=wz?'カメラ：拡大':'カメラ：全体'};wzLab();
function render(){
 const zm=lobCam()||wzCam();
 const{VW}=G,k=cv.width/VW,H=cv.height,[a,b]=G.f;G.still=false;
 if(zm);else if(G.mode==='t2'){if(!G.cut)G.cam=lerp(G.cam,t2Cam(VW),ez(.14))}else if(!G.cut)G.cam=lerp(G.cam,G.ph==='end'&&VW>G.VH?clamp((b.win>a.win?b:a).x-VW*.3,-280,W):camOK(focus(a,b)-VW*(G.edge?.485:.5)),ez(.14));
 const go=G.scr==='omi'?omiScene:G.scr==='spin'?spinScene:G.scr==='promo'&&film?filmScene:G.scr==='map'?mapScene:G.ph==='sel'?selScene:G.ph==='vs'?vsScene:scene;
 if(!G.split){c.setTransform(k,0,0,k,0,0);go===scene?yamiCam(go):go();return}
 for(const i of[0,1]){G.view=i;c.save();i?c.setTransform(-k,0,0,-k,cv.width,H/2):c.setTransform(k,0,0,k,0,H/2);c.beginPath();c.rect(0,0,VW,G.VH);c.clip();go===scene?yamiCam(go):go();c.restore();G.still=true}
 c.setTransform(1,0,0,1,0,0);c.fillStyle='#ffc62b';c.fillRect(0,H/2-2*k,cv.width,4*k);
}
/* ナルマイの殺し屋化：背景だけを暗くする */
let gloom=0;
/* RDT：前に描いてからの時間（60分の1秒を1とする）。描く回数が増えても、なめらかに寄せる動きの速さを同じに保つ。TICK：この描画の前に計算が進んだか */
let RDT=1,TICK=true;const ez=q=>1-(1-q)**RDT;
const FS=()=>G.mode==='ev'?E.all():G.f;
function quakeDraw(){const Q=G.quake;if(Q){for(let i=0;i<W/54;i++){const x=20+i*54,h=Math.max(0,Math.sin((Q.t+i*7)*.17))*(46+i%4*14);if(h>3)path(i%2?'#a86b42':'#c98d5b',3,()=>{c.moveTo(x-19,3);c.lineTo(x-9,-h*.8);c.lineTo(x+3,-h);c.lineTo(x+12,-h*.6);c.lineTo(x+20,3);c.closePath()})}
  c.strokeStyle=INK;c.lineWidth=4;c.beginPath();c.moveTo(-200,8);for(let x=-200;x<=W+200;x+=20)c.lineTo(x,8+(x/20%2?7:-5));c.stroke()}}
/* ガードの盾（減ると赤くなる）と、ダッシュの風 */
function guardWind(f){if(f.guard){const q=f.gg<35;c.strokeStyle=q?(G.frame%10<5?'#ff7a5a':'#ffd0b0'):'#9fe4ff';c.lineWidth=5;c.lineCap='round';c.globalAlpha=.85;c.beginPath();c.arc(f.x-f.face*4,f.y-68,50,f.face>0?-.85:Math.PI-.85,f.face>0?.85:Math.PI+.85);c.stroke();c.globalAlpha=1;if(q)shieldIc(f.x+f.face*34,f.y-CH[f.ch].tall-14,1.25,f)}
  if(f.dash>0&&f.y>-2){c.strokeStyle='#fffaf0';c.lineWidth=4;c.lineCap='round';c.globalAlpha=.8;for(let i=0;i<4;i++){const x=f.x-f.dd*(34+i%2*10),y=f.y-24-i*27,l=26+(i*17+G.frame*9)%26;c.beginPath();c.moveTo(x,y);c.lineTo(x-f.dd*l,y);c.stroke()}c.globalAlpha=1}}
function fxDraw(){const{VW}=G;for(const p of G.fx){c.globalAlpha=1-p.t/p.life*.8;c.beginPath();c.arc(p.x,p.y,p.r,0,7);if(p.ring){c.strokeStyle=p.col;c.lineWidth=2.5;c.stroke()}else{c.fillStyle=p.col;c.fill()}}c.globalAlpha=1;
 for(const w of G.words){c.save();c.translate(clamp(w.x,G.cam+60,G.cam+VW-60),w.y-w.t*.6);c.rotate(w.r);const z=w.t<5?.6+w.t*.12:1;c.scale(z,z);c.globalAlpha=w.t>26?(36-w.t)/10:1;txt(w.s,0,0,w.size,w.col,'center',7);c.restore()}}
function scene(){
 if(G.mode==='ev'&&E.fin&&E.fin.st>1)return finScene();
 const{VW,VH}=G,ttl=G.ph==='title',[a,b]=G.f;let gy=(ttl||G.ph==='end')&&VH>VW?VH*(ttl?.56:.55):VH-(wzOn()?44+22*clamp((VH-270)/190,0,1):VH>420?66:G.split?26:G.edge?62:44);
 /* 高く跳んだら、頭が切れないぶんだけ景色ごと下げる */
 if(!ttl&&G.ph!=='end')gy+=clamp(Math.max(...(yamiNow()?[yamiNow().v]:G.f).map(f=>CH[f.ch].tall-f.y))+6-gy,0,Math.max(0,VH-gy-16));
 if(LC.on)gy=LC.gy;
 const q=calm?0:G.shake;c.save();if(q>.4)c.translate(rnd(-q,q),rnd(-q,q)*.7);koZoom(VW,gy);
 G.gy=gy;G.mode==='ev'?(evScene(gy),timeStop(),hzDraw(gy),c.save(),c.translate(-G.cam,gy),dreamOrbs(),c.restore()):(stage(gy),timeStop());gloom=lerp(gloom,G.f.some(f=>CH[f.ch].dark2&&(f.pow>0||f.act&&f.act.k==='x'&&f.act.t>8))&&G.ph==='fight'?1:0,ez(.12));if(gloom>.02){c.fillStyle=`rgba(12,2,18,${.72*gloom})`;c.fillRect(-20,-20,VW+40,VH+40);const g=c.createLinearGradient(0,0,0,gy);g.addColorStop(0,`rgba(150,0,24,${.4*gloom})`);g.addColorStop(1,'rgba(150,0,24,0)');c.fillStyle=g;c.fillRect(-20,-20,VW+40,gy+20)}
 koBack();yamiDim(VW,VH);
 if(LC.on){lobDraw(gy);c.restore();return}
 c.save();c.translate(-G.cam,gy);
 if(!ttl||VH>VW)for(const f of FS())path('#35120d40',0,()=>c.ellipse(f.x,1,Math.max(6,36+f.y*.08),7,0,0,7));
 quakeDraw();cdRing();tuDraw();
 if(G.ph==='fight'){
  for(const f of FS())if(!f.mob&&(f.timeWarp>0||foresight(f)))clockFace(f.x,f.y-82,f.timeWarp?75:54,f.timeWarp?G.frame*.016:-G.frame*.08)
 }
 for(const f of FS())if(!f.mob)CH[f.ch].under?.(f);for(const f of FS())if(f.cl)cloneDraw(f);
 if(!ttl||VH>VW)(G.mode==='ev'?gripFirst(FS()):G.mode==='t2'?gripFirst(t2Order()):a.act?[b,a]:[a,b]).forEach(draw);
 for(const s of G.shots)SHOT[s.k].draw(s);
 if(G.mode==='ev')for(const f of FS())if(!f.mob&&!f.down&&f!==a){if(f.ally){txt('味方',f.x,f.y-CH[f.ch].tall-10,14,'#8fd0ff','center',5);miniBar(f.x,f.y-CH[f.ch].tall-4,f.hp/f.mx,'#4fb0ff');if(f.sh>0){c.strokeStyle='#8fd0ff';c.lineWidth=5;c.globalAlpha=.5+.3*Math.sin(G.frame*.3);c.beginPath();c.arc(f.x,-60,96,Math.PI*1.05,Math.PI*1.95);c.stroke();c.globalAlpha=1}}}
 for(const f of FS()){if(f.mob)continue; /* ガードの盾（減ると赤くなる）と、ダッシュの風 */
  guardWind(f);}
 if(!G.cut)for(const f of FS())if(!f.mob)CH[f.ch].over?.(f);
 if(G.mode==='t2')t2Tags();else if(!ttl&&G.ph!=='end'&&G.mode!=='cpu'&&G.mode!=='ev'&&G.scr!=='promo')G.f.forEach((f,i)=>{if(f.down)return;const me=G.mode==='net',t=watching()?pshow(i):me?i===mine()?'あなた':net.opName:G.mode==='tut'?i?'':'あなた':i?'2P':'1P';if(t)txt(t,f.x,G.split?f.y+17:f.y-CH[f.ch].tall,16,i?'#a8ecf2':'#ffb39c');if(f.cl)txt(me&&!watching()&&i===mine()?'分身':t,f.cl.x,G.split?17:-CH[f.ch].tall,16,i?'#a8ecf2':'#ffb39c')});if((G.mode==='cpu'||G.mode==='ev')&&G.f[0].cl&&G.ph==='fight'&&!G.f[0].down)txt('あなた',G.f[0].x,G.f[0].y-CH[G.f[0].ch].tall,16,'#fff36b');
 fxDraw();
 c.restore();white(VW,VH,gy);yamiDraw(VW,VH,gy);c.restore();
 if(ttl||G.ph==='end'||G.paused)return;
 if(G.scr==='promo'){if(G.cut)cutin(G.cut,gy);return}
 if(G.mode==='ev'){if(E.bg==='campus')dreamFx();whiteFx();if(E.fin&&E.fin.st)return finOver();evHud();if(G.cut)cutin(G.cut,gy);return}
 if(G.mode==='t2'){t2Hud(gy);if(G.cut)cutin(G.cut,gy);return}
 wzHud((VW,VH)=>{
 if(G.mode!=='tut'){c.save();if(!G.split&&coarse)c.translate(0,G.safe);hud(a,false);hud(b,true);
 path(rimHex(),4,()=>{c.moveTo(VW/2,2);c.lineTo(VW/2+25,14);c.lineTo(VW/2+25,42);c.lineTo(VW/2,54);c.lineTo(VW/2-25,42);c.lineTo(VW/2-25,14);c.closePath()});txt(String(Math.ceil(G.time)),VW/2,38,27,G.time<10?'#ffc62b':'#fff');c.restore()}
 if(G.warm&&G.ph!=='vs')txt(mmOn?`相手をさがしています ${$('mmt').textContent}`:'CPUと練習中',VW/2,74,14,'#fff36b','center',5);
 eyeMark();netMark();if(G.ph!=='vs')wzOn()||pointer(gy);
 const cy=(ZC.w&&wzOn()?VH*.86:gy)*.52;
 if(G.ph==='intro')G.t<34?txt(`第${G.round}回戦`,VW/2,cy,48,'#fffaf0','center',11):txt('はじめ！',VW/2,cy,60,'#fff36b','center',13);
 if(G.ph==='ko')koText(VW/2,cy);
 });
 if(G.cut)cutin(G.cut,gy);
}
/* 通信のようす。じゃまにならないように、左のゲージの下に小さく出す。色：緑 80ミリ秒まで、黄 160まで、赤 それより遅い */
function netMark(){const q=G.ph==='vs'?null:netInfo();if(!q)return;const[r,rel,ms]=q,t=`${r}${rel?'・中継':''}${ms?` ${Math.round(ms)}ms`:''}`,x=G.sl+16,y=(coarse&&!G.split?G.safe:0)+122;c.save();c.globalAlpha=.8;c.font='800 11px "M PLUS Rounded 1c",sans-serif';const w=c.measureText(t).width;c.fillStyle='#160408a0';c.beginPath();c.roundRect(x-5,y-11,w+22,15,7);c.fill();c.fillStyle=!ms?'#c8b8b0':ms<80?'#7de88f':ms<160?'#ffd84a':'#ff7a5a';c.beginPath();c.arc(x+3,y-3.5,3,0,7);c.fill();c.fillStyle='#fffaf0';c.textAlign='left';c.fillText(t,x+10,y+.5);c.restore()}
/* 見ている人の数。0人なら出さない */
function eyeMark(){const N=net,n=N&&N.eye|0,w=watching();if(!N||G.ph==='vs'||!n&&!w)return;const q=w?`観戦中${n?'　'+n:''}`:String(n),y=(!G.split&&coarse?G.safe:0)+76;c.font=`400 17px ${F}`;const tw=c.measureText(q).width,x=G.VW/2-(tw+30)/2;
 path('#22090ab8',0,()=>c.roundRect(x-9,y-18,tw+48,25,12));path('#fffaf0',2.5,()=>{c.moveTo(x,y-5.5);c.quadraticCurveTo(x+12,y-19,x+24,y-5.5);c.quadraticCurveTo(x+12,y+8,x,y-5.5);c.closePath()});c.fillStyle=INK;c.beginPath();c.arc(x+12,y-5.5,4.4,0,7);c.fill();txt(q,x+31,y,17,'#fff36b','left',4);if(w&&N.hold)txt('選手の接続を待っています…',G.VW/2,y+30,17,'#fffaf0','center',6)}
function cutin(q,gy,nx=0){
 const{VW}=G,f=q.f,C=CH[f.ch],i=Math.min(1,q.t/8),o=q.t>CUT-8?(CUT-q.t)/8:1,e=i*o,H=150*e,y=gy*.5,L=f===G.f[0];
 c.save();c.fillStyle='#35120d80';c.fillRect(0,0,VW,G.VH);c.beginPath();c.moveTo(0,y-H/2+14);c.lineTo(VW,y-H/2-14);c.lineTo(VW,y+H/2-14);c.lineTo(0,y+H/2+14);c.closePath();c.fillStyle=C.col;c.fill();c.clip();
 c.fillStyle='#ffffff30';for(let n=0;n<14;n++){const x=((n*83+q.t*22*(L?1:-1))%(VW+160)+VW+160)%(VW+160)-80;c.fillRect(x,y-80+n*13,130,4)}
 const px=L?lerp(-120,76,i):VW-lerp(-120,76,i);c.save();c.translate(px,y+C.cut);c.scale(2.35*(L?1:-1),2.35);c.lineJoin=c.lineCap='round';
 C.draw({...f,stun:0,down:false,act:null},REST());c.restore();
 const s=C.x.name,cx=nx?nx+58:L?VW/2+70:VW/2-70;let z=56;c.font=`400 ${z}px ${F}`;z=Math.min(56,z*(nx?nx*2-120:VW-190)/c.measureText(s).width);txt(s,cx,y+z*.36,z,'#fff36b','center',11);c.restore();
}

