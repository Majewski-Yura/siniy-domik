// Артикулы карточек Ozon. Размер раструбов и состав комплекта сверяют перед заказом.
const sewerProductUrls={
 '944912705':'https://ozon.by/product/otvod-kanalizatsionnyy-50-mm-45-gradusov-rtp-ugol-koleno-polipropilen-seryy-944912705/',
 '944912479':'https://ozon.by/product/otvod-kanalizatsionnyy-110-mm-45-gradusov-rtp-ugol-koleno-polipropilen-seryy-944912479/',
 '948351132':'https://ozon.by/product/troynik-kanalizatsionnyy-110-na-50-mm-45-gradusov-rtp-kosoy-polipropilen-seryy-948351132/',
 '948370824':'https://ozon.by/product/troynik-kanalizatsionnyy-50-mm-45-gradusov-rtp-50-50-kosoy-polipropilen-seryy-948370824/',
 '1542033512':'https://www.ozon.ru/product/troynik-kanalizatsionnyy-110-na-50-mm-87-gradusov-rtp-elite-110-50-87-iz-polipropilena-belyy-1542033512/',
 '648573336':'https://www.ozon.ru/product/flextron-troynik-universalnyy-vnutrennyaya-kanalizatsiya-110-h110-mm-90-87-5-gradusov-648573336/',
 '3195088375':'https://www.ozon.ru/product/reviziya-uponor-htp-110-mm-dvuhrastrubnaya-kanalizatsionnaya-3195088375/',
 '3271383318':'https://ozon.by/product/truba-kanalizatsionnaya-110-mm-2-m-naruzhnaya-1-sht-valfex-3271383318/',
};
const sewerFittingCatalog={
 bend50:{part:'РТП · отвод Ø50 × 45°',sku:'944912705',shape:'bend',diameter:50},
 bend110:{part:'РТП · отвод Ø110 × 45°',sku:'944912479',shape:'bend',diameter:110},
 drop50:{part:'РТП · отвод Ø50 × 45°',sku:'944912705',quantity:2,shape:'base',diameter:50,note:'Плавный поворот вертикального спуска под полом показан парой отводов по 45°. Примерьте детали с сифоном и лагами. Если выпуск сифона уже направлен вдоль трассы, скорректируйте число отводов по месту.'},
 base:{part:'РТП · отвод Ø110 × 45°',sku:'944912479',quantity:2,shape:'base',diameter:110,note:'Два отвода последовательно переводят поток из вертикального стояка в магистраль под полом. Примерьте оба раструба по месту.'},
 tee110:{part:'РТП · косой тройник Ø110 × 50 × 45°',sku:'948351132',shape:'tee',diameter:110,branch:50},
 tee50:{part:'РТП · косой тройник Ø50 × 50 × 45°',sku:'948370824',shape:'tee',diameter:50,branch:50},
 bathTee:{part:'РТП ELITE · тройник Ø110 × 50 × 87°',sku:'1542033512',shape:'stackTee',angle:87,diameter:110,branch:50,note:'Боковой раструб принимает слив ванны ниже подключения унитаза. До сборки проверьте отметку сифона и совместимость раструбов.'},
 wcTee:{part:'Flextron · тройник Ø110 × 110 × 87,5°',sku:'648573336',shape:'stackTee',angle:87.5,diameter:110,branch:110,note:'Для эскиза боковой патрубок соосен короткому подводу от унитаза. При примерке рамы измерьте высоты осей от чистого пола и расстояние до стояка. Проверьте направление комплектного отвода, диаметр выпуска (может потребоваться переход Ø90/110) и монтажную длину с учётом раструбов. Соединения должны сойтись без натяга.'},
 verticalClean:{part:'Uponor HTP · ревизия Ø110, два раструба',sku:'3195088375',shape:'verticalClean',diameter:110,note:'Крышку разверните к сервисному проёму. До зашивки проверьте рукой, что её можно снять и ввести трос.'},
 mainClean:{part:'Uponor HTP · ревизия Ø110, два раструба',sku:'3195088375',shape:'mainClean',diameter:110,note:'Прочистка расположена вдоль западного края люка, за врезкой мойки по течению. При примерке проверьте снятие крышки и ввод троса в сторону септика.'},
 sleeve:{part:'VALFEX · наружная труба Ø110, 2 м',sku:'3271383318',shape:'sleeve',diameter:110,note:'По ссылке проходящая через фундамент труба. Гильзу и уплотнение подбирают отдельно по конструкции фундамента, толщине стены и ожидаемой осадке.'}
};

