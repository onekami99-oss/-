/* ---------- ルーム対戦：作った側が試合を計算し、入った側は操作を送って画面を受け取る ---------- */
const say=t=>{$('rmsg').textContent=t},NOROOM='いまはオンライン対戦を使えません。';
let room=p2p(),roomState='ok';
/* ---------- 予備の道（中継） ----------
   直接つなげない回線どうしのとき、データベースの rt/番号/h（作った側）と rt/番号/g（入った側）を伝言板にして通信する。番号は毎回作る24文字で、つなぐ2人しか知らない。
   s 最新の状態（上書き。「回|中身」）、q 上書きされると困る伝言。
   片づけ：終わったら自分の側を消し、少しあとに相手の側も消す（相手の端末が急に止まって、消せなかった分）。ページを閉じるときは、その場で両方消す
   送る回数：試合中は1秒に最大16回（返事が遅い回線では9回まで）、試合の外では5回。入った側の操作は、いつもすぐ送る */
let relayNo=false,relayMs=0;const RL=new Set();addEventListener('pagehide',()=>{for(const f of[...RL])f(1)});
function relay(id,side){
 const wait=ms=>new Promise(z=>setTimeout(z,ms));
 const me=`${CLOUD}/rt/${id}/${side}`,h={},em=(e,v)=>(h[e]||[]).slice().forEach(f=>f(v)),o={open:false,on(e,f){(h[e]=h[e]||[]).push(f)}};let dead=false,n=0,got=0,qn=0,qg=-1,next=null,fly=0,at=0,tm=0,bad=0;const sent=new Set(),you=`${CLOUD}/rt/${id}/${side==='h'?'g':'h'}`,del=u=>fetch(u+'.json?print=silent',{method:'DELETE',keepalive:true}).catch(()=>{});
 const put0=(k,v)=>fetch(`${me}/${k}.json?print=silent`,{method:'PUT',body:JSON.stringify(v),cache:'no-store'}).then(r=>{if(r.ok){bad=0;return}if(r.status===401)relayNo=true;throw r.status}),put=(k,v)=>{const p=put0(k,v);sent.add(p);p.catch(()=>{}).finally(()=>sent.delete(p));return p},end=now=>{if(dead)return;dead=true;RL.delete(end);o.open=false;clearTimeout(tm);clearInterval(wd);es.close();if(now===1){del(me);del(you);return}
  /* 送っている途中の物が、消したあとに届いて残らないように、送り終わるのを待ってから消す */
  Promise.all([wait(1500),Promise.race([Promise.allSettled([...sent]),wait(6000)])]).then(()=>del(me));setTimeout(()=>del(you),4500);em('close')};RL.add(end);
 const pump=()=>{if(dead||next===null||fly>4)return;const w=(side==='g'?60:G.ph==='fight'||G.ph==='ko'?clamp(relayMs*.3,60,110):200)-(Date.now()-at);if(w>0){tm=tm||setTimeout(()=>{tm=0;pump()},w);return}const v=`${++n}|${next}`;next=null;at=Date.now();fly++;const t0=at;put('s',v).then(()=>{relayMs=relayMs?lerp(relayMs,Date.now()-t0,.2):Date.now()-t0}).catch(()=>{if(++bad>8)end()}).finally(()=>{fly--;pump()})};
 const hi=()=>{if(!o.open&&!dead){o.open=true;em('open')}},state=v=>{const i=String(v).indexOf('|'),k=+String(v).slice(0,i);if(!(k>got))return;got=k;hi();em('data',v.slice(i+1))},note=(k,v)=>{if(!(+k>qg)||typeof v!=='string')return;qg=+k;hi();if(v!=='hi')em('data',v)};
 /* 届くはずの知らせ（相手は毎秒送ってくる）が来ない回線では、自分から読みに行く。途中の機械が知らせをためこむことがあるため */
 let heard=Date.now(),poll=false;
 async function pull(){if(poll||dead)return;poll=true;es.close();let miss=0,k=0,had=false;
  const read=async p=>{const r=await fetch(`${you}/${p}.json`,{cache:'no-store'});if(!r.ok){if(r.status===401)relayNo=true;throw r.status}return r.json()};
  const one=async()=>{while(!dead){const t=Date.now();try{const w=k++%12===0,v=await read(w?'q':'s');if(dead)return;miss=0;if(w){for(const n of Object.keys(v||{}).sort((a,b)=>a-b))note(n,v[n])}else if(v){had=true;state(v)}else if(had)return end()}catch(e){if(++miss>10)return end();await wait(400)}await wait(Math.max(10,(G.scr==='fight'?110:260)-(Date.now()-t)))}};
  one();await wait(60);one()}
 const wd=setInterval(()=>{if(Date.now()-heard>1900)pull()},300);
 const es=new EventSource(you+'.json');es.addEventListener('put',e=>{if(dead||poll)return;heard=Date.now();let d;try{d=JSON.parse(e.data)}catch(x){return}const v=d.data;
  if(d.path==='/'){if(v===null){if(o.open)end();return}if(v.q)for(const k of Object.keys(v.q).sort((a,b)=>a-b))note(k,v.q[k]);if(v.s)state(v.s)}else if(d.path==='/s'){if(v)state(v)}else if(d.path==='/q'){for(const k of Object.keys(v||{}).sort((a,b)=>a-b))note(k,v[k])}else if(d.path.startsWith('/q/'))note(d.path.slice(3),v)});
 es.addEventListener('cancel',()=>end());es.onerror=()=>{if(es.readyState===2&&!poll)pull()};put('q/0','hi').catch(()=>end());
 o.send=x=>{if(dead)return;if(/^\{"(gossip|quit|full)"/.test(x))put('q/'+(++qn),x).catch(()=>{});else{next=x;pump()}};o.close=()=>end();return o}
/* 直接の電話 k を見守り、相手はいるのに開通しないときは中継に切りかえる。使い方は PeerJS の接続と同じ */
function duo2(k,id,side,fast){
 const h={},em=(e,v)=>(h[e]||[]).slice().forEach(f=>f(v)),t0=Date.now();let L=null,dead=false,seen=side==='h';
 const o={open:false,rel:false,ans:()=>seen,on(e,f){(h[e]=h[e]||[]).push(f)},jam:()=>!o.rel&&!!k.dataChannel&&k.dataChannel.bufferedAmount>4e4,send(x){o.rel?L&&L.send(x):k.send(x)},close(){if(dead)return;const c=L;fin();try{k.close()}catch(e){}if(c)c.close()}};
 const look=()=>{if(k.peerConnection&&k.peerConnection.remoteDescription)seen=true},fin=()=>{if(dead)return;dead=true;clearInterval(z);o.open=false;em('close')};
 const go=()=>{if(dead||o.open||o.rel||!seen||!CLOUD||relayNo||!window.EventSource||!/^[a-z0-9]{24}$/.test(id||''))return false;o.rel=true;clearInterval(z);try{k.close()}catch(e){}L=relay(id,side);L.on('open',()=>{if(!dead){o.open=true;em('open')}});L.on('data',v=>{if(!dead)em('data',v)});L.on('close',()=>{L=null;if(!dead){const w=o.open;if(!w)em('error',{type:'relay'});fin()}});return true};
 const z=setInterval(()=>{look();if(!o.open&&Date.now()-t0>(fast?900:4500))go()},200);
 k.on('open',()=>{if(o.rel||dead)return;clearInterval(z);o.open=true;em('open')});k.on('data',v=>{if(!o.rel&&!dead)em('data',v)});k.on('close',()=>{if(o.rel||dead)return;look();if(!o.open&&go())return;fin()});k.on('error',e=>{if(o.rel||dead)return;look();if(!o.open&&go())return;em('error',e)});return o}
/* Claudeの外に置いたとき用：PeerJSで2台を直接つなぐ。ログイン不要 */
function p2p(){
 let lib=null;const load=()=>window.Peer?Promise.resolve():lib=lib||new Promise((ok,no)=>{const s=document.createElement('script');s.src='https://cdn.jsdelivr.net/npm/peerjs@1.5.4/dist/peerjs.min.js';s.onload=ok;s.onerror=()=>{lib=null;s.remove();no({code:'upstream_error'})};document.head.append(s)});
 /* 再接続：作った側は、相手だけに教える秘密の番号（裏口）でも待つ。切れたら入った側がそこへかけ直す。
    door を渡して join すると、ページを開き直したあとの復帰になる */
 /* いくつかの席へ同時に電話して、最初に返事をくれた人とつながる。ok() は、つながる直前の最終確認。
    だれもいない席は、サーバーが「いない」と返すまで約5秒かかる。返事はあるのに開通しないときは nat（回線の相性） */
 const call=(P,n,fast)=>{const id=rid(24),k=P.connect(n,{reliable:true,metadata:{r:id,f:fast?1:0}});return k&&duo2(k,id,'g',fast)},pick=k=>duo2(k,k.metadata&&String(k.metadata.r||''),'h',!!(k.metadata&&k.metadata.f));
 const many=(P,names,ok)=>new Promise((res,rej)=>{const ks=new Map(),nat=[],t0=Date.now();let done=false,z=0;
  const end=(f,v)=>{if(done)return;done=true;clearInterval(z);for(const k of ks.values())if(k!==v.k)try{k.close()}catch(e){}f(v)},ans=k=>k.ans();
  const drop=(n,late)=>{const k=ks.get(n);if(!k||done)return;ks.delete(n);if(late&&ans(k)&&!k.open)nat.push(n);try{k.close()}catch(e){}if(!ks.size)end(rej,{code:nat.length?'nat':'missing',names:nat})};
  P.on('error',e=>{if(done)return;if(e.type==='peer-unavailable'){const m=/peer (\S+)/.exec(e.message||'');drop(m?m[1]:names[0])}else if(['network','server-error','socket-error','socket-closed'].includes(e.type))end(rej,{code:'upstream_error'})});
  for(const n of names){const k=call(P,n);if(!k)continue;ks.set(n,k);k.on('data',d=>{if(done)return;let v;try{v=JSON.parse(d)}catch(e){}if(!v||typeof v!=='object'||v.full||v.quit||!ok())return drop(n);end(res,{k,d})});k.on('close',()=>drop(n));k.on('error',()=>drop(n,1))}
  if(!ks.size)return end(rej,{code:'upstream_error'});z=setInterval(()=>{const g=Date.now()-t0;for(const[n,k]of[...ks])if(g>(k.open||ans(k)?16000:6500))drop(n,1)},300)});
 return{mm:true,
  /* 観戦。serve：席 name で見に来る人を待つ。f(k) は開通した相手。scan：席 names に電話して、届いた物を f(席, 中身, k) で返す（切れたら中身が null） */
  async serve(name,f){await load();return new Promise((ok,no)=>{const P=new Peer(name),s={dead:false,close(){s.dead=true;P.destroy()}};let up=false;const z=setTimeout(()=>{if(!up){s.close();no({code:'timeout'})}},9000);
   P.on('open',()=>{if(up)return;up=true;clearTimeout(z);ok(s)});P.on('error',e=>{if(up){if(e.type==='unavailable-id')s.close();return}clearTimeout(z);s.close();no({code:e.type==='unavailable-id'?'taken':'upstream_error'})});
   P.on('disconnected',()=>{if(!s.dead)setTimeout(()=>{if(!s.dead&&!P.destroyed&&P.disconnected)try{P.reconnect()}catch(e){}},1500)});P.on('connection',k0=>{const k=pick(k0);k.on('open',()=>s.dead?k.close():f(k))})})},
  async scan(f){await load();const P=new Peer(),ks=new Map();let dead=false,want=[];
   const drop=n=>{const k=ks.get(n);if(!k)return;ks.delete(n);try{k.close()}catch(e){}if(!dead)f(n,null)};
   const dial=()=>{if(!P.open)return;for(const n of want){if(ks.has(n))continue;const k=call(P,n);if(!k)continue;ks.set(n,k);k.t0=Date.now();k.on('data',d=>{if(dead||ks.get(n)!==k||typeof d!=='string'||d.length>8000)return;let v;try{v=JSON.parse(d)}catch(e){return}if(v&&typeof v==='object')f(n,v,k)});for(const e of['close','error'])k.on(e,()=>{if(ks.get(n)===k)drop(n)})}};
   P.on('open',dial);P.on('error',e=>{if(e.type==='peer-unavailable'){const m=/peer (\S+)/.exec(e.message||'');if(m)drop(m[1])}else if(!P.open&&!dead)f('',null)});P.on('disconnected',()=>{if(!dead)setTimeout(()=>{if(!dead&&!P.destroyed&&P.disconnected)try{P.reconnect()}catch(e){}},1500)});
   return{dial(l){want=l;dial()},drop,tick(x){for(const[n,k]of[...ks])if(k.open)try{k.send(x(n))}catch(e){}else if(Date.now()-k.t0>(k.ans()?18000:7000))drop(n)},stop(){if(dead)return;dead=true;for(const n of[...ks.keys()])drop(n);P.destroy()}}},
  /* だれかが席にいるかだけを見る（電話はかけない）。true いる、false いない、null 分からない */
  async probe(name){try{await load()}catch(e){return null}return new Promise(ok=>{const P=new Peer(name),z=setTimeout(()=>f(null),6000),f=v=>{clearTimeout(z);P.destroy();ok(v)};P.on('open',()=>f(false));P.on('error',e=>f(e.type==='unavailable-id'?true:null))})},
  async join(name,host,ms=15000,door='',ok=null){
  await load();let P=host&&name?new Peer(name):new Peer(),D=null,conn=null,mine={},far=null,last=0,dead=false,quiet=false,full=false,left=false,held=false,dialing=false,dr=door,hearing=null,doorAt=0,tries=0,why='',viaR=false,fns=new Set(),timer=0,rt=0,fpt=0,fat=0;
  /* 往復の時間：送る物に自分の時計 pt と、相手の時計の写し pe（[相手の pt, 受け取ってから送るまでの時間]）を付ける */
  const clk=()=>Math.round(performance.now()),ping=v=>{if(Number.isFinite(v.pt)){fpt=v.pt;fat=clk()}if(Array.isArray(v.pe)){const q=clk()-v.pe[0]-v.pe[1];if(q>=0&&q<4000)rt=rt?lerp(rt,q,.12):q}};
  const wait=(o,ev,ms)=>new Promise((ok,no)=>{const z=setTimeout(()=>no({code:'timeout'}),ms),bad=e=>{clearTimeout(z);no({code:e.type==='unavailable-id'?'taken':e.type==='peer-unavailable'?'missing':'upstream_error'})};P.on('error',bad);o.on('error',bad);o.on(ev,()=>{clearTimeout(z);ok()})});
  const fire=()=>fns.forEach(f=>f()),send=()=>{if(conn&&conn.open)try{conn.send(JSON.stringify({...mine,pt:clk(),...(fat?{pe:[fpt,clk()-fat]}:{})}))}catch(e){}};
  const gone=()=>{const k=conn;conn=null;if(k&&k.rel)k.close();far=null;tries=0;why='';fire();dial()};
  const eat=(k,d)=>{if(k!==conn||typeof d!=='string'||d.length>6000)return;last=Date.now();let v;try{v=JSON.parse(d)}catch(e){return}if(!v||typeof v!=='object')return;if(v.full&&!host){full=true;return}if(v.quit){left=true;if(!host)dr='';return gone()}if(Array.isArray(v.gossip)){if(hearing)hearing(v.gossip);return}if(!host&&/^tgd-[a-z0-9]{24}$/.test(v.door))dr=v.door;ping(v);delete v.pt;delete v.pe;far=v;fire()};
  const take=k=>{conn=k;fat=rt=0;if(k.rel)viaR=true;k.on('open',()=>{if(k.rel)viaR=true});left=false;last=Date.now();k.on('data',d=>eat(k,d));k.on('close',()=>{if(k===conn)gone()});k.on('error',()=>{if(k===conn)gone()})};
  const guard=()=>{const p=P;p.on('disconnected',()=>{if(!dead&&!quiet&&p===P)setTimeout(()=>{if(!dead&&!quiet&&p===P&&!p.destroyed&&p.disconnected)try{p.reconnect()}catch(e){}},1500)})};
  async function dial(){if(host||dead||dialing||!dr)return;dialing=true;
   while(!dead&&dr&&!conn){try{if(P.destroyed||P.disconnected){const o=P;P=new Peer();o.destroy();guard();await wait(P,'open',6000)}if(dead)break;const k=call(P,dr,viaR);take(k);await wait(k,'open',11000)}catch(e){conn=null;why=e.code;await nap(900)}}
   dialing=false;if(dead)P.destroy();else send()}
  function back(id){const d=D=new Peer(id);d.on('open',()=>{doorAt=Date.now()});d.on('connection',k0=>{const k=pick(k0);tries++;const o=conn;take(k);k.on('open',()=>{send();fire()});if(o)try{o.close()}catch(e){}});
   d.on('error',e=>{if(e.type==='unavailable-id'&&!dead)setTimeout(()=>{if(!dead&&d===D){d.destroy();back(id)}},1500)});
   d.on('disconnected',()=>{doorAt=0;setTimeout(()=>{if(!dead&&d===D&&!d.destroyed&&d.disconnected)try{d.reconnect()}catch(e){}},1500)})}
  try{await wait(P,'open',12000);
   if(host)P.on('connection',k0=>{const k=pick(k0);k.on('open',()=>{if(conn||held){k.send('{"full":true}');setTimeout(()=>k.close(),600);return}take(k);send()})}); /* 開通してから席を渡す（つながらない人に席をふさがれないように） */
   else if(ok){const w=await many(P,name,ok);take(w.k);eat(w.k,w.d);send()}
   else if(!door){const k=call(P,name);take(k);await wait(k,'open',ms)}
  }catch(e){if(door&&host&&name){P.destroy();P=new Peer()}else{dead=true;P.destroy();throw e}}
  guard();if(door)host?back(door):dial();
  const stale=()=>{const k=conn;if(k){gone();try{k.close()}catch(e){}}};
  timer=setInterval(()=>{send();if(conn&&Date.now()-last>(conn.rel?12000:5000))stale()},1000);
  return{alive:()=>!P.destroyed&&!P.disconnected,
   seal(){quiet=true;P.disconnect()}, /* 待ち合わせ番号を空ける。つながった相手との通信は続く */
   door(){if(host&&!dr){dr='tgd-'+[...crypto.getRandomValues(new Uint8Array(24))].map(b=>(b%36).toString(36)).join('');back(dr)}return dr},
   lock(v){held=v},busy:()=>!!conn,left:()=>left,relayed:()=>!!conn&&!!conn.rel,rtt:()=>conn?rt:0,
   /* 戻ってこなかったとき、いなくなったのはどちらか。'they'＝相手、'me'＝自分、'?'＝両方いるのにつながらない */
   blame:()=>host?!doorAt||Date.now()-doorAt<GRACE*.2?'me':tries?'?':'they':'they',
   wake(){setTimeout(()=>{if(!dead&&conn&&Date.now()-last>(conn.rel?6000:1800))stale()},1600)}, /* アプリに戻ったとき、切れていたらすぐかけ直す */
   peers:()=>[{peer:host?'H':'G',sameTab:true,kind:'viewer',presence:mine},...(conn&&far?[{peer:host?'G':'H',sameTab:false,kind:'viewer',presence:far}]:[])],
   isFull:()=>full,onPeers(f){fns.add(f);return()=>fns.delete(f)},
   gossip(l){if(conn&&conn.open)try{conn.send(JSON.stringify({gossip:l}))}catch(e){}},onGossip(f){hearing=f},
   async presence(p){mine={...mine,...p};for(const k in mine)if(mine[k]===null)delete mine[k];send()},
   async leave(){if(dead)return;dead=true;clearInterval(timer);const o=conn&&conn.open;if(o)try{conn.send('{"quit":true}')}catch(e){}const q=conn,end=()=>{if(q&&q.rel)q.close();P.destroy();if(D)D.destroy()};o?setTimeout(end,300):end()}}
 }}}
/* ---------- 観戦 ----------
   オンライン対戦の「計算する側」が、空いている観戦席（1〜LSEAT）を1つ取り、見に来た人へ試合の様子を送る。
   見る側は全部の席に電話して、返事のあった試合を一覧にする。選ぶと、同じ電話のまま試合の画面が届き始める。
   直接つながらない人は中継になるので、送る回数を減らし、人数もしぼる（中継の通信量には限りがあるため）。ルーム対戦は出さない */
const LIVE=`tamagoken-live1-${CH.length}-`,LSEAT=8,AU={N:null,srv:null,vs:new Set(),busy:false,next:0,n:0,k:0};
function auInfo(N){const live=!N.vt&&!idle()&&G.ph!=='end';return{a:[[G.pick[0],myName,RK.me[3],acTx(bag.ac),acHi(bag.ac)],[N.opCh,N.opName,N.opRt,acTx(N.opAc),acHi(N.opAc)]],r:G.round,w:live?G.f.map(f=>f.win):[0,0],p:live?1:0,h:N.lost||N.away?1:0,n:AU.n}}
function auCount(){const n=[...AU.vs].filter(v=>v.w).length;if(n===AU.n)return;AU.n=n;const N=AU.N;if(N&&net===N){N.eye=n;N.r.presence({eye:n||null}).catch(()=>{})}}
function auOff(){if(AU.srv)AU.srv.close();AU.srv=null;for(const v of[...AU.vs])v.k.close();AU.vs.clear();AU.n=0;AU.N=null}
function auIn(N,k){const rel=q=>[...AU.vs].filter(v=>v.k.rel&&(!q||v.w)).length,no=()=>{try{k.send('{"full":true}')}catch(e){}};if(net!==N||AU.vs.size>=20||k.rel&&rel()>=4){no();setTimeout(()=>k.close(),600);return}
 const v={k,w:false,at:Date.now()};AU.vs.add(v);const off=()=>{if(AU.vs.delete(v))auCount()};k.on('close',off);k.on('error',off);
 k.on('data',d=>{v.at=Date.now();if(typeof d!=='string'||d.length>200)return;let q;try{q=JSON.parse(d)}catch(e){return}const w=!!(q&&q.w);if(w===v.w)return;if(w&&(k.rel?rel(1)>=2:AU.n-rel(1)>=8))return no();v.w=w;auCount()});
 try{k.send(JSON.stringify({i:auInfo(N)}))}catch(e){}}
function auPush(S){const t=++AU.k,m=AU.n>4?2:1,q=JSON.stringify({i:auInfo(net),s:S});for(const v of AU.vs)if(v.w&&t%(v.k.rel?3:m)===0&&!v.k.jam()){v.sent=Date.now();try{v.k.send(q)}catch(e){}}}
async function auTick(){
 const N=net,on=!!(N&&N.host&&G.mm&&N.op&&!N.r.ai&&!bag.dev&&room&&room.serve);if(AU.N&&(!on||AU.N!==N))auOff();if(!on)return;
 if(AU.srv){if(AU.srv.dead)AU.srv=null;const q=JSON.stringify({i:auInfo(N)}),t=Date.now();for(const v of[...AU.vs])if(t-v.at>(v.k.rel?13000:7000))v.k.close();else if(!(t-v.sent<900))try{v.k.send(q)}catch(e){}}
 if(AU.srv||AU.busy||Date.now()<AU.next)return;AU.busy=true;AU.N=N;
 for(let i=1;i<=LSEAT&&net===N;i++)try{const s=await room.serve(LIVE+i,k=>auIn(N,k));if(net!==N||AU.N!==N)s.close();else AU.srv=s;break}catch(e){if(e.code!=='taken')break}
 AU.busy=false;if(!AU.srv)AU.next=Date.now()+(net===N?15000:0)}
/* 見る側。m は席ごとの最新の情報、on は選んだ席 */
const BX={sc:null,m:new Map(),on:'',at:0,next:0,id:0,bad:false,sig:''};
function bxStop(){BX.id++;if(BX.sc)BX.sc.stop();BX.sc=null;BX.m.clear();BX.on=''}
async function bxOpen(msg){
 if(net)quit();bxStop();stopMM();const id=BX.id;BX.at=Date.now();BX.next=0;BX.bad=false;BX.sig='';G.mode='net';G.mm=true;G.warm=false;G.ph='sel';G.paused=false;show('live');bxDraw();if(msg)toast(msg,4000);
 try{const s=await room.scan((n,v,k)=>{if(id===BX.id)bxData(n,v,k)});if(id!==BX.id)return s.stop();BX.sc=s;bxTick()}catch(e){if(id===BX.id){BX.bad=true;bxDraw()}}}
function bxTick(){
 if(!BX.sc)return;if(G.scr!=='live'&&!watching()){bxStop();return}const t=Date.now();BX.sc.tick(n=>`{"w":${n===BX.on?1:0}}`);
 for(const[n,e]of[...BX.m])if(t-e.at>(e.k.rel?13000:7000))BX.sc.drop(n);
 if(!BX.on&&!document.hidden&&t>BX.next){BX.next=t+11000;const far=t-BX.at<9000?LSEAT:Math.min(LSEAT,Math.max(2,...[...BX.m.keys()].map(n=>+n.split('-').pop()))+2);BX.sc.dial(Array.from({length:far},(_,i)=>LIVE+(i+1)))}
 if(G.scr==='live')bxDraw()}
const bxWho=a=>{a=Array.isArray(a)?a:[];return[okCh(a[0]),clean(a[1]),Number.isInteger(a[2])?clamp(a[2],0,4000):START,acRx(a[3],a[4])]};
function bxData(n,v,k){
 if(!v){const was=BX.m.delete(n);if(!n)BX.bad=!BX.m.size;if(n&&n===BX.on)bxLost();else if(was||!n)bxDraw();return}
 if(v.full){if(n===BX.on)bxOpen('この試合は、見ている人がいっぱいです。');else BX.sc.drop(n);return}
 const i=v.i;if(!i||!Array.isArray(i.a)||i.a.length!==2)return;BX.bad=false;const e={k,at:Date.now(),a:i.a.map(bxWho),r:clamp(i.r|0,1,9),w:[0,1].map(j=>clamp(+(i.w||[])[j]|0,0,2)),p:!!i.p,h:!!i.h,n:clamp(i.n|0,0,99)};BX.m.set(n,e);
 if(n!==BX.on){if(G.scr==='live')bxDraw();return}
 const N=net;if(!watching())return;N.who=e.a;N.eye=e.n;N.hold=e.h;const s=v.s;if(!s||typeof s!=='object')return;N.got=Date.now();
 if(!N.ev&&Array.isArray(s.e)&&s.e.length)N.ev=+s.e.at(-1)[0]||0;if(s.n!==N.n)apply(s)}
/* 見ていた試合が終わった、または切れた */
function bxLost(){const end=G.ph==='end'||G.scr==='live';bxOpen(end?'この2人の対戦は終わりました。':'試合が終わったか、接続が切れました。')}
function bxPick(n){const e=BX.m.get(n);if(!e||!BX.sc)return;audio();sfx.ok();if(net)quit();BX.on=n;
 net={watch:true,host:false,who:e.a,eye:e.n,hold:e.h,got:0,op:null,n:-1,ev:0,k:0,inp:{h:''},seen:{},log:[],un:[],r:{presence:async()=>{},peers:()=>[],async leave(){if(BX.on===n)bxStop()}}};
 try{e.k.send('{"w":1}')}catch(x){}BX.sig='';bxDraw()}
function bxDraw(){
 const l=[...BX.m].sort((a,b)=>b[1].p-a[1].p||+a[0].split('-').pop()-+b[0].split('-').pop()),on=BX.on&&BX.m.get(BX.on),wait=Date.now()-BX.at<7000;
 const t=on?on.p?'試合の画面を受け取っています…':'まもなく次の試合が始まります…':BX.bad?'接続用のサーバーにつながりません。電波を確かめてください。':l.length?'見たい試合をタップ！':wait?'対戦中の試合をさがしています…':'いま見られる試合はありません。始まると、ここに出ます。';if($('lmsg').textContent!==t)$('lmsg').textContent=t;
 const sig=JSON.stringify(l.map(([n,e])=>[n,e.a,e.w,e.r,e.p,e.n]))+BX.on;if(sig===BX.sig)return;BX.sig=sig;const box=$('llist');box.textContent='';
 const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!==undefined)e.textContent=x;return e};
 for(const[n,e]of l){if(BX.on&&n!==BX.on)continue;const b=el('button',BX.on===n?'on':'');b.type='button';b.onclick=()=>{if(!BX.on)bxPick(n)};e.a.forEach((a,i)=>{const s=el('span',i?'who r':'who'),m=el('img');m.alt='';m.src=faceURL[a[0]];const q=el('span');q.append(el('b','',a[1]||CH[a[0]].name),el('small','',`${CH[a[0]].name}　${a[2]}`));s.append(m,q);b.append(s);
   if(!i){const v=el('span','mid');v.append(el('b','',e.p?`${e.w[0]} - ${e.w[1]}`:'VS'),el('small','',e.p?`第${e.r}回戦`:'準備中'));if(e.n)v.append(el('small','eye',e.n+'人が観戦中'));b.append(v)}});box.append(b)}}
