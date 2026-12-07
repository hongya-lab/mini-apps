'use strict';
/* =====================================================================
   도트 그래픽 엔진: 스프라이트, 룬 타일, 아이콘, 배경을 모두 코드로 그린다.
   스프라이트는 왼쪽 절반(8칸)만 적고 좌우 대칭으로 펼친다.
   a/b/c = 속성 색(중간/어두움/밝음), 그 외 글자는 PAL의 고정 색.
   ===================================================================== */
function rng(seed){let a=seed>>>0;return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const mk=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};

const PAL={w:'#ffffff',k:'#1a1426',r:'#ff7a90',y:'#ffd84a',n:'#a8683c',m:'#6b3f22',g:'#b8bcc8',h:'#6b7080',l:'#5fd068',t:'#2a7a3a',s:'#ffe9c8',o:'#ff9d3a',p:'#ff6fa8',z:'#d9a066'};
const RAMP={
 fire:['#ffb36b','#f0582e','#a8281e'],water:['#9fdcff','#3f8fe8','#2452a8'],grass:['#b8f07a','#4fb848','#237a3a'],
 light:['#fff3a0','#f2c230','#b8791a'],dark:['#d2a8ff','#8b55e0','#4f2a9a'],heart:['#ffc2dc','#ff6fa8','#c23b74'],
 stone:['#c8ccd6','#8a90a0','#565b6b']};
const OUT='#1a1426';

