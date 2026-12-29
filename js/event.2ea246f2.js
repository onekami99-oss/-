/* ---------- イベント「いつか、俺が直す。」 ----------
   1面＝4ウェーブ。G.f[0] が自分、E.foes が敵、E.al が味方。G.f[1] には「いちばん近い敵」を入れて、ふつうの対戦の技をそのまま使う。
   横長のステージは、対戦場（はば W）を4つつないだもの。E.ox がいまの対戦場の左はしの位置 */
const evState=()=>Date.now()<EVENT.start?0:Date.now()<EVENT.end?1:2,activeEvent=()=>evState()===1;
/* 敵の種類：hp 体力、sp 速さ、d 攻撃、pre 予告の長さ、h 背の高さ */
const MOB={
 chip:{n:'欠けブロック',hp:16,sp:2.1,d:4,pre:24,h:52},gate:{n:'鍵番',hp:24,sp:1.6,d:5,pre:30,h:86},box:{n:'迷子の資材',hp:18,sp:1.8,d:5,pre:30,h:50},
 tag:{n:'書き換え札',hp:14,sp:2.3,d:3,pre:26,h:70},spark:{n:'赤い落とし物',hp:12,sp:2.3,d:6,pre:54,h:40},film:{n:'切り残し',hp:20,sp:2.6,d:4,pre:28,h:76},
 roller:{n:'空の保線車',hp:58,sp:0,d:6,pre:46,h:104,hard:1,big:1},lock:{n:'二重錠',hp:82,sp:1.5,d:7,pre:38,h:120,hard:1,big:1}};
/* EXだけのボス。体力、賢さ、攻撃の倍率、受けるダメージの倍率 */
const BOSSX={gojo:[210,2.3,.42],eiha:[210,2.3,.36],mingo:[235,2.4,.42],yamis:[300,2.1,.21],yokan:[100,1.5,.145],peak:[100,1.5,.145],yamig:[155,2,.2,.87]};
const BOSS={mingo:[112,.75,.84],pq:[92,.9,.72],mac:[170,1.35,.9],rodo:[190,1.6,.9],yokan:[215,1.7,.66],hanabi:[270,2.05,.54],peak:[280,1.95,.31],one:[266,1.92,.135]}; /* 体力、賢さ、攻撃の倍率 */
/* 面が進むほど敵を強く。hp 体力、am 攻撃、sp 動く速さ、pre 予告の長さ、gap 次の攻撃までの間 */
const PWT=[[1.2,.98,.5],[1.35,1.03,1.5],[1.5,1.1,2.5],[1.68,1.16,3.5],[1.95,1.18,4.5],[2.4,1.1,5],[2.4,.94,5.4],[2.3,.6,5.1],[2.35,.5,4.8]],PW=n=>{const[hp,am,i]=PWT[n];return{hp,am,sp:1+.035*i,pre:1-.035*i,gap:1-.075*i}};
const STG=[
 {n:'声、入ってる？',bg:'metro_broken',w:['Rchip Rchip','Ltag Rchip','Rroller','Rmingo'],cameo:1},
 {n:'鍵は中にある',bg:'jail',al:['gojo',2],w:['Rgate Lchip','Ltag Rgate Rpq','Rgate* Lchip','Rlock']},
 {n:'二階を消すな',bg:'store',al:['gojo',0],w:['Rbox Lchip','Lbox Rtag Rbox','Lbox* Rtag','Rmac']},
 {n:'湧き水の向こう',bg:'water',al:['mingo',0],w:['Rtag Lchip','Rgate Ltag','Ltag* Rbox','Rrodo']},
 {n:'どっちも本物',bg:'city',al:['gojo',0],w:['Rtag Lspark','Lgate Rtag Rspark','Rtag* Lbox','Ryokan']},
 {n:'四つ目は誰の灯',bg:'festival',al:['mingo',0],w:['Rspark Ltag','Lspark Rgate Rchip','Rgate* Lspark','Rhanabi']},
 {n:'今すぐ、湖へ',bg:'city_night',w:['Rspark Lchip','Lspark Rtag Rspark','Rbox* Lspark','Rpeak']},
 {n:'看板の裏の十秒',bg:'metro_broken',w:['Rfilm Lchip','Lbox Rfilm Rtag','Lfilm* Rgate','Rone'],after:'metro'},
 {n:'無人回送',bg:'metro_ruins',ex:1,w:['Rgojo','Leiha','Rmingo','Ryamis']}];
const HID=['マクド','ロードー','ヨーカン','花火','スネーキーピーク','おねかみ','ミンゴ','ピーキュー','ネコスキ','エイハ','ゴジョー','二重錠'],hide=(s,i)=>done(i)?s:HID.reduce((t,n)=>t.replaceAll(n,'？？？'),s);
const SN=i=>i===8?'EX':'S'+(i+1),SF=i=>i===8?'EX':`第${i+1}面`,EK=i=>i===8?'ex':String(i+1),done=i=>!!bag.got['e2:s'+EK(i)],heroDone=i=>!!bag.got['e2:h'+EK(i)],openS=i=>i===0||(i===8?[0,1,2,3,4,5,6,7].every(done):done(i-1));
const E={foes:[],hz:[],al:null,q:[],say:null,ph:'',t:0,ox:0,
 side:f=>f.sd|0,hostile(f){return E.side(f)?[G.f[0],...(E.al&&!E.al.down?[E.al]:[])].filter(o=>!o.down):E.foes.filter(o=>!o.down&&!o.ghost&&!o.hid)},
 all(){return[...(E.al?[E.al]:[]),...E.foes,...(E.fin?.sh?[E.fin.sh]:[]),G.f[0]]},
 shield(s,o){const a=E.al;if(!a||!(a.sh>0)||o!==G.f[0]||SHOT[s.k].sup||Math.abs(a.x-o.x)>200)return false;burst(s.x,s.y,10,['#8fd0ff','#fff'],6);word(s.x,s.y-18,'通行止め','#a8dcff',19);sfx.guard();return true}};
function evStart(i){
 const d=STG[i],ch=G.pick[0],r=d.ex?-1:1;E.i=i;E.d=d;E.dir=r;E.wi=-1;E.foes=[];E.al=null;E.q=[];E.say=null;E.t=0;E.ph='card';E.ox=d.ex?2200:0;E.mid=false;E.broke=E.tru=0;E.dream=E.fin=E.done=null;E.hpx=undefined;E.wh=0;E.replay=0;PWC[8]='#b48cff';E.quaked=false;E.bg=d.bg;E.ban=null;E.sign=null;E.signs=0;E.hz=[];E.main=null;E.cine=null;E.dk=0;E.dkt=0;E.kc=0;E.clock=0;E.usedX=E.usedS=E.usedD=E.mh=0;E.train=0;$('toast').hidden=true;
 G.mode='ev';G.map=0;G.round=1;G.paused=false;setup(ch,0);G.ph='fight';G.time=60;const p=G.f[0];p.x=d.ex?W-190:190;p.face=r;p.ac=bag.ac;p.win=0;p.sd=0;p.ga=0;E.dm=G.f[1];E.dm.ghost=1;E.dm.ac=0;E.cx=p.x;G.cam=d.ex?W-G.VW:0;
 if(d.al&&d.al[1]===0)evAlly(d.al[0],p.x-74);bgOf(d.bg);if(d.after)bgOf(d.after);show('fight')}
function evAlly(id,x){const ch=chOf(id),a=fighter(ch,x,1);a.sd=0;a.hp=a.mx=a.show=id==='gojo'?64:70;a.am=[.38,.36,.28,.24,.18,.13,.1,.06][E.i]??.38;a.dm=[1,.85,.55,.48,.46,.4,.4,.4][E.i]??1;a.ally=1;a.alt=G.pick[0]===ch;a.sp=360;a.ac=0;E.al=a}
function evTalk(l,then){l=(l||[]).filter(Boolean);if(!l.length)return then?.();E.say={l,i:0,then};talkShow()}
const WHO={鈴木:'suzuki',ミンゴ:'mingo',ロードー:'rodo',ゴジョー:'gojo',マクド:'mac',ヨーカン:'yokan',花火:'hanabi',教官:'peak',スネーキーピーク:'peak',おねかみ:'one',ネコスキの記録:'nekosuki',ネコスキ:'nekosuki',エイハ:'eiha',ピーキュー:'pq',闇落ちアモーレ:'yamis',闇落ちゴジョー:'yamig',夢アモーレ:'yume',真実の鈴木:'shin'};
function talkShow(){const S=E.say,e=$('talk');if(!S){e.hidden=true;return}const t=S.l[S.i],m=/^([^「」]{1,9}?)「([\s\S]+)」$/.exec(t),w=m&&m[1],k=w&&WHO[w];$('tface').hidden=!k;if(k)$('tface').src=faceURL[chOf(k)<0?k:chOf(k)];$('tname').textContent=w||'';$('ttext').textContent=m?m[2]:t;$('talk').className=m?'':'nar';e.hidden=false;sfx.cur()}
function talkNext(all){const S=E.say;if(!S)return;if(all||++S.i>=S.l.length){E.say=null;talkShow();S.then?.()}else talkShow()}
const T9=k=>TALK[SN(E.i)]?.[k];
function evWave(n){
 E.wi=n;E.ph='wave';E.t=0;E.cameo=false;const d=E.d,p=G.f[0];if(d.al&&d.al[1]===n&&n>0){evAlly(d.al[0],p.x-260);burst(E.al.x,-70,16,['#8fd0ff','#fff'],6)}
 E.q=d.w[n].split(' ').map((s,i)=>({side:s[0],id:s.slice(1).replace('*',''),el:s.endsWith('*'),t:40+i*24,late:s.endsWith('pq')}));
 if(E.d.ex&&n===3){E.dk=1;evTalk(T9('d'))}if(n===2&&E.i===1)evTalk([...T9('b'),'エイハ「牢のロック、外からこじ開けた。ゴジョー、行ける？」'])}
function evSpawn(q){
 const ex=E.d.ex,B=ex&&BOSSX[q.id]||BOSS[q.id],x=q.side==='L'?clamp(G.cam-60,-34,W*.5):clamp(G.cam+G.VW+60,W*.5,W+34),m=B?fighter(chOf(q.id),x,q.side==='L'?1:-1):fighter(0,x,q.side==='L'?1:-1);m.sd=1;m.ac=0;m.enter=1;
 if(B){m.boss=q.id==='pq'&&E.i===1?0:1;m.hp=m.mx=m.show=B[0];m.lv=B[1];m.am=B[2];m.ga=35;m.name=CH[m.ch].name;if(B[3])m.dm=B[3];if(q.id==='yamis')E.main=m;if(!q.late||m.boss)E.ban={t:0,n:m.name,ch:m.ch};sfx.roar();if(q.flee){m.flee=1;m.ghost=1;m.boss=0;E.ban={t:0,n:m.name,ch:m.ch}}}
 else{const M=MOB[q.id];m.mob=q.id;m.M=M;m.hp=m.mx=m.show=M.hp*(q.el?1.6:1)*PW(E.i).hp;m.am=(q.el?1.25:1)*PW(E.i).am;m.el=q.el;m.hard=!!M.hard;m.st='walk';m.at=0;m.w=30+dice(40);m.name=M.n;if(M.big)E.ban={t:0,n:M.n}}
 E.foes.push(m)}
