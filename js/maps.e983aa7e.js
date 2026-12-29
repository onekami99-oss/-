/* ---------- マップ選び ---------- ローカルは選んで決定、ネットは1人1票。同点ならランダム */
let mapSel=0;try{const v=+localStorage.eggmap;if(Number.isInteger(v)&&v>=-1&&v<MAPS.length)mapSel=v}catch(e){}
const mapURL=[],mapPics=()=>{if(!mapURL.length)mapURL.push(...MAPS.map(M=>{if(M.pic)return M.pic.src;const e=document.createElement('canvas'),q=[c,G.VW,G.VH,G.cam];e.width=300;e.height=144;c=e.getContext('2d');c.scale(.6,.6);G.VW=500;G.VH=240;G.cam=(W-500)/2;M.draw(200);[c,G.VW,G.VH,G.cam]=q;return e.toDataURL('image/jpeg',.85)}))};setTimeout(mapPics,1500);
function maps(on,tags=[]){mapPics();const v=!!net;const l=[...pool(),...(v?[]:[-1])],two=l.length>5;$('agrid').className=(v?'v':'')+(two?' w':'');$('agrid').style.setProperty('--n',two?Math.ceil(l.length/2):l.length);$('agrid').innerHTML=l.map(k=>{const M=MAPS[k],i=k;const no=v&&!hasMap(k);return`<button type="button" data-i="${k}" class="${on===k?'on':''}${no?' no':''}" aria-pressed="${on===k}"${no?' aria-disabled="true"':''}>${M?`<img alt="" src="${mapURL[i]}">`:'<span class="q">？</span>'}<b>${M?M.name:'おまかせ'}</b>${no?'<em>持っていない</em>':''}${tags.filter(t=>t[0]===k).map(t=>`<s${t[1]?' class="b"':''}>${t[1]?'相手':'あなた'}</s>`).join('')}</button>`}).join('')}
function mapPick(){$('attl').textContent='マップを選ぶ';$('amsg').textContent='';$('aok').hidden=false;if(mapSel>=0&&!hasMap(mapSel))mapSel=0;G.map=Math.max(0,mapSel);maps(mapSel);show('map')}
$('agrid').onclick=e=>{const b=e.target.closest('[data-i]');if(!b)return;const i=+b.dataset.i;audio();
 if(net){const V=net.vt;if(!V||V.r!==null||V.me!==null||i<0)return;if(!hasMap(i)){sfx.cur();$('amsg').textContent=`「${MAPS[i].name}」は、ガチャで手に入れると選べます`;V.say=Date.now()+2200;return}sfx.ok();V.me=i;V.say=0;G.map=i;if(net.host)sync();else net.r.presence({vote:[V.k,i]}).catch(()=>{});ballot();return}
 sfx.cur();mapSel=i;if(i>=0)G.map=i;try{localStorage.eggmap=i}catch(x){}maps(i)};
$('aok').onclick=()=>{sfx.ok();G.map=mapSel<0?anyMap():mapSel;fight()};
$('aback').onclick=()=>{if(locked())return;sfx.cur();if(net)return G.mm?title():leave('');G.turn=1;sync2();show('select')};
/* 投票。集計は部屋を作った側がして、結果を相手に送る。vt＝[回,残り秒,作った側の票,入った側の票,結果]（まだなら-1） */
function openVote(k){const N=net;N.vt={k,end:Date.now()+15000,me:null,op:null,r:null};G.ph='sel';G.paused=false;N.peek=false;G.round=1;setup(N.host?G.pick[0]:N.opCh,N.host?N.opCh:G.pick[0]);G.f.forEach(f=>f.win=0);G.map=0;$('attl').textContent='マップ投票';$('aok').hidden=true;ballot();show('map')}
function ballot(){const V=net.vt;if(V.r!==null)return;const s=Math.max(0,Math.ceil((V.end-Date.now())/1000));maps(V.me,[[V.me,0],[V.op,1]]);if(V.say>Date.now())return;$('amsg').textContent=`${V.me===null?'戦いたいマップをタップ！':V.op===null?'相手の投票を待っています':'集計中'}　あと${s}秒`}
function startVote(){const N=net;if(!N||!N.host||!N.op||N.lost)return;N.vk=(N.vk||0)+1;openVote(N.vk);sendVote()}
function sendVote(){const V=net.vt,q=v=>v===null?-1:v;net.r.presence({vt:[V.k,Math.max(0,Math.ceil((V.end-Date.now())/1000)),q(V.me),q(V.op),q(V.r)]}).catch(()=>{})}
/* 結果発表。票が割れたら、2つの間を行き来してから止まる */
function reveal(){const N=net,V=N.vt,tie=V.me!==null&&V.op!==null&&V.me!==V.op,t=[[V.me,0],[V.op,1]],fin=()=>{if(net!==N||N.vt!==V||G.scr!=='map')return;G.map=V.r;maps(V.r,t);$('agrid').classList.add('done');sfx.bell();$('amsg').textContent=`${MAPS[V.r].name}に決定！`;if(N.host){V.go=Date.now()+1300;setTimeout(sync,1350)}};
 if(!tie)return fin();$('amsg').textContent='同点！ ランダムで決めます';let n=0;const go=()=>{if(net!==N||N.vt!==V||G.scr!=='map')return;if(++n>9)return fin();maps(n%2?V.me:V.op,t);sfx.cur();setTimeout(go,90+n*14)};go()}
function countVote(q){const N=net,V=N.vt;if(!V||V.r!==null||G.scr!=='map')return;const P=pool(),ok=v=>P.includes(v);
 if(N.host){if(V.op===null&&Array.isArray(q.vote)&&q.vote[0]===V.k&&ok(q.vote[1])&&opHas(q.vote[1])){V.op=q.vote[1];sfx.cur()}
  if(V.me!==null&&V.op!==null||Date.now()>V.end){const l=[V.me,V.op].filter(v=>v!==null);V.r=l.length?l[dice(l.length)]:anyMap()}sendVote()}
 else{const v=q.vt;if(!Array.isArray(v)||v[0]!==V.k)return;V.end=Date.now()+clamp(+v[1]||0,0,15)*1000;if(ok(v[3]))V.me=v[3];if(ok(v[2])){if(V.op===null)sfx.cur();V.op=v[2]}if(ok(v[4]))V.r=v[4]}
 V.r===null?ballot():reveal()}
