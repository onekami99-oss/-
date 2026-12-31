/* ---------- 試合の数字・結果カード・直近10戦 ----------
   G.st は [与えたダメージ, ガード成功, 必殺命中] を、G.f と同じ並びで持つ（ラウンドをまたいで足す）。数えるだけで、試合の計算には使わない。
   オンラインは作った側が数え、KOと試合の終わりの送信にだけ付ける。古い版が相手で届かないときは、数字の欄を出さない。イベントの面と観戦では出さない */
const st0=n=>{G.st=Array.from({length:n},()=>[0,0,0])},stIn=(v,n)=>Array.isArray(v)&&v.length===n&&v.every(Array.isArray)?v.map(a=>[0,1,2].map(i=>clamp(Math.round(+a[i])||0,0,9999))):null,stOut=()=>G.st?G.st.map(a=>a.map(Math.round)):0;
/* 当たったあと。h は当たる前の体力、r は hurt の答え。必殺は、1回の必殺につき1回だけ数える */
function stHit(a,d,o,h,r){if(!G.st||G.mode==='ev'||o.env||a===d)return;const s=G.st[G.f.indexOf(a)];if(!s)return;d.lh=a;s[0]+=Math.max(0,h-d.hp);if(o.sup&&a.sx&&h>d.hp&&r!=='miss'){a.sx=0;s[2]++}}
/* 続けて当たる技をガードしたときは、まとめて1回 */
function stGuard(d){if(!G.st||G.mode==='ev')return;const s=G.st[G.f.indexOf(d)];if(s&&G.frame-(d.gq??-99)>20)s[1]++;d.gq=G.frame}
/* 毒で減った分は、毒にした人のダメージ */
function stPoison(f){if(!G.st||G.mode==='ev')return;if(f.poison>(f.pq||0))f.pb=f.lh;f.pq=f.poison-1;const s=G.st[G.f.indexOf(f.pb)];if(s)s[0]+=clamp(f.hp-1,0,.045)}

/* ---------- 記録 ---------- localStorage の egghist に、新しい順で10戦。{t 日時, m 種類, c 自分のキャラ, p 味方(2vs2), o 相手のキャラ, n 相手の名前, r 1勝ち・0負け・.5引き分け, s 取ったラウンド, l CPUの強さ}。この端末だけに残る */
const HMD={cpu:'CPU',duo:'2人対戦',mm:'オンライン',net:'ルーム',t2:'2vs2'},HLV=['よわい','ふつう','つよい','めちゃつよ'],hInt=v=>Number.isInteger(v)&&v>=0&&v<CH.length;
let HIST=[],LAST=null;
const hIn=h=>h&&typeof h==='object'&&Object.hasOwn(HMD,h.m)&&hInt(h.c)&&Array.isArray(h.o)&&h.o.length>0&&h.o.length<3&&h.o.every(hInt)&&[0,.5,1].includes(h.r)&&Number.isFinite(h.t)?{t:h.t,m:h.m,c:h.c,p:hInt(h.p)?h.p:null,o:h.o,n:clean(h.n),r:h.r,s:/^\d-\d$/.test(h.s)?h.s:'',l:HLV[h.l]?h.l:null}:null;
try{const l=JSON.parse(localStorage.egghist||'[]');HIST=(Array.isArray(l)?l:[]).map(hIn).filter(Boolean).slice(0,10)}catch(e){}
const hDate=t=>{const d=new Date(t),z=n=>String(n).padStart(2,'0');return`${d.getMonth()+1}/${d.getDate()} ${d.getHours()}:${z(d.getMinutes())}`},hMode=h=>HMD[h.m]+(h.m==='cpu'&&h.l!==null?`・${HLV[h.l]}`:''),hRes=h=>h.r===.5?'引き分け':h.m==='duo'?h.r?'1Pの勝ち':'2Pの勝ち':h.r?'勝ち':'負け',hOp=h=>h.n||(h.m==='duo'?'2P':'')||h.o.map(i=>CH[i].name).join('・');
/* 試合が終わったら呼ぶ。i 自分の番号、j 数字を見くらべる相手（2vs2は味方）、w [自分, 相手] のラウンド数 */
function stEnd(i,j,w){
 const T=G.mode==='t2',m=T?'t2':G.mode==='net'?G.mm?'mm':'net':G.mode,op=T?G.f.filter(f=>f.sd!==G.f[i].sd):[G.f[j]],ai=m==='cpu',h=hIn({t:Date.now(),m,c:G.f[i].ch,p:T?G.f[j].ch:null,o:op.map(f=>f.ch),n:T?op.map(f=>{const s=T2.sl[G.f.indexOf(f)];return s&&s.k!=='cpu'?s.name:''}).filter(Boolean)[0]||'':m==='mm'||m==='net'?net&&net.opName:'',r:w[0]===w[1]?.5:w[0]>w[1]?1:0,s:w.join('-'),l:ai?G.lv:null});
 LAST=null;if(!h)return;HIST=[h,...HIST].slice(0,10);try{localStorage.egghist=JSON.stringify(HIST)}catch(e){}
 LAST={...h,ac:G.f[i].ac,oa:G.f[j].ac,map:G.map,me:T||net?myName:m==='duo'?'1P':myName,st:G.st?[G.st[i],G.st[j]].map(a=>a.map(Math.round)):null,al:ai||m==='duo'?G.f[j].alt:0};stShow()}
