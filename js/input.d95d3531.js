/* ---------- キー設定 ---------- 1P は KEY[0]、2P は KEY[1]。{動き: キー}。端末に eggkeys で保存する。K1・K2 は「キー→動き」の表で、ここから作る */
const KACT=[['l','左へ動く'],['r','右へ動く'],['u','ジャンプ'],['g','ガード'],['p','パンチ'],['k','キック'],['s','技'],['x','必殺'],['d','ダッシュ']],KDEF=[K1,K2].map(K=>Object.fromEntries(Object.entries(K).map(([c,a])=>[a,c])));
let KEY=KDEF.map(o=>({...o})),kwait=null;
/* 使えないキー：もどる・画面の切りかえ・ブラウザーの操作に使うもの */
const kbad=c=>!/^[A-Za-z0-9]{1,24}$/.test(c)||/^(Escape|Tab|F\d+|Control|Alt|Meta|OS|ContextMenu|CapsLock|Unidentified|Process)/.test(c);
const kname=c=>({ArrowLeft:'←',ArrowRight:'→',ArrowUp:'↑',ArrowDown:'↓',Space:'スペース',Enter:'Enter',ShiftLeft:'左Shift',ShiftRight:'右Shift',Backspace:'BS',Comma:'、',Period:'。',Slash:'/',Semicolon:';',Quote:"'",BracketLeft:'[',BracketRight:']',Minus:'-',Equal:'=',Backquote:'`',Backslash:'\\',IntlRo:'ろ',IntlYen:'￥',Convert:'変換',NonConvert:'無変換',KanaMode:'かな'})[c]||c.replace(/^(Key|Digit)/,'').replace(/^Numpad/,'テンキー');
function kset(){for(const[i,K]of[K1,K2].entries()){for(const c in K)delete K[c];for(const[a]of KACT)K[KEY[i][a]]=a}$('hkey').innerHTML=KEY.map((o,i)=>`${i+1}P：`+KACT.map(([a,n])=>`${kname(o[a]).replace(/[&<>]/g,'')} ${n}`).join('、')).join('<br>')+'<br>左右の2度押しでもダッシュできます。技と必殺は、ジャンプ中も出せます。ひとりのときは、どちらのキーでも動かせます。キーは設定の「キー・パッド」で変えられます'}
try{const v=JSON.parse(localStorage.eggkeys||'null'),l=v&&[0,1].flatMap(i=>KACT.map(([a])=>v[i]&&v[i][a]));if(l&&l.every(c=>typeof c==='string'&&!kbad(c))&&new Set(l).size===l.length)KEY=[0,1].map(i=>Object.fromEntries(KACT.map(([a])=>[a,v[i][a]])))}catch(e){}
kset();
const ksay=t=>{$('kcmsg').textContent=t};
function kdraw(){$('kclist').innerHTML='<b></b><b>1P</b><b>2P</b>'+KACT.map(([a,n])=>`<span>${n}</span>`+[0,1].map(i=>{const w=kwait&&kwait[0]===i&&kwait[1]===a;return`<button type="button" class="btn${w?' hot':''}" data-p="${i}" data-a="${a}" aria-label="${i+1}P ${n}：${w?'入力待ち':kname(KEY[i][a])}"><span>${w?'キーを押す':kname(KEY[i][a]).replace(/[&<>]/g,'')}</span></button>`}).join('')).join('')}
function kopen(){kwait=null;ksay('変えたい所を押してから、使いたいキーを押してください');kdraw();padTell();show('keyc');$('keyc').scrollTop=0}
/* スマホでは、パッドの説明を先に出す（外付けのキーボードより、つなぐ人が多いため） */
if(coarse)$('keyc').querySelector('.in').prepend($('kcpad').parentNode);
$('mkey').onclick=()=>{audio();sfx.ok();kopen()};$('kcback').onclick=()=>{kwait=null;sfx.cur();show('set')};
$('kclist').onclick=e=>{const b=e.target.closest('[data-a]');if(!b)return;audio();sfx.cur();const i=+b.dataset.p,a=b.dataset.a;kwait=kwait&&kwait[0]===i&&kwait[1]===a?null:[i,a];ksay(kwait?`${i+1}P「${KACT.find(x=>x[0]===a)[1]}」に使うキーを押してください（Escでやめる）`:'変えたい所を押してから、使いたいキーを押してください');kdraw();$('kclist').querySelector(`[data-p="${i}"][data-a="${a}"]`).focus({preventScroll:true})};
$('kcre').onclick=()=>{KEY=KDEF.map(o=>({...o}));kwait=null;try{localStorage.removeItem('eggkeys')}catch(e){}kset();kdraw();sfx.ok();ksay('最初のキーに戻しました')};
addEventListener('keydown',e=>{if(!kwait||G.scr!=='keyc')return;e.preventDefault();e.stopImmediatePropagation();if(e.repeat)return;const[i,a]=kwait,c=e.code,done=t=>{ksay(t);kdraw();$('kclist').querySelector(`[data-p="${i}"][data-a="${a}"]`).focus({preventScroll:true})};
 if(c==='Escape'){kwait=null;sfx.cur();return done('やめました')}if(kbad(c)){sfx.cur();return ksay('そのキーは使えません。別のキーを押してください')}
 /* ほかで使っているキーなら、そちらと入れかえる */
 const o=[0,1].flatMap(j=>KACT.map(([b,n])=>[j,b,n])).find(([j,b])=>KEY[j][b]===c),was=KEY[i][a];KEY[i][a]=c;if(o&&(o[0]!==i||o[1]!==a))KEY[o[0]][o[1]]=was;kwait=null;try{localStorage.eggkeys=JSON.stringify(KEY)}catch(x){}kset();sfx.ok();done(`「${kname(c)}」にしました`+(o&&(o[0]!==i||o[1]!==a)?`。${o[0]+1}P「${o[2]}」は「${kname(was)}」に入れかえました`:''))},true);

