const $=i=>document.getElementById(i),cv=$('cv'),main=cv.getContext('2d');let c=main;
let eco=false;try{eco=localStorage.eggeco==='on'}catch(e){} /* 省エネ（設定） */
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,coarse=matchMedia('(any-pointer:coarse)').matches;
const INK='#35120d',W=1100,F='"Dela Gothic One","Hiragino Sans",sans-serif';
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),rnd=(a,b)=>a+Math.random()*(b-a),lerp=(a,b,t)=>a+(b-a)*t,dice=n=>Math.random()*n|0;

/* ==================================================================
   キャラクター名簿。1人ぶんをここに足すと、選択画面・HUD・対戦・ルームに自動で出ます。
   p パンチ / k キック：on〜off が当たる時間、reach 間合い、dmg 威力、stun のけぞり、kb 吹き飛び
   s 技 / x 必殺：run(自分,相手,動作) が毎フレーム呼ばれる。A.t が経過フレーム
   under / over：背面・前面に重ねる絵  trail：技に残像を付ける  inv：当たらない時間  vis：体の見え方（0で消える）
   bgm：そのキャラの曲。{src:'ファイル名.mp3',credit:'曲名など'}。使ってよい曲だけを index.html と同じ場所に置く
   dodge：CPUがこの必殺を避ける方法（u ジャンプ、g ガード）  far：CPUが技を使う距離
   pose：技と必殺のポーズ  draw：絵  bust：顔アイコンの位置と拡大率
   ================================================================== */
const CH=[
 {id:'suzuki',name:'鈴木',bgm:{src:'bgm/suzuki.mp3',credit:'鈴木のBGM: Let Me Hear（原曲：Fear, and Loathing in Las Vegas／アレンジ：MaDe）'},col:'#d92e1c',dark:'#7d150c',speed:3.2,tall:166,bust:[3,-116,1.75],cut:290,
  p:{dur:19,on:5,off:8,reach:64,dmg:6,stun:16,kb:4,w:'バシッ'},
  k:{dur:29,on:9,off:13,reach:70,dmg:9,stun:22,kb:7,w:'ドカッ'},
  s:{name:'腐った生卵',note:'直撃で毒',dur:28,cd:62,far:130,run(f,o,A){if(A.t===14)shoot(f,'egg',30,-108,7.7,-5)}},
  x:{name:'人工地震',note:'ジャンプでかわせる',dur:104,dodge:'u',ok:o=>o.y===0,run(f,o,A){if(A.t===16)G.quake={o:f,t:0,both:!!G.quake&&G.quake.o!==f}}},
  pose(A,p){const t=A.t;
   if(A.k==='s'){if(t<14){p.hf=[-24,-118];p.l=-11}else if(t<24){p.hf=[50,-88];p.l=13}}
   else if(t<14){p.ff=[22,-50];p.hf=[30,-124];p.hb=[-26,-124];p.l=-8}else{p.d=16;p.ff=[28,0];p.fb=[-26,0];p.hf=[32,-44];p.hb=[-30,-52]}},
  draw:(f,P)=>boss(f,P)},
 {id:'egg',name:'ヒカ玉',bgm:{src:'bgm/egg.mp3',credit:'ヒカ玉のBGM: Hikakin from the far east（Egg remix）'},col:'#2f8f9d',dark:'#17525c',speed:3.2,jump:1.25,tall:146,bust:[5,-84,1.12],cut:205,
  p:{dur:23,on:7,off:10,reach:74,dmg:6,stun:18,kb:4,w:'ビシッ'},
  k:{dur:29,on:9,off:13,reach:62,dmg:8,stun:21,kb:7,w:'ドカッ'},
  s:{name:'ヌンチャク銃',note:'3連射。遠いほど威力が落ちる',dur:40,cd:85,far:130,run(f,o,A){if([12,19,26].includes(A.t)){shoot(f,'bul',74,-88,11.5,0);burst(f.x+f.face*74,f.y-88,4,['#fff36b','#ff9d1c'],3);sfx.shot()}}},
  x:{name:'黄金ビーム',note:'ジャンプで減らせる',dur:104,dodge:'u',ok:()=>true,run(f,o,A){if(A.t>=26&&A.t<=80&&(A.t-26)%10===0){sfx.beam();
   if((o.x-f.x)*f.face>0&&Math.abs(o.y-f.y)<62){const last=(A.n=(A.n||0)+1)>=6;hurt(f,o,{dmg:last?6:3.8,stun:18,kb:last?8:2,up:last?7:0,sup:1,w:last?'ドォン':'ジュッ'},o.x-f.face*14,o.y-80)}}}},
  pose(A,p){const t=A.t;
   if(A.k==='s'){p.hf=[36,-88];p.hb=[30,-80];p.l=3;p.ff=[22,0];p.fb=[-20,0]}
   else{p.d=5;p.ff=[24,0];p.fb=[-24,0];if(t<24){p.hf=[-2,-92];p.hb=[-22,-86];p.l=-7}else{p.hf=[50,-94];p.hb=[56,-80];p.l=5}}},
  draw:(f,P)=>egg(f,P),over:f=>{if(f.act&&f.act.k==='x')beam(f)}},
 {id:'castella',name:'カステラ',bgm:{src:'bgm/castella.mp3',gain:1.55,credit:'カステラのBGM: Concrete Glides（sarumuya9）'},col:'#2f5bd0',dark:'#162c70',speed:3.7,tall:142,head:100,bust:[3,-92,1.7],cut:222,trail:true,
  p:{dur:17,on:4,off:7,reach:50,dmg:4,stun:14,kb:3.4,w:'シュッ'},
  k:{dur:28,on:8,off:12,reach:58,dmg:7,stun:20,kb:6,w:'バシィッ'},
  s:{name:'カーフキック',note:'当たると足が鈍る',dur:34,cd:70,far:88,max:150,run(f,o,A){const t=A.t;if(t>=3&&t<=12)f.vx=f.face*9.4;
   if(!A.hit&&t>=10&&t<=16&&near(f,o,66)&&o.y>-26){A.hit=1;if(hurt(f,o,{dmg:8,stun:22,kb:2.5,w:'ビシィッ'},mid(f,o),o.y-22)==='hit')o.slow=200}}},
  x:{name:'ホワイトアウト',note:'相手の画面が真っ白になり、スピードも封印',dur:58,dodge:'g',ok:o=>!o.blind,run(f,o,A){if(A.t!==28)return;sfx.flash();burst(f.x+f.face*20,-140,14,['#fff','#fff7c8'],8);
   if(hurt(f,o,{dmg:8,stun:28,kb:3,sup:1},o.x,o.y-90)==='hit'&&o.hp>0){o.blind=BLIND;o.seal=SEAL;o.dash=0;word(o.x,o.y-130,'真っ白！','#fff',30);word(o.x,o.y-96,'スピード封印！','#d3c4ff',22)}}},
  pose(A,p){const t=A.t;p.hf=[22,-92];p.hb=[12,-86];
   if(A.k==='s'){if(t<9){p.ff=[-14,-18];p.l=-6}else if(t<21){p.ff=[74,-20];p.fb=[-12,0];p.l=-13}}
   else if(t<44){p.hf=[22,-150];p.hb=[-22,-78];p.l=t<28?-6:4}},
  draw:(f,P)=>miura(f,P),over:f=>{if(f.act&&f.act.k==='x')flare(f)}},
 {id:'soto',name:'総統',bgm:{src:'bgm/soto.mp3',gain:1.862,credit:'総統のBGM: それゆけ！！和んだぁらんど！！'},col:'#4f7d3a',dark:'#233f1b',speed:3.25,tall:172,bust:[4,-124,1.7],cut:306,
  p:{dur:20,on:5,off:9,reach:67,dmg:6,stun:16,kb:4,w:'ドスッ'},
  k:{dur:33,on:11,off:15,reach:68,dmg:9,stun:22,kb:7,w:'ドゴッ'},
  s:{name:'瞬間移動',note:'相手の背後へ。相手の必殺の直前は使えない',seal:1,dur:25,cd:90,far:120,run(f,o,A){if(A.t===2){sfx.warp();burst(f.x,f.y-70,12,['#c8f09a','#fff'],5)}
   if(A.t===12){const d=Math.sign(o.x-f.x)||f.face;let x=o.x+d*62;if(x<42||x>W-42)x=o.x-d*62;f.x=x;f.vx=0;f.face=o.x>=x?1:-1;burst(x,-70,12,['#c8f09a','#fff'],5)}}},
  x:{name:'山嵐',note:'どこにいても当たる',dur:108,dodge:'g',ok:()=>true,run(f,o,A){const t=A.t;if(!calm&&t>16&&t<96)G.shake=Math.max(G.shake,4);if(t<20||t>90||(t-20)%14)return;sfx.storm();const last=t===90;
   hurt(f,o,{dmg:last?6.5:3.6,stun:20,kb:last?9:1.6,up:last?10:0,sup:1,w:last?'ドガァッ':t%28<14?'ゴォッ':'ビュオッ'},o.x,o.y-80)}},
  inv:A=>A&&A.k==='s'&&A.t>=5&&A.t<=15,vis:f=>{const A=f.act;if(!A||A.k!=='s')return 1;const t=A.t;return t<8?1-t/8:t<12?0:Math.min(1,(t-11)/7)},
  pose(A,p){const t=A.t;if(A.k==='s'){p.hf=[14,-104];p.hb=[-10,-104]}
   else if(t<16){p.hf=[14,-64];p.hb=[-18,-62];p.d=12;p.l=6;p.ff=[24,0];p.fb=[-24,0]}else{p.hf=[34,-148];p.hb=[-34,-146];p.l=-5;p.ff=[24,0];p.fb=[-24,0]}},
  draw:(f,P)=>sotou(f,P),under:f=>{if(f.act&&f.act.k==='x')peaks(f)},over:f=>{if(f.act&&f.act.k==='x')gale(f)}},
 {id:'kuro',name:'黒マスク',bgm:{src:'bgm/kuro.mp3',gain:0.933,credit:'黒マスクのBGM: Nightmare - Alumina (Instrumental)'},col:'#5a5f78',dark:'#1d1f2b',speed:3.25,tall:188,bust:[4,-140,1.7],cut:334,hat:[3,-153,1],
  p:{dur:18,on:5,off:8,reach:70,dmg:6,stun:16,kb:4,w:'シュバッ'},
  k:{dur:29,on:9,off:13,reach:83,dmg:8,stun:21,kb:6,w:'バシィッ'},
  s:{name:'マスク反射',note:'構えの間、攻撃と飛び道具をはね返す',dur:36,cd:70,far:999,run(f,o,A){if(A.t===1){sfx.warp();burst(f.x+f.face*20,f.y-86,8,['#fff','#dfe6ff'],4)}}},
  x:{name:'お清め',note:'白い粉で身を清め、HPを12回復し、8秒パワーアップ',dur:66,dodge:'n',ok:()=>true,run(f,o,A){if(A.t<30&&A.t%4===0)G.fx.push({x:f.x+rnd(-30,30),y:f.y-rnd(150,200),vx:rnd(-.6,.6),vy:1.6,r:rnd(2,5),col:'#ffffff',t:0,life:44,g:0});
   if(A.t===30){f.pow=480;f.poison=f.slow=f.blind=f.seal=0;f.hp=Math.min(100,f.hp+12);sfx.flash();burst(f.x,f.y-90,22,['#fff','#eef6ff','#d9e6f2'],8);word(f.x,f.y-170,'お清め！','#fff',32)}}},
  buff:{atk:1.3,spd:1.2,def:.85,col:'#eef6ff'},mirror:A=>A&&A.k==='s'&&A.t<=26,
  pose(A,p){const t=A.t;if(A.k==='s'){if(t<28){p.hf=[22,-128];p.hb=[14,-120];p.l=-3;p.d=4}}else if(t<30){p.hf=[16,-162];p.hb=[-18,-158];p.l=-4}else{p.hf=[34,-120];p.hb=[-32,-118];p.l=2}},
  draw:(f,P)=>kuro(f,P),over:f=>{if(CH[f.ch].mirror(f.act)){const t=f.act.t;c.strokeStyle='#dfe6ff';c.lineWidth=5;c.globalAlpha=.55+.35*Math.sin(t);c.beginPath();c.ellipse(f.x+f.face*24,f.y-86,20,78,0,0,7);c.stroke();c.fillStyle='#9fb0ff40';c.fill();c.globalAlpha=1}}},
 {id:'taka',name:'鷹斬り',bgm:{src:'bgm/taka.mp3',gain:1.084,credit:'鷹斬りのBGM: BRR BRR PATAPIM FUNK（SXYGX & Scythermane／Instrumental Edit）'},col:'#a86a2c',dark:'#4d2b10',speed:2.8,tall:160,bust:[4,-111,1.6],cut:268,hat:[4,-122,1.06],
  p:{dur:28,on:9,off:13,reach:90,dmg:7,stun:18,kb:5,w:'ズバッ'},
  k:{dur:30,on:10,off:14,reach:87,dmg:7.5,stun:20,kb:6,w:'ザシュッ'},
  s:{name:'大喝',note:'大声で相手を押し返す',dur:34,cd:85,far:60,max:170,run(f,o,A){if(A.t!==11)return;sfx.roar();if(!calm)G.shake=Math.max(G.shake,6);word(f.x+f.face*50,f.y-150,'うるさーい！','#ffd84a',30);
   const d=(o.x-f.x)*f.face;if(d>-12&&d<165&&(f.y<0?Math.abs(o.y-f.y)<115:o.y>-70))hurt(f,o,{dmg:4,stun:20,kb:15},o.x-f.face*18,o.y-80)}},
  x:{name:'鷹召喚',note:'8秒間、鷹が空から襲う',dur:54,dodge:'g',ok:()=>true,run(f,o,A){if(A.t===20){f.hawk=480;sfx.hawk();word(f.x,f.y-170,'鷹召喚！','#ffd84a',32)}}},
  atk(A,p){const t=A.t;if(A.k==='p'){if(t<9){p.hf=[2,-150];p.hb=[-6,-140];p.l=-8}else{p.hf=[50,-74];p.hb=[36,-72];p.l=14}}else{p.d=16;p.ff=[30,0];p.fb=[-28,0];if(t<10){p.hf=[-18,-40];p.l=-2}else{p.hf=[50,-34];p.l=12}p.hb=[p.hf[0]-12,p.hf[1]-3]}},
  pose(A,p){const t=A.t;if(A.k==='s'){if(t<11){p.l=-12;p.hf=[16,-60]}else{p.l=14;p.hf=[24,-52];p.hb=[-26,-60];p.ff=[24,0]}}else{p.hf=[12,-168];p.hb=[-24,-62];p.l=-3}},
  draw:(f,P)=>taka(f,P),over:f=>{if(f.hawk>0){const a=G.frame*.05;hawk(f.x+Math.cos(a)*90,f.y-205+Math.sin(a*2)*12,.8,Math.cos(a+1.57)>0?1:-1)}}},
 {id:'yaju',name:'野獣',bgm:{src:'bgm/yaju.mp3',gain:4.8,credit:'野獣のBGM: INMU KING'},col:'#c4702e',dark:'#4a240c',speed:4.05,tall:166,bust:[4,-116,1.7],cut:290,hat:[3,-129,1],
  p:{dur:20,on:5,off:8,reach:60,dmg:5.5,stun:14,kb:4,w:'ドスッ'},
  k:{dur:30,on:10,off:13,reach:64,dmg:7.5,stun:20,kb:6.5,w:'ドゴッ'},
  s:{name:'強烈なパンチ',note:'出は遅いが重い一撃',air:1,dur:36,cd:80,far:70,max:130,run(f,o,A){const t=A.t;if(t>=9&&t<=14)f.vx=f.face*(f.y<0&&(aim(o)-f.x)*f.face<58?1:8);else if(t>14&&f.y<0)f.vx*=.92;if(!A.hit&&t>=13&&t<=(f.y<0?33:17)&&near(f,o,72)&&!overHead(o,f.y-86,11)){A.hit=1;hurt(f,o,{dmg:10.5,stun:26,kb:10,w:'ドゴォン'},mid(f,o),o.y-84)}}},
  x:{name:'渾身のパンチ',note:'相手を巻きこんで突き進む。出る前なら左右で向きを変えられる',dur:78,dodge:'u',ok:()=>true,run(f,o,A){const t=A.t;if(t<14){const h=f.held;if(f.ai.cpu)f.face=o.x>=f.x?1:-1;else if(!!h.l!==!!h.r)f.face=h.r?1:-1;return}if(t>58||A.no)return;f.vx=t<56?f.face*14.5:0;if(t%3===0)spray(f.x-f.face*20,f.y-rnd(10,110),2,['#fff','#ffb04a'],4);
   if(!A.hit){if(t<56&&near(f,o,82)){if(hurt(f,o,{dmg:5,stun:24,kb:0,sup:1,w:'ドガッ'},mid(f,o),o.y-84)==='hit')A.hit=1;else A.no=1}return}
   if(t<56){o.x=f.x+f.face*50;o.y=Math.min(o.y,-4);o.vy=0;if(!inSup(o))o.stun=Math.max(o.stun,10);if(t%8===0)hurt(f,o,{dmg:3,stun:20,kb:0,sup:1,w:'ドドッ'},o.x,o.y-84)}
   else if(!A.end){A.end=1;f.vx=0;hurt(f,o,{dmg:14,stun:34,kb:17,up:12,sup:1,w:'ドッカァン'},o.x,o.y-84)}}},
  pose(A,p){const t=A.t;if(A.k==='s'){if(t<12){p.hf=[-26,-92];p.l=-14;p.d=6}else if(t<31){p.hf=[66,-90];p.l=18;p.ff=[30,0];p.fb=[-30,0]}}
   else if(t<14){p.hf=[-30,-88];p.l=-16;p.d=12;p.ff=[26,0];p.fb=[-24,0]}else if(t<64){p.hf=[64,-90];p.hb=[-26,-74];p.l=20;p.d=6;p.ff=[34,-4];p.fb=[-36,-10]}},
  draw:(f,P)=>yaju(f,P)},
 {id:'naru',name:'ナルマイ',bgm:{src:'bgm/naru.mp3',gain:1.012,credit:'ナルマイのBGM: R.I.P.'},col:'#8a3fb0',dark:'#2c0f3f',speed:3.7,tall:172,bust:[4,-121,1.6],cut:300,hat:[3,-139,1],
  p:{dur:18,on:4,off:8,reach:70,dmg:7,stun:17,kb:4.5,w:'パァンッ'},
  k:{dur:28,on:8,off:13,reach:78,dmg:9.5,stun:22,kb:7,w:'ドガッ'},
  s:{name:'背後の狙撃手',note:'後ろからスナイパーが撃つ',dur:34,cd:85,far:80,run(f,o,A){if(A.t===16){G.shots.push({k:'snp',o:f,x:f.x-f.face*300,y:f.y-86,vx:f.face*27,vy:0,r:0});airDive(f);sfx.shot();sfx.snipe()}}},
  x:{name:'殺し屋化',note:'闇の中で5秒間、大幅パワーアップ',dur:60,dodge:'n',ok:()=>true,run(f,o,A){if(A.t===34){f.pow=300;f.slow=f.blind=f.seal=0;sfx.roar();burst(f.x,f.y-90,20,['#ff2a3c','#8a3fb0','#1a0820'],8);word(f.x,f.y-165,'覚醒','#ff4a5c',40)}}},
  buff:{atk:1.5,spd:1.35,def:.6,col:'#ff2a3c'},dark2:true,
  pose(A,p){const t=A.t;if(A.k==='s'){p.hf=t<16?[26,-150]:[56,-104];p.hb=[-22,-70];p.l=t<16?-4:5}else if(t<34){p.hf=[14,-116];p.hb=[-2,-112];p.l=4;p.d=10}else{p.hf=[34,-60];p.hb=[-34,-60];p.l=-6}},
  draw:(f,P)=>naru(f,P),over:f=>{const A=f.act;if(A&&A.k==='s'&&A.t<18){c.strokeStyle='#ff2a3c';c.lineWidth=2;c.globalAlpha=.4+.4*(A.t%4>1);c.beginPath();c.moveTo(f.x-f.face*420,f.y-86);c.lineTo(f.x+f.face*700,f.y-86);c.stroke();c.globalAlpha=1}}},
 {id:'yatsu',name:'八つ橋',bgm:{src:'bgm/yatsu.mp3',gain:3.35,credit:'八つ橋のBGM: グッバイ宣言（Chinozo／オーケストラロックアレンジ）'},col:'#c98a4a',dark:'#5a2f14',speed:3.85,tall:116,sc:.7,bust:[2,-80,1.75],cut:215,hat:[3,-140,1.16],
  p:{dur:17,on:4,off:7,reach:52,dmg:4.3,stun:14,kb:3.4,w:'ニャッ'},
  k:{dur:26,on:8,off:12,reach:54,dmg:6.4,stun:19,kb:5.5,w:'ゲシッ'},
  s:{name:'猫パンチ',note:'飛びこんで3連打',dur:33,cd:74,far:70,max:150,run(f,o,A){const t=A.t;if(t===2)sfx.meow();if(t>=4&&t<=9)f.vx=f.face*9;
   const n=t>=8&&t<=10?1:t>=14&&t<=16?2:t>=20&&t<=22?3:0;if(n&&(A.n||0)<n&&near(f,o,60)&&!overHead(o,f.y-60,11)){A.n=n;hurt(f,o,{dmg:n===3?4.4:2.5,stun:n===3?22:16,kb:n===3?8:1,w:n===3?'バシーン':'ペシッ'},mid(f,o),o.y-72)}}},
  x:{name:'スタンド召喚',note:'5秒間、本体は無敵。スタンドで打ち放題',dur:44,dodge:'n',ok:()=>true,run(f,o,A){if(A.t!==22)return;f.stand=STAND;f.slow=f.blind=f.seal=0;sfx.meow();sfx.flash();burst(standX(f),-90,20,['#8ff0e6','#fff','#3fb8c8'],8);word(f.x,f.y-140,'出でよ！','#8ff0e6',34)}},
  atk(A,p){const t=A.t;if(A.k==='k'){if(t<8){p.ff=[16,-30];p.l=-4}else if(t<18){p.ff=[62,-46];p.l=-14}}},
  pose(A,p){const t=A.t;if(A.k==='s'){const n=t<4?0:Math.floor((t-4)/6)%2;p.l=t<4?-8:14;p.ff=[28,0];p.fb=[-28,0];p.hf=t<4?[-6,-96]:n?[16,-110]:[62,-88];p.hb=t<4?[-14,-90]:n?[56,-84]:[6,-104]}else{p.hf=[30,-150];p.hb=[-30,-148];p.l=-4}},
  draw:(f,P)=>neko(f,P),over:f=>{if(f.stand>0&&!f.down)spirit(f)}},
 {id:'ojou',name:'お嬢',bgm:{src:'bgm/ojou.mp3',gain:1.365,credit:'お嬢のBGM: タイフーンパレード_Losstime Life カラオケ（龍崎一）'},col:'#8a4fb8',dark:'#371650',speed:3,tall:168,bust:[3,-120,1.55],cut:292,hat:[3,-133,1.06],
  p:{dur:23,on:7,off:11,reach:86,dmg:7,stun:17,kb:5,w:'ビシッ'},
  k:{dur:29,on:10,off:14,reach:82,dmg:8.4,stun:21,kb:6.5,w:'バシィッ'},
  s:{name:'しびれ杖',note:'当たると一瞬しびれて動けない',dur:34,cd:125,far:60,max:100,run(f,o,A){const t=A.t;if(!A.hit&&t>=13&&t<=17&&near(f,o,86)&&o.y>-70){A.hit=1;if(hurt(f,o,{dmg:4,stun:54,kb:1,w:'ビリッ'},mid(f,o),o.y-80)==='hit'&&o.hp>0){sfx.zap();word(o.x,o.y-140,'麻痺！','#e0a8ff',34)}}}},
  x:{name:'紫電の波動',note:'大きな波動。ジャンプで越えられる',dur:80,dodge:'u',ok:()=>true,run(f,o,A){const t=A.t;if(t<30&&t%3===0)G.fx.push({x:f.x+rnd(-46,46),y:f.y-rnd(120,215),vx:rnd(-.5,.5),vy:-.6,r:rnd(2,5),col:'#c07aff',t:0,life:26,g:0});
   if(t>=34&&t<=46&&(t-34)%4===0){const last=t===46;shoot(f,last?'wvb':'wav',56,-66-f.y,11,0);if(t===34){sfx.wave();if(!calm)G.shake=Math.max(G.shake,7)}}}},
  atk(A,p){const t=A.t;if(A.k==='p'){if(t<8){p.hf=[-4,-86];p.hb=[-10,-78];p.l=-8}else if(t<18){p.hf=[48,-88];p.hb=[-20,-70];p.l=12}}else{p.ff=[24,0];p.fb=[-24,0];if(t<11){p.hf=[-16,-60];p.l=-6}else if(t<22){p.hf=[46,-52];p.l=12}else p.hf=[34,-66]}},
  pose(A,p){const t=A.t;p.ff=[24,0];p.fb=[-24,0];if(A.k==='s'){if(t<12){p.hf=[2,-146];p.l=-9}else{p.hf=[46,-84];p.l=13}}else if(t<31){p.hf=[12,-166];p.hb=[-24,-74];p.l=-6}else{p.hf=[50,-92];p.hb=[-28,-70];p.l=14}},
  draw:(f,P)=>ojou(f,P)}
];
CH.push({...CH[1],id:'sei',name:'セイ卵',speed:3.5,hat:[4,-112,.86],col:'#339ccf',dark:'#274172',
 bgm:{src:'bgm/sei.mp3',gain:.83,credit:'セイ卵のBGM：風の憧憬（UK Hardcore Remix）'},
 up:13,tall:159,th:146,bust:[5,-98,1.12],cut:237,over:undefined,draw(f,P){P=raise(f,P);c.save();c.scale(.78,1.06);egg(f,P);c.restore()},
 s:{name:'雪華手裏剣',note:'回転する雪の結晶を飛ばす',dur:27,cd:65,far:80,run(f,o,A){if(A.t===11){shoot(f,'snow',36,-78,9,0);sfx.shot()}}},
 x:{name:'氷結の刻',note:'相手を1.2秒凍らせる',dur:43,dodge:'g',ok:()=>true,run(f,o,A){if(A.t===20&&hurt(f,o,{dmg:10,stun:0,kb:0,sup:1,w:'氷結！'},o.x,o.y-86)==='hit'&&o.hp>0&&!inSup(o)){o.ice=72;o.vx=o.vy=0;sfx.flash();burst(o.x,o.y-85,27,['#a5faff','#fff','#74cafa'],7)}}}
});
/* ---------- 2.0 の新キャラ ----------
   rivals(f)：f の相手（ふつうの対戦は1人、イベントは画面の敵ぜんぶ）。foe(a,b)：敵どうしか。
   capHit：1回の技で相手1人に入るダメージの合計に上限をつける（A は技の記録） */
