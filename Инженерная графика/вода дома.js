// Модель получает только действующие в родительском плане сети и геометрию этажа.
const host=document.getElementById('water');
let applyWaterState;
window.addEventListener('message',event=>{
 if(event.source!==parent)return;
 if(event.data?.water==='model'&&!applyWaterState){
  try{applyWaterState=buildWaterScene(event.data.data)}
  catch(error){console.error(error);parent.postMessage({water:'fallback'},'*')}
 }
 if(event.data?.water==='state')applyWaterState?.(event.data.state);
});
parent.postMessage({water:'ready'},'*');

function buildWaterScene(data){
 const T=THREE,scene=new T.Scene(),cam=new T.PerspectiveCamera(35,1,.025,100);
 const renderer=new T.WebGLRenderer({antialias:true,alpha:true});renderer.setPixelRatio(Math.min(devicePixelRatio,2));host.prepend(renderer.domElement);
 const v=([x,y,z])=>new T.Vector3(x,z,y);
 const floor=new T.Group(),network=new T.Group();scene.add(floor,network);
 scene.add(new T.HemisphereLight(0xf4faff,0x647586,1.0));
 const light=new T.DirectionalLight(0xffffff,.72);light.position.set(-3,7,1);scene.add(light);
 const mat=(color,opacity=1)=>new T.MeshStandardMaterial({color,roughness:.64,metalness:.13,side:T.DoubleSide,transparent:opacity<1,opacity,depthWrite:opacity===1});
 const pickable=[],tags=[];
 let state=data.state,dirty=true;
 // Одна поверхность на прибор или материал стены, независимо от числа граней.
 const surfaces=new Map();
 for(const f of data.faces){
  const key=[f.wall,f.id,f.color].join('/');
  if(!surfaces.has(key))surfaces.set(key,{...f,vertices:[]});
  const vv=surfaces.get(key).vertices;
  for(let i=1;i<f.v.length-1;i++)for(const pt of [f.v[0],f.v[i],f.v[i+1]])vv.push(pt[0],f.wall?Math.min(.23,pt[2]):pt[2],pt[1]);
 }
 for(const f of surfaces.values()){
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(f.vertices,3));geo.computeVertexNormals();
  const m=new T.Mesh(geo,mat(f.wall?'#71828e':f.color,f.wall?.24:.44));m.userData.id=f.id;floor.add(m);if(f.id)pickable.push(m);
 }
 for(const r of data.rooms){
  const slab=new T.Mesh(new T.BoxGeometry(r.w,.05,r.h),mat('#52606b',.25));
  slab.position.set(r.x+r.w/2,-.06,r.y+r.h/2);floor.add(slab);
  const edges=new T.LineSegments(new T.EdgesGeometry(slab.geometry),new T.LineBasicMaterial({color:0x58636d,opacity:.5,transparent:true}));
  edges.position.copy(slab.position);floor.add(edges);
 }
 function component(geo,color,p,pipe,kind='part'){
  const m=new T.Mesh(geo,mat(color));m.position.copy(p);m.userData={pipe,kind,id:pipe.id};network.add(m);pickable.push(m);return m;
 }
 const up=new T.Vector3(0,1,0);
 function cylinder(p,q,r,color,pipe){
  const d=q.clone().sub(p);if(d.length()<.0001)return;
  const m=component(new T.CylinderGeometry(r,r,d.length(),12),color,p.clone().lerp(q,.5),pipe);
  m.quaternion.setFromUnitVectors(up,d.normalize());return m;
 }
 function ferrule(p,tangent,r,pipe){
  cylinder(p.clone().addScaledVector(tangent,-.018),p.clone().addScaledVector(tangent,.018),r,'#c9a56e',pipe);
 }
 function valve(p,axis,pipe){
  ferrule(p,axis,.016,pipe);
  const spindle=p.clone();spindle.z-=.032;cylinder(p,spindle,.009,'#c9a56e',pipe);
  component(new T.BoxGeometry(.034,.009,.012),data.colors[pipe.layer][1],spindle,pipe);
 }
 // Плавный отвод строится по локальному углу, сохраняя обе концевые точки участка.
 function rounded(points,radius){
  const path=new T.CurvePath();let tail=points[0];
  const straight=end=>{if(tail.distanceTo(end)>.00001)path.add(new T.LineCurve3(tail,end));tail=end};
  for(let i=1;i<points.length-1;i++){
   const a=points[i-1],b=points[i],c=points[i+1],d=Math.min(radius,a.distanceTo(b)*.42,b.distanceTo(c)*.42);
   const p=b.clone().addScaledVector(a.clone().sub(b).normalize(),d);
   const q=b.clone().addScaledVector(c.clone().sub(b).normalize(),d);straight(p);
   if(p.distanceTo(q)>.00001){path.add(new T.QuadraticBezierCurve3(p,b,q));tail=q}
  }
  straight(points.at(-1));return path;
 }
 for(const pipe of data.pipes){
  const points=pipe.coords.map(v).filter((p,i,arr)=>i===0||p.distanceToSquared(arr[i-1])>1e-10);if(points.length<2)continue;
  const path=rounded(points,pipe.layer==='floor'?.012:.055),color=data.colors[pipe.layer][1];
  const steps=Math.min(480,Math.max(path.curves.length*4,Math.ceil(path.getLength()/.065)));
  const radius=pipe.diameter/2;
  const geometry=new T.TubeGeometry(path,steps,radius,10,false);
  component(geometry,pipe.kind==='header'?'#c4a069':color,new T.Vector3(),pipe,'pipe');
  if(data.guided&&pipe.kind!=='header'){
   for(const t of [.22,.73]){
    const dir=path.getTangentAt(t);if(pipe.layer==='return')dir.negate();
    const arrow=component(new T.ConeGeometry(radius*2.8,radius*8,12),color,path.getPointAt(t),pipe);
    arrow.quaternion.setFromUnitVectors(up,dir);
   }
  }
  // Невидимая для рендера ось облегчает попадание по тонкой трубе мышью.
  const axis=new T.Line(new T.BufferGeometry().setFromPoints(path.getPoints(6)),new T.LineBasicMaterial());
  axis.userData={pipe,id:pipe.id,kind:'hit'};pickable.push(axis);
  if(!['floor','sewer'].includes(pipe.layer)&&pipe.kind!=='header'){
   const sleeve=component(new T.TubeGeometry(path,steps,radius+.009,10,false),'#8294a3',new T.Vector3(),pipe,'sleeve');
   sleeve.material.transparent=true;sleeve.material.depthWrite=false;
  }
  const a=points[0],b=points.at(-1),first=points[1].clone().sub(a).normalize(),last=b.clone().sub(points.at(-2)).normalize();
  ferrule(a,first,radius+.006,pipe);ferrule(b,last,radius+.006,pipe);
 }
 drawWaterEquipment(data,component,v);
 for(const r of data.radiators||[]){
  const m=new T.Mesh(new T.BoxGeometry(r.vertical?.085:.52,.46,r.vertical?.52:.085),mat('#d4e2e9',.62));
  m.position.set(r.x,.405,r.y);floor.add(m);
 }
 for(const pipe of data.pipes.filter(p=>p.kind==='header')){
  const tag=document.createElement('span');tag.className='tag';tag.textContent=pipe.layer==='cold'?'ХВС':'ГВС';tag.style.color=data.colors[pipe.layer][1];document.getElementById('labels').append(tag);
  const anchor=v(pipe.coords.at(-1));anchor.x+=.038;anchor.y-=.07;
  tags.push({tag,n:{id:data.header,layers:[pipe.layer]},anchor,close:true});
 }
 const names=new Map([[data.boiler,'Котёл'],[data.header,'Коллекторы ХВС и ГВС'],[data.floorHeader,'Коллектор пола'],[data.feed,'Ввод ХВС']]);
 for(const n of data.nodes){
  const tag=document.createElement('span');tag.className='tag';tag.textContent=names.get(n.id)||n.label;
  document.getElementById('labels').append(tag);tags.push({tag,n,anchor:v(n.coords)});
 }
 const center=new T.Vector3(3.675,.25,(data.north+12.1)/2+.28);
 let dist=Math.max(14,(12.1-data.north)*1.84);
 if(data.guided){
  const bounds=new T.Box3().setFromPoints(data.pipes.flatMap(p=>p.coords.map(v)));
  bounds.getCenter(center);dist=Math.max(1.1,bounds.getSize(new T.Vector3()).length()*1.85);
 }
 const home={rx:-.90,ry:.28,dist};
 const ray=new T.Raycaster();ray.params.Line.threshold=.042;
 const enabled=o=>{
  const {pipe,id,sample}=o.userData;
  if(sample)return sample===select.value;
  const close=select.value;
  if(close){
   if(!pipe||close.startsWith('cut-'))return false;
   if(close==='cold'||close==='hot'){if(!(pipe.layer===close&&(pipe.kind==='header'||o.userData.detail)))return false}
   else if(close==='floor'){if(!pipe.tags.includes(data.floorHeader)&&pipe.id!==data.floorHeader)return false}
   else if(pipe.id!==data.feed)return false;
  }
  return pipe?state.layers.includes(pipe.layer)&&(o.userData.kind!=='sleeve'||state.insulation):state.house&&data.nodes.some(n=>n.id===id&&n.layers.some(l=>state.layers.includes(l)));
 };
 function hit(e){
  const rect=host.getBoundingClientRect();
  ray.setFromCamera(new T.Vector2((e.clientX-rect.left)/rect.width*2-1,1-(e.clientY-rect.top)/rect.height*2),cam);
  const hits=ray.intersectObjects(pickable.filter(enabled),false),found=hits.find(h=>h.object.userData.kind!=='hit'&&h.object.userData.kind!=='sleeve'&&h.distance<=hits[0].distance+.055)||hits[0];
  const u=found?.object.userData;
  const pipe=u?.pipe;
  const product=pipe?.layer==='floor'?'loop':pipe?.diameter===.0162?'small':pipe?.diameter===.02?'main':null;
  display(u?.detail||(product?[pipe.id,product]:null));
  parent.postMessage({water:'pick',id:u?.id||'',layer:pipe?.layer||''},'*');
 }
 const panel=document.getElementById('water-detail'),select=document.getElementById('water-close');
 function display(detail){
  panel.hidden=!detail;if(!detail)return;
  const [name,key,reference]=detail,g=waterGoods[key],product=waterGoods[reference]||g;
  panel.querySelector('b').textContent=name;
  panel.querySelector('p').textContent=nice(g?(name===g[0]?'':g[0]+' · ')+g[1]:key);
  const link=panel.querySelector('a');link.hidden=!product?.[2];if(product?.[2])link.href=product[2];else link.removeAttribute('href');
 }
 function nice(text){return text.replace(/(^|\s)(на|в|и|к|с|от|до|по|за|под|для) /giu,'$1$2 ').replace(/ (\S+)$/,' $1')}
 const nav=NAV3D({host,cam,target:center,home,dMin:.23,dMax:40,views:{top:{rx:-1.56,ry:0,dist,t:center},side:{rx:-.14,ry:1.48,dist,t:center}},rxMin:-1.565,rxMax:1.2,onClick:hit,onReset:()=>{select.value='';for(const m of network.children)m.visible=enabled(m);floor.visible=state.house;display(null);dirty=true},pickables:()=>pickable.filter(enabled)});
 const views=[];
 function closeView(id,title,coords,dist,detail,layer){
  views.push({id,title,coords,dist,detail,layer});
 }
 const feedPipe=data.pipes.find(p=>p.service);
 if(feedPipe){
  const [x,y,z]=feedPipe.service;
  closeView('entry','Ввод и счётчик',[x+.38,y,z],1.32,['Вводной узел','По ходу потока: кран → косой фильтр → счётчик → обратный клапан → промывной фильтр → ХВС. Нажмите на прибор для подробностей.'],'cold');
  for(const [id,offset,title,key] of inletParts)closeView(id,title,[x+offset,y,z],.45,[title,key],'cold');
 }
 for(const p of data.pipes.filter(p=>p.kind==='header')){
  const rail=p.layer==='cold'?'ХВС':'ГВС',a=p.coords[0],b=p.coords.at(-1);
  closeView(p.layer,rail+' · РТП',[(a[0]+b[0])/2,a[1],a[2]],.82,[rail+' · '+p.ports.length+' отводов',p.ports.map((v,i)=>(i+1)+'. '+v.label).join(' · '),'rail'],p.layer);
 }
 if(data.nodes.some(n=>n.id===data.floorHeader)){
  const [x,y,z]=data.equipment.floor;
  closeView('floor','Коллектор пола · TIM',[x+.025,y,z-.105],.80,['Два контура тёплого пола','floorRail'],'floor');
 }
 // Ступенчатые объёмные срезы. Наружный диаметр и стенка заданы по артикулу;
 // для наглядности доли отдельных слоёв внутри стенки показаны условно.
 for(const [i,[key,od,wall,colors]] of [
  ['small',.0162,.0026,['#e6e5d7','#a8b3be','#eee6d6']],
  ['main',.020,.0029,['#e6e5d7','#a8b3be','#eee6d6']],
  ['loop',.016,.002,['#f3e1c1','#de834f']]
 ].entries()){
  const source=data.pipes.find(p=>key==='loop'?p.layer==='floor':Math.abs(p.diameter-od)<.00001);
  if(!source)continue;
  const id='cut-'+key,center=[11+i*.5,9,1],inner=od/2-wall;
  let r=inner;
  for(const [index,col] of colors.entries()){
   const outer=index===colors.length-1?od/2:inner+wall*(index===0?.68:.83);
   const shape=new T.Shape();shape.absarc(0,0,outer,0,Math.PI*2,false);
   const bore=new T.Path();bore.absarc(0,0,r,0,Math.PI*2,true);shape.holes.push(bore);
   const geo=new T.ExtrudeGeometry(shape,{depth:.082-index*.021,bevelEnabled:false,curveSegments:32});
   geo.rotateY(Math.PI/2);
   const mesh=component(geo,col,v(center),source);mesh.userData.sample=id;mesh.visible=false;
   mesh.userData.detail=[waterGoods[key][0],key];r=outer;
  }
  const note=key==='loop'?'Внутри PE-Xa, снаружи кислородный барьер EVOH.':'Изнутри наружу: PE-Xa, алюминий, PE-RT. Клеевые прослойки в этом масштабе опущены.';
  closeView(id,'Срез · '+waterGoods[key][0],[center[0]+.04,center[1],center[2]],.235,[waterGoods[key][0],note+' Наружный размер и общая стенка по карточке. Толщина каждого слоя условная.',key],source.layer);
 }
 function syncViews(){
  const old=select.value;
  select.replaceChildren(new Option('Вся схема',''),...views.filter(b=>state.layers.includes(b.layer)||(b.id==='floor'&&state.layers.includes('supply'))).map(b=>new Option(b.title,b.id)));
  if([...select.options].some(o=>o.value===old))select.value=old;
  else if(old){nav.go(nav.home);display(null)}
 }
 select.onchange=()=>{
  const view=views.find(o=>o.id===select.value);
  nav.clearPivot();
  for(const m of network.children)m.visible=enabled(m);
  floor.visible=state.house&&!view;dirty=true;
  if(!view){nav.go(nav.home);display(null);return}
  nav.go({rx:view.id.startsWith('cut-')?-.19:-.09,ry:view.id.startsWith('cut-')?2.31:Math.PI+.08,dist:view.dist,t:v(view.coords)});nav.cur.t.copy(nav.goal.t);Object.assign(nav.cur,{rx:nav.goal.rx,ry:nav.goal.ry,dist:nav.goal.dist});display(view.detail);
 };
 function resize(){
  const w=host.clientWidth,h=host.clientHeight;if(!w||!h)return;
  renderer.setSize(w,h,false);cam.aspect=w/h;cam.zoom=Math.min(1,cam.aspect*1.12);cam.updateProjectionMatrix();dirty=true;
 }
 const ro=new ResizeObserver(resize);ro.observe(host);resize();
 function apply(next){
  state=next;dirty=true;syncViews();floor.visible=state.house&&!select.value;
  for(const m of network.children){
   const {pipe,kind}=m.userData;
   let selected=!state.focus||pipe.tags.includes(state.focus);
   if(state.focus&&state.focusLayer&&pipe.layer!==state.focusLayer){
    selected=selected&&state.focusLayer==='hot'&&pipe.layer==='cold'&&[data.feed,data.header,data.boiler].includes(pipe.id);
   }
   if(state.focusLayer==='cold'&&pipe.id===data.boiler&&state.focus!==data.boiler&&state.focus!==data.header)selected=false;
   m.visible=enabled(m);const alpha=kind==='sleeve'?(selected?.26:.035):(selected?1:.075);
   const opacity=m.userData.glass?alpha*.42:alpha; m.material.opacity=opacity;m.material.transparent=opacity<1;m.material.depthWrite=opacity===1;
  }
  for(const {tag,n} of tags)tag.classList.toggle('active',n.id===state.focus);
 }
 const headerNode=data.nodes.find(n=>n.id===data.header),headerAnchor=headerNode&&v(headerNode.coords);
 function layoutLabels(){
  const accepted=[],w=host.clientWidth,h=host.clientHeight;
  const nearHeader=headerAnchor&&nav.cur.dist<3&&nav.cur.t.distanceTo(headerAnchor)<1;
  for(const {tag,n,anchor,close} of [...tags].sort((a,b)=>Number(b.n.id===state.focus)-Number(a.n.id===state.focus))){
   if(select.value||(close&&!nearHeader)||(!close&&nearHeader&&n.id===data.header)||!state.labels||!n.layers.some(l=>state.layers.includes(l))||(state.focus&&n.id!==state.focus)){tag.hidden=true;continue}
   const p=anchor.clone();p.y+=.11;p.project(cam);const x=(p.x+1)*w/2,y=(1-p.y)*h/2;
   const width=Math.min(230,tag.textContent.length*6.35+10),left=x-width/2;
   tag.hidden=p.z< -1||p.z>1||left<0||left+width>w||y<58||y>h||accepted.some(r=>Math.abs(r.y-y)<19&&left<r.right&&left+width>r.left);
   if(!tag.hidden){tag.style.left=x+'px';tag.style.top=y+'px';accepted.push({left,right:left+width,y})}
  }
 }
 apply(state);const lastView=new T.Matrix4();let frame;
 function draw(){
  frame=requestAnimationFrame(draw);nav.update();cam.updateMatrixWorld();
  if(!dirty&&lastView.equals(cam.matrixWorld))return;
  lastView.copy(cam.matrixWorld);dirty=false;renderer.render(scene,cam);layoutLabels();
 }
 draw();
 window.addEventListener('pagehide',()=>{cancelAnimationFrame(frame);ro.disconnect();renderer.dispose();renderer.forceContextLoss()},{once:true});
 return apply;
}
