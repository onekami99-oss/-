/* ---------- イベント「いつか、俺が直す。」 ----------
   1面＝4ウェーブ。G.f[0] が自分、E.foes が敵、E.al が味方。G.f[1] には「いちばん近い敵」を入れて、ふつうの対戦の技をそのまま使う。
   横長のステージは、対戦場（はば W）を4つつないだもの。E.ox がいまの対戦場の左はしの位置 */
const evState=()=>Date.now()<EVENT.start?0:Date.now()<EVENT.end?1:2,activeEvent=()=>evState()===1;
/* 敵の種類：hp 体力、sp 速さ、d 攻撃、pre 予告の長さ、h 背の高さ */
const MOB={
 chip:{n:'欠けブロック',hp:16,sp:2.1,d:4,pre:24,h:52},gate:{n:'鍵番',hp:24,sp:1.6,d:5,pre:30,h:86},box:{n:'迷子の資材',hp:18,sp:1.8,d:5,pre:30,h:50},
 tag:{n:'書き換え札',hp:14,sp:2.3,d:3,pre:26,h:70},spark:{n:'赤い落とし物',hp:12,sp:2.3,d:6,pre:54,h:40},film:{n:'切り残し',hp:20,sp:2.6,d:4,pre:28,h:76},
 roller:{n:'空の保線車',hp:58,sp:0,d:6,pre:46,h:104,hard:1,big:1},lock:{n:'二重錠',hp:82,sp:1.5,d:7,pre:38,h:120,hard:1,big:1}};
/* EXだけのボス。体力、賢さ、攻撃の倍率、受けるダメージの倍率 */
const BOSSX={gojo:[210,2.3,.42],eiha:[210,2.3,.36],mingo:[235,2.4,.42],yamis:[300,2.1,.21],yokan:[100,1.5,.145],peak:[100,1.5,.145],yamig:[155,2,.2,.87]};
const BOSS={mingo:[112,.75,.84],pq:[92,.9,.72],mac:[170,1.35,.9],rodo:[190,1.6,.9],yokan:[215,1.7,.66],hanabi:[270,2.05,.54],peak:[280,1.95,.31],one:[266,1.92,.135]}; /* 体力、賢さ、攻撃の倍率 */
/* 面が進むほど敵を強く。hp 体力、am 攻撃、sp 動く速さ、pre 予告の長さ、gap 次の攻撃までの間 */
const PWT=[[1.2,.98,.5],[1.35,1.03,1.5],[1.5,1.1,2.5],[1.68,1.16,3.5],[1.95,1.18,4.5],[2.4,1.1,5],[2.4,.94,5.4],[2.3,.6,5.1],[2.35,.5,4.8]],PW=n=>{const[hp,am,i]=PWT[n];return{hp,am,sp:1+.035*i,pre:1-.035*i,gap:1-.075*i}};
const STG=[
 {n:'声、入ってる？',bg:'metro_broken',w:['Rchip Rchip','Ltag Rchip','Rroller','Rmingo'],cameo:1},
 {n:'鍵は中にある',bg:'jail',al:['gojo',2],w:['Rgate Lchip','Ltag Rgate Rpq','Rgate* Lchip','Rlock']},
 {n:'二階を消すな',bg:'store',al:['gojo',0],w:['Rbox Lchip','Lbox Rtag Rbox','Lbox* Rtag','Rmac']},
 {n:'湧き水の向こう',bg:'water',al:['mingo',0],w:['Rtag Lchip','Rgate Ltag','Ltag* Rbox','Rrodo']},
 {n:'どっちも本物',bg:'city',al:['gojo',0],w:['Rtag Lspark','Lgate Rtag Rspark','Rtag* Lbox','Ryokan']},
 {n:'四つ目は誰の灯',bg:'festival',al:['mingo',0],w:['Rspark Ltag','Lspark Rgate Rchip','Rgate* Lspark','Rhanabi']},
 {n:'今すぐ、湖へ',bg:'city_night',w:['Rspark Lchip','Lspark Rtag Rspark','Rbox* Lspark','Rpeak']},
 {n:'看板の裏の十秒',bg:'metro_broken',w:['Rfilm Lchip','Lbox Rfilm Rtag','Lfilm* Rgate','Rone'],after:'metro'},
 {n:'無人回送',bg:'metro_ruins',ex:1,w:['Rgojo','Leiha','Rmingo','Ryamis']}];
