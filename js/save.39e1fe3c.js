/* ---------- ランキング ----------
   サーバーがないので、記録は端末ごとに持ち、ネット対戦でつながるたびに交換する。1件＝[番号,名前,キャラ,レート,勝,負,分,時刻]
   同じ人の記録は対戦数の多いほうを残す。自分の記録は、ほかの人から届いても上書きしない */
const RKEY='eggrank',START=1000,RMAX=300,RSEND=200;
const WEEK1=2973; /* この仕組みを始めた週（2026/12/21〜）。それまでの成績はすべてこの週のもの */
const weekNo=(t=Date.now())=>Math.floor((Math.floor((t+4*36e5)/864e5)+3)/7);
const okWk=v=>Array.isArray(v)&&v.length===4&&v.every(x=>Number.isInteger(x)&&x>=0&&x<1e5)?v:null;
/* 番号を、元にもどせない短い印に変える。個別の対応は、この印で見分ける（番号や理由は書かない） */
const idTag=s=>{let a=0xdeadbeef,b=0x41c6ce57;for(let i=0;i<s.length;i++){const c=s.charCodeAt(i);a=Math.imul(a^c,2654435761);b=Math.imul(b^c,1597334677)}a=Math.imul(a^a>>>16,2246822507)^Math.imul(b^b>>>13,3266489909);b=Math.imul(b^b>>>16,2246822507)^Math.imul(a^a>>>13,3266489909);return(4294967296*(2097151&b)+(a>>>0)).toString(36)};
/* 決着ずみの記録の直し：week の週の記録で、勝ちが from 以上なら、cut 勝ぶんを引いてレートを r にする */
const MEND={'1asmj2qxkw0':{week:2973,from:32,cut:17,r:1045,top:1221}};
function mend(e,wk){const M=MEND[idTag(e[0])];if(!M||!wk||wk[0]!==M.week||e[4]<M.from)return wk;e[3]=clamp(e[3]-(M.top-M.r),0,4000);e[4]-=M.cut;return[wk[0],Math.max(0,wk[1]-M.cut),wk[2],wk[3]]}
const RK={wk:null,me:null,all:new Map()},games=e=>e[4]+e[5]+e[6];
const UNI={from:'1xd0oxpfdur',to:'1ceaae66qta',w:67,l:65,done:96};
const okRec=a=>{if(!Array.isArray(a)||a.length!==8||typeof a[0]!=='string'||!/^[a-z0-9]{12}$/.test(a[0]))return null;const n=(v,b)=>Number.isInteger(v)&&v>=0&&v<=b;
 if(!n(a[2],CH.length-1)||!n(a[3],4000)||!n(a[4],99999)||!n(a[5],99999)||!n(a[6],99999)||!Number.isFinite(a[7])||a[7]<0)return null;if(idTag(a[0])===UNI.to&&a[4]<UNI.done){a=[...a];a[4]+=UNI.w;a[5]+=UNI.l}return[a[0],clean(a[1]),a[2],a[3],a[4],a[5],a[6],Math.min(a[7],Date.now())]};
try{const v=JSON.parse(localStorage[RKEY]||'{}');RK.me=okRec(v.me);RK.wk=okWk(v.wk);if(RK.me)RK.wk=mend(RK.me,RK.wk);for(const a of Array.isArray(v.all)?v.all:[]){const e=okRec(a);if(e&&idTag(e[0])!==UNI.from)RK.all.set(e[0],e)}}catch(e){console.error('ranking load',e)}
if(!RK.me)RK.me=[[...crypto.getRandomValues(new Uint8Array(12))].map(b=>(b%36).toString(36)).join(''),myName,0,START,0,0,0,0];
const latest=()=>[...RK.all.values()].sort((a,b)=>b[7]-a[7]);
function keepRank(){if(RK.all.size>RMAX)RK.all=new Map(latest().slice(0,RMAX).map(e=>[e[0],e]));try{localStorage[RKEY]=JSON.stringify({me:RK.me,wk:RK.wk,all:[...RK.all.values()]})}catch(e){}}
keepRank();
const mineRec=()=>{RK.me[1]=myName;return RK.me};
/* ---------- 週間レート ----------
   レート（me[3]）は週ごと。毎週月曜の朝5時（日本時間）に1000へ戻る。勝敗の数（me[4]〜[6]）は通算でずっと残る
   RK.wk＝[週番号,今週の勝,負,分]。サーバーへは、印（k）の頭に「週.勝.負.分.」を付けて送る（規則を変えずに済むように） */
/* 週が変わっていたらレートを戻す。戻したら true */
function roll(){const W=weekNo(),m=RK.me;if(RK.wk&&RK.wk[0]===W)return false;if(!RK.wk&&W===WEEK1){RK.wk=[W,m[4],m[5],m[6]];keepRank();return false}RK.wk=[W,0,0,0];m[3]=START;keepRank();return true}
/* 届いた記録を取りこむ */
function hear(list){const N=net;if(!N)return;let hit=false;for(const a of list.slice(0,RSEND)){const e=okRec(a);if(!e||e[0]===RK.me[0]||idTag(e[0])===UNI.from||!games(e))continue;
  if(e[0]!==N.opId&&(N.heard=(N.heard||0)+1)>RSEND)continue; /* 1回の接続で受け取る数に上限をつける */
  const o=RK.all.get(e[0]);if(o&&(games(o)>games(e)||games(o)===games(e)&&o[7]>=e[7]))continue;RK.all.set(e[0],e);hit=true}
 if(hit){keepRank();if(G.scr==='rank')ranking()}}
function tell(N,only){if(!N.r.gossip)return;const l=(games(RK.me)?[mineRec()]:[]).concat(only?[]:latest().slice(0,RSEND-1));for(let i=0;i<l.length;i+=40)N.r.gossip(l.slice(i,i+40))}
const card=()=>({rk:1,id:RK.me[0],rt:RK.me[3],gm:games(RK.me)});
/* ---------- 不正なレート上げの対策 ----------
   1. 同じ相手・始めたばかりの人ばかりに勝ち続けても、レートが上がりにくくする（その日の回数で数える）
   2. 相手が操作していない試合、短すぎる試合の勝ちは記録しない
   3. ありえない減り方（一瞬で体力の45以上）があった試合は、負けた側を守るため記録しない
   4. 端末の記録を書きかえても、サーバーの記録と合わなければサーバーのほうに戻す（cheat）
   5. サーバー側でも、試合数と時間に合わない書きこみを受け付けない（src/rules.json） */
const VS={d:0,m:{},n:0};try{const v=JSON.parse(localStorage[RKEY+'vs']||'{}');if(v.d===newDay()&&v.m&&typeof v.m==='object'){VS.d=v.d;VS.n=+v.n||0;for(const k of Object.keys(v.m).slice(0,300))VS.m[k]=+v.m[k]||0}}catch(e){}
function vsDay(){const d=newDay();if(VS.d!==d){VS.d=d;VS.m={};VS.n=0}return VS}
/* 今日この相手に勝った回数 n、始めたばかりの人に勝った回数 w から、勝ちの上がり幅の割合を決める */
const same=n=>n<6?1:n<12?.5:0,fresh=w=>w<6?1:w<15?.5:0;
/* 試合中の見張り。mv 相手が動いたコマ数、ft 戦ったコマ数、took 自分が受けた傷、odd ありえない動き */
function watch(){const N=net;if(!N||N.watch||!G.mm||G.scr!=='fight')return;const me=G.f[mine()],o=G.f[1-mine()];if(G.ph!=='fight'){N.hp0=me.hp;N.fr0=N.n;return}
 N.ft=(N.ft||0)+1;if(Math.abs(o.vx)>.6||o.act||o.guard||o.y<0)N.mv=(N.mv||0)+1;const h=N.hp0??me.hp;if(me.hp<h){N.took=(N.took||0)+h-me.hp;if(!N.host&&h-me.hp>45&&!N.lost&&(N.n-(N.fr0||0))<20)N.odd=true}N.hp0=me.hp;N.fr0=N.n}