$('swat').onclick=()=>{if(net||!room||!room.scan)return;audio();sfx.ok();bxOpen()};
$('lback').onclick=()=>{sfx.cur();if(net){const id=BX.on;quit();bxStop();if(id)return bxOpen()}bxStop();select('net',true)};
const opLabel=()=>net.opName?`${net.opName}（${CH[net.opCh].name}）`:CH[net.opCh].name,meLabel=()=>myName?`${myName}（${CH[G.pick[0]].name}）`:CH[G.pick[0]].name;
function lobby(msg){
 invStop();
 const on=!!net,mm=G.mm,no=roomState==='no';mmKeep=false;G.mode='net';G.turn=0;G.warm=false;$('rttl').textContent=mm?'オンライン対戦':'ルーム対戦';
 $('rin').hidden=on||no||mm;$('ralt').hidden=true;$('rch').hidden=mm?on||mmOn:!on&&no;$('rlob').hidden=!on||mm;label('rout',mm&&(on||mmOn)?'やめる':on?'部屋を出る':'もどる');
 $('rmm').hidden=!mm||no;$('mmt').hidden=!mmOn;$('rseek').hidden=on||mmOn;$('mcpu').hidden=$('mmenu').hidden=$('mcn').hidden=on||!mmOn;$('mmn').hidden=on||mmOn;$('rseek').disabled=$('rmake').disabled=$('rjoin').disabled=roomState!=='ok';
 if(mm)say(msg||(on&&net.op?`相手が見つかりました！ ${opLabel()}${net.opId?` レート ${net.opRt}`:''}`:mmOn?'相手をさがしています…':no?NOROOM:`${meLabel()}で参加します。レート ${RK.me[3]}`));
 else if(!on)say(msg||(roomState==='ok'?`${meLabel()}で参加します`:no?NOROOM:'接続しています…'));
 else{$('code').textContent=net.code;invShow('r',net.host&&!net.op&&net.code);$('rgo').hidden=!net.host;$('rgo').disabled=!net.op;
  say(msg||(net.host?net.op?`${opLabel()}が来ました！`:'招待リンクか、この番号を相手に送ってください':net.op?'相手が始めるのを待っています':'部屋を探しています…'))}
 G.ph='sel';G.paused=false;G.round=1;const o=on&&net.op?net.opCh:null;G.show=[G.pick[0],o];setup(G.pick[0],o??nextCh(G.pick[0]));G.f.forEach(f=>f.win=0);G.f[0].ac=bag.ac;G.f[1].ac=o===null?0:net.opAc||0;show('room');rtabs();if(rmode===2&&!mm&&!on&&roomState!=='wait'){$('rin').hidden=$('rch').hidden=false;$('rmake').disabled=$('rjoin').disabled=false;if(!msg)say(`${meLabel()}で参加。足りない分はCPUが入ります`)}
}
function quit(){const n=net;net=null;if(n)forget();if(n){clearInterval(n.tick);n.un.forEach(u=>u());const end=()=>n.r.leave().catch(()=>{});n.late?setTimeout(end,500):end()}}
function leave(msg){const n=net;quit();if(G.mm&&n&&!n.op)return seek(true);lobby(msg)}