/* 敵の動き。st：walk 近づく → pre 予告 → act 攻撃 → rest すき */
const mhit=(m,x0,x1,dmg,H={},top=70)=>{const S=m.hs||(m.hs=new Set());for(const o of rivals(m))if(!S.has(o)&&o.x>Math.min(x0,x1)&&o.x<Math.max(x0,x1)&&o.y>-top){S.add(o);hurt(m,o,{dmg,stun:18,kb:6,w:'ドンッ',...H},o.x,o.y-60)}};
function mobTick(m){
 const M=m.M,Q=PW(E.i),PR=Math.round(M.pre*Q.pre),o=nearTo(rivals(m),m.x);if(m.hitT>0)m.hitT--;m.show=lerp(m.show,m.hp,.1);if(m.slow>0)m.slow--;if(m.poison>0){m.poison--;m.hp=Math.max(1,m.hp-.045)}if(m.pq>0)m.pq--;
 if(m.ice>0){m.ice--;return}m.y+=m.vy;if(m.y<0)m.vy+=FALL;else{m.y=0;m.vy=0}
 if(m.down){m.x+=m.vx;m.vx*=.9;m.dt=(m.dt||0)+1;return}
 if(m.stun>0&&!m.hard){m.stun--;m.x+=m.vx;m.vx*=.86;if(m.st==='pre'||m.st==='act'){m.st='rest';m.at=8}return}
 if(!o)return;const d=o.x-m.x,D=Math.abs(d),to=d>=0?1:-1,sp=M.sp*Q.sp*(m.slow>0?.5:1);m.walk+=.12;
 const go=(st,at)=>{m.st=st;m.at=at;m.hs=new Set()};if(m.enter){if(m.x>50&&m.x<W-50)m.enter=0;else{m.x+=(m.x<W/2?1:-1)*Math.max(2.4,sp);m.face=m.x<W/2?1:-1;return}}
 const walk=(stop,then)=>{if(m.mob!=='gate'||m.walk%6<.13)m.face=to;if(m.w>0)m.w--;if(D>stop)m.x+=to*sp;else if(D<stop*.55&&stop>150)m.x-=to*sp*.8;if(D<stop+26&&!m.w&&o.hp>0){go('pre',PR);then?.()}};
 if(m.st==='walk'){
  if(m.mob==='chip')walk(190);else if(m.mob==='gate')walk(62);else if(m.mob==='box')walk(170,()=>{m.tx=o.x});else if(m.mob==='tag')walk(270);else if(m.mob==='spark')walk(64);else if(m.mob==='film')walk(260);else if(m.mob==='lock')walk(74);
  else{m.face=to;if(m.w>0)m.w--;else go('pre',PR)}return}
 m.at--;
 if(m.st==='pre'){if(m.at===PR-1)sfx.cur();if(m.at<=0){go('act',{chip:26,gate:16,box:42,tag:10,spark:4,film:30,roller:150,lock:44}[m.mob]);if(m.mob==='box'){m.vy=-13.4;m.bx=clamp((o.x-m.x)/32,-7,7);sfx.jump()}if(m.mob==='tag')m.thr=1;if(m.mob==='film'||m.mob==='chip'||m.mob==='roller')sfx.dash()}return}
 if(m.st==='act'){
  if(m.mob==='chip'){m.x+=m.face*8.6;mhit(m,m.x-24,m.x+m.face*34,4,{w:'ゴツッ'},46)}
  else if(m.mob==='gate'){if(m.at===10){sfx.swing();mhit(m,m.x-m.face*8,m.x+m.face*92,5,{w:'ガシャンッ',stun:22})}}
  else if(m.mob==='box'){m.x+=m.bx;if(m.y>=0&&m.at<40){sfx.quake();burst(m.x,-6,10,['#c98d5b','#fff'],6);mhit(m,m.x-66,m.x+66,5,{w:'ドスンッ'},34);go('rest',34)}}
  else if(m.mob==='tag'){if(m.thr){m.thr=0;G.shots.push({k:'slip',o:m,x:m.x+m.face*24,y:-62,vx:m.face*(m.el?7.6:6.4),vy:0,r:0,d:3});if(m.el)G.shots.push({k:'slip',o:m,x:m.x+m.face*24,y:-26,vx:m.face*5.4,vy:0,r:0,d:3});sfx.shot()}}
  else if(m.mob==='spark'){sfx.splat();burst(m.x,-20,22,['#ff5a3a','#ffd24a','#fff'],8);mhit(m,m.x-78,m.x+78,6,{w:'ボンッ',stun:22,kb:8},76);m.hp=0;m.down=true;m.boom=1;return}
  else if(m.mob==='film'){m.x+=m.face*12.5;mhit(m,m.x-20,m.x+m.face*34,4,{w:'ジョキッ'},70)}
  else if(m.mob==='roller'){m.x+=m.face*8.4;mhit(m,m.x-60,m.x+m.face*78,M.d,{w:'ガタンッ',kb:9,stun:26},92);if(m.x<96||m.x>W-96){m.x=clamp(m.x,96,W-96);sfx.quake();if(!calm)G.shake=8;go('rest',84);return}}
  else if(m.mob==='lock'){if(m.at===40||m.at===20){m.hs=new Set();sfx.swing()}if(m.at===36||m.at===16)mhit(m,m.x-m.face*30,m.x+m.face*112,7,{w:'ガキンッ',stun:22,kb:7},100)}
  m.x=clamp(m.x,24,W-24);if(m.at<=0)go('rest',({chip:34,gate:42,tag:70,film:36,lock:74}[m.mob]||30)*Q.gap|0);return}
 if(m.at<=0){m.st='walk';m.w=(14+dice(26))*Q.gap|0;m.face=to}}
/* 敵が受けるダメージの倍率。0 ならはね返す */
function mobGuard(a,m,o){const front=(a.x-m.x)*m.face>0;if(m.mob==='gate'&&front&&m.st!=='act'&&m.st!=='rest'&&!o.sup)return .2;if(m.mob==='roller')return m.st==='rest'?1.35:.45;if(m.mob==='lock')return m.st==='rest'?front?1.1:1.7:.55;return 1}
function evSplash(a,d,o){const A=a.act;if(!A||E.side(a)||a.ch>10&&A.k!=='p'&&A.k!=='k')return;const w=A.k==='x',s=G.stop;for(const q of E.hostile(a))if(q!==d&&(w?Math.sign(q.x-a.x)===Math.sign(d.x-a.x)&&Math.abs(q.x-a.x)<540:Math.abs(q.x-d.x)<60&&Math.abs(q.y-d.y)<70))hurt(a,q,{...o,spl:1},q.x,q.y-60);G.stop=Math.max(s,G.stop)}
function evKo(a,d){
 d.down=true;d.act=null;d.vy=-7;d.vx=(Math.sign(d.x-a.x)||1)*4;d.stun=999;d.dt=0;d.cl=null;d.fake=0;sfx.ko();
 if(d===G.f[0]){G.stop=16;E.ph='lose';E.t=0;return}
 if(d===E.al){word(d.x,-150,CH[d.ch].name+'、離脱','#a8dcff',24);return}
 E.kc++;burst(d.x,-50,16,['#fff','#ffd24a','#ff7a4a'],7);if(d.boss||d.M?.big){G.stop=20;if(!calm)G.shake=12;G.shots=G.shots.filter(s=>!E.side(s.o))}}
function evStep(){
 const p=G.f[0];if(E.say)return;if(E.fin)return finTick();if(E.cine)return cineTick();E.t++;G.time=60;if(E.d.ex){if(!E.dream&&E.main&&E.main.down&&E.ph==='wave')dreamStart();if(E.ph==='dream')dreamTick();else if(E.dream&&E.ph==='wave')yumeMid()}
 if(E.ban&&++E.ban.t>110)E.ban=null;
 if(E.ph==='card'){if(E.t===16)sfx.bell();if(E.t>96){E.ph='talk0';evTalk(T9('a'),()=>evWave(0))}return}
 for(const f of[p,E.al])if(f&&f.iv>0)f.iv--;
 E.clock++;if(p.act){if(p.act.k==='x')E.usedX=1;if(p.act.k==='s')E.usedS=1}if(p.dash>0)E.usedD=1;if(p.hitT>0&&p.hits>E.mh)E.mh=p.hits;
 /* 進む */
 if(E.ph==='scroll'){const s=E.dir*733/64;if(E.t<=64){E.ox+=s;for(const f of[p,...(E.al?[E.al]:[])]){f.x-=s*.86;f.face=E.dir;f.vx=E.dir*4;f.walk+=.3;f.act=null}p.x=clamp(p.x,60,W-60);E.cx-=s;G.cam-=s}else{p.vx=0;if(E.al)E.al.x=clamp(E.al.x,60,W-60);evWave(E.wi+1)}return}
 /* 出現 */
 const alive=E.foes.filter(m=>!m.down&&!m.flee);
 if(E.ph==='wave'){for(const q of E.q){if(q.late&&alive.length>1)continue;if(--q.t<=0&&alive.length+E.foes.filter(m=>m.flee).length<3){q.go=1;evSpawn(q);alive.push(0)}}E.q=E.q.filter(q=>!q.go);
  if(E.d.cameo&&E.wi===1&&!E.cameo&&!E.q.length&&(E.t>150||!alive.length)){E.cameo=true;evSpawn({side:'R',id:'pq',flee:1})}}
 /* 出てきたばかりの敵は、姿が画面に入るまで攻撃が当たらない（見えないうちに倒れないように） */
 for(const m of E.foes){if(m.hid===undefined)m.hid=1;if(m.hid&&(++m.hid>200||m.x>G.cam+26&&m.x<G.cam+G.VW-26))m.hid=0}
 /* いちばん近い敵。左右を入れている向きを優先する */
 const L=E.hostile(p),h=p.held;if(!p.act||!G.f[1]||G.f[1].down){let l=L;const w=h.r&&!h.l?1:h.l&&!h.r?-1:0;if(w){const s=L.filter(o=>(o.x-p.x)*w>0&&Math.abs(o.x-p.x)<330);if(s.length)l=s}G.f[1]=nearTo(l,p.x)||E.dm}
 if(G.f[1]===E.dm){E.dm.x=p.x+(h.l?-1:h.r?1:p.face)*400;E.dm.y=0}p.aim0=G.f[1]===E.dm?null:G.f[1];
 update(p,G.f[1]);p.x=clamp(p.x,42,W-42);
 if(E.d.ex&&E.al&&E.al.down&&E.al.dt>90)E.al=null;const al=E.al;if(al&&!(al.down&&al.dt>70&&!E.d.ex)){al.dt=(al.dt||0)+(al.down?1:0);const o=nearTo(E.hostile(al),al.x);al.aim0=o;if(!al.down){if(Math.abs(al.x-p.x)>430||!o){al.held={};if(Math.abs(al.x-p.x)>90)al.held[p.x>al.x?'r':'l']=true}else think(al,o,1.1);al.ga=Math.min(al.ga,60);evAssist(al,o)}update(al,o||{...E.dm,x:al.x+(p.x>al.x?300:-300)});al.x=clamp(al.x,42,W-42)}
 for(const m of E.foes){if(m.timeWarp>0){m.timeWarp--;if(G.t%2)continue}if(m.mob)mobTick(m);else evBoss(m)}
 for(const m of E.foes)if(m.boss&&!m.down&&!p.down&&!m.act&&!p.act&&Math.abs(m.x-p.x)<44&&Math.abs(m.y-p.y)<70){const s=m.x>=p.x?1:-1;p.x=clamp(p.x-s*1.5,42,W-42);m.x=clamp(m.x+s*1.5,42,W-42)}
 shots();evHz();E.foes=E.foes.filter(m=>!(m.down&&(m.dt||0)>46)&&!m.gone);
 const b=E.foes.find(m=>m.boss&&!m.down);if(b&&!E.mid&&b.hp<b.mx/2&&E.i!==1){E.mid=true;evTalk(E.d.ex?null:T9('b'))}
 if(E.ph==='wave'&&!E.q.length&&!E.foes.some(m=>!m.down)){
  G.shots=G.shots.filter(s=>!E.side(s.o));G.quake=null;E.t=0;if(E.wi===3&&E.d.ex)E.dream?finStart():dreamStart();else if(E.wi===3){E.ph='win';if(E.d.ex)evTalk([T9('b')[2]])}
  else{{const hv=E.d.ex?50:8;p.hp=Math.min(100,p.hp+hv);if(E.d.ex)p.poison=0;if(E.al&&!E.al.down)E.al.hp=Math.min(E.al.mx,E.al.hp+E.al.mx*.08);word(p.x,p.y-150,'回復 +'+hv,'#8fe89a',E.d.ex?32:24)}sfx.sup();
   if(E.d.ex){E.ph='sign';E.sign={x:clamp(p.x-160,90,W-120),f:0};evTalk([T9('b')[E.wi]])}else E.ph='go'}}
 if(E.ph==='sign'){const s=E.sign,A=p.act;if(!s.f&&A&&(A.k==='p'||A.k==='k')&&A.t===10&&Math.abs(s.x-p.x)<110&&(s.x-p.x)*p.face>-20){s.f=1;E.signs++;sfx.get();burst(s.x,-60,14,['#fff','#ffe08a'],6);word(s.x,-120,`空札 ${E.signs} / 3`,'#fff36b',26)}if(s.f&&++s.f>50){E.ph='go';E.sign=null}}
 if(E.ph==='go'&&(E.dir>0?p.x>W*.66:p.x<W*.34)&&!p.act&&p.y===0){E.ph='scroll';E.t=0;p.held={...p.held}}
 if(E.ph==='win'){if(al)al.held={};p.held={};if(E.t===20)sfx.sure();p.cheer=E.t>14&&!p.act;if(E.t>100){E.ph='after';evAfter()}}
 if(E.ph==='lose'&&E.t>100){E.ph='after';evOver(false)}
 lamp()}
