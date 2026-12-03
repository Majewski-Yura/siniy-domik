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
 return para('Для ответвлений новых медных жил в доступных распаечных коробках выбраны рычажные WAGO 221. Для каждой электрически общей группы жил нужен отдельный соединитель. Все гнёзда одного соединителя связаны между собой. Фаза, нейтраль и защитный проводник получают отдельные соединители. Нейтрали разных дифавтоматов держат раздельно.')+
 para('Артикул выбирают по числу и типу жил, их сечению и расчётному току. На каждое гнездо приходится одна жила. Для установки понадобятся стриппер и маркировка. Длину зачистки проверяют на корпусе или в паспорте выбранного соединителя.')+
 para('На розетках, выключателях, светильниках и в автоматах используют штатные клеммы по паспорту аппарата. Для гибкой жилы на клемме щита может потребоваться наконечник НШВИ — его выбирают по паспорту клеммы. Л17 от щита до фасада предусмотрена цельным кабелем. Соединения на фасаде размещают в корпусе с защитой, соответствующей воде и условиям установки.')+
 '<a href="https://www.wago.com/gb/products/electrical-interconnections/discover-installation-terminal-blocks-and-connectors/221" target="_blank" rel="noopener">Соединители WAGO 221 ↗</a>';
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
  if(source?.type==='Распаечные коробки')body+='<button type="button" class="action" data-connection-box="'+el.indexOf(source)+'">Соединители WAGO в '+esc(source.name)+'</button>';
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
 const table=connectors.map(bank=>wagoDrawing(bank.signal,wireSignalColor(bank.signal),bank)).join('');
 return card('Соединения жил',box.name+' · Л'+group,junctionInterior(box,branches,connectors)+
 '<details><summary>Гнёзда и артикулы соединителей</summary>'+table+'</details>'+
 para('Одна строка соответствует одной жиле и одному гнезду. Оранжевым показаны рычаги. L — фаза, N — нейтраль, PE — защитная жила. Перемычки связывают только соединители одной цепи.')+
 (active.some(n=>n.includes('′')||n.startsWith('T'))?para('L′ обозначает выход выключателя к указанным светильникам. T1 и T2 — две связи проходных выключателей. Питание и управление вентилятором уточняются по его паспорту.'):'')+
 (!futureStage&&runs.some(r=>r.from===box&&r.to.extension)?para('От этой коробки проложен отдельный резервный кабель освещения к РК-19. До пристройки его жилы изолированы отдельно от рабочих соединений спальни.'):'')+
 para('Это функциональный эскиз. Способ соединения, число жил в кабеле и допустимую комплектацию зажимов уточняют до монтажа.'));
}
function wireSignalColor(id){
 return id==='N'?'#74baff':id==='PE'?'#8adb99':id==='L'?'#d29568':id.startsWith('T')?'#ada3dc':'#f1c672';
}
function connectorSlots(n){return n<=2?2:n<=3?3:5}
function junctionInterior(box,branches,banks){
 const margin=23,portX=242,isolated=branches.filter(b=>b.isolated);
 let nextY=31;
 const positions=banks.map(bank=>{
  const slots=connectorSlots(bank.leads.length),y=nextY;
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
  for(const pos of positions)pos.bank.leads.forEach((name,k)=>{if(name===b.name)targets.push({y:portY(pos,k),signal:pos.bank.signal})});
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
  bodies+=label(267,y-3,'W'+bank.id+' · '+bank.signal,9.5,'#f0e6d6')+R(portX,y+4,48,slots*10+5,'#47545a','#a5b3b7',1.2,3);
  for(let k=0;k<slots;k++){
   const py=portY(pos,k),lead=bank.leads[k];
   bodies+=circ(portX,py,2.5,'#222b30',lead?wireSignalColor(bank.signal):'#6c7980',1)+R(portX+8,py-3,10,6,'#e58c42','#ffbc7b',.6,1.2)+label(portX+32,py+2.7,String(k+1),8,'#e8eeee');
   if(lead?.startsWith('Перемычка к W')){
    const next=positions.find(p=>p.bank.id===Number(lead.split('W').pop()));
    const j=next.bank.leads.indexOf('Перемычка от W'+bank.id),ey=portY(next,j);
    wires+=wire('M'+portX+' '+py+'h-13q-4 0 -4 4V'+(ey-4)+'q0 4 4 4h13',bank.signal,'jumper');
   }
  }
 }
 const filter=branches.length>1?'<label>Проследить кабель <select data-box-filter aria-label="Проследить кабель"><option value="all">Все кабели</option>'+branches.map((b,i)=>'<option value="'+i+'">'+esc(typ('К'+(i+1)+' · '+b.name))+'</option>').join('')+'</select></label>':'';
 const key=branches.map((b,i)=>'<div><b>К'+(i+1)+'</b> · '+esc(typ(b.name))+(b.isolated?' · концы изолированы':'')+'</div>').join('');
 return '<section class="junction-inside"><h3>Вид со снятой крышкой</h3>'+filter+'<svg width="100%" viewBox="0 0 324 '+height+'" role="img" aria-label="'+esc('Внутри '+box.name+' · кабели и места подключения жил')+'">'+
 R(0,0,324,height,'#192124','none',0,7)+R(26,8,289,height-16,'#293338','#9baab0',2,9)+
 [[36,18],[304,18],[36,height-18],[304,height-18]].map(([x,y])=>circ(x,y,2.4,'#435056','#829095',.8)).join('')+wires+ports+bodies+'</svg>'+key+
 para('Положение вводов и клемм внутри корпуса эскизное. Размер коробки и запас места для изгиба жил уточните при примерке.')+'</section>';
}
document.addEventListener('change',e=>{
 if(!e.target.matches('[data-box-filter]'))return;
 const value=e.target.value;
 for(const part of e.target.closest('.junction-inside').querySelectorAll('[data-box-cable]'))part.style.opacity=value==='all'||part.dataset.boxCable===value?'1':'.15';
});
function wagoDrawing(signal,color,bank){
 const n=bank.leads.length,slots=connectorSlots(n),sku='221-41'+slots;
 const labels=Array.from({length:slots},(_,i)=>{
  const lines=[''];
  for(const word of typ(bank.leads[i]||'Свободно').split(' ')){
   const last=lines.length-1,joined=lines[last]?lines[last]+' '+word:word;
   if(lines[last]&&joined.length>27)lines.push(word);else lines[last]=joined;
  }
  return lines;
 });
 const heights=labels.map(lines=>Math.max(19,lines.length*12+4));
 const h=heights.reduce((sum,height)=>sum+height,12);let top=6;
 const rows=Array.from({length:slots},(_,i)=>{
  const y=top+heights[i]/2,name=bank.leads[i];top+=heights[i];
  const wire=name?P('M9 '+y+'H41',color,2.6)+(signal==='PE'?P('M9 '+y+'H41','#ffdf76',1,'4 3'):''):'';
  return wire+circ(40,y,3.3,'#242b30',name?color:'#73818a',1.3)+R(52,y-5,16,10,'#ef954a','#ffbf82',.8,2)+T(80,y+3,String(i+1),9,'#fff')+
   '<text x="102" y="'+(y+3)+'" font-family="system-ui" font-size="10" fill="'+(name?'#e5ecef':'#a4afb5')+'">'+labels[i].map((part,k)=>'<tspan x="102" y="'+(y+3+12*(k-(labels[i].length-1)/2))+'">'+esc(part)+'</tspan>').join('')+'</text>';
 }).join('');
 return '<div class="wago-bank" data-wago="'+sku+'" data-signal="'+esc(signal)+'"><div><b>W'+bank.id+' · '+esc(signal)+'</b> <a target="_blank" rel="noopener" href="https://www.wago.com/global/p/'+sku+'">WAGO '+sku+'</a></div><svg width="100%" viewBox="0 0 280 '+h+'" role="img" aria-label="'+esc('W'+bank.id+' · '+signal+', занято '+n+' из '+slots)+'">'+R(33,4,56,h-7,'#415057','#a4b2b8',1.3,4)+rows+'</svg></div>';
}