const HID=['マクド','ロードー','ヨーカン','花火','スネーキーピーク','おねかみ','ミンゴ','ピーキュー','ネコスキ','エイハ','ゴジョー','二重錠'],hide=(s,i)=>done(i)?s:HID.reduce((t,n)=>t.replaceAll(n,'？？？'),s);
const SN=i=>i===8?'EX':'S'+(i+1),SF=i=>i===8?'EX':`第${i+1}面`,EK=i=>i===8?'ex':String(i+1),done=i=>!!bag.got['e2:s'+EK(i)],heroDone=i=>!!bag.got['e2:h'+EK(i)],openS=i=>i===0||(i===8?[0,1,2,3,4,5,6,7].every(done):done(i-1));
const E={foes:[],hz:[],al:null,q:[],say:null,ph:'',t:0,ox:0,
 side:f=>f.sd|0,hostile(f){return E.side(f)?[G.f[0],...(E.al&&!E.al.down?[E.al]:[])].filter(o=>!o.down):E.foes.filter(o=>!o.down&&!o.ghost&&!o.hid)},
 all(){return[...(E.al?[E.al]:[]),...E.foes,...(E.fin?.sh?[E.fin.sh]:[]),G.f[0]]},
 shield(s,o){const a=E.al;if(!a||!(a.sh>0)||o!==G.f[0]||SHOT[s.k].sup||Math.abs(a.x-o.x)>200)return false;burst(s.x,s.y,10,['#8fd0ff','#fff'],6);word(s.x,s.y-18,'通行止め','#a8dcff',19);sfx.guard();return true}};
/* ---------- イベントだけの部品を、あとから読む ----------
   戦い（evfight.js）・台本（story.js）・結末（ending.js）は、はじめの読みこみに入れない。イベントの画面を開いたときに取りに行き、sw.js が端末にためる（圏外でも遊べる）。
   公開版では js/evlazy.….js（EVJS）を読む。1つにまとめた版では、evBody の中に入っている。読み終わると、外から使う名前（evStart など）がそろう */
let D9,DC,EPI,EPT,F9,FINS,FL,POW,POWX,PWC,PWK,PWN,PWNX,PWNY,RKD,SHINC,T9,TALK,YUMEC,amoDraw,butter,cbez,cineTick,credits,dreamAt,dreamFx,dreamOrbs,dreamStart,dreamTick,epiDesk,epiGo,epiTicket,epiTrain,evAfter,evAlly,evAssist,evBoss,evHud,evHz,evKo,evPhase,evPower,evScene,evSpawn,evSpawnAt,evSplash,evStart,evStep,evTalk,evWave,finEnd,finEpi,finJoin,finNext,finOver,finReplay,finScene,finSkip,finStart,finTick,finWalk,hzDraw,mhit,mobDraw,mobGuard,mobTick,pil,rkS,rkl,rstar,ukemi,wav,whiteFx,wpX,yLift,yumeIn,yumeMid;
const evBody=null;
let evUp=false,evP=null;
const evRun=$0=>eval($0),evPut=o=>{({D9,DC,EPI,EPT,F9,FINS,FL,POW,POWX,PWC,PWK,PWN,PWNX,PWNY,RKD,SHINC,T9,TALK,YUMEC,amoDraw,butter,cbez,cineTick,credits,dreamAt,dreamFx,dreamOrbs,dreamStart,dreamTick,epiDesk,epiGo,epiTicket,epiTrain,evAfter,evAlly,evAssist,evBoss,evHud,evHz,evKo,evPhase,evPower,evScene,evSpawn,evSpawnAt,evSplash,evStart,evStep,evTalk,evWave,finEnd,finEpi,finJoin,finNext,finOver,finReplay,finScene,finSkip,finStart,finTick,finWalk,hzDraw,mhit,mobDraw,mobGuard,mobTick,pil,rkS,rkl,rstar,ukemi,wav,whiteFx,wpX,yLift,yumeIn,yumeMid}=o);evUp=true};
async function evGet(n=0){try{const r=await fetch(window.EVJS);if(!r.ok)throw r.status;return await r.text()}catch(e){if(n>1)throw e;await nap(500<<n);return evGet(n+1)}}
function evNeed(){if(!evUp&&evBody)evPut(evBody());if(evUp)return Promise.resolve(true);return evP=evP||evGet().then(t=>{evPut(evRun(t));return true}).catch(()=>{evP=null;return false})}
/* そろってから fn を動かす。待っている間に別の画面へ移ったら、やめる */
function evIn(fn){evNeed();if(evUp)return fn();const s=G.scr;toast('イベントを読みこんでいます…');evNeed().then(ok=>{if(G.scr!==s)return;if(ok){$('toast').hidden=true;fn()}else toast('イベントを読みこめませんでした。電波のよい所でもう一度ためすか、ページを開き直してください')})}
const WHO={鈴木:'suzuki',ミンゴ:'mingo',ロードー:'rodo',ゴジョー:'gojo',マクド:'mac',ヨーカン:'yokan',花火:'hanabi',教官:'peak',スネーキーピーク:'peak',おねかみ:'one',ネコスキの記録:'nekosuki',ネコスキ:'nekosuki',エイハ:'eiha',ピーキュー:'pq',闇落ち鈴木:'yamis',闇落ちゴジョー:'yamig',夢鈴木:'yume',真実の鈴木:'shin'};
function talkShow(){const S=E.say,e=$('talk');if(!S){e.hidden=true;return}const t=S.l[S.i],m=/^([^「」]{1,9}?)「([\s\S]+)」$/.exec(t),w=m&&m[1],k=w&&WHO[w];$('tface').hidden=!k;if(k)$('tface').src=faceURL[chOf(k)<0?k:chOf(k)];$('tname').textContent=w||'';$('ttext').textContent=m?m[2]:t;$('talk').className=m?'':'nar';e.hidden=false;sfx.cur()}
function talkNext(all){const S=E.say;if(!S)return;if(all||++S.i>=S.l.length){E.say=null;talkShow();S.then?.()}else talkShow()}
/* 結果とごほうび */
const EM=[
 {id:1,t:'入口の見張り',c:'第1面をクリアする',s:0,tk:1},{id:2,t:'帰り道の矢印',c:'第3面を、味方のゴジョーが倒れずにクリアする',s:2,tk:1},{id:3,t:'洞窟の窓',c:'第4面をクリアする',s:3,tk:1},
 {id:4,g:1,t:'眼鏡はふたつ',c:'第5面で、分身が出ているあいだに、本物のヨーカンへ攻撃を3回当ててクリアする',s:4,r:'称号「見る目あり」'},{id:5,g:1,t:'迷子はこちら',c:'第6面を、味方のミンゴが倒れずにクリアする',s:5,r:'アクセサリー「星の扇」',it:'sfan'},{id:6,t:'始発、通します',c:'第8面をクリアする',s:7,tk:1},
 {id:7,g:2,t:'揺れる倉庫',c:'鈴木の「人工地震」をマクドに当てて、第3面をクリアする',s:2,r:'アクセサリー「制帽のチャーム」',it:'ccap'},{id:8,g:2,t:'いつかの約束',c:'鈴木で、本編の全8面をクリアする',s:7,r:'衣装「駅長鈴木」と後日談',it:'eki',n:8,v:()=>[0,1,2,3,4,5,6,7].filter(heroDone).length},
 {id:9,g:1,t:'逆の窓から',c:'ミンゴ、ネコスキ、ロードーのだれかで、第4面をクリアする',s:3,r:'マップ「静かな城門」',it:'m11'},{id:10,g:1,t:'無人回送',c:'EXをクリアする',s:8,tk:5,sl:1,it:'kinf',r:'「金の改札フレーム」'}];
