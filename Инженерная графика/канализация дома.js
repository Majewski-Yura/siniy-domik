// Размеры осевых линий в метрах. Ноль высоты — чистый пол существующего дома.
function sewerLayout(){
 const [stack,out,tub,wc,basin,machine,sink]=points.sewer;
 const pipes=[],fittings=[],sizes={small:.05,main:.11},small=.03,main=.02;
 const xy=p=>[p.x,p.y],span=(a,b)=>Math.hypot(b[0]-a[0],b[1]-a[1]);
 function run(id,tags,coords,diameter,slope=0,kind='drain'){
  const p={layer:'sewer',id,tags:[...new Set([id,...tags])],coords,diameter,slope,kind};
  pipes.push(p);return p;
 }
 function fit(id,pos,name){fittings.push({id,pos,name})}
 // Вычисляем отметки из длины каждого пролёта в плане, включая диагонали.
 function graded(plan,endZ,grade){
  let z=endZ;return plan.map((p,i)=>{const k=plan.length-1-i;if(i)z+=grade*span(plan[k],plan[k+1]);return [...plan[k],z]}).reverse();
 }
 const foot=[stack.x-.09,stack.y-.09],lane=5.90;
 const turn=[lane,foot[1]-(foot[0]-lane)],greyJoin=[lane,8.04],sinkJoin=[lane,6.80];
 const mainPlan=[foot,turn,greyJoin,sinkJoin,[lane,5.40],[6.40,4.90],xy(out)];
 const length=mainPlan.slice(1).reduce((m,p,i)=>m+span(mainPlan[i],p),0);
 const axis=graded(mainPlan,-.55-main*length,main);
 const common=[wc.name,tub.name],grey=[basin.name,machine.name];
 for(let i=1;i<axis.length;i++){
  run(out.name,[stack.name,...common,...(i>=3?grey:[]),...(i>=4?[sink.name]:[])],[axis[i-1],axis[i]],sizes.main,main);
 }
 const stackEnd=[...xy(stack),axis[0][2]+span(foot,xy(stack))];
 run(stack.name,common,[[...xy(stack),roomCeiling(ROOMS[6])+.40],[...xy(stack),1.0],[...xy(stack),.21],[...xy(stack),-.20],stackEnd,axis[0]],sizes.main,0,'stack');
 fit(stack.name,[...xy(stack),1.0],'Ревизия Ø110 · доступ из помещения');
 fit(stack.name,stackEnd,'Основание стояка · два отвода 45°');
 fit(out.name,axis[1],'Отвод Ø110 · 45°');
 for(const i of [4,5])fit(out.name,axis[i],'Отвод Ø110 · 45°');
 const bowl=graded([xy(wc),xy(stack)],.21,main);
 run(wc.name,[stack.name],bowl,sizes.main,main);
 fit(wc.name,bowl.at(-1),'Врезка унитаза в вертикаль · тройник по системе рамы');
 const bathPlan=[xy(tub),[tub.x,stack.y+(stack.x-tub.x)],xy(stack)];
 const bathPipe=graded(bathPlan,-.20,small);
 run(tub.name,[stack.name],[[tub.x,tub.y,.045],...bathPipe],sizes.small,small);
 fit(tub.name,bathPipe[1],'Отвод Ø50 · 45°');
 fit(tub.name,bathPipe.at(-1),'Ответвление стояка Ø110 × 50 под унитазом');
 const greyX=5.00,merge=[greyX,machine.y-(greyX-machine.x)];
 const tail=graded([merge,[greyX,greyJoin[1]+(lane-greyX)],greyJoin],axis[2][2],small);
 run(basin.name,grey,tail,sizes.small,small);
 fit(basin.name,tail[1],'Отвод Ø50 · 45°');
 fit(basin.name,tail.at(-1),'Косой тройник Ø110 × 50 · 45°');
 for(const f of [basin,machine,sink]){
  const plan=f===sink?[xy(f),[lane-(f.y-sinkJoin[1]),f.y],sinkJoin]:f===machine?[xy(f),merge]:[xy(f),[greyX,f.y-(greyX-f.x)],merge];
  const branch=graded(plan,f===sink?axis[3][2]:tail[0][2],small);
  run(f.name,[],[[f.x,f.y,.39],...branch],sizes.small,small);
  if(plan.length===3)fit(f.name,branch[1],'Отвод Ø50 · 45°');
  if(f===sink||f===machine)fit(f.name,branch.at(-1),f===sink?'Косой тройник Ø110 × 50 · 45°':'Косой тройник Ø50 × 50 · 45°');
 }
 const access=[lane,5.75,axis[4][2]+.35*main];
 fit(out.name,access,'Прочистка Ø110 · из люка прихожей 2');
 // До условного входа на оси x=5,90. Горизонтальный план для оценки, без назначения глубины.
 const site=[xy(out),[8.85,4.90],[9.35,4.40],[9.35,-2.50],[8.85,-3],[5.90,-3]];
 const outsideLength=site.slice(1).reduce((m,p,i)=>m+span(site[i],p),0);
 return {pipes,fittings,axis,length,site,outsideLength,access};
}
function sewerGuide(focus=''){
 const model=sewerLayout(),[stack,out]=points.sewer;
 const rows=focus?model.pipes.filter(p=>p.id===focus||p.tags.includes(focus)):model.pipes;
 const details=points.sewer.filter(p=>!focus||p.name===focus).map(p=>{
  const matches=rows.filter(q=>q.kind==='drain'&&(q.id===p.name||p.name==='Стиральная машина'&&q.tags.includes(p.name)&&q.diameter===.05));
  const len=matches.reduce((s,q)=>s+q.coords.slice(1).reduce((m,b,i)=>m+Math.hypot(b[0]-q.coords[i][0],b[1]-q.coords[i][1]),0),0);
  const grade=matches[0]?.slope;
  return grade?line(p.name,fmt(len,2)+' м · '+Math.round(grade*1000)+' мм/м · падение '+fmt(len*grade*100,1)+' см'):'';
 }).join('');
 const notes=model.fittings.filter(f=>!focus||f.id===focus);
 return card('Самотёк','Уклоны по участкам',details+para('Длина по горизонтальной проекции. Падение относится к наклонным участкам. Вертикальные спуски и гидрозатворы приборов считаются отдельно. Начальная ось магистрали в подполье условно на 55 см ниже чистого пола. Для привязки снаружи снимите нивелиром отметки лотков — внутреннего дна трубы.')+
 '<details class="offer"><summary>Фитинги на схеме</summary>'+notes.map(f=>para(f.name+' · '+f.id)).join('')+para('На спусках к лежащим трубам нужны плавные переходы. Комплектовать по монтажным длинам выбранных раструбов, сифонов и отвода рамы. Для стиральной машины предусмотреть сифон и подключение шланга по паспорту.')+'</details>')+
 card('Ванная и прихожая 1','Стояк и доступ для прочистки',para('Предложение — стояк Ø110 в восточном конце новой северной перегородки, рядом с рамой унитаза. Ревизия — закрываемое отверстие для прочистки. Крышку и инструмент должно быть удобно вынуть из отдельного проёма выше пола. Перед сборкой примерьте раструб, хомут, стойку каркаса и выключатели со стороны прихожей. Если места мало, расширьте сервисную зону в сторону прихожей после примерки.')+
 para('Фановая труба продолжает стояк вверх тем же диаметром и сообщается с наружным воздухом. На 3D обозначено направление в холодный чердак. Точку над кровлей определите после обмера конька, стропил, открывающегося южного окна ванной, окон спальни, приточных отверстий и дымохода. Если вертикальный выход слишком близок к окнам, смещение в чердаке проектируют с возвратом конденсата к стояку и защитой от обмерзания.')+
 para('Под ванной и прихожей 1 люков в тёплом полу нет. В прихожей 2 зарезервируйте доступ из люка к прочистке магистрали у её поворота. Проверьте рулеткой высоту подполья и достижимость крышки рукой и тросом. При недостатке места вывод прочистки поднимите в доступный шкаф. До настила выполните пролив всех приборов, осмотрите каждое соединение, проверьте уклоны и сфотографируйте трассы относительно лаг.'))+
 card('Участок','Северный септик',para('Предложен выпуск через восточную стену прихожей 2 с поворотом на север в обход фундамента будущих детских. Согласуйте гильзу с конструкцией фундамента, проверьте заземлитель, кабели гаража и подъезд для обслуживания. Точка септика в 3 м от будущих комнат требует согласования. Для прикидки расстояния от северной стены ванной до этой линии по прямой — 12,73 м. Расстояние до патрубка, глубину заложения и наружный уклон определяют по съёмке участка и паспорту сооружения.')+
 sewerSitePlan(model)+
 '<a href="https://www.ostendorf-kunststoffe.com/en/downloads/product-data/" target="_blank" rel="noopener">Монтажные размеры фитингов Ostendorf ↗</a>');
}
function sewerSymbols(project,focus=''){
 const model=sewerLayout(),onPlan=mode==='draw';
 const [hx,hy]=model.access;
 const hatch=onPlan?'<g><title>Предложенное место люка в прихожей 2. Размер по шагу лаг и доступу к прочистке.</title><rect x="'+(hx-.32)+'" y="'+(hy-.32)+'" width=".64" height=".64" fill="none" stroke="#ffcf8e" stroke-dasharray=".08 .04" stroke-width=".018"/></g>':'';
 return hatch+model.fittings.map(f=>{
  const [x,y]=project(...f.pos);
  const target=onPlan?link(f.name,points.sewer.findIndex(p=>p.name===f.id)):' data-pipe-id="'+esc(f.id)+'"';
  return '<g'+target+' opacity="'+(focus&&f.id!==focus?.22:1)+'"><title>'+esc(typ(f.name))+'</title>'+R(x-.04,y-.04,.08,.08,'#f2c77e','#403428',.012)+'</g>';
 }).join('');
}

