// Функциональные связи жил. Обозначения цепей сохраняются на границах коробок.
const switchedSets=[['L6','L7'],['L9','L10']];
const lightSignal=id=>(switchedSets.find(s=>s.includes(id))||[id]).join('/');
document.addEventListener('keydown',e=>{
 const point=e.target.closest('svg [data-select]');
 if(point&&section==='electric'&&!ruler.active&&['Enter',' '].includes(e.key)){
  e.preventDefault();e.stopImmediatePropagation();point.dispatchEvent(new MouseEvent('click',{bubbles:true}));
 }
},true);
function connectionMethodGuide(){
 return para('Для соединений медных жил в коробках принята опрессовка гильзами ГМЛ-П — медными лужёными гильзами для параллельного соединения. Каждая цепь L, N, PE и каждый управляющий сигнал получают свою гильзу. Нейтрали разных дифавтоматов соединяют раздельно.')+
 para('Для шестигранного обжима выбран кандидат КВТ ПГРс-70М, арт. 106482, диапазон 4–70 мм². Совместимость конкретных матриц с ГМЛ-П подтвердить по паспорту до закупки. Матрицу выбирают по таблице изготовителя гильзы и пресса. Типоразмер ГМЛ-П уточняют по сочетанию числа, сечений и класса жил, а не только по их сумме. Перед закупкой электрик сверяет каждое соединение с таблицей применимости.')+
 para('Оставьте на каждом конце кабеля в коробке предварительно 25 см от внутреннего края ввода. Это запас на разделку, укладку и ремонт, включённый в раскрой. После первоначального подключения оставьте на каждой жиле свободную ремонтную петлю не менее 10 см сверх кратчайшего подхода к гильзе. Длины проектные: проверьте образец, радиусы изгиба и закрытие крышки. Петли на рисунке условные, по масштабу их длину не измеряют.')+
 para('Последовательность: обесточить линию и проверить двухполюсным указателем, подписать кабели, отмерить запас, надеть изоляционные трубки, снять изоляцию по длине и технологии выбранной гильзы без повреждения меди. Собрать жилы по схеме, опрессовать подходящей матрицей полным циклом. Изолировать всё открытое соединение, включая свободный торец, системой с требуемым напряжением изоляции. Для термоусадки используйте регулируемый фен. Число и места обжимов, длину зачистки и усадку берут из документации конкретных изделий.')+
 para('До закрытия проверить маркировку, отсутствие оголённой меди, удержание каждой жилы и отсутствие давления крышки на соединения. Электрик проверяет непрерывность PE, сопротивление изоляции и защиту линии. Для ремонта гильзу срезают, жилы зачищают заново и опрессовывают новой гильзой. Коробки должны оставаться доступными.')+
 para('На приборах и аппаратах щита остаются штатные клеммы по паспорту. Наконечники НШВИ для гибких жил подбирают отдельно по клеммам оборудования.')+
 '<a href="https://kvt.su/prod/cable-lugs/cu/gmlp/" target="_blank" rel="noopener">Гильзы ГМЛ-П · данные изготовителя</a>';
}
function deviceConnections(p){
 const socket=socketByPoint.get(p),sw=SW[switchPoints.indexOf(p)],lamp=LIGHT[el.indexOf(p)-1-SOCK.length];
 const ids=p.site?[p.site.id]:deviceGroups.get(p)||[];
 return ids.map(group=>{
  const runs=p.site?[]:wiringScheme(group).runs;
  const source=p.site?el[0]:runs.find(r=>r.to===p)?.from;
  const signals=p.site?['L','N','PE']:[...circuitTerminals(group,runs)].filter(([,nodes])=>nodes.has(p)).map(([name])=>name);
  const pair=garlandPairs.get(p);
  const terminal=n=>{
   if(n==='N')return 'Нейтраль';
   if(n==='PE')return socket?'Защитный контакт':'Защитная жила¹';
   if(n==='L')return lamp?.t==='fan'?'Постоянное питание²':sw?'Питание выключателя':'Питание';
   if(n.startsWith('T'))return 'Связь проходной пары';
   return pair?(sw?'Выход на розетку':'Фаза от выключателя'):sw?'Выход на освещение':lamp?.t==='fan'?'Управление²':'Питание от выключателя';
  };
  let body=line('Кабель приходит от',source?.name||'Уточнить по трассе');
  if(source?.type==='Распаечные коробки')body+='<button type="button" class="action" data-connection-box="'+el.indexOf(source)+'">Гильзы в '+esc(source.name)+'</button>';
  const rows=signals.map((n,i)=>{
   const y=18+26*i,color=n==='PE'?'#71cc92':n==='N'?'#74baff':n==='L'?'#db9561':'#e2bc70';
   return T(5,y+3,n,11,color).replace('text-anchor="middle"','text-anchor="start"')+P('M83 '+y+'h43',color,2.8)+(n==='PE'?P('M83 '+y+'h43','#ffdc68',1.3,'4 3'):'')+circ(129,y,3,'#263038',color,1.6)+T(141,y+3,terminal(n),10,'#dfe7eb').replace('text-anchor="middle"','text-anchor="start"');
  }).join('');
  body+='<svg role="img" aria-label="Назначение жил в выбранной точке" viewBox="0 0 295 '+(signals.length*26+14)+'" width="100%">'+rows+'</svg>';
  if(socket&&socketWays[socket.t])body+=line('Блок на стене',socketFacts(socket).block+' · '+socketFacts(socket).zone);
  if(pair){
   const other=p===pair.outlet?pair.control:pair.outlet;
   body+=line(p===pair.outlet?'Управление':'Управляет',other.name+' · '+fmt(cableHeight(other)*100)+' см')+
    '<button type="button" class="action" data-connection-box="'+el.indexOf(other)+'">Показать '+(sw?'верхнюю розетку':'нижний выключатель')+'</button>'+
    para('В глубокой монтажной коробке верхней розетки постоянная фаза L проходит на нижний выключатель. Обратно к фазному контакту розетки приходит переключаемая фаза L′. Нейтраль N и защитную жилу PE розетка получает от своей группы. Электрик подбирает выключатель по току розеточной линии и проверяет маркировку жил.');
  }else if(sw)body+=line('Управляет',sw.to.map(id=>id+' · '+el[1+SOCK.length+LIGHT.findIndex(l=>l.id===id)].name).join(', '));
  if(lamp?.detail)body+=para(lamp.detail);
  if(lamp)body+=line('Управление',SW.flatMap((s,i)=>s.to.includes(lamp.id)?[switchPoints[i].name+' · '+s.r]:[]).join(', ')||'По паспорту прибора');
  if(sw||lamp)body+=para('¹ PE подключают к предусмотренному защитному контакту прибора класса I. У изделия класса II жилу изолируют отдельно. Обозначения клемм и схема драйвера зависят от модели.');
  if(lamp?.t==='fan')body+=para('² Постоянная фаза и управляющий вход предусмотрены на эскизе для варианта с таймером. Сверьте исполнение вентилятора.');
  return card('Группа Л'+group,'Связи в точке',body);
 }).join('');
}
function openConnectionPopup(index){
 const p=el[index];
 if(!p||!inStage(p)||!['Розетки','Выводы','Освещение','Выключатели','Распаечные коробки'].includes(p.type))return;
 const box=p.type==='Распаечные коробки',ceiling=ceilingTerminals.has(p);
 const ref=box?'Плоскость потолка у коробки':ceiling?'Вывод кабеля на потолке':socketWays[socketByPoint.get(p)?.t]?'Центр блока розеток':p.type==='Выключатели'?'Центр выключателя':'Вывод кабеля к прибору';
 let dialog=document.getElementById('connection-popup');
 if(!dialog){
  dialog=document.createElement('dialog');dialog.id='connection-popup';dialog.setAttribute('aria-labelledby','connection-title');document.body.append(dialog);
  dialog.addEventListener('click',e=>{
   const box=e.target.closest('[data-connection-box]');
   if(box){openConnectionPopup(Number(box.dataset.connectionBox));dialog.querySelector('[data-close-connection]').focus();return}
   if(e.target.closest('[data-close-connection]')||e.target===dialog)dialog.close();
  });
  dialog.addEventListener('close',()=>{if(dialog.returnTarget?.isConnected)dialog.returnTarget.focus({preventScroll:true})});
 }
 const drawing=box?junctionDiagram(p):deviceConnections(p);
 dialog.innerHTML='<div class="connection-body"><header><div><small>'+esc(typ(p.r))+'</small><h2 id="connection-title">'+esc(typ(p.name))+'</h2></div><button type="button" data-close-connection autofocus aria-label="Закрыть схему">Закрыть ×</button></header>'+
  line('От чистого пола · эскиз',fmt(cableHeight(p)*100,1)+' см')+line('До чего измерять',ref)+(socketByPoint.has(p)?para(socketByPoint.get(p).l):'')+drawing+
  (box?'<details><summary>Выбор соединителя</summary>'+connectionMethodGuide()+'</details>':'')+
  para('Схема показывает назначение жил. До подключения электрик сверяет её с паспортом изделия и проверяет отсутствие напряжения двухполюсным указателем.')+'</div>';
 dialog.returnTarget=document.querySelector('#plan [data-select="'+index+'"]')||document.activeElement;
 if(!dialog.open)dialog.showModal();dialog.scrollTop=0;
}
function circuitTerminals(group,runs){
 const nets=new Map();
 function terminal(signal,node){if(!nets.has(signal))nets.set(signal,new Set());nets.get(signal).add(node)}
 for(const signal of ['L','N','PE'])terminal(signal,el[0]);
 const switches=SW.map((s,i)=>({s,p:switchPoints[i]})).filter(({p})=>inStage(p)&&deviceGroups.get(p)?.includes(group));
 const peers=new Map();
 for(const {s,p} of switches){
  const pair=garlandPairs.get(p);
  if(pair){terminal('L',p);terminal('L′ '+pair.s.garland,p);terminal('PE',p);continue}
  const targets=[...new Set(s.to.filter(id=>LIGHT.find(l=>l.id===id)?.g===group).map(lightSignal))];
  for(const [i,signal] of targets.entries()){
   if(s.pass&&i===0){if(!peers.has(signal))peers.set(signal,[]);peers.get(signal).push(p)}
   else{terminal('L',p);terminal('L′ '+signal,p)}
  }
  terminal('PE',p);
 }
 for(const [signal,pair] of peers){
  terminal('L',pair[0]);terminal('L′ '+signal,pair.at(-1));
  for(const role of ['T1 ','T2 '])for(const p of pair)terminal(role+signal,p);
 }
 for(const {to} of runs){
  if(to.type==='Распаечные коробки'||to.type==='Выключатели')continue;
  const n=el.indexOf(to)-1-SOCK.length,light=LIGHT[n];
  if(light&&n>=0){terminal('L′ '+lightSignal(light.id),to);if(light.t==='fan')terminal('L',to)}
  else if(garlandPairs.has(to))terminal('L′ '+garlandPairs.get(to).s.garland,to);
  else terminal('L',to);
  terminal('N',to);terminal('PE',to);
 }
 return nets;
}
function junctionDiagram(box){
 const group=deviceGroups.get(box)[0],{runs}=wiringScheme(group);
 const incoming=runs.find(r=>r.to===box);
 if(!futureStage&&box.extension){
  return card('Резерв до пристройки',box.name+' · '+box.extension,
   junctionInterior(box,[{name:'Ввод · '+incoming.from.name,isolated:true}],[])+line('Кабель приходит от',incoming.from.name)+line('Питание резерва','Жилы ветви изолированы по отдельности')+
   para('Сейчас здесь заканчивается один подписанный кабель. После пристройки электрик проверит кабель и продолжит линию через северную стену.')+
   para('До отделки рулеткой привяжите центр к углу комнаты, подпишите оба конца бирками и сфотографируйте трассу. Крышка должна открываться из существующего дома.'));
 }
 const nets=circuitTerminals(group,runs);
 // По ребру сигнал проходит, если его потребители есть с обеих сторон.
 const below=node=>{const set=new Set([node]);for(const r of runs)if(set.has(r.from))set.add(r.to);return set};
 const branches=runs.filter(r=>(futureStage||!r.to.extension)&&(r.from===box||r.to===box)).map(r=>{
  const side=below(r.to),signals=[...nets].filter(([,ends])=>{const a=[...ends];return a.some(p=>side.has(p))&&a.some(p=>!side.has(p))}).map(([id])=>id);
  const input=r.to===box,p=input?r.from:r.to;
  return {name:(input?'Ввод · ':'Ветвь · ')+p.name,signals,input};
 });
 const active=[...new Set(branches.flatMap(b=>b.signals))];
 let number=0;
 const connectors=active.flatMap(signal=>{
  const leads=branches.filter(b=>b.signals.includes(signal)).map(b=>b.name);
  const banks=[];
  while(leads.length>5){
   const next=number+2;
   banks.push({id:++number,leads:[...leads.splice(0,4),'Перемычка к W'+next]});
   leads.unshift('Перемычка от W'+number);
  }
  banks.push({id:++number,leads});
  return banks.map(bank=>({...bank,signal}));
 });
 for(const r of runs)if(!futureStage&&r.from===box&&r.to.extension)branches.push({name:'Резерв · '+r.to.name,isolated:true});
 const table=connectors.map(bank=>crimpDrawing(bank.signal,wireSignalColor(bank.signal),bank)).join('');
 const verified=box.name==='РК-11'?para('Проверка КВТ: сочетание 8×2,5 мм² в опубликованной таблице не указано. Сохранены две гильзы на L, две на N и две на PE. Каждая принимает пять жил по 2,5 мм², включая перемычку: по таблице подходит ГМЛ-П 16 (67294), всего 6 шт. Перемычки также принять медными 2,5 мм². Применимость матрицы выбранного пресса, класс и фактические сечения всех жил подтвердить перед монтажом.')+'<a href="https://lib.net.ru/files/posting/guideline___lugs-gmlp.pdf" target="_blank" rel="noopener">Таблица применяемости ГМЛ-П · КВТ</a>':'';

 return card('Соединения жил',box.name+' · Л'+group,verified+junctionInterior(box,branches,connectors)+
 '<details><summary>Состав каждой опрессовки</summary>'+table+'</details>'+
 para('Одна строка соответствует одной жиле в общей гильзе. Серебристым показана гильза, пунктиром — её изоляция. L — фаза, N — нейтраль, PE — защитная жила. Перемычки связывают только соединители одной цепи.')+
 (active.some(n=>n.includes('′')||n.startsWith('T'))?para('L′ обозначает выход выключателя к указанным светильникам. T1 и T2 — две связи проходных выключателей. Питание и управление вентилятором уточняются по его паспорту.'):'')+
 (!futureStage&&runs.some(r=>r.from===box&&r.to.extension)?para('От этой коробки проложен отдельный резервный кабель освещения к РК-19. До пристройки его жилы изолированы отдельно от рабочих соединений спальни.'):'')+
 para('Это функциональный эскиз. Способ соединения, число жил в кабеле и допустимую комплектацию зажимов уточняют до монтажа.'));
}
function wireSignalColor(id){
 return id==='N'?'#74baff':id==='PE'?'#8adb99':id==='L'?'#d29568':id.startsWith('T')?'#ada3dc':'#f1c672';
}
function connectorSlots(n){return n<=2?2:n<=3?3:5}
const boxModels=[
 {sku:'GE41234',w:100,h:100,d:50,dx:[0],dy:[-20,20],seal:25},
 {sku:'GE41242',w:110,h:150,d:70,dx:[-22.5,22.5],dy:[-41,0,41],seal:25},
 {sku:'GE41244',w:140,h:190,d:70,dx:[-26,26],dy:[-52,0,52],seal:32}
];
function boxModel(branches,banks){
 if(branches.length<=4&&banks.length<=3&&!branches.some(b=>b.isolated&&branches.length>1))return boxModels[0];
 if(branches.length<=6&&banks.length<=6)return boxModels[1];
 return boxModels[2];
}
// Ориентация корпуса и назначение отверстий по направлению последних участков трасс.
function boxEntries(box,branches,model){
 const {runs}=wiringScheme(deviceGroups.get(box)[0]),used=new Set();
 const angles=branches.map(b=>{
  const other=b.name.split(' · ').slice(1).join(' · ');
  const run=runs.find(r=>!used.has(r)&&(r.to===box?r.from.name===other:r.from===box&&r.to.name===other));
  if(!run)return null;
  used.add(run);
  const path=run.to===box?[...run.path].reverse():run.path;
  const p=path.find(q=>Math.hypot(q[0]-path[0][0],q[1]-path[0][1])>.012);
  return p?Math.atan2(p[1]-path[0][1],p[0]-path[0][0]):null;
 });
 let best=null;
 for(const rotated of [false,true]){
  const w=rotated?model.h:model.w,h=rotated?model.w:model.h;
  const xs=rotated?model.dy:model.dx,ys=rotated?model.dx:model.dy;
  const holes=[];
  for(const x of xs){holes.push({x:w/2+x,y:0,nx:0,ny:-1,side:'север'});holes.push({x:w/2+x,y:h,nx:0,ny:1,side:'юг'})}
  for(const y of ys){holes.push({x:0,y:h/2+y,nx:-1,ny:0,side:'запад'});holes.push({x:w,y:h/2+y,nx:1,ny:0,side:'восток'})}
  let states=new Map([[0,{cost:0,ids:[]}]]);
  for(const angle of angles){
   const next=new Map();
   for(const [mask,s] of states)holes.forEach((v,i)=>{
    const bit=1<<i;if(mask&bit)return;
    const cost=s.cost+(angle===null?0:1-Math.cos(angle-Math.atan2(v.ny,v.nx)))+.001*Math.hypot(v.x-w/2,v.y-h/2);
    const k=mask|bit;if(!next.has(k)||cost<next.get(k).cost)next.set(k,{cost,ids:[...s.ids,i]});
   });states=next;
  }
  for(const s of states.values())if(!best||s.cost<best.cost)best={...s,w,h,holes};
 }
 return best;
}
// Координаты в миллиметрах чертежа. Прямые дорожки обходят корпуса и подписи клемм.
function routeBoxLeads(w,h,obstacles,leads){
 const step=3,round=v=>Math.round(v*1000)/1000;
 const axes=(extent,fixed)=>[...new Set([...Array.from({length:Math.floor((extent-23)/step)+1},(_,i)=>11.5+i*step),...fixed].map(round))].sort((a,b)=>a-b);
 const ends=leads.flatMap(l=>[l.start,l.end]);
 const xs=axes(w,ends.map(p=>p[0])),ys=axes(h,ends.map(p=>p[1]));
 const cols=xs.length,size=cols*ys.length,blocked=new Uint8Array(size);
 const usage=[new Uint8Array(size),new Uint8Array(size)],occupied=[new Uint8Array(size),new Uint8Array(size)];
 for(let y=0;y<ys.length;y++)for(let x=0;x<cols;x++){
  blocked[y*cols+x]=obstacles.some(([l,t,r,b])=>xs[x]>l&&xs[x]<r&&ys[y]>t&&ys[y]<b);
 }
 const nodeAt=p=>ys.indexOf(round(p[1]))*cols+xs.indexOf(round(p[0]));
 const coord=n=>[xs[n%cols],ys[Math.floor(n/cols)]];
 const results=new Map();
 // Сначала короткие соединения и перемычки; длинные огибают уже занятые дорожки.
 for(const lead of [...leads].sort((a,b)=>a.estimate-b.estimate)){
  const from=nodeAt(lead.start),to=nodeAt(lead.end),cost=new Float64Array(size*4).fill(Infinity),prev=new Int32Array(size*4).fill(-1);
  const heap=[],aim=coord(to);
  function push(s,g,parent){
   if(g>=cost[s])return;cost[s]=g;prev[s]=parent;
   const p=coord(s>>2),v=[g+Math.abs(p[0]-aim[0])+Math.abs(p[1]-aim[1]),s,g];
   let i=heap.length;heap.push(v);while(i){const j=(i-1)>>1;if(heap[j][0]<=v[0])break;heap[i]=heap[j];i=j;}heap[i]=v;
  }
  function pop(){
   const first=heap[0],last=heap.pop();if(heap.length){let i=0;while(2*i+1<heap.length){let j=2*i+1;if(j+1<heap.length&&heap[j+1][0]<heap[j][0])j++;if(heap[j][0]>=last[0])break;heap[i]=heap[j];i=j;}heap[i]=last;}return first;
  }
  const startState=from*4+lead.direction;push(startState,0,-1);let finish=-1;
  while(heap.length){
   const [,s,g]=pop();if(g!==cost[s])continue;
   const n=s>>2,dir=s%4,x=n%cols,y=Math.floor(n/cols);
   if(n===to&&dir!==1){finish=s;break;}
   for(let d=0;d<4;d++){
    if((dir+2)%4===d)continue;
    const xx=x+(d===0?1:d===2?-1:0),yy=y+(d===1?1:d===3?-1:0);
    if(xx<0||xx>=cols||yy<0||yy>=ys.length)continue;
    const next=yy*cols+xx;if(blocked[next])continue;
    const axis=d%2,len=Math.abs(xs[x]-xs[xx])+Math.abs(ys[y]-ys[yy]),edge=Math.min(n,next);
    const crossing=occupied[1-axis][next]&&!occupied[1-axis][n]?5:0;
    push(next*4+d,g+len*(1+16*usage[axis][edge])+(dir===d?0:10)+crossing,s);
   }
  }
  if(finish<0)throw Error('Нет свободного прохода для жилы '+lead.label);
  const steps=[];for(let state=finish;state>=0;state=prev[state])steps.push(state>>2);steps.reverse();
  for(let i=1;i<steps.length;i++){const a=steps[i-1],b=steps[i],axis=Math.abs(a-b)===1?0:1;const edge=Math.min(a,b);
   usage[axis][edge]++;occupied[axis][a]++;occupied[axis][b]++;
   // Оставляем промежуток и на соседних дорожках с почти совпадающими координатами.
   const line=axis===0?ys:xs,index=axis===0?Math.floor(edge/cols):edge%cols,stride=axis===0?cols:1;
   for(const sign of [-1,1])for(let j=index+sign;j>=0&&j<line.length&&Math.abs(line[j]-line[index])<2.25;j+=sign)usage[axis][edge+(j-index)*stride]++;
}
  const pts=[];
  for(const pair of [lead.source,...steps.map(coord),lead.pin]){
   const p=pair.map(round);
   const b=pts[pts.length-1],a=pts[pts.length-2];
   if(b&&Math.hypot(p[0]-b[0],p[1]-b[1])<.002)continue;
   if(a&&((Math.abs(a[0]-b[0])<.002&&Math.abs(b[0]-p[0])<.002)||(Math.abs(a[1]-b[1])<.002&&Math.abs(b[1]-p[1])<.002)))pts.pop();
   pts.push(p);
  }
  // Радиус ограничивается соседними прямыми участками.
  results.set(lead,pts.map((p,i)=>[...p,i>0&&i<pts.length-1?Math.min(4,Math.hypot(p[0]-pts[i-1][0],p[1]-pts[i-1][1])/2,Math.hypot(p[0]-pts[i+1][0],p[1]-pts[i+1][1])/2):0]));
 }
 return leads.map(lead=>({...lead,vertices:results.get(lead)}));
}
function roundedBoxPath(vertices){
 const toward=(a,b,r)=>[a[0]+Math.sign(b[0]-a[0])*r,a[1]+Math.sign(b[1]-a[1])*r].map(q=>+q.toFixed(3)).join(' ');
 let path='M'+vertices[0].slice(0,2).join(' ');
 for(let i=1;i<vertices.length-1;i++){
  const p=vertices[i],r=p[2];
  path+='L'+toward(p,vertices[i-1],r)+'Q'+p.slice(0,2).join(' ')+' '+toward(p,vertices[i+1],r);
 }
 return path+'L'+vertices[vertices.length-1].slice(0,2).join(' ');
}

