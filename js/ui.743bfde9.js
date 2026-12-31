/* ---------- 画面の切り替え ---------- */
const probe=document.createElement('i');probe.style.cssText='position:absolute;visibility:hidden;padding:var(--t) var(--r) var(--b) var(--l)';document.body.append(probe);
/* ローカル対戦の選択〜対戦〜結果だけ端末の向きのまま。ほかはスマホなら常に横画面。
   文字を入れる画面（引き継ぎコード、名前の「漢字」）も端末の向きのまま。回して見せると、端末のキーボードや「ペースト」が横倒しになって使いにくいため */
const L={rot:false,port:true};
function layout(){
 if(document.activeElement?.id==='myname'&&G.scr==='name'&&G.kb)return;
 const w=innerWidth,h=innerHeight,local=G.scr==='name'&&G.kb||G.scr==='move'||G.mode==='duo'&&['select','map','fight','over'].includes(G.scr);L.rot=coarse&&h>w&&!local;
 const vw=L.rot?h:w,vh=L.rot?w:h,e=document.documentElement;L.port=vh>=vw;
 for(const[k,v]of[['rot',L.rot],['port',L.port],['land',!L.port],['short',!L.port&&vh<=560]])e.classList.toggle(k,v);{const q=getComputedStyle(probe);e.classList.toggle('low',!L.port&&vh-(parseFloat(q.paddingTop)||0)-(parseFloat(q.paddingBottom)||0)<=356)}e.classList.toggle('tiny',vw<620);
 e.style.setProperty('--vw',vw/100+'px');e.style.setProperty('--vh',vh/100+'px');
}
addEventListener('resize',()=>{drop();layout();size();if(coarse&&/solo/.test(document.body.className))padSet()});
const camOK=x=>clamp(x,-G.edge,Math.max(-G.edge,W-G.VW+G.edge));
const FINE=[1,.75,.55];let fine=0,qual=0;try{const v=+localStorage.eggqual;if(v===1||v===2)qual=v}catch(e){}
function size(){G.lb=null;const r={width:cv.clientWidth,height:cv.clientHeight};if(!r.width||!r.height)return;const d=Math.min(devicePixelRatio||1,2)*(qual===2?1:qual?FINE[2]:Math.min(FINE[fine],eco?.75:1));cv.width=r.width*d;cv.height=r.height*d;G.split=G.scr==='fight'&&G.mode==='duo'&&coarse&&L.port;const h=G.split?r.height/2:r.height;
 G.VW=Math.min(W,Math.max(G.scr!=='fight'?460:coarse&&!L.port&&G.mode!=='duo'?700:440,(G.split?270:G.scr==='fight'?360:320)*r.width/h,watching()&&G.scr==='fight'?1000:G.mode==='t2'&&G.scr==='fight'&&!L.port?880:0));G.bw=G.VW;ZC.w=0;G.VH=G.VW*h/r.width;const f=G.scr==='fight',q=getComputedStyle(probe),u=G.VW/r.width;
 G.edge=f&&coarse&&!L.port&&G.mode!=='duo'&&!watching()?G.VW*.24:0;G.cam=camOK(G.cam);G.safe=parseFloat(q.paddingTop||0)*u;const own=f&&coarse&&G.mode==='duo'&&!L.port;G.sl=own?0:parseFloat(q.paddingLeft||0)*u;G.sr=own?0:parseFloat(q.paddingRight||0)*u}
const ro=new ResizeObserver(()=>{size();if(G.scr==='select')gridFit()});ro.observe(cv);
/* 試合が終わったあとの画面 */
const OVERS=new Set(['over','card','hist']),seeing=()=>G.scr==='card'||G.scr==='hist'&&histB==='over'; /* 結果カードなどを見ている間は、相手が出ても画面を変えず、もどったときに知らせる */
const SCR=['tuend','card','hist','omi','keyc','team','quest','promo','title','select','room','over','how','set','name','rank','move','map','news','gacha','mis','gift','pads','spin','live'];
/* misOn：待機画面の上にミッションを重ねて見ている（通信や相手さがしは続く。試合や投票が始まると自動で閉じる） */
let misOn=false;
/* オンラインで相手が決まったら、もどるボタンを隠す（相手との接続が切れている間だけ出す） */
const locked=()=>!!(G.mm&&net&&net.op&&!net.lost),backs=()=>{const v=locked()?'hidden':'';$('rout').style.visibility=$('aback').style.visibility=v};
function show(v){if(G.scr!==v&&!$('toast').hidden&&$('toast').textContent.length<60&&performance.now()-(toast.at||0)>500)$('toast').hidden=true;G.scr=v;backs();if(v!=='room')misOn=false;const pd=!watching()&&coarse;for(const s of SCR)$(s).hidden=s!==v&&!(misOn&&s==='mis');const f=v==='fight',ed=v==='pads',duo=f&&G.mode==='duo';document.body.className=(f||ed)&&pd?duo?'duo':ed?'solo edit':'solo':'';$('pad0').hidden=!((f||ed)&&pd);$('pad1').hidden=!(f&&coarse&&duo);$('pause').hidden=!f;$('fsk').hidden=true;$('wz').hidden=!(f&&watching());layout();size();if((f||ed)&&pd&&!duo)padSet();if(f)drop();if(v==='select')gridFit();music();setTimeout(toastPut)}
const label=(id,t)=>{$(id).firstElementChild.textContent=t};
function save(){try{localStorage.eggfight=JSON.stringify({me:G.pick[0],op:G.pick[1],lv:G.lv})}catch(e){}}
function title(){invStop();tour=null;E.say=null;talkShow();G.warm=false;backT++;forget();if(!mmKeep)stopMM();net&&quit();t2Quit();G.ph='title';G.paused=false;G.round=1;setup(G.pick[0],G.pick[1]!==null&&hasCh(G.pick[1])?G.pick[1]:nextCh(G.pick[0]));show('title');badges();loginBonus()}

/* ---------- BGM ----------
   title は待機（タイトル・ルーム待ち）。キャラの曲は名簿の bgm に書くと、そのキャラを選んだ選択画面と対戦で流れる。 */
let tour=null,bag;
const BGM={jack:{src:'bgm/jack.mp3',gain:.635,credit:'TheFatRat - Jackpot'},march:{src:'bgm/march.mp3',gain:2.38,credit:'軍艦マーチ（歌詞なし）'},epi:{src:'bgm/epi.mp3',gain:1.45,credit:'エピローグのBGM: requiem for a fallen hero（raudoyuuku744）'},title:{src:'bgm/title.mp3',gain:.864**2,credit:'Song: Razihel - Love U / Music provided by NoCopyrightSounds (ncs.io)'}};
for(const C of CH)BGM['c:'+C.id]={...(C.bgm||{})};
/* 音量は0〜10。初期値はどちらも5。5でキャラ曲は1.53の10、タイトルは1.53の8（0.864の2乗）。6以上は緩やかに上げる */
let vol=level('eggvol4','eggvol3');
const loud=()=>.088*(vol<=5?(vol/5)**2:1+.12*(vol-5));
let bgmOn=true,touched=false,bg=null;try{bgmOn=localStorage.eggbgm2!=='off'}catch(e){} /* 最初はオン。オフにした人だけ覚えておく */
const place=()=>{const k=place0();return eco&&k.startsWith('c:')&&!BGM[k].ok?bag?.song||'title':k};
const place0=()=>tour?E.fin?E.fin.st>0&&!E.fin.end?'epi':'':'c:suzuki':G.scr==='select'||G.scr==='map'?'c:'+CH[G.pick[0]].id:G.scr==='fight'||OVERS.has(G.scr)&&G.ph==='end'?'c:'+CH[G.f[G.mode==='net'||G.mode==='t2'?mine():0].ch].id:(bag?.song||'title');
/* 曲を読む。data: で埋め込んだ曲は fetch を使わず直接ほどく（Safari対策） */
async function getSong(u){if(u.startsWith('data:')){const b=atob(u.slice(u.indexOf(',')+1)),a=new Uint8Array(b.length);for(let i=0;i<b.length;i++)a[i]=b.charCodeAt(i);return a}
 const q=await fetch(u);if(!q.ok)throw 0;return q.arrayBuffer()}
/* 鳴らし方は2通り。el：<audio>（別ファイルのmp3用）、buf：効果音と同じ WebAudio（埋め込んだ曲と、el が使えない環境用） */
const on4=t=>t.buf?!!t.s:!!t.a&&!t.a.paused;
function halt(t){if(t.out){clearTimeout(t.out.z);t.out=null}if(!t.a)return;if(t.buf){if(t.s){t.s.stop();t.s=null;t.pos=(t.pos+ac.currentTime-t.t0)%t.buf.duration}}else if(!t.a.paused)t.a.pause()} /* 止めた位置を残し、戻ったら続きから流す */
/* 別の曲が流れたら、前の曲は頭に戻す（全曲共通）。キャラの曲は、流れる場面から離れただけでも頭に戻す。アプリを切りかえて戻ったときは続きから */
function rewind(t){halt(t);t.pos=0;if(t.a&&!t.buf&&t.a.currentTime)t.a.currentTime=0}
/* 曲の移り変わり：前の曲を小さくしながら、次の曲をだんだん大きくする。t.g がその曲だけの音量、t.out は小さくしている途中（reset なら止めたあと頭に戻す） */
const FIN=1,FOUT=.7;
function ramp(t,v,n){const g=t.g.gain,x=g.value,a=ac.currentTime;g.cancelScheduledValues(a);g.setValueAtTime(x,a);g.linearRampToValueAtTime(v*(t.gain??1),a+n)}
function fadeOut(t,reset){
 if(t.out){t.out.reset=t.out.reset||reset;return}if(!on4(t)||!t.g||!ac||ac.state!=='running')return reset?rewind(t):halt(t);
 const o=t.out={reset};ramp(t,0,FOUT);o.z=setTimeout(()=>{if(t.out!==o)return;o.reset?rewind(t):halt(t);music()},FOUT*1000+40)}
/* 曲のファイルは大きいので、キャラを次々に選んでいる間は読まず、少し止まってから読む */
let pickAt=-9e9,pickZ=0;
function music(){
 const want=bgmOn&&ac&&BGM[place()],cut=document.hidden||!bgmOn,stop=(t,r)=>cut?r?rewind(t):halt(t):fadeOut(t,r);if(want&&!want.a&&!want.bad&&want.src){const w=G.scr==='select'?pickAt+900-performance.now():0;clearTimeout(pickZ);if(w>0)pickZ=setTimeout(music,w+20);else{prepare(place());if(touched)want.a.load()}} /* はじめて使うときに読みこむ */
 const wait=!cut&&want&&want.src&&!want.ok&&!want.bad; /* 次の曲の読みこみ中は、前の曲を流したまま待つ */
 for(const k in BGM){const t=BGM[k];if(t===want&&!cut||wait&&on4(t)&&!t.out)continue;stop(t,k!=='title'&&k!==place())}
 if(!want||cut||!want.ok||!touched&&ac.state!=='running'||on4(want)&&!want.out)return;
 if(want.out){if(want.out.reset)return;clearTimeout(want.out.z);want.out=null;ramp(want,1,FIN);return}
 for(const k in BGM)if(BGM[k]!==want)stop(BGM[k],true);
 if(!bg){bg=ac.createGain();bg.gain.value=loud();bg.connect(ac.destination)}
 if(!want.g){want.g=ac.createGain();want.g.connect(bg)}want.g.gain.cancelScheduledValues(0);want.g.gain.setValueAtTime(0,ac.currentTime);
 if(want.buf){const s=want.s=ac.createBufferSource();s.buffer=want.buf;s.loop=want!==BGM.epi;s.connect(want.g);want.t0=ac.currentTime;s.start(0,want.pos);ramp(want,1,FIN);return}
 if(!want.n){want.n=ac.createMediaElementSource(want.a);want.n.connect(want.g)}
 const a=want.a;a.play().then(()=>{if(want.a===a&&!want.out&&on4(want))ramp(want,1,FIN)}).catch(()=>{});
}
async function decode(t){const a=t.a;try{if(!ac)audio();const b=await getSong(t.src),v=b.buffer||b,d=await new Promise((ok,no)=>ac.decodeAudioData(v,ok,no)?.catch(no));if(t.a!==a)return;t.buf=d;t.pos=0;t.ok=true;t.bad=false}catch(e){if(t.a!==a)return;t.ok=false;t.bad=true}bgmLabel();music()}
/* 曲を用意する */
function prepare(k){
 const t=BGM[k];halt(t);t.n?.disconnect();if(t.a?.src)URL.revokeObjectURL(t.a.src);t.a=t.n=t.buf=t.s=null;t.ok=t.bad=false;
 if(!t.src)return;const a=t.a=new Audio();a.loop=k!=='epi';a.preload='auto';
 const use=(b,type)=>{if(t.a!==a)return;a.onerror=()=>{if(t.a===a&&!t.buf){t.ok=false;decode(t)}};a.src=URL.createObjectURL(new Blob([b],{type:type||'audio/mpeg'}));t.ok=true;music()};
 if(t.src.startsWith('data:'))setTimeout(()=>decode(t));
 else getSong(t.src).then(use).catch(()=>{if(t.a===a){t.bad=true;bgmLabel();music()}});
}
function bgmLabel(){label('m5',!bgmOn?'オフ':BGM.title.bad?'曲が読めません':BGM.title.src.startsWith('data:')&&!BGM.title.ok?'準備中':'オン');$('m5').setAttribute('aria-pressed',bgmOn)}
const QN=['自動','軽い','きれい'];$('mq').onclick=()=>{qual=(qual+1)%3;audio();sfx.cur();try{localStorage.eggqual=qual}catch(e){}label('mq',QN[qual]);size()};label('mq',QN[qual]);
{const f=()=>{label('mfp',fpsMax?'60まで':'最大');label('mfv',fpsShow?'オン':'オフ');$('fps').hidden=!fpsShow};$('mfp').onclick=()=>{fpsMax=fpsMax?0:1;hiOff=false;hiN=0;audio();sfx.cur();try{localStorage.eggfps=fpsMax?'60':'max'}catch(e){}f()};$('mfv').onclick=()=>{fpsShow=!fpsShow;audio();sfx.cur();try{localStorage.eggfpsv=fpsShow?'on':'off'}catch(e){}f()};setTimeout(f)}
{const f=()=>{label('meco',eco?'オン':'オフ');$('meco').setAttribute('aria-pressed',eco)};$('meco').onclick=()=>{eco=!eco;audio();sfx.cur();try{localStorage.eggeco=eco?'on':'off'}catch(e){}f();size();music();toast(eco?'省エネ：試合を毎秒30回の描画にし、キャラの曲は読みこみません':'省エネを切りました',3400)};setTimeout(f)}
$('m5').onclick=()=>{bgmOn=!bgmOn;audio();sfx.cur();bgmLabel();music();try{localStorage.eggbgm2=bgmOn?'on':'off'}catch(e){}};bgmLabel();
function bars(k,v){$(k+'b').innerHTML=Array.from({length:10},(_,i)=>`<i style="height:${40+i*6}%"${i<v?' class="on"':''}></i>`).join('');$(k+'b').setAttribute('aria-label',`音量 ${v}`);$(k+'d').disabled=!v;$(k+'u').disabled=v>9}
function fxVolume(d){fxv=clamp(fxv+d,0,10);if(fx)fx.gain.value=fxl();bars('f',fxv);if(d){audio();if(d>0&&!sound)$('snd').onclick();sfx.hit();try{localStorage.eggfxv2=fxv}catch(e){}}}
$('fd').onclick=()=>fxVolume(-1);$('fu').onclick=()=>fxVolume(1);fxVolume(0);
function volume(d){vol=clamp(vol+d,0,10);if(bg)bg.gain.value=loud();bars('v',vol);
 if(d){audio();sfx.cur();if(d>0&&!bgmOn)$('m5').onclick();try{localStorage.eggvol4=vol}catch(e){}}}
$('vd').onclick=()=>volume(-1);$('vu').onclick=()=>volume(1);volume(0);
/* ブラウザーは最初に触るまで音を出せないので、「タップしてスタート」で鳴らし始める。許可済みの環境なら開いた時点で鳴る。
   曲の読み込みがまだのときは、load() で再生の許可だけ先に取っておく */
function wake(){audio();if(!touched){touched=true;for(const k in BGM)if(BGM[k].a&&!BGM[k].ok&&!BGM[k].src?.startsWith('data:'))BGM[k].a.load()}music()}
for(const x of['pointerup','keydown','click'])addEventListener(x,wake);audio();music();
$('tap').firstElementChild.textContent=coarse?'タップしてスタート':'クリックしてスタート';
$('tap').onclick=()=>{$('title').classList.remove('wait');wake();sfx.ok();$('m1').focus({preventScroll:true});if(INV.code)return invGo();resume();let sk='';try{sk=sessionStorage.eggseek||'';sessionStorage.removeItem('eggseek')}catch(e){}if(sk&&G.scr==='title'&&!bag.dev){if(sk==='l'&&room&&room.mm){G.mm=true;seek()}else select('net',true);return}const P=PROMOS[0];let seen='';try{seen=localStorage.eggpromo||''}catch(e){}if(P&&(!P.event||activeEvent())&&G.scr==='title'&&seen!==P.v)filmStart(seen!==PROMOS[1]?.v&&PROMOS[1]&&!P.t?{...P,items:[...P.items,...PROMOS[1].items]}:P);else if(G.scr==='title')tuWant()?tuStart():loginBonus()};
document.addEventListener('visibilitychange',music);
$('bcr').textContent=Object.values(BGM).map(d=>d.credit).filter(Boolean).join('\n');
music();
/* 前にあった「自分で曲を選ぶ」機能の保存分は、もう使わないので片づける */
try{indexedDB.deleteDatabase('tamagoken-bgm');indexedDB.deleteDatabase('tamagoken');localStorage.removeItem('eggvol');localStorage.removeItem('eggvol2');localStorage.removeItem('eggbgm')}catch(e){}

let myName='';const clean=v=>[...String(v??'').normalize('NFKC').replace(/[\p{C}\p{M}\p{Zl}\p{Zp}]/gu,'').trim()].slice(0,8).join('');
try{myName=clean(localStorage.eggname)}catch(e){}
const pname=i=>watching()?net.who[i][1]:net?i===mine()?myName:net.opName:i?'':myName,pshow=i=>pname(i)||CH[G.f[i].ch].name;
/* ---------- 持ち物（ガチャ・ミッション・プレゼント） ----------
   すべてこの端末の中（localStorage の eggbag）にある。rev は保存のたびに増え、引き継ぎで新しいほうを選ぶのに使う
   tk チケット、fr ユカイナカケラ、ef 限定カケラ、own 当たったもの、ac 付けているアクセサリー、got 受け取り済み、cn 通算、cw キャラ別の勝ち数（s ひとりで「つよい」以上、o オンライン）、day 今日の進み具合
   lg 最後にログインボーナスを配った日、mw 勝ったことのあるマップ（2進数）。cn.pf 完封の回数、cn.lg ログインした日数 */
