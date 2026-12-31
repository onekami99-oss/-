/* ---------- キーボード・ゲームパッド・読み上げでの操作 ---------- 
   いちばん手前に出ている画面（topLayer）の中だけを動き回れるようにし、Esc はどこでも「1つもどる」にそろえる */
const kbNav={on:false,last:new WeakMap()};
const seen4=e=>!!e&&!e.disabled&&e.getClientRects().length>0&&getComputedStyle(e).visibility!=='hidden';
const BACKS={select:'sback',live:'lback',map:'aback',room:'rout',team:'t2out',how:'hback',set:'eback',keyc:'kcback',rank:'kback',move:'vback',news:'wback',name:'nback',pads:'pdback',promo:'pskip',omi:'omback',card:'cdback',hist:'hsback',tuend:'tuno'};
function topLayer(){
 if(!$('ad').hidden)return[$('ad'),$('adx')];if(!$('talk').hidden)return[$('talk'),$('tskip')];if(G.scr==='gacha'&&!$('wview').hidden)return[$('wview'),$('wvx')];if(G.scr==='gacha'&&!$('items').hidden)return[$('items'),$('itback')];
 if(misOn&&!$('mis').hidden)return[$('mis'),$('mis').querySelector('[data-home]')];const e=$(G.scr);if(!e||G.scr==='fight')return[null,null];
 if(G.scr==='tuend')return[e,G.paused?$('tugo'):$('tuno')];if(G.scr==='over')return[e,G.paused||net&&net.peek?$('again'):null];if(G.scr==='spin')return[e,$('sprow').hidden?$('spskip'):$('spback')];
 return[e,BACKS[G.scr]?$(BACKS[G.scr]):e.querySelector('[data-home]')]}
const focusables=r=>[...r.querySelectorAll('button,input,textarea,a[href],[tabindex="0"]')].filter(seen4);
function navFocus(e){if(!e)return;document.documentElement.classList.add('kb');e.focus({preventScroll:true});e.scrollIntoView({block:'nearest',inline:'nearest'})}
function navFirst(r){const l=focusables(r),o=kbNav.last.get(r);return o&&l.includes(o)?o:l.find(e=>e.classList.contains('hot'))||l.find(e=>!e.classList.contains('back'))||l[0]}
/* 今いるボタンから、押した向きでいちばん近いボタンへ。画面を回して見せているときは、向きも回す */
function navMove(dx,dy){const[r]=topLayer();if(!r)return;kbNav.on=true;const l=focusables(r),a=document.activeElement;if(!l.includes(a))return navFocus(navFirst(r));
 if(L.rot)[dx,dy]=[-dy,dx];const m=e=>{const b=e.getBoundingClientRect();return[b.left+b.width/2,b.top+b.height/2,b]},[x,y,A]=m(a);let best=null,bs=1e9;
 for(const e of l){if(e===a)continue;const[u,v,B]=m(e),d=(u-x)*dx+(v-y)*dy;if(d<6)continue;const over=dx?Math.max(0,Math.max(A.top,B.top)-Math.min(A.bottom,B.bottom)):Math.max(0,Math.max(A.left,B.left)-Math.min(A.right,B.right)),side=Math.abs(dx?v-y:u-x),s=d+over*2.6+side*.35;if(s<bs){bs=s;best=e}}
 if(best){navFocus(best);sfx.cur()}else if(dy||L.rot&&dx){const q=[...r.querySelectorAll('*'),r].find(n=>n.scrollHeight>n.clientHeight+4&&/auto|scroll/.test(getComputedStyle(n).overflowY));if(q)q.scrollTop+=(L.rot?-dx:dy)*70}}