function boxAssembly(box,branches,banks){
 const model=boxModel(branches,banks),fit=boxEntries(box,branches,model);
 if(!fit)return null;
 const {w,h,holes,ids}=fit,margin=24,ink='#243941',orange='#f18832';
 const targets=new Map(),bodies=[],faces=[],refs=[],leads=[],obstacles=[];
 const count=banks.length+branches.filter(b=>b.isolated).length;
 const slotWidth=n=>Math.max(13,8+(n-1)*5.6);
 const widest=Math.max(18,...banks.map(b=>slotWidth(b.leads.length)));
 const cols=Math.max(1,Math.min(count,4,Math.floor((w-30)/(widest+4))));
 const rows=Math.max(1,Math.ceil(count/cols));
 const center=i=>[18+(i%cols+.5)*(w-36)/cols,18+(Math.floor(i/cols)+.5)*(h-36)/rows];
 const groupWire=(id,path,signal)=>'<g data-box-cable="'+id+'">'+P(path,'#475456',2.1)+P(path,wireSignalColor(signal),1.65)+(signal==='PE'?P(path,'#f4d145',.9,'2 1.5'):'')+'</g>';
 for(const [i,bank] of banks.entries()){
  const [cx,cy]=center(i),n=bank.leads.length,width=slotWidth(n),top=cy-9.3,left=cx-width/2;
  const bottom=top+18.6;
  obstacles.push([left-1.7,top-6.5,left+width+1.7,bottom+1.7]);
  // Жилы входят общим пучком в один торец трубчатой гильзы.
  const mouth=top+15,bodyWidth=Math.max(7,3+n*1.2);
  for(let k=0;k<n;k++){
   const x=cx+(k-(n-1)/2)*5.6,entry=cx+(k-(n-1)/2)*1.25;
   const fan='M'+x+' '+bottom+'Q'+x+' '+(bottom-2)+' '+entry+' '+mouth+'V'+(top+11);
   bodies.push(P(fan,wireSignalColor(bank.signal),1.3)+(bank.signal==='PE'?P(fan,'#f4d145',.65,'1.2 1'):''));
   targets.set(bank.id+'/'+k,[x,bottom]);
  }
  bodies.push('<g data-crimp-sleeve="'+bank.id+'">'+R(cx-bodyWidth/2-1.3,top-2,bodyWidth+2.6,19,'#d6e6df','#8aa69b',.45,3)+
   R(cx-bodyWidth/2,top,bodyWidth,13,'#aab8ba','#62777c',.6,2)+
   P('M'+(cx-bodyWidth/2+1.3)+' '+(top+2)+'v9','#edf5f5',1)+
   '<path d="M'+(cx-bodyWidth/2)+' '+(top+5)+'l2 1.5v2l-2 1.5m'+bodyWidth+' -5l-2 1.5v2l2 1.5" fill="none" stroke="#61757b" stroke-width=".65"/>'+
   '<ellipse cx="'+cx+'" cy="'+(top+13)+'" rx="'+(bodyWidth/2)+'" ry="1" fill="#52656b" stroke="#cbd9d9" stroke-width=".4"/></g>');
  faces.push(T(cx,top-1.6,'Г'+bank.id+' · '+bank.signal.split(' ')[0],4.1,ink));
  refs.push('Г'+bank.id+' · '+bank.signal+' · '+n+' жил · ГМЛ-П (типоразмер уточнить)');
 }
 const seen=new Map();
 for(const bank of banks)bank.leads.forEach((lead,k)=>{
  const [x,y]=targets.get(bank.id+'/'+k);
  if(lead.startsWith('Перемычка к W')){
   const next=banks.find(b=>b.id===Number(lead.split('W').pop())),slot=next.leads.indexOf('Перемычка от W'+bank.id);
   const pin=targets.get(next.id+'/'+slot);addLead('jumper',[x,y],0,1,pin,bank.signal,'W'+bank.id+' → W'+next.id);return;
  }
  if(lead.startsWith('Перемычка от W'))return;
  const key=bank.signal+'|'+lead,occ=seen.get(key)||0;
  const candidates=branches.map((b,j)=>b.name===lead&&b.signals?.includes(bank.signal)?j:-1).filter(j=>j>=0);
  const j=candidates[occ];seen.set(key,occ+1);if(j===undefined)throw Error('Нет кабеля '+lead);
  drawLead(j,x,y,bank.signal);
 });
 function drawLead(j,x,y,signal){
  const p=holes[ids[j]],b=branches[j],signals=b.isolated?['L','N','PE']:b.signals;
  const offset=(signals.indexOf(signal)-(signals.length-1)/2)*1.9;
  const source=[p.x-9*p.nx+offset*p.ny,p.y-9*p.ny-offset*p.nx];
  addLead(j,source,-p.nx,-p.ny,[x,y],signal,'К'+(j+1)+' · '+signal);
 }
 function addLead(id,source,dx,dy,pin,signal,label){
  const start=[source[0]+4*dx,source[1]+4*dy],end=[pin[0],pin[1]+5];
  leads.push({id,source,start,end,pin,signal,label,direction:dx>0?0:dy>0?1:dx<0?2:3,estimate:Math.abs(start[0]-end[0])+Math.abs(start[1]-end[1])});
 }
 let next=banks.length;
 branches.forEach((b,j)=>{if(!b.isolated)return;const [cx,cy]=center(next++);['L','N','PE'].forEach((sig,k)=>{
  const x=cx+(k-1)*7;obstacles.push([x-2.9,cy-5,x+2.9,cy+5]);drawLead(j,x,cy+4,sig);bodies.push(R(x-2.2,cy-4,4.4,8,'#e7ecec',ink,.5,1));
 });refs.push('К'+(j+1)+' · три изолированных конца');});
 for(const i of ids){
  const p=holes[i],x=p.x-4.5*p.nx,y=p.y-4.5*p.ny;
  obstacles.push([x-5.5,y-5.5,x+5.5,y+5.5]);
 }
 const layout=routeBoxLeads(w,h,obstacles,leads);
 const wires=layout.map(l=>{
  const [x,y]=l.start,offset=l.signal==='PE'?3:l.signal==='N'?0:-3;
  const loop='M'+x+' '+y+'v'+(7+offset)+'q0 3 3 3h5q3 0 3 -3v-4q0 -3 -3 -3h-5q-3 0 -3 3';
  return groupWire(l.id,loop,l.signal)+groupWire(l.id,roundedBoxPath(l.vertices),l.signal);
 });
 const ports=[];
 holes.forEach((p,i)=>{
  const j=ids.indexOf(i),hor=p.nx!==0;
  if(j<0){ports.push(R(p.x-(hor?1.5:6),p.y-(hor?6:1.5),hor?3:12,hor?12:3,'#e1e8e9','#8e9e9e',.5,1));return}
  const cx=p.x-p.nx*2,cy=p.y-p.ny*2;
  const sleeveWidth=Math.max(7,(branches[j].signals?.length||3)*1.9+1);
  const gland=R(p.x-(hor?3.8:8),p.y-(hor?8:3.8),hor?7.6:16,hor?16:7.6,'#ccd4cf','#7f8c87',.6,2.5);
  const sheath=R(cx-(hor?7:sleeveWidth/2),cy-(hor?sleeveWidth/2:7),hor?14:sleeveWidth,hor?sleeveWidth:14,'#49575b','#2f3d40',.45,1.1);
  ports.push('<g data-box-cable="'+j+'">'+gland+sheath+T(p.x+15*p.nx,p.y+13*p.ny+1.9,'К'+(j+1),5.8,ink)+'</g>');
 });
 const screws=[[6,6],[6,h-6],[w-6,6],[w-6,h-6]].map(([x,y])=>'<g>'+circ(x,y,3.5,'#e6eae5','#9da8a0',.55)+circ(x,y,1.6,'#68756e','#f5f7f2',.45)+'</g>').join('');
 const housing='<g>'+R(0,0,w,h,'#d7ded8','#677770',1.1,5)+R(2,2,w-4,h-4,'#aeb8af','#f7f8f4',.75,4)+R(4.5,4.5,w-9,h-9,'#e6eae4','#98a59c',.6,3.2)+'</g>';
 const svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="'+[-margin,-margin,w+2*margin,h+2*margin].join(' ')+'" width="100%" role="img" aria-label="Компоновка '+box.name+'">'+housing+screws+wires.join('')+ports.join('')+bodies.join('')+faces.join('')+'</svg>';
 return {model,svg,refs,sides:ids.map(i=>holes[i].side),w,h,layout};
}