const rivals=f=>G.mode==='ev'?E.hostile(f):G.mode==='t2'?t2Foes(f):[G.f[0]===f?G.f[1]:G.f[0]],foe=(a,b)=>G.mode==='ev'||G.mode==='t2'?E.side(a)!==E.side(b):a!==b;
const nearTo=(l,x)=>l.reduce((m,o)=>!m||Math.abs(o.x-x)<Math.abs(m.x-x)?o:m,null);
function capHit(A,f,o,max,H,x=o.x,y=o.y-80){const M=A.sum||(A.sum=new Map()),v=M.get(o)||0;if(v>=max-.01)return'none';const d=Math.min(H.dmg,max-v),r=hurt(f,o,{...H,dmg:d},x,y);if(r==='hit'||r==='guard')M.set(o,v+d);return r}
const sweep=(f,A,key,x0,x1,H,max,top=80)=>{const S=A[key]||(A[key]=new Set());for(const o of rivals(f))if(!S.has(o)&&aim(o)>Math.min(x0,x1)&&aim(o)<Math.max(x0,x1)&&o.y>-top){S.add(o);capHit(A,f,o,max,H)}};
const headPics={};function headPic(id){const p=new Image();p.src='art/body/'+id+'.webp';return headPics[id]=p}
const sayGlow=(x,y,r,col,a)=>{c.save();c.globalAlpha=a;const g=c.createRadialGradient(x,y,2,x,y,r);g.addColorStop(0,col);g.addColorStop(1,col+'00');c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);c.restore()};
function timeField(f,n){f.timeWarp=Math.max(f.timeWarp||0,n);burst(f.x,f.y-72,16,['#ffdf71','#62efff','#fff'],5);sfx.flash()}
function readAttack(d,a){d.act=null;d.vx=-4*d.face;burst(d.x,d.y-88,13,['#63f4ff','#fff'],6);sfx.warp();word(d.x,d.y-140,'見切った！','#ffec7f',23);if(!inSup(a)&&!a.down&&!(a.stand>0)&&!a.hard){a.stun=Math.max(a.stun,32);a.dash=0;a.act=null;a.vx=0}}
function clockFace(x,y,r,a){
 c.save();c.translate(x,y);c.scale(r/50,r/50);
 c.fillStyle='#36ceff24';c.strokeStyle='#ffe08a';c.lineWidth=2;c.beginPath();c.arc(0,0,49,0,7);c.fill();c.stroke();
 for(let i=0;i<12;i++){c.fillStyle=i%3?'#a1efff':'#fff0a1';c.fillRect(-1.5,-46,3,i%3?5:9);c.rotate(Math.PI/6)}
 c.rotate(a);c.fillStyle='#ffe08a';c.fillRect(-1.5,-36,3,39);c.rotate(2.1);c.fillRect(-2,-25,4,28);c.restore()}