const FTMIN=480,MVMIN=90,lazy=N=>(N.mv||0)<MVMIN&&(N.took||0)<1;
/* 試合の結果をそのまま数えてよいか。f：上がり幅の割合、why：本人に見せる理由、skip：記録しない */
function fair(N,score,cut){
 if(N.odd)return{skip:1,why:'通信におかしな動きがあったので、この試合は記録しません。'};if(score!==1)return{f:1};
 if(!cut){if((N.ft||0)<FTMIN)return{skip:1,why:'試合が短すぎるので、記録しません。'};if(lazy(N))return{skip:1,why:'相手が操作していなかったので、記録しません。'}}
 const v=vsDay(),n=v.m[N.opId]||0,a=same(n),b=N.opGm!==undefined&&N.opGm<3?fresh(v.n):1;v.m[N.opId]=n+1;if(N.opGm!==undefined&&N.opGm<3)v.n++;try{localStorage[RKEY+'vs']=JSON.stringify(v)}catch(e){}
 if(!a)return{skip:1,why:'今日は同じ相手に12回勝っているので、記録しません。明日の朝5時からまた数えます。'};const f=Math.min(a,b);return{f,why:f<1?a<=b?'同じ相手に何度も勝っているので、上がり幅が半分です。':f?'始めたばかりの相手が続いているので、上がり幅が半分です。':'始めたばかりの相手が続いているので、レートは上がりません。':''}}
/* 端末の記録 m（週 wk）が、サーバーの記録 e から正しく続いているか。続いていなければ true */
function cheat(m,wk,e){const g=games(m)-games(e);if(g<0)return false;for(const i of[4,5,6])if(m[i]<e[i])return true;if(g>4+(Date.now()-e[7])/2e4)return true;
 return Math.abs(m[3]-(e.wk&&wk&&e.wk[0]===wk[0]?e[3]:START))>32*(e.wk&&wk&&e.wk[0]===wk[0]?g:wk?wk[1]+wk[2]+wk[3]:g)}
function undo2(e){e[1]=myName;RK.wk=e.wk;RK.me=[...e];RK.me.length=8;roll();keepRank();if(bag.peak>RK.me[3]&&!bag.got['r'+(START+STEP)])bag.peak=Math.max(START,RK.me[3]);keepBag();toast('端末の記録がサーバーと合わなかったので、サーバーの記録に戻しました。');if(G.scr==='rank')ranking()}
/* 数字のつじつまが合わない記録は、ランキングに出さない */
const odd=e=>{const w=e.wk,n=w?w[1]+w[2]+w[3]:games(e);return w&&(w[1]>e[4]||w[2]>e[5]||w[3]>e[6]||w[0]>weekNo()+1)||Math.abs(e[3]-START)>32*n};
/* 試合の始まりで両者のレートを控え、終わったら1回だけ動かす。score：勝ち1、引き分け0.5、負け0 */
function stake(){const N=net;if(!N||N.watch||!G.mm)return;if(!N.bet)roll();N.bet=N.opId&&N.opId!==RK.me[0]?[RK.me[3],N.opRt]:null;N.mv=N.ft=N.took=0;N.odd=false;N.hp0=undefined;pend()}
/* cut：相手が途中でいなくなったので決まった試合 */
function settle(score,cut){const N=net,b=N&&N.bet;if(!b)return'';N.bet=null;const q=fair(N,score,cut);if(q.skip){unpend();return q.why}const t=rate(b,score,G.pick[0],q.f)+(q.why?'　'+q.why:'');N.r.presence(card()).catch(()=>{});tell(N,true);return t}
/* レートの動き。勝ちは最大32（互角なら20）、負けは最大28（互角なら14）で、上がりやすくしてある。
   データベースの規則が「1000±32×試合数」までしか受け付けないので、1試合で32を超えて動かさない */
function move(b,score){const d=score-1/(1+10**((b[1]-b[0])/400));return d>0?Math.min(32,Math.max(score===1?5:0,Math.round(40*d))):Math.round(28*d)}
function rate(b,score,ch,f=1){unpend();roll();const m=RK.me,old=m[3],q=score===1?4:score?6:5;m[3]=clamp(old+(score===1?Math.round(move([old,b[1]],1)*f):move([old,b[1]],score)),0,4000);m[q]++;RK.wk[q-3]++;m[2]=okCh(ch);m[7]=Date.now();mineRec();keepRank();push();onlineEnd(score===1,okCh(ch));const d=m[3]-old;return`レート ${old} → ${m[3]}（${d>0?'+':d<0?'':'±'}${d}）`}
/* 対戦中の印を端末に残す。結果が出ないまま消えた（タブを閉じた・電源が切れた）なら、次に開いたとき負けにする */
const unpend=()=>{try{localStorage.removeItem(RKEY+'bet')}catch(e){}};
function pend(){const N=net;if(N&&N.bet)try{localStorage[RKEY+'bet']=JSON.stringify({b:N.bet,ch:G.pick[0],t:Date.now()})}catch(e){}}
function overdue(now){let v;try{v=JSON.parse(localStorage[RKEY+'bet']||'null')}catch(e){}if(!v||!Array.isArray(v.b)||!v.b.every(Number.isFinite)||net&&net.bet)return;const w=v.t+GRACE+8000-Date.now();if(!now&&w>0){setTimeout(()=>overdue(),w+200);return}toast(`前の対戦は、切断したので負けになりました。${rate(v.b,0,v.ch)}`)}
/* 自分のネットが生きているか */
async function online(){const t=u=>{const c=new AbortController();setTimeout(()=>c.abort(),4000);return fetch(u,{cache:'no-store',signal:c.signal,mode:'no-cors'})};try{await Promise.any([t(CLOUD+'/rank/testtesttest.json'),t('https://0.peerjs.com/')]);return true}catch(e){return false}}
/* 帯の置き場所：ボタンや見出しといちばん重ならない高さを、上から順にさがす */
function toastPut(){const e=$('toast');if(e.hidden)return;e.style.top=e.style.left=e.style.transform='';e.style.maxWidth=lobOn()?padBox($('lobby')).w-8+'px':'';const W1=L.rot?innerHeight:innerWidth,H1=L.rot?innerWidth:innerHeight,b=padBox(e),A=[];
 for(const q of document.querySelectorAll('.scr:not([hidden]) :is(button,input,textarea,h1 span,h2,h3,p,.card,.chip,.opt,strong,small,#res,#code,#gfrag,#kme),#pause:not([hidden]),.pad:not([hidden]) :is(.stick,button)')){if(q.id==='lobgo'||!q.getClientRects().length)continue;const r=padBox(q);if(r.w>2&&r.h>2&&r.y<H1&&r.y+r.h>0)A.push([r,/BUTTON|INPUT/.test(q.tagName)?3:1])}
 if(G.scr==='fight'){const u=H1/G.VH;A.push([{x:0,y:0,w:W1,h:112*u},4]);if(G.split)A.push([{x:0,y:H1*.3,w:W1,h:H1*.45},2])}
 let best=0,bx=b.x,cost=Infinity;const x0=b.x;for(const X of[x0,...(lobOn()?[padBox($('lobby')).x+(padBox($('lobby')).w-b.w)/2]:[]),W1*.28-b.w/2,W1*.72-b.w/2,12,W1-b.w-12]){if(X<8||X+b.w>W1-8)continue;b.x=X;for(let y=8;y+b.h<H1-6;y+=6){let c=y*.02+(X===x0?0:40);for(const[r,k]of A){const w=Math.min(b.x+b.w,r.x+r.w)-Math.max(b.x,r.x),h=Math.min(y+b.h+4,r.y+r.h)-Math.max(y-4,r.y);if(w>0&&h>0)c+=w*h*k}if(c<cost-1){cost=c;best=y;bx=X}}}
 e.style.top=best+'px';if(bx!==x0){e.style.left=bx+'px';e.style.transform='none'}}
