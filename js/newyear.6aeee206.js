/* ---------- 3日間おみくじチャレンジ（2027年 1/1〜1/3） ----------
   1日1回。日は日本時間の0時に変わる。一度出た運勢は、次の日からは出ない（残りの確率を、割合はそのままで100%に広げる）。
   結果は「番号と日付」から計算するので、開き直しても、別の端末でも、同じ結果になる。引いた印は bag.got の om:日運勢 */
const OMI=[
 {n:'大吉',p:5,t:12,c:'#d9261c',w:['出る技、ぜんぶ当たる年','金のたまごが、こちらを見ています']},
 {n:'吉',p:15,t:10,c:'#c9481c',w:['守れば勝てる。攻めても勝てる','いい相手と、いい試合ができそう']},
 {n:'中吉',p:25,t:8,c:'#a8641a',w:['ダッシュの向きに、福あり','2回目の必殺が、よく効きます']},
 {n:'小吉',p:25,t:5,c:'#5c7a24',w:['小さな一発の積み重ねが大事','カケラが、よくたまります']},
 {n:'末吉',p:20,t:3,c:'#2f6f7d',w:['あとから、じわじわ来るタイプ','最後の1ミリで、ひっくり返せます']},
 {n:'凶',p:10,t:1,c:'#4a4460',w:['ここが底。あとは上がるだけ','ガードを上げて、寝て待ちましょう']}];
const omiDay=()=>Math.floor((Date.now()-NY27.start)/864e5),omiGot=d=>{const k=Object.keys(bag.got).find(k=>k.startsWith('om:'+d));return k?+k[4]:-1},omiLeft=d=>OMI.map((o,i)=>i).filter(i=>![0,1,2].some(x=>x!==d&&omiGot(x)===i));
const omiReady=()=>omiOn()&&omiGot(omiDay())<0;
/* 今日の、残りの確率（%） */
function omiOdds(d){const l=omiLeft(d),s=l.reduce((a,i)=>a+OMI[i].p,0);return OMI.map((o,i)=>l.includes(i)?o.p/s*100:0)}
function omiRnd(d,q=''){let h=2166136261;for(const ch of`${RK.me[0]}|omi27|${d}${q}`)h=Math.imul(h^ch.charCodeAt(0),16777619);h=Math.imul(h^h>>>16,2246822507);h=Math.imul(h^h>>>13,3266489909);return((h^h>>>16)>>>0)/4294967296}
function omiPick(d){const o=omiOdds(d);let x=omiRnd(d)*100;for(let i=0;i<o.length;i++)if(o[i]&&(x-=o[i])<0)return i;return omiLeft(d).at(-1)}
/* ph：0 まだ、1 演出中、2 結果。t は演出のコマ */
const OM={ph:0,t:0,r:-1,d:0,ps:[],mv:0,sh:0};
const OT={shake:88,out:112,open:150,show:176};
function omiOpen(){if(!omiOn())return;audio();sfx.ok();OM.d=omiDay();OM.r=omiGot(OM.d);OM.ph=OM.r<0?0:2;OM.t=OM.r<0?0:999;OM.ps=[];OM.mv=OM.ph?1:0;omiDraw();show('omi')}
function omiDraw(){const d=OM.d,o=omiOdds(d),R=OMI[OM.r],on=OM.ph;$('omi').className='scr ph'+on;
 $('omd').innerHTML=[0,1,2].map(i=>{const g=omiGot(i),hide=i===d&&on===1;return`<li class="${i===d?'now':''}${g>=0&&!hide?' ok':''}"><small>1/${i+1}</small><b>${g>=0&&!hide?OMI[g].n:i<d?'お休み':i===d?'きょう':'まだ'}</b></li>`}).join('');
 $('omt').innerHTML='<h3>きょうの運勢</h3><ul>'+OMI.map((q,i)=>`<li class="${o[i]?'':'no'}"><b style="color:${q.c}">${q.n}</b><span>${TKI(0)}${q.t}枚${i?'':'＋2027年フレーム'}</span><i>${o[i]?o[i].toFixed(1)+'%':'出ました'}</i></li>`).join('')+'</ul><p>1日1回、1/3まで。出た運勢は、次の日から出ません</p>';
 $('omgo').hidden=on!==0;$('omok').hidden=on!==2;$('omback').hidden=on===1;
 $('omr').innerHTML=on===2&&R?`${R.n}！ ${TKI(0)}通常チケット <b>+${R.t}枚</b>${OM.r?'':'　<b>2027年フレーム</b>'}<small>${d<2?`あしたも引けます（あと${2-d}回）`:'3日間、ありがとうございました'}</small>`:''}
