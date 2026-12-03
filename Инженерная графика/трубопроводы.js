// Координаты в метрах: восток, юг, отметка от чистого пола.
const pipeLayers={cold:['Холодная','#51d9fa'],hot:['Горячая','#ff819c'],supply:['Подача','#ff8968'],return:['Обратка','#b29bff'],floor:['Тёплый пол','#ffbd51'],sewer:['Стоки','#abd793']};
let pipeFilter=null,pipeSection='',pipeFocus='',pipeHouse=true,pipeInsulation=false;
const isPipeScene=()=>['water','heat','sewer'].includes(section)&&mode==='iso';
function pipeDefaults(){
 const key=section+(section==='water'?waterTab:'');
 if(pipeSection===key)return;
 pipeSection=key;pipeFocus='';waterFocusLayer='';
 const groups={heat:['supply','return','floor'],sewer:['sewer'],water:waterTab==='floor'?['floor']:waterTab==='inlet'?['cold','hot']:['cold','hot','floor']};
 pipeFilter=new Set(groups[section]||[]);
}
function recordPipeNode(nodes,id,label,layer,coords){
 if(!nodes.has(id))nodes.set(id,{id,label,coords,layers:new Set(),coordsByLayer:{}});
 const n=nodes.get(id);n.layers.add(layer);n.coordsByLayer[layer]=coords;
}
// Источником координат для чертежа и пространственной модели служит текущий план.
function potableNetwork(){
 const [entry,header,...remaining]=points.water,boiler=points.heat[0],fixtures=remaining.filter(p=>p.type==='Узел'&&p.name!==boiler.name);
 const feed=entry.name,hub=header.name,coldHeight=.66,hotHeight=.80;
 const pipes=[],nodes=new Map(),hx=header.x,hy=header.y;
 const useHot=new Set(['Ванна','Раковина','Кухонная мойка']);
 const consumers=fixtures.map(p=>p.name),hot=consumers.filter(name=>useHot.has(name));
 const add=(layer,id,tags,coords,diameter,kind='pipe')=>pipes.push({layer,id,tags:[...new Set([id,...tags])],coords,diameter,kind});
 const node=(id,label,layer,coords)=>recordPipeNode(nodes,id,label,layer,coords);
 const feedX=hx-.18,boilerId=boiler.name;
 const tap=gardenTapOptions[gardenTapPreview],tapId='Уличный кран';
 const branches=[...consumers,boilerId,...(tap?[tapId]:[])];
 const serviceZ=.39,serviceStart=feedX+.75,inletZ=.25,boilerZ=boilerBody.bottom,bedroom=ROOMS.find(r=>r.n===bed);
 const south=bedroom.y+bedroom.h-.065,east=bedroom.x+bedroom.w-.065,hotY=hy-.055;
 add('cold',feed,[hub,...branches],[[entry.x,entry.y+.34,-.48],[entry.x,entry.y,-.48],[entry.x,entry.y,inletZ],[entry.x,south,inletZ],[east,south,inletZ],[east,hy-.10,inletZ],[serviceStart,hy-.10,inletZ],[serviceStart,hy,inletZ],[serviceStart,hy,serviceZ],[feedX,hy,serviceZ],[feedX,hy,coldHeight]],.025);
 pipes.at(-1).service=[feedX,hy,serviceZ];
 node(feed,feed,'cold',[entry.x,entry.y,inletZ]);
 const portX=(i,warm=false)=>hx-.135+i*.045+(warm?.023:0);
 const rail=(layer,height,ids)=>{
  const warm=layer==='hot',y=warm?hotY:hy,capacity=warm?4:8;
  const ports=Array.from({length:capacity},(_,i)=>({x:portX(i,warm),id:ids[i]||'',label:ids[i]||(i===6&&!warm?'Под уличный кран':'Резерв')}));
  add(layer,hub,ids,[[feedX,y,height],[ports.at(-1).x+.022,y,height]],.033,'header');
  pipes.at(-1).ports=ports;
  node(hub,hub,layer,[hx,y,height]);
 };
 rail('cold',coldHeight,branches);
 rail('hot',hotHeight,hot);
 // Котёл получает ХВС отдельной ветвью и возвращает ГВС на вторую гребёнку.
 const bx=portX(consumers.length),coldBoiler=boiler.x-.045,hotBoiler=boiler.x+.045;
 function kitchenRun(fromX,height,level,laneX,laneY,toX,toY,outZ){
  const fromY=height===hotHeight?hotY:hy;
  return [[fromX,fromY,height],[fromX,fromY,level],[laneX,fromY,level],[laneX,laneY,level],[toX,laneY,level],[toX,toY,level],[toX,toY,outZ]];
 }
 add('cold',boilerId,[hub,...hot],kitchenRun(bx,coldHeight,-.145,hx-.095,7.24,coldBoiler,boiler.y,boilerZ),.02);
 add('hot',boilerId,[hub,...hot],kitchenRun(feedX,hotHeight,-.115,hx-.15,7.12,hotBoiler,boiler.y,boilerZ).reverse(),.02);
 node(boilerId,boilerId,'cold',[boiler.x,boiler.y,boilerZ]);node(boilerId,boilerId,'hot',[boiler.x,boiler.y,boilerZ]);
 const outletHeight={'Ванна':bathMixer.z,'Раковина':.53,'Стиральная машина':.57,'Унитаз':.37,'Кухонная мойка':.54};
 // Раковина и машина примыкают к западной сервисной полосе под столешницей.
 function bathRun(port,fromY,top,lane,toX,toY,outZ,destination){
  const room=ROOMS.find(r=>r.n===bath);
  const level=.13+lane*.058,west=room.x+.035+lane*.012;
  const entryY=room.y+.045,south=room.y+room.h-.055-lane*.025;
  const coords=[[port,fromY,top],[port,fromY,level],[port,entryY,level],[west,entryY,level]];
  if(destination==='Унитаз'){
   // В подполье вдоль стены прихожей, подъём в нише северной перегородки.
   const floorZ=-.09;
   return [[port,fromY,top],[port,fromY,floorZ],[toX,fromY,floorZ],[toX,toY,floorZ],[toX,toY,outZ]];
  }
  if(destination==='Ванна')coords.push([west,south,level],[toX,south,level]);
  else if(['Раковина','Стиральная машина'].includes(destination))coords.push([west,toY,level]);
  else{
   coords.push([west,south,level]);
   if(destination==='Южный фасад')coords.push([toX,south,level]);
   else{
    const east=room.x+room.w-.055-lane*.018;
    coords.push([east,south,level],[east,toY,level]);
   }
  }
  return [...coords,[toX,toY,level],[toX,toY,outZ]];
 }
 const bathLanes={'Ванна':[0,1],'Раковина':[2,3],'Стиральная машина':[4],'Унитаз':[5]};
 fixtures.forEach((f,i)=>{
  for(const layer of ['cold','hot']){
   const warm=layer==='hot';if(warm&&!useHot.has(f.name))continue;
   const px=portX(warm?hot.indexOf(f.name):i,warm),top=warm?hotHeight:coldHeight;
   const portOffset=useHot.has(f.name)?.025:0;
   const tub=f.name==='Ванна',x=tub?f.x:f.x+(warm?portOffset:-portOffset),y=tub?f.y+(warm?-1:1)*bathMixer.spacing/2:f.y,z=outletHeight[f.name];
   const coords=f.r===kitchen?kitchenRun(px,top,warm?-.085:-.055,warm?hx-.075:hx+.015,7.28+(warm?.045:0),x,y,z):
    bathRun(px,warm?hotY:hy,top,bathLanes[f.name][Number(warm)],x,y,z,f.name);
   add(layer,f.name,[hub],coords,.0162);node(f.name,f.name,layer,[f.x,y,z]);
  }
 });
 if(tap){
  const port=portX(branches.length-1);
  add('cold',tapId,[hub],bathRun(port,hy,coldHeight,6,tap.x,tap.y,.52,tap.name),.0162);
  node(tapId,tapId+' · '+tap.name,'cold',[tap.x,tap.y,.52]);
 }
 return {nodes,pipes};
}
// Обе проекции используют одну ось трубы от подачи до обратки.
function bathFloorLayout(){
 const zone=floorHeating,z=-.04,r=.10,pitch=2*r;
 const rowY=zone.y+r,left=zone.x+.20,returnX=zone.x-.02;
 const hx=heatHeader.x,hy=heatHeader.y,feedX=left-r;
 const at=(x,y)=>[x,y,z];
 // Круговая дуга между двумя перпендикулярными касательными, в плане или по высоте.
 function quarter(path,inDir,outDir,radius){
  const start=path.at(-1);
  for(let j=1;j<=12;j++){
   const a=j*Math.PI/24;
   path.push(start.map((v,i)=>v+radius*(Math.sin(a)*inDir[i]+(1-Math.cos(a))*outDir[i])));
  }
 }
 const east=[1,0,0],west=[-1,0,0],south=[0,1,0],north=[0,-1,0],up=[0,0,1],down=[0,0,-1];
 // Обходим вертикальную подводку второй петли у соседнего отвода коллектора.
 const feedY=hy+.10,travel=Math.hypot(feedX-hx,feedY-hy);
 const towardsWall=[(feedX-hx)/travel,(feedY-hy)/travel,0];
 const feed=[[hx,hy,.94],[hx,hy,.62]];
 quarter(feed,down,towardsWall,.09);
 feed.push([feedX-.09*towardsWall[0],feedY-.09*towardsWall[1],.53]);
 quarter(feed,towardsWall,down,.09);
 feed.push([feedX,feedY,z+.09]);
 quarter(feed,down,south,.09);
 feed.push(at(feedX,rowY-r));
 quarter(feed,south,east,r);
 const coil=[feed.at(-1)];
 // Первые четыре прохода идут перед умывальником и чашей унитаза.
 // Последняя пара длиннее: греет место, куда встают при выходе из ванны.
 for(let row=0;row<5;row++){
  const rightTurn=row%2===0;
  const tangentX=rightTurn?(row===4?zone.x+zone.w-.16:zone.shoulderX-.16):left;
  coil.push(at(tangentX,rowY+row*pitch));
  quarter(coil,rightTurn?east:west,south,r);
  quarter(coil,south,rightTurn?west:east,r);
 }
 coil.push(at(returnX+r,rowY+5*pitch));
 const back=[coil.at(-1)];
 quarter(back,west,north,r);
 back.push(at(returnX,9.98));
 // Плавное сближение с обратным отводом без наложения на подачу.
 for(let i=1;i<=24;i++){
  const t=i/24;
  back.push(at(returnX+(hx-returnX)*(1-Math.cos(Math.PI*t))/2,9.98-.48*t));
 }
 back.push(at(hx,hy-.04+.09));
 quarter(back,north,up,.09);
 back.push([hx,hy-.04,.72]);
 return {zone,coil,feed,back,coords:[...feed,...coil.slice(1),...back.slice(1)]};
}
function floorLoopLayout(point){
 if(point===bathroomLoop)return bathFloorLayout();
 const zone=hallFloor,runs=12,depth=-.04;
 const {x,y,w,h}=zone;
 const near=y+h-.025,far=y+.025;
 const first=x+.025,last=x+w-.025,radius=(last-first)/(2*(runs-1));
 const at=(x,y)=>[x,y,depth];
 const coil=[at(first,near)];
 for(let i=0;i<runs-1;i++){
  const legX=first+2*i*radius,sign=i%2?1:-1;
  const cy=(i%2?near:far)-sign*radius;
  coil.push(at(legX,cy));
  for(let j=1;j<=8;j++){
   const angle=Math.PI*j/8;
   coil.push(at(legX+radius*(1-Math.cos(angle)),cy+sign*radius*Math.sin(angle)));
  }
 }
 coil.push(at(last,near));
 const port=heatHeader.x+.05,backPort=port,headerY=heatHeader.y;
 const feedY=headerY-.075,backY=headerY-.09;
 const feed=[[port,headerY,.94],at(port,headerY),at(port,feedY),at(first,feedY),coil[0]];
 const back=[coil.at(-1),at(last,backY),at(backPort,backY),at(backPort,headerY-.04),[backPort,headerY-.04,.72]];
 return {zone,coil,feed,back,coords:[...feed,...coil.slice(1),...back.slice(1)]};
}
// У котла общие патрубки отопления. Ветвь пола отходит ниже сервисной арматуры.
function boilerHeatingConnection(layer){
 const boiler=points.heat[0];
 return [boiler.x+(layer==='supply'?-.17:.17),boiler.y,boilerBody.bottom];
}
function floorMixingLayout(){
 const {x,y}=heatHeader;
 return {valve:[x-.24,y,.94],pump:[x-.145,y,.94],sensor:[x-.093,y,.94],tee:[x-.24,y-.04,.72]};
}
function floorHeaderMains(){
 const mix=floorMixingLayout();
 const mains=['supply','return'].map((layer,i)=>{
  const port=boilerHeatingConnection(layer),[x,y]=port,sideX=x+(i?.065:-.065);
  const join=[x,y,.76],stripX=4.74+i*.045,stripY=7.22-i*.035,z=-.175-i*.035;
  const [mx,my,mz]=i?mix.tee:mix.valve;
  // Подъём перед водомерной линией, затем поворот к коллектору выше неё.
  const riseY=my-.15;
  return {layer,coords:[port,join,[sideX,y,join[2]],[sideX,y,z],[sideX,stripY,z],
   [stripX,stripY,z],[stripX,riseY,z],[mx-.065,riseY,z],[mx-.065,riseY,mz],[mx-.065,my,mz],[mx,my,mz],[heatHeader.x-.06,my,mz]]};
 });
 // Обратные трассы в модели перечисляются против потока. Подмес течёт от тройника к клапану.
 return [...mains,{layer:'return',coords:[mix.valve,[mix.tee[0],mix.valve[1],mix.tee[2]],mix.tee]}];
}
function hydraulicModel(){
 const {pipes,nodes}=potableNetwork(),boiler=points.heat[0],stack=points.sewer[0],out=points.sewer[1];
 const bb=boiler.name,hh=heatHeader.name,drain=stack.name,outlet=out.name;
 const add=(layer,id,tags,coords,diameter)=>pipes.push({layer,id,tags:[...new Set([id,...tags])],coords,diameter});
 const node=(id,label,layer,coords)=>recordPipeNode(nodes,id,label,layer,coords);
 const xy=(p,z)=>[p.x,p.y,z];
 const rads=points.heat.filter(p=>p.type==='Радиаторы'&&inStage(p));
 const radId=p=>p.r+' · радиатор '+(rads.filter(q=>q.r===p.r).indexOf(p)+1);
 for(const p of rads){
  const id=radId(p);
  let path;
  if(p.r===kitchen)path=[[.53,7.12],[.53,p.y]];
  else if(p.r===bed)path=[[.53,7.12],[4.32,7.12],[4.32,11.52],[bedroomWest.includes(p)?.51:p.x,11.52],...(bedroomWest.includes(p)?[[.51,p.y]]:[])];
  else if(p.r===bath)path=[[.53,7.12],[4.82,7.12],[4.82,9.13],[6.99,9.13],[6.99,p.y-.36]];
  else if(p.r===alice)path=[[.53,7.12],[4.82,7.12],[4.82,3.64],[.53,3.64],[.53,.59],[p.x,.59]];
  else if(p.r===lesha)path=[[.53,7.12],[4.82,7.12],[4.82,.59],[p.x,.59]];
  else path=[[.53,7.12],[4.82,7.12],[futureStage?6.83:4.82,7.12],[futureStage?6.83:4.82,p.y]];
  for(const layer of ['supply','return']){
   const off=layer==='return'?.055:0,z=layer==='return'?.1:.18,port=layer==='return'?.21:.62;
   const vertical=p.west||p.vertical,ax=p.x-(vertical?0:.295+off),ay=p.y-(vertical?.295+off:0);
   const portAtBoiler=boilerHeatingConnection(layer),outlet=portAtBoiler[0],end=path.at(-1);
   add(layer,id,[bb],[portAtBoiler,[outlet,boiler.y,.76],[outlet,boiler.y,z],[outlet,path[0][1]+off,z],...path.map(([x,y])=>[x+off,y+off,z]),[ax,end[1]+off,z],[ax,ay,z],[ax,ay,port]],.02);
   node(id,id,layer,xy(p,.45));node(bb,bb,layer,xy(boiler,1.15));
  }
 }
 for(const {layer,coords} of floorHeaderMains()){
  add(layer,hh,[bb,bathroomLoop.name,hallLoop.name],coords,.02);
 }
 node(hh,hh,'floor',xy(heatHeader,.94));
 for(const p of [bathroomLoop,hallLoop]){
  const {coords,coil}=floorLoopLayout(p);
  add('floor',p.name,[hh,bb],coords,.016);
  node(p.name,p.name,'floor',[p.x,p.y,coil[0][2]]);
 }
 const sewageFixtures=points.sewer.slice(2),trunkX=out.x;
 // Продольный профиль условный до нивелировки выпуска.
 const invert=y=>-.48-(stack.y-y)*.018;
 for(const f of sewageFixtures){
  if(f.name==='Ванна'){
   const trapX=f.x-.065,zJoin=-.30,zStart=zJoin+.022*(Math.abs(stack.x-trapX)+Math.abs(f.y-stack.y));
   add('sewer',f.name,[drain,outlet],[xy(f,.13),xy(f,.057),[trapX,f.y,.057],[trapX,f.y,.087],[trapX,f.y,zStart],[stack.x,f.y,zStart-.022*Math.abs(stack.x-trapX)],[stack.x,stack.y,zJoin]],.05);
   node(f.name,f.name,'sewer',xy(f,.13));continue;
  }
  if(f.name==='Унитаз'){
   const zJoin=-.42,zElbow=zJoin+.022*Math.abs(stack.y-f.y);
   const start=xy(f,.22),zStart=zElbow+.022*Math.abs(stack.x-f.x);
   add('sewer',f.name,[drain,outlet],[start,xy(f,zStart),[stack.x,f.y,zElbow],xy(stack,zJoin)],.11);
   node(f.name,f.name,'sewer',start);continue;
  }
  const start=xy(f,.39),joinY=f.y,joinX=trunkX;
  const bottom=invert(joinY)+Math.abs(joinX-f.x)*.022;
  const coords=[start,xy(f,bottom),[joinX,joinY,invert(joinY)]];
  add('sewer',f.name,[outlet],coords,.05);
  node(f.name,f.name,'sewer',start);
 }
 add('sewer',drain,[outlet,'Унитаз','Ванна'],[xy(stack,2.75),xy(stack,-.48),[trunkX,stack.y,-.48]],.11);
 const joins=[...new Set([stack.y,...sewageFixtures.filter(f=>!['Унитаз','Ванна'].includes(f.name)).map(f=>f.y),out.y])].sort((a,b)=>b-a);
 for(let i=1;i<joins.length;i++)add('sewer',outlet,[drain,...sewageFixtures.filter(f=>f.name==='Унитаз'||(f.name==='Ванна'?stack.y:f.y)>=joins[i-1]).map(f=>f.name)],[[trunkX,joins[i-1],invert(joins[i-1])],[trunkX,joins[i],invert(joins[i])]],.11);
 node(drain,drain,'sewer',xy(stack,.7));node(outlet,outlet,'sewer',xy(out,invert(out.y)));
 return {pipes,nodes};
}
function pipeControls(extra=''){
 pipeDefaults();const {nodes}=hydraulicModel();
 return '<div class="eng-controls" aria-label="Слои трубопроводов">'+Object.entries(pipeLayers).filter(([id])=>section!=='water'||waterTab==='both'||(waterTab==='floor'?id==='floor':['cold','hot'].includes(id))).map(([id,[label,color]])=>'<label><input data-pipe-layer="'+id+'" type="checkbox" '+(pipeFilter.has(id)?'checked':'')+'><i style="background:'+color+'"></i>'+esc(typ(label))+'</label>').join('')+'<label><input data-pipe-toggle="house" type="checkbox" '+(pipeHouse?'checked':'')+'>Дом</label><label><input data-pipe-toggle="insulation" type="checkbox" '+(pipeInsulation?'checked':'')+'>Изоляция</label><label>Выбрать узел <select data-pipe-focus><option value="">Все ветви</option>'+[...nodes.values()].filter(n=>[...n.layers].some(k=>pipeFilter.has(k))).map(n=>'<option value="'+esc(n.id)+'" '+(pipeFocus===n.id?'selected':'')+'>'+esc(typ(n.label))+'</option>').join('')+'</select></label>'+extra+'</div>';
}
function paintHydraulics(project){
 const {pipes,nodes}=hydraulicModel(),show=p=>pipeFilter.has(p.layer);
 const paths=pipes.filter(show).sort((a,b)=>Number(a.tags.includes(pipeFocus))-Number(b.tags.includes(pipeFocus))).map(p=>{
  const color=pipeLayers[p.layer][1],d='M'+p.coords.map(pt=>project(...pt).join(' ')).join('L'),mute=pipeFocus&&!p.tags.includes(pipeFocus);
  const sleeve=pipeInsulation&&p.layer!=='floor'&&p.layer!=='sewer'?P(d,'#79949c',p.diameter+.04):'';
  return '<g data-pipe-id="'+esc(p.id)+'" data-pipe-system="'+p.layer+'" opacity="'+(mute?.12:1)+'"><title>'+esc(typ(pipeLayers[p.layer][0]+' · '+p.id))+'</title>'+sleeve+P(d,color,p.diameter)+P(d,'#ffffff70',p.diameter*.26)+'<path d="'+d+'" fill="none" stroke="transparent" stroke-width=".095" pointer-events="stroke"/></g>';
 }).join('');
 const pins=[...nodes.values()].filter(n=>[...n.layers].some(l=>pipeFilter.has(l))).map(n=>{
  const layer=[...n.layers].find(l=>pipeFilter.has(l)),[x,y]=project(...n.coordsByLayer[layer]),active=n.id===pipeFocus,color=pipeLayers[layer][1];
  return '<g data-pipe-id="'+esc(n.id)+'" role="button" tabindex="0" aria-label="'+esc(n.label)+'" opacity="'+(!pipeFocus||active?1:.52)+'"><title>'+esc(n.label)+'</title>'+circ(x,y,.14,'transparent','none',0)+circ(x,y,active?.105:.063,color,'#20262c',.017)+'</g>';
 }).join('');
 $('orbit-overlay').innerHTML=paths+pins;
 for(const id of ['orbit-base','orbit-plane','orbit-solids','orbit-lines'])$(id).style.display=pipeHouse?'':'none';
}
function pipeSelectionInfo(){
 const {pipes}=hydraulicModel(),flow=pipes.filter(p=>p.tags.includes(pipeFocus)&&pipeFilter.has(p.layer));
 return card('Общая 3D-схема',pipeFocus||'Вода, отопление и стоки',para(pipeFocus?'Ярко показаны участки, связанные с выбранным узлом.':'Нажмите на трубу или прибор. Включите соседние сети для сравнения, снимите «Дом», чтобы увидеть подполье.')+
 [...new Set(flow.map(p=>p.layer))].map(l=>line(pipeLayers[l][0],l==='sewer'?'Путь к северному выпуску':l==='floor'?'От коллектора и обратно':l==='return'?'К котлу':l==='supply'?'От котла':l==='hot'?'Через котёл и коллектор':'От ввода и коллектора')).join('')+
 para('Высоты, диаметры и толщина изоляции показаны для пространственного эскиза. Уклоны и отметки выпуска проверяются нивелировкой.'));
}