function toast(t,ms=9000){if(t.length<37)ms=Math.min(ms,3400);toast.at=performance.now();const e=$('toast');e.textContent=t;e.hidden=false;toastPut();clearTimeout(toast.z);toast.z=setTimeout(()=>{e.hidden=true},ms)}
/* ---------- 全体ランキング ---------- Firebase Realtime Database に、オンライン対戦をした人の成績を1人1件で置く。
   key/番号＝本人だけが知る合言葉（読めない・変えられない）、proof/番号＝合言葉＋今回の印。両方そろったときだけ rank/番号 を書ける（規則は src/rules.json）
   通信できないときは、これまで交換した記録だけを見せる */
const CLOUD='https://tamago-egg-default-rtdb.asia-southeast1.firebasedatabase.app';
const rid=n=>[...crypto.getRandomValues(new Uint8Array(n))].map(b=>(b%36).toString(36)).join('');
const CK={key:'',reg:false,sent:''};try{const v=JSON.parse(localStorage[RKEY+'key']||'{}');if(/^[a-z0-9]{24}$/.test(v.key)){CK.key=v.key;CK.reg=!!v.reg;CK.sent=String(v.sent||'')}}catch(e){}
if(!CK.key)CK.key=rid(24);const keepKey=()=>{try{localStorage[RKEY+'key']=JSON.stringify(CK)}catch(e){}};keepKey();
async function cloud(path,opt){const c=new AbortController(),z=setTimeout(()=>c.abort(),9000);try{const q=await fetch(CLOUD+path,{...opt,signal:c.signal,cache:'no-store'});return{ok:q.ok,status:q.status,v:await q.json()}}finally{clearTimeout(z)}}
function toRec(id,o){if(!o||typeof o!=='object')return null;const e=okRec([id,o.n,Number.isInteger(o.c)&&o.c<CH.length?o.c:0,o.r,o.w,o.l,o.d,o.t]);if(!e)return null;
 const q=/^(\d+)\.(\d+)\.(\d+)\.(\d+)\./.exec(o.k);e.fr=(/^\d+\.\d+\.\d+\.\d+\.([GN])/.exec(o.k)||[])[1]||'';e.wk=mend(e,q?okWk(q.slice(1).map(Number)):weekNo(e[7])===WEEK1?[WEEK1,e[4],e[5],e[6]]:null);return e}
/* ランキングに出すフレームの印：G 金の改札、N 2027年 */
const frMark=p=>acHas(bag.ac,NYF)?p+'N':bag.ac&KINF?p+'G':'';
const stamp=()=>mineRec().slice(0,7).join('|')+'|'+(RK.wk||[]).join('.')+frMark('|');
let pushing=null,renamed=false;
/* 自分の成績を送る。前と同じなら送らない。失敗したら次に開いたときや次の試合でまた送る */
function push(){if(!CLOUD||bag.dev||idTag(RK.me[0])===UNI.from||!games(RK.me)||CK.sent===stamp())return Promise.resolve();return pushing=pushing||send().catch(()=>{}).finally(()=>{pushing=null})}
async function send(){
 roll();
 for(let n=0;n<4&&CK.sent!==stamp();n++){
  if(CK.sent){const g=await cloud(`/rank/${RK.me[0]}.json`),e=g.ok&&g.v&&toRec(RK.me[0],g.v);if(e&&e.wk&&cheat(RK.me,RK.wk,e))return undo2(e)}
  const m=mineRec(),st=stamp(),id=m[0],k=[...RK.wk,frMark('')+rid(5)].join('.').slice(0,20),body=reg=>JSON.stringify({...(reg?{['key/'+id]:CK.key}:{}),['rank/'+id]:{n:m[1],c:m[2],r:m[3],w:m[4],l:m[5],d:m[6],t:{'.sv':'timestamp'},k},['proof/'+id]:CK.key+k}),go=reg=>cloud('/.json',{method:'PATCH',body:body(reg)});
  let q=await go(!CK.reg);if(!q.ok&&q.status===401){CK.reg=!CK.reg;q=await go(!CK.reg)}
  if(q.ok){CK.reg=true;if(RK.me[0]===id)CK.sent=st;keepKey();continue}
  if(q.status!==401||CK.sent)return;
  /* この番号を別の合言葉が使っている（古いコードで引き継いだなど）。1回だけ番号を取り直す */
  CK.reg=false;const g=await cloud(`/rank/${id}.json`);if(renamed||!g.ok||!g.v)return;renamed=true;RK.me[0]=rid(12);CK.key=rid(24);keepRank();keepKey()}
}
/* 直した記録に合わせて、チケットや回数もそろえる（1回だけ）。元のデータは eggbagcut に控える */
function purge(){
 const M=MEND[idTag(RK.me[0])];if(!M||bag.dev||bag.got['mend:1'])return;try{localStorage[BAGK+'cut']=JSON.stringify(bag)}catch(e){}
 const g=bag.got,lost=k=>g[k]?(delete g[k],1):0;let K=bag.cn.pf;bag.cn.pf=0;for(const n of[20,30,50])K+=lost('w'+n);for(let m=START+STEP;m<=4000;m+=STEP)K+=g['r'+m]?(delete g['r'+m],prize(m)):0;bag.peak=Math.min(bag.peak,M.r);
 let c=M.cut;for(const id of Object.keys(bag.cw.o).sort((a,b)=>bag.cw.o[b]-bag.cw.o[a])){const v=Math.min(c,bag.cw.o[id]);bag.cw.o[id]-=v;c-=v;if(v&&bag.cw.o[id]<CHN.o)K+=lost('cc:'+id)}bag.day.o=[0,0,0,0];
 bag.tk-=Math.min(K,bag.tk);g['mend:1']=1;keepBag()}
/* 運営が決めた持ち物の直し（番号ごとに1回だけ）。add 戻すもの、del 消すもの、cut 1.36の計算で外した分を控えから戻す */
const FIX={'1asmj2qxkw0':{cut:1,add:['wing','bike'],del:['taka','kuro','naru','m4','m5','m6'],t:'持ち物のデータを直しました'},
 '1xd0oxpfdur':{add:['plush','coffee','ball','yatsu','m3','kuro','aura','wing','taka','bike','m5','yaju'],del:[],t:'消えてしまった持ち物を元に戻しました'}};