// Деталь в сборе. Местная ось X направлена к гладкому выпуску тройника.
function sewerTeeDrawing(f,item){
 const upright=item.shape==='stackTee',angle=upright?-item.angle:45;
 const half=16,side=half*item.branch/item.diameter;
 const shell='url(#sewer-shell)',pipe='url(#sewer-pipe)',edge='#273238';
 const gradient=(id,colors)=>'<linearGradient id="'+id+'" x2="0" y2="1" gradientUnits="objectBoundingBox">'+
 colors.map(([at,color])=>'<stop offset="'+at+'" stop-color="'+color+'"/>').join('')+'</linearGradient>';
 const sideSign=upright?1:-1;
 const saddle='M-150 '+(sideSign*150)+'H150V'+(sideSign*half)+'H20Q-12 '+(sideSign*(half-5))+' -40 '+(sideSign*half)+'H-150Z';
 const defs='<defs><clipPath id="sewer-saddle"><path d="'+saddle+'"/></clipPath>'+gradient('sewer-shell',[[0,'#68777f'],['22%','#d7e1e3'],['50%','#9eacb1'],['86%','#74848c'],[1,'#52616a']])+
 gradient('sewer-pipe',[[0,'#795a9d'],['25%','#dbc8f4'],['54%','#b59bd8'],[1,'#70548e']])+'</defs>';
 function socket(r){
  return '<g data-socket="">'+R(-57,-r-2,24,2*r+4,shell,edge,1,2)+
   R(-62,-r-4,8,2*r+8,shell,edge,1,1.8)+P('M-59 '+(-r-2.3)+'v'+(2*r+4.6),'#e1e7e7',1)+'</g>';
 }
 const arrow=P('M-4 -4l5 4 -5 4','#fffbe7',2);
 const branchAngle='rotate('+angle+')';
 const start=upright?-94:-131,finish=upright?106:135;
 const branchLength=upright?133:101;
 const inlet=R(start,-half,-54-start,2*half,pipe,edge,1);
 const branchIn='<g transform="'+branchAngle+'">'+R(-branchLength,-side,branchLength-54,2*side,pipe,edge,1)+
 '<g transform="translate('+(-branchLength+12)+' 0)">'+arrow+'</g></g>';
 const outline=R(-57,-half,111,2*half,shell,edge,1.2,1);
 const arm='<g clip-path="url(#sewer-saddle)"><g transform="'+branchAngle+'">'+R(-56,-side,56,2*side,shell,edge,1,1)+socket(side)+'</g></g>';
 const downstream=R(49,-half-2.5,21,2*half+5,pipe,edge,1,2)+R(46,-half-4,7,2*half+8,pipe,edge,1,1.5);
 const assembly='<g data-tee-body="" transform="'+(upright?'translate(175 96) rotate(90) scale(.76)':'translate(173 109)')+'">'+
 inlet+branchIn+R(54,-half,finish-54,2*half,pipe,edge,1)+outline+arm+socket(half)+downstream+
 '<g transform="translate('+(finish-12)+' 0)">'+arrow+'</g></g>';
 let angleMark='';
 if(upright){
  const tilt=(90-item.angle)*Math.PI/180;
  const onBranch=r=>(175-r*Math.cos(tilt))+' '+(96-r*Math.sin(tilt));
  angleMark=P('M175 46V96L'+onBranch(60),'#47515a',.9,'3 2')+
   P('M'+onBranch(31)+'A31 31 0 0 1 175 65','#ffce89',1.3);
 }
 const labels=upright?angleMark+T(236,34,'Стояк Ø110',12)+T(72,73,(f.type==='wcTee'?'От унитаза Ø':'От ванны Ø')+item.branch,11)+
 T(230,157,'Сток вниз ↓',12)+T(137,56,String(item.angle).replace('.',',')+'°',12,'#ffce89'):
 T(74,22,'Ветвь Ø'+item.branch,12)+T(220,67,'45°',12,'#ffce89')+
 T(63,146,'Вход Ø'+item.diameter,11)+T(268,146,'Выход Ø'+item.diameter,11);
 return '<svg role="img" aria-label="'+esc(f.name+' · корпус, два входных раструба и гладкий выпуск')+'" width="100%" viewBox="0 0 340 194">'+
 defs+R(0,0,340,194,'#192124','none',0,8)+assembly+labels+
 R(66,181,13,5,'#aab7bb','none',0,2)+T(109,187,'Тройник',11)+R(179,181,13,5,'#bea1dd','none',0,2)+T(217,187,'Трубы',11)+'</svg>';
}

