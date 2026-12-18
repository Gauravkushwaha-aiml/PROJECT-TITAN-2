const $=id=>document.getElementById(id),load=k=>{try{return JSON.parse(localStorage.getItem(k))}catch{return null}},store=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}};
Object.assign(Sound.opt,load('titanOpt'));const cfg=Object.assign({sens:1,quality:'high'},load('titanCfg'));
let renderer;
try{renderer=new THREE.WebGLRenderer({antialias:true, powerPreference:'high-performance'});}
catch(err){document.body.innerHTML='<main style="padding:32px;color:white;font:16px Segoe UI;background:#0b1030;min-height:100vh"><h1>Project Titan could not start</h1><p>Your browser could not create a WebGL graphics context. Enable hardware acceleration, update your graphics driver, and reopen this page in Chrome or Edge.</p><p>Technical detail: '+String(err.message||err)+'</p></main>';throw err}
document.body.prepend(renderer.domElement);renderer.domElement.id='game';renderer.domElement.tabIndex=0;
const scene=new THREE.Scene();scene.background=new THREE.Color(0x1a1650);scene.fog=new THREE.Fog(0x1a1650,80,330);
const camera=new THREE.PerspectiveCamera(65,1,.1,900);
scene.add(new THREE.HemisphereLight(0x9fc4ff,0x40204a,1.6));const sun=new THREE.DirectionalLight(0xff9ec4,1.5);sun.position.set(60,90,30);scene.add(sun);
const{solids,cars}=buildCity(scene);
function resize(){renderer.setPixelRatio(cfg.quality=='low'?.7:Math.min(devicePixelRatio,1.5));renderer.setSize(innerWidth,innerHeight);camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix()}addEventListener('resize',resize);resize();
// Titan
const hero=new THREE.Group();scene.add(hero);const suit=mat(0x23307a),trim=mat(0xffc23d,0x332200),glow=mat(0,0x35e0ff,2);
box(1.1,1.3,.6,suit,hero,0,2,0);ball(.22,glow,hero,0,2.25,.3);box(1.15,.18,.65,trim,hero,0,1.4,0);ball(.38,suit,hero,0,3.05,0);box(.45,.1,.1,glow,hero,0,3.1,.34);
const limb=(x,y,len,m)=>{const p=new THREE.Group();p.position.set(x,y,0);hero.add(p);box(.34,len,.34,m,p,0,-len/2,0);box(.4,.3,.45,trim,p,0,-len,0);return p};
const arms=[limb(-.75,2.55,1.2,suit),limb(.75,2.55,1.2,suit)],legs=[limb(-.3,1.35,1.2,suit),limb(.3,1.35,1.2,suit)];
const cape=new THREE.Group();cape.position.set(0,2.6,-.36);hero.add(cape);box(1,1.9,.06,mat(0xb4145a,0x30041a),cape,0,-.95,0);
const shieldM=ball(2.4,new THREE.MeshBasicMaterial({color:0x35e0ff,transparent:true,opacity:.22}),hero,0,1.8,0);
let P,enemies=[],shots=[],fx=[],beacons=[],S,state='menu',yaw=0,pitch=.25,dist=11,shake=0,aim=false,keys={},msgT=0;
const fresh=()=>({mission:0,score:0,xp:0});
const lvl=()=>1+(S.xp/300|0),dmg=()=>20+lvl()*5,maxHp=()=>100+(lvl()-1)*20;
const say=t=>{$('msg').textContent=t;msgT=3};
function burst(p,color,n=14,sp=14){const m=new THREE.MeshBasicMaterial({color});for(let i=0;i<(cfg.quality=='low'?n/2:n);i++){const o=box(.3,.3,.3,m,scene);o.position.copy(p);fx.push({o,v:V(R(-1,1),R(-.5,1),R(-1,1)).multiplyScalar(sp),t:R(.3,.8)})}}
function ring(p,color,size){const o=mesh(new THREE.TorusGeometry(1,.15,6,40),new THREE.MeshBasicMaterial({color}),scene);o.position.copy(p);o.rotation.x=Math.PI/2;fx.push({o,v:V(),t:.5,grow:size})}
function drop(o){scene.remove(o);o.traverse(c=>c.geometry?.dispose())}
function safeGroundPoint(x,z){
 for(let n=0;n<32;n++){
  const blocked=solids.some(b=>Math.abs(x-b.x)<b.w+5&&Math.abs(z-b.z)<b.d+5);
  if(!blocked)return{x,z};
  const a=n*2.399963,r=12+Math.floor(n/8)*5;x+=Math.cos(a)*r;z+=Math.sin(a)*r;
 }
 return{x:x*1.15,z:z*1.15};
}
function spawn(type,x,z){const g=new THREE.Group(),m=mat(0x6b7088),eye=mat(0,0xff2050,2);
 const s={drone:[50,9,1.3],robot:[80,6,1.6],brute:[180,5,2.4],boss:[900,7,5],overlord:[1600,9,6]}[type];
 if(type=='drone'){ball(1,m,g);box(4,.15,.5,m,g);ball(.35,eye,g,0,0,1)}else{const k=type=='robot'?1:type=='brute'?1.7:3.5;box(1.4,1.6,.9,m,g,0,1.8,0);box(.8,.6,.7,m,g,0,3,0);box(.6,.15,.1,eye,g,0,3.05,.4);for(const x of[-1,1]){box(.4,1.6,.4,m,g,x,1.8,0);box(.45,1,.45,m,g,x*.4,.5,0)}g.scale.setScalar(k)}
 const safe=safeGroundPoint(x,z);g.position.set(safe.x,type=='drone'?R(12,30):0,safe.z);scene.add(g);enemies.push({g,type,hp:s[0],max:s[0],spd:s[1],rad:s[2],cool:R(1,3),kb:V()})}