function evBoss(m){
 const o=nearTo(rivals(m).filter(q=>q===G.f[0]||m.tk),m.x)||nearTo(rivals(m),m.x);if(G.t%240===0)m.tk=Math.random()<.35;m.aim0=o;if(m.iv>0)m.iv--;
 if(m.down){m.dt=(m.dt||0)+.6;update(m,o||E.dm);return}if(!o)return;
 if(m.enter){if(m.x<0||m.x>W)m.face=m.x<W/2?1:-1;m.x+=m.face*3.4;m.vx=m.face*3.4;m.walk+=.3;if(m.x>120&&m.x<W-120)m.enter=0;return}
 if(m.flee){m.ft=(m.ft||0)+1;m.fw=m.fw||0;if(m.ft===1){m.x=E.dir>0?clamp(G.cam+G.VW+70,W*.4,W+70):clamp(G.cam-70,-70,W*.6);m.y=0} /* 画面のすぐ外から入ってくる */
  if(!m.fire){const d=o.x-m.x;m.face=Math.sign(d)||1;if(Math.abs(d)>190){m.x+=m.face*5.5;m.vx=m.face*5;m.walk+=.3}else m.vx=0;if(Math.abs(d)<=190&&m.ft>34||m.ft>170){m.fire=1;start(m,'s')}}if(m.act){m.vx=0;act(m,o)}if(m.fire&&!m.act&&++m.fw>24){if(m.fw===25){m.fd=m.x>W/2?1:-1;word(m.x,-170,'また来る！','#ffb14a',26);sfx.roar()}m.face=m.fd;m.x+=m.fd*6;m.y-=Math.min(9,(m.fw-24)*.35);m.walk+=.4;if(m.x<-90||m.x>W+90||m.y<-620)m.gone=1}m.nun+=.07;return}
 if(ukemi(m,o))return;
 think(m,o,m.lv);update(m,o);m.x=clamp(m.x,42,W-42)}
function ukemi(m,o){
 if(m.uk>0){const k=1-m.uk/26;m.uk--;m.x=clamp(m.x+m.ud*7.2,42,W-42);m.vx=m.ud*5;m.y=m.uy*(1-k)-Math.sin(Math.min(1,k)*Math.PI)*96;m.walk+=.3;m.nun+=.07;m.show=lerp(m.show,m.hp,.07);if(m.uk<=0){m.y=m.vy=m.vx=0;m.face=Math.sign(o.x-m.x)||1;m.ai.t=14;m.safe=10;m.ua=110;m.sk=0;m.held={};m.cd=Math.min(m.cd,1);tap(m,Math.abs(o.x-m.x)<96?Math.random()<.5?'k':'p':'s')}return true}
 if(m.ua>0){m.ua--;m.sk=0}else if(!(m.stun>0)&&!(m.ice>0))m.sk=Math.max(0,(m.sk||0)-.3);
 if(m.ic>0)m.ic--;if(m.ice>0&&!m.tz){if(m.ic>0&&!m.iw){m.ice=0;m.err=0;word(m.x,m.y-150,'もう凍らない！','#cfe2ff',22)}else m.iw=1}else if(m.iw){m.iw=0;m.ic=420;m.ua=70}
 const wall=m.x<150||m.x>W-150;if(!(m.stun>0&&m.sk>=(wall?30:46))||m.ice>0||m.down||[G.f[0],E.al].some(q=>q&&!q.down&&q.act&&q.act.k==='x')||G.cut)return false;
 m.sk=0;m.stun=0;m.act=null;m.dash=0;m.guard=false;m.uk=26;m.uy=Math.min(0,m.y);m.vy=0;m.safe=10;m.ud=wall?(m.x<W/2?1:-1):Math.sign(m.x-o.x)||1;m.face=-m.ud;sfx.dash();burst(m.x,m.y-70,12,['#fff','#cfe2ff','#ffe9a0'],6);word(m.x,m.y-CH[m.ch].tall-6,'受け身！','#cfe2ff',24);return true}
/* ---------- ボスだけの追加能力 ---------- どれも予告を見て避けられる。当たるのは自分だけ（味方には当たらない）
   柱 pil：足もとの輪が光ってから落ちる。横へよける　波 wav：床を走る。ジャンプでよける　盾 shd：受けるダメージが減る。たたくとこわれる　援軍 smn
   gap 次に使うまでの間、l 順番に使う技。体力が半分を切ると「本気」になり、間が短くなる */
const POW={0:{gap:520,l:['pil1']},1:{gap:430,l:['wave','pil1']},2:{gap:420,l:['pil3','wave']},3:{gap:420,l:['shd','pil3']},4:{gap:320,l:['warp','wave2','smn','pil3']},5:{gap:300,l:['fan','rain','shd','wave2']},6:{gap:280,l:['bomb','warp','wave2','smn','rain']},7:{gap:255,l:['fan','warp','heal','wave2','rain','shd','bomb','smn']}};
const PWN={0:{pil1:'撤去予定地'},1:{wave:'二重ロック',pil1:'落とし錠'},2:{pil3:'資材落下',wave:'床ぬき'},3:{shd:'四人ぶんの灯',pil3:'落盤注意'},4:{smn:'影の応援',wave2:'逆さ札の波',pil3:'偽の出口',warp:'影わたり'},5:{fan:'連続花火',shd:'花火の幕',rain:'火の粉の雨',wave2:'ねずみ花火'},6:{bomb:'集中空爆',wave2:'衝撃波',smn:'増援要請',warp:'急降下',rain:'じゅうたん爆撃'},7:{fan:'一気見',wave2:'逆再生の波',shd:'未公開の幕',bomb:'総集編',smn:'撮り直し',warp:'場面転換',rain:'山場の連続',heal:'巻き戻し'}};
const PWC=['#ff5a4a','#ffcf5a','#ffa24a','#ffd98a','#c79aff','#ff6ab0','#ff8a3a','#7fe0ff','#b48cff'],pil=(m,x,pre,w=46)=>E.hz.push({k:'pil',m,x:clamp(x,50,W-50),t:0,pre,w}),wav=(m,x,v)=>E.hz.push({k:'wav',m,x,v,t:0});
const POWX={gojo:{gap:270,l:['warp','slowf','wave2','pil3','shd']},eiha:{gap:260,l:['bomb','frz','rain','warp','wave2']},mingo:{gap:260,l:['pil3','wave2','shd','fan','pull']},yamis:{gap:410,l:['fan','warp','rain','dark','wave2','pull']},yokan:{gap:330,l:['warp','wave2','pil3']},peak:{gap:330,l:['bomb','rain','wave2']},yamig:{gap:240,l:['warp','fan','slowf','wave2','bomb']},yume:{gap:250,l:['warp','rain','wave2','fan','pil3']}},PWNY={rain:'流れ星のらくがき',warp:'まばたき',fan:'虹のカーテン',wave2:'寝返りの波',pil3:'三つの夢'};
const PWNX={pil3:'三つの杭',wave2:'両がわの影',fan:'闇のカーテン',rain:'黒い雨',bomb:'追ってくる影',warp:'背後',shd:'闇の衣',heal:'闇をすう',dark:'消灯',pull:'引きこむ闇',slowf:'重い時間',frz:'強制停止'};
const PWK=m=>E.d.ex?POWX[CH[m.ch].id]:POW[E.i];
/* 闇落ちアモーレ：体力が3分の2でヨーカンとスネーキーピーク、3分の1で闇落ちゴジョーを呼ぶ。援軍がいるあいだは受けるダメージが減る */
function evPhase(){const m=E.main,p=G.f[0];if(!m||m.down||p.down||p.hp<=0)return;if(E.al&&!E.al.down&&!m.ph2)E.al.hp=Math.max(E.al.hp,18); /* おねかみは、闇落ちゴジョーが来るまで倒れない */
 const boom=()=>{m.stun=0;sfx.roar();sfx.sure();burst(m.x,-80,34,['#2a1247','#5a2a8c','#fff'],11);if(!calm)G.shake=14},add=(side,id)=>{evSpawn({side,id});const n=E.foes[E.foes.length-1];n.help=1;E.ban=null;return n};
 if(!m.ph1&&m.hp<=m.mx*2/3){m.ph1=1;add('L','yokan');add('R','peak');boom();evTalk(T9('g2'),()=>{evAlly('one',clamp(p.x-p.face*150,60,W-60));const a=E.al;a.am=.32;a.dm=.16;a.face=p.face;a.sp=200;burst(a.x,-70,24,['#fff','#c9a5ff','#ffd24a'],8);sfx.warp();word(a.x,-165,'おねかみ、参戦！','#e0b8ff',30);E.ban={t:0,n:'おねかみ 参戦',ch:a.ch}})}
 else if(!m.ph2&&m.hp<=m.mx/3){m.ph2=1;const g=add('R','yamig');boom();if(E.al&&!E.al.down){g.y=-900;g.enter=0;g.hid=1;E.cine={t:0,g,a:E.al};for(const f of[p,E.al,...E.foes]){f.act=null;f.dash=0;f.vx=0;f.held={}}E.hz=[];G.shots=[];G.quake=null}else evTalk(T9('g3').slice(1))}
 m.dm=E.foes.some(q=>q.help&&!q.down)?.72:1}