EM.push({id:11,g:1,t:'早足の保線',c:'第3面を75秒以内にクリアする（会話の時間は入りません）',s:2,tk:1},{id:12,g:1,t:'札に頼らない',c:'第2面を、必殺技を使わずにクリアする',s:1,tk:1},
 {id:16,g:1,t:'ひとりで湖へ',c:'第7面を、体力を半分以上残してクリアする',s:6,tk:2},{id:17,g:1,t:'十秒の余裕',c:'第8面を、体力を半分以上残してクリアする',s:7,tk:3},{id:18,g:2,t:'ひとり保線',c:'鈴木で、EXをクリアする',s:8,tk:5},
 {id:13,g:3,t:'余裕の見まわり',c:'体力を4分の3以上残して、4つの面をクリアする',s:0,tk:2,n:4,v:()=>Math.min(4,bestN())},{id:14,g:3,t:'百体の撤去',c:'イベントで、敵を合計100体倒す（負けても数えます）',s:0,tk:2,n:100,v:()=>Math.min(100,bag.cn.ek)},{id:15,g:3,t:'いろんな保線員',c:'5人のちがうキャラで、どれかの面をクリアする',s:0,tk:2,n:5,v:()=>Math.min(5,Object.keys(bag.got).filter(k=>/^e2:c\d+$/.test(k)).length)});
