// All sound is synthesized live: no asset files.
const Sound={ctx:null,mode:'menu',step:0,opt:{music:.5,sfx:.7,mute:false},
init(){if(this.ctx)return this.ctx.resume();const c=this.ctx=new(window.AudioContext||window.webkitAudioContext)();
 const lim=c.createDynamicsCompressor();lim.connect(c.destination);this.master=c.createGain();this.master.connect(lim);
 this.m=c.createGain();this.s=c.createGain();this.m.connect(this.master);this.s.connect(this.master);
 this.buf=c.createBuffer(1,c.sampleRate*2,c.sampleRate);const d=this.buf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
 this.wind=this.loop(400,.05);this.loop(110,.12);this.apply();setInterval(()=>this.tick(),50);this.next=c.currentTime},
loop(f,v){const c=this.ctx,n=c.createBufferSource(),l=c.createBiquadFilter(),g=c.createGain();n.buffer=this.buf;n.loop=true;l.frequency.value=f;g.gain.value=v;n.connect(l).connect(g).connect(this.s);n.start();return g},
apply(){if(!this.ctx)return;this.master.gain.value=this.opt.mute?0:.6;this.m.gain.value=this.opt.music;this.s.gain.value=this.opt.sfx},
tone(f,end,dur,type='square',v=.2,t,bus){const c=this.ctx;if(!c)return;t=t||c.currentTime;const o=c.createOscillator(),g=c.createGain();o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(end,t+dur);
 g.gain.setValueAtTime(.001,t);g.gain.linearRampToValueAtTime(v,t+.01);g.gain.exponentialRampToValueAtTime(.001,t+dur);o.connect(g).connect(bus||this.s);o.start(t);o.stop(t+dur)},
noise(f,dur,v){const c=this.ctx;if(!c)return;const t=c.currentTime,n=c.createBufferSource(),l=c.createBiquadFilter(),g=c.createGain();n.buffer=this.buf;l.frequency.setValueAtTime(f,t);l.frequency.exponentialRampToValueAtTime(60,t+dur);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+dur);n.connect(l).connect(g).connect(this.s);n.start(t);n.stop(t+dur)},
play(k){const T=(...a)=>this.tone(...a),N=(...a)=>this.noise(...a);({
 step:()=>N(500,.07,.15),jump:()=>T(200,500,.2,'sine'),land:()=>N(300,.2,.5),fly:()=>N(1800,.6,.25),boost:()=>N(3000,.4,.3),
 punch:()=>{N(900,.12,.5);T(160,50,.12)},hit:()=>T(300,90,.1,'sawtooth'),blast:()=>T(900,120,.3,'sawtooth'),charge:()=>T(100,900,.6,'sine'),
 boom:()=>N(2000,.8,.8),shield:()=>T(300,620,.5,'triangle',.3),ult:()=>{T(60,1200,.8,'sawtooth',.3);N(5000,1.6,.9)},
 hurt:()=>T(140,60,.25),ui:()=>T(700,900,.07,'sine'),menu:()=>T(400,800,.25,'triangle'),
 win:()=>[523,659,784,1047].forEach((f,i)=>T(f,f,.4,'triangle',.3,this.ctx.currentTime+i*.14))})[k]?.()},
// Sequencer: [seconds per step, root note, chord pattern, drums]
tick(){const S={menu:[.3,55,[0,7,12,15],0],city:[.27,65,[0,7,10,14],0],combat:[.17,55,[0,0,12,3],1],boss:[.14,49,[0,1,12,6],1],win:[.22,65,[0,4,7,12],0],defeat:[.5,44,[7,3,2,0],0]}[this.mode];
 while(this.next<this.ctx.currentTime+.15){const[d,r,p,dr]=S,i=this.step++,bar=[0,-4,-2,-5][(i>>4)%4],hz=n=>r*2**((n+bar)/12),t=this.next;
  this.tone(hz(p[i%4])*4,hz(p[i%4])*4,d*.9,'triangle',.12,t,this.m);
  if(i%8==0){this.tone(hz(0),hz(0),d*8,'sawtooth',.09,t,this.m);this.tone(hz(7)*2,hz(7)*2,d*8,'sine',.1,t,this.m)}
  if(dr&&i%2==0)this.tone(150,40,.12,'sine',.45,t,this.m);this.next+=d}}};