function sewerSitePlan(m){
 const project=(x,y)=>[20+13*x,20+13*(y+3)],poly=a=>a.map(p=>project(...p).join(',')).join(' ');
 const room=(x,y,w,h,color)=>{const [u,v]=project(x,y);return R(u,v,w*13,h*13,color,'#a9b8bd',.9)};
 const direct=[...m.axis.slice(0,4),m.access,m.site.at(-1)];
 const directLength=direct.slice(1).reduce((n,b,i)=>n+Math.hypot(b[0]-direct[i][0],b[1]-direct[i][1]),0);
 const box=(pt,label,dy=3)=>{const [u,v]=project(...pt);return circ(u,v,3,'#ffbd65','#664827',.7)+'<text x="'+(u+7)+'" y="'+(v+dy)+'" fill="#ffcf8e" font-size="9">'+esc(typ(label))+'</text>'};
 const path=(pts,color)=>'<polyline points="'+poly(pts)+'" fill="none" stroke="'+color+'" stroke-width="2"/>';
 const plan='<svg role="img" aria-label="Обход будущих детских по восточной стороне" width="100%" viewBox="0 0 230 231">'+room(0,3.25,7.35,8.85,'#30373d')+room(0,0,7.35,3.25,'#354338')+path(m.axis,'#bba1ff')+path(m.site,'#ffbc66')+'<polyline points="'+poly([m.access,m.site.at(-1)])+'" fill="none" stroke="#66ded1" stroke-width="2" stroke-dasharray="4 3"/>'+T(56,76,'Детские',10)+T(56,153,'Дом',10)+box(m.site.at(-1),'Вход в септик',-7)+box(m.access,'Люк')+box(m.axis[0],'Стояк ванной',9)+'</svg>';
 const branchLength=name=>m.pipes.filter(p=>p.id===name).reduce((v,p)=>v+p.coords.slice(1).reduce((n,b,i)=>n+Math.hypot(b[0]-p.coords[i][0],b[1]-p.coords[i][1]),0),0);
 const [stack]=points.sewer,base=Math.hypot(stack.x-m.axis[0][0],stack.y-m.axis[0][1]);
 return plan+line('От основания стояка до выпуска',fmt(base+m.length,2)+' м')+line('Наружный обход · пример',fmt(m.outsideLength,2)+' м')+
 line('От унитаза по трассе',fmt(branchLength('Унитаз')+base+m.length+m.outsideLength,1)+' м')+
 line('От слива ванны по трассе',fmt(branchLength('Ванна')+base+m.length+m.outsideLength,1)+' м')+
 line('Прямо на север · от стояка',fmt(base+directLength,1)+' м')+
 line('Прямо на север · от слива ванны',fmt(branchLength('Ванна')+base+directLength,1)+' м')+
 para('Бирюзовый пунктир — вариант напрямик. От люка в прихожей 2 труба продолжается на север и проходит под будущей детской. Оранжевая линия обходит пристройку с востока. Оба варианта заканчиваются у одного условного патрубка. При одинаковом уклоне 2 см/м прямой вариант экономит '+fmt(m.length+m.outsideLength-directLength,1)+' м трубы и около '+Math.round(2*(m.length+m.outsideLength-directLength))+' см перепада магистрали.')+
 para('Прямой выпуск предпочтителен, если конструктор подтвердит проходы через существующий и будущий фундамент с учётом осадки и земляных работ. Уровнем и рейкой сверьте высоты лотков у дома и на входе в септик. Наметьте прочистку в прихожей 2 и доступ за будущим северным фасадом. Если пристройка перекроет обслуживание или её фундамент ещё меняется, оставьте обход.')+
 para('В существующем фундаменте можно рассмотреть алмазное бурение после проверки материала, толщины и допустимого места конструктором. В железобетоне перед бурением найдите арматуру и скрытые сети сканером. Диаметр отверстия зависит от гильзы и уплотнения. В фундаменте пристройки заложите проход по проектной отметке до бетонирования. В узле учитывают осадку и герметизацию, чтобы фундамент не передавал нагрузку на трубу.')+
 para('Это длины горизонтальных проекций до условного входа в 3 м к северу от будущего фасада. Повороты учтены. Для закупки дополнительно измерьте вертикальные участки, проверьте раструбы и согласованное положение входа. В разъяснении районного центра гигиены для септика указано минимум 5 м от обслуживаемого дома. Уточните условия для вашего типа сооружения до земляных работ.')+
 '<a href="https://volses.by/be/novosti/item/5644-o-trebovaniyakh-k-razmeshcheniyu-septika-otstojnika-dlya-sbora-stochnykh-vod-na-territorii-chastnogo-domovladeniya-razmeshchennogo-v-gorodskikh-ili-selskikh-naselennykh-punktakh.html" target="_blank" rel="noopener">Разъяснение центра гигиены ↗</a>';
}
