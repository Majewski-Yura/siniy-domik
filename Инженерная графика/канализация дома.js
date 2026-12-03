// Размеры осевых линий в метрах. Ноль высоты — чистый пол существующего дома.
const sewerVentName='Фановая труба';
const sewerVentColor='#73e6ed';
function sewerRoofLayout(stack){
 const kitchen=ROOMS[2],ridgeX=kitchen.x+kitchen.w/2,eaveX=footprint.x+footprint.w;
 // Высоты ската и оголовка условны до обмера стропил и выбора проходки.
 const roofZ=x=>2.85+(eaveX-x)*.44;
 const x=ridgeX+1.30,y=ROOMS[3].y+.15;
 const start=[stack.x,stack.y,roomCeiling(ROOMS[6])+.40];
 const hole=[x,y,roofZ(x)],tip=[x,y,hole[2]+.5];
 const coords=[start,[x,y,start[2]+.02*Math.hypot(x-stack.x,y-stack.y)],hole,tip];
 const slope=[[ridgeX,3.25],[eaveX,3.25],[eaveX,12.1],[ridgeX,12.1]].map(([u,v])=>[u,v,roofZ(u)]);
 return {ridgeX,roofZ,slope,coords,hole,tip};
}
function sewerRoofSurface(project,roof){
 const vertices=roof.slope.map(p=>project(...p).join(',')).join(' ');
 return '<g data-sewer-roof="" pointer-events="none"><polygon points="'+vertices+'" fill="#94b0bc" fill-opacity=".09" stroke="#8ba9b5" stroke-width=".028"/>'+
 P('M'+[roof.slope[0],roof.slope[3]].map(p=>project(...p).join(' ')).join('L'),'#c2cfd3',.042)+'</g>';
}
function sewerRoofMarker(project,roof){
 const [x,y]=roof.hole,[u,v]=project(...roof.hole);
 const plate=[[-.17,-.18],[.17,-.18],[.17,.18],[-.17,.18]].map(([dx,dy])=>project(x+dx,y+dy,roof.roofZ(x+dx)).join(',')).join(' ');
 const dimmed=pipeFocus&&pipeFocus!==sewerVentName&&pipeFocus!==points.sewer[0].name;
 const opacity=dimmed?.35:1;
 const unit=1/($('orbit-scene')?.getScreenCTM()?.a||45);
 const labelX=u+20*unit,labelY=v-13*unit;
 return '<g data-pipe-id="'+sewerVentName+'" data-roof-outlet="" opacity="'+opacity+'"><title>Проход через шифер · эскиз</title><polygon points="'+plate+'" fill="#29494c" stroke="'+sewerVentColor+'" stroke-width=".03"/>'+
 P('M'+u+' '+v+'L'+labelX+' '+labelY,sewerVentColor,unit)+R(labelX,labelY-10*unit,81*unit,16*unit,'#203436','#589096',unit,3*unit)+T(labelX+40.5*unit,labelY+2*unit,'Выход · эскиз',11*unit,'#c6fcff')+'</g>';
}
function sewerLayout(){
 const [stack,out,tub,wc,basin,machine,sink]=points.sewer;
 const pipes=[],fittings=[],sizes={small:.05,main:.11},small=.03,main=.02;
 const xy=p=>[p.x,p.y],span=(a,b)=>Math.hypot(b[0]-a[0],b[1]-a[1]);
 function run(id,tags,coords,diameter,slope=0,kind='drain'){
  const p={layer:'sewer',id,tags:[...new Set([id,...tags])],coords,diameter,slope,kind};
  pipes.push(p);return p;
 }
 function fit(id,pos,type,name){fittings.push({id,pos,type,name})}
 // Вычисляем отметки из длины каждого пролёта в плане, включая диагонали.
 function graded(plan,endZ,grade){
  let z=endZ;return plan.map((p,i)=>{const k=plan.length-1-i;if(i)z+=grade*span(plan[k],plan[k+1]);return [...plan[k],z]}).reverse();
 }
 const foot=[stack.x-.09,stack.y-.09],lane=out.x;
 const turn=[lane,foot[1]-(foot[0]-lane)],greyJoin=[lane,8.04],sinkJoin=[lane,5.75];
 // Фитинги вдоль западного края люка, свободный спуск восточнее трубы.
 const hatch={x:lane-.09,y:sinkJoin[1]-.48,width:.64,depth:.64};
 const mainPlan=[foot,turn,greyJoin,sinkJoin,[lane,sinkJoin[1]-.32],[lane,septicPlan.existingFacadeY],[lane,septicPlan.futureFacadeY],xy(out)];
 const length=mainPlan.slice(1).reduce((m,p,i)=>m+span(mainPlan[i],p),0);
 const axis=graded(mainPlan,-.55-main*length,main);
 const common=[wc.name,tub.name],grey=[basin.name,machine.name];
 for(let i=1;i<axis.length;i++){
  run(out.name,[stack.name,...common,...(i>=3?grey:[]),...(i>=4?[sink.name]:[])],[axis[i-1],axis[i]],sizes.main,main);
 }
 const stackEnd=[...xy(stack),axis[0][2]+span(foot,xy(stack))];
 const roof=sewerRoofLayout(stack);
 run(sewerVentName,[stack.name],roof.coords,sizes.main,0,'vent');
 run(stack.name,[...common,sewerVentName],[roof.coords[0],[...xy(stack),1.0],[...xy(stack),.21],[...xy(stack),-.20],stackEnd,axis[0]],sizes.main,0,'stack');
 fit(stack.name,[...xy(stack),1.0],'verticalClean','Ревизия Ø110 · доступ из помещения');
 fit(stack.name,stackEnd,'base','Основание стояка · два отвода 45°');
 fit(out.name,axis[1],'bend110','Отвод Ø110 · 45°');
 fit(out.name,axis[5],'sleeve','Проход через северный фундамент существующего дома');
 fit(out.name,axis[6],'sleeve','Гильза в будущем фундаменте детской');
 // Прямая короткая подводка в эскизе соосна боковому раструбу вертикального тройника.
 const wcSlope=Math.tan((90-sewerFittingCatalog.wcTee.angle)*Math.PI/180);
 const bowl=graded([xy(wc),xy(stack)],.21,wcSlope);
 run(wc.name,[stack.name],bowl,sizes.main,wcSlope);
 fit(wc.name,bowl.at(-1),'wcTee','Врезка унитаза в вертикаль · тройник по системе рамы');
 const bathPlan=[xy(tub),[tub.x,stack.y+(stack.x-tub.x)],xy(stack)];
 const bathPipe=graded(bathPlan,-.20,small);
 run(tub.name,[stack.name],[[tub.x,tub.y,.045],...bathPipe],sizes.small,small);
 fit(tub.name,bathPipe[0],'drop50','Спуск от сифона ванны к ветви Ø50');
 fit(tub.name,bathPipe[1],'bend50','Отвод Ø50 · 45°');
 fit(tub.name,bathPipe.at(-1),'bathTee','Ответвление стояка Ø110 × 50 под унитазом');
 const greyX=5.00,merge=[greyX,machine.y-(greyX-machine.x)];
 const tail=graded([merge,[greyX,greyJoin[1]+(lane-greyX)],greyJoin],axis[2][2],small);
 run(basin.name,grey,tail,sizes.small,small);
 fit(basin.name,tail[1],'bend50','Отвод Ø50 · 45°');
 fit(basin.name,tail.at(-1),'tee110','Косой тройник Ø110 × 50 · 45°');
 for(const f of [basin,machine,sink]){
  const plan=f===sink?[xy(f),[lane-(f.y-sinkJoin[1]),f.y],sinkJoin]:f===machine?[xy(f),merge]:[xy(f),[greyX,f.y-(greyX-f.x)],merge];
  const branch=graded(plan,f===sink?axis[3][2]:tail[0][2],small);
  run(f.name,[],[[f.x,f.y,.39],...branch],sizes.small,small);
  fit(f.name,branch[0],'drop50','Поворот спуска Ø50 под прибором');
  if(plan.length===3)fit(f.name,branch[1],'bend50','Отвод Ø50 · 45°');
  if(f===sink||f===machine)fit(f.name,branch.at(-1),f===sink?'tee110':'tee50',f===sink?'Врезка мойки под западным краем люка · косой тройник Ø110 × 50 · 45°':'Косой тройник Ø50 × 50 · 45°');
 }
 const access=axis[4];
 fit(out.name,access,'mainClean','Прочистка Ø110 · из люка прихожей 2');
 return {pipes,fittings,axis,length,access,hatch};
}
function sewerRoofGuide(stack){
 const roof=sewerRoofLayout(stack),ridgeX=roof.ridgeX;
 const westDistance=stack.x-ridgeX;
 const left=17,top=26,scale=17;
 const x=v=>left+scale*v,y=v=>top+scale*(v-septicPlan.existingFacadeY);
 const sx=x(stack.x),sy=y(stack.y),rx=x(ridgeX),join=x(ROOMS[6].x);
 const sketch='<svg role="img" aria-label="Конёк и восточный скат над ванной. Вид сверху, север вверху" width="100%" viewBox="0 0 207 191">'+
 R(left,top,7.35*scale,8.85*scale,'#30373d','#a9b8bd',.8)+R(join,top,(7.35-ROOMS[6].x)*scale,8.85*scale,'#36453f')+
 P('M'+rx+' '+top+'v'+(8.85*scale),'#ffd184',1.5,'4 2')+T(rx,top-7,'Конёк',9,'#ffd184')+T(x(6),y(6.4),'Скат',8,'#bfdacb')+
 T(rx,y(5.1),'Кухня',8)+T(rx,y(9.1),'Спальня',8)+T(x(6),y(11.2),'Ванная',8)+circ(sx,sy,3,'#c49bff','#2e2537',.6)+T(sx+23,sy+3,'Стояк',8,'#dfcdff')+
 P('M'+sx+' '+sy+'L'+x(roof.hole[0])+' '+y(roof.hole[1]),sewerVentColor,1.5)+circ(x(roof.hole[0]),y(roof.hole[1]),3,sewerVentColor,'#21494b',.8)+'</svg>';
 return sketch+line('От стояка до оси конька в плане',fmt(westDistance,2)+' м')+
 para('Конёк существующего дома проходит с севера на юг над серединами кухни и спальни. От конька кровля понижается на восток над прихожей и ванной. Бирюзовая точка — эскиз прохода через шифер над северной частью спальни. Для выхода выберите ближайший подходящий промежуток между стропилами выше карниза. Если над прихожей есть перелом ската или отдельная низкая крыша, сначала снимите высоты с обеих сторон примыкания и проверьте, сообщаются ли чердачные пространства.');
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
 '<details class="offer"><summary>Фитинги на схеме</summary>'+notes.map(f=>'<button type="button" class="action" data-sewer-fitting="'+model.fittings.indexOf(f)+'">'+esc(typ(f.name+' · '+f.id))+'</button>').join('')+para('На спусках к лежащим трубам нужны плавные переходы. Комплектовать по монтажным длинам выбранных раструбов, сифонов и отвода рамы. Для стиральной машины предусмотреть сифон и подключение шланга по паспорту.')+'</details>')+
 card('Ванная и прихожая 1','Стояк и доступ для прочистки',para('Предложение — стояк Ø110 в восточном конце новой северной перегородки, рядом с рамой унитаза. Ревизия — закрываемое отверстие для прочистки. Крышку и инструмент должно быть удобно вынуть из отдельного проёма выше пола. Перед сборкой примерьте раструб, хомут, стойку каркаса и выключатели со стороны прихожей. Если места мало, расширьте сервисную зону в сторону прихожей после примерки.')+
 para('Фановый стояк Ø110 у унитаза проходит через холодный чердак и выходит наружу над шиферной кровлей. Холодный участок утепляют. Для выхода нужен проходной элемент — деталь, которая герметизирует стык трубы и кровли. Подберите его по материалу листа, профилю, уклону ската и наружному диаметру утеплённого выхода.')+
 sewerRoofGuide(stack)+
 para('В 3D бирюзовым показаны труба на чердаке, проход через скат и оголовок. Для эскиза принята точка в 1,3 м по горизонтали к востоку от оси конька. Высоты, уклон кровли и положение стропил требуют обмера. Точку прохода уточните по стропилам, высоте ската, открывающемуся южному окну ванной, окнам спальни, приточным отверстиям и дымоходу. При смещении трубы на чердаке предусматривают уклон для возврата конденсата к стояку. Для подбора прохода пригодятся фото маркировки листа и, если лист волнистый, шаг и высота волны. Эти сведения можно снять с запасного листа.')+
 para('Под ванной и прихожей 1 люков в тёплом полу нет. Под западным краем люка прихожей 2 расположены косой тройник кухонной мойки и отдельная прочистка магистрали, чуть севернее по ходу стока. Для спуска оставлена восточная часть проёма. Пунктир показывает эскизный проём 64 × 64 см. До настила сверьте его с лагами и габаритами раструбов. Проверьте рулеткой высоту подполья и достижимость крышки рукой и тросом. При недостатке места вывод прочистки поднимите в доступный шкаф. До настила выполните пролив всех приборов, осмотрите каждое соединение, проверьте уклоны и сфотографируйте трассы относительно лаг.'))+
 card('Монтаж','Отводы, сифоны и обратный клапан',para('Отвод меняет направление трубы. Под кухонной мойкой один отвод Ø50 на 45° переводит горизонтальную ветвь на диагональ. Под люком она входит в отдельный косой тройник. У основания стояка предусмотрены два отвода Ø110 по 45°. Повороты спусков от приборов Ø50 отмечены отдельно. Их фактическая высота зависит от сифонов и свободного места между лагами.')+
 para('От запаха защищает водяная пробка в сифоне. Предусмотрите сифон под ванной, умывальником и мойкой. У подвесного унитаза гидрозатвор встроен. Сливной шланг стиральной машины подсоединяют к штуцеру сифона либо к отдельному сифону для машины. Высоту петли шланга возьмите из инструкции к машине.')+
 para('Обратный канализационный клапан перекрывает обратный поток при подпоре. Для вашего септика решение пока открыто. Лазерным нивелиром с рейкой снимите от одного нуля отметки гидрозатворов, начиная с ванны, входа в септик и верха его крышки. По паспорту и рельефу определите, до какой высоты стоки могут подняться при переполнении. Одна глубина входного патрубка этого не показывает.')+
 para('Если подпор достигает сливов, определите с проектировщиком, какие ветви защищать и как ими пользоваться при закрытом затворе. Затвор на общем выпуске остановит также слив из самого дома. При наличии унитаза требуется устройство, допущенное для фекальных стоков. При необходимости пользоваться приборами во время подпора рассмотрите насосную установку. Предусмотрите место для открытия крышки и обслуживания устройства. До получения отметок клапан в закупку не включён.')+
 '<a href="https://www.kessel.com/planning-manual/detail/determination-of-the-backwater-level" target="_blank" rel="noopener">KESSEL · как определить уровень подпора ↗</a>')+
 card('Участок','Северный септик',para('От люка в прихожей 2 магистраль идёт прямо на север через линию существующего фундамента, под будущей детской и через её будущий северный фундамент. Принятый отступ от будущего фасада до ближайшей стенки септика — '+septicPlan.setback+' м. Модель предполагает входной патрубок на этой стенке, на оси трубы.')+
 sewerSitePlan(model)+
 '<a href="https://www.ostendorf-kunststoffe.com/en/downloads/product-data/" target="_blank" rel="noopener">Монтажные размеры фитингов Ostendorf ↗</a>');
}
// Проецируем каждую горловину вдоль присоединённого участка, в том числе по вертикали.
function sewerTeeSymbol(model,f,project){
 const arms=[];
 for(const pipe of model.pipes){
  pipe.coords.forEach((p,i)=>{
   if(!p.every((v,d)=>Math.abs(v-f.pos[d])<.0001))return;
   for(const j of [i-1,i+1]){
    const q=pipe.coords[j];if(!q)continue;
    const delta=q.map((v,d)=>v-p[d]),length=Math.hypot(...delta);
    if(length<.0001)continue;
    const dir=delta.map(v=>v/length);
    if(arms.some(a=>dir.every((v,d)=>Math.abs(a.dir[d]-v)<.01)))continue;
    arms.push({dir,diameter:pipe.diameter,inlet:j<i});
   }
  });
 }
 const [u,v]=project(...f.pos);
 const path=(arm,a,b)=>{
  const point=l=>project(...f.pos.map((c,d)=>c+l*arm.dir[d])).join(' ');
  return 'M'+point(a)+'L'+point(b);
 };
 return '<g data-tee-symbol="">'+arms.map(a=>P(path(a,0,.115),'#544838',a.diameter+.024)).join('')+
 arms.map(a=>P(path(a,0,.115),'#d5c29e',a.diameter)).join('')+
 arms.filter(a=>a.inlet).map(a=>P(path(a,.102,.125),'#f2c77e',a.diameter+.025)).join('')+
 circ(u,v,.018,'#fff1cd','none',0)+'</g>';
}
function sewerSymbols(project,focus=''){
 const model=sewerLayout(),onPlan=mode==='draw';
 const {x,y,width,depth}=model.hatch;
 const corners=[[x,y],[x+width,y],[x+width,y+depth],[x,y+depth]];
 const hatch='<g data-sewer-hatch="" pointer-events="none"><title>Люк прихожей 2 в плоскости пола. Врезка и прочистка у западного края, спуск с восточной стороны.</title>'+P('M'+corners.map(([u,v])=>project(u,v,0).join(' ')).join('L')+'Z','#ffcf8e',.018,'.08 .04')+'</g>';
 const [ex,ey]=project(...model.axis.at(-1));
 const future=onPlan&&!futureStage?'<g pointer-events="none">'+P('M0 '+septicPlan.existingFacadeY+'V0H7.35V'+septicPlan.existingFacadeY,'#86a49a',.024,'.12 .09')+T(3.68,1.6,'Будущие детские',.19,'#a3bcb2')+'</g>':'';
 return future+T(ex,ey-.26,'Септик',.19,'#f6cc88')+hatch+model.fittings.map((f,i)=>{
  const [x,y]=project(...f.pos);
  const symbol=sewerFittingCatalog[f.type].branch?sewerTeeSymbol(model,f,project):R(x-.04,y-.04,.08,.08,'#f2c77e','#403428',.012);
  return '<g class="hit" role="button" tabindex="0" data-sewer-fitting="'+i+'" aria-label="'+esc(f.name+' · '+f.id)+'" opacity="'+(focus&&f.id!==focus?.35:1)+'"><title>'+esc(typ(f.name))+'</title>'+circ(x,y,.105,'transparent','none',0)+symbol+'</g>';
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