const STL=['与えたダメージ','ガード成功','必殺が命中'];
function stShow(on=true){const h=on?LAST:null,b=$('ost'),el=(t,x)=>{const e=document.createElement(t);e.textContent=x;return e};$('obox').classList.toggle('rsl',!!h);$('orow').hidden=!h;b.hidden=!h||!h.st;if(b.hidden)return;
 const[a,z]=h.m==='t2'?['あなた','味方']:h.m==='duo'?['1P','2P']:['あなた','相手'];b.replaceChildren(el('b',a),el('span',''),el('b',z));STL.forEach((t,i)=>b.append(el('b',h.st[0][i]),el('span',t),el('b',h.st[1][i])))}

/* ---------- 一覧 ---------- */
let histB='over';
function histOpen(from){histB=from;const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!==undefined)e.textContent=x;return e},im=i=>{const g=new Image();g.src=faceURL[i];g.alt=CH[i].name;return g};
 $('hsmsg').textContent=HIST.length?'新しい順に10戦まで。この端末だけに残ります':'まだ記録がありません。対戦すると、ここに残ります（イベントは入りません）';
 $('hslist').replaceChildren(...HIST.map(h=>{const li=el('li',h.r===1?'w':h.r?'d':'l'),me=el('span','fc'),op=el('span','fc');me.append(im(h.c));if(h.p!==null)me.append(im(h.p));op.append(...h.o.map(im));const t=el('span','tx');t.append(el('b','',hOp(h)),el('small','',`${hMode(h)}　${hDate(h.t)}`));li.append(el('i','',hRes(h)),me,el('em','','対'),op,t,el('u','',h.s));return li}));show('hist')}
$('hsback').onclick=()=>{sfx.cur();show(histB)};
$('ohist').onclick=()=>{audio();sfx.ok();histOpen('over')};$('khist').onclick=()=>{audio();sfx.ok();histOpen('rank')};