const BAGK='eggbag',DAY0=4,MAP0=3; /* 最初から使えるキャラとマップの数 */
const ITEMS=[ /* レア度の低い順。p は%で、合計100 */
 {id:'plush',q:'N',p:5,ac:1,name:'アザラシのぬいぐるみ',use:'手に持つアクセサリー'},
 {id:'coffee',q:'N',p:5,ac:8,name:'ハンバーガー屋のコーヒー',use:'手に持つアクセサリー'},
 {id:'ball',q:'N',p:5.5,ac:64,name:'黒玉',use:'そばに浮かぶアクセサリー'},
 {id:'yatsu',q:'R',p:8,ch:8,name:'八つ橋',use:'新キャラ'},
 {id:'cap',q:'R',p:5,ac:2,name:'Dの青い帽子',use:'頭にかぶるアクセサリー'},
 {id:'m3',q:'R',p:6.5,map:3,name:'マップ「牢獄」',use:'マップ選びに追加'},
 {id:'kuro',q:'R',p:6,ch:4,name:'黒マスク',use:'新キャラ'},
 {id:'aura',q:'R',p:4.5,ac:4,name:'紫のオーラ',use:'体にまとうアクセサリー'},
 {id:'m4',q:'SR',p:4.5,map:4,name:'マップ「学校」',use:'窓の破片が飛んでくる'},
 {id:'wing',q:'SR',p:4.5,ac:16,name:'漆黒の翼',use:'背中に付けるアクセサリー'},
 {id:'ojou',q:'SR',p:4,ch:9,name:'お嬢',use:'新キャラ'},
 {id:'taka',q:'SR',p:3.5,ch:5,name:'鷹斬り',use:'新キャラ'},
 {id:'bike',q:'SR',p:3,ac:32,name:'バイク',use:'乗って戦うアクセサリー'},
 {id:'m5',q:'SSR',p:2.5,map:5,name:'マップ「廃工場」',use:'さびた鉄パイプが飛んでくる'},
 {id:'yaju',q:'SSR',p:1.5,ch:6,name:'野獣',use:'新キャラ'},
 {id:'m6',q:'SSR',p:1,map:6,name:'マップ「マラカイボ湖」',use:'雷がよく落ちる'},
 {id:'naru',q:'SSR',p:1,ch:7,name:'ナルマイ',use:'新キャラ'}];
ITEMS.push({id:'sei',ch:10,q:'SR',p:4,name:'セイ卵',use:'雪華手裏剣と氷結の刻'},
 ...[['jack','Jackpot'],['march','軍艦マーチ']].map(([id,name])=>({id,name,song:true,q:'R',p:3,use:'ロビーBGM'})));
for(const [id,ac,name,q,p,event] of [
 ['white',128,'白玉','SR',3],['halo',256,'天使の輪','R',3],['board',512,'スケボー','SR',2],['neon',1024,'虹色スニーカー','R',2]
])ITEMS.push({id,ac,name,q,p,event,use:slot(ac)[0]+'・見た目のみ'});
ITEMS.push({id:'tochigi',q:'SSR',p:1.5,ch:chOf('tochigi'),name:'栃木',use:'気温調節と異常気象警報'},{id:'haruchi',q:'SSR',p:1.5,ch:chOf('haruchi'),name:'ハルチ',use:'一文字突きと暴走蒸気機関車'},{id:'jaru',q:'SSR',p:1.5,ch:JARU,name:'ジャルマル',use:'ぶっこぬきと人間もちつき'},{id:'mend',q:'SSR',p:1.5,ch:MENDER,name:'メンダー',use:'ちょっと待てやと事務所、行こか'},{id:'joro',q:'SR',p:3,ch:JORO,name:'ジョーロ',use:'凶器はどれだと闇にまぎれる'}); /* 1/1から。終わりの日はない */
/* イベントガチャ。抽選も表示も、この表だけを使う */
ITEMS.push( {id:'mac',q:'SSR',p:1,event:1,name:'マクド',ch:chOf('mac'),use:'二階直し・帰還ルート'},
 {id:'yokan',q:'SSR',p:1,event:1,name:'ヨーカン',ch:chOf('yokan'),use:'滑走爆弾・影分身'},
 {id:'one',q:'SSR',p:1,event:1,name:'おねかみ',ch:chOf('one'),use:'切り抜き・未公開カット'},
 {id:'peak',q:'SSR',p:1,event:1,name:'スネーキーピーク',ch:chOf('peak'),use:'誘導チョーク・爆撃機'},
 {id:'hanabi',q:'SSR',p:1,event:1,name:'花火',ch:chOf('hanabi'),use:'乱れ咲き・花火飛行'},
 {id:'m7',q:'SR',p:6,event:1,name:'断線ホーム',map:7,use:'対戦マップ'},
 {id:'m8',q:'SR',p:6,event:1,name:'新建国・城門',map:8,use:'対戦マップ'},
 {id:'m9',q:'SR',p:6,event:1,name:'夕映えの水路',map:9,use:'対戦マップ'},
 {id:'m10',q:'SR',p:6,event:1,name:'湖上の花火',map:10,use:'対戦マップ'},
 {id:'clip',q:'SR',p:5,event:1,name:'公式のカチンコ',ac:2048,use:slot(2048)[0]+'・見た目のみ'},
 {id:'plane',q:'SR',p:5,event:1,name:'湖上の模型',ac:4096,use:slot(4096)[0]+'・見た目のみ'},
 {id:'table',q:'SR',p:5,event:1,name:'小さな魔法机',ac:65536,use:slot(65536)[0]+'・見た目のみ'},
 {id:'taco',q:'SR',p:5,event:1,name:'ダイヤのタコス',ac:131072,use:slot(131072)[0]+'・見た目のみ'},
 {id:'helm',q:'R',p:5,event:1,name:'牢抜けの兜',ac:8192,use:slot(8192)[0]+'・見た目のみ'},
 {id:'sign',q:'R',p:5,event:1,name:'ふたりの看板',ac:16384,use:slot(16384)[0]+'・見た目のみ'},
 {id:'bell',q:'R',p:5,event:1,name:'緊急呼び鈴',ac:262144,use:slot(262144)[0]+'・見た目のみ'},
 {id:'lamp',q:'N',p:5.6,event:1,name:'壁の明かり',ac:32768,use:slot(32768)[0]+'・見た目のみ'},
 {id:'charge',q:'N',p:5.6,event:1,name:'滑る赤い箱',ac:524288,use:slot(524288)[0]+'・見た目のみ'},
 {id:'emerald',q:'SR',p:4,event:1,name:'お小遣い64',ac:1048576,use:slot(1048576)[0]+'・見た目のみ'},
 {id:'book',q:'SR',p:4,event:1,name:'アモ憲法',ac:2097152,use:slot(2097152)[0]+'・見た目のみ'},
 {id:'flower',q:'R',p:4.1,event:1,name:'お花の箱',ac:4194304,use:slot(4194304)[0]+'・見た目のみ'},
 {id:'repair',q:'R',p:4.1,event:1,name:'二階の梁',ac:8388608,use:slot(8388608)[0]+'・見た目のみ'},
 {id:'mic',q:'N',p:4.3,event:1,name:'音の入ったマイク',ac:16777216,use:slot(16777216)[0]+'・見た目のみ'},
 {id:'ticket',q:'N',p:4.3,event:1,name:'撤去保留の半券',ac:33554432,use:slot(33554432)[0]+'・見た目のみ'});
/* ガチャには出ないもの：鈴木で仲間にするキャラと、イベントのミッションのごほうび */
for(const id of['mingo','pq','nekosuki','eiha','rodo','gojo','yamig','yamis'])ITEMS.push({id,q:/rodo|gojo|yami/.test(id)?'SSR':'SR',p:0,reward:1,ch:chOf(id),name:CH[chOf(id)].name,use:'イベントで仲間になる'});
ITEMS.push({id:'sfan',ac:1<<26,name:'星の扇',q:'SR',p:0,reward:1,use:'手・見た目のみ'},{id:'ccap',ac:1<<27,name:'制帽のチャーム',q:'SR',p:0,reward:1,use:'頭・見た目のみ'},{id:'eki',ac:EKI,name:'駅長鈴木',q:'SSR',p:0,reward:1,use:'鈴木だけの衣装'},{id:'kinf',ac:KINF,name:'金の改札フレーム',q:'SSR',p:0,reward:1,use:'顔アイコンに金のフレームが付く'},{id:'m11',map:11,name:'静かな城門',q:'SR',p:0,reward:1,use:'対戦マップ'});
/* 2027年の正月：日本時間 1/1の0時から 1/3 いっぱい。その間だけ、排出一覧と抽選に出す（np はその間の確率、p は前とあとの確率）。催しの期限は、どれも NY27.end */
const NY27={start:Date.UTC(2026,11,31,15),end:Date.UTC(2027,0,3,15)},nyOn=()=>Date.now()>=NY27.start,omiOn=()=>nyOn()&&Date.now()<NY27.end;
ITEMS.push({id:'ny27f',ac:NYF,name:'2027年フレーム',q:'SSR',p:0,reward:1,use:'顔アイコンに紅白のフレームが付く'},
 ...[['hakama',HAKA,'紋付きはかま','SSR',1.5],['shishi',SHISHI,'獅子舞','SR',2],['hitsuji',HITSUJI,'もこもこ羊','SR',2],['hago',HAGO,'羽子板','R',3],['mochi',KAGAMI,'鏡もち','N',3.5]].map(([id,ac,name,q,np])=>({id,ac,name,q,p:0,np,ny:1,use:slot(ac)[0]+'・見た目のみ'})));
/* 正月の品の分は、同じレア度の中から少しずつ減らす（SSR・SR・R・N の合計は変わらない） */
Object.entries({plush:4,coffee:4,ball:4,yatsu:7,m3:5.5,kuro:5.5,cap:4.5,m4:3.5,wing:3.5,bike:2.5,white:2.5,ojou:3.5,taka:3,m5:1,yaju:1,m6:.5}).forEach(([id,np])=>{ITEMS.find(I=>I.id===id).np=np});
function nyOpen(){const on=omiOn();if(!!nyOpen.on===on)return false;nyOpen.on=on;for(const I of ITEMS)if(I.np){I.p0??=I.p;I.p=on?I.np:I.p0}return true}
const EVENT={start:Date.UTC(2026,11,28,11),end:Date.UTC(2027,0,3,15),t:'12/28 20:00 〜 1/3 23:59'}; /* 日本時間 12/28 20:00 から 1/3 の終わりまで */
const GIFTS=[{id:'kk1230',t:'カケラの不具合のお詫び',d:'イベントガチャのカケラの不具合で、ご迷惑をおかけしました。受け取りは1月3日まで。',n:2,lt:1,end:EVENT.end},{id:'rm1230b',to:'1momen1bjt6',t:'運営からのプレゼント',d:'受け取りは1月3日まで。',n:3,lt:1,end:EVENT.end},{id:'rm1230',to:'1momen1bjt6',t:'運営からのプレゼント',d:'受け取りは1月3日まで。',n:5,end:EVENT.end},{id:'rm1229',to:'1momen1bjt6',t:'運営からのプレゼント',d:'受け取りは1月3日まで。',n:5,lt:1,end:EVENT.end},{id:'ks1229',to:'1ceaae66qta',t:'運営からのプレゼント',d:'受け取りは1月3日まで。',n:2,lt:1,end:EVENT.end},{id:'ev2',t:'イベント記念',d:'「いつか、俺が直す。」開催記念！ 受け取りは1月3日まで。',n:1,lt:1,start:EVENT.start,end:EVENT.end},{id:'char2',t:'新キャラ登場記念',d:'「八つ橋」「お嬢」登場！ 受け取りは12月31日まで。',n:2,end:Date.UTC(2026,11,31,15)},{id:'hello',t:'ガチャ開始記念',d:'みんなに1枚プレゼント！',n:1}]; /* 配るときはここに足す（id は使い回さない。end は受け取り期限） */
/* KO演出（ko.js の表）を品にする */
ITEMS.push(...KOFX.map(K=>({id:K.id,ac:K.ac,name:K.name,q:K.q,p:K.p||0,...(K.np?{np:K.np,ny:K.ny}:{}),use:'KO演出・見た目のみ'})));
const LIMITED={id:'ny27',end:NY27.end}; /* 日本時間 1/3 いっぱい */
const STEP=100,prize=m=>m%500?1:3;
/* レート報酬は週ごと。rw＝{w 週, p 今週の最高, g 今週もう受け取った段階}。月曜の朝5時に1000から始まる */
const rwMix=(a,b)=>a.w!==b.w?a.w>b.w?a:b:{w:a.w,p:Math.max(a.p,b.p),g:[...new Set([...a.g,...b.g])]};
function rwNow(){const w=weekNo();if(bag.rw.w!==w){const first=!bag.rw.w;bag.rw={w,p:START,g:first?Array.from({length:30},(_,i)=>START+STEP*(i+1)).filter(m=>bag.got['r'+m]):[]}}return bag.rw} /* 入れかわった週だけ、前のしくみで受け取り済みの段階は出さない（二重に渡さないため） */
function peaks2(){const l=[],q=rwNow();for(let m=START+STEP;m<=4000&&l.length<5;m+=STEP)if(!q.g.includes(m))l.push(m);return l}
function peaks0(){const l=[];let next=0;for(let m=START+STEP;m<=4000;m+=STEP){if(bag.got['r'+m])continue;if(m<=bag.peak||next++<3||m%500===0&&!l.some(x=>x>bag.peak&&x%500===0))l.push(m);if(next>=3&&l.some(x=>x>bag.peak&&x%500===0))break}return l}
const newDay=()=>Math.floor((Date.now()+4*36e5)/864e5); /* 日本時間の朝5時に切りかわる */
function cleanBag(o){const b=cleanBag0(o);if(!b.dev&&!b.got['e2:p8']){const g=b.got;if(g['e2:sex']){if(g['e2:m10']&&!g['e2:r10'])b.own=ITEMS.map(i=>i.id).filter(i=>i==='kinf'||b.own.includes(i));g['e2:m10']=g['e2:r10']=1}g['e2:p8']=1}if(!b.dev&&!b.got['e2:p9']){if(b.got['e2:r10']&&!b.own.includes('kinf'))b.own=ITEMS.map(i=>i.id).filter(i=>i==='kinf'||b.own.includes(i));b.got['e2:p9']=1}if(!b.dev&&b.own.includes('yamig')&&!b.got['e2:ng4'])b.own=b.own.filter(i=>i!=='yamig');return b}
function cleanBag0(v){const n=(x,m=1e6)=>Number.isInteger(x)&&x>=0?Math.min(x,m):0,o=v&&typeof v==='object'?v:{},a4=x=>[0,1,2,3].map(i=>n(Array.isArray(x)?x[i]:0,999)),y=o.day||{},g={},w=o.cw||{},cw=x=>{const q={};for(const C of CH){const v=n(x&&x[C.id],9999);if(v)q[C.id]=v}return q};for(const k in o.got||{})if(!/^evt[0-4a]$/.test(k)&&/^[a-z0-9:]{1,12}$/.test(k)&&(Object.keys(g).length<420||/^e2:(rs|p\d)$/.test(k)))g[k]=1;const RS=!o.dev&&!g['e2:rs'],EVI=i=>i.event||i.reward;if(RS){for(const k in g)if(/^(e2|evt)/.test(k)||k==='g:ev2'||k.startsWith('x:')&&ITEMS.some(i=>EVI(i)&&k==='x:'+i.id))delete g[k];g['e2:rs']=1}if(!o.dev&&!g['e2:p1']){for(const k in g)if(/^e2:[sh]([1-8]|ex)$/.test(k)||/^e2:m\d+$/.test(k)&&!g['e2:r'+k.slice(4)])delete g[k];g['e2:p1']=1}const RC=!o.dev&&!g['e2:p2'];if(RC)g['e2:p2']=1;const RP=!o.dev&&!g['e2:p3'];if(RP){for(const k in g)if(/^e2:([shqb]([1-8]|ex)|[mrc]\d+)$/.test(k)||k==='g:ev2'||k.startsWith('x:')&&ITEMS.some(i=>EVI(i)&&k==='x:'+i.id))delete g[k];g['e2:p3']=1}let RT=0,RB=[];if(!o.dev&&!g['e2:p4']){if(['5','6','7','8','ex'].some(k=>g['e2:s'+k])){for(const k of['5','6','7','8','ex'])for(const t of'shqb')delete g['e2:'+t+k];const T={6:1,16:2,17:3,18:3,13:2};for(const m of[4,5,6,8,10,16,17,18,...(['1','2','3','4'].every(k=>g['e2:b'+k])?[]:[13])]){if(g['e2:r'+m])RT+=T[m]||0;delete g['e2:m'+m];delete g['e2:r'+m]}RB=['sfan','eki','kinf','nekosuki','eiha']}g['e2:p4']=1}if(!o.dev&&!g['e2:p5']){const K=Object.keys(o.got||{}),z=K.indexOf('e2:p4'),old=k=>z<0||K.indexOf(k)<z,ok=[];for(const k in g)if(/^e2:[qb][1-8]$/.test(k)){if(old(k))delete g[k];else if(k[3]==='q')ok.push(k[4])}if(g['e2:m13']&&old('e2:m13')){if(g['e2:r13'])RT+=2;delete g['e2:m13'];delete g['e2:r13']}RB=[...RB,...ok.includes('1')?[]:['mingo'],...ok.includes('2')?[]:['pq'],...ok.includes('6')?[]:['nekosuki'],...ok.length>3?[]:['eiha']];g['e2:p5']=1}if(!o.dev&&!g['e2:p6']){RB=[...RB,'gojo','rodo'];g['e2:p6']=1}if(!o.dev&&!g['e2:p7']){for(const k of['sex','hex','nx','m10','m18'])delete g['e2:'+k];if(g['e2:r18'])RT+=3;delete g['e2:r10'];delete g['e2:r18'];RB=[...RB,'kinf','gojo'];g['e2:p7']=1}for(const C of CH)if(g['cs:'+C.id]||g['co:'+C.id])g['cc:'+C.id]=1; /* 前の形で受け取った分 */
 const dev=+!!o.dev,own=ITEMS.filter(i=>dev||Array.isArray(o.own)&&o.own.includes(i.id)&&!(RS&&EVI(i))&&!((RP||RC&&i.ch!==undefined)&&EVI(i))&&!RB.includes(i.id)).map(i=>i.id),mask=new Set(own),q=o.cn||{};
 return{dev,rev:n(o.rev),tk:n(o.tk,9999),fr:n(o.fr,4),ef:n(o.ef,2),own,sl:n(o.sl,99),lt:RS?0:Math.max(0,n(o.lt,9999)-RT),rw:(w=>({w:n(w.w),p:n(w.p,4000),g:Array.isArray(w.g)?[...new Set(w.g.filter(m=>Number.isInteger(m)&&m>1000&&m<=4000&&m%100===0))].slice(0,30):[]}))(o.rw&&typeof o.rw==='object'?o.rw:{}),ps:(Array.isArray(o.ps)?o.ps:[]).slice(0,6).map(p=>p&&CH.some(C=>C.id===p.c)?{c:p.c,a:acCut(p.a),s:['jack','march'].includes(p.s)?p.s:'',...(Number.isInteger(p.b)&&p.b>=0&&p.b<MAPS.length?{b:p.b}:{})}:0),lb:Number.isInteger(o.lb)&&o.lb>0&&o.lb<MAPS.length?o.lb:0,song:own.includes(o.song)&&['jack','march'].includes(o.song)?o.song:'',ac:ITEMS.reduce((v,i)=>i.ac&&mask.has(i.id)&&acHas(acCut(o.ac),i.ac)?onAc(v,i.ac):v,0),got:g,peak:n(o.peak,4000),cn:{s1:n(q.s1),s2:n(q.s2),s3:n(q.s3),ny:n(q.ny),pull:n(q.pull),pf:n(q.pf),lg:n(q.lg),ek:RP?0:n(q.ek)},lg:n(o.lg),mw:n(o.mw,4095),cw:{s:cw(w.s),o:cw(w.o)},day:{d:n(y.d),s:a4(y.s),o:a4(y.o),cs:+!!y.cs,co:+!!y.co}}}