const lunge=(A,p)=>{const t=A.t;if(t<10){p.hf=[-14,-88];p.l=-7}else if(t<24){p.hf=[60,-84];p.hb=[-26,-70];p.l=15;p.ff=[30,0];p.fb=[-28,0]}else p.hf=[38,-80]};
const cast2={
 mac:{name:'マクド',col:'#b27518',sp:2.95,p:[6,62],k:[9,76],hatY:-3,
  s:{name:'二階直し',note:'木箱を組み上げて攻撃。相手の弾を1発防ぐ',dur:34,cd:108,far:0,max:105,run(f,o,A){if(A.t===12){const x=clamp(f.x+f.face*58,30,W-30);G.shots.push({k:'wood',o:f,x,y:-2,vx:0,vy:0,r:0});sfx.brk();for(const q of rivals(f))if(Math.abs(aim(q)-x)<54&&q.y>-70)hurt(f,q,{dmg:10,stun:20,kb:7,w:'ガコンッ'},x,q.y-60)}}},
  x:{name:'帰還ルート',note:'突進して切りつけ、出発点へ戻りながらもう一度攻撃',dur:78,dodge:'g',ok:()=>true,run(f,o,A){const t=A.t;if(t===1){A.x0=f.x;A.d=f.face}
   if(t>=16&&t<=34){const x=f.x;f.x=clamp(f.x+A.d*15,42,W-42);f.vx=0;sweep(f,A,'go',x-A.d*20,f.x+A.d*46,{dmg:10,stun:30,kb:2,sup:1,w:'ズバッ'},10);if(t%3===0)burst(f.x-A.d*20,f.y-20,3,['#ffe08a','#ffb52c'],4)}
   if(t===16||t===48)sfx.dash();if(t===44)f.face=-A.d;
   if(t>=48&&t<=68){const x=f.x,g=A.x0-f.x;f.x=clamp(f.x+Math.sign(g)*Math.min(15,Math.abs(g)),42,W-42);sweep(f,A,'back',x+A.d*20,f.x-A.d*46,{dmg:11,stun:28,kb:7,up:8,sup:1,w:'ただいまッ'},21)}}},
  over(f){const A=f.act;if(!A||A.k!=='x'||A.x0===undefined)return;const x=A.x0;c.save();c.strokeStyle='#ffd45a';c.lineWidth=4;c.setLineDash([12,9]);c.lineDashOffset=-A.t*3;c.beginPath();c.moveTo(x,-6);c.lineTo(f.x,-6);c.stroke();c.setLineDash([]);path('#ffd45a',3,()=>{c.moveTo(x,-34);c.lineTo(x+13,-20);c.lineTo(x+9,-20);c.lineTo(x+9,-7);c.lineTo(x-9,-7);c.lineTo(x-9,-20);c.lineTo(x-13,-20);c.closePath()});c.restore()}},
 yokan:{name:'ヨーカン',col:'#bd5535',sp:3.3,p:[6.4,65],k:[9,75],tall:144,sc:.92,hatY:0,
  s:{name:'滑走爆弾',note:'地面をすべって止まり、点滅のあと爆発する箱',dur:31,cd:104,far:80,run(f,o,A){if(A.t===14){shoot(f,'crate',32,-40,7,-2);sfx.shot()}}},
  x:{name:'影分身',note:'7秒間、相手をはさんで分身が出て、いっしょに戦う。本体がどちら側になるかは半々。分身に攻撃は当たらない',dur:46,dodge:'n',ok:()=>true,run(f,o,A){if(A.t===22){const q=nearTo(rivals(f),f.x)||o,s=Math.sign(q.x-f.x)||f.face,X=clamp(q.x+s*72,42,W-42),sw=Math.random()<.5,x0=f.x;if(sw){f.x=X;f.face=-s;f.vx=0}f.cl={x:sw?x0:X,y:0,vx:0,face:sw?s:-s,hp:18,t:420,cd:20,k:'',a:0,walk:0,held:{}};f.fake=300;sfx.warp();for(const x of[f.x,f.cl.x])burst(x,-70,20,['#fff','#ffc08a','#5a4a50'],6)}}}},
 one:{name:'おねかみ',col:'#713f99',sp:3.35,p:[5,61],k:[8,74],hatY:0,
  s:{name:'切り抜き',note:'前を斬る。1秒以内にもう一度押すと、元の位置へ戻る',dur:30,cd:102,far:60,max:125,run(f,o,A){if(A.t===1)f.mk={x:f.x,t:66};if(A.t>5&&A.t<13)f.vx=f.face*7.5;if(!A.hit&&A.t>=10&&A.t<=14)for(const q of rivals(f))if(near(f,q,80)){A.hit=1;hurt(f,q,{dmg:9,stun:20,kb:5,w:'チョキンッ'},mid(f,q),q.y-80)}}},
  x:{name:'未公開カット',note:'直前のパンチかキックの動きを、2回くり返す',dur:104,dodge:'g',ok:()=>true,run(f,o,A){const t=A.t;if(t===1){A.last=f.last||'p';A.sum=new Map()}if([26,62].includes(t))sfx.cur();const u=t<62?t-26:t-62;if(t>=26&&u<10)f.vx=f.face*Math.min(9,Math.max(0,Math.abs(aim(nearTo(rivals(f),f.x)||o)-f.x)-52)/6);
   if(t>=26&&u===13){sfx.swing();for(const q of rivals(f))if(near(f,q,100))capHit(A,f,q,18,{dmg:9,stun:t<62?38:26,kb:t<62?1.5:10,up:t<62?0:7,sup:1,w:t<62?'テイク1':'テイク2'},mid(f,q),q.y-80)}}},
  over(f){if(f.mk&&f.mk.t<64){const x=f.mk.x,k=f.mk.t/64;c.save();c.strokeStyle='#fff';c.lineWidth=5;const a=34*k+8,b=60*k+10;for(const[sx,sy]of[[-1,-1],[1,-1],[1,1],[-1,1]]){c.beginPath();c.moveTo(x+sx*a,-66+sy*(b-16));c.lineTo(x+sx*a,-66+sy*b);c.lineTo(x+sx*(a-16),-66+sy*b);c.stroke()}c.restore()}
   const A=f.act;if(A&&A.k==='x'&&A.t>14){const x=G.cam,w=G.VW,k=Math.min(1,(A.t-14)/8,(104-A.t)/8);c.fillStyle='#000';c.fillRect(x-20,-G.VH-60,w+40,60+34*k+(G.VH-(G.gy||G.VH))*0);c.fillStyle='#0b0713e0';c.fillRect(x-20,18,w+40,30*k);for(let i=0;i<w/34+2;i++){box(x-34+(i*34-A.t*3%34),24,18,12,'#fff',0)}txt('TAKE '+(A.t<62?1:2),x+w/2,-150,22,'#fff36b','center',5)}}},
 peak:{name:'スネーキーピーク',col:'#218783',sp:3.05,p:[6,65],k:[9,79],hatY:-6,
  s:{name:'誘導チョーク',note:'速いチョーク。当たった所の白い印が、3秒間爆撃を呼びよせる',dur:28,cd:96,far:80,run(f,o,A){if(A.t===10){shoot(f,'chalk',40,-84,13,.55);sfx.shot()}}},
  x:{name:'爆撃機',note:'影で予告した3か所に、空から爆弾を落とす',dur:100,dodge:'g',ok:()=>true,run(f,o,A){if(A.t!==8)return;sfx.storm();const q=nearTo(rivals(f),f.x)||o,m=f.tm&&f.tm.t>0?f.tm.x:aim(q),d=Math.sign(m-f.x)||f.face,n=f.boss?4:3,X=[m,m+d*120,m-d*120,m+d*30];const M=new Map();for(let i=0;i<n;i++)G.shots.push({k:'bmb',o:f,x:clamp(X[i],40,W-40),y:-2,vx:0,vy:0,r:-38-i*17,M,mx:f.boss?24:20})}},
  over(f){if(f.tm&&f.tm.t>0){const k=f.tm.t/180;c.save();c.globalAlpha=.5+.5*Math.sin(G.frame*.3);path('',4,()=>c.ellipse(f.tm.x,-2,30*k+8,8*k+3,0,0,7));c.strokeStyle='#fff';c.stroke();c.restore();txt('×',f.tm.x,-8,26,'#fff','center',4)}
   const A=f.act;if(A&&A.k==='x'&&A.t>12){const x=G.cam+(f.face>0?A.t-12:100-A.t)/88*(G.VW+300)-150,y=-Math.min(300,G.VH-70);c.save();c.translate(x,y);c.scale(f.face,1);path('#54707a',3,()=>{c.moveTo(-70,0);c.quadraticCurveTo(0,-26,74,-2);c.quadraticCurveTo(0,18,-70,6);c.closePath()});path('#3b515a',3,()=>{c.moveTo(-18,2);c.lineTo(-46,30);c.lineTo(-22,30);c.lineTo(22,4);c.closePath()});path('#54707a',3,()=>{c.moveTo(-66,2);c.lineTo(-84,-24);c.lineTo(-62,-22);c.lineTo(-46,-2);c.closePath()});path('#9fe8ff',2,()=>c.ellipse(44,-8,14,7,0,0,7));c.restore();path('#00000038',0,()=>c.ellipse(x,-1,70,7,0,0,7))}}},
 hanabi:{name:'花火',col:'#c83a57',sp:3.25,p:[5,61],k:[8,74],hatY:0,
  s:{name:'乱れ咲き',note:'小さな花火を3発飛ばす',dur:34,cd:114,far:75,run(f,o,A){const i=[11,16,21].indexOf(A.t);if(i>=0){shoot(f,'hb',34,-88,[8.4,7,9.2][i],[-1.6,-.2,-2.8][i]);const s=G.shots.at(-1);s.g=.07;s.c=i;s.d=3.6;sfx.shot()}}},
  x:{name:'花火飛行',note:'約4秒、空を飛んで花火を降らせる。上で上昇、ガードで下降',dur:36,dodge:'u',ok:()=>true,run(f,o,A){if(A.t===18){f.air=240;f.airA={};f.vy=-6;sfx.flash();burst(f.x,f.y-10,18,['#ffcf4a','#ff6a7a','#c88aff'],7)}}},
  over(f){if(f.air>0)for(const x of[-9,11])path(G.frame%4<2?'#ffd24a':'#ff7a3a',2,()=>{c.moveTo(f.x+x-7,f.y-2);c.quadraticCurveTo(f.x+x,f.y+30+Math.random()*18,f.x+x+7,f.y-2);c.closePath()});if(f.air>0&&f.air<60&&G.frame%16<8)txt('もうすぐ着地',f.x,f.y-172,15,'#ffd24a','center',5)}},
 mingo:{name:'ミンゴ',col:'#cb596a',sp:3.15,p:[5.8,65],k:[8.6,75],hatY:-7,
  s:{name:'誘導灯',note:'赤い光を飛ばす。当たると少し足が遅くなる',dur:30,cd:96,far:75,run(f,o,A){if(A.t===13){shoot(f,'beacon',36,-78,8.6,0);sfx.shot()}}},
  x:{name:'緊急停止',note:'大きな停止標識で、近くの相手を止めて足を遅くする',dur:58,dodge:'g',ok:o=>true,run(f,o,A){if(A.t!==24)return;sfx.brk();sfx.flash();if(!calm)G.shake=Math.max(G.shake,8);for(const q of rivals(f))if(Math.abs(q.x-f.x)<330&&capHit(A,f,q,17,{dmg:17,stun:44,kb:1,sup:1,w:'停止！'})==='hit')q.slow=200}},
  over(f){const A=f.act;if(A&&A.k==='x'&&A.t>8){const k=Math.min(1,(A.t-8)/14),x=f.x+f.face*74,y=f.y-70-(1-k)*200;c.save();c.translate(x,y);c.scale(k,k);box(-4,20,8,52,'#ddd',3);path('#e23a2c',4,()=>{c.moveTo(-44,-34);c.lineTo(44,-34);c.lineTo(0,34);c.closePath()});txt('止まれ',0,-8,20,'#fff','center',0);c.restore();if(A.t>=24&&A.t<44){c.strokeStyle='#ff5a4a';c.lineWidth=6;c.globalAlpha=(44-A.t)/20;c.beginPath();c.ellipse(f.x,-4,(A.t-24)*17,(A.t-24)*2.4,0,0,7);c.stroke();c.globalAlpha=1}}}},
 rodo:{name:'ロードー',col:'#80864a',sp:3,p:[5.5,62],k:[8.4,76],hatY:0,
  s:{name:'返事待ち',note:'木札を置く。少しあとに飛び出して攻撃',dur:31,cd:138,far:50,max:190,run(f,o,A){if(A.t===14){shoot(f,'post',80,-30,0,0);sfx.cur()}}},
  x:{name:'四人ぶんの灯',note:'左右から順番に灯りが飛んできて、はさみうちにする',dur:62,dodge:'g',ok:()=>true,run(f,o,A){const i=[14,24,34,44].indexOf(A.t);if(i>=0){const q=nearTo(rivals(f),f.x)||o,d=i%2?-1:1;G.shots.push({k:'light',o:f,x:clamp(q.x-d*190,-20,W+20),y:-70,vx:d*8.5,vy:0,r:0});sfx.cur()}}}},
 nekosuki:{name:'ネコスキ',col:'#208892',sp:3.45,p:[5,59],k:[8,71],hatY:-2,
  s:{name:'家の裏の道',note:'相手をすり抜けて、うしろから攻撃する',dur:31,cd:108,far:50,max:170,run(f,o,A){if(A.t!==12)return;A.fx=f.x;burst(f.x,f.y-55,10,['#adffff','#fff'],5);sfx.warp();f.x=clamp(f.x+f.face*122,42,W-42);const q=nearTo(rivals(f),f.x)||o;f.face=Math.sign(q.x-f.x)||1;if(near(f,q,84))hurt(f,q,{dmg:8,stun:18,kb:4,w:'サッ'},q.x,q.y-60)}},
  x:{name:'洞窟からの眺め',note:'相手の背後に回りこんで、けり飛ばす',dur:56,dodge:'n',ok:()=>true,run(f,o,A){if(A.t!==22)return;const q=nearTo(rivals(f),f.x)||o;sfx.flash();burst(f.x,-70,18,['#77faff','#fff'],6);f.x=clamp(q.x+(Math.sign(q.x-f.x)||1)*56,42,W-42);f.face=Math.sign(q.x-f.x)||1;if(f.y<0){f.y=Math.min(0,q.y);f.vy=0}if(q.y>-80)capHit(A,f,q,19,{sup:1,dmg:19,stun:27,kb:10,up:9,w:'ドカッ'},q.x,q.y-62)}},
  over(f){const A=f.act;if(A&&A.k==='s'&&A.fx!==undefined&&A.t<26){c.save();c.globalAlpha=(26-A.t)/14;c.strokeStyle='#5fd0ff';c.lineWidth=4;c.setLineDash([10,7]);c.beginPath();c.moveTo(A.fx,-8);c.lineTo(f.x,-8);c.moveTo(A.fx,-90);c.lineTo(f.x,-90);c.stroke();c.restore()}if(A&&A.k==='x'&&A.t>8&&A.t<30){const r=Math.min(1,(A.t-8)/8)*92;c.save();c.globalAlpha=.75;path('#0d2a33',5,()=>c.ellipse(f.x,-76,r,r*.95,0,0,7));path('#7fe6ff',0,()=>c.ellipse(f.x+10,-86,r*.55,r*.5,0,0,7));c.restore()}}},
 gojo:{name:'ゴジョー',col:'#1952bc',sp:3.45,p:[6.8,66],k:[9,78],hatY:0,
  s:{name:'洞察',note:'構えの間、通常攻撃や技を一度かわして、相手にすきを作る',dur:40,cd:156,far:0,max:135,run(f,o,A){if(A.t===3){sfx.cur();word(f.x,f.y-154,'洞察','#9bfaff',21)}}},
  x:{name:'時の支配',note:'3秒間、相手の動き・攻撃・弾の速さを半分にする',dur:40,dodge:'n',ok:()=>true,run(f,o,A){if(A.t===18){const l=rivals(f);for(const q of l)timeField(q,180);if(l[0])word(l[0].x,l[0].y-155,'時の支配','#adfaff',26)}}},
  pose(A,p){if(A.k==='s'){p.hf=[39,-105];p.hb=[-23,-80];p.l=-4}else{p.hf=[39,-126];p.hb=[-30,-95];p.l=4}}},
 pq:{name:'ピーキュー',col:'#e2571a',sp:3.05,p:[5.6,64],k:[8.4,76],tall:160,hatY:-14,
  s:{name:'火炎放射',note:'前に炎をはきつづける',dur:56,cd:136,far:0,max:150,run(f,o,A){const t=A.t;f.vx*=.7;if(t===10)sfx.roar();if(t>=16&&t<=43&&(t-16)%9===0)for(const q of rivals(f)){const d=(aim(q)-f.x)*f.face;if(d>10&&d<165&&Math.abs(q.y-f.y)<(f.y<0?95:75))capHit(A,f,q,10,{dmg:2.5,stun:10,kb:2.2,w:'ボウッ'},aim(q)-f.face*14,q.y-70)}}},
  x:{name:'灼熱降下',note:'空へ飛び上がり、影で示した場所へ急降下する',dur:104,dodge:'u',ok:()=>true,run(f,o,A){const t=A.t;if(t===14){sfx.dash();f.vy=0}if(t>=14&&t<34)f.y-=22;if(t===36){A.x=clamp(aim(nearTo(rivals(f),f.x)||o),50,W-50);f.x=A.x}if(t>=36&&t<70){f.y=-460;f.vy=0}if(t>=70&&t<82){f.y=Math.min(0,-460+(t-69)*40);f.vy=0}if(t===81){f.y=0;sfx.quake();sfx.splat();if(!calm)G.shake=12;burst(f.x,-10,24,['#ff7a2a','#ffd24a','#ff3a1a'],9);for(const q of rivals(f))if(Math.abs(aim(q)-f.x)<88&&q.y>-60)capHit(A,f,q,16,{dmg:16,stun:30,kb:10,up:10,sup:1,w:'ズドォン'});for(const d of[-70,70])G.shots.push({k:'ember',o:f,x:f.x+d,y:-2,vx:0,vy:0,r:0})}}},
  inv:A=>!!A&&A.k==='x'&&A.t>=20&&A.t<80,
  pose(A,p){if(A.k==='s'){p.l=A.t<14?-10:9;p.hf=[36,-74];p.hb=[-28,-88]}else{p.hf=[20,-128];p.hb=[-24,-124];if(A.t>=70){p.ff=[16,-14];p.fb=[-10,-20];p.l=10}}},
  over(f){const A=f.act;if(!A)return;if(A.k==='s'&&A.t>=14&&A.t<48){const k=Math.min(1,(A.t-14)/8,(48-A.t)/6);for(let i=0;i<14;i++){const q=(i/14+G.frame*.06)%1,x=f.x+f.face*(34+q*138*k),y=f.y-78+Math.sin(i*2.1+G.frame*.4)*q*26;path(['#ffe26a','#ff9a2a','#f2481a'][i%3],0,()=>c.arc(x,y,7+q*17,0,7))}}
   if(A.k==='x'&&A.x!==undefined&&A.t>=36&&A.t<82){const k=(A.t-36)/45;c.save();c.globalAlpha=.35+.4*k;path('#1c0a08',0,()=>c.ellipse(A.x,-1,30+58*k,6+6*k,0,0,7));c.strokeStyle='#ff5a2a';c.lineWidth=4;c.beginPath();c.ellipse(A.x,-1,88,12,0,0,7);c.stroke();c.restore()}}},
 eiha:{name:'エイハ',col:'#1f9d74',sp:3.5,p:[5.8,66],k:[8.8,77],hatY:-2,
  s:{name:'デバッグ',note:'まわりの相手の弾を消して、小さな波で攻撃する',dur:32,cd:104,far:0,max:110,run(f,o,A){if(A.t!==12)return;sfx.zap();for(const s of G.shots)if(foe(s.o,f)&&!SHOT[s.k].env&&!SHOT[s.k].sup&&Math.abs(s.x-f.x)<190){s.dead=1;burst(s.x,s.y,8,['#5dffb4','#fff'],5);word(s.x,s.y-16,'消去','#8fffd0',17)}for(const q of rivals(f))if(Math.abs(aim(q)-f.x)<118&&Math.abs(q.y-f.y)<(f.y<0?115:90))hurt(f,q,{dmg:8,stun:18,kb:7,w:'デバッグ'},q.x,q.y-80)}},
  x:{name:'システムエラー',note:'相手を2秒間フリーズさせる',dur:46,dodge:'g',ok:()=>true,run(f,o,A){if(A.t!==22)return;sfx.zap();sfx.flash();for(const q of rivals(f))if(capHit(A,f,q,8,{dmg:8,stun:0,kb:0,sup:1,w:'ERROR'})==='hit'&&q.hp>0&&!inSup(q)){q.ice=q.boss?80:120;q.err=1;q.vx=q.vy=0}}},
  over(f){const A=f.act;if(!A)return;if(A.k==='s'&&A.t>=12&&A.t<26){c.save();c.strokeStyle='#5dffb4';c.lineWidth=5;c.globalAlpha=(26-A.t)/14;c.strokeRect(f.x-(A.t-10)*9,f.y-80-(A.t-10)*6,(A.t-10)*18,(A.t-10)*12);c.restore()}
   if(A.k==='x'&&A.t>12&&!calm){for(let i=0;i<9;i++){c.fillStyle=['#5dffb466','#ff3a6a44','#ffffff44'][i%3];c.fillRect(G.cam+Math.random()*G.VW*.8,-G.VH+Math.random()*G.VH,60+Math.random()*160,3+Math.random()*7)}}}},
 tochigi:{name:'栃木',col:'#2b7fd6',sp:3.05,p:[6,62],k:[8,75],vec:'tochigi',
  s:{name:'気温調節',note:'冷房（足を遅くする）と暖房（やけど）を、交互に使う',dur:36,cd:112,far:0,max:150,run(f,o,A){if(A.t===1){A.hot=!!f.hot;f.hot=!f.hot}if(A.t!==14)return;A.hot?sfx.roar():sfx.storm();word(f.x,f.y-152,A.hot?'暖房50℃':'冷房−30℃',A.hot?'#ffb08a':'#a8e8ff',21);for(const q of rivals(f)){const d=(aim(q)-f.x)*f.face;if(d>0&&d<158&&Math.abs(q.y-f.y)<(f.y<0?115:90)&&hurt(f,q,{dmg:A.hot?8:7,stun:18,kb:4,w:A.hot?'ジュワッ':'カチッ'},aim(q),q.y-80)==='hit'&&q.hp>0){if(A.hot)q.poison=Math.max(q.poison,66);else q.slow=120}}}},
  x:{name:'異常気象警報',note:'暴風で引きよせ、ひょうと雷を落とす',dur:112,dodge:'g',ok:()=>true,run(f,o,A){const t=A.t,X=A.X??=clamp(f.x+f.face*150,80,W-80);if(t===10)sfx.storm();if(t>10&&t<60)for(const q of rivals(f))if(!q.hard)q.x=clamp(q.x+clamp(X-q.x,-2.6,2.6),42,W-42);
   if([34,46,58].includes(t)){sfx.crk?.();for(const q of rivals(f))if(Math.abs(aim(q)-X)<150)capHit(A,f,q,9,{dmg:3,stun:16,kb:0,sup:1,w:'ゴツッ'},q.x,q.y-110)}
   if(t===84){sfx.thun();if(!calm)G.shake=11;for(const q of rivals(f))if(Math.abs(aim(q)-X)<125)capHit(A,f,q,24,{dmg:15,stun:32,kb:9,up:9,sup:1,w:'バリバリッ'})}}},
  over(f){const A=f.act;if(!A)return;if(A.k==='s'&&A.t>=10&&A.t<30){const k=(A.t-10)/20;c.save();c.globalAlpha=1-k;for(let i=0;i<12;i++){const q=(i/12+k)%1,x=f.x+f.face*(30+q*130),y=f.y-80+Math.sin(i*1.7)*q*34;if(A.hot)path(i%2?'#ff8a3a':'#ffd24a',0,()=>c.arc(x,y,6+q*9,0,7));else flake(x,y,7+q*4)}c.restore()}
   if(A.k==='x'&&A.X!==undefined){const X=A.X,t=A.t,k=Math.min(1,t/14,(112-t)/14),top=-Math.max(230,G.VH*.8);c.save();c.globalAlpha=.55*k;c.fillStyle='#101a3a';c.fillRect(G.cam-20,-G.VH-40,G.VW+40,G.VH*1.3);c.globalAlpha=k;for(let i=0;i<5;i++)path(i%2?'#4a5674':'#5d6a8c',3,()=>c.ellipse(X-120+i*60,top+24+i%2*12,62,30,0,0,7));if(t<62){c.strokeStyle='#cfe8ff';c.lineWidth=3;for(let i=0;i<9;i++){const y=-20-i*22,q=(G.frame*9+i*70)%420-210;c.beginPath();c.moveTo(X+q,y);c.lineTo(X+q-Math.sign(q)*50,y+4);c.stroke()}}
    if(t>28&&t<66)for(let i=0;i<10;i++){const q=((t*.05+i*.13)%1);path('#e4f6ff',2,()=>c.arc(X-130+i*28,top+40+q*(-top-44),7,0,7))}
    if(t>70&&t<84){c.strokeStyle='#ffe76a';c.lineWidth=4;c.beginPath();c.ellipse(X,-2,125,14,0,0,7);c.stroke()}if(t>=84&&t<96)for(const d of[-46,0,46]){c.strokeStyle='#fff';c.lineWidth=7;c.beginPath();c.moveTo(X+d,top+40);c.lineTo(X+d+16,top*.6);c.lineTo(X+d-12,top*.35);c.lineTo(X+d+4,0);c.stroke();c.strokeStyle='#ffe76a';c.lineWidth=3;c.stroke()}c.restore()}},
  pose(A,p){p.hf=A.k==='s'?(A.t<12?[10,-96]:[48,-92]):[26,-140];p.hb=[-22,-72];p.l=A.k==='s'?6:-3}},
 haruchi:{name:'ハルチ',col:'#33406e',sp:3.2,p:[7,88],k:[8,76],vec:'haruchi',
  s:{name:'一文字突き',note:'刀をまっすぐかまえて、一気に踏みこむ',dur:44,cd:110,far:70,max:210,run(f,o,A){const t=A.t;if(t>=12&&t<21)f.vx=f.face*13;if(t===12){sfx.dash();sfx.swing()}if(!A.hit&&t>=13&&t<=21)for(const q of rivals(f))if(near(f,q,84)){A.hit=1;hurt(f,q,{dmg:10,stun:24,kb:9,w:'ズンッ'},mid(f,q),q.y-84)}}},
  x:{name:'暴走蒸気機関車',note:'画面の外へ走り去り、機関車に乗って突っこんでくる。ガードでは防げないので、ジャンプでかわす',dur:196,dodge:'u',ok:()=>true,run(f,o,A){const t=A.t;if(t===1){A.d=f.face;A.x0=f.x}if(t>=10&&t<34){f.x-=A.d*22}if(t===40||t===56||t===72)sfx.bell();if(t===84){noise(.9,1500,.5);tone(620,560,.8,'sawtooth',.14)}
   if(t>=34){const a=A.d>0?-200:W+200;A.tx=a+A.d*Math.max(0,t-96)*24}if(t>=34&&t<168)f.x=clamp(A.tx??f.x,-300,W+300);
   if(t>=96&&t<166){if(t%7===0)noise(.07,420,.3);for(const q of rivals(f)){if(Math.abs(aim(q)-A.tx)<112&&q.y>-82)capHit(A,f,q,32,{dmg:32,stun:38,kb:13,up:12,sup:1,gk:1,ng:1,w:'ドゴォォン'},q.x,q.y-70)}if(!calm)G.shake=Math.max(G.shake,4)}
   if(t===168){f.x=clamp(A.x0,60,W-60);f.y=-150;f.vy=0;f.face=A.d}if(t>=168&&t<184)f.y=Math.min(0,-150+(t-167)*10);if(t===184){f.y=0;sfx.hit()}}},
  inv:A=>!!A&&A.k==='x'&&A.t>=16&&A.t<176,vis:f=>f.act&&f.act.k==='x'&&f.act.t>=34&&f.act.t<168?0:1,
  over(f){const A=f.act;if(!A||A.k!=='x'||A.t<34)return;const t=A.t,x0=G.cam-40,w=G.VW+80;c.save();const k=Math.min(1,(t-34)/12,(196-t)/12);c.globalAlpha=k;c.fillStyle='#6b4a34';for(let i=0;i<w/30;i++)c.fillRect(x0+i*30-(x0%30),-3,18,9);c.fillStyle='#aeb7c4';c.fillRect(x0,-5,w,3);c.fillRect(x0,3,w,3);
   if(t<100){const s=t%20<10;const X=G.cam+(A.d>0?70+G.sl:G.VW-70-G.sr);box(X-4,-120,8,120,'#222',3);path('#ffd23a',4,()=>{c.save();c.translate(X,-128);c.rotate(Math.PI/4);c.rect(-15,-15,30,30);c.restore()});for(const d of[-1,1])ball(X+d*17,-92,9,(d>0)===s?'#ff3a2a':'#5a1a14');txt('カン カン',X,-162,17,'#fff36b','center',5)}
   c.globalAlpha=1;if(A.tx!==undefined&&t>=96&&t<168)loco(A.tx,A.d,f);c.restore()},
  pose(A,p){if(A.k==='s'){if(A.t<12){p.hf=[-6,-84];p.hb=[-18,-76];p.l=-8}else{p.hf=[56,-86];p.hb=[-26,-72];p.l=17;p.ff=[32,0];p.fb=[-30,0]}}else if(A.t<34){p.l=14;p.ff=[Math.sin(A.t*.7)*24,0];p.fb=[-Math.sin(A.t*.7)*24,0]}else{p.hf=[24,-60];p.hb=[-10,-64]}}}
};
function loco(x,d,f){const T=G.frame;c.save();c.translate(x,0);c.scale(d,1);
 for(let i=0;i<7;i++){const q=(i/7+T*.03)%1;path('#e9edf2',2,()=>c.arc(58-q*210,-168-q*46,12+q*26,0,7))}
 box(-120,-122,92,96,'#2c3346',4);box(-126,-134,104,14,'#b3322a',4);box(-104,-112,46,40,'#9fd8f0',3);
 {const P=REST();c.save();c.beginPath();c.rect(-104,-112,46,40);c.clip();c.translate(-82,-6);c.scale(.72,.72);cast2.haruchi.head0(f,0,-106);c.restore()}
 path('#39435a',4,()=>c.roundRect(-34,-104,146,66,16));for(const q of[-6,34,74])box(q,-104,7,66,'#d9a83a',2);path('#2c3346',4,()=>{c.moveTo(50,-104);c.lineTo(46,-146);c.lineTo(74,-146);c.lineTo(70,-104);c.closePath()});box(40,-152,40,10,'#d9a83a',3);ball(12,-108,12,'#d9a83a');
 path('#d9a83a',4,()=>c.ellipse(114,-70,10,30,0,0,7));ball(120,-88,9,'#fff7c0');sayGlow(150,-84,70,'#fff2a0',.5);box(-126,-40,250,14,'#b3322a',4);path('#b3322a',4,()=>{c.moveTo(108,-28);c.lineTo(152,-2);c.lineTo(108,-2);c.closePath()});
 for(const[q,r]of[[-88,24],[-26,24],[36,24],[86,15]]){c.save();c.translate(q,-r+1);c.rotate(T*.45);path('#222838',4,()=>c.arc(0,0,r,0,7));c.strokeStyle='#d9a83a';c.lineWidth=3;for(let i=0;i<4;i++){c.rotate(Math.PI/4);c.beginPath();c.moveTo(-r+4,0);c.lineTo(r-4,0);c.stroke()}ball(0,0,5,'#d9a83a');c.restore()}
 c.strokeStyle='#cfd6e2';c.lineWidth=6;c.beginPath();c.moveTo(-88,-24+Math.sin(T*.45)*12);c.lineTo(36,-24+Math.sin(T*.45)*12);c.stroke();if(T%3===0)G.fx.push({x:x-d*60,y:-6,vx:-d*rnd(2,6),vy:-rnd(1,4),r:rnd(2,4),col:'#ffd24a',t:0,life:18,g:.2});c.restore()}
