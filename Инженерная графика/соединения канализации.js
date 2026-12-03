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
 mainClean:{part:'Uponor HTP · ревизия Ø110, два раструба',sku:'3195088375',shape:'mainClean',diameter:110,note:'Прочистка расположена вдоль западного края люка, за врезкой мойки по течению. Возле прочистки показан вариант напольной стойки под трубой. Ставьте её на устойчивое основание после обмера подполья. Оставьте свободными спуск из люка, снятие крышки и ввод троса в сторону септика.'},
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
 return defs+assembly+labels+
 R(66,181,13,5,'#aab7bb','none',0,2)+T(109,187,'Тройник',11)+R(179,181,13,5,'#bea1dd','none',0,2)+T(217,187,'Трубы',11);
}

function sewerInlineAssembly(item){
 const {shape,diameter}=item,body='#a3b4bc',pipe='#b99bd8',rim='#33404a',gold='#ffce89';
 const tube=(path,color)=>P(path,rim,19)+P(path,color,16);
 // Открытая сторона раструба смотрит в сторону отрицательной местной оси X.
 const bell=(x,y,angle,color)=>'<g transform="translate('+x+' '+y+') rotate('+angle+')">'+
 R(0,-10,15,20,color,rim,1,2)+R(-1,-12,5,24,color,rim,1,1.5)+'</g>';
 const chevron=(x,y,angle)=>'<g transform="translate('+x+' '+y+') rotate('+angle+')">'+P('M-4 -4l5 4 -5 4','#fff9e7',2)+'</g>';
 if(shape==='sleeve'){
  return R(137,24,66,106,'#59636b')+R(128,61,84,35,'#283337',gold,2)+
   tube('M40 78H299',pipe)+chevron(273,78,0)+T(170,18,'Фундамент',12)+T(72,104,'Труба Ø110',12)+
   P('M212 64l18 -19h21',gold,1)+T(270,48,'Гильза',12,gold)+T(170,149,'Через гильзу проходит цельная труба',12);
 }
 if(shape==='bend')return tube('M41 49H89',pipe)+tube('M89 49H148Q155 49 160 54L203 97',body)+
  tube('M203 97L237 131',pipe)+bell(89,49,0,body)+bell(199,93,45,pipe)+chevron(58,49,0)+
  T(77,24,'Вход Ø'+diameter,12)+T(188,55,'45°',12,gold)+T(270,111,'Выход Ø'+diameter,12);
 if(shape==='base')return tube('M104 18V46',pipe)+tube('M104 46V69Q104 74 109 79L141 111Q146 116 153 116H214',body)+
  tube('M214 116H280',pipe)+bell(104,40,90,body)+bell(123,93,45,body)+bell(214,116,0,pipe)+chevron(262,116,0)+
  T(61,20,diameter===50?'Спуск':'Стояк',12)+T(184,82,'2 × 45°',12,gold)+T(248,141,'Выход Ø'+diameter,12);
 const upright=shape==='verticalClean';
 const revision=tube('M-107 0H-47',pipe)+tube('M47 0H107',pipe)+R(-48,-10,96,20,body,rim,1,2)+
  R(-13,-29,26,22,body,rim,1,2)+R(-18,-35,36,8,gold,rim,1,2)+
  bell(-49,0,0,body)+bell(49,0,180,body)+chevron(86,0,0);
 return '<g transform="'+(upright?'translate(165 78) rotate(90) scale(.64)':'translate(168 88)')+'">'+revision+'</g>'+
  (upright?T(235,29,'Стояк Ø110',12)+T(235,77,'Крышка',12,gold)+T(234,136,'Сток вниз ↓',12):
  T(168,37,'Съёмная крышка',12,gold)+T(80,119,'Вход Ø110',12)+T(257,119,'Выход Ø110',12));
}

// Наглядный разрез отдельной двухраструбной муфты. Стороны открыты, виден сквозной просвет.
function sewerCouplingDetail(diameter){
 const shell='#92ccc4',lip='#b4e3d9',ring='#ffd18e',tube='#b99bd8';
 const wall=(y,sign)=>'<g transform="translate(0 '+y+') scale(1 '+sign+')">'+
  R(48,0,119,4,tube)+R(174,0,118,4,tube)+R(108,-5,125,5,shell)+
  [108,225].map(x=>R(x,-8,8,5,lip)+R(x+2,-3,4,3,ring)).join('')+'</g>';
 return '<g data-sewer-coupling="">'+T(170,15,'Два гладких конца · муфта Ø'+diameter,12)+
 wall(45,1)+wall(64,-1)+P('M113 37l-12 -9H83',ring,1)+T(59,31,'Кольцо',10,ring)+
 P('M169 39V29h17',shell,1)+T(211,32,'Корпус',10,shell)+T(170,87,'Разрез · вариант при стыковке обрезков',10,'#c3cdd2')+'</g>';
}