/* はじめて開いた人だけに印を付ける（tutorial.js） */
try{if(!localStorage.eggtut&&!localStorage[BAGK]&&!localStorage.eggpromo&&!localStorage.eggfight)localStorage.eggtut='0'}catch(e){}
try{bag=cleanBag(JSON.parse(localStorage[BAGK]||'{}'))}catch(e){try{if(!localStorage[BAGK+'err'])localStorage[BAGK+'err']=localStorage[BAGK]||''}catch(_){}console.error('bag',e);bag=cleanBag({})}
const keepBag=()=>{bag.rev++;try{localStorage[BAGK]=JSON.stringify(bag)}catch(e){}badges();later()};
/* 変わったら少し待ってサーバーにも保存する（中身は save のところ） */
let syT=0;function later(ms=4000){clearTimeout(syT);syT=setTimeout(()=>{if(Date.now()-svNo>6e5)upload()},ms)}
/* 画面まわりの定期処理は、この1本の時計にまとめる。s 秒ごとに f。画面を閉じている間は休み、戻ったらすぐ動かす。bg は通信の見張りなので休まない */
const TK=[];let tkN=0;const every=(s,f,bg)=>TK.push([s,f,bg]);
setInterval(()=>{const off=document.hidden;tkN++;for(const[s,f,bg]of TK)if(tkN%s===0&&(bg||!off))f()},1000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)for(const[s,f,bg]of TK)if(!bg&&s<120)f()});
const hasCh=i=>i<DAY0||!!CH[i]&&bag.own.includes(CH[i].id),hasMap=i=>i<MAP0||bag.own.includes('m'+i),hard=()=>!!bag.dev||bag.cn.s2>=10; /* bag.dev は調整用データ：全部解放のかわりに、オンライン対戦とランキングへの登録ができない */
const myMaps=()=>MAPS.reduce((m,_,i)=>hasMap(i)?m|1<<i:m,0);
/* 画面に出すマップ。ネット対戦では2人のどちらかが持っていれば出るが、投票できるのは自分が持っているものだけ */
/* 相手が決まっていない画面で仮に立たせるキャラ（持っている中で次の番号） */
const nextCh=i=>{for(let k=1;k<=CH.length;k++)if(hasCh((i+k)%CH.length))return(i+k)%CH.length;return 0};
const anyCh=()=>{const l=[...CH.keys()].filter(hasCh);return l[dice(l.length)]};
const pool=()=>[...MAPS.keys()].filter(i=>hasMap(i)||net&&net.op&&(net.opMp>>i&1)),opHas=i=>i<MAP0||!!(net.opMp>>i&1),anyMap=()=>{const l=pool().filter(i=>hasMap(i)&&(!net||!net.op||opHas(i)));return l[dice(l.length)]};
function today(){const d=newDay();if(bag.day.d!==d)bag.day={d,s:[0,0,0,0],o:[0,0,0,0],cs:0,co:0};return bag.day}
const dayMap=()=>newDay()%MAP0,dayCh=()=>newDay()%DAY0,NEED=[[5,3,1,1],[1,3,1,1]];
/* キャラ別：ひとりで5勝とオンラインで3勝の両方で1枚 */
const CHN={s:5,o:3},chParts=()=>['s','o'],byCh=()=>CH.filter((_,i)=>hasCh(i)).map(C=>({id:'cc:'+C.id,t:C.name,n:1,v:+chParts().every(k=>(bag.cw[k][C.id]||0)>=CHN[k]),k:1})),winCh=(k,i)=>{const id=CH[i].id;bag.cw[k][id]=(bag.cw[k][id]||0)+1};
const bits=v=>{let n=0;for(;v;v&=v-1)n++;return n},conq=()=>bits(bag.mw&myMaps());
/* ミッションの一覧。tab：day 毎日、all 総合、ch キャラ別、rt レート。on：オンラインのもの（Claude版では出さない） */
const LISTS=()=>[
 {tab:'day',t:'期間限定',s:'1月3日 23:59まで',on:1,hide:Date.now()>LIMITED.end&&!(bag.cn.ny>=10&&!bag.got[LIMITED.id]),l:[{id:LIMITED.id,t:'オンラインで10回対戦する',n:10,v:bag.cn.ny,k:1}]},
 {tab:'day',t:'ひとりで対戦',s:'4つクリアで1枚。相手は「おまかせ」だけ',day:'s'},
 {tab:'day',t:'オンライン',s:'4つクリアで1枚',day:'o',on:1},
 {tab:'all',t:'マップ制覇',s:'ちがうマップで勝つほどもらえる。ひとり（おまかせ）でもオンラインでもOK',maps:1,l:MAPS.map((_,i)=>i+1).filter(n=>n>=MAP0&&n<=bits(myMaps())).map(n=>({id:'mp'+n,t:`${n}種類のマップで勝つ`,n,v:conq(),k:1}))},
 {tab:'all',t:'ひとりで対戦',s:'相手は「おまかせ」だけ',l:[{id:'s1',t:'「ふつう」を10回倒す',n:10,v:bag.cn.s1,k:1},{id:'s2',t:'「つよい」を10回倒す',x:'めちゃつよ解放',n:10,v:bag.cn.s2,k:1},{id:'s3',t:'「めちゃつよ」を10回倒す',n:10,v:bag.cn.s3,k:2}]},
 {tab:'all',t:'オンライン',on:1,l:[{id:'o10',t:'10回対戦する',n:10,v:games(RK.me),k:1},...[10,20,30].map(n=>({id:'w'+n,t:n+'回勝利する',n,v:RK.me[4],k:1})),...[50,100,150,200].map(n=>({id:'wn'+n,t:n+'回勝利する',n,v:RK.me[4],k:n===50&&bag.got.w50?4:5,x:n===50&&bag.got.w50?'前に受け取った1枚をのぞいた分':''}))]},
 {tab:'ch',l:byCh()},
 {tab:'rt',t:'レート報酬',s:`今週の最高 ${rwNow().p}。月曜の朝5時に、また最初からもらえます`,on:1,l:peaks2().map(m=>({id:'W'+m,t:`今週レート${m}に到達`,n:m,v:rwNow().p,k:prize(m)}))}].filter(x=>!x.hide);
const dayRows=k=>[`${k==='s'?'「ふつう」に5勝':'1回対戦'}する`,`${k==='s'?'「つよい」に3勝':'3勝'}する`,`「${MAPS[dayMap()].name}」で勝つ`,`「${CH[dayCh()].name}」で勝つ`].map((t,i)=>({t,n:NEED[k==='s'?0:1][i],v:today()[k][i]}));
const dayOk=k=>dayRows(k).every(x=>x.v>=x.n)&&!today()['c'+k];
const can=m=>m.v>=m.n&&!bag.got[m.id],readyIn=t=>LISTS().reduce((a,x)=>a+(t&&x.tab!==t?0:x.day?+dayOk(x.day):x.l.filter(can).length),0),ready=()=>readyIn();
const gifts=()=>GIFTS.filter(g=>!bag.got['g:'+g.id]&&(!g.to||g.to===idTag(RK.me[0]))&&!(g.end<=Date.now()||g.start>Date.now()));
function badges(){lobPlate();lobTip();const f=(id,n)=>{const e=$(id).querySelector('i');e.hidden=!n;e.textContent=n>99?'99+':n};f('m12',0);$('tchips').innerHTML=chips(...bag.sl?[0,1,2]:[0,1]);f('m13',ready());f('m2',emReady().length);f('rmis',ready());f('m14',gifts().length);$('m6').disabled=!!bag.dev;m6Text()}
function progress(fn){const a=ready();fn(today());keepBag();const b=ready();if(b>a)toast('ミッション達成！ タイトルの「ミッション」でチケットを受け取れます。')}
/* ログインボーナス：1日1枚（朝5時に切りかわる）。タイトルに来たとき自動で入る */
function loginBonus(){const d=newDay();if(!touched||bag.lg>=d)return;bag.lg=d;bag.cn.lg++;bag.tk++;keepBag();sfx.ok();const e=$('toast');toast(`${e.hidden?'':e.textContent+'　'}ログインボーナス！ チケットを1枚もらいました（いま${bag.tk}枚）`,6000)}
/* 完封：ノーダメージで1ラウンド取るごとに1枚。オンライン対戦か、おまかせの「つよい」以上だけ。回復しても、一度でも減っていたら対象外 */
function flawless(){if(tour||watching()||G.mode==='t2')return;
 if(G.scr!=='fight')return;for(const f of G.f)if(f.hp<100)f.hurt=true;if(G.ph!=='ko'){G.pf=false;return}if(G.pf)return;G.pf=true;
 const i=mine(),me=G.f[i],o=G.f[1-i];if(me.hurt||o.hp>99.5||net&&(net.odd||lazy(net)||(vsDay().m[net.opId]||0)>=12)||!(G.mode==='net'?G.mm:G.mode==='cpu'&&G.lv>1&&(G.warm||G.pick[1]===null)))return;
 bag.tk++;bag.cn.pf++;keepBag();sfx.sup();toast('完封！ チケット +1枚',3200)}
/* ひとりで対戦に勝った（難しさごとに数える） */
const soloWin=()=>progress(d=>{const k=G.lv;if(k){bag.cn['s'+k]++;if(k<3)d.s[k-1]++;if(k>1)winCh('s',G.f[0].ch)}if(G.map===dayMap())d.s[2]++;if(G.f[0].ch===dayCh())d.s[3]++;bag.mw|=1<<G.map});
/* オンライン対戦の結果が付いた（切断での勝ち負けも含む） */
const onlineEnd=(win,ch)=>progress(d=>{bag.peak=Math.max(bag.peak,RK.me[3]);{const q=rwNow();q.p=Math.max(q.p,RK.me[3])}if(Date.now()<LIMITED.end)bag.cn.ny++;d.o[0]++;if(win){winCh('o',ch);bag.mw|=1<<G.map;d.o[1]++;if(G.map===dayMap())d.o[2]++;if(ch===dayCh())d.o[3]++}});
let mtab='day';const TABS=[['day','毎日'],['all','総合'],['ch','キャラ別'],['rt','レート'],['ev','イベント']];
function missions(auto){
 mapPics();
 const L=LISTS(),tabs=TABS.filter(([k])=>L.some(x=>x.tab===k));if(auto===true)mtab=(tabs.find(([k])=>readyIn(k))||tabs[0])[0];
 const all=claims().reduce((a,c)=>a+c.k,0);$('mtk').innerHTML=chips(0);$('mall').disabled=!all;$('mall').firstElementChild.textContent=all?`全部受け取る（${all}枚）`:'受け取りなし';$('mall').classList.toggle('hot',!!all);
 $('mtabs').innerHTML=tabs.map(([k,t])=>{const n=readyIn(k);return`<button type="button" class="btn" role="tab" data-t="${k}" aria-selected="${k===mtab}"><span>${t}</span>${n?`<i>${n}</i>`:''}</button>`}).join('');
 const tk=k=>`<em class="tk">${k}枚</em>`,bar=(v,n)=>`<u style="--v:${Math.min(1,v/n)*100}%"></u>`,
  btn=m=>bag.got[m.id]?'<b class="dn">受取済み</b>':can(m)?`<button type="button" class="btn hot" data-m="${m.id}"><span>${m.k}枚もらう</span></button>`:tk(m.k),
  row=m=>{const g=bag.got[m.id];return`<div class="mi${can(m)?' ok':''}${g?' got':''}"><div><p>${m.t}${m.x?`<small>${m.x}</small>`:''}<q>${Math.min(m.v,m.n)} / ${m.n}</q></p>${bar(m.v,m.n)}</div>${btn(m)}</div>`},rank=m=>bag.got[m.id]?2:can(m)?0:1;
 let h='',tail='',old=0;
 if(mtab==='day'){const w=(Math.floor((Date.now()+4*36e5)/864e5)+1)*864e5-4*36e5-Date.now();h+=`<p class="mnote">毎日ミッションは朝5時に入れ替わります（あと${w>36e5?Math.floor(w/36e5)+'時間':Math.ceil(w/6e4)+'分'}）</p>`;tail+=`<section class="auto"><h3>ログインボーナス</h3><p>1日1枚。タイトルを開くと自動で入ります</p><b>${bag.lg>=newDay()?'今日の分は受取済み':'まだ'}</b><span>これまで ${bag.cn.lg}日</span></section>`}
 if(mtab==='all')tail+=`<section class="auto"><h3>完封ボーナス</h3><p>ノーダメージで1ラウンド取るたびに1枚、自動で入ります。オンラインか、おまかせの「つよい」以上で</p><b>1回につき1枚</b><span>これまで ${bag.cn.pf}回</span></section>`;
 if(mtab==='ch'){const l=L.find(x=>x.tab==='ch').l,two=chParts().length>1;h+=`<p class="mnote">${two?'キャラごとに、2つとも達成すると1枚。':'キャラごとに1枚。'}「ひとり」は相手が「おまかせ」で「つよい」以上のときだけ進みます</p><div id="mch">${CH.map((C,i)=>{const m=l.find(m=>m.id==='cc:'+C.id);if(!m||/^yami/.test(C.id)&&!hasCh(i))return'';const g=bag.got[m.id];if(g&&(old++,!mOld))return'';return`<div class="mc${can(m)?' hit':''}${g?' got':''}"><img alt="" src="${faceURL[i]}"><h3>${C.name}</h3>${btn(m)}${chParts().map(k=>{const v=Math.min(bag.cw[k][C.id]||0,CHN[k]),ok=g||v>=CHN[k];return`<div class="${ok?'ok':''}"><p>${k==='s'?'ひとり 5勝':'オンライン 3勝'}<q>${ok?'✓ 達成':`${v} / ${CHN[k]}`}</q></p>${bar(g?1:v,g?1:CHN[k])}</div>`}).join('')}</div>`}).join('')}</div>`}
 else h+=L.filter(x=>x.tab===mtab).map(x=>{
  if(x.day){const R=dayRows(x.day),done=today()['c'+x.day],ok=dayOk(x.day),c=R.filter(m=>m.v>=m.n).length;return`<section class="${ok?'hit':''}${done?' got':''}"><h3>${x.t}<q>${c} / 4</q></h3><small>${x.s}</small>${R.map(m=>`<div class="ck${m.v>=m.n?' ok':''}"><i>${m.v>=m.n?'✓':''}</i><p>${m.t}</p><q>${Math.min(m.v,m.n)} / ${m.n}</q></div>`).join('')}<button type="button" class="btn${ok?' hot':''}" data-d="${x.day}" ${ok?'':'disabled'}><span>${done?'今日は受取済み':ok?'1枚もらう':`あと${4-c}つで1枚`}</span></button></section>`}
  const got=x.l.filter(m=>bag.got[m.id]).length,l=x.l.filter(m=>mOld||!bag.got[m.id]).sort((a,b)=>rank(a)-rank(b));old+=got;const mp=x.maps?`<div id="mmap">${MAPS.map((M,i)=>`<div class="${hasMap(i)?bag.mw>>i&1?'ok':'':'no'}"><img alt="" src="${mapURL[i]}"><b>${M.name}</b><i>${hasMap(i)?bag.mw>>i&1?'✓':'':'ガチャ'}</i></div>`).join('')}</div>`:'';
  return`<section class="${x.maps?'wide':''}"><h3>${x.t}</h3>${x.s?`<small>${x.s}</small>`:''}${mp}${l.map(row).join('')||'<small>ぜんぶ受け取りました！</small>'}</section>`}).join('');
 $('mlist').className=mtab;$('mlist').innerHTML=h+tail+(old?`<button type="button" class="btn fold" data-fold><span>${mOld?'受け取りずみをかくす':`受け取りずみを見る（${old}）`}</span></button>`:'')}
