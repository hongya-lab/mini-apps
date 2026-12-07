'use strict';
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const VER='2.1';

/* =====================================================================
   데이터
   ===================================================================== */
const EL=['fire','water','grass','light','dark'];
const ELNAME={fire:'불',water:'물',grass:'풀',light:'빛',dark:'어둠',heart:'하트'};
const STRONG={fire:'grass',grass:'water',water:'fire',light:'dark',dark:'light'};
const WEAK=el=>EL.filter(x=>STRONG[x]===el);
const TRIBE={beast:'야수',spirit:'정령',mystic:'신비'};
const STM=[1,1.6,2.5],EVO={N:[3,6],R:[2,4],SR:[1,3],SSR:[1,2]},EVOST=[5,20],RARM={N:1,R:1.5,SR:2.5,SSR:4},RARI={N:0,R:1,SR:2,SSR:3};
const C=(id,spr,names,rar,el,tribe,fx,val,fly)=>({id,spr,names,rar,el,tribe,fx,val,fly:!!fly});
const COMPS=[
 C('c1','ember',['불씨','불꽃','화염정령'],'N','fire','spirit','dmg',8,1),
 C('c2','drop',['물방울','물보라','파도정령'],'N','water','spirit','dmg',8),
 C('c3','sprout',['새싹','풀잎','숲의정령'],'N','grass','spirit','dmg',8),
 C('c4','firefly',['반딧불','등불벌레','별빛나방'],'N','light','spirit','dmg',8,1),
 C('c5','shade',['그림자','어스름','밤그림자'],'N','dark','spirit','dmg',8),
 C('c6','mouse',['동전쥐','금화쥐','보물쥐왕'],'N','light','beast','gold',8),
 C('c7','fox',['화염여우','불꽃여우','구미호'],'R','fire','beast','dmg',16),
 C('c8','turtle',['파도거북','해류거북','현무'],'R','water','beast','dmg',16),
 C('c9','deer',['숲사슴','큰뿔사슴','숲의 왕'],'R','grass','beast','dmg',16),
 C('c10','rabbit',['달토끼','달빛토끼','옥토끼'],'R','light','beast','crit',4),
 C('c11','owl',['밤올빼미','달밤부엉이','현자부엉이'],'R','dark','beast','dmg',16),
 C('c12','bear',['방패곰','강철곰','수호대장곰'],'R','grass','beast','hp',15),
 C('c13','lava',['용암거인','화산거인','염제'],'SR','fire','spirit','dmg',30),
 C('c14','whale',['심해고래','대왕고래','해신'],'SR','water','beast','dmg',30),
 C('c15','treant',['고목정령','천년고목','숲의 어머니'],'SR','grass','spirit','dmg',30),
 C('c16','toad',['황금두꺼비','복두꺼비','재물두꺼비'],'SR','light','beast','gold',25),
 C('c17','fairy',['치유요정','은빛요정','생명의 요정'],'SR','water','mystic','heal',40,1),
 C('c21','unicorn',['빛뿔망아지','유니콘','성광천마'],'SR','light','beast','dmg',30),
 C('c22','reaper',['꼬마사신','밤의 사신','명계의 왕'],'SR','dark','mystic','dmg',30,1),
 C('c18','dragon',['태양룡','홍염룡','태양신룡'],'SSR','fire','mystic','all',25),
 C('c19','witch',['별의 마녀','은하 마녀','우주의 마녀'],'SSR','dark','mystic','skill',100),
 C('c20','child',['세계수의 아이','세계수의 딸','세계수의 화신'],'SSR','grass','spirit','hp',40)
];
const CMAP=Object.fromEntries(COMPS.map(c=>[c.id,c]));
const FXN={dmg:c=>ELNAME[c.el]+' 룬 피해',all:()=>'모든 피해',gold:()=>'골드 획득',hp:()=>'최대 체력',heal:()=>'회복량',skill:()=>'필살기 피해',crit:()=>'치명타 확률',critd:()=>'치명타 피해',charge:()=>'필살기 충전'};
const ELSYN=[0,0,20,50,100];
const TRIBESYN={beast:{fx:'hp',v:[0,0,15,30,50]},spirit:{fx:'crit',v:[0,0,5,10,18]},mystic:{fx:'charge',v:[0,0,20,40,70]}};
const BONDS=[
 {name:'불의 계보',ids:['c1','c7','c13','c18'],fx:'dmg',el:'fire',val:30},
 {name:'깊은 바다',ids:['c2','c8','c14'],fx:'dmg',el:'water',val:30},
 {name:'숲의 수호자',ids:['c9','c12','c15','c20'],fx:'heal',val:40},
 {name:'달밤 친구',ids:['c10','c11'],fx:'critd',val:50},
 {name:'황금 콤비',ids:['c6','c16'],fx:'gold',val:40},
 {name:'빛과 어둠',ids:['c21','c22'],fx:'all',val:25},
 {name:'별과 요정',ids:['c17','c19'],fx:'charge',val:40}];
const MISSIONS=[
 {id:'runes',name:'룬 150개 없애기',goal:150,gem:20},{id:'kills',name:'적 15마리 처치',goal:15,gem:20},
 {id:'boss',name:'보스 2번 처치',goal:2,gem:30},{id:'long',name:'6개 이상 잇기 5번',goal:5,gem:20},
 {id:'special',name:'특수 룬 3번 터뜨리기',goal:3,gem:30},{id:'summon',name:'동료 소환 1번',goal:1,gem:20},
 {id:'upgrade',name:'강화·레벨업 10번',goal:10,gem:20},{id:'slot',name:'슬롯 원정 웨이브 3번 넘기',goal:3,gem:20}];
const ATT=[{gem:100},{goldMin:30},{stone:3},{gem:150},{ticket:1},{stone:5},{gem:300,ticket:1}];
const MONS=[['slime','슬라임'],['bat','박쥐',1],['mushroom','버섯'],['golem','골렘'],['ghost','유령',1],['wolf','늑대'],['lizard','도마뱀'],['crab','게'],['cactus','선인장'],['jelly','해파리',1]];
const BOSSES=[['demon','마왕'],['dragon','고룡']];

/* =====================================================================
   저장
   ===================================================================== */
const KEY='runechain_v2';
const defState=()=>({v:2,gold:0,gems:300,stones:0,tickets:0,stage:1,best:1,up:{atk:0,hp:0,crit:0,gold:0},comps:{},team:[],pity:0,last:Date.now(),snd:true,bgm:true,tut:{},daily:{date:'',cnt:{},claimed:{},chest:false},att:{last:'',day:0}});
let S=defState(),MIGRATED=false;
(function(){try{
 const raw=localStorage.getItem(KEY);
 if(raw){const o=JSON.parse(raw),d=defState();S=Object.assign(d,o);S.up=Object.assign(defState().up,o.up||{});S.tut=o.tut||{};S.daily=o.daily||d.daily;S.att=o.att||d.att;S.comps=o.comps||{}}
 else{const old=JSON.parse(localStorage.getItem('runechain_v1')||'null');
  if(old&&(old.stage>1||old.gold>0)){S.gold=old.gold||0;S.gems=(old.gems||0)+300;S.stage=old.stage||1;S.best=old.best||1;S.up.atk=old.atkLv||0;S.up.hp=old.hpLv||0;S.pity=old.pity||0;S.snd=old.snd!==false;
   for(const id in old.owned||{})if(CMAP[id])S.comps[id]={lv:1,st:1,sh:Math.max(0,old.owned[id]-1)};
   S.team=(old.team||[]).slice(0,3);S.tut.intro=1;MIGRATED=true}}
}catch(e){}
 S.team=(S.team||[]).filter(id=>S.comps[id]&&CMAP[id]);
})();
let WIPED=false;
function save(){if(WIPED)return;S.last=Date.now();try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}}
const today=()=>{const d=new Date();return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()};
function ensureDaily(){if(S.daily.date!==today())S.daily={date:today(),cnt:{},claimed:{},chest:false}}
function bump(k,n){ensureDaily();S.daily.cnt[k]=(S.daily.cnt[k]||0)+(n||1);badges()}

/* =====================================================================
   수치
   ===================================================================== */