function junctionInterior(box,branches,banks){
 const a=boxAssembly(box,branches,banks);
 const scheme=junctionConnectionScheme(box,branches,banks);
 const filter=branches.length>1?'<label>Проследить кабель <select data-box-filter><option value="all">Все кабели</option>'+branches.map((b,i)=>'<option value="'+i+'">'+esc(typ('К'+(i+1)+' · '+b.name))+'</option>').join('')+'</select></label>':'';
 const key=branches.map((b,i)=>'<div><b>К'+(i+1)+'</b> · '+(a?a.sides[i]+' · ':'')+esc(typ(b.name))+(b.isolated?' · концы изолированы':'')+'</div>').join('');
 if(!a)return '<section class="junction-inside"><h3>Схема соединений</h3>'+filter+scheme+key+'</section>';
 const m=a.model;
 const buttons='<div class="box-views" role="group" aria-label="Вид коробки"><button type="button" data-box-view="case" aria-pressed="true">Раскладка в корпусе</button><button type="button" data-box-view="scheme" aria-pressed="false">Схема соединений</button></div>';
 const physical='<div data-box-drawing="case">'+para(Math.max(m.w,m.h)+' × '+Math.min(m.w,m.h)+' × '+m.d+' мм · вид со снятой крышкой, север сверху.')+a.svg+para('Ремонтные петли показаны условно. Запас — 25 см кабеля на каждый конец в коробке; после сборки не менее 10 см свободной жилы сверх подхода. Изоляция гильзы показана раскрытой для чтения схемы.')+para(a.refs.join(' / '))+'<a href="https://www.ozon.by/search/?text='+encodeURIComponent("Greenel "+m.sku)+'" target="_blank" rel="noopener">Найти Greenel '+m.sku+' на Ozon</a>'+para('Поиск по точному артикулу. Прямая карточка, цена и доставка в Беларусь пока не подтверждены.')+para('Габарит корпуса в масштабе. Гильзы, изоляция и ремонтные петли показаны условно. Проверка вместимости с реальным запасом жил ещё требуется. Проверьте посадку вводной муфты, изгибы и доступ к гильзам и ремонтным петлям на образце. Крышка должна быть доступна после зашивки.')+'</div>';
 return '<section class="junction-inside"><h3>'+box.name+' · Greenel '+m.sku+'</h3>'+buttons+filter+physical+'<div data-box-drawing="scheme" hidden>'+scheme+'</div>'+key+'</section>';
}
function junctionConnectionScheme(box,branches,banks){
 const margin=23,portX=242,isolated=branches.filter(b=>b.isolated);
 let nextY=31;
 const positions=banks.map(bank=>{
  const slots=bank.leads.length,y=nextY;
  nextY+=slots*10+29;return {bank,slots,y};
 });
 const capStart=nextY+4,height=Math.max(nextY+isolated.length*50+18,branches.length*45+42,120);
 let ports='',bodies='',wires='';
 const label=(x,y,str,size,color)=>T(x,y,str,size,color);
 const portY=(pos,i)=>pos.y+12+10*i;
 function wire(path,signal,id){
  const color=wireSignalColor(signal);
  return '<g data-box-cable="'+id+'">'+P(path,'#202a2d',4.1)+P(path,color,2.4)+(signal==='PE'?P(path,'#ffe37e',1.1,'4 3'):'')+'</g>';
 }
 branches.forEach((b,i)=>{
  const y=margin+(height-2*margin)*(i+.5)/branches.length;
  const targets=[];
  for(const pos of positions){
   if(!b.signals?.includes(pos.bank.signal))continue;
   const siblings=branches.slice(0,i).filter(other=>other.name===b.name&&other.signals?.includes(pos.bank.signal)).length;
   const matches=positions.filter(other=>other.bank.signal===pos.bank.signal).flatMap(other=>other.bank.leads.map((name,k)=>({name,k,other}))).filter(t=>t.name===b.name);
   const target=matches[siblings];
   if(target?.other===pos)targets.push({y:portY(pos,target.k),signal:pos.bank.signal});
  }
  if(b.isolated)['L','N','PE'].forEach((signal,k)=>{
   const cy=capStart+isolated.indexOf(b)*50+k*12;
   targets.push({y:cy,signal});bodies+=R(portX,cy-3,10,6,'#647178','#b9c5ca',.8,2)+label(portX+31,cy+3,signal,8.5,'#e6ecee');
  });
  ports+='<g data-box-cable="'+i+'">'+R(13,y-5,40,10,'#64737b','#a6b4ba',1,2)+R(25,y-8,8,16,'#334349','#92a3aa',1,2)+label(58,y-9,'К'+(i+1),10,'#f1f2f0')+'</g>';
  targets.forEach((target,k)=>{
   const sy=y+2*(k-(targets.length-1)/2);
   const path='M50 '+sy+' C96 '+sy+' 135 '+target.y+' '+portX+' '+target.y;
   wires+=wire(path,target.signal,i);
  });
 });
 for(const pos of positions){
  const {bank,y,slots}=pos;
  const cy=y+12+(slots-1)*5;
  bodies+=label(267,y-3,'Г'+bank.id+' · '+bank.signal,9.5,'#f0e6d6');
  for(let k=0;k<slots;k++){
   const py=portY(pos,k),entry=cy+(k-(slots-1)/2)*1.6;
   const fan='M'+portX+' '+py+'C'+(portX+10)+' '+py+' '+(portX+16)+' '+entry+' '+(portX+26)+' '+entry;
   bodies+=P(fan,wireSignalColor(bank.signal),2.1)+(bank.signal==='PE'?P(fan,'#ffe37e',.9,'3 2'):'')+
    label(portX-6,py+2.5,String(k+1),7,'#dce5e6');
  }
  bodies+='<g data-crimp-sleeve="'+bank.id+'">'+R(portX+19,cy-8,41,16,'#304a42','#97b4a7',.7,6)+
   R(portX+23,cy-6,31,12,'#a4b5b9','#e0eeee',.9,4)+
   P('M'+(portX+29)+' '+(cy-4)+'h17','#f4ffff',1.2)+
   '<path d="M'+(portX+36)+' '+(cy-6)+'l-2 3v6l2 3m8 -12l2 3v6l-2 3" fill="none" stroke="#60787e" stroke-width="1"/>'+
   '<ellipse cx="'+(portX+23)+'" cy="'+cy+'" rx="1.6" ry="5" fill="#4e666c" stroke="#ccdede" stroke-width=".6"/></g>';
  for(let k=0;k<slots;k++){
   const py=portY(pos,k),lead=bank.leads[k];

   if(lead?.startsWith('Перемычка к W')){
    const next=positions.find(p=>p.bank.id===Number(lead.split('W').pop()));
    const j=next.bank.leads.indexOf('Перемычка от W'+bank.id),ey=portY(next,j);
    wires+=wire('M'+portX+' '+py+'h-13q-4 0 -4 4V'+(ey-4)+'q0 4 4 4h13',bank.signal,'jumper');
   }
  }
 }
 return '<svg width="100%" viewBox="0 0 324 '+height+'" role="img" aria-label="'+esc('Схема соединений '+box.name)+'">'+
 R(0,0,324,height,'#192124','none',0,7)+R(26,8,289,height-16,'#293338','#9baab0',2,9)+
 [[36,18],[304,18],[36,height-18],[304,height-18]].map(([x,y])=>circ(x,y,2.4,'#435056','#829095',.8)).join('')+wires+ports+bodies+'</svg>';
}
document.addEventListener('click',e=>{
 const button=e.target.closest('[data-box-view]');
 if(!button)return;
 const section=button.closest('.junction-inside'),view=button.dataset.boxView;
 for(const choice of section.querySelectorAll('[data-box-view]'))choice.setAttribute('aria-pressed',String(choice===button));
 for(const drawing of section.querySelectorAll('[data-box-drawing]'))drawing.hidden=drawing.dataset.boxDrawing!==view;
});
document.addEventListener('change',e=>{
 if(!e.target.matches('[data-box-filter]'))return;
 const value=e.target.value;
 for(const part of e.target.closest('.junction-inside').querySelectorAll('[data-box-cable]'))part.style.opacity=value==='all'||part.dataset.boxCable===value?'1':'.15';
});
function crimpDrawing(signal,color,bank){
 const rows=bank.leads.map((name,i)=>'<div>'+line('Жила '+(i+1),name.replace(/W(\d+)/g,'Г$1'))+'</div>').join('');
 return '<div class="wago-bank" data-crimp="'+bank.id+'"><b>Г'+bank.id+' · '+esc(signal)+'</b>'+para(bank.leads.length+' жил в одной гильзе ГМЛ-П. Типоразмер и матрицу подтвердить по составу жил и таблице КВТ.')+rows+'</div>';
}