let mOld=false;
/* いま受け取れるもの */
const claims=()=>LISTS().flatMap(x=>x.day?dayOk(x.day)?[{d:x.day,k:1}]:[]:x.l.filter(can).map(m=>({m:m.id,k:m.k})));
function claim(l){let n=0;for(const c of l){if(c.m&&c.m[0]==='W')rwNow().g.push(+c.m.slice(1));else if(c.m)bag.got[c.m]=1;else today()['c'+c.d]=1;n+=c.k}if(!n)return missions();bag.tk+=n;keepBag();sfx.sup();toast(`チケットを${n}枚もらいました！（いま${bag.tk}枚）`,3500);missions()}
$('mall').onclick=()=>claim(claims());
$('mtabs').onclick=e=>{const b=e.target.closest('[data-t]');if(!b)return;sfx.cur();if(b.dataset.t==='ev'){$('mis').hidden=true;return quest('m')}mtab=b.dataset.t;missions();$('mis').scrollTop=0};
$('mlist').onclick=e=>{const b=e.target.closest('button');if(b&&b.dataset.fold!==undefined){mOld=!mOld;sfx.cur();return missions()}if(b&&!b.disabled)claim(claims().filter(c=>b.dataset.m?c.m===b.dataset.m:c.d===b.dataset.d))};
/* ---------- プレゼント ---------- 受け取ったものは、履歴のほうにだけ出す */
let giftOld=false;
const giftRow=(g,u)=>`<li class="${u?'old':''}"><svg class="gi" viewBox="0 0 44 36" aria-hidden="true"><path d="M5 14h34v19H5z" fill="${u?'#6a3a30':'#d8281a'}" stroke="#2a080c" stroke-width="2.500"/><path d="M2 8h40v8H2z" fill="${u?'#7a4a3a':'#ff5a3a'}" stroke="#2a080c" stroke-width="2.500"/><path d="M18 8h8v25h-8z" fill="${u?'#a8824a':'#ffd24a'}"/><path d="M22 8C10 8 12-1 17 2c3 2 5 6 5 6s2-4 5-6c5-3 7 6-5 6z" fill="none" stroke="${u?'#a8824a':'#ffd24a'}" stroke-width="3"/></svg><div><b>${g.t}</b>${g.d}<br><small>${g.lt?'限定':'通常'}チケット ${g.n}枚</small></div>${u?'<small>受取ずみ</small>':`<button type="button" class="btn hot" data-g="${g.id}"><span>受け取る</span></button>`}</li>`;
function giftbox(){const l=gifts(),d=GIFTS.filter(g=>bag.got['g:'+g.id]);if(!d.length)giftOld=false;$('gttl').textContent=giftOld?'受け取り履歴':'プレゼント';$('gold').hidden=!d.length&&!giftOld;label('gold',giftOld?'プレゼントへ':'受け取り履歴');$('gall').hidden=giftOld||l.length<2;label('gall',`まとめて受け取る（${l.length}）`);
 $('blist').innerHTML=giftOld?d.map(g=>giftRow(g,1)).join(''):l.length?l.map(g=>giftRow(g,0)).join(''):'<li class="none">いま届いているプレゼントはありません</li>'}
function giftTake(l){let a=0,b=0;for(const g of l){if(bag.got['g:'+g.id])continue;bag.got['g:'+g.id]=1;if(g.lt)b+=g.n;else a+=g.n}if(!a&&!b)return;bag.tk+=a;bag.lt=Math.min(9999,bag.lt+b);keepBag();sfx.sup();toast([a?`通常チケット +${a}枚（いま${bag.tk}枚）`:'',b?`限定チケット +${b}枚（いま${bag.lt}枚）`:''].filter(Boolean).join('　'),4500);giftbox()}
$('blist').onclick=e=>{const b=e.target.closest('[data-g]');if(b)giftTake(gifts().filter(g=>g.id===b.dataset.g))};$('gall').onclick=()=>giftTake(gifts());$('gold').onclick=()=>{sfx.cur();giftOld=!giftOld;$('gift').scrollTop=0;giftbox()};
/* ---------- ガチャ ---------- 結果は引いた瞬間に保存し、演出はあとから見せる */
const QC={N:['gn','#fffaf0','#e6d3b8'],R:['gr','#7fd0ff','#2f7fc0'],SR:['gs','#d79cff','#7a35c0'],SSR:['gu','#ffe07a','#e59a00']};
let itemURL=null;
function icons(){if(itemURL)return;mapPics();itemURL=ITEMS.map(I=>{if(I.ch!==undefined)return faceURL[I.ch];if(I.map!==undefined)return mapURL[I.map];const e=document.createElement('canvas'),o=c;e.width=e.height=160;c=e.getContext('2d');c.fillStyle='#7a3f8a';c.fillRect(0,0,160,160);c.lineJoin=c.lineCap='round';c.translate(80,80);if(I.ac>=128||I.song){c.scale(2.45,2.45);trinket(I.ac)}else if(I.ac===1)plush(-6,0,2.6);else if(I.ac===2)cap(-14,24,2.3);else if(I.ac===64)ball8(0,0,62);else if(I.ac===8){coffee(0,14,2.9)}else if(I.ac===16){c.translate(4,82);c.scale(.76,.95);wings(1)}else if(I.ac===32){c.translate(0,46);c.scale(1.18,1.18);bike({x:0,vx:0,face:1})}else{const q=G.frame;G.frame=40;c.translate(0,74);c.scale(1.15,.9);aura({ch:0});G.frame=q}const u=e.toDataURL();c=o;return u})}
const itemImg=[];
const GA={on:0,tab:0},stock=()=>GA.tab===1?(activeEvent()?bag.lt:0):GA.tab===0?bag.tk:0;
const eligible=I=>!I.reward&&I.p>0&&+!!I.event===GA.tab;
/* ---------- 券のしるし ---------- k：0 通常、1 限定、2 選択 */
const TKC=[['#ffe27a','#d9861a','#a8180f'],['#bfe9ff','#3c78e0','#fff'],['#ffc9f4','#a044dc','#ffe27a']],TKN=['通常','限定','選択'];
const TKI=k=>`<svg class="tki" viewBox="0 0 30 22" aria-hidden="true"><path d="M2 2h26v5.5a3.6 3.6 0 0 0 0 7V20H2v-5.500a3.600 3.600 0 0 0 0-7z" fill="${TKC[k][1]}" stroke="#2a080c" stroke-width="2"/><path d="M3.200 3.200h23.600v3.500a4.800 4.800 0 0 0-1.600 4.300H4.800a4.800 4.800 0 0 0-1.600-4.300z" fill="${TKC[k][0]}"/>${k===0?`<ellipse cx="15" cy="11.400" rx="4" ry="5" fill="${TKC[0][2]}"/>`:`<path d="${k===1?'M15 5.200l1.800 3.700 4 .5-3 2.800.8 4-3.600-1.900-3.600 1.900.8-4-3-2.800 4-.5z':'M15 5l5 6-5 6-5-6z'}" fill="${TKC[k][2]}"/>`}</svg>`;
const chips=(...l)=>l.map(k=>`<span class="chip">${TKI(k)}${TKN[k]}<b>${[bag.tk,bag.lt,bag.sl][k]}</b></span>`).join('');
/* ---------- 絵の道具 ---------- */
const uiPics={},uiPic=s=>uiPics[s]||(uiPics[s]=Object.assign(new Image(),{src:s})),uiOk=M=>M.complete&&M.naturalWidth>0;
const uiCover=(M,x,y,w,h,ox=.5,oy=.5)=>{if(!uiOk(M))return false;const q=Math.max(w/M.naturalWidth,h/M.naturalHeight),a=M.naturalWidth*q,b=M.naturalHeight*q;c.drawImage(M,x+(w-a)*ox,y+(h-b)*oy,a,b);return true};
const uiW=M=>M.naturalWidth||M.width,uiH=M=>M.naturalHeight||M.height,uiDim=(M,col)=>{if(M.dim)return M.dim;const e=document.createElement('canvas');e.width=uiW(M);e.height=uiH(M);const q=e.getContext('2d');q.drawImage(M,0,0);q.globalCompositeOperation='source-atop';q.fillStyle=col;q.fillRect(0,0,e.width,e.height);return M.dim=e};
const uiGlow=(x,y,r,col,a=1)=>{const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,col+'00');c.globalAlpha=a;c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);c.globalAlpha=1};
const uiRays=(x,y,r,n,col,a)=>{c.save();c.translate(x,y);c.rotate(a);c.fillStyle=col;c.beginPath();for(let i=0;i<n;i++){const u=i/n*6.2832,v=3.1416/n;c.moveTo(0,0);c.lineTo(Math.cos(u)*r,Math.sin(u)*r);c.lineTo(Math.cos(u+v)*r,Math.sin(u+v)*r)}c.fill();c.restore()};
const uiStar=(x,y,r,col)=>{c.fillStyle=col;c.beginPath();for(let i=0;i<8;i++){const u=i*Math.PI/4,q=i%2?r*.22:r;c.lineTo(x+Math.cos(u)*q,y+Math.sin(u)*q)}c.fill()};
const goldEgg=(x,y,s,a=0)=>{c.save();c.translate(x,y);c.rotate(a);c.scale(s,s);const g=c.createLinearGradient(-16,-40,18,4);g.addColorStop(0,'#fff9d0');g.addColorStop(.4,'#ffd24a');g.addColorStop(1,'#b8690f');path(g,2.4,()=>{c.moveTo(-17,-14);c.bezierCurveTo(-18,-36,-8,-46,0,-46);c.bezierCurveTo(8,-46,18,-36,17,-14);c.bezierCurveTo(16,3,-16,3,-17,-14)});path('#fffbe6',0,()=>c.ellipse(-6,-32,3,6,.5,0,7));c.restore()};
const uiWaves=(y,w,h,r,a,b)=>{for(let j=0;j<4;j++)for(let i=-1;i<w/r/2+2;i++){const x=i*r*2+(j%2?r:0),Y=y+j*r*.62;if(Y-r>h)continue;for(const[q,col]of[[1,a],[.82,b],[.64,a],[.46,b],[.28,a]]){c.fillStyle=col;c.beginPath();c.arc(x,Y+r,r*q,Math.PI,0);c.fill()}}};
/* 置いてある姿を1枚の絵に（キャラの顔ぶれ、プリセットの見本） */
const uiFig=(ch,ac,w,h,z,bg,song)=>{const e=document.createElement('canvas'),o=c;e.width=w*2;e.height=h*2;c=e.getContext('2d');c.scale(2,2);c.lineJoin=c.lineCap='round';if(bg){c.fillStyle=grad(0,h,bg[0],bg[1]);c.fillRect(0,0,w,h);uiGlow(w/2,h*.6,h*.7,'#ffd98a',.35);c.fillStyle='#fac46e';c.fillRect(0,h-9,w,2)}c.translate(w/2,h-(bg?10:4));c.scale(z,z);const f=fighter(ch,0,1);f.ac=ac;const s=G.still;G.still=1;draw(f);G.still=s;c=o;return e};
/* ---------- キャラ選択のマス ---------- 持っているキャラだけを出し、少ないほど大きくする */
function gridFit(){const g=$('grid'),n=g.children.length,W=g.clientWidth-10;if(!n||W<1||!document.documentElement.classList.contains('short')){g.style.removeProperty('--gs');return}
 const b=padBox(g),q=padBox($('sbox')),t=padBox($('shead')),H=Math.max(40,q.y+q.h-t.y-t.h-8-(q.h-b.h)-8);let best=0,bc=n,sc=0;for(let k=n;k>0;k--){const r=Math.ceil(n/k),s=Math.min((W-7*(k-1))/k,(H-7*(r-1))/r,84);const v=s*(1-.5*(k*r-n)/(k*r));if(v>sc+.5){sc=v;best=s;bc=k}}
 g.style.setProperty('--gc',bc);g.style.setProperty('--gs',Math.floor(best)+'px')}
/* キャラ選択の上に、保存したプリセットを並べる。押すと、キャラと着せ替えがそろって変わる */
function selPs(){const e=$('spre'),l=G.turn?[]:psList();e.hidden=!l.length;e.innerHTML='<span>プリセット</span>'+l.map(i=>{const p=bag.ps[i],on=psOn(i);return`<button type="button" data-sp="${i}" class="${on?'on':''}" aria-pressed="${on}" aria-label="プリセット${i+1} ${CH[chOf(p.c)].name}"><img alt="" src="${psImg(p)}"><b>${i+1}</b></button>`}).join('')}
$('spre').onclick=e=>{const b=e.target.closest('[data-sp]');if(!b||G.turn)return;audio();sfx.cur();pickAt=performance.now();psUse(+b.dataset.sp);sync2()};
/* ---------- 触ると動くキャラ ---------- ロビーとガチャの真ん中のキャラ。試合と同じ計算を、試合とは別の入れもの（S.g）の中だけで動かすので、対戦や通信には影響しない */
const DK=['f','shots','fx','words','cut','quake','mode','ph','t','time','shake','stop','cam','VW','VH','gy','map','split','edge','msg','gn','round'],HOME=420;
const doll=(ch,ac=0)=>{const a=fighter(ch,HOME,1),b=fighter(ch?0:1,HOME+190,-1);a.ac=ac;b.ghost=1;return{ch,ac,rest:99,z:1,cx:HOME,cy:0,g:{f:[a,b],shots:[],fx:[],words:[],cut:null,quake:null,mode:'cpu',ph:'fight',t:0,time:60,shake:0,stop:0,cam:0,VW:600,VH:300,gy:250,map:0,split:false,edge:0,msg:'',gn:1e9,round:1}}};
const inDoll=(S,fn)=>{const o={};for(const k of DK){o[k]=G[k];G[k]=S.g[k]}try{fn()}finally{for(const k of DK){S.g[k]=G[k];G[k]=o[k]}}};
const dollBusy=S=>{const g=S&&S.g,a=g&&g.f[0];return!!a&&!!(a.act||a.y<0||a.dash>0||g.cut||g.quake||g.shots.length||g.fx.length||S.walk)};
/* さわったとき：ジャンプ・パンチ・キック・技・必殺のどれか。同じものは続けて出さない */
function dollHit(S){const g=S.g,a=g.f[0];if(g.cut||g.quake||a.act&&/[sx]/.test(a.act.k))return;const l=(a.y<0?['p','k','s','x']:['u','p','k','s','x']).filter(k=>k!==S.last),k=S.last=S.next||l[dice(l.length)];S.next='';S.walk=0;S.rest=0;a.held={};a.cd=0;a.ga=a.dg=a.gg=100;a.seal=a.slow=a.ice=a.stun=0;a.buf={[k]:18}}
const DST=['pow','stand','hawk','cl','mk','tm','timeWarp','air','poison','blind','ym'];
function dollStep(S){inDoll(S,()=>{
 for(const p of G.fx){p.t++;p.x+=p.vx;p.y+=p.vy;p.vy+=p.g;if(p.y>0&&p.g){p.y=0;p.vy*=-.3;p.vx*=.6}}G.fx=G.fx.filter(p=>p.t<p.life);for(const w of G.words)w.t++;G.words=G.words.filter(w=>w.t<36);G.shake*=.86;
 if(G.cut){if(++G.cut.t>CUT)G.cut=null;return}if(G.stop>0){G.stop--;return}
 G.t++;G.time=60;let[a,b]=G.f;a.hp=a.show=100;a.down=false;a.stun=0;if(a.timeWarp>0)a.timeWarp--;
 const act=a.act||a.y<0||a.dash>0||G.quake;S.rest=act?0:S.rest+1;
 /* go は歩く向き、gn は残りのコマ数（ロビーで横になぞったとき）。歩いた先が新しい居場所 home になる */
 const w=S.go&&S.gn>0&&!(S.go>0?a.x>=S.hi:a.x<=S.lo)?S.go:0;if(S.go&&!act){S.wn=(S.wn||0)+1;if(--S.gn<=0)S.go=0}
 /* 動き終わったら、歩いてもとの場所へ戻る。分身や変身は、少しして元に戻す */
 if(S.jp)a.y<0?S.home=clamp(a.x,S.lo||42,S.hi||W-42):!a.buf.u&&(S.jp=0); /* ジャンプで移った先も、新しい居場所にする */
 if(!act&&S.gd>0){S.gd--;S.walk=1;S.rest=0;a.gg=100;a.brk=false;a.held={g:true};b.x=a.x+(S.dir||1)*190;b.y=0}
 else if(!act&&w){S.walk=1;S.rest=0;S.dir=w;a.held={[w>0?'r':'l']:true};b.x=a.x+w*190;b.y=0;S.home=a.x}
 else if(!act){const d=(S.home??HOME)-a.x;if(S.rest>34&&Math.abs(d)>5){S.walk=1;a.held={[d>0?'r':'l']:true};b.x=a.x+Math.sign(d)*190}else{if(S.walk){S.walk=0;a.held={}}b.x=a.x+(S.dir||1)*190}b.y=0;
  if(S.rest>210&&DST.some(k=>a[k])){burst(a.x,-70,12,['#fff','#ffd24a'],5);const n=fighter(S.ch,a.x,1);n.ac=S.ac;G.f=[a=n,b];G.shots=[];S.rest=50}}
 update(a,b);shots();a.x=clamp(a.x,42,W-42)})}
/* カメラ：動きを追いかける。必殺は少し引き、パンチとキックは少し寄る */
function dollCam(S){const g=S.g,a=g.f[0],k=g.cut?'x':a.act?a.act.k:'';S.z=lerp(S.z,k==='x'||g.quake?1.24:k==='s'||g.shots.length?1.1:k?.9:1,ez(.06));S.cx=lerp(S.cx,a.x+(k?a.face*18:0),ez(.11));S.cy=lerp(S.cy,clamp(-a.y-26,0,420)*.8,ez(.14))}
function dollWorld(){const a=G.f[0];path('#35120d40',0,()=>c.ellipse(a.x,1,Math.max(6,36+a.y*.08),7,0,0,7));quakeDraw();if(a.timeWarp>0||foresight(a))clockFace(a.x,a.y-82,a.timeWarp?75:54,a.timeWarp?G.frame*.016:-G.frame*.08);
 CH[a.ch].under?.(a);if(a.cl)cloneDraw(a);draw(a);for(const s of G.shots)SHOT[s.k].draw(s);guardWind(a);if(!G.cut)CH[a.ch].over?.(a);fxDraw()}
/* 横にすべらせる・タップする、の見分け。go(1) 次へ、go(-1) 前へ。drag は指についてくる間の幅。vert があるときは、drag に縦の幅も渡す（上下のキーは vert(-1)・vert(1)） */
function swipeOn(e,tap,go,drag,vert){let q=null;const X=v=>L.rot?v.clientY:v.clientX,Y=v=>L.rot?-v.clientX:v.clientY;e.style.touchAction='none';
 e.addEventListener('pointerdown',v=>{if(v.button||q)return;q={x:X(v),y:Y(v),t:performance.now(),id:v.pointerId,m:0};try{e.setPointerCapture(v.pointerId)}catch(_){}});
 e.addEventListener('pointermove',v=>{if(!q||v.pointerId!==q.id)return;const d=X(v)-q.x;const h=vert?Y(v)-q.y:0;if(Math.abs(d)>9||Math.abs(h)>9)q.m=1;if(q.m)drag?.(d,h)});
 e.addEventListener('pointerup',v=>{if(!q||v.pointerId!==q.id)return;const d=X(v)-q.x,f=performance.now()-q.t<280,m=q.m,h=vert?Math.abs(Y(v)-q.y):0;q=null;if(Math.abs(d)>h&&(Math.abs(d)>46||f&&Math.abs(d)>20))go(d<0?1:-1);else{drag?.(0);if(!m)tap(X(v))}});
 e.addEventListener('pointercancel',()=>{q=null;drag?.(0)});e.addEventListener('keydown',v=>{if(v.key==='ArrowRight'||v.key==='ArrowLeft'){v.preventDefault();go(v.key==='ArrowRight'?1:-1,1)}else if(vert&&(v.key==='ArrowUp'||v.key==='ArrowDown')){v.preventDefault();vert(v.key==='ArrowUp'?-1:1)}});e.addEventListener('click',v=>{if(!v.detail)tap(null)})}