function fix(){
 const F=FIX[idTag(RK.me[0])],g=bag.got;if(!F||bag.dev||g['fix:1'])return;const was=bag.own,nm=l=>l.map(i=>ITEMS.find(I=>I.id===i).name).join('、');let old=[];if(F.cut)try{old=cleanBag(JSON.parse(localStorage[BAGK+'cut']||'{}')).own}catch(e){}
 bag.own=ITEMS.map(I=>I.id).filter(i=>(was.includes(i)||old.includes(i)||F.add.includes(i))&&!F.del.includes(i));for(const i of bag.own)delete g['x:'+i];for(const i of F.del)g['x:'+i]=1;bag.ac=psOwn(bag.ac);g['fix:1']=1;
 if(!hasCh(G.pick[0])){G.pick[0]=0;save()}if(G.pick[1]!==null&&!hasCh(G.pick[1]))G.pick[1]=null;keepBag();
 const a=bag.own.filter(i=>!was.includes(i)),d=was.filter(i=>!bag.own.includes(i));if(a.length||d.length)toast(`${F.t}。${d.length?'消えたもの：'+nm(d)+'。':''}${a.length?'戻ったもの：'+nm(a)+'。':''}`,15000)}
/* 開いたとき：サーバーのほうが対戦数が多ければ（別の端末で続きを遊んだなど）、そちらに合わせる */
async function syncMe(){roll();purge();fix();if(idTag(RK.me[0])===UNI.from)toast('この端末の対戦記録は、もう1つのデータにまとめました。続きは、設定の「データ引き継ぎ」に、そちらのコードを入れて遊んでください。',15000);if(!CLOUD)return;if(games(RK.me))try{const id=RK.me[0],q=await cloud(`/rank/${id}.json`),e=q.ok&&toRec(id,q.v);if(e&&RK.me[0]===id&&games(e)>games(RK.me)&&!(net&&net.bet)){e[1]=myName;RK.wk=e.wk;RK.me=[...e];roll();keepRank()}else if(e&&e.wk&&RK.me[0]===id&&!(net&&net.bet)&&cheat(RK.me,RK.wk,e))undo2(e)}catch(e){}await push();return upload()}
/* ---------- データの保存 ---------- 1つのアカウントに、データは1つ。サーバーの save/番号/合言葉 に置き、どの端末もそれを使う（読み書きできるのは合言葉を知る端末だけ）
   own 持ち物、tk チケット、n 名前、d そのほか、v 保存した回数。Firebase の画面で own や tk を書きかえると、次に開いたとき本人の端末にも反映される
   SY＝最後にサーバーとそろえた時の中身。それと比べて「この端末で変わった分」だけをサーバーのデータに足すので、2台で使っても片方が消えない */
const SY={id:'',v:0,n:'',b:null};try{const v=JSON.parse(localStorage[BAGK+'sync']||'{}');if(v.b&&/^[a-z0-9]{12}$/.test(v.id))Object.assign(SY,{id:v.id,v:+v.v||0,n:clean(v.n),b:cleanBag(v.b)})}catch(e){}
const setSy=(id,v,n,b)=>{Object.assign(SY,{id,v,n,b:cleanBag(b)});try{localStorage[BAGK+'sync']=JSON.stringify(SY)}catch(e){}},base=()=>SY.id===RK.me[0]&&SY.b?SY:null,saved=()=>!!CLOUD&&!bag.dev&&!!base()&&SY.v>0;
const canon=b=>{const f=o=>o&&typeof o==='object'&&!Array.isArray(o)?Object.fromEntries(Object.keys(o).sort().map(k=>[k,f(o[k])])):o;return JSON.stringify(f({...b,rev:0,day:b.day.s.concat(b.day.o).some(Boolean)?b.day:0}))},dirty=()=>{const s=base();return!s||s.n!==myName||canon(s.b)!==canon(bag)};
const fromSave=o=>{if(!o||typeof o!=='object')return null;let d={};try{d=JSON.parse(o.d)||{}}catch(e){}if(d&&d.ah!==undefined)d.ac=acRx(d.ac,d.ah);if(Array.isArray(d.ps))for(const p of d.ps)if(p&&p.h!==undefined)p.a=acRx(p.a,p.h);return{v:+o.v||0,n:clean(o.n),old:d.lt===undefined,osl:d.sl===undefined,ops:d.ps===undefined,b:cleanBag({...d,dev:0,tk:Math.floor(Number(o.tk))||0,own:String(o.own??'').split(/[\s,]+/)})}};
const toSave=v=>{const{own,tk,dev,...d}=bag;Object.assign(d,{ac:acTx(d.ac),ah:acHi(d.ac),ps:d.ps.map(p=>p?{...p,a:acTx(p.a),h:acHi(p.a)}:p)}); /* 飾りの番号は、前の版の端末が読んでもこわれない形に分ける（acTx） */return{v,n:myName,own:own.join(),tk,d:JSON.stringify(d),t:{'.sv':'timestamp'}}};
const dayOf=(o,D)=>o.day.d===D?o.day:{s:[0,0,0,0],o:[0,0,0,0],cs:0,co:0};
/* b 前にそろえた時、l この端末、s サーバー */
function mix(b,l,s){
 const num=(x,y,z)=>Math.max(0,(z||0)+(y||0)-(x||0)),D=Math.max(l.day.d,s.day.d),[B,L,S]=[b,l,s].map(o=>dayOf(o,D)),each=f=>Object.fromEntries(Object.keys({...l[f],...s[f]}).map(k=>[k,num(b[f][k],l[f][k],s[f][k])])),r={...s,got:{}},I=o=>i=>o.own.includes(i);
 for(const k of Object.keys({...l.got,...s.got}))if(s.got[k]?l.got[k]||!b.got[k]:!b.got[k])r.got[k]=1;
 r.own=ITEMS.map(i=>i.id).filter(i=>I(s)(i)?I(l)(i)||!I(b)(i):I(l)(i)&&!I(b)(i));for(const i of b.own)if(I(l)(i)&&!I(s)(i))r.got['x:'+i]=1;
 const twice=l.lg===s.lg&&s.lg!==b.lg||Object.keys(l.got).some(k=>s.got[k]&&!b.got[k]&&!/^(x|mend|fix|e2):/.test(k))||['cs','co'].some(k=>L[k]&&S[k]&&!B[k]); /* 同じ報酬を両方で受け取っていたら、二重に足さない */
 r.song=l.song===b.song?s.song:l.song;r.lb=l.lb===b.lb?s.lb:l.lb;r.ps=!s.ps||JSON.stringify(l.ps)!==JSON.stringify(b.ps)?l.ps:s.ps; /* プリセットは、この端末で変えていればこの端末のもの */
 /* 前の版の端末が保存すると、新しい欄（限定券・週間レート）が抜ける。そのときは、この端末の値を使う */
 r.lt=s.lt<0?l.lt:num(b.lt,l.lt,s.lt);if(s.lt>=0)for(const m of EM)if(m.tk&&l.got['e2:r'+m.id]&&s.got['e2:r'+m.id]&&!b.got['e2:r'+m.id])r.lt=Math.max(0,r.lt-m.tk); /* 2台で同じごほうびを受け取った分 */r.sl=s.sl<0?l.sl:num(b.sl,l.sl,s.sl);if(s.sl>=0&&l.got['e2:r10']&&s.got['e2:r10']&&!b.got['e2:r10'])r.sl=Math.max(0,r.sl-1);r.rw=rwMix(l.rw,s.rw);
 r.tk=twice?Math.max(l.tk,s.tk):num(b.tk,l.tk,s.tk);r.fr=num(b.fr,l.fr,s.fr);r.ef=num(b.ef,l.ef,s.ef);if(r.ef>2){r.ef-=3;r.lt++}r.ac=l.ac===b.ac?s.ac:l.ac;r.peak=l.peak===b.peak?s.peak:s.peak===b.peak?l.peak:Math.max(l.peak,s.peak);r.cn=each('cn');r.cw={s:{},o:{}};for(const k of['s','o'])for(const C of CH)r.cw[k][C.id]=num(b.cw[k][C.id],l.cw[k][C.id],s.cw[k][C.id]);
 r.lg=Math.max(l.lg,s.lg);r.mw=s.mw|l.mw&~b.mw;r.day={d:D,s:[0,1,2,3].map(i=>num(B.s[i],L.s[i],S.s[i])),o:[0,1,2,3].map(i=>num(B.o[i],L.o[i],S.o[i])),cs:L.cs|S.cs,co:L.co|S.co};r.rev=Math.max(l.rev,s.rev)+1;return cleanBag(r)}