let T=null;
function cval(c,d){d=d||S.comps[c.id]||{lv:1,st:1};return Math.round(c.val*STM[d.st-1]*(1+.08*(d.lv-1)))}
function calcTeam(){
 const t={dmg:{fire:0,water:0,grass:0,light:0,dark:0,heart:0},all:0,gold:0,hp:0,heal:0,skill:0,crit:0,critd:0,charge:0,syn:[]};
 const add=(fx,el,v)=>{if(fx==='dmg')t.dmg[el]+=v;else t[fx]+=v};
 const mem=S.team.map(id=>CMAP[id]).filter(Boolean);
 mem.forEach(c=>add(c.fx,c.el,cval(c)));
 const ec={},tc={};mem.forEach(c=>{ec[c.el]=(ec[c.el]||0)+1;tc[c.tribe]=(tc[c.tribe]||0)+1});
 for(const el in ec)if(ec[el]>=2){const v=ELSYN[ec[el]];t.dmg[el]+=v;t.syn.push({name:`${ELNAME[el]} 공명 ${ec[el]}`,desc:`${ELNAME[el]} 룬 피해 +${v}%`})}
 const kinds=Object.keys(ec).length;
 if(kinds>=4){t.all+=25;t.syn.push({name:'무지개 4',desc:'모든 피해 +25%'})}else if(kinds>=3){t.all+=10;t.syn.push({name:'무지개 3',desc:'모든 피해 +10%'})}
 for(const tr in tc)if(tc[tr]>=2){const y=TRIBESYN[tr],v=y.v[tc[tr]];add(y.fx,null,v);t.syn.push({name:`${TRIBE[tr]} ${tc[tr]}`,desc:`${FXN[y.fx]()} +${v}%`})}
 BONDS.forEach(b=>{if(b.ids.filter(id=>S.team.includes(id)).length>=2){add(b.fx,b.el,b.val);t.syn.push({name:b.name,desc:`${FXN[b.fx](b)} +${b.val}%`})}});
 T=t}
const atk=()=>Math.round(10*Math.pow(1.1,S.up.atk));
const maxHp=()=>Math.round(100*Math.pow(1.1,S.up.hp)*(1+T.hp/100));
const critRate=()=>Math.min(75,5+S.up.crit+T.crit);
const goldMult=()=>1+(T.gold+S.up.gold*2)/100;
const UPCOST={atk:l=>Math.round(20*Math.pow(1.13,l)),hp:l=>Math.round(20*Math.pow(1.13,l)),crit:l=>Math.round(100*Math.pow(1.35,l)),gold:l=>Math.round(80*Math.pow(1.3,l))};
const UPMAX={atk:1e9,hp:1e9,crit:45,gold:50};
const lvCost=(c,lv)=>Math.round(25*RARM[c.rar]*Math.pow(1.15,lv-1));
const isBoss=s=>s%5===0,isBig=s=>s%10===0;
const goldFor=s=>Math.round(15*Math.pow(1.16,s-1)*(isBig(s)?6:isBoss(s)?4:1));
const areaOf=s=>Math.floor((s-1)/10)%AREAS.length;
const slots=()=>S.best>10?4:3;
const idleRate=()=>Math.round(goldFor(Math.max(1,S.best-1))*.4*goldMult());
const canEvolve=c=>{const d=S.comps[c.id];return!!d&&d.st<3&&d.lv>=d.st*10&&d.sh>=EVO[c.rar][d.st-1]&&S.stones>=EVOST[d.st-1]};
function fmt(n){n=Math.floor(n);if(n<1e4)return n.toLocaleString();if(n>=1e20)return n.toExponential(2);for(const[v,s]of[[1e16,'경'],[1e12,'조'],[1e8,'억'],[1e4,'만']])if(n>=v)return(n/v).toFixed(n/v<100?1:0)+s}

/* =====================================================================
   작은 UI 도구
   ===================================================================== */
const ic=(n,s)=>`<img class="ic${s?' s':''}" src="${iconURL(n)}" alt="">`;
const elTag=el=>`<span class="tag" style="background:${RAMP[el][0]}">${ELNAME[el]}</span>`;
const stars=n=>ic('star',1).repeat(n);
const sprImg=(c,st,k,cls)=>`<img class="spr ${cls||''}" style="width:${CW*k}px;height:${CH*k}px" src="${sprURL(c.spr,c.el,st)}" alt="">`;
function toast(t,ms){const e=$('#toast');e.textContent=t;e.classList.add('on');clearTimeout(toast.t);toast.t=setTimeout(()=>e.classList.remove('on'),ms||1500)}
function hint(k,t){if(S.tut[k])return;S.tut[k]=1;toast(t,3600)}
function flash(color){const f=$('#flash');f.style.background=color;f.classList.remove('on');void f.offsetWidth;f.classList.add('on')}
let mcb=null;
function modal(html,onClose){$('#mbox').innerHTML=html;$('#mbox').scrollTop=0;$('#modal').classList.add('on');mcb=onClose||null}
function closeModal(){$('#modal').classList.remove('on');const f=mcb;mcb=null;f&&f()}
function floatTxt(t,color,size,where){const p=Scene.pos(where),f=document.createElement('div');f.className='float ol';f.textContent=t;f.style.color=color;f.style.fontSize=(size||18)+'px';
 f.style.left=Math.max(50,Math.min($('#scene').clientWidth-50,p.x+(Math.random()-.5)*44))+'px';f.style.top=p.y+'px';$('#floats').appendChild(f);f.onanimationend=()=>f.remove()}

/* =====================================================================
   전투 장면 (저해상도 캔버스)
   ===================================================================== */