/* 栃木・ハルチは、ほかのキャラと同じように線で描く */
const face0=(x,y,sk)=>{path(sk,3,()=>c.roundRect(x-18,y-16,37,39,15));path('#e59a72',0,()=>c.ellipse(x+13,y+11,5,3,0,0,7))};
cast2.tochigi.head0=(f,hx,h,sk='#f7c39c')=>{const w=f.alt?'#ffd9ea':'#f3f6ff',b=f.alt?'#c2407a':'#3f93f0';path(b,3,()=>{c.moveTo(hx-22,h+12);c.lineTo(hx-33,h+2);c.lineTo(hx-25,h-3);c.lineTo(hx-34,h-14);c.lineTo(hx-22,h-15);c.lineTo(hx-18,h+8);c.closePath()});face0(hx,h,sk);path(sk,2.5,()=>c.ellipse(hx-14,h+6,4.5,6,0,0,7));eyes(hx+7,h+2,8,f);c.strokeStyle='#1c1418';c.lineWidth=3.4;c.beginPath();c.moveTo(hx-5,h-8);c.lineTo(hx+4,h-5);c.moveTo(hx+11,h-5);c.lineTo(hx+20,h-8);c.stroke();lip(f,hx+3,h-1);
 path(w,3,()=>{c.moveTo(hx-20,h+3);c.lineTo(hx-27,h-12);c.lineTo(hx-20,h-13);c.lineTo(hx-25,h-28);c.lineTo(hx-12,h-25);c.lineTo(hx-10,h-39);c.lineTo(hx+1,h-28);c.lineTo(hx+12,h-37);c.lineTo(hx+14,h-25);c.lineTo(hx+27,h-24);c.lineTo(hx+20,h-13);c.lineTo(hx+24,h-3);c.lineTo(hx+12,h-13);c.lineTo(hx+6,h-7);c.lineTo(hx-1,h-14);c.lineTo(hx-8,h-6);c.lineTo(hx-12,h+3);c.closePath()});path('#ffd23a',2.5,()=>{c.moveTo(hx-8,h-28);c.lineTo(hx-15,h-17);c.lineTo(hx-9,h-18);c.lineTo(hx-12,h-9);c.lineTo(hx-2,h-21);c.lineTo(hx-7,h-20);c.closePath()})};