const MISSIONS=[
 ['Awakening','Reach the gold beacon and press E to activate it',[],[[70,70]]],
 ['First Contact','Destroy the drones',['drone','drone','drone','drone'],[]],
 ['City Under Attack','Destroy the robots, then press E at both beacons',['robot','robot','robot','robot','brute'],[[-66,0],[66,0]]],
 ['The Sky Threat','Shoot down the airborne swarm (F)',Array(8).fill('drone'),[]],
 ['The Titan','Defeat the Iron Colossus',['boss'],[]],
 ['Rise of the Multiverse','Stop the Rift Overlord',['overlord','brute','brute','drone','drone','drone'],[]]];
function start(){[...enemies,...beacons].forEach(e=>drop(e.g||e));shots.forEach(s=>drop(s.o));fx.forEach(f=>drop(f.o));enemies=[];shots=[];fx=[];beacons=[];
 P={pos:V(0,0,0),vy:0,fly:false,hp:maxHp(),en:100,shield:0,cd:{},atk:0,tap:0,step:0,ground:true,slam:false};keys={};yaw=0;pitch=.25;dist=11;shake=0;aim=false;
 const m=MISSIONS[S.mission];m[2].forEach((t,i)=>{const a=i*6.28/m[2].length;spawn(t,Math.sin(a)*38,Math.cos(a)*38)});
 m[3].forEach(([x,z])=>{const safe=safeGroundPoint(x,z),b=new THREE.Group();box(1.2,34,1.2,new THREE.MeshBasicMaterial({color:0xffc23d,transparent:true,opacity:.35}),b,0,17,0);ball(2.1,new THREE.MeshBasicMaterial({color:0xffe28a}),b,0,35,0);const base=mesh(new THREE.TorusGeometry(3,.18,8,32),new THREE.MeshBasicMaterial({color:0xffc23d}),b);base.rotation.x=Math.PI/2;b.position.set(safe.x,0,safe.z);scene.add(b);beacons.push(b)});
 state='play';$('menu').hidden=true;$('hud').hidden=false;say(`Mission ${S.mission+1}: ${m[0]}`);renderer.domElement.requestPointerLock?.()?.catch?.(()=>{})}