const B={hp:0,gauge:0,enemy:null};
const DIG=['111101101101111','010110010010111','111001111100111','111001111001111','101101111001001','111100111001111','111100111101111','111001001001001','111101111101111','111101111001111'];
const Scene=(()=>{
 const box=$('#scene'),cv=$('#cv'),g=cv.getContext('2d');
 let SC=3,LW=125,LH=80,GY=68,bg=null,area=0,now=0;
 const parts=[],shots=[];
 const en={c:null,w:null,k:2,x:95,dead:true,fly:false,boss:false,hitT:-1e9,lungeT:-1e9,spawnT:0};
 let pals=[];
 function layout(){en.k=en.boss?(LH>=92?3:2):(LH>=60?2:1);en.x=LW-(en.k===3?36:en.k===2?31:20);pals.forEach((p,i)=>p.x=-4+i*16)}
 function size(){const W=box.clientWidth,H=box.clientHeight;if(!W||!H)return;SC=Math.max(2,Math.round(W/128));if(H/SC<72&&SC>2)SC--;
  LW=Math.ceil(W/SC);LH=Math.ceil(H/SC);cv.width=LW;cv.height=LH;cv.style.width=LW*SC+'px';cv.style.height=LH*SC+'px';GY=LH-12;bg=null;layout()}
 function setArea(a){if(a!==area){area=a;bg=null}}
 function setEnemy(e){en.c=creature(e.spr,e.el,1,e.boss);en.w=whiten(en.c);en.fly=e.fly;en.boss=e.boss;en.dead=false;en.spawnT=now;layout()}
 function setTeam(){pals=S.team.map((id,i)=>{const c=CMAP[id],d=S.comps[id];return{c:creature(c.spr,c.el,d.st),el:c.el,fly:c.fly,hopT:-1e9,ph:i*1.7,x:0}});layout()}
 function center(){const h=en.c?en.c.H:14;return{x:en.x,y:GY+2-(en.fly?8:0)-(h/2+1)*en.k}}
 function pos(w){const H=box.clientHeight;if(w==='team')return{x:36*SC,y:H-(LH-GY+30)*SC};const c=center();return{x:c.x*SC,y:H-(LH-c.y)*SC-14}}
 function attack(el){const t=center(),col=RAMP[el],sh=pals.filter(p=>p.el===el);
  if(!sh.length)shots.push({x0:LW*.42,y0:LH+2,x1:t.x,y1:t.y,t0:now,dur:150,col});
  sh.forEach((p,i)=>{p.hopT=now;shots.push({x0:p.x+16,y0:GY-10,x1:t.x,y1:t.y,t0:now+i*30,dur:130,col})})}
 function heal(){pals.forEach(p=>{p.hopT=now});for(let i=0;i<14;i++)parts.push({x:4+Math.random()*70,y:GY-2-Math.random()*16,vx:0,vy:-.018-Math.random()*.02,g:0,life:520,t:0,c:i%2?'#7dffb0':'#ffffff'})}
 function skill(){pals.forEach(p=>p.hopT=now);const t=center();for(let i=0;i<26;i++)shots.push({x0:Math.random()*LW*.5,y0:GY-Math.random()*24,x1:t.x+(Math.random()-.5)*12,y1:t.y+(Math.random()-.5)*12,t0:now+i*12,dur:170,col:RAMP[EL[i%5]]})}
 function enemyHit(big){en.hitT=now;const c=center();for(let i=0;i<(big?16:7);i++)parts.push({x:c.x,y:c.y,vx:(Math.random()-.5)*.16,vy:(Math.random()-.6)*.16,g:.0003,life:280+Math.random()*260,t:0,c:i%3?'#ffffff':'#ffd84a'})}
 function enemyAtk(){en.lungeT=now}
 function enemyDie(){if(en.dead||!en.c)return;en.dead=true;const k=en.k,d=en.c.getContext('2d').getImageData(0,0,CW,CH).data,ox=en.x-14*k,oy=GY+2-(en.fly?8:0)-25*k;
  for(let y=0;y<CH;y++)for(let x=0;x<CW;x++){const i=(y*CW+x)*4;if(d[i+3]<10||((x+y)&1))continue;
   parts.push({x:ox+x*k,y:oy+y*k,vx:(x-14)*.005+(Math.random()-.5)*.05,vy:-.03-Math.random()*.08,g:.0004,life:450+Math.random()*450,t:0,c:`rgb(${d[i]},${d[i+1]},${d[i+2]})`,s:k>1?2:1})}}
 function intent(mx,y){const e=B.enemy;if(!e||e.hp<=0)return;const urgent=e.cd<=1,x=Math.round(Math.max(1,Math.min(LW-15,mx-7)));y=Math.round(Math.max(17,y));if(urgent&&Math.floor(now/260)%2)y-=1;
  g.fillStyle='#0b0818';g.fillRect(x,y,14,9);g.fillStyle=urgent?'#ff4a4a':'#6a5cc0';g.fillRect(x,y,14,1);g.fillRect(x,y+8,14,1);g.fillRect(x,y,1,9);g.fillRect(x+13,y,1,9);
  g.fillStyle=urgent?'#ff9a8a':'#ffffff';[[4,0],[3,1],[2,2],[0,2],[1,3],[0,4],[2,4]].forEach(([a,b])=>g.fillRect(x+2+a,y+2+b,1,1));
  const dg=DIG[Math.min(9,Math.max(0,e.cd))];for(let i=0;i<15;i++)if(dg[i]==='1')g.fillRect(x+9+i%3,y+2+Math.floor(i/3),1,1)}
 function frame(t){const dt=Math.min(50,t-now);now=t;if(!box.offsetParent||!LW)return;
  if(!bg){bg=mk(LW,LH);paintBg(bg.getContext('2d'),LW,LH,area)}
  g.imageSmoothingEnabled=false;
  g.drawImage(bg,0,0);
  const A=AREAS[area];
  if(A.snow&&Math.random()<.3)parts.push({x:Math.random()*LW,y:-1,vx:-.008,vy:.018+Math.random()*.02,g:0,life:4500,t:0,c:'#ffffff'});
  if((A.ember||A.ember2)&&Math.random()<.16)parts.push({x:Math.random()*LW,y:GY,vx:(Math.random()-.5)*.01,vy:-.012-Math.random()*.02,g:0,life:2600,t:0,c:A.ember2?(Math.random()<.5?'#8b55e0':'#d2a8ff'):(Math.random()<.5?'#ff6a2a':'#ffd84a')});
  if(en.c&&!en.dead){const k=en.k,sp=Math.min(1,(t-en.spawnT)/260),lg=t-en.lungeT,hit=t-en.hitT<90;
   let x=en.x-14*k+Math.round((1-sp)*50),y=GY+2-25*k;
   if(en.fly)y+=-8+Math.round(Math.sin(t/260)*2);else if(Math.sin(t/420)>0)y+=1;
   if(lg<260)x-=Math.round(Math.sin(lg/260*Math.PI)*16);if(hit)x+=2;
   g.fillStyle='rgba(0,0,0,.3)';g.fillRect(en.x-5*k,GY+1,10*k,2);
   g.drawImage(hit?en.w:en.c,x,y,CW*k,CH*k);
   if(sp>=1)intent(x+14*k,y+en.c.top*k-10)}
  pals.forEach(p=>{const hp=t-p.hopT;let y=GY+2-25,x=p.x;if(hp<200){const a=Math.sin(hp/200*Math.PI);y-=Math.round(a*5);x+=Math.round(a*3)}
   if(p.fly)y+=-4+Math.round(Math.sin(t/300+p.ph)*2);else if(Math.sin(t/380+p.ph)>0)y+=1;
   g.fillStyle='rgba(0,0,0,.28)';g.fillRect(p.x+9,GY+1,10,1);g.drawImage(p.c,x,y)});
  for(let i=shots.length-1;i>=0;i--){const s=shots[i],u=(t-s.t0)/s.dur;if(u<0)continue;
   if(u>=1){for(let j=0;j<5;j++)parts.push({x:s.x1,y:s.y1,vx:(Math.random()-.5)*.1,vy:(Math.random()-.5)*.1,g:0,life:220,t:0,c:s.col[j%2]});shots.splice(i,1);continue}
   const P=q=>[Math.round(s.x0+(s.x1-s.x0)*q),Math.round(s.y0+(s.y1-s.y0)*q-Math.sin(q*Math.PI)*6)],[x,y]=P(u),[x2,y2]=P(Math.max(0,u-.14));
   g.fillStyle=s.col[1];g.fillRect(x2,y2,2,2);g.fillStyle=s.col[0];g.fillRect(x-1,y-1,3,3);g.fillStyle='#ffffff';g.fillRect(x,y,1,1)}
  for(let i=parts.length-1;i>=0;i--){const p=parts[i];p.t+=dt;if(p.t>p.life||p.y>LH+2){parts.splice(i,1);continue}p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=(p.g||0)*dt;g.fillStyle=p.c;const s=p.s||1;g.fillRect(Math.round(p.x),Math.round(p.y),s,s)}}
 return{size,setArea,setEnemy,setTeam,pos,attack,heal,skill,enemyHit,enemyAtk,enemyDie,frame};
})();

/* =====================================================================
   룬 판
   ===================================================================== */
const R=6,CN=6;let cell=56,grid=[],chain=[],busy=false;
const board=$('#board'),linkSvg=$('#link'),poly=linkSvg.querySelector('polyline');
const Fx=(()=>{
 const cv=$('#fx'),g=cv.getContext('2d'),K=3,ps=[],rings=[],beams=[];let last=0,dirty=false;
 function size(w,h){cv.width=Math.ceil(w/K);cv.height=Math.ceil(h/K);cv.style.width=cv.width*K+'px';cv.style.height=cv.height*K+'px'}
 const cxy=u=>({x:(u.c+.5)*cell/K,y:(u.r+.5)*cell/K});
 function burst(u){const{x,y}=cxy(u),col=RAMP[u.t];for(let i=0;i<6;i++)ps.push({x,y,vx:(Math.random()-.5)*.15,vy:(Math.random()-.65)*.15,life:260+Math.random()*220,t:0,c:col[i%3]})}
 function special(u){const{x,y}=cxy(u),s=cell/K;if(u.sp==='bomb')rings.push({x,y,r:s*.4,max:s*1.6,t:0,life:260,c:'#ffd84a'});
  else if(u.sp==='cross'){beams.push({h:1,p:y,t:0,life:280});beams.push({h:0,p:x,t:0,life:280})}
  else rings.push({x,y,r:s*.4,max:s*5,t:0,life:440,c:RAMP[u.t][0]})}
 function frame(t){const dt=Math.min(50,t-last);last=t;if(!ps.length&&!rings.length&&!beams.length){if(dirty){g.clearRect(0,0,cv.width,cv.height);dirty=false}return}
  dirty=true;g.clearRect(0,0,cv.width,cv.height);
  for(let i=beams.length-1;i>=0;i--){const b=beams[i];b.t+=dt;if(b.t>b.life){beams.splice(i,1);continue}const w=Math.max(1,Math.round((1-b.t/b.life)*cell/K*.7));g.fillStyle=b.t<90?'#ffffff':'#ffd84a';
   if(b.h)g.fillRect(0,Math.round(b.p-w/2),cv.width,w);else g.fillRect(Math.round(b.p-w/2),0,w,cv.height)}
  for(let i=rings.length-1;i>=0;i--){const r=rings[i];r.t+=dt;if(r.t>r.life){rings.splice(i,1);continue}const q=Math.round(r.r+(r.max-r.r)*(r.t/r.life)),x=Math.round(r.x),y=Math.round(r.y);g.fillStyle=r.t<80?'#ffffff':r.c;
   g.fillRect(x-q,y-q,q*2,2);g.fillRect(x-q,y+q-2,q*2,2);g.fillRect(x-q,y-q,2,q*2);g.fillRect(x+q-2,y-q,2,q*2)}
  for(let i=ps.length-1;i>=0;i--){const p=ps[i];p.t+=dt;if(p.t>p.life){ps.splice(i,1);continue}p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=.0004*dt;g.fillStyle=p.c;g.fillRect(Math.round(p.x),Math.round(p.y),2,2)}}
 return{size,burst,special,frame};
})();
const rndType=()=>Math.random()<.1?'heart':EL[Math.floor(Math.random()*5)];
const cells=()=>grid.flat().filter(Boolean);
function skin(u){u.el.className='rune'+(u.sp?' sp':'');u.orb.style.backgroundImage=`url(${runeURL(u.t,u.sp,u.timer>0)})`;
 if(u.timer>0){if(!u.num){u.num=document.createElement('div');u.num.className='num';u.el.appendChild(u.num)}u.num.textContent=u.timer}else if(u.num){u.num.remove();u.num=null}}