/* 初めてそろえるとき（前の版の2台が別々に進んでいた、古いコードを入れたなど）：新しいほうを土台にし、持ち物は両方を合わせる */
function join(l,s,id){if(MEND[idTag(id)])return cleanBag(s);const[h,o]=l.rev>s.rev?[l,s]:[s,l],r={...h,got:{...o.got,...h.got}},mx=f=>Object.fromEntries(Object.keys({...h[f],...o[f]}).map(k=>[k,Math.max(h[f][k]||0,o[f][k]||0)]));
 r.own=ITEMS.map(i=>i.id).filter(i=>h.own.includes(i)||o.own.includes(i)&&!r.got['x:'+i]);r.ps=h.ps&&h.ps.length?h.ps:o.ps||[];r.cn=mx('cn');r.cw={s:{},o:{}};for(const k of['s','o'])for(const C of CH)r.cw[k][C.id]=Math.max(h.cw[k][C.id]||0,o.cw[k][C.id]||0);r.lg=Math.max(h.lg,o.lg);r.peak=Math.max(h.peak,o.peak);r.mw=h.mw|o.mw;r.lt=Math.max(h.lt,o.lt);r.sl=Math.max(h.sl,o.sl);r.rw=rwMix(h.rw,o.rw);if(o.day.d>h.day.d)r.day=o.day;r.rev=Math.max(h.rev,o.rev)+1;return cleanBag(r)}
/* サーバーのデータ s を取りこむ */
function adopt(id,s){
 const p=base(),was=canon(bag),gone=p?p.b.own.filter(i=>bag.own.includes(i)&&!s.b.own.includes(i)):[];if(s.old){s.b.lt=p?-1:0}if(s.osl)s.b.sl=p?-1:0;if(s.ops)s.b.ps=null;bag=p?mix(p.b,bag,s.b):join(bag,s.b,id);if(s.old)s.b.lt=0;if(s.osl)s.b.sl=0;if(s.ops)s.b.ps=[];const nm=p&&myName!==p.n?myName:s.n||myName;setSy(id,s.v,s.n,s.b);
 if(nm!==myName){myName=nm;try{localStorage.eggname=nm}catch(e){}mineRec();keepRank();label('ename',myName||'付けていません');push()}
 try{localStorage[BAGK]=JSON.stringify(bag)}catch(e){}if(canon(bag)===was)return;if(!hasCh(G.pick[0])){G.pick[0]=0;save()}if(G.pick[1]!==null&&!hasCh(G.pick[1]))G.pick[1]=null;badges();if(G.scr==='gacha'&&GA.on!==1){if(!hasCh(GA.preview))GA.preview=0;gacha()}if(G.scr==='quest')qDraw();music();if(G.scr==='mis')missions();if(G.scr==='gift')giftbox();
 if(gone.length)toast(`運営が持ち物を変更しました。なくなったもの：${gone.map(i=>ITEMS.find(I=>I.id===i).name).join('、')}`,12000)}
/* 規則がまだ save を許していないなどで断られたら、10分は自動で送らない（開き直す・引き継ぎ画面を開くと、また試す） */
let syncing=null,svNo=0;function upload(){if(!CLOUD||bag.dev)return Promise.resolve(false);return syncing=syncing||sync1().catch(()=>false).finally(()=>{syncing=null})}
async function sync1(){
 purge();fix();if(!base()&&!bag.lt&&!bag.tk&&!bag.own.length&&!bag.cn.pull&&!games(RK.me))return false;
 for(let n=0;n<4;n++){
  const id=RK.me[0],key=CK.key,at=`save/${id}/${key}`,g=await cloud(`/${at}.json`);if(RK.me[0]!==id||CK.key!==key)continue;if(!g.ok&&g.status!==401)return false;
  const s=g.ok?fromSave(g.v):null;if(s){const p=base();if((net||G.scr==='fight')&&(!p||canon(p.b)!==canon(s.b))){later(9000);return false}adopt(id,s);if(!dirty())return true}
  const v=s?s.v+1:1,snap=JSON.parse(JSON.stringify(bag)),nm=myName,go=reg=>cloud('/.json',{method:'PATCH',body:JSON.stringify({...(reg?{['key/'+id]:key}:{}),[at]:toSave(v)})});
  let q=await go(!CK.reg);if(!q.ok&&q.status===401){const w=await go(CK.reg);if(w.ok){q=w;CK.reg=true;keepKey()}}
  if(q.ok){if(RK.me[0]!==id||CK.key!==key)continue;CK.reg=true;keepKey();setSy(id,v,nm,snap);if(!dirty())return true}else if(!s){if(n){svNo=Date.now();return false}await nap(900)}}
 return false}
let seenT=Date.now();document.addEventListener('visibilitychange',()=>{if(bag.dev)return;if(document.hidden){if(dirty())upload()}else if(!net&&Date.now()-seenT>2e4){seenT=Date.now();syncMe()}});
let board=null,boardT=0;
async function load(){if(!CLOUD)return;const t=++boardT;if(!board)$('kmsg').textContent='読みこんでいます…';
 try{await push();const q=await cloud('/rank.json?orderBy=%22r%22&limitToLast=1000');if(!q.ok)throw 0;if(t!==boardT)return;board=Object.entries(q.v||{}).map(([id,o])=>toRec(id,o)).filter(e=>e&&games(e)&&e[0]!=='testtesttest'&&idTag(e[0])!==UNI.from&&!odd(e));$('kmsg').textContent=''}
 catch(e){if(t!==boardT)return;$('kmsg').textContent=board?'新しい順位を読みこめませんでした。':'つながらないので、この端末にある記録だけを表示しています。'}
 if(G.scr==='rank')ranking()}
