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
   if(n==='L')return lamp?.localSwitch?'Постоянная фаза к бра':lamp?.t==='fan'?'Постоянное питание²':sw?'Питание выключателя':'Питание';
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
 const verified=box.name==='РК-11'?para('В РК-11 восемь кабелей: ввод и семь отходящих ветвей. Для каждой цепи L, N и PE применена пара гильз ГМЛ-П 16 (67294), по пять жил 2,5 мм² в каждой, включая перемычку 2,5 мм². Всего 6 гильз. Сочетание восьми жил в одной гильзе опубликованной таблицей не подтверждено. Матрицу пресса и фактический состав жил проверить перед монтажом.')+'<a href="https://lib.net.ru/files/posting/guideline___lugs-gmlp.pdf" target="_blank" rel="noopener">Таблица применяемости ГМЛ-П · КВТ</a>':'';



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
 const model=box.revisionBox?boxModels[2]:boxModel(branches,banks);
 const scheme=junctionConnectionScheme(box,branches,banks);
 const filter=branches.length>1?'<label>Проследить кабель <select data-box-filter><option value="all">Все кабели</option>'+branches.map((b,i)=>'<option value="'+i+'">'+esc(typ('К'+(i+1)+' · '+b.name))+'</option>').join('')+'</select></label>':'';
 const key=branches.map((b,i)=>'<div><b>К'+(i+1)+'</b> · '+esc(typ(b.name))+(b.isolated?' · концы изолированы':'')+'</div>').join('');
 return '<section class="junction-inside"><h3>'+box.name+' · схема соединений</h3>'+filter+scheme+key+
 para('Схема показывает электрические связи жил и гильз. Положение кабелей на рисунке условное. Проектный запас — 25 см на каждый конец кабеля в коробке; ремонтную петлю и вместимость проверить на образце.')+
 para('Корпус-кандидат: Greenel '+model.sku+' · '+model.w+' × '+model.h+' × '+model.d+' мм. Стороны вводов уточнить по трассам на плане.')+
 (box.revisionBox?'<a class="action" href="https://ozon.by/product/4799158727/" target="_blank" rel="noopener">Greenel · выбранная карточка</a>':para('Карточка корпуса уточняется; поисковая ссылка не используется.'))+'</section>';
}
function junctionConnectionScheme(box,branches,banks){
 const schemeColor=id=>id==='N'?'#1673b7':id==='PE'?'#208447':id==='L'?'#a45e31':id.startsWith('T')?'#7862a8':'#a47213';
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
  bodies+=label(267,y-3,'Г'+bank.id+' · '+bank.signal,9.5,'#24383e');
  for(let k=0;k<slots;k++){
   const py=portY(pos,k),entry=cy+(k-(slots-1)/2)*1.6;
   const fan='M'+portX+' '+py+'C'+(portX+10)+' '+py+' '+(portX+16)+' '+entry+' '+(portX+26)+' '+entry;
   bodies+=P(fan,schemeColor(bank.signal),2.1)+(bank.signal==='PE'?P(fan,'#f4d12b',.9,'3 2'):'')+
    label(portX-6,py+2.5,String(k+1),7,'#263d43');
  }
  bodies+='<g data-crimp-sleeve="'+bank.id+'">'+R(portX+19,cy-8,41,16,'#e0ece5','#97b4a7',.7,6)+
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
 R(0,0,324,height,'#ffffff','none',0,7)+R(26,8,289,height-16,'#f3f6f5','#869b9b',2,9)+
 [[36,18],[304,18],[36,height-18],[304,height-18]].map(([x,y])=>circ(x,y,2.4,'#ced9d5','#8da19c',.8)).join('')+wires+ports+bodies+'</svg>';
}
document.addEventListener('change',e=>{
 if(!e.target.matches('[data-box-filter]'))return;
 const value=e.target.value;
 for(const part of e.target.closest('.junction-inside').querySelectorAll('[data-box-cable]'))part.style.opacity=value==='all'||part.dataset.boxCable===value?'1':'.15';
});
function crimpDrawing(signal,color,bank){
 const rows=bank.leads.map((name,i)=>'<div>'+line('Жила '+(i+1),name.replace(/W(\d+)/g,'Г$1'))+'</div>').join('');
 return '<div class="crimp-bank" data-crimp="'+bank.id+'"><b>Г'+bank.id+' · '+esc(signal)+'</b>'+para(bank.leads.length+' жил в одной гильзе ГМЛ-П. Типоразмер и матрицу подтвердить по составу жил и таблице КВТ.')+rows+'</div>';
}