/* ---------- ロビーのキャラ ---------- いま使っているキャラと着せ替えが、そのまま立っている */
const LC={on:0,S:null,k:'',gy:0};
/* キャラや着せ替えが変わっても、立っている場所はそのまま */
function lobDoll(){const o=LC.S,S=doll(G.pick[0],bag.ac);if(o){const x=S.home=o.home??HOME,d=S.dir=o.dir||1;S.g.f[0].x=x;S.g.f[0].face=d;S.g.f[1].x=x+d*190;S.cx=o.cx}return S}
/* 横になぞると、マップの中を歩く。指を置いている間は歩き続け、はなすと止まる。さっと払ったときも、少しは歩く */
function lobWalk(d,n){const S=LC.S;if(!S)return;if(d!==S.go)S.wn=0;S.go=d;S.gn=n}
function lobDrag(d,h=0){const S=LC.S;if(!d&&!h){lobEnd();return lobWalk(0,0)}if(!S)return;
 /* 上へなぞるとジャンプ（もう一度跳ぶには、指を少し下げてから）。下へなぞると、指を置いている間ガード */
 LC.hi=Math.max(LC.hi??0,h);LC.lo=Math.min(LC.lo??0,h);
 if(LC.up){if(h>LC.lo+14){LC.up=0;LC.hi=h}}else if(LC.hi-h>30){LC.up=1;LC.lo=h;lobJump()}
 if(LC.gd){if(h<LC.hi-18){LC.gd=0;S.gd=0;LC.lo=h}}else if(!LC.up&&h-LC.lo>30&&h>Math.abs(d)*.7){LC.gd=1;LC.hi=h;lobWalk(0,0);S.gd=1e9}
 if(LC.gd)return;LC.an=clamp(LC.an||0,d-34,d+34);const m=d-LC.an;if(Math.abs(m)>9&&S.go!==Math.sign(m)&&(S.go||Math.abs(d)>Math.abs(h)*.8))lobWalk(Math.sign(m),1e9)}
function lobEnd(){LC.an=LC.up=LC.gd=0;LC.hi=LC.lo=undefined;const S=LC.S;if(S&&S.gd>0)S.gd=Math.min(S.gd,S.gd>1e8?26:S.gd)}
function lobJump(){const S=LC.S,a=S&&S.g.f[0];if(!a||S.g.cut||S.g.quake||a.y<0||a.act&&a.act.k==='x')return;S.gd=0;S.jp=1;S.rest=0;if(S.go)a.held={[S.go>0?'r':'l']:true};else a.held={};a.buf={u:14}}
function lobVert(d){audio();if(!LC.S)return;if(d<0)lobJump();else{lobWalk(0,0);LC.S.gd=40}}
function lobGo(d,key){const S=LC.S;lobEnd();audio();if(!S)return;if(key)lobWalk(d,S.go===d?26:18);else if(S.go)S.gn=Math.max(0,22-(S.wn||0));else lobWalk(-d,22)}
const lobOn=()=>G.scr==='title'&&G.ph==='title'&&!$('title').classList.contains('wait');
function lobCam(){
 if(!lobOn()){if(LC.on){LC.on=0;G.lb=null;size()}return false}
 const k=G.pick[0]+':'+bag.ac;if(LC.k!==k||!LC.S){LC.k=k;LC.S=lobDoll()}
 if(!G.lb){const b=padBox($('lobgo')),w=cv.clientWidth,h=cv.clientHeight;if(!w||!b.h)return false;G.lb={x:b.x+b.w/2,f:b.y+b.h-13,t:b.y,w,h,l:b.x+48,r:b.x+b.w-52}}
 const S=LC.S,B=G.lb;dollCam(S);const u=Math.max(186,CH[S.ch].tall+24)/(B.f-B.t)*S.z;LC.on=1;G.VW=B.w*u;G.VH=B.h*u;
 /* マップのまん中ではまん中に、はしへ行くほど画面のはしへ寄って立つ。景色は、その分だけゆっくり流れる */
 const v=u/S.z,lo=S.lo=Math.max(42,B.l*v-150),hi=S.hi=Math.min(W-42,Math.max(-150,W-B.w*v+150)+B.r*v),sx=S.cx<HOME?lerp(B.l,B.x,clamp((S.cx-lo)/(HOME-lo),0,1)):lerp(B.x,B.r,clamp((S.cx-HOME)/(hi-HOME),0,1));G.cam=clamp(S.cx-sx*u,-150,Math.max(-150,W-G.VW+150));LC.gy=B.f*u+S.cy;G.shake=S.g.shake;return true}
function lobDraw(gy){const S=LC.S,g=S.g;g.VW=G.VW;g.VH=G.VH;g.cam=G.cam;g.gy=gy;inDoll(S,()=>{timeStop();c.save();c.translate(-G.cam,gy);dollWorld();c.restore();if(G.cut)cutin(G.cut,gy,G.lb.x/G.lb.w*G.VW)})}
const psList=()=>bag.ps.map((p,i)=>i).filter(i=>bag.ps[i]&&chOf(bag.ps[i].c)>=0&&hasCh(chOf(bag.ps[i].c))),psOn=i=>{const p=bag.ps[i];return!!p&&G.pick[0]===chOf(p.c)&&bag.ac===psOwn(p.a)&&bag.song===p.s&&(p.b===undefined||p.b===bag.lb||!hasMap(p.b))};
function psUse(i){const p=bag.ps[i];bag.ac=psOwn(p.a);bag.song=p.s&&bag.own.includes(p.s)?p.s:'';if(p.b!==undefined&&hasMap(p.b))bag.lb=p.b;G.pick[0]=GA.preview=chOf(p.c);save();keepBag();music()}
function lobPlate(){const l=psList(),n=l.find(psOn);$('lname').innerHTML=`<b>${CH[G.pick[0]].name}</b><small>${n>=0?`プリセット${n+1}`:l.length?'プリセット未保存':'タップで着せ替え'}</small>`;$('lprev').hidden=$('lnext').hidden=!l.some(i=>i!==n);G.lb=null;const e=$('lname'),b=e.firstElementChild;b.style.fontSize='';for(let i=0;i<9&&b.scrollWidth>b.clientWidth;i++)b.style.fontSize=parseFloat(getComputedStyle(b).fontSize)-1.2+'px'}
function lobPs(d){const l=psList();if(!l.length)return;const n=l.findIndex(psOn),i=l[n<0?d>0?0:l.length-1:((n+d)%l.length+l.length)%l.length];audio();if(psOn(i))return;psUse(i);sfx.cur();lobPlate();const S=LC.S=lobDoll();LC.k=G.pick[0]+':'+bag.ac;inDoll(S,()=>burst(S.g.f[0].x,-70,14,['#fff','#ffd24a','#ffe9a0'],6))}
swipeOn($('lobgo'),()=>{audio();if(LC.S)dollHit(LC.S)},lobGo,lobDrag,lobVert);$('lprev').onclick=()=>lobPs(-1);$('lnext').onclick=()=>lobPs(1);$('lname').onclick=()=>{openShop(2);GA.wt=bag.ps.length?1:0;ward()};
/* 下のボタンの吹き出し：大事なお知らせを1つだけ。上から見て、最初に当てはまるものを出す。足すときは、ここに1行足す（b ボタン、t 言葉（8文字くらいまで）、on 出す条件） */
const TIPS=[{b:'m12',t:'正月アイテム！',on:omiOn},{b:'m12',t:'期間限定！',on:()=>evState()===1},{b:'m12',t:'新キャラ登場！',on:()=>Date.now()<Date.parse('2027-01-11T00:00+09:00')}];
function lobTip(){const T=TIPS.find(t=>t.on());for(const e of document.querySelectorAll('.dk .tip'))e.remove();if(!T||!$('dock'))return;const e=document.createElement('em');e.className='tip';e.textContent=T.t;$(T.b).append(e)}
const dollTick=()=>{if(G.scr==='title'){if(LC.on&&LC.S)dollStep(LC.S)}else if(KV.S)koStep();else if(G.scr==='gacha'&&GD.S&&GA.tab<2&&$('items').hidden)dollStep(GD.S)};
/* ---------- ガチャの画面 ---------- 左で選び、右で引く。通常は金と朱の舞台、イベントは夜の花火。
   真ん中のキャラはさわると動く。左右には前と次のキャラが見えていて、横にすべらせると入れかわる（さわらなければ時間で進む）。通常に大きく出すのは NEWCH（新キャラを足したら、ここを変える） */
const NEWCH=['mend','joro','jaru'],SH={i:0,at:0,k:'',o:0,dr:0,tp:0},GD={S:null,k:''},shList=t=>t?ITEMS.filter(I=>I.event&&!I.reward&&I.ch!==undefined&&I.q==='SSR'):NEWCH.map(id=>ITEMS.find(I=>I.id===id)).filter(Boolean);
let gAt=0;const shFig={},shPic=I=>{if(shFig[I.id])return shFig[I.id];const P=CH[I.ch].pic;if(P&&!P.naturalWidth)return null;return shFig[I.id]=uiFig(I.ch,0,230,270,225/Math.max(150,CH[I.ch].tall))};
const shGo=d=>{SH.i+=d;SH.o+=SH.dr+d;SH.dr=0;SH.at=performance.now()};
swipeOn($('gcv'),x=>{if(GA.tab>1)return;audio();SH.at=performance.now()+2500;const b=padBox($('gcv')),u=x===null?0:(x-b.x)/b.w-.5;if(Math.abs(u)>.15){sfx.cur();return shGo(u<0?-1:1)}if(GD.S)dollHit(GD.S)},d=>{if(GA.tab>1)return;audio();sfx.cur();shGo(d)},d=>{SH.dr=d/(padBox($('gcv')).w*.25);SH.at=performance.now()});
function showcase(w,h,t,ev){const L=shList(ev),N=L.length,k=Math.min(h/262,w/560),now=performance.now();if(!N)return;if(SH.k!==GA.tab){SH.k=GA.tab;SH.i=SH.o=SH.dr=0;SH.at=now;GD.S=null}
 const dt=Math.min(.1,(now-SH.tp)/1000);SH.tp=now;SH.o*=Math.exp(-dt*9);if(Math.abs(SH.o)<.004)SH.o=0;if(!calm&&now-SH.at>4300&&!dollBusy(GD.S))shGo(1);
 const at=n=>L[((SH.i+n)%N+N)%N],C=at(0),X=w*.5,fl=h-51*k,st=w*.25,off=SH.o+SH.dr;if(!GD.S||GD.k!==GA.tab+C.id){GD.k=GA.tab+C.id;GD.S=doll(C.ch)}
 const S=GD.S,T=Math.max(150,CH[C.ch].tall),z0=(fl-14*k)/(T+10);dollCam(S);const z=z0/S.z,ox=-(S.cx-HOME)*z,oy=S.cy*z;
 uiGlow(X,h*.46,h*.62,ev?'#9a6aff':'#fff3b8',ev?.55:.75);uiRays(X,h*.46,h*.7,16,'#ffe9a01c',t*.1);
 /* 足もとの台 */
 for(const[rx,ry,y,a,b]of[[96,15,5,ev?'#2a1a5c':'#8a1410',ev?'#6a4ad0':'#e8a01c'],[82,11,0,ev?'#5a3ab8':'#f0b43a',ev?'#b8d8ff':'#fff0a8']]){path(a,2.5,()=>c.ellipse(X+ox,fl+oy+y*k,rx*k,ry*k,0,0,7));c.strokeStyle=b;c.lineWidth=2.5*k;c.beginPath();c.ellipse(X+ox,fl+oy+(y-1.5)*k,(rx-5)*k,(ry-3)*k,0,0,7);c.stroke()}
 /* となりのキャラ。遠いものから描く */
 if(N>1)for(const n of[-2,2,-1,1]){const q=n+off,A=Math.abs(q);if(A>=1.9||N<3&&Math.abs(n)>1)continue;const M=shPic(at(n));if(!M)continue;const e=Math.min(1,A),hh=(T+4)*z0*lerp(1,.64,e),ww=uiW(M)/uiH(M)*hh,x=X+ox+q*st-ww/2,y=fl+oy-hh+2*k-e*4*k;c.globalAlpha=clamp(1.9-A,0,1);path('#0005',0,()=>c.ellipse(x+ww/2,y+hh-2*k,ww*.24,4*k,0,0,7));c.drawImage(M,x,y,ww,hh);c.globalAlpha*=e*.32;c.drawImage(uiDim(M,ev?'#120a30':'#4a0a08'),x,y,ww,hh);c.globalAlpha=1}
 {const g=S.g;g.VW=w/z;g.VH=h/z;g.cam=S.cx-X/z;g.gy=(fl+oy)/z;const e=Math.min(1,Math.abs(off));c.save();c.scale(z,z);inDoll(S,()=>{timeStop();c.save();if(G.shake>.4)c.translate(rnd(-G.shake,G.shake),rnd(-G.shake,G.shake)*.7);c.translate(-G.cam+off*st/z,G.gy);const m=lerp(1,.64,e);if(e){c.translate(G.f[0].x,0);c.scale(m,m);c.translate(-G.f[0].x,0)}dollWorld();c.restore();if(G.cut)cutin(G.cut,G.gy)});c.restore()}
 if(N>1)for(const d of[-1,1]){const x=X+d*(w/2-17*k),y=fl-52*k;c.fillStyle='#2a080cb0';c.beginPath();c.arc(x,y,13*k,0,7);c.fill();c.strokeStyle='#ffd24a';c.lineWidth=2.6*k;c.lineCap=c.lineJoin='round';c.beginPath();c.moveTo(x-d*3*k,y-5.500*k);c.lineTo(x+d*3*k,y);c.lineTo(x-d*3*k,y+5.500*k);c.stroke()}
 /* 名前の札は、まん中の足もと */
 const y=h-43*k,bw=128*k,a=clamp(1-Math.abs(off)*2.2,0,1);c.fillStyle=ev?'#180a2eee':'#4a0c0cf2';c.strokeStyle='#ffd24a';c.lineWidth=1.8*k;c.beginPath();c.roundRect(X-bw,y,bw*2,39*k,7*k);c.fill();c.stroke();c.globalAlpha=a;
 txt(C.q,X-bw+9*k,y+25*k,15*k,C.q==='SSR'?'#ffe27a':'#e0b0ff','left',4*k);if(!ev){c.fillStyle='#e0281a';c.beginPath();c.roundRect(X+bw-39*k,y+11.500*k,32*k,15*k,4*k);c.fill();txt('NEW',X+bw-23*k,y+23*k,10.500*k,'#fff','center',0)}
 txt(C.name,X,y+18*k,fitZ(C.name,18*k,150*k),'#fff','center',4*k);txt(C.use,X,y+33*k,fitZ(C.use,12*k,144*k),'#ffe9cb','center',2.500*k);c.globalAlpha=1;
 const m=((SH.i%N)+N)%N;for(let i=0;i<N;i++){c.fillStyle=INK;c.beginPath();c.arc(w-12*k-(N-1-i)*13*k,h-12*k,5*k,0,7);c.fill();c.fillStyle=i===m?'#ffd24a':'#ffffff80';c.beginPath();c.arc(w-12*k-(N-1-i)*13*k,h-12*k,(i===m?4:2.700)*k,0,7);c.fill()}
 txt('タップで動く',9*k,h-23*k,11.500*k,'#ffe9cb','left',3.500*k);txt('スライドで切り替え',9*k,h-8*k,11.500*k,'#ffe9cb','left',3.500*k)}
function gachaDraw(){
 if(!$('wview').hidden)return wvDraw();if(GA.tab===2)return mirrorDraw();if(GA.tab===3||!$('items').hidden)return;
 const now=performance.now();if(now-gAt<(dollBusy(GD.S)&&!eco||SH.o||SH.dr?10:30))return;gAt=now;const e=$('gcv'),w=e.clientWidth,h=e.clientHeight;if(!w||!h)return;
 const r=Math.min(2,devicePixelRatio||1),W1=Math.round(w*r),H1=Math.round(h*r);if(e.width!==W1||e.height!==H1){e.width=W1;e.height=H1}
 const o=c;c=e.getContext('2d');c.setTransform(r,0,0,r,0,0);c.lineJoin=c.lineCap='round';(GA.tab===1?stageEv:stageEgg)(w,h,calm?0:now/1000);c=o}
function stageEgg(w,h,t){
 const X=w*.5,Y=h*.46,k=Math.min(h/262,w/560);c.fillStyle=grad(0,h,'#b3170f','#f7a02a');c.fillRect(0,0,w,h);uiRays(X,Y,w,18,'#ffd95a66',t*.08);uiRays(X,Y,w,18,'#fff3b03c',-t*.05);
 uiGlow(X,Y,h*.8,'#fff4c0');path('#ffe27a',0,()=>c.arc(X,Y,h*.43,0,7));path('#fff3c4',0,()=>c.arc(X,Y,h*.395,0,7));uiRays(X,Y,h*.395,24,'#ffe39a',t*.12);
 for(let i=0;i<22;i++){const u=(i*.137+t*(.05+i%5*.012))%1,x=(i*.6180339%1)*w+Math.sin(t+i)*14;c.save();c.translate(x,u*h*1.1-10);c.rotate(t*1.3+i);c.scale(1,Math.cos(t*3+i*2));c.fillStyle=['#fff6c4','#ffd24a','#ff7a4a'][i%3];c.fillRect(-4,-2.5,8,5);c.restore()}
 uiWaves(h*.83,w,h,26*k,'#a81410','#f0b43a');
 showcase(w,h,t,0)}
