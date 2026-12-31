/* ---------- 起動 ---------- */
try{const s=JSON.parse(localStorage.eggfight||'{}');G.pick=[okCh(s.me),Number.isInteger(s.op)?okCh(s.op):null];if(!hasCh(G.pick[0]))G.pick[0]=0;if([0,1,2,3].includes(s.lv))G.lv=s.lv}catch(e){}
{let q;try{q=sessionStorage.eggnet}catch(e){}layout();title();if(q)try{sessionStorage.eggnet=q}catch(e){}}G.cam=(W-G.VW)/2;
try{document.fonts.load(`30px "Dela Gothic One"`,'第回戦はじめ！時間切れ引き分毒必殺ガードあなた？0123456789KOVSHITP.'+CH.map(C=>C.name+C.x.name).join(''))}catch(e){}
/* 画面をおおうページ。裏の絵はほぼ見えないので、たまにしか描かない */
const COVER=new Set(['keyc','card','hist','team','live','how','set','name','rank','move','news','mis','gift']);
/* 重いときは、絵の細かさを自動で1段ずつ下げる（qual：0 自動、1 軽い、2 きれい）。省電力で30コマに固定されているだけのときは下げない */
const pc={at:0,gap:16,cost:0,n:0};
function pace(t,ms){const g=t-pc.at;pc.at=t;if(G.scr!=='fight'||g>250){pc.n=0;pc.gap=16;pc.cost=0;return}pc.gap+=(g-pc.gap)*.03;pc.cost+=(ms-pc.cost)*.03;if(++pc.n<150||qual||fine>=FINE.length-1)return;if(pc.gap>21&&(pc.cost>9||pc.gap<30||pc.gap>37)){fine++;pc.n=0;pc.gap=16;size()}}
/* 60より多く描ける画面（120Hzなど）では、計算と計算の間の位置を補って、画面の速さで描く。試合の計算はいつも毎秒60回で、強さや通信は変わらない。
   描くのが間に合わない端末では、自動で60に戻す。fpsMax：0 自動（最大）、1 60まで（ふだんはこちら。電池のため） */
let lastIn=0,didT=false;for(const x of['pointerdown','keydown'])addEventListener(x,()=>{lastIn=performance.now()},{passive:true});
/* 描く間隔（ミリ秒）。試合と演出は毎回、メニューは毎秒30回、しばらく触っていないときは10回。「省エネ」のときは試合も30回 */
const pause4=t=>G.scr==='fight'||G.scr==='omi'||G.scr==='spin'||G.scr==='promo'||!$('talk').hidden?eco?30:0:G.scr==='title'&&LC.on&&(dollBusy(LC.S)||LC.S.go)||G.scr==='gacha'&&(dollBusy(GD.S)||SH.o||SH.dr)?eco?30:0:t-lastIn>45000?96:30;
let fpsMax=1,fpsShow=false,lastR=0,vs=16.7,hiN=0,hiOff=false;try{fpsMax=localStorage.eggfps==='max'?0:1;fpsShow=localStorage.eggfpsv==='on'}catch(e){}
const movers=()=>[...G.f,...G.shots,...G.fx];
function mark(){for(const o of movers()){o.px=o.x;o.py=o.y}}
function between(k){const l=[];for(const o of movers()){if(o.px===undefined)continue;const dx=o.x-o.px,dy=o.y-o.py;if(!dx&&!dy||Math.abs(dx)>70||Math.abs(dy)>70)continue;l.push([o,o.x,o.y]);o.x=o.px+dx*k;o.y=o.py+dy*k}render();for(const[o,x,y]of l){o.x=x;o.y=y}}
const fpsC={n:0,t:0};function fpsTick(t){if(!fpsShow)return;fpsC.n++;if(t-fpsC.t>500){$('fps').textContent=Math.round(fpsC.n*1000/(t-fpsC.t))+' fps';fpsC.n=0;fpsC.t=t}}
let last=0,acc=0;
function loop(t){requestAnimationFrame(loop);const gap=t-last;if(gap>0&&last)FG+=(Math.min(gap,500)-FG)*.05;if(gap>0&&gap<60)vs+=(gap-vs)*.05;acc=Math.min(acc+gap/1000,.1);last=t;padPoll();let did=false;const N=net,hold=N&&(N.away||N.lost||N.watch&&Date.now()-N.got>1500)&&!idle()&&G.ph!=='end',hi=!fpsMax&&!hiOff&&vs<14;
 while(acc>=1/60){acc-=1/60;if(hi)mark();if(T2&&!T2.host&&G.mode==='t2'){if(G.ph!=='end')t2Ghost();else G.frame++}else if(N&&!N.host&&!idle()&&G.ph!=='end'){if(!hold)ghost()}else if(G.scr==='promo')filmTick();else if(G.scr==='spin')spinTick();else if(G.scr==='omi')omiTick();else if(!G.paused&&!hold){if(N&&N.iq)lagRun(N);step()}did=true;koTick();t2Frame();if(N&&N.host&&!idle()&&++N.k%3===0){const S=snap();N.r.presence({s:S}).catch(()=>{});if(AU.n)auPush(S)}}
 if(did){const v=G.ph==='vs'&&!L.port&&G.mode!=='duo'?'hidden':'';if($('pad0').style.visibility!==v)$('pad0').style.visibility=$('pad1').style.visibility=v;flawless();watch()}
 if(did)didT=true;const lim=pause4(t);if(lim&&t-lastR<lim)return;did=didT;const cover=COVER.has(G.scr)||misOn;if(!did&&(!hi||cover||G.scr==='gacha'||t-lastR<5.9))return;
 RDT=hi||lim?clamp((t-lastR)/16.667,.2,6):1;TICK=did;didT=false;lastR=t;fpsTick(t);const t0=performance.now();if(G.scr==='gacha')gachaDraw();else if(!cover||G.frame%24===0)hi&&!cover?between(clamp(acc*60,0,1)):render();const ms=performance.now()-t0;
 if(did)pace(t,ms);if(hi&&G.scr==='fight'){hiN=ms>5.5?hiN+1:Math.max(0,hiN-1);if(hiN>240)hiOff=true}
 if(hold)txt(N.lost?`再接続しています… ${Math.max(0,Math.ceil((GRACE-Date.now()+N.lost)/1000))}`:'相手を待っています…',G.VW/2,G.VH*.3,26,'#fffaf0','center',8)}
requestAnimationFrame(loop);
/* 曲と絵を端末にためて、2回目からは通信しない（sw.js）。使えない環境では、今まで通り */
if('serviceWorker'in navigator&&/\.github\.io$/.test(location.hostname))setTimeout(()=>navigator.serviceWorker.register('sw.js').catch(()=>{}),3000);