const SPR={
 /* ---- 몬스터 ---- */
 slime:'......cc/....ccaa/...caaaa/..caaaaa/..aawkaa/..aawkaa/.aaaaaaa/.aaaaaar/.abaaaaa/.bbaaaaa/..bbbbbb',
 bat:'b......./bb....a./bab..aaa/baab.aaa/baaabwka/bbaaaaaa/.bbaaawa/..b.baaa/.....b.b',
 mushroom:'.....ccc/...ccaaa/..cawwaa/.caawwaa/.aaaaaaw/.aaaaaaw/.bbaaaaa/..bbbbbb/...sssss/...swkss/...sssss/...ssssr/....ssss',
 golem:'....gggg/...ggggg/...gakgg/...ggggg/.gghhhhh/ggggggaa/gggggaac/ghg.ggaa/ghg.gggg/.g..hggg/....ggg./....hhh.',
 ghost:'.....ccc/...ccaaa/..caaaaa/..aaaaaa/.aakkaaa/.aakkaaa/.aaaaaak/.aaaaaak/.aaaaaaa/.abaaaaa/.abaabaa/.b.ab.ab',
 wolf:'.aa...../.aca..../.aaaaaaa/.aaaaaaa/.awkaaaa/.aaaaass/..aaassk/..baasss/...bbasw/...aaaaa/..aaaaaa/..ab.ab./..ab.ab.',
 lizard:'....a..a/...aaaaa/..aaaaaa/..awkaaa/..aaaaaa/...aaass/.aa.asss/.aa.asss/..aaasss/....asss/...aaass/..aab...',
 crab:'.aa..wk./aaaa..a./aa.a..a./.aa..aaa/..aaaaaa/.caaaaaa/.aaaaaaa/.aaaaaar/.baaaaaa/..bbbbbb/.a.a.a../a..a.a..',
 cactus:'......rr/.....aaa/....acaa/....aaaa/.a..awka/.a..aaaa/.aa.aaaa/.aaaaaar/..aaaaaa/....aaaa/....abaa/...nnnnn/....mmmm',
 jelly:'.....ccc/...ccaaa/..caaaaa/..aaaaaa/.aawkaaa/.aaaaaaa/.aaaaaar/..bbbbbb/..a.a.a./..a.a.a./.a..a.a./....a...',
 demon:'y......./yy....../.yy..aaa/..yaaaaa/..aaaaaa/..akaaaa/..aykaaa/..aaaaaa/.baawawa/.bbaaaaa/bb.aaaaa/b..abbaa/...aab../...bbb..',
 dragon:'...y..../...yy.../....yaaa/...aaaaa/...awkaa/b..aaaaa/bb.aaass/bab.asks/baabaass/baaaaayy/bbaaayyy/.b.aayyy/...aaayy/...aab..',
 /* ---- 동료 ---- */
 ember:'.......a/......aa/.....aaa/..a..aaa/..aa.aay/..aaaayy/.aaaayyy/.aaaywky/.aaayyyy/.baayyyr/..baayyy/...bbaaa',
 drop:'.......c/......ca/.....caa/....caaa/...caaaa/..cwaaaa/..caaaaa/.caawkaa/.caaaaaa/.aaaaaar/.baaaaaa/..bbaaaa/....bbbb',
 sprout:'.ll...../llll..../ltlll..l/.ttlll.l/...ttlll/......tl/....ssss/...sssss/..sswkss/..ssssss/..sssssr/..nsssss/...nnsss',
 firefly:'......k./.....k../....hhhh/.ww.hwkh/wwwwhhhh/wwwwhhhh/.ww.hhhr/....aaaa/...aaccc/...aaccw/....baaa/......bb',
 shade:'...b..../...bb..b/..abbbbb/..abbbbb/.abyybbb/.abyybbb/.abbbbbb/.abbbbbk/abbbbbbb/abbbbbbb/bb.bbb.b/b..bb..b',
 mouse:'.nn...../nrrn..../nrrn.nnn/.nnnnnnn/..nnnnnn/..nwknnn/..nnnnns/..nnnssk/...nnsss/..nnnyyy/..nnyyyc/..nnyyyy/...n.nyy',
 fox:'..a...../..aa..../..aca.../..aaaaaa/..aaaaaa/.aawkaaa/.aaaaaww/..aawwwk/...wwwww/....aaaa/c...aaaw/cc..aaww/ccc.aaaa/.cc.ab..',
 turtle:'.....lll/....llll/....lwkl/....llll/..ccllll/.caaaall/.aaabaaa/laabaaba/llaaabaa/.laabaaa/..bbbbbb/..ll..ll',
 deer:'.n..n.../.n.nn.../..nnn.../...nn.../.zznzzzz/.zzzzzzz/..zwkzzz/..zzzzss/...zzsss/...zzssk/....zzss/...aaaaa/...zaaaz/...zz.z./...zm.m.',
 rabbit:'...ww.../..wrrw../..wrrw../..wrrw../..wwwwww/.wwwwwww/.wwkwwww/.wwkwwww/.wwwwwwr/..wwwwww/..gwwwww/.wwwwyyy/.wwwwyyc/..ww.gww',
 owl:'..a...../..aa..../..aaaaaa/.aaaaaaa/.awwwaaa/.awkwaay/.awwwayy/.aaaaaay/.baccacc/bbaacaac/bbacacca/.bbaaaaa/..bbbbbb/...yy...',
 bear:'.nn...../nnnn.nnn/nmnnnnnn/.nnnnnnn/.nnwknnn/.nnnnnss/.nnnnssk/..nnnsss/..nggggg/.nnggaag/.nngaaaa/.nngaaaa/..nggaag/..nnnggg/..nn....',
 lava:'...a..../....hhhh/...hhhhh/...hyyhh/...hhhhh/.hhhaahh/hhhahhaa/hhaahaac/hha.hhaa/hhh.hahh/.h..hhah/....hhh./....kkk.',
 whale:'..c..c../...c.c.c/.......c/....aaaa/..aaaaaa/.aaaaaaa/.awkaaaa/aaaaaaaa/aaaaaaaa/bassssss/.bssgsgs/..bsssss/...bbbbb',
 treant:'...lll.l/..llllll/.lltllll/.llllltl/..tlllll/...nnnnn/...nknnn/...nnnnn/...nnnmm/..nnmnnn/.nn.nnnn/....nnnn/...nn.nn/..nn..nn',
 toad:'..aaa.../.awkaa../.awkaaaa/aaaaaaaa/aaaaaaaa/aaaaaaaa/arrrrrrr/aaaaaaaa/.aacaaca/.baaaaaa/aab..baa/aa....aa',
 fairy:'.....aaa/....aaaa/....asss/.cc.asks/cwwc.sss/cwwwcwww/.cwwcwww/..cc.www/.....wpp/....wwpp/....wwww/......s.',
 witch:'.......b/......bb/.....bbb/....bbby/...bbbyy/.bbbbbbb/bbbbbbbb/..osssss/..osskss/..oosssr/..abbbbb/.aabbbyb/.abbbbbb/...kk...',
 child:'.....ll./....lll./....tlll/...lllll/..lllltl/..llssss/..lsskss/..lsssss/...ssssr/...aaaaa/..aacaaa/..aaaaaa/.....ss.',
 unicorn:'.......y/.......y/...w..wy/..pww.ww/.ppwwwww/.ppwkwww/..pwwwww/..ppwwww/...pwwgg/...pwwgk/....wwww/...wwwww/...ww.w./...wg.g.',
 reaper:'.....bbb/...bbbbb/..bbbbbb/..bbkkkk/..bkwwww/.bbkwkkw/.bbkwwww/.bbkkwkw/.bbbkkkk/bbabbbbb/bbabbbbb/.babbbab/.bb.bb.b'
};
const WING=['.cc..','ccwc.','cwwwc','.cwwc','..cwc','.cwc.','cc...'];