$('omgo').onclick=()=>{if(G.scr!=='omi'||OM.ph||!omiOn())return;audio();const d=omiDay();OM.d=d;if(omiGot(d)>=0)return omiOpen();
 /* 押したときに受け取りまで済ませる。途中で閉じても、なくならない */
 const i=OM.r=omiPick(d);bag.got['om:'+d+i]=1;bag.tk=Math.min(9999,bag.tk+OMI[i].t);if(!i&&!bag.own.includes('ny27f')){bag.own.push('ny27f');bag.ac=onAc(bag.ac,NYF)}keepBag();$('toast').hidden=true;OM.ph=1;OM.t=0;OM.ps=[];omiDraw();duck(.35);sfx.ok()};
$('omi').onclick=e=>{if(OM.ph===1&&OM.t>20&&OM.t<OT.open&&!e.target.closest('button'))OM.t=OT.open};
$('omback').onclick=$('omok').onclick=()=>{sfx.cur();title()};
$('mom').onclick=()=>omiOpen();
sfx.kara=()=>{noise(.045,1500+Math.random()*900,.3);tone(520+Math.random()*160,300,.05,'triangle',.12)};sfx.don=(v=1)=>{tone(120,42,.5,'sine',.5*v);noise(.14,420,.4*v)};sfx.suzu=()=>{for(let i=0;i<7;i++)tone(2300+Math.random()*900,2100,.09,'triangle',.05,i*.055)};
function omiTick(){G.frame++;const t=++OM.t,S=OM;S.mv+=((S.ph?1:0)-S.mv)*.1;S.sh*=.86;for(const p of S.ps){p.t++;p.x+=p.vx;p.y+=p.vy;p.vy+=p.g;p.vx*=.985;p.r+=p.s}S.ps=S.ps.filter(p=>p.t<p.life);
 if(S.ph!==1)return;const T=OT,R=S.r;
 if(t===4)sfx.suzu();if(t>14&&t<T.shake&&t%(t<50?8:5)===0)sfx.kara();if(t===T.shake+6)sfx.pop();if(t===T.out+2){sfx.don(.7);S.sh=Math.max(S.sh,4)}if(t===T.open)noise(.32,2600,.3);
 if(t===T.show){const n=R===0?90:R<3?44:R<5?16:0,C=['#e0301f','#fffaf0','#ffcf3a','#ff9ab0'];sfx.don(1.2);R===0?(sfx.fan2||sfx.fan)():R<3?sfx.fan():R<5?sfx.get():tone(330,160,.5,'triangle',.18,.1);S.sh=R===0?13:R<3?7:4;if(!calm)for(let i=0;i<n;i++)S.ps.push({x:0,y:-10,vx:rnd(-9,9),vy:rnd(-11,-2),g:.2,r:rnd(0,6),s:rnd(-.2,.2),t:0,life:110+Math.random()*70,col:C[i%4],z:rnd(.8,1.7)})}
 if(R===0&&t>T.show&&t<T.show+80&&t%16===0){sfx.hsm?.(1);S.fw=(S.fw||0)+1}
 if(t>=T.show+64){S.ph=2;omiDraw();if(kbNav.on)navFocus($('omok'))}}
