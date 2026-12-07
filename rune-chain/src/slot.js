'use strict';
/* =====================================================================
   슬롯 원정
   3x3 슬롯으로 동료를 불러 자동 전투를 치르는 로그라이크 모드.
   - 편성한 동료가 슬롯 그림이 된다. 같은 그림 한 줄 = 그 동료 1기 소환.
   - 칸을 눌러 고정하고 나머지만 다시 돌릴 수 있다.
   - 같은 동료 같은 별 셋이 모이면 합쳐져 한 단계 위 별이 된다.
   - 웨이브를 넘길 때마다 유물 하나를 고른다. 하트가 다 떨어지면 원정 끝.
   전투 계산(step)은 화면과 분리되어 있어 화면 없이도 돌릴 수 있다.
   ===================================================================== */
const Slot=(()=>{
 const LINES=[[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
 const CAP=8,HEARTS=3,MAXHEART=5,SC=2;let GH=40;
 // 밸런스 수치: 돌리기 횟수, 금화·별 그림 비중, 적 체력·공격력의 시작값과 웨이브당 배율
 const CFG={spins:3,coin:1.3,wild:.22,hp0:80,hpx:1.3,atk0:9,atkx:1.2,cnt:.7};
 const SYMW={N:1,R:.9,SR:.8,SSR:.65};
 const RPOW={N:1,R:1.25,SR:1.6,SSR:2.1},STPOW=[1,1.4,2],STAR=[1,3.3,11];
 const ROLES={
  melee:{n:'근접',hp:130,atk:13,iv:.9,rng:9,spd:22},
  tank:{n:'방패',hp:240,atk:8,iv:1.1,rng:9,spd:20},
  ranged:{n:'원거리',hp:62,atk:11,iv:1.1,rng:60,spd:16},
  caster:{n:'광역',hp:72,atk:8,iv:1.7,rng:52,spd:14,aoe:15},
  healer:{n:'치유',hp:72,atk:13,iv:1.3,rng:64,spd:16}};
 const MOB={
  slime:{hp:1,atk:1,spd:14,rng:8,iv:1},bat:{hp:.6,atk:.8,spd:26,rng:8,iv:.7},mushroom:{hp:.8,atk:.9,spd:10,rng:46,iv:1.4},
  golem:{hp:2.4,atk:1.3,spd:8,rng:9,iv:1.5},ghost:{hp:.8,atk:1.1,spd:16,rng:8,iv:1},wolf:{hp:.9,atk:1.2,spd:24,rng:8,iv:.8},
  lizard:{hp:1.1,atk:1,spd:15,rng:8,iv:.9},crab:{hp:1.7,atk:.9,spd:11,rng:8,iv:1.1},cactus:{hp:1,atk:1.1,spd:9,rng:50,iv:1.5},
  jelly:{hp:.9,atk:.9,spd:13,rng:40,iv:1.3}};
 const BOSSB={hp:12,atk:2.4,spd:10,rng:10,iv:1.6};
 const EHP=w=>CFG.hp0*Math.pow(CFG.hpx,w-1),EATK=w=>CFG.atk0*Math.pow(CFG.atkx,w-1);
 const RELICS=[
  {id:'clover',n:'행운의 클로버',ic:'clover',max:3,d:l=>`만능 별이 더 자주 나옵니다 (${l}단계)`},
  {id:'lever',n:'여분의 손잡이',ic:'lever',max:1,rare:1,d:()=>'웨이브마다 돌리기 +1번'},
  {id:'lens',n:'대각선 렌즈',ic:'lens',max:1,d:()=>'대각선 한 줄은 동료 2기 소환'},
  {id:'bell',n:'잭팟 종',ic:'bell',max:1,d:()=>'한 번에 3줄 이상이면 동료 1기 추가'},
  {id:'flag',n:'전투 깃발',ic:'flag',max:9,d:l=>`아군 공격력 +${20*l}%`},
  {id:'armor',n:'강철 방패',ic:'armor',max:9,d:l=>`아군 체력 +${25*l}%`},
  {id:'feather',n:'신속의 깃털',ic:'feather',max:5,d:l=>`아군 공격 속도 +${12*l}%`},
  {id:'eye',n:'매의 눈',ic:'eye',max:4,d:l=>`아군 치명타 확률 +${12*l}%`},
  {id:'spring',n:'생명의 샘',ic:'spring',max:3,d:l=>`아군이 초마다 체력 ${2*l}% 회복`},
  {id:'arrow',n:'꿰뚫는 화살',ic:'arrow',max:1,d:()=>'원거리 공격이 뒤의 적 하나를 더 맞힘'},
  {id:'pouch',n:'황금 주머니',ic:'pouch',max:3,d:l=>`원정 골드 +${30*l}%`},
  {id:'heart',n:'수호의 심장',ic:'heartR',max:99,rare:1,instant:1,d:()=>'하트 +1 (최대 5)'},
  {id:'stone',n:'합성의 돌',ic:'stone',max:99,rare:1,instant:1,d:()=>'별이 가장 낮은 아군 하나가 한 단계 성장'},
  {id:'horn',n:'소집 나팔',ic:'horn',max:99,instant:1,d:()=>'동료 2기를 바로 소환'}];
 const orb=el=>({id:'orb_'+el,n:ELNAME[el]+'의 구슬',ic:el,max:4,d:l=>`${ELNAME[el]} 속성 아군 공격력 +${35*l}%`});
 const relicDef=id=>id.startsWith('orb_')?orb(id.slice(4)):RELICS.find(r=>r.id===id);

 const box=$('#sScene'),cv=$('#scv'),g=cv.getContext('2d'),panel=$('#sPanel');
 let run=null,F=null,anim=false,LW=188,LH=120,bg=null,bgArea=-1,now=0,sfxT=0,barT=0,cells=[];
 const parts=[],rings=[];
 if(!S.slot)S.slot={};
 S.slot=Object.assign({best:0,run:null,spd:1},S.slot);

 /* ---------- 덱과 수치 ---------- */
 const rl=id=>run&&run.relics[id]||0;
 const cdat=id=>S.comps[id]||{lv:1,st:1};
 const upow=id=>{const c=CMAP[id],d=cdat(id);return RPOW[c.rar]*(1+.04*(d.lv-1))*STPOW[d.st-1]};
 const uname=id=>CMAP[id].names[cdat(id).st-1];
 function roleOf(c){if(c.fx==='heal')return'healer';if(c.fx==='hp'&&c.tribe==='beast')return'tank';if(c.tribe==='mystic')return'caster';if(c.tribe==='spirit')return'ranged';return'melee'}
 function passive(c){const r=roleOf(c);
  if(c.fx==='heal')return'다친 아군을 치료';if(c.fx==='gold')return'원정 골드 +15%';if(c.fx==='crit')return'치명타 30%';
  if(c.fx==='all')return'아군 공격력 +8%';if(c.fx==='skill')return'넓은 범위 마법';if(c.fx==='hp')return r==='tank'?'단단한 몸으로 버팀':'아군 체력 +10%';
  return r==='caster'?'주변 적을 함께 공격':r==='ranged'?'멀리서 공격':'앞에서 싸움'}
 function deckIds(){const ids=S.team.filter(id=>CMAP[id]).slice(0,4);
  const own=Object.keys(S.comps).filter(id=>CMAP[id]&&!ids.includes(id)).sort((a,b)=>RARI[CMAP[b].rar]-RARI[CMAP[a].rar]||S.comps[b].lv-S.comps[a].lv);
  while(ids.length<3&&own.length)ids.push(own.shift());
  for(const id of['c1','c2','c3'])if(ids.length<3&&!ids.includes(id))ids.push(id);
  return ids}
 function waveDef(w){const r=rng(w*97+13),boss=w%5===0,area=Math.floor((w-1)/5)%AREAS.length,A=AREAS[area];
  const el=r()<.5?A.fav:EL[Math.floor(r()*5)],pool=MONS.slice(0,Math.min(MONS.length,2+Math.floor(w/1.5)));
  const n=boss?Math.min(6,2+Math.floor(w/5)):Math.min(12,3+Math.floor(w*CFG.cnt)),list=[];
  for(let i=0;i<n;i++){const m=pool[Math.floor(r()*pool.length)];list.push({spr:m[0],name:m[1],fly:!!m[2],el:r()<.8?el:EL[Math.floor(r()*5)]})}
  if(boss){const b=BOSSES[(w/5-1)%BOSSES.length];list.unshift({spr:b[0],name:b[1],el,boss:true})}
  return{w,boss,area,el,list,hp:EHP(w),atk:EATK(w)}}

 /* ---------- 슬롯 규칙 ---------- */
 const maxSpins=()=>CFG.spins+rl('lever');
 function rollSym(){const ids=run.deck.concat(['coin','wild']),ws=run.deck.map(id=>SYMW[CMAP[id].rar]).concat([CFG.coin,CFG.wild+.14*rl('clover')]);let r=Math.random()*ws.reduce((a,b)=>a+b,0);
  for(let i=0;i<ws.length;i++){r-=ws[i];if(r<0)return ids[i]}return ids[0]}
 const bestId=()=>run.deck.slice().sort((a,b)=>upow(b)-upow(a))[0];
 function evalLines(grid){const out=[];
  LINES.forEach((L,i)=>{const nw=L.map(j=>grid[j]).filter(x=>x!=='wild');let id=null;
   if(!nw.length)id=bestId();else if(nw.every(x=>x===nw[0]))id=nw[0];
   if(id)out.push({cells:L,id,coin:id==='coin',n:id!=='coin'&&i>=6&&rl('lens')?2:1})});
  return out}
 function resolve(){const lines=evalLines(run.grid),ul=lines.filter(L=>!L.coin),extra=[];let msg='';
  if(!ul.length){const cnt={};run.grid.forEach(s=>{if(s!=='wild'&&s!=='coin')cnt[s]=(cnt[s]||0)+1});
   const id=Object.keys(cnt).sort((a,b)=>cnt[b]-cnt[a])[0]||run.deck[0];extra.push(id);msg='동료 줄이 없어 '+uname(id)+' 1기만 합류'}
  else if(ul.length>=3&&rl('bell')){extra.push(ul[0].id);msg='잭팟 종! 동료 1기 추가'}
  return{lines,extra,msg}}
 function addUnit(id){run.units.push({id,star:1,bonus:0});let merged=0,absorbed=false;
  for(let s=1;s<=2;s++)for(;;){const same=run.units.filter(u=>u.id===id&&u.star===s);if(same.length<3)break;
   const three=same.slice(0,3),bonus=three.reduce((a,u)=>a+(u.bonus||0),0)/3;
   run.units=run.units.filter(u=>!three.includes(u));run.units.push({id,star:s+1,bonus});merged=s+1}
  if(run.units.length>CAP){const pw=u=>upow(u.id)*STAR[u.star-1]*(1+(u.bonus||0));
   const low=run.units.slice().sort((a,b)=>pw(a)-pw(b))[0];run.units.splice(run.units.indexOf(low),1);
   const host=run.units.filter(u=>u.id===low.id).sort((a,b)=>pw(b)-pw(a))[0]||run.units.slice().sort((a,b)=>pw(b)-pw(a))[0];
   host.bonus=(host.bonus||0)+.6*pw(low)/(upow(host.id)*STAR[host.star-1]);absorbed=true}
  return{merged,absorbed}}

 /* ---------- 전장 만들기 ---------- */
 const Y0=()=>LH-GH+11,Y1=()=>LH-4;
 function mkAlly(u){const c=CMAP[u.id],r=roleOf(c),b=ROLES[r],p=upow(u.id)*STAR[u.star-1]*(1+(u.bonus||0));
  let hp=b.hp*p*(1+.01*S.up.hp),at=b.atk*p*(1+.01*S.up.atk),iv=b.iv,aoe=b.aoe||0,crit=5;
  if(c.fx==='dmg')at*=1.15;if(c.fx==='crit')crit=30;if(c.fx==='skill'){aoe*=1.8;at*=1.3;iv=2.2}
  return{side:0,id:u.id,el:c.el,role:r,fly:c.fly,spr:creature(c.spr,c.el,u.star),star:u.star,k:1,rad:0,hp,max:hp,atk:at,iv,cd:Math.random()*iv*.7,
   rng:b.rng+(b.rng>12?Math.round(Math.random()*14-9):0),spd:b.spd,aoe,crit,regen:0,x:0,y:0,hx:0,hy:0,hitT:-9,atkT:-9,walk:0,ph:Math.random()*6,bornT:-1e9,dead:false}}
 function allies(list){const al=list.map(mkAlly);
  let aAtk=1+.2*rl('flag'),aHp=1+.25*rl('armor');
  list.forEach(u=>{const c=CMAP[u.id];if(c.fx==='all')aAtk+=.08*u.star;if(c.fx==='hp'&&roleOf(c)!=='tank')aHp+=.1*u.star});
  al.forEach(a=>{a.atk*=aAtk*(1+.35*rl('orb_'+a.el));a.max*=aHp;a.hp=a.max;a.iv/=1+.12*rl('feather');a.crit+=12*rl('eye');a.regen=.02*rl('spring')});
  const col={f:[],m:[],b:[]};al.forEach(a=>col[a.role==='melee'||a.role==='tank'?'f':a.role==='ranged'?'m':'b'].push(a));
  const put=(arr,fx)=>arr.forEach((a,i)=>{const sub=Math.floor(i/4),n=Math.min(4,arr.length-sub*4),j=i%4;
   a.hx=Math.round(LW*fx-sub*13+(j%2?7:0));a.hy=Math.round(Y0()+(Y1()-Y0())*((j+.5)/n));a.x=a.hx;a.y=a.hy});
  put(col.f,.37);put(col.m,.23);put(col.b,.1);return al}
 function mkEnemy(m,W){const b=m.boss?BOSSB:MOB[m.spr],hp=W.hp*b.hp;
  return{side:1,name:m.name,el:m.el,role:b.rng>12?'ranged':'melee',fly:!!m.fly,boss:!!m.boss,spr:creature(m.spr,m.el,1,!!m.boss),star:1,k:m.boss?2:1,rad:m.boss?8:0,
   hp,max:hp,atk:W.atk*b.atk,iv:b.iv,cd:.4+Math.random()*b.iv,rng:b.rng,spd:b.spd,aoe:m.boss?14:0,crit:0,regen:0,x:0,y:0,hx:0,hy:0,hitT:-9,atkT:-9,walk:0,ph:Math.random()*6,bornT:-1e9,dead:false}}
 function buildField(){const W=waveDef(run.wave),en=W.list.map(m=>mkEnemy(m,W));let i=0;
  en.forEach(e=>{if(e.boss){e.x=LW-24;e.y=Math.round((Y0()+Y1())/2)+3;return}
   const c=Math.floor(i/4),j=i%4;e.x=LW-13-c*12-(W.boss?30:0)-(j%2?5:0);e.y=Math.round(Y0()+(Y1()-Y0())*((j+.5)/4));i++});
  if(run.carry&&run.carry.length===en.length)en.forEach((e,k)=>{const c=run.carry[k];if(c<=0){e.dead=true;e.hp=0}else e.hp=e.max*c});
  F={t:0,phase:'ready',units:allies(run.units).concat(en),shots:[],W,total:en.reduce((a,e)=>a+e.max,0),kills:0}}
 function refreshAllies(newId){if(!F)return;const old=F.units.filter(u=>u.side===0),al=allies(run.units);
  if(newId){const nu=al.filter(a=>a.id===newId).pop();if(nu){nu.bornT=now;burst(nu.x,nu.y-8,RAMP[nu.el],10)}}
  al.forEach(a=>{const o=old.find(x=>x.id===a.id&&x.star===a.star&&!x._u);if(o){o._u=1;a.ph=o.ph}});
  F.units=al.concat(F.units.filter(u=>u.side===1))}

 /* ---------- 전투 계산 (화면과 무관) ---------- */
 function hit(t,dmg,src){if(t.dead)return;t.hp-=dmg;t.hitT=F.t;
  if(t.hp<=0){t.dead=true;if(t.side)F.kills++;burst(t.x,t.y-7*t.k,RAMP[t.el],t.boss?26:9);bsfx(t.boss?'boom':'pop')}else bsfx('hit')}
 function splash(side,x,y,r,dmg,src){rings.push({x,y:y-4,r:2,max:r,t:0,life:240,c:src?RAMP[src.el][0]:'#ffffff'});
  for(const t of F.units)if(!t.dead&&t.side!==side&&Math.hypot(t.x-x,(t.y-y)*.7)<=r+t.rad)hit(t,dmg,src)}
 function attack(u,t,enr){u.atkT=F.t;const heal=u.role==='healer'&&t.side===u.side;let dmg=u.atk*enr;
  if(!heal){if(u.role==='healer')dmg*=.4;if(STRONG[u.el]===t.el)dmg*=1.5;if(Math.random()*100<u.crit)dmg*=2}
  if(u.rng>12){const d=Math.hypot(t.x-u.x,t.y-u.y);F.shots.push({x0:u.x,y0:u.y-9,t,tx:t.x,ty:t.y-7*t.k,p:0,dur:Math.max(.12,d/120),dmg,src:u,heal,aoe:u.aoe,col:heal?['#c0ffd8','#3ddc84']:RAMP[u.el]})}
  else if(u.aoe)splash(u.side,t.x,t.y,u.aoe,dmg,u);else hit(t,dmg,u)}
 function land(s){const t=s.t,u=s.src;
  if(s.heal){if(!t.dead){t.hp=Math.min(t.max,t.hp+s.dmg);burst(t.x,t.y-10,['#c0ffd8','#3ddc84','#ffffff'],4,1)}return}
  if(s.aoe){splash(u.side,s.tx,s.ty+7,s.aoe,s.dmg,u);return}
  if(t.dead)return;hit(t,s.dmg,u);
  if(u.side===0&&u.role==='ranged'&&rl('arrow')){let b=null,bd=1e9;for(const o of F.units){if(o.dead||o.side!==1||o===t)continue;const d=Math.hypot(o.x-t.x,o.y-t.y);if(d<bd&&d<26){bd=d;b=o}}if(b)hit(b,s.dmg*.5,u)}}
 function step(dt){F.t+=dt;const U=F.units,enr=F.t>35?1+(F.t-35)*.06:1;let a0=0,a1=0;
  for(const u of U){if(u.dead)continue;u.side?a1++:a0++;if(u.regen)u.hp=Math.min(u.max,u.hp+u.max*u.regen*dt);u.cd-=dt;
   let t=null,heal=false;
   if(u.role==='healer'){let bp=.97;for(const o of U){if(o.dead||o.side!==u.side||o===u)continue;const p=o.hp/o.max;if(p<bp){bp=p;t=o}}heal=!!t}
   if(!t){let bd=1e9;for(const o of U){if(o.dead||o.side===u.side)continue;const d=Math.hypot(o.x-u.x,(o.y-u.y)*1.4)-o.rad;if(d<bd){bd=d;t=o}}}
   if(!t)continue;
   const dx=t.x-u.x,dy=t.y-u.y,d=Math.hypot(dx,dy*.7)-(heal?0:t.rad);
   if(d>u.rng){const m=u.spd*dt/Math.max(1,Math.hypot(dx,dy));u.x+=dx*m;u.y+=dy*m*.8;u.walk+=dt}
   else if(u.cd<=0){u.cd=u.iv;attack(u,t,enr)}}
  for(let i=0;i<U.length;i++){const a=U[i];if(a.dead)continue;
   for(let j=i+1;j<U.length;j++){const b=U[j];if(b.dead||b.side!==a.side)continue;const dx=b.x-a.x,dy=b.y-a.y;
    if(Math.abs(dx)<9&&Math.abs(dy)<6){const s=(dy>=0?1:-1)*13*dt;a.y-=s;b.y+=s;if(Math.abs(dx)<3){const q=(dx>=0?1:-1)*5*dt;a.x-=q;b.x+=q}}}
   a.y=Math.max(Y0(),Math.min(Y1(),a.y));a.x=Math.max(4,Math.min(LW-4,a.x))}
  for(let i=F.shots.length-1;i>=0;i--){const s=F.shots[i];s.p+=dt/s.dur;if(!s.t.dead){s.tx=s.t.x;s.ty=s.t.y-7*s.t.k}if(s.p>=1){F.shots.splice(i,1);land(s)}}
  return a1===0?'win':a0===0?'lose':null}

 /* ---------- 유물 ---------- */
 function relicChoices(boss){const pool=RELICS.concat([...new Set(run.deck.map(id=>CMAP[id].el))].map(orb)).filter(r=>{
   if(rl(r.id)>=r.max)return false;if(r.id==='heart'&&run.hearts>=MAXHEART)return false;
   if(r.id==='stone'&&!run.units.some(u=>u.star<3))return false;if(r.id==='arrow'&&!run.deck.some(id=>roleOf(CMAP[id])==='ranged'))return false;return true});
  const out=[];let guard=0;
  while(out.length<3&&pool.length&&guard++<200){const ws=pool.map(r=>r.rare?(boss&&!out.length?3:.45):1);let x=Math.random()*ws.reduce((a,b)=>a+b,0),k=0;
   for(;k<ws.length-1;k++){x-=ws[k];if(x<0)break}out.push(pool.splice(k,1)[0])}
  return out}
 function applyRelic(id){const r=relicDef(id);if(!r)return;
  if(id==='heart')run.hearts=Math.min(MAXHEART,run.hearts+1);
  else if(id==='stone'){const u=run.units.filter(x=>x.star<3).sort((a,b)=>a.star-b.star||upow(a.id)-upow(b.id))[0];
   if(u){u.star++;const three=run.units.filter(x=>x.id===u.id&&x.star===u.star);if(u.star<3&&three.length>=3){run.units=run.units.filter(x=>!three.includes(x));run.units.push({id:u.id,star:u.star+1,bonus:0})}}}
  else if(id==='horn'){for(let i=0;i<2;i++)addUnit(run.deck[Math.floor(Math.random()*run.deck.length)])}
  if(!r.instant)run.relics[id]=rl(id)+1}

 /* ---------- 보상 ---------- */
 function wgold(w){let gm=1+.3*rl('pouch');const kinds=new Set(run.units.filter(u=>CMAP[u.id].fx==='gold').map(u=>u.id));gm+=.15*kinds.size;
  return Math.round(15*Math.pow(1.16,Math.max(0,Math.min(S.best,400)-2))*(.5+.12*w)*goldMult()*gm)}
 function grant(w,boss){const e=run.earned,gold=wgold(w);
  S.gold+=gold;e.gold+=gold;let txt='+'+fmt(gold)+' 골드';
  if(boss){let gem=15+5*Math.floor(w/5);if(w>S.slot.best)gem+=30;S.gems+=gem;e.gems+=gem;S.stones++;e.stones++;txt+=' · 보석 '+gem+' · 진화석 1';
   if(w%20===0){S.tickets++;e.tickets++;txt+=' · 소환권 1'}}
  if(w>S.slot.best){S.slot.best=w;e.rec=1}bump('slot');return txt}
 function persist(){S.slot.run=run?JSON.parse(JSON.stringify({wave:run.wave,hearts:run.hearts,deck:run.deck,units:run.units,relics:run.relics,earned:run.earned,pending:run.pending||0,carry:run.carry||null})):null;save()}

 /* ---------- 화면: 장면 그리기 ---------- */
 function size(){const W=box.clientWidth,H=box.clientHeight;if(!W||!H)return;const lw=Math.ceil(W/SC),lh=Math.max(70,Math.ceil(H/SC));
  if(lw===LW&&lh===LH&&cv.width===LW&&cv.height===LH)return;LW=lw;LH=lh;GH=Math.max(40,Math.min(64,Math.round(LH*.32)));cv.width=LW;cv.height=LH;cv.style.width=LW*SC+'px';cv.style.height=LH*SC+'px';bg=null;
  if(F&&F.phase!=='fight'){if(run){buildField();renderTop()}else preview()}}
 function burst(x,y,col,n,up){for(let i=0;i<n;i++)parts.push({x,y,vx:(Math.random()-.5)*.09,vy:up?-.02-Math.random()*.03:(Math.random()-.7)*.1,g:up?0:.0003,life:260+Math.random()*260,t:0,c:col[i%col.length]})}
 function bsfx(n){if(now-sfxT<120)return;sfxT=now;Snd.sfx(n)}
 function draw(t,dtr){const area=F&&F.W?F.W.area:0;
  if(!bg||bgArea!==area){bg=mk(LW,LH);paintBg(bg.getContext('2d'),LW,LH,area,GH);bgArea=area}
  g.imageSmoothingEnabled=false;g.drawImage(bg,0,0);
  const by=Y0()-4;g.fillStyle='#6b3f22';g.fillRect(4,by-15,1,17);g.fillStyle='#e8483a';g.fillRect(5,by-15,7,5);g.fillStyle='#ff9a8a';g.fillRect(5,by-15,7,1);g.fillStyle='#a82a22';g.fillRect(10,by-13,2,1);
  if(F){const L=F.units.filter(u=>!u.dead).sort((a,b)=>a.y-b.y),fight=F.phase==='fight';
   for(const u of L){const k=u.k,c=u.spr;let x=Math.round(u.x)-14*k,y=Math.round(u.y)-23*k;
    const sa=F.t-u.atkT;if(sa<.16)x+=Math.round(Math.sin(sa/.16*Math.PI)*3)*(u.side?-1:1);
    if(u.fly)y+=-5+Math.round(Math.sin(t/260+u.ph)*2);else if(fight?Math.floor(u.walk*7)%2:Math.sin(t/400+u.ph)>0)y-=1;
    const born=t-u.bornT;if(born<220)y-=Math.round((1-born/220)*9);
    g.fillStyle='rgba(0,0,0,.28)';g.fillRect(Math.round(u.x)-5*k,Math.round(u.y),10*k,k);
    g.drawImage(fight&&F.t-u.hitT<.05?whiten(c):c,x,y,CW*k,CH*k);
    if(!fight&&F.phase!=='done'&&u.hp>=u.max)continue;const w=k>1?22:10,bx=Math.round(u.x)-w/2,hy=y+c.top*k-3;g.fillStyle='#0b0818';g.fillRect(bx-1,hy-1,w+2,3);g.fillStyle=u.side?'#e8483a':'#3ddc84';g.fillRect(bx,hy,Math.max(1,Math.round(w*Math.max(0,u.hp)/u.max)),1)}
   for(const s of F.shots){const q=Math.min(1,s.p),x=Math.round(s.x0+(s.tx-s.x0)*q),y=Math.round(s.y0+(s.ty-s.y0)*q-Math.sin(q*Math.PI)*5);
    g.fillStyle=s.col[1];g.fillRect(x-1,y-1,3,3);g.fillStyle=s.col[0];g.fillRect(x,y,2,2);g.fillStyle='#ffffff';g.fillRect(x,y,1,1)}}
  for(let i=rings.length-1;i>=0;i--){const r=rings[i];r.t+=dtr;if(r.t>r.life){rings.splice(i,1);continue}const rr=r.r+(r.max-r.r)*(r.t/r.life),n=Math.ceil(rr*5);g.fillStyle=r.c;
   for(let a=0;a<n;a++){const an=a/n*6.283;g.fillRect(Math.round(r.x+Math.cos(an)*rr),Math.round(r.y+Math.sin(an)*rr*.6),1,1)}}
  for(let i=parts.length-1;i>=0;i--){const p=parts[i];p.t+=dtr;if(p.t>p.life){parts.splice(i,1);continue}p.x+=p.vx*dtr;p.y+=p.vy*dtr;p.vy+=p.g*dtr;g.fillStyle=p.c;g.fillRect(Math.round(p.x),Math.round(p.y),1,1)}}
 function frame(t){const dtr=Math.min(50,t-now);now=t;if(!box.offsetParent)return;size();
  if(F&&F.phase==='fight'){let dt=dtr/1000*S.slot.spd;while(dt>0){const d=Math.min(.04,dt),r=step(d);dt-=d;if(r){finish(r);break}}
   if(t-barT>120){barT=t;renderBar()}}
  draw(t,dtr)}

 /* ---------- 화면: 위쪽 정보 ---------- */
 const heartsHTML=()=>{let s='';const n=run?run.hearts:0;for(let i=0;i<Math.max(HEARTS,n);i++)s+=`<img src="${iconURL(i<n?'heartR':'heartE')}" alt="">`;return s};
 function renderTop(){const top=$('#sTop');
  if(!run){$('#sWave').textContent='슬롯 원정';$('#sHearts').innerHTML=S.slot.best?`최고 웨이브 ${S.slot.best}`:'';$('#sBar').style.display='none';$('#sRelics').innerHTML='';return}
  const W=F.W;$('#sBar').style.display='';$('#sWave').textContent=`웨이브 ${run.wave} · ${AREAS[W.area].name}`;$('#sHearts').innerHTML=heartsHTML();
  const names=[...new Set(W.list.filter(m=>!m.boss).map(m=>m.name))].slice(0,2).join('·'),bossN=W.boss?W.list[0].name:'';
  $('#sInfo').innerHTML=`${elTag(W.el)}<span>${W.boss?'보스 '+bossN:names+' 무리'}</span>`;
  renderBar();
  $('#sRelics').innerHTML=Object.keys(run.relics).map(id=>{const r=relicDef(id),l=run.relics[id];return`<span><img src="${iconURL(r.ic)}" alt="">${l>1?`<b class="ol">${l}</b>`:''}</span>`}).join('')}
 function renderBar(){if(!run||!F||!F.W)return;const en=F.units.filter(u=>u.side===1),alive=en.filter(u=>!u.dead),left=alive.reduce((a,e)=>a+Math.max(0,e.hp),0);
  $('#sBar>i').style.width=Math.max(0,left/F.total*100)+'%';
  $('#sCnt').innerHTML=F.phase!=='ready'?`남은 적 ${alive.length}`:`약점 ${WEAK(F.W.el).map(e=>ELNAME[e]).join('·')} · ${alive.length}마리`}
 function banner(txt){const m=$('#sMsg');m.textContent=txt;m.classList.remove('on');void m.offsetWidth;m.classList.add('on')}
 const say=txt=>{const e=$('#sLine');if(e)e.textContent=txt};

 /* ---------- 화면: 아래 패널 ---------- */
 const symImg=id=>id==='coin'?`<img class="wild" src="${iconURL('coin')}" alt="">`:id==='wild'?`<img class="wild" src="${iconURL('star')}" alt="">`:id?`<img src="${sprURL(CMAP[id].spr,CMAP[id].el,cdat(id).st)}" alt="">`:'<b class="q">?</b>';
 function cellSize(){const W=$('#app').clientWidth;return Math.max(52,Math.min(84,Math.floor((W-158)/3),Math.floor((window.innerHeight*.36-26)/3)))}
 function deckHTML(ids){return`<div class="deck">`+ids.map(id=>{const c=CMAP[id],d=cdat(id);return`<div class="dk r${c.rar}"><div class="dimg">${symImg(id)}</div><b>${c.names[d.st-1]}</b><span>${ROLES[roleOf(c)].n} · ${ELNAME[c.el]}</span><em>${passive(c)}</em></div>`}).join('')+`</div>`}
 function preview(){const sv=run;run=null;F={t:0,phase:'ready',units:allies(deckIds().map(id=>({id,star:1,bonus:0}))),shots:[],W:null,total:1,kills:0};run=sv}
 function renderLobby(){const ids=deckIds(),sv=S.slot.run;
  panel.innerHTML=`<div id="sLobby"><h2>슬롯 원정</h2><p class="sub">슬롯을 돌려 동료를 부르고, 몰려오는 적을 자동 전투로 막아내세요. 편성한 동료가 슬롯 그림이 됩니다.</p>${deckHTML(ids)}
   <div class="card"><div class="info"><b>최고 기록</b><span>${S.slot.best?'웨이브 '+S.slot.best+' 돌파':'아직 기록이 없어요'} · 보스(5의 배수)마다 보석과 진화석</span></div></div>
   <div class="btns">${sv?`<button class="pbtn green" data-s="cont">이어하기 · 웨이브 ${sv.wave}</button>`:''}<button class="pbtn" data-s="start">${sv?'새로 출발':'원정 출발'}</button><button class="pbtn gray" data-s="help">방법</button></div></div>`;
  preview();renderTop()}
 function renderMachine(){const cs=cellSize();
  panel.innerHTML=`<div id="mach"><div id="reels" style="grid-template-columns:repeat(3,${cs}px);grid-auto-rows:${cs}px">${'<button class="cell"></button>'.repeat(9)}</div>
   <div id="mside"><div id="sSpins"></div><button class="pbtn" data-s="spin" id="sSpin">돌리기</button><button class="pbtn green" data-s="go" id="sGo">출전!</button>
   <div class="row2"><button class="pbtn gray sm" data-s="spd" id="sSpd"></button><button class="pbtn gray sm" data-s="quit">포기</button></div></div></div>
   <div id="sLine"></div><div id="sArmy"></div>`;
  cells=$$('#reels .cell');cells.forEach((c,i)=>c.dataset.i=i);paintCells();updateSide();renderArmy()}
 function paintCells(){cells.forEach((c,i)=>{c.innerHTML=symImg(run.grid?run.grid[i]:null);c.classList.toggle('hold',!!run.hold[i]);c.classList.remove('win','spin')});markMade()}
 function markMade(){const made=new Set();if(run.grid&&run.phase==='spin')evalLines(run.grid).forEach(L=>L.cells.forEach(j=>made.add(j)));cells.forEach((c,i)=>c.classList.toggle('made',made.has(i)))}
 function updateSide(){if(!run||!$('#sSpin'))return;const spin=run.phase==='spin',left=run.spins;
  $('#sSpins').innerHTML=spin?`남은 돌리기<br><b>${left}</b>`:`유닛<br><b>${run.units.length}/${CAP}</b>`;
  $('#sSpin').disabled=!spin||anim||left<=0;$('#sSpin').textContent=run.grid?'다시 돌리기':'돌리기';
  $('#sGo').disabled=!spin||anim||!run.grid;$('#sGo').classList.toggle('pulse',spin&&!anim&&!!run.grid&&left<=0);
  $('#sSpd').textContent='속도 ×'+S.slot.spd;$('#mach').classList.toggle('off',!spin)}
 function renderArmy(){const e=$('#sArmy');if(!e)return;const us=run.units.slice().sort((a,b)=>b.star-a.star||upow(b.id)-upow(a.id));
  e.innerHTML=us.length?us.map(u=>{const c=CMAP[u.id];return`<span class="uchip s${u.star}"><img src="${sprURL(c.spr,c.el,u.star)}" alt=""><b>${'★'.repeat(u.star)}</b>${u.bonus?'<i>+</i>':''}</span>`}).join('')+`<span class="ucnt">${us.length}/${CAP}</span>`:'<span class="ucnt">아직 아군이 없어요. 슬롯을 돌려 동료를 부르세요.</span>'}
 function lineHint(){if(!run.grid)return'돌리기를 눌러 동료를 부르세요';const L=evalLines(run.grid);
  if(run.spins>0)return L.length?`완성 ${L.length}줄 · 칸을 눌러 고정하고 더 노려 보세요`:'칸을 눌러 고정하고 나머지만 다시 돌리세요';
  return L.length?`완성 ${L.length}줄 · 출전을 누르세요`:'완성한 줄이 없어요 · 출전을 누르세요'}

 /* ---------- 진행 ---------- */
 function begin(saved){run=saved?Object.assign({grid:null,hold:[],spins:0,phase:'spin'},JSON.parse(JSON.stringify(saved))):{wave:1,hearts:HEARTS,deck:deckIds(),units:[],relics:{},earned:{gold:0,gems:0,stones:0,tickets:0},pending:0,grid:null,hold:[],spins:0,phase:'spin'};
  if(!saved)run.units=run.deck.map(id=>({id,star:1,bonus:0}));
  run.deck=run.deck.filter(id=>CMAP[id]);run.units=run.units.filter(u=>CMAP[u.id]);
  renderMachine();size();if(run.pending){buildField();renderTop();offerRelic()}else enterSpin();
  if(!S.tut.slot&&!run.pending){S.tut.slot=1;openHelp()}}
 function enterSpin(){run.phase='spin';run.spins=maxSpins();run.grid=null;run.hold=Array(9).fill(false);run.pending=0;anim=false;persist();
  buildField();paintCells();updateSide();renderArmy();renderTop();say(lineHint());Snd.bgm(F.W.boss?'boss':'field');
  banner(F.W.boss?'보스 웨이브!':'웨이브 '+run.wave)}
 function spin(){if(anim||!run||run.phase!=='spin'||run.spins<=0)return;run.spins--;anim=true;Snd.sfx('roll');
  if(!run.grid)run.grid=Array(9).fill(null);for(let i=0;i<9;i++)if(!run.hold[i])run.grid[i]=rollSym();
  cells.forEach((c,i)=>{c.classList.remove('made');if(!run.hold[i])c.classList.add('spin')});updateSide();say('두근두근…');
  const flick=setInterval(()=>cells.forEach(c=>{if(c.classList.contains('spin'))c.innerHTML=symImg(rollSym())}),80);
  [0,1,2].forEach(col=>setTimeout(()=>{[col,col+3,col+6].forEach(i=>{if(cells[i].classList.contains('spin')){cells[i].classList.remove('spin');cells[i].innerHTML=symImg(run.grid[i])}});Snd.sfx('card');
   if(col===2){clearInterval(flick);anim=false;if(!run)return;markMade();updateSide();say(lineHint());if(run.spins>0)hint('slotHold','칸을 누르면 고정돼요. 고정한 칸은 다시 돌려도 그대로!')}},360+col*190))}
 function toggleHold(i){if(anim||!run||run.phase!=='spin'||!run.grid||run.spins<=0)return;run.hold[i]=!run.hold[i];cells[i].classList.toggle('hold',run.hold[i]);Snd.sfx('ui')}
 function summon(id){const r=addUnit(id);refreshAllies(id);renderArmy();updateSide();
  if(r.merged){Snd.sfx('evo');say(`${uname(id)} ${'★'.repeat(r.merged)} 합체!`)}else if(r.absorbed)say('자리가 가득 차서 약한 아군을 흡수했어요');return r}
 function go(){if(anim||!run||run.phase!=='spin'||!run.grid)return;anim=true;Snd.sfx('ui');
  const R=resolve();let i=0;run.hold=Array(9).fill(false);cells.forEach(c=>c.classList.remove('hold','made'));updateSide();
  if(R.lines.length>=3){banner('잭팟!');Snd.sfx('nova')}
  const next=()=>{if(!run){anim=false;return}cells.forEach(c=>c.classList.remove('win'));
   if(i<R.lines.length){const L=R.lines[i++];L.cells.forEach(j=>{void cells[j].offsetWidth;cells[j].classList.add('win')});Snd.sfx('coin');
    if(L.coin){const gd=Math.round(wgold(run.wave)*.4);S.gold+=gd;run.earned.gold+=gd;ui();say(`금화 한 줄! 골드 +${fmt(gd)}`)}else{say(`${uname(L.id)} 소환!`);for(let k=0;k<L.n;k++)summon(L.id)}
    setTimeout(next,430);return}
   if(R.extra.length){say(R.msg);R.extra.forEach(id=>summon(id));R.extra=[];Snd.sfx('up');setTimeout(next,520);return}
   anim=false;fight()};
  next()}
 function fight(){run.phase='battle';F.phase='fight';F.units.forEach(u=>{u.x=u.hx||u.x;u.y=u.hy||u.y});updateSide();say('전투 중… 동료들이 알아서 싸웁니다');banner(F.W.boss?'보스 등장!':'전투 시작!');if(F.W.boss)Snd.sfx('boss')}
 function finish(res){F.phase='done';renderBar();const w=run.wave,boss=F.W.boss;
  if(res==='win'){const txt=grant(w,boss);run.wave=w+1;run.pending=1;run.carry=null;persist();ui();Snd.sfx(boss?'boss':'win');banner('승리!');say(txt);setTimeout(offerRelic,900)}
  else{run.hearts--;run.carry=F.units.filter(u=>u.side===1).map(u=>u.dead?0:Math.max(.05,u.hp/u.max));Snd.sfx('lose');banner('패배…');
   if(run.hearts<=0){setTimeout(()=>{if(run)over()},900)}else{say(`하트를 잃었어요. 적이 입은 피해는 그대로! 다시 도전 (하트 ${run.hearts})`);setTimeout(()=>{if(run)enterSpin()},1300)}}}
 function offerRelic(){if(!run)return;const ch=relicChoices((run.wave-1)%5===0);if(!ch.length){run.pending=0;enterSpin();return}
  modal(`<h3>유물 선택</h3><p>웨이브 ${run.wave-1} 돌파! 하나를 골라 원정대를 강화하세요.</p><div class="rel3">${ch.map(r=>`<button class="relc${r.rare?' rare':''}" data-act="slotRelic" data-id="${r.id}"><img src="${iconURL(r.ic)}" alt=""><b>${r.n}</b><span>${r.d(rl(r.id)+1)}</span></button>`).join('')}</div>`)}
 function pickRelic(id){if(!run)return;applyRelic(id);Snd.sfx('up');closeModal();enterSpin()}
 function over(){const e=run.earned,w=run.wave-1;run=null;S.slot.run=null;save();ui();
  modal(`<h3>원정 종료</h3><p>웨이브 ${w}까지 돌파했어요.${e.rec?'\n최고 기록입니다!':''}\n\n이번 원정에서 얻은 것\n골드 ${fmt(e.gold)} · 보석 ${e.gems} · 진화석 ${e.stones}${e.tickets?' · 소환권 '+e.tickets:''}\n\n동료를 레벨업·진화시키면 더 멀리 갈 수 있어요.</p><div class="btns"><button class="pbtn" data-act="slotAgain">다시 도전</button><button class="pbtn gray" data-act="close">닫기</button></div>`);
  renderLobby();Snd.bgm('field')}
 function openHelp(){modal(`<h3>슬롯 원정 방법</h3><p>① 돌리기를 누르면 3×3 슬롯이 돌아갑니다.\n② 같은 동료가 가로·세로·대각선으로\n한 줄이 되면 그 동료 1기가 소환됩니다.\n별 그림은 어떤 동료로도 쳐 줍니다.\n③ 칸을 눌러 고정하고 나머지만\n다시 돌릴 수 있어요.\n④ 출전을 누르면 동료들이 알아서 싸웁니다.\n\n같은 동료 같은 별 셋이 모이면\n합쳐져서 한 단계 위 별이 됩니다.\n적의 약점 속성 동료는 피해 1.5배!\n\n웨이브를 넘길 때마다 유물을 하나 고르고,\n지면 하트를 잃습니다. 하트가 없으면 끝!</p><button class="pbtn" data-act="close">확인</button>`)}
 function openArmy(){if(!run||!F)return;const al=F.units.filter(u=>u.side===0);
  modal(`<h3>원정대 ${run.units.length}/${CAP}</h3><div class="alist">${al.map(a=>{const c=CMAP[a.id];return`<div class="arow"><div class="dimg">${`<img src="${sprURL(c.spr,c.el,a.star)}" alt="">`}</div><div class="info"><b>${uname(a.id)} ${'★'.repeat(a.star)}</b><span>${ROLES[a.role].n} · ${ELNAME[a.el]} · ${passive(c)}</span><span>체력 ${fmt(a.max)} · 공격 ${fmt(a.atk)}</span></div></div>`}).join('')||'<p>아직 아군이 없어요.</p>'}</div>
   ${Object.keys(run.relics).length?`<h3 style="margin-top:10px">유물</h3><div class="alist">${Object.keys(run.relics).map(id=>{const r=relicDef(id);return`<div class="arow"><img class="ric" src="${iconURL(r.ic)}" alt=""><div class="info"><b>${r.n}</b><span>${r.d(run.relics[id])}</span></div></div>`}).join('')}</div>`:''}
   <button class="pbtn" data-act="close" style="margin-top:10px">닫기</button>`)}
 panel.addEventListener('click',e=>{const c=e.target.closest('.cell');if(c){toggleHold(+c.dataset.i);return}
  if(e.target.closest('#sArmy')){openArmy();return}
  const b=e.target.closest('[data-s]');if(!b||b.disabled)return;Snd.unlock();const a=b.dataset.s;
  if(a==='start'){Snd.sfx('ui');S.slot.run=null;begin(null)}else if(a==='cont'){Snd.sfx('ui');begin(S.slot.run)}else if(a==='help'){Snd.sfx('ui');openHelp()}
  else if(a==='spin')spin();else if(a==='go')go();
  else if(a==='spd'){S.slot.spd=S.slot.spd%3+1;Snd.sfx('ui');updateSide();save()}
  else if(a==='quit'){Snd.sfx('ui');modal(`<h3>원정 포기</h3><p>지금까지 얻은 보상은 그대로 남습니다.\n원정을 끝낼까요?</p><div class="btns"><button class="pbtn red" data-act="slotQuit">끝내기</button><button class="pbtn gray" data-act="close">계속하기</button></div>`)}});
 $('#sRelics').addEventListener('click',()=>openArmy());
 ACT.slotRelic=id=>pickRelic(id);
 ACT.slotAgain=()=>{closeModal();begin(null)};
 ACT.slotQuit=()=>{closeModal();if(run){run.hearts=0;over()}};
 $('#dotSlot').style.display=S.tut.slotSeen?'none':'block';
 RENDER.slot=()=>{if(!S.tut.slotSeen){S.tut.slotSeen=1;$('#dotSlot').style.display='none';save()}
  if(!run)renderLobby();size();if(run){updateSide();renderTop();Snd.bgm(F&&F.W&&F.W.boss?'boss':'field')}};
 window.addEventListener('resize',()=>{if(curView==='slot'){if(run&&run.phase==='spin'&&!anim){renderMachine()}size()}});
 (function loop(t){frame(t||0);requestAnimationFrame(loop)})();

 /* ---------- 화면 없이 돌려 보는 계산용 도구 (밸런스 확인) ---------- */
 function simRun(o){o=o||{};const sv=run,sF=F,sS=S.slot.run,gold=S.gold,gems=S.gems,st=S.stones,tk=S.tickets,best=S.slot.best,daily=JSON.stringify(S.daily),snd=S.snd,sc=S.comps;S.snd=false;if(o.comps)S.comps=o.comps;
  run={wave:1,hearts:HEARTS,deck:o.deck||deckIds(),units:[],relics:{},earned:{gold:0,gems:0,stones:0,tickets:0},grid:null,hold:[],spins:0,phase:'spin'};
  run.units=run.deck.map(id=>({id,star:1,bonus:0}));let lines=0,rounds=0,early=0,er=0,fails=[];const log=[];
  while(run.hearts>0&&run.wave<=(o.max||60)){run.spins=maxSpins();run.grid=Array(9).fill(null);run.hold=Array(9).fill(false);
   while(run.spins-->0){for(let i=0;i<9;i++)if(!run.hold[i])run.grid[i]=rollSym();
    if(o.smart!==0){const cnt={};run.grid.forEach(s=>{cnt[s]=(cnt[s]||0)+1});const tgt=run.deck.slice().sort((a,b)=>(cnt[b]||0)-(cnt[a]||0))[0];run.hold=run.grid.map(s=>s===tgt||s==='wild')}}
   const R=resolve(),nl=R.lines.filter(L=>!L.coin).length;lines+=nl;rounds++;if(run.wave<=8){early+=nl;er++}R.lines.forEach(L=>{if(!L.coin)for(let k=0;k<L.n;k++)addUnit(L.id)});R.extra.forEach(id=>addUnit(id));
   buildField();F.phase='fight';let res=null,n=0;while(!res&&n++<6000)res=step(.04);if(!res)res='lose';
   if(res==='win'){log.push(Math.round(F.t));run.wave++;run.carry=null;const ch=relicChoices((run.wave-1)%5===0);if(ch.length)applyRelic(ch[Math.floor(Math.random()*ch.length)].id)}else{run.hearts--;fails.push(run.wave);run.carry=F.units.filter(u=>u.side===1).map(u=>u.dead?0:Math.max(.05,u.hp/u.max))}}
  const out={wave:run.wave-1,early:+(early/Math.max(1,er)).toFixed(2),fails:fails.join(' '),units:run.units.map(u=>u.id+'*'+u.star).join(' '),lines:+(lines/rounds).toFixed(2),relics:Object.keys(run.relics).length,times:log.slice(-5)};
  run=sv;F=sF;S.slot.run=sS;S.gold=gold;S.gems=gems;S.stones=st;S.tickets=tk;S.slot.best=best;S.daily=JSON.parse(daily);S.snd=snd;S.comps=sc;parts.length=0;rings.length=0;return out}
 return{simRun,CFG,get run(){return run},get F(){return F},begin,spin,go,toggleHold,step,pickRelic};
})();