/* 캐릭터 한 장(28x26)을 그린다. stage 2 = 빛 테두리, stage 3 = 날개 + 후광, crown = 보스 왕관 */
const CW=28,CH=26,_cc={};
function creature(name,el,stage,crown){
 const st=stage||1,key=name+'|'+el+'|'+st+'|'+(crown?1:0);
 if(_cc[key])return _cc[key];
 const rows=SPR[name].split('/'),H=rows.length,ramp=RAMP[el],ox=6,oy=24-H;
 const px=[];for(let y=0;y<CH;y++)px.push(new Array(CW).fill(null));
 const col=ch=>ch==='.'?null:ch==='c'?ramp[0]:ch==='a'?ramp[1]:ch==='b'?ramp[2]:(PAL[ch]||'#ff00ff');
 rows.forEach((row,r)=>{if(row.length!==8)console.warn('sprite row',name,r,row);for(let c=0;c<8;c++){const v=col(row[c]||'.');if(v){px[oy+r][ox+c]=v;px[oy+r][ox+15-c]=v}}});
 let ctop=oy;for(let r=0;r<H;r++){if(px[oy+r][ox+7]){ctop=oy+r;break}}
 let top=oy;
 if(st>=3){const wy=Math.max(1,oy+Math.floor(H/2)-5);
  WING.forEach((row,r)=>{for(let c=0;c<5;c++){const ch=row[c];if(ch==='.')continue;const v=ch==='w'?'#ffffff':ramp[0];[1+c,CW-2-c].forEach(x=>{if(!px[wy+r][x])px[wy+r][x]=v})}});top=Math.min(top,wy)}
 const deco=(pat,y0)=>{pat.forEach((row,r)=>{const y=y0+r;if(y<0||y>=CH)return;for(let c=0;c<row.length;c++){if(row[c]!=='.')px[y][11+c]=row[c]==='r'?'#ff5a5a':'#ffd84a'}});top=Math.min(top,Math.max(0,y0))};
 if(crown)deco(['y.yy.y','yyyyyy','yryyry'],Math.max(0,ctop-3));
 const ring=color=>{const add=[];for(let y=0;y<CH;y++)for(let x=0;x<CW;x++){if(px[y][x])continue;if((y>0&&px[y-1][x])||(y<CH-1&&px[y+1][x])||(x>0&&px[y][x-1])||(x<CW-1&&px[y][x+1]))add.push([x,y])}add.forEach(([x,y])=>px[y][x]=color)};
 ring(OUT);
 if(st>=2)ring(st>=3?'#ffd84a':ramp[0]);
 if(st>=3&&!crown){const hy=Math.max(0,ctop-6);['.cyyc.','y....y','.yyyy.'].forEach((row,r)=>{for(let c=0;c<6;c++){if(row[c]==='.')continue;px[hy+r][11+c]=row[c]==='c'?'#fff7c0':'#ffd84a'}});top=Math.min(top,hy)}
 if(st>=2){const sx=CW-5,sy=Math.max(2,ctop-1);[[0,0,'#ffffff'],[1,0,'#fff3a0'],[-1,0,'#fff3a0'],[0,1,'#fff3a0'],[0,-1,'#fff3a0']].forEach(([dx,dy,c])=>{if(!px[sy+dy][sx+dx])px[sy+dy][sx+dx]=c})}
 const cv=mk(CW,CH),g=cv.getContext('2d');
 for(let y=0;y<CH;y++)for(let x=0;x<CW;x++)if(px[y][x]){g.fillStyle=px[y][x];g.fillRect(x,y,1,1)}
 cv.top=top-1;cv.H=H;
 return _cc[key]=cv;
}
const _wh=new Map();
function whiten(c){let w=_wh.get(c);if(!w){w=mk(c.width,c.height);const g=w.getContext('2d');g.drawImage(c,0,0);g.globalCompositeOperation='source-in';g.fillStyle='#fff';g.fillRect(0,0,w.width,w.height);_wh.set(c,w)}return w}
const _su={};
function sprURL(name,el,stage){const k=name+'|'+el+'|'+stage;return _su[k]||(_su[k]=creature(name,el,stage).toDataURL())}