function hurt(e,d,from){e.hp-=d;e.kb=e.g.position.clone().sub(from).setY(0).normalize().multiplyScalar(e.max>500?3:18);burst(center(e),0xffc23d,6);Sound.play('hit')
 if(e.hp<=0){burst(center(e),0xff6a20,40,22);ring(center(e),0xff6a20,12);Sound.play('boom');shake=.5;S.score+=e.max;S.xp+=e.max/2|0;drop(e.g);enemies.splice(enemies.indexOf(e),1)}}
const center=e=>e.g.position.clone().add(V(0,e.type=='drone'?0:e.rad,0));
const area=(r,d)=>[...enemies].forEach(e=>{if(center(e).distanceTo(P.pos)<r+e.rad)hurt(e,d,P.pos)});
function use(name,cost,cool){if(P.cd[name]>0||P.en<cost)return false;P.cd[name]=cool;P.en-=cost;return true}
const look=()=>camera.getWorldDirection(V());
function punch(){if(!use('punch',0,.4))return;P.atk=.3;Sound.play('punch');hero.rotation.y=yaw+Math.PI;area(4.5,dmg()*1.5)}
function blast(){if(!use('blast',8,.35))return;P.atk=.3;Sound.play('blast');const from=P.pos.clone().add(V(0,2.3,0)),d=look();
 // aim assist: nearest enemy close to the crosshair
 let best=aim?.9:.95;for(const e of enemies){const t=center(e).sub(from).normalize(),k=t.dot(look());if(k>best){best=k;d.copy(t)}}
 shoot(from,d.multiplyScalar(90),true,dmg(),0x35e0ff)}
function shoot(p,v,mine,d,color){const o=ball(mine?.45:.6,new THREE.MeshBasicMaterial({color}),scene);o.position.copy(p);shots.push({o,v,mine,d,t:2.5})}
const act={KeyF:blast,
 KeyG(){if(use('slam',20,5)){P.fly=false;P.vy=-60;P.slam=true;Sound.play('charge')}},
 KeyR(){if(use('shield',30,10)){P.shield=4;Sound.play('shield')}},
 KeyQ(){if(lvl()<2)return say('Ultimate unlocks at level 2');if(use('ult',60,20)){Sound.play('ult');[8,22,40].forEach(s=>ring(P.pos.clone().add(V(0,2,0)),0xff3d8b,s));burst(P.pos,0x35e0ff,90,45);area(45,dmg()*7);shake=1.2}},
 KeyE(){const b=beacons.find(b=>Math.hypot(b.position.x-P.pos.x,b.position.z-P.pos.z)<8);if(b&&(S.mission==0||!enemies.length)){Sound.play('win');burst(P.pos,0xffc23d,30);drop(b);beacons.splice(beacons.indexOf(b),1)}},
 Space(){const now=performance.now();if(now-P.tap<320){P.fly=!P.fly;P.vy=0;Sound.play('fly');P.tap=0;return}else if(!P.fly&&P.ground){P.vy=18;Sound.play('jump')}P.tap=now}};