function stageEv(w,h,t){
 const k=h/330;c.fillStyle='#120a30';c.fillRect(0,0,w,h);uiCover(uiPic('art/festival.webp'),Math.sin(t*.12)*8-10,0,w+20,h,.5,.55);c.fillStyle='#1a0a3a45';c.fillRect(0,0,w,h);
 const H=[48,330,200,275,20];for(let i=0;i<4;i++){const p=(t/2.7+i*.27),n=Math.floor(p),u=p-n,x=w*(.1+((n*.37+i*.29)%1)*.82),y=h*(.12+((n*.53+i*.17)%1)*.22),R=(46+((n*7+i*13)%4)*13)*k*(1-(1-u)**3),a=Math.max(0,1-u*1.12),q=H[(n+i)%5];c.globalCompositeOperation='lighter';uiGlow(x,y,R*1.5,'#8a7aff',a*.22);for(let j=0;j<26;j++){const v=j/26*6.2832,m=j%2?.62:1;c.fillStyle=`hsla(${q+(j%2)*26},100%,${72-14*u}%,${a})`;c.beginPath();c.arc(x+Math.cos(v)*R*m,y+Math.sin(v)*R*m+u*u*20*k,(2.7-1.5*u)*k,0,7);c.fill()}c.globalCompositeOperation='source-over'}
 for(let i=0;i<18;i++){const q=(i*.21+t*.045)%1,sx=(i*.6180339%1)*w+Math.sin(t*.8+i)*18;uiGlow(sx,h*(1-q),(5+i%3*2)*k,['#ffd24a','#ff9ad8','#8fd6ff'][i%3],Math.sin(q*3.14)*.8)}showcase(w,h,t,1)}
/* 左の一覧の絵 */
function shopPics(){if(shopPics.on)return;shopPics.on=1;const e=document.createElement('canvas'),o=c;e.width=480;e.height=260;c=e.getContext('2d');c.lineJoin=c.lineCap='round';c.fillStyle=grad(0,260,'#c4200f','#ffb52a');c.fillRect(0,0,480,260);uiRays(300,130,500,16,'#ffe27a80',.1);uiGlow(300,130,170,'#fff4c0');for(const[x,s]of[[190,1.9],[410,1.9]])goldEgg(x,240,s,(x-300)/700);c.translate(300,232);c.scale(5.2,5.2);hen(0,0,2);c=o;$('gx').style.setProperty('--pic0',`url(${e.toDataURL('image/jpeg',.86)})`)}
function openShop(tab){GA.sure='';audio();sfx.ok();tour=null;GA.on=0;GA.from=G.scr==='quest'?'quest':G.scr==='gacha'?GA.from:'';if(tab===3)GA.back=GA.tab===1?1:0;GA.tab=tab;GA.slot=null;GA.wt=0;GA.n=1;GA.preview=G.pick[0];$('gmsg').textContent='';itemsClose();$('wview').hidden=true;gacha();$('gacha').scrollTop=0;show('gacha')}
function gacha(){
 icons();ITEMS.forEach((_,i)=>{if(!itemImg[i]){itemImg[i]=new Image();itemImg[i].src=itemURL[i]}});
 const T=GA.tab,w=T===2,ex=T===3,ev=T===1,on=activeEvent();$('gacha').className='scr '+(w?'gw':'gm t'+T);$('gbox').hidden=!w;$('gx').hidden=w;$('gtk').innerHTML=w?'':chips(...bag.sl?[0,1,2]:[0,1]);
 $('gexb').hidden=w||ex;$('wlook').hidden=$('woff').hidden=true;if(w)return ward();shopPics();$('shopTitle').textContent=ex?'チケット交換':'ガチャ';
 $('shopTabs').innerHTML=[[0,'たまごガチャ','いつでも引ける'],[1,'いつか、俺が直す。',['もうすぐ開催','1/3 23:59まで','終了しました'][evState()]]].map(([i,n,s])=>`<button type="button" data-tab="${i}" class="p${i}${i===T?' active':''}" role="tab" aria-selected="${i===T}">${i===1?`<img alt="" src="art/full/hanabi.webp">${on?'<em>期間限定</em>':''}`:''}<b>${n}</b><small>${s}</small></button>`).join('');
 $('gst').className='t'+T;$('gcv').hidden=$('ginfo').hidden=$('gtop').hidden=$('gfoot').hidden=ex;$('gex').hidden=!ex;if(ex){exDraw();return}
 $('ginfo').innerHTML=ev?`<img alt="いつか、俺が直す。" src="art/logo.webp">${on?'':`<p>${evState()?'イベントは終了しました':'12/28の20時に始まります'}</p>`}`:'<b>たまごガチャ</b><p>'+(omiOn()?'正月アイテム 1/3 23:59まで':'新キャラ登場中！')+'</p>';
 $('toQuest').hidden=!ev||!on;const n=ev?bag.ef:bag.fr,m=ev?3:5;$('gfrag').innerHTML=`<b>${ev?'限定カケラ':'ユカイナカケラ'}</b><span>${Array.from({length:m},(_,i)=>`<i class="${i<n?'on':''}"></i>`).join('')}</span>かぶると1個。${m}個で${ev?'限定':'通常'}チケット1枚`;
 for(const[id,q,t]of[['gpull',1,'1回引く'],['gpull10',10,'10連']]){$(id).disabled=stock()<q;$(id).firstElementChild.innerHTML=`${t}<small>${TKI(+ev)}${q}枚</small>`}}
/* ---------- 交換 ---------- */
const exMax=()=>activeEvent()?Math.max(0,Math.min(bag.tk>>1,9999-bag.lt)):0;
function exDraw(){const on=activeEvent(),M=exMax(),n=GA.n=clamp(GA.n||1,1,Math.max(1,M)),s=bag.sl;
 $('gex').innerHTML=`<section><h3>通常チケット → 限定チケット</h3><p>${on?`通常2枚で、限定1枚にかえられます。いま ${M}枚までかえられます。`:'イベント中だけかえられます。'}</p><div class="r"><button type="button" class="btn sq" data-x="-" ${n>1&&M?'':'disabled'} aria-label="減らす"><span>−</span></button><span class="eq">${TKI(0)}${n*2} → ${TKI(1)}${n}</span><button type="button" class="btn sq" data-x="+" ${n<M?'':'disabled'} aria-label="増やす"><span>＋</span></button><button type="button" class="btn" data-x="max" ${n<M?'':'disabled'}><span>最大</span></button><button type="button" class="btn hot" data-x="go" ${M?'':'disabled'}><span>交換する</span></button></div></section>
 <section><h3>選択チケット　${s}枚</h3><p>イベントガチャの品を、どれでも1つ選べます。イベントのミッション「無人回送」で1枚もらえます。</p><div class="r"><button type="button" class="btn hot" data-x="sel" ${s?'':'disabled'}><span>${TKI(2)}品を選ぶ</span></button><button type="button" class="btn" data-x="20" ${s?'':'disabled'}><span>${GA.sure==='20'?'もう一度押すと交換':`${TKI(2)}1枚 → ${TKI(1)}10枚`}</span></button></div></section>`}
$('gex').onclick=e=>{const b=e.target.closest('[data-x]');if(!b||b.disabled||G.scr!=='gacha'||GA.tab!==3)return;const x=b.dataset.x,M=exMax();audio();if(x!=='20')GA.sure='';
 if(x==='-'||x==='+'||x==='max'){GA.n=x==='max'?M:clamp(GA.n+(x==='+'?1:-1),1,Math.max(1,M));sfx.cur();return exDraw()}
 if(x==='go'){const n=clamp(GA.n,1,M);if(!M)return;bag.tk-=n*2;bag.lt+=n;GA.n=1;keepBag();sfx.sup();toast(`限定チケットを${n}枚もらいました（いま${bag.lt}枚）`,4000);return gacha()}
 if(x==='sel'){sfx.ok();return itemsOpen(1,1)}
 if(!bag.sl)return;if(GA.sure!=='20'){GA.sure='20';sfx.cur();return exDraw()}GA.sure='';bag.sl--;bag.lt=Math.min(9999,bag.lt+10);keepBag();sfx.sup();toast(`限定チケットを10枚もらいました（いま${bag.lt}枚）`,5000);gacha()};
/* ---------- 排出一覧 ---------- sel は、選択チケットで品を選んでいるとき */
const IT={tab:0,sel:0};
function itemsOpen(t,sel=0){IT.tab=t;IT.sel=sel;GA.sure='';$('items').hidden=false;$('items').scrollTop=0;itemsDraw()}
function itemsClose(){$('items').hidden=true;IT.sel=0;GA.sure=''}
function itemsDraw(){const L=gPool(IT.tab),own=L.filter(({I})=>bag.own.includes(I.id)).length;$('ittl').textContent=IT.sel?'品を選ぶ':'排出一覧';$('itabs').hidden=!!IT.sel;
 $('itabs').innerHTML=[[0,'たまごガチャ'],[1,'イベント']].map(([i,n])=>`<button type="button" data-it="${i}" class="${i===IT.tab?'on':''}" role="tab" aria-selected="${i===IT.tab}">${n}</button>`).join('');$('iown').innerHTML=`<span class="chip">持っている<b>${own}/${L.length}</b></span>`;
 $('glist').innerHTML=['SSR','SR','R','N'].map(q=>{const l=L.filter(({I})=>I.q===q).sort((a,b)=>(a.I.ch===undefined)-(b.I.ch===undefined)||b.I.p-a.I.p);if(!l.length)return'';const g=QC[q][0];
  return`<section><h3 class="${g}">${q}<small>合わせて ${+l.reduce((s,{I})=>s+I.p,0).toFixed(1)}%</small></h3><div class="g">${l.map(({I,i})=>{const h=bag.own.includes(I.id);return`<div class="it ${g}${h?'':' no'}"><img alt="" src="${itemURL[i]}"><div><b>${I.name}</b><small>${IT.sel?I.use:`${I.p}%　${I.use}${I.ny?'・1/3 23:59まで':''}`}</small></div>${h?'<u>✓ 所持</u>':IT.sel?`<button type="button" class="btn${GA.sure===I.id?' hot':''}" data-sel="${I.id}"><span>${GA.sure===I.id?'これに決定':'選ぶ'}</span></button>`:''}</div>`}).join('')}</div></section>`}).join('')}
const gPool=t=>ITEMS.map((I,i)=>({I,i})).filter(({I})=>!I.reward&&I.p>0&&+!!I.event===t);
$('glistb').onclick=()=>{audio();sfx.ok();itemsOpen(GA.tab===1?1:0)};$('itback').onclick=()=>{sfx.cur();itemsClose();if(GA.tab!==2)gacha()};
$('itabs').onclick=e=>{const b=e.target.closest('[data-it]');if(b){sfx.cur();IT.tab=+b.dataset.it;$('items').scrollTop=0;itemsDraw()}};
$('glist').onclick=e=>{const b=e.target.closest('[data-sel]');if(!b||!IT.sel||!bag.sl)return;const I=ITEMS.find(x=>x.id===b.dataset.sel);if(!I||!I.event||bag.own.includes(I.id))return;if(GA.sure!==I.id){GA.sure=I.id;sfx.cur();return itemsDraw()}GA.sure='';bag.sl--;bag.own.push(I.id);delete bag.got['x:'+I.id];if(I.ac)bag.ac=onAc(bag.ac,I.ac);keepBag();sfx.fan();toast(`「${I.name}」を手に入れました！`,5000);if(!bag.sl)itemsClose();else itemsDraw();gacha()};
$('shopTabs').onclick=e=>{const b=e.target.closest('[data-tab]');if(b&&+b.dataset.tab!==GA.tab)openShop(+b.dataset.tab)};
$('toQuest').onclick=()=>{audio();sfx.ok();quest('s')};
$('gexb').onclick=()=>openShop(3);
$('gacha').querySelector('[data-home]').addEventListener('click',e=>{if(GA.tab===3){e.stopImmediatePropagation();return openShop(GA.back||0)}if(GA.tab!==2&&GA.from==='quest'){e.stopImmediatePropagation();GA.from='';sfx.cur();quest()}},true);
/* ---------- 着せ替え：プリセットと、キャラだけ見る ---------- プリセットは bag.ps に {c キャラ, a アクセサリー, s ロビーBGM} で6つまで */
const PSN=6,psOwn=a=>ITEMS.reduce((v,I)=>I.ac&&acHas(a,I.ac)&&bag.own.includes(I.id)?onAc(v,I.ac):v,0),psNow=()=>({c:CH[GA.preview].id,a:bag.ac,s:bag.song,b:bag.lb}),psPic={};
const psImg=p=>{const k=p.c+p.a,P=CH[chOf(p.c)].pic;if(P&&!P.naturalWidth)return faceURL[chOf(p.c)];return psPic[k]||(psPic[k]=uiFig(chOf(p.c),p.a,150,100,78/Math.max(125,CH[chOf(p.c)].tall),['#173054','#663577']).toDataURL('image/jpeg',.86))};
function psDraw(){return`<div class="ps">${Array.from({length:PSN},(_,i)=>{const p=bag.ps[i],k=p&&chOf(p.c)>=0&&p;if(!k)return`<div>${'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>'}<b>プリセット${i+1}</b><button type="button" class="btn" data-ps="s${i}"><span>いまの姿を保存</span></button></div>`;
  const on=psOn(i),has=hasCh(chOf(p.c));return`<div class="${on?'on':''}"><img alt="" src="${psImg(p)}"><b>${CH[chOf(p.c)].name}</b><button type="button" class="btn hot" data-ps="u${i}" ${on||!has?'disabled':''}><span>${on?'使用中':has?'使う':'キャラがない'}</span></button><div class="r2"><button type="button" data-ps="s${i}">${GA.sure==='s'+i?'本当に？':'上書き'}</button><button type="button" data-ps="d${i}">${GA.sure==='d'+i?'本当に？':'消す'}</button></div></div>`}).join('')}</div><p>左で見ているキャラと、アクセサリー、フレーム、ロビーのBGMと背景をまとめて保存します。「使う」を押すと、対戦で使うキャラも変わります。</p>`}
function psDo(k){const i=+k.slice(1),p=bag.ps[i],a=k[0];audio();
 if(a==='u'){if(!p||!hasCh(chOf(p.c)))return;psUse(i);sfx.sup();GA.sure='';toast(`${CH[G.pick[0]].name}の姿にしました`,3000);return ward()}
 if(p&&GA.sure!==k){GA.sure=k;sfx.cur();return ward()}GA.sure='';if(a==='s'){while(bag.ps.length<i)bag.ps.push(0);bag.ps[i]=psNow();toast(`プリセット${i+1}に保存しました`,3000);sfx.ok()}else{bag.ps[i]=0;sfx.cur()}while(bag.ps.length&&!bag.ps.at(-1))bag.ps.pop();keepBag();ward()}
const WVP=[['立ち',{}],['よろこび',{cheer:true}],['パンチ',{act:{k:'p',t:6,dur:18}}],['キック',{act:{k:'k',t:10,dur:28}}],['ジャンプ',{y:-46,vy:-2}],['ガード',{guard:true}]];let wvF=null,wvN=0;
function wvOpen(){audio();sfx.ok();wvN=0;wvF=null;const l=ITEMS.map((I,i)=>({I,i})).filter(({I})=>I.ac&&acHas(bag.ac,I.ac));$('wvl').innerHTML=`<li><b>${CH[GA.preview].name}</b></li>`+(l.length?l.map(({I,i})=>`<li><img alt="" src="${itemURL[i]}">${I.name}</li>`).join(''):'<li>アクセサリーなし</li>');label('wvp','ポーズ：'+WVP[0][0]);koStop();KV.big=0;$('wvk').hidden=!koSee();$('wview').hidden=false}
$('wvk').onclick=()=>{audio();sfx.cur();koStop();koShow()};
$('wlook').onclick=wvOpen;$('wvx').onclick=()=>{sfx.cur();if(KV.S)return koStop();$('wview').hidden=true};$('wvp').onclick=()=>{sfx.cur();wvN=(wvN+1)%WVP.length;wvF=null;label('wvp','ポーズ：'+WVP[wvN][0])};
function wvDraw(){const e=$('wcv'),w=e.clientWidth,h=e.clientHeight;if(!w)return;const r=Math.min(2,devicePixelRatio||1),W1=Math.round(w*r),H1=Math.round(h*r);if(e.width!==W1||e.height!==H1){e.width=W1;e.height=H1}
 const o=c,X=w*(w>h?.56:.5),fl=h*.88;c=e.getContext('2d');c.setTransform(r,0,0,r,0,0);c.lineJoin=c.lineCap='round';if(KV.S){koView(w,h);c=o;return}const zb=Math.min(h*.7/Math.max(150,CH[GA.preview].tall),w*.4/110)*.86;roomBg('w',w,h,fl,zb,X);
 path('#0005',0,()=>c.ellipse(X,fl,h*.24,h*.035,0,0,7));if(!wvF||wvF.ch!==GA.preview){wvF=fighter(GA.preview,0,1);Object.assign(wvF,structuredClone(WVP[wvN][1]))}wvF.ac=bag.ac;const T=Math.max(150,CH[GA.preview].tall),z=Math.min(h*.7/T,w*.4/110);c.save();c.translate(X,fl);c.scale(z,z);draw(wvF);c.restore();
 if(bag.ac&KINF){c.strokeStyle='#ffc62b';c.lineWidth=9;c.strokeRect(4.5,4.5,w-9,h-9);c.strokeStyle='#fff2b8';c.lineWidth=2;c.strokeRect(10,10,w-20,h-20)}if(acHas(bag.ac,NYF))nyFrame(7,7,w-14,h-14);c=o}