/* a:1 は、進み具合の記録だけで決まるもの。もう満たしている人は、開いたときに達成になる。ごほうびは、どれも自分で受け取る */
const evDid=i=>()=>+!!bag.got['e2:s'+EK(i)];
EM.push({id:19,a:1,t:'牢屋からの帰り',c:'第2面をクリアする',s:1,tk:1,n:1,v:evDid(1)},{id:20,a:1,t:'足もと注意',c:'第5面をクリアする',s:4,tk:1,n:1,v:evDid(4)},{id:21,a:1,t:'点呼、よし',c:'第6面をクリアする',s:5,tk:1,n:1,v:evDid(5)},{id:22,a:1,t:'湖まで直通',c:'第7面をクリアする',s:6,tk:1,n:1,v:evDid(6)},
 {id:23,g:1,t:'連結、よし',c:'5ヒット以上を続けて当てて、どれかの面をクリアする',s:0,tk:1},{id:24,g:1,t:'八両編成',c:'8ヒット以上を続けて当てて、どれかの面をクリアする',s:0,tk:2},
 {id:25,g:1,t:'かけこみ禁止',c:'第4面を、ダッシュを使わずにクリアする',s:3,tk:1},{id:26,g:1,t:'素手の点検',c:'第3面を、技も必殺技も使わずにクリアする',s:2,tk:2},{id:27,g:1,t:'代わりの運転士',c:'鈴木ではないキャラで、EXをクリアする',s:8,tk:3},
 {id:28,g:3,t:'三百体の撤去',c:'イベントで、敵を合計300体倒す（負けても数えます）',s:0,tk:2,n:300,v:()=>Math.min(300,bag.cn.ek)},{id:29,g:3,t:'交代で保線',c:'10人のちがうキャラで、どれかの面をクリアする',s:0,tk:3,n:10,v:()=>Math.min(10,evUsed())},{id:30,g:3,t:'おかえり、みんな',c:'イベントの仲間を5人集める',s:0,tk:3,n:5,v:()=>Math.min(5,PAL.filter(P=>has(P.id)).length)});
const evUsed=()=>Object.keys(bag.got).filter(k=>/^e2:c\d+$/.test(k)).length,emAuto=()=>{for(const m of EM)if((m.a||m.g===3)&&!emDone(m)&&m.v()>=m.n)bag.got['e2:m'+m.id]=1};
/* 体力の線：4分の3以上でクリアした印。q は鈴木、b はどのキャラでも */
const LINE=75,alPct=()=>!E.al?null:E.al.down?0:100*E.al.hp/E.al.mx,alOK=(v=LINE)=>!E.al||E.d.ex||alPct()>=v,heroN=n=>[0,1,2,3,4,5,6,7].slice(0,n).filter(heroDone).length,lineDone=i=>!!bag.got['e2:q'+EK(i)],bestN=()=>[0,1,2,3,4,5,6,7].filter(i=>bag.got['e2:b'+EK(i)]).length,lineN=()=>[0,1,2,3,4,5,6,7].filter(lineDone).length;
const EG=['初めてのクリア','特別な挑戦','鈴木で挑戦','こつこつ'],emDone=m=>!!bag.got['e2:m'+m.id],emGot=m=>!!bag.got['e2:r'+m.id],emReady=()=>(emAuto(),EM.filter(m=>emDone(m)&&!emGot(m)));
const QPIC='data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 60 60"><rect width="60" height="60" fill="#22090a"/><text x="30" y="43" font-size="36" font-weight="900" font-family="sans-serif" text-anchor="middle" fill="#ffc62b">?</text></svg>');
/* 仲間の条件。やさしい順。s その場で決まる面と need 要る体力、l いくつもの面にまたがるもの（[クリアする面の数, 4分の3で通す面の数]） */
const PAL=[
 {id:'mingo',s:0,need:75,f:'q1',t:'第1面を、体力を4分の3以上残してクリア'},
 {id:'pq',s:1,need:75,f:'q2',t:'第2面を、自分と味方の体力を4分の3以上残してクリア'},
 {id:'nekosuki',s:5,need:0,al:50,f:'n6',t:'第6面を、味方の体力を半分以上残してクリア'},
 {id:'eiha',l:[7,3],sh:6,t:'第1面から第7面まで、すべてクリア。そのうち3つは、自分と味方の体力を4分の3以上残す'},
 {id:'rodo',l:[8,4],sh:3,t:'本編の全8面をクリア。そのうち4つは、自分と味方の体力を4分の3以上残す'},
 {id:'gojo',s:8,need:0,f:'nx',after:'rodo',sh:1,t:'ロードーを仲間にしてから、EXをクリア'},
 {id:'yamig',s:8,need:50,f:'ng4',any:1,t:'どのキャラでもよいので、EXで、体力を半分以上残して最後のボスを撃破'},
 {id:'yamis',s:8,need:75,f:'ns',who:'naru',t:'？？？でEXに挑み、体力を4分の3以上残して最後のボスを撃破'}],
 palWho=P=>P.any||(P.who?CH[G.f[0].ch].id===P.who:G.f[0].ch===0),
 has=id=>bag.own.includes(id),palOK=P=>P.l?heroN(P.l[0])===P.l[0]&&lineN()>=P.l[1]:!!bag.got['e2:'+P.f]&&(!P.after||has(P.after)),palKnown=P=>has(P.id)||!/^yami/.test(P.id)&&done(P.sh??P.s);
