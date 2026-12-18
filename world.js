const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),R=(a,b)=>a+Math.random()*(b-a);
const mat=(color,e=0,ei=1)=>new THREE.MeshStandardMaterial({color,emissive:e,emissiveIntensity:ei,roughness:.55,metalness:.35});
function mesh(g,m,p,x=0,y=0,z=0){const o=new THREE.Mesh(g,m);o.position.set(x,y,z);p.add(o);return o}
const box=(w,h,d,m,p,x,y,z)=>mesh(new THREE.BoxGeometry(w,h,d),m,p,x,y,z),ball=(r,m,p,x,y,z)=>mesh(new THREE.SphereGeometry(r,12,8),m,p,x,y,z);
function buildCity(scene){
 const solids=[],cars=[];
 box(440,1,440,mat(0x151a2e),scene,0,-.5,0);
 const tex=[0,1,2].map(()=>{const c=document.createElement('canvas');c.width=64;c.height=128;const g=c.getContext('2d');g.fillStyle='#000';g.fillRect(0,0,64,128);
  for(let x=4;x<64;x+=10)for(let y=4;y<128;y+=10)if(Math.random()<.4){g.fillStyle=['#ffd98a','#7fe8ff','#ff8fc0'][Math.random()*3|0];g.fillRect(x,y,5,6)}return new THREE.CanvasTexture(c)});
 const mats=tex.map(t=>new THREE.MeshStandardMaterial({color:0x2a356b,emissive:0xffffff,emissiveMap:t,roughness:.4,metalness:.5})),roof=mat(0x1b2247),lamp=mat(0,0xffc23d,2);
 for(let i=-4;i<=4;i++)for(let j=-4;j<=4;j++){const x=i*44,z=j*44;
  box(.4,7,.4,roof,scene,x+17,3.5,z+17);ball(.7,lamp,scene,x+17,7,z+17);
  if(Math.abs(i)<2&&Math.abs(j)<2){for(let k=0;k<5;k++){const a=x+R(-12,12),b=z+R(-12,12);box(.5,2,.5,roof,scene,a,1,b);ball(1.8,mat(0x1f8a68),scene,a,3,b)}continue}
  const w=R(16,26),d=R(16,26),h=R(18,75),m=mats[Math.random()*3|0];
  mesh(new THREE.BoxGeometry(w,h,d),[m,m,roof,roof,m,m],scene,x,h/2,z);solids.push({x,z,w:w/2,d:d/2,h});
  if(Math.random()<.15)box(w*.8,6,.5,mat(0,[0x35e0ff,0xff3d8b][Math.random()*2|0]),scene,x,h*.6,z+d/2+.4)}
 for(let i=0;i<40;i++){const c=box(2,1.4,4.5,mat([0xff3d8b,0x35e0ff,0xffc23d][i%3],0x222222),scene,((i%8)-4)*44+22+(i%2?3:-3),1,R(-200,200));c.userData.v=i%2?18:-18;cars.push(c)}
 const stars=[];for(let i=0;i<700;i++){const a=R(0,6.28);stars.push(Math.cos(a)*400,R(40,300),Math.sin(a)*400)}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(stars,3));scene.add(new THREE.Points(g,new THREE.PointsMaterial({color:0xffffff,size:1.5,fog:false})));
 return{solids,cars}}