/* ---- 룬 타일 (16x16) ---- */
const EMB={
 fire:'....w.../...ww.../...www../.w.wwww./.wwwwww./.wwwwww./.wwwwww./..wwww..',
 water:'...ww.../...ww.../..wwww../..wwww../.wwwwww./.wwwwww./.wwwwww./..wwww..',
 grass:'.....www/...wwwww/..wwwww./.wwwwww./.wwwww../.wwww.../ww....../w.......',
 light:'w..ww..w/.w....w./..wwww../w.wwww.w/w.wwww.w/..wwww../.w....w./w..ww..w',
 dark:'..wwww../.www..../www...../www...../www...../www....w/.www..ww/..wwwww.',
 heart:'.ww..ww./wwwwwwww/wwwwwwww/wwwwwwww/.wwwwww./..wwww../...ww.../........',
 bomb:'.....ww./....w.../..wwww../.wwwwww./.wwwwww./.wwwwww./.wwwwww./..wwww..',
 cross:'...ww.../..wwww../.w.ww.w./wwwwwwww/wwwwwwww/.w.ww.w./..wwww../...ww...',
 nova:'w..ww..w/.wwwwww./.ww..ww./ww.ww.ww/ww.ww.ww/.ww..ww./.wwwwww./w..ww..w',
 skull:'.wwwwww./wwwwwwww/w..ww..w/w..ww..w/wwwwwwww/.ww..ww./.wwwwww./.w.ww.w.',
 stone:'......../..w...../...w..w./...www../..w..w../.....w../....w.../........'};
const _ru={};
function runeURL(t,sp,timer){
 const key=t+'|'+(sp||'')+'|'+(timer?1:0);if(_ru[key])return _ru[key];
 const ramp=RAMP[t],cv=mk(16,16),g=cv.getContext('2d'),edge=sp?'#ffd84a':timer?'#ff4a4a':OUT;
 for(let y=0;y<16;y++)for(let x=0;x<16;x++){const mx=Math.min(x,15-x),my=Math.min(y,15-y),d=mx+my;if(d<2)continue;let c;
  if(mx===0||my===0||d===2)c=edge;else if(y===1||x===1)c=ramp[0];else if(y===14||x===14)c=ramp[2];else if(y>=9&&!sp)c=t==='stone'?ramp[1]:shade(ramp[1],ramp[2]);else c=ramp[1];
  g.fillStyle=c;g.fillRect(x,y,1,1)}
 const rows=EMB[sp||(timer?'skull':t)].split('/');
 if(t!=='stone'){g.fillStyle=ramp[2];rows.forEach((row,r)=>{for(let c=0;c<8;c++)if(row[c]==='w')g.fillRect(5+c,5+r,1,1)})}
 g.fillStyle=t==='stone'?ramp[2]:sp?'#fff7c0':'#ffffff';rows.forEach((row,r)=>{for(let c=0;c<8;c++)if(row[c]==='w')g.fillRect(4+c,4+r,1,1)});
 return _ru[key]=cv.toDataURL();
}
function shade(a,b){const p=h=>[1,3,5].map(i=>parseInt(h.substr(i,2),16)),x=p(a),y=p(b);return'#'+x.map((v,i)=>Math.round(v*.72+y[i]*.28).toString(16).padStart(2,'0')).join('')}