/* 次に行くとよい面と、その面で線が要るか */
const palNext=P=>P.after&&!has(P.after)?palNext(PAL.find(q=>q.id===P.after)):P.l?[0,1,2,3,4,5,6,7].slice(0,P.l[0]).find(k=>!heroDone(k))??[0,1,2,3,4,5,6,7].find(k=>!lineDone(k))??0:P.s,
 palHere=i=>PAL.filter(P=>!has(P.id)&&P.s===i&&palWho(P)&&(!P.after||has(P.after))).sort((a,b)=>b.need-a.need)[0]||(G.f[0].ch===0&&i<8&&!lineDone(i)?PAL.find(P=>P.l&&!has(P.id)&&lineN()<P.l[1])||null:null),needAt=i=>palHere(i)?.need??(i===8?0:LINE),needAl=i=>{const P=palHere(i);return i===8?0:P?P.al??P.need??LINE:i===8?0:LINE};
function evWin(){
 const i=E.i,hero=G.f[0].ch===0,g=bag.got,id=CH[G.f[0].ch].id,al=E.al&&!E.al.down,out=[];E.nw=i===8&&!g['e2:m10'];if(!g['e2:s'+EK(i)])out.push('はじめてのクリア！');g['e2:s'+EK(i)]=1;if(hero)g['e2:h'+EK(i)]=1;const hp=E.hpx??G.f[0].hp,pl=palHere(i);if(i<8&&hp>=LINE){g['e2:b'+EK(i)]=1;if(hero&&alOK())g['e2:q'+EK(i)]=1}for(const P of PAL)if(palWho(P)&&P.s===i&&(!P.after||has(P.after))&&hp>=P.need&&alOK(P.al??P.need))g['e2:'+P.f]=1;g['e2:c'+G.f[0].ch]=1;
 const hit={1:i===0,2:i===2&&al,3:i===3,4:i===4&&E.tru>=3,5:i===5&&al,6:i===7,7:i===2&&hero&&E.quaked,8:EM[7].v()>=8,9:i===3&&['mingo','nekosuki','rodo'].includes(id),10:i===8,11:i===2&&E.clock<=75*60,12:i===1&&!E.usedX,16:i===6&&hp>=50,17:i===7&&hp>=50,18:i===8&&hero,23:E.mh>=5,24:E.mh>=8,25:i===3&&!E.usedD,26:i===2&&!E.usedX&&!E.usedS,27:i===8&&!hero};
 for(const m of EM)if((hit[m.id]||(m.a||m.g===3)&&m.v()>=m.n)&&!emDone(m)){g['e2:m'+m.id]=1;out.push(`ミッション達成「${m.t}」`)}
 for(const P of PAL){const p=P.id;if(palOK(P)&&!bag.own.includes(p)){bag.own.push(p);delete g['x:'+p];out.push(`${CH[chOf(p)].name}が仲間になった！`)}}
 for(const m of EM)if(m.id===30&&!emDone(m)&&m.v()>=m.n){g['e2:m30']=1;out.push(`ミッション達成「${m.t}」`)}
 if(pl&&pl.s===i&&!has(pl.id))out.push(`${palKnown(pl)?CH[chOf(pl.id)].name:'？？？'}は、${hide(pl.t,3)}すると仲間になる（今回は${E.al?`自分${Math.floor(hp)}%、味方${Math.floor(alPct())}%`:Math.floor(hp)+'%'}）`);
 keepBag();return out}
function evOver(win){stShow(false);
 G.ph='end';E.ban=null;bag.cn.ek=Math.min(1e6,(bag.cn.ek||0)+E.kc);const out=win?E.done||evWin():[];const rn=emReady().length,gv=rn?`ごほうびが${rn}個受け取れます`:'';keepBag();$('res').textContent=win?E.fin?'ミッションクリア！':'CLEAR！':'失敗…';$('tip').textContent=win?(out.length?out.slice(0,4).join('\n')+(gv?'\n'+gv:''):SF(E.i)+'「'+E.d.n+'」をクリアしました'):'この面のはじめから、もう一度挑戦できます'+(gv?'\nミッション達成！ '+gv:'');
 if(win&&E.fin&&E.i===8)$('tip').textContent=[E.nw?'「無人回送」のごほうびで、限定チケット 5枚、選択チケット 1枚、金の改札フレームがもらえます':'',...out.filter(s=>!/^(EXクリア|はじめての)/.test(s)).slice(0,4),gv].filter(Boolean).join('\n')||'EXをクリアしました';
 if(win)sfx.fan();$('again').hidden=$('resel').hidden=false;const nx=win&&E.i<8&&openS(E.i+1);E.nx=nx;label('again',nx?'次の面へ':'もう一度');label('resel','キャラ変更');label('back',rn?'ごほうびを受け取る':'イベントへ');if(rn)qtab='m';show('over')}