/* 初日の出と鳥居 */
function omiSky(t){const{VW,VH}=G,X=VW/2,hz=VH*.66,k=VH/330,sy=hz-26*k-Math.sin(Math.min(1,t/400)*1.57)*22*k;
 c.fillStyle=grad(0,hz,'#1b2350','#6b3a78','#f0704a','#ffd07a');c.fillRect(-30,-30,VW+60,hz+31);uiRays(X,sy,VW,18,'#ffe9a82c',G.frame*.0016);uiGlow(X,sy,190*k,'#fff0b0',.85);ball2(X,sy,38*k,'#fff6d8');
 for(let i=0;i<26;i++){const q=(i*.618034)%1;c.globalAlpha=.25+.45*Math.abs(Math.sin(G.frame*.02+i));c.fillStyle='#fff';c.fillRect(q*VW,(i*.271%1)*hz*.4,1.6,1.6)}c.globalAlpha=1;
 for(const[o,h,q]of[[0,.2,'#7a3b62'],[.5,.13,'#4d2549']]){c.fillStyle=q;c.beginPath();c.moveTo(-30,hz+2);for(let i=0;i<=16;i++){const x=i/16*(VW+60)-30,a=Math.abs(i/16-.5)*2;c.lineTo(x,hz-(Math.sin(i*1.9+o*7)*.35+.65)*h*VH*(.25+a))}c.lineTo(VW+30,hz+2);c.fill()}
 c.fillStyle=grad(hz,VH,'#b8485a','#2c1838');c.fillRect(-30,hz,VW+60,VH-hz+30);c.fillStyle='#ffe2a0';for(let i=0;i<13;i++){const y=hz+3+i*i*.55*k,w=(36+i*9)*k*(1+.12*Math.sin(G.frame*.05+i*1.7));c.globalAlpha=.6-i*.04;c.fillRect(X-w/2+Math.sin(G.frame*.03+i)*4,y,w,2.2*k)}c.globalAlpha=1;
 /* 鳥居 */
 const z=1.5*k;c.save();c.translate(X,VH*.86);c.scale(z,z);for(const d of[-1,1]){path('#b3231a',3.5,()=>{c.moveTo(d*92-8,0);c.lineTo(d*80-7,-150);c.lineTo(d*80+7,-150);c.lineTo(d*92+8,0);c.closePath()});box(d*92-13,-9,26,12,'#2a1a26',3)}box(-104,-122,208,13,'#c92a1e',3.5);box(-9,-146,18,26,'#c92a1e',3);path('#d8342a',3.5,()=>{c.moveTo(-122,-152);c.quadraticCurveTo(0,-140,122,-152);c.lineTo(126,-166);c.quadraticCurveTo(0,-153,-126,-166);c.closePath()});path('#2a1a26',3.5,()=>{c.moveTo(-130,-165);c.quadraticCurveTo(0,-152,130,-165);c.lineTo(135,-176);c.quadraticCurveTo(0,-161,-135,-176);c.closePath()});
 c.lineCap='round';for(const[w,q]of[[11,INK],[7,'#e9c77a']]){c.strokeStyle=q;c.lineWidth=w;c.beginPath();c.moveTo(-80,-112);c.quadraticCurveTo(0,-88,80,-112);c.stroke()}for(const[x,y]of[[-52,-99],[-18,-94],[18,-94],[52,-99]])path('#fff',1.8,()=>{const s=Math.sin(G.frame*.04+x)*2;c.moveTo(x-5,y);c.lineTo(x+5,y);c.lineTo(x+1+s,y+9);c.lineTo(x+9+s,y+9);c.lineTo(x+1+s*1.6,y+21);c.lineTo(x+1+s,y+13);c.lineTo(x-6+s,y+12);c.closePath()});c.restore();
 const g=VH*.86;c.fillStyle=grad(g-4,VH,'#8a5a44','#3a2030');c.fillRect(-30,g-4,VW+60,VH-g+40);c.fillStyle='#ffd9a040';for(let i=0;i<5;i++)c.fillRect(-30,g+i*i*2.6*k,VW+60,1.4)}
