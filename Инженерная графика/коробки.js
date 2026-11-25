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
  const terminal=n=>{
   if(n==='N')return 'Нейтраль';
   if(n==='PE')return socket?'Защитный контакт':'Защитная жила¹';
   if(n==='L')return lamp?.t==='fan'?'Постоянное питание²':sw?'Питание выключателя':'Питание';
   if(n.startsWith('T'))return 'Связь проходной пары';
   return sw?'Выход на освещение':lamp?.t==='fan'?'Управление²':'Питание от выключателя';
  };
  let body=line('Кабель приходит от',source?.name||'Уточнить по трассе');
  if(source?.type==='Распаечные коробки')body+='<button type="button" class="action" data-connection-box="'+el.indexOf(source)+'">Соединители WAGO в '+esc(source.name)+'</button>';
  const rows=signals.map((n,i)=>{
   const y=18+26*i,color=n==='PE'?'#71cc92':n==='N'?'#74baff':n==='L'?'#db9561':'#e2bc70';
   return T(5,y+3,n,11,color).replace('text-anchor="middle"','text-anchor="start"')+P('M83 '+y+'h43',color,2.8)+(n==='PE'?P('M83 '+y+'h43','#ffdc68',1.3,'4 3'):'')+circ(129,y,3,'#263038',color,1.6)+T(141,y+3,terminal(n),10,'#dfe7eb').replace('text-anchor="middle"','text-anchor="start"');
  }).join('');
  body+='<svg role="img" aria-label="Назначение жил в выбранной точке" viewBox="0 0 295 '+(signals.length*26+14)+'" width="100%">'+rows+'</svg>';
  if(socket&&socketWays[socket.t])body+=line('Блок на стене',socketFacts(socket).block+' · '+socketFacts(socket).zone);
  if(sw)body+=line('Управляет',sw.to.map(id=>id+' · '+el[1+SOCK.length+LIGHT.findIndex(l=>l.id===id)].name).join(', '));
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
 const reserve=p.extension&&!futureStage;
 let drawing=box?junctionDiagram(p):deviceConnections(p);
 if(reserve)drawing+=card('Окончание резерва','До пристройки',para('Отдельный изолированный конец для каждой жилы. Состав кабеля освещения уточняется по схеме управления.')+
  '<svg width="100%" viewBox="0 0 265 78" role="img" aria-label="Три раздельных изолированных конца">'+['L','N','PE'].map((n,i)=>T(25,18+i*23,n,11,'#dce9ea')+P('M40 '+(14+i*23)+'h145',['#c79463','#6db2e7','#89cb99'][i],3)+R(180,8+i*23,29,12,'#5a626b','#c9ced1',1,3)).join('')+'</svg>');
 dialog.innerHTML='<div class="connection-body"><header><div><small>'+esc(typ(p.r))+'</small><h2 id="connection-title">'+esc(typ(p.name))+'</h2></div><button type="button" data-close-connection autofocus aria-label="Закрыть схему">Закрыть ×</button></header>'+
  line('От чистого пола · эскиз',fmt(cableHeight(p)*100,1)+' см')+line('До чего измерять',ref)+drawing+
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
   line('Кабель приходит от',incoming.from.name)+line('Питание резерва','Жилы ветви изолированы по отдельности')+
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
 const colors=id=>id==='N'?'#74baff':id==='PE'?'#8adb99':id==='L'?'#d29568':id.startsWith('T')?'#ada3dc':'#f1c672';
 let number=0;
 const connectors=active.map(signal=>{
  const leads=branches.filter(b=>b.signals.includes(signal)).map(b=>b.name);
  const banks=[];
  while(leads.length>5){
   const next=number+2;
   banks.push({id:++number,leads:[...leads.splice(0,4),'Перемычка к W'+next]});
   leads.unshift('Перемычка от W'+number);
  }
  banks.push({id:++number,leads});
  return banks.map(bank=>wagoDrawing(signal,colors(signal),bank)).join('');
 }).join('');
 return card('Соединения жил',box.name+' · Л'+group,connectors+
 para('Одна строка соответствует одной жиле и одному гнезду. Оранжевым показаны рычаги. L — фаза, N — нейтраль, PE — защитная жила. Перемычки связывают только соединители одной цепи.')+
 (active.some(n=>n.includes('′')||n.startsWith('T'))?para('L′ обозначает выход выключателя к указанным светильникам. T1 и T2 — две связи проходных выключателей. Питание и управление вентилятором уточняются по его паспорту.'):'')+
 (!futureStage&&runs.some(r=>r.from===box&&r.to.extension)?para('От этой коробки проложен отдельный резервный кабель освещения к РК-19. До пристройки его жилы изолированы отдельно от рабочих соединений спальни.'):'')+
 para('Это функциональный эскиз. Способ соединения, число жил в кабеле и допустимую комплектацию зажимов уточняют до монтажа.'));
}
function wagoDrawing(signal,color,bank){
 const n=bank.leads.length,slots=n<=2?2:n<=3?3:5,sku='221-41'+slots;
 const h=slots*19+12;
 const rows=Array.from({length:slots},(_,i)=>{
  const y=16+i*19,name=bank.leads[i];
  const wire=name?P('M9 '+y+'H41',color,2.6)+(signal==='PE'?P('M9 '+y+'H41','#ffdf76',1,'4 3'):''):'';
  return wire+circ(40,y,3.3,'#242b30',name?color:'#73818a',1.3)+R(52,y-5,16,10,'#ef954a','#ffbf82',.8,2)+T(80,y+3,String(i+1),9,'#fff')+
   '<text x="102" y="'+(y+3)+'" font-family="system-ui" font-size="10" fill="'+(name?'#e5ecef':'#a4afb5')+'">'+esc(typ(name||'Свободно'))+'</text>';
 }).join('');
 return '<div class="wago-bank" data-wago="'+sku+'" data-signal="'+esc(signal)+'"><div><b>W'+bank.id+' · '+esc(signal)+'</b> <a target="_blank" rel="noopener" href="https://www.wago.com/global/p/'+sku+'">WAGO '+sku+'</a></div><svg width="100%" viewBox="0 0 280 '+h+'" role="img" aria-label="'+esc('W'+bank.id+' · '+signal+', занято '+n+' из '+slots)+'">'+R(33,4,56,h-7,'#415057','#a4b2b8',1.3,4)+rows+'</svg></div>';
}