/* ---------- ゲームパッド ----------
   1台目が1P、2台目は「1台で2人対戦」のときの2P。試合中は下の表、メニューでは 十字キー・スティックで選び、A で決定、B でもどる。START はメニュー（ポーズ）
   ボタンの番号は Gamepad API の標準の並び（0 A/×、1 B/○、2 X/□、3 Y/△、4 LB、5 RB、6 LT、7 RT、9 START、12〜15 十字） */
const PADB={12:'u',13:'g',14:'l',15:'r',0:'u',2:'p',3:'k',1:'s',5:'x',7:'d',6:'d',4:'g'};
const PADS={on:false,seen:'',st:new Map()};
const padOn=(p,i)=>{const b=p.buttons[i];return!!b&&(b.pressed||b.value>.45)};
function padTell(){const l=padList();$('kcpad').textContent=l.length?`つながっているパッド：${l.length}台`:'ゲームパッドをつないだら、どれかボタンを押してください'}
function padList(){try{return[...(navigator.getGamepads?.()||[])].filter(p=>p&&p.connected&&p.buttons.length>5)}catch(e){return[]}}
addEventListener('gamepadconnected',()=>{PADS.on=true;const n=padList().length;toast(`ゲームパッドがつながりました（${n}台目）`,2500);if(G.scr==='keyc')padTell()});
addEventListener('gamepaddisconnected',e=>{const s=PADS.st.get(e.gamepad.index);if(s){for(const k of s.k)press(s.i,k,false);PADS.st.delete(e.gamepad.index)}if(G.scr==='fight'&&!net&&!t2())pause();toast('ゲームパッドが外れました',2500);if(G.scr==='keyc')padTell()});
/* 毎コマ、ボタンの様子を見て、変わった所だけを伝える */
function padPoll(){
 if(!PADS.on||document.hidden)return;padList().slice(0,2).forEach((p,n)=>{
  let s=PADS.st.get(p.index);if(!s)PADS.st.set(p.index,s={k:new Set(),b:new Set(),i:0,rep:0});
  const ax=p.axes||[],x=ax[0]||0,y=ax[1]||0,dir=new Set(),b=new Set();for(let i=0;i<p.buttons.length;i++)if(padOn(p,i))b.add(i);
  if(x<-.4)dir.add(14);if(x>.4)dir.add(15);if(y<-.55)dir.add(12);if(y>.55)dir.add(13);
  /* 標準の並びではないパッドは、十字キーが9番の軸に入っていることが多い */
  if(p.mapping!=='standard'&&ax.length>9&&Math.abs(ax[9])<=1.01){const h=Math.round((ax[9]+1)*3.5);if([7,0,1].includes(h))dir.add(12);if([1,2,3].includes(h))dir.add(15);if([3,4,5].includes(h))dir.add(13);if([5,6,7].includes(h))dir.add(14)}
  const all=new Set([...b,...dir]),hit=i=>all.has(i)&&!s.b.has(i);if(all.size)lastIn=performance.now();
  const talk=!$('talk').hidden,fight=G.scr==='fight'&&!talk,k=new Set();
  if(fight&&!s.lock)for(const i of all)if(PADB[i])k.add(PADB[i]);
  const w=net?mine():G.mode==='duo'?Math.min(n,1):0;if(w!==s.i){for(const q of s.k)press(s.i,q,false);s.k.clear();s.i=w}
  /* 画面が変わって手をはなした扱いになったとき（drop）は、数え直す */
  if(s.drop!==PADS.drop){s.drop=PADS.drop;s.k.clear();s.lock=all.size>0}
  if(s.lock&&!all.size)s.lock=0;
  for(const q of s.k)if(!k.has(q))press(w,q,false);for(const q of k)if(!s.k.has(q))press(w,q,true);s.k=k;
  if(hit(9)){if(G.scr==='fight'){if(!talk)pause()}else if(G.scr==='over'&&(G.paused||net&&net.peek))$('again').click();else navOK()}
  else if(!fight){if(n&&G.mode!=='duo'){s.b=all;return}const now=performance.now(),d=[[12,0,-1],[13,0,1],[14,-1,0],[15,1,0]].find(q=>all.has(q[0]));
   if(d&&(hit(d[0])||now>s.rep)){s.rep=now+(hit(d[0])?380:130);navMove(d[1],d[2])}if(hit(0))talk?$('talk').click():navOK();else if(hit(1))navBack()}
  s.b=all})}
PADS.drop=0;
