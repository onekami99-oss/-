/* ---------- KO演出 ----------
   KOを取った側の着せ替えで、KOの場面の見た目と音を変える。試合の計算・時間・勝ち負けには関わらない（KOの場面は、付けていてもいなくても G.t が 0〜125）。
   増やすときは KOFX に1つ足すだけ（ガチャの品、着せ替えの欄、試し見、通信は、この表から自動でつながる）：
   { id, ac 飾りの番号（AC2*64 から、ほかと重ならないもの。1つの品に1つの位）, name, q レア度, p ガチャの確率（np と ny を書くと正月の間だけ）,
     icon()   品の絵。原点が中心、だいたい ±24
     back(k)  景色のすぐ手前、キャラのうしろに描く。画面の座標（左上が 0,0）。暗くする・大きな物・光はここ
     front(k,x,y)  いちばん手前に描く。x,y は「K.O.」の字の中心。書かなければ、いつもの「K.O.」が出る。倒れた相手と勝った側にかぶる物は描かない
     snd:{コマ:k=>…}  その時刻に鳴らす音（tone・noise・duck）。下げた曲は、終わると元にもどる }
   k：t KOからのコマ数（60で1秒）、big 試合を決めたKO（豪華版）、w 勝った側、l 倒れた側、W・H 画面の大きさ、gy 地面の高さ、lo「動きを減らす」の設定（揺れと光を弱くする） */
const KOFX=[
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
 for(const p of G.fx){p.t++;p.x+=p.vx;p.y+=p.vy;p.vy+=p.g;if(p.y>0&&p.g){p.y=0;p.vy*=-.3;p.vx*=.6}}G.fx=G.fx.filter(p=>p.t<p.life);for(const w of G.words)w.t++;G.words=G.words.filter(w=>w.t<36);G.shake*=.86;
 if(G.stop>0){G.stop--;return}const[a,b]=G.f;G.t++;S.n++;
 if(G.ph==='fight'){b.hp=1;b.stun=0;a.hp=100;if(S.n===30)a.buf={p:18};if(S.n>70)hurt(a,b,{dmg:9,stun:20,kb:6},b.x,b.y-80)}
 update(a,b);update(b,a);shots();if(G.ph==='ko'){if(G.t===52)a.cheer=true;if(G.t>125)end=1}koTick(S.kt)});if(end)koStop()}
/* 対戦と同じ描き方で、見本の画面に描く */
function koView(w,h){const S=KV.S,g=S.g,z=Math.min(h/330,w/400),o=[LC.on,G.sl,G.sr,G.safe,G.paused,G.warm];g.VW=w/z;g.VH=h/z;const[a,b]=g.f;g.cam=(a.x+b.x)/2-g.VW/2;c.save();c.scale(z,z);LC.on=0;G.sl=G.sr=G.safe=0;G.paused=G.warm=false;try{inDoll(S,scene)}finally{[LC.on,G.sl,G.sr,G.safe,G.paused,G.warm]=o;c.restore()}}
