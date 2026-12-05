// Функциональные связи жил. Обозначения цепей сохраняются на границах коробок.
const switchedSets=[['L6','L7'],['L9','L10']];
const lightSignal=id=>(switchedSets.find(s=>s.includes(id))||[id]).join('/');
document.addEventListener('keydown',e=>{
 const point=e.target.closest('svg [data-select]');
 if(point&&section==='electric'&&!ruler.active&&['Enter',' '].includes(e.key)){
  e.preventDefault();e.stopImmediatePropagation();point.dispatchEvent(new MouseEvent('click',{bubbles:true}));
 }
},true);
const wagoSlots=n=>n<=2?2:n<=3?3:5;
const wagoSku=n=>'221-41'+wagoSlots(n);
const wagoUrls={'221-412':'https://www.ozon.ru/product/3465504654/','221-413':'https://www.ozon.ru/product/3116684731/','221-415':'https://www.ozon.ru/product/4423594939/'};
function connectionMethodGuide(){return para('В коробках применены рычажные соединители WAGO 221-412, 221-413 и 221-415 на 2, 3 и 5 жил. Один порт — одна медная жила. L, N и PE соединяют раздельно; нейтрали разных дифавтоматов не объединяют.')+para('Для серии 221 до 4 мм² длина зачистки 11 мм; сверить маркировку корпуса и паспорт выбранного артикула. Поднять рычаг, вставить прямую зачищенную жилу до упора, опустить рычаг и проверить удержание. Не оставлять оголённую медь снаружи. Оставить проектный запас кабеля 25 см от ввода; коробки сохранять доступными после отделки.')+para('Стриппер снимает изоляцию без надреза меди; кабелерез даёт ровный срез. Пресс и термоусадка для этих соединений не нужны. Перед включением электрик проверяет изоляцию, защитный проводник и защиту линий.')+'<a href="https://www.wago.com/global/p/221-415" target="_blank" rel="noopener">WAGO 221-415 · изготовитель</a>';}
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
   if(n==='L')return lamp?.localSwitch?'Постоянная фаза к бра':lamp?.t==='fan'?'Постоянное питание²':sw?'Питание выключателя':'Питание';
   if(n.startsWith('T'))return 'Связь проходной пары';
   return pair?(sw?'Выход на розетку':'Фаза от выключателя'):sw?'Выход на освещение':lamp?.t==='fan'?'Управление²':'Питание от выключателя';
  };
  let body=line('Кабель приходит от',source?.name||'Уточнить по трассе');
  if(source?.type==='Распаечные коробки')body+='<button type="button" class="action" data-connection-box="'+el.indexOf(source)+'">Клеммы в '+esc(source.name)+'</button>';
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
  if(lamp?.localSwitch)body+=line('Управление','Встроенный шнурковый выключатель на бра');
  else if(lamp)body+=line('Управление',SW.flatMap((s,i)=>s.to.includes(lamp.id)?[switchPoints[i].name+' · '+s.r]:[]).join(', ')||'По паспорту прибора');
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
  if(light&&n>=0){terminal(light.localSwitch?'L':'L′ '+lightSignal(light.id),to);if(light.t==='fan')terminal('L',to)}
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
 const verified=para('Соединители WAGO подобраны по числу жил с учётом перемычек. В РК-11 цепи L, N и PE распределены на пары соединителей; перемычки не связывают разные цепи.');
 return card('Соединения жил',box.name+' · Л'+group,verified+junctionInterior(box,branches,connectors)+
 '<details><summary>Состав каждого WAGO</summary>'+table+'</details>'+
 para('Одна строка — один отдельный порт WAGO. Оранжевым показаны рычаги; свободный порт не соединён с кабелем. L — фаза, N — нейтраль, PE — защитная жила. Перемычки связывают только соединители одной цепи.')+
 (active.some(n=>n.includes('′')||n.startsWith('T'))?para('L′ обозначает выход выключателя к указанным светильникам. T1 и T2 — две связи проходных выключателей. Питание и управление вентилятором уточняются по его паспорту.'):'')+
 (!futureStage&&runs.some(r=>r.from===box&&r.to.extension)?para('От этой коробки проложен отдельный резервный кабель освещения к РК-19. До пристройки его жилы изолированы отдельно от рабочих соединений спальни.'):'')+
 para('Это функциональный эскиз. Способ соединения, число жил в кабеле и допустимую комплектацию зажимов уточняют до монтажа.'));
}
function wireSignalColor(id){
 return id==='N'?'#74baff':id==='PE'?'#8adb99':id==='L'?'#d29568':id.startsWith('T')?'#ada3dc':'#f1c672';
}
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
function junctionInterior(box,branches,banks){
 const model=boxModel(branches,banks);
 const scheme=junctionConnectionScheme(box,branches,banks);
 const filter=branches.length>1?'<label>Проследить кабель <select data-box-filter><option value="all">Все кабели</option>'+branches.map((b,i)=>'<option value="'+i+'">'+esc(typ('К'+(i+1)+' · '+b.name))+'</option>').join('')+'</select></label>':'';
 const key=branches.map((b,i)=>'<div><b>К'+(i+1)+'</b> · '+esc(typ(b.name))+(b.isolated?' · концы изолированы':'')+'</div>').join('');
 return '<section class="junction-inside"><h3>'+box.name+' · схема соединений</h3>'+filter+scheme+key+
 para('Схема показывает электрические связи жил и WAGO. Положение кабелей на рисунке условное. Проектный запас — 25 см на каждый конец кабеля в коробке; ремонтную петлю и вместимость проверить на образце.')+
 para('Корпус-кандидат: Greenel '+model.sku+' · '+model.w+' × '+model.h+' × '+model.d+' мм. Стороны вводов уточнить по трассам на плане.')+
 para('Карточка корпуса уточняется; поисковая ссылка не используется.')+'</section>';
}
function junctionConnectionScheme(box,branches,banks){
 const schemeColor=id=>id==='N'?'#1673b7':id==='PE'?'#208447':id==='L'?'#a45e31':id.startsWith('T')?'#7862a8':'#a47213';
 const margin=23,portX=242,isolated=branches.filter(b=>b.isolated);
 let nextY=31;
 const positions=banks.map(bank=>{
  const slots=wagoSlots(bank.leads.length),y=nextY;
  nextY+=slots*10+29;return {bank,slots,y};
 });
 const capStart=nextY+4,height=Math.max(nextY+isolated.length*50+18,branches.length*45+42,120);
 let ports='',bodies='',wires='';
 const label=(x,y,str,size,color)=>T(x,y,str,size,color);
 const portY=(pos,i)=>pos.y+12+10*i;
 function wire(path,signal,id){
  const color=schemeColor(signal);
  return '<g data-box-cable="'+id+'">'+P(path,'#fff',4.1)+P(path,color,2.4)+(signal==='PE'?P(path,'#f4d12b',1.1,'4 3'):'')+'</g>';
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
   targets.push({y:cy,signal});bodies+=R(portX,cy-3,10,6,'#647178','#b9c5ca',.8,2)+label(portX+31,cy+3,signal,8.5,'#263d43');
  });
  ports+='<g data-box-cable="'+i+'">'+R(13,y-5,40,10,'#64737b','#a6b4ba',1,2)+R(25,y-8,8,16,'#334349','#92a3aa',1,2)+label(58,y-9,'К'+(i+1),10,'#263d43')+'</g>';
  targets.forEach((target,k)=>{
   const sy=y+2*(k-(targets.length-1)/2);
   const path='M50 '+sy+' C96 '+sy+' 135 '+target.y+' '+portX+' '+target.y;
   wires+=wire(path,target.signal,i);
  });
 });
 for(const pos of positions){
  const {bank,y,slots}=pos;
  const cy=y+12+(slots-1)*5;
  bodies+=label(270,y-3,'W'+bank.id+' · '+bank.signal,9.5,'#24383e');
  bodies+='<g data-wago="'+wagoSku(bank.leads.length)+'">'+R(portX,y+5,58,slots*10+5,'#dce5e5','#789397',1,3);
  for(let k=0;k<slots;k++){const py=portY(pos,k);bodies+=circ(portX,py,2.4,'#fff',bank.leads[k]?schemeColor(bank.signal):'#879b9e',1)+R(portX+10,py-3,14,6,'#f59a45','#c4742c',.5,1)+label(portX+35,py+2.5,String(k+1),7,'#263d43');}
  bodies+=label(270,y+slots*10+19,wagoSku(bank.leads.length),7,'#263d43')+'</g>';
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
 R(0,0,324,height,'#ffffff','none',0,7)+R(26,8,289,height-16,'#f3f6f5','#869b9b',2,9)+
 [[36,18],[304,18],[36,height-18],[304,height-18]].map(([x,y])=>circ(x,y,2.4,'#ced9d5','#8da19c',.8)).join('')+wires+ports+bodies+'</svg>';
}
document.addEventListener('change',e=>{
 if(!e.target.matches('[data-box-filter]'))return;
 const value=e.target.value;
 for(const part of e.target.closest('.junction-inside').querySelectorAll('[data-box-cable]'))part.style.opacity=value==='all'||part.dataset.boxCable===value?'1':'.15';
});
function crimpDrawing(signal,color,bank){const sku=wagoSku(bank.leads.length),rows=bank.leads.map((name,i)=>line('Порт '+(i+1),name)).join('');return '<div class="wago-bank" data-wago-bank="'+sku+'"><b>W'+bank.id+' · '+esc(signal)+' · WAGO '+sku+'</b>'+rows+'<a href="'+wagoUrls[sku]+'" target="_blank" rel="noopener">Карточка WAGO '+sku+'</a></div>';}