every(60,()=>{if(G.scr==='rank')load()});
let ktab='w';
function ranking(){
 roll();const W=weekNo(),wk=ktab==='w',m=RK.me;mineRec();m.wk=RK.wk;const wg=e=>e.wk&&e.wk[0]===W?e.wk[1]+e.wk[2]+e.wk[3]:0;
 for(const e of RK.all.values())if(!e.wk&&weekNo(e[7])===W&&W===WEEK1)e.wk=[W,e[4],e[5],e[6]];
 const val=e=>wk?e[3]:e[4],tie=e=>wk?e.wk[1]-e.wk[2]:e[4]/Math.max(1,games(e)),mine=idTag(m[0])===UNI.from?0:wk?wg(m):games(m);
 const l=[...(mine?[m]:[]),...[...(board||RK.all).values()].filter(e=>e[0]!==m[0]&&(wk?wg(e):games(e)))].sort((a,b)=>val(b)-val(a)||tie(b)-tie(a)||(a[0]<b[0]?-1:1)),at=e=>1+l.filter(x=>val(x)>val(e)).length,box=$('kme'),el=(t,x)=>{const e=document.createElement(t);e.textContent=x;return e},wl=(w,x,d)=>`${w}勝 ${x}敗${d?` ${d}分`:''}`;
 for(const[id,k]of[['kw','w'],['ka','a']])$(id).setAttribute('aria-selected',ktab===k);
 const big=el('b',val(m));if(!wk)big.append(el('small','勝'));
 box.replaceChildren(el('span',myName||'あなた'),big,el('span',mine?`${at(m)}位（${l.length}人中）　${wk?'今週 '+wl(...RK.wk.slice(1)):`${wl(m[4],m[5],m[6])}　勝率${Math.round(m[4]/games(m)*100)}%`}`:wk?'今週はまだオンライン対戦をしていません':'まだオンライン対戦をしていません'));
 const show=l.slice(0,200);if(mine&&!show.includes(m))show.push(m);
 $('klist').replaceChildren(...show.map(e=>{const li=document.createElement('li'),g=new Image();g.src=faceURL[e[2]];g.alt=CH[e[2]].name;if(e===m)li.className='me';const fr=e===m?frMark(''):e.fr;if(fr)g.className=fr==='N'?'fr fn':'fr';li.append(el('i',at(e)),g,el('b',e[1]||(e===m?'あなた':'名前なし')),el('span',wk?wl(e.wk[1],e.wk[2],0):`${e[5]}敗　勝率${Math.round(e[4]/games(e)*100)}%`),el('u',wk?e[3]:e[4]+'勝'));return li}));
 const left=Math.ceil((((W+1)*7-3)*864e5-4*36e5-Date.now())/36e5);
 $('khow').textContent=wk?`今週のレートの順位です。毎週月曜の朝5時に、全員1000からやり直しになります（あと${left>=48?Math.floor(left/24)+'日':left+'時間'}）。オンライン対戦で勝つと上がり、負けると下がります。強い相手に勝つほど大きく上がります。レートが100上がるごとにチケット1枚、500ごとは3枚が、ミッションで週に1回ずつもらえます。`:'これまでのオンライン対戦の勝利数の順位です。リセットされません。同じ勝利数なら、勝率の高い人が上に並びます。';
 $('khow').textContent+='途中で「タイトルへ」を押すと負けになります。回線が切れても45秒以内なら続きから戻れます。戻らなければ、切れたほうが負けになります。同じ相手に1日7回以上勝つと上がり幅が半分になり、13回目からは記録されません。操作していない相手や、短すぎる試合の勝ちも記録されません。';
 if(!l.length&&board&&!$('kmsg').textContent)$('kmsg').textContent=wk?'今週はまだだれも載っていません。オンライン対戦で一番乗りしよう！':'まだだれも載っていません。';else if(l.length&&/載っていません/.test($('kmsg').textContent))$('kmsg').textContent='';
}
$('kw').onclick=()=>{ktab='w';sfx.cur();$('kmsg').textContent='';ranking()};$('ka').onclick=()=>{ktab='a';sfx.cur();$('kmsg').textContent='';ranking()};
setTimeout(()=>{let q;try{q=sessionStorage.eggnet}catch(e){}if(!q)overdue();syncMe().finally(()=>{if(!bag.dev&&RK.me[3]>bag.peak){bag.peak=RK.me[3];keepBag()}})},1500);
$('m9').onclick=()=>{audio();sfx.ok();ranking();show('rank');load()};$('kback').onclick=()=>{sfx.cur();title()};
/* ---------- データ引き継ぎ ---------- コード＝TAMAGO1.<中身>.<打ちまちがい検査> */
{const sum=t=>{let h=7;for(const c of t)h=(h*31+c.charCodeAt(0))>>>0;return h.toString(36)};
 const pack=()=>{const b=btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify([mineRec(),vol,+bgmOn,+sound,G.pick[0],fxv,1,CK.key,+CK.reg,bag,RK.wk])))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=/g,'');return`TAMAGO${bag.dev?2:1}.${b}.${sum(b)}`};
 const unpack=t=>{const m=/TAMAGO[12]\.([\w-]+)\.([0-9a-z]+)/.exec(String(t).normalize('NFKC').replace(/\s/g,''));if(!m||sum(m[1])!==m[2])return null;
  try{const v=JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(m[1].replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0)))),me=okRec(v[0]);const L=n=>Number.isInteger(n)&&!v[6]?rescale(n):n;return me&&{me,vol:L(v[1]),bgm:!!v[2],snd:!!v[3],ch:v[4],fx:L(v[5]),key:/^[a-z0-9]{24}$/.test(v[7])?v[7]:'',reg:!!v[8],bag:v[9]?cleanBag(v[9]):null,wk:okWk(v[10])}}catch(e){return null}};
 /* 短いコード：TAMAGO3.番号.合言葉。中身はサーバーにあるので、ずっと同じ */
 const short=t=>{const m=/TAMAGO3\.([a-z0-9]{12})\.([a-z0-9]{24})(?![a-z0-9])/.exec(String(t).normalize('NFKC').replace(/\s/g,''));return m&&{id:m[1],key:m[2]}},code=()=>saved()?`TAMAGO3.${RK.me[0]}.${CK.key}`:pack();
 let got3=null;async function fetch3(q){const[a,r]=await Promise.all([cloud(`/save/${q.id}/${q.key}.json`),cloud(`/rank/${q.id}.json`)]),s=a.ok&&fromSave(a.v);if(a.status===401||a.ok&&!s)return'';if(!s||!r.ok)throw 0;const e=toRec(q.id,r.v),me=e?e.slice(0,8):[q.id,s.n,0,START,0,0,0,0];me[1]=s.n;return{me,wk:e?e.wk:null,ch:me[2],bgm:bgmOn,snd:sound,key:q.key,reg:true,bag:s.b,sv:s}}
 const OLDK=BAGK+'old',tell=t=>{$('vmsg').textContent=t},el=$('vin');let sure='',undo=false;$('vold').onclick=()=>{let q='';try{q=localStorage[OLDK]||''}catch(e){}if(!unpack(q)){sfx.cur();return tell('元のデータが見つかりませんでした。')}const now=bag.dev?'':pack();el.value=q;undo=true;$('vgo').onclick();try{if(now)localStorage[OLDK]=now;else if(!bag.dev)localStorage.removeItem(OLDK)}catch(e){}open();tell(`元のデータに戻しました！ ${what(RK.me)}${now?'　さっきまでのデータも取ってあるので、もう一度押すと入れかわります。':''}`)};
 const what=e=>`${e[1]||'名前なし'}（レート ${e[3]}、${e[4]}勝 ${e[5]}敗）`;
 const open=()=>{sure='';el.value='';label('vgo','引き継ぐ');$('vout').value=code();$('vkind').textContent=bag.dev?'':saved()?'':'いまは、この端末のデータがまだサーバーに保存されていないので、長いコード（コピーした時点のデータ）が出ています。';{let q='';try{q=localStorage[OLDK]||''}catch(e){}$('vold').hidden=!unpack(q);label('vold',bag.dev?'テスト用をやめて、元のデータにもどす':'引き継ぐ前のデータにもどす')}tell(`この端末のデータ：${what(mineRec())}`)};
 $('m10').onclick=()=>{sfx.ok();open();show('move');if(dirty()||!saved())upload().then(ok=>{if(ok&&G.scr==='move'&&!el.value)open()})};$('vback').onclick=()=>{sfx.cur();el.blur();show('set')};
 $('vcopy').onclick=async()=>{sfx.ok();const o=$('vout');let ok=false;try{await navigator.clipboard.writeText(o.value);ok=true}catch(e){o.focus();o.setSelectionRange(0,o.value.length);try{ok=document.execCommand('copy')}catch(x){}}
  tell(ok?'コピーしました。LINEの自分だけのトークやメモで、新しい端末に送ってください。':'コピーできませんでした。コードを長押しして、すべて選んでコピーしてください。')};
 $('vpaste').onclick=async()=>{sfx.cur();try{el.value=await navigator.clipboard.readText();el.oninput();tell(unpack(el.value)||short(el.value)?'貼り付けました。「引き継ぐ」を押してください。':'コピーした文字は引き継ぎコードではないようです。')}catch(e){el.focus();tell('コードの欄を長押しして「ペースト」を選んでください。')}};
 el.oninput=()=>{sure='';got3=null;label('vgo','引き継ぐ')};
 let wait3=false;$('vgo').onclick=()=>{const q=short(el.value);if(!q||undo)return go(unpack(el.value));if(wait3)return;const t=el.value;
  if(q.id===RK.me[0]&&q.key===CK.key&&!bag.dev){sfx.ok();tell('この端末は、もうこのアカウントです。最新のデータにそろえています…');return syncMe().then(()=>{if(G.scr==='move'){open();tell(`最新のデータです：${what(mineRec())}`)}})}
  if(got3&&got3.t===t)return go(got3.v);wait3=true;tell('データを読みこんでいます…');
  fetch3(q).then(v=>{if(G.scr!=='move'||el.value!==t)return;if(!v){sfx.cur();return tell('このコードのデータが見つかりませんでした。はじめから終わりまで全部コピーしてあるか確かめてください。')}got3={t,v};go(v)}).catch(()=>{if(G.scr==='move')tell('データを読みこめませんでした。電波の良いところで、もう一度押してください。')}).finally(()=>{wait3=false})};
 /* 合言葉の入っていないコード（運営が出す復元用など）は、先に番号を取れるか確かめる */
 const lock=v=>{if(wait3)return;wait3=true;const t=el.value,key=rid(24);tell('確認しています…');cloud('/.json',{method:'PATCH',body:JSON.stringify({['key/'+v.me[0]]:key})}).then(q=>{if(q.ok){v.key=key;v.reg=true;if(G.scr==='move'&&el.value===t)go(v)}else tell('この番号は、まだ別の端末が使っています。コードを出した人に伝えてください。')}).catch(()=>tell('つながりませんでした。電波の良いところで、もう一度押してください。')).finally(()=>{wait3=false})};
 const go=v=>{const back=undo;undo=false;if(!v){sfx.cur();return tell(el.value.trim()?'コードが正しくありません。はじめから終わりまで全部コピーしてください。':'先にコードを貼ってください。')}
  const same=v.me[0]===RK.me[0];
  const dev=v.bag&&v.bag.dev;if(dev&&!bag.dev)try{localStorage[OLDK]=pack()}catch(e){return tell('元のデータを保存できないので、中止しました。')}
  const keepOld=!back&&!dev&&!bag.dev&&!same&&(games(RK.me)||bag.own.length||bag.lt||bag.tk)?pack():'';
  if(!dev&&!back&&!same&&(games(RK.me)||bag.own.length||bag.lt||bag.tk)&&sure!==el.value){sfx.cur();sure=el.value;label('vgo','上書きする');return tell(`この端末の成績 ${what(mineRec())} は、${what(v.me)} に入れかわります。チケットやガチャの持ち物も入れかわります。今のデータはこの端末に取っておくので、あとから下のボタンで戻せます。よければ「上書きする」を押してください。`)}
  if(!v.key&&!same&&!dev&&!back&&CLOUD)return lock(v);
  if(keepOld)try{localStorage[OLDK]=keepOld}catch(e){}
  const old=same&&games(RK.me)>games(v.me);if(!old){RK.me=v.me;RK.wk=v.wk;roll()}RK.all.delete(RK.me[0]);if(v.key){CK.key=v.key;CK.reg=v.reg;CK.sent=''}else if(!same){CK.key=rid(24);CK.reg=false;CK.sent=''}keepKey();setTimeout(syncMe);myName=v.me[1];try{localStorage.eggname=myName}catch(e){}keepRank();
  if(v.sv)setSy(v.me[0],v.sv.v,v.sv.n,v.sv.b);if(v.bag&&(dev||back||!same||v.bag.rev>=bag.rev)){bag=v.sv?cleanBag(v.bag):v.bag;keepBag()}G.pick[0]=hasCh(okCh(v.ch))?okCh(v.ch):0;save();if(Number.isInteger(v.vol)){vol=clamp(v.vol,0,10);volume(0);try{localStorage.eggvol4=vol}catch(e){}}if(Number.isInteger(v.fx)){fxv=clamp(v.fx,0,10);fxVolume(0);try{localStorage.eggfxv2=fxv}catch(e){}}if(v.bgm!==bgmOn)$('m5').onclick();if(v.snd!==sound)$('snd').onclick();label('ename',myName||'付けていません');
  sfx.ok();el.blur();open();tell(old?`この端末のほうが新しい成績だったので、成績はそのままにしました：${what(RK.me)}`:dev?'テスト用データに切りかえました。元のデータは取ってあるので、下のボタンで戻せます。':`${back?'元のデータに戻しました！':'引き継ぎました！'} ${what(RK.me)}`)}}