function navOK(){const[r]=topLayer();if(!r)return;kbNav.on=true;audio();const l=focusables(r),a=document.activeElement;if(l.includes(a))a.click();else navFocus(navFirst(r))}
function navBack(){const[,b]=topLayer();if(!seen4(b))return false;audio();b.click();return true}
addEventListener('pointerdown',()=>{kbNav.on=false;document.documentElement.classList.remove('kb')},true);
addEventListener('focusin',e=>{const[r]=topLayer();if(r&&r.contains(e.target))kbNav.last.set(r,e.target)});
addEventListener('keydown',e=>{
 if(e.defaultPrevented||e.isComposing||e.ctrlKey||e.metaKey||e.altKey)return;const[r]=topLayer();if(!r)return;
 if(e.key==='Escape'){if(!e.repeat&&G.scr!=='promo'&&navBack())e.preventDefault();return}
 if(e.key==='Tab'){kbNav.on=true;const l=focusables(r);if(!l.length)return;const i=l.indexOf(document.activeElement),n=e.shiftKey?i-1:i+1;if(i<0||n<0||n>=l.length){e.preventDefault();navFocus(i<0?navFirst(r):l[n<0?l.length-1:0])}return}
 /* タブの並びは、左右のキーで切りかえる */
 const t=e.target.closest?.('[role=tab]'),d={ArrowRight:1,ArrowDown:1,ArrowLeft:-1,ArrowUp:-1}[e.key];if(t&&d){const b=t.parentNode,l=[...b.querySelectorAll('[role=tab]')].filter(seen4),n=(l.indexOf(t)+d+l.length)%l.length;e.preventDefault();kbNav.on=true;l[n].click();const m=[...b.querySelectorAll('[role=tab]')].filter(seen4)[n];navFocus(m)}});
/* 画面や重ねた窓が開いたら、キーボードやパッドで動かしている人の印を、その中へ移す（閉じたら、前にいた所へ戻る） */
{let z=0;const go=()=>{z=0;if(!kbNav.on)return;const[r]=topLayer();if(r&&!(r.contains(document.activeElement)&&seen4(document.activeElement)))navFocus(navFirst(r))},ob=new MutationObserver(()=>{if(!z)z=setTimeout(go,30)});for(const id of[...SCR,'ad','items','wview','talk'])ob.observe($(id),{attributes:true,attributeFilter:['hidden']});
 /* 画面の名前。見出しのある画面は、その見出しを読む */
 for(const id of SCR){const e=$(id);if(e.hasAttribute('aria-label'))continue;const h=e.querySelector('h1,h2');if(h){h.id=h.id||'h-'+id;e.setAttribute('aria-labelledby',h.id)}}
 $('spin').setAttribute('aria-label','ガチャの演出');$('promo').setAttribute('aria-label','紹介ムービー');$('over').setAttribute('aria-labelledby','res')}
/* ---------- 画面の向き ----------
   Android など：はじめるときに全画面にして、縦向きに固定する（向きの固定は、全画面のときだけ使える）。設定の「全画面」で切れる
   iPhone：ページからは固定できない。横向きに変わったときに、端末の「画面縦向きのロック」を1回だけ案内する */
/* ホーム画面から開いたとき（manifest.json で横向きに開く）は、横のまま */
const HOMEAPP=matchMedia('(display-mode:standalone)').matches;
const FULL={can:coarse&&!!document.fullscreenEnabled&&!!window.screen?.orientation?.lock,on:true};try{FULL.on=localStorage.eggfull!=='0'}catch(e){}
async function fsGo(){if(!FULL.can||!FULL.on)return;try{if(!document.fullscreenElement)await document.documentElement.requestFullscreen({navigationUI:'hide'});await screen.orientation.lock(HOMEAPP?'landscape':'portrait')}catch(e){}}
const fsText=()=>{$('ofull').hidden=!FULL.can;$('mfull').firstElementChild.textContent=FULL.on?'オン':'オフ';$('mfull').setAttribute('aria-pressed',FULL.on)};fsText();
$('tap').addEventListener('click',()=>{fsGo()});
$('mfull').onclick=()=>{audio();sfx.ok();FULL.on=!FULL.on;try{localStorage.eggfull=FULL.on?'1':'0'}catch(e){}fsText();if(FULL.on)fsGo();else if(document.fullscreenElement){try{screen.orientation.unlock()}catch(e){}document.exitFullscreen().catch(()=>{})}};
{let done=!coarse||FULL.can;try{done=done||!!localStorage.eggturn}catch(e){}
 /* 試合中やムービーの間は出さない。ほかのお知らせが出ていたら、消えるのを待つ。大きい画面（iPad など）には出さない */
 every(1,()=>{if(done||innerWidth<=innerHeight||Math.min(screen.width,screen.height)>600||G.scr!=='title'||$('title').classList.contains('wait')||!$('toast').hidden)return;done=true;try{localStorage.eggturn='1'}catch(e){}toast('コントロールセンターの「画面縦向きのロック」をオンにすると、途中で画面が回らず、広く使えます。スマホは横に持ったままで大丈夫です',14000)})}