function place(u){u.el.style.transform=`translate(${u.c*cell}px,${u.r*cell}px)`}
function mkRune(r,c,fromR,t,sp){const el=document.createElement('div'),orb=document.createElement('div');orb.className='orb';el.appendChild(orb);el.style.width=el.style.height=cell+'px';
 const u={t:t||rndType(),sp:sp||null,timer:0,r,c,el,orb,num:null};skin(u);el.style.transform=`translate(${c*cell}px,${fromR*cell}px)`;board.appendChild(el);grid[r][c]=u;return u}
function hasMove(){const seen=new Set();for(const u of cells()){if(u.t==='stone'||seen.has(u))continue;let n=0;const st=[u];seen.add(u);
  while(st.length){const x=st.pop();n++;for(let dr=-1;dr<=1;dr++)for(let dc=-1;dc<=1;dc++){const y=(grid[x.r+dr]||[])[x.c+dc];if(y&&y.t===u.t&&!seen.has(y)){seen.add(y);st.push(y)}}}
  if(n>=3)return true}return false}
function ensureMoves(){let k=0;while(!hasMove()&&k++<60){if(k===1)toast('이을 룬이 없어 섞었어요');for(const u of cells()){if(u.sp||u.timer)continue;if(u.t==='stone'&&k<20)continue;u.t=rndType();skin(u)}}}
function initBoard(){board.querySelectorAll('.rune').forEach(e=>e.remove());grid=[];for(let r=0;r<R;r++){grid.push([]);for(let c=0;c<CN;c++)mkRune(r,c,r)}ensureMoves()}
function sizeAll(){const app=$('#app');cell=Math.floor(Math.min(app.clientWidth-16,460,window.innerHeight*.46)/CN);board.style.width=cell*CN+'px';board.style.height=cell*R+'px';board.style.backgroundSize=cell*2+'px '+cell*2+'px';
 linkSvg.setAttribute('width',cell*CN);linkSvg.setAttribute('height',cell*R);for(const u of cells()){u.el.style.width=u.el.style.height=cell+'px';place(u)}Fx.size(cell*CN,cell*R);Scene.size()}
function collapse(){for(let c=0;c<CN;c++){let w=R-1;for(let r=R-1;r>=0;r--){const u=grid[r][c];if(u){if(r!==w){grid[w][c]=u;grid[r][c]=null;u.r=w}w--}}const n=w+1;for(let r=w;r>=0;r--)mkRune(r,c,r-n)}
 void board.offsetHeight;for(const u of cells())place(u)}
function clearHazards(){for(const u of cells()){if(u.t==='stone'){u.t=rndType();skin(u)}else if(u.timer){u.timer=0;skin(u)}}}
/* 체인이 터질 때 함께 사라지는 룬을 모두 구한다 */
function blastSet(ch){const t=ch[0].t,rem=new Set(ch),q=ch.filter(u=>u.sp);let spc=0;
 while(q.length){const u=q.pop();spc++;let cs=[];
  if(u.sp==='bomb'){for(let dr=-1;dr<=1;dr++)for(let dc=-1;dc<=1;dc++)cs.push((grid[u.r+dr]||[])[u.c+dc])}
  else if(u.sp==='cross'){for(let i=0;i<6;i++)cs.push(grid[u.r][i],grid[i][u.c])}
  else cs=cells().filter(v=>v.t===t);
  for(const v of cs)if(v&&!rem.has(v)){rem.add(v);if(v.sp)q.push(v)}}
 for(const u of ch)for(const[dr,dc]of[[1,0],[-1,0],[0,1],[0,-1]]){const v=(grid[u.r+dr]||[])[u.c+dc];if(v&&v.t==='stone')rem.add(v)}
 return{rem,spc}}
const elemMult=t=>{const e=B.enemy.el;return STRONG[t]===e?1.5:STRONG[e]===t?.75:1};
const power=(t,N)=>atk()*N*(1+.15*Math.max(0,N-3))*elemMult(t)*(1+(T.dmg[t]+T.all)/100);
const healAmt=N=>Math.round(maxHp()*.05*N*(1+T.heal/100));
function drawLink(){poly.setAttribute('points',chain.map(u=>`${(u.c+.5)*cell},${(u.r+.5)*cell}`).join(' '));const info=$('#chainInfo');if(!chain.length){info.textContent='';return}
 const t=chain[0].t,n=chain.length;info.style.color=RAMP[t][0];
 if(n<3){info.textContent=`${n}개 · 3개 이상 이어 주세요`;return}
 const{rem}=blastSet(chain);let N=0;rem.forEach(u=>{if(u.t!=='stone')N++});
 const ex=N>n?` +폭발 ${N-n}`:'',mk2=n>=9?' ★노바':n>=7?' ★십자':n>=5?' ★폭탄':'',em=t==='heart'?1:elemMult(t);
 info.textContent=t==='heart'?`${n}연결${ex} · 회복 ${fmt(healAmt(N))}${mk2}`:`${n}연결${ex} · 피해 ${fmt(power(t,N))}${em>1?' 약점!':em<1?' 불리':''}${mk2}`}
function cellAt(e,strict){const b=board.getBoundingClientRect(),x=(e.clientX-b.left-board.clientLeft)/cell,y=(e.clientY-b.top-board.clientTop)/cell,c=Math.floor(x),r=Math.floor(y);
 if(c<0||c>=CN||r<0||r>=R)return null;if(strict&&Math.hypot(x-c-.5,y-r-.5)>.44)return null;return grid[r][c]}
board.addEventListener('pointerdown',e=>{Snd.unlock();if(busy)return;const u=cellAt(e);if(!u||u.t==='stone')return;try{board.setPointerCapture(e.pointerId)}catch(_){}
 chain=[u];u.el.classList.add('sel');for(const x of cells())if(x.t!==u.t)x.el.classList.add('dim');Snd.sfx('link',1);drawLink()});
board.addEventListener('pointermove',e=>{if(!chain.length)return;const u=cellAt(e,true);if(!u)return;const last=chain[chain.length-1];if(u===last)return;
 if(chain.length>1&&u===chain[chain.length-2]){last.el.classList.remove('sel');chain.pop();drawLink();return}
 if(u.t!==last.t||chain.includes(u)||Math.abs(u.r-last.r)>1||Math.abs(u.c-last.c)>1)return;
 chain.push(u);u.el.classList.add('sel');Snd.sfx('link',chain.length);if(navigator.vibrate)navigator.vibrate(8);drawLink()});
const endDrag=()=>{if(!chain.length)return;const ch=chain;chain=[];for(const x of cells())x.el.classList.remove('dim','sel');drawLink();if(ch.length>=3)resolve(ch)};
board.addEventListener('pointerup',endDrag);board.addEventListener('pointercancel',endDrag);

/* =====================================================================
   전투 흐름
   ===================================================================== */