/* 名前の入力。スマホはゲーム内の文字盤で横画面のまま打てる。漢字だけは端末のキーボードを使うので、その間は端末の向きに戻す */
const KEYS=[['かな','あかさたなはまやらわ゛いきしちにひみ　り　゜うくすつぬふむゆるを小えけせてねへめ　れ　×おこそとのほもよろんー'],
 ['カナ','アカサタナハマヤラワ゛イキシチニヒミ　リ　゜ウクスツヌフムユルヲ小エケセテネヘメ　レ　×オコソトノホモヨロンー'],
 ['ABC','ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!?-☆♪★×']];
const FN={'゛':'濁点','゜':'半濁点','小':'小文字','×':'けす'},BIG='あいうえおつやゆよわアイウエオツヤユヨワ',SML='ぁぃぅぇぉっゃゅょゎァィゥェォッャュョヮ';
{const q=$('myname');let tab=0;G.kb=false;
 const set=v=>{q.value=[...v].slice(0,8).join('')},done=()=>{G.kb=false;q.inputMode='none';q.blur();show('set');label('ename',myName||'付けていません')};
 const paint=()=>{const use=coarse&&!G.kb;$('ntab').hidden=!coarse;$('npad').hidden=!use;q.inputMode=use?'none':'text';
  $('ntab').innerHTML=[...KEYS.map(k=>k[0]),'漢字'].map((n,i)=>`<button type="button" class="btn" data-i="${i}" aria-pressed="${G.kb?i===3:i===tab}"><span>${n}</span></button>`).join('');
  $('npad').innerHTML=[...KEYS[tab][1]].map(c=>c==='　'?'<i></i>':`<button type="button"${FN[c]?' class="fn"':''} data-c="${c==='×'?'del':c}">${FN[c]||c}</button>`).join('')};
 /* 直前の1文字に濁点・半濁点・小文字を付け外しする */
 const mark=(v,m)=>{const a=[...v],c=a.pop();if(!c)return v;if(m==='小'){const i=BIG.indexOf(c),k=SML.indexOf(c);return a.join('')+(i>=0?SML[i]:k>=0?BIG[k]:c)}
  const z=m==='゛'?'\u3099':'\u309a',base=c.normalize('NFD')[0],n=(base+z).normalize('NFC');return a.join('')+(c===n?base:[...n].length===1?n:c)};
 $('ntab').onclick=e=>{const b=e.target.closest('[data-i]');if(!b)return;sfx.cur();const i=+b.dataset.i;if(i===3){G.kb=true;paint();layout();size();q.focus()}else{tab=i;G.kb=false;q.blur();paint();layout();size()}};
 $('npad').onclick=e=>{const c=e.target.closest('[data-c]')?.dataset.c;if(!c)return;sfx.cur();set(c==='del'?[...q.value].slice(0,-1).join(''):'゛゜小'.includes(c)?mark(q.value,c):q.value+c)};
 $('ename').onclick=()=>{sfx.ok();G.kb=false;q.value=myName;paint();show('name');if(!coarse)q.focus()};
 $('nok').onclick=()=>{myName=clean(q.value);try{localStorage.eggname=myName}catch(e){}push();later(500);sfx.ok();done()};$('nback').onclick=()=>{sfx.cur();done()};
 q.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing)$('nok').onclick()};
 $('m7').onclick=()=>{audio();sfx.ok();done()};$('eback').onclick=()=>title();$('etop').onclick=()=>{audio();sfx.cur();mmKeep=false;title();$('title').classList.add('wait');$('toast').hidden=true;$('tap').focus({preventScroll:true})}}