const miniBar=(x,y,k,col,w=60)=>{box(x-w/2,y,w,7,'#3a1611',2);c.fillStyle=col;c.fillRect(x-w/2+1.5,y+1.5,(w-3)*clamp(k,0,1),4)};
/* ---------- イベントの画面 ---------- */
let qtab='s';
function quest(t){evNeed();
 if(typeof t==='string'){qtab=t;qOld=false}tour=null;E.say=null;talkShow();E.foes=[];E.al=null;G.shots=[];G.ph='title';G.mode='cpu';G.paused=false;stopMM();setup(G.pick[0],nextCh(G.pick[0]));show('quest');qDraw();$('quest').scrollTop=0}
let qOld=false;const emReady1=m=>+(emDone(m)&&!emGot(m));
function qDraw(){
 icons();const on=activeEvent(),n=emReady().length;$('qtk').innerHTML=chips(1);$('qtabs').innerHTML=[['s','ステージ'],['m','ミッション'],['p','仲間']].map(([k,t])=>`<button type="button" role="tab" aria-selected="${k===qtab}" data-q="${k}" class="${k===qtab?'on':''}">${t}${k==='m'&&n?`<i>${n}</i>`:''}</button>`).join('');
 let h='';h+=`<p class="qn"><b>開催期間　${EVENT.t}</b>　${['まもなく始まります。始まるまでお待ちください。','','イベントは終了しました。達成したミッションのごほうびは、受け取れます。'][evState()]}</p>`;
 if(qtab==='s'){if(bag.got['e2:fin'])h+='<button id="qen2">EXの結末をもう一度見る</button>';h+=`<p class="qn">1面は4ウェーブ。HPと必殺ゲージは次のウェーブへ持ちこします。どのキャラでも遊べます${EM.some(m=>m.g===2&&!emDone(m))?'が、鈴木だけのごほうびもあります':''}。</p>`+STG.map((d,i)=>{const nx=on?STG.findIndex((_,k)=>openS(k)&&!done(k)):-1,o=on&&openS(i),bs=d.w[3].slice(1).replace('*','');return`<article class="${o?i===nx?'nx':'':'lk'}" style="--pic:url(art/${d.bg}.webp)">${i===nx?'<span class="nxt">つぎはここ</span>':''}<em>${i===8?'EX':'第'+(i+1)+'面'}</em><strong>${d.n}</strong><p>${d.ex?'選んだ1人だけで挑戦。味方なし。ウェーブに勝つと体力が50回復　ボス：'+(done(8)?'ゴジョー、エイハ、ミンゴ、闇落ち鈴木':'？？？'):done(i)?`ボス：${BOSS[bs]?CH[chOf(bs)].name:MOB[bs].n}${d.al?`　味方：${CH[chOf(d.al[0])].name}`:''}`:`ボス：？？？${d.al?'　味方：？？？':''}`}</p><div>${done(i)?'<b class="ok">クリア済み</b>':''}${heroDone(i)&&i<8?'<b class="hr">鈴木</b>':''}<button data-s="${i}" ${o?'':'disabled'}>${o?'挑戦する':i===8?'全8面クリアで解放':'前の面をクリア'}</button></div></article>`}).join('')}
 if(qtab==='m')h+=(n>1?`<button id="qall">まとめて受け取る（${n}）</button>`:'')+[0,1,2,3].map(g=>{const l=EM.filter(m=>(m.g|0)===g&&(qOld||!emGot(m))).sort((a,b)=>emReady1(b)-emReady1(a));return(l.length?`<h3>${EG[g]}</h3>`:'')+l.map(m=>{const d=emDone(m),r=emGot(m),v=m.v?m.v():+d,N=m.n||1;return`<section class="${r?'got':d?'rd':''}"><div><strong>${m.t}</strong><p>${m.id===9?m.c:hide(m.c,m.s)}</p><p class="rw">ごほうび：${[m.tk&&`限定券 ${m.tk}枚`,m.sl&&`選択券 ${m.sl}枚`,m.r].filter(Boolean).join('、')}</p>${N>1&&!d?`<p class="pg">${v} / ${N}</p>`:''}</div>${r?'<b class="ok">受取済み</b>':d?`<button data-m="${m.id}">受け取る</button>`:`<button class="sub" data-s="${m.s}" ${on&&openS(m.s)?'':'disabled'}>${SF(m.s)}へ</button>`}</section>`}).join('')}).join('')+(EM.some(emGot)?`<button class="fold" id="qold">${qOld?'受け取りずみをかくす':`受け取りずみを見る（${EM.filter(emGot).length}）`}</button>`:'')+(emGot(EM[7])?'<button id="qep">後日談「忘れ物」を読む</button>':'');
 if(qtab==='p')h+='<p class="qn">鈴木で条件を満たすと、仲間になって自分で操作できるようになります。体力ゲージの線が、必要な体力の目印です。下へ行くほど難しくなります。</p>'+[...PAL].sort((a,b)=>has(a.id)-has(b.id)).map(P=>{const i=chOf(P.id),o=has(P.id),k=palNext(P),kn=palKnown(P);return`<section class="${o?'got':''}"><img alt="" src="${kn?faceURL[i]:QPIC}"><div><strong>${kn?CH[i].name:'？？？'}</strong><p>${P.any||P.who?'':'鈴木で、'}${hide(P.t,3)}</p><p class="rw">${kn?CH[i].s.name+'／'+CH[i].x.name:'技は、まだひみつ'}</p>${P.l&&!o?`<p class="pg">クリア ${heroN(P.l[0])}/${P.l[0]}　4分の3以上 ${Math.min(P.l[1],lineN())}/${P.l[1]}</p>`:''}</div>${o?'<b class="ok">仲間</b>':`<button class="sub" data-s="${k}" ${on&&openS(k)?'':'disabled'}>${SF(k)}へ</button>`}</section>`}).join('');
 $('chapters').innerHTML=h}
