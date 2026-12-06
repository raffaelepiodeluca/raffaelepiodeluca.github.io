import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.1/build/three.module.js';

const stage=document.querySelector('.atlas');
const canvas=document.getElementById('atlas-canvas');
if(stage&&canvas){
 const toggles=[...stage.querySelectorAll('[data-mode]')];
 let use3D=true,renderer=null,scene,camera,model,render=null,hovered=null;
 let pointerX=0,pointerY=0,dragging=false,didMove=false,down=null;
 let yaw=-.2,pitch=-.08,aimYaw=-.2,aimPitch=-.08;
 const raycaster=new THREE.Raycaster(),mouse=new THREE.Vector2(),blocks=new Map(),targets=[];
 const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
 const tip=stage.querySelector('.atlas-tip');
 const pages={
  automotive:{name:'Automotive intelligence',url:'projects/automotive.html'},
  cinematch:{name:'CineMatch',url:'projects/cinematch.html'},
  research:{name:'Gen Z research',url:'projects/work-futures.html'},
  about:{name:'About Raffaele',url:'about.html'}
 };
 function setMode(is3D){
  use3D=is3D;
  stage.classList.toggle('mode-index',!use3D);
  toggles.forEach(btn=>btn.setAttribute('aria-pressed',String((btn.dataset.mode==='3d')===use3D)));
  if(tip&&!use3D)tip.classList.remove('visible');
 }
 toggles.forEach(btn=>btn.addEventListener('click',()=>setMode(btn.dataset.mode==='3d')));
 try{
  renderer=new THREE.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'high-performance'});
  renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.8));
  renderer.setClearColor(0x000000,0);
  renderer.outputColorSpace=THREE.SRGBColorSpace;
  scene=new THREE.Scene();
  camera=new THREE.PerspectiveCamera(35,1,.1,80);
  camera.position.set(8.7,6.6,12.5);camera.lookAt(0,0,0);
  scene.add(new THREE.AmbientLight('#e4dbe8',1.45));
  const key=new THREE.DirectionalLight('#f0c4ae',3.1);key.position.set(1.7,8,7);scene.add(key);
  const rim=new THREE.DirectionalLight('#9d9cdb',1.6);rim.position.set(-7,1,-7);scene.add(rim);
  model=new THREE.Group();scene.add(model);
  const palette={
   automotive:{side:'#6e4a4b',top:'#bf8f79',front:'#8a605d',edge:'#eec1ad',glow:'#d1a285'},
   cinematch:{side:'#544c75',top:'#9b8cb8',front:'#736790',edge:'#d8c9f0',glow:'#aba1d3'},
   research:{side:'#34636a',top:'#7fb5ad',front:'#477d7c',edge:'#bee7d8',glow:'#79beb6'},
   about:{side:'#665570',top:'#d0b6be',front:'#90788d',edge:'#ead5de',glow:'#c1a8ca'}
  };
  const volumes=[
   {id:'automotive',loc:[-1.6,.03,.35],size:[2,1.55,1.7]},
   {id:'cinematch',loc:[1.46,-.53,.70],size:[1.75,2.1,1.5]},
   {id:'research',loc:[-.13,1.23,-1.25],size:[2.15,1.17,1.36]},
   {id:'about',loc:[-.40,-1.64,.20],size:[1.7,1.45,1.32]}
  ];
  for(const spec of volumes){
   const col=palette[spec.id],geo=new THREE.BoxGeometry(...spec.size);
   const mats=[
    new THREE.MeshStandardMaterial({color:col.side,roughness:.5,metalness:.15,transparent:true,opacity:.91}),
    new THREE.MeshStandardMaterial({color:col.side,roughness:.5,metalness:.12,transparent:true,opacity:.86}),
    new THREE.MeshStandardMaterial({color:col.top,roughness:.36,metalness:.15,transparent:true,opacity:.98}),
    new THREE.MeshStandardMaterial({color:col.side,roughness:.5,metalness:.12}),
    new THREE.MeshStandardMaterial({color:col.front,roughness:.43,metalness:.1,transparent:true,opacity:.92}),
    new THREE.MeshStandardMaterial({color:col.side,roughness:.5,metalness:.13,transparent:true,opacity:.85})
   ];
   const node=new THREE.Group();
   node.position.set(...spec.loc);node.userData.baseY=spec.loc[1];node.userData.id=spec.id;
   const mesh=new THREE.Mesh(geo,mats);mesh.userData.id=spec.id;node.add(mesh);targets.push(mesh);
   const edges=new THREE.LineSegments(new THREE.EdgesGeometry(geo),new THREE.LineBasicMaterial({color:col.edge,transparent:true,opacity:.72}));
   node.add(edges);
   const shadow=new THREE.LineSegments(
    new THREE.EdgesGeometry(new THREE.BoxGeometry(spec.size[0]*1.12,spec.size[1]*1.12,spec.size[2]*1.12)),
    new THREE.LineBasicMaterial({color:col.glow,transparent:true,opacity:.2})
   );
   shadow.position.set(.13,.12,-.1);node.add(shadow);
   blocks.set(spec.id,{node,mesh,edges,shadow,mats});
   model.add(node);
  }
  for(const spec of [
   {loc:[-2.95,-1.05,-1.55],size:[1.42,1.55,1.16],col:'#332c45'},
   {loc:[2.90,.84,-1.35],size:[1.16,1.32,1.38],col:'#31283f'},
   {loc:[.9,-2.16,-1.85],size:[1.46,1.08,1.42],col:'#352a42'}
  ]){
   const shape=new THREE.BoxGeometry(...spec.size);
   const fill=new THREE.Mesh(shape,new THREE.MeshStandardMaterial({color:spec.col,roughness:.75,metalness:.12,transparent:true,opacity:.7}));
   fill.position.set(...spec.loc);model.add(fill);
   const outline=new THREE.LineSegments(new THREE.EdgesGeometry(shape),new THREE.LineBasicMaterial({color:'#70647d',transparent:true,opacity:.17}));
   outline.position.set(...spec.loc);model.add(outline);
  }
  for(const [x1,y1,z1,x2,y2,z2] of [
   [-1.6,.2,.3,.2,1.2,-1.3],
   [.25,1.23,-1.15,1.42,-.45,.65],
   [-1.55,-.7,.3,-.48,-1.55,.25]
  ]){
   const geo=new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(x1,y1,z1),new THREE.Vector3(x2,y2,z2)]);
   model.add(new THREE.Line(geo,new THREE.LineBasicMaterial({color:'#b8a1b9',transparent:true,opacity:.16})));
  }
  model.rotation.y=yaw;model.rotation.x=pitch;
  const canvasRect=()=>canvas.getBoundingClientRect();
  function pointerVector(e){
   const b=canvasRect();
   mouse.set(((e.clientX-b.left)/b.width)*2-1,-((e.clientY-b.top)/b.height)*2+1);
  }
  function detect(e){
   if(!use3D||dragging)return null;
   pointerVector(e);
   scene.updateMatrixWorld(true);
   raycaster.setFromCamera(mouse,camera);
   const hits=raycaster.intersectObjects(targets,false);
   return hits.length?hits[0].object.userData.id:null;
  }
  function highlight(id){
   if(hovered===id)return;
   hovered=id;
   for(const [key,ob] of blocks){
    const sel=key===hovered;
    ob.edges.material.opacity=sel?.98:.72;
    ob.shadow.material.opacity=sel?.42:.2;
    ob.mats.forEach(m=>{m.emissive=new THREE.Color(sel?'#453242':'#000000');m.emissiveIntensity=sel?.5:0;});
   }
   canvas.classList.toggle('hovered',Boolean(id));
   document.querySelectorAll('.stage-label').forEach(el=>el.classList.toggle('active',el.dataset.node===id));
   if(tip){tip.textContent=id?pages[id].name+' ↗':'';tip.classList.toggle('visible',Boolean(id));}
  }
  canvas.addEventListener('pointermove',e=>{
   if(!use3D)return;
   const b=canvasRect();
   pointerX=(e.clientX-b.left)/b.width*2-1;
   pointerY=(e.clientY-b.top)/b.height*2-1;
   if(down&&dragging){
    const dx=e.clientX-down.lastX,dy=e.clientY-down.lastY;
    aimYaw+=dx*.006;
    aimPitch=THREE.MathUtils.clamp(aimPitch+dy*.004,-.36,.32);
    down.lastX=e.clientX;down.lastY=e.clientY;
    if(Math.hypot(e.clientX-down.x,e.clientY-down.y)>7)didMove=true;
    highlight(null);
   }else if(!down){highlight(detect(e));}
   if(tip){tip.style.left=(e.clientX-b.left)+'px';tip.style.top=(e.clientY-b.top)+'px';}
  });
  canvas.addEventListener('pointerdown',e=>{
   if(!use3D)return;
   down={x:e.clientX,y:e.clientY,lastX:e.clientX,lastY:e.clientY};
   didMove=false;dragging=true;
   canvas.classList.add('dragging');
   canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener('pointerup',e=>{
   if(!use3D)return;
   const moved=didMove||(down&&Math.hypot(e.clientX-down.x,e.clientY-down.y)>8);
   dragging=false;down=null;canvas.classList.remove('dragging');
   if(!moved){const id=detect(e);if(id&&pages[id])window.location.assign(pages[id].url);}
  });
  canvas.addEventListener('pointercancel',()=>{dragging=false;down=null;highlight(null);canvas.classList.remove('dragging');});
  canvas.addEventListener('pointerleave',()=>{if(!dragging)highlight(null)});
  document.querySelectorAll('.stage-label').forEach(el=>{
   el.addEventListener('mouseenter',()=>highlight(el.dataset.node));
   el.addEventListener('mouseleave',()=>highlight(null));
   el.addEventListener('focus',()=>highlight(el.dataset.node));
   el.addEventListener('blur',()=>highlight(null));
  });
  function onResize(){
   const b=canvasRect();if(!b.width||!b.height)return;
   renderer.setSize(b.width,b.height,false);
   camera.aspect=b.width/b.height;camera.updateProjectionMatrix();
  }
  window.addEventListener('resize',onResize,{passive:true});onResize();
  const fallback=document.getElementById('atlas-fallback');
  if(fallback)fallback.style.opacity='0';
  const world=new THREE.Vector3(),projected=new THREE.Vector3();
  function callouts(){
   if(!use3D||innerWidth<761)return;
   const b=stage.getBoundingClientRect();
   for(const id of blocks.keys()){
    const lab=document.querySelector('.stage-label[data-node="'+id+'"]');
    const path=document.getElementById('line-'+id);
    const dot=document.getElementById('dot-'+id);
    if(!lab||!path||!dot)continue;
    blocks.get(id).node.getWorldPosition(world);
    projected.copy(world).project(camera);
    const cx=(projected.x*.5+.5)*b.width,cy=(-projected.y*.5+.5)*b.height;
    const rect=lab.getBoundingClientRect();
    const fromLeft=lab.classList.contains('auto')||lab.classList.contains('cine');
    const sx=fromLeft?rect.right-b.left+9:rect.left-b.left-9;
    const sy=rect.top-b.top+rect.height*.52;
    const bend=sx+(cx-sx)*.43;
    const d='M'+sx.toFixed(1)+' '+sy.toFixed(1)+' L'+bend.toFixed(1)+' '+sy.toFixed(1)+' L'+cx.toFixed(1)+' '+cy.toFixed(1);
    path.setAttribute('d',d);
    dot.setAttribute('cx',cx.toFixed(1));dot.setAttribute('cy',cy.toFixed(1));
    path.style.stroke=hovered===id?'#e9a47e':'rgba(242,232,241,.45)';
   }
  }
  let last=0;
  render=()=>{
   if(use3D&&!document.hidden){
    if(!reduced){
     aimYaw=THREE.MathUtils.clamp(aimYaw,-1.2,1.2);
     yaw+=(aimYaw+pointerX*.035-yaw)*.045;
     pitch+=(aimPitch-pointerY*.018-pitch)*.045;
     model.rotation.y=yaw;model.rotation.x=pitch;
    }
    for(const [id,ob] of blocks){
     const goal=ob.node.userData.baseY+(hovered===id?.105:0);
     ob.node.position.y+=(goal-ob.node.position.y)*.12;
    }
    scene.updateMatrixWorld(true);renderer.render(scene,camera);
    const now=performance.now();if(now-last>28){callouts();last=now;}
   }
   requestAnimationFrame(render);
  };
  requestAnimationFrame(render);
 }catch(err){
  console.warn('3D is unavailable; accessible 2D index enabled.',err);
  setMode(false);
 }
}