addEventListener('keydown',e=>{if(state==='play'&&['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code))e.preventDefault();if(e.code=='Escape'||e.code=='KeyP'){if(state=='play')pause();return}if(state!='play')return;if(e.code=='Space')e.preventDefault();keys[e.code]=true;if(!e.repeat){act[e.code]?.();if(e.code.startsWith('Shift'))Sound.play('boost')}});
addEventListener('keyup',e=>keys[e.code]=false);addEventListener('blur',()=>keys={});
addEventListener('mousedown',e=>{if(state!='play')return;if(!document.pointerLockElement&&renderer.domElement.requestPointerLock){try{const lock=renderer.domElement.requestPointerLock();lock?.catch?.(()=>say('Mouse capture was blocked by the browser'))}catch{}}if(e.button==0)punch();if(e.button==2)aim=true});
addEventListener('mouseup',e=>{if(e.button==2)aim=false});addEventListener('contextmenu',e=>e.preventDefault());
addEventListener('mousemove',e=>{if(state=='play'&&(document.pointerLockElement||e.buttons)){yaw-=e.movementX*.0025*cfg.sens;pitch=Math.max(-.9,Math.min(1.2,pitch+e.movementY*.002*cfg.sens))}});
addEventListener('wheel',e=>dist=Math.max(6,Math.min(24,dist+Math.sign(e.deltaY))));
document.addEventListener('pointerlockerror',()=>{if(state==='play')say('Mouse capture unavailable — click the game to recapture it')});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&state==='play')pause()});
// Menus
function menu(title,text,items){const m=$('menu');m.hidden=false;m.innerHTML=`<h1>${title}</h1><p>${text}</p>`;for(const[label,fn]of items){const b=document.createElement('button');b.textContent=label;b.onclick=()=>{Sound.init();Sound.play('ui');fn()};m.append(b)}}
function main(){state='menu';Sound.mode='menu';$('hud').hidden=true;const saved=load('titanSave');
 menu('Project Titan 2.0','Rise of the Multiverse',[['Start new game',()=>{S=fresh();store('titanSave',S);start()}],...(saved?[['Continue',()=>{S=saved;start()}]]:[]),['Settings',()=>settings(main)],['Controls',()=>controls(main)],['Credits',()=>menu('Credits','Procedural art and synthesized audio. Built with Three.js (MIT licence).',[['Back',main]])]])}
function pause(){state='pause';keys={};aim=false;document.exitPointerLock?.();menu('Paused','',[['Resume',()=>{state='play';$('menu').hidden=true;renderer.domElement.requestPointerLock?.()?.catch?.(()=>{})}],['Restart mission',()=>{S=load('titanSave')||fresh();start()}],['Settings',()=>settings(pause)],['Controls',()=>controls(pause)],['Main menu',main]])}
const controls=back=>menu('Controls','WASD move · Mouse look · Wheel zoom<br>Space jump, double-tap to fly (hold Space up, C down)<br>Shift sprint/boost · Left click punch · Right click aim<br>F energy blast · G ground slam · R shield · Q ultimate (level 2+)<br>E interact · Esc or P pause',[['Back',back]]);
function settings(back){menu('Settings','',[['Back',back]]);const m=$('menu'),b=m.lastChild;
 const row=(label,obj,k,min,max,key)=>{const l=document.createElement('label');l.innerHTML=label+`<br><input type="range" min="${min}" max="${max}" step=".05" value="${obj[k]}">`;l.lastChild.oninput=e=>{obj[k]=+e.target.value;Sound.apply();store(key,obj)};m.insertBefore(l,b)};
 row('Music volume',Sound.opt,'music',0,1,'titanOpt');row('Effects volume',Sound.opt,'sfx',0,1,'titanOpt');row('Mouse sensitivity',cfg,'sens',.3,2.5,'titanCfg');
 for(const[text,fn]of[[()=>Sound.opt.mute?'Unmute':'Mute',()=>{Sound.opt.mute=!Sound.opt.mute;Sound.apply();store('titanOpt',Sound.opt)}],[()=>'Graphics: '+cfg.quality,()=>{cfg.quality=cfg.quality=='high'?'low':'high';resize();store('titanCfg',cfg)}]]){const x=document.createElement('button');x.textContent=text();x.onclick=()=>{fn();x.textContent=text()};m.insertBefore(x,b)}}
function finish(){const last=S.mission==MISSIONS.length-1;S.xp+=200;S.score+=1000;S.mission=last?0:S.mission+1;store('titanSave',S);state='end';Sound.mode='win';Sound.play('win');document.exitPointerLock?.();
 menu(last?'The multiverse is safe':'Mission complete',`Score ${S.score} · +200 XP · Level ${lvl()}`,[['Continue',start],['Main menu',main]])}
function update(dt){
 for(const k in P.cd)P.cd[k]-=dt;P.atk-=dt;P.shield-=dt;P.en=Math.min(100,P.en+9*dt);
 const fwd=(keys.KeyW?1:0)-(keys.KeyS?1:0),side=(keys.KeyD?1:0)-(keys.KeyA?1:0),fast=keys.ShiftLeft||keys.ShiftRight;
 const move=V(-Math.sin(yaw)*fwd+Math.cos(yaw)*side,0,-Math.cos(yaw)*fwd-Math.sin(yaw)*side).normalize().multiplyScalar((P.fly?22:12)*(fast?2:1)*dt),moving=move.length()>0;
 const old=P.pos.clone();P.pos.add(move);
 if(P.fly){P.pos.y+=((keys.Space?1:0)-(keys.KeyC?1:0))*16*dt;if(fast&&moving)burst(old.clone().add(V(0,1.5,0)),0x35e0ff,2,2)}else{P.vy-=40*dt;P.pos.y+=P.vy*dt}
 let floor=0;for(const b of solids){const dx=P.pos.x-b.x,dz=P.pos.z-b.z;if(Math.abs(dx)<b.w+.6&&Math.abs(dz)<b.d+.6){if(old.y>=b.h-.5)floor=b.h;else if(P.pos.y<b.h){P.pos.x=old.x;P.pos.z=old.z}}}
 const was=P.ground;P.ground=P.pos.y<=floor;if(P.ground){P.pos.y=floor;P.vy=0;P.fly=false;if(!was){Sound.play('land');if(P.slam){P.slam=false;ring(P.pos.clone(),0xffc23d,16);burst(P.pos,0xffc23d,30);area(14,dmg()*3);shake=.8;Sound.play('boom')}}}
 P.pos.x=Math.max(-215,Math.min(215,P.pos.x));P.pos.z=Math.max(-215,Math.min(215,P.pos.z));P.pos.y=Math.min(120,P.pos.y);
 if(moving&&P.ground&&(P.step-=dt)<0){Sound.play('step');P.step=fast?.22:.35}
 hero.position.copy(P.pos);if(moving)hero.rotation.y=Math.atan2(move.x,move.z);hero.rotation.order='YXZ';hero.rotation.x=P.fly&&moving?1.1:0;
 const t=performance.now()/1000,sw=moving&&P.ground?Math.sin(t*(fast?16:10))*.9:0;legs[0].rotation.x=sw;legs[1].rotation.x=-sw;arms[0].rotation.x=P.fly?-2.9:-sw;arms[1].rotation.x=P.atk>0?-1.6:P.fly?-2.9:sw;cape.rotation.x=(moving?1:.15)+Math.sin(t*9)*.1;shieldM.visible=P.shield>0;
 if(Sound.wind)Sound.wind.gain.value=P.fly?(fast?.5:.25):.05;
 const tp=P.pos.clone().add(V(0,2,0));
 for(const e of enemies){const p=e.g.position,to=tp.clone().sub(center(e)),d=to.length();e.cool-=dt;
  if(d<90){const flat=to.clone().setY(0).normalize();e.g.rotation.y=Math.atan2(flat.x,flat.z);const ranged=e.type!='robot'&&e.type!='brute';
   if(d>(ranged?18:e.rad+2))p.addScaledVector(flat,e.spd*dt);if(e.type=='drone')p.y+=(Math.max(6,tp.y+4)-p.y)*dt*.6;
   if(e.cool<0){if(ranged){const big=e.max>500;for(let i=big?-2:0;i<=(big?2:0);i++)shoot(center(e),to.clone().normalize().applyAxisAngle(V(0,1,0),i*.16).multiplyScalar(30),false,big?14:7,0xff2050);e.cool=big?2.2:2.8}else if(d<e.rad+3.5){damage(e.type=='brute'?18:10);e.cool=1.5}else if(e.type=='brute'){shoot(center(e),to.normalize().multiplyScalar(30),false,12,0xff6a20);e.cool=3}}}
  p.addScaledVector(e.kb,dt);e.kb.multiplyScalar(.9)}
 for(let i=shots.length-1;i>=0;i--){const s=shots[i];s.o.position.addScaledVector(s.v,dt);s.t-=dt;let hit=s.t<0||s.o.position.y<0;
  if(s.mine){const e=enemies.find(e=>center(e).distanceTo(s.o.position)<e.rad+1);if(e){hurt(e,s.d,P.pos);hit=true}}else if(tp.distanceTo(s.o.position)<1.8){damage(s.d);hit=true}
  if(hit){drop(s.o);shots.splice(i,1)}}
 for(const c of cars){c.position.z+=c.userData.v*dt;if(Math.abs(c.position.z)>210)c.position.z*=-1}
 for(let i=fx.length-1;i>=0;i--){const f=fx[i];f.t-=dt;f.o.position.addScaledVector(f.v,dt);if(f.grow)f.o.scale.setScalar(1+(.5-f.t)*f.grow*2);if(f.t<0){drop(f.o);fx.splice(i,1)}}
 const boss=enemies.find(e=>e.max>500);Sound.mode=boss?'boss':enemies.some(e=>e.g.position.distanceTo(P.pos)<60)?'combat':'city';
 $('boss').textContent=boss?`${boss.type=='boss'?'Iron Colossus':'Rift Overlord'}: ${Math.ceil(boss.hp/boss.max*100)}%`:enemies.length?`Nearest enemy: ${Math.ceil(enemies.reduce((a,b)=>a.g.position.distanceTo(P.pos)<b.g.position.distanceTo(P.pos)?a:b).hp)} HP`:'';
 if(P.hp<=0){state='end';Sound.mode='defeat';document.exitPointerLock?.();menu('Titan has fallen','',[['Retry',()=>{S=load('titanSave')||fresh();start()}],['Main menu',main]])}
 else if(!enemies.length&&!beacons.length)finish()}
function damage(d){if(P.shield>0||state!='play')return;P.hp-=d;shake=.3;Sound.play('hurt')}
function draw(dt){
 const target=(P?P.pos:V(0,30,0)).clone().add(V(0,3,0));if(state=='menu')yaw+=dt*.08;
 const big=enemies.some(e=>e.max>500),want=aim?5:big?dist+6:dist,off=V(Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),Math.cos(yaw)*Math.cos(pitch));
 let d=1;while(d<want){const p=target.clone().addScaledVector(off,d+.5);if(p.y<.5||solids.some(b=>p.y<b.h&&Math.abs(p.x-b.x)<b.w+.3&&Math.abs(p.z-b.z)<b.d+.3))break;d+=.5}
 camera.position.lerp(target.clone().addScaledVector(off,d),Math.min(1,dt*14));camera.lookAt(target);
 if(shake>0){camera.position.add(V(R(-1,1),R(-1,1),R(-1,1)).multiplyScalar(shake));shake-=dt*2}
 renderer.render(scene,camera);
 if(!P||state!='play')return;
 $('hp').style.width=Math.max(0,P.hp/maxHp()*100)+'%';$('en').style.width=P.en+'%';$('stat').textContent=`Level ${lvl()} · Score ${S.score}`;
 $('obj').textContent=`${MISSIONS[S.mission][0]}: ${MISSIONS[S.mission][1]} (${enemies.length} enemies, ${beacons.length} beacons)`;
 $('cd').textContent=[['F blast','blast'],['G slam','slam'],['R shield','shield'],['Q ultimate','ult']].map(([n,k])=>`${n} ${P.cd[k]>0?Math.ceil(P.cd[k])+'s':'ready'}`).join('   |   ');
 if((msgT-=dt)<0)$('msg').textContent='';
 const g=$('map').getContext('2d');g.clearRect(0,0,150,150);const dot=(p,c,r)=>{const dx=p.x-P.pos.x,dz=p.z-P.pos.z;let x=dx*Math.cos(yaw)-dz*Math.sin(yaw),y=dx*Math.sin(yaw)+dz*Math.cos(yaw);const k=Math.min(1,70/(Math.hypot(x,y)*.8||1));g.fillStyle=c;g.fillRect(75+x*.8*k-r,75+y*.8*k-r,r*2,r*2)};
 enemies.forEach(e=>dot(e.g.position,'#ff2050',3));beacons.forEach(b=>dot(b.position,'#ffc23d',4));dot(P.pos,'#35e0ff',3)}
let last=performance.now();renderer.setAnimationLoop(now=>{const dt=Math.min(.05,(now-last)/1000);last=now;if(state=='play')update(dt);draw(dt)});
main();