/* 闇落ちゴジョーが、時間を止めておねかみをたおす場面。このあいだ、ほかの動きは止める */
function cineTick(){const C=E.cine,{g,a}=C,p=G.f[0],t=++C.t,S0=34,S1=112;if(t===1){sfx.bell();const d=a.x-p.x;C.ax=clamp(Math.abs(d)>250||Math.abs(d)<90?p.x+(Math.sign(d)||1)*170:a.x,90,W-90);a.y=0;a.vy=0;a.stun=a.ice=0}
 for(const f of[p,...E.foes])if(f!==g&&f.y<0){f.vy=(f.vy||0)+FALL;f.y=Math.min(0,f.y+f.vy);if(f.y===0)f.vy=0}
 if(t<=16)a.x=lerp(a.x,C.ax,.25);if(t===12)word(a.x,-168,'……え？','#fff',28);
 if(t===22){sfx.dash();g.x=a.x;g.act={k:'s',t:14,dur:60,hit:1,x0:a.x,fx:-420,X:a.x}}if(t>=22&&t<S0){g.hid=0;g.x=a.x+(a.x>p.x?46:-46);g.y=Math.min(0,-420*(1-(t-22)/(S0-22)));g.face=Math.sign(a.x-g.x)||1}
 if(t===S0){g.y=0;sfx.flash();sfx.warp();tone(900,60,.7,'sawtooth',.16);sfx.quake();if(!calm)G.shake=12;word(a.x,-190,'時よ、止まれ','#cfe2ff',34);g.act={k:'x',t:TZ0,dur:168,hit:1,X:a.x};a.err=2;a.ice=99}
 if(t>S0&&t<S1){g.act.t=TZ0+(t-S0)*(TZ1-2-TZ0)/(S1-S0);if((t-S0)%9===0){C.n=(C.n||0)+1;g.x=clamp(a.x+(C.n%2?1:-1)*(52+C.n*5),42,W-42);g.face=Math.sign(a.x-g.x)||1;sfx.swing();burst(a.x+rnd(-22,22),-rnd(40,130),5,['#fff','#cfe2ff'],6)}if(t%6===0)tone(1300,1250,.03,'square',.05)}
 if(t===S1){g.act.t=TZ1;sfx.brk();sfx.ko();sfx.flash();if(!calm)G.shake=20;C.d=Math.sign(a.x-g.x)||1;a.ice=0;a.err=0;a.hp=0;a.down=true;a.stun=999;a.vy=-10;a.vx=C.d*6;burst(a.x,-80,46,['#ff4a5a','#fff','#cfe2ff','#c9a5ff'],13);word(a.x,-150,'瞬殺','#ff4a5a',58)}
 if(t>S1){g.act=t<S1+8?g.act:null;if(g.act)g.act.t=TZ1+(t-S1);a.x=clamp(a.x+a.vx,42,W-42);a.y+=a.vy;if(a.y<0)a.vy+=FALL;else{a.vy=a.vy>3?-a.vy*.3:0;a.y=0;a.vx*=.8}a.show=lerp(a.show,0,.12);g.face=Math.sign(p.x-g.x)||1}
 if(t===S1+62){g.pw=150;g.cd=70;g.ai.t=50;p.iv=60;E.cine=null;E.ban={t:0,n:g.name,ch:g.ch};a.dt=30;evTalk(T9('g3'))}}
function evPower(m){
 const K=PWK(m),p=G.f[0],PN=m.ch==='yume'?PWNY:E.d.ex?PWNX:PWN[E.i];if(!K||!(m.boss||m.mob==='lock')||m.down||m.enter||E.ph!=='wave'||p.down)return;
 if(!m.rage&&m.hp<m.mx*.5){m.rage=1;if(m.lv)m.lv=Math.min(3,m.lv+.25);m.am*=1.06;m.pw=70;word(m.x,m.y-190,'本気！','#ff5a4a',40);sfx.roar();burst(m.x,m.y-80,26,['#ff5a4a','#ffd24a','#fff'],9);if(!calm)G.shake=10}
 m.pw=(m.pw??K.gap*.55)-(m.rage?1.45:1);if(m.pw>0||m.stun>0||m.ice>0||m.act&&m.act.k==='x')return;m.pw=K.gap*rnd(.85,1.15);
 const k=K.l[(m.pn=(m.pn??-1)+1)%K.l.length],ex=E.d.ex,q=(ex?50:Math.max(36,58-E.i*2.6))*(m.rage?ex?.92:.88:1)|0;
 if(k==='smn'&&((m.sm||0)>=3||E.foes.filter(o=>!o.down).length>=3)){m.pw=60;return}
 if(k==='heal'&&((m.hn||0)>=2||m.hp>m.mx*.75)){m.pw=30;return}if(k==='heal')m.hn=(m.hn||0)+1;
 word(m.x,m.y-175,PN[k],PWC[E.i],25);sfx.sure?.();m.cast=36;if(m.rage&&E.i>3&&!m.cmb){m.cmb=1;m.pw=52}else m.cmb=0;
 if(k==='pil1'){pil(m,p.x,q)}
 else if(k==='pil3'){const s=dice(2)?1:-1;pil(m,p.x,q);pil(m,p.x+s*125,q+16);pil(m,p.x-s*125,q+32)}
 else if(k==='bomb'){for(let i=0;i<(ex?3:4);i++)E.hz.push({k:'pil',m,x:p.x,t:-i*(ex?32:24),pre:q,w:ex?42:50,aim:1})}
 else if(k==='fan'){const s=p.x<W/2?1:-1,x=clamp(p.x-s*230,60,W-60);for(let i=0;i<(ex?5:6);i++)E.hz.push({k:'pil',m,x:clamp(x+s*i*(ex?104:92),50,W-50),t:-i*(ex?14:11),pre:q,w:ex?38:44})}
 else if(k==='wave'){const s=Math.sign(p.x-m.x)||1;E.hz.push({k:'wav',m,x:m.x+s*30,v:s*6.4,t:-24})}
 else if(k==='wave2'){for(const s of[-1,1]){E.hz.push({k:'wav',m,x:m.x+s*30,v:s*6.8,t:-24});if(m.rage)E.hz.push({k:'wav',m,x:m.x+s*30,v:s*6.8,t:-70})}}
 else if(k==='rain'){for(let i=0;i<(ex?6:9);i++)E.hz.push({k:'pil',m,x:i%3===0?p.x:rnd(60,W-60),t:-i*(ex?23:17),pre:q,w:ex?33:38,aim:i%3===0?1:0})}
 else if(k==='warp')m.wp=38;
 else if(k==='dark')E.dkt=330;
 else if(k==='pull')m.pull=105;
 else if(k==='slowf'){timeField(p,150)}
 else if(k==='frz'){pil(m,p.x,q+8,58);E.hz.at(-1).frz=1}
 else if(k==='heal'){m.heal=130;m.hl0=m.hp}
 else if(k==='shd'){m.shd=m.shm=26+E.i*3;m.sht=600}
 else if(k==='smn'){m.sm=(m.sm||0)+1;evSpawn({side:m.x>p.x?'L':'R',id:['tag','spark','film'][Math.max(0,E.i-5)]||'tag'});const n=E.foes[E.foes.length-1];n.smn=1;n.hp=n.mx=n.show=n.mx*.6}}
const wpX=p=>clamp(p.x-p.face*88,50,W-50);
function evHz(){
 const p=G.f[0];evPhase();if(E.dkt>0)E.dkt--;for(const m of E.foes){evPower(m);if(m.pull>0){if(m.down||m.stun>0)m.pull=0;else{m.pull--;if(p.y===0&&!p.dash)p.x=clamp(p.x+Math.sign(m.x-p.x)*2.3,42,W-42);if(m.pull%9===0)burst((p.x+m.x)/2,-60,3,['#2a1247','#8a5ad0'],4);if(m.pull===30)wav(m,m.x,Math.sign(p.x-m.x)*7.2)}}if(m.cast>0)m.cast--;if(m.shd>0&&--m.sht<=0)m.shd=0;if(m.down){m.wp=m.heal=0;continue}
  if(m.wp>0){if(m.stun>0)m.wp=0;else if(--m.wp===0){burst(m.x,m.y-70,16,['#2a1c3a',PWC[E.i]],7);m.x=wpX(p);m.y=0;m.vy=0;m.face=Math.sign(p.x-m.x)||1;m.act=null;m.dash=0;burst(m.x,-70,16,['#2a1c3a',PWC[E.i]],7);sfx.dash();start(m,'p')}}
  if(m.heal>0){if(m.hl0-m.hp>9){m.heal=0;m.stun=34;m.act=null;word(m.x,m.y-150,'回復を止めた！','#fff36b',30);sfx.brk()}else if(--m.heal===0){m.hp=Math.min(m.mx,m.hp+m.mx*.12);word(m.x,m.y-150,'体力が戻った','#8fffb0',30);sfx.sup()}}}
 for(const z of E.hz){if(z.m.down||E.ph!=='wave'){z.dead=1;continue}z.t++;if(z.t<0){continue}
  if(z.k==='pil'){if(z.aim){z.x=clamp(p.x,50,W-50);z.aim=0}if(z.t===1)sfx.cur();if(z.t===z.pre){sfx.quake();burst(z.x,-8,14,[PWC[E.i],'#fff'],7);if(!calm)G.shake=Math.max(G.shake,5)}if(z.t>=z.pre&&z.t<z.pre+9&&!z.hit&&Math.abs(p.x-z.x)<z.w+8&&p.y>-190){z.hit=1;if(hurt(z.m,p,{dmg:E.d.ex?4.2:6,stun:E.d.ex?14:20,kb:5,w:'ドガッ',spl:1},p.x,p.y-60)==='hit'&&z.frz&&p.hp>0){p.ice=42;p.err=1;p.stun=0}}if(z.t>z.pre+22)z.dead=1}
  else{if(z.t===1)sfx.dash();z.x+=z.v;if(!z.hit&&Math.abs(p.x-z.x)<24&&p.y>-30){z.hit=1;hurt(z.m,p,{dmg:5,stun:18,kb:6,w:'ザザッ',spl:1},p.x,p.y-30)}if(z.x<-40||z.x>W+40)z.dead=1}}
 E.hz=E.hz.filter(z=>!z.dead)}
function hzDraw(gy){const col=PWC[E.i];c.save();c.translate(-G.cam,gy);c.lineCap='round';
 for(const z of E.hz){if(z.t<0)continue;if(z.k==='pil'){const k=z.t/z.pre;if(k<1){c.globalAlpha=.25+.3*k;c.fillStyle=col;c.fillRect(z.x-z.w,-240,z.w*2,240);c.globalAlpha=1;path(col+'66',3,()=>c.ellipse(z.x,-1,z.w,11,0,0,7));c.strokeStyle=G.frame%8<4?'#fff':col;c.lineWidth=4;c.beginPath();c.ellipse(z.x,-1,z.w*k,11*k,0,0,7);c.stroke();txt('！',z.x,-70,30,'#fff','center',6)}
   else{c.globalAlpha=Math.max(0,1-(z.t-z.pre)/22);c.fillStyle=col;c.fillRect(z.x-z.w,-G.VH,z.w*2,G.VH);c.fillStyle='#fff';c.fillRect(z.x-z.w*.55,-G.VH,z.w*1.1,G.VH);c.globalAlpha=1}}
  else{const s=Math.sign(z.v),b=Math.sin(G.frame*.7)*3;path(col,3.5,()=>{c.moveTo(z.x-s*26,0);c.quadraticCurveTo(z.x-s*8,-14,z.x+s*4,-36-b);c.quadraticCurveTo(z.x+s*24,-18,z.x+s*20,0);c.closePath()});path('#fff',0,()=>{c.moveTo(z.x-s*8,0);c.quadraticCurveTo(z.x,-10,z.x+s*5,-22-b);c.quadraticCurveTo(z.x+s*13,-10,z.x+s*11,0);c.closePath()})}}
 for(const m of E.foes){if(m.down)continue;if(m.wp>0){const x=wpX(G.f[0]);c.globalAlpha=.75;path('#1c1028',3,()=>c.ellipse(x,-1,40*(1-m.wp/46),9,0,0,7));c.globalAlpha=1;txt('！',x,-60,32,col,'center',6)}if(m.heal>0){const k=1-m.heal/130;c.strokeStyle='#5dff8a';c.lineWidth=6;c.beginPath();c.arc(m.x,m.y-78,74,-Math.PI/2,-Math.PI/2+Math.PI*2*k);c.stroke();txt('たたいて止めろ！',m.x,m.y-172,19,'#8fffb0','center',5)}if(m.rage)sayGlow(m.x,m.y-75,95+Math.sin(G.frame*.2)*8,'#ff3a2a',.42);if(m.shd>0){const n=Math.ceil(4*m.shd/m.shm);c.strokeStyle=col;c.lineWidth=3;c.globalAlpha=.55;c.beginPath();c.ellipse(m.x,m.y-72,64,88,0,0,7);c.stroke();c.globalAlpha=1;for(let i=0;i<n;i++){const a=G.frame*.045+i*Math.PI/2,x=m.x+Math.cos(a)*64,y=m.y-72+Math.sin(a)*86;sayGlow(x,y,22,col,.7);ball(x,y,8,'#fff2c0')}}}
 for(const m of E.foes)if(m.boss&&m!==E.foes.find(q=>!q.down&&q.boss)&&!m.down)miniBar(m.x,m.y-CH[m.ch].tall-8,m.hp/m.mx,'#ff5a4a',64);
 c.restore()}