/* オンライン対戦：共通の待ち合わせ番号（1〜SLOT）を順に見て、待っている人がいれば入る。いなければ自分が待つ。
   キャラの人数を番号に含めるので、人数が違う版どうしは当たらない。通信の形を変えたら on4 を on5 にする */
/* 途中の試合をタブの中に控え、ページを開き直しても戻れるようにする */
const GRACE=45000;function forget(){try{sessionStorage.removeItem('eggnet')}catch(e){}}
function remember(){const N=net;if(!N||!N.op||!N.r.door||!N.r.door())return;try{sessionStorage.eggnet=JSON.stringify({t:Date.now(),host:N.host,th:N.th,sw:N.sw||0,door:N.r.door(),code:N.code,mm:G.mm,vk:N.vk||0,seq:N.seq,bet:N.bet||null,ch:G.pick[0],op:[N.opCh,N.opName,N.opId,N.opRt,N.opAc||0,N.opMp|0],vote:!!(N.vt||N.go),s:N.host&&!idle()&&G.ph!=='end'?{...snap(),e:[],st:stOut()}:null})}catch(e){}}
addEventListener('pagehide',()=>{if(net&&!net.lost)remember()});
let backT=0;
async function resume(){
 let v;try{v=JSON.parse(sessionStorage.eggnet||'null')}catch(e){}if(!v||!(Date.now()-v.t<GRACE-5000)||!/^tgd-[a-z0-9]{24}$/.test(v.door)||!room||!room.mm){forget();overdue(true);return}
 const t=++backT;G.mm=!!v.mm;G.pick[0]=okCh(v.ch);lobby('前の対戦に再接続しています…');for(const k of['rin','rseek','rch','mmn'])$(k).hidden=true;
 const th=typeof v.th==='boolean'?v.th:!!v.host;let R;try{R=await room.join(v.host&&!v.mm?'tamagoken5-'+v.code:'',th,15000,v.door)}catch(e){if(t===backT&&G.scr==='room'){forget();lobby('再接続できませんでした。');overdue(true)}return}
 if(t!==backT||G.scr!=='room'){R.leave();return}
 if(!v.host){const end=v.t+GRACE;while(R.peers().length<2&&Date.now()<end&&t===backT&&!R.left())await nap(200);if(t!==backT||R.peers().length<2){R.leave();if(t===backT){forget();lobby('再接続できませんでした。');overdue(true)}return}}
 attach(R,v.host,v.code,th);const N=net;N.sw=v.sw?1:0;N.vk=v.host?+v.vk||0:0;
 if(v.host){N.op=th?'G':'H';R.lock(true);N.lost=v.t;N.fault=true;N.gapAt=Date.now();N.opCh=okCh(v.op[0]);N.opName=clean(v.op[1]);N.opId=String(v.op[2]||'');N.opRt=+v.op[3]||START;N.opAc=acCut(v.op[4]);N.opMp=(+v.op[5]||0)&4095;N.seq=(+v.seq||0)+50;N.bet=Array.isArray(v.bet)?v.bet:null;R.presence({with:N.op});
  if(v.s)restore(v.s);else{if(v.vote)N.go=Date.now()+1500;lobby('相手が戻るのを待っています…')}}
}
/* 控えておいた試合の続きを組み立てる（計算する側だけ） */
function restore(s){
 G.round=s.r;G.map=clamp(s.mp|0,0,MAPS.length-1);setup(okCh(s.f[0][0]),okCh(s.f[1][0]));G.show=G.f.map(f=>f.ch);G.time=s.tm;G.t=s.t;G.msg=known(s.m);G.ph=s.p;G.st=stIn(s.st,2);
 G.f.forEach((f,i)=>{const a=s.f[i];f.x=a[1];f.face=a[4]<0?-1:1;f.hp=f.show=a[5];f.ga=a[6];f.poison=a[11];f.win=a[12];f.down=!!a[13];f.cheer=!!a[14];f.blind=a[18]||0;f.gg=a[19]??100;f.dg=a[20]??100;f.brk=!!a[21];f.seal=a[24]||0;f.pow=CH[f.ch].buff?a[25]||0:0;f.hawk=a[26]||0;yamiIn(f,a[41],a[42],clamp)});show('fight')}
let mmT=0,mmOn=false,mmAt=0;
const MM=`tamagoken-on4-${CH.length}-`,SLOT=5,nap=ms=>new Promise(z=>setTimeout(z,ms));
/* mmSeat 自分が待っている席、mmKeep メニューを見ながら探す、mmNat 回線の相性でつながらなかった回数、mmSeen だれかが待っている */
let mmSeat=null,mmKeep=false,mmNat=0,mmSeen=false,mmLook=0,mmHide=false;
function stopMM(){mmT++;mmOn=mmKeep=mmHide=false;if(mmSeat){mmSeat.leave();mmSeat=null}}
/* 席は1番から順に取る。取れなければそこに人がいるので、すぐ電話をかける。取れたら、そこで待ちながら自分より前の席にも時々かける。
   こうすると、探し始めて1秒ほどで見つけてもらえるようになり、だれも待っていない時間ができない */
async function seek(again){
 if(bag.dev)return title();
 const t=++mmT,live=()=>t===mmT;if(mmSeat){mmSeat.leave();mmSeat=null}mmOn=true;mmHide=false;if(again!==2){quit();if(!again){mmAt=Date.now();mmNat=0}clock();lobby()}
 let bad=0;const shy=new Map();
 while(live()){
  let h=null,won=null,at=0,busy=0;const free=()=>live()&&!won&&!(h&&h.busy());
  const dial=async l=>{l=l.filter(i=>!(shy.get(i)>Date.now()));if(!l.length)return;busy++;
   try{won=await room.join(l.map(i=>MM+i),false,0,'',()=>{if(!free())return false;won='?';if(h)h.lock(true);return true})}
   catch(e){if(won==='?')won=null;if(h)h.lock(false);if(e&&e.code==='nat'){mmNat++;for(const n of e.names)shy.set(+n.split('-').pop(),Date.now()+45000)}}
   busy--};
  for(let i=1;i<=SLOT&&live()&&!won&&!h;i++)try{h=await room.join(MM+i,true);at=i;bad=0}catch(e){if(e&&e.code==='taken'){bad=0;dial([i])}else{bad++;break}}
  if(h&&live())mmSeat=h;
  let next=Date.now()+4500+Math.random()*2500;
  while(live()&&(!won||won==='?')&&(h?h.alive()&&h.peers().length<2:busy)){if(h&&at>1&&!busy&&Date.now()>next){dial(Array.from({length:at-1},(_,i)=>i+1));next=Date.now()+6000+Math.random()*2500}await nap(150)}
  while(won==='?')await nap(50);
  if(!live()){if(h)h.leave();if(won)won.leave();return}
  if(won){if(h)h.leave();return found(won,false)}
  if(h&&h.alive()&&h.peers().length>1){h.seal();return found(h,true)}
  if(h)h.leave();mmSeat=null;
  if(bad>2){stopMM();const m='接続用のサーバーにつながりませんでした。少し待ってからもう一度試してください。';G.scr==='room'?lobby(m):toast(m);return}
  await nap(300+Math.random()*700);
 }
}
function found(r,host){mmSeat=null;if(G.scr!=='room'&&G.scr!=='fight')toast('相手が見つかりました！',3000);film=null;misOn=false;GA.on=0;document.activeElement?.blur?.();G.mm=true;attach(r,host,'')}
/* ---------- オンラインのAI ----------
   しばらく相手が見つからないとき、AIが相手になる（更新履歴と「あそびかた」に、混ざることがあると書いてある）。
   list に1行足すと増える。id は12文字の英小文字と数字で、ほかと重ならないもの。name 名前、ch キャラの番号、rt レート、gm 試合数、ac アクセサリー、lv 強さ0〜3。wait は入ってくるまでの秒数（この間のどこか） */
const AI={on:true,wait:[15,35],list:[/*@@AI*/]};
let aiAt=0,aiLast='';
function aiRoom(b){let mine={},vk=0;const pr={role:'guest',ch:b.ch,name:b.name,away:false,sid:1,ac:b.ac|0,mp:0,rk:1,id:b.id,rt:b.rt,gm:b.gm};
 return{ai:b,peers:()=>[{peer:'H',sameTab:true,kind:'viewer',presence:mine},{peer:'G',sameTab:false,kind:'viewer',presence:pr}],onPeers:()=>()=>{},async leave(){},gossip(){},onGossip(){},left:()=>false,blame:()=>'?',
  async presence(p){mine={...mine,...p};const v=mine.vt;if(v&&v[0]!==vk){vk=v[0];setTimeout(()=>{pr.vote=[vk,dice(MAP0)]},1500+Math.random()*4000)}}}}
function aiIn(){
 if(!AI.on||!AI.list.length||!mmOn||net||document.hidden)return;if(!aiAt||aiAt<mmAt)aiAt=mmAt+1000*(AI.wait[0]+Math.random()*(AI.wait[1]-AI.wait[0]));if(Date.now()<aiAt||mmSeat&&mmSeat.busy())return;
 const l=AI.list.filter(b=>b.id!==RK.me[0]&&(VS.d!==newDay()||(VS.m[b.id]||0)<6)),m=l.length>1?l.filter(b=>b.id!==aiLast):l;if(!m.length)return;const b=m[dice(m.length)];aiLast=b.id;aiAt=0;stopMM();found(aiRoom(b),true)}
/* スマホで画面を閉じると通信が止まり、つながらない席だけが残る。閉じる前に席を空け、戻ったら続きから探す */
document.addEventListener('visibilitychange',()=>{if(!coarse||!mmOn||net)return;if(document.hidden){mmHide=true;mmT++;if(mmSeat){mmSeat.leave();mmSeat=null}}else if(mmHide)seek(2)});
/* 探している間と対戦中は、画面が自動で消えないようにする */
let wl=null,wlAt=0;
async function awake(){const need=!document.hidden&&(mmOn||!!net||!!T2||G.scr==='fight');if(!need){if(wl){const w=wl;wl=null;w.release().catch(()=>{})}return}if(wl||!navigator.wakeLock||Date.now()<wlAt)return;wlAt=Date.now()+2e4;try{wl=await navigator.wakeLock.request('screen');wl.addEventListener('release',()=>{wl=null;wlAt=0})}catch(e){}}
/* タイトルを見ている間、だれかが待っていないかを時々たしかめて、ボタンで知らせる */
async function look(){
 if(G.scr!=='title'||!touched||mmOn||net||document.hidden||bag.dev||!room||!room.probe||Date.now()<mmLook)return;mmLook=Date.now()+35000+Math.random()*10000;let v=false;
 for(const i of[1,2]){v=await room.probe(MM+i);if(v!==false)break}if(v!==null)mmSeen=v;m6Text()}
