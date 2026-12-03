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
 const foot=[stack.x-.09,stack.y-.09],lane=out.x;
 const turn=[lane,foot[1]-(foot[0]-lane)],greyJoin=[lane,8.04],sinkJoin=[lane,6.80];
 const mainPlan=[foot,turn,greyJoin,sinkJoin,[lane,5.75],[lane,septicPlan.existingFacadeY],[lane,septicPlan.futureFacadeY],xy(out)];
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
 fit(out.name,axis[5],'Проход через северный фундамент существующего дома');
 fit(out.name,axis[6],'Гильза в будущем фундаменте детской');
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
 const access=axis[4];
 fit(out.name,access,'Прочистка Ø110 · из люка прихожей 2');
 return {pipes,fittings,axis,length,access};
}
function sewerRoofGuide(stack){
 const kitchenRoom=ROOMS[2],ridgeX=kitchenRoom.x+kitchenRoom.w/2;
 const westDistance=stack.x-ridgeX;
 const left=17,top=26,scale=17;
 const x=v=>left+scale*v,y=v=>top+scale*(v-septicPlan.existingFacadeY);
 const sx=x(stack.x),sy=y(stack.y),rx=x(ridgeX),join=x(ROOMS[6].x);
 const sketch='<svg role="img" aria-label="Конёк и восточный скат над ванной. Вид сверху, север вверху" width="100%" viewBox="0 0 207 191">'+
 R(left,top,7.35*scale,8.85*scale,'#30373d','#a9b8bd',.8)+R(join,top,(7.35-ROOMS[6].x)*scale,8.85*scale,'#36453f')+
 P('M'+rx+' '+top+'v'+(8.85*scale),'#ffd184',1.5,'4 2')+T(rx,top-7,'Конёк',9,'#ffd184')+T(x(6),y(6.4),'Скат',8,'#bfdacb')+
 T(rx,y(5.1),'Кухня',8)+T(rx,y(9.1),'Спальня',8)+T(x(6),y(11.2),'Ванная',8)+circ(sx,sy,3,'#c49bff','#2e2537',.6)+T(sx+23,sy+3,'Стояк',8,'#dfcdff')+
 P('M'+(sx-5)+' '+sy+'h-23m5 -3 -5 3 5 3','#c49bff',1.4)+'</svg>';
 return sketch+line('От стояка до оси конька в плане',fmt(westDistance,2)+' м')+
 para('Конёк существующего дома проходит с севера на юг над серединами кухни и спальни. От конька кровля понижается на восток над прихожей и ванной. Стрелка показывает направление возможного смещения фановой трубы вверх по скату. Для выхода выберите ближайший подходящий промежуток между стропилами выше карниза. Если над прихожей есть перелом ската или отдельная низкая крыша, сначала снимите высоты с обеих сторон примыкания и проверьте, сообщаются ли чердачные пространства.');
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
 para('Фановый стояк Ø110 у унитаза проходит через холодный чердак и выходит наружу над шиферной кровлей. Холодный участок утепляют. Для выхода нужен проходной элемент — деталь, которая герметизирует стык трубы и кровли. Подберите его по материалу листа, профилю, уклону ската и наружному диаметру утеплённого выхода.')+
 sewerRoofGuide(stack)+
 para('В 3D показано направление подъёма. Точку прохода уточните по стропилам, высоте ската, открывающемуся южному окну ванной, окнам спальни, приточным отверстиям и дымоходу. При смещении трубы на чердаке предусматривают уклон для возврата конденсата к стояку. Для подбора прохода пригодятся фото маркировки листа и, если лист волнистый, шаг и высота волны. Эти сведения можно снять с запасного листа.')+
 para('Под ванной и прихожей 1 люков в тёплом полу нет. В прихожей 2 зарезервируйте доступ из люка к прочистке на прямом участке магистрали. Проверьте рулеткой высоту подполья и достижимость крышки рукой и тросом. При недостатке места вывод прочистки поднимите в доступный шкаф. До настила выполните пролив всех приборов, осмотрите каждое соединение, проверьте уклоны и сфотографируйте трассы относительно лаг.'))+
 card('Участок','Северный септик',para('От люка в прихожей 2 магистраль идёт прямо на север через линию существующего фундамента, под будущей детской и через её будущий северный фундамент. Принятый отступ от будущего фасада до ближайшей стенки септика — '+septicPlan.setback+' м. Модель предполагает входной патрубок на этой стенке, на оси трубы.')+
 sewerSitePlan(model)+
 '<a href="https://www.ostendorf-kunststoffe.com/en/downloads/product-data/" target="_blank" rel="noopener">Монтажные размеры фитингов Ostendorf ↗</a>');
}
function sewerSymbols(project,focus=''){
 const model=sewerLayout(),onPlan=mode==='draw';
 const [hx,hy]=model.access;
 const hatch=onPlan?'<g><title>Предложенное место люка в прихожей 2. Размер по шагу лаг и доступу к прочистке.</title><rect x="'+(hx-.32)+'" y="'+(hy-.32)+'" width=".64" height=".64" fill="none" stroke="#ffcf8e" stroke-dasharray=".08 .04" stroke-width=".018"/></g>':'';
 const [ex,ey]=project(...model.axis.at(-1));
 const future=onPlan&&!futureStage?'<g pointer-events="none">'+P('M0 '+septicPlan.existingFacadeY+'V0H7.35V'+septicPlan.existingFacadeY,'#86a49a',.024,'.12 .09')+T(3.68,1.6,'Будущие детские',.19,'#a3bcb2')+'</g>':'';
 return future+T(ex,ey-.26,'Септик',.19,'#f6cc88')+hatch+model.fittings.map(f=>{
  const [x,y]=project(...f.pos);
  const target=onPlan?link(f.name,points.sewer.findIndex(p=>p.name===f.id)):' data-pipe-id="'+esc(f.id)+'"';
  return '<g'+target+' opacity="'+(focus&&f.id!==focus?.22:1)+'"><title>'+esc(typ(f.name))+'</title>'+R(x-.04,y-.04,.08,.08,'#f2c77e','#403428',.012)+'</g>';
 }).join('');
}