function newEnemy(){const s=S.stage,boss=isBoss(s),big=isBig(s),r=rng(s*31+7),A=AREAS[areaOf(s)];
 const el=r()<.5?A.fav:EL[Math.floor(r()*5)],m=big?BOSSES[Math.floor(s/10)%BOSSES.length]:MONS[Math.floor(r()*MONS.length)];
 const hp=Math.round(60*Math.pow(1.25,s-1)*(big?5:boss?3:1));
 B.enemy={el,boss,big,hp,max:hp,atk:Math.round(7*Math.pow(1.18,s-1)*(big?1.6:boss?1.3:1)),cdMax:boss?2:3,cd:boss?2:3,name:(big?'':boss?'대왕 ':'')+ELNAME[el]+' '+m[1],spr:m[0],fly:!!m[2]&&!big,turns:0};
 Scene.setArea(areaOf(s));Scene.setEnemy(B.enemy);Snd.bgm(boss?'boss':'field');
 $('#eName').innerHTML=elTag(el)+`<span>${B.enemy.name}</span><span style="color:#ffd84a">약점</span>`+WEAK(el).map(x=>ic(x,1)).join('')}
function shake(){const sc=$('#scene');sc.classList.remove('shake');void sc.offsetWidth;sc.classList.add('shake')}
function hitEnemy(d,color,big,label){const e=B.enemy;e.hp=Math.max(0,e.hp-d);floatTxt((label||'')+fmt(d),color,big?24:18,'enemy');Scene.enemyHit(big);Snd.sfx(big?'crit':'hit');if(big)shake();ui()}
function hurt(d,label){B.hp=Math.max(0,B.hp-d);shake();flash('#ff2a2a');floatTxt((label?label+' ':'')+'-'+fmt(d),'#ff9a8a',17,'team');Snd.sfx('hurt');if(navigator.vibrate)navigator.vibrate(40)}
const normals=()=>cells().filter(u=>!u.sp&&!u.timer&&u.t!=='stone');
function throwStones(k){if(cells().filter(u=>u.t==='stone').length>=8)return;const pool=normals();for(let i=0;i<k&&pool.length;i++){const u=pool.splice(Math.floor(Math.random()*pool.length),1)[0];u.t='stone';skin(u);u.el.classList.add('born')}
 Snd.sfx('stone');hint('stone','적이 룬을 돌로 바꿨어요. 옆의 룬을 없애면 함께 깨집니다.')}
function curse(k){const pool=normals().filter(u=>u.t!=='heart');for(let i=0;i<k&&pool.length;i++){const u=pool.splice(Math.floor(Math.random()*pool.length),1)[0];u.timer=3;skin(u);u.el.classList.add('born')}
 hint('curse','해골 룬은 숫자가 0이 되면 터집니다. 먼저 이어서 없애세요.')}
function enemyAct(){const e=B.enemy,s=S.stage;e.turns++;Scene.enemyAtk();hurt(e.atk);if(B.hp<=0)return;
 if(s>=6&&(e.boss||Math.random()<.35))throwStones(e.boss?3:2);
 if(s>=12&&(e.boss?e.turns%2===0:Math.random()<.25))curse(e.boss?2:1)}
function resolve(ch){busy=true;const t=ch[0].t,n=ch.length,{rem,spc}=blastSet(ch);let top='';
 rem.forEach(u=>{if(u.sp){Fx.special(u);if(u.sp==='nova'||(u.sp==='cross'&&top!=='nova')||!top)top=u.sp}});
 let N=0;rem.forEach(u=>{if(u.t!=='stone')N++;grid[u.r][u.c]=null;u.el.classList.add('pop');Fx.burst(u);setTimeout(()=>u.el.remove(),210)});
 Snd.sfx(top==='nova'?'nova':top==='cross'?'zap':top==='bomb'?'boom':'pop');if(spc)shake();
 if(n>=5){const last=ch[n-1],sp=n>=9?'nova':n>=7?'cross':'bomb',b=mkRune(last.r,last.c,last.r,t,sp);b.el.classList.add('born');
  hint(sp,sp==='bomb'?'폭탄 룬 탄생! 체인에 넣으면 주변 3×3이 터집니다.':sp==='cross'?'십자 룬 탄생! 체인에 넣으면 가로·세로 한 줄이 터집니다.':'노바 룬 탄생! 체인에 넣으면 같은 색 룬이 모두 터집니다.')}
 bump('runes',N);if(n>=6)bump('long');if(spc)bump('special',spc);
 if(t==='heart'){const h=healAmt(N);B.hp=Math.min(maxHp(),B.hp+h);floatTxt('+'+fmt(h),'#7dffb0',18,'team');Scene.heal();Snd.sfx('heal')}
 else{Scene.attack(t);const crit=Math.random()*100<critRate(),d=Math.round(power(t,N)*(crit?2+T.critd/100:1)),em=elemMult(t);
  setTimeout(()=>{hitEnemy(d,RAMP[t][0],crit||N>=8,crit?'치명타! ':'');if(em>1)floatTxt('약점!','#ffffff',13,'enemy')},150)}
 if(N>=12)toast('전설의 체인!');else if(N>=8)toast('대단해요!');
 B.gauge=Math.min(100,B.gauge+N*4*(1+T.charge/100));ui();
 setTimeout(()=>{collapse();setTimeout(afterTurn,290)},230)}
function afterTurn(){const e=B.enemy;if(e.hp<=0)return win();
 let boom=0;for(const u of cells())if(u.timer>0){u.timer--;if(u.timer<=0){boom++;Fx.special({sp:'bomb',r:u.r,c:u.c,t:u.t})}skin(u)}
 if(boom){Snd.sfx('boom');hurt(Math.round(maxHp()*.12*boom),'저주');if(B.hp<=0){ui();return lose()}}
 if(--e.cd<=0){e.cd=e.cdMax;enemyAct();if(B.hp<=0){ui();return lose()}}
 ensureMoves();busy=false;ui()}
function win(){busy=true;const s=S.stage,e=B.enemy;Scene.enemyDie();
 const g=Math.round(goldFor(s)*goldMult()),gm=e.big?60:e.boss?40:5,stn=e.big?3:e.boss?1:0;
 S.gold+=g;S.gems+=gm;S.stones+=stn;S.stage++;const was=S.best;S.best=Math.max(S.best,S.stage);
 bump('kills');if(e.boss)bump('boss');
 floatTxt('+'+fmt(g)+' 골드','#ffd84a',16,'enemy');setTimeout(()=>floatTxt('+'+gm+' 보석','#9fdcff',15,'enemy'),170);if(stn)setTimeout(()=>floatTxt('+'+stn+' 진화석','#d2a8ff',15,'enemy'),340);
 Snd.sfx(e.boss?'boss':'win');B.hp=Math.min(maxHp(),B.hp+Math.round(maxHp()*.3));save();
 setTimeout(()=>{newEnemy();ensureMoves();busy=false;ui();
  if(was<=10&&S.best>10)toast('네 번째 편성 칸이 열렸어요!',3000);
  else if((S.stage-1)%10===0)toast('새 지역: '+AREAS[areaOf(S.stage)].name,2400);
  else if(isBoss(S.stage))toast('보스 등장!')},720)}
function lose(){busy=true;Snd.sfx('lose');save();
 modal(`<h3>쓰러졌어요</h3><p>스테이지 ${S.stage}의 벽이 높네요.\n약점 속성 룬을 노리고, 강화와 진화로 힘을 길러 보세요.\n한 스테이지 아래에서 골드를 모을 수 있습니다.</p><button class="pbtn" data-act="close">다시 도전</button>`,
  ()=>{S.stage=Math.max(1,S.stage-1);B.hp=maxHp();B.gauge=0;clearHazards();newEnemy();ensureMoves();busy=false;save();ui()})}
$('#skillBtn').onclick=()=>{Snd.unlock();if(busy||B.gauge<100||!B.enemy||B.enemy.hp<=0)return;busy=true;B.gauge=0;
 const d=Math.round(atk()*12*(1+(T.all+T.skill)/100));Scene.skill();Snd.sfx('skill');clearHazards();ui();
 setTimeout(()=>{flash('#ffffff');hitEnemy(d,'#ff9dff',true,'필살! ');if(B.enemy.hp<=0)win();else busy=false},400)};

/* =====================================================================
   화면 갱신
   ===================================================================== */