// Исходная компоновка использует свои координаты помещений и трасс.
let pipeEdition='current';
function hasOriginalPipeModel(){
 return mode==='iso'&&section==='heat';
}
function pipeEditionBar(){
 return '<nav class="eng-controls" aria-label="Версия инженерной модели">'+[['original','Первая версия'],['current','Текущий проект']].map(([key,label])=>'<button data-pipe-edition="'+key+'" aria-pressed="'+(key===pipeEdition)+'">'+esc(typ(label))+'</button>').join('')+'</nav>';
}
function originalPipeModel(){
 const title='Отопление';
 return '<iframe class="pipe-reference" title="'+title+' · первая версия" allowfullscreen src="Инженерная графика/вода и отопление.html?system='+section+'"></iframe>';
}

let heatingVolumeFailed=false;
function useHeatingVolume(){
 return hasOriginalPipeModel()&&pipeEdition==='current'&&!heatingVolumeFailed&&!ruler.active;
}
function currentHeatingVolume(){
 pipeDefaults();
 return '<iframe id="current-heating" class="pipe-reference" title="Отопление текущего дома" allowfullscreen src="Инженерная графика/вода и отопление.html?system=heat&amp;layout=current&amp;v=orbit2"></iframe>';
}
window.addEventListener('message',e=>{
 const frame=document.getElementById('current-heating');
 if(!frame||frame.contentWindow!==e.source)return;
 if(e.data?.heating==='fallback'){heatingVolumeFailed=true;render();return}
 if(e.data?.heating==='ready')e.source.postMessage({heating:'model',data:waterSceneData()},'*');
 if(e.data?.heating==='pick')document.getElementById('details').innerHTML=e.data.title?card('Отопление',e.data.title,para(e.data.description)+'<a href="#heat/0">Обвязка и защита котла →</a>'):pipeSelectionInfo();
});
let flatWaterView=false,waterLabels=true,waterFocusLayer='';
const isWaterVolume=()=>section==='water'&&mode==='iso'&&!flatWaterView&&!ruler.active;
function waterSceneState(){
 return {layers:[...pipeFilter],focus:pipeFocus,focusLayer:waterFocusLayer,house:pipeHouse,insulation:pipeInsulation,labels:waterLabels};
}
function waterSceneData(){
 const {pipes,nodes}=hydraulicModel();
 const owners=new Map([['Ванна','Ванна'],['Раковина','Раковина'],['СМ','Стиральная машина'],['Унитаз','Унитаз'],['Мойка','Кухонная мойка'],[boilerName,boilerName],['Стена','']]);
 const faces=buildHouseSurfaces().filter(f=>owners.has(f.owner)).map(f=>({v:f.v,wall:f.owner==='Стена',id:owners.get(f.owner),color:f.paint}));
 const radiators=points.heat.filter(p=>p.type==='Радиаторы'&&inStage(p));
 const radiatorModels=radiators.map((p,i)=>({x:p.x,y:p.y,vertical:!!(p.west||p.vertical),needsSelection:p===bathroomRadiator,room:p.r,number:i+1,
  id:p.r+' · радиатор '+(radiators.filter(r=>r.r===p.r).indexOf(p)+1)}));
 return {radiators:radiatorModels,boilerPoint:[points.heat[0].x,points.heat[0].y,boilerBody.bottom],pipes,nodes:[...nodes.values()].map(n=>({...n,layers:[...n.layers]})),faces,rooms:roomsInStage,north:northEdge,
  equipment:{mixing:floorMixingLayout(),floor:[heatHeader.x,heatHeader.y,.94],loops:[bathroomLoop.name,hallLoop.name]},header:waterHeader.name,floorHeader:heatHeader.name,boiler:boilerName,feed:points.water[0].name,colors:pipeLayers,state:waterSceneState()};
}
function waterSceneControls(){
 return '<div id="water-controls">'+pipeControls('<label><input type="checkbox" data-water-labels '+(waterLabels?'checked':'')+'>Подписи</label>')+'</div>';
}
function waterVolume(){
 return waterSceneControls()+'<iframe id="water-volume" class="pipe-reference" allowfullscreen title="Водоснабжение текущего дома в 3D" src="Инженерная графика/вода дома.html"></iframe>';
}
function waterRouteCard(){
 const {nodes}=hydraulicModel(),n=nodes.get(pipeFocus);
 const detail=[...points.water,...points.sewer,...points.heat].find(p=>p.name===pipeFocus);
 const hub=waterHeader.name,b=boilerName,hh=heatHeader.name;
 const zone=detail===hallLoop?hallFloor:detail===bathroomLoop?floorHeating:null;
 let info='';
 if(n){
  const visible=layer=>pipeFilter.has(layer)&&(!waterFocusLayer||waterFocusLayer===layer);
  const source=points.water[0].name;
  if(n.layers.has('cold')&&visible('cold'))info+=line('Холодная вода',pipeFocus===source?'Через южную стену к коллектору':pipeFocus===hub?'От южного ввода':'Южный ввод → коллектор ХВС → '+pipeFocus);
  if(n.layers.has('hot')&&visible('hot'))info+=line('Горячая вода',pipeFocus===b?'ХВС из прихожей → котёл → коллектор ГВС':pipeFocus===hub?'От двухконтурного котла':'Южный ввод → коллектор ХВС → котёл → коллектор ГВС → '+pipeFocus);
  if(n.layers.has('floor')&&visible('floor'))info+=line('Тёплый пол',pipeFocus===hh?'Две отдельные петли с возвратом в прихожую':'Коллектор пола → петля → коллектор пола');
  if(n.layers.has('sewer')&&visible('sewer'))info+=line('Стоки','К выпуску на север');
 }
 return card('Водоснабжение',n?.label||waterTabs[waterTab],(detail?para(detail.desc):'')+info+
  (zone?line('Эскизная зона','≈ '+fmt(floorZoneArea(zone),2)+' м²')+(detail===bathroomLoop?para(bathFloorNote):'')+para(floorFitNote):'')+
  (detail?.r===bath&&detail.type==='Узел'||pipeFocus==='Уличный кран'?para(bathRouteNote):'')+
  (!n?para('Коллекторы воды и тёплого пола размещены в прихожей 1. Нажмите на прибор, кран или трубу, чтобы проследить подключение. Клик по фону снимает выделение.'):'')+
  para('Высоты выводов, диаметры и размеры арматуры на модели эскизные.'));
}
function refreshWaterVolume(){
 const controls=document.getElementById('water-controls'),frame=document.getElementById('water-volume');
 if(!controls||!frame)return false;
 const active=document.activeElement,attr=active&&[...active.attributes].find(a=>a.name.startsWith('data-'));
 controls.outerHTML=waterSceneControls();
 if(attr)document.querySelector('#water-controls ['+attr.name+'="'+CSS.escape(attr.value)+'"]')?.focus({preventScroll:true});
 const old=document.querySelector('#details .card');if(old)old.outerHTML=waterRouteCard();
 frame.contentWindow?.postMessage({water:'state',state:waterSceneState()},'*');
 return true;
}
window.addEventListener('message',e=>{
 const frame=document.getElementById('water-volume');if(!frame||e.source!==frame.contentWindow)return;
 const guide=activeInstallation();
 if(e.data?.water==='ready')frame.contentWindow.postMessage({water:'model',data:guide?installationModel(guide):waterSceneData()},'*');
 if(e.data?.water==='fallback'){flatWaterView=true;render()}
 if(e.data?.water==='pick'){
  const id=e.data.id;
  if(guide){
   const card=document.querySelector('#details .card');card?.querySelector('[data-install-pick]')?.remove();
   if(id&&hydraulicModel().nodes.has(id))card?.insertAdjacentHTML('beforeend','<div data-install-pick>'+line('Выбрано в модели',id)+'</div>');
   return;
  }
  if(id===''||hydraulicModel().nodes.has(id)){
   const layer=pipeFilter.has(e.data.layer)?e.data.layer:'';
   const repeat=id===pipeFocus&&layer===waterFocusLayer;
   pipeFocus=repeat?'':id;waterFocusLayer=pipeFocus?layer:'';refreshWaterVolume();
  }
 }
});
