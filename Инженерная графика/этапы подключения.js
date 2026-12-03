// Шаг выбирает настоящие ветви текущей модели, включая изменения после пристройки.
const installationNames={water:'Водоснабжение',floor:'Тёплый пол',heat:'Радиаторное отопление'};
const installationRoutes={water:'#water/inlet/iso',floor:'#water/floor/iso',heat:'#heat/iso?model=current'};
function installationUrl(kind,step){
 const base=installationRoutes[kind];return step?base+(base.includes('?')?'&':'?')+'step='+step:base;
}
function installationSteps(kind){
 const inlet=points.water[0].name,header=waterHeader.name,floor=heatHeader.name;
 const potable=p=>p.layer==='cold'||p.layer==='hot';
 const radiator=p=>['supply','return'].includes(p.layer)&&p.id!==floor;
 const heatingFloor=p=>p.id===floor||p.layer==='floor';
 if(kind==='water')return [
  ['Южный ввод','Найдите ввод в спальне и проследите холодную трубу до прихожей 1. Оставьте доступ к вводному крану. В прихожей выберите «Ввод и счётчик». По стрелке от крана стоят косой фильтр, счётчик, обратный клапан и промывной фильтр с манометром. Между выходом фильтра и холодной гребёнкой нет ответвлений. До закупки согласуйте узел учёта и проверьте место для промывки.','Рулетка и уровень для отметок ввода и пола, маркер для положения крана.','Рукоятка открывается полностью. Узел доступен после отделки.',p=>p.id===inlet],
  ['Коллекторы холодной и горячей воды','В прихожей 1 холодная гребёнка собрана из двух секций РТП по четыре отвода, горячая — из одной. Свободные отводы закрыты заглушками. Первая распределяет холодную воду, вторая принимает горячую от котла. Подпишите каждый отвод до укладки трубы.','Рулетка, уровень и бирки с названиями приборов. Проверьте глубину шкафа с учётом кранов.','К каждому отводу можно подойти и отдельно перекрыть воду.',p=>p.kind==='header'],
  ['Холодная вода к приборам','От холодной гребёнки проложены отдельные ветви к ванне, раковине, унитазу, стиральной машине и кухонной мойке. Ветка наружного крана появляется при выборе его места на плане.','Труборез и инструмент для фитингов выбранной системы. Отметьте высоты по паспортам смесителей и техники.','Сверьте бирки у коллектора и у каждого прибора. Для наружного крана проверьте решение на зиму.',p=>p.layer==='cold'&&![header,inlet,boilerName].includes(p.id)],
  ['Нагрев воды в котле','Проследите холодную ветвь от коллектора к двухконтурному котлу на кухне, затем горячую от котла обратно к гребёнке в прихожей. Сверьте назначение патрубков по паспорту котла.','Паспорт котла, бирки ХВС и ГВС, рулетка для монтажных привязок.','Специалист сверил выводы питьевой воды и отопления перед подключением котла.',p=>p.id===boilerName&&potable(p)],
  ['Горячая вода к смесителям','От горячей гребёнки выходят три линии. Проследите каждую до ванны, раковины и кухонной мойки. Оба подвода должны попасть на выводы конкретного смесителя.','Шаблон или монтажная планка смесителя, уровень и бирки.','Горячий и холодный выводы совпадают с подключением прибора. Доступ к обслуживаемым соединениям сохранён.',p=>p.layer==='hot'&&![header,boilerName].includes(p.id)],
  ['Промывка и проверка','До закрытия трасс организуйте испытание по инструкции выбранной системы. Осмотрите открытые соединения. Промойте ветви и проверьте работу кранов по одному.','Испытательный насос с манометром для специалиста, паспорт труб, журнал и телефон для фото.','Зафиксированы условия и результат испытания. После пуска проверены все точки, включая ожидание горячей воды в ванной.',potable]
 ];
 if(kind==='floor')return [
  ['Место для двух петель','На плане видны свободные зоны ванной и прихожей 1. Отметьте мебель, сантехнику, пороги и положение лаг. Высоту чистого пола определите по сумме слоёв выбранной системы для деревянного перекрытия.','Рулетка, лазерный уровень и образцы слоёв: утепление, настил, распределительные пластины и покрытие по конструкции производителя.','Сведены отметки полов и дверей. Для подполья с продухами отдельно согласованы утепление, защита от влаги и проходы через перекрытие.',p=>p.layer==='floor'],
  ['Котёл и коллектор пола','Проследите подачу отопления от котла и возврат к нему. Обе магистрали приходят в прихожую 1. Для совместной работы с радиаторами специалист подбирает регулирование температуры, насос и узел смешения по расчёту.','Паспорта котла и коллектора, рулетка и уровень для шкафа.','Обе гребёнки доступны. Утверждены схема регулирования и предел температуры для покрытия.',p=>p.id===floor],
  ['Петля ванной',bathFloorNote+' Отметьте оба конца одной трубы биркой «Ванная».','Бухта совместимой трубы, размотчик, рулетка и крепления выбранной системы.','Под ванной, унитазом и стационарной мебелью нет витков. Радиусы поворота и шаг сверены с паспортом трубы.',p=>p.id===bathroomLoop.name],
  ['Петля прихожей 1','От второй пары отводов проложите независимую петлю в зоне прохода. До укладки отметьте будущие крепления порогов и положение шкафа коллектора.','Бирки «Прихожая 1», рулетка, схема пластин и телефон для фото с привязками.','Оба конца подписаны. Нет соединений внутри петли и мест, где саморез через настил может попасть в трубу.',p=>p.id===hallLoop.name],
  ['Заполнение и испытание','Проверьте соответствие пар на гребёнках. Каждую петлю заполняют и освобождают от воздуха отдельно. До закрытия настила специалист испытывает обе по инструкции системы.','Заправочный и сливной шланги, испытательный насос, манометр и лист записи.','Для каждой петли записаны результат испытания и фактическая длина. Трассы сфотографированы с привязкой к стенам.',heatingFloor],
  ['Балансировка и первый прогрев','После готовности покрытия специалист задаёт расход отдельно для ванной и прихожей. Срок начала и темп прогрева берут из инструкций пола и отделки.','Расходомеры коллектора, термометр и таблица настроек двух помещений.','Обе зоны прогреваются, регулирование ограничивает температуру, настройки сохранены.',heatingFloor]
 ];
 const inRoom=room=>p=>radiator(p)&&p.id.startsWith(room+' ·');
 return [
  ['Котёл и две магистрали','От настенного котла на кухне проследите подачу к батареям и обратку. Это отдельный контур отопления. Подготовьте паспорта уже купленных радиаторов и уточните, какой верхний и нижний порт использует каждый.','Паспорта, рулетка, уровень и бирки «Подача» и «Обратка».','Специалист подтвердил схему обвязки котла, арматуры, расширения и защиты. Газ и первый пуск выполняет уполномоченная организация.',radiator],
  ['Два радиатора кухни','Под каждым западным окном кухни предусмотрена батарея. Проверьте, останется ли доступ к крану и воздухоотводчику у дивана.','Рулетка, шаблон кронштейнов и уровень. Зазоры сверяйте с паспортом купленного прибора.','Оба прибора доступны. Верхний и нижний выводы подписаны у стены.',inRoom(kitchen)],
  ['Четыре радиатора спальни','Проследите ветви под западными и южными окнами. У южной стены сверьте положение кровати и возможность обслуживания прибора за изголовьем.','Рулетка, шаблон кронштейнов, бирки для пар труб.','Для каждого окна найдены своя подача и обратка. Соединения доступны при установленной мебели.',inRoom(bed)],
  ['Радиатор ванной','Подберите водяной радиатор для нижней части восточной стены. Над ним на одной оси расположен полотенцесушитель. Способ питания полотенцесушителя на восточной стене предстоит выбрать. Его положение между чашей и ванной требует проверки по паспорту прибора.','Рулетка для замера свободного места. После выбора прибора — уровень и монтажный чертёж для разметки креплений.','Остаётся место для открывания двери, обслуживания крана и снятия радиатора.',inRoom(bath)],
  ['Радиатор прихожей 2',futureStage?'После пристройки батарея перенесена на восточную стену. Место северного окна занимает дверь.':'Сейчас батарея стоит под северным окном. При замене окна дверью прибор переедет на восточную стену. Зафиксируйте привязки до отделки.','Рулетка, схема будущей двери и фото скрытых участков.','Положение прибора соответствует выбранному этапу дома.',inRoom(hall2)],
  ...(futureStage?[['Радиаторы детских','На этапе пристройки проследите подачу и обратку к приборам обеих детских. Перед подключением пересчитайте нагрузку и балансировку расширенной системы.','План пристройки, паспорта приборов и бирки.','Обе комнаты включены в перечень проверки после расширения.',p=>inRoom(alice)(p)||inRoom(lesha)(p)]]:[]),
  ['Испытание и балансировка','До закрытия труб специалист проверяет герметичность и удаляет воздух. После пуска сверяет нагрев каждой батареи, направление потока и работу регулировки.','Испытательный насос, манометр, термометр и таблица настроек по комнатам.','Записаны результаты испытания и регулировки каждого радиатора. Давление и температура приняты по выбранному оборудованию.',radiator]
 ];
}
function activeInstallation(){
 if(mode!=='iso')return null;
 const kind=section==='heat'&&pipeEdition==='current'?'heat':section==='water'?({inlet:'water',floor:'floor'})[waterTab]:null;
 const index=Number(new URLSearchParams(location.hash.split('?')[1]).get('step'))-1;
 if(!kind||!Number.isInteger(index)||index<0)return null;
 const steps=installationSteps(kind);return index<steps.length?{kind,index,steps,step:steps[index]}:null;
}
function installationLinks(){
 return '<nav class="eng-controls install-links" aria-label="Поэтапное подключение">'+Object.entries(installationNames).map(([kind,name])=>'<a href="'+installationUrl(kind,1)+'">'+esc(typ(name))+'</a>').join('')+'</nav>';
}
function installationControls(g){
 const {kind,index,steps}=g;
 const move=(n,title)=>n<0||n>=steps.length?'<button disabled>'+title+'</button>':'<a href="'+installationUrl(kind,n+1)+'">'+title+'</a>';
 return '<div class="install-nav">'+installationLinks()+'<div class="eng-controls">'+move(index-1,'← Назад')+'<label>Шаг <select data-install-step aria-label="Шаг подключения">'+steps.map(([title],i)=>'<option value="'+(i+1)+'" '+(i===index?'selected':'')+'>'+(i+1)+' / '+steps.length+' · '+esc(typ(title))+'</option>').join('')+'</select></label>'+move(index+1,'Далее →')+'<a href="'+installationUrl(kind,0)+'">Схема целиком</a></div></div>';
}
function installationCard(g){
 const [title,body,tools,check]=g.step;
 const manuals={floor:['Руководство Uponor по напольному отоплению','https://www.uponor.com/getmedia/c5ab8a1f-9f02-43a4-8bcb-3b6a186dafeb/underfloor-heating-install-guidepdf?sitename=UK'],water:['Руководство REHAU по испытанию и промывке, раздел 8','https://water.rehau.com/downloads/2349410/rautitan-technical-information-.pdf'],heat:['Схемы подключения панельных радиаторов Purmo','https://www.purmo.com/docs/Purmo-technical-catalogue-full-panel-radiators-10_2021_EN.pdf']};
 const [label,url]=manuals[g.kind];
 return card(installationNames[g.kind]+' · шаг '+(g.index+1)+' из '+g.steps.length,title,para(body)+'<h3>Что понадобится</h3>'+para(tools)+'<h3>Как проверить</h3>'+para(check)+'<a href="'+url+'" target="_blank" rel="noopener">'+esc(typ(label))+' ↗</a>');
}
function installationModel(g){
 const model=waterSceneData();
 model.pipes=model.pipes.filter(g.step[4]);
 const layers=[...new Set(model.pipes.map(p=>p.layer))],ids=new Set(model.pipes.map(p=>p.id));
 if(g.kind==='floor'){ids.add(model.floorHeader);if(model.pipes.some(p=>p.id===model.floorHeader))ids.add(model.boiler)}
 if(g.kind==='heat')ids.add(model.boiler);
 if(g.kind==='water'&&g.index<5)ids.add(model.header);
 model.nodes=model.nodes.filter(n=>ids.has(n.id));
 model.state={layers,focus:'',focusLayer:'',house:true,insulation:false,labels:true};
 model.guided=true;
 model.radiators=g.kind==='heat'?points.heat.filter(p=>p.type==='Радиаторы'&&inStage(p)&&g.step[4]({layer:'supply',id:p.r+' · радиатор 1'})).map(p=>({x:p.x,y:p.y,vertical:p.vertical||p.west})):[];return model;
}
let installationAngle=.36;
function installationFallback(g){
 const model=installationModel(g),c=Math.cos(installationAngle),s=Math.sin(installationAngle);
 const project=([x,y,z])=>[x*c-y*s,(x*s+y*c)*.74-z*.67];
 const coords=model.pipes.flatMap(p=>p.coords.map(project)),xs=coords.map(p=>p[0]),ys=coords.map(p=>p[1]);
 const xmin=Math.min(...xs)-.35,ymin=Math.min(...ys)-.25,w=Math.max(...xs)-xmin+.35,h=Math.max(...ys)-ymin+.25;
 const paths=model.pipes.map(p=>{
  const pts=p.coords.map(project),color=pipeLayers[p.layer][1];
  const d='M'+pts.map(v=>v.join(' ')).join('L');
  const i=pts.findIndex((v,i)=>i>0&&Math.hypot(v[0]-pts[i-1][0],v[1]-pts[i-1][1])>.15);
  let arrow='';
  if(i>0){
   const [a,b]=p.layer==='return'?[pts[i],pts[i-1]]:[pts[i-1],pts[i]];
   const angle=Math.atan2(b[1]-a[1],b[0]-a[0])*180/Math.PI;
   arrow='<path transform="translate('+((a[0]+b[0])/2)+' '+((a[1]+b[1])/2)+') rotate('+angle+')" d="M.06 0l-.10 -.04v.08z" fill="'+color+'"/>';
  }
  return '<g><title>'+esc(p.id)+'</title>'+P(d,color,p.diameter)+arrow+'</g>';
 }).join('');
 return '<div id="install-fallback"><div class="eng-controls"><button data-install-turn="-1">Повернуть влево</button><button data-install-turn="1">Повернуть вправо</button></div><svg role="img" aria-label="'+esc(g.step[0])+'" viewBox="'+[xmin,ymin,w,h].join(' ')+'" width="100%" height="460">'+paths+'</svg></div>';
}
document.addEventListener('click',e=>{const t=e.target.closest('[data-install-turn]');if(t){installationAngle+=.3*Number(t.dataset.installTurn);document.querySelector('#install-fallback').outerHTML=installationFallback(activeInstallation())}});
document.addEventListener('change',e=>{if(e.target.matches('[data-install-step]'))location.hash=installationUrl(activeInstallation().kind,+e.target.value)});