/* ---- 아이콘 (8x8 + 테두리 = 10x10) ---- */
const ICONS={
 coin:[{Y:'#ffd84a',O:'#c98a1a',W:'#fff6c8'},'..YYYY../.YWWYYO./YWYYYYYO/YWYYYYYO/YYYYYYYO/YYYYYYYO/.YYYYOO./..OOOO..'],
 gem:[{C:'#6fd0ff',W:'#e8fbff',B:'#2a7fd8'},'..CCCC../.CWCCBB./CWCCCCBB/CCCCCCBB/.CCCCBB./..CCBB../...CB.../........'],
 stone:[{P:'#b98cff',W:'#f0e0ff',Q:'#6a3fc0'},'...PP.../..PWPP../..PWPQ../.PWPPQQ./.PPPPQQ./.PPPQQQ./..PPQQ../...QQ...'],
 ticket:[{R:'#ff7a5a',Y:'#ffe08a',D:'#b8402a'},'......../.RRRRRR./RRYYYYRR/.RYRRYR./.RYRRYR./RRYYYYRR/.RDDDDR./........'],
 star:[{Y:'#ffd84a',O:'#c98a1a'},'...YY.../...YY.../YYYYYYYY/.YYYYYO./..YYYO../.YYYYYO./.YY..YO./........'],
 lock:[{G:'#b8bcc8',Y:'#ffd84a',O:'#8a5a1a'},'..GGGG../.G....G./.G....G./YYYYYYYY/YYYOOYYY/YYYOOYYY/YYYYYYYY/........'],
 chest:[{N:'#8a5a3a',Y:'#d9a066',O:'#ffd84a'},'.NNNNNN./NYYYYYYN/NNNNNNNN/NYYOOYYN/NYYOOYYN/NYYYYYYN/NNNNNNNN/........'],
 check:[{G:'#5fd068'},'......../.......G/......GG/G....GG./GG..GG../.GGGG.../..GG..../........'],
 /* 슬롯 원정 유물 */
 clover:[{G:'#5fd068',D:'#237a3a',W:'#c0f8a0'},'.GG..GG./GWGGGWGG/GGGGGGGG/.GGGGGG./GGGGGGGG/GWGGGWGG/.GG.DGG./....D...'],
 lever:[{R:'#ff5a5a',W:'#ffc0c0',G:'#b8bcc8',H:'#6b7080'},'..RRR.../.RWRRR../.RRRRR../..RRR.../...G..../...G..../..HHHH../.HHHHHH.'],
 lens:[{C:'#9fdcff',W:'#ffffff',G:'#b8bcc8',N:'#a8683c'},'..GGGG../.GCWCCG./.GWCCCG./.GCCCCG./.GCCCCG./..GGGGN./......NN/.......N'],
 flag:[{R:'#ff5a5a',D:'#a82a22',N:'#a8683c',W:'#ffc0c0'},'.NRRRRR./.NRWRRRR/.NRRRRRD/.NRRRRD./.NDDDD../.N....../.N....../.N......'],
 armor:[{G:'#b8bcc8',W:'#ffffff',H:'#6b7080',Y:'#ffd84a'},'GGGGGGGG/GWWGGHHG/GWGYYGHG/GGYYYYHG/GGGYYGHG/.GGGGHG./..GGHG../...GG...'],
 feather:[{W:'#ffffff',C:'#9fdcff',B:'#3f8fe8'},'.....WW./....WWCW/...WWCWW/..WWCWW./.WWCWW../.WCWW.../.BWW..../B.......'],
 eye:[{W:'#ffffff',Y:'#ffd84a',K:'#1a1426'},'......../..WWWW../.WWYYWW./WWYKKYWW/WWYKKYWW/.WWYYWW./..WWWW../........'],
 spring:[{C:'#6fd0ff',W:'#e8fbff',B:'#2a7fd8',G:'#5fd068'},'...CC.../..CWCC../..CWCC../.CWCCCB./.CCGGCB./.CGGGGB./.CCGGBB./..BBBB..'],
 pouch:[{N:'#a8683c',M:'#6b3f22',Y:'#ffd84a'},'..NNNN../...MM.../..NNNN../.NNNNNN./NNNYYNNM/NNYYYYNM/NNNYYNNM/.NNNNMM.'],
 arrow:[{G:'#b8bcc8',N:'#a8683c',W:'#ffffff',R:'#ff5a5a'},'.....GGG/......WG/.....N.G/....N.../...N..../R.N...../RR....../.RR.....'],
 bell:[{Y:'#ffd84a',O:'#c98a1a',W:'#fff6c8'},'...YY.../..YWYY../..YWYY../.YWYYYO./.YYYYYO./YYYYYYYO/......../...OO...'],
 heartR:[{R:'#ff5a7a',W:'#ffd0dc',D:'#c23b5a'},'.RR..RR./RWRRRRRR/RWRRRRRD/RRRRRRRD/.RRRRRD./..RRRD../...RD.../........'],
 heartE:[{R:'#3a3458',W:'#4a4470',D:'#2a2550'},'.RR..RR./RWRRRRRR/RWRRRRRD/RRRRRRRD/.RRRRRD./..RRRD../...RD.../........'],
 horn:[{Y:'#ffd84a',O:'#c98a1a',W:'#fff6c8',N:'#a8683c'},'......YY/....YYYO/NNYYYWYO/NYYYYWYO/NNYYYYYO/....YYYO/......YY/........']};