cast2.tochigi.draw=(f,P)=>{const v=f.alt,b=v?'#c2407a':'#2f86e6',y='#ffd23a';human(f,P,{sk:'#f7c39c',sd:'#e8a97c',sy:-94,hy:-50,w:19,ww:14,arm:26,leg:27,aw:13,lw:15,hr:8,hh:24,top:b,td:v?'#8e2a56':'#2468b8',pt:'#2a3560',pd:'#222b50',shoe:v?'#ff9ac0':'#4aa6ff',
 chest(L,sy,hy){path(y,0,()=>{c.moveTo(L-13,sy+6);c.lineTo(L+15,sy+6);c.lineTo(11,hy);c.lineTo(-12,hy)});c.strokeStyle='#fff';c.lineWidth=3;c.beginPath();c.moveTo(L+3,sy+4);c.lineTo(1,hy+2);c.stroke();path(y,2.5,()=>c.roundRect(-15,hy-3,30,8,2))},
 head(hx,h,sk){cast2.tochigi.head0(f,hx,h,sk);for(let i=0;i<5;i++)ball(hx-18+i*9,h+29+Math.abs(i-2)*-1.5,6.5,'#fff')},
 hand(H){c.save();c.translate(H[0],H[1]);c.rotate(f.act?.7:.15);path('#f4f6fa',2.5,()=>c.roundRect(-8,-34,17,32,4));box(-5,-30,11,8,f.hot?'#ff9a5a':'#7fdcff',1.5);ball(0,-14,3.5,'#e23a2c');c.restore()}})};
cast2.haruchi.head0=(f,hx,h,sk='#f2b48a')=>{const v=f.alt,hr=v?'#8d93a8':'#5b2a22';path(hr,3,()=>{c.moveTo(hx-14,h-6);c.quadraticCurveTo(hx-34,h+2,hx-30,h+18);c.lineTo(hx-24,h+12);c.lineTo(hx-20,h+20);c.lineTo(hx-13,h+6);c.closePath()});box(hx-24,h+2,7,7,'#e0392a',2);face0(hx,h,sk);path(sk,2.5,()=>c.ellipse(hx-14,h+6,4.5,6,0,0,7));eyes(hx+7,h+3,8,f);c.strokeStyle='#1c1418';c.lineWidth=3.4;c.beginPath();c.moveTo(hx-4,h-6);c.lineTo(hx+4,h-4);c.moveTo(hx+11,h-4);c.lineTo(hx+19,h-6);c.stroke();lip(f,hx+3,h-1);
 path(hr,3,()=>{c.moveTo(hx-20,h+4);c.lineTo(hx-22,h-12);c.lineTo(hx+22,h-12);c.lineTo(hx+19,h-1);c.lineTo(hx+11,h-8);c.lineTo(hx+4,h-3);c.lineTo(hx-3,h-9);c.lineTo(hx-10,h-2);c.lineTo(hx-13,h+5);c.closePath()});
 path(v?'#5a2430':'#262b3a',3,()=>{c.moveTo(hx-23,h-14);c.quadraticCurveTo(hx-32,h-30,hx-20,h-34);c.quadraticCurveTo(hx+4,h-44,hx+25,h-31);c.quadraticCurveTo(hx+30,h-22,hx+22,h-14);c.closePath()});box(hx-23,h-19,46,7,'#e0a52c',2.5);path('#1a1e2a',3,()=>{c.moveTo(hx-4,h-13);c.lineTo(hx+22,h-13);c.quadraticCurveTo(hx+33,h-9,hx+31,h-5);c.quadraticCurveTo(hx+14,h-11,hx-4,h-13)});ball(hx+4,h-26,6.5,'#ffc93a');c.strokeStyle=INK;c.lineWidth=1.5;for(let i=0;i<4;i++){c.beginPath();const a=i*Math.PI/4;c.moveTo(hx+4-Math.cos(a)*5,h-26-Math.sin(a)*5);c.lineTo(hx+4+Math.cos(a)*5,h-26+Math.sin(a)*5);c.stroke()}};
cast2.haruchi.draw=(f,P)=>{const v=f.alt,n=v?'#7a2a3a':'#2f3a66';human(f,P,{sk:'#f2b48a',sd:'#d9946a',sy:-94,hy:-50,w:19,ww:14,arm:26,leg:27,aw:13,lw:15,hr:8,hh:24,top:n,td:v?'#571c28':'#242d52',pt:v?'#4a2430':'#343b5c',pd:v?'#3a1a24':'#2a304c',shoe:'#23232c',
 chest(L,sy,hy){for(let i=0;i<3;i++)ball(L*(1-i*.4)+5,sy+15+i*11,3,'#ffc93a');path('#ffc93a',2.5,()=>c.roundRect(-15,hy-3,30,7,2))},
 head(hx,h,sk){const s=Math.sin(G.frame*.12)*4;path('#e0392a',3,()=>{c.moveTo(hx-12,h+22);c.lineTo(hx-42,h+34+s);c.lineTo(hx-30,h+40+s);c.lineTo(hx-36,h+52+s);c.lineTo(hx-8,h+32);c.closePath()});cast2.haruchi.head0(f,hx,h,sk);path('#e0392a',3,()=>c.roundRect(hx-17,h+20,36,11,5))},
 hand(H){if(f.act&&f.act.k==="s"){c.save();c.translate(H[0],H[1]);c.rotate(1.02);c.translate(-H[0],-H[1]);sword({guard:0},H);c.restore()}else sword(f,H)}})};
/* 元のイラストから切り出した部品（胴・前腕・すね・頭・しっぽ）を、関節でつないで動かす。上腕ともものつなぎだけは線で描く。
   RIG：s 縮尺、sh 肩[手前,奥]、hip 足のつけ根[手前,奥]、nk 首、p 部品[絵の位置x,y,幅,高さ,もとの位置x,y]（胴・手前の腕・奥の腕・手前の足・奥の足・飾り…・頭）、j それぞれの[ひじやひざ, 手や足うら] */