const ball2=(x,y,r,q)=>{c.fillStyle=q;c.beginPath();c.arc(x,y,r,0,7);c.fill()};
/* おみくじ箱。out は棒の出かた 0〜1 */
function omiBox(out,col){if(out>0){c.save();c.translate(0,-88-out*46);box(-5,-6,10,62,'#f0d49a',2.6);c.fillStyle=col;c.fillRect(-3.5,-3,7,12);c.restore()}
 path('#7e3a1e',3.6,()=>{c.moveTo(-34,-84);c.lineTo(-20,-93);c.lineTo(20,-93);c.lineTo(34,-84);c.lineTo(34,0);c.lineTo(20,9);c.lineTo(-20,9);c.lineTo(-34,0);c.closePath()});path('#c06a34',2.4,()=>{c.moveTo(-20,-76);c.lineTo(20,-76);c.lineTo(20,9);c.lineTo(-20,9);c.closePath()});path('#a4552a',2.4,()=>{c.moveTo(20,-76);c.lineTo(34,-84);c.lineTo(34,0);c.lineTo(20,9);c.closePath()});path('#8f4722',2.4,()=>{c.moveTo(-20,-76);c.lineTo(-34,-84);c.lineTo(-34,0);c.lineTo(-20,9);c.closePath()});path('#d8854a',2.6,()=>{c.moveTo(-34,-84);c.lineTo(-20,-93);c.lineTo(20,-93);c.lineTo(34,-84);c.lineTo(20,-76);c.lineTo(-20,-76);c.closePath()});path('#2a1218',0,()=>c.ellipse(0,-85,7,3.6,0,0,7));
 box(-13,-66,26,62,'#fff6dc',2.4);const s=['お','み','く','じ'];for(let i=0;i<4;i++)txt(s[i],0,-52+i*14.5,13.5,'#b3231a','center',0);c.fillStyle='#e0301f';c.fillRect(-34,-24,14,6);c.fillRect(20,-24,14,6)}