/* ---------- 結果カード ---------- 1200×675 の画像。左に、終わった場所と着せ替えのキャラ、右に数字 */
let cardB=null;const CARDURL='https://onekami99-oss.github.io/-/',IOS=/iP(hone|ad|od)/.test(navigator.userAgent)||/Mac/.test(navigator.userAgent)&&navigator.maxTouchPoints>1;
function cardDraw(h){
 const e=document.createElement('canvas'),K=1200/480,w=480,H=270,o=c,q=[LC.on,G.sl,G.sr,G.safe,G.paused,G.warm,G.still,G.scr],S=doll(h.c,h.ac),win=h.r===1,t2=h.m==='t2';e.width=1200;e.height=675;
 const[a,b]=S.g.f=[fighter(h.c,HOME,1),fighter(t2?h.p:h.o[0],HOME+(t2?-84:118),t2?1:-1)];a.ac=h.ac;b.ac=h.oa;b.alt=h.al;a.cheer=win;b.cheer=t2?win:h.r===0;if(win&&!t2){b.down=true;b.hp=0;b.stun=999;b.x=HOME+94}
 Object.assign(S.g,{VW:w,VH:H,ph:'end',t:60,map:h.map,cam:HOME-(t2?150:60)});
 c=e.getContext('2d');c.lineJoin=c.lineCap='round';try{c.scale(K,K);LC.on=0;G.sl=G.sr=G.safe=0;G.paused=G.warm=false;G.still=true;G.scr='over';inDoll(S,scene)}finally{[LC.on,G.sl,G.sr,G.safe,G.paused,G.warm,G.still,G.scr]=q}
 try{c.setTransform(K,0,0,K,0,0);
 let g=c.createLinearGradient(0,0,0,74);g.addColorStop(0,'#22090acc');g.addColorStop(1,'#22090a00');c.fillStyle=g;c.fillRect(0,0,w,74);
 /* 右の板 */
 const X=292,R=w-14,P=(y,d)=>{c.beginPath();c.moveTo(X+18,-5);c.lineTo(w+5,-5);c.lineTo(w+5,H+5);c.lineTo(X-22,H+5);c.closePath()};P();g=c.createLinearGradient(X,0,w,H);g.addColorStop(0,'#5c1a20');g.addColorStop(1,'#22080c');c.fillStyle=g;c.fill();c.lineWidth=5;c.strokeStyle='#2a080c';c.stroke();c.lineWidth=2;c.strokeStyle='#e2ab3a';c.stroke();
 const r=h.r===.5?'引き分け':h.m==='duo'?hRes(h):win?'YOU WIN':'YOU LOSE',F8='"M PLUS Rounded 1c",sans-serif',sm=(s,x,y,z,col,al='left',m=999)=>{c.font=`800 ${z}px ${F8}`;const u=c.measureText(s).width;if(u>m)c.font=`800 ${z*m/u}px ${F8}`;c.textAlign=al;c.fillStyle=col;c.fillText(s,x,y)};
 c.save();c.translate(12,H-10);c.rotate(-.03);txt(r,0,0,fitZ(r,34,236),'#ffd24d','left',9);c.restore();
 const me=h.me||'あなた',op=hOp(h),cn=h.o.map(i=>CH[i].name).join('・'),x0=X+17;
 txt(me,x0,34,fitZ(me,19,R-x0),'#fffaf0','left',4);sm(CH[h.c].name+(t2?`（味方 ${CH[h.p].name}）`:''),x0,49,11,'#f3cf8a','left',R-x0);
 txt(h.s,R,80,24,'#ffc62b','right',5);txt('VS',x0-4,79,20,'#ff8a5a','left',4);
 txt(op,x0-8,109,fitZ(op,19,R-x0+8),'#fffaf0','left',4);if(op!==cn)sm(cn,x0-8,124,11,'#f3cf8a','left',R-x0+8);
 if(h.st)STL.forEach((t,i)=>{const y=153+i*23,x=x0-12-i*3;c.fillStyle='#e2ab3a55';c.fillRect(x,y+6,R-x,1);sm(t,x,y,11.5,'#fffaf0');txt(String(h.st[0][i]),R,y+2,18,'#ffe08a','right',3)});
 sm(`${hMode(h)}　${hDate(h.t)}`,R,227,10.5,'#d8b8a8','right',150);
 txt('激突たまご拳',R,247,15,'#ffc62b','right',3.5);sm('onekami99-oss.github.io/-/',R,260,9.5,'#fffaf0','right',160);
 c.strokeStyle='#2a080c';c.lineWidth=8;c.strokeRect(0,0,w,H);c.strokeStyle='#e2ab3a';c.lineWidth=2;c.strokeRect(3.5,3.5,w-7,H-7)
 }finally{c=o}return e}
const cardF=()=>new File([cardB],`tamagoken-${hDate(LAST.t).replace(/\D+/g,'-')}.png`,{type:'image/png'}),cardS=()=>{try{return!!cardB&&!!navigator.canShare&&navigator.canShare({files:[cardF()]})}catch(e){return false}};
function cardOpen(){if(!LAST)return;const e=cardDraw(LAST),i=$('cdimg');cardB=null;$('cdsave').disabled=$('cdsend').disabled=true;i.alt=`${hRes(LAST)}　${CH[LAST.c].name} 対 ${hOp(LAST)}`;i.src=e.toDataURL('image/png');$('cdmsg').textContent='';show('card');
 e.toBlob(b=>{cardB=b;$('cdsave').disabled=$('cdsend').disabled=!b;const s=cardS();$('cdsend').hidden=!s;$('cdsave').hidden=IOS&&s;label('cdsend',IOS?'保存・シェア':'シェア');if(IOS&&s)$('cdmsg').textContent='押したあと「画像を保存」を選ぶと、写真に入ります'},'image/png')}
$('ocard').onclick=()=>{audio();sfx.ok();cardOpen()};$('cdback').onclick=()=>{sfx.cur();show('over')};
$('cdsave').onclick=()=>{if(!cardB)return;audio();sfx.ok();const a=document.createElement('a'),u=URL.createObjectURL(cardB);a.href=u;a.download=cardF().name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),4e4);$('cdmsg').textContent='保存しました'};
$('cdsend').onclick=async()=>{if(!cardB)return;audio();sfx.ok();try{await navigator.share({files:[cardF()],text:`激突たまご拳：${CH[LAST.c].name}で${LAST.r===.5?'引き分け':LAST.m==='duo'?'対戦':LAST.r?'勝利！':'惜しくも負け'} ${CARDURL}`})}catch(e){if(e&&e.name!=='AbortError')$('cdmsg').textContent='送れませんでした。画像を長押しして保存してください'}};

