'use strict';
/* =====================================================================
   칩튠 사운드: 효과음과 배경음악을 모두 WebAudio 파형으로 직접 합성한다.
   ===================================================================== */
const Snd=(()=>{
 let ac=null,sg,bg,nb,song=null,want='field',step=0,nextT=0,timer=null;
 const SEMI={C:0,D:2,E:4,F:5,G:7,A:9,B:11};
 const hz=n=>{const m=/^([A-G])(#?)(\d)$/.exec(n);return 440*Math.pow(2,(12*(+m[3]+1)+SEMI[m[1]]+(m[2]?1:0)-69)/12)};
 const N=s=>s.split(' ');
 const SONGS={
  field:{bpm:124,lead:N('E5 . G5 . C6 . G5 . A5 . G5 E5 . C5 . . F5 . A5 . C6 . A5 . G5 . B5 A5 G5 . D5 . E5 E5 G5 . C6 . E6 . D6 C6 A5 . C6 . A5 . F5 A5 C6 . D6 C6 A5 . G5 . B5 . D6 . . .'),
   chords:[N('C3 C4 E4 G4'),N('A2 A3 C4 E4'),N('F2 F3 A3 C4'),N('G2 G3 B3 D4')]},
  boss:{bpm:152,lead:N('A4 C5 E5 . A5 . E5 . F5 . E5 C5 . A4 . . G4 B4 D5 . G5 . D5 . E5 . D5 B4 . G4 E4 . A5 . E5 A5 C6 . A5 . F5 A5 C6 . A5 F5 . . G5 . D5 G5 B5 . G5 . E5 G5 B5 . E6 . . .'),
   chords:[N('A2 A3 C4 E4'),N('F2 F3 A3 C4'),N('G2 G3 B3 D4'),N('E2 E3 G3 B3')]}};
 function init(){
  if(ac)return true;
  try{ac=new(window.AudioContext||window.webkitAudioContext)()}catch(e){return false}
  sg=ac.createGain();sg.gain.value=.9;sg.connect(ac.destination);
  bg=ac.createGain();bg.gain.value=.5;bg.connect(ac.destination);
  nb=ac.createBuffer(1,Math.floor(ac.sampleRate*.5),ac.sampleRate);const d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
  return true}
 function tone(f,t,dur,type,vol,dest,f2){const o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+dur);
  g.gain.setValueAtTime(vol,t);g.gain.setValueAtTime(vol,t+dur*.65);g.gain.linearRampToValueAtTime(.0001,t+dur);o.connect(g);g.connect(dest);o.start(t);o.stop(t+dur+.03)}
 function noise(t,dur,vol,dest,hp){const s=ac.createBufferSource(),g=ac.createGain();s.buffer=nb;g.gain.setValueAtTime(vol,t);g.gain.linearRampToValueAtTime(.0001,t+dur);let n=s;
  if(hp){const f=ac.createBiquadFilter();f.type=hp>0?'highpass':'lowpass';f.frequency.value=Math.abs(hp);s.connect(f);n=f}n.connect(g);g.connect(dest);s.start(t);s.stop(t+dur+.03)}
 const PENTA=[0,2,4,7,9];
 const seq=(t,notes,gap,dur,type,vol)=>notes.forEach((n,i)=>tone(hz(n),t+i*gap,dur,type,vol,sg));
 const SFX={
  link:(t,n)=>{const i=Math.max(0,n-1);tone(330*Math.pow(2,(Math.floor(i/5)*12+PENTA[i%5])/12),t,.07,'square',.05,sg)},
  pop:t=>{tone(700,t,.07,'square',.045,sg,260);noise(t,.05,.04,sg,3000)},
  hit:t=>{noise(t,.09,.11,sg,-1800);tone(150,t,.09,'square',.06,sg,70)},
  crit:t=>{noise(t,.14,.14,sg,-2600);tone(220,t,.06,'square',.07,sg);tone(880,t+.05,.12,'square',.06,sg,1320)},
  boom:t=>{noise(t,.32,.2,sg,-900);tone(110,t,.3,'triangle',.16,sg,34)},
  zap:t=>{tone(1400,t,.18,'sawtooth',.05,sg,180);noise(t,.12,.07,sg,2500)},
  nova:t=>{seq(t,N('C5 E5 G5 C6 E6 G6'),.035,.09,'square',.05);noise(t+.1,.3,.1,sg,-1400)},
  heal:t=>seq(t,N('E5 A5 C6'),.07,.12,'triangle',.11),
  hurt:t=>{tone(180,t,.22,'sawtooth',.09,sg,60);noise(t,.12,.1,sg,-700)},
  win:t=>seq(t,N('C5 E5 G5 C6'),.07,.11,'square',.055),
  boss:t=>seq(t,N('C5 E5 G5 C6 G5 C6 E6'),.09,.14,'square',.06),
  lose:t=>seq(t,N('E4 D4 C4 A3'),.16,.2,'triangle',.13),
  coin:t=>{tone(988,t,.06,'square',.05,sg);tone(1319,t+.06,.16,'square',.05,sg)},
  up:t=>{tone(523,t,.05,'square',.05,sg);tone(784,t+.05,.09,'square',.05,sg)},
  ui:t=>tone(660,t,.04,'square',.035,sg),
  no:t=>tone(160,t,.12,'square',.05,sg),
  stone:t=>{noise(t,.12,.1,sg,-600);tone(90,t,.1,'square',.06,sg)},
  roll:t=>{for(let i=0;i<10;i++)tone(300+i*70,t+i*.07,.06,'square',.04,sg)},
  card:(t,r)=>{const f=[523,659,880,1175][r||0];tone(f,t,.08,'square',.05,sg);if(r>=2)tone(f*1.5,t+.07,.14,'square',.05,sg);if(r>=3)seq(t+.16,N('G5 C6 E6 G6'),.06,.14,'square',.05)},
  evo:t=>{tone(220,t,.9,'sawtooth',.05,sg,1760);seq(t+.95,N('C5 G5 C6 E6 G6 C7'),.08,.2,'square',.06)},
  skill:t=>{tone(200,t,.35,'sawtooth',.07,sg,1600);noise(t+.3,.35,.16,sg,-2000);tone(90,t+.3,.35,'triangle',.16,sg,30)}
 };
 function sfx(name,a){if(!S.snd||!init())return;if(ac.state!=='running'){ac.resume();return}try{SFX[name]&&SFX[name](ac.currentTime+.005,a)}catch(e){}}
 function tick(){
  if(!song||!ac||ac.state!=='running')return;
  const sd=60/song.bpm/2,L=song.lead.length;
  if(nextT<ac.currentTime)nextT=ac.currentTime+.03;
  while(nextT<ac.currentTime+.22){
   const i=step%L,pos=i%8,ch=song.chords[Math.floor(i/8)%4],n=song.lead[i];
   if(n!=='.'){let k=1;while(k<8&&song.lead[(i+k)%L]==='.')k++;tone(hz(n),nextT,sd*k*.92,'square',.042,bg)}
   if(pos%2===0)tone(hz(ch[0])*(pos%4?2:1),nextT,sd*1.7,'triangle',.11,bg);
   tone(hz(ch[1+(i%3)]),nextT,sd*.45,'square',.014,bg);
   if(pos===0||pos===4)tone(120,nextT,.09,'sine',.16,bg,42);
   if(pos===2||pos===6)noise(nextT,.07,.045,bg,1800);
   if(pos%2===1)noise(nextT,.025,.02,bg,6000);
   step++;nextT+=sd}}
 function start(name){if(song===SONGS[name])return;song=SONGS[name];step=0;nextT=ac.currentTime+.06;if(!timer)timer=setInterval(tick,50)}
 function stop(){song=null;if(timer){clearInterval(timer);timer=null}}
 function bgm(name){if(name)want=name;if(!S.bgm){stop();return}if(!ac||ac.state!=='running')return;start(want)}
 function unlock(){if(!init())return;if(ac.state!=='running')ac.resume().then(()=>bgm()).catch(()=>{});else if(!song)bgm()}
 function pause(hidden){if(!ac)return;if(hidden)ac.suspend();else if(S.snd||S.bgm)ac.resume()}
 return{sfx,bgm,unlock,pause};
})();