function ui(){$('#goldLbl').textContent=fmt(S.gold);$('#gemLbl').textContent=fmt(S.gems);$('#stoneLbl').textContent=S.stones;
 const s=S.stage,e=B.enemy,i=(s-1)%5;$('#stageLbl').textContent=`${Math.floor((s-1)/10)+1}-${(s-1)%10+1} ${AREAS[areaOf(s)].name}`;
 let p='';for(let k=0;k<5;k++)p+=`<i class="${k<i?'d':k===i?'c':''}${k===4?' b':''}"></i>`;$('#pips').innerHTML=p;
 if(e){$('#eBar>i').style.width=e.hp/e.max*100+'%';$('#eHp').textContent=fmt(e.hp)}
 const m=maxHp();B.hp=Math.min(B.hp,m);$('#pBar>i').style.width=B.hp/m*100+'%';$('#pHp').textContent=fmt(B.hp)+' / '+fmt(m);
 const sb=$('#skillBtn'),rdy=B.gauge>=100;sb.querySelector('i').style.width=B.gauge+'%';sb.classList.toggle('ready',rdy);sb.querySelector('b').textContent=rdy?'필살기 발동!':'필살기 '+Math.floor(B.gauge)+'%'}
function badges(){ensureDaily();const d=S.daily;
 const q=S.att.last!==today()||MISSIONS.some(m=>(d.cnt[m.id]||0)>=m.goal&&!d.claimed[m.id])||(!d.chest&&MISSIONS.every(m=>d.claimed[m.id]));
 $('#dotQuest').style.display=q?'block':'none';$('#dotTeam').style.display=COMPS.some(canEvolve)?'block':'none'}
function afterTeamChange(){calcTeam();Scene.setTeam();B.hp=Math.min(B.hp,maxHp());ui();badges()}
let curView='battle';
const RENDER={battle:()=>sizeAll(),grow:renderGrow,team:renderTeam,gacha:renderGacha,quest:renderQuest};
function show(v){curView=v;$$('#tabs button').forEach(x=>x.classList.toggle('on',x.dataset.v===v));$$('.view').forEach(x=>x.classList.toggle('on',x.id==='v-'+v));RENDER[v]();if(v==='battle'&&B.enemy)Snd.bgm(B.enemy.boss?'boss':'field')}
function refreshView(){if(curView!=='battle')RENDER[curView]();ui()}
$$('#tabs button').forEach(b=>b.onclick=()=>{Snd.unlock();Snd.sfx('ui');show(b.dataset.v)});

/* ---- 강화 ---- */
const UPS=[['atk','공격력',()=>`룬 하나의 피해 ${fmt(atk())}`],['hp','체력',()=>`최대 체력 ${fmt(maxHp())}`],['crit','치명타',()=>`확률 ${critRate()}% · 피해 ${(2+T.critd/100).toFixed(1)}배`],['gold','수집',()=>`골드 획득 +${S.up.gold*2}%`]];
function renderGrow(){$('#growBox').innerHTML=`<h2>강화</h2><p class="sub">전투에서 번 골드로 능력치를 올리세요.</p>`+UPS.map(([k,n,d])=>{const lv=S.up[k],mx=lv>=UPMAX[k],c=UPCOST[k](lv),no=mx||S.gold<c;
  return`<div class="card"><div class="info"><b>${n} Lv.${lv+1}</b><span>${d()}</span></div><div class="col"><button class="pbtn" data-up="${k}" ${no?'disabled':''}>${mx?'최대':ic('coin',1)+' '+fmt(c)}</button>${k==='atk'||k==='hp'?`<button class="pbtn gray sm" data-max="${k}" ${no?'disabled':''}>최대로</button>`:''}</div></div>`}).join('')+
 `<div class="card"><div class="info"><b>방치 수익</b><span>1분에 골드 ${fmt(idleRate())} · 최대 8시간까지 쌓입니다</span></div></div><div class="card"><div class="info"><b>최고 기록</b><span>스테이지 ${S.best}</span></div></div>`}
function doUp(k,max){let n=0;while(S.up[k]<UPMAX[k]&&S.gold>=UPCOST[k](S.up[k])){const before=maxHp();S.gold-=UPCOST[k](S.up[k]);S.up[k]++;n++;if(k==='hp')B.hp+=maxHp()-before;if(!max)break}
 if(n){bump('upgrade',n);Snd.sfx('up');save();ui();renderGrow()}}
$('#growBox').onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.up)doUp(b.dataset.up);else if(b.dataset.max)doUp(b.dataset.max,true)};

/* ---- 동료 ---- */
function compCard(c,o){o=o||{};const d=S.comps[c.id],own=!!d||o.show,st=o.st||(d?d.st:1);
 return`<div class="comp r${c.rar}${own?'':' no'}${S.team.includes(c.id)&&!o.plain?' eq':''}" data-id="${c.id}"${o.delay!=null?` style="animation-delay:${o.delay}s"`:''}><span class="rar">${c.rar}</span>`+
  (d&&!o.plain?`<span class="lv">Lv${d.lv}</span>`:'')+(!o.plain&&canEvolve(c)?'<span class="upm">!</span>':'')+sprImg(c,st,o.k||3)+`<div class="nm">${own?c.names[st-1]:'???'}</div>`+(o.plain?'':`<div class="st">${d?stars(st):''}</div>`)+(o.tag?`<span class="new">${o.tag}</span>`:'')+`</div>`}
function renderTeam(){const n=slots();let s='';
 for(let i=0;i<4;i++){const c=CMAP[S.team[i]];if(i>=n)s+=`<div class="slot lock">${ic('lock')}<span>1-10 클리어</span></div>`;
  else if(c){const d=S.comps[c.id];s+=`<div class="slot full r${c.rar}" data-id="${c.id}">${sprImg(c,d.st,2)}<span>${c.names[d.st-1]}</span></div>`}else s+=`<div class="slot"><span>빈 자리</span></div>`}
 const syn=T.syn.length?T.syn.map(x=>`<div class="syn on"><b>${x.name}</b><span>${x.desc}</span></div>`).join(''):`<div class="syn"><span>같은 속성이나 같은 종족을 2명 이상 편성하면 시너지가 켜집니다.</span></div>`;
 $('#teamBox').innerHTML=`<h2>편성</h2><div id="teamSlots">${s}</div>${syn}<button class="pbtn gray sm" id="synAll" style="margin-top:4px">시너지 도감</button>
 <h2 style="margin-top:16px">동료 ${Object.keys(S.comps).length}/${COMPS.length}</h2><p class="sub">동료를 누르면 레벨업, 진화, 편성을 할 수 있어요.</p><div id="roster">${[...COMPS].sort((a,b)=>RARI[b.rar]-RARI[a.rar]).map(c=>compCard(c)).join('')}</div>`}
function openComp(id){const c=CMAP[id],d=S.comps[id];
 if(!d)return modal(`<h3>???</h3>${sprImg(c,1,5,'')}<div class="tags"><span class="tag">${c.rar}</span>${elTag(c.el)}<span class="tag">${TRIBE[c.tribe]}</span></div><p>아직 만나지 못한 동료예요.\n소환으로 만날 수 있습니다.</p><button class="pbtn" data-act="close">닫기</button>`);
 const cap=d.st*10,cost=lvCost(c,d.lv),inTeam=S.team.includes(id),nx={lv:d.lv+1,st:d.st};
 let evo='<div class="box" style="text-align:center">최종 진화를 마쳤습니다</div>';
 if(d.st<3){const need=EVO[c.rar][d.st-1],stn=EVOST[d.st-1],r=(ok,a,b)=>`<div class="req ${ok?'ok':'no'}"><span>${a}</span><span>${b}</span></div>`;
  evo=`<div class="box"><div style="color:#ffd84a;margin-bottom:3px">다음 진화 → ${c.names[d.st]}</div>${r(d.lv>=cap,'레벨',`${d.lv} / ${cap}`)}${r(d.sh>=need,'조각 (같은 동료 다시 소환)',`${d.sh} / ${need}`)}${r(S.stones>=stn,'진화석 (보스 처치·미션)',`${S.stones} / ${stn}`)}</div>`}
 modal(`<h3>${c.names[d.st-1]}</h3><div>${stars(d.st)}</div>${sprImg(c,d.st,5)}
 <div class="tags"><span class="tag">${c.rar}</span>${elTag(c.el)}<span class="tag">${TRIBE[c.tribe]}</span></div>
 <div class="box"><div class="req"><span>${FXN[c.fx](c)}</span><span>+${cval(c)}%${d.lv<cap?` → +${cval(c,nx)}%`:''}</span></div><div class="req"><span>레벨</span><span>${d.lv} / ${cap}</span></div></div>
 <div class="btns"><button class="pbtn" data-act="lvup" data-id="${id}" ${d.lv>=cap||S.gold<cost?'disabled':''}>${d.lv>=cap?'레벨 한계':'레벨업 '+ic('coin',1)+fmt(cost)}</button><button class="pbtn gray" data-act="lvup" data-max="1" data-id="${id}" ${d.lv>=cap||S.gold<cost?'disabled':''}>최대로</button></div>
 ${evo}<div class="btns">${d.st<3?`<button class="pbtn green" data-act="evolve" data-id="${id}" ${canEvolve(c)?'':'disabled'}>진화</button>`:''}<button class="pbtn blue" data-act="equip" data-id="${id}">${inTeam?'편성 해제':'편성'}</button><button class="pbtn gray" data-act="close">닫기</button></div>`)}
