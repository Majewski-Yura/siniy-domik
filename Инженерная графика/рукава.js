// Для сравнения маршрутов берём проекцию их осей на потолок.
function routeOption(path,faults,cost,points=path){
 const axes=[[],[]];
 for(let i=1;i<points.length;i++){
  const a=points[i-1],b=points[i],axis=a[0]!==b[0]?0:1;
  if(Math.abs(a[axis]-b[axis])<.001)continue;
  axes[axis].push({at:a[1-axis],lo:Math.min(a[axis],b[axis]),hi:Math.max(a[axis],b[axis])});
 }
 return {path,axes,faults,cost};
}
function crossingCost(a,b){
 let score=0;
 for(const axis of [0,1]){
  for(const p of a.axes[axis]){
   for(const q of b.axes[1-axis]){
    if(q.at<p.lo||q.at>p.hi||p.at<q.lo||p.at>q.hi)continue;
    const pEnd=q.at===p.lo||q.at===p.hi,qEnd=p.at===q.lo||p.at===q.hi;
    if(!(pEnd&&qEnd))score+=pEnd||qEnd?.5:1;
   }
   // Длинное наложение осей потребует развести их по соседним местам на повороте.
   for(const q of b.axes[axis])if(Math.abs(p.at-q.at)<.036){
    score+=.65*Math.max(0,Math.min(p.hi,q.hi)-Math.max(p.lo,q.lo));
   }
  }
 }
 return score;
}
function optimiseCeilingRoutes(runs,fixed){
 // Варианты заранее отфильтрованы по обходу коробок и допустимости изгибов.
 // Меняем по одной ветви, учитывая все остальные, в том числе скрытые фильтром.
 for(const r of runs)r.choice=r.options[0];
 for(let pass=0;pass<12;pass++){
  let changed=false;
  for(const r of runs){
   if(r.options.length===1)continue;
   let best=r.choice,bestScore=Infinity;
   for(const candidate of [r.choice,...r.options.filter(o=>o!==r.choice)]){
    let score=candidate.cost;
    for(const other of fixed)score+=20*crossingCost(candidate,other);
    for(const other of runs)if(other!==r)score+=20*crossingCost(candidate,other.choice);
    if(score<bestScore-1e-6){best=candidate;bestScore=score}
   }
   if(r.choice!==best){r.choice=best;changed=true}
  }
  if(!changed)break;
 }
 for(const r of runs){r.path=r.choice.path;delete r.choice;delete r.options}
}
// Геометрия всего этапа общая для плана, объёмного вида и фильтров отдельных ветвей.
let sleeveCache;
function sleeveLayout(){
 const ids=routedCircuits.map(([id])=>+id),key=JSON.stringify([ids,conduitSettings]);
 if(sleeveCache?.key===key)return sleeveCache.runs;
 const runs=new Map(),bands=new Map(),horizontal=[[],[]];
 for(const id of [...ids,siteSupply.id]){
  const spec=conduitSpec(id);
  for(const run of id===siteSupply.id?siteRuns:wiringScheme(id).runs){
   const original=conduitGeometry(run,spec),g=bedroomPinnedGeometry(run,spec,original)||original;runs.set(run,g);
   if(g.pinnedBedroom)continue;
   for(const edge of g.edges){
    const {start,end,axis,span}=edge;
    if(span<.001)continue;
    edge.offset=0;edge.crossings=[];edge.diameter=spec.outside/1000;
    edge.low=Math.min(start[axis],end[axis]);edge.high=Math.max(start[axis],end[axis]);
    const key=axis+':'+(axis===2?start.slice(0,2):[start[1-axis]]).map(x=>x.toFixed(4)).join(',');
    if(!bands.has(key))bands.set(key,[]);
    bands.get(key).push(edge);
    if(axis<2)horizontal[axis].push({edge,run});
   }
  }
 }
 // Интервалы, проходящие по одному направлению, занимают соседние дорожки.
 for(const band of bands.values()){
  band.sort((a,b)=>a.low-b.low||b.high-a.high);
  let lanes=[],group=[],end=-Infinity;
  function finish(){
   const total=lanes.reduce((v,l)=>v+l.width+sleeveGap,0)-sleeveGap;
   let cursor=-total/2;
   for(const lane of lanes){for(const e of lane.edges)e.offset=cursor+lane.width/2;cursor+=lane.width+sleeveGap}
   lanes=[];group=[];
  }
  for(const e of band){
   if(group.length&&e.low>=end-.001){finish();end=-Infinity}
   let lane=lanes.find(l=>l.end<=e.low+.001);
   if(!lane){lane={end:0,width:0,edges:[]};lanes.push(lane)}
   lane.edges.push(e);lane.end=e.high;lane.width=Math.max(e.diameter,lane.width);
   group.push(e);end=Math.max(end,e.high);
  }
  finish();
 }
 // Соседние рукава сохраняют свои дорожки и на общем повороте.
 // Сдвигаем дугу целиком, чтобы радиус и касательные оставались прежними.
 for(const g of runs.values())if(!g.pinnedBedroom)for(const arc of g.arcs){
  const i=g.edges.findIndex(e=>e.end===arc.start),a=g.edges[i],b=g.edges[i+1];
  arc.edgeIndex=i;
  if(a.axis===2||b.axis===2||!a.span||!b.span)continue;
  const shift=[0,0,0];
  shift[1-a.axis]=Math.max(-b.span*.28,Math.min(b.span*.28,a.offset||0));
  shift[1-b.axis]=Math.max(-a.span*.28,Math.min(a.span*.28,b.offset||0));
  if(!shift[0]&&!shift[1])continue;
  a.endShift=shift;b.startShift=shift;
  for(const k of ['start','end','c1','c2'])arc[k]=arc[k].map((n,j)=>n+shift[j]);
 }
 // Обход чужой коробки входит в ось рукава и расчёт его длины.
 for(const {edge:e,run} of horizontal.flat()){
  const cross=1-e.axis,margin=.065+e.diameter/2;
  e.bypasses=[];
  for(const {p} of junctions){
   if(!inStage(p)||p===run.from||p===run.to)continue;
   const xy=[p.x,p.y],at=xy[e.axis];
   if(at<=e.low||at>=e.high)continue;
   const delta=e.start[cross]+laneOffset(e,at)-xy[cross];
   if(Math.abs(delta)>margin+.015)continue;
   const shift=(delta<0?-1:1)*(margin+.025-Math.abs(delta));
   const width=Math.min(at-e.low,e.high-at,.10+Math.max(.18,Math.abs(shift)*3.4));
   if(width>.08)e.bypasses.push({at,width,shift});
  }
 }
 for(const {edge:a,run:ar} of horizontal[0])for(const {edge:b,run:br} of horizontal[1]){
  if(ar===br||Math.abs(a.start[2]-b.start[2])>=(a.diameter+b.diameter)/2+.010)continue;
  let x=b.start[0],y=a.start[1];
  for(let i=0;i<3;i++){y=a.start[1]+laneOffset(a,x);x=b.start[0]+laneOffset(b,y)}
  const depth=(a.diameter+b.diameter)/2+.010+b.start[2]-a.start[2];
  const width=Math.max(.14,depth*4);
  if(x>a.low+.02&&x<a.high-.02&&y>b.low+width&&y<b.high-width)b.crossings.push({at:y,depth,width});
 }
 for(const g of runs.values()){
  if(g.pinnedBedroom)continue;
  for(const e of g.edges){
   if(!e.offset&&!e.startShift&&!e.endShift&&!e.crossings?.length&&!e.bypasses?.length){e.samples=[e.start,e.end];continue}
   const count=Math.max(2,Math.ceil(e.span/.045));e.samples=Array.from({length:count+1},(_,i)=>sleevePoint(e,e.start[e.axis]+(e.end[e.axis]-e.start[e.axis])*i/count));
   g.length+=e.samples.slice(1).reduce((v,p,i)=>v+routeDistance(e.samples[i],p),0)-e.span;
  }
  for(const clip of g.supports){
   const e=g.edges.find(e=>e.axis===clip.axis&&Math.abs(routeDistance(e.start,clip.p)+routeDistance(clip.p,e.end)-e.span)<.00001);
   if(e)clip.p=sleevePoint(e,clip.p[e.axis]);
  }
 }
 sleeveCache={key,runs};return runs;
}
function laneOffset(e,v){
 // Выход из дуги продолжает свою дорожку без бокового качания. Только у
 // неподвижного ввода или при смене дорожки нужен плавный переход.
 const j=e.axis===0?1:0, lane=e.offset||0;
 let offset=lane+((e.startShift?.[j]||0)-lane)*endWeight(e,v,e.start)
                +((e.endShift?.[j]||0)-lane)*endWeight(e,v,e.end);
 for(const b of e.bypasses||[]){
  const d=Math.abs(v-b.at),u=Math.max(0,Math.min(1,(b.width-d)/(b.width-.07)));
  offset+=b.shift*u*u*(3-2*u);
 }
 return offset;
}
function endWeight(e,v,end){
 const reach=Math.min(e.span/2,Math.max(.12,Math.abs(e.offset||0)*3));
 const t=Math.max(0,1-Math.abs(v-end[e.axis])/reach);
 return t*t*(3-2*t);
}
function sleevePoint(e,v){
 const p=[...e.start];p[e.axis]=v;
 if(e.startShift||e.endShift){
  const t=(v-e.start[e.axis])/(e.end[e.axis]-e.start[e.axis]);
  p[e.axis]+=(e.startShift?.[e.axis]||0)*(1-t)+(e.endShift?.[e.axis]||0)*t;
 }
 p[e.axis===0?1:0]+=laneOffset(e,v);
 let drop=0;
 for(const c of e.crossings||[]){const t=Math.abs(v-c.at)/c.width;if(t<1)drop=Math.max(drop,c.depth*(1+Math.cos(Math.PI*t))/2)}
 p[2]-=drop;return p;
}
