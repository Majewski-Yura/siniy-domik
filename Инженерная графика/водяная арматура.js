// Детали в метрах. pos и оси указаны в системе плана (восток, юг, высота).
function drawWaterEquipment(data,component,v){
 const T=THREE,brass='#ba965b',steel='#aebac4',dark='#3e4c57';
 function at(p,x=0,y=0,z=0){return [p[0]+x,p[1]+y,p[2]+z]}
 function part(geo,c,p,owner,info){
  const m=component(geo,c,v(p),owner);m.userData.detail=info;return m;
 }
 function rod(p,q,r,c,owner,info,n=24){
  const dir=v(q).sub(v(p)),m=part(new T.CylinderGeometry(r,r,dir.length(),n),c,p,owner,info);
  m.position.lerp(v(q),.5);m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),dir.normalize());return m;
 }
 function box(p,w,h,d,c,owner,info){return part(new T.BoxGeometry(w,h,d),c,p,owner,info)}
 function seal(p,c,owner,info){
  rod(at(p,-.007),at(p,.007),.022,c,owner,info,6);
 }
 function face(p,r,owner,info,meter){
  const cv=document.createElement('canvas');cv.width=256;cv.height=256;const g=cv.getContext('2d');
  g.fillStyle='#f0f3eb';g.fillRect(0,0,256,256);g.strokeStyle='#253038';g.lineWidth=5;
  for(let i=0;i<=20;i++){
   const a=Math.PI*(.72+i*.079);g.beginPath();g.moveTo(128+Math.cos(a)*96,128+Math.sin(a)*96);g.lineTo(128+Math.cos(a)*108,128+Math.sin(a)*108);g.stroke();
  }
  g.fillStyle='#243139';g.textAlign='center';g.font='bold 35px sans-serif';g.fillText(meter?'м³':'бар',128,176);
  if(meter){g.fillRect(42,78,172,49);g.fillStyle='#e6f7f5';g.font='32px monospace';g.fillText('00000',128,114)}
  else{g.strokeStyle='#bf493e';g.lineWidth=7;g.beginPath();g.moveTo(127,130);g.lineTo(77,89);g.stroke()}
  const dial=part(new T.CircleGeometry(r,48),'#ffffff',p,owner,info);
  dial.rotation.y=Math.PI;dial.material.map=new T.CanvasTexture(cv);dial.material.map.encoding=T.sRGBEncoding;dial.material.needsUpdate=true;
 }
 for(const rail of data.pipes.filter(p=>p.kind==='header')){
  const warm=rail.layer==='hot',color=warm?'#f37880':'#50cce9',[start,end]=rail.coords;
  const overview=[warm?'Горячая вода · 4 отвода':'Холодная вода · 8 отводов','rail'];
  rod(start,end,.019,steel,rail,overview);
  seal(start,steel,rail,overview);seal(end,steel,rail,overview);
  for(const [i,port] of rail.ports.entries()){
   const p=[port.x,start[1],start[2]],info=[(warm?'ГВС ':'ХВС ')+(i+1)+' · '+port.label,'rail'];
   const owner=port.id?{...rail,id:port.id,tags:[...rail.tags.filter(t=>t===data.header),port.id]}:rail;
   if(i===4)seal(at(p,-.0225),brass,rail,['Стык секций ХВС','rail']);
   rod(at(p,0,0,-.045),p,.014,steel,owner,info);
   rod(at(p,0,0,-.046),at(p,0,0,-.031),.018,port.id?brass:steel,owner,info,6);
   rod(p,at(p,0,-.026,.015),.008,brass,owner,info);
   rod(at(p,0,-.026,.015),at(p,0,-.043,.022),.017,color,owner,info,12);
   if(!port.id)rod(at(p,0,0,-.054),at(p,0,0,-.044),.015,brass,rail,info,6);
  }
 }
 const bathPipe=data.pipes.find(p=>p.id==='Ванна'&&['cold','hot'].includes(p.layer));
 if(bathPipe)for(const part of bathShowerParts()){
  rod(part.a,part.b,part.r,part.finish==='metal'?steel:dark,bathPipe,['Смеситель ванны и ручная лейка','Восточный торец чаши. Смеситель на 81 см от чистого пола, держатель на 168 см. Высоты эскизные.']);
 }
 const feed=data.pipes.find(p=>p.service);
 if(feed){
  for(const [kind,x,title,key] of inletParts){
   const p=at(feed.service,x),info=[title,key];
   rod(at(p,-.03),at(p,.03),.021,brass,feed,info);
   for(const x of [-.036,.036])seal(at(p,x),steel,feed,info);
   if(kind==='stop'){
    rod(p,at(p,0,0,.034),.008,brass,feed,info);box(at(p,-.019,0,.038),.079,.009,.015,'#44a9cd',feed,info);
   }else if(kind==='coarse'){
    const cap=at(p,-.032,0,-.05);rod(p,cap,.017,brass,feed,info);rod(cap,at(cap,-.006,0,-.008),.021,steel,feed,info,6);
   }else if(kind==='meter'){
    rod(at(p,-.055),at(p,.055),.026,brass,feed,info);
    for(const x of [-.065,.065])seal(at(p,x),steel,feed,info);
    rod(p,at(p,0,-.034,.032),.037,'#3382b2',feed,info);
    const front=at(p,0,-.045,.032);rod(at(front,0,.018),front,.041,'#244b60',feed,info);face(at(front,0,-.001),.036,feed,info,true);
   }else if(kind==='fine'){
    rod(at(p,0,0,-.103),p,.029,steel,feed,info);
    rod(at(p,0,0,-.138),at(p,0,0,-.104),.009,brass,feed,info);
    box(at(p,0,0,-.117),.042,.007,.009,'#478aa3',feed,info);
    rod(p,at(p,0,0,.038),.008,brass,feed,info);
    const front=at(p,0,-.022,.061);rod(at(front,0,.025),front,.029,dark,feed,info);face(at(front,0,-.001),.024,feed,info,false);
   }else{
    rod(at(p,-.024),at(p,.024),.024,brass,feed,info,6);
   }
  }
  const marker=part(new T.ConeGeometry(.012,.029,12),'#5edcf4',at(feed.service,.282,0,.018),feed,['Направление потока','От ввода через водомер и фильтры к холодной гребёнке.']);marker.rotation.z=Math.PI/2;
 }
 const node=data.nodes.find(n=>n.id===data.floorHeader);
 if(!node)return;
 const base=data.equipment.floor,mix=data.equipment.mixing;
 const owner={id:node.id,tags:[node.id,...data.equipment.loops],layer:data.state.layers.includes('floor')?'floor':'supply'};
 for(const [pos,size,color,title,note] of [
  [mix.valve,.054,brass,'Смесительный клапан','Принимает подачу котла и часть обратной воды петель.'],
  [mix.pump,.061,'#52745d','Насос пола','Обеспечивает циркуляцию смешанной воды. Модель определить по расчёту.'],
  [mix.sensor,.030,'#e2aa62','Ограничитель перегрева','У смешанной подачи перед гребёнкой. Исполнение уточнить по проекту узла.']
 ])box(pos,size,size,size,color,owner,[title,note]);
 for(const ret of [false,true]){
  const layer=data.state.layers.includes('floor')?'floor':ret?'return':'supply';
  const rail={id:node.id,tags:[node.id,...data.equipment.loops],layer},info=[ret?'TIM · обратная гребёнка':'TIM · подающая гребёнка','floorRail'];
  const p=at(base,0,ret?-.04:0,ret?-.22:0);
  rod(at(p,-.06),at(p,.108),.019,steel,rail,info);seal(at(p,-.06),brass,rail,info);
  for(const [i,id] of data.equipment.loops.entries()){
   const pos=at(p,i*.05),o={id,tags:[id,node.id],layer},label=[(ret?'Обратка · ':'Подача · ')+(i?'Прихожая 1':'Ванная'),'floorRail'];
   rod(at(pos,0,0,-.046),pos,.012,steel,o,label);rod(at(pos,0,0,-.048),at(pos,0,0,-.032),.017,brass,o,label,6);
   if(ret){rod(pos,at(pos,0,0,.036),.016,'#5c769b',o,label,12)}
   else{
    rod(pos,at(pos,0,0,.026),.015,'#cf6556',o,label);
    const gauge=rod(at(pos,0,0,.025),at(pos,0,0,.073),.010,'#abc6cc',o,label);gauge.userData.glass=true;
    rod(at(pos,0,0,.027),at(pos,0,0,.061),.003,'#e35739',o,label);
    for(let j=0;j<4;j++)box(at(pos,0,-.009,.035+.009*j),.008,.0012,.002,dark,o,label);
   }
  }
  const tip=at(p,.108),vent=['Воздухоотводчик','floorRail'],drain=['Кран заполнения и слива','floorRail'];
  rod(tip,at(tip,0,0,.04),.015,brass,rail,vent);rod(at(tip,0,0,.04),at(tip,0,0,.05),.009,dark,rail,vent,8);
  rod(tip,at(tip,.014,0,-.036),.011,brass,rail,drain);seal(at(tip,.013,0,-.034),steel,rail,drain);
  box(at(p,.024,.023),.018,.068,.009,steel,rail,info);
 }
}