function toggleTeam(id){const i=S.team.indexOf(id);if(i>=0)S.team.splice(i,1);else{if(S.team.length>=slots()){Snd.sfx('no');toast(`${slots()}명까지 편성할 수 있어요`);return false}S.team.push(id)}Snd.sfx('ui');afterTeamChange();save();return true}
function openSyn(){const own=id=>S.comps[id]?`<span style="color:#fff">${CMAP[id].names[0]}</span>`:CMAP[id].names[0];
 modal(`<h3>시너지 도감</h3><div class="box"><b style="color:#ffd84a">속성 공명</b><br>같은 속성 2 / 3 / 4명 → 그 속성 룬 피해 +20 / 50 / 100%</div>
 <div class="box"><b style="color:#ffd84a">무지개</b><br>서로 다른 속성 3 / 4종 → 모든 피해 +10 / 25%</div>
 <div class="box"><b style="color:#ffd84a">종족</b><br>야수 2 / 3 / 4명 → 최대 체력 +15 / 30 / 50%<br>정령 2 / 3 / 4명 → 치명타 확률 +5 / 10 / 18%<br>신비 2 / 3 / 4명 → 필살기 충전 +20 / 40 / 70%</div>
 <div class="box"><b style="color:#ffd84a">인연 (아래 동료 중 2명 이상)</b>${BONDS.map(b=>`<div style="margin-top:6px"><span style="color:#8dffa0">${b.name}</span> · ${FXN[b.fx](b)} +${b.val}%<br><span style="color:#7d75a8">${b.ids.map(own).join(', ')}</span></div>`).join('')}</div>
 <button class="pbtn" data-act="close">닫기</button>`)}
$('#teamBox').onclick=e=>{if(e.target.closest('#synAll')){Snd.sfx('ui');return openSyn()}const c=e.target.closest('[data-id]');if(c){Snd.sfx('ui');openComp(c.dataset.id)}};

/* ---- 소환 ---- */
function renderGacha(){const f=['c18','c19','c20'].map(id=>CMAP[id]);
 $('#gachaBox').innerHTML=`<div id="banner"><div class="feat">${f.map((c,i)=>`<img class="spr bob" style="animation-delay:${-i*.4}s;width:${CW*3}px;height:${CH*3}px" src="${sprURL(c.spr,c.el,3)}" alt="">`).join('')}</div><h3 style="color:#ffd84a">동료 소환</h3>
 <p class="rates">SSR 1.5% · SR 8.5% · R 30% · N 60%<br>10회 소환 시 SR 이상 1명 확정<br>SSR 확정까지 ${60-S.pity}회</p></div>
 <div class="row"><button class="pbtn blue" id="g1" ${S.tickets||S.gems>=100?'':'disabled'}>${S.tickets?ic('ticket',1)+' 소환권 · 1회':ic('gem',1)+' 100 · 1회'}</button><button class="pbtn blue" id="g10" ${S.gems>=900?'':'disabled'}>${ic('gem',1)} 900 · 10회</button></div>
 <p class="sub" style="margin-top:10px">보유 소환권 ${S.tickets}장 · 같은 동료를 다시 뽑으면 진화에 쓰는 조각이 됩니다.</p>
 <button class="pbtn gray sm" id="gRates">확률 상세</button><p class="sub" style="margin-top:12px">이 게임에는 유료 결제가 없습니다. 보석은 스테이지, 미션, 출석으로 얻습니다.</p>`}
function rollOne(force){S.pity++;const x=Math.random()*100;let rar;if(S.pity>=60||x<1.5){rar='SSR';S.pity=0}else if(x<10||force)rar='SR';else if(x<40)rar='R';else rar='N';
 const pool=COMPS.filter(c=>c.rar===rar),c=pool[Math.floor(Math.random()*pool.length)],d=S.comps[c.id];let tag;
 if(!d){S.comps[c.id]={lv:1,st:1,sh:0};tag='NEW';if(S.team.length<slots())S.team.push(c.id)}else{d.sh++;tag='조각 +1'}
 return{c,tag}}
function gacha(n){if(n===1&&S.tickets>0)S.tickets--;else{const cost=n===1?100:900;if(S.gems<cost){Snd.sfx('no');return toast('보석이 부족해요')}S.gems-=cost}
 const res=[];let good=false;for(let i=0;i<n;i++){const r=rollOne(n===10&&i===9&&!good);if(RARI[r.c.rar]>=2)good=true;res.push(r)}
 bump('summon',n);afterTeamChange();save();const best=Math.max(...res.map(r=>RARI[r.c.rar]));Snd.sfx('roll');
 modal(`<div id="summon"><img class="egg" src="${iconURL('gem')}" alt=""><p style="margin-top:16px">소환 중...</p></div>`);
 setTimeout(()=>{flash(['#ffffff','#7cc0ff','#d2a8ff','#ffd84a'][best]);
  modal(`<h3>${best===3?'전설의 동료 등장!':best===2?'희귀한 동료!':'소환 결과'}</h3><div id="pulls" class="${n===1?'one':''}">${res.map((r,i)=>compCard(r.c,{show:1,plain:1,st:1,k:n===1?4:2,delay:i*.1,tag:r.tag})).join('')}</div><button class="pbtn" data-act="close">확인</button>`,refreshView);
  res.forEach((r,i)=>setTimeout(()=>Snd.sfx('card',RARI[r.c.rar]),i*100))},850)}
function openRates(){const R0={SSR:1.5,SR:8.5,R:30,N:60};
 modal(`<h3>확률 상세</h3>${['SSR','SR','R','N'].map(r=>{const pool=COMPS.filter(c=>c.rar===r);return`<div class="box"><b class="r${r}"><span class="rar">${r} ${R0[r]}%</span></b> · 각 ${(R0[r]/pool.length).toFixed(2)}%<br><span style="color:#a79fd0">${pool.map(c=>c.names[0]).join(', ')}</span></div>`}).join('')}<p>60회 안에 SSR이 나오지 않으면 60회째에 SSR이 확정됩니다.</p><button class="pbtn" data-act="close">닫기</button>`)}
$('#gachaBox').onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.id==='g1')gacha(1);else if(b.id==='g10')gacha(10);else if(b.id==='gRates'){Snd.sfx('ui');openRates()}};

/* ---- 미션·출석 ---- */
const rewardTxt=a=>[a.gem&&ic('gem',1)+a.gem,a.stone&&ic('stone',1)+a.stone,a.ticket&&ic('ticket',1)+a.ticket,a.goldMin&&ic('coin',1)+fmt(idleRate()*a.goldMin)].filter(Boolean).join('<br>');
function give(a){if(a.gem)S.gems+=a.gem;if(a.stone)S.stones+=a.stone;if(a.ticket)S.tickets+=a.ticket;if(a.goldMin)S.gold+=idleRate()*a.goldMin}
function renderQuest(){ensureDaily();const d=S.daily,can=S.att.last!==today(),day=can?S.att.day%7:((S.att.day+6)%7)+1,all=MISSIONS.every(m=>d.claimed[m.id]);
 $('#questBox').innerHTML=`<h2>출석 보상</h2><div class="att">${ATT.map((a,i)=>`<div class="aday${i<day?' got':''}${i===day&&can?' now':''}"><span>${i+1}일</span>${rewardTxt(a)}</div>`).join('')}</div>
 <button class="pbtn" id="attBtn" style="width:100%" ${can?'':'disabled'}>${can?'오늘 출석 보상 받기':'오늘은 받았어요 · 내일 또 만나요'}</button>
 <h2 style="margin-top:16px">오늘의 미션</h2><p class="sub">매일 자정에 새로 바뀝니다.</p>`+MISSIONS.map(m=>{const v=Math.min(m.goal,d.cnt[m.id]||0),done=v>=m.goal,fin=d.claimed[m.id];
  return`<div class="mis${fin?' fin':done?' done':''}"><div class="info">${m.name}<div class="mbar"><i style="width:${v/m.goal*100}%"></i></div></div><button class="pbtn sm ${done&&!fin?'green':'gray'}" data-mis="${m.id}" ${done&&!fin?'':'disabled'}>${fin?'완료':ic('gem',1)+' '+m.gem}</button></div>`}).join('')+
 `<div class="mis${d.chest?' fin':all?' done':''}">${ic('chest')}<div class="info">미션 모두 완료 보상<br><span style="color:#a79fd0;font-size:12px">${ic('stone',1)} 5 · ${ic('ticket',1)} 1</span></div><button class="pbtn sm ${all&&!d.chest?'green':'gray'}" id="chestBtn" ${all&&!d.chest?'':'disabled'}>${d.chest?'완료':'받기'}</button></div>`}