/* 紙の上の細かい字（ふちどりなし） */
const omTx=(s,x,y,z,col,w=1e4)=>{const F=q=>`800 ${q}px "M PLUS Rounded 1c",sans-serif`;c.font=F(z);const m=c.measureText(s).width;if(m>w)c.font=F(z*w/m);c.fillStyle=col;c.textAlign='center';c.fillText(s,x,y)};
function omiScene(){const S=OM,T=OT,t=S.ph===0?0:S.t,{VW,VH}=G,k=Math.min(VH/330,VW/430),wide=VW>VH*1.25,X=lerp(wide?VW*.3:VW/2,VW/2,S.mv),fl=VH*(wide?lerp(.755,.9,S.mv):.62),R=OMI[S.r];
 c.save();if(S.sh>.4&&!calm)c.translate(rnd(-S.sh,S.sh),rnd(-S.sh,S.sh)*.7);omiSky(S.ph?400:S.t);
 for(let i=0;i<22;i++){const q=(i*.29+G.frame*.0016*(1+i%3*.4))%1,x=((i*.618034)%1)*VW+Math.sin(G.frame*.018+i*2)*22;c.save();c.translate(x,q*(VH+20)-10);c.rotate(G.frame*.03+i);c.scale(1,Math.cos(G.frame*.05+i));c.globalAlpha=.85*Math.sin(q*3.14);c.fillStyle=i%3?'#ffb9c8':'#ffdf7a';c.beginPath();c.ellipse(0,0,4.6*k,2.6*k,0,0,7);c.fill();c.restore()}c.globalAlpha=1;
 if(S.ph&&t>T.shake){const d=clamp((t-T.shake)/40,0,1);c.fillStyle=`rgba(30,8,24,${.42*d})`;c.fillRect(-30,-30,VW+60,VH+60)}
 if(t<T.open+10){const sh=S.ph===1&&t<T.shake?clamp(t/20,0,1):0,z=lerp(wide?1.42:1.75,1.75,S.mv)*k,tip=S.ph===1?ease(t-T.shake,14):0,j=sh*Math.sin(t*(t<50?.8:1.15))*(calm?.05:.2),o=S.ph===1?ease(t-T.shake-6,16):0,a=1-clamp((t-T.open+4)/12,0,1);c.save();c.globalAlpha=a;path('#0005',0,()=>c.ellipse(X,fl+10*k,72*k,10*k,0,0,7));c.translate(X+j*70*k,fl-Math.abs(j)*60*k-tip*10*k+(S.ph?0:-Math.abs(Math.sin(G.frame*.045))*5*k));c.rotate(j+tip*.0);c.scale(z,z);omiBox(o,R?R.c:'#d9261c');c.restore();c.globalAlpha=1}
 if(R&&S.ph&&t>=T.out){const Y=VH*(wide?.482:.4),e=ease(t-T.out,26),op=ease(t-T.open,20),w=lerp(16,134,op)*k,h=lerp(32,206,clamp(e,0,1)*.2+op*.8)*k,y=lerp(fl-160*k,Y,e);
  if(t>=T.show-6){const u=t-T.show;c.save();if(S.r<3){uiRays(X,Y,VW,S.r?14:22,S.r===0?'#ffe27a66':'#ffd9a03a',G.frame*.004);uiGlow(X,Y,250*k,S.r===0?'#ffd24a':'#ffc89a',.8)}if(u<26&&u>=0)for(let i=0;i<2;i++){const r=(u*11+i*46)*k;c.globalAlpha=clamp(1-u/26,0,1);c.strokeStyle='#fff';c.lineWidth=6*k;c.beginPath();c.arc(X,Y,r,0,7);c.stroke()}c.restore()}
  c.save();c.translate(X,y);c.rotate((1-op)*-.5);path('#0004',0,()=>c.rect(-w+6*k,-h/2+8*k,w*2,h));path('#fffaf0',4*k,()=>c.rect(-w,-h/2,w*2,h));
  if(op>.2){c.save();c.beginPath();c.rect(-w,-h/2,w*2,h);c.clip();c.strokeStyle=R.c;c.lineWidth=2.6*k;c.strokeRect(-w+8*k,-h/2+8*k,w*2-16*k,h-16*k);c.lineWidth=1*k;c.strokeRect(-w+13*k,-h/2+13*k,w*2-26*k,h-26*k);omTx('令和九年　ひつじ年　おみくじ',0,-h/2+28*k,11.5*k,'#7a4a3a');
   if(t>=T.show-8){const v=clamp((t-T.show+8)/9,0,1),z=lerp(3.2,1,v*v);c.save();c.globalAlpha=v;c.translate(0,7*k);c.scale(z,z);const q=R.n.length>1?74*k:84*k;txt(R.n,0,0,q,R.c,'center',0);c.restore();
    const a=ease(t-T.show-12,16);if(a>0){c.globalAlpha=a;const L=OMI[S.r].w[omiRnd(S.d,'w')*2|0],C=CH[omiRnd(S.d,'c')*Math.min(CH.length,24)|0];c.fillStyle=R.c;c.fillRect(-70*k,22*k,140*k,1.6*k);omTx(L,0,45*k,15*k,'#4a2018',w*2-40*k);omTx('ラッキーキャラ：'+C.name,0,72*k,13*k,'#7a4a3a',w*2-40*k);c.globalAlpha=1}}
   c.restore()}
  c.restore();
  if(S.r===5&&t>T.show){c.save();c.translate(X+w*.86,Y-h*.42);const b=Math.sin(G.frame*.08)*3;c.translate(0,b);c.scale(k*1.1,k*1.1);woolly();c.restore()}
  if(!S.r&&t>T.show+30){const q=ease(t-T.show-30,14),z=lerp(2.4,1,q)*k;c.save();c.globalAlpha=q;c.translate(X+(wide?w+66*k:0),wide?Y-6*k:Y+h/2+36*k);c.rotate(.07);c.scale(z,z);const n=faces[G.pick[0]];c.drawImage(n,-34,-34,68,68);nyFrame(-34,-34,68,68);txt('2027年フレーム',0,56,14,'#fff6c0','center',5);c.restore()}
  if(t>T.show-2&&t<T.show+9){c.fillStyle=`rgba(255,255,255,${(calm?.35:.85)*(1-(t-T.show+2)/11)})`;c.fillRect(-30,-30,VW+60,VH+60)}
  for(const p of S.ps){c.save();c.globalAlpha=clamp((p.life-p.t)/18,0,1);c.translate(X+p.x*k*1.5,Y+p.y*k*1.3);c.rotate(p.r);c.scale(1,Math.cos(p.t*.13));c.fillStyle=p.col;c.fillRect(-5*p.z,-3*p.z,10*p.z,6*p.z);c.restore()}}
 c.restore();if(S.ph===1&&t>24&&t<T.open)txt('タップで早送り',G.sl+16,VH-14,13,'#fffaf0b0','left',4)}