function emGive(l){let tk=0,sl=0,nm=[];for(const m of l){if(!emDone(m)||emGot(m))continue;bag.got['e2:r'+m.id]=1;if(m.tk)tk+=m.tk;if(m.sl){sl+=m.sl;bag.sl=Math.min(99,bag.sl+m.sl)}if(m.it&&!bag.own.includes(m.it)){bag.own.push(m.it);delete bag.got['x:'+m.it]}if(m.r)nm.push(m.r)}if(!tk&&!nm.length)return'';bag.lt=Math.min(9999,bag.lt+tk);keepBag();return[tk?`限定チケット +${tk}枚（いま${bag.lt}枚）`:'',sl?`選択チケット +${sl}枚（ガチャの「交換」で使えます）`:'',...nm].filter(Boolean).join('、')}
function emTake(l){const t=emGive(l);if(!t)return;sfx.sup();const e=$('toast');toast((e.hidden?'':e.textContent+'　')+'イベントのごほうび！ '+t,6000);if(G.scr==='quest')qDraw()}
$('qtabs').onclick=e=>{const b=e.target.closest('[data-q]');if(b){sfx.cur();qtab=b.dataset.q;qDraw();$('quest').scrollTop=0}};
$('toDraw').onclick=()=>openShop(1);
$('chapters').onclick=e=>{const b=e.target.closest('button');if(!b||b.disabled)return;audio();if(b.id==='qold'){qOld=!qOld;sfx.cur();return qDraw()}if(b.id==='qen2')return evIn(()=>finReplay());if(b.id==='qall')return emTake(emReady());if(b.id==='qep')return evIn(()=>evTalk(TALK.S8.g));if(b.dataset.m)return emTake(EM.filter(m=>m.id===+b.dataset.m));if(b.dataset.s!==undefined&&activeEvent()){sfx.ok();tour={i:+b.dataset.s};select('cpu')}};
$('talk').onclick=e=>{e.stopPropagation();audio();talkNext(!!e.target.closest('#tskip'))};

/* 始まりと終わりの切りかわりを、開いたままの画面にも出す */
{let was=-1;const tick=()=>{const s=evState();if(s===was)return;was=s;$('m2s').textContent=['12/28 20時スタート','1/3まで開催中','終了しました'][s];badges();if(G.scr==='gift')giftbox();if(G.scr==='quest')qDraw();if(G.scr==='gacha'&&GA.on!==1)gacha()};every(5,tick);setTimeout(tick,0)}