function claimAtt(){if(S.att.last===today())return;give(ATT[S.att.day%7]);S.att.day++;S.att.last=today();save();Snd.sfx('coin');toast('출석 보상을 받았어요');renderQuest();ui();badges()}
function claimMis(id){ensureDaily();const m=MISSIONS.find(x=>x.id===id),d=S.daily;if(!m||d.claimed[id]||(d.cnt[id]||0)<m.goal)return;d.claimed[id]=1;S.gems+=m.gem;save();Snd.sfx('coin');renderQuest();ui();badges()}
function claimChest(){ensureDaily();const d=S.daily;if(d.chest||!MISSIONS.every(m=>d.claimed[m.id]))return;d.chest=true;S.stones+=5;S.tickets+=1;save();Snd.sfx('boss');toast('진화석 5개와 소환권 1장을 받았어요',2400);renderQuest();ui();badges()}
$('#questBox').onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.id==='attBtn')claimAtt();else if(b.dataset.mis)claimMis(b.dataset.mis);else if(b.id==='chestBtn')claimChest()};

/* ---- 모달 버튼 ---- */
const HELP=()=>`<h3>게임 방법</h3><div class="demo">${['fire','fire','fire','fire'].map(t=>`<img src="${runeURL(t)}" alt="">`).join('')}</div><p>같은 룬을 손가락으로 3개 이상 이어서 공격하세요.\n대각선도 되고, 길게 이을수록 훨씬 강해집니다.</p>
 <div class="demo"><img src="${runeURL('fire','bomb')}" alt=""><img src="${runeURL('water','cross')}" alt=""><img src="${runeURL('grass','nova')}" alt=""></div><p>5개 이상 이으면 특수 룬이 생깁니다.\n폭탄(5개) · 십자(7개) · 노바(9개)</p>
 <p>약점 속성 룬은 피해 1.5배!\n분홍 하트는 체력을 회복해요.\n동료를 소환해 편성하고,\n진화시켜 시너지를 맞춰 보세요.</p>`;
const ACT={
 close:()=>closeModal(),
 comp:id=>openComp(id),
 lvup:(id,b)=>{const c=CMAP[id],d=S.comps[id];let n=0;while(d.lv<d.st*10&&S.gold>=lvCost(c,d.lv)){S.gold-=lvCost(c,d.lv);d.lv++;n++;if(!b.dataset.max)break}
  if(n){bump('upgrade',n);Snd.sfx('up');afterTeamChange();save();openComp(id);refreshView()}},
 equip:id=>{if(toggleTeam(id)){openComp(id);refreshView()}},
 evolve:id=>{const c=CMAP[id],d=S.comps[id];if(!canEvolve(c))return;const from=sprURL(c.spr,c.el,d.st),old=c.names[d.st-1];
  d.sh-=EVO[c.rar][d.st-1];S.stones-=EVOST[d.st-1];d.st++;afterTeamChange();save();Snd.sfx('evo');
  modal(`<h3>진화!</h3><img id="evoImg" class="spr evoing" style="width:${CW*6}px;height:${CH*6}px;margin:14px auto" src="${from}" alt=""><p id="evoTxt">${old}의 모습이 변하고 있어요...</p><div id="evoBtn"></div>`);
  setTimeout(()=>{const im=$('#evoImg');if(!im)return;flash('#ffffff');im.src=sprURL(c.spr,c.el,d.st);im.className='spr evod';$('#evoTxt').textContent=`${old} → ${c.names[d.st-1]}\n${FXN[c.fx](c)} +${cval(c)}%`;
   $('#evoBtn').innerHTML=`<button class="pbtn" data-act="comp" data-id="${id}">확인</button>`;refreshView()},1050)},
 tgSnd:()=>{S.snd=!S.snd;save();Snd.sfx('ui');openSettings()},
 tgBgm:()=>{S.bgm=!S.bgm;save();Snd.bgm();openSettings()},
 help:()=>modal(HELP()+`<button class="pbtn" data-act="close">닫기</button>`),
 reset:()=>modal(`<h3>처음부터 다시 하기</h3><p>모든 진행 상황이 지워집니다.\n되돌릴 수 없어요. 정말 지울까요?</p><div class="btns"><button class="pbtn red" data-act="reset2">지우기</button><button class="pbtn gray" data-act="close">취소</button></div>`),
 reset2:()=>{WIPED=true;try{localStorage.removeItem(KEY);localStorage.removeItem('runechain_v1')}catch(e){}location.reload()}
};
function openSettings(){modal(`<h3>설정</h3><div class="col"><button class="pbtn gray" data-act="tgSnd">효과음: ${S.snd?'켬':'끔'}</button><button class="pbtn gray" data-act="tgBgm">배경음악: ${S.bgm?'켬':'끔'}</button><button class="pbtn gray" data-act="help">게임 방법</button><button class="pbtn red" data-act="reset">처음부터 다시 하기</button></div>
 <p style="margin-top:12px;font-size:11px;color:#7d75a8">버전 ${VER} · 글꼴 Galmuri (SIL OFL)</p><button class="pbtn" data-act="close">닫기</button>`)}
$('#mbox').addEventListener('click',e=>{const b=e.target.closest('[data-act]');if(!b||b.disabled)return;Snd.unlock();const f=ACT[b.dataset.act];f&&f(b.dataset.id,b)});
$('#setBtn').onclick=()=>{Snd.unlock();Snd.sfx('ui');openSettings()};

/* ---- 방치 수익 ---- */
function offline(){const min=Math.min(480,Math.floor((Date.now()-S.last)/60000));if(min<2||S.best<2)return false;const g=idleRate()*min;S.gold+=g;save();
 modal(`<h3>다녀오셨군요!</h3><p>${min>=60?Math.floor(min/60)+'시간 '+(min%60)+'분':min+'분'} 동안 동료들이\n골드 ${fmt(g)}을 모았습니다.</p><button class="pbtn" data-act="close">받기</button>`,()=>{Snd.sfx('coin');ui()});return true}
document.addEventListener('visibilitychange',()=>{if(document.hidden){save();Snd.pause(true)}else{Snd.pause(false);if(!$('#modal').classList.contains('on'))offline();badges()}});
window.addEventListener('resize',()=>{if(curView==='battle')sizeAll()});
document.addEventListener('pointerdown',()=>Snd.unlock(),{passive:true});

/* =====================================================================
   시작
   ===================================================================== */
$('#icGold').src=iconURL('coin');$('#icGem').src=iconURL('gem');$('#icStone').src=iconURL('stone');
calcTeam();B.hp=maxHp();sizeAll();initBoard();newEnemy();Scene.setTeam();ui();badges();
(function loop(t){Scene.frame(t||0);Fx.frame(t||0);requestAnimationFrame(loop)})();
if(MIGRATED){save();modal(`<h3>대규모 업데이트!</h3><p>도트 그래픽과 음악으로 새로 태어났어요.\n\n· 특수 룬: 폭탄 · 십자 · 노바\n· 동료 22종, 레벨업과 3단계 진화\n· 속성 · 종족 · 인연 시너지\n· 출석 보상과 오늘의 미션\n\n기존 기록은 그대로 옮겼고,\n감사의 뜻으로 보석 300개를 드렸어요.</p><button class="pbtn" data-act="close">확인</button>`)}
else if(!S.tut.intro)modal(HELP()+`<p>시작 선물로 보석 300개를 드렸어요.</p><button class="pbtn" data-act="close">시작</button>`,()=>{S.tut.intro=1;save()});
else offline();
if('serviceWorker'in navigator&&location.protocol.startsWith('http'))navigator.serviceWorker.register('sw.js').catch(()=>{});