/* 時刻が来たら、開いたままの画面にも出す。1日1回、はじめるときに自動で開く */
nyOpen();
{let was='';const see=()=>{const o=nyOpen(),k=omiOn()+'|'+omiReady();if(o&&G.scr==='gacha'){gacha();if(!$('items').hidden)itemsDraw()}if(k!==was){was=k;omiBtn();if(G.scr==='title')badges()}if(G.scr==='omi'&&OM.ph!==1&&(!omiOn()||OM.d!==omiDay()))omiOn()?omiOpen():title()};every(1,see);setTimeout(see,0)}
function omiBtn(){const on=omiOn();$('mom').hidden=!on;$('modes').classList.toggle('om',on);$('mom').querySelector('small').textContent=omiReady()?'きょうの分が引けます':'また、あした';const i=$('mom').querySelector('i');i.hidden=!omiReady();i.textContent='1'}
$('tap').addEventListener('click',()=>setTimeout(()=>{let d='';try{d=localStorage.eggomi}catch(e){}if(G.scr!=='title'||mmOn||!omiReady()||d===String(omiDay()))return;try{localStorage.eggomi=omiDay()}catch(e){}omiOpen()},900));
/* ---------- お正月の予告 ---------- 1/1 になるまで、ゲームを開くたびに1回だけ出す。右上の×か、まわりを押すと閉じる。中身はばらさない */
const AD27={seen:false,z:0,at:0};
function adOpen(){AD27.seen=true;$('ad').hidden=false;adLoop()}
function adClose(){$('ad').hidden=true;cancelAnimationFrame(AD27.z)}
$('adx').onclick=()=>{audio();sfx.cur();adClose()};$('ad').onclick=e=>{if(e.target===$('ad'))adClose()};
function adLoop(){if($('ad').hidden)return;AD27.z=requestAnimationFrame(adLoop);const now=performance.now();if(document.hidden||now-AD27.at<(calm?900:32))return;AD27.at=now;adDraw(now/1000)}
function adDraw(t){const o=c,g={VW:G.VW,VH:G.VH,frame:G.frame},w=G.VW=600,h=G.VH=330;c=$('adc').getContext('2d');c.setTransform(2,0,0,2,0,0);c.lineJoin=c.lineCap='round';G.frame=t*60|0;try{
 omiSky(400);c.fillStyle='#2a0a2c66';c.fillRect(0,0,w,h);
 for(let i=0;i<26;i++){const q=(i*.29+t*.07*(1+i%3*.4))%1;c.save();c.translate((i*.618034%1)*w+Math.sin(t+i*2)*18,q*(h+20)-10);c.rotate(t*1.6+i);c.scale(1,Math.cos(t*2.6+i));c.globalAlpha=.9*Math.sin(q*3.14);c.fillStyle=['#ffb9c8','#ffdf7a','#fff'][i%3];c.beginPath();c.ellipse(0,0,5,3,0,0,7);c.fill();c.restore()}
 txt('1/1 0:00',w/2,96,72+Math.sin(t*2.4)*1.6,'#ffe27a','center',13);txt('お正月、はじまる。',w/2,152,42,'#fffaf0','center',11);
 path('#a3170bf0',2.5,()=>c.roundRect(w/2-190,170,380,34,17));omTx('3日間、毎日ひらくと… いいことが？',w/2,193,17,'#fff6c0',360);
 /* 中身のわからない、おたのしみ3つ */
 for(let i=0;i<3;i++){const x=w/2+(i-1)*104,b=Math.max(0,Math.sin(t*3-i*.7))*9;c.save();c.translate(x,280-b);path('#0004',0,()=>c.ellipse(0,20+b,34,5,0,0,7));path('#d8342a',3,()=>c.roundRect(-30,-26,60,44,6));path('#ffcf3a',2.4,()=>c.rect(-6,-26,12,44));path('#e84a3a',3,()=>c.roundRect(-34,-36,68,14,5));for(const d of[-1,1])path('#ffcf3a',2.4,()=>c.ellipse(d*11,-43,11,6.5,d*.45,0,7));txt('？',0,7,30,'#fffaf0','center',7);c.restore()}
 c.save();c.translate(w-66,302-Math.abs(Math.sin(t*2.7))*11);c.scale(-1.35,1.35);woolly();c.restore();
 const s=Math.max(0,Math.ceil((NY27.start-Date.now())/1000)),n=v=>String(v).padStart(2,'0');omTx(`あと ${Math.floor(s/3600)}:${n(Math.floor(s/60)%60)}:${n(s%60)}`,74,310,17,'#fff6c0')
 }finally{Object.assign(G,g);c=o}}
every(1,()=>{if(!$('ad').hidden&&(nyOn()||G.scr!=='title'))return adClose();if(!AD27.seen&&!nyOn()&&G.scr==='title'&&touched&&!mmOn&&!net&&!$('title').classList.contains('wait'))adOpen()});