function m6Text(){const b=$('m6'),t=bag.dev?'テスト用は使えません':mmOn?`さがしています ${$('mmt').textContent}`:mmSeen?'いま相手が待っています！':'だれかとネットで';b.querySelector('small').textContent=t;b.classList.toggle('call',!bag.dev&&(mmSeen||mmOn))}
/* 版が違うと当たらないことがあるので、探す前に最新にする。更新したら続きから（s キャラ選び、l そのまま探す） */
function renew(k){if(!newer||mmOn)return false;try{if(sessionStorage.eggupd===newer)return false;sessionStorage.eggupd=newer;sessionStorage.eggseek=k}catch(e){return false}toast('新しい版に更新してから、相手をさがします…');location.replace(location.pathname+'?v='+newer);return true}
function clock(){if(!mmOn)return;const n=(Date.now()-mmAt)/1000|0;$('mmt').textContent=`${n/60|0}:${String(n%60).padStart(2,'0')}`;if(n%20===0&&n&&G.scr==='room'&&!net)say(mmNat?'相手は見つかりましたが、回線の相性でつながりませんでした。ほかの人をさがしています。Wi-Fiとモバイル通信を切りかえると、つながることがあります。':'まだだれもいないようです。CPU戦やメニューを見ながらでも待てます。')}
every(1,()=>{auTick();bxTick()},1);every(1,()=>{clock();aiIn();backs();if(G.scr==='title'&&mmOn)m6Text();awake();look()});
async function enter(host,code,n=0,inv=0){
 audio();$('rmake').disabled=$('rjoin').disabled=true;if(!n)say(inv?INV.n?INVW:'招待された部屋に入っています…':'接続しています…');let r;
 try{r=await room.join('tamagoken5-'+code,host);
  if(host&&!r.isFull){await new Promise(z=>setTimeout(z,900));if(r.peers().some(p=>!p.sameTab)){await r.leave();throw{code:'taken'}}}
 }catch(e){const k=e&&e.code;if(k==='taken'&&n<4)return enter(true,mkcode(),n+1);if(inv&&inv===INV.run&&k==='missing'&&Date.now()<INV.end){INV.n++;say(INVW);await nap(2000);return inv===INV.run&&G.scr==='room'&&!net?enter(host,code,0,inv):undefined}if(inv&&inv!==INV.run)return;if(['not_permitted','not_granted','revoked'].includes(k))roomState='no';if(G.scr==='room')lobby(roomState==='no'?'':k==='missing'?'その番号の部屋が見つかりません。2人ともページを開き直してから、もう一度試してください。':'つながりませんでした。Wi-Fiなど別の回線で試してください。');return}
 if(G.scr!=='room'||inv&&inv!==INV.run){r.leave().catch(()=>{});return}
 attach(r,host,code);
}
/* 計算する側の重さ（小さいほど向いている）。画面が遅い端末や遠い回線の側が計算すると、相手の画面がカクカクするため、
   対戦が決まってから投票が始まるまでの間に比べて、大きく差があれば役を入れかえる。th は電話を受けた側（つなぎ直しの受け口）で、入れかえても変わらない */
let FG=17;const heavy=()=>Math.round(FG*6+relayMs);
function swapOut(N,q){if(!Number.isInteger(q.pw)||N.r.ai||N.sw||heavy()<=q.pw*1.25+60)return false;N.sw=1;N.host=false;N.go=0;N.r.presence({role:'guest',with:null,sw:1}).catch(()=>{});return true}
function swapIn(N,q){if(!q.sw||N.sw||N.host)return;N.sw=1;N.host=true;N.go=Date.now()+300;N.r.presence({role:'host',with:N.op,sw:1}).catch(()=>{});setTimeout(sync,350)}
function attach(r,host,code,th=host){
 net={r,host,th,code,op:null,opCh:0,opName:'',seq:0,log:[],inp:{h:''},seen:{},n:0,ev:0,k:0,born:Date.now(),lost:0,un:[]};
 r.presence({role:host?'host':'guest',ch:G.pick[0],name:myName,away:false,sid:Math.random(),ac:acTx(bag.ac),ah:acHi(bag.ac),mp:myMaps(),...(r.gossip?card():{}),...(th&&r.door?{door:r.door()}:{}),pw:heavy()}).catch(()=>{});
 net.un.push(r.onPeers(()=>sync(),()=>leave('接続が切れました。')));
 if(r.onGossip)r.onGossip(l=>{if(net&&net.r===r)hear(l)});
 net.tick=setInterval(sync,700);lobby();
}
const mkcode=()=>String(1000+Math.random()*9000|0),okCh=v=>Number.isInteger(v)&&v>=0&&v<CH.length?v:0;
/* 45秒たっても戻らなかった対戦の決着。切れたほうが負け、待っていたほうが勝ち */
async function judge(N,left){
 N.judge=true;const on=await online();if(net!==N||!N.bet)return;const w=!on||N.fault?'me':left?'?':N.r.blame();
 if(w==='they')return leave('相手が切断したので、あなたの勝ちです。'+settle(1,true));
 if(w==='me')return leave('接続が切れたままだったので、負けになりました。'+settle(0));
 N.bet=null;unpend();leave('相手とつながらなくなりました。この対戦は数えません。')}
/* 作った側は通信の待ちがないぶん、操作が早く出て有利になる。そこで、作った側の操作も1〜2コマだけ遅らせて差をちぢめる（相手の遅れより長くはならない）。
   40ミリ秒より近ければ1コマ、遠ければ2コマ。AIが相手のときと、ひとり・2vs2のときは遅らせない */
const lagOf=N=>N&&N.host&&N.op&&!N.r.ai?N.r.rtt&&N.r.rtt()>=40?2:1:0;
function lagPut(N,k,on){(N.iq=N.iq||[]).push([Math.max(G.frame+lagOf(N),N.iq.at(-1)?.[0]||0),k,on])}
function lagRun(N){const q=N.iq,f=G.f[0];while(q&&q.length&&(q[0][0]<=G.frame||q[0][0]>G.frame+9)){const[,k,on]=q.shift();f.held[k]=on;if(on)tap(f,k)}}
/* 通信のようす：作った側（ホスト）か入った側（ゲスト）か、中継か、往復のミリ秒 */
function netInfo(){
 if(T2&&G.mode==='t2'){if(!T2.host)return['ゲスト',!!(T2.k&&T2.k.rel),T2.rt||0];const l=[...T2.cons];return l.length?['ホスト',l.some(k=>k.rel),0]:null}
 const N=net;if(!N||N.watch||!N.op||N.lost||N.r.ai)return null;return[N.host?'ホスト':'ゲスト',!!(N.r.relayed&&N.r.relayed()),N.r.rtt?N.r.rtt():0]}
function sync(){
 const N=net;if(!N||N.watch)return;const all=N.r.peers(),me=all.find(p=>p.sameTab),them=all.filter(p=>!p.sameTab&&p.kind==='viewer');
 if(!N.host&&N.r.isFull&&N.r.isFull())return leave('その部屋は満員です。');
 let o=them.find(p=>p.peer===N.op);
 /* 自分のタイマーが長く止まっていた＝アプリを閉じていたのは自分 */
 {const n=Date.now(),g=N.at?n-N.at:0;N.at=n;if(g>8000){N.gapAt=n;N.gap=g;if(g>GRACE/3)N.fault=true}}
 if(N.op&&!o){
  if(N.judge)return;if(!N.lost){N.lost=N.gapAt&&Date.now()-N.gapAt<9000?N.gapAt-N.gap+8000:Date.now();for(const f of G.f)f.held={};if(N.r.door&&G.scr==='room')lobby('相手との接続が切れました。戻るのを待っています…')}
  const gone=N.r.left?.();if(Date.now()-N.lost<(gone?OVERS.has(G.scr)&&!N.peek?4000:0:N.r.door?GRACE:4000))return;
  if(G.mm&&N.bet){judge(N,gone);return}if(seeing())return;
  if(N.host&&!G.mm){N.op=null;N.lost=0;N.away=false;N.peek=false;N.vt=null;N.go=0;N.r.lock?.(false);forget();N.r.presence({with:null,s:null,vt:null}).catch(()=>{});lobby('相手が部屋を出ました')}else leave(G.mm?'相手との接続が切れました':'相手が部屋を出ました');return}
 const again=N.lost>0;
 N.lost=0;
 if(!o){
  if(N.host){o=them.find(p=>p.presence.role==='guest');if(!o)return;N.op=o.peer;N.r.lock?.(true);N.r.presence({with:o.peer}).catch(()=>{})}
  else{const h=them.find(p=>p.presence.role==='host');
   if(h&&h.presence.with&&me&&h.presence.with!==me.peer&&Date.now()-N.born>1500)return leave('その部屋は満員です。');
   if(!h||!me||h.presence.with!==me.peer){const far=N.r.relayed&&N.r.relayed();if(Date.now()-N.born>(far?25000:7000))leave('その番号の部屋が見つかりません。');else if(far&&G.scr==='room'&&Date.now()-N.born>1500)say('中継でつないでいます…');return}
   o=h;N.op=h.peer}
  N.opAc=acRx(o.presence.ac,o.presence.ah);N.opMp=(+o.presence.mp||0)&4095;N.opCh=okCh(o.presence.ch);N.opName=clean(o.presence.name);N.opRt=Number.isInteger(o.presence.rt)?clamp(o.presence.rt,0,4000):START;N.opGm=Number.isInteger(o.presence.gm)?o.presence.gm:undefined;N.opId=/^[a-z0-9]{12}$/.test(o.presence.id)?o.presence.id:'';if(o.presence.rk===1)tell(N);if(G.mm){stopMM();sfx.ok()}if(G.scr==='room')lobby();if(N.r.relayed&&N.r.relayed())toast('回線の相性で直接つながらないため、中継でつなぎました。動きが少し遅れることがあります。',6000);
  if(G.mm)N.r.presence({pw:heavy()}).catch(()=>{});if(G.mm&&N.host){N.go=Date.now()+2200;setTimeout(sync,2250)}
 }
 if(again||N.fault&&Date.now()-N.gapAt>10000)N.fault=false;
 if(again){sfx.ok();if(G.scr==='room')lobby()}
 const q=o.presence,ch=okCh(q.ch);if(!N.host)N.eye=clamp(q.eye|0,0,99);if(q.sid!==N.sid){N.sid=q.sid;N.seen={};if(q.in&&typeof q.in==='object')for(const k of'lrugpksxd')N.seen[k]=+q.in[k]||0}N.away=!!q.away;N.opRt=Number.isInteger(q.rt)?clamp(q.rt,0,4000):START;
 if(q.bye&&N.bet){const t=settle(1,true);return leave('相手が途中でやめたので、あなたの勝ちです。'+t)}if(ch!==N.opCh){N.opCh=ch;if(G.scr==='room')lobby()}
 if(!N.host&&Array.isArray(q.vt)&&Number.isInteger(q.vt[0])&&q.vt[0]!==N.vk&&(idle()||G.ph==='end')){N.vk=q.vt[0];openVote(N.vk)}
 if(G.mm)swapIn(N,q);if(N.host&&N.go&&Date.now()>N.go&&!(G.mm&&G.scr==='room'&&!N.vk&&swapOut(N,q))){N.go=0;if(G.scr==='room')startVote()}
 if(N.vt)countVote(q);
 pend();
 if(N.host&&N.vt&&N.vt.go&&Date.now()>N.vt.go&&G.scr==='map')fight();
 remember();
 if(N.host&&!N.r.ai){const i=q.in;if(i&&typeof i==='object'&&!idle()){const f=G.f[1],h=String(i.h||'');for(const k of'lrugpksxd'){f.held[k]=h.includes(k);const v=+i[k]||0;if(v>(N.seen[k]||0))tap(f,k);N.seen[k]=v}}}
 else if(q.s&&q.s.n!==N.n)apply(q.s);
}
/* 技の文字の一覧。build が作る（src/v2/phase1.py の words） */
const WORDS=new Set('ERROR,K.O.,……え？,、離脱,うるさーい！,おねかみ、参戦！,おやすみ,お清め！,くるぞ！,ただいまッ,ちょっと待てや,ふわっ,また来る！,もう凍らない！,カァンッ,カチッ,カッ,カンッ,ガキンッ,ガコンッ,ガシッ,ガシャンッ,ガシャーン,ガタンッ,ガマン！,ガラガラ！,ガード,ガードブレイク！,ガード不能！,ガード切れ,ガード貫通！,キラッ,グイッ,グサッ,グチャッ,ゲシッ,ゴォッ,ゴゴッ,ゴスッ,ゴッ,ゴツッ,サッ,ザクッ,ザザザザンッ,ザザッ,ザシュッ,シャリッ,シュッ,シュバッ,ジュッ,ジュワッ,ジョキッ,スカッ,スッ,スピード封印！,ズオッ,ズドォン,ズドンッ,ズバッ,ズンッ,ダウン！,チョキンッ,テイク1,テイク2,デバッグ,ドォン,ドカァッ,ドカッ,ドカンッ,ドガァッ,ドガッ,ドゴォォン,ドゴォッ,ドゴォン,ドゴッ,ドサッ,ドシュッ,ドシーンッ,ドスッ,ドスンッ,ドッ,ドッカァン,ドドッ,ドンッ,ニャッ,ハネ返し,バキッ,バシィッ,バシッ,バシーン,バリバリッ,バンッ,パァンッ,パリン,パリーン！,ヒュッ,ビシィッ,ビシッ,ビターンッ,ビュオッ,ビリッ,ピカッ,ベロォッ,ペシッ,ペタッ,ペチーンッ,ペッタン,ボウッ,ボフッ,ボンッ,ポイッ,ポッ,ミス！,乗らんのかい,事務所、行こか,体力が戻った,停止！,冷房−30℃,出でよ！,反射！,反映,受け身！,回復 +,回復 +14,回復を止めた！,夢がゆらいだ,夢にのまれた,失せろ！,封じられた！,引き分け,投げる！,振りほどいた！,時の支配,時よ、止まれ,時間切れ,暖房50℃,本気！,毒！,氷結！,洞察,消去,目が覚めた！,盾,盾をこわした！,真っ白！,瞬殺,見切った！,覚醒,足が重い…,通行止め,闇にまぎれる,鷹召喚！,麻痺！'.split(',')),known=w=>(w=String(w),WORDS.has(w)?w:'');
const r1=v=>Math.round(v*10)/10;
const AX=['x0','d','x','tx','X','fx','hot','h','v','m','n','e','w'];
function snap(){const ix=f=>G.f.indexOf(f);return{n:G.frame,mp:G.map,p:G.ph,t:G.t,tm:r1(G.time),r:G.round,m:G.msg,c:G.cut?[ix(G.cut.f),G.cut.t]:0,q:G.quake?[ix(G.quake.o),G.quake.t]:0,sh:r1(G.shake),
 f:G.f.map(f=>[f.ch,r1(f.x),r1(f.y),r1(f.vx),f.face,r1(f.hp),r1(f.ga),f.stun,f.act?f.act.k:'',f.act?f.act.t:0,+f.guard,f.poison,f.win,+f.down,+f.cheer,f.hits,f.hitT,f.slow,f.blind,r1(f.gg),r1(f.dg),+f.brk,f.dash,f.dd,f.seal,f.pow,f.hawk,f.stand,f.ice||0,f.air||0,f.fake||0,r1(f.cbd||0),f.timeWarp||0,f.act?AX.map(k=>f.act[k]===undefined?null:r1(+f.act[k])):0,f.cl?[r1(f.cl.x),f.cl.face,f.cl.k,f.cl.a,r1(f.cl.vx),f.cl.t]:0,f.mk?[r1(f.mk.x),f.mk.t]:0,f.tm?[r1(f.tm.x),f.tm.t]:0,+!!f.hot,f.err|0,Math.ceil(f.cd),f.mo|0,yamiOut(f),f.wp|0]),
 o:G.shots.slice(0,16).map(s=>[s.k,ix(s.o),r1(s.x),r1(s.y),r1(s.vx),r1(s.vy),r1(s.r)]),e:net.log,...(G.ph==='ko'||G.ph==='end'?{st:stOut()}:0)}}