const _iu={};
function iconURL(name){
 if(_iu[name])return _iu[name];
 let pal,rows;
 if(ICONS[name]){pal=ICONS[name][0];rows=ICONS[name][1].split('/')}
 else{pal={w:RAMP[name][1]};rows=EMB[name].split('/')}          // 속성 아이콘
 const px=[];for(let y=0;y<10;y++)px.push(new Array(10).fill(null));
 rows.forEach((row,r)=>{for(let c=0;c<8;c++)if(row[c]!=='.')px[r+1][c+1]=pal[row[c]]});
 const add=[];for(let y=0;y<10;y++)for(let x=0;x<10;x++){if(px[y][x])continue;if((y>0&&px[y-1][x])||(y<9&&px[y+1][x])||(x>0&&px[y][x-1])||(x<9&&px[y][x+1]))add.push([x,y])}
 add.forEach(([x,y])=>px[y][x]=OUT);
 const cv=mk(10,10),g=cv.getContext('2d');
 for(let y=0;y<10;y++)for(let x=0;x<10;x++)if(px[y][x]){g.fillStyle=px[y][x];g.fillRect(x,y,1,1)}
 return _iu[name]=cv.toDataURL();
}

/* ---- 지역 배경 ---- */
const AREAS=[
 {name:'새싹 초원',kind:'hills',fav:'grass',sky:['#5ab4f8','#7cc8ff','#a8dcff','#d8f2ff'],far:'#86d48e',near:'#52b860',ground:['#6cd868','#3c9a46','#2f7c3a'],orb:'#fff7c0',cloud:'#ffffff'},
 {name:'고요한 숲',kind:'pines',fav:'grass',sky:['#2f7f7a','#4a9a8c','#78b89e','#aed4b8'],far:'#2a6a52',near:'#17402f',ground:['#3f9a50','#256a38','#1b4d2a'],cloud:'#c8e8d0'},
 {name:'모래 사막',kind:'dunes',fav:'fire',sky:['#f8884a','#ffac62','#ffcc88','#ffe8b4'],far:'#e2aa62',near:'#c88a48',ground:['#f4d088','#d2a25a','#a87a42'],orb:'#fff0a0'},
 {name:'얼음 설원',kind:'peaks',fav:'water',sky:['#6a8cd0','#8eaee4','#b8d2f6','#e4f2ff'],far:'#8aa6d2',near:'#c4d8f0',ground:['#f6fbff','#c6d8ee','#9ab2d0'],snow:true},
 {name:'불의 화산',kind:'volcano',fav:'fire',sky:['#1c0a18','#48141e','#7e2420','#b84a26'],far:'#33161a',near:'#200c10',ground:['#5c2e2e','#381a1c','#ff6a2a'],ember:true},
 {name:'별빛 유적',kind:'ruins',fav:'light',sky:['#0a0e2c','#161b4a','#272c6c','#46448c'],far:'#252552',near:'#474782',ground:['#62629a','#3c3c66','#2a2a4c'],stars:true,orb:'#fff8d0'},
 {name:'심연의 성',kind:'castle',fav:'dark',sky:['#100820','#24103c','#401656','#641e6c'],far:'#1c0c2e',near:'#0e0618',ground:['#3c2254','#24123a','#8b55e0'],stars:true,ember2:true}
];
function paintBg(g,w,h,ai,gh0){
 const A=AREAS[ai],rnd=rng(ai*77+5),gh=gh0||12,sh=h-gh,bh=Math.ceil(sh/4);
 for(let i=0;i<4;i++){g.fillStyle=A.sky[i];g.fillRect(0,i*bh,w,bh+1);
  if(i<3){g.fillStyle=A.sky[i+1];for(let x=i%2;x<w;x+=2)g.fillRect(x,(i+1)*bh-1,1,1);for(let x=(i+1)%2;x<w;x+=4)g.fillRect(x,(i+1)*bh-2,1,1)}}
 if(A.stars)for(let i=0;i<46;i++){g.fillStyle=rnd()<.3?'#ffffff':'rgba(255,255,255,.5)';g.fillRect(Math.floor(rnd()*w),Math.floor(rnd()*sh*.75),1,1)}
 if(A.orb){const cx=Math.floor(w*.16),cy=Math.floor(sh*.42),r=6;g.fillStyle=A.orb;for(let y=-r;y<=r;y++)for(let x=-r;x<=r;x++)if(x*x+y*y<=r*r+2)g.fillRect(cx+x,cy+y,1,1)}
 if(A.cloud)for(let i=0;i<3;i++){const x=Math.floor(rnd()*w*.8),y=Math.floor(sh*(.34+rnd()*.2));g.fillStyle=A.cloud;g.fillRect(x,y,14,3);g.fillRect(x+3,y-2,8,2);g.fillRect(x-2,y+1,18,2)}
 const ridge=(col,baseY,amp,f1,f2,ph)=>{g.fillStyle=col;for(let x=0;x<w;x++){const y=Math.round(baseY-amp*(.5+.5*Math.sin(x*f1+ph))-amp*.4*Math.sin(x*f2+ph*2));g.fillRect(x,y,1,sh-y)}};
 const peak=(col,cx,ph,sl,cap,flat)=>{for(let x=0;x<w;x++){let top=Math.round(sh-ph+Math.abs(x-cx)*sl);if(flat&&top<sh-ph+flat)top=sh-ph+flat;if(top>=sh)continue;g.fillStyle=col;g.fillRect(x,top,1,sh-top);
  if(cap){const n=Math.min(sh-top,(sh-ph+7+(x%3?0:2))-top);if(n>0){g.fillStyle=cap;g.fillRect(x,top,1,n)}}}};
 switch(A.kind){
  case'hills':ridge(A.far,sh-9,13,.07,.19,1);ridge(A.near,sh-2,8,.11,.05,4);
   for(let i=0;i<7;i++){const x=Math.floor(rnd()*w);g.fillStyle=['#ff7a90','#ffd84a','#ffffff'][i%3];g.fillRect(x,sh-2,1,1)}break;
  case'pines':ridge(A.far,sh-8,10,.06,.2,2);
   for(let x=3;x<w*.62;x+=7+Math.floor(rnd()*7)){const th=13+Math.floor(rnd()*14),top=sh-th;g.fillStyle=A.near;for(let y=0;y<th-2;y++){const half=Math.floor(y/3)+(y%3===2?1:0);g.fillRect(x-half,top+y,half*2+1,1)}g.fillStyle='#3a2a1c';g.fillRect(x,sh-2,1,2)}break;
  case'dunes':ridge(A.far,sh-6,10,.05,.13,0);ridge(A.near,sh-1,6,.09,.04,3);
   [.1,.33,.5].forEach(f=>{const x=Math.floor(w*f),hh=7+Math.floor(rnd()*4);g.fillStyle='#3f8a52';g.fillRect(x,sh-hh,2,hh);g.fillRect(x-2,sh-hh+3,2,1);g.fillRect(x-2,sh-hh+1,1,3);g.fillRect(x+2,sh-hh+4,2,1);g.fillRect(x+3,sh-hh+2,1,3)});break;
  case'peaks':peak(A.far,w*.12,30,1.1,'#ffffff');peak(A.far,w*.42,40,1.0,'#ffffff');peak(A.far,w*.7,26,1.2,'#ffffff');ridge(A.near,sh-1,5,.1,.03,1);break;
  case'volcano':{const cx=Math.floor(w*.3);peak(A.far,cx,44,.95,null,3);g.fillStyle='#ff6a2a';g.fillRect(cx-3,sh-42,7,2);g.fillStyle='#ffd84a';g.fillRect(cx-1,sh-42,3,1);
   for(let i=0;i<11;i++){g.fillStyle=i%2?'#ff6a2a':'#ffa040';g.fillRect(cx-1+Math.round(Math.sin(i*1.3)*2)+Math.floor(i/3),sh-40+i*3,1,3)}
   ridge(A.near,sh-1,7,.12,.05,2)}break;
  case'ruins':ridge(A.far,sh-5,8,.05,.17,1);
   [.06,.2,.34,.5].forEach((f,i)=>{const x=Math.floor(w*f),hh=14+Math.floor(rnd()*18),top=sh-hh;g.fillStyle=A.near;g.fillRect(x,top,5,hh);g.fillStyle='#6a6aa8';g.fillRect(x,top,1,hh);
    if(i%2){g.fillStyle=A.near;g.fillRect(x-1,top,7,2);g.fillStyle='#6a6aa8';g.fillRect(x-1,top,7,1)}else{g.fillStyle=A.sky[2];g.fillRect(x+2,top,3,2);g.fillRect(x+4,top+2,1,1)}});break;
  case'castle':{ridge(A.far,sh-4,9,.06,.21,3);const x0=Math.floor(w*.08);g.fillStyle=A.near;g.fillRect(x0+6,sh-22,30,22);
   [[x0,34],[x0+16,44],[x0+34,30]].forEach(([x,hh])=>{g.fillRect(x,sh-hh,8,hh);for(let i=0;i<8;i+=2)g.fillRect(x+i,sh-hh-2,1,2);g.fillRect(x-1,sh-hh,10,1)});
   g.fillStyle='#ffd84a';[[x0+3,sh-28],[x0+19,sh-37],[x0+19,sh-26],[x0+37,sh-24],[x0+12,sh-14],[x0+27,sh-14]].forEach(([x,y])=>g.fillRect(x,y,2,3))}break;
 }
 g.fillStyle=A.ground[1];g.fillRect(0,sh,w,gh);g.fillStyle=A.ground[0];g.fillRect(0,sh,w,2);
 for(let x=0;x<w;x++){if(rnd()<.35){g.fillStyle=A.ground[0];g.fillRect(x,sh-1,1,1)}if(rnd()<.14){g.fillStyle=A.ground[2];g.fillRect(x,sh+3+Math.floor(rnd()*(gh-4)),2,1)}}
 if(gh>12)for(let i=0;i<w*gh/40;i++){g.fillStyle=i%3?A.ground[2]:A.ground[0];g.fillRect(Math.floor(rnd()*w),sh+4+Math.floor(rnd()*(gh-5)),i%2?2:1,1)}
}