function sewerSitePlan(m){
 const end=m.axis.at(-1),scale=12;
 const project=(x,y)=>[22+scale*x,22+scale*(y-end[1])];
 const room=(x,y,w,h,color)=>{const [u,v]=project(x,y);return R(u,v,w*scale,h*scale,color,'#a9b8bd',.9)};
 const mark=(p,label,dy)=>{const [u,v]=project(...p);return circ(u,v,3,'#ffbd65','#664827',.7)+'<text x="'+(u+7)+'" y="'+(v+dy)+'" fill="#ffcf8e" font-size="9">'+esc(typ(label))+'</text>'};
 const plan='<svg role="img" aria-label="Прямая трасса до септика" width="100%" viewBox="0 0 220 242">'+room(0,3.25,7.35,8.85,'#30373d')+room(0,0,7.35,3.25,'#354338')+
 '<polyline points="'+m.axis.map(p=>project(...p).join(',')).join(' ')+'" fill="none" stroke="#66ded1" stroke-width="2"/>'+T(54,105,'Детские',10)+T(52,180,'Дом',10)+mark(end,'Вход в септик',-6)+mark(m.access,'Прочистка',2)+mark(m.axis[0],'Стояк ванной',8)+T(66,53,septicPlan.setback+' м',10,'#ffcf8e')+'</svg>';
 const [stack,,tub,wc]=points.sewer;
 const base=Math.hypot(stack.x-m.axis[0][0],stack.y-m.axis[0][1]);
 const fromFixture=f=>{const coords=m.pipes.find(p=>p.id===f.name).coords;return coords.slice(1).reduce((len,b,i)=>len+Math.hypot(b[0]-coords[i][0],b[1]-coords[i][1]),base+m.length)};
 return plan+line('От стояка до септика',fmt(base+m.length,1)+' м')+line('От унитаза',fmt(fromFixture(wc),1)+' м')+
 line('От слива ванны',fmt(fromFixture(tub),1)+' м')+line('От нынешнего северного фасада',fmt(septicPlan.existingFacadeY-end[1],2)+' м')+
 line('Ось входа ниже чистого пола','≈ '+Math.round(-end[2]*100)+' см')+
 para('Длины приведены в плане. Уклон магистрали в эскизе 2 см/м, стартовая ось на 55 см ниже чистого пола. Чтобы получить глубину от земли, вычтите из отметки глубины от пола измеренную разницу между полом и поверхностью участка у патрубка. Итоговую отметку сверьте с паспортом септика и нивелировкой участка.')+
 para('В существующем фундаменте место и диаметр отверстия согласуйте с конструктором, в железобетоне проверьте сканером арматуру и скрытые сети. В будущем фундаменте предусмотрите гильзу до бетонирования. Узлы прохода должны допускать осадку конструкции и защищать трубу от нагрузки. Оставьте доступ для прочистки в прихожей 2 и за будущим фасадом. До земляных работ уточните условия размещения для вашего участка, расположение подземных кабелей и подъезд к септику.')+
 '<a href="https://volses.by/be/novosti/item/5644-o-trebovaniyakh-k-razmeshcheniyu-septika-otstojnika-dlya-sbora-stochnykh-vod-na-territorii-chastnogo-domovladeniya-razmeshchennogo-v-gorodskikh-ili-selskikh-naselennykh-punktakh.html" target="_blank" rel="noopener">Разъяснение центра гигиены ↗</a>';
}