const RIG={"gojo":{"s":0.53,"hm":[82,178],"nk":[82,97],"leg":"#3d373d","lw":20,"top":1,"p":[[0,0,248,367,31.7,40.9],[251,0,129,226,8.3,93.9],[383,0,83,206,117.4,57.8],[0,370,144,232,21.3,198.3],[147,370,143,242,72.2,194.8],[0,615,367,221,7.4,0.0]],"j":[[[48,112],[50,176]],[[125,124],[132,66]],[[58,182],[44,297]],[[102,182],[106,297]]],"x":[]},"mac":{"s":0.53,"hm":[76,198],"nk":[86,104],"leg":"#3a363b","lw":17,"top":0,"p":[[0,0,237,302,26.5,98.3],[240,0,137,260,0.0,103.5],[380,0,123,215,105.7,85.7],[0,305,128,176,19.6,223.5],[131,305,137,185,75.7,219.6],[0,493,295,259,6.1,0.0]],"j":[[[44,122],[20,196]],[[116,150],[136,118]],[[50,200],[44,297]],[[98,200],[106,297]]],"x":[]},"yokan":{"s":0.53,"hm":[73.7,196],"nk":[71.7,106],"leg":"#2b272b","lw":14,"top":0,"p":[[0,0,261,285,10.9,110.9],[264,0,109,224,8.7,107.8],[376,0,99,221,95.7,111.7],[0,288,101,211,37.0,208.3],[104,288,98,204,72.6,209.6],[0,502,321,284,0.0,0.0]],"j":[[[45.7,124],[27.7,194]],[[103.7,126],[123.7,196]],[[57.7,200],[55.7,297]],[[93.7,200],[95.7,297]]],"x":[]},"one":{"s":0.52,"hm":[86,214],"nk":[98,126],"leg":"#2a2730","lw":17,"top":0,"p":[[0,0,337,390,0.0,86.5],[340,0,143,159,15.2,143.9],[486,0,147,232,120.0,103.0],[0,393,136,170,23.5,225.7],[139,393,146,172,83.5,223.9],[288,393,289,300,23.0,0.0]],"j":[[[48,160],[58,196]],[[128,172],[156,176]],[[62,206],[50,297]],[[108,206],[114,297]]],"x":[]},"peak":{"s":0.53,"hm":[124,208],"nk":[124,120],"leg":"#2c282a","lw":17,"top":0,"p":[[0,0,373,338,22.2,97.4],[376,0,158,188,53.9,129.6],[537,0,162,201,152.2,96.5],[0,341,140,162,61.3,229.6],[143,341,125,170,126.5,225.7],[271,341,418,299,0.0,0.0]],"j":[[[92,148],[104,188]],[[162,156],[192,130]],[[102,212],[86,297]],[[146,212],[154,297]]],"x":[]},"hanabi":{"s":0.53,"hm":[85.8,206],"nk":[78.8,112],"leg":"#332a38","lw":14,"top":0,"p":[[0,0,246,291,37.0,97.8],[249,0,145,237,10.0,115.7],[397,0,188,221,99.1,96.5],[0,294,114,180,33.9,221.7],[117,294,98,180,86.1,221.7],[218,294,326,294,0.0,0.0]],"j":[[[58.8,132],[30.8,204]],[[117.8,152],[136.8,142]],[[64.8,206],[56.8,297]],[[104.8,206],[106.8,297]]],"x":[]},"mingo":{"s":0.53,"hm":[93,190],"nk":[94,104],"leg":"#30304e","lw":18,"top":0,"p":[[0,0,187,247,50.9,92.2],[190,0,190,286,0.0,112.6],[383,0,135,337,116.1,116.5],[0,340,112,240,47.8,195.7],[115,340,127,239,87.4,195.7],[0,583,294,275,25.7,0.0]],"j":[[[64,130],[28,210]],[[124,136],[142,196]],[[74,194],[72,297]],[[108,194],[116,297]]],"x":[]},"rodo":{"s":0.53,"hm":[78,186],"nk":[74,102],"leg":"#5c6336","lw":19,"top":0,"p":[[0,0,234,288,17.8,97.8],[237,0,118,234,7.0,119.6],[358,0,174,218,96.1,91.7],[0,291,127,199,22.2,213.5],[130,291,132,206,72.2,209.6],[0,500,319,250,0.0,0.0]],"j":[[[44,136],[26,204]],[[106,150],[134,160]],[[56,196],[46,297]],[[94,196],[100,297]]],"x":[]},"nekosuki":{"s":0.53,"hm":[96,200],"nk":[100,102],"leg":"#2f2a2e","lw":17,"top":0,"p":[[0,0,281,331,33.5,97.4],[284,0,171,211,8.3,113.5],[458,0,108,240,130.4,106.1],[0,334,106,165,52.6,228.3],[109,334,119,170,97.0,224.3],[231,334,140,133,0.0,195.2],[0,507,292,238,26.5,0.0]],"j":[[[64,132],[50,192]],[[140,164],[158,172]],[[78,206],[74,297]],[[116,206],[122,297]]],"x":[[56,234]]},"eiha":{"s":0.53,"hm":[100,198],"nk":[92,117],"leg":"#45424d","lw":21,"top":0,"p":[[0,0,256,243,36.1,102.2],[259,0,136,233,18.3,136.5],[398,0,212,182,127.0,118.3],[0,246,185,220,21.3,204.3],[188,246,184,226,97.8,201.7],[0,475,447,281,0.0,0.0]],"j":[[[62,150],[38,218]],[[134,166],[180,168]],[[78,200],[50,297]],[[122,200],[140,297]]],"x":[]},"pq":{"s":0.56,"hm":[178,216],"nk":[186,150],"leg":"#ee6a20","lw":22,"top":0,"p":[[0,0,393,297,52.6,132.6],[396,0,198,215,80.0,152.6],[597,0,136,183,205.7,162.6],[0,300,241,198,65.7,213.9],[244,300,201,199,177.0,213.5],[448,300,262,419,0.0,87.4],[0,722,182,183,58.7,117.0],[185,722,189,176,211.7,127.8],[0,908,383,355,89.1,0.0]],"j":[[[154,172],[112,212]],[[211,178],[240,214]],[[148,232],[108,297]],[[204,236],[224,297]]],"x":[[110,240],[132,164],[214,172]]}},RZ=2.3;
function facePose(f,P){
 const o=G.mode==='ev'?f.aim0:(i=>i<0?null:G.f[1-i])(G.f.indexOf(f)),a=f.act;let tilt=0,dir=1;
 /* 闇にまぎれた相手のほうは見ない（顔の向きで、居場所が分かってしまう） */
 const dkj=yamiBy(f);if(o&&!(dkj&&!yamiSee(dkj))&&G.ph==='fight'&&!f.down&&!f.cheer&&!f.stun){const dx=(o.x-f.x)*f.face,dy=o.y-f.y+(CH[f.ch].tall-(CH[o.ch]?.tall||150))*.65;if(!a&&!f.guard&&!f.dash)dir=dx< -12?-1:dx>12?1:(P.lookWorld||f.face)*f.face;tilt=clamp(Math.atan2(dy,Math.max(78,Math.abs(dx)))*.43,-.27,.25)}
 if(f.down)tilt=.14;else if(f.stun>0)tilt=-.2;else if(f.cheer)tilt=-.17;else if(f.guard)tilt+=.135;else if(f.dash>0)tilt+=.15;
 else if(a){const k=clamp(a.t/(a.dur||CH[f.ch][a.k].dur),0,1);tilt+=(a.k==='x'?-.19:a.k==='k'?-.08:.145)*Math.sin(k*Math.PI)}
 else if(Math.abs(f.vx)>1)tilt+=.046+.039*Math.sin(f.walk*1.88);else tilt+=.022*Math.sin(G.frame*.055);
 if(f.ice>0&&P.lookWorld)return;P.lookWorld=dir*f.face;P.pitch=lerp(P.pitch??tilt,clamp(tilt,-.3,.28),G.still?0:ez(.26))}
/* 首の位置。帽子などの飾りもここに合わせる */
function neckFrame(f,P){const R=RIG[CH[f.ch].rig],b=bodyAt(R,P),n=b.at(R.nk);c.translate(n[0],n[1]);c.scale((P.lookWorld||f.face)*f.face,1);c.rotate(P.pitch||0)}
function bodyAt(R,P){const s=R.s,[ox,hy]=R.hm,H=(300-hy)*s,a=Math.atan(P.l/((hy-R.nk[1])*s+4))*.75,ca=Math.cos(a),sa=Math.sin(a),dy=P.d-H;
 return{H,a,dy,ox,hy,at:([x,y])=>{const X=(x-ox)*s,Y=(y-hy)*s;return[X*ca-Y*sa,X*sa+Y*ca+dy]}}}
const turn=a=>Math.atan2(Math.sin(a),Math.cos(a));
/* 立っているときは元のイラストとぴったり同じ。そこからのずれだけを、肩・足の付け根・首の回転で動かす */
function eventBody(f,P,id,pic){
 const R=RIG[id],s=R.s,B=bodyAt(R,P),q=(i,mx=0,my=0)=>{const p=R.p[i];c.drawImage(pic,p[0],p[1],p[2],p[3],(p[4]-mx)*s,(p[5]-my)*s,p[2]/RZ*s,p[3]/RZ*s)};
 if(!pic.naturalWidth){path(CH[f.ch].col,3,()=>c.ellipse(0,-70,26,66,0,0,7));return}
 c.save();if(f.alt)c.filter='hue-rotate(90deg)';else if(f.poison>0)c.filter='hue-rotate(40deg)';
 const t=G.frame,air=f.y<0,act=f.act||f.guard||f.dash>0||f.stun>0||f.down||f.cheer?1:0;P.w=P.w===undefined||G.still?act:lerp(P.w,act,ez(.42));
 (R.x||[]).forEach((o,i)=>{const n=B.at(o);c.save();c.translate(n[0],n[1]);c.rotate(B.a+(id==='pq'&&i?(i===1?1:-1)*((air?.4*Math.sin(t*.5):0)+.05*Math.sin(t*.08)):.06*Math.sin(t*.06)));q(5+i,...o);c.restore()});
 /* 腕：0 手前、1 奥。ふだんは絵の形のまま振り、攻撃や防御のときだけ手を目標へ向ける */
 const arm=i=>{const j=R.j[i],S=B.at(j[0]),vx=(j[1][0]-j[0][0])*s,vy=(j[1][1]-j[0][1])*s,v=Math.hypot(vx,vy),h=i?P.hf:P.hb,b=i?[33,-76]:[-24,-62],g=i?.3:.62,A0=Math.atan2(vy,vx),
   x1=vx+(h[0]-b[0]-P.l)*g,y1=vy+(h[1]-b[1]-P.d)*g,x2=Math.max(i?10:-30,h[0]-P.l-(i?13:-11)),y2=h[1]+88-P.d,w=P.w,
   r=turn(Math.atan2(y1,x1)-A0)*(1-w)+turn(Math.atan2(y2,x2)-A0)*w,k=clamp(lerp(Math.hypot(x1,y1),Math.hypot(x2,y2),w)/v,.88,1+.42*w);
  c.save();c.translate(S[0],S[1]);c.rotate(A0+r);c.scale(k,1+(k-1)*.35);c.rotate(-A0);q(1+i,...j[0]);c.restore();return[S[0]+Math.cos(A0+r)*v*k,S[1]+Math.sin(A0+r)*v*k]};
 /* 足：靴は床に平らなまま、けりのときだけ足ごと回す */
 const leg=i=>{const j=R.j[2+i],S=B.at(j[0]),vx=(j[1][0]-j[0][0])*s,vy=(j[1][1]-j[0][1])*s,v=Math.hypot(vx,vy),F=i?P.ff:P.fb,up=clamp((-F[1]-32)/8,0,1),fx=(j[1][0]-R.hm[0])*s+(F[0]-(i?15:-17))*.85;
  let dx=fx-S[0],dy=Math.max(vy*.7,F[1]*.8-S[1]);if(up){const a=F[0]-6,b=F[1]+50-P.d,n=Math.max(1,Math.hypot(a,b)),L=v*clamp(n/50,.8,1.2);dx=lerp(dx,a/n*L,up);dy=lerp(dy,b/n*L,up)}
  const ro=turn(Math.atan2(dy,dx)-Math.atan2(vy,vx))*clamp((Math.abs(turn(Math.atan2(dy,dx)-Math.atan2(vy,vx)))-.5)/.5,0,1),ex=Math.cos(ro),ey=Math.sin(ro);
  c.save();c.translate(S[0],S[1]);c.transform(ex,ey,(dx-ex*vx)/vy,(dy-ey*vx)/vy,0,0);c.lineCap='round';for(const[w,col]of[[R.lw+4,'#221216'],[R.lw,R.leg]]){c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(0,2);c.lineTo(vx*.42,vy*.42);c.stroke()}q(3+i,...j[0]);c.restore()};
 const body=()=>{c.save();c.translate(0,B.dy);c.rotate(B.a);q(0,B.ox,B.hy);c.restore()},head=()=>{c.save();neckFrame(f,P);q(R.p.length-1,...R.nk);c.restore()};
 if(!R.top)P.hf2=arm(1);leg(1);leg(0);body();head();if(R.top)P.hf2=arm(1);P.hb2=arm(0);c.restore()}
/* ---------- 闇落ち ---------- トゥルーエンドの世界線の2人。EXの最後に出る。条件を満たすと使える */
const isDark=f=>CH[f.ch].id==='yamis'||CH[f.ch].id==='yamig',DARKC=['#0d0716','#2a1247','#5a2a8c'];
/* 体から立ちのぼる闇。back が後ろ、そうでなければ手前の細い煙 */
function darkAura(f,h=150){const T=G.frame,z=h/150;sayGlow(0,-h*.48,h*.78,'#4b1c86',.62);
 for(let r=0;r<2;r++)for(let i=0;i<7;i++){const q=(i-3)/3,x=q*(42-r*10),y=-(h*(1.02-.5*Math.abs(q)))*(1-r*.22)-Math.sin(T*.16+i*1.9+r*2)*13,w=(15-r*4)*z,s=Math.sin(T*.11+i*1.3)*9;path(r?'#3b1868d8':'#120820c8',0,()=>{c.moveTo(x-w,-8);c.bezierCurveTo(x-w*1.7,y*.35,x-w*.3+s*.4,y*.62,x+s,y);c.bezierCurveTo(x+w*.8+s*.3,y*.6,x+w*1.7,y*.3,x+w,-8);c.quadraticCurveTo(x,4,x-w,-8);c.closePath()})}
 path('#120820a0',0,()=>c.ellipse(0,-2,50,9,0,0,7));
 if(!G.still&&T%9===0&&G.fx.length<120)G.fx.push({x:f.x+rnd(-30,30),y:f.y-rnd(10,h),vx:rnd(-.4,.4),vy:-rnd(.8,2),r:rnd(3,6),col:DARKC[1+dice(2)],t:0,life:34,g:0})}