function apply(s){
 const N=net,num=(v,a=-2000,b=2000)=>clamp(+v||0,a,b),now=performance.now(),dn=clamp(s.n-N.n,1,60)||1;if(N.gt)N.gp=lerp(N.gp||50,Math.min(now-N.gt,600),.15);N.gt=now;N.n=s.n;if(!Array.isArray(s.f)||s.f.length!==2||!s.f.every(Array.isArray))return;
 const ph=['vs','intro','fight','ko','end'].includes(s.p)?s.p:'intro',out=idle()||G.ph==='end';
 if(ph==='end'&&out||out&&ph!=='vs'&&N.end===s.r+s.p)return;
 const fresh=out||G.round!==s.r;
 if(fresh){G.round=num(s.r,1,9);G.map=Number.isInteger(s.mp)?clamp(s.mp,0,MAPS.length-1):0;N.vt=null;setup(okCh(s.f[0][0]),okCh(s.f[1][0]));G.show=G.f.map(f=>f.ch);if(out){N.peek=false;G.st=null;stake();show('fight')}else if(N.watch)G.shots=[]}
 const was=G.ph;G.ph=ph==='end'?was:ph;G.t=num(s.t,0);G.time=num(s.tm,0,60);G.msg=known(s.m);if(s.st)G.st=stIn(s.st,2);G.shake=calm?0:Math.max(G.shake,num(s.sh,0,14));
 s.f.forEach((a,i)=>{const f=G.f[i],y0=f.ty;f.tx=num(a[1],0,W);f.ty=num(a[2],-600,0);f.vy=f.ty<0&&y0!==undefined&&!fresh?clamp((f.ty-y0)/dn+FALL*dn/2,-22,26):0;if(fresh){f.x=f.tx;f.y=f.ty}
  f.vx=num(a[3]);f.face=a[4]<0?-1:1;f.hp=num(a[5],0,100);f.ga=num(a[6],0,100);f.stun=num(a[7],0,999);
  const k='pksx'.includes(a[8])?a[8]:'',t=num(a[9],0,220);if(!k)f.act=null;else if(!f.act||f.act.k!==k||Math.abs(f.act.t-t)>7)f.act={k,t};
  f.guard=!!a[10];f.poison=num(a[11],0,999);f.win=num(a[12],0,3);f.down=!!a[13];f.cheer=!!a[14];f.hits=num(a[15],0,99)|0;f.hitT=num(a[16],0,70);f.slow=num(a[17],0,300);f.blind=num(a[18],0,BLIND);f.gg=num(a[19],0,100);f.dg=num(a[20],0,100);f.brk=!!a[21];f.dash=num(a[22],0,DASHT);f.dd=a[23]<0?-1:1;f.seal=num(a[24],0,SEAL);f.pow=CH[f.ch].buff?num(a[25],0,480):0;f.hawk=num(a[26],0,600);f.stand=num(a[27],0,STAND);f.ice=num(a[28],0,100);f.air=num(a[29],0,300);f.fake=num(a[30],0,300);f.cbd=num(a[31],0,999);f.timeWarp=num(a[32],0,180);if(f.act&&Array.isArray(a[33]))AX.forEach((k,j)=>{const v=a[33][j];f.act[k]=typeof v==='number'?num(v,-600,W+600):undefined});{const q=a[34],p=f.cl;f.cl=Array.isArray(q)?{x:num(q[0],0,W),y:0,face:q[1]<0?-1:1,k:q[2]==='k'?'k':'p',a:num(q[3],0,40),vx:num(q[4],-9,9),t:num(q[5],0,400),walk:(p?p.walk:0)+.3}:null;if(f.cl&&p)f.cl.x=lerp(p.x,f.cl.x,.5);if(f.cl&&!p)f.x=f.tx}const xt=q=>Array.isArray(q)?{x:num(q[0],0,W),t:num(q[1],0,200)}:null;f.mk=xt(a[35]);f.tm=xt(a[36]);f.hot=!!a[37];f.err=num(a[38],0,2)|0;f.cd=num(a[39],0,9999);f.mo=num(a[40],0,99);yamiIn(f,a[41],a[42],num);if(Math.abs(f.tx-f.x)>90)f.x=f.tx});
 const w=i=>G.f[i?1:0];
 if(Array.isArray(s.c)){const t=num(s.c[1],0,60);if(G.cut?Math.abs(G.cut.t-t)>10:t<CUT-10)G.cut={f:w(s.c[0]),t}}
 G.quake=Array.isArray(s.q)?{o:w(s.q[0]),t:num(s.q[1],0,90)}:null;
 G.shots=(Array.isArray(s.o)?s.o:[]).slice(0,16).filter(a=>Array.isArray(a)&&Object.hasOwn(SHOT,a[0])).map(a=>({k:a[0],o:w(a[1]),x:num(a[2]),y:num(a[3]),vx:num(a[4]),vy:num(a[5]),r:num(a[6])}));
 for(const e of(Array.isArray(s.e)?s.e:[]).slice(-18)){if(!(e[0]>N.ev))continue;N.ev=e[0];
  if(e[1]==='s'&&Object.hasOwn(sfx,e[2]))sfx[e[2]]();
  if(e[1]==='w')word(num(e[2]),num(e[3]),known(e[4]),String(e[5]).slice(0,9),num(e[6],8,40));
  if(e[1]==='b')spray(num(e[2]),num(e[3]),num(e[4],0,20),String(e[5]).split(',').slice(0,5),num(e[6],1,8))}
 if(ph==='end')finish();
}
function ghost(){
 const N=net,far=N.gp>85,go=far&&!G.cut&&performance.now()-N.gt<Math.min(N.gp*1.7,380);
 if(go)for(const f of G.f)if(f.tx!==undefined){if(f.ty>=0)f.vx*=f.stun>0?.88:f.act?.7:1;f.tx=clamp(f.tx+f.vx,42,W-42);if(f.ty<0){f.ty=Math.min(0,f.ty+f.vy);f.vy+=FALL}}
 G.frame++;G.t++;for(const p of G.fx){p.t++;p.x+=p.vx;p.y+=p.vy;p.vy+=p.g}G.fx=G.fx.filter(p=>p.t<p.life);for(const w of G.words)w.t++;G.words=G.words.filter(w=>w.t<36);G.shake*=.86;
 if(G.cut){if(++G.cut.t>CUT)G.cut=null;return}
 for(const f of G.f){yamiGhost(f);f.nun+=.07;f.show=lerp(f.show,f.hp,.07);if(f.tx!==undefined){f.x=lerp(f.x,f.tx,far?.26:.4);f.y=lerp(f.y,f.ty,far?.36:.5);if(f.y>-1)f.y=0}if(f.timeWarp>0&&G.t%2)continue;if(f.act)f.act.t+=(f.timeWarp>0?G.t/2:G.t)%QUICK?1:2;f.walk+=Math.abs(f.vx)*.09*(Math.sign(f.vx*f.face)||1);
  if(f.poison>0&&G.ph==='fight'&&G.frame%16===0)bubble(f)}
 for(const s of G.shots){if(!SHOT[s.k].env&&s.o.timeWarp>0&&G.t%2)continue;s.x+=s.vx;s.y+=s.vy;if(s.k==='egg'){s.vy+=EGGFALL;s.r+=.25}else if(s.k==='thn'||SHOT[s.k].sup||SHOT[s.k].r<0)s.r++}
 if(G.quake&&++G.quake.t%20===1)dust();
 lamp();
}
function t2Pack(){const ix=f=>G.f.indexOf(f);return{n:G.frame,mp:G.map,p:G.ph,t:G.t,tm:r1(G.time),r:G.round,m:G.msg,c:G.cut?[ix(G.cut.f),G.cut.t]:0,q:G.quake?[ix(G.quake.o),G.quake.t]:0,sh:r1(G.shake),
 f:G.f.map(f=>[f.ch,r1(f.x),r1(f.y),r1(f.vx),f.face,r1(f.hp),r1(f.ga),f.stun,f.act?f.act.k:'',f.act?f.act.t:0,+f.guard,f.poison,f.win,+f.down,+f.cheer,f.hits,f.hitT,f.slow,f.blind,r1(f.gg),r1(f.dg),+f.brk,f.dash,f.dd,f.seal,f.pow,f.hawk,f.stand,f.ice||0,f.air||0,f.fake||0,r1(f.cbd||0),f.timeWarp||0,f.act?AX.map(k=>f.act[k]===undefined?null:r1(+f.act[k])):0,f.cl?[r1(f.cl.x),f.cl.face,f.cl.k,f.cl.a,r1(f.cl.vx),f.cl.t]:0,f.mk?[r1(f.mk.x),f.mk.t]:0,f.tm?[r1(f.tm.x),f.tm.t]:0,+!!f.hot,f.err|0,Math.ceil(f.cd),f.mo|0,yamiOut(f),f.wp|0]),
 o:G.shots.slice(0,22).map(s=>[s.k,ix(s.o),r1(s.x),r1(s.y),r1(s.vx),r1(s.vy),r1(s.r)]),e:T2.log,...(G.ph==='ko'||G.ph==='end'?{st:stOut()}:0)}}
const t2Put=(f,a,fresh,dn,num)=>{const y0=f.ty;f.tx=num(a[1],0,W);f.ty=num(a[2],-600,0);f.vy=f.ty<0&&y0!==undefined&&!fresh?clamp((f.ty-y0)/dn+FALL*dn/2,-22,26):0;if(fresh){f.x=f.tx;f.y=f.ty}
  f.vx=num(a[3]);f.face=a[4]<0?-1:1;f.hp=num(a[5],0,100);f.ga=num(a[6],0,100);f.stun=num(a[7],0,999);
  const k='pksx'.includes(a[8])?a[8]:'',t=num(a[9],0,220);if(!k)f.act=null;else if(!f.act||f.act.k!==k||Math.abs(f.act.t-t)>7)f.act={k,t};
  f.guard=!!a[10];f.poison=num(a[11],0,999);f.win=num(a[12],0,3);f.down=!!a[13];f.cheer=!!a[14];f.hits=num(a[15],0,99)|0;f.hitT=num(a[16],0,70);f.slow=num(a[17],0,300);f.blind=num(a[18],0,BLIND);f.gg=num(a[19],0,100);f.dg=num(a[20],0,100);f.brk=!!a[21];f.dash=num(a[22],0,DASHT);f.dd=a[23]<0?-1:1;f.seal=num(a[24],0,SEAL);f.pow=CH[f.ch].buff?num(a[25],0,480):0;f.hawk=num(a[26],0,600);f.stand=num(a[27],0,STAND);f.ice=num(a[28],0,100);f.air=num(a[29],0,300);f.fake=num(a[30],0,300);f.cbd=num(a[31],0,999);f.timeWarp=num(a[32],0,180);if(f.act&&Array.isArray(a[33]))AX.forEach((k,j)=>{const v=a[33][j];f.act[k]=typeof v==='number'?num(v,-600,W+600):undefined});{const q=a[34],p=f.cl;f.cl=Array.isArray(q)?{x:num(q[0],0,W),y:0,face:q[1]<0?-1:1,k:q[2]==='k'?'k':'p',a:num(q[3],0,40),vx:num(q[4],-9,9),t:num(q[5],0,400),walk:(p?p.walk:0)+.3}:null;if(f.cl&&p)f.cl.x=lerp(p.x,f.cl.x,.5);if(f.cl&&!p)f.x=f.tx}const xt=q=>Array.isArray(q)?{x:num(q[0],0,W),t:num(q[1],0,200)}:null;f.mk=xt(a[35]);f.tm=xt(a[36]);f.hot=!!a[37];f.err=num(a[38],0,2)|0;f.cd=num(a[39],0,9999);f.mo=num(a[40],0,99);yamiIn(f,a[41],a[42],num);if(Math.abs(f.tx-f.x)>90)f.x=f.tx};