/* ---------- 技の待ち時間 ---------- スマホは「技」のボタン、キーボードやゲームパッドは足元の輪。たまると消える */
const skis=[...document.querySelectorAll('.acts [data-k=s]')],cdOf=f=>f&&f.cd>0?clamp(f.cd/(CH[f.ch].s.cd||1),0,1):0;
function skLamp(){for(const[i,s]of skis.entries()){const v=Math.ceil(cdOf(G.f[G.mode==='net'||G.mode==='t2'?mine():i])*25)*4;if(s._v!==v){s._v=v;s.style.setProperty('--g',v+'%');s.classList.toggle('wait',v>0)}}}
function cdRing(){if(coarse||watching()||G.ph!=='fight'||G.scr==='promo')return;for(const f of G.mode==='duo'?G.f:[G.f[mine()]]){const v=cdOf(f);if(!v||f.down)continue;c.lineCap='butt';c.beginPath();c.ellipse(f.x,3,42,10,0,0,7);c.strokeStyle='#1c0a0a99';c.lineWidth=6;c.stroke();c.beginPath();c.ellipse(f.x,3,42,10,0,-1.5708,-1.5708+6.2832*(1-v));c.strokeStyle='#7ff0c4';c.lineWidth=3.5;c.stroke()}}

/* ---------- 割れそうな盾 ---------- ガードの残りが35より少ないと点滅し、減るほどひびが増える。割れている間は、2つに割れた盾 */
function shieldIc(x,y,z,f){const br=f.brk,n=br?3:f.gg<12?3:f.gg<24?2:1,on=calm||G.frame%16<8,col=br?'#9a8f86':on?'#ff5a3c':'#ffd0b0';c.save();c.translate(x,y);c.scale(z,z);c.lineJoin=c.lineCap='round';
 const half=s=>{c.save();if(br){c.translate(s*2.6,s*.8);c.rotate(s*.22)}c.beginPath();c.moveTo(0,-10);c.quadraticCurveTo(s*4,-7,s*9,-7.5);c.quadraticCurveTo(s*9.5,5,0,11.5);c.closePath();c.lineWidth=3.6;c.strokeStyle=INK;c.stroke();c.fillStyle=col;c.fill();c.restore()};half(-1);half(1);
 if(!br){c.strokeStyle=INK;c.lineWidth=1.7;c.beginPath();for(const p of[[[1,-10],[-2,-5],[2,-1],[-1,4]],[[-9,-3],[-5,-2],[-3,2],[-6,5]],[[8,-4],[5,0],[6,4],[2,8]]].slice(0,n))p.forEach(([a,b],i)=>i?c.lineTo(a,b):c.moveTo(a,b));c.stroke()}c.restore()}
const gdLow=f=>f.brk||f.gg<35;

/* ---------- KOの瞬間 ---------- はじめの30コマ（約0.5秒）だけ、キャラと弾を3コマに1回動かしてゆっくり見せ、たおれた人へ少し寄る。
   G.t は止めないので、KO場面の長さ・次のラウンドまでの時間・KO演出の音の時刻は変わらない */
const koSlow=()=>G.ph==='ko'&&G.msg==='K.O.'&&G.mode!=='ev'&&G.t<30&&G.t%(calm?2:3)!==0,ZK={k:0,f:null,was:[]};
function koZoom(VW,gy){if(G.ph!=='ko'){ZK.k=0;ZK.f=null;ZK.was=G.f.filter(f=>f.down);return}if(G.msg!=='K.O.'||G.mode==='ev'||G.scr==='promo'||wzOn())return;
 ZK.f=ZK.f&&G.f.includes(ZK.f)?ZK.f:G.f.find(f=>f.down&&!ZK.was.includes(f))||G.f.find(f=>f.down);if(!ZK.f)return;if(!G.still)ZK.k=lerp(ZK.k,G.t<30?1:0,ez(G.t<30?.3:.16));
 const z=1+ZK.k*(calm||eco?.05:.17),x=clamp(ZK.f.x-G.cam,0,VW);c.translate(x,gy);c.scale(z,z);c.translate(-x,-gy)}
