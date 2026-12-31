(()=>{
/* イベントの台本。S1〜S8・EX の会話。書き方は「だれ「せりふ」」 */
const TALK={"S1": {"a": ["鈴木「声、入ってる？ ……駅、半分しか入ってへんやん」", "ミンゴ「地下鉄撤去しましょうか」", "鈴木「いやや。あれは俺がいつか直す」", "ミンゴ「その『いつか』まで、穴の前に誰が立つの」"], "b": ["ミンゴ「入ってきて最初に見るもんがこれやぞ。次の人、止めるからな」", "鈴木「最初に見るもんやから、残すんやろ」"], "c": ["ミンゴ「……夜明けまで。危ないと思ったら俺が閉じる」", "鈴木「ついてくるん？」", "ミンゴ「見張るの」", "（線路の下から、コン、コン。）"]}, "S2": {"a": ["ロードー「牢屋の役、弱い言われたから強くした」", "鈴木「どれぐらい？」", "ゴジョー「今、外から鍵持って戻ります」", "鈴木「牢屋の意味！」"], "b": ["ミンゴ「待て、ここ通れたんか。入口には俺の撤去札が……」", "ゴジョー「中にもありましたよ。字、逆でしたけど」"], "c": ["ロードー「出口は倉庫の二階。看板は抜くなよ。二枚とも」", "ミンゴ「……札、まだ剥がさんでくれ。数え直す」"]}, "S3": {"a": ["マクド「その札、二階にも貼ったのか？」", "ミンゴ「古い図面にはない梁だ」", "鈴木「待て待て。火ぃ出たあと、こいつが直してくれたとこや」", "マクド「なら、その機械ごと止める」"], "b": ["マクド「図面より新しいものを、全部ゴミにする気か」", "ゴジョー「着地できました。ここの梁、丈夫です」"], "c": ["ミンゴ「俺が塞ごうとしてたの、帰り道やったんか」", "鈴木「札、捨てる？」", "ミンゴ「貸して。裏、まだ書ける」", "赤い札に、白い矢印が一本。", "ミンゴ「ここからは俺が先に行く。危なかったら、俺の後ろに入って」"]}, "S4": {"a": ["ネコスキの記録「家の裏、道にしといた。湧き水出てるとこから外、見てみて」", "鈴木「お、ええやん。……この看板二枚どけたら線路通るな」", "ロードー「それ抜くなら、俺もそっちの敵や」"], "b": ["鈴木「お前、こっちの案内役やろ！」", "ロードー「お前の知らん間に、ここで友達できたんよ。片方、もう書き直してくれんのよ」"], "c": ["鈴木「……線路のほう、曲げよか」", "ロードー「遠回りやぞ」", "鈴木「一駅ぶん増えたな。得したやん」", "ネコスキの記録「ほな立ち去るか」", "鈴木「……景色、ちゃんと見たで」"]}, "S5": {"a": ["鈴木「ヨーカン、そこ危ないで！」", "ヨーカン「私？」", "鈴木「溶岩。……いや、君もや。二人とも」", "ヨーカン「一枚に戻せって言うなら、先にどっちを捨てるか決めて」"], "b": ["ロードー「その裏、消すな！」", "ヨーカン「ほらね。撮った人と、書いた人じゃ、残したい面が違う」"], "c": ["ヨーカン「表は駅に。裏は持ち主に。二つにしておいた」", "ロードー「……一枚で足りると思ってたの、俺もや」", "ミンゴ「湖から信号。四つ光って、返事は三つ」"]}, "S6": {"a": ["花火「点呼、四つ。返事、三つ。まだ向こう岸に一人いる」", "鈴木「こっちの路線、閉められんのやけど」", "花火「だから閉めさせない。最後の一人が帰るまで」"], "b": ["花火「逃げたらそこが光るよ！」", "鈴木「迷子捜すやつがなんで俺追いかけてくんねん！」", "ミンゴ「一番迷っとるからや」"], "c": ["ミンゴ「信号棒、一本貸す。俺が向こうで振る。あんた、こっちから数え直して」", "花火「……あの光だけ、私の扇に合わせてない」", "空を低く機影が渡る。"]}, "S7": {"a": ["ゴジョー「アモーレやばいきていますぐ」", "鈴木「うわ、ちょっと待って。これショート撮れるやろ！」", "ミンゴ「これは荒らしじゃない」", "教官「空からなら道が見える。地上で読めるか、試そう」"], "b": ["教官「機体を追うな。下の影を見ろ」", "鈴木「お前さあ、教習に爆撃機使うなよ！」", "ロードー「待て。四つ目の下だけ、影が動かん」"], "c": ["花火「人じゃない。看板を照らす灯りだ」", "ネコスキの記録「中から外、見てみて」", "ミンゴ「窓、あの一枚だけで道がつながった」", "鈴木「最後の十秒、誰が切った？」"]}, "S8": {"a": ["鈴木「そこ、戻して。あと十秒映っとったら直し方分かるんよ」", "おねかみ「そこ映したら、看板の裏まで読める」", "鈴木「俺が頼んで切ってもらった映像やぞ」", "おねかみ「頼まれたのは、面白いとこやろ。誰かの手紙まで頼まれてない」"], "b": ["鈴木「……ずっと、俺が見とらんとこも見とったんやな」", "おねかみ「見たから、切った」", "ミンゴ「カメラの向き。入口から撮らんでもええんやで」"], "c": ["鈴木「ほんなら、今から十秒、俺の手ぇだけ撮って」", "おねかみ「何も起きんかったら？」", "鈴木「そのまま残しといて」", "十秒後、線路が一本につながる。", "ミンゴ「始発、通します」"], "e": ["（札が返り、梁がわたり、最後の石が置かれる。十秒目に、カチンコの音。止まっていたホームに、灯りが戻った）", "ロードー「裏、映ってない？」", "おねかみ「確認する？　十秒やで」", "鈴木「何回見せるん。もう三回目やぞ」", "ロードー「もう一回」", "鈴木「……俺もちょうど、もう一回見たかってん」"], "g": ["（駅の窓口）", "鈴木「忘れ物、切符一枚。片道やのに、なんで折り目ついとんの？」", "ミンゴ「裏見た？」", "鈴木「あんたら全員、裏に何か書くのやめてくれへん？」", "（紙を返す音。だれもいない線路の下から、二度、打音が返る）"]}, "EX": {"a": ["端末「無人回送。入場一名。帰りの切符は発行されません」", "空の座席に、裏返った切符が一枚。", "改札の奥に、だれかの影が並んでいる。"], "b": ["端末「空白を検出。上書き候補」", "端末「裏面に筆圧あり」", "端末「保存者の指定なし。公開の許可なし」"], "c": ["端末「空欄ではありません。非公開の面です」", "（切符を裏返すと、最初から往復券だった）"], "f": ["（二度の音は、古い木札を裏返し、留め直す音だった。札に何が書いてあったかは、だれも見ていない）"], "d": ["ホームの灯りが、ひとつずつ消えていく。", "？？？「……直すの、まだやっとるんか」", "闇落ち鈴木「俺はもう、だれも待ってへん。ここで終わりや」"], "g2": ["闇落ち鈴木「ひとりは、もうええ。……来い」", "闇が二つに割れて、だれかの形になる。", "おねかみ「ちょい待ち。三対一は、絵にならへんやろ」"], "g3": ["おねかみ「……今のは、使えへんな。あと、頼むわ……」", "闇落ちゴジョー「時間、止めときました。もう、だれも帰らんでええように」"], "dr1": ["闇がほどける。足もとに、割れていない眼鏡がひとつ。", "闇落ち鈴木「……まぶし。なんや、もう朝か」"], "dr2": ["やけに明るい坂の上。見たことのある校舎が、朝のまま止まっている。", "夢鈴木「おはよう。ここな、もう直さんでええねん。ぜんぶ、俺が描いたとおりやから」", "夢鈴木「帰らんでええよ。ずっと、いちばんええとこのままや」"], "dr3": ["夢鈴木「なんで消すん。きれいやのに」", "夢鈴木「ほな、もっと大きいの描くわ」"], "dr4": ["夢鈴木「……あ。ここだけ、線がはみ出しとる」", "夢鈴木「はみ出したとこが、ほんまの線やったんやな」"], "dr5": ["光がひいて、体から力が抜けていく。", "真実の鈴木「よう、起こしてくれたな」", "真実の鈴木「立てるか。……ええよ、ゆっくりで。帰り道、長いしな」"]}};
/* ---------- イベントの戦い ---------- 波の出し方、敵とボスの動き、味方、場面を描く所。
   story.js・ending.js と合わせて、イベントを開いたときにだけ読む（build.py の LAZY、event.js の evNeed）。
   ここの const と function は、読み終わると外からも使える（組み立てのときに自動でつながる）。let は外から見えない */
function evStart(i){
 const d=STG[i],ch=G.pick[0],r=d.ex?-1:1;E.i=i;E.d=d;E.dir=r;E.wi=-1;E.foes=[];E.al=null;E.q=[];E.say=null;E.t=0;E.ph='card';E.ox=d.ex?2200:0;E.mid=false;E.broke=E.tru=0;E.dream=E.fin=E.done=null;E.hpx=undefined;E.wh=0;E.replay=0;PWC[8]='#b48cff';E.quaked=false;E.bg=d.bg;E.ban=null;E.sign=null;E.signs=0;E.hz=[];E.main=null;E.cine=null;E.dk=0;E.dkt=0;E.kc=0;E.clock=0;E.usedX=E.usedS=E.usedD=E.mh=0;E.train=0;$('toast').hidden=true;
 G.mode='ev';G.map=0;G.round=1;G.paused=false;setup(ch,0);G.ph='fight';G.time=60;const p=G.f[0];p.x=d.ex?W-190:190;p.face=r;p.ac=bag.ac;p.win=0;p.sd=0;p.ga=0;E.dm=G.f[1];E.dm.ghost=1;E.dm.ac=0;E.cx=p.x;G.cam=d.ex?W-G.VW:0;
 if(d.al&&d.al[1]===0)evAlly(d.al[0],p.x-74);bgOf(d.bg);if(d.after)bgOf(d.after);show('fight')}
function evAlly(id,x){const ch=chOf(id),a=fighter(ch,x,1);a.sd=0;a.hp=a.mx=a.show=id==='gojo'?64:70;a.am=[.38,.36,.28,.24,.18,.13,.1,.06][E.i]??.38;a.dm=[1,.85,.55,.48,.46,.4,.4,.4][E.i]??1;a.ally=1;a.alt=G.pick[0]===ch;a.sp=360;a.ac=0;E.al=a}
function evTalk(l,then){l=(l||[]).filter(Boolean);if(!l.length)return then?.();E.say={l,i:0,then};talkShow()}
const T9=k=>TALK[SN(E.i)]?.[k];
function evWave(n){
 E.wi=n;E.ph='wave';E.t=0;E.cameo=false;const d=E.d,p=G.f[0];if(d.al&&d.al[1]===n&&n>0){evAlly(d.al[0],p.x-260);burst(E.al.x,-70,16,['#8fd0ff','#fff'],6)}
 E.q=d.w[n].split(' ').map((s,i)=>({side:s[0],id:s.slice(1).replace('*',''),el:s.endsWith('*'),t:40+i*24,late:s.endsWith('pq')}));
 if(E.d.ex&&n===3){E.dk=1;evTalk(T9('d'))}if(n===2&&E.i===1)evTalk([...T9('b'),'エイハ「牢のロック、外からこじ開けた。ゴジョー、行ける？」'])}
function evSpawn(q){
 const ex=E.d.ex,B=ex&&BOSSX[q.id]||BOSS[q.id],x=q.side==='L'?clamp(G.cam-60,-34,W*.5):clamp(G.cam+G.VW+60,W*.5,W+34),m=B?fighter(chOf(q.id),x,q.side==='L'?1:-1):fighter(0,x,q.side==='L'?1:-1);m.sd=1;m.ac=0;m.enter=1;
 if(B){m.boss=q.id==='pq'&&E.i===1?0:1;m.hp=m.mx=m.show=B[0];m.lv=B[1];m.am=B[2];m.ga=35;m.name=CH[m.ch].name;if(B[3])m.dm=B[3];if(q.id==='yamis')E.main=m;if(!q.late||m.boss)E.ban={t:0,n:m.name,ch:m.ch};sfx.roar();if(q.flee){m.flee=1;m.ghost=1;m.boss=0;E.ban={t:0,n:m.name,ch:m.ch}}}
 else{const M=MOB[q.id];m.mob=q.id;m.M=M;m.hp=m.mx=m.show=M.hp*(q.el?1.6:1)*PW(E.i).hp;m.am=(q.el?1.25:1)*PW(E.i).am;m.el=q.el;m.hard=!!M.hard;m.st='walk';m.at=0;m.w=30+dice(40);m.name=M.n;if(M.big)E.ban={t:0,n:M.n}}
 E.foes.push(m)}
/* 敵の動き。st：walk 近づく → pre 予告 → act 攻撃 → rest すき */
const mhit=(m,x0,x1,dmg,H={},top=70)=>{const S=m.hs||(m.hs=new Set());for(const o of rivals(m))if(!S.has(o)&&o.x>Math.min(x0,x1)&&o.x<Math.max(x0,x1)&&o.y>-top){S.add(o);hurt(m,o,{dmg,stun:18,kb:6,w:'ドンッ',...H},o.x,o.y-60)}};
function mobTick(m){
 if(gripOf(m)){m.show=lerp(m.show,m.hp,.1);m.st='rest';m.at=20;return}
 const M=m.M,Q=PW(E.i),PR=Math.round(M.pre*Q.pre),o=nearTo(rivals(m),m.x);if(m.hitT>0)m.hitT--;m.show=lerp(m.show,m.hp,.1);if(m.slow>0)m.slow--;if(m.poison>0){m.poison--;m.hp=Math.max(1,m.hp-.045)}if(m.pq>0)m.pq--;
 if(m.ice>0){m.ice--;return}m.y+=m.vy;if(m.y<0)m.vy+=FALL;else{m.y=0;m.vy=0}
 if(m.down){m.x+=m.vx;m.vx*=.9;m.dt=(m.dt||0)+1;return}
 if(m.stun>0&&!m.hard){m.stun--;m.x+=m.vx;m.vx*=.86;if(m.st==='pre'||m.st==='act'){m.st='rest';m.at=8}return}
 if(!o)return;const d=o.x-m.x,D=Math.abs(d),to=d>=0?1:-1,sp=M.sp*Q.sp*(m.slow>0?.5:1);m.walk+=.12;
 const go=(st,at)=>{m.st=st;m.at=at;m.hs=new Set()};if(m.enter){if(m.x>50&&m.x<W-50)m.enter=0;else{m.x+=(m.x<W/2?1:-1)*Math.max(2.4,sp);m.face=m.x<W/2?1:-1;return}}
 const walk=(stop,then)=>{if(m.mob!=='gate'||m.walk%6<.13)m.face=to;if(m.w>0)m.w--;if(D>stop)m.x+=to*sp;else if(D<stop*.55&&stop>150)m.x-=to*sp*.8;if(D<stop+26&&!m.w&&o.hp>0){go('pre',PR);then?.()}};
 /* ジョーロが闇にまぎれている間は、見失ってうろうろする */
 if(m.st==='walk'){const j=yamiBy(m);if(j&&!yamiSee(j)&&!E.al){if(G.t%50===0)m.face=Math.random()<.5?1:-1;m.x=clamp(m.x+m.face*sp*.35,40,W-40);return}
  if(m.mob==='chip')walk(190);else if(m.mob==='gate')walk(62);else if(m.mob==='box')walk(170,()=>{m.tx=o.x});else if(m.mob==='tag')walk(270);else if(m.mob==='spark')walk(64);else if(m.mob==='film')walk(260);else if(m.mob==='lock')walk(74);
  else{m.face=to;if(m.w>0)m.w--;else go('pre',PR)}return}
 m.at--;
 if(m.st==='pre'){if(m.at===PR-1)sfx.cur();if(m.at<=0){go('act',{chip:26,gate:16,box:42,tag:10,spark:4,film:30,roller:150,lock:44}[m.mob]);if(m.mob==='box'){m.vy=-13.4;m.bx=clamp((o.x-m.x)/32,-7,7);sfx.jump()}if(m.mob==='tag')m.thr=1;if(m.mob==='film'||m.mob==='chip'||m.mob==='roller')sfx.dash()}return}
 if(m.st==='act'){
  if(m.mob==='chip'){m.x+=m.face*8.6;mhit(m,m.x-24,m.x+m.face*34,4,{w:'ゴツッ'},46)}
  else if(m.mob==='gate'){if(m.at===10){sfx.swing();mhit(m,m.x-m.face*8,m.x+m.face*92,5,{w:'ガシャンッ',stun:22})}}
  else if(m.mob==='box'){m.x+=m.bx;if(m.y>=0&&m.at<40){sfx.quake();burst(m.x,-6,10,['#c98d5b','#fff'],6);mhit(m,m.x-66,m.x+66,5,{w:'ドスンッ'},34);go('rest',34)}}
  else if(m.mob==='tag'){if(m.thr){m.thr=0;G.shots.push({k:'slip',o:m,x:m.x+m.face*24,y:-62,vx:m.face*(m.el?7.6:6.4),vy:0,r:0,d:3});if(m.el)G.shots.push({k:'slip',o:m,x:m.x+m.face*24,y:-26,vx:m.face*5.4,vy:0,r:0,d:3});sfx.shot()}}
  else if(m.mob==='spark'){sfx.splat();burst(m.x,-20,22,['#ff5a3a','#ffd24a','#fff'],8);mhit(m,m.x-78,m.x+78,6,{w:'ボンッ',stun:22,kb:8},76);m.hp=0;m.down=true;m.boom=1;return}
  else if(m.mob==='film'){m.x+=m.face*12.5;mhit(m,m.x-20,m.x+m.face*34,4,{w:'ジョキッ'},70)}
  else if(m.mob==='roller'){m.x+=m.face*8.4;mhit(m,m.x-60,m.x+m.face*78,M.d,{w:'ガタンッ',kb:9,stun:26},92);if(m.x<96||m.x>W-96){m.x=clamp(m.x,96,W-96);sfx.quake();if(!calm)G.shake=8;go('rest',84);return}}
  else if(m.mob==='lock'){if(m.at===40||m.at===20){m.hs=new Set();sfx.swing()}if(m.at===36||m.at===16)mhit(m,m.x-m.face*30,m.x+m.face*112,7,{w:'ガキンッ',stun:22,kb:7},100)}
  m.x=clamp(m.x,24,W-24);if(m.at<=0)go('rest',({chip:34,gate:42,tag:70,film:36,lock:74}[m.mob]||30)*Q.gap|0);return}
 if(m.at<=0){m.st='walk';m.w=(14+dice(26))*Q.gap|0;m.face=to}}
/* 敵が受けるダメージの倍率。0 ならはね返す */
function mobGuard(a,m,o){const front=(a.x-m.x)*m.face>0;if(m.mob==='gate'&&front&&m.st!=='act'&&m.st!=='rest'&&!o.sup)return .2;if(m.mob==='roller')return m.st==='rest'?1.35:.45;if(m.mob==='lock')return m.st==='rest'?front?1.1:1.7:.55;return 1}
function evSplash(a,d,o){const A=a.act;if(!A||E.side(a)||a.ch>10&&A.k!=='p'&&A.k!=='k')return;const w=A.k==='x',s=G.stop;for(const q of E.hostile(a))if(q!==d&&(w?Math.sign(q.x-a.x)===Math.sign(d.x-a.x)&&Math.abs(q.x-a.x)<540:Math.abs(q.x-d.x)<60&&Math.abs(q.y-d.y)<70))hurt(a,q,{...o,spl:1},q.x,q.y-60);G.stop=Math.max(s,G.stop)}
function evKo(a,d){
 d.down=true;d.act=null;d.vy=-7;d.vx=(Math.sign(d.x-a.x)||1)*4;d.stun=999;d.dt=0;d.cl=null;d.fake=0;sfx.ko();
 if(d===G.f[0]){G.stop=16;E.ph='lose';E.t=0;return}
 if(d===E.al){word(d.x,-150,CH[d.ch].name+'、離脱','#a8dcff',24);return}
 E.kc++;burst(d.x,-50,16,['#fff','#ffd24a','#ff7a4a'],7);if(d.boss||d.M?.big){G.stop=20;if(!calm)G.shake=12;G.shots=G.shots.filter(s=>!E.side(s.o))}}
function evStep(){
 const p=G.f[0];if(E.say)return;if(E.fin)return finTick();if(E.cine)return cineTick();E.t++;G.time=60;if(E.d.ex){if(!E.dream&&E.main&&E.main.down&&E.ph==='wave')dreamStart();if(E.ph==='dream')dreamTick();else if(E.dream&&E.ph==='wave')yumeMid()}
 if(E.ban&&++E.ban.t>110)E.ban=null;
 if(E.ph==='card'){if(E.t===16)sfx.bell();if(E.t>96){E.ph='talk0';evTalk(T9('a'),()=>evWave(0))}return}
 for(const f of[p,E.al])if(f&&f.iv>0)f.iv--;
 E.clock++;if(p.act){if(p.act.k==='x')E.usedX=1;if(p.act.k==='s')E.usedS=1}if(p.dash>0)E.usedD=1;if(p.hitT>0&&p.hits>E.mh)E.mh=p.hits;
 /* 進む */
 if(E.ph==='scroll'){const s=E.dir*733/64;if(E.t<=64){E.ox+=s;for(const f of[p,...(E.al?[E.al]:[])]){f.x-=s*.86;f.face=E.dir;f.vx=E.dir*4;f.walk+=.3;f.act=null}p.x=clamp(p.x,60,W-60);E.cx-=s;G.cam-=s}else{p.vx=0;if(E.al)E.al.x=clamp(E.al.x,60,W-60);evWave(E.wi+1)}return}
 /* 出現 */
 const alive=E.foes.filter(m=>!m.down&&!m.flee);
 if(E.ph==='wave'){for(const q of E.q){if(q.late&&alive.length>1)continue;if(--q.t<=0&&alive.length+E.foes.filter(m=>m.flee).length<3){q.go=1;evSpawn(q);alive.push(0)}}E.q=E.q.filter(q=>!q.go);
  if(E.d.cameo&&E.wi===1&&!E.cameo&&!E.q.length&&(E.t>150||!alive.length)){E.cameo=true;evSpawn({side:'R',id:'pq',flee:1})}}
 /* 出てきたばかりの敵は、姿が画面に入るまで攻撃が当たらない（見えないうちに倒れないように） */
 for(const m of E.foes){if(m.hid===undefined)m.hid=1;if(m.hid&&(++m.hid>200||m.x>G.cam+26&&m.x<G.cam+G.VW-26))m.hid=0}
 /* いちばん近い敵。左右を入れている向きを優先する */
 const L=E.hostile(p),h=p.held;if(!p.act||!G.f[1]||G.f[1].down){let l=L;const w=h.r&&!h.l?1:h.l&&!h.r?-1:0;if(w){const s=L.filter(o=>(o.x-p.x)*w>0&&Math.abs(o.x-p.x)<330);if(s.length)l=s}G.f[1]=nearTo(l,p.x)||E.dm}
 if(G.f[1]===E.dm){E.dm.x=p.x+(h.l?-1:h.r?1:p.face)*400;E.dm.y=0}p.aim0=G.f[1]===E.dm?null:G.f[1];
 update(p,G.f[1]);p.x=clamp(p.x,42,W-42);
 if(E.d.ex&&E.al&&E.al.down&&E.al.dt>90)E.al=null;const al=E.al;if(al&&!(al.down&&al.dt>70&&!E.d.ex)){al.dt=(al.dt||0)+(al.down?1:0);const o=nearTo(E.hostile(al),al.x);al.aim0=o;if(!al.down){if(Math.abs(al.x-p.x)>430||!o){al.held={};if(Math.abs(al.x-p.x)>90)al.held[p.x>al.x?'r':'l']=true}else think(al,o,1.1);al.ga=Math.min(al.ga,60);evAssist(al,o)}update(al,o||{...E.dm,x:al.x+(p.x>al.x?300:-300)});al.x=clamp(al.x,42,W-42)}
 for(const m of E.foes){if(m.timeWarp>0){m.timeWarp--;if(G.t%2)continue}if(m.mob)mobTick(m);else evBoss(m)}
 for(const m of E.foes)if(m.boss&&!m.down&&!p.down&&!m.act&&!p.act&&Math.abs(m.x-p.x)<44&&Math.abs(m.y-p.y)<70){const s=m.x>=p.x?1:-1;p.x=clamp(p.x-s*1.5,42,W-42);m.x=clamp(m.x+s*1.5,42,W-42)}
 shots();evHz();E.foes=E.foes.filter(m=>!(m.down&&(m.dt||0)>46)&&!m.gone);
 const b=E.foes.find(m=>m.boss&&!m.down);if(b&&!E.mid&&b.hp<b.mx/2&&E.i!==1){E.mid=true;evTalk(E.d.ex?null:T9('b'))}
 if(E.ph==='wave'&&!E.q.length&&!E.foes.some(m=>!m.down)){
  G.shots=G.shots.filter(s=>!E.side(s.o));G.quake=null;E.t=0;if(E.wi===3&&E.d.ex)E.dream?finStart():dreamStart();else if(E.wi===3){E.ph='win';if(E.d.ex)evTalk([T9('b')[2]])}
  else{{const hv=E.d.ex?50:8;p.hp=Math.min(100,p.hp+hv);if(E.d.ex)p.poison=0;if(E.al&&!E.al.down)E.al.hp=Math.min(E.al.mx,E.al.hp+E.al.mx*.08);word(p.x,p.y-150,'回復 +'+hv,'#8fe89a',E.d.ex?32:24)}sfx.sup();
   if(E.d.ex){E.ph='sign';E.sign={x:clamp(p.x-160,90,W-120),f:0};evTalk([T9('b')[E.wi]])}else E.ph='go'}}
 if(E.ph==='sign'){const s=E.sign,A=p.act;if(!s.f&&A&&(A.k==='p'||A.k==='k')&&A.t===10&&Math.abs(s.x-p.x)<110&&(s.x-p.x)*p.face>-20){s.f=1;E.signs++;sfx.get();burst(s.x,-60,14,['#fff','#ffe08a'],6);word(s.x,-120,`空札 ${E.signs} / 3`,'#fff36b',26)}if(s.f&&++s.f>50){E.ph='go';E.sign=null}}
 if(E.ph==='go'&&(E.dir>0?p.x>W*.66:p.x<W*.34)&&!p.act&&p.y===0){E.ph='scroll';E.t=0;p.held={...p.held}}
 if(E.ph==='win'){if(al)al.held={};p.held={};if(E.t===20)sfx.sure();p.cheer=E.t>14&&!p.act;if(E.t>100){E.ph='after';evAfter()}}
 if(E.ph==='lose'&&E.t>100){E.ph='after';evOver(false)}
 lamp()}
function evBoss(m){
 const o=nearTo(rivals(m).filter(q=>q===G.f[0]||m.tk),m.x)||nearTo(rivals(m),m.x);if(G.t%240===0)m.tk=Math.random()<.35;m.aim0=o;if(m.iv>0)m.iv--;if(gripOf(m)){update(m,o||E.dm);return}
 if(m.down){m.dt=(m.dt||0)+.6;update(m,o||E.dm);return}if(!o)return;
 if(m.enter){if(m.x<0||m.x>W)m.face=m.x<W/2?1:-1;m.x+=m.face*3.4;m.vx=m.face*3.4;m.walk+=.3;if(m.x>120&&m.x<W-120)m.enter=0;return}
 if(m.flee){m.ft=(m.ft||0)+1;m.fw=m.fw||0;if(m.ft===1){m.x=E.dir>0?clamp(G.cam+G.VW+70,W*.4,W+70):clamp(G.cam-70,-70,W*.6);m.y=0} /* 画面のすぐ外から入ってくる */
  if(!m.fire){const d=o.x-m.x;m.face=Math.sign(d)||1;if(Math.abs(d)>190){m.x+=m.face*5.5;m.vx=m.face*5;m.walk+=.3}else m.vx=0;if(Math.abs(d)<=190&&m.ft>34||m.ft>170){m.fire=1;start(m,'s')}}if(m.act){m.vx=0;act(m,o)}if(m.fire&&!m.act&&++m.fw>24){if(m.fw===25){m.fd=m.x>W/2?1:-1;word(m.x,-170,'また来る！','#ffb14a',26);sfx.roar()}m.face=m.fd;m.x+=m.fd*6;m.y-=Math.min(9,(m.fw-24)*.35);m.walk+=.4;if(m.x<-90||m.x>W+90||m.y<-620)m.gone=1}m.nun+=.07;return}
 if(ukemi(m,o))return;
 think(m,o,m.lv);update(m,o);m.x=clamp(m.x,42,W-42)}
function ukemi(m,o){
 if(m.uk>0){const k=1-m.uk/26;m.uk--;m.x=clamp(m.x+m.ud*7.2,42,W-42);m.vx=m.ud*5;m.y=m.uy*(1-k)-Math.sin(Math.min(1,k)*Math.PI)*96;m.walk+=.3;m.nun+=.07;m.show=lerp(m.show,m.hp,.07);if(m.uk<=0){m.y=m.vy=m.vx=0;m.face=Math.sign(o.x-m.x)||1;m.ai.t=14;m.safe=10;m.ua=110;m.sk=0;m.held={};m.cd=Math.min(m.cd,1);tap(m,Math.abs(o.x-m.x)<96?Math.random()<.5?'k':'p':'s')}return true}
 if(m.ua>0){m.ua--;m.sk=0}else if(!(m.stun>0)&&!(m.ice>0))m.sk=Math.max(0,(m.sk||0)-.3);
 if(m.ic>0)m.ic--;if(m.ice>0&&!m.tz){if(m.ic>0&&!m.iw){m.ice=0;m.err=0;word(m.x,m.y-150,'もう凍らない！','#cfe2ff',22)}else m.iw=1}else if(m.iw){m.iw=0;m.ic=420;m.ua=70}
 const wall=m.x<150||m.x>W-150;if(!(m.stun>0&&m.sk>=(wall?30:46))||m.ice>0||m.down||[G.f[0],E.al].some(q=>q&&!q.down&&q.act&&q.act.k==='x')||G.cut)return false;
 m.sk=0;m.stun=0;m.act=null;m.dash=0;m.guard=false;m.uk=26;m.uy=Math.min(0,m.y);m.vy=0;m.safe=10;m.ud=wall?(m.x<W/2?1:-1):Math.sign(m.x-o.x)||1;m.face=-m.ud;sfx.dash();burst(m.x,m.y-70,12,['#fff','#cfe2ff','#ffe9a0'],6);word(m.x,m.y-CH[m.ch].tall-6,'受け身！','#cfe2ff',24);return true}
/* ---------- ボスだけの追加能力 ---------- どれも予告を見て避けられる。当たるのは自分だけ（味方には当たらない）
   柱 pil：足もとの輪が光ってから落ちる。横へよける　波 wav：床を走る。ジャンプでよける　盾 shd：受けるダメージが減る。たたくとこわれる　援軍 smn
   gap 次に使うまでの間、l 順番に使う技。体力が半分を切ると「本気」になり、間が短くなる */
const POW={0:{gap:520,l:['pil1']},1:{gap:430,l:['wave','pil1']},2:{gap:420,l:['pil3','wave']},3:{gap:420,l:['shd','pil3']},4:{gap:320,l:['warp','wave2','smn','pil3']},5:{gap:300,l:['fan','rain','shd','wave2']},6:{gap:280,l:['bomb','warp','wave2','smn','rain']},7:{gap:255,l:['fan','warp','heal','wave2','rain','shd','bomb','smn']}};
const PWN={0:{pil1:'撤去予定地'},1:{wave:'二重ロック',pil1:'落とし錠'},2:{pil3:'資材落下',wave:'床ぬき'},3:{shd:'四人ぶんの灯',pil3:'落盤注意'},4:{smn:'影の応援',wave2:'逆さ札の波',pil3:'偽の出口',warp:'影わたり'},5:{fan:'連続花火',shd:'花火の幕',rain:'火の粉の雨',wave2:'ねずみ花火'},6:{bomb:'集中空爆',wave2:'衝撃波',smn:'増援要請',warp:'急降下',rain:'じゅうたん爆撃'},7:{fan:'一気見',wave2:'逆再生の波',shd:'未公開の幕',bomb:'総集編',smn:'撮り直し',warp:'場面転換',rain:'山場の連続',heal:'巻き戻し'}};
const PWC=['#ff5a4a','#ffcf5a','#ffa24a','#ffd98a','#c79aff','#ff6ab0','#ff8a3a','#7fe0ff','#b48cff'],pil=(m,x,pre,w=46)=>E.hz.push({k:'pil',m,x:clamp(x,50,W-50),t:0,pre,w}),wav=(m,x,v)=>E.hz.push({k:'wav',m,x,v,t:0});
const POWX={gojo:{gap:270,l:['warp','slowf','wave2','pil3','shd']},eiha:{gap:260,l:['bomb','frz','rain','warp','wave2']},mingo:{gap:260,l:['pil3','wave2','shd','fan','pull']},yamis:{gap:410,l:['fan','warp','rain','dark','wave2','pull']},yokan:{gap:330,l:['warp','wave2','pil3']},peak:{gap:330,l:['bomb','rain','wave2']},yamig:{gap:240,l:['warp','fan','slowf','wave2','bomb']},yume:{gap:250,l:['warp','rain','wave2','fan','pil3']}},PWNY={rain:'流れ星のらくがき',warp:'まばたき',fan:'虹のカーテン',wave2:'寝返りの波',pil3:'三つの夢'};
const PWNX={pil3:'三つの杭',wave2:'両がわの影',fan:'闇のカーテン',rain:'黒い雨',bomb:'追ってくる影',warp:'背後',shd:'闇の衣',heal:'闇をすう',dark:'消灯',pull:'引きこむ闇',slowf:'重い時間',frz:'強制停止'};
const PWK=m=>E.d.ex?POWX[CH[m.ch].id]:POW[E.i];
/* 闇落ち鈴木：体力が3分の2でヨーカンとスネーキーピーク、3分の1で闇落ちゴジョーを呼ぶ。援軍がいるあいだは受けるダメージが減る */
function evPhase(){const m=E.main,p=G.f[0];if(!m||m.down||p.down||p.hp<=0)return;if(E.al&&!E.al.down&&!m.ph2)E.al.hp=Math.max(E.al.hp,18); /* おねかみは、闇落ちゴジョーが来るまで倒れない */
 const boom=()=>{m.stun=0;sfx.roar();sfx.sure();burst(m.x,-80,34,['#2a1247','#5a2a8c','#fff'],11);if(!calm)G.shake=14},add=(side,id)=>{evSpawn({side,id});const n=E.foes[E.foes.length-1];n.help=1;E.ban=null;return n};
 if(!m.ph1&&m.hp<=m.mx*2/3){m.ph1=1;add('L','yokan');add('R','peak');boom();evTalk(T9('g2'),()=>{evAlly('one',clamp(p.x-p.face*150,60,W-60));const a=E.al;a.am=.32;a.dm=.16;a.face=p.face;a.sp=200;burst(a.x,-70,24,['#fff','#c9a5ff','#ffd24a'],8);sfx.warp();word(a.x,-165,'おねかみ、参戦！','#e0b8ff',30);E.ban={t:0,n:'おねかみ 参戦',ch:a.ch}})}
 else if(!m.ph2&&m.hp<=m.mx/3){m.ph2=1;const g=add('R','yamig');boom();if(E.al&&!E.al.down){g.y=-900;g.enter=0;g.hid=1;E.cine={t:0,g,a:E.al};for(const f of[p,E.al,...E.foes]){f.act=null;f.dash=0;f.vx=0;f.held={}}E.hz=[];G.shots=[];G.quake=null}else evTalk(T9('g3').slice(1))}
 m.dm=E.foes.some(q=>q.help&&!q.down)?.72:1}
/* 闇落ちゴジョーが、時間を止めておねかみをたおす場面。このあいだ、ほかの動きは止める */
function cineTick(){const C=E.cine,{g,a}=C,p=G.f[0],t=++C.t,S0=34,S1=112;if(t===1){sfx.bell();const d=a.x-p.x;C.ax=clamp(Math.abs(d)>250||Math.abs(d)<90?p.x+(Math.sign(d)||1)*170:a.x,90,W-90);a.y=0;a.vy=0;a.stun=a.ice=0}
 for(const f of[p,...E.foes])if(f!==g&&f.y<0){f.vy=(f.vy||0)+FALL;f.y=Math.min(0,f.y+f.vy);if(f.y===0)f.vy=0}
 if(t<=16)a.x=lerp(a.x,C.ax,.25);if(t===12)word(a.x,-168,'……え？','#fff',28);
 if(t===22){sfx.dash();g.x=a.x;g.act={k:'s',t:14,dur:60,hit:1,x0:a.x,fx:-420,X:a.x}}if(t>=22&&t<S0){g.hid=0;g.x=a.x+(a.x>p.x?46:-46);g.y=Math.min(0,-420*(1-(t-22)/(S0-22)));g.face=Math.sign(a.x-g.x)||1}
 if(t===S0){g.y=0;sfx.flash();sfx.warp();tone(900,60,.7,'sawtooth',.16);sfx.quake();if(!calm)G.shake=12;word(a.x,-190,'時よ、止まれ','#cfe2ff',34);g.act={k:'x',t:TZ0,dur:168,hit:1,X:a.x};a.err=2;a.ice=99}
 if(t>S0&&t<S1){g.act.t=TZ0+(t-S0)*(TZ1-2-TZ0)/(S1-S0);if((t-S0)%9===0){C.n=(C.n||0)+1;g.x=clamp(a.x+(C.n%2?1:-1)*(52+C.n*5),42,W-42);g.face=Math.sign(a.x-g.x)||1;sfx.swing();burst(a.x+rnd(-22,22),-rnd(40,130),5,['#fff','#cfe2ff'],6)}if(t%6===0)tone(1300,1250,.03,'square',.05)}
 if(t===S1){g.act.t=TZ1;sfx.brk();sfx.ko();sfx.flash();if(!calm)G.shake=20;C.d=Math.sign(a.x-g.x)||1;a.ice=0;a.err=0;a.hp=0;a.down=true;a.stun=999;a.vy=-10;a.vx=C.d*6;burst(a.x,-80,46,['#ff4a5a','#fff','#cfe2ff','#c9a5ff'],13);word(a.x,-150,'瞬殺','#ff4a5a',58)}
 if(t>S1){g.act=t<S1+8?g.act:null;if(g.act)g.act.t=TZ1+(t-S1);a.x=clamp(a.x+a.vx,42,W-42);a.y+=a.vy;if(a.y<0)a.vy+=FALL;else{a.vy=a.vy>3?-a.vy*.3:0;a.y=0;a.vx*=.8}a.show=lerp(a.show,0,.12);g.face=Math.sign(p.x-g.x)||1}
 if(t===S1+62){g.pw=150;g.cd=70;g.ai.t=50;p.iv=60;E.cine=null;E.ban={t:0,n:g.name,ch:g.ch};a.dt=30;evTalk(T9('g3'))}}
function evPower(m){
 const K=PWK(m),p=G.f[0],PN=m.ch==='yume'?PWNY:E.d.ex?PWNX:PWN[E.i];if(!K||!(m.boss||m.mob==='lock')||m.down||m.enter||E.ph!=='wave'||p.down)return;
 if(!m.rage&&m.hp<m.mx*.5){m.rage=1;if(m.lv)m.lv=Math.min(3,m.lv+.25);m.am*=1.06;m.pw=70;word(m.x,m.y-190,'本気！','#ff5a4a',40);sfx.roar();burst(m.x,m.y-80,26,['#ff5a4a','#ffd24a','#fff'],9);if(!calm)G.shake=10}
 m.pw=(m.pw??K.gap*.55)-(m.rage?1.45:1);if(m.pw>0||m.stun>0||m.ice>0||m.act&&m.act.k==='x')return;m.pw=K.gap*rnd(.85,1.15);
 const k=K.l[(m.pn=(m.pn??-1)+1)%K.l.length],ex=E.d.ex,q=(ex?50:Math.max(36,58-E.i*2.6))*(m.rage?ex?.92:.88:1)|0;
 if(k==='smn'&&((m.sm||0)>=3||E.foes.filter(o=>!o.down).length>=3)){m.pw=60;return}
 if(k==='heal'&&((m.hn||0)>=2||m.hp>m.mx*.75)){m.pw=30;return}if(k==='heal')m.hn=(m.hn||0)+1;
 word(m.x,m.y-175,PN[k],PWC[E.i],25);sfx.sure?.();m.cast=36;if(m.rage&&E.i>3&&!m.cmb){m.cmb=1;m.pw=52}else m.cmb=0;
 if(k==='pil1'){pil(m,p.x,q)}
 else if(k==='pil3'){const s=dice(2)?1:-1;pil(m,p.x,q);pil(m,p.x+s*125,q+16);pil(m,p.x-s*125,q+32)}
 else if(k==='bomb'){for(let i=0;i<(ex?3:4);i++)E.hz.push({k:'pil',m,x:p.x,t:-i*(ex?32:24),pre:q,w:ex?42:50,aim:1})}
 else if(k==='fan'){const s=p.x<W/2?1:-1,x=clamp(p.x-s*230,60,W-60);for(let i=0;i<(ex?5:6);i++)E.hz.push({k:'pil',m,x:clamp(x+s*i*(ex?104:92),50,W-50),t:-i*(ex?14:11),pre:q,w:ex?38:44})}
 else if(k==='wave'){const s=Math.sign(p.x-m.x)||1;E.hz.push({k:'wav',m,x:m.x+s*30,v:s*6.4,t:-24})}
 else if(k==='wave2'){for(const s of[-1,1]){E.hz.push({k:'wav',m,x:m.x+s*30,v:s*6.8,t:-24});if(m.rage)E.hz.push({k:'wav',m,x:m.x+s*30,v:s*6.8,t:-70})}}
 else if(k==='rain'){for(let i=0;i<(ex?6:9);i++)E.hz.push({k:'pil',m,x:i%3===0?p.x:rnd(60,W-60),t:-i*(ex?23:17),pre:q,w:ex?33:38,aim:i%3===0?1:0})}
 else if(k==='warp')m.wp=38;
 else if(k==='dark')E.dkt=330;
 else if(k==='pull')m.pull=105;
 else if(k==='slowf'){timeField(p,150)}
 else if(k==='frz'){pil(m,p.x,q+8,58);E.hz.at(-1).frz=1}
 else if(k==='heal'){m.heal=130;m.hl0=m.hp}
 else if(k==='shd'){m.shd=m.shm=26+E.i*3;m.sht=600}
 else if(k==='smn'){m.sm=(m.sm||0)+1;evSpawn({side:m.x>p.x?'L':'R',id:['tag','spark','film'][Math.max(0,E.i-5)]||'tag'});const n=E.foes[E.foes.length-1];n.smn=1;n.hp=n.mx=n.show=n.mx*.6}}
const wpX=p=>clamp(p.x-p.face*88,50,W-50);
function evHz(){
 const p=G.f[0];evPhase();if(E.dkt>0)E.dkt--;for(const m of E.foes){evPower(m);if(m.pull>0){if(m.down||m.stun>0)m.pull=0;else{m.pull--;if(p.y===0&&!p.dash)p.x=clamp(p.x+Math.sign(m.x-p.x)*2.3,42,W-42);if(m.pull%9===0)burst((p.x+m.x)/2,-60,3,['#2a1247','#8a5ad0'],4);if(m.pull===30)wav(m,m.x,Math.sign(p.x-m.x)*7.2)}}if(m.cast>0)m.cast--;if(m.shd>0&&--m.sht<=0)m.shd=0;if(m.down){m.wp=m.heal=0;continue}
  if(m.wp>0){if(m.stun>0)m.wp=0;else if(--m.wp===0){burst(m.x,m.y-70,16,['#2a1c3a',PWC[E.i]],7);m.x=wpX(p);m.y=0;m.vy=0;m.face=Math.sign(p.x-m.x)||1;m.act=null;m.dash=0;burst(m.x,-70,16,['#2a1c3a',PWC[E.i]],7);sfx.dash();start(m,'p')}}
  if(m.heal>0){if(m.hl0-m.hp>9){m.heal=0;m.stun=34;m.act=null;word(m.x,m.y-150,'回復を止めた！','#fff36b',30);sfx.brk()}else if(--m.heal===0){m.hp=Math.min(m.mx,m.hp+m.mx*.12);word(m.x,m.y-150,'体力が戻った','#8fffb0',30);sfx.sup()}}}
 for(const z of E.hz){if(z.m.down||E.ph!=='wave'){z.dead=1;continue}z.t++;if(z.t<0){continue}
  if(z.k==='pil'){if(z.aim){z.x=clamp(p.x,50,W-50);z.aim=0}if(z.t===1)sfx.cur();if(z.t===z.pre){sfx.quake();burst(z.x,-8,14,[PWC[E.i],'#fff'],7);if(!calm)G.shake=Math.max(G.shake,5)}if(z.t>=z.pre&&z.t<z.pre+9&&!z.hit&&Math.abs(p.x-z.x)<z.w+8&&p.y>-190){z.hit=1;if(hurt(z.m,p,{dmg:E.d.ex?4.2:6,stun:E.d.ex?14:20,kb:5,w:'ドガッ',spl:1},p.x,p.y-60)==='hit'&&z.frz&&p.hp>0){p.ice=42;p.err=1;p.stun=0}}if(z.t>z.pre+22)z.dead=1}
  else{if(z.t===1)sfx.dash();z.x+=z.v;if(!z.hit&&Math.abs(p.x-z.x)<24&&p.y>-30){z.hit=1;hurt(z.m,p,{dmg:5,stun:18,kb:6,w:'ザザッ',spl:1},p.x,p.y-30)}if(z.x<-40||z.x>W+40)z.dead=1}}
 E.hz=E.hz.filter(z=>!z.dead)}
function hzDraw(gy){const col=PWC[E.i];c.save();c.translate(-G.cam,gy);c.lineCap='round';
 for(const z of E.hz){if(z.t<0)continue;if(z.k==='pil'){const k=z.t/z.pre;if(k<1){c.globalAlpha=.25+.3*k;c.fillStyle=col;c.fillRect(z.x-z.w,-240,z.w*2,240);c.globalAlpha=1;path(col+'66',3,()=>c.ellipse(z.x,-1,z.w,11,0,0,7));c.strokeStyle=G.frame%8<4?'#fff':col;c.lineWidth=4;c.beginPath();c.ellipse(z.x,-1,z.w*k,11*k,0,0,7);c.stroke();txt('！',z.x,-70,30,'#fff','center',6)}
   else{c.globalAlpha=Math.max(0,1-(z.t-z.pre)/22);c.fillStyle=col;c.fillRect(z.x-z.w,-G.VH,z.w*2,G.VH);c.fillStyle='#fff';c.fillRect(z.x-z.w*.55,-G.VH,z.w*1.1,G.VH);c.globalAlpha=1}}
  else{const s=Math.sign(z.v),b=Math.sin(G.frame*.7)*3;path(col,3.5,()=>{c.moveTo(z.x-s*26,0);c.quadraticCurveTo(z.x-s*8,-14,z.x+s*4,-36-b);c.quadraticCurveTo(z.x+s*24,-18,z.x+s*20,0);c.closePath()});path('#fff',0,()=>{c.moveTo(z.x-s*8,0);c.quadraticCurveTo(z.x,-10,z.x+s*5,-22-b);c.quadraticCurveTo(z.x+s*13,-10,z.x+s*11,0);c.closePath()})}}
 for(const m of E.foes){if(m.down)continue;if(m.wp>0){const x=wpX(G.f[0]);c.globalAlpha=.75;path('#1c1028',3,()=>c.ellipse(x,-1,40*(1-m.wp/46),9,0,0,7));c.globalAlpha=1;txt('！',x,-60,32,col,'center',6)}if(m.heal>0){const k=1-m.heal/130;c.strokeStyle='#5dff8a';c.lineWidth=6;c.beginPath();c.arc(m.x,m.y-78,74,-Math.PI/2,-Math.PI/2+Math.PI*2*k);c.stroke();txt('たたいて止めろ！',m.x,m.y-172,19,'#8fffb0','center',5)}if(m.rage)sayGlow(m.x,m.y-75,95+Math.sin(G.frame*.2)*8,'#ff3a2a',.42);if(m.shd>0){const n=Math.ceil(4*m.shd/m.shm);c.strokeStyle=col;c.lineWidth=3;c.globalAlpha=.55;c.beginPath();c.ellipse(m.x,m.y-72,64,88,0,0,7);c.stroke();c.globalAlpha=1;for(let i=0;i<n;i++){const a=G.frame*.045+i*Math.PI/2,x=m.x+Math.cos(a)*64,y=m.y-72+Math.sin(a)*86;sayGlow(x,y,22,col,.7);ball(x,y,8,'#fff2c0')}}}
 for(const m of E.foes)if(m.boss&&m!==E.foes.find(q=>!q.down&&q.boss)&&!m.down)miniBar(m.x,m.y-CH[m.ch].tall-8,m.hp/m.mx,'#ff5a4a',64);
 c.restore()}
/* 味方の援護：ゴジョーは敵を短くスローに、ミンゴは近くの自分への弾をふせぐ */
function evAssist(a,o){if(a.sh>0)a.sh--;if(--a.sp>0||!o)return;a.sp=620;if(CH[a.ch].id==='gojo'){for(const q of E.hostile(a))timeField(q,100);word(a.x,a.y-165,'ゴジョーの援護：時の支配','#a5f6ff',22)}else if(CH[a.ch].id==='one'){for(const q of E.hostile(a)){q.stun=Math.max(q.stun,26);q.act=q.act&&q.act.k==='x'?q.act:null;burst(q.x,q.y-80,10,['#fff','#c9a5ff'],5)}sfx.cur();sfx.flash();word(a.x,a.y-165,'おねかみの援護：ストップ','#e0b8ff',22)}else{a.sh=200;sfx.brk();word(a.x,a.y-165,'ミンゴの援護：通行止め','#ffb8b0',22)}}
function evAfter(){const d=E.d;evTalk(T9('c'),()=>{if(d.after){E.bg=d.after;E.train=1;sfx.sure();evTalk([...(T9('e')||[]),'エイハ「路線図、復旧。全線つながった」'],()=>evOver(true))}else if(d.ex)evTalk(T9('f'),()=>evOver(true));else evOver(true)})}
/* ---------- 描く ---------- */
function evScene(gy){
 const cam=E.ox+G.cam;bgDraw(E.bg,gy,cam,3300-G.VW);
 c.save();c.translate(-cam,gy);const dark=/metro|jail/.test(E.bg);if(E.bg!=='campus')for(let x=Math.floor((cam-80)/460)*460+150;x<cam+G.VW+80;x+=460){if(dark){box(x-8,-236,16,238,'#4a4252',3);box(x-20,-10,40,12,'#5d5468',3);box(x-26,-246,52,14,'#5d5468',3);sayGlow(x,-218,60,'#ffc86a',.45);path('#ffe9a0',2.5,()=>c.roundRect(x-9,-232,18,22,5))}else{box(x-5,-170,10,172,'#6b4630',3);box(x-5,-166,40,7,'#6b4630',3);sayGlow(x+28,-138,52,'#ffb45a',.4);path('#ff8a4a',2.5,()=>c.ellipse(x+28,-140,13,17,0,0,7));c.fillStyle='#ffe9a0';c.fillRect(x+21,-146,14,3)}}
 if(E.d.ex&&E.sign){const s=E.sign,k=s.f?Math.abs(Math.cos(Math.min(s.f,20)/20*Math.PI)):1,x=s.x+E.ox;box(x-4,-54,8,56,'#7a5234',3);c.save();c.translate(x,-78);c.scale(Math.max(.06,k),1);box(-34,-24,68,46,s.f>10?'#fff4d0':'#e9dcc0',3);if(s.f>10)txt(['窓','扇','■'][E.signs-1]||'',0,10,26,'#7a3323','center',0);else txt('？',0,9,24,'#c9b48a','center',0);c.restore();if(!s.f)txt('なぐって、めくろう',x,-124,16,'#fff36b','center',5)}
 if(E.train){const x=cam+G.VW+500-(G.frame*9%(G.VW+1500));for(let i=0;i<3;i++){box(x+i*250,-190,240,130,'#e9eef2',4);box(x+i*250,-112,240,18,'#e23a2c',2);for(let j=0;j<4;j++)box(x+i*250+18+j*54,-172,40,40,'#ffe9a0',2.5)}}
 c.restore()}
function mobDraw(m){
 const M=m.M,t=G.frame,pre=m.st==='pre',act=m.st==='act',rest=m.st==='rest',z=m.el?1.16:1,sh=pre&&t%6<3?1.5:0;if(m.boom)return;
 c.save();c.translate(m.x+(sh?rnd(-sh,sh):0),m.y);if(m.down){c.globalAlpha=Math.max(0,1-(m.dt||0)/46);c.rotate(m.face*-.02*(m.dt||0))}c.scale(m.face*z,z);c.lineJoin=c.lineCap='round';const bob=Math.sin(m.walk*3)*3;
 if(pre){c.strokeStyle='#ff4a2a';c.lineWidth=4;c.globalAlpha=.8;c.beginPath();if(m.mob==='film'||m.mob==='chip'||m.mob==='roller'){c.setLineDash([14,9]);c.moveTo(30,-24);c.lineTo(m.mob==='film'?360:m.mob==='roller'?520:240,-24)}else if(m.mob==='spark'||m.mob==='box')c.ellipse(m.mob==='box'?0:0,-1,m.mob==='spark'?78:60,10,0,0,7);else c.arc(40,-M.h*.5,18,0,7);c.stroke();c.setLineDash([]);c.globalAlpha=1}
 const say=(s,x,y,z,col,lw)=>{c.save();c.translate(x,y);c.scale(m.face,1);txt(s,0,0,z,col,'center',lw);c.restore()};const eye=(x,y,g=8,r=3.6,col='#fff')=>{for(const e of[x-g/2,x+g/2+3]){ball(e,y,r+1.6,col);c.fillStyle=pre||act?'#e23a2c':INK;c.beginPath();c.arc(e+1,y,r*.55,0,7);c.fill()}};
 if(m.mob==='chip'){c.save();c.translate(0,-26+Math.abs(bob)*-1);c.rotate(act?.35:pre?-.3:0);path('#8d8794',3,()=>{c.moveTo(-26,-10);c.lineTo(-12,-28);c.lineTo(16,-26);c.lineTo(28,-6);c.lineTo(22,22);c.lineTo(-20,24);c.closePath()});c.strokeStyle='#ff4a2a';c.lineWidth=4;c.beginPath();c.moveTo(-10,-26);c.lineTo(-2,-8);c.lineTo(-12,6);c.lineTo(-4,22);c.stroke();eye(10,-6);c.restore()}
 else if(m.mob==='gate'){box(-16,-10,12,12,'#4a5264',3);box(6,-10,12,12,'#4a5264',3);box(-20,-78+bob*.4,40,68,'#6f7789',3);for(let i=0;i<4;i++)box(-16+i*10,-72,5,56,'#c6cede',2);eye(6,-62);box(20,-74,9,60,rest?'#7a7f8c':'#aab4c8',3);c.save();c.translate(26,-44);c.rotate(pre?-1.3:act?.5:-.5);box(0,-5,34,9,'#ffc62b',3);ball(36,0,9,'#ffc62b');c.restore()}
 else if(m.mob==='box'){c.save();c.scale(1+(pre?.12:0),1-(pre?.18:0));c.rotate(m.y<0?m.vy*.02:0);box(-24,-46,48,46,'#a5703f',3);box(-24,-30,48,7,'#7a4d28',2);box(-6,-46,12,46,'#7a4d28',2);path('#2b1a12',0,()=>c.arc(-16,-6,10,0,7));eye(8,-20);c.restore()}
 else if(m.mob==='tag'){c.save();c.translate(0,-40+bob);c.scale(pre?Math.cos(t*.5):1,1);box(-20,-30,40,56,act||pre?'#fff':'#e8473a',3);say(pre?'？':'撤去',0,-8,15,pre?'#e8473a':'#fff',0);eye(0,8);c.restore();box(-3,-12,6,12,'#7a4d28',2)}
 else if(m.mob==='spark'){const f=pre&&(m.at<24?t%4<2:t%10<5);box(-17,-34+Math.abs(bob)*-1,34,34,f?'#fff':'#ec432c',3);box(-17,-22-Math.abs(bob),34,9,'#fff',1);eye(4,-26-Math.abs(bob),7,3);c.strokeStyle='#ffd24a';c.lineWidth=3;c.beginPath();c.moveTo(0,-36-Math.abs(bob));c.quadraticCurveTo(6,-48,14,-46);c.stroke();ball(15,-46-Math.abs(bob)*.5,f?6:3.5,'#ffd24a')}
 else if(m.mob==='film'){c.save();c.translate(0,-38+bob);const o=pre||act?.55:.2+Math.sin(t*.12)*.1;for(const d of[-1,1]){c.save();c.rotate(o*d);path('#e6ebf2',3,()=>{c.moveTo(-4,-5);c.lineTo(44,-2);c.lineTo(48,2);c.lineTo(-4,6);c.closePath()});c.restore();path('#1d1a26',3,()=>c.arc(-20,14*d,12,0,7));ball(-20,14*d,5,'#8f88a6')}box(-34,-6,28,12,'#1d1a26',2);for(let i=0;i<4;i++)box(-32+i*7,-4,4,3,'#fff',0);eye(-2,-2,7,3.4);c.restore()}
 else if(m.mob==='roller'){const w=m.at;c.save();if(act)c.translate(0,rnd(-1.5,1.5));box(-72,-92,144,62,rest?'#8c8a92':'#e0a32c',4);box(-72,-56,144,12,INK,0);for(let i=0;i<7;i++){c.fillStyle='#ffd84a';c.beginPath();c.moveTo(-70+i*21,-56);c.lineTo(-58+i*21,-56);c.lineTo(-66+i*21,-44);c.lineTo(-72+i*21,-44);c.fill()}box(30,-84,34,24,'#9fd8f0',3);box(-60,-104,24,14,'#5a5068',3);ball(66,-66,8,act||pre?'#ff5a3a':'#fff7c0');eye(47,-72,10,4);for(const x of[-46,0,46]){c.save();c.translate(x,-18);c.rotate(act||pre?t*.5:0);path('#2c2a38',4,()=>c.arc(0,0,18,0,7));c.strokeStyle='#9a97a8';c.lineWidth=3;c.beginPath();c.moveTo(-12,0);c.lineTo(12,0);c.moveTo(0,-12);c.lineTo(0,12);c.stroke();c.restore()}if(rest){say('いまだ！',0,-116,18,'#fff36b',5);for(let i=0;i<3;i++)ball(-48+i*6,-112-(t*1.5+i*20)%40,5+i*2,'#e6e6ee')}c.restore()}
 else if(m.mob==='lock'){box(-34,-14,20,16,'#4a5264',3);box(14,-14,20,16,'#4a5264',3);c.strokeStyle='#aab4c8';c.lineWidth=13;c.beginPath();c.arc(0,-92,24,Math.PI,0);c.stroke();box(-42,-92,84,80,'#c98a2c',4);box(-34,-84,68,64,'#e6b04a',3);eye(12,-62,14,5);c.strokeStyle=INK;c.lineWidth=4;c.beginPath();c.moveTo(8,-38);c.lineTo(28,-38);c.stroke();if(rest){sayGlow(-30,-52,44,'#fff36b',.8);ball(-32,-56,8,'#241a10');box(-35,-54,6,16,'#241a10',0);say('うしろがすき！',0,-134,16,'#fff36b',5)}for(const[d,a]of[[1,act&&m.at<42&&m.at>24?.4:pre?-1.4:-.5],[-1,act&&m.at<20?.4:pre?-1.7:-.8]]){c.save();c.translate(26*d+8,-54);c.rotate(a);box(0,-6,56,11,'#8d95a5',3);box(44,-18,9,13,'#8d95a5',3);box(30,-18,8,13,'#8d95a5',3);ball(0,0,10,'#aab4c8');c.restore()}}
 if(m.el&&!m.down){c.save();c.scale(m.face,1);txt('★',0,-M.h-14,22,'#ffd24a','center',5);c.restore()}
 if(m.ice>0){path('#77ddff90',3,()=>c.roundRect(-34,-M.h-6,68,M.h+8,12))}
 c.restore();if(!m.down&&m.hp<m.mx&&!M.big)miniBar(m.x,m.y-M.h*z-(m.el?26:12),m.hp/m.mx,'#ff7a4a',46);if(m.timeWarp>0)clockFace(m.x,m.y-M.h*.6,40,G.frame*.016)}
function evHud(){
 const{VW,VH}=G,p=G.f[0],R=VW-14-G.sr,x0=VW/2+34,w=R-x0,b=E.foes.find(m=>!m.down&&(m.boss||m.M?.big));
 if(E.dkt>0){const k=Math.min(1,E.dkt/24,(330-E.dkt)/24)*.93,x=p.x-G.cam,y=(G.gy||VH)+p.y-76,g=c.createRadialGradient(x,y,70,x,y,215);g.addColorStop(0,'rgba(6,2,14,0)');g.addColorStop(1,`rgba(6,2,14,${k})`);c.fillStyle=g;c.fillRect(-40,-60,VW+80,VH+140)}c.save();if(coarse)c.translate(0,G.safe);hud(p,false);
 const ND=needAt(E.i),NA=needAl(E.i);if((ND||NA)&&!E.fin){const bw=VW/2-88-G.sl,X=58+G.sl+bw*ND/100,ok=p.hp>=ND,ao=alOK(NA),P=palHere(E.i);if(ND){c.lineCap='butt';c.strokeStyle=INK;c.lineWidth=7;c.beginPath();c.moveTo(X+3,10);c.lineTo(X-3,40);c.stroke();c.strokeStyle=ok?'#5dff8a':'#d0b8b0';c.lineWidth=3.5;c.beginPath();c.moveTo(X+2.6,12);c.lineTo(X-2.6,38);c.stroke()}
  if(P){c.font=`400 15px ${F}`;const nx=(77+G.sl+Math.min(bw-46,c.measureText(pshow(0)).width));txt(P.l?ok?ao?`${E.al?'味方も':''}線以上でクリアしよう`:'味方の体力が線より少ない':'線より少なくなった':ok?ao?`${NA&&E.al?ND?'味方も':'味方が':''}線以上で、${palKnown(P)?CH[chOf(P.id)].name:'？？？'}が仲間に`:'味方の体力が線より少ない':'このままだと仲間にならない',nx,52,12.5,ok&&ao?'#8dffac':'#e0c8c0','left',4)}}
 if(b){txt(b.name,R,46,16,'#fffaf0','right',5);plate(x0-6,12,w,18,'#5b1a12');const q=k=>w*clamp(k,0,1);c.fillStyle='#fff';c.fillRect(x0+w-q(b.show/b.mx)-6,14,q(b.show/b.mx),13);c.fillStyle=grad(12,30,'#ff8a5a','#d92e1c');c.fillRect(x0+w-q(b.hp/b.mx)-6,14,q(b.hp/b.mx),13)}
 else if(E.ph!=='dream'&&E.ph!=='fin')txt(`のこり ${E.foes.filter(m=>!m.down&&!m.flee).length+E.q.length}`,R,30,17,'#fffaf0','right',5);
 if(E.wi>=0){const n=SN(E.i);txt(n,VW/2,22,19,'#ffd24a','center',6);for(let i=0;i<4;i++)path(i<E.wi?'#6fdc7c':i===E.wi?G.frame%30<18?'#ffd24a':'#fff6c8':'#3a1611',2.5,()=>c.arc(VW/2-24+i*16,38,5.5,0,7))}
 const a=E.al;if(a){const y=b?56:40;c.globalAlpha=a.down?.5:1;c.drawImage(faces[a.ch],R-30,y,28,28);c.strokeStyle='#4fb0ff';c.lineWidth=3;c.strokeRect(R-30,y,28,28);miniBar(R-74,y+15,a.hp/a.mx,'#4fb0ff',78);if(NA){const X=R-74-39+1.5+75*NA/100;c.lineCap='butt';c.strokeStyle=INK;c.lineWidth=5;c.beginPath();c.moveTo(X,y+11);c.lineTo(X,y+26);c.stroke();c.strokeStyle=alOK(NA)?'#5dff8a':'#d0b8b0';c.lineWidth=2.5;c.beginPath();c.moveTo(X,y+12.5);c.lineTo(X,y+24.5);c.stroke()}txt(a.down?'離脱':'味方 '+CH[a.ch].name,R-36,y+10,12,'#bfe4ff','right',4);c.globalAlpha=1}
 for(const q of E.q)if(q.t<40&&q.t>0&&!q.late&&G.frame%12<8){const l=q.side==='L',X=l?30+G.sl:VW-30-G.sr;path('#ffd24a',4,()=>{const s=l?1:-1;c.moveTo(X+s*16,VH*.42);c.lineTo(X-s*12,VH*.42-20);c.lineTo(X-s*12,VH*.42+20);c.closePath()});txt('！',X-(l?1:-1)*3,VH*.42+8,20,'#d92e1c','center',4)}
 for(const m of E.foes)if(!m.down&&!m.enter){const x=m.x-G.cam;if(x<-20||x>VW+20)path('#ff6a4a',3,()=>{const l=x<0,X=l?16+G.sl:VW-16-G.sr,Y=VH*.5+(E.foes.indexOf(m)*26),s=l?-1:1;c.moveTo(X+s*10,Y);c.lineTo(X-s*7,Y-11);c.lineTo(X-s*7,Y+11);c.closePath()})}
 c.restore();
 if(E.ph==='go'){const s=E.dir,k=Math.sin(G.frame*.2)*10;c.save();c.translate(VW/2+(s>0?1:-1)*(VW*.26+k),VH*.4);c.scale(s,1);path('#ffd24a',5,()=>{c.moveTo(-30,-13);c.lineTo(8,-13);c.lineTo(8,-30);c.lineTo(42,0);c.lineTo(8,30);c.lineTo(8,13);c.lineTo(-30,13);c.closePath()});c.restore();txt('GO!',VW/2+(s>0?1:-1)*(VW*.26+k)-s*4,VH*.4-38,28,'#fff','center',8)}
 if(E.ph==='win'&&E.t>10)txt(E.d.ex?'全区間、異常なし':'STAGE CLEAR！',VW/2,VH*.42,46,'#ffd24a','center',12);if(E.ph==='lose'&&E.t>14)txt('倒された…',VW/2,VH*.42,44,'#fffaf0','center',12);
 if(E.ban){const t=E.ban.t,k=Math.min(1,t/10,(110-t)/12),y=VH*.3;c.save();c.globalAlpha=k;c.fillStyle='#1a0a0ce0';c.fillRect(0,y-32,VW,60);c.fillStyle='#d92e1c';c.fillRect(0,y-35,VW,4);c.fillRect(0,y+27,VW,4);if(E.ban.ch!==undefined)c.drawImage(faces[E.ban.ch],VW/2-160-(1-k)*80,y-34,64,64);txt(E.ban.n,VW/2+10+(1-k)*80,y+12,32,'#fff36b','center',9);c.restore()}
 if(E.ph==='card'){const t=E.t,k=Math.min(1,t/12,(96-t)/12);c.save();c.globalAlpha=k;c.fillStyle='#12080ce6';c.fillRect(0,VH*.26,VW,VH*.42);txt(E.d.ex?'EX':`第${E.i+1}面`,VW/2,VH*.4,24,'#ffb07a','center',7);const s=Math.min(46,VW*.8/E.d.n.length);txt(E.d.n,VW/2,VH*.4+s+10,s,'#ffd24a','center',11);c.restore()}}
/* ---------- 夢鈴木とエンディング ----------
   EXの最後。闇落ち鈴木を倒す → 闇が晴れて回復の粒が散る → 夢鈴木 → 倒れこみ、真実の鈴木 → 暗転して今までの場所を歩く（クレジット） → エピローグ。
   夢鈴木と真実の鈴木は、選べるキャラではないので CH の番号には入れず、CH.yume / CH.shin に置く（f.ch が文字になる）。
   曲は bgm-epi.mp3（歩く場面 74秒＋エピローグ 67秒に組みかえたもの）。暗転から鳴り始め、くり返さない */
const cbez=(k)=>k<0?0:k>1?1:k*k*(3-2*k),DC=['#ffb3d9','#b9a2ff','#8fdcff','#fff3b0','#b8ffd9'];
/* アモーレの絵の、色と髪とメガネを変えたもの。o：coat 上着 in 裏 pt ズボン shoe 靴 hair 髪 bun まげ sun 小さいサングラス */
function amoDraw(f,P,o){
 const sk=f.poison>0?'#c9b0d8':'#f2b48a',sy=-94+P.d,hy=-50+P.d,L=P.l,T=G.frame,fly=Math.sin(T*.07)*5;
 limb(L-10,sy+4,P.hb[0],P.hb[1],25,1,13,o.cd);ball(P.hb[0],P.hb[1],8,sk);
 path(o.cd,3,()=>{c.moveTo(-15,hy-10);c.quadraticCurveTo(-32-L*.5+fly,hy+18,-34+fly*1.4,hy+44);c.quadraticCurveTo(-14,hy+36,6+fly*.6,hy+42);c.lineTo(13,hy-6)});
 limb(-6,hy,P.fb[0],P.fb[1]-6,26,-1,15,o.pd);path(o.shoe,2.5,()=>c.roundRect(P.fb[0]-9,P.fb[1]-11,25,11,5));
 limb(6,hy,P.ff[0],P.ff[1]-6,26,-1,16,o.pt);path(o.shoe,2.5,()=>c.roundRect(P.ff[0]-9,P.ff[1]-11,27,11,5));
 path(o.coat,3,()=>{c.moveTo(L-19,sy);c.quadraticCurveTo(L,sy-9,L+18,sy);c.lineTo(17,hy+12);c.lineTo(-19,hy+12);c.closePath()});
 path(o.in,0,()=>{c.moveTo(L+1,sy-2);c.lineTo(L+15,sy);c.lineTo(11,hy+10);c.lineTo(3,hy+10);c.closePath()});
 path(o.belt,2,()=>c.roundRect(-18,hy+1,34,6,3));
 path(o.star,0,()=>{const x=L-8,y=sy+16;c.moveTo(x,y+7);c.bezierCurveTo(x-11,y-1,x-5,y-8,x,y-2);c.bezierCurveTo(x+5,y-8,x+11,y-1,x,y+7)});
 const hx=L+3,h=sy-26,hr=o.hair;
 if(o.bun){path(hr,3,()=>c.ellipse(hx-12,h-31,10.5,9.5,-.3,0,7));c.strokeStyle=o.hl;c.lineWidth=2.4;c.beginPath();c.arc(hx-12,h-31,5.6,-2.6,.4);c.stroke();c.beginPath();c.moveTo(hx-19,h-34);c.quadraticCurveTo(hx-25,h-42,hx-20,h-45);c.moveTo(hx-9,h-40);c.quadraticCurveTo(hx-7,h-47,hx-1,h-46);c.strokeStyle=hr;c.lineWidth=3;c.stroke()}
 path(sk,3,()=>c.roundRect(hx-18,h-17,37,40,15));path('#ff9f8a',0,()=>c.ellipse(hx+13,h+11,5,3,0,0,7));
 if(o.bun){
  /* マンバン：横は短く刈り、上の髪だけを後ろへまとめる */
  path(o.fade,0,()=>{c.moveTo(hx-18,h+7);c.quadraticCurveTo(hx-22,h-10,hx-13,h-17);c.lineTo(hx-7,h-13);c.quadraticCurveTo(hx-12,h-2,hx-12,h+6);c.closePath()});
  path(hr,3,()=>{c.moveTo(hx-17,h-12);c.quadraticCurveTo(hx-17,h-27,hx,h-28);c.quadraticCurveTo(hx+17,h-28,hx+20,h-12);c.quadraticCurveTo(hx+9,h-19,hx-2,h-17);c.quadraticCurveTo(hx-10,h-16,hx-17,h-12)});
  c.strokeStyle=o.hl;c.lineWidth=1.8;for(const q of[0,6,12]){c.beginPath();c.moveTo(hx+15-q,h-17-q*.35);c.quadraticCurveTo(hx+3-q,h-27+q*.2,hx-9-q*.3,h-25+q*.4);c.stroke()}
  path(o.tie,2,()=>c.ellipse(hx-9,h-25,3.4,5.4,-.9,0,7))}
 else{path(hr,3,()=>{c.moveTo(hx-20,h+5);c.quadraticCurveTo(hx-27,h-22,hx-8,h-27);c.quadraticCurveTo(hx+4,h-33,hx+15,h-26);c.quadraticCurveTo(hx+25,h-20,hx+21,h-6);c.lineTo(hx+15,h-12);c.lineTo(hx+10,h-7);c.lineTo(hx+4,h-13);c.lineTo(hx-3,h-7);c.lineTo(hx-10,h-10);c.lineTo(hx-12,h+4);c.closePath()});c.strokeStyle=o.hl;c.lineWidth=3;c.beginPath();c.moveTo(hx-12,h-18);c.quadraticCurveTo(hx-2,h-25,hx+9,h-22);c.stroke()}
 path(sk,2.5,()=>c.ellipse(hx-14,h+6,4.5,6,0,0,7));
 if(o.sun){
  specs(hx+6,h+3,9,8.6,8.6,hx-13);
  if(f.stun>0||f.down)eyes(hx+6,h+3,9,f);else{for(const e of[hx-3,hx+15]){path('#fbf9ff',0,()=>c.roundRect(e-7,h-4,14,14,3));path('#120d22',1.4,()=>c.ellipse(e,h+3.2,5,4.6,0,0,7));path('#c9b8ff',0,()=>c.ellipse(e+1.7,h+1.6,1.5,1,0,0,7))}c.strokeStyle='#1d1730';c.lineWidth=1.8;c.beginPath();c.moveTo(hx+1.6,h+2.2);c.quadraticCurveTo(hx+6,h-.5,hx+10.4,h+2.2);c.stroke();for(const s of[-1,1]){c.beginPath();c.moveTo(hx+6+s*13.4,h+2);c.lineTo(hx+6+s*16.5,h+.6);c.stroke()}}}
 else{eyes(hx+6,h+2,8,f);specs(hx+6,h+3,8,7,6.5,hx-13)}
 c.strokeStyle=INK;c.lineWidth=3;c.beginPath();if(f.act)c.ellipse(hx+8,h+15,4.5,3.6,0,0,7);else{c.moveTo(hx+1,h+14);c.quadraticCurveTo(hx+8,h+19,hx+16,h+13)}c.stroke();
 const H=limb(L+12,sy+5,P.hf[0],P.hf[1],26,1,14,o.coat);
 if(o.pen){const A=f.act,a=A?A.k==='x'?-1.5:-.35+Math.sin(T*.6)*.5:-.95+Math.sin(T*.08)*.08;c.save();c.translate(H[0]+2,H[1]-1);c.rotate(a);sayGlow(41,0,13,DC[(T>>3)%5],.9);path('#f7f5ff',2.4,()=>c.roundRect(-15,-3.6,46,7.2,3.4));path('#b9a2ff',0,()=>c.roundRect(4,-2,13,4,2));path('#4a4266',2,()=>{c.moveTo(31,-3.4);c.lineTo(40,0);c.lineTo(31,3.4);c.closePath()});c.restore()}
 ball(H[0],H[1],9.5,sk)}
const YUMEC={coat:'#d9c8ff',cd:'#a98fe8',in:'#fffaf0',pt:'#8fcfe8',pd:'#6cb2d2',shoe:'#fffaf0',belt:'#ffd98a',star:'#ff9ccf',hair:'#3b2d55',hl:'#8f74c4',fade:'#6b5a86',tie:'#8fdcff',bun:1,sun:1,pen:1},
 SHINC={coat:'#fffaf0',cd:'#dfe6ee',in:'#d92e1c',pt:'#3a3154',pd:'#2b2440',shoe:'#fffaf0',belt:'#ffc62b',star:'#d92e1c',hair:'#2a2230',hl:'#6b5a75'};
const yLift=f=>f.still0?0:26+Math.sin(G.frame*.055)*7+(f.act&&f.act.k==='x'?cbez(f.act.t/40)*cbez((230-f.act.t)/24)*62:0);
CH.yume={id:'yume',name:'夢鈴木',col:'#b9a2ff',dark:'#7f6ac8',speed:3.5,tall:188,head:undefined,bust:[4,-122,1.6],cut:290,armor:1,
 p:{dur:18,on:5,off:9,reach:86,dmg:9,stun:17,kb:4.5,w:'シュッ'},k:{dur:27,on:9,off:14,reach:88,dmg:12,stun:22,kb:7.5,up:3,w:'ふわっ'},
 s:{name:'らくがき実体化',note:'ペンで描いた絵が、そのまま飛んでくる',dur:44,cd:88,far:0,max:999,air:1,run(f,o,A){const t=A.t;if(t===1){A.kd=f.rk=((f.rk??-1)+1)%4;A.d=f.face}if(t<20&&t%4===0){tone(700+t*40,760+t*40,.05,'sine',.08);spray(f.x+A.d*(40+rnd(0,40)),-rnd(60,130),2,[DC[dice(5)]],2)}
  if(t===22){sfx.pop();const x=f.x+A.d*62,g=(k,x,y,vx,vy,e)=>G.shots.push({k,o:f,x,y,vx,vy,r:0,...e}),q=nearTo(rivals(f),f.x)||o;
   if(A.kd===0)g('rk0',x,-36,A.d*8.6,0);if(A.kd===1)for(const i of[0,1,2])g('rk1',x-A.d*i*36,-64-i*26,A.d*(6.4-i*.5),0,{b:i});
   if(A.kd===2)for(let i=0;i<6;i++)g('rk2',clamp(q.x+(i-2.5)*92+rnd(-16,16),40,W-40),-330-i%3*62,0,4.4);if(A.kd===3)g('rk3',x+A.d*30,-60,A.d*4.3,0)}}},
 x:{name:'胡蝶のまどろみ',note:'夜空の夢に閉じこめ、星を降らせる。最後は、光る輪の中にいないと目が覚めない',dur:230,dodge:'n',ok:()=>true,run(f,o,A){const t=A.t,p=nearTo(rivals(f),f.x)||o;if(t===1){A.st=[];sfx.bell()}if(t===8)word(f.x,-196,'おやすみ','#e6dcff',34);
  if(t===44){A.sf=clamp(p.x+(p.x<W/2?1:-1)*rnd(190,300),90,W-90);sfx.sure()}
  if(t>=52&&t<=176&&(t-52)%(f.rage?10:13)===0){const n=(t-52)/(f.rage?10:13)|0;A.st.push({x:clamp(n%3===0?p.x:rnd(60,W-60),50,W-50),t})}
  for(const s of A.st){if(t===s.t+38){sfx.pop();burst(s.x,-14,12,['#fff','#ffe9a0','#b9a2ff'],7);for(const q of rivals(f))if(Math.abs(aim(q)-s.x)<46&&q.y>-90)hurt(f,q,{dmg:9,stun:18,kb:4,sup:1,gk:.2,w:'キラッ'},q.x,q.y-70)}}
  if(t===188)sfx.bell();if(t===206){sfx.flash();sfx.quake();if(!calm)G.shake=14;for(const q of rivals(f)){if(Math.abs(q.x-A.sf)<74){word(q.x,q.y-150,'目が覚めた！','#fff36b',34);sfx.get();burst(q.x,-60,24,['#fff36b','#fff'],8);f.stun=Math.max(f.stun,0);A.wk=1}else hurt(f,q,{dmg:46,stun:44,kb:10,up:10,sup:1,gk:.35,w:'夢にのまれた'},q.x,q.y-80)}}
  if(t===216&&A.wk){f.act=null;f.stun=58;word(f.x,-190,'夢がゆらいだ','#fff',26)}}},
 pose(A,p){if(A.k==='s'){const t=A.t;p.hf=t<20?[44+Math.sin(t*.8)*14,-92+Math.cos(t*.8)*20]:[58,-84];p.l=t<20?4:12;p.hb=[-22,-86]}else{const u=A.t<206;p.hf=u?[30,-140]:[54,-60];p.hb=u?[-30,-136]:[-46,-70];p.l=u?-6:8}},
 draw(f,P){const y=yLift(f),Q={...P,ff:f.act&&f.act.k==='k'?P.ff:[10+Math.sin(G.frame*.05)*3,-3],fb:[-7,4+Math.sin(G.frame*.05+1)*3]};c.save();c.translate(0,-(f.down?0:y));if(!f.still0){sayGlow(0,-84,118,'#ffe6ff',.75);c.save();c.globalAlpha=.75;c.strokeStyle='#fff';c.lineWidth=4;c.beginPath();c.arc(-4,-112,52,0,7);c.stroke();c.strokeStyle='#ffd98a';c.lineWidth=2;c.setLineDash([3,11]);c.lineDashOffset=-G.frame*.4;c.beginPath();c.arc(-4,-112,60,0,7);c.stroke();c.setLineDash([]);c.restore()}amoDraw(f,Q,YUMEC);c.restore();if(!G.still&&!f.still0&&G.frame%6===0&&G.fx.length<120)G.fx.push({x:f.x+rnd(-34,34),y:-rnd(0,150),vx:rnd(-.5,.5),vy:-rnd(.3,1.1),r:rnd(2,5),col:DC[dice(5)],t:0,life:46,g:0,ring:dice(2)})},
 under(f){const A=f.act;if(!A)return;const t=A.t;
  if(A.k==='x'){const k=cbez(t/34)*cbez((230-t)/20),Q=G.cam;c.save();c.globalAlpha=.93*k;let g=c.createLinearGradient(0,-G.VH,0,30);g.addColorStop(0,'#1a1250');g.addColorStop(.6,'#5b3fa8');g.addColorStop(1,'#ff9ed0');c.fillStyle=g;c.fillRect(Q-40,-G.VH-90,G.VW+80,G.VH+170);c.globalAlpha=k;
   for(let i=0;i<44;i++){const x=Q+(i*137.5+G.frame*.12*(1+i%3))%(G.VW+40)-20,y=-70-(i*53)%(G.VH-60),q=1.4+Math.abs(Math.sin(G.frame*.05+i))*2;path(i%4?'#fff':'#ffe9a0',0,()=>c.arc(x,y,q,0,7))}
   const mx=Q+G.VW*.5,my=-G.VH*.62;sayGlow(mx,my,150,'#fff3d0',.6);path('#fff6d8',0,()=>c.arc(mx,my,52,0,7));path('#7a5cc0',0,()=>c.arc(mx+24,my-12,46,0,7));
   for(let i=0;i<7;i++){const a=G.frame*.012+i*.9,x=mx+Math.cos(a)*(150+i*22),y=my+34+Math.sin(a*1.6)*46,s=.6+i%3*.16;butter(x,y,s,DC[i%5],i)}
   c.restore();}},
 over(f){const A=f.act;if(!A)return;const t=A.t;
  if(A.k==='s'&&t<22){c.save();c.translate(f.x+(A.d||f.face)*72,-96-yLift(f)*.6);c.globalAlpha=.9;const k=t/22;c.beginPath();c.rect(-60,-50,120*k,100);c.clip();c.scale(.62*(A.d||1),.62);RKD[A.kd||0](0);c.restore()}
  if(A.k==='x'){
   if(A.st)for(const s of A.st){const n=t-s.t;if(n<0||n>44)continue;if(n<38){c.strokeStyle=G.frame%8<4?'#fff36b':'#fff';c.lineWidth=4;c.beginPath();c.ellipse(s.x,-2,46,9,0,0,7);c.stroke();const y=-G.VH*1.05*(1-(n/38)**2)-10;c.strokeStyle='#ffe9a080';c.lineWidth=9;c.beginPath();c.moveTo(s.x+30*(1-n/38),y-70);c.lineTo(s.x,y);c.stroke();rstar(s.x,y,17,G.frame*.2,'#ffe36b')}}
   if(A.sf!==undefined&&t<212){const q=.5+.5*Math.sin(G.frame*.18);sayGlow(A.sf,-40,120,'#fff36b',.55+.3*q);c.save();c.globalAlpha=.3+.25*q;c.fillStyle='#fff6b0';c.fillRect(A.sf-70,-G.VH,140,G.VH);c.restore();c.strokeStyle='#fff36b';c.lineWidth=6;c.beginPath();c.ellipse(A.sf,-2,72,14,0,0,7);c.stroke();txt('ここへ！',A.sf,-150-q*6,24,'#fff36b','center',7);if(t>120){const s=Math.max(0,Math.ceil((206-t)/20));txt(String(s),A.sf,-104,40,'#fff','center',8)}}}}};
CH.shin={id:'shin',name:'真実の鈴木',col:'#ffd98a',dark:'#c9963a',speed:3.2,tall:166,bust:[3,-116,1.75],cut:290,p:CH[0].p,k:CH[0].k,s:CH[0].s,x:CH[0].x,pose:CH[0].pose,draw(f,P){if(!f.still0)sayGlow(0,-84,112,'#fff3c4',.8);amoDraw(f,P,SHINC)}};
for(const C of[CH.yume,CH.shin]){const e=document.createElement('canvas');e.width=e.height=160;const o=c;c=e.getContext('2d');const[x,y,s]=C.bust;c.fillStyle=C.dark;c.fillRect(0,0,160,160);c.fillStyle=C.col;c.beginPath();c.moveTo(60,0);c.lineTo(160,0);c.lineTo(160,160);c.lineTo(0,160);c.fill();c.scale(160/90,160/90);c.translate(45,45);c.scale(s/1.45,s/1.45);c.translate(-x,-y);c.lineJoin=c.lineCap='round';const g=fighter(C.id,0,1);g.still0=1;C.draw(g,REST());c=o;faces[C.id]=e;faceURL[C.id]=e.toDataURL()}
function butter(x,y,s,col,i){const w=Math.abs(Math.sin(G.frame*.16+i));c.save();c.translate(x,y);c.scale(s,s);c.rotate(Math.sin(G.frame*.03+i)*.4);for(const d of[-1,1]){c.save();c.scale(d*(.35+.65*w),1);path(col,2,()=>{c.moveTo(0,0);c.bezierCurveTo(8,-26,34,-24,28,-4);c.bezierCurveTo(26,4,8,5,0,0)});path(col,2,()=>{c.moveTo(0,2);c.bezierCurveTo(12,3,24,8,17,20);c.bezierCurveTo(10,26,2,14,0,2)});c.restore()}path('#4a3a7a',0,()=>c.ellipse(0,2,2.4,10,0,0,7));c.restore()}
function rstar(x,y,r,a,col){path(col,3,()=>{for(let i=0;i<10;i++){const q=i%2?r*.45:r,b=a+i*Math.PI/5;c[i?'lineTo':'moveTo'](x+Math.sin(b)*q,y-Math.cos(b)*q)}c.closePath()})}
/* ペンで描いた絵：色えんぴつのように、線を少しゆらす */
const rkl=(col,w,fn)=>{c.save();c.translate(Math.sin(G.frame*.5)*.9,Math.cos(G.frame*.43)*.9);c.strokeStyle='#fff';c.lineWidth=w+5;c.lineJoin=c.lineCap='round';c.beginPath();fn();c.stroke();c.strokeStyle=col;c.lineWidth=w;c.beginPath();fn();c.stroke();c.restore()};
const RKD=[()=>{c.fillStyle='#ffe3ef';c.fillRect(-52,-30,104,48);rkl('#ff5a8a',5,()=>{c.roundRect(-52,-30,104,48,9);for(const x of[-40,-14,12]){c.rect(x,-20,18,16)}c.moveTo(-52,4);c.lineTo(52,4)});rkl('#4a4266',4,()=>{for(const x of[-32,-6,22]){c.moveTo(x+8,22);c.arc(x,22,8,0,7)}});rkl('#ffb52c',4,()=>{c.moveTo(40,-16);c.lineTo(48,-8)})},
 (b=0)=>{const w=Math.sin(G.frame*.35+b)*12;rkl(['#4aa8ff','#ff8a4a','#5acb8a'][b%3],5,()=>{c.moveTo(-24,-w);c.quadraticCurveTo(-10,-14,0,2);c.quadraticCurveTo(10,-14,24,-w);c.moveTo(0,2);c.lineTo(11,6)})},
 ()=>rkl('#ffc62b',5,()=>{for(let i=0;i<6;i++){const a=i*Math.PI*.8;c[i?'lineTo':'moveTo'](Math.sin(a)*21,-Math.cos(a)*21)}}),
 ()=>{c.fillStyle='#d8ecff';c.beginPath();c.ellipse(0,0,66,36,0,0,7);c.fill();rkl('#3f86e0',6,()=>{c.moveTo(66,2);c.bezierCurveTo(60,-48,-40,-46,-58,-4);c.lineTo(-82,-24);c.moveTo(-58,-4);c.lineTo(-84,12);c.moveTo(-58,-2);c.bezierCurveTo(-34,42,54,40,66,2);c.moveTo(40,-6);c.arc(38,-6,3,0,7);c.moveTo(62,12);c.quadraticCurveTo(46,18,34,12)});rkl('#7fd0ff',4,()=>{c.moveTo(6,-38);c.quadraticCurveTo(2,-58,-12,-58);c.moveTo(6,-38);c.quadraticCurveTo(10,-58,24,-58)})}];
const rkS=(i,r,R,dmg,w,move,z=1)=>({r,R,move(s){s.r++;move?.(s)},hit(s,o){hurt(s.o,o,{dmg,stun:20,kb:7,w},s.x,s.y);burst(s.x,s.y,12,DC,6)},draw(s){c.save();c.translate(s.x,s.y);c.scale(z*(Math.sign(s.vx)||1),z);RKD[i](s.b);c.restore()}});
SHOT.rk0=rkS(0,48,18,14,'ガタンゴトン');SHOT.rk1=rkS(1,20,12,8,'パタパタ',s=>{s.y+=Math.sin(s.r*.13+s.b*2)*2.6});SHOT.rk2=rkS(2,20,14,8,'チクッ',s=>{if(s.y>-8){s.dead=1;burst(s.x,-8,6,['#ffc62b','#fff'],4)}});SHOT.rk3=rkS(3,62,30,18,'ざぶーん',s=>{s.y=-60+Math.sin(s.r*.06)*16});
/* ---------- 流れ ---------- */
const D9=k=>TALK.EX[k]||[];
function dreamStart(){
 const p=G.f[0],m=E.main;E.dream={st:'clear',t:0,orbs:[]};E.ph='dream';E.hz=[];G.shots=[];G.quake=null;G.cut=null;E.cine=null;E.al=null;E.dkt=0;E.ban=null;
 for(const f of E.foes)if(f!==m){burst(f.x,-70,26,['#fff','#ffe9a0','#b9a2ff'],8);f.gone=1}
 p.act=null;p.stun=p.ice=0;p.poison=p.blind=p.seal=p.slow=0;p.err=0;p.timeWarp=0;p.dash=0;p.safe=90;sfx.brk();sfx.flash();if(!calm)G.shake=12;if(!BGM.epi.a)prepare('epi')}
function dreamTick(){
 const D=E.dream,p=G.f[0],t=++D.t;if(D.st==='boss')return;p.hp=Math.max(p.hp,1);p.poison=0;
 if(D.st==='clear'){E.wh=t<74?cbez(t/74):1-cbez((t-80)/56);if(t%7===0&&t<74)burst(rnd(80,W-80),-rnd(20,220),6,['#2a1247','#5a2a8c','#fff'],6);
  if(t===26)evTalk(D9('dr1'));
  if(t===76){E.bg='campus';E.dk=0;E.foes=[];sfx.sure();for(let i=0;i<14;i++)D.orbs.push({x:40+(W-80)*(i+.5)/14+rnd(-8,8),y:-420-rnd(0,260),h:-rnd(20,i%4===0?165:92),r:rnd(5,9),c:DC[i%5],a:rnd(0,7)})}
  if(t===140){D.st='orb';D.t=0;E.wh=0;E.ban={t:0,n:'光の粒で回復'}}}
 for(const o of D.orbs){if(o.g)continue;if(D.st!=='come'){o.y=lerp(o.y,o.h+Math.sin(G.frame*.05+o.a)*6,.045);const dx=p.x-o.x,dy=p.y-64-o.y,d=Math.hypot(dx,dy*.8);if(D.st==='orb'&&!p.down){if(d<104){o.x+=dx*.085;o.y+=dy*.085}if(d<40){o.g=1;p.hp=Math.min(100,p.hp+2.4);D.n=(D.n||0)+1;tone(620+D.n%12*70,1240+D.n%12*70,.12,'sine',.12);burst(o.x,o.y,5,[o.c,'#fff'],4);if(D.n%6===0)word(p.x,p.y-150,'回復 +14','#8fe89a',22)}}}
  else{const k=Math.min(1,D.t/70);o.x=lerp(o.x,D.X,.02+.1*k);o.y=lerp(o.y,-118,.02+.1*k)}}
 D.orbs=D.orbs.filter(o=>!o.g);
 if(D.st==='orb'&&(!D.orbs.length&&D.t>60||D.t>60*13||p.hp>=100&&D.t>60*6)){D.st='come';D.t=0;D.X=p.x>W/2?p.x-300:p.x+300;D.X=clamp(D.X,120,W-120);while(D.orbs.length<18)D.orbs.push({x:rnd(40,W-40),y:-rnd(60,260),h:0,r:7,c:DC[dice(5)],a:0});sfx.bell()}
 if(D.st==='come'){if(D.t>50)E.wh=cbez((D.t-50)/34)*.92;if(D.t===88){D.orbs=[];yumeIn()}}
}
function yumeIn(){
 const D=E.dream,p=G.f[0],m=fighter('yume',D.X,p.x>D.X?1:-1);Object.assign(m,{sd:1,ac:0,enter:0,hid:0,boss:1,lv:2.85,am:YAM,ga:40,name:'夢鈴木',tk:1,pw:260,cd:60});m.hp=m.mx=m.show=YHP;m.ai.t=70;
 D.st='boss';E.foes=[m];E.q=[];E.wi=3;E.ph='wave';E.t=0;E.mid=true;PWC[8]='#ff9ccf';E.ban={t:0,n:'夢鈴木',ch:'yume'};sfx.sup();burst(m.x,-110,46,DC,12);evTalk(D9('dr2'))}
let YHP=330,YAM=.35;
/* 半分でひとこと。evStep から毎回呼ぶ */
function yumeMid(){const m=E.foes[0];if(E.wh>0)E.wh=Math.max(0,E.wh-.03);if(!m||m.down||m.md||m.hp>m.mx/2)return;m.md=1;m.ga=100;evTalk(D9('dr3'))}
/* ---------- エンディング ---------- */
const FINS=[['metro_broken',['mingo','pq']],['jail',['gojo']],['store',['mac']],['water',['rodo','nekosuki']],['city',['yokan']],['festival',['hanabi','eiha']],['city_night',['peak']],['metro',['one']],['metro_ruins',['yamig','yamis']],['campus',['yume']]],FL=435; /* 1つの場所の長さ。10か所で、曲の「歩く場面」（約74秒）に合う */
function credits(){
 const n=l=>l.map(i=>(CH[chOf(i)]||CH[i]).name),B=[CH[0],...CH.slice(1)].map(C=>C.bgm&&C.bgm.credit).concat(BGM.title.credit,BGM.epi.credit).filter(Boolean).map(s=>String(s).replace(/の?BGM[:：]\s*/,'　'));const h=Math.ceil(B.length/2);
 return[['激突たまご拳','イベント「いつか、俺が直す。」'],['出演',...n(['mingo','pq','gojo'])],['出演',...n(['mac','rodo','nekosuki'])],['出演',...n(['yokan','hanabi','eiha'])],['出演',...n(['peak','one'])],['現場のみなさん',Object.values(MOB).map(m=>m.n).slice(0,4).join('　'),Object.values(MOB).map(m=>m.n).slice(4).join('　')],['音楽',...B.slice(0,h)],['音楽',...B.slice(h)],['出演',...n(['yamig','yamis','yume']),'真実の鈴木'],['背景モデル','某大学　某キャンパス','','遊んでくれた人',myName||CH[G.f[0].ch].name]]}
function finStart(){
 const p=G.f[0],m=E.foes[0];E.fin={st:0,t:0};E.ph='fin';E.hz=[];G.shots=[];G.cut=null;p.act=null;p.stun=p.ice=0;p.err=0;p.held={};p.safe=9999;E.ban=null;E.hpw=p.hp;if(!E.replay){bag.got['e2:fin']=1;E.done=evWin()}
 if(m){m.act=null;m.stun=0;m.down=false;m.vy=0;m.y=0;m.vx=0;m.fin=1}
 $('pad0').hidden=$('pause').hidden=true;$('fsk').hidden=false;sfx.flash();music()}
function finTick(){
 const F=E.fin,p=G.f[0],m=E.foes[0],t=++F.t;p.held={};p.nun+=.07;
 for(const f of[p,...E.foes]){f.show=lerp(f.show,f.hp,.07);if(f.y<0||f.vy<0){f.y+=f.vy;f.vy+=FALL;if(f.y>=0){f.y=0;f.vy=0}}}
 if(F.st===0){E.wh=Math.max(0,(E.wh||0)-.02);
  if(t===30&&m){m.face=Math.sign(p.x-m.x)||1;evTalk(D9('dr4'))}
  if(m&&t>40&&t<130){m.fd=1-(t-40)/90;if(t%3===0)burst(m.x+rnd(-24,24),-rnd(30,170),3,DC,5)}if(t===130)E.foes=[];
  if(t===176){p.down=true;p.cheer=false;p.act=null;p.vy=-4;sfx.splat();if(!calm)G.shake=5;word(p.x,-90,'ドサッ','#fff',28)}
  if(t===250){const s=p.x>W/2?-1:1;F.sh=fighter('shin',p.x+s*330,-s);F.sh.dx=p.x+s*78;sfx.sure()}
  if(F.sh&&t>250){const f=F.sh,d=f.dx-f.x;if(Math.abs(d)>3){f.vx=Math.sign(d)*2.7;f.x+=f.vx;f.walk+=.25;f.face=Math.sign(d)}else{f.vx=0;f.face=Math.sign(p.x-f.x)||1;if(!F.k){F.k=1;evTalk(D9('dr5'),()=>{F.st=1;F.t=0;music()})}}}}
 else if(F.st===1){F.bk=cbez(t/80);if(t===104){F.st=2;F.t=0;finWalk()}}
 else if(F.st===2){const q=F.fast?4:1;F.w+=q;F.cam+=2.1*q;for(const f of F.pt){f.walk+=.21*q;f.vx=2.6;f.nun+=.07;f.px0=lerp(f.px0,f.to,.03*q)}
  const i=F.w/FL|0;if(i!==F.i&&i<FINS.length){F.i=i;F.cam=i*160;finJoin(i)}if(F.w>=FINS.length*FL)epiGo()}
 else if(F.st===3){F.lt++;F.gt++;const n=EPI[F.ln];if(F.fast)F.lt++;if(n.k==='kon'&&(F.lt===26||F.lt===48))tone(180,88,.1,'triangle',.5);if(n.k==='train'&&F.ln===EPT&&F.lt===10)noise(1.6,420,.18);if(n.k==='door'&&F.lt===20)sfx.ok();if(F.lt>n.d*60){if(F.ln<EPI.length-1){F.ln++;F.lt=0}else finEnd()}}
}
function finWalk(){const F=E.fin,p=G.f[0];E.wh=0;F.w=0;F.i=0;F.cam=0;F.cr=credits();for(const[b]of FINS)bgOf(b);F.pt=[];const add=(ch,k,alt,ac)=>{const f=fighter(ch,0,1);f.px0=-520;f.to=0;f.alt=alt;f.ac=ac||0;f.kk=k;F.pt.push(f);return f};const s=add('shin',0),q=add(p.ch,1,p.alt,p.ac);s.px0=s.to=0;q.px0=q.to=-78;finJoin(0)}
/* i 番目の場所で加わる仲間。自分が使っているキャラは二重に出さない */
function finJoin(i){const F=E.fin,own=CH[G.f[0].ch].id;for(const id of FINS[i][1]){if(id===own)continue;const n=F.pt.length-2,f=fighter(chOf(id)<0?id:chOf(id),0,1);f.px0=-640-n*20;f.to=-150-Math.floor(n/2)*62-(n%2)*30;f.row=n%2;f.dl=30;F.pt.push(f)}}
/* エピローグ。k 場面、t 言葉、d 秒。合計が曲の後半に合う。最後の2つは無音 */
const EPI=[['seat','気がつくと、始発のホームに立っていた。',4.2],['alone','となりには、もう、だれもいない。',3.8],['tk','手の中に、切符が一枚。片道だったはずの切符。',4.4],['tkb','裏に、見おぼえのある字で、何か書いてある。',3.8],['tkb','「直らんでも、ええ。直しに来るやつが、おるから」',5.6],['tkb','「それが、俺がずっと直したかったもんや」',5],['light','線路の向こうに、灯りがひとつ。',4],['train','またひとつ。またひとつ。',3.6],['train','窓の中に、みんながいる。',4.8],['train','ミンゴ「遅いわ。始発、待たせとるで」',3.8],['train','ロードー「裏、読んだ？」',3.2],['train','鈴木「……読んだ。何回でも、読むわ」',4.2],['door','扉がひらく。朝の光が、ホームのいちばん奥までのびていく。',5.4],['pen','駅の窓口に、忘れ物がひとつ。ペンタブのペン。',4.4],['pen','裏には小さく、こう彫ってあった。',3.4],['pen','「つづきは、起きてから」',4.4],['kon','……コン、コン。',4.4],['ttl','',8]].map(([k,t,d])=>({k,t,d})),EPT=EPI.findIndex(e=>e.k==='train');
function epiGo(){const F=E.fin;F.st=3;F.t=0;F.ln=0;F.lt=0;F.gt=0;F.fast=0}
const finNext=()=>{const F=E.fin;if(F.st!==3||F.lt<40)return;if(F.ln<EPI.length-1){F.ln++;F.lt=0}else if(F.lt>200)finEnd()};
function finEnd(){const F=E.fin;if(F.end)return;F.end=1;F.st=4;F.t=0;$('fsk').hidden=true;if(E.replay){G.ph='sel';quest('s')}else evOver(true)}
/* スキップ：前半はクレジットへ、クレジット中はエピローグへ、エピローグは結果へ */
function finSkip(){const F=E.fin;if(!F||F.end)return;sfx.cur();E.say=null;talkShow();if(F.st<2){F.st=2;F.t=0;F.bk=0;finWalk()}else if(F.st===2)epiGo();else finEnd();music()}
$('fsk').onclick=e=>{e.stopPropagation();audio();finSkip()};
/* 最後の戦いの直前・結末だけを出す（結末の見返し用） */
function dreamAt(){tour={i:8};evStart(8);G.f[0].x=420;G.cam=0;E.ox=0;E.wi=3;E.t=200;E.say=null;talkShow()}
const evSpawnAt=(id,x)=>{const m=fighter(chOf(id),x,-1);Object.assign(m,{sd:1,ac:0,boss:1,hid:0,enter:0,name:CH[chOf(id)].name});m.mx=m.show=330;return m};
function finReplay(){dreamAt();E.replay=1;E.bg='campus';E.dream={st:'boss',t:0,orbs:[]};const m=fighter('yume',660,-1);Object.assign(m,{sd:1,ac:0,boss:1,hid:0,enter:0,name:'夢鈴木'});m.hp=0;m.mx=YHP;m.show=0;E.foes=[m];finStart()}
/* ---------- 描く ---------- */
function dreamOrbs(){if(!E.dream||E.dream.st==='boss')return;for(const o of E.dream.orbs){sayGlow(o.x,o.y,o.r*3.4,o.c,.85);path('#fff',0,()=>c.arc(o.x,o.y,o.r*.55,0,7));c.strokeStyle=o.c;c.lineWidth=2;c.beginPath();c.arc(o.x,o.y,o.r,0,7);c.stroke()}}
/* 夢のようなフィルター：ふちを白くとばし、色を少し桃色と水色に寄せ、光の粒を浮かべる */
function dreamFx(a=1){const{VW,VH}=G,T=G.frame;c.save();const lite=fine>0||qual===1;c.globalCompositeOperation=lite?'source-over':'soft-light';let g=c.createLinearGradient(0,0,VW,VH);g.addColorStop(0,'#ffd0ec');g.addColorStop(.5,'#fffbe0');g.addColorStop(1,'#bfe6ff');c.globalAlpha=(lite?.14:.62)*a;c.fillStyle=g;c.fillRect(-20,-20,VW+40,VH+40);c.globalCompositeOperation='source-over';
 g=c.createRadialGradient(VW/2,VH*.55,VH*.42,VW/2,VH*.55,VW*.62);g.addColorStop(0,'rgba(255,250,255,0)');g.addColorStop(1,'rgba(255,248,255,.6)');c.globalAlpha=a*(.86+.14*Math.sin(T*.03));c.fillStyle=g;c.fillRect(-20,-20,VW+40,VH+40);
 for(let i=0;i<16;i++){const x=(i*173+T*(.18+i%4*.07))%(VW+80)-40,y=(i*97-T*(.22+i%3*.1))%(VH+60),Y=(y+VH+60)%(VH+60)-30;c.globalAlpha=a*(.16+.13*Math.sin(T*.04+i));path(DC[i%5],0,()=>c.arc(x,Y,8+i%5*6,0,7))}c.restore()}
const whiteFx=()=>{if(E.wh>0){c.save();c.globalAlpha=Math.min(1,E.wh);c.fillStyle='#fffdf6';c.fillRect(-20,-20,G.VW+40,G.VH+40);c.restore()}};
function finOver(){const F=E.fin;if(F&&F.st===1){c.fillStyle=`rgba(8,4,10,${F.bk})`;c.fillRect(-20,-20,G.VW+40,G.VH+40)}}
function finScene(){
 const{VW,VH}=G,F=E.fin,gy=VH-(VH>420?66:44);if(F.st===3)return finEpi(gy);if(F.st>3){c.fillStyle='#08040a';c.fillRect(-20,-20,VW+40,VH+40);for(let i=0;i<26;i++){const y=((i*61-G.frame*(.15+i%3*.08))%(VH+40)+VH+40)%(VH+40)-20;c.globalAlpha=.1+.12*Math.sin(G.frame*.03+i);path(DC[i%5],0,()=>c.arc((i*137)%VW,y,1.5+i%3,0,7))}c.globalAlpha=1;return}
 const i=Math.min(FINS.length-1,F.i),u=F.w-i*FL,bg=FINS[i][0],a=Math.min(cbez(u/34),cbez((FL-u)/34)),z=.84;bgDraw(bg,gy,F.cam,3300-VW);if(bg==='campus')dreamFx(.7);
 const bx=VW*.76,rows=[...F.pt].sort((p,q)=>(q.row||0)-(p.row||0)||p.px0-q.px0);G.still=false;for(const f of rows){c.save();c.translate(bx+f.px0,gy+(f.row?-15:4));const s=f.row?z*.9:z;c.scale(s,s);path('#35120d40',0,()=>c.ellipse(0,1,34,7,0,0,7));f.x=0;f.y=0;if(f.ch==='yume')f.still1=1;draw(f);CH[f.ch].over?.(f);c.restore()}
 /* クレジット */
 const C=F.cr[i],k=Math.min(cbez((u-40)/40),cbez((FL-46-u)/36));if(k>0&&C){const n=C.length-1,h=52+n*(n>5?17:24),y0=Math.max(14,VH*.27-h/2);c.save();c.globalAlpha=k*.62;c.fillStyle='#14060a';c.beginPath();c.roundRect(VW*.09,y0-6,VW*.82,h+14,12);c.fill();c.globalAlpha=k;txt(C[0],VW/2,y0+26,24,'#ffd24a','center',6);C.slice(1).forEach((s,j)=>{let z=n>5?12.5:18;c.font=`400 ${z}px ${F9}`;z=Math.min(z,z*VW*.76/Math.max(1,c.measureText(s).width));txt(s,VW/2,y0+52+j*(n>5?17:24)+4,z,'#fffaf0','center',4)});c.restore()}
 if(a<1){c.fillStyle=`rgba(8,4,10,${1-a})`;c.fillRect(-20,-20,VW+40,VH+40)}}
const F9='"Dela Gothic One","Hiragino Sans",sans-serif';
/* 切符。b が 1 なら裏 */
function epiTicket(x,y,z,b,k){c.save();c.translate(x,y);c.rotate(-.05+Math.sin(G.frame*.02)*.012);c.scale(z*Math.max(.04,Math.abs(k)),z);path(b?'#f7ecd2':'#ffe2b0',4,()=>c.roundRect(-150,-78,300,156,12));c.strokeStyle='#c98a5a';c.lineWidth=2;c.setLineDash([5,5]);c.beginPath();c.moveTo(0,-74);c.lineTo(0,74);c.stroke();c.setLineDash([]);
 if(!b){txt('往復',-74,14,46,'#d92e1c','center',0);txt('始発',74,-18,26,'#5a3418','center',0);txt('↓',74,8,18,'#5a3418','center',0);txt('ここまで',74,40,24,'#5a3418','center',0)}
 else{c.strokeStyle='#5a4a6a';c.lineWidth=3.2;c.lineCap='round';for(let r=0;r<4;r++){c.beginPath();for(let i=0;i<=30;i++){const X=-122+i*(r===3?4.6:8.1),Y=-42+r*27+Math.sin(i*1.9+r*2)*5+Math.sin(i*.7)*2.4;i%7===6?c.moveTo(X,Y):c[i?'lineTo':'moveTo'](X,Y)}c.stroke()}}c.restore()}
/* みんなの乗った始発。x は先頭の位置 */
function epiTrain(x,gy,who){const w=300,h=150;for(let j=0;j<4;j++){const X=x+j*(w+8);c.save();c.translate(X,gy-h-22);path('#f2f5fa',4,()=>c.roundRect(0,0,w,h,j?8:[46,8,8,26]));c.fillStyle='#e23a2c';c.fillRect(3,h-44,w-6,14);c.fillStyle='#2f8f9d';c.fillRect(3,h-28,w-6,6);if(!j){path('#bfe6ff',3,()=>c.roundRect(12,24,40,46,10));sayGlow(10,h-36,70,'#fff3b0',.9);path('#fff6c0',2,()=>c.arc(12,h-36,8,0,7))}
  for(let i=j?0:1;i<5;i++){const wx=(j?14:12)+i*57,wy=22,f=who[(j?4+(j-1)*5:0)+i-(j?0:1)];path('#ffe9b0',3,()=>c.roundRect(wx,wy,46,50,7));if(f!==undefined){c.save();c.beginPath();c.roundRect(wx+2,wy+2,42,46,6);c.clip();c.drawImage(faces[f],wx-2,wy+3+Math.abs(Math.sin(G.frame*.05+i+j*2))*3,50,50);c.restore()}}
  for(const q of[50,96,w-96,w-50])path('#3a3154',3,()=>c.arc(q,h+8,13,0,7));c.restore()}}
function finEpi(gy){
 const{VW,VH}=G,F=E.fin,n=EPI[F.ln],k=n.k,u=F.lt/60,pre=F.ln?EPI[F.ln-1].k:'',fi=Math.min(1,F.lt/36),ld=k==='seat'?1-cbez(u/2):0,p=G.f[0],own=CH[p.ch].id;
 const veil=a=>{c.fillStyle=`rgba(8,4,10,${a})`;c.fillRect(-20,-20,VW+40,VH+40)};let cy=k==='tk'||k==='tkb'?VH*.84:VH*.17;
 if(k==='kon'||k==='ttl'){c.fillStyle='#08040a';c.fillRect(-20,-20,VW+40,VH+40);cy=VH*.5;
  if(k==='kon'&&pre!==k&&F.lt<30){epiDesk(gy,VW,VH);veil(F.lt/30)}
  if(k==='ttl'){const a=cbez((u-.6)/1.2),b=cbez((u-2.9)/1.3),o=cbez((n.d-u)/1.1),y=VH*.52;c.save();c.globalAlpha=a*o;c.font=`400 38px ${F9}`;const m=s=>c.measureText(s).width,W1=m('俺が'),W2=m('みんなで'),mw=lerp(W1,W2,b),L0=m('いつか、'),L2=m('直す。'),X=VW/2-(L0+mw+L2)/2;txt('いつか、',X,y,38,'#fffaf0','left',8);txt('直す。',X+L0+mw,y,38,'#fffaf0','left',8);c.globalAlpha=a*o*(1-b);txt('俺が',X+L0+mw/2,y-b*20,38,'#fffaf0','center',8);c.globalAlpha=a*o*b;txt('みんなで',X+L0+mw/2,y+(1-b)*20,38,'#ffd24a','center',8);c.restore()}
 }else if(k==='pen'){epiDesk(gy,VW,VH);if(pre==='door'){c.fillStyle=`rgba(255,250,236,${1-Math.min(1,u/1.6)})`;c.fillRect(-20,-20,VW+40,VH+40)}}
 else{bgDraw('metro',gy,120,3300-VW);const dawn=k==='door'?1:k==='train'?.55:k==='light'?.3:.08;let g=c.createLinearGradient(0,0,0,VH);g.addColorStop(0,`rgba(255,196,130,${.2*dawn})`);g.addColorStop(1,`rgba(255,236,190,${.34*dawn})`);c.fillStyle=g;c.fillRect(-20,-20,VW+40,VH+40);veil(k==='door'?0:k==='train'?.12:k==='light'?.36:.44);
  const px=VW*.13,who=[];for(const[,l]of FINS)for(const id of l)if(id!==own)who.push(chOf(id)<0?id:chOf(id));if(own!=='suzuki')who.unshift(0);
  if(k==='train'||k==='door'){const T=(F.ln-EPT)*60+F.lt,tt=k==='door'?999:(F.ln===EPT?F.lt:999)/200,X=lerp(VW+240,VW*.215,1-(1-Math.min(1,tt))**3);epiTrain(X-(tt>=1?0:0),gy-4,who)}
  if(k==='light'){const q=cbez(u/3);sayGlow(VW*.93,gy-92,60+150*q,'#fff3b0',.3+.6*q);path('#fffbe0',0,()=>c.arc(VW*.93,gy-92,4+8*q,0,7))}
  const f=F.pl||(F.pl=Object.assign(fighter(p.ch,0,1),{ac:p.ac,alt:p.alt}));f.x=0;f.y=0;f.vx=0;f.face=1;const at=(x,g,al=1)=>{c.save();c.globalAlpha=al;c.translate(x,gy+6);c.scale(.95,.95);path('#35120d40',0,()=>c.ellipse(0,1,34,7,0,0,7));draw(g);c.restore()};
  if(k==='seat'||k==='alone'){const s=F.pt[0];s.vx=0;s.face=-1;s.x=0;s.y=0;s.cheer=false;if(k==='seat'||u<2.2)at(px+84,s,k==='seat'?.55:Math.max(0,.55*(1-u/2.2)))}
  at(px,f);if(k==='tk'||k==='tkb'){veil(.34);const first=k==='tkb'&&pre==='tk',q=first?Math.cos(Math.min(1,u/.7)*Math.PI):1,z=k==='tk'?.5+.5*cbez(u/.7):1;epiTicket(VW/2,VH*.4,z*Math.min(1,VH/360),k==='tkb'&&(!first||q<0),q)}
  if(k==='door'){const q=cbez((u-1)/3.4);c.fillStyle=`rgba(255,250,236,${q})`;c.fillRect(-20,-20,VW+40,VH+40)}}
 if(ld>0)veil(ld);
 if(n.t){let z=22;c.font=`400 ${z}px ${F9}`;z=Math.min(z,z*VW*.8/c.measureText(n.t).width);const tw=c.measureText(n.t).width*z/22,o=fi*Math.min(1,(n.d*60-F.lt)/20);c.save();c.globalAlpha=Math.max(0,o)*.62;if(k!=='kon'){c.fillStyle='#14060a';c.beginPath();c.roundRect(VW/2-tw/2-22,cy-25,tw+44,38,19);c.fill()}c.globalAlpha=Math.max(0,o);txt(n.t,VW/2,cy+2,z,'#fffaf0','center',5);c.restore()}}
function epiDesk(gy,VW,VH){bgDraw('metro',gy,300,3300-VW);let g=c.createLinearGradient(0,0,VW,VH);g.addColorStop(0,'rgba(255,240,200,.5)');g.addColorStop(1,'rgba(255,200,150,.22)');c.fillStyle=g;c.fillRect(-20,-20,VW+40,VH+40);const x=VW/2,y=gy-30;for(let i=0;i<5;i++){c.save();c.globalAlpha=.1+.04*Math.sin(G.frame*.02+i);c.fillStyle='#fffbe0';c.beginPath();c.moveTo(x-260+i*90,-20);c.lineTo(x-210+i*90,-20);c.lineTo(x-40+i*120,VH);c.lineTo(x-150+i*120,VH);c.closePath();c.fill();c.restore()}
 box(x-170,y-150,340,160,'#7a5234',4);path('#fff3d0',3,()=>c.roundRect(x-150,y-134,300,96,6));c.fillStyle='#e7c98a';c.fillRect(x-150,y-60,300,22);txt('窓　口',x,y-108,18,'#7a5234','center',0);box(x-190,y-42,380,18,'#a57445',4);box(x-180,y-24,360,60,'#8a5a34',4);
 c.save();c.translate(x-8,y-54);c.rotate(-.16);c.scale(1.9,1.9);sayGlow(28,0,24,'#b9a2ff',.4+.25*Math.sin(G.frame*.05));path('#f7f5ff',2,()=>c.roundRect(-26,-4,48,8,4));path('#b9a2ff',0,()=>c.roundRect(-4,-2,13,4,2));path('#4a4266',1.6,()=>{c.moveTo(22,-3.6);c.lineTo(32,0);c.lineTo(22,3.6);c.closePath()});c.restore()}
cv.addEventListener('pointerup',()=>{if(G.mode==='ev'&&E.fin&&!E.fin.end&&E.fin.st===3&&!E.say)finNext()});
addEventListener('pointerdown',()=>{if(G.mode==='ev'&&E.fin&&E.fin.st===2)E.fin.fast=1});for(const x of['pointerup','pointercancel'])addEventListener(x,()=>{if(E.fin)E.fin.fast=0});

return{D9,DC,EPI,EPT,F9,FINS,FL,POW,POWX,PWC,PWK,PWN,PWNX,PWNY,RKD,SHINC,T9,TALK,YUMEC,amoDraw,butter,cbez,cineTick,credits,dreamAt,dreamFx,dreamOrbs,dreamStart,dreamTick,epiDesk,epiGo,epiTicket,epiTrain,evAfter,evAlly,evAssist,evBoss,evHud,evHz,evKo,evPhase,evPower,evScene,evSpawn,evSpawnAt,evSplash,evStart,evStep,evTalk,evWave,finEnd,finEpi,finJoin,finNext,finOver,finReplay,finScene,finSkip,finStart,finTick,finWalk,hzDraw,mhit,mobDraw,mobGuard,mobTick,pil,rkS,rkl,rstar,ukemi,wav,whiteFx,wpX,yLift,yumeIn,yumeMid}})()