/* ---------- 着せ替え ---------- 部位ごとの枠が並ぶ画面。枠を押すと、その部位の持ち物だけが並ぶ。GA.slot は開いている部位（null は一覧、8 はロビーBGM） */
const WS=[[1,'頭','<path d="M4 16h16M6 16c0-8 12-8 12 0M18 16l4 2"/>'],[2,'胴体','<path d="M8 4l-5 4 2 4 2-1v9h10v-9l2 1 2-4-5-4c-2 3-6 3-8 0z"/>'],[5,'手','<path d="M7 12V6m3 5V4m3 7V5m3 7V7M7 12l-2-2-2 2 5 8h7l2-5v-3"/>'],[3,'足・乗り物','<path d="M3 10h18l-2 4H5zM8 18h.1M16 18h.1"/>'],[4,'靴','<path d="M4 6v11h17c0-4-4-4-8-6V6z"/>'],[0,'ペット','<path d="M12 12c-4 0-6 7-2 7h4c4 0 2-7-2-7zM5 10h.1M9 6h.1M15 6h.1M19 10h.1"/>'],[6,'衣装','<path d="M9 5a3 3 0 1 1 3 3v3L3 18h18l-9-7"/>'],[7,'フレーム','<path d="M4 4h16v16H4zM8 8h8v8H8z"/>'],[8,'ロビーBGM','<path d="M9 18V5l10-2v13M9 18a3 2 0 1 1-4 0 3 2 0 0 1 4 0zM19 16a3 2 0 1 1-4 0 3 2 0 0 1 4 0z"/>']];
WS.push([9,'ロビーの背景','<path d="M3 5h18v14H3zM3 16l5-5 4 4 3-3 6 5M16 9h.1"/>']);WS.push([10,'KO演出','<path d="M12 2l2.4 5.6L20 5l-2.6 5.6L22 13l-5.4 1.6L17 21l-5-4-5 4 .4-6.4L2 13l4.6-2.4L4 5l5.6 2.6z"/>']);/* KO演出の欄：正月の品しか無いうちは、1/1の0時まで（持っていなければ）出さない */
const koSee=()=>KOFX.some(K=>!K.ny||nyOn()||bag.own.includes(K.id));
const wSl=s=>slots[s===10?8:s],wMaps=()=>MAPS.map((M,i)=>i).filter(hasMap);
const wIn=s=>I=>s===8?!!I.song:!!I.ac&&slot(I.ac)===wSl(s),wAll=s=>ITEMS.filter(wIn(s)),wOwn=s=>wAll(s).filter(I=>bag.own.includes(I.id)),wNow=s=>s===8?bag.song?ITEMS.find(I=>I.id===bag.song):{id:'',name:'Love U',song:true}:ITEMS.find(I=>I.ac&&slot(I.ac)===wSl(s)&&acHas(bag.ac,I.ac));
const wPic=I=>itemURL[ITEMS.findIndex(x=>x.id===(I.id||'jack'))],wIcon=s=>`<svg viewBox="0 0 24 24" aria-hidden="true">${WS.find(w=>w[0]===s)[2]}</svg>`;
function ward(){
 const s=GA.slot??null,on=G.scr==='gacha'?document.activeElement?.dataset?.k:0;$('shopTitle').textContent='着せ替え';$('wname').textContent=CH[GA.preview].name;$('woff').hidden=!bag.ac;$('wlook').hidden=false;for(const b of $('wtab').children){const v=+b.dataset.w===(GA.wt||0);b.className=v?'on':'';b.setAttribute('aria-selected',v)}if(GA.wt){$('ward').innerHTML=psDraw();return}
 let h='';
 if(s===null){h=`<div class="wg w9${koSee()?' ko':''}">`+WS.filter(([k])=>k!==10||koSee()).map(([k,n])=>{const I=k===9?{name:MAPS[lobMap()].name,q:'N',pic:(mapPics(),mapURL[lobMap()])}:wNow(k),c=k===9?wMaps().length:wOwn(k).length+(k===8?1:0);
   return`<button type="button" class="ws${I?' f '+(QC[I.q]?.[0]||''):''}" data-k="s${k}" aria-label="${n}：${I?I.name:k===10?'ふつう':'なし'}"><em>${n}</em>${I?`<img alt="" src="${I.pic||wPic(I)}">`:wIcon(k)}<b>${I?I.name:k===10?'ふつう':c?'なし':'まだない'}</b><i>${c}</i></button>`}).join('')+'</div>'}
 else if(s===9){mapPics();h=`<div class="wh"><button type="button" class="btn" data-k="back"><span>部位にもどる</span></button><h3>ロビーの背景</h3><small>${wMaps().length}/${MAPS.length}個</small></div><div class="wg wb">`+wMaps().map(i=>`<button type="button" class="wt" data-k="i${i}" aria-pressed="${i===lobMap()}"><img alt="" src="${mapURL[i]}"><b>${MAPS[i].name}</b></button>`).join('')+'</div><p>ガチャやイベントでマップを手に入れると、ここでも選べるようになります。</p>'}
 else{const now=wNow(s),L=wOwn(s),n=WS.find(w=>w[0]===s)[1],t=(id,name,pic,sel,q)=>`<button type="button" class="wt ${QC[q]?.[0]||''}" data-k="i${id}" aria-pressed="${sel}">${pic}<b>${name}</b></button>`;
  h=`<div class="wh"><button type="button" class="btn" data-k="back"><span>部位にもどる</span></button><h3>${n}</h3><small>${L.length}/${wAll(s).length}個</small></div><div class="wg">`+(s===8?t('','Love U',`<img alt="" src="${wPic({})}">`,!bag.song):t('',s===10?'ふつう':'なし',wIcon(s),!now))+L.map(I=>t(I.id,I.name,`<img alt="" src="${wPic(I)}">`,now===I,I.q)).join('')+'</div>'+(L.length?s===6?'<p>「駅長鈴木」は、鈴木だけに出ます。「紋付きはかま」は、どのキャラでも着られます。</p>':s===7?'<p>対戦中とランキングの、顔アイコンに付くフレームです。</p>':s===10?'<p>KOを取ると出ます。「キャラだけ見る」で試せます。</p>':'':'<p>この部位のものは、まだ持っていません。ガチャやイベントで手に入ります。</p>')}
 $('ward').innerHTML=h;if(on)$('ward').querySelector(`[data-k="${on}"]`)?.focus({preventScroll:true})}
$('wtab').onclick=e=>{const b=e.target.closest('[data-w]');if(!b)return;audio();sfx.cur();GA.wt=+b.dataset.w;GA.slot=null;GA.sure='';ward()};$('woff').onclick=()=>{pvBack();bag.ac=0;keepBag();audio();sfx.ok();ward()};
const pvBack=()=>{if(GA.pv0!=null){GA.preview=GA.pv0;GA.pv0=null}};
$('ward').onclick=e=>{const q=e.target.closest('[data-ps]');if(q)return q.disabled?0:psDo(q.dataset.ps);const b=e.target.closest('[data-k]');if(!b||b.disabled)return;const k=b.dataset.k,s=GA.slot;audio();
 if(k==='back'){pvBack();GA.slot=null;sfx.cur();return ward()}
 if(k==='off'){bag.ac=0;keepBag();sfx.ok();return ward()}
 if(k[0]==='s'){GA.slot=+k.slice(1);sfx.cur();GA.pv0=null;ward();return}
 if(s===9){const n=+k.slice(1);if(!hasMap(n))return;bag.lb=n;keepBag();sfx.ok();return ward()}
 const id=k.slice(1),I=id&&ITEMS.find(i=>i.id===id&&bag.own.includes(id));if(id&&!I)return;
 /* 衣装は鈴木だけのもの。着けるときだけ鈴木を見せて、外したり戻ったりしたら、前に見ていたキャラにもどす */
 if(s===6){if(I&&I.id==='eki'){if(GA.preview!==0){GA.pv0=GA.preview;GA.preview=0}}else pvBack()}
 if(s===8)bag.song=id;else bag.ac=I?onAc(bag.ac,I.ac):acOff(bag.ac,wSl(s));keepBag();sfx.ok();music();ward()};
const wTurn=d=>{let i=GA.preview;do i=(i+d+CH.length)%CH.length;while(!hasCh(i));GA.preview=i;GA.pv0=null;audio();sfx.cur();$('wname').textContent=CH[i].name;if(GA.wt)ward()};
$('wprev').onclick=()=>wTurn(-1);$('wnext').onclick=()=>wTurn(1);
$('gacha').querySelector('[data-home]').addEventListener('click',e=>{if(GA.tab===2&&GA.slot!=null){e.stopImmediatePropagation();pvBack();GA.slot=null;sfx.cur();ward()}},true);
function draw1(){nyOpen();let x=Math.random()*100;for(let i=0;i<ITEMS.length;i++)if(eligible(ITEMS[i])&&(x-=ITEMS[i].p)<0)return i;throw Error('排出率')}
$('gpull').onclick=()=>{if(!['spin','gacha'].includes(G.scr)||!stock()||G.scr==='spin'&&SP.t<SP.e)return;audio();
 const i=draw1(),I=ITEMS[i],dup=bag.own.includes(I.id);if(GA.tab===1)bag.lt--;else bag.tk--;bag.cn.pull++;
 let m;if(dup){const L=GA.tab===1;m=frag()?L?'限定カケラ3個で限定チケット +1':'カケラ5個で通常チケット +1':L?'限定カケラ +1（'+bag.ef+'/3）':'ユカイナカケラ +1'}else{bag.own.push(I.id);delete bag.got['x:'+I.id];if(I.ac)bag.ac=onAc(bag.ac,I.ac);m=I.song?'着せ替えでロビーBGMに設定できます':I.ac?'装備しました。着せ替えで変更できます':I.map?'マップ選びで使えます':'キャラ選択で使えます！'}
 keepBag();$('gmsg').textContent='';$('gacha').scrollTop=0;spin(i,dup,m)};
const rmBg={};
function roomBg(id,w,h,fl,k,X){
 const m=lobMap(),q=rmBg[id]=rmBg[id]||{e:document.createElement('canvas'),at:-1e9},e=q.e,r=c.getTransform().a,now=performance.now(),key=[m,w,h,fl,k,X].join();
 if(q.key!==key||now-q.at>(calm?5000:66)){if(q.key!==key||e.width!==Math.round(w*r)){e.width=Math.round(w*r);e.height=Math.round(h*r)}q.key=key;q.at=now;const o=c,g={VW:G.VW,VH:G.VH,cam:G.cam};c=e.getContext('2d');c.setTransform(r*k,0,0,r*k,0,0);c.lineJoin=c.lineCap='round';G.VW=w/k;G.VH=h/k;G.cam=W/2-X/k;try{MAPS[m].draw(fl/k)}finally{Object.assign(G,g);c=o}}
 c.drawImage(e,0,0,w,h)}
function mirrorDraw(){const old=c;c=$('mirror').getContext('2d');c.setTransform(2,0,0,2,0,0);roomBg('m',280,190,170,.72,140);path('#0004',0,()=>c.ellipse(140,170,40,5,0,0,7));c.translate(0,170);c.scale(.84,.84);const f=fighter(GA.preview,167,1);f.ac=bag.ac;draw(f);if(acHas(bag.ac,NYF)){c.setTransform(2,0,0,2,0,0);nyFrame(5,5,270,180)}if(bag.ac&KINF){c.setTransform(2,0,0,2,0,0);c.strokeStyle='#ffc62b';c.lineWidth=7;c.strokeRect(3.5,3.5,273,183)}c=old}

/* ---------- ガチャの演出 ---------- 画面いっぱいに見せる。結果は引いた時に決まって保存してあり、ここは見せるだけ
   卵は割れるまで、どのレア度でも同じ白。sure（SR以上確定）は SR と SSR のときだけ出る：1 雷、2 カットイン、3 金のにわとり。出ないこともある
   t の区切り：LAY 産む、EGG 卵が真ん中に来る、c ひびが入り始める、h 割れる、e ボタンを出す */
const SP={i:0,t:0,q:'N',ps:[]},LAY=52,EGG=150;
sfx.beat=()=>{tone(95,52,.14,'sine',.42);tone(78,44,.16,'sine',.34,.16)};sfx.pop=()=>{tone(300,900,.1,'sine',.2);noise(.06,2400,.12)};sfx.crk=()=>{noise(.09,3800,.4);tone(900,380,.07,'square',.06)};
sfx.sure=()=>{for(const[i,f]of[523,659,784,1047,1319].entries())tone(f,f*1.01,.2,'square',.07,i*.055);noise(.5,5000,.12)};
/* 花火（イベントガチャ）：hup 打ち上げ（s 秒かけて昇る）、hsm 遠くで開く、hbig 正面で大きく開く、kira 金の光 */
sfx.hup=(s=.37,v=.035)=>{tone(430,1750,s,'sine',v*2.2);tone(436,1790,s,'triangle',v);noise(s,2600,v*.7)};
sfx.hsm=(p=1)=>{tone(150*p,42,.3,'sine',.3);noise(.3,900*p,.3);for(let i=0;i<5;i++)noise(.03,6500,.07,.14+i*.055+Math.random()*.03)};
sfx.hbig=()=>{tone(120,30,.75,'sine',.4);tone(70,28,.9,'triangle',.2);noise(.22,3200,.26);noise(1,620,.42);for(let i=0;i<16;i++)noise(.035,5200+Math.random()*2600,.13*(1-i/20),.24+i*.052+Math.random()*.035)};
sfx.kira=(n=0)=>{for(const[i,f]of[1319,1760,2349].entries())tone(f*2**(n/6),f*2**(n/6),.22,'sine',.09,i*.045);noise(.12,7000,.06)};
sfx.get=()=>{tone(660,664,.1,'square',.08);tone(880,884,.22,'square',.08,.1)};
sfx.fan=()=>{for(const[i,f]of[523,659,784,1047].entries()){tone(f,f,.16,'square',.08,i*.1);tone(f/2,f/2,.16,'triangle',.14,i*.1)}for(const f of[1047,1319,1568])tone(f,f,.7,'triangle',.1,.42)};
sfx.fan2=()=>{noise(.8,2600,.4);for(const[i,f]of[392,523,659,784,1047,1319].entries()){tone(f,f,.15,'square',.09,i*.085);tone(f/2,f/2,.15,'sawtooth',.06,i*.085)}for(const f of[1047,1319,1568,2093])tone(f,f*1.003,1.2,'triangle',.1,.54);tone(131,131,1.2,'sawtooth',.09,.54)};
const duck=v=>{if(bg&&ac)bg.gain.setTargetAtTime(loud()*v,ac.currentTime,.12)};
function spin(i,dup,m){const I=ITEMS[i],hi=I.q==='SR'||I.q==='SSR',sure=hi&&Math.random()<(I.q==='SSR'?.85:.6)?1+dice(3):0,tease=!sure&&Math.random()<(hi?.8:.3);
 const c0=EGG+(sure?118:tease?56:0),h=c0+74;Object.assign(SP,{i,dup,m,q:I.q,hi,sure,tease,t:0,c:c0,h,e:h+(I.q==='SSR'?130:I.q==='SR'?86:52),ps:[],sh:0,face:dice(4),ten:null,f:I.ch!==undefined?fighter(I.ch,0,1):null});if(SP.f)SP.f.ac=0;
 $('ten').hidden=true;$('sprow').hidden=true;$('spskip').hidden=false;document.activeElement?.blur?.();$('toast').hidden=true;duck(.3);sfx.ok();show('spin')}
function spinSkip(){if(G.scr!=='spin'||SP.t<18||SP.t>=SP.h-1)return;SP.t=SP.h-1}
$('spin').onclick=e=>{if(!e.target.closest('#sprow'))spinSkip()};
$('spback').onclick=()=>{sfx.cur();gacha();show('gacha')};$('spmore').onclick=()=>{if(SP.ten)$('gpull10').onclick();else if(stock())$('gpull').onclick()};
/* ---------- 10連と選択チケット ---------- */
const QR=q=>['N','R','SR','SSR'].indexOf(q);
/* 1枚ぶん引いて、持ち物に入れる（演出は別） */
/* かぶり：イベントガチャは限定カケラ3個で限定チケット、ほかはユカイナカケラ5個で通常チケット。チケットになったら 1 を返す */
function frag(){if(GA.tab===1){if(++bag.ef<3)return 0;bag.ef=0;bag.lt=Math.min(9999,bag.lt+1);return 1}if(++bag.fr<5)return 0;bag.fr=0;bag.tk=Math.min(9999,bag.tk+1);return 1}
const FRN=()=>GA.tab===1?'限定カケラ':'カケラ';
function pull1(){const i=draw1(),I=ITEMS[i],dup=bag.own.includes(I.id);if(GA.tab===1)bag.lt--;else bag.tk--;bag.cn.pull++;let up=0;
 if(dup)up=frag();else{bag.own.push(I.id);delete bag.got['x:'+I.id];if(I.ac)bag.ac=onAc(bag.ac,I.ac)}return{i,dup,up}}
$('gpull10').onclick=()=>{if(!['spin','gacha'].includes(G.scr)||stock()<10||G.scr==='spin'&&SP.t<SP.e)return;audio();const L=Array.from({length:10},pull1);keepBag();$('gmsg').textContent='';$('gacha').scrollTop=0;
 const b=L.reduce((a,x)=>QR(ITEMS[x.i].q)>QR(ITEMS[a.i].q)||QR(ITEMS[x.i].q)===QR(ITEMS[a.i].q)&&a.dup&&!x.dup?x:a);spin(b.i,b.dup,'');SP.ten=L;SP.e+=34};
