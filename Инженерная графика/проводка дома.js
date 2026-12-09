const host=document.getElementById('cables');
let updateState;
window.addEventListener('message',e=>{
 if(e.source!==parent)return;
 if(e.data?.cables==='model'&&!updateState){
  try{updateState=buildCableScene(e.data.value)}
  catch(err){console.error(err);parent.postMessage({cables:'fallback'},'*')}
 }
 if(e.data?.cables==='state')updateState?.(e.data.value);
});
parent.postMessage({cables:'ready'},'*');

function buildCableScene(data){
 const T=THREE,scene=new T.Scene(),camera=new T.PerspectiveCamera(36,1,.025,80);
 const renderer=new T.WebGLRenderer({antialias:true,alpha:true});
 renderer.setPixelRatio(Math.min(devicePixelRatio,2));host.prepend(renderer.domElement);
 const vec=([x,y,z])=>new T.Vector3(x,z,y);
 const layers={},meshes=[],picks=[],walls=[],tags=[];
 for(const [key,label,visible] of [['tube','Рукава',true],['box','Щит и коробки',true],['device','Приборы',true],['house','Стены и пол',true],['furniture','Мебель',true],['ceiling','Потолок',false],['label','Подписи',true]]){
  const group=new T.Group();layers[key]=group;group.visible=visible;scene.add(group);
  const control=document.createElement('label'),input=document.createElement('input');
  input.type='checkbox';input.checked=visible;input.dataset.layer=key;control.append(input,label);host.querySelector('.layers').append(control);
  input.onchange=()=>{group.visible=input.checked;dirty=true};
 }
 scene.add(new T.HemisphereLight(0xffffff,0x98a9b8,1.2));
 const light=new T.DirectionalLight(0xffffff,.86);light.position.set(-5,10,5);scene.add(light);
 function mesh(geo,color,pos,layer,info,opacity=1){
  const material=new T.MeshStandardMaterial({color,roughness:.56,metalness:layer==='tube'?.34:.12,transparent:opacity<1,opacity,depthWrite:opacity===1,side:T.DoubleSide});
  const m=new T.Mesh(geo,material);m.position.copy(pos);layers[layer].add(m);
  if(info){m.userData={...info,layer};meshes.push(m);picks.push(m)}
  return m;
 }
 const batches=new Map();
 for(const f of data.faces){
  const layer=f.wall?'house':'furniture',key=layer+f.color;
  if(!batches.has(key))batches.set(key,{layer,color:f.color,vertices:[]});
  const v=batches.get(key).vertices;
  for(let i=1;i<f.v.length-1;i++)for(const [x,y,z] of [f.v[0],f.v[i],f.v[i+1]])v.push(x,z,y);
 }
 for(const {layer,color,vertices} of batches.values()){
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3));geo.computeVertexNormals();
  const m=mesh(geo,color,new T.Vector3(),layer,null,layer==='house'?.105:.20);
  if(layer==='house')walls.push(m);
 }
 for(const r of data.rooms){
  for(const [layer,z,opacity] of [['house',-.035,.65],['ceiling',r.ceiling+.015,.13]]){
   const m=mesh(new T.BoxGeometry(r.w,.025,r.h),layer==='house'?'#414d57':'#d8e0e5',vec([r.x+r.w/2,r.y+r.h/2,z]),layer,null,opacity);
   const edge=new T.LineSegments(new T.EdgesGeometry(m.geometry),new T.LineBasicMaterial({color:'#62707b',transparent:true,opacity:.45}));m.add(edge);
  }
 }
 const band=document.createElement('canvas');band.width=32;band.height=4;
 const ctx=band.getContext('2d'),grad=ctx.createLinearGradient(0,0,32,0);
 [[0,'#b4b4b4'],[.28,'#fff'],[.65,'#eee'],[1,'#b4b4b4']].forEach(([p,c])=>grad.addColorStop(p,c));
 ctx.fillStyle=grad;ctx.fillRect(0,0,32,4);
 const rib=new T.CanvasTexture(band);rib.wrapS=T.RepeatWrapping;
 class ConduitAxis extends T.Curve{
  constructor(points){super();this.points=points}
  getPointAt(t,target=new T.Vector3()){
   const n=this.points.length-1,u=Math.min(n,Math.max(0,t*n)),i=Math.min(Math.floor(u),n-1);
   return target.copy(this.points[i]).lerp(this.points[i+1],u-i);
  }
  getTangentAt(t,target=new T.Vector3()){
   const d=.001/(this.points.length-1);
   return target.copy(this.getPointAt(Math.min(1,t+d))).sub(this.getPointAt(Math.max(0,t-d))).normalize();
  }
 }
 for(const run of data.runs){
  const pts=[];
  function append(p){if(!pts.length||pts.at(-1).distanceToSquared(p)>1e-12)pts.push(p)}
  for(const segment of run.segments){
   if(segment.line)segment.line.forEach(p=>append(vec(p)));
   else new T.CubicBezierCurve3(...segment.bend.map(vec)).getPoints(10).forEach(append);
  }
  if(pts.length<2)continue;
  const info={id:run.id,to:run.to},sides=10,geo=new T.TubeGeometry(new ConduitAxis(pts),pts.length-1,run.diameter/2,sides,false);
  let length=0;
  pts.forEach((p,i)=>{if(i)length+=p.distanceTo(pts[i-1]);for(let j=0;j<=sides;j++)geo.attributes.uv.setX(i*(sides+1)+j,length/.008)});
  const tube=mesh(geo,data.colors[run.id],new T.Vector3(),'tube',info);tube.material.map=rib;
  const pickLine=new T.Line(new T.BufferGeometry().setFromPoints(pts),new T.LineBasicMaterial());
  pickLine.userData=tube.userData;picks.push(pickLine);
  for(const {p,axis} of run.supports){
   const clip=mesh(new T.CylinderGeometry(run.diameter*.63,run.diameter*.63,.014,10),'#e0e5e8',vec(p),'tube',info);
   if(axis===0)clip.rotation.z=Math.PI/2;if(axis===1)clip.rotation.x=Math.PI/2;
  }
  for(const p of run.warnings)mesh(new T.OctahedronGeometry(.055),'#ff6055',vec(p),'tube',info);
 }
 function label(text,pos,idx){
  const el=document.createElement('button');el.type='button';el.className='btn tag';el.textContent=text;
  el.onclick=()=>{const id=idx===0?'all':data.devices.find(d=>d.index===idx).groups.find(n=>ends.has(n));parent.postMessage({cables:'pick',id,index:idx,point:true},'*')};
  document.getElementById('labels').append(el);
  tags.push({el,pos,idx});
 }
 for(const d of data.devices){
  const panel=d.index===0,box=d.type==='Распаечные коробки',lamp=d.type==='Освещение';
  const layer=panel||box?'box':'device',info={index:d.index,ids:d.groups},pos=vec(d.p);
  if(box)pos.y-=d.boxSize?d.boxSize.d/2:.025;
  const plate=(w,h,depth,color)=>mesh(new T.BoxGeometry(w,h,depth),color,pos,layer,info);
  if(panel)plate(data.panel.width,data.panel.height,data.panel.depth,'#e0e7eb');
  else if(box){const bs=d.boxSize;plate(bs?.w||.106,bs?.d||.045,bs?.h||.106,'#76d5bf');const lid=plate((bs?.w||.106)+.004,.009,(bs?.h||.106)+.004,'#bbe4db');lid.position.y-=bs?bs.d/2+.0045:.025}
  else if(lamp){
   const ceiling=['ceiling','pendant'].includes(d.fixture);
   const m=mesh(new T.CylinderGeometry(ceiling?.10:.064,ceiling?.115:.064,.041,20),'#ffdb86',pos,layer,info);
   if(ceiling)m.position.y-=.024;
  }else{
   const r=data.rooms.find(r=>r.n===d.room);
   let side=d.side;
   if(!side&&r){const [x,y]=d.p,ds=[Math.abs(x-r.x),Math.abs(x-r.x-r.w),Math.abs(y-r.y),Math.abs(y-r.y-r.h)];side=['left','right','top','bottom'][ds.indexOf(Math.min(...ds))]}
   const leftRight=['left','right'].includes(side);
   plate(leftRight?.032:.088,.088,leftRight?.088:.032,'#d9e3e9');
   const insert=plate(leftRight?.035:.054,.054,leftRight?.054:.035,d.type==='Выключатели'?'#596872':'#87959f');
   if(!leftRight)insert.position.z+=side==='bottom'?-.002:.002;else insert.position.x+=side==='right'?-.002:.002;
  }
  if(panel||box)label(panel?'Щит':d.name,pos.clone().add(new T.Vector3(0,panel?.29:.07,0)),d.index);
 }
 const target=vec([3.68,(data.north+12.1)/2,1.2]);
 function viewDistance(rx,ry){
  const back=new T.Vector3(Math.sin(ry)*Math.cos(rx),-Math.sin(rx),Math.cos(ry)*Math.cos(rx));
  const right=new T.Vector3(Math.cos(ry),0,-Math.sin(ry)),up=new T.Vector3().crossVectors(back,right);
  const tan=Math.tan(camera.fov*Math.PI/360),aspect=host.clientWidth/Math.max(1,host.clientHeight);
  let dist=1;
  for(const x of [-.3,7.9])for(const y of [data.north-.2,12.4])for(const z of [0,data.ceiling+.15]){
   const d=vec([x,y,z]).sub(target);
   dist=Math.max(dist,back.dot(d)+1.18*Math.max(Math.abs(right.dot(d))/(tan*aspect),Math.abs(up.dot(d))/tan));
  }
  return dist;
 }
 const home={rx:-.86,ry:.28,dist:viewDistance(-.86,.28)};
 const ray=new T.Raycaster();ray.params.Line.threshold=.047;
 let state,ends=new Map(),visibleDevices=new Set(),dirty=true;
 function active(info){return info.index!=null?visibleDevices.has(info.index):ends.get(info.id)?.has(info.to)}
 const candidates=()=>picks.filter(m=>layers[m.userData.layer].visible&&active(m.userData));
 function onClick(e){
  const rect=host.getBoundingClientRect();
  ray.setFromCamera(new T.Vector2((e.clientX-rect.left)/rect.width*2-1,1-(e.clientY-rect.top)/rect.height*2),camera);
  const hits=ray.intersectObjects(candidates(),false);
  const hit=(hits.find(h=>h.object.userData.index!=null&&h.distance<hits[0].distance+.14)||hits[0])?.object.userData;
  if(hit){
   const id=hit.id??hit.ids.find(n=>ends.has(n));
   parent.postMessage({cables:'pick',id:hit.index===0?'all':id,index:hit.index??hit.to,point:hit.index!=null},'*');return;
  }
  if(state.all&&layers.house.visible){
   const wall=ray.intersectObjects(walls,false)[0];
   if(wall){
    const {x,z}=wall.point;
    const sides=data.rooms.flatMap(r=>[[0,Math.abs(z-r.y),x>=r.x&&x<=r.x+r.w],[2,Math.abs(z-r.y-r.h),x>=r.x&&x<=r.x+r.w],[3,Math.abs(x-r.x),z>=r.y&&z<=r.y+r.h],[1,Math.abs(x-r.x-r.w),z>=r.y&&z<=r.y+r.h]].filter(a=>a[2]&&a[1]<.15).map(([side,dist])=>({room:r.n,side,dist}))).sort((a,b)=>a.dist-b.dist);
    if(sides.length){parent.postMessage({cables:'wall',...sides[0]},'*');return}
   }
  }
  parent.postMessage({cables:'pick',id:'all'},'*');
 }
 const nav=NAV3D({host,cam:camera,home,target,dMin:.4,dMax:36,rxMin:-1.57,rxMax:.4,
  views:{top:{rx:-1.57,ry:0,dist:viewDistance(-1.57,0),t:target},side:{rx:-.08,ry:Math.PI/2,dist:viewDistance(-.08,Math.PI/2),t:target}},pickables:candidates,onClick});
 function apply(next){
  state=next;ends=new Map(next.groups.map(g=>[g.id,new Set(g.ends)]));visibleDevices=new Set(next.devices);
  for(const m of meshes){const on=active(m.userData);m.material.opacity=on?1:.055;m.material.transparent=!on;m.material.depthWrite=on}
  dirty=true;
 }
 const temp=new T.Vector3(),prev=new T.Matrix4();
 new ResizeObserver(()=>{renderer.setSize(host.clientWidth,host.clientHeight,false);camera.aspect=host.clientWidth/Math.max(1,host.clientHeight);camera.updateProjectionMatrix();dirty=true}).observe(host);
 function frame(){
  requestAnimationFrame(frame);nav.update();camera.updateMatrixWorld();
  if(!dirty&&prev.equals(camera.matrixWorld))return;
  prev.copy(camera.matrixWorld);dirty=false;renderer.render(scene,camera);
  for(const t of tags){
   temp.copy(t.pos).project(camera);
   t.el.hidden=!layers.label.visible||!layers.box.visible||!visibleDevices.has(t.idx)||Math.abs(temp.x)>1||Math.abs(temp.y)>1||Math.abs(temp.z)>1;
   if(!t.el.hidden){t.el.style.left=(temp.x+1)*50+'%';t.el.style.top=(1-temp.y)*50+'%'}
  }
 }
 apply(data.state);frame();return apply;
}
