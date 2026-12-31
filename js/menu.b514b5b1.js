/* ---------- 紹介ムービー ----------
   ガチャに新しいものを足したら、ここの先頭に1行足すだけ。v は NEWS の番号、items は ITEMS の id。
   見出しは何も書かなければ「新アイテム 追加！」。期間限定ガチャなどは t:'期間限定ガチャ',s:'開催！',e:'1月10日まで！' のように、1行目 t・2行目 s・最後の画面の言葉 e を変えられる。
   タイトルから始めたとき、まだ見ていない人に1回だけ流れる（途中でスキップしても見たことになる）。1つ前の分も見ていない人には、続けて流す。
   映像はゲームをその場で動かして作るので、動画ファイルはいらない */
const PROMOS=[{v:'3.23',t:'メンダーとジョーロ',ja:1,nw:1,items:['mend','joro']},{v:'3.22',t:'つかんで、投げる。',ja:1,items:['jaru']},{v:'2.0',t:'いつか、俺が直す。',s:'新イベント',e:'12/28 20時 〜 1/3まで',event:true,items:['m7','gojo','mac','m9','hanabi','one','m10','haruchi','tochigi','sei','halo','board','neon','clip','plane','helm','emerald','book']},{v:'1.29',items:['ball']},{v:'1.24',items:['yatsu','m5','ojou','m6','coffee','wing','bike']}];
let film=null;
function filmStart(P,back){if(P.nw)try{document.fonts.load('30px "Dela Gothic One"',(nwScene.toString().match(/'[^'\n]*'/g)||[]).join(''))}catch(e){}
 icons();ITEMS.forEach((_,i)=>{if(!itemImg[i]){itemImg[i]=new Image();itemImg[i].src=itemURL[i]}});
 const it=P.items.map(id=>ITEMS.find(I=>I.id===id)).filter(Boolean),A=it.filter(I=>I.ac),L=[{k:'open',n:88}];
 if(P.event){
  for(const I of it){
   if(I.map!==undefined)L.push({k:'map',I,n:52});
   if(I.ch!==undefined)L.push({k:'char',I,n:42},{k:'play',I,n:150});
  }
  const cast=ITEMS.filter(I=>I.event&&I.ch!==undefined);
  L.splice(1,0,{k:'crew',n:120,crew:cast.slice(5,8)});
  L.push({k:'acs',A:A.filter(I=>I.event),title:'イベントガチャ限定装備',n:125},
   {k:'outfit',A:A.filter(I=>!I.event),title:'着せ替え登場！',n:110},
   {k:'play',I:A.find(I=>I.id==='white'),i:0,n:100},
   {k:'end',it:cast,n:176});
 }else{
 for(const I of it)if(I.ch!==undefined)L.push({k:'char',I,n:62},{k:'play',I,n:238});else if(I.map!==undefined)L.push({k:'map',I,n:54},{k:'play',I,n:150});
 if(A.length)L.push({k:'acs',A,n:62},...A.map((I,i)=>({k:'play',I,i,n:A.length>1?62:120})));L.push({k:'end',it,n:140});
 }
 if(P.ja)L.splice(0,L.length,...jaList(P));
 try{if(P.v===PROMOS[0].v)localStorage.eggpromo=P.v}catch(e){}
 film={P,it,L,i:0,t:0,back,solo:false};G.mode='film';G.paused=false;G.warm=false;filmIn();show('promo');$('pskip').focus({preventScroll:true});
}
function filmEnd(){if(!film)return;const b=film.back;film=null;if(!b&&tuWant()){sfx.cur();return tuStart()}G.mode='cpu';G.map=0;sfx.cur();title();if(b)show(b)}
$('pskip').onclick=()=>filmEnd();
/* 右にスライドで次のもの、左で前のものへ。1つのもの（名前の画面と実演）はまとめて飛ばす */
function filmGo(d){const F=film;if(!F)return;const id=i=>{const S=F.L[i];return S&&(S.I?S.I.id:S.k)},now=id(F.i);let i=F.i;
 if(d>0){while(i<F.L.length&&id(i)===now)i++;if(i>=F.L.length)return filmEnd()}else{while(i>0&&id(i)===now)i--;while(i>0&&id(i-1)===id(i))i--}
 F.i=i;sfx.cur();filmIn()}
{let D=null;const e=$('promo');$('phint').textContent=coarse?'右にスライドで次へ':'→ キーで次へ';
 e.addEventListener('pointerdown',v=>{if(!v.target.closest('button'))D={id:v.pointerId,x:v.clientX,y:v.clientY}});
 addEventListener('pointermove',v=>{if(!D||D.id!==v.pointerId)return;let x=v.clientX-D.x,y=v.clientY-D.y;if(L.rot)[x,y]=[y,-x];if(Math.abs(x)<45||Math.abs(x)<Math.abs(y)*1.2)return;D=null;filmGo(x>0?1:-1)});
 for(const t of['pointerup','pointercancel'])addEventListener(t,()=>{D=null})}
/* 場面の始まり */
function filmIn(){
 const F=film,S=F.L[F.i],I=S.I;F.t=0;F.solo=false;if(S.ja)return jaIn(S);G.round=1;G.ph='fight';let a=0,b=1;
 if(S.k==='play'){if(I.ch!==undefined){a=I.ch;b=I.ch===GOJO?16:F.P.event?0:a===2?0:2;G.map=F.map||0}else if(I.map!==undefined)G.map=F.map=I.map;else{a=[0,3,1,2][S.i%4];b=2;F.solo=true;G.map=S.i%3}}else if(S.k==='map')G.map=F.map=I.map;
 setup(a,b);G.f.forEach(f=>{f.win=0;f.ga=0;f.ac=0;f.ai.t=0});const[f,o]=G.f;
 if(S.k==='play'){if(F.solo){f.ac=F.P.event?128|256|512|1024:I.ac;f.x=320;o.x=W-42}else if(I.ch!==undefined){f.x=450;o.x=548}else{f.x=470;o.x=650}G.cam=camOK(focus(f,o)-G.VW/2)}
 else if(S.k==='char'){S.f=fighter(I.ch,0,1);S.f.ac=0;sfx.sup()}else if(S.k==='map')G.cam=(W-G.VW)/2-60;
 if(S.k==='open'||S.k==='crew')sfx.warp();else if(S.k==='map'||S.k==='acs'||S.k==='outfit')sfx.ok();else if(S.k==='end')sfx.sup();
}
function filmTick(){
 const F=film;if(!F)return;const S=F.L[F.i],t=F.t,[f,o]=G.f,I=S.I;if(S.ja)return jaTick(S);
 if(S.k==='play'){
  G.time=50;f.hp=o.hp=f.show=o.show=100;
  if(F.solo)f.held={r:true},t===26&&I.ac!==64&&tap(f,'u');
  else if(I.map!==undefined){think(f,o);think(o,f);if(t===0)G.gn=6;if(t===78)G.gn=1}
  else{o.held={};if(I.ch===GOJO){
    if(t===19){o.x=f.x+65;tap(o,'p')}
    if(t>=142){o.held.l=true;if(t===157)tap(o,'u')}
   }if(t===12)tap(f,'s');if(t===80){f.act=null;f.stun=o.stun=0;f.cd=0;f.ga=100;f.x=Math.min(f.x,W-330);f.y=0;f.vy=0;o.x=f.x+185;o.y=0;o.act=null;f.face=1;tap(f,'x')}
   f.held={};if(t>140&&I.ch!==GOJO&&!f.act&&!G.cut){f.held.r=o.x-f.x>92;if(t%46<34)f.held.p=true;else f.held.k=true;if(!(f.stand>0)&&t%16===0&&o.x-f.x<110)tap(f,t%32?'p':'k')}else if(f.stand>0)f.held={r:o.x-f.x>92,p:true}}
  step();
 }else{G.frame++;if(S.k==='map')G.cam=camOK(G.cam+1.6);if(S.f)S.f.nun+=.07;if(S.k==='open'&&t===20){sfx.quake();if(!calm)G.shake=12}if(S.k==='open'&&t===40)sfx.sup();if(S.k==='char'&&t===10)sfx.swing();if(S.k==='acs'&&t%14===6&&t<14*S.A.length+6)sfx.cur();G.shake*=.88}
 if(++F.t>=S.n){if(++F.i>=F.L.length)return filmEnd();filmIn()}
}
const ease=(t,n)=>1-(1-clamp(t/n,0,1))**3;
/* 文字を幅に収める大きさ */
const fitZ=(q,z,w)=>{c.font=`400 ${z}px ${F}`;return Math.min(z,z*w/c.measureText(q).width)};
function rays(x,y,a,b,n=14){const{VW,VH}=G;c.fillStyle=a;c.fillRect(-30,-30,VW+60,VH+60);c.save();c.translate(x,y);c.rotate(G.frame*.004);c.fillStyle=b;for(let i=0;i<n;i++){c.rotate(6.2832/n);c.beginPath();c.moveTo(0,0);c.lineTo(-VW*.16,-VW*1.2);c.lineTo(VW*.16*(8/n),-VW*1.2);c.fill()}c.restore()}
function streaks(col){const{VW,VH}=G;c.fillStyle=col;for(let n=0;n<14;n++){const x=((n*113-G.frame*(calm?1:13))%(VW+260)+VW+260)%(VW+260)-130;c.fillRect(x,n*VH/14+6,140,4)}}
const tag=(q,x,y,z,col='#d92e1c')=>{c.font=`400 ${z}px ${F}`;const w=c.measureText(q).width+z*1.5;plate(x,y-z*1.08,w,z*1.55,col,z*.35);txt(q,x+w/2,y,z,'#fffaf0','center',0);return w};
function filmScene(){
 const Q=film,S=Q.L[Q.i],t=Q.t,{VW,VH}=G,I=S.I,end=clamp((S.n-t)/7,0,1),k=Math.min(1.25,VH/320,VW/560);if(S.ja)return jaScene();
 if(S.k==='crew'){
  MAPS[8].draw(VH*.8);c.fillStyle='#140f3290';c.fillRect(0,0,VW,VH);
  const label='仲間と、ライバルたち';txt(label,VW/2,VH*.16,fitZ(label,38*k,VW*.82),'#ffda60','center',10);
  S.crew.forEach((I,i)=>{
   const u=ease(t-10*i,24),f=fighter(I.ch,0,1),x=VW*(.2+.3*i);
   f.vx=t<68?3:0;f.walk=t*.26+i;f.cheer=t>79;
   c.save();c.translate(x-(1-u)*VW,VH*.79);c.scale(k,k);draw(f);c.restore();
   if(u>.85)txt(I.name,x,VH*.89,fitZ(I.name,23*k,VW*.27),'#fff','center',6)
  })
 }else if(S.k==='play'){
  scene();const mv=I.ch!==undefined?(t<78?'技　'+CH[I.ch].s.name:'必殺　'+CH[I.ch].x.name):I.map!==undefined?I.use:I.use,nm=I.name;
  if(!G.cut){c.fillStyle='#22090a';c.fillRect(0,0,VW,20*k);c.fillRect(0,VH-20*k,VW,20*k+1);const e=ease(t,12),x=18+G.sl-(1-e)*300,y=VH-34*k;const z=fitZ(nm,26*k,VW*.5);txt(nm,x,y-27*k,z,'#ffc62b','left',7);txt(mv,x,y,fitZ(mv,19*k,VW*.6),'#fffaf0','left',6)}
 }else if(S.k==='open'){
  c.save();if(G.shake>.5)c.translate(rnd(-G.shake,G.shake),rnd(-G.shake,G.shake)*.6);if(Q.P.event){MAPS[7].draw(VH*.8);c.fillStyle='#0a142b70';c.fillRect(0,0,VW,VH)}else rays(VW/2,VH*.52,'#f58a4a','#ffd08a80');
  const e=clamp((t-8)/12,0,1),z=lerp(3.4,1,e*e),big=Q.P.t||'新アイテム';if(t>7){c.save();c.translate(VW/2,VH*.46);c.rotate(-.06);c.scale(z,z);c.globalAlpha=e;const w=fitZ(big,104*k,VW*.8);txt(big,0,0,w,'#ffc62b','center',18*k);c.restore()}
  if(t>22){const u=ease(t-22,10);c.save();c.translate(VW/2+(1-u)*VW,VH*.72);c.rotate(-.06);txt(Q.P.s||'追加！',0,0,Q.P.event?45*k:66*k,'#fffaf0','center',15*k);c.restore()}
  if(t>38){const n=(q,g)=>{const m=(Q.P.event?ITEMS.filter(J=>J.event||['sei','white','halo','board','neon'].includes(J.id)):Q.it).filter(g).length;return m?`${q}${m}`:''},q=[n('新キャラ ',I=>I.ch!==undefined),n('新マップ ',I=>I.map!==undefined),n('新アクセサリー ',I=>I.ac)].filter(Boolean).join('　');c.globalAlpha=ease(t-38,10);txt(q,VW/2,VH*.9,fitZ(q,21*k,VW*.86),'#fffaf0','center',7);c.globalAlpha=1}
  c.restore();
 }else if(S.k==='char'){
  const C=CH[I.ch],e=ease(t,13),h=VH*.62*Math.min(1,VW/560),y=VH*.52,x0=VW*.45;c.fillStyle=C.dark;c.fillRect(0,0,VW,VH);streaks('#ffffff16');
  c.save();c.translate((1-e)*VW,0);path(C.col,5,()=>{c.moveTo(-20,y-h/2+22);c.lineTo(VW+20,y-h/2-22);c.lineTo(VW+20,y+h/2-22);c.lineTo(-20,y+h/2+22);c.closePath()});c.save();c.beginPath();c.rect(0,y-h/2,VW,h);c.clip();streaks('#ffffff2e');c.restore();c.restore();
  const s=VH/205*(170/Math.max(135,C.tall))*Math.min(1,VW/520),f=S.f;f.cheer=t>30;c.save();c.translate(VW*.23-(1-e)*VW*.7,VH*.94);c.scale(s,s);path('#00000040',0,()=>c.ellipse(0,2,44,8,0,0,7));draw(f);c.restore();
  const u=ease(t-7,12),X=x0+(1-u)*VW;tag(Q.P.event?(I.event?'イベントガチャ':'通常ガチャ'):'新キャラ',X,y-46*k,20*k);txt(C.name,X-4,y+14*k,fitZ(C.name,62*k,VW-x0-24),'#fffaf0','left',13*k);const m=`技 ${C.s.name}　必殺 ${C.x.name}`;if(t>16){c.globalAlpha=ease(t-16,10);txt(m,X,y+48*k,fitZ(m,18*k,VW-x0-22),'#fff36b','left',6);c.globalAlpha=1}
 }else if(S.k==='map'){
  stage(VH-(VH>420?66:44));const e=ease(t,12),y=VH*.5,h=104*k;c.save();c.translate((e-1)*VW,0);path('#22090ae8',5,()=>{c.moveTo(-20,y-h/2+10);c.lineTo(VW+20,y-h/2-10);c.lineTo(VW+20,y+h/2-10);c.lineTo(-20,y+h/2+10);c.closePath()});c.restore();
  const u=ease(t-5,12),X=VW*.5+(1-u)*VW;c.font=`400 ${18*k}px ${F}`;const w=c.measureText('新マップ').width+27*k;tag('新マップ',X-w/2,y-19*k,18*k,'#2f8f9d');const n=MAPS[I.map].name;txt(n,X,y+32*k,fitZ(n,48*k,VW*.8),'#ffc62b','center',11*k);
 }else if(S.k==='acs'||S.k==='outfit'||S.k==='end'){
  const l=S.A||S.it,z=S.k==='end';if(Q.P.event&&z){MAPS[10].draw(VH*.8);c.fillStyle='#16073580';c.fillRect(0,0,VW,VH)}else rays(VW/2,VH*.5,z?'#d92e1c':'#7a3f8a',z?'#ff7a4a60':'#b45cff50');const q=z?Q.P.event?'イベントガチャ':Q.P.e||'ガチャで手に入れよう！':S.title||'新アクセサリー',u=ease(t,12);txt(q,VW/2+(1-u)*VW,VH*.27,fitZ(q,44*k,VW*.76),'#ffc62b','center',11*k);
  const n=l.length,sz=Math.min((VW-40)/n-(z?10:20)*k,z?84*k:118*k),g=sz+(z?10:20)*k,x0=VW/2-g*(n-1)/2,y=VH*(z?.58:.6);l.forEach((A,i)=>{const e=clamp((t-8-i*(z?6:9))/11,0,1);if(e<=0)return;const m=A.ch!==undefined?faces[A.ch]:itemImg[ITEMS.indexOf(A)],s=e*(1+.3*Math.sin(e*Math.PI));c.save();c.translate(x0+i*g,y+Math.sin(G.frame*.06+i)*3);c.scale(s,s);path(QC[A.q][1],4,()=>c.roundRect(-sz/2,-sz/2,sz,sz,9));c.save();c.beginPath();c.roundRect(-sz/2+5,-sz/2+5,sz-10,sz-10,5);c.clip();if(m&&A.ch!==undefined)c.drawImage(m,-sz/2+5,-sz/2+5,sz-10,sz-10);else if(m&&m.complete&&m.naturalWidth){const v=(sz-10)/Math.min(m.naturalWidth,m.naturalHeight);c.drawImage(m,-m.naturalWidth*v/2,-m.naturalHeight*v/2,m.naturalWidth*v,m.naturalHeight*v)}c.restore();const nm=A.map!==undefined?MAPS[A.map].name:A.name;txt(nm,0,sz/2+19*k,fitZ(nm,15*k,g-2),'#fffaf0','center',5);c.restore()});
 }
 if(Q.P.event&&S.k==='play'&&Q.solo){
  txt('白玉と一緒に走ろう！',VW/2,VH*.21,fitZ('白玉と一緒に走ろう！',28*k,VW*.8),'#fff','center',8)
 }
 if(Q.P.event&&S.k==='end'){
  const when='12/28 20:00 〜 1/3 23:59';
  txt(when,VW/2,VH*.88,fitZ(when,25*k,VW*.9),'#fff','center',7);
 }
 /* 場面の変わり目 */
 if(t<9&&Q.i){c.globalAlpha=(1-t/9)*(calm?.4:.85);c.fillStyle='#fffaf0';c.fillRect(0,0,VW,VH);c.globalAlpha=1}else if(end<1&&S.k!=='play'){c.globalAlpha=1-end;c.fillStyle='#22090a';c.fillRect(0,0,VW,VH);c.globalAlpha=1}
}
let nMax=6;function newsDraw(){$('nlist').innerHTML=NEWS.slice(0,nMax).map(([v,d,t,l])=>`<li><h3>${t}</h3><time>ver ${v}　${d}</time><ul>${l.map(x=>`<li>${x}</li>`).join('')}</ul>${PROMOS.some(P=>P.v===v)?`<button type="button" class="btn hot" data-promo="${v}"><span>紹介ムービーを見る</span></button>`:''}</li>`).join('')+(nMax<NEWS.length?'<li class="more" style="border:0;padding:0"><button type="button" class="btn" data-more><span>前の更新も見る</span></button></li>':'')}newsDraw();
$('nlist').onclick=e=>{if(e.target.closest('[data-more]')){nMax+=15;sfx.cur();return newsDraw()}const b=e.target.closest('[data-promo]'),P=b&&PROMOS.find(P=>P.v===b.dataset.promo);if(P){audio();sfx.ok();filmStart(P,'news')}};
{let seen='';try{seen=localStorage.eggnews||''}catch(e){}$('m11n').hidden=seen===NEWS[0][0]}
$('m11').onclick=()=>{audio();sfx.ok();$('m11n').hidden=true;try{localStorage.eggnews=NEWS[0][0]}catch(e){}$('news').scrollTop=0;show('news')};$('wback').onclick=()=>{sfx.cur();title()};
/* 古い版のまま遊び続けないように、サイトに置いた ver.json と見くらべる（ビルドのときに NEWS の先頭の番号で作られる） */
let newer='';const num2=v=>String(v).split('.').reduce((a,x)=>a*1000+(+x||0),0);
async function checkVer(){if(!location.protocol.startsWith('http'))return;try{const v=String((await(await fetch('ver.json?t='+Date.now(),{cache:'no-store'})).json()).v);if(/^\d+\.\d+$/.test(v)&&num2(v)>num2('3.23')){newer=v;$('upd').textContent=`新しい版があります（ver ${v}）　タップで更新`;$('upd').hidden=false}}catch(e){}}
$('upd').onclick=()=>location.replace(location.pathname+'?'+(INV.code?`room=${INV.code}${INV.two?'&m=2':''}&`:'')+'v='+newer);
checkVer();every(120,()=>{if(['title','room','over'].includes(G.scr))checkVer()});document.addEventListener('visibilitychange',()=>{if(!document.hidden)checkVer()});
$('guide').onclick=()=>show('how');$('hback').onclick=()=>show('set');$('m4').onclick=()=>openShop(2);
$('snd').onclick=()=>{sound=!sound;if(sound){audio();sfx.ok()}label('snd',sound?'オン':'オフ');$('snd').setAttribute('aria-pressed',sound);try{localStorage.eggsfx=sound?'on':'off'}catch(e){}};
try{if(localStorage.eggsfx==='off'){sound=false;label('snd','オフ');$('snd').setAttribute('aria-pressed',false)}}catch(e){}

$('hchars').innerHTML=CH.filter(C=>!/^yami/.test(C.id)).map(C=>`<div><h3>${C.name}</h3>技：${C.s.name}（${C.s.note}）<br>必殺：${C.x.name}（${C.x.note}）</div>`).join('');

/* ---------- あそびかた：左で選んで、右で読む ---------- */
{const B=$('hbody'),S=[...B.children].filter(e=>e.id!=='bcr').map(e=>[e.id==='hchars'?'キャラの技':e.querySelector('h3').textContent.replace(/「.*/,''),e]);S.push(['曲',$('bcr')]);const go=n=>{S.forEach(([,e],i)=>{e.hidden=i!==n});[...$('hnav').children].forEach((b,i)=>{b.className=i===n?'on':'';b.setAttribute('aria-selected',i===n)});B.scrollTop=0};$('hnav').innerHTML=S.map(([t],i)=>`<button type="button" role="tab" data-h="${i}">${t}</button>`).join('');$('hnav').onclick=e=>{const b=e.target.closest('[data-h]');if(b){sfx.cur();go(+b.dataset.h)}};go(0)}
$('krule').onclick=()=>{sfx.cur();$('khow').hidden=!$('khow').hidden;$('krule').setAttribute('aria-pressed',!$('khow').hidden);if(!$('khow').hidden)$('khow').scrollIntoView({block:'nearest'})};
$('tchips').onclick=()=>openShop(0);
/* ---------- 操作 ---------- */
for(const i of[0,1])$('pad'+i).innerHTML='<div class="stick"><span>ジャンプ</span><span>ガード</span><svg viewBox="0 0 16 22"><path d="M15 1 2 11l13 10z"/></svg><svg viewBox="0 0 16 22"><path d="M1 1l13 10L1 21z"/></svg><div class="nub"></div></div><div class="acts"><button type="button" data-k="x">必殺</button><button type="button" data-k="d">ダッシュ</button><button type="button" data-k="p">パンチ</button><button type="button" data-k="k">キック</button><button type="button" data-k="s">技</button></div>';
const sups=[...document.querySelectorAll('.acts [data-k=x]')],runs=[...document.querySelectorAll('.acts [data-k=d]')],held=new Map();
/* 操作ボタンの大きさ・配置（ひとり・オンラインの横画面だけ。端末ごとに eggpad に保存）
   a 右側のボタン全体の倍率、o 濃さ、k 1つずつの x,y（画面の高さの%）と s 倍率。st はスティック */
const PK={st:'スティック',x:'必殺',d:'ダッシュ',p:'パンチ',k:'キック',s:'技'},PEL=Object.fromEntries(Object.keys(PK).map(k=>[k,$('pad0').querySelector(k==='st'?'.stick':`[data-k=${k}]`)]));
const PAD={a:1,o:.82,k:{}};let psel='';{let v={};try{v=JSON.parse(localStorage.eggpad||'{}')||{}}catch(e){}const n=(x,a,b,d)=>Number.isFinite(x)?clamp(x,a,b):d;PAD.a=n(v.a,.6,2,1);PAD.o=n(v.o,.2,1,.82);for(const k in PK){const q=v.k&&v.k[k]||{};PAD.k[k]={x:n(q.x,-300,300,0),y:n(q.y,-100,100,0),s:n(q.s,.5,2.5,1)}}}
const padKeep=()=>{try{localStorage.eggpad=JSON.stringify(PAD)}catch(e){}};
/* 画面の中での四角（横向きに回しているときも、見た目の左上が原点） */
const padBox=e=>{const r=e.getBoundingClientRect();return L.rot?{x:r.top,y:innerWidth-r.right,w:r.height,h:r.width}:{x:r.left,y:r.top,w:r.width,h:r.height}};
function padPut(){const S=$('pad0').style;S.setProperty('--pa',PAD.a);S.setProperty('--po',PAD.o);for(const k in PK){const q=PAD.k[k],t=PEL[k].style;t.setProperty('--dx',q.x);t.setProperty('--dy',q.y);t.setProperty('--ps',q.s);PEL[k].classList.toggle('sel',G.scr==='pads'&&(!psel||psel===k))}}
/* 画面の外に出たボタンを中に戻す */
function padSet(){padPut();const W1=L.rot?innerHeight:innerWidth,H1=L.rot?innerWidth:innerHeight;let hit=false;for(const k in PK){const b=padBox(PEL[k]);if(!b.w)continue;const u=(k==='st'?1:PAD.a)*H1/100,dx=b.x<2?2-b.x:Math.min(0,W1-2-b.x-b.w),dy=b.y<2?2-b.y:Math.min(0,H1-2-b.y-b.h);if(Math.abs(dx)>.5||Math.abs(dy)>.5){PAD.k[k].x+=dx/u;PAD.k[k].y+=dy/u;hit=true}}if(hit)padPut();if(G.scr==='pads')padInfo()}
function padInfo(){const v=psel?PAD.k[psel].s*(psel==='st'?1:PAD.a):PAD.a;$('pdname').textContent=psel?PK[psel]:'全部のボタン';$('psv').textContent=Math.round(v*100)+'%';$('pov').textContent=Math.round(PAD.o*100)+'%';$('psd').disabled=v<=.605;$('psu').disabled=v>=1.995;$('pod').disabled=PAD.o<=.22;$('pou').disabled=PAD.o>=.99;$('pdall').disabled=!psel}
function padSize(d){sfx.cur();if(psel){const m=psel==='st'?1:PAD.a;PAD.k[psel].s=clamp(Math.round((PAD.k[psel].s*m+d)*10)/10,.6,2)/m}else{const o=PAD.a;PAD.a=clamp(Math.round((o+d)*10)/10,.6,2);PAD.k.st.s=clamp(PAD.k.st.s*PAD.a/o,.6,2)}padSet();padKeep()}
$('psd').onclick=()=>padSize(-.1);$('psu').onclick=()=>padSize(.1);for(const[id,d]of[['pod',-.1],['pou',.1]])$(id).onclick=()=>{sfx.cur();PAD.o=clamp(Math.round((PAD.o+d)*10)/10,.2,1);padSet();padKeep()};
$('pdall').onclick=()=>{sfx.cur();psel='';padSet()};$('pdre').onclick=()=>{sfx.cur();PAD.a=1;PAD.o=.82;for(const k in PK)PAD.k[k]={x:0,y:0,s:1};psel='';padSet();padKeep()};
$('m15').onclick=()=>{sfx.ok();psel='';show('pads')};$('pdback').onclick=()=>{sfx.cur();show('set')};$('opad').hidden=!coarse;
let pdrag=null;function padGrab(e,el){const k=el.dataset.k||'st';psel=k;pdrag={id:e.pointerId,k,x:e.clientX,y:e.clientY,ox:PAD.k[k].x,oy:PAD.k[k].y};padSet()}
addEventListener('pointermove',e=>{const D=pdrag;if(!D||D.id!==e.pointerId)return;let x=e.clientX-D.x,y=e.clientY-D.y;if(L.rot)[x,y]=[y,-x];const u=(D.k==='st'?1:PAD.a)*(L.rot?innerWidth:innerHeight)/100;PAD.k[D.k].x=D.ox+x/u;PAD.k[D.k].y=D.oy+y/u;padSet()});
for(const t of['pointerup','pointercancel'])addEventListener(t,e=>{if(pdrag&&pdrag.id===e.pointerId){pdrag=null;padKeep()}});
function press(i,k,on){if(watching())return;if(t2())return t2Press(k,on);if(net&&!net.host){const q=net.inp;q.h=q.h.replace(k,'')+(on?k:'');if(on)q[k]=(q[k]||0)+1;sendIn();return}
 if(net&&net.host&&lagOf(net))return lagPut(net,k,on);const f=G.f[i];f.held[k]=on;if(on)tap(f,k)}
const who=p=>net?mine():+p.dataset.p;
function stick(o,e){
 const r=o.el.getBoundingClientRect(),R=r.width/2,z=o.el.offsetWidth/(r.width||1),flip=G.split&&o.pad.dataset.p==='1'?-1:1;let x=(e.clientX-r.left-R)/R*flip,y=(e.clientY-r.top-R)/R*flip;if(L.rot)[x,y]=[y,-x];const d=Math.hypot(x,y);if(d>.8){x*=.8/d;y*=.8/d}
 o.el.querySelector('.nub').style.transform=`translate(${x*R*.62*z}px,${y*R*.62*z}px)`;
 const n={l:x<-.26,r:x>.26,u:y<-.4,g:y>.42&&Math.abs(x)<.62};for(const k in n)if(n[k]!==!!o.k[k]){o.k[k]=n[k];press(who(o.pad),k,n[k])}
}
function free(id){const o=held.get(id);if(!o)return;held.delete(id);if(o.el.dataset.k){o.el.classList.remove('on');press(who(o.pad),o.el.dataset.k,false)}else{for(const k in o.k)if(o.k[k])press(who(o.pad),k,false);o.el.querySelector('.nub').style.transform=''}}
function drop(){PADS.drop=(PADS.drop||0)+1;for(const id of[...held.keys()])free(id);for(const f of G.f)f.held={};if(t2())t2Drop();if(net){net.iq=[];net.inp.h='';sendIn()}}
for(const p of[$('pad0'),$('pad1')]){p.addEventListener('contextmenu',e=>e.preventDefault());
 p.addEventListener('pointerdown',e=>{const el=e.target.closest('[data-k],.stick');if(!el)return;e.preventDefault();if(G.scr==='pads')return padGrab(e,el);free(e.pointerId);const o={el,pad:p,k:{}};held.set(e.pointerId,o);if(el.dataset.k){el.classList.add('on');press(who(p),el.dataset.k,true)}else stick(o,e)})}
addEventListener('pointermove',e=>{const o=held.get(e.pointerId);if(!o)return;if(!o.el.dataset.k)return stick(o,e);const n=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-k]');if(n&&n!==o.el&&n.parentNode===o.el.parentNode){o.el.classList.remove('on');press(who(o.pad),o.el.dataset.k,false);o.el=n;n.classList.add('on');press(who(o.pad),n.dataset.k,true)}});
for(const x of['pointerup','pointercancel'])addEventListener(x,e=>free(e.pointerId));
const K1={KeyA:'l',KeyD:'r',KeyW:'u',KeyS:'g',KeyF:'p',KeyG:'k',KeyH:'s',KeyT:'x',KeyR:'d'},K2={ArrowLeft:'l',ArrowRight:'r',ArrowUp:'u',ArrowDown:'g',KeyK:'p',KeyL:'k',KeyJ:'s',KeyI:'x',KeyU:'d'};let twice=['',0];
function key(e,on){if(G.scr==='spin'){if(on&&!e.repeat&&e.code==='Space'&&e.target?.tagName!=='BUTTON'){e.preventDefault();spinSkip()}return}if(G.scr==='promo'){if(on&&(e.code==='ArrowRight'||e.code==='ArrowLeft')){e.preventDefault();filmGo(e.code==='ArrowRight'?1:-1)}else if(on&&!e.repeat&&['Escape','Enter','Space'].includes(e.code)){e.preventDefault();filmEnd()}return}if(G.scr!=='fight'||e.ctrlKey||e.metaKey)return;if(e.code==='Escape'&&on){if(e.repeat||E.say)return;e.preventDefault();return pause()}const two=K2[e.code],k=K1[e.code]||two;if(!k)return;e.preventDefault();if(e.repeat)return;const i=net?mine():two&&G.mode==='duo'?1:0;press(i,k,on);if(on&&(k==='l'||k==='r')){const n=performance.now(),d=twice[0]===i+k&&n-twice[1]<240;twice=[i+k,d?0:n];if(d){press(i,'d',true);press(i,'d',false)}}} /* 左右の2度押しでもダッシュ */
addEventListener('keydown',e=>key(e,true));addEventListener('keyup',e=>key(e,false));
addEventListener('blur',drop);
document.addEventListener('visibilitychange',()=>{if(net){net.r.presence({away:document.hidden}).catch(()=>{});if(!document.hidden)net.r.wake?.()}else if(document.hidden&&!(t2()&&!(T2.host&&t2Alone())))pause()});
function sendIn(){if(net&&!net.host)net.r.presence({in:{...net.inp}}).catch(()=>{})}

