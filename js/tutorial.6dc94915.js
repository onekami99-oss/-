/* ---------- はじめての人の練習 ---------- 「移動→攻撃→ガード→必殺」を、実際の戦いの上で1回ずつ試す（30秒くらい）。
   G.mode は 'tut'。試合の計算は本番と同じで、相手の動きと、体力・ゲージだけをここで決める。記録・ミッション・ごほうびには入らない。
   localStorage.eggtut：'0' まだ（はじめて開いた人だけに付く）、'1' 終わった・やめた、無し＝前からの人。自動で出すのは '0' のときだけ */
let TU=null;
const tuWant=()=>{let v='';try{v=localStorage.eggtut}catch(e){}return v==='0'&&!HIST.length&&!bag.dev},tuDone=()=>{try{localStorage.eggtut='1'}catch(e){}};
const TUT=['光っている所まで歩こう','近づいて、1回当てよう','相手の攻撃を、ガードで受けよう','ゲージがたまった！ 必殺を出そう'],TUB=[['st'],['p','k'],['st'],['x']];
/* 操作の言い方。スマホ、パッド、キーボードで変える */
const tuHow=i=>coarse&&!padList().length?['左の丸を、右に倒す','右の「パンチ」か「キック」を押す','左の丸を、下に倒したまま待つ','右の「必殺」を押す'][i]:padList().length?['左スティックを、右に倒す','X（□）でパンチ、Y（△）でキック','LB（L1）を押したまま待つ','RB（R1）を押す'][i]:(k=>[`${k('r')} を押す`,`${k('p')} でパンチ、${k('k')} でキック`,`${k('g')} を押したまま待つ`,`${k('x')} を押す`][i])(a=>`「${kname(KEY[0][a])}」`);
function tuStart(){if(mmOn)stopMM();film=null;tour=null;audio();G.mode='tut';G.mm=false;G.warm=false;G.paused=false;G.round=1;G.map=0;G.kf=-1;$('toast').hidden=true;document.activeElement?.blur?.();
 setup(0,1);const[a,b]=G.f;st0(2);a.x=W/2-190;b.x=W/2+150;G.show=[0,1];G.ph='fight';G.cam=W/2-G.VW/2;TU={i:0,ok:0,w:0,x:W/2-30,n:0,miss:0,end:0};show('fight');tuPut()}
/* 上の説明と、光らせるボタン */
function tuPut(){const on=!!TU&&G.scr==='fight'&&G.mode==='tut';$('tut').hidden=$('tuskip').hidden=!on;for(const k in PEL)PEL[k].classList.toggle('tu',on&&!TU.ok&&G.ph==='fight'&&TUB[TU.i].includes(k));if(!on)return;$('pause').hidden=true;$('tut').classList.toggle('out',G.ph!=='fight');
 [...$('tust').children].forEach((e,i)=>{e.className=i<TU.i||i===TU.i&&TU.ok?'ok':i===TU.i?'now':''});$('tut').classList.toggle('ok',TU.ok>0);
 $('tutx').textContent=TU.ok?['いいね！','ナイス！','うまい！','決まった！'][TU.i]:TUT[TU.i];$('tuhw').textContent=TU.ok?'':TU.miss&&TU.i===2?'おしい！ '+tuHow(2):tuHow(TU.i)}
function tuNext(){TU.ok=50;sfx.get();const a=G.f[0];if(!calm)spray(a.x,-90,22,['#ffc62b','#fff36b','#fff','#6fdc7c'],7);tuPut()}
/* 1コマごと。計算の前に呼ぶ */
function tuTick(a,b){if(!TU)return;G.time=60;if(G.ph==='ko'){if(!TU.end){TU.end=1;tuPut()}if(G.t>=122)tuFin();return}if(G.ph!=='fight')return;
 const T=TU;a.gg=100;a.hp=Math.min(100,Math.max(a.hp,60)+.4);b.held={};
 const sup=inSup(a)||!!G.quake;b.hp=T.i===3&&sup?Math.min(b.hp,1):Math.min(100,Math.max(b.hp,60)+.4);if(T.i<3||T.ok)a.ga=0;else if(!sup)a.ga=100;
 if(T.ok){if(--T.ok===0){T.i++;T.w=0;T.n=0;G.st=null;st0(2);tuPut()}return}
 if(T.i===0){if(Math.abs(a.x-T.x)<24)tuNext()}
 else if(T.i===1){if(G.st[0][0]>0)tuNext()}
 else if(T.i===2){if(G.st[0][1]>0)return tuNext();if(G.st[1][0]>0&&T.n!==G.st[1][0]){T.n=G.st[1][0];if(!T.miss){T.miss=1;tuPut()}}
  /* 近づく→「くるぞ！」と知らせる→パンチ */
  const d=a.x-b.x;if(b.stun>0||b.act||a.down)return;if(T.w<46){if(Math.abs(d)>76){b.held[d>0?'r':'l']=true;if(T.w<20)T.w++}else T.w++}else{if(T.w===46){word(b.x,b.y-CH[1].tall-18,'くるぞ！','#ff9a7a',28);sfx.cur()}if(++T.w>88){T.w=0;if(Math.abs(d)<92)tap(b,'p')}}}}
/* 歩く先の目印 */
function tuDraw(){if(G.mode!=='tut'||!TU||TU.i||TU.ok||G.ph!=='fight')return;const x=TU.x,q=calm?.5:.5+.5*Math.sin(G.frame*.12);c.save();c.globalAlpha=.35+.35*q;path('#ffe45c',0,()=>c.ellipse(x,3,46,12,0,0,7));c.globalAlpha=1;c.lineWidth=4;c.strokeStyle='#ffc62b';c.beginPath();c.ellipse(x,3,40+q*8,10+q*2,0,0,7);c.stroke();
 const y=-58-q*12;path('#ffc62b',4,()=>{c.moveTo(x-11,y-30);c.lineTo(x+11,y-30);c.lineTo(x+11,y-8);c.lineTo(x+24,y-8);c.lineTo(x,y+18);c.lineTo(x-24,y-8);c.lineTo(x-11,y-8);c.closePath()});c.restore()}
/* 終わりの画面と、ひとやすみの画面は同じ形 */
function tuPanel(p){$('tuh').textContent=p?'ひとやすみ':'練習おわり！';$('tup').textContent=p?'つづきから、もう一度始められます':'これでもう戦えます。ほかに「技」と「ダッシュ」もあるので、試合で試してみてください';label('tugo',p?'つづける':'CPUと戦う');label('tuno',p?'練習をやめる':'ロビーへ');show('tuend');tuPut()}
function tuFin(){tuDone();G.ph='end';G.st=null;const a=G.f[0];a.cheer=true;for(const f of G.f)f.held={};tuPanel(false);sfx.fan?.()}
function tuPause(){if(!TU||G.paused||G.ph==='end')return;G.paused=true;tuPanel(true)}
function tuQuit(go){const p=G.ph!=='end';TU=null;tuDone();G.st=null;G.mode='cpu';G.paused=false;title();tuPut();if(go)return select('cpu');if(p&&$('toast').hidden)toast('練習は「設定」の「あそびかた」から、いつでもできます',3500)}
$('tuskip').onclick=()=>{sfx.cur();tuQuit()};
$('tugo').onclick=()=>{audio();sfx.ok();if(G.paused){G.paused=false;show('fight');tuPut()}else tuQuit(true)};
$('tuno').onclick=()=>{sfx.cur();tuQuit()};
$('htut').onclick=()=>{audio();sfx.ok();tuStart()};