const redEyes=(l,z=1)=>{for(const[x,y]of l){sayGlow(x,y,8.5*z,'#ff2a3a',.85);path('#ff3448',0,()=>c.ellipse(x,y,4.2*z,2*z,.12,0,7));path('#fff0f0',0,()=>c.ellipse(x+.6,y,1.7*z,.9*z,0,0,7))}};
/* ゴジョーの絵を、闇色に染めたもの（はじめて使うときに1回だけ作る） */
const darkPic={};function darkOf(pic){const k=pic.src;if(darkPic[k])return darkPic[k];if(!pic.naturalWidth)return pic;const e=document.createElement('canvas'),q=e.getContext('2d');e.width=pic.naturalWidth;e.height=pic.naturalHeight;e.naturalWidth=e.width;q.drawImage(pic,0,0);q.globalCompositeOperation='source-atop';q.fillStyle='rgba(22,8,44,.6)';q.fillRect(0,0,e.width,e.height);return darkPic[k]=e}
function cutter(x,y,a,z=1){c.save();c.translate(x,y);c.rotate(a);c.scale(z,z);path('#2b2f3d',2.5,()=>c.roundRect(-20,-5,28,10,3));path('#e0392a',1.5,()=>c.roundRect(-9,-7,8,4,1.5));path('#e8edf4',2.2,()=>{c.moveTo(8,-4);c.lineTo(44,-4);c.lineTo(51,3.5);c.lineTo(8,3.5);c.closePath()});c.strokeStyle='#8b95a6';c.lineWidth=1.3;for(let i=0;i<4;i++){c.beginPath();c.moveTo(16+i*8,-4);c.lineTo(20+i*8,3.5);c.stroke()}c.restore()}
/* 風の神：翼と高い冠、編んだ長いひげ。月のような玉を両手でささえる */
function windGod(x,y,k,t){c.save();c.translate(x,y);c.scale(k,k);c.globalAlpha=Math.min(.86,k);const T=G.frame,w=Math.sin(T*.07)*6,gold='#d8b25a',body='#3b5a78',dk='#22364e';
 for(const s of[-1,1])for(let i=0;i<5;i++)path(i%2?'#5d86a8':'#466a8c',3,()=>{c.moveTo(s*22,18+i*9);c.quadraticCurveTo(s*(80+i*4),-34+i*24+w*s,s*(150-i*13),-46+i*31+w);c.quadraticCurveTo(s*(96-i*4),14+i*20,s*24,36+i*9);c.closePath()});
 path(body,4,()=>{c.moveTo(-34,14);c.quadraticCurveTo(0,0,34,14);c.lineTo(26,84);c.quadraticCurveTo(0,104,-26,84);c.closePath()});for(const s of[-1,1]){path(body,4,()=>{c.moveTo(s*26,14);c.quadraticCurveTo(s*64,6,s*50,-50);c.lineTo(s*34,-48);c.quadraticCurveTo(s*40,-2,s*16,22);c.closePath()});path(gold,2.5,()=>c.roundRect(s*42-10,-36,20,8,3))}
 path('#7f9cb4',3.5,()=>c.roundRect(-19,-30,38,40,13));path(dk,3,()=>{c.moveTo(-20,-6);c.lineTo(20,-6);c.quadraticCurveTo(18,40,0,58);c.quadraticCurveTo(-18,40,-20,-6);c.closePath()});c.strokeStyle='#6f8fab';c.lineWidth=2.4;for(let i=0;i<5;i++){c.beginPath();c.moveTo(-15+i*1.6,4+i*9);c.quadraticCurveTo(0,10+i*9,15-i*1.6,4+i*9);c.stroke()}
 path(gold,3,()=>{c.moveTo(-23,-24);c.lineTo(-17,-62);c.quadraticCurveTo(0,-74,17,-62);c.lineTo(23,-24);c.closePath()});for(let i=0;i<3;i++){c.strokeStyle='#8a6a22';c.lineWidth=3;c.beginPath();c.moveTo(-21+i*1.5,-34-i*11);c.quadraticCurveTo(0,-26-i*11,21-i*1.5,-34-i*11);c.stroke()}
 for(const e of[-8,8]){sayGlow(e,-15,14,'#8ff6ff',.95);path('#e8ffff',0,()=>c.ellipse(e,-15,4.6,2.4,0,0,7))}
 c.strokeStyle='#bfeaff';c.lineWidth=3;c.globalAlpha*=.7;for(let i=0;i<5;i++){const a=T*.05+i*1.3,r=66+i*17;c.beginPath();c.ellipse(0,54+i*13,r,12+i*3,0,a,a+2.2);c.stroke()}c.restore()}
function moonBall(x,y,r){if(r<=1)return;sayGlow(x,y,r*2.1,'#cfe2ff',.6);c.save();c.translate(x,y);path('#dfe6f2',3.5,()=>c.arc(0,0,r,0,7));c.beginPath();c.arc(0,0,r,0,7);c.clip();c.rotate(G.frame*.012);for(const[a,b,q]of[[-.38,-.3,.26],[.34,.12,.3],[-.1,.5,.2],[.12,-.56,.15],[-.66,.24,.14]]){c.fillStyle='#b3bfd2';c.beginPath();c.arc(a*r,b*r,q*r,0,7);c.fill();c.fillStyle='#c6d0e0';c.beginPath();c.arc(a*r+q*r*.18,b*r+q*r*.18,q*r*.72,0,7);c.fill()}c.fillStyle='#4a3a7a50';c.beginPath();c.arc(-r*.5,r*.4,r*1.05,0,7);c.fill();c.restore()}
const MOONT=126,moonTop=()=>-Math.max(215,Math.min(330,(G.gy||360)-66));
cast2.yamis={name:'闇落ち鈴木',col:'#4a2478',sp:3.2,p:[7,66],k:[9.4,78],vec:'yamis',
 s:{name:'闇の舌',note:'長い舌をすばやくのばして、引きよせながら毒にする',dur:38,cd:112,far:150,max:260,run(f,o,A){const t=A.t;if(t===11){sfx.splat();sfx.swing()}if(t<11||t>19||A.hit)return;const L=Math.min(1,(t-10)/5)*262;for(const q of rivals(f)){const d=(aim(q)-f.x)*f.face;if(d>6&&d<L+16&&Math.abs(q.y-f.y)<64){A.hit=1;if(hurt(f,q,{dmg:f.boss?7.5:6.5,stun:22,kb:-7,w:'ベロォッ'},aim(q),q.y-96)==='hit'&&q.hp>0)q.poison=Math.max(q.poison,f.boss?280:190)}}}},
 x:{name:'アヌンナキ・風の神',note:'頭上に風の神を呼び、月のような玉をためて落とす。ためている間に攻撃を受けると止まる',dur:172,dodge:'g',ok:()=>true,run(f,o,A){const t=A.t;if(t===12){sfx.storm();sfx.roar()}if(t>14&&t<104&&t%15===0)tone(180+t*3,200+t*3.4,.2,'sine',.08);
  if(t===100){A.X=clamp(aim(nearTo(rivals(f),f.x)||o),60,W-60);sfx.cur()}if(t===112)sfx.dash();
  if(t===MOONT){sfx.quake();sfx.splat();sfx.thun();if(!calm)G.shake=16;burst(A.X,-20,34,['#fff','#cfe2ff','#8a6ad0'],12);dust();for(const q of rivals(f))if(Math.abs(aim(q)-A.X)<138&&q.y>-190)capHit(A,f,q,32,{dmg:32,stun:40,kb:12,up:12,sup:1,gk:.25,w:'ドゴォォン'},q.x,q.y-70)}
  if(f.boss&&(t===138||t===150))for(const s of[-1,1])E.hz.push({k:'wav',m:f,x:A.X,v:s*7,t:0})}},
 pose(A,p){if(A.k==='s'){p.l=A.t<11?-12:14;p.hf=[22,-70];p.hb=[-30,-84];p.ff=[24,0];p.fb=[-24,0]}else{const u=A.t<110;p.hf=u?[30,-138]:[56,-96];p.hb=u?[-30,-136]:[-24,-92];p.l=u?-5:13;p.d=u?-4:3}},
 over(f){const A=f.act;if(!A)return;const t=A.t;
  if(A.k==='s'&&t>=10&&t<30){const L=(t<16?(t-10)/5:t<19?1:1-(t-19)/11)*262,x=f.x+f.face*17,y=f.y-104,n=14;if(L>4){c.lineCap='round';c.lineJoin='round';for(const[w,col]of[[17,INK],[11.5,'#c43a78'],[4,'#f08ab4']]){c.strokeStyle=col;c.lineWidth=w;c.beginPath();for(let i=0;i<=n;i++){const q=i/n;c[i?'lineTo':'moveTo'](x+f.face*L*q,y+Math.sin(q*9-t*.9)*7*q*(1-q*.4)+q*8)}c.stroke()}ball(x+f.face*L,y+Math.sin(9-t*.9)*4+8,11,'#d8488a');for(let i=0;i<3;i++)path('#8c4fb3',0,()=>c.arc(x+f.face*L*(.4+i*.25),y+20+((G.frame*2+i*13)%26),3.4,0,7))}}
  if(A.k!=='x')return;const T=moonTop(),k=Math.min(1,t/16,(172-t)/18);c.save();c.globalAlpha=.6*k;const g=c.createLinearGradient(0,-G.VH,0,20);g.addColorStop(0,'#05020c');g.addColorStop(1,'#1a0c3400');c.fillStyle=g;c.fillRect(G.cam-30,-G.VH-60,G.VW+60,G.VH+90);c.restore();
  if(t>16&&t<MOONT){const r=Math.min(1,(t-16)/84)*58,q=Math.max(0,(t-112)/(MOONT-112)),X=A.X??f.x,x=lerp(f.x,X,q),y=lerp(T,-34,q*q);if(t<108)for(let i=0;i<9;i++){const a=i*.7+G.frame*.09,d=(1-(G.frame*.02+i/9)%1)*170;path('#dff0ff',0,()=>c.arc(x+Math.cos(a)*d,y+Math.sin(a)*d,3.4,0,7))}moonBall(x,y,r)}
  if(A.X!==undefined&&t<MOONT){c.strokeStyle=G.frame%8<4?'#fff':'#b48cff';c.lineWidth=5;c.beginPath();c.ellipse(A.X,-2,138,14,0,0,7);c.stroke();txt('！',A.X,-34,34,'#fff','center',6)}
  if(t>=MOONT&&t<MOONT+22){const q=(t-MOONT)/22;c.save();c.globalAlpha=1-q;path('#eaf2ff',0,()=>c.ellipse(A.X,-10,150+q*150,90+q*70,0,0,7));c.restore()}}};
const TZ0=22,TZ1=140,stopper=()=>{for(const f of G.mode==='ev'?[G.f[0],...E.foes]:G.f)if(f&&!f.down&&f.act&&f.act.k==='x'&&CH[f.ch]?.id==='yamig'&&!f.mob&&f.act.t>=TZ0&&f.act.t<TZ1)return f};
cast2.yamig={name:'闇落ちゴジョー',col:'#23306e',sp:3.4,p:[6,72],k:[8.2,76],tall:158,hatY:0,armor:1,tough:.96,
 s:{name:'直下',note:'ものすごい速さで真上へ飛び、すぐに相手めがけて落ちて体当たりする',dur:46,cd:210,far:0,max:520,run(f,o,A){const t=A.t;if(t===1){A.d=f.face;if(f.boss)f.cd=150}if(t===6){sfx.dash();sfx.jump();burst(f.x,-6,12,['#fff','#7fb4ff'],7)}
  if(t>=6&&t<13){f.y-=46;f.vy=0;f.vx=0}if(t===13){A.x0=f.x;A.fx=f.y;A.X=clamp(aim(nearTo(rivals(f),f.x)||o),42,W-42);f.face=Math.sign(A.X-f.x)||f.face;sfx.dash()}
  if(t>=13&&t<=20){const k=(t-13)/7;f.x=lerp(A.x0,A.X,k);f.y=Math.min(0,A.fx*(1-k));f.vy=0;f.vx=0;if(!A.hit)for(const q of rivals(f))if(Math.abs(aim(q)-f.x)<(f.boss?50:42)&&Math.abs(q.y-f.y)<96){A.hit=1;hurt(f,q,{dmg:f.boss?11:5,stun:f.boss?25:12,kb:8,up:5,w:'ドシュッ'},q.x,q.y-90)}}
  if(t===21){f.y=0;f.vy=0;sfx.quake();if(!calm)G.shake=Math.max(G.shake,8);burst(f.x,-6,18,['#fff','#7fb4ff','#2a1247'],8)}}},
 x:{name:'時間停止',note:'世界の時間を止め、止まった相手をカッターナイフで切りきざむ',dur:168,dodge:'n',armor:1,ok:()=>true,run(f,o,A){const t=A.t;if(t===8){sfx.bell();word(f.x,f.y-165,'時よ、止まれ','#cfe2ff',30)}
  if(t===TZ0){sfx.flash();sfx.warp();tone(900,60,.7,'sawtooth',.16);for(const s of G.shots)if(foe(s.o,f)&&!SHOT[s.k].env)s.dead=1;const q=nearTo(rivals(f),f.x)||o;A.X=q?q.x:f.x;for(const r of rivals(f))if(r.hp>0&&!CH[r.ch]?.inv?.(r.act)){r.ice=TZ1-TZ0+4;r.err=2;r.act=null;r.dash=0;r.vx=r.vy=0;r.tz=1}}
  if(t>TZ0&&t<TZ1-6){if(t%6===0)tone(1300,1250,.03,'square',.05);if((t-TZ0)%16===0){const q=nearTo(rivals(f),A.X)||o,n=(t-TZ0)/16|0;f.x=clamp(q.x+(n%2?1:-1)*(54+n*4),42,W-42);f.face=Math.sign(q.x-f.x)||1;sfx.swing();burst(q.x+rnd(-20,20),q.y-rnd(50,120),4,['#fff','#cfe2ff'],5)}}
  if(t===TZ1-6)sfx.bell();if(t===TZ1){sfx.brk();sfx.flash();if(!calm)G.shake=13;for(const q of rivals(f))if(q.tz){q.tz=0;q.ice=0;q.err=0;capHit(A,f,q,f.boss?27:19,{dmg:f.boss?27:19,stun:38,kb:11,up:9,sup:1,gk:1,w:'ザザザザンッ'},q.x,q.y-86);burst(q.x,q.y-80,26,['#fff','#ff4a5a','#cfe2ff'],9)}}}},
 pose(A,p){const t=A.t;if(A.k==='s'){if(t<6){p.d=14;p.l=8;p.hf=[20,-60]}else if(t<13){p.hf=[14,-140];p.hb=[-12,-30];p.ff=[8,-18];p.fb=[-8,-14]}else{p.l=20;p.hf=[60,-70];p.hb=[-30,-96];p.ff=[-6,-34];p.fb=[-20,-28]}}else if(t<TZ0){p.hf=[34,-132];p.hb=[-34,-112];p.l=-6}else{const n=((t-TZ0)%16)/16;p.hf=[lerp(-10,62,n),lerp(-120,-70,n)];p.hb=[-26,-84];p.l=11}},
 draw(f,P){darkAura(f,146);eventBody(f,P,'gojo',darkOf(CH[f.ch].pic));const H=P.hf2||P.hf,A=f.act;cutter(H[0],H[1],A?A.k==='p'?-.1:A.k==='s'?.7:.3:-.75+Math.sin(G.frame*.08)*.07);c.save();neckFrame(f,P);redEyes([[-15,-15],[6,-15]]);c.restore()},
 over(f){const A=f.act;if(!A)return;const t=A.t;if(A.k==='s'){if(t>=6&&t<13){c.save();c.globalAlpha=.55;c.fillStyle='#7fb4ff';c.fillRect(f.x-16,f.y-60,32,-f.y+58);c.restore()}else if(t>=13&&t<21&&A.x0!==undefined){c.save();c.globalAlpha=.5;c.strokeStyle='#7fb4ff';c.lineWidth=34;c.lineCap='round';c.beginPath();c.moveTo(A.x0,(A.fx||-320)-60);c.lineTo(f.x,f.y-70);c.stroke();c.restore()}if(t>=13&&t<21&&A.X!==undefined)path('#0d071690',0,()=>c.ellipse(A.X,-1,40,8,0,0,7))}
  if(A.k==='x'&&t>TZ0&&t<TZ1+8&&A.X!==undefined){const q=G.mode==='ev'&&E.cine?E.cine.a:nearTo(rivals(f),A.X);if(!q)return;const n=Math.min(7,(t-TZ0)/16|0);c.save();c.globalAlpha=t<TZ1?1:(TZ1+8-t)/8;for(let i=0;i<n;i++){const a=i*1.13+.4,x=q.x+Math.cos(i*2.4)*18,y=q.y-84+Math.sin(i*1.7)*36,L=t<TZ1?46:74;c.strokeStyle=INK;c.lineWidth=8;c.lineCap='round';c.beginPath();c.moveTo(x-Math.cos(a)*L,y-Math.sin(a)*L);c.lineTo(x+Math.cos(a)*L,y+Math.sin(a)*L);c.stroke();c.strokeStyle=t<TZ1?'#e8f0ff':'#ff4a5a';c.lineWidth=4;c.stroke()}c.restore()}}};
