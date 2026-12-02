// A real WebGL scene. The same skinned model is used throughout the journey.
// Runtime imports are pinned; the host may self-host these files in production.
const ENGINE='https://esm.sh/three@0.180.0';
const LOADER='https://esm.sh/three@0.180.0/examples/jsm/loaders/GLTFLoader.js';
const HUMAN='https://vinish-models.pages.dev/business-people/man-in-blazer-and-chinos.glb';
export async function makeGallery(canvas,chapters,onAssetStatus){
 let T,GLTFLoader;
 try{[T,{GLTFLoader}]=await Promise.all([import(/* @vite-ignore */ ENGINE),import(/* @vite-ignore */ LOADER)]);}
 catch{const base='https://cdn.jsdelivr.net/npm/three@0.180.0';[T,{GLTFLoader}]=await Promise.all([import(/* @vite-ignore */ (base+'/+esm')),import(/* @vite-ignore */ (base+'/examples/jsm/loaders/GLTFLoader.js/+esm'))]);}
 const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance'});
 renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.75));
 renderer.outputColorSpace=T.SRGBColorSpace;
 renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.2;
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
 const scene=new T.Scene();scene.background=new T.Color('#24212b');scene.fog=new T.FogExp2('#29262e',.022);
 const camera=new T.PerspectiveCamera(49,1,.05,125);
 const world=new T.Group();scene.add(world);
 const mat=(color,roughness=.9)=>new T.MeshStandardMaterial({color,roughness,metalness:0});
 const limestone=mat('#b2a79a'),charcoal=mat('#302e35'),plaster=mat('#746b7d'),floorMat=mat('#67616a'),trim=mat('#887e91'),ivory=mat('#e0d9cb');
 const lightMat=new T.MeshBasicMaterial({color:'#fff1dc'});
 const cube=(parent,x,y,z,w,h,d,material)=>{const m=new T.Mesh(new T.BoxGeometry(w,h,d),material);m.position.set(x,y,z);m.receiveShadow=true;parent.add(m);return m;};
 const textureLoader=new T.TextureLoader();
 const step=8.2, length=(chapters.length-1)*step;
 const floor=cube(world,0,-.13,-length/2,11,.25,length+35,floorMat);
 floor.receiveShadow=true;
 cube(world,0,5.8,-length/2,11,.25,length+35,charcoal);
 scene.add(new T.HemisphereLight('#e5d7ff','#9f8b7c',2.0));
 const key=new T.DirectionalLight('#fff1df',2.3);key.position.set(-3,7,4);key.castShadow=true;
 key.shadow.mapSize.set(1024,1024);key.shadow.camera.left=-6;key.shadow.camera.right=6;key.shadow.camera.top=6;key.shadow.camera.bottom=-6;key.shadow.bias=-.0005;
 scene.add(key,key.target);
 const fill=new T.DirectionalLight('#b7aed6',1.0);fill.position.set(4,3,-2);scene.add(fill,fill.target);
 const exhibits=[];
 function textTexture(title,num){
  const c=document.createElement('canvas');c.width=1024;c.height=384;const g=c.getContext('2d');
  g.fillStyle='#27232d';g.fillRect(0,0,1024,384);g.fillStyle='#c1b0d1';g.font='25px Arial';g.fillText('JELLYGIT   /   '+String(num).padStart(2,'0'),55,64);
  g.fillStyle='#f2ece2';g.font='51px Georgia';let line='',y=165;
  for(const word of title.split(' ')){if(g.measureText(line+word).width>900&&line){g.fillText(line,55,y);y+=64;line='';}line+=word+' ';}g.fillText(line,55,y);
  g.fillStyle='#bfb5c7';g.fillRect(55,315,130,2);const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;return tex;
 }
 for(let i=-1;i<=chapters.length;i++){
  const z=-i*step;
  // Wide, alternating limestone portals; recesses between them form gallery bays.
  for(const s of [-1,1]){
   cube(world,s*5.25,2.8,z,.48,5.6,step+.04,i%3===0?limestone:plaster);
   cube(world,s*4.65,2.8,z+step*.48,.7,5.6,.7,charcoal);
   cube(world,s*4.62,.12,z+step*.48,.82,.24,.82,trim);
  }
  cube(world,0,5.35,z+step*.48,9.4,.48,.72,charcoal);
  cube(world,0,5.07,z+step*.48,8,.04,.075,lightMat);
  cube(world,0,.008,z+step*.48,10.4,.012,.027,trim);
  if(i<1||i>=chapters.length-1)continue;
  const side=i%2?-1:1, group=new T.Group();
  group.position.set(side*4.83,2.65,z);group.rotation.y=-side*Math.PI/2;world.add(group);
  cube(group,0,0,-.10,4.9,3.65,.2,charcoal);
  const tex=textTexture(chapters[i][0],i);
  const label=new T.Mesh(new T.PlaneGeometry(4.55,1.4),new T.MeshBasicMaterial({map:tex}));label.position.set(0,1.03,.025);group.add(label);
  const screenMat=new T.MeshBasicMaterial({color:'#bdb3c4'});
  const screen=new T.Mesh(new T.PlaneGeometry(4.55,2.08),screenMat);screen.position.set(0,-.77,.03);group.add(screen);
  if(chapters[i][4])textureLoader.load(chapters[i][4],t=>{if(disposed){t.dispose();return;}t.colorSpace=T.SRGBColorSpace;screenMat.map=t;screenMat.color.set('#ffffff');screenMat.needsUpdate=true;},undefined,()=>{});
  cube(group,0,-2.04,.35,5.1,.34,1.2,limestone);
  exhibits.push(group);
 }
 // Open arrival and destination: generous architectural framing, rather than a tunnel.
 for(const z of [10,-length-5]){
  cube(world,0,3.1,z,10.6,6.2,.3,limestone);
  const opening=cube(world,0,2.45,z+.19,4.5,4.9,.04,ivory);
  opening.material=new T.MeshBasicMaterial({color:'#d8c9bc'});
 }
 let disposed=false,model=null,mixer=null,walk=null,idle=null,head=null,headBase=null;
 const actor=new T.Group();scene.add(actor);
 // Never fall back to the previous block character. The HTML directory is the fallback.
 onAssetStatus?.('loading');
 new GLTFLoader().load(HUMAN,gltf=>{
  if(disposed){gltf.scene.traverse(o=>{o.geometry?.dispose();});return;}
  model=gltf.scene;
  model.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;}if(o.isBone&&/^(head)$/i.test(o.name))head=o;});
  actor.add(model);
  mixer=new T.AnimationMixer(model);
  const clip=name=>gltf.animations.find(c=>c.name.toLowerCase()===name)||gltf.animations.find(c=>c.name.toLowerCase().includes(name));
  if(clip('walk')){walk=mixer.clipAction(clip('walk'));walk.play();walk.paused=true;}
  if(clip('idle')){idle=mixer.clipAction(clip('idle'));idle.play();idle.paused=true;}
  if(head)headBase=head.quaternion.clone();
  onAssetStatus?.('ready');
 },undefined,()=>onAssetStatus?.('error'));
 function resize(){const w=canvas.clientWidth||1,h=canvas.clientHeight||1;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();}
 const smooth=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x);};
 function draw(progress,count,motion){
  if(disposed)return;
  const n=progress*(count-1),i=Math.round(n),u=n-i;
  const turn=i>0&&i<count-1?(i%2?-1:1)*smooth(1-Math.abs(u)*2):0;
  const end=smooth((n-count+1.65)/.65);
  const z=-n*step;
  actor.position.set(0,0,z);
  actor.rotation.y=Math.PI-turn*.23-Math.PI*end;
  if(mixer){
   if(head&&headBase)head.quaternion.copy(headBase);
   const weight=idle?Math.min(1,motion*2):1;
   if(walk){walk.setEffectiveWeight(weight);walk.time=(Math.abs(z)/1.35)%walk.getClip().duration;}
   if(idle){idle.setEffectiveWeight(walk?1-weight:1);idle.time=(progress*3)%idle.getClip().duration;}
   mixer.update(0);
   if(head)head.rotateY(-turn*.78);
  }
  const mobile=camera.aspect<.85;
  camera.position.set(-turn*(mobile?.4:1.05),mobile?1.94:2.12,z+(mobile?5.6:4.6));
  camera.lookAt(turn*(mobile?.35:1.25),1.65,z-3.9);
  key.position.set(-3,7,z+4);key.target.position.set(0,0,z);fill.position.set(4,3,z-2);fill.target.position.set(0,1,z);
  renderer.render(scene,camera);
 }
 function dispose(){disposed=true;mixer?.stopAllAction();const materials=new Set(),geometries=new Set(),textures=new Set();scene.traverse(o=>{if(o.geometry)geometries.add(o.geometry);if(o.material)for(const m of [o.material].flat()){materials.add(m);for(const v of Object.values(m))if(v?.isTexture)textures.add(v);}});textures.forEach(t=>t.dispose());materials.forEach(m=>m.dispose());geometries.forEach(g=>g.dispose());renderer.dispose();}
 resize();return {resize,draw,dispose};
}