/* キャラ選択。turn 0 が1P、1 が相手（CPU か 2P）。pick が null なら「おまかせ」 */
function select(mode,mm=false){if(mmOn&&!mm)stopMM();G.warm=false;G.mode=mode;G.mm=mm;G.turn=0;G.ph='sel';G.round=1;G.paused=false;sync2();for(const k in BGM)if(k!=='title')fadeOut(BGM[k],true);show('select')}
function sync2(){
 const p=G.pick,solo=!!tour||G.mode==='net';G.show=[p[0],solo?null:G.turn?p[1]:null];
 setup(p[0],p[1]??nextCh(p[0]));G.f.forEach(f=>f.win=0);
 $('sttl').textContent=G.turn?G.mode==='cpu'?'相手を選ぶ':'2P キャラ選択':solo?'キャラ選択':'1P キャラ選択';
 {const w=$('swarn'),ng=p[1]!==null;w.hidden=!(G.mode==='cpu'&&G.turn);w.className=ng?'no':'';w.textContent=ng?'⚠ この相手ではミッションは進みません（「おまかせ」なら進みます）':'相手は「おまかせ」：ミッションが進みます'}
 selPs();$('swat').hidden=!(solo&&G.mm&&!net&&room&&room.scan);$('lv').hidden=!(G.mode==='cpu'&&G.turn);if(G.lv>2&&!hard())G.lv=2;for(const i of[0,1,2,3])$('l'+i).setAttribute('aria-checked',i===G.lv);$('l3').disabled=!hard();
 const rnd1=G.mode==='cpu'&&G.turn,n=Math.ceil((CH.length+1)/6)*6,bar=(t,v)=>`<div class="st">${t}<u style="--v:${v*100|0}%"></u></div>`;
 $('info').innerHTML=[0,1].map(i=>{const id=i&&solo?undefined:i&&!G.turn?undefined:p[i],C=CH[id],now=i===G.turn?' now':'',tag=i?G.mode==='cpu'?'CPU':'2P':'1P';
  if(!C)return`<div class="card${now}"><b><i>${solo?'相手':tag}</i>${id===null?'おまかせ':'？'}</b>${id===null?'<p>だれが来るかはお楽しみ</p>':`<p>${solo?tour?SF(tour.i)+'「'+STG[tour.i].n+'」':'部屋で決まります':'次に選びます'}</p>`}</div>`;
  return`<div class="card${now}"><b><i>${solo?'':tag}</i>${C.name}</b>${bar('パワー',(C.p.dmg+C.k.dmg)/18)}${bar('スピード',C.speed/3.8)}${bar('リーチ',C.p.reach/90)}<p><em>技</em>${C.s.name}<br><em>必殺</em>${C.x.name}</p></div>`}).join('');
 $('grid').innerHTML=Array.from({length:n},(_,i)=>{const C=CH[i],q=!C&&i===CH.length&&rnd1,a=C&&p[0]===i,b=G.turn&&!solo&&(C?p[1]===i:q&&p[1]===null),lk=C&&!hasCh(i);if(lk||!C&&!q)return "";
  return`<button type="button" ${(C||q)&&!lk?`data-i="${q?-1:i}"`:'disabled'} class="${a?'p0 ':''}${b?'p1 ':''}${lk?'lk':''}" aria-label="${C?C.name:q?'おまかせ':'追加予定'}">${C?`<img alt="" src="${faceURL[i]}">`:q?'おまかせ':'<span class="q">？</span>'}${a?'<s>1P</s>':''}${b?`<s class="b">${G.mode==='cpu'?'CPU':'2P'}</s>`:''}</button>`}).join('');if(G.scr==='select')gridFit()
}
const faceURL=lazyArr(CH.length,i=>faces[i].toDataURL());
/* 体の絵（画像）が届いたら、その人の顔だけ作り直す */
CH.forEach((C,i)=>{if(C.pic&&!C.pic.naturalWidth)C.pic.onload=()=>{faces.redo(i);faceURL.redo(i)}});
/* 手があいているときに1人ずつ用意しておく（キャラ選択を開いたときに待たせないため） */
setTimeout(()=>{let i=0;const idle=window.requestIdleCallback||(f=>setTimeout(f,90)),go=()=>{if(i>=CH.length)return;if(G.scr==='fight'||G.scr==='spin'){setTimeout(go,3000);return}faceURL[i++];idle(go)};go()},1500);
$('grid').onclick=e=>{const b=e.target.closest('[data-i]');if(!b)return;const i=+b.dataset.i;audio();sfx.cur();G.pick[G.turn]=i<0?null:i;pickAt=performance.now();save();sync2();music()};
$('sok').onclick=()=>{audio();sfx.ok();if(tour){save();fight();return}if(T2)return t2Pick();if(G.mode==='net'){if(net)net.r.presence({ch:G.pick[0],ac:acTx(bag.ac),ah:acHi(bag.ac)}).catch(()=>{});lobby();return}if(!G.turn){G.turn=1;if(G.pick[1]!==null&&!hasCh(G.pick[1]))G.pick[1]=0;if(G.mode==='duo'&&(G.pick[1]===null||!hasCh(G.pick[1])))G.pick[1]=0;sync2();return}mapPick()};
$('sback').onclick=()=>{sfx.cur();if(tour)return quest('s');if(T2)return t2Pick();if(G.turn){G.turn=0;sync2()}else if(net)lobby();else title()};
for(const i of[0,1,2,3])$('l'+i).onclick=()=>{G.lv=i;sfx.cur();save();sync2()};

