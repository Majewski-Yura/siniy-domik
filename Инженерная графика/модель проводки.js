// Объёмный вид получает те же рассчитанные оси рукавов, что и чертёж.
let cableVolumeFallback=false;
const useCableVolume=()=>isCableView()&&mode==='iso'&&!ruler.active&&!cableVolumeFallback;
function cableViewState(){
 const groups=displayedGroups.map(({id,runs})=>({id,ends:runs.map(r=>el.indexOf(r.to))}));
 const facade=siteFloorScope()?facadeSockets.map(p=>el.indexOf(p)):[];
 if(facade.length)groups.push({id:siteSupply.id,ends:facade});
 return {groups,devices:[...[...displayedEnds].map(p=>el.indexOf(p)),...facade],selected,all:cableScope==='all'};
}
function cableModelData(){
 const layout=sleeveLayout(),runs=[],devices=new Map();
 for(const [key] of routedCircuits){
  const id=Number(key),spec=conduitSpec(id);
  for(const run of wiringScheme(id).runs){
   const {edges,arcs,supports,conflicts,points}=layout.get(run);
   const segments=[];
   for(const [i,edge] of edges.entries()){
    segments.push({line:edge.samples});
    const arc=arcs.find(a=>a.edgeIndex===i);
    if(arc)segments.push({bend:[arc.start,arc.c1,arc.c2,arc.end]});
   }
   runs.push({id,to:el.indexOf(run.to),diameter:spec.outside/1000,segments,supports,warnings:conflicts.map(i=>points[i])});
   for(const p of [run.from,run.to]){
    const index=el.indexOf(p);
    if(!devices.has(index)){
     const s=socketByPoint.get(p),lamp=LIGHT[index-1-SOCK.length];
     devices.set(index,{index,name:p.name,type:p.type,side:s?.s,fixture:lamp?.t,
      p:[p.x,p.y,cableHeight(p)],room:p.r,groups:[]});
    }
    const ids=devices.get(index).groups;if(!ids.includes(id))ids.push(id);
   }
  }
 }
 for(const p of facadeSockets){
  const id=siteSupply.id,index=el.indexOf(p),diameter=conduitSpec(id).outside/1000;
  runs.push({id,to:index,diameter,segments:[{line:siteRoutePoints(p)}],supports:[],warnings:[]});
  devices.set(index,{index,name:p.name,type:p.type,side:'top',p:[p.x,p.y,cableHeight(p)],room:p.r,groups:[id]});
 }
 return {runs,devices:[...devices.values()],colors:circuitColors,rooms:roomsInStage,north:northEdge,
  panel:panelCabinet,ceiling:wireCeiling,faces:buildHouseSurfaces().map(f=>({v:f.v,wall:!!f.wall,color:f.paint})),state:cableViewState()};
}
function showCableVolume(){
 const signature=JSON.stringify(conduitSettings);
 const frame=$('cable-volume');
 if(frame&&frame.dataset.model===signature){
  frame.contentWindow.postMessage({cables:'state',value:cableViewState()},'*');return;
 }
 $('extra').innerHTML='<iframe id="cable-volume" class="pipe-reference" allowfullscreen title="Объёмная проводка текущего дома" src="Инженерная графика/проводка дома.html"></iframe>';
 $('cable-volume').dataset.model=signature;
}
window.addEventListener('message',e=>{
 const frame=document.getElementById('cable-volume');
 if(!frame||e.source!==frame.contentWindow||!useCableVolume())return;
 switch(e.data?.cables){
  case 'ready':frame.contentWindow.postMessage({cables:'model',value:cableModelData()},'*');break;
  case 'fallback':cableVolumeFallback=true;render();break;
  case 'pick':{
   const {id,index}=e.data;
   if(id===siteSupply.id&&index!=null&&facadeSockets.includes(el[index])){selectPoint(index);if(e.data.point)openConnectionPopup(index);break}
   if(index!=null&&(!el[index]||!inStage(el[index])||(index!==0&&!deviceGroups.get(el[index])?.includes(id))))return;
   pickCable(id,index??null);if(e.data.point&&index>0)openConnectionPopup(index);break;
  }
  case 'wall':{
   const room=ROOMS.findIndex(r=>r.n===e.data.room);
   if(room>=0&&inStage(ROOMS[room])&&[0,1,2,3].includes(e.data.side))openWall({dataset:{wallRoom:room,wallSide:e.data.side}});
   break;
  }
 }
});