/* 味方の援護：ゴジョーは敵を短くスローに、ミンゴは近くの自分への弾をふせぐ */
function evAssist(a,o){if(a.sh>0)a.sh--;if(--a.sp>0||!o)return;a.sp=620;if(CH[a.ch].id==='gojo'){for(const q of E.hostile(a))timeField(q,100);word(a.x,a.y-165,'ゴジョーの援護：時の支配','#a5f6ff',22)}else if(CH[a.ch].id==='one'){for(const q of E.hostile(a)){q.stun=Math.max(q.stun,26);q.act=q.act&&q.act.k==='x'?q.act:null;burst(q.x,q.y-80,10,['#fff','#c9a5ff'],5)}sfx.cur();sfx.flash();word(a.x,a.y-165,'おねかみの援護：ストップ','#e0b8ff',22)}else{a.sh=200;sfx.brk();word(a.x,a.y-165,'ミンゴの援護：通行止め','#ffb8b0',22)}}
function evAfter(){const d=E.d;evTalk(T9('c'),()=>{if(d.after){E.bg=d.after;E.train=1;sfx.sure();evTalk([...(T9('e')||[]),'エイハ「路線図、復旧。全線つながった」'],()=>evOver(true))}else if(d.ex)evTalk(T9('f'),()=>evOver(true));else evOver(true)})}
/* 結果とごほうび */
const EM=[
 {id:1,t:'入口の見張り',c:'第1面をクリアする',s:0,tk:1},{id:2,t:'帰り道の矢印',c:'第3面を、味方のゴジョーが倒れずにクリアする',s:2,tk:1},{id:3,t:'洞窟の窓',c:'第4面をクリアする',s:3,tk:1},
 {id:4,g:1,t:'眼鏡はふたつ',c:'第5面で、分身が出ているあいだに、本物のヨーカンへ攻撃を3回当ててクリアする',s:4,r:'称号「見る目あり」'},{id:5,g:1,t:'迷子はこちら',c:'第6面を、味方のミンゴが倒れずにクリアする',s:5,r:'アクセサリー「星の扇」',it:'sfan'},{id:6,t:'始発、通します',c:'第8面をクリアする',s:7,tk:1},
 {id:7,g:2,t:'揺れる倉庫',c:'アモーレ鈴木の「人工地震」をマクドに当てて、第3面をクリアする',s:2,r:'アクセサリー「制帽のチャーム」',it:'ccap'},{id:8,g:2,t:'いつかの約束',c:'アモーレ鈴木で、本編の全8面をクリアする',s:7,r:'衣装「駅長鈴木」と後日談',it:'eki',n:8,v:()=>[0,1,2,3,4,5,6,7].filter(heroDone).length},
 {id:9,g:1,t:'逆の窓から',c:'ミンゴ、ネコスキ、ロードーのだれかで、第4面をクリアする',s:3,r:'マップ「静かな城門」',it:'m11'},{id:10,g:1,t:'無人回送',c:'EXをクリアする',s:8,tk:5,sl:1,it:'kinf',r:'「金の改札フレーム」'}];
EM.push({id:11,g:1,t:'早足の保線',c:'第3面を75秒以内にクリアする（会話の時間は入りません）',s:2,tk:1},{id:12,g:1,t:'札に頼らない',c:'第2面を、必殺技を使わずにクリアする',s:1,tk:1},
 {id:16,g:1,t:'ひとりで湖へ',c:'第7面を、体力を半分以上残してクリアする',s:6,tk:2},{id:17,g:1,t:'十秒の余裕',c:'第8面を、体力を半分以上残してクリアする',s:7,tk:3},{id:18,g:2,t:'ひとり保線',c:'アモーレ鈴木で、EXをクリアする',s:8,tk:5},
 {id:13,g:3,t:'余裕の見まわり',c:'体力を4分の3以上残して、4つの面をクリアする',s:0,tk:2,n:4,v:()=>Math.min(4,bestN())},{id:14,g:3,t:'百体の撤去',c:'イベントで、敵を合計100体倒す（負けても数えます）',s:0,tk:2,n:100,v:()=>Math.min(100,bag.cn.ek)},{id:15,g:3,t:'いろんな保線員',c:'5人のちがうキャラで、どれかの面をクリアする',s:0,tk:2,n:5,v:()=>Math.min(5,Object.keys(bag.got).filter(k=>/^e2:c\d+$/.test(k)).length)});
/* a:1 は、進み具合の記録だけで決まるもの。もう満たしている人は、開いたときに達成になる。ごほうびは、どれも自分で受け取る */
const evDid=i=>()=>+!!bag.got['e2:s'+EK(i)];
EM.push({id:19,a:1,t:'牢屋からの帰り',c:'第2面をクリアする',s:1,tk:1,n:1,v:evDid(1)},{id:20,a:1,t:'足もと注意',c:'第5面をクリアする',s:4,tk:1,n:1,v:evDid(4)},{id:21,a:1,t:'点呼、よし',c:'第6面をクリアする',s:5,tk:1,n:1,v:evDid(5)},{id:22,a:1,t:'湖まで直通',c:'第7面をクリアする',s:6,tk:1,n:1,v:evDid(6)},
 {id:23,g:1,t:'連結、よし',c:'5ヒット以上を続けて当てて、どれかの面をクリアする',s:0,tk:1},{id:24,g:1,t:'八両編成',c:'8ヒット以上を続けて当てて、どれかの面をクリアする',s:0,tk:2},
 {id:25,g:1,t:'かけこみ禁止',c:'第4面を、ダッシュを使わずにクリアする',s:3,tk:1},{id:26,g:1,t:'素手の点検',c:'第3面を、技も必殺技も使わずにクリアする',s:2,tk:2},{id:27,g:1,t:'代わりの運転士',c:'アモーレ鈴木ではないキャラで、EXをクリアする',s:8,tk:3},
 {id:28,g:3,t:'三百体の撤去',c:'イベントで、敵を合計300体倒す（負けても数えます）',s:0,tk:2,n:300,v:()=>Math.min(300,bag.cn.ek)},{id:29,g:3,t:'交代で保線',c:'10人のちがうキャラで、どれかの面をクリアする',s:0,tk:3,n:10,v:()=>Math.min(10,evUsed())},{id:30,g:3,t:'おかえり、みんな',c:'イベントの仲間を5人集める',s:0,tk:3,n:5,v:()=>Math.min(5,PAL.filter(P=>has(P.id)).length)});
const evUsed=()=>Object.keys(bag.got).filter(k=>/^e2:c\d+$/.test(k)).length,emAuto=()=>{for(const m of EM)if((m.a||m.g===3)&&!emDone(m)&&m.v()>=m.n)bag.got['e2:m'+m.id]=1};
/* 体力の線：4分の3以上でクリアした印。q は鈴木、b はどのキャラでも */
const LINE=75,alPct=()=>!E.al?null:E.al.down?0:100*E.al.hp/E.al.mx,alOK=(v=LINE)=>!E.al||E.d.ex||alPct()>=v,heroN=n=>[0,1,2,3,4,5,6,7].slice(0,n).filter(heroDone).length,lineDone=i=>!!bag.got['e2:q'+EK(i)],bestN=()=>[0,1,2,3,4,5,6,7].filter(i=>bag.got['e2:b'+EK(i)]).length,lineN=()=>[0,1,2,3,4,5,6,7].filter(lineDone).length;
const EG=['初めてのクリア','特別な挑戦','アモーレ鈴木で挑戦','こつこつ'],emDone=m=>!!bag.got['e2:m'+m.id],emGot=m=>!!bag.got['e2:r'+m.id],emReady=()=>(emAuto(),EM.filter(m=>emDone(m)&&!emGot(m)));
const QPIC='data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 60 60"><rect width="60" height="60" fill="#22090a"/><text x="30" y="43" font-size="36" font-weight="900" font-family="sans-serif" text-anchor="middle" fill="#ffc62b">?</text></svg>');
/* 仲間の条件。やさしい順。s その場で決まる面と need 要る体力、l いくつもの面にまたがるもの（[クリアする面の数, 4分の3で通す面の数]） */
const PAL=[
 {id:'mingo',s:0,need:75,f:'q1',t:'第1面を、体力を4分の3以上残してクリア'},
 {id:'pq',s:1,need:75,f:'q2',t:'第2面を、自分と味方の体力を4分の3以上残してクリア'},
 {id:'nekosuki',s:5,need:0,al:50,f:'n6',t:'第6面を、味方の体力を半分以上残してクリア'},
 {id:'eiha',l:[7,3],sh:6,t:'第1面から第7面まで、すべてクリア。そのうち3つは、自分と味方の体力を4分の3以上残す'},
 {id:'rodo',l:[8,4],sh:3,t:'本編の全8面をクリア。そのうち4つは、自分と味方の体力を4分の3以上残す'},
 {id:'gojo',s:8,need:0,f:'nx',after:'rodo',sh:1,t:'ロードーを仲間にしてから、EXをクリア'},
 {id:'yamig',s:8,need:50,f:'ng4',any:1,t:'どのキャラでもよいので、EXで、体力を半分以上残して最後のボスを撃破'},
 {id:'yamis',s:8,need:75,f:'ns',who:'naru',t:'？？？でEXに挑み、体力を4分の3以上残して最後のボスを撃破'}],
 palWho=P=>P.any||(P.who?CH[G.f[0].ch].id===P.who:G.f[0].ch===0),
 has=id=>bag.own.includes(id),palOK=P=>P.l?heroN(P.l[0])===P.l[0]&&lineN()>=P.l[1]:!!bag.got['e2:'+P.f]&&(!P.after||has(P.after)),palKnown=P=>has(P.id)||!/^yami/.test(P.id)&&done(P.sh??P.s);
/* 次に行くとよい面と、その面で線が要るか */
const palNext=P=>P.after&&!has(P.after)?palNext(PAL.find(q=>q.id===P.after)):P.l?[0,1,2,3,4,5,6,7].slice(0,P.l[0]).find(k=>!heroDone(k))??[0,1,2,3,4,5,6,7].find(k=>!lineDone(k))??0:P.s,
 palHere=i=>PAL.filter(P=>!has(P.id)&&P.s===i&&palWho(P)&&(!P.after||has(P.after))).sort((a,b)=>b.need-a.need)[0]||(G.f[0].ch===0&&i<8&&!lineDone(i)?PAL.find(P=>P.l&&!has(P.id)&&lineN()<P.l[1])||null:null),needAt=i=>palHere(i)?.need??(i===8?0:LINE),needAl=i=>{const P=palHere(i);return i===8?0:P?P.al??P.need??LINE:i===8?0:LINE};