function sewerFittingDrawing(f,item){
 if(item.branch)return sewerTeeDrawing(f,item);
 const vertical=item.shape==='verticalClean';
 const main=vertical?'M180 24V112':'M80 82H274';
 const strokes={bend:['M65 42H136L200 106'],base:['M110 19V48L145 83H266'],verticalClean:[main,'M180 63H145'],mainClean:[main,'M170 82V55'],sleeve:[main]};
 let svg='<svg role="img" aria-label="'+esc('Схема соединения · '+f.name)+'" width="100%" viewBox="0 0 340 146">'+R(0,0,340,146,'#192124','none',0,8);
 if(item.shape==='sleeve')svg+=R(147,22,48,91,'#555e5e')+R(132,66,80,32,'#20282a','#ffcf8e',2)+T(171,17,'Гильза',10);
 strokes[item.shape].forEach((path,i)=>{
  const w=i&&item.branch===50&&item.diameter===110?8:13;
  svg+=P(path,'#514568',w+4)+P(path,'#bf9eeb',w);
 });
 let arrows,labels;
 if(item.shape==='bend'){
  arrows='M116 36l7 6 -7 6M182 95l10 2 -2 -10';labels=T(83,27,'Вход Ø'+item.diameter,12)+T(222,124,'Выход Ø'+item.diameter,12)+T(177,52,'45°',12,'#ffcf8e');
 }else if(item.shape==='base'){
  arrows='M104 33l6 7 6 -7M245 77l7 6 -7 6';labels=T(71,20,item.diameter===50?'От прибора':'Стояк',12)+T(159,50,'2 × 45°',12,'#ffcf8e')+T(230,103,'В трубу Ø'+item.diameter,12);
 }else if(vertical){
  arrows='M174 91l6 8 6 -8';labels=T(232,32,'Стояк Ø110',12)+T(180,135,'В магистраль ↓',12);
  svg+=R(134,52,8,22,'#f3c880')+T(94,66,'Крышка',12);
 }else{
  arrows='M248 76l8 6 -8 6';labels=T(72,107,'Ø'+item.diameter,12)+T(233,113,'По ходу стока',12);
  if(item.shape==='mainClean')svg+=R(159,45,22,7,'#f3c880')+T(170,33,'Съёмная крышка',12);
 }
 return svg+P(arrows,'#fff9e7',2.4)+labels+'</svg>';
}