function t2Ghost(){
 const N=T2,far=N.gp>85,go=far&&!G.cut&&performance.now()-N.gt<Math.min(N.gp*1.7,380);
 if(go)for(const f of G.f)if(f.tx!==undefined){if(f.ty>=0)f.vx*=f.stun>0?.88:f.act?.7:1;f.tx=clamp(f.tx+f.vx,42,W-42);if(f.ty<0){f.ty=Math.min(0,f.ty+f.vy);f.vy+=FALL}}
 G.frame++;G.t++;for(const p of G.fx){p.t++;p.x+=p.vx;p.y+=p.vy;p.vy+=p.g}G.fx=G.fx.filter(p=>p.t<p.life);for(const w of G.words)w.t++;G.words=G.words.filter(w=>w.t<36);G.shake*=.86;
 if(G.cut){if((G.cut.t+=2)>CUT)G.cut=null;return}
 for(const f of G.f){yamiGhost(f);f.nun+=.07;f.show=lerp(f.show,f.hp,.07);if(f.tx!==undefined){f.x=lerp(f.x,f.tx,far?.26:.4);f.y=lerp(f.y,f.ty,far?.36:.5);if(f.y>-1)f.y=0}if(f.timeWarp>0&&G.t%2)continue;if(f.act)f.act.t+=(f.timeWarp>0?G.t/2:G.t)%QUICK?1:2;f.walk+=Math.abs(f.vx)*.09*(Math.sign(f.vx*f.face)||1);
  if(f.poison>0&&G.ph==='fight'&&G.frame%16===0)bubble(f)}
 for(const s of G.shots){if(!SHOT[s.k].env&&s.o.timeWarp>0&&G.t%2)continue;s.x+=s.vx;s.y+=s.vy;if(s.k==='egg'){s.vy+=EGGFALL;s.r+=.25}else if(s.k==='thn'||SHOT[s.k].sup||SHOT[s.k].r<0)s.r++}
 if(G.quake&&++G.quake.t%20===1)dust();
 lamp();
}

/* ---------- 2vs2（ルームだけ） ----------
   部屋を作った人（host）が4人ぶんを計算し、入った人は操作を送って画面を受け取る。1対1の通信（net）とは別のしくみで、おたがいに影響しない。
   T2.sl は4つの席。0・1が赤チーム、2・3が青チーム。k：me 自分、net 友達、cpu CPU。対戦中に切れた席は off になり、もどるまでCPUが動かす。
   レート・ランキング・ミッションには数えない。通信の形を変えたら T2N の a を b にする */
let T2=null,rmode=1;
const T2N=c=>`tamagoken-2v2a-${CH.length}-${c}`,T2X=[-105,-215,105,215],T2C=['#ff6a4a','#4fb0ff'],T2T=['赤チーム','青チーム'],T2L=['弱い','ふつう','つよい','めちゃつよ'];
const t2=()=>!!T2&&G.mode==='t2',t2Foes=f=>G.f.filter(o=>o.sd!==f.sd&&!o.down),t2Name=i=>{const s=T2.sl[i];return s?s.k==='cpu'?`CPU ${CH[s.ch].name}`:s.name||CH[s.ch].name:''};
const /* CPUのキャラ：部屋を作った人が持っているものから。ほかの席となるべくかぶらせない */
 t2Rnd=()=>{const l=[...CH.keys()].filter(hasCh),u=T2?.sl?T2.sl.map(s=>s.ch):[G.pick[0]],m=l.filter(i=>!u.includes(i));return(m.length?m:l)[dice((m.length?m:l).length)]},
 t2Cpu=()=>({k:'cpu',ch:t2Rnd(),name:'',ac:0}),t2Id=()=>{let v='';try{v=sessionStorage.eggt2||''}catch(e){}if(!/^[a-z0-9]{12}$/.test(v)){v=rid(12);try{sessionStorage.eggt2=v}catch(e){}}return v};
const t2Me=()=>({k:'me',ch:G.pick[0],name:myName,ac:bag.ac}),t2Alone=()=>!T2.sl.some(s=>s.k==='net'&&!s.off);
/* 味方以外でいちばん近い相手。技の途中では変えない。左右を入れている向きを優先する */
function t2Aim(f){
 const L=t2Foes(f);if(!L.length)return f.aim0||G.f.find(o=>o.sd!==f.sd);if(f.aim0&&!f.aim0.down&&(f.act||f.stun>0))return f.aim0;const h=f.held,w=f.ai.cpu?0:h.r&&!h.l?1:h.l&&!h.r?-1:0;let l=L;
 if(w){const s=L.filter(o=>(o.x-f.x)*w>0&&Math.abs(o.x-f.x)<360);if(s.length)l=s}else if(f.ai.cpu&&f.aim0&&!f.aim0.down&&G.t%90)return f.aim0;
 return f.aim0=nearTo(l,f.x)}
function t2Setup(){
 const old=G.round>1&&G.f.length===4?G.f:null,seen=[];
 G.f=T2.sl.map((s,i)=>{const f=fighter(s.ch,W/2+T2X[i],i<2?1:-1);f.sd=i<2?0:1;f.ac=s.ac||0;f.alt=seen.includes(s.ch);seen.push(s.ch);f.win=T2.w[f.sd];if(old){f.ga=old[i].ga;f.held=old[i].held}return f});
 G.shots=[];G.fx=[];G.words=[];G.quake=null;G.cut=null;G.time=90;G.t=0;G.shake=0;G.stop=0;G.gn=rnd(380,560)}
/* 当たった攻撃を、すぐそばの敵にも当てる。必殺は前にいる敵へ。新しいキャラの技と必殺は、もともと全員に当たる */
function t2Splash(a,d,o){const A=a.act;if(!A||d===a||a.ch>10&&A.k!=='p'&&A.k!=='k')return;const w=A.k==='x',s=G.stop;for(const q of t2Foes(a))if(q!==d&&(w?Math.sign(q.x-a.x)===Math.sign(d.x-a.x)&&Math.abs(q.x-a.x)<420:Math.abs(q.x-d.x)<52&&Math.abs(q.y-d.y)<70))hurt(a,q,{...o,dmg:o.dmg*.6,spl:1},q.x,q.y-60);G.stop=Math.max(s,G.stop)}
function t2Ko(a,d,env){
 d.down=true;d.act=null;d.vy=-7;d.vx=(Math.sign(d.x-a.x)||1)*4;d.stun=999;d.cl=null;d.fake=0;d.stand=0;d.air=0;d.hawk=0;d.pow=0;d.timeWarp=0;d.ice=0;d.held={};sfx.ko();word(d.x,-150,'ダウン！','#ffb39c',30);
 if(G.f.some(f=>f.sd===d.sd&&!f.down))return;G.kf=!env&&a&&a.sd!==d.sd?G.f.indexOf(a):-1;t2Round(1-d.sd,'K.O.')}
function t2Round(w,msg){T2.last=w;if(w>=0)T2.w[w]++;G.f.forEach(f=>f.win=T2.w[f.sd]);G.ph='ko';G.t=0;G.cut=null;G.quake=null;G.msg=msg}
function t2Step(){
 if(G.ph==='intro'){if(G.t===44)sfx.bell();if(G.t>84){G.ph='fight';G.t=0}}
 const go=G.ph==='fight';
 if(go){
  G.f.forEach((f,i)=>{const s=T2.sl[i],c=s.k==='cpu'||s.k==='net'&&(s.off||s.away);if(!c){f.ai.cpu=0;return}if(f.down)return;if(f.timeWarp>0&&G.t%2)return;think(f,t2Aim(f),s.k==='cpu'?T2.lv:1.4)});
  G.time-=1/60;MAPS[G.map].tick?.();
  /* 2人に続けてなぐられても、ずっと動けないままにはしない */
  for(const f of G.f){if(f.down||gripOf(f))continue;if(f.stun>0||f.ice>0){f.lk=(f.lk||0)+1;if(f.lk>100&&!(f.ice>0)&&!f.err){f.lk=0;f.stun=Math.min(f.stun,5);f.safe=50;word(f.x,f.y-150,'受け身！','#bfe8f0',24)}}else if(f.lk>0)f.lk=Math.max(0,f.lk-2)}
  if(G.time<=0){G.time=0;const h=[0,1].map(t=>G.f.reduce((a,f)=>a+(f.sd===t&&!f.down?f.hp:0),0));Math.abs(h[0]-h[1])<1?t2Round(-1,'引き分け'):t2Round(h[0]>h[1]?0:1,'時間切れ')}}
 if(!koSlow()){for(const f of G.f)preMirror(f);
 for(const f of G.t%2?G.f:[...G.f].reverse()){if(G.ph==='fight'&&f.timeWarp>0){f.timeWarp--;if(G.t%2)continue}update(f,t2Aim(f))}
 shots()}
 for(const a of G.f)for(const b of G.f)if(a.sd<b.sd&&!a.down&&!b.down&&Math.abs(a.x-b.x)<46&&Math.abs(a.y-b.y)<70&&!gripOf(a)&&!gripOf(b)){const p=(46-Math.abs(a.x-b.x))/2,s=a.x<=b.x?1:-1;a.x-=p*s;b.x+=p*s}
 for(const f of G.f)f.x=clamp(f.x,42,W-42);
 G.stop=Math.min(G.stop,3);
 if(G.ph==='ko'){if(G.t===52)for(const f of G.f)if(!f.down&&f.sd===T2.last)f.cheer=true;
  if(G.t>125){if(T2.w[0]>1||T2.w[1]>1||G.round>=5)t2Finish();else{G.round++;t2Setup();G.ph='intro'}}}
 lamp()}
function t2Start(){
 if(!T2||!T2.host)return;for(const s of T2.sl)if(s.k==='net'&&s.off)Object.assign(s,t2Cpu(),{con:null,id:''});
 audio();T2.w=[0,0];T2.k3=0;T2.run=1;T2.peek=false;T2.log=[];G.mode='t2';G.warm=false;G.paused=false;G.round=1;st0(4);{const l=[...MAPS.keys()].filter(hasMap);G.map=l[dice(l.length)]}
 t2Setup();G.show=G.f.map(f=>f.ch);G.ph='intro';t2Send();show('fight')}
function t2Finish(){
 const w=T2.w,my=T2.me<2?0:1,d=w[0]===w[1],win=w[my]>w[1-my],r=$('res');G.ph='end';T2.peek=false;G.paused=false;for(const f of G.f){f.stun=0;if(!d&&f.sd===(w[0]>w[1]?0:1))f.cheer=!f.down}
 r.textContent=d?'引き分け':win?'YOU WIN':'YOU LOSE';if(!d){const s=document.createElement('small');s.textContent=T2T[my];r.prepend(s)}
 $('tip').textContent=`${T2T[my]} ${w[my]} - ${w[1-my]}\n${T2.host?'2vs2はレートやミッションに入りません':'部屋を作った人が「もう一度」を押すと再戦です'}`;
 $('again').hidden=!T2.host;label('again','もう一度');$('resel').hidden=!T2.host;label('resel','部屋にもどる');label('back','部屋を出る');stEnd(T2.me,T2.me^1,[w[my],w[1-my]]);show('over');if(win)sfx.fan?.()}
function t2Pause(){stShow(false);
 const alone=T2.host&&t2Alone();if(alone)G.paused=true;else T2.peek=true;$('res').textContent=alone?'ポーズ':'対戦中';$('tip').textContent=alone?'2vs2の練習中':'ネット対戦は止まりません。その間、自分のキャラは動きません';
 $('again').hidden=false;label('again',alone?'再開':'つづける');$('resel').hidden=!T2.host;label('resel','部屋にもどる');label('back','部屋を出る');show('over')}
function t2Again(){audio();if(T2.peek||G.paused){T2.peek=false;G.paused=false;show('fight')}else if(T2.host){sfx.ok();t2Start()}}
/* ---------- 操作 ---------- */
function t2Press(k,on){if(T2.host){const f=G.f[T2.me];if(!f)return;f.held[k]=on;if(on)tap(f,k);return}const q=T2.inp;q.h=q.h.replace(k,'')+(on?k:'');if(on)q[k]=(q[k]||0)+1;t2Up()}
function t2Drop(){if(!T2.host){T2.inp.h='';t2Up()}}
const t2Up=()=>{if(T2&&T2.sc)T2.sc.tick(()=>JSON.stringify({p:Math.round(performance.now()),h:{id:t2Id(),n:myName,ch:G.pick[0],ac:acTx(bag.ac),ah:acHi(bag.ac)},i:T2.inp,a:document.hidden?1:0,m:T2.mv}))};
/* ---------- 部屋を作った側 ---------- */
async function t2Make(n=0){
 audio();$('rmake').disabled=$('rjoin').disabled=true;say('部屋を作っています…');const code=mkcode(),me=t2Me();let s=null;
 if(room&&room.serve)try{s=await room.serve(T2N(code),k=>t2In(k))}catch(e){if(e&&e.code==='taken'&&n<4)return t2Make(n+1);if(G.scr==='room')lobby('つながりませんでした。Wi-Fiなど別の回線で試してください。');return}
 if(G.scr!=='room'){s&&s.close();return}
 T2={host:true,code:s?code:'',srv:s,sl:[me],me:0,lv:1,w:[0,0],run:0,log:[],seq:0,n:0,cons:new Set()};while(T2.sl.length<4)T2.sl.push(t2Cpu());T2.tick=setInterval(t2Beat,700);sfx.ok();t2Lobby()}