function evWin(){
 const i=E.i,hero=G.f[0].ch===0,g=bag.got,id=CH[G.f[0].ch].id,al=E.al&&!E.al.down,out=[];E.nw=i===8&&!g['e2:m10'];if(!g['e2:s'+EK(i)])out.push('はじめてのクリア！');g['e2:s'+EK(i)]=1;if(hero)g['e2:h'+EK(i)]=1;const hp=E.hpx??G.f[0].hp,pl=palHere(i);if(i<8&&hp>=LINE){g['e2:b'+EK(i)]=1;if(hero&&alOK())g['e2:q'+EK(i)]=1}for(const P of PAL)if(palWho(P)&&P.s===i&&(!P.after||has(P.after))&&hp>=P.need&&alOK(P.al??P.need))g['e2:'+P.f]=1;g['e2:c'+G.f[0].ch]=1;
 const hit={1:i===0,2:i===2&&al,3:i===3,4:i===4&&E.tru>=3,5:i===5&&al,6:i===7,7:i===2&&hero&&E.quaked,8:EM[7].v()>=8,9:i===3&&['mingo','nekosuki','rodo'].includes(id),10:i===8,11:i===2&&E.clock<=75*60,12:i===1&&!E.usedX,16:i===6&&hp>=50,17:i===7&&hp>=50,18:i===8&&hero,23:E.mh>=5,24:E.mh>=8,25:i===3&&!E.usedD,26:i===2&&!E.usedX&&!E.usedS,27:i===8&&!hero};
 for(const m of EM)if((hit[m.id]||(m.a||m.g===3)&&m.v()>=m.n)&&!emDone(m)){g['e2:m'+m.id]=1;out.push(`ミッション達成「${m.t}」`)}
 for(const P of PAL){const p=P.id;if(palOK(P)&&!bag.own.includes(p)){bag.own.push(p);delete g['x:'+p];out.push(`${CH[chOf(p)].name}が仲間になった！`)}}
 for(const m of EM)if(m.id===30&&!emDone(m)&&m.v()>=m.n){g['e2:m30']=1;out.push(`ミッション達成「${m.t}」`)}
 if(pl&&pl.s===i&&!has(pl.id))out.push(`${palKnown(pl)?CH[chOf(pl.id)].name:'？？？'}は、${hide(pl.t,3)}すると仲間になる（今回は${E.al?`自分${Math.floor(hp)}%、味方${Math.floor(alPct())}%`:Math.floor(hp)+'%'}）`);
 keepBag();return out}
function evOver(win){
 G.ph='end';E.ban=null;bag.cn.ek=Math.min(1e6,(bag.cn.ek||0)+E.kc);const out=win?E.done||evWin():[];const rn=emReady().length,gv=rn?`ごほうびが${rn}個受け取れます`:'';keepBag();$('res').textContent=win?E.fin?'ミッションクリア！':'CLEAR！':'失敗…';$('tip').textContent=win?(out.length?out.slice(0,4).join('\n')+(gv?'\n'+gv:''):SF(E.i)+'「'+E.d.n+'」をクリアしました'):'この面のはじめから、もう一度挑戦できます'+(gv?'\nミッション達成！ '+gv:'');
 if(win&&E.fin&&E.i===8)$('tip').textContent=[E.nw?'「無人回送」のごほうびで、限定チケット 5枚、選択チケット 1枚、金の改札フレームがもらえます':'',...out.filter(s=>!/^(EXクリア|はじめての)/.test(s)).slice(0,4),gv].filter(Boolean).join('\n')||'EXをクリアしました';
 if(win)sfx.fan();$('again').hidden=$('resel').hidden=false;const nx=win&&E.i<8&&openS(E.i+1);E.nx=nx;label('again',nx?'次の面へ':'もう一度');label('resel','キャラ変更');label('back',rn?'ごほうびを受け取る':'イベントへ');if(rn)qtab='m';show('over')}
/* ---------- 描く ---------- */
function evScene(gy){
 const cam=E.ox+G.cam;bgDraw(E.bg,gy,cam,3300-G.VW);
 c.save();c.translate(-cam,gy);const dark=/metro|jail/.test(E.bg);if(E.bg!=='campus')for(let x=Math.floor((cam-80)/460)*460+150;x<cam+G.VW+80;x+=460){if(dark){box(x-8,-236,16,238,'#4a4252',3);box(x-20,-10,40,12,'#5d5468',3);box(x-26,-246,52,14,'#5d5468',3);sayGlow(x,-218,60,'#ffc86a',.45);path('#ffe9a0',2.5,()=>c.roundRect(x-9,-232,18,22,5))}else{box(x-5,-170,10,172,'#6b4630',3);box(x-5,-166,40,7,'#6b4630',3);sayGlow(x+28,-138,52,'#ffb45a',.4);path('#ff8a4a',2.5,()=>c.ellipse(x+28,-140,13,17,0,0,7));c.fillStyle='#ffe9a0';c.fillRect(x+21,-146,14,3)}}
 if(E.d.ex&&E.sign){const s=E.sign,k=s.f?Math.abs(Math.cos(Math.min(s.f,20)/20*Math.PI)):1,x=s.x+E.ox;box(x-4,-54,8,56,'#7a5234',3);c.save();c.translate(x,-78);c.scale(Math.max(.06,k),1);box(-34,-24,68,46,s.f>10?'#fff4d0':'#e9dcc0',3);if(s.f>10)txt(['窓','扇','■'][E.signs-1]||'',0,10,26,'#7a3323','center',0);else txt('？',0,9,24,'#c9b48a','center',0);c.restore();if(!s.f)txt('なぐって、めくろう',x,-124,16,'#fff36b','center',5)}
 if(E.train){const x=cam+G.VW+500-(G.frame*9%(G.VW+1500));for(let i=0;i<3;i++){box(x+i*250,-190,240,130,'#e9eef2',4);box(x+i*250,-112,240,18,'#e23a2c',2);for(let j=0;j<4;j++)box(x+i*250+18+j*54,-172,40,40,'#ffe9a0',2.5)}}
 c.restore()}
function mobDraw(m){
 const M=m.M,t=G.frame,pre=m.st==='pre',act=m.st==='act',rest=m.st==='rest',z=m.el?1.16:1,sh=pre&&t%6<3?1.5:0;if(m.boom)return;
 c.save();c.translate(m.x+(sh?rnd(-sh,sh):0),m.y);if(m.down){c.globalAlpha=Math.max(0,1-(m.dt||0)/46);c.rotate(m.face*-.02*(m.dt||0))}c.scale(m.face*z,z);c.lineJoin=c.lineCap='round';const bob=Math.sin(m.walk*3)*3;
 if(pre){c.strokeStyle='#ff4a2a';c.lineWidth=4;c.globalAlpha=.8;c.beginPath();if(m.mob==='film'||m.mob==='chip'||m.mob==='roller'){c.setLineDash([14,9]);c.moveTo(30,-24);c.lineTo(m.mob==='film'?360:m.mob==='roller'?520:240,-24)}else if(m.mob==='spark'||m.mob==='box')c.ellipse(m.mob==='box'?0:0,-1,m.mob==='spark'?78:60,10,0,0,7);else c.arc(40,-M.h*.5,18,0,7);c.stroke();c.setLineDash([]);c.globalAlpha=1}
 const say=(s,x,y,z,col,lw)=>{c.save();c.translate(x,y);c.scale(m.face,1);txt(s,0,0,z,col,'center',lw);c.restore()};const eye=(x,y,g=8,r=3.6,col='#fff')=>{for(const e of[x-g/2,x+g/2+3]){ball(e,y,r+1.6,col);c.fillStyle=pre||act?'#e23a2c':INK;c.beginPath();c.arc(e+1,y,r*.55,0,7);c.fill()}};
 if(m.mob==='chip'){c.save();c.translate(0,-26+Math.abs(bob)*-1);c.rotate(act?.35:pre?-.3:0);path('#8d8794',3,()=>{c.moveTo(-26,-10);c.lineTo(-12,-28);c.lineTo(16,-26);c.lineTo(28,-6);c.lineTo(22,22);c.lineTo(-20,24);c.closePath()});c.strokeStyle='#ff4a2a';c.lineWidth=4;c.beginPath();c.moveTo(-10,-26);c.lineTo(-2,-8);c.lineTo(-12,6);c.lineTo(-4,22);c.stroke();eye(10,-6);c.restore()}
 else if(m.mob==='gate'){box(-16,-10,12,12,'#4a5264',3);box(6,-10,12,12,'#4a5264',3);box(-20,-78+bob*.4,40,68,'#6f7789',3);for(let i=0;i<4;i++)box(-16+i*10,-72,5,56,'#c6cede',2);eye(6,-62);box(20,-74,9,60,rest?'#7a7f8c':'#aab4c8',3);c.save();c.translate(26,-44);c.rotate(pre?-1.3:act?.5:-.5);box(0,-5,34,9,'#ffc62b',3);ball(36,0,9,'#ffc62b');c.restore()}
 else if(m.mob==='box'){c.save();c.scale(1+(pre?.12:0),1-(pre?.18:0));c.rotate(m.y<0?m.vy*.02:0);box(-24,-46,48,46,'#a5703f',3);box(-24,-30,48,7,'#7a4d28',2);box(-6,-46,12,46,'#7a4d28',2);path('#2b1a12',0,()=>c.arc(-16,-6,10,0,7));eye(8,-20);c.restore()}
 else if(m.mob==='tag'){c.save();c.translate(0,-40+bob);c.scale(pre?Math.cos(t*.5):1,1);box(-20,-30,40,56,act||pre?'#fff':'#e8473a',3);say(pre?'？':'撤去',0,-8,15,pre?'#e8473a':'#fff',0);eye(0,8);c.restore();box(-3,-12,6,12,'#7a4d28',2)}
 else if(m.mob==='spark'){const f=pre&&(m.at<24?t%4<2:t%10<5);box(-17,-34+Math.abs(bob)*-1,34,34,f?'#fff':'#ec432c',3);box(-17,-22-Math.abs(bob),34,9,'#fff',1);eye(4,-26-Math.abs(bob),7,3);c.strokeStyle='#ffd24a';c.lineWidth=3;c.beginPath();c.moveTo(0,-36-Math.abs(bob));c.quadraticCurveTo(6,-48,14,-46);c.stroke();ball(15,-46-Math.abs(bob)*.5,f?6:3.5,'#ffd24a')}
 else if(m.mob==='film'){c.save();c.translate(0,-38+bob);const o=pre||act?.55:.2+Math.sin(t*.12)*.1;for(const d of[-1,1]){c.save();c.rotate(o*d);path('#e6ebf2',3,()=>{c.moveTo(-4,-5);c.lineTo(44,-2);c.lineTo(48,2);c.lineTo(-4,6);c.closePath()});c.restore();path('#1d1a26',3,()=>c.arc(-20,14*d,12,0,7));ball(-20,14*d,5,'#8f88a6')}box(-34,-6,28,12,'#1d1a26',2);for(let i=0;i<4;i++)box(-32+i*7,-4,4,3,'#fff',0);eye(-2,-2,7,3.4);c.restore()}
 else if(m.mob==='roller'){const w=m.at;c.save();if(act)c.translate(0,rnd(-1.5,1.5));box(-72,-92,144,62,rest?'#8c8a92':'#e0a32c',4);box(-72,-56,144,12,INK,0);for(let i=0;i<7;i++){c.fillStyle='#ffd84a';c.beginPath();c.moveTo(-70+i*21,-56);c.lineTo(-58+i*21,-56);c.lineTo(-66+i*21,-44);c.lineTo(-72+i*21,-44);c.fill()}box(30,-84,34,24,'#9fd8f0',3);box(-60,-104,24,14,'#5a5068',3);ball(66,-66,8,act||pre?'#ff5a3a':'#fff7c0');eye(47,-72,10,4);for(const x of[-46,0,46]){c.save();c.translate(x,-18);c.rotate(act||pre?t*.5:0);path('#2c2a38',4,()=>c.arc(0,0,18,0,7));c.strokeStyle='#9a97a8';c.lineWidth=3;c.beginPath();c.moveTo(-12,0);c.lineTo(12,0);c.moveTo(0,-12);c.lineTo(0,12);c.stroke();c.restore()}if(rest){say('いまだ！',0,-116,18,'#fff36b',5);for(let i=0;i<3;i++)ball(-48+i*6,-112-(t*1.5+i*20)%40,5+i*2,'#e6e6ee')}c.restore()}
 else if(m.mob==='lock'){box(-34,-14,20,16,'#4a5264',3);box(14,-14,20,16,'#4a5264',3);c.strokeStyle='#aab4c8';c.lineWidth=13;c.beginPath();c.arc(0,-92,24,Math.PI,0);c.stroke();box(-42,-92,84,80,'#c98a2c',4);box(-34,-84,68,64,'#e6b04a',3);eye(12,-62,14,5);c.strokeStyle=INK;c.lineWidth=4;c.beginPath();c.moveTo(8,-38);c.lineTo(28,-38);c.stroke();if(rest){sayGlow(-30,-52,44,'#fff36b',.8);ball(-32,-56,8,'#241a10');box(-35,-54,6,16,'#241a10',0);say('うしろがすき！',0,-134,16,'#fff36b',5)}for(const[d,a]of[[1,act&&m.at<42&&m.at>24?.4:pre?-1.4:-.5],[-1,act&&m.at<20?.4:pre?-1.7:-.8]]){c.save();c.translate(26*d+8,-54);c.rotate(a);box(0,-6,56,11,'#8d95a5',3);box(44,-18,9,13,'#8d95a5',3);box(30,-18,8,13,'#8d95a5',3);ball(0,0,10,'#aab4c8');c.restore()}}
 if(m.el&&!m.down){c.save();c.scale(m.face,1);txt('★',0,-M.h-14,22,'#ffd24a','center',5);c.restore()}
 if(m.ice>0){path('#77ddff90',3,()=>c.roundRect(-34,-M.h-6,68,M.h+8,12))}
 c.restore();if(!m.down&&m.hp<m.mx&&!M.big)miniBar(m.x,m.y-M.h*z-(m.el?26:12),m.hp/m.mx,'#ff7a4a',46);if(m.timeWarp>0)clockFace(m.x,m.y-M.h*.6,40,G.frame*.016)}