function sewerSupportDetail(item){
 const vertical=['stackTee','verticalClean','base'].includes(item.shape);
 const substrate='#786f61',metal='#97d0d0',pipe='#b99bd8';
 if(item.shape==='sleeve')return '<g data-sewer-support="">'+T(170,16,'Опора наружной трубы',12)+
 R(44,53,250,16,'#847661','none',0,2)+R(59,42,220,12,pipe,'#514568',1,3)+
 T(170,85,'В траншее · подготовленное основание',11)+'</g>';
 if(item.shape==='mainClean')return '<g data-sewer-support="">'+
 R(43,67,87,7,substrate)+R(67,61,38,5,metal)+R(83,33,6,28,metal)+
 R(49,21,74,14,pipe,'#514568',1)+R(81,18,10,20,metal,'#355153',1,2)+
 T(220,29,'Опорная стойка с хомутом',12)+T(221,50,'Вариант возле прочистки',11,metal)+
 T(170,87,'Опора на устойчивое основание',10,'#c3cdd2')+'</g>';
 // Вид сбоку. Крепёж передаёт вес на основание, кольцо охватывает трубу.
 const clamp=R(43,12,8,48,substrate)+R(51,28,5,15,metal)+P('M56 35h28',metal,3)+
 R(84,3,15,61,pipe,'#514568',1)+R(81,31,21,8,metal,'#355153',1,2)+circ(82,35,2.2,'#e2efeb');
 return '<g data-sewer-support="">'+(vertical?'<g transform="translate(8 10)">'+clamp+'</g>':
 '<g transform="translate(123 -20) rotate(90)">'+clamp+'</g>')+
 T(220,30,vertical?'Опора вертикальной трубы':'Подвес трубы под полом',12)+
 T(220,50,vertical?'Хомут и шпилька к стене':'Хомут и шпилька к балке',11,metal)+
 T(170,87,'Крепление показано условно',10,'#c3cdd2')+'</g>';
}

function sewerFittingDrawing(f,item){
 const bodyHeight=item.branch?194:158;
 const row=(y,content)=>'<g transform="translate(0 '+y+')">'+P('M16 0H324','#364047',1)+content+'</g>';
 const height=bodyHeight+194;
 return '<svg role="img" aria-label="'+esc(f.name+' · узел, пример опоры и отдельная муфта в разрезе')+'" width="100%" viewBox="0 0 340 '+height+'">'+
 R(0,0,340,height,'#192124','none',0,8)+(item.branch?sewerTeeDrawing(f,item):sewerInlineAssembly(item))+
 row(bodyHeight+4,sewerSupportDetail(item))+row(bodyHeight+98,sewerCouplingDetail(item.diameter))+'</svg>';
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
 const supportNote=item.shape==='sleeve'?'В гильзе запланирован цельный участок. Если снаружи потребуется соединить два гладких конца, разместите муфту за пределами фундамента. Основание трубы уточните по грунту и паспорту наружной системы.':'При штатной сборке гладкий конец входит в раструб с уплотнительным кольцом. Отдельная муфта на рисунке пригодится, если после раскроя встретятся два гладких конца одного диаметра. Тип, шаг и крепёж опор подберите по системе труб и материалу стены или балки. При примерке оставьте доступ к обслуживаемым деталям.';
 dialog.innerHTML='<div class="connection-body"><header><div><small>'+esc(typ(f.id))+'</small><h2 id="sewer-fitting-title">'+esc(typ(f.name))+'</h2></div><button type="button" data-close-fitting autofocus>Закрыть ×</button></header>'+
 sewerFittingDrawing(f,item)+angleNote+(item.branch?para('Трубы входят в два расширенных конца тройника — раструба. Гладкий конец тройника входит в раструб следующей трубы по ходу стока. Форма показана условно, монтажную длину сверьте по выбранному изделию.'):'')+line('Ось узла · эскиз',fmt(Math.abs(level),1)+' см '+(level<0?'ниже':'выше')+' чистого пола')+para(note)+para(supportNote)+
 '<p><a target="_blank" rel="noopener" href="'+sewerProductUrls[item.sku]+'">'+esc(typ(item.part))+' ↗</a></p>'+line('Ozon · артикул',item.sku)+(item.quantity?line('На этот узел',item.quantity+' шт.'):'')+next+'</div>';
 if(!dialog.open)dialog.showModal();
 dialog.querySelector('[data-close-fitting]').focus();dialog.scrollTop=0;
}
document.addEventListener('keydown',e=>{
 const target=e.target.closest('g[data-sewer-fitting]');
 if(target&&!ruler.active&&(e.key==='Enter'||e.key===' ')){e.preventDefault();openSewerFitting(target)}
});