function t2In(k){
 const T=T2;if(!T||!T.host||T.cons.size>=8){k.close();return}T.cons.add(k);k.at=Date.now();const off=()=>{if(!T.cons.delete(k)||T2!==T)return;const s=T.sl.find(s=>s.con===k);if(s)t2Off(s)};k.on('close',off);k.on('error',off);
 k.on('data',d=>{if(T2!==T||typeof d!=='string'||d.length>700)return;let v;try{v=JSON.parse(d)}catch(e){return}if(!v||typeof v!=='object')return;k.at=Date.now();
  let s=T.sl.find(s=>s.con===k);if(v.q){if(s){s.con=null;t2Off(s,1)}k.close();return}
  if(!s){s=t2Seat(k,v);if(!s){try{k.send(JSON.stringify({full:T.run?2:1}))}catch(e){}setTimeout(()=>k.close(),600);return}}
  const h=v.h;if(h&&typeof h==='object'&&!T.run){const c=okCh(h.ch),n=clean(h.n),a=acRx(h.ac,h.ah);if(c!==s.ch||n!==s.name||a!==s.ac){Object.assign(s,{ch:c,name:n,ac:a});t2Lobby();t2Tell()}}
  if(Number.isFinite(v.p)){s.pt=v.p;s.pa=performance.now()}s.away=!!v.a;const m=+v.m||0;if(m>(s.mv||0)){s.mv=m;if(!T.run)t2Move(T.sl.indexOf(s))}
  const i=v.i,f=T.run&&G.f[T.sl.indexOf(s)];if(i&&typeof i==='object'&&f&&f.held){const hh=String(i.h||'');for(const q of'lrugpksxd'){f.held[q]=!f.down&&hh.includes(q);const c=+i[q]||0;if(c>(s.seen[q]||0)&&!f.down)tap(f,q);s.seen[q]=c}}
 })}
/* 席を決める。前にいた人（id が同じ）は元の席へ。対戦中は、戻ってきた人だけ入れる */
function t2Seat(k,v){
 const T=T2,h=v.h||{},id=/^[a-z0-9]{12}$/.test(h.id)?h.id:'';let s=T.sl.find(s=>s.k==='net'&&id&&s.id===id);
 if(s){const o=s.con;s.con=null;if(o&&o!==k)o.close()}else{if(T.run)return null;s=[1,2,3,0].map(i=>T.sl[i]).find(s=>s.k==='cpu');if(!s)return null;Object.assign(s,{k:'net',id,ch:okCh(h.ch),name:clean(h.n),ac:acRx(h.ac,h.ah)});sfx.ok()}
 s.con=k;s.off=0;s.away=0;s.mv=+v.m||0;s.seen={};for(const q of'lrugpksxd')s.seen[q]=+(v.i||{})[q]||0;if(T.run)toast(`${s.name||CH[s.ch].name}がもどりました`,2500);setTimeout(()=>{if(T2===T){t2Lobby();t2Tell()}});return s}
function t2Off(s,left){const T=T2,n=s.name||CH[s.ch].name;s.con=null;s.off=1;s.id=left?'':s.id;const f=G.f[T.sl.indexOf(s)];if(T.run&&f)f.held={};if(T.run)toast(`${n}が${left?'抜けました':'切れました'}。CPUが代わりに戦います`,3500);else{Object.assign(s,t2Cpu(),{id:'',off:0});t2Lobby()}t2Tell()}
/* 反対のチームへ移る。CPUの席と入れかわる（CPUがいなければ移れない） */
function t2Move(i){const T=T2,j=(i<2?[2,3]:[0,1]).find(j=>T.sl[j].k==='cpu');if(j===undefined)return false;[T.sl[i],T.sl[j]]=[T.sl[j],T.sl[i]];T.me=T.sl.findIndex(s=>s.k==='me');t2Lobby();t2Tell();return true}
/* 4つの席をまぜる。今とまったく同じ並びにはしない */
function t2Mix(){const T=T2,o=[...T.sl];let l;do{l=[...o];for(let i=3;i>0;i--){const j=dice(i+1);[l[i],l[j]]=[l[j],l[i]]}}while(l.every((s,i)=>s===o[i]));T.sl=l;T.me=l.findIndex(s=>s.k==='me');T.mix=(T.mix||0)+1;t2Lobby();t2Tell()}
const t2List=()=>({s:T2.sl.map(s=>[s.k==='cpu'?0:1,s.ch,s.name,acTx(s.ac),s.off?1:0,acHi(s.ac)]),lv:T2.lv,r:T2.run?1:0,w:T2.w,c:T2.code,x:T2.mix||0});
function t2Tell(){if(!T2||!T2.host)return;const l=t2List();T2.sl.forEach((s,i)=>{if(s.con)try{s.con.send(JSON.stringify({l,y:i,...(s.pa?{pe:[s.pt,Math.round(performance.now()-s.pa)]}:{})}))}catch(e){}})}
function t2Beat(){const T=T2;if(!T)return;if(T.host){for(const k of[...T.cons])if(Date.now()-k.at>(k.rel?14000:8000))k.close();t2Tell()}else t2Watch()}
function t2Snap(){const S=t2Pack();S.w=T2.w;if(G.ph==='ko')S.kf=G.kf;return S}
function t2Send(){if(!T2||!T2.host||!T2.cons.size)return;const n=++T2.n;let q='';for(const s of T2.sl)if(s.con&&!(s.con.rel&&n%3)&&!s.con.jam()){q=q||JSON.stringify({s:t2Snap()});try{s.con.send(q)}catch(e){}}}
/* 毎コマ。3コマに1回、画面の様子を送る */
function t2Frame(){if(T2&&T2.host&&G.mode==='t2'&&T2.run&&++T2.k3%3===0)t2Send()}
/* ---------- 入った側 ---------- */
async function t2Join(code,inv=0){
 audio();if(!room||!room.scan)return lobby('ここでは入れません。');$('rmake').disabled=$('rjoin').disabled=true;say('部屋を探しています…');
 const T=T2={host:false,code,sl:[t2Me(),t2Cpu(),t2Cpu(),t2Cpu()],me:0,lv:1,w:[0,0],run:0,log:[],inp:{h:''},mv:0,n:-1,ev:0,got:0,t0:Date.now(),miss:0,ok:false,inv};
 try{const sc=await room.scan((n,v,k)=>{if(T2===T)t2Data(v,k)});if(T2!==T)return sc.stop();T.sc=sc;sc.dial([T2N(code)]);T.tick=setInterval(t2Beat,250)}catch(e){if(T2===T){t2Quit();lobby('つながりませんでした。別の回線で試してください。')}}}
function t2Leave(msg){if(T2&&T2.ok&&seeing()){T2.bye=msg;return}t2Quit();if(['room','fight','select','team',...OVERS].includes(G.scr))lobby(msg)}
function t2Watch(){
 const T=T2,t=Date.now();if(T.bye){t2Leave(T.bye);return}t2Up();if(t-(T.redial||0)>1500){T.redial=t;T.sc&&T.sc.dial([T2N(T.code)])}
 if(!T.ok&&T.inv&&t<INV.end){if(T.miss)say(INVW)}else if(!T.ok){if(T.miss>2||t-T.t0>24000)t2Leave('その番号の2vs2の部屋が見つかりません。番号と、上の「1vs1」「2vs2」の選び方を確かめてください。')}
 else if(t-T.got>30000)t2Leave('部屋を作った人との接続が切れました。');else if(!T.run&&G.scr==='team'&&t-T.got>3000)$('t2msg').textContent='接続が切れました。つなぎ直しています…'}
function t2Data(v,k){
 const T=T2;if(!v){T.miss++;return}if(v.full){t2Leave(v.full===2?'その部屋は対戦中です。終わってから、もう一度入ってください。':'その部屋は満員です。');return}if(v.q){t2Leave('部屋を作った人が、部屋を閉じました。');return}
 T.got=Date.now();T.k=k;if(Array.isArray(v.pe)){const q=performance.now()-v.pe[0]-v.pe[1];if(q>=0&&q<4000)T.rt=T.rt?lerp(T.rt,q,.3):q}const l=v.l;
 if(l&&Array.isArray(l.s)&&l.s.length===4){T.sl=l.s.map((a,i)=>({k:a&&a[0]?i===v.y?'me':'net':'cpu',ch:okCh((a||[])[1]),name:clean((a||[])[2]),ac:acRx((a||[])[3],(a||[])[5]),off:!!(a||[])[4]}));T.me=clamp(v.y|0,0,3);T.lv=clamp(l.lv|0,0,3);if((l.x|0)>(T.mix??(l.x|0))&&G.scr==='team'){sfx.warp();toast(`チームをまぜました。あなたは${T2T[T.me<2?0:1]}です`,2500)}T.mix=l.x|0;const was=T.run;T.run=l.r?1:0;if(!T.ok){T.ok=true;invStop();sfx.ok();t2Lobby()}else if(!T.run&&(was||G.scr==='team'))G.scr==='select'?0:t2Lobby()}
 const s=v.s;if(s&&typeof s==='object'&&T.ok)t2Apply(s)}
/* 送られてきた試合の様子を映す */
function t2Apply(s){
 const N=T2,num=(v,a=-2000,b=2000)=>clamp(+v||0,a,b),now=performance.now();if(!(s.n>N.n)&&!(s.n<N.n-300)||!Array.isArray(s.f)||s.f.length!==4||!s.f.every(Array.isArray))return;
 const dn=clamp(s.n-N.n,1,60)||1;if(N.gt)N.gp=lerp(N.gp||50,Math.min(now-N.gt,600),.15);N.gt=now;N.n=s.n;
 const ph=['intro','fight','ko','end'].includes(s.p)?s.p:'intro',out=G.mode!=='t2'||idle()||G.ph==='end';if(ph==='end'&&out)return;const fresh=out||G.round!==s.r;
 N.w=[0,1].map(i=>num((s.w||[])[i],0,3));
 if(fresh){G.mode='t2';G.warm=false;G.paused=false;N.run=1;G.round=num(s.r,1,9);G.map=Number.isInteger(s.mp)?clamp(s.mp,0,MAPS.length-1):0;s.f.forEach((a,i)=>{N.sl[i].ch=okCh(a[0])});t2Setup();G.show=G.f.map(f=>f.ch);G.ph=ph;if(out){N.peek=false;G.st=null;show('fight')}}
 if(ph!=='end')G.ph=ph;G.t=num(s.t,0);G.time=num(s.tm,0,90);G.msg=known(s.m);G.kf=Number.isInteger(s.kf)?clamp(s.kf,-1,3):-1;if(s.st)G.st=stIn(s.st,4);G.shake=calm?0:Math.max(G.shake,num(s.sh,0,14));
 s.f.forEach((a,i)=>t2Put(G.f[i],a,fresh,dn,num));const w=i=>G.f[clamp(i|0,0,3)];
 if(Array.isArray(s.c)){const t=num(s.c[1],0,60);if(G.cut?Math.abs(G.cut.t-t)>14:t<CUT-14)G.cut={f:w(s.c[0]),t}}
 G.quake=Array.isArray(s.q)?{o:w(s.q[0]),t:num(s.q[1],0,90)}:null;
 G.shots=(Array.isArray(s.o)?s.o:[]).slice(0,22).filter(a=>Array.isArray(a)&&Object.hasOwn(SHOT,a[0])).map(a=>({k:a[0],o:w(a[1]),x:num(a[2]),y:num(a[3]),vx:num(a[4]),vy:num(a[5]),r:num(a[6])}));
 for(const e of(Array.isArray(s.e)?s.e:[]).slice(-22)){if(!(e[0]>N.ev))continue;N.ev=e[0];
  if(e[1]==='s'&&Object.hasOwn(sfx,e[2]))sfx[e[2]]();
  if(e[1]==='w')word(num(e[2]),num(e[3]),known(e[4]),String(e[5]).slice(0,9),num(e[6],8,40));
  if(e[1]==='b')spray(num(e[2]),num(e[3]),num(e[4],0,20),String(e[5]).split(',').slice(0,5),num(e[6],1,8))}
 if(ph==='end')t2Finish()}
/* ---------- 部屋の画面 ---------- */
function t2Quit(){const T=T2;if(!T)return;T2=null;clearInterval(T.tick);if(T.host){for(const k of T.cons||[])try{k.send('{"q":1}')}catch(e){}setTimeout(()=>T.srv&&T.srv.close(),400)}else if(T.sc){T.sc.tick(()=>'{"q":1}');setTimeout(()=>T.sc.stop(),400)}if(G.mode==='t2'){G.mode='net';G.f=G.f.slice(0,2);G.shots=[];G.cut=null;G.quake=null}}
function t2Lobby(){
 const T=T2;if(!T)return;if(T.host&&T.run&&G.mode==='t2'&&G.ph!=='sel')return;
 if(G.scr==='select'&&!T.pickNow){t2Draw();return}T.pickNow=0;
 G.mode='net';G.mm=false;G.turn=0;G.warm=false;G.paused=false;G.ph='sel';G.round=1;T.peek=false;G.show=[G.pick[0],null];setup(G.pick[0],nextCh(G.pick[0]));if(G.scr!=='team')show('team');t2Draw()}
function t2Draw(){
 const T=T2,box=$('t2s'),on=T.sl.filter(s=>s.k==='net'&&!s.off).length,el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!==undefined)e.textContent=x;return e};box.textContent='';
 T.sl.forEach((s,i)=>{if(i===2)box.append(el('b','vs','VS'));const b=el('button',`${i<2?'a':'b'}${s.k==='me'?' me':''}${s.k==='cpu'?' cpu':''}`),m=el('img');b.type='button';m.alt='';m.src=faceURL[s.ch];b.dataset.i=i;b.append(m,el('strong','',s.k==='cpu'?'CPU':s.name||'名前なし'),el('small','',CH[s.ch].name));if(s.k==='me')b.append(el('i','','あなた'));b.setAttribute('aria-label',`${T2T[i<2?0:1]} ${t2Name(i)}`);box.append(b)});
 $('t2code').textContent=T.code||'練習';invShow('t2',T.host&&on<3&&T.code);$('t2go').hidden=!T.host;$('t2lv').hidden=$('t2rd').hidden=!T.host;label('t2lv','CPU：'+T2L[T.lv]);
 $('t2msg').textContent=T.host?T.code?on===3?'4人そろいました！':on?`友達が${on}人います。空いた席はCPUが入ります`:'招待リンクか番号を友達に送ってください。1人でも始められます':'空いた席はCPUが入ります':'部屋を作った人が始めるのを待っています'}