/* 時間が止まっているあいだの背景：色が抜け、白黒が反転した波が広がり、大きな時計が止まる。キャラより後ろに描く */
function timeStop(){const f=stopper();if(!f)return;const t=f.act.t-TZ0,n=TZ1-TZ0,R=Math.hypot(G.VW,G.VH)*1.1*Math.min(1,t/13),out=Math.min(1,(n-t)/8),x=f.x-G.cam,y=(G.gy||G.VH)-80;c.save();c.beginPath();c.arc(x,y,Math.max(1,R*out),0,7);c.clip();
 c.globalCompositeOperation='saturation';c.fillStyle='#777';c.fillRect(-40,-40,G.VW+80,G.VH+80);c.globalCompositeOperation='multiply';c.fillStyle='#8a86c8';c.fillRect(-40,-40,G.VW+80,G.VH+80);if(t<16&&!calm){c.globalCompositeOperation='difference';c.fillStyle='#fff';c.fillRect(-40,-40,G.VW+80,G.VH+80)}c.globalCompositeOperation='source-over';c.globalAlpha=.34;clockFace(G.VW/2,G.VH*.4,Math.min(G.VW,G.VH)*.36,-.9);c.restore();
 if(R*out<Math.hypot(G.VW,G.VH)){c.strokeStyle='#fff';c.lineWidth=7;c.beginPath();c.arc(x,y,Math.max(1,R*out),0,7);c.stroke()}}

cast2.yamis.draw=(f,P)=>{const A=f.act,gk=A&&A.k==='x'?Math.max(0,Math.min(1,(A.t-10)/18,(160-A.t)/20)):0;if(gk>0)windGod(0,moonTop()+96-f.y,gk,A.t);darkAura(f,158);boss(f,P)};
for(const id of['mac','yokan','one','peak','hanabi','mingo','rodo','nekosuki','gojo','pq','eiha','tochigi','haruchi','yamis','yamig']){
 const D=cast2[id],pic=D.vec?null:headPic(id==='yamig'?'gojo':id);
 CH.push({id,name:D.name,col:D.col,dark:'#31243e',pic,speed:D.sp,tall:D.tall||156,sc:D.sc,bust:D.vec?[4,-116,1.7]:id==='pq'?[0,-118,1.25]:[0,-113,1.32],cut:D.vec?290:260,hat:D.vec?[4,-136,1]:[0,-136,1],hatY:D.hatY||0,bgm:id==='haruchi'?{src:'bgm/haruchi.mp3',gain:1.084,credit:'ハルチのBGM: ホワイトノイズ（Official髭男dism／Instrumental）'}:null,
  p:{...CH[0].p,dmg:D.p[0],reach:D.p[1],...(id==='haruchi'?{dur:28,on:9,off:13,stun:18,w:'ズバッ'}:{})},k:{...CH[0].k,dmg:D.k[0],reach:D.k[1]},
  pose:D.pose||((A,p)=>lunge(A,p)),s:D.s,x:D.x,over:D.over,inv:D.inv,vis:D.vis,armor:D.armor,tough:D.tough,rig:id==='yamig'?'gojo':id,draw:D.draw?D.draw:(f,P)=>eventBody(f,P,id,pic)})}
const chOf=id=>CH.findIndex(C=>C.id===id),GOJO=chOf('gojo'),foresight=f=>f.ch===GOJO&&f.act?.k==='s'&&f.act.t>=3&&f.act.t<=30;
/* ヨーカンの分身。本体とは別に動いて、本当にダメージを与える。18ダメージでこわれる */
function cloneTick(f){
 const q=f.cl;if(!q)return;f.fake=q.t;if(--q.t<=0||f.down||G.ph!=='fight'){burst(q.x,-60,12,['#fff','#5a4a50'],5);f.cl=null;f.fake=0;return}
 if(f.act&&f.act.k==='x'){q.vx=0;return}const o=nearTo(rivals(f),q.x);if(!o)return;const d=aim(o)-q.x,D=Math.abs(d);if(!q.a)q.face=d>=0?1:-1;
 if(q.a>0){q.a++;const kick=q.k==='k';if(q.a===(kick?13:10)&&(aim(o)-q.x)*q.face>-12&&D<80&&Math.abs(o.y)<72)hurt(f,o,{dmg:kick?6.5:4.6,stun:16,kb:3.5,nog:1,w:kick?'バシッ':'ペシッ'},o.x-q.face*18,o.y-80);if(q.a>26)q.a=0;q.vx=0}
 else{if(q.cd>0)q.cd--;q.vx=D>62?q.face*2.9:0;q.x=clamp(q.x+q.vx,42,W-42);q.walk+=Math.abs(q.vx)*.09;if(!q.cd){if(D<72){q.k=Math.random()<.6?'p':'k';q.a=1;q.cd=26;sfx.swing()}else if(D>170&&Math.random()<.02){G.shots.push({k:'crate',o:f,x:q.x+q.face*28,y:-40,vx:q.face*6,vy:-2,r:0,d:7});q.cd=110}}}
}
function cloneHurt(f,n){const q=f.cl;if(!q)return;q.hp-=n;q.a=0;q.cd=Math.max(q.cd,16);burst(q.x,-80,8,['#fff','#ffb07a'],5);sfx.hit();if(q.hp<=0){word(q.x,-140,'ボフッ','#ffd0a0',26);burst(q.x,-70,18,['#fff','#5a4a50','#ffb07a'],7);sfx.pop?.();f.cl=null;f.fake=0;if(G.mode==='ev')E.broke=(E.broke||0)+1}}
function cloneDraw(f){const q=f.cl;if(!q)return;const g=f.cf||(f.cf=fighter(f.ch,q.x,q.face));g.x=q.x;g.y=0;g.vx=q.vx;g.face=q.face;g.walk=q.walk;g.act=q.a>0?{k:q.k,t:q.a}:f.act&&f.act.k==='x'?{k:'x',t:f.act.t}:null;path('#35120d40',0,()=>c.ellipse(q.x,1,36,7,0,0,7));g.alt=f.alt;g.aim0=f.aim0;c.save();draw(g);c.restore()}

const STAND=300,SPUNCH={p:{dur:12,on:4,off:7,reach:108,dmg:.9,stun:9,kb:2.6,nog:1,gd:2,w:'ドッ'},k:{dur:19,on:7,off:11,reach:112,dmg:1.3,stun:14,kb:6,nog:1,gd:3,w:'ドカァッ'}},standX=f=>f.x+f.face*64;
/* ゲーム全体の速さ。WALK 歩き、JUMP/FALL ジャンプ（高さは同じまま滞空だけ短い）、QUICK は「何コマに1回、技・のけぞり・待ち時間を2コマぶん進めるか」 */
const WALK=1.15,JUMP=13.2,FALL=.84,QUICK=4,CUT=42,EGGFALL=.375;
/* ダッシュ：1回で DASHC 使い、DASHT コマのあいだ速く動く。ガードゲージ：空になるとガードブレイク（BREAK だけ動けない）。GBACK までたまると、またガードできる */
const DASHC=36,DASHT=11,DASHV=8.5,DASHUP=.3,BREAK=75,GBACK=30;
const BLIND=200,SEAL=150,MISS=.15; /* 必殺はガードを貫通。ガード中だけこの確率で必殺まるごとミス */
/* 飛び道具。hit が当たったときの処理、draw が絵 */
const fade=s=>clamp(1-(s.r-50)/480,.3,1),SHOT={
 egg:{r:34,R:9,move(s){s.vy+=EGGFALL;s.r+=.25;if(s.y>=0){s.dead=1;splat(s.x,-4)}},draw:s=>rotten(s.x,s.y,s.r),
  hit(s,o){splat(s.x,s.y);if(hurt(s.o,o,{dmg:6,stun:20,kb:4,w:'グチャッ'},s.x,s.y)==='hit'&&o.hp>0){o.poison=300;word(o.x,o.y-145,'毒！','#d9a4ff',34)}}},
 bul:{r:30,R:5,move(s){s.r+=Math.abs(s.vx);for(const e of G.shots)if(e.k==='egg'&&e.o!==s.o&&!e.dead&&Math.hypot(e.x-s.x,e.y-s.y)<26){e.dead=s.dead=1;splat(e.x,e.y);word(e.x,e.y-20,'パリン','#c8f0a0',22)}},draw:s=>{const k=.45+.55*fade(s);c.save();c.translate(s.x,s.y);c.scale(k,k);c.translate(-s.x,-s.y);bullet(s);c.restore()},
  hit(s,o){hurt(s.o,o,{dmg:3*fade(s),stun:14,kb:2.4*fade(s),w:'バンッ'},s.x,s.y)}},
 snp:{r:32,R:4,move(){},draw:s=>{const d=Math.sign(s.vx);c.strokeStyle='#ffd84a';c.lineWidth=4;c.lineCap='round';c.globalAlpha=.6;c.beginPath();c.moveTo(s.x-d*70,s.y);c.lineTo(s.x,s.y);c.stroke();c.globalAlpha=1;path('#e8c060',2.5,()=>c.ellipse(s.x,s.y,10,4,0,0,7))},hit(s,o){hurt(s.o,o,{dmg:8,stun:20,kb:6,w:'ズドンッ'},s.x,s.y)}},
 hwk:{r:30,R:10,move(s){if(s.y>=-8)s.dead=1},draw:s=>hawk(s.x,s.y,1,Math.sign(s.vx)||1,1),hit(s,o){hurt(s.o,o,{dmg:3.6,stun:14,kb:3,nog:1,w:'ザクッ'},s.x,s.y)}},
 gls:{r:24,R:7,env:1,move(s){s.vy+=.17;s.r+=.22;if(s.y>=-3){s.dead=1;burst(s.x,-4,5,['#d8f4ff','#fff'],3)}},draw:s=>{c.save();c.translate(s.x,s.y);c.rotate(s.r);path('#d8f4ffd0',2.5,()=>{c.moveTo(-11,7);c.lineTo(-3,-13);c.lineTo(12,3);c.lineTo(3,10);c.closePath()});c.restore()},hit(s,o){hurt(s.o,o,{dmg:3,stun:12,kb:2,env:1,w:'グサッ'},s.x,s.y)}},
 pip:{r:30,R:8,env:1,move(s){s.r+=.24*Math.sign(s.vx)},draw:s=>{c.save();c.translate(s.x,s.y);c.rotate(s.r);path('#a5582c',3,()=>c.roundRect(-34,-6,68,12,3));path('#7c3d1c',2.5,()=>c.roundRect(-38,-9,12,18,3));path('#7c3d1c',2.5,()=>c.roundRect(26,-9,12,18,3));c.fillStyle='#d98a4a';c.fillRect(-20,-4,16,3);c.fillRect(6,-4,9,3);c.restore()},hit(s,o){hurt(s.o,o,{dmg:4,stun:16,kb:4,env:1,w:'ガコンッ'},s.x,s.y)}},
 /* 落雷：r は出てからのコマ数。前ぶれの光が BOLT コマ続いてから落ち、近くにいる人みんなに当たる */
 thn:{r:-1,R:0,env:1,move(s){s.r++;if(s.r===BOLT){sfx.thun();if(!calm)G.shake=Math.max(G.shake,6);burst(s.x,-6,12,['#fff','#ffe76a','#b9a4ff'],7);for(const f of G.f)if(Math.abs(f.x-s.x)<40)hurt(f===G.f[0]?G.f[1]:G.f[0],f,{dmg:5,stun:22,kb:3,env:1,w:'バリバリッ'},f.x,f.y-90)}if(s.r>BOLT+16)s.dead=1},draw:s=>bolt(s)},
 wav:{r:44,R:40,vr:8,sup:1,move(s){s.r++},draw:s=>wave(s,1),hit(s,o){hurt(s.o,o,{dmg:6,stun:26,kb:1.5,sup:1,w:'ズオッ'},o.x,o.y-80)}},
 wvb:{r:46,R:44,vr:8,sup:1,move(s){s.r++},draw:s=>wave(s,1.25),hit(s,o){hurt(s.o,o,{dmg:11,stun:32,kb:13,up:9,sup:1,w:'ズドォン'},o.x,o.y-80)}}
};
const BOLT=48;
const LV=[{wait:25,atk:.35,def:.12},{wait:14,atk:.6,def:.42},{wait:8,atk:.85,def:.74},{wait:2,atk:1,def:.95}],LN=['よわい','ふつう','つよい','めちゃつよ'];

