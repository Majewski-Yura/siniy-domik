// Геометрия актуального плана для света, камеры, слоёв и выбора ветвей из первой версии.
function renderCurrentHeating(data,{T,M,reg,boxM,glass,items,root,label,proxies}){
 const colors={supply:0xd9480f,return:0x8048c8,floor:0xeaa641,cold:0x3687ca,hot:0xd76268,sewer:0x979fa5};
 const group={supply:'heat',return:'heat',floor:'heat',cold:'cold',hot:'hot',sewer:'sew'};
 const xyz=([x,y,z])=>new T.Vector3(x,z,y),parts=new Map();
 const radiators=new Map(data.radiators.map(r=>[r.id,r]));
 const branch=id=>{const r=radiators.get(id);return r?(['Спальня','Кухня-гостиная'].includes(r.room)?'west':'east'):id===data.boiler?'boiler':'floor'};
 function piece(mesh,layer,id,title,description,system){
  reg(mesh,layer);mesh.userData={wid:(system?'H_':'W_')+id,projectId:id,branch:system,kind:'wpart',t:title,l:description};
  items.push(mesh);if(!parts.has(id))parts.set(id,mesh);return mesh;
 }
 function block(pos,w,h,d,color,layer,id,name,note,system){
  const m=new T.Mesh(new T.BoxGeometry(w,h,d),M(color));m.position.copy(xyz(pos));
  return piece(m,layer,id,name,note,system);
 }
 function shaft(a,b,r,color,id,title,note,system,n=18){
  const start=xyz(a),end=xyz(b),dir=end.clone().sub(start);
  if(dir.length()<.0001)return;
  const m=new T.Mesh(new T.CylinderGeometry(r,r,dir.length(),n),M(color));
  m.position.copy(start).lerp(end,.5);m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),dir.normalize());
  return piece(m,'heat',id,title,note,system);
 }
 // Монтажные размеры основания, положения труб и радиаторов эскизные.
 const y0=data.north,y1=12.1,width=7.35;
 boxM(-.3,width+.3,y0-.3,y1+.3,-.74,-.72,glass(0x8b6b4a,.35),'ground');
 for(const [x,w,y,d] of [[0,width,y0,.25],[0,width,y1-.25,.25],[0,.25,y0,y1-y0],[width-.25,.25,y0,y1-y0],[4.45,.25,3.5,8.35]])
  boxM(x,x+w,y,y+d,-.72,-.22,glass(0x9aa0a6,.35),'ground');
 for(const r of data.rooms)boxM(r.x,r.x+r.w,r.y,r.y+r.h,-.22,0,glass(0xc99b6b,.18),'house');
 const surfaces=new Map();
 for(const f of data.faces){
  if(f.id===data.boiler)continue;
  const key=f.wall?'wall':f.id+f.color;
  if(!surfaces.has(key))surfaces.set(key,{f,points:[]});
  const points=surfaces.get(key).points;
  for(let i=1;i<f.v.length-1;i++)for(const [x,y,z] of [f.v[0],f.v[i],f.v[i+1]])points.push(x,f.wall?Math.min(z,.22):z,y);
 }
 for(const {f,points} of surfaces.values()){
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(points,3));geo.computeVertexNormals();
  const m=new T.Mesh(geo,glass(f.wall?0xbfc4c8:f.color,f.wall?.14:.40));m.material.side=T.DoubleSide;reg(m,'house');
 }
 for(const pipe of data.pipes){
  const path=new T.CurvePath(),points=pipe.coords.map(xyz).filter((p,i,a)=>!i||p.distanceToSquared(a[i-1])>1e-10);
  if(points.length<2)continue;
  let tail=points[0];
  function straight(to){if(tail.distanceTo(to)>.000001)path.add(new T.LineCurve3(tail,to));tail=to}
  for(let i=1;i<points.length-1;i++){
   const a=points[i-1],b=points[i],c=points[i+1],d=Math.min(.075,b.distanceTo(a)*.35,b.distanceTo(c)*.35);
   const p=b.clone().addScaledVector(a.clone().sub(b).normalize(),d),q=b.clone().addScaledVector(c.clone().sub(b).normalize(),d);
   straight(p);if(p.distanceTo(q)>.000001)path.add(new T.QuadraticBezierCurve3(p,b,q));tail=q;
  }
  straight(points.at(-1));if(!path.curves.length)continue;
  const system=group[pipe.layer]==='heat'?branch(pipe.id):'',color=colors[pipe.layer],r=pipe.diameter/2;
  const steps=Math.max(path.curves.length*3,Math.ceil(path.getLength()/.07));
  const tube=new T.Mesh(new T.TubeGeometry(path,steps,r,10,false),M(color));
  const name=data.colors[pipe.layer][0]+' · '+pipe.id;
  const material=pipe.layer==='floor'?'РТП PE-Xa EVOH 16 × 2 мм':pipe.diameter===.02?'ROMMER STABIL 20 × 2,9 мм':pipe.diameter===.0162?'ROMMER STABIL 16,2 × 2,6 мм':'Наружный диаметр по эскизу '+Math.round(pipe.diameter*1000)+' мм';
  piece(tube,group[pipe.layer],pipe.id,name,material+'. Привязки сверяются на месте.',system);
  const proxy=new T.Mesh(new T.TubeGeometry(path,steps,.032,6,false),new T.MeshBasicMaterial({visible:false}));
  proxy.userData.ref=tube;root.add(proxy);proxies.push(proxy);
  if(['return','supply'].includes(pipe.layer)){
   const shell=new T.Mesh(new T.TubeGeometry(path,steps,r+.009,8,false),glass(color,.18));
   reg(shell,'heat');shell.lay=new Set(['ins']);shell.userData={projectId:pipe.id,branch:system};
  }
 }
 // На общем участке нескольких путей крепления и узлы ответвления строятся один раз.
 for(const layer of ['supply','return']){
  const runs=data.pipes.filter(p=>p.layer===layer&&radiators.has(p.id));
  const segments=[],ends=new Map(),clipGroups=new Map();
  const key=p=>p.map(v=>Math.round(v*1000)).join('/');
  for(const p of runs){
   for(let i=1;i<p.coords.length;i++){
    const a=p.coords[i-1],b=p.coords[i],axes=[0,1,2].filter(k=>Math.abs(a[k]-b[k])>.0001);
    if(axes.length!==1)continue;
    const k=axes[0];segments.push({a,b,k});
    ends.set(key(a),{at:a,id:p.id});ends.set(key(b),{at:b,id:p.id});
    if(k===2||Math.abs(b[k]-a[k])<.4)continue;
    const sys=branch(p.id);
    if(!clipGroups.has(sys))clipGroups.set(sys,new Map());
    const clips=clipGroups.get(sys),min=Math.min(a[k],b[k]),max=Math.max(a[k],b[k]);
    for(let j=Math.ceil((min+.08)/.5);j*.5<max-.08;j++){
     const pos=[...a];pos[k]=j*.5;
     clips.set(key(pos),{pos,k});
    }
   }
  }
  for(const {at:p,id} of ends.values()){
   const directions=new Set();
   for(const {a,b,k} of segments){
    if(!a.every((v,j)=>j===k||Math.abs(v-p[j])<.0001))continue;
    const lo=Math.min(a[k],b[k]),hi=Math.max(a[k],b[k]);
    if(p[k]<lo-.0001||p[k]>hi+.0001)continue;
    if(lo<p[k]-.0001)directions.add(k+'-');
    if(hi>p[k]+.0001)directions.add(k+'+');
   }
   if(directions.size<3)continue;
   block(p,.031,.031,.031,0xc39e63,'heat',id,'Ответвление отопления','Место соединения общей трубы и подводки. Фитинг и диаметр уточняются по расчёту ветви.',branch(id));
  }
  for(const [sys,clips] of clipGroups){
   const holder=new T.InstancedMesh(new T.BoxGeometry(1,1,1),M(0x73797c),clips.size);
   let i=0;
   for(const {pos,k} of clips.values()){
    const t=new T.Matrix4().makeScale(k===0?.012:.028,.027,k===0?.028:.012);
    t.setPosition(xyz(pos));holder.setMatrixAt(i++,t);
   }
   piece(holder,'heat',sys,'Крепление трубы','Расположение клипс условное. Шаг уточнить по паспорту трубы и условиям крепления.',sys);
  }
 }
 for(const r of data.radiators){
  const {x,y,id,vertical}=r,sys=branch(id),name='Р'+r.number+' · '+r.room,desc=r.needsSelection?'Радиатор для ванной предстоит подобрать. Размеры и привязки труб эскизные.': 'Купленный радиатор. Подача сверху, обратка снизу. Размер корпуса, расположение пробок и резьбы уточнить по прибору.';
  const pos=(a,b,z)=>[x+(vertical?b:a),y+(vertical?a:b),z];
  const panel=(a,b,z,length,depth,height,color,title=name)=>block(pos(a,b,z),vertical?depth:length,height,vertical?length:depth,color,'heat',id,title,desc,sys);
  const front=panel(0,-.04,.415,.52,.022,.49,0xf7f7f5);
  panel(0,.04,.415,.52,.022,.49,0xf7f7f5);
  panel(0,0,.655,.51,.066,.01,0xd5d8db);
  for(let a=-.235;a<.25;a+=.032)panel(a,0,.419,.005,.065,.455,0xd5d8db);
  for(const [z,off,title,color] of [[.62,.295,'Клапан подачи',0xd9480f],[.21,.35,'Запорный клапан обратки',0x8048c8]]){
   shaft(pos(-off,0,z),pos(-.25,0,z),.011,0xc39e63,id,title,desc,sys);
   shaft(pos(-off,0,z-.018),pos(-off,0,z+.01),.016,0xaf8e59,id,title,desc,sys,6);
   if(z>.5)shaft(pos(-off,0,z+.008),pos(-off,0,z+.071),.018,0xf7f7f5,id,'Термоголовка',desc,sys);
   else panel(-off,0,z+.018,.024,.024,.014,color,title);
  }
  shaft(pos(.25,0,.62),pos(.273,0,.62),.009,0xacb4b9,id,'Воздухоотводчик',desc,sys,6);
  label(name,[x,.78,y],front,true);
 }
 const [x,y,z]=data.boilerPoint,id=data.boiler;
 const boiler=block([x,y,z+.36],.44,.72,.34,0xf7f7f5,'heat',id,'Двухконтурный котёл','Настенный котёл на южной стене кухни. Назначение патрубков сверить по паспорту.','boiler');
 block([x,y-.172,z+.18],.22,.087,.012,0x465560,'heat',id,'Панель котла','Точная модель котла пока не выбрана.','boiler');
 shaft([x,y,z+.72],[x,y,z+.93],.05,0xf7f7f5,id,'Патрубок дымохода','Дальнейшую трассу определяет проект газоснабжения.','boiler');
 for(const off of [-.17,.17]){
  block([x+off,y,.76],.030,.030,.030,0xc79f63,'heat',id,'Тройник отопления','Радиаторы и узел пола подключены к общей паре под котлом. Высота условная.','boiler');
  shaft([x+off,y,z-.10],[x+off,y,z-.05],.02,0xc79f63,id,'Отсечной кран','Отсечение котла от системы отопления.','boiler',6);
  block([x+off,y-.019,z-.077],.05,.009,.014,off<0?0xd9480f:0x8048c8,'heat',id,'Рукоятка крана','Проверить свободный ход.','boiler');
 }
 block([x+.17,y,z-.22],.05,.079,.055,0x42474a,'heat',id,'Фильтр обратки','Место для обслуживания фильтра перед котлом.','boiler');
 label('Котёл двухконтурный',[x,z+1,y],boiler);
 const c=data.equipment.floor,mix=data.equipment.mixing;
 for(const [pos,size,color,title,note] of [
  [mix.valve,.054,0xc79f63,'Трёхходовой смесительный клапан','В эскизе смешивает горячую подачу с обраткой петель.'],
  [mix.pump,.061,0x52745d,'Насос тёплого пола','Обеспечивает расход через обе петли. Подбор по расчёту.'],
  [mix.sensor,.030,0xe2aa62,'Ограничитель перегрева','Контролирует смешанную подачу перед коллектором. Исполнение и уставку уточнить.']
 ])block(pos,size,size,size,color,'heat',data.floorHeader,title,note,'floor');
 for(let i=0;i<2;i++){
  const [fx,fy,fz]=[c[0],c[1]-i*.04,c[2]-i*.22];
  const rail=shaft([fx-.06,fy,fz],[fx+.108,fy,fz],.019,0xafb8bf,data.floorHeader,'Коллектор пола TIM','Две петли: ванная и прихожая 1.','floor');
  for(const dx of [0,.05])shaft([fx+dx,fy,fz],[fx+dx,fy,fz+(i?.035:.07)],.012,i?0x718796:0xc99171,data.floorHeader,i?'Регулирующий клапан':'Расходомер','По одному на каждую петлю.','floor');
  if(!i)label('Коллектор пола',[fx,fz+.16,fy],rail,true);
 }
}