const miniBar=(x,y,k,col,w=60)=>{box(x-w/2,y,w,7,'#3a1611',2);c.fillStyle=col;c.fillRect(x-w/2+1.5,y+1.5,(w-3)*clamp(k,0,1),4)};
function evHud(){
 const{VW,VH}=G,p=G.f[0],R=VW-14-G.sr,x0=VW/2+34,w=R-x0,b=E.foes.find(m=>!m.down&&(m.boss||m.M?.big));
 if(E.dkt>0){const k=Math.min(1,E.dkt/24,(330-E.dkt)/24)*.93,x=p.x-G.cam,y=(G.gy||VH)+p.y-76,g=c.createRadialGradient(x,y,70,x,y,215);g.addColorStop(0,'rgba(6,2,14,0)');g.addColorStop(1,`rgba(6,2,14,${k})`);c.fillStyle=g;c.fillRect(-40,-60,VW+80,VH+140)}c.save();if(coarse)c.translate(0,G.safe);hud(p,false);
 const ND=needAt(E.i),NA=needAl(E.i);if((ND||NA)&&!E.fin){const bw=VW/2-88-G.sl,X=58+G.sl+bw*ND/100,ok=p.hp>=ND,ao=alOK(NA),P=palHere(E.i);if(ND){c.lineCap='butt';c.strokeStyle=INK;c.lineWidth=7;c.beginPath();c.moveTo(X+3,10);c.lineTo(X-3,40);c.stroke();c.strokeStyle=ok?'#5dff8a':'#d0b8b0';c.lineWidth=3.5;c.beginPath();c.moveTo(X+2.6,12);c.lineTo(X-2.6,38);c.stroke()}
  if(P){c.font=`400 15px ${F}`;const nx=(77+G.sl+Math.min(bw-46,c.measureText(pshow(0)).width));txt(P.l?ok?ao?`${E.al?'味方も':''}線以上でクリアしよう`:'味方の体力が線より少ない':'線より少なくなった':ok?ao?`${NA&&E.al?ND?'味方も':'味方が':''}線以上で、${palKnown(P)?CH[chOf(P.id)].name:'？？？'}が仲間に`:'味方の体力が線より少ない':'このままだと仲間にならない',nx,52,12.5,ok&&ao?'#8dffac':'#e0c8c0','left',4)}}
 if(b){txt(b.name,R,46,16,'#fffaf0','right',5);plate(x0-6,12,w,18,'#5b1a12');const q=k=>w*clamp(k,0,1);c.fillStyle='#fff';c.fillRect(x0+w-q(b.show/b.mx)-6,14,q(b.show/b.mx),13);c.fillStyle=grad(12,30,'#ff8a5a','#d92e1c');c.fillRect(x0+w-q(b.hp/b.mx)-6,14,q(b.hp/b.mx),13)}
 else if(E.ph!=='dream'&&E.ph!=='fin')txt(`のこり ${E.foes.filter(m=>!m.down&&!m.flee).length+E.q.length}`,R,30,17,'#fffaf0','right',5);
 if(E.wi>=0){const n=SN(E.i);txt(n,VW/2,22,19,'#ffd24a','center',6);for(let i=0;i<4;i++)path(i<E.wi?'#6fdc7c':i===E.wi?G.frame%30<18?'#ffd24a':'#fff6c8':'#3a1611',2.5,()=>c.arc(VW/2-24+i*16,38,5.5,0,7))}
 const a=E.al;if(a){const y=b?56:40;c.globalAlpha=a.down?.5:1;c.drawImage(faces[a.ch],R-30,y,28,28);c.strokeStyle='#4fb0ff';c.lineWidth=3;c.strokeRect(R-30,y,28,28);miniBar(R-74,y+15,a.hp/a.mx,'#4fb0ff',78);if(NA){const X=R-74-39+1.5+75*NA/100;c.lineCap='butt';c.strokeStyle=INK;c.lineWidth=5;c.beginPath();c.moveTo(X,y+11);c.lineTo(X,y+26);c.stroke();c.strokeStyle=alOK(NA)?'#5dff8a':'#d0b8b0';c.lineWidth=2.5;c.beginPath();c.moveTo(X,y+12.5);c.lineTo(X,y+24.5);c.stroke()}txt(a.down?'離脱':'味方 '+CH[a.ch].name,R-36,y+10,12,'#bfe4ff','right',4);c.globalAlpha=1}
 for(const q of E.q)if(q.t<40&&q.t>0&&!q.late&&G.frame%12<8){const l=q.side==='L',X=l?30+G.sl:VW-30-G.sr;path('#ffd24a',4,()=>{const s=l?1:-1;c.moveTo(X+s*16,VH*.42);c.lineTo(X-s*12,VH*.42-20);c.lineTo(X-s*12,VH*.42+20);c.closePath()});txt('！',X-(l?1:-1)*3,VH*.42+8,20,'#d92e1c','center',4)}
 for(const m of E.foes)if(!m.down&&!m.enter){const x=m.x-G.cam;if(x<-20||x>VW+20)path('#ff6a4a',3,()=>{const l=x<0,X=l?16+G.sl:VW-16-G.sr,Y=VH*.5+(E.foes.indexOf(m)*26),s=l?-1:1;c.moveTo(X+s*10,Y);c.lineTo(X-s*7,Y-11);c.lineTo(X-s*7,Y+11);c.closePath()})}
 c.restore();
 if(E.ph==='go'){const s=E.dir,k=Math.sin(G.frame*.2)*10;c.save();c.translate(VW/2+(s>0?1:-1)*(VW*.26+k),VH*.4);c.scale(s,1);path('#ffd24a',5,()=>{c.moveTo(-30,-13);c.lineTo(8,-13);c.lineTo(8,-30);c.lineTo(42,0);c.lineTo(8,30);c.lineTo(8,13);c.lineTo(-30,13);c.closePath()});c.restore();txt('GO!',VW/2+(s>0?1:-1)*(VW*.26+k)-s*4,VH*.4-38,28,'#fff','center',8)}
 if(E.ph==='win'&&E.t>10)txt(E.d.ex?'全区間、異常なし':'STAGE CLEAR！',VW/2,VH*.42,46,'#ffd24a','center',12);if(E.ph==='lose'&&E.t>14)txt('倒された…',VW/2,VH*.42,44,'#fffaf0','center',12);
 if(E.ban){const t=E.ban.t,k=Math.min(1,t/10,(110-t)/12),y=VH*.3;c.save();c.globalAlpha=k;c.fillStyle='#1a0a0ce0';c.fillRect(0,y-32,VW,60);c.fillStyle='#d92e1c';c.fillRect(0,y-35,VW,4);c.fillRect(0,y+27,VW,4);if(E.ban.ch!==undefined)c.drawImage(faces[E.ban.ch],VW/2-160-(1-k)*80,y-34,64,64);txt(E.ban.n,VW/2+10+(1-k)*80,y+12,32,'#fff36b','center',9);c.restore()}
 if(E.ph==='card'){const t=E.t,k=Math.min(1,t/12,(96-t)/12);c.save();c.globalAlpha=k;c.fillStyle='#12080ce6';c.fillRect(0,VH*.26,VW,VH*.42);txt(E.d.ex?'EX':`第${E.i+1}面`,VW/2,VH*.4,24,'#ffb07a','center',7);const s=Math.min(46,VW*.8/E.d.n.length);txt(E.d.n,VW/2,VH*.4+s+10,s,'#ffd24a','center',11);c.restore()}}
/* ---------- イベントの画面 ---------- */
let qtab='s';
function quest(t){
 if(typeof t==='string'){qtab=t;qOld=false}tour=null;E.say=null;talkShow();E.foes=[];E.al=null;G.shots=[];G.ph='title';G.mode='cpu';G.paused=false;stopMM();setup(G.pick[0],nextCh(G.pick[0]));show('quest');qDraw();$('quest').scrollTop=0}
