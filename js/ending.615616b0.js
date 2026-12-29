/* ---------- 夢アモーレとエンディング ----------
   EXの最後。闇落ちアモーレを倒す → 闇が晴れて回復の粒が散る → 夢アモーレ → 倒れこみ、真実の鈴木 → 暗転して今までの場所を歩く（クレジット） → エピローグ。
   夢アモーレと真実の鈴木は、選べるキャラではないので CH の番号には入れず、CH.yume / CH.shin に置く（f.ch が文字になる）。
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
CH.yume={id:'yume',name:'夢アモーレ',col:'#b9a2ff',dark:'#7f6ac8',speed:3.5,tall:188,head:undefined,bust:[4,-122,1.6],cut:290,armor:1,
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
 const D=E.dream,p=G.f[0],m=fighter('yume',D.X,p.x>D.X?1:-1);Object.assign(m,{sd:1,ac:0,enter:0,hid:0,boss:1,lv:2.85,am:YAM,ga:40,name:'夢アモーレ',tk:1,pw:260,cd:60});m.hp=m.mx=m.show=YHP;m.ai.t=70;
 D.st='boss';E.foes=[m];E.q=[];E.wi=3;E.ph='wave';E.t=0;E.mid=true;PWC[8]='#ff9ccf';E.ban={t:0,n:'夢アモーレ',ch:'yume'};sfx.sup();burst(m.x,-110,46,DC,12);evTalk(D9('dr2'))}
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
function finReplay(){dreamAt();E.replay=1;E.bg='campus';E.dream={st:'boss',t:0,orbs:[]};const m=fighter('yume',660,-1);Object.assign(m,{sd:1,ac:0,boss:1,hid:0,enter:0,name:'夢アモーレ'});m.hp=0;m.mx=YHP;m.show=0;E.foes=[m];finStart()}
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