function tenShow(){const L=SP.ten,up=L.reduce((s,x)=>s+x.up,0),nw=L.filter(x=>!x.dup).length;$('ten').innerHTML=`<h2>10連の結果</h2><ol>${L.map(({i,dup})=>{const I=ITEMS[i];return`<li class="${QC[I.q][0]}"><i>${I.q}</i><img alt="" src="${itemURL[i]}"><b>${I.name}</b>${dup?'<s>カケラ</s>':'<u>NEW</u>'}</li>`}).join('')}</ol><p>新しい品 ${nw}個　${FRN()} +${10-nw}${up?`　${GA.tab===1?'3個そろって、限定':'5個そろって、通常'}チケット +${up}`:''}</p>`;$('ten').hidden=false}
/* 選択チケット：イベントガチャの品を1つ選べる。限定チケット10枚にもかえられる（逆はできない） */
/* 飛び散るもの。k：s 殻、c 紙ふぶき、* 光 */
function flick(n,k,v,cols,x=0,y=0){for(let i=0;i<n;i++){const a=Math.random()*6.2832,p=v*rnd(.35,1);SP.ps.push({k,x,y,vx:Math.cos(a)*p,vy:Math.sin(a)*p-(k==='s'?2.5:0),r:rnd(0,6),w:rnd(-.25,.25),z:rnd(.6,1.4),col:cols[i%cols.length],t:0,life:k==='c'?rnd(120,220):rnd(34,70)})}}
function spinTick(){
 const S=SP,t=++S.t,Q=QC[S.q],calmly=v=>{if(!calm)S.sh=Math.max(S.sh,v)};G.frame++;S.sh*=.88;if(S.f)S.f.nun+=.07;
 for(const p of S.ps){p.t++;p.x+=p.vx;p.y+=p.vy;p.r+=p.w;if(p.k==='s')p.vy+=.32;else if(p.k==='c'){p.vx*=.96;p.vy=p.vy*.95+.06;p.x+=Math.sin(p.t*.09+p.r)*.5}else{p.vx*=.93;p.vy*=.93}}S.ps=S.ps.filter(p=>p.t<p.life);
 /* 通常は、にわとりが産む音。イベントは、evSpin の花火が昇る・開くコマに合わせる */
 if(GA.tab===1){if(t===1)sfx.hup(LAY/60,.05);if(HNB.some(h=>t===h[1]))sfx.hup();const o=HNB.find(h=>t===h[1]+22);if(o)sfx.hsm(.85+o[3]/700);if(t===LAY){sfx.hbig();calmly(7)}}
 else{if(t<LAY&&t%7===3)sfx.cur();if(t===LAY)sfx.pop()}
 if(t===96||t===116||t===136){sfx.beat();calmly(3)}
 if(S.sure){const u=t-EGG;if(S.sure===1){if(u===8||u===30||u===50){sfx.thun();calmly(11);flick(16,'*',9,['#fff','#ffe76a','#b9a5ff'])}}else if(S.sure===2){if(u===6){sfx.warp();calmly(5)}}else if(u===8||u===22||u===36){GA.tab===1?sfx.kira((u-8)/14):sfx.beat();flick(12,'*',8,['#fff36b','#ffc62b','#fff'])}
  if(u===58){sfx.sure();calmly(10);flick(34,'*',11,['#fff36b','#ffc62b','#fff'])}}
 if(S.tease&&(t===EGG+6||t===EGG+26)){sfx.beat();calmly(5)}
 for(const[n,z]of[[0,4],[20,6],[38,9]])if(t===S.c+n){sfx.crk();calmly(z);flick(5+n/6|0,'s',4,['#fffaf0','#e6d3b8'],rnd(-20,20),rnd(-30,20))}
 if(t===S.h){$('spskip').hidden=true;duck(.55);calmly(S.q==='SSR'?20:S.q==='SR'?13:6);flick(S.hi?34:20,'s',11,['#fffaf0','#f3e4cc','#e6d3b8']);flick(S.q==='SSR'?70:S.q==='SR'?46:18,'*',S.hi?15:9,[Q[1],Q[2],'#fff']);S.q==='SSR'?sfx.fan2():S.q==='SR'?sfx.fan():S.q==='R'?sfx.get():sfx.ok()}
 if(S.hi&&t>S.h+20&&t<S.h+(S.q==='SSR'?150:70)&&t%(S.q==='SSR'?4:7)===0){const w=G.VW*.55;flick(S.q==='SSR'?4:3,'c',2,S.q==='SSR'?['#ffc62b','#fff36b','#d92e1c','#7fd0ff','#8fe89a','#d79cff']:['#d79cff','#fff','#7fd0ff','#ffc62b'],rnd(-w,w),-G.VH*.55)}
 if(t===S.e){duck(1);if(S.ten)tenShow();const nd=S.ten?10:1;$('spmore').disabled=stock()<nd;label('spmore',stock()>=nd?`${S.ten?'もう10連':'もう1回引く'}（あと${stock()}枚）`:'チケットがたりません');$('sprow').hidden=false}
}
function eggShape(z,crack,glow){
 if(glow>0){const g=c.createRadialGradient(0,0,10,0,0,95*z);g.addColorStop(0,'#fff8d8');g.addColorStop(1,'#fff8d800');c.globalAlpha=glow;c.fillStyle=g;c.fillRect(-100*z,-100*z,200*z,200*z);c.globalAlpha=1}
 c.save();c.scale(z,z);c.translate(0,27);path('#fffaf0',3,()=>{c.moveTo(-22,-14);c.bezierCurveTo(-24,-42,-11,-60,0,-60);c.bezierCurveTo(11,-60,24,-42,22,-14);c.bezierCurveTo(21,4,-21,4,-22,-14)});path('#e9d9c3',0,()=>{c.moveTo(18,-34);c.bezierCurveTo(24,-10,14,2,-6,0);c.bezierCurveTo(12,-4,19,-16,18,-34)});path('#fff',0,()=>c.ellipse(-9,-43,3.5,7,.5,0,7));
 if(crack>0){for(const[w,col]of[[5,'#fff36b'],[2,INK]]){c.strokeStyle=col;c.lineWidth=w;c.globalAlpha=w>4?.8:1;c.beginPath();c.moveTo(-21,-27);const n=crack*8;for(let i=1;i<=8&&i<=n;i++)c.lineTo(-21+i*5.25,-27+(i%2?-8:6));if(crack>.5){c.moveTo(-5,-34);c.lineTo(-9,-45);c.lineTo(-3,-51)}if(crack>.8){c.moveTo(6,-21);c.lineTo(11,-10);c.lineTo(5,-4)}c.stroke()}c.globalAlpha=1}
 c.restore()}
function zigzag(x0,y0,x1,y1,w){for(const[k,col]of[[w*2.4,'#8a7aff'],[w,'#fff']]){c.strokeStyle=col;c.lineWidth=k;c.beginPath();c.moveTo(x0,y0);for(let i=1;i<=7;i++)c.lineTo(lerp(x0,x1,i/7)+(i<7?Math.sin(i*7.3+x0)*24:0),lerp(y0,y1,i/7));c.stroke()}}
/* イベントの演出：花火が上がって、開いた中から卵がおりてくる。HNB は小さい花火の [横の位置, 上がり始め, 高さ, 色]。22コマ後に開く */
const HNB=[[.2,2,.3,200],[.8,12,.26,330],[.32,24,.18,20],[.7,32,.34,265]];
function evSpin(X,k,t){const{VW,VH}=G,gd=SP.sure===3,top=VH*.2;c.fillStyle='#120a30';c.fillRect(-30,-30,VW+60,VH+60);uiCover(uiPic('art/festival.webp'),-30,-30,VW+60,VH+60,.5,.6);c.fillStyle='#120a3070';c.fillRect(-30,-30,VW+60,VH+60);c.globalCompositeOperation='lighter';
 const boom=(x,y,u,R,hue,n)=>{if(u<=0||u>=1)return;const r=R*(1-(1-u)**3),a=1-u;uiGlow(x,y,r*1.4,gd?'#ffc84a':'#8a7aff',a*.45);for(let j=0;j<n;j++){const v=j/n*6.2832,m=[1,.72,.42][j%3];c.fillStyle=`hsla(${hue+j%3*22},100%,${60+12*a}%,${a})`;c.beginPath();c.arc(x+Math.cos(v)*r*m,y+Math.sin(v)*r*m+u*u*26*k,(4.2-2.4*u)*k,0,7);c.fill()}},up=(x,y0,y1,u)=>{if(u<0||u>1)return;const y=lerp(y0,y1,1-(1-u)**2);for(let i=0;i<9;i++)uiGlow(x+Math.sin((u*30+i)*.9)*2*k,y+i*9*k,(9-i*.8)*k,'#ffd98a',.8-i*.085)};
 for(const[x,t0,y,hue]of HNB){up(VW*x,VH*.8,VH*y,(t-t0)/22);boom(VW*x,VH*y,(t-t0-22)/46,95*k,gd?44:hue,36)}
 up(X,VH*.84,top,t/LAY);boom(X,top,(t-LAY)/62,230*k,gd?44:50,72);c.globalCompositeOperation='source-over'}
function spinScene(){
 const S=SP,t=S.t,{VW,VH}=G,k=Math.min(1.35,VH/320,VW/520),X=VW/2,Y=VH*.46,Q=QC[S.q],I=ITEMS[S.i],fl=VH*.8;c.save();if(S.sh>.4)c.translate(rnd(-S.sh,S.sh),rnd(-S.sh,S.sh)*.7);
 if(t<S.h){
  if(GA.tab===1)evSpin(X,k,t);else{rays(X,Y,'#d8401c','#ffd04a90',18);uiGlow(X,Y,230*k,'#fff0b0',.8);uiWaves(fl-8*k,VW,VH,34*k,'#a81410','#f0b43a')}
  /* だんだん暗くなり、卵だけに光が当たる */
  const d=clamp((t-88)/50,0,1);if(d>0){const g=c.createRadialGradient(X,Y,40*k,X,Y,250*k);g.addColorStop(0,`rgba(34,9,20,${.12*d})`);g.addColorStop(1,`rgba(20,5,14,${.93*d})`);c.fillStyle=g;c.fillRect(-30,-30,VW+60,VH+60);c.fillStyle=`rgba(255,240,200,${.13*d})`;c.beginPath();c.moveTo(X-26,-30);c.lineTo(X+26,-30);c.lineTo(X+120*k,VH+30);c.lineTo(X-120*k,VH+30);c.fill()}
  const u=t-EGG;
  if(t<120&&GA.tab!==1){const z=4.1*k,j=t<LAY?Math.sin(t*1.5)*(2+t*.07):0,run=Math.max(0,t-LAY-12),hop=t>=LAY&&t<LAY+16?Math.sin((t-LAY)/16*Math.PI)*34*k:0;c.save();c.translate(X+j-run*run*.16-run*2,fl-hop);c.scale(-z,z*(t<LAY?1+.07*Math.sin(t*.8):1));if(S.sure===3){const g=c.createRadialGradient(0,-18,4,0,-18,44);g.addColorStop(0,'#fff36bd0');g.addColorStop(1,'#fff36b00');c.fillStyle=g;c.fillRect(-46,-62,92,92)}hen(0,0,2);if(S.sure===3){c.translate(0,-Math.abs(Math.sin(G.frame*.06+3.4))*3);c.globalCompositeOperation='multiply';path('#ffc400',0,()=>{c.moveTo(-17,-6);c.quadraticCurveTo(-22,-24,-13,-22);c.quadraticCurveTo(-4,-14,4,-20);c.quadraticCurveTo(4,-36,14,-34);c.quadraticCurveTo(22,-31,18,-16);c.quadraticCurveTo(16,2,0,2);c.quadraticCurveTo(-14,2,-17,-6)});c.globalCompositeOperation='source-over'}c.restore()}
  if(t>=LAY){const e=ease(t-LAY-8,34),z=lerp(.9,2.75,e)*k,y=lerp(GA.tab===1?VH*.2:fl-24*k,Y,e),b=[96,116,136].reduce((m,n)=>Math.max(m,1-Math.abs(t-n-3)/9),0),q=clamp((t-S.c)/56,0,1),hold=t>S.c+56,shk=hold?0:t>S.c?Math.sin(t*1.7)*.05*(1+q*2):S.tease&&u>4?Math.sin(t*1.3)*.1:0;
   c.save();c.translate(X+(hold?rnd(-1.5,1.5):0),y);c.rotate(shk+(t<LAY+40?(1-e)*-2.4:0));const w=z*(1+Math.max(0,b)*.07+(hold?.05*(t-S.c-56)/18:0));eggShape(w,q,hold?.95:q*.7+Math.max(0,b)*.25);c.restore()}
  if(S.tease&&u>4&&u<46)txt('…！？',X+92*k,Y-62*k,40*k*Math.min(1,(u-4)/6),'#fffaf0','left',9*k);
  if(S.sure&&u>=0){
   if(S.sure===1){for(const n of[8,30,50])if(u>=n&&u<n+9){c.fillStyle=`rgba(200,190,255,${calm?.12:.42*(1-(u-n)/9)})`;c.fillRect(-30,-30,VW+60,VH+60);zigzag(X+(n===8?-150:n===30?150:0)*k,-20,X+(n===50?0:n===8?-34:34)*k,Y-(n===50?70:20)*k,6*k)}}
   if(S.sure===2&&u>4&&u<60){const e=ease(u-4,12),o=clamp((u-50)/10,0,1),h=118*k,C=CH[S.face],f=fighter(S.face,0,1);f.ac=0;c.save();c.translate((1-e)*-VW+o*VW,0);path(C.col,5,()=>{c.moveTo(-20,Y-h/2+16);c.lineTo(VW+20,Y-h/2-16);c.lineTo(VW+20,Y+h/2-16);c.lineTo(-20,Y+h/2+16);c.closePath()});c.save();c.beginPath();c.rect(-20,Y-h/2-4,VW+40,h+8);c.clip();streaks('#ffffff30');const z=2.5*k;c.translate(VW*.3,Y+h*.5+(C.tall-62)*z);c.scale(z,z);draw(f);c.restore();txt('こ、これは…！？',VW*.45,Y+13*k,fitZ('こ、これは…！？',44*k,VW*.5),'#fffaf0','left',10*k);c.restore()}
   if(u>=58){const e=clamp((u-58)/9,0,1),z=lerp(2.6,1,e*e),o=clamp((u-108)/10,0,1);c.save();c.globalAlpha=e*(1-o);c.translate(X,VH*.93);c.rotate(-.03);c.scale(z,z);const w=fitZ('SR以上 確定！',62*k,VW*.8),p=u*.12;txt('SR以上 確定！',0,0,w,`hsl(${46+Math.sin(p)*8} 100% ${64+Math.sin(p*2)*10}%)`,'center',14*k);c.restore();c.globalAlpha=1}}
  if(t>S.h-5){c.fillStyle=`rgba(255,255,255,${(t-S.h+5)/5*(calm?.5:1)})`;c.fillRect(-30,-30,VW+60,VH+60)}
 }else{
  const u=t-S.h,R=S.q==='SSR',B={N:['#c98d5b','#e0a36a70'],R:['#2f7fc0','#7fd0ff60'],SR:['#5a2596','#d79cff60'],SSR:['#d99000','#fff36b80']}[S.q];rays(X,Y,B[0],B[1],S.hi?18:12);
  if(R){c.save();c.translate(X,Y);c.rotate(-G.frame*.006);for(let i=0;i<9;i++){c.rotate(6.2832/9);c.fillStyle=`hsla(${i*40+G.frame*2} 95% 65% / .28)`;c.beginPath();c.moveTo(0,0);c.lineTo(-VW*.07,-VW);c.lineTo(VW*.07,-VW);c.fill()}c.restore()}
  if(S.hi){const g=c.createRadialGradient(X,Y,10,X,Y,190*k);g.addColorStop(0,'#ffffffd0');g.addColorStop(1,'#ffffff00');c.fillStyle=g;c.fillRect(X-200*k,Y-200*k,400*k,400*k);for(let i=0;i<2;i++){const r=(u*3.2+i*95)%190;c.globalAlpha=clamp(1-r/190,0,1)*.7;c.strokeStyle='#fff';c.lineWidth=5;c.beginPath();c.arc(X,Y,r*k,0,7);c.stroke()}c.globalAlpha=1}
  const D=R?26:S.q==='SR'?12:4,v=clamp((u-D)/15,0,1),z=v*(1+.34*Math.sin(v*Math.PI));
  if(v>0){c.save();
   if(S.f){const C=CH[I.ch],s=Math.min(1.5,VH*.6/Math.max(140,C.tall)*z);S.f.cheer=u>50;c.translate(X,Y+VH*.235);c.scale(s,s);path('#00000040',0,()=>c.ellipse(0,2,46,8,0,0,7));draw(S.f)}
   else{const W2=(I.map!==undefined?92:60)*k,H2=(I.map!==undefined?56:60)*k;c.translate(X,Y-6*k+Math.sin(G.frame*.05)*3);c.scale(z,z);path(Q[1],6,()=>c.roundRect(-W2-7*k,-H2-7*k,(W2+7*k)*2,(H2+7*k)*2,11));c.save();c.beginPath();c.roundRect(-W2,-H2,W2*2,H2*2,6);c.clip();const M=itemImg[S.i];if(M&&M.complete&&M.naturalWidth){const q=Math.max(W2*2/M.naturalWidth,H2*2/M.naturalHeight);c.drawImage(M,-M.naturalWidth*q/2,-M.naturalHeight*q/2,M.naturalWidth*q,M.naturalHeight*q)}c.restore()}
   c.restore()}
  const r=clamp((u-D-12)/9,0,1);if(r>0){const zz=lerp(3,1,r*r);c.save();c.globalAlpha=r;c.translate(X-Math.min(190*k,VW*.33),VH*.27);c.rotate(-.1);c.scale(zz,zz);const w=(S.q.length>2?74:88)*k;txt(S.q,0,0,w,R?`hsl(${G.frame*3} 95% 66%)`:Q[1],'center',18*k);c.restore();c.globalAlpha=1}
  const n=ease(u-D-16,12);if(n>0){c.globalAlpha=n;const y=Math.min(VH*.755,VH-(60+(parseFloat(getComputedStyle(probe).paddingBottom)||0))*VW/(L.rot?innerHeight:innerWidth)-33*k);plate(-40,y-31*k,VW+80,40*k,'#22090ae0',0);txt(I.name,X,y,fitZ(I.name,31*k,VW*.62),'#fffaf0','center',8*k);txt(S.dup?(GA.tab===1?'限定カケラ +1':'ユカイナカケラ +1'):'NEW！',X+Math.min(200*k,VW*.36),VH*.27,fitZ(S.dup?(GA.tab===1?'限定カケラ +1':'ユカイナカケラ +1'):'NEW！',(S.dup?20:34)*k,VW*.27),S.dup?'#ffe0b0':'#fff36b','center',8*k);const m=S.m.split('\n');txt(m[m.length-1],X,y+27*k,fitZ(m[m.length-1],15.5*k,VW*.86),'#fffaf0','center',6);c.globalAlpha=1}
  const f=R?Math.max(1-u/12,u>D-2&&u<D+10?.8*(1-(u-D+2)/12):0):1-u/12;if(f>0){c.fillStyle=`rgba(255,255,255,${f*(calm?.5:1)})`;c.fillRect(-30,-30,VW+60,VH+60)}
 }
 for(const p of S.ps){const a=clamp((p.life-p.t)/14,0,1);c.save();c.globalAlpha=a;c.translate(X+p.x*k,Y+p.y*k);c.rotate(p.r);if(p.k==='s')path(p.col,2,()=>{c.moveTo(-7*p.z,4*p.z);c.lineTo(-2*p.z,-7*p.z);c.lineTo(8*p.z,-2*p.z);c.lineTo(3*p.z,6*p.z);c.closePath()});else if(p.k==='c'){c.fillStyle=p.col;c.scale(1,Math.cos(p.t*.13));c.fillRect(-4*p.z,-2.5*p.z,8*p.z,5*p.z)}else{c.fillStyle=p.col;c.beginPath();for(let i=0;i<4;i++){c.rotate(Math.PI/2);c.moveTo(0,-7*p.z);c.lineTo(1.6*p.z,0);c.lineTo(-1.6*p.z,0)}c.fill()}c.restore()}
 c.globalAlpha=1;c.restore();if(t>24&&t<S.h&&t<EGG)txt('タップで早送り',G.sl+16,VH-14,13,'#fffaf0b0','left',4)}
$('m12').onclick=()=>openShop(0);

$('m13').onclick=()=>{audio();sfx.ok();$('toast').hidden=true;mOld=false;missions(true);$('mis').scrollTop=0;show('mis')};$('m14').onclick=()=>{audio();sfx.ok();giftbox();show('gift')};
for(const b of document.querySelectorAll('[data-home]'))b.onclick=()=>{sfx.cur();GA.on=0;if(misOn){misOn=false;$('mis').hidden=true;return}title()};
$('rmis').onclick=()=>{audio();sfx.ok();misOn=true;missions(true);$('mis').hidden=false;$('mis').scrollTop=0};