function fight(){if(tour){const i=tour.i;return evIn(()=>evStart(i))}
 if(net&&!net.host)return;audio();G.paused=false;G.round=1;const a=G.pick[0],b=net?net.opCh:G.warm||G.pick[1]===null||!hasCh(G.pick[1])?anyCh():G.pick[1];
 setup(a,b);G.f.forEach(f=>{f.win=0;f.ga=0});st0(2);G.show=[a,b];G.ph='vs';if(net){net.fault=false;net.vt=null;net.r.presence({vt:null}).catch(()=>{})}stake();show('fight');
}
function finish(){stShow(false);
 if(watching()){const[a,b]=G.f,d=a.win===b.win,r=$('res');G.ph='end';net.peek=false;r.textContent=d?'引き分け':'勝ち！';if(!d){const s=document.createElement('small');s.textContent=pshow(a.win>b.win?0:1);r.prepend(s)}$('tip').textContent=`${a.win} - ${b.win}\n再戦が始まると、そのまま続きが見られます`;$('again').hidden=true;$('resel').hidden=false;label('resel','ほかの試合を見る');label('back','タイトルへ');show('over');return}
 const[a,b]=G.f,d=a.win===b.win,w=a.win>b.win?a:b,my=G.f[mine()],r=$('res'),rate=settle(d?.5:w===my?1:0);G.ph='end';const fair=G.warm||G.pick[1]===null;if(G.mode==='cpu'&&!d&&w===G.f[0]&&fair)soloWin();
 r.textContent=d?'引き分け':G.mode==='duo'?(w===a?'1P':'2P')+' の勝ち！':w===my?'YOU WIN':'YOU LOSE';
 if(!d){const s=document.createElement('small');s.textContent=pshow(G.f.indexOf(G.mode==='duo'?w:my));r.prepend(s)}
 const X=CH[(G.mode==='duo'?a:G.f[1-mine()]).ch].x;
 $('tip').textContent=net&&!net.host?G.mm?'相手が「もう一度」を押すと再戦です':'部屋を作った人が「もう一度」を押すと再戦です':G.mode==='duo'?`${a.win} - ${b.win}`:`必殺「${X.name}」：${X.note}`;
 if(G.mode==='cpu'&&!fair&&!d&&w===G.f[0])$('tip').textContent+='\n相手を選んだので、この勝ちはミッションに入りません';
 if(rate)$('tip').textContent=rate+(net.host?'':'\n'+$('tip').textContent);
 label('again','もう一度');$('again').hidden=!!net&&!net.host;$('resel').hidden=false;label('resel',G.warm?'待ち画面にもどる':net?G.mm?'次の相手をさがす':'部屋にもどる':'キャラを選びなおす');label('back',net&&!G.mm?'部屋を出る':'タイトルへ');{const i=mine();stEnd(i,1-i,[G.f[i].win,G.f[1-i].win])}show('over')}
function pause(){if(E.say)return;if(G.mode==='tut')return tuPause();
 if(idle()||G.ph==='end'||G.paused||G.scr!=='fight')return;if(t2())return t2Pause();
 stShow(false);if(watching()){net.peek=true;$('res').textContent='観戦中';$('tip').textContent=`${pshow(0)} 対 ${pshow(1)}`;$('again').hidden=$('resel').hidden=false;label('again','つづける');label('resel','ほかの試合を見る');label('back','タイトルへ');show('over');return}
 if(net)net.peek=true;else G.paused=true;$('res').textContent=net?'対戦中':'ポーズ';$('tip').textContent=net?net.bet?net.lost?'相手が戻るのを待っています\n待てば勝ちになります。いまやめると数えません':'ネット対戦は止まりません\nここでやめると負けになります':'ネット対戦は止まりません':`技の確認：${CH[G.f[0].ch].s.name}（${CH[G.f[0].ch].s.note}）／${CH[G.f[0].ch].x.name}（${CH[G.f[0].ch].x.note}）`;
 $('again').hidden=false;label('again',net?'つづける':'再開');$('resel').hidden=!!net;label('resel',G.warm?'待ち画面にもどる':'キャラを選びなおす');label('back',tour?'イベントへ':net?'部屋を出る':'タイトルへ');show('over')}
$('again').onclick=()=>{if(t2())return t2Again();audio();if(tour&&!G.paused){sfx.ok();if(E.nx)tour.i++;E.nx=false;fight()}else if(net&&net.peek){net.peek=false;show('fight')}else if(G.paused){G.paused=false;show('fight')}else{sfx.ok();G.warm?warmup():fight()}};
$('resel').onclick=()=>t2()?T2.host&&(T2.run=0,G.ph='sel',G.paused=false,t2Lobby(),t2Tell()):watching()?bxOpen():G.warm?lobby():net?G.mm?seek():lobby():select(tour?'cpu':G.mode);
$('back').onclick=()=>{if(T2){sfx.cur();t2Quit();return lobby()}if(tour){sfx.cur();return quest()}if(net&&!G.mm)return leave('');if(net&&net.bet&&net.lost){const b=net.bet,f=net.fault,ch=G.pick[0];net.bet=null;title();online().then(on=>{if(on&&!f)unpend();else toast('切断したので負けになりました。'+rate(b,0,ch))});return}if(net&&net.bet){settle(0);net.r.presence({bye:1}).catch(()=>{});net.late=true}title()}; /* オンライン対戦を途中でやめたら負け */
$('pause').onclick=pause;
$('m1').onclick=()=>{audio();sfx.ok();select('cpu')};$('m2').onclick=()=>{audio();sfx.ok();quest('s')};$('m3').onclick=()=>{audio();sfx.ok();select('net')};$('m6').onclick=()=>{if(bag.dev)return;audio();sfx.ok();if(mmOn){G.mm=true;lobby();return}if(!renew('s'))select('net',true)};
/* 更新履歴。新しいものを上に足す：[番号, 日時, 見出し, [内容…]] */