$('t2s').onclick=e=>{const b=e.target.closest('[data-i]'),T=T2;if(!b||!T)return;const s=T.sl[+b.dataset.i];audio();if(s.k==='me')return $('t2ch').onclick();if(T.host&&s.k==='cpu'){sfx.cur();Object.assign(s,t2Cpu());t2Draw();t2Tell()}};
$('t2ch').onclick=()=>{if(!T2)return;audio();sfx.cur();select('net')};
$('t2mv').onclick=()=>{const T=T2;if(!T)return;audio();const full=(T.me<2?[2,3]:[0,1]).every(j=>T.sl[j].k!=='cpu');if(full)return toast('相手のチームがいっぱいなので、移れません',3000);sfx.cur();if(T.host)t2Move(T.me);else{T.mv++;t2Up()}};
$('t2rd').onclick=()=>{if(!T2?.host)return;audio();sfx.warp();t2Mix();toast(`チームをまぜました。あなたは${T2T[T2.me<2?0:1]}です`,2500)};
$('t2lv').onclick=()=>{if(!T2?.host)return;audio();sfx.cur();T2.lv=(T2.lv+1)%4;t2Draw();t2Tell()};
$('t2go').onclick=()=>{if(T2?.host){sfx.ok();t2Start()}};
$('t2out').onclick=()=>{sfx.cur();t2Quit();lobby()};
/* キャラを選び終えた、またはもどる */
function t2Pick(){const T=T2;T.pickNow=1;const s=T.sl[T.me];if(s)Object.assign(s,{ch:G.pick[0],ac:bag.ac,name:myName});if(T.host)t2Tell();else t2Up();if(!T.host&&T.run){G.mode='net';G.ph='sel'}t2Lobby()}
const rtabs=()=>{const s=!!net||G.mm||roomState==='no';$('rtab').hidden=s;for(const n of[1,2])$('rt'+n).setAttribute('aria-pressed',rmode===n)};
for(const n of[1,2])$('rt'+n).onclick=()=>{if(net)return;audio();sfx.cur();rmode=n;lobby()};
addEventListener('pagehide',()=>{if(T2&&T2.host)for(const k of T2.cons)try{k.send('{"q":1}')}catch(e){}});
document.addEventListener('visibilitychange',()=>{if(T2&&!T2.host)t2Up()});
/* ---------- 描く ---------- */
function t2Cam(VW){
 const me=G.f[T2.me]||G.f[0],lv=G.f.filter(f=>!f.down),f=me.down?lv.find(o=>o.sd===me.sd)||lv[0]||me:me;let x=f.x;
 if(G.ph==='end'){const w=G.f.filter(o=>o.win>1);if(w.length)return clamp((w[0].x+w[1].x)/2-VW*.3,-280,W)}
 const o=nearTo(lv.filter(q=>q.sd!==f.sd),f.x);if(o)x+=clamp((o.x-f.x)*.4,-VW*.16,VW*.16);return camOK(x-VW*(G.edge?.485:.5))}
const t2Order=()=>{const m=G.f[T2.me];return[...G.f.filter(f=>f!==m&&f.down),...G.f.filter(f=>f!==m&&!f.down),m]};
function t2Tags(){if(G.ph==='end')return;const m=G.f[T2.me],put=[],up=(x,y)=>{for(const[a,b]of put)if(Math.abs(a-x)<92&&Math.abs(b-y)<24)y=b-25;put.push([x,y]);return y};
 if(!m.down){const y=m.y-CH[m.ch].tall;path('#fff36b',3,()=>{c.moveTo(m.x-9,y-15);c.lineTo(m.x+9,y-15);c.lineTo(m.x,y-3);c.closePath()});txt('あなた',m.x,y-20,14,'#fff36b','center',5);put.push([m.x,y-14])}
 for(const[f,i]of G.f.map((f,i)=>[f,i]).filter(([f])=>f!==m&&!f.down).sort((a,b)=>a[0].x-b[0].x)){const y=up(f.x,f.y-CH[f.ch].tall),n=t2Name(i);txt(n.length>9?n.slice(0,9)+'…':n,f.x,y-12,13,f.sd?'#a8dcff':'#ffb8a0','center',5);miniBar(f.x,y-8,f.hp/100,T2C[f.sd]);if(f.cl){const Y=up(f.cl.x,-CH[f.ch].tall);txt(n.length>9?n.slice(0,9)+'…':n,f.cl.x,Y-12,13,f.sd?'#a8dcff':'#ffb8a0','center',5);miniBar(f.cl.x,Y-8,f.hp/100,T2C[f.sd])}}
 if(!m.down&&m.cl)txt('分身',m.cl.x,-CH[m.ch].tall-8,13,'#ffe0b0','center',5)}
function t2Hud(gy){netMark();
 const{VW,VH}=G,mi=T2.me,me=G.f[mi],ma=G.f[mi^1],fo=G.f.filter(f=>f.sd!==me.sd),R=VW-12-G.sr,ix=f=>G.f.indexOf(f),nm=(f,w,z)=>{const n=t2Name(ix(f));c.font=`400 ${z}px ${F}`;return[n,Math.min(z,z*w/c.measureText(n).width)]};
 c.save();if(coarse)c.translate(0,G.safe);hud(me,false);
 {const x=G.sl+(me.sd?0:0)+236,y=62;c.globalAlpha=ma.down?.5:1;path(CH[ma.ch].col,3,()=>c.rect(x,y,30,30));c.drawImage(faces[ma.ch],x,y,30,30);c.strokeStyle=T2C[ma.sd];c.lineWidth=3;c.strokeRect(x,y,30,30);miniBar(x+88,y+18,ma.hp/100,T2C[ma.sd],100);const[n,z]=nm(ma,104,12);txt(ma.down?'ダウン':n,x+38,y+12,ma.down?12:z,'#fffaf0','left',4);c.globalAlpha=1}
 const bw=VW/2-108-G.sr;fo.forEach((f,j)=>{const y=8+j*45,x0=R-44-bw;c.globalAlpha=f.down?.5:1;path(CH[f.ch].col,3,()=>c.rect(R-36,y,36,36));c.drawImage(faces[f.ch],R-36,y,36,36);c.strokeStyle=T2C[f.sd];c.lineWidth=3;c.strokeRect(R-36,y,36,36);
  plate(x0,y+1,bw,14,'#5b1a12',4);const q=k=>(bw-4)*clamp(k/100,0,1);c.fillStyle='#fff';c.fillRect(x0+2,y+3,q(f.show),10);c.fillStyle=f.poison>0?'#a55fd0':f.hp<25?'#ff5a3c':'#ffc62b';c.fillRect(x0+2,y+3,q(f.hp),10);
  const[n,z]=nm(f,bw-60,13);txt(f.down?n+'　ダウン':n,R-44,y+31,z,'#fffaf0','right',4);if(f.ga>=100&&!f.down)txt('必殺OK',x0+2,y+31,12,'#fff36b','left',4);c.globalAlpha=1});
 for(let i=0;i<2;i++)path(i<fo[0].win?'#ffc62b':'#5b1a12',2.5,()=>c.ellipse(VW/2+38+i*17,48,5.5,7,0,0,7));
 path(rimHex(),4,()=>{c.moveTo(VW/2,2);c.lineTo(VW/2+25,14);c.lineTo(VW/2+25,42);c.lineTo(VW/2,54);c.lineTo(VW/2-25,42);c.lineTo(VW/2-25,14);c.closePath()});txt(String(Math.ceil(G.time)),VW/2,38,27,G.time<10?'#ffc62b':'#fff');
 c.restore();if(!G.cut)G.f.forEach((f,i)=>{if(i===mi||f.down)return;point1(f,gy+(f.sd===me.sd?90:fo.indexOf(f)*-110))});
 const cy=gy*.52;if(me.down&&G.ph==='fight')txt('ダウン！　味方を応援しよう',VW/2,cy*.8,22,'#ffb39c','center',7);
 if(G.ph==='intro'){G.t<44?txt(`第${G.round}回戦`,VW/2,cy,48,'#fffaf0','center',11):txt('はじめ！',VW/2,cy,60,'#fff36b','center',13);if(G.round===1)txt(`あなたは${T2T[me.sd]}`,VW/2,cy+38,20,me.sd?'#a8dcff':'#ffb8a0','center',7)}
 if(G.ph==='ko')koText(VW/2,cy);
 if(!T2.host&&Date.now()-T2.got>1500)txt('接続を待っています…',VW/2,VH*.3,24,'#fffaf0','center',8)}

$('rmake').onclick=()=>rmode===2?t2Make():enter(true,mkcode());
$('rform').onsubmit=e=>{e.preventDefault();const v=$('rnum').value.replace(/[０-９]/g,d=>String.fromCharCode(d.charCodeAt(0)-65248)).trim();if(!/^\d{4}$/.test(v)){say('4けたの番号を入れてください。');return}if(rmode===2){$('rnum').blur();return t2Join(v)}if(roomState==='ok'){$('rnum').blur();enter(false,v)}};
$('keys').hidden=!coarse;$('keys').innerHTML=[1,2,3,4,5,'del',6,7,8,9,0].map(n=>`<button type="button" data-n="${n}"${n==='del'?' aria-label="1文字消す">けす':'>'+n}</button>`).join('');
$('keys').onclick=e=>{const b=e.target.closest('[data-n]'),q=$('rnum');if(!b)return;sfx.cur();q.value=b.dataset.n==='del'?q.value.slice(0,-1):(q.value+b.dataset.n).slice(0,4)};
/* ---------- 招待リンク ---------- ?room=1234（1vs1）、?room=1234&m=2（2vs2）。開いて最初に触ったら、紹介ムービーなどより先に、その部屋へ入る。
   送った人が LINE などを開いている間は部屋の通信が止まるので、見つからなくても1分半は待つ。run はその回の印で、別のことを始めたら変わる */
const INVW='部屋を作った人を待っています…',INV={code:'',two:false,run:0,on:false,end:0,n:0};
{const q=new URLSearchParams(location.search),v=q.get('room')||'';if(/^\d{4}$/.test(v)&&room&&room.scan){INV.code=v;INV.two=q.get('m')==='2';$('tap').firstElementChild.textContent=(coarse?'タップ':'クリック')+'して、招待された部屋へ'}}
function invGo(){const v=INV.code;forget();overdue(true);G.mm=false;rmode=INV.two?2:1;lobby();$('rnum').value=v;INV.on=true;INV.end=Date.now()+9e4;INV.run++;INV.n=0;INV.two?t2Join(v,1):enter(false,v,0,INV.run)}
/* 入れたとき、やめたとき：アドレスから番号を消す（開き直しても、また入ろうとしないように） */
function invStop(){if(!INV.on)return;INV.on=false;INV.code='';INV.run++;try{history.replaceState(null,'',location.pathname)}catch(e){}}
const invURL=(code,two)=>location.origin+location.pathname+`?room=${code}${two?'&m=2':''}`;
function invShow(k,code){const b=$(k+'copy').parentNode;b.hidden=!code||!room||!room.scan;$(k+'send').hidden=!navigator.share}
async function copyText(t){try{await navigator.clipboard.writeText(t);return true}catch(e){}const a=document.createElement('textarea');a.value=t;a.readOnly=true;a.style.cssText='position:fixed;opacity:0;font-size:16px';document.body.append(a);a.select();a.setSelectionRange(0,t.length);let ok=false;try{ok=document.execCommand('copy')}catch(e){}a.remove();return ok}
for(const[k,two]of[['r',false],['t2',true]]){const code=()=>two?T2&&T2.code:net&&net.code;
 $(k+'copy').onclick=async()=>{const v=code();if(!v)return;audio();sfx.ok();const u=invURL(v,two);toast(await copyText(u)?'招待リンクをコピーしました。友達に送ったら、この画面にもどって待っていてください':'コピーできませんでした。番号 '+v+' を伝えてください',6000)};
 $(k+'send').onclick=async()=>{const v=code();if(!v)return;audio();sfx.ok();try{await navigator.share({title:'激突たまご拳',text:`激突たまご拳で${two?'2vs2の':''}対戦しよう！　部屋の番号 ${v}`,url:invURL(v,two)})}catch(e){if(e&&e.name!=='AbortError')$(k+'copy').onclick()}}}
$('rgo').onclick=()=>{if(net&&net.host&&net.op){sfx.ok();startVote()}};
$('ralt').onclick=()=>{sfx.ok();quest()};
$('rch').onclick=()=>select('net',G.mm);
$('rout').onclick=()=>{if(locked())return;mmKeep=false;if(net&&!G.mm)return leave('');const b=G.mm&&!net&&!mmOn;title();if(b)overdue(true)};
/* 相手をさがしたまま、CPUと戦う。見つかったら attach() → lobby() がこの試合を打ち切る */
function warmup(){G.warm=true;G.mode='cpu';G.map=anyMap();fight()}
$('mcpu').onclick=()=>{if(!mmOn||net)return;audio();sfx.ok();warmup()};
$('rseek').onclick=async()=>{audio();sfx.ok();if(!room||!room.mm)return;$('rseek').disabled=true;await Promise.race([checkVer(),nap(1500)]);if(G.scr==='room'&&!net&&!renew('l'))seek()};
$('mmenu').onclick=()=>{if(!mmOn||net)return;sfx.ok();mmKeep=true;title();toast('探しながらメニューを見られます。見つかったら自動で始まります。',4000)};

/* 2本指やダブルタップでページが拡大されるのを止める。iPhone の Safari は viewport の指定を無視するので、イベント側でも止める */
{const no=e=>{if(e.cancelable)e.preventDefault()},hard={passive:false};
 for(const x of['gesturestart','gesturechange','gestureend'])document.addEventListener(x,no,hard);
 document.addEventListener('touchmove',e=>{if(e.touches.length>1||G.scr==='fight')no(e)},hard);
 for(const p of[$('pad0'),$('pad1'),cv])p.addEventListener('touchstart',no,hard);
 document.addEventListener('dblclick',no,hard);
 /* 送れる場所の端に着いたまま指を置くと、iPhone では外側が動こうとして止まって見える。触ったときに1つ内側へずらす */
 document.addEventListener('touchstart',e=>{for(let n=e.target;n&&n!==document.body;n=n.parentElement){const m=n.scrollHeight-n.clientHeight;if(m>2&&/auto|scroll/.test(getComputedStyle(n).overflowY)){if(n.scrollTop<=0)n.scrollTop=1;else if(n.scrollTop>=m-1)n.scrollTop=m-1;break}}},{passive:true})}