let qOld=false;const emReady1=m=>+(emDone(m)&&!emGot(m));
function qDraw(){
 icons();const on=activeEvent(),n=emReady().length;$('qtk').innerHTML=chips(1);$('qtabs').innerHTML=[['s','ステージ'],['m','ミッション'],['p','仲間']].map(([k,t])=>`<button type="button" role="tab" aria-selected="${k===qtab}" data-q="${k}" class="${k===qtab?'on':''}">${t}${k==='m'&&n?`<i>${n}</i>`:''}</button>`).join('');
 let h='';h+=`<p class="qn"><b>開催期間　${EVENT.t}</b>　${['まもなく始まります。始まるまでお待ちください。','','イベントは終了しました。達成したミッションのごほうびは、受け取れます。'][evState()]}</p>`;
 if(qtab==='s'){if(bag.got['e2:fin'])h+='<button id="qen2">EXの結末をもう一度見る</button>';h+=`<p class="qn">1面は4ウェーブ。HPと必殺ゲージは次のウェーブへ持ちこします。どのキャラでも遊べます${EM.some(m=>m.g===2&&!emDone(m))?'が、アモーレ鈴木だけのごほうびもあります':''}。</p>`+STG.map((d,i)=>{const nx=on?STG.findIndex((_,k)=>openS(k)&&!done(k)):-1,o=on&&openS(i),bs=d.w[3].slice(1).replace('*','');return`<article class="${o?i===nx?'nx':'':'lk'}" style="--pic:url(art/${d.bg}.webp)">${i===nx?'<span class="nxt">つぎはここ</span>':''}<em>${i===8?'EX':'第'+(i+1)+'面'}</em><strong>${d.n}</strong><p>${d.ex?'選んだ1人だけで挑戦。味方なし。ウェーブに勝つと体力が50回復　ボス：'+(done(8)?'ゴジョー、エイハ、ミンゴ、闇落ちアモーレ':'？？？'):done(i)?`ボス：${BOSS[bs]?CH[chOf(bs)].name:MOB[bs].n}${d.al?`　味方：${CH[chOf(d.al[0])].name}`:''}`:`ボス：？？？${d.al?'　味方：？？？':''}`}</p><div>${done(i)?'<b class="ok">クリア済み</b>':''}${heroDone(i)&&i<8?'<b class="hr">鈴木</b>':''}<button data-s="${i}" ${o?'':'disabled'}>${o?'挑戦する':i===8?'全8面クリアで解放':'前の面をクリア'}</button></div></article>`}).join('')}
 if(qtab==='m')h+=(n>1?`<button id="qall">まとめて受け取る（${n}）</button>`:'')+[0,1,2,3].map(g=>{const l=EM.filter(m=>(m.g|0)===g&&(qOld||!emGot(m))).sort((a,b)=>emReady1(b)-emReady1(a));return(l.length?`<h3>${EG[g]}</h3>`:'')+l.map(m=>{const d=emDone(m),r=emGot(m),v=m.v?m.v():+d,N=m.n||1;return`<section class="${r?'got':d?'rd':''}"><div><strong>${m.t}</strong><p>${m.id===9?m.c:hide(m.c,m.s)}</p><p class="rw">ごほうび：${[m.tk&&`限定券 ${m.tk}枚`,m.sl&&`選択券 ${m.sl}枚`,m.r].filter(Boolean).join('、')}</p>${N>1&&!d?`<p class="pg">${v} / ${N}</p>`:''}</div>${r?'<b class="ok">受取済み</b>':d?`<button data-m="${m.id}">受け取る</button>`:`<button class="sub" data-s="${m.s}" ${on&&openS(m.s)?'':'disabled'}>${SF(m.s)}へ</button>`}</section>`}).join('')}).join('')+(EM.some(emGot)?`<button class="fold" id="qold">${qOld?'受け取りずみをかくす':`受け取りずみを見る（${EM.filter(emGot).length}）`}</button>`:'')+(emGot(EM[7])?'<button id="qep">後日談「忘れ物」を読む</button>':'');
 if(qtab==='p')h+='<p class="qn">アモーレ鈴木で条件を満たすと、仲間になって自分で操作できるようになります。体力ゲージの線が、必要な体力の目印です。下へ行くほど難しくなります。</p>'+[...PAL].sort((a,b)=>has(a.id)-has(b.id)).map(P=>{const i=chOf(P.id),o=has(P.id),k=palNext(P),kn=palKnown(P);return`<section class="${o?'got':''}"><img alt="" src="${kn?faceURL[i]:QPIC}"><div><strong>${kn?CH[i].name:'？？？'}</strong><p>${P.any||P.who?'':'鈴木で、'}${hide(P.t,3)}</p><p class="rw">${kn?CH[i].s.name+'／'+CH[i].x.name:'技は、まだひみつ'}</p>${P.l&&!o?`<p class="pg">クリア ${heroN(P.l[0])}/${P.l[0]}　4分の3以上 ${Math.min(P.l[1],lineN())}/${P.l[1]}</p>`:''}</div>${o?'<b class="ok">仲間</b>':`<button class="sub" data-s="${k}" ${on&&openS(k)?'':'disabled'}>${SF(k)}へ</button>`}</section>`}).join('');
 $('chapters').innerHTML=h}
function emGive(l){let tk=0,sl=0,nm=[];for(const m of l){if(!emDone(m)||emGot(m))continue;bag.got['e2:r'+m.id]=1;if(m.tk)tk+=m.tk;if(m.sl){sl+=m.sl;bag.sl=Math.min(99,bag.sl+m.sl)}if(m.it&&!bag.own.includes(m.it)){bag.own.push(m.it);delete bag.got['x:'+m.it]}if(m.r)nm.push(m.r)}if(!tk&&!nm.length)return'';bag.lt=Math.min(9999,bag.lt+tk);keepBag();return[tk?`限定チケット +${tk}枚（いま${bag.lt}枚）`:'',sl?`選択チケット +${sl}枚（ガチャの「交換」で使えます）`:'',...nm].filter(Boolean).join('、')}
function emTake(l){const t=emGive(l);if(!t)return;sfx.sup();const e=$('toast');toast((e.hidden?'':e.textContent+'　')+'イベントのごほうび！ '+t,6000);if(G.scr==='quest')qDraw()}
$('qtabs').onclick=e=>{const b=e.target.closest('[data-q]');if(b){sfx.cur();qtab=b.dataset.q;qDraw();$('quest').scrollTop=0}};
$('toDraw').onclick=()=>openShop(1);
$('chapters').onclick=e=>{const b=e.target.closest('button');if(!b||b.disabled)return;audio();if(b.id==='qold'){qOld=!qOld;sfx.cur();return qDraw()}if(b.id==='qen2')return finReplay();if(b.id==='qall')return emTake(emReady());if(b.id==='qep')return evTalk(TALK.S8.g);if(b.dataset.m)return emTake(EM.filter(m=>m.id===+b.dataset.m));if(b.dataset.s!==undefined&&activeEvent()){sfx.ok();tour={i:+b.dataset.s};select('cpu')}};
$('talk').onclick=e=>{e.stopPropagation();audio();talkNext(!!e.target.closest('#tskip'))};

/* 始まりと終わりの切りかわりを、開いたままの画面にも出す */
{let was=-1;const tick=()=>{const s=evState();if(s===was)return;was=s;$('m2s').textContent=['12/28 20時スタート','1/3まで開催中','終了しました'][s];badges();if(G.scr==='gift')giftbox();if(G.scr==='quest')qDraw();if(G.scr==='gacha'&&GA.on!==1)gacha()};every(5,tick);setTimeout(tick,0)}

function fight(){if(tour)return evStart(tour.i);
 if(net&&!net.host)return;audio();G.paused=false;G.round=1;const a=G.pick[0],b=net?net.opCh:G.warm||G.pick[1]===null||!hasCh(G.pick[1])?anyCh():G.pick[1];
 setup(a,b);G.f.forEach(f=>{f.win=0;f.ga=0});G.show=[a,b];G.ph='vs';if(net){net.fault=false;net.vt=null;net.r.presence({vt:null}).catch(()=>{})}stake();show('fight');
}
function finish(){
 if(watching()){const[a,b]=G.f,d=a.win===b.win,r=$('res');G.ph='end';net.peek=false;r.textContent=d?'引き分け':'勝ち！';if(!d){const s=document.createElement('small');s.textContent=pshow(a.win>b.win?0:1);r.prepend(s)}$('tip').textContent=`${a.win} - ${b.win}\n再戦が始まると、そのまま続きが見られます`;$('again').hidden=true;$('resel').hidden=false;label('resel','ほかの試合を見る');label('back','タイトルへ');show('over');return}
 const[a,b]=G.f,d=a.win===b.win,w=a.win>b.win?a:b,my=G.f[mine()],r=$('res'),rate=settle(d?.5:w===my?1:0);G.ph='end';const fair=G.warm||G.pick[1]===null;if(G.mode==='cpu'&&!d&&w===G.f[0]&&fair)soloWin();
 r.textContent=d?'引き分け':G.mode==='duo'?(w===a?'1P':'2P')+' の勝ち！':w===my?'YOU WIN':'YOU LOSE';
 if(!d){const s=document.createElement('small');s.textContent=pshow(G.f.indexOf(G.mode==='duo'?w:my));r.prepend(s)}
 const X=CH[(G.mode==='duo'?a:G.f[1-mine()]).ch].x;
 $('tip').textContent=net&&!net.host?G.mm?'相手が「もう一度」を押すと再戦です':'部屋を作った人が「もう一度」を押すと再戦です':G.mode==='duo'?`${a.win} - ${b.win}`:`必殺「${X.name}」：${X.note}`;
 if(G.mode==='cpu'&&!fair&&!d&&w===G.f[0])$('tip').textContent+='\n相手を選んだので、この勝ちはミッションに入りません';
 if(rate)$('tip').textContent=rate+(net.host?'':'\n'+$('tip').textContent);
 label('again','もう一度');$('again').hidden=!!net&&!net.host;$('resel').hidden=false;label('resel',G.warm?'待ち画面にもどる':net?G.mm?'次の相手をさがす':'部屋にもどる':'キャラを選びなおす');label('back',net&&!G.mm?'部屋を出る':'タイトルへ');show('over')}
function pause(){if(E.say)return;
 if(idle()||G.ph==='end'||G.paused||G.scr!=='fight')return;if(t2())return t2Pause();
 if(watching()){net.peek=true;$('res').textContent='観戦中';$('tip').textContent=`${pshow(0)} 対 ${pshow(1)}`;$('again').hidden=$('resel').hidden=false;label('again','つづける');label('resel','ほかの試合を見る');label('back','タイトルへ');show('over');return}
 if(net)net.peek=true;else G.paused=true;$('res').textContent=net?'対戦中':'ポーズ';$('tip').textContent=net?net.bet?net.lost?'相手が戻るのを待っています\n待てば勝ちになります。いまやめると数えません':'ネット対戦は止まりません\nここでやめると負けになります':'ネット対戦は止まりません':`技の確認：${CH[G.f[0].ch].s.name}（${CH[G.f[0].ch].s.note}）／${CH[G.f[0].ch].x.name}（${CH[G.f[0].ch].x.note}）`;
 $('again').hidden=false;label('again',net?'つづける':'再開');$('resel').hidden=!!net;label('resel',G.warm?'待ち画面にもどる':'キャラを選びなおす');label('back',tour?'イベントへ':net?'部屋を出る':'タイトルへ');show('over')}
$('again').onclick=()=>{if(t2())return t2Again();audio();if(tour&&!G.paused){sfx.ok();if(E.nx)tour.i++;E.nx=false;fight()}else if(net&&net.peek){net.peek=false;show('fight')}else if(G.paused){G.paused=false;show('fight')}else{sfx.ok();G.warm?warmup():fight()}};
$('resel').onclick=()=>t2()?T2.host&&(T2.run=0,G.ph='sel',G.paused=false,t2Lobby(),t2Tell()):watching()?bxOpen():G.warm?lobby():net?G.mm?seek():lobby():select(tour?'cpu':G.mode);
$('back').onclick=()=>{if(T2){sfx.cur();t2Quit();return lobby()}if(tour){sfx.cur();return quest()}if(net&&!G.mm)return leave('');if(net&&net.bet&&net.lost){const b=net.bet,f=net.fault,ch=G.pick[0];net.bet=null;title();online().then(on=>{if(on&&!f)unpend();else toast('切断したので負けになりました。'+rate(b,0,ch))});return}if(net&&net.bet){settle(0);net.r.presence({bye:1}).catch(()=>{});net.late=true}title()}; /* オンライン対戦を途中でやめたら負け */
$('pause').onclick=pause;
$('m1').onclick=()=>{audio();sfx.ok();select('cpu')};$('m2').onclick=()=>{audio();sfx.ok();quest('s')};$('m3').onclick=()=>{audio();sfx.ok();select('net')};$('m6').onclick=()=>{if(bag.dev)return;audio();sfx.ok();if(mmOn){G.mm=true;lobby();return}if(!renew('s'))select('net',true)};
/* 更新履歴。新しいものを上に足す：[番号, 日時, 見出し, [内容…]] */