function openSewerFitting(trigger){
 const {fittings,pipes}=sewerLayout(),index=Number(trigger.dataset.sewerFitting),f=fittings[index];
 if(!f)return;
 const item=sewerFittingCatalog[f.type];
 let dialog=document.getElementById('sewer-fitting-popup');
 if(!dialog){
  dialog=document.createElement('dialog');dialog.id='sewer-fitting-popup';dialog.setAttribute('aria-labelledby','sewer-fitting-title');
  document.body.append(dialog);
  dialog.addEventListener('click',e=>{if(e.target===dialog||e.target.closest('[data-close-fitting]'))dialog.close()});
  dialog.addEventListener('close',()=>{if(dialog.returnTarget?.isConnected)dialog.returnTarget.focus({preventScroll:true})});
 }
 if(!dialog.open)dialog.returnTarget=trigger;
 // В плане разные высоты стояка проецируются в одну точку. Показываем все доступные узлы этой оси.
 const neighbors=fittings.map((part,i)=>({part,i})).filter(({part,i})=>i!==index&&Math.hypot(part.pos[0]-f.pos[0],part.pos[1]-f.pos[1])<.015);
 const next=neighbors.length?'<details><summary>Другие соединения на этой оси</summary>'+neighbors.map(({part,i})=>'<button type="button" class="action" data-sewer-fitting="'+i+'">'+esc(typ(part.name))+'</button>').join('')+'</details>':'';
 const sink=f.type==='tee110'&&f.id===points.sewer[6].name;
 const note=item.note||(sink?'Труба мойки Ø50 входит по диагонали под западным краем люка в прихожей 2. Боковой раструб принимает стоки кухни, общий выход Ø110 направлен к северному септику.':item.branch?'Боковой раструб принимает сток от прибора. Общий выход направлен вниз по уклону магистрали.':'Поворот трубы в плане. До закрытия пола проверьте уклон уровнем и пролейте ветвь водой.');
 let angleNote='';
 if(f.type==='wcTee'){
  const [a,b]=pipes.find(p=>p.id===f.id).coords;
  const span=Math.hypot(b[0]-a[0],b[1]-a[1]);
  angleNote=para('Угол '+fmt(item.angle,1)+'° отсчитан от вертикали. Боковой вход наклонён на '+fmt(90-item.angle,1)+'° к горизонту. Сток идёт от рамы с понижением к стояку.')+
   line('Расстояние между осями в плане',fmt(span*100,0)+' см')+
   line('Перепад оси на этом участке','≈ '+fmt((a[2]-b[2])*1000,0)+' мм');
 }
 const level=f.pos[2]*100;
 dialog.innerHTML='<div class="connection-body"><header><div><small>'+esc(typ(f.id))+'</small><h2 id="sewer-fitting-title">'+esc(typ(f.name))+'</h2></div><button type="button" data-close-fitting autofocus>Закрыть ×</button></header>'+
 sewerFittingDrawing(f,item)+angleNote+(item.branch?para('Трубы входят в два расширенных конца тройника — раструба. Гладкий конец тройника входит в раструб следующей трубы по ходу стока. Форма показана условно, монтажную длину сверьте по выбранному изделию.'):'')+line('Ось узла · эскиз',fmt(Math.abs(level),1)+' см '+(level<0?'ниже':'выше')+' чистого пола')+para(note)+
 '<p><a target="_blank" rel="noopener" href="'+sewerProductUrls[item.sku]+'">'+esc(typ(item.part))+' ↗</a></p>'+line('Ozon · артикул',item.sku)+(item.quantity?line('На этот узел',item.quantity+' шт.'):'')+next+'</div>';
 if(!dialog.open)dialog.showModal();
 dialog.querySelector('[data-close-fitting]').focus();dialog.scrollTop=0;
}
document.addEventListener('keydown',e=>{
 const target=e.target.closest('g[data-sewer-fitting]');
 if(target&&!ruler.active&&(e.key==='Enter'||e.key===' ')){e.preventDefault();openSewerFitting(target)}
});
