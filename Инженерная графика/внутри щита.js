// Размеры в миллиметрах по заводскому чертежу mb21-48n, листы 1 и 2.
const cabinetSpec={
 name:'EKF PROXIMA ЩРН-48', article:'mb21-48n', width:300, height:610, depth:120,
 railPitch:130, firstRail:110, railLength:280, coverWidth:250, coverHeight:566,
 ozon:'https://www.ozon.ru/product/213269076/',
 drawing:'https://ekfgroup.com/uploads/products/5BB3ED090614ED1A62A79E115527DBB1.pdf'
};
// Доли ширины и глубины верхней стенки относительно её центра.
function cabinetEntryOffset(id){
 // Северные, западные и южные выходы собраны со стороны своих потолочных рядов.
 const order=[16,1,8,11,10,17,2,13,9,6,15,7,14,3,5];
 const index=order.indexOf(id),row=index%2,count=8;
 const offset=(Math.floor(index/2)+.5)/count-.5;
 return [(18+offset*(cabinetSpec.width-64))/cabinetSpec.width,row?.25:-.25];
}
const karatGuide='https://omsk.ie55.ru/images/doc/MAD22-5-016-C-30_rukovodstvo_po_ekspluatatsii.pdf';
const karatEMGuide='https://oktant.ru/upload/iblock/225/k2hike6vfql3h0dfr6uwtbqia4giv91a/%D0%A0%D1%83%D0%BA%D0%BE%D0%B2%D0%BE%D0%B4%D1%81%D1%82%D0%B2%D0%BE%20%D0%BF%D0%BE%20%D1%8D%D0%BA%D1%81%D0%BF%D0%BB%D1%83%D0%B0%D1%82%D0%B0%D1%86%D0%B8%D0%B8%20%D0%90%D0%92%D0%94%D0%A232%D0%95%D0%9C.pdf';
const chintCatalog='https://chint.ru/upload/iblock/5fe/ffcjs2gtw5x6xu8ak0nvbcm417iaynvp/%D0%9E%D0%B1%D0%BE%D1%80%D1%83%D0%B4%D0%BE%D0%B2%D0%B0%D0%BD%D0%B8%D0%B5%20%D0%BA%D0%BE%D0%BD%D0%B5%D1%87%D0%BD%D0%BE%D0%B3%D0%BE%20%D1%80%D0%B0%D1%81%D0%BF%D1%80%D0%B5%D0%B4%D0%B5%D0%BB%D0%B5%D0%BD%D0%B8%D1%8F.pdf';
const groupProducts=[
 {br:'C16',ma:30,series:'IEK KARAT АВДТ32',brand:'IEK',face:'АВДТ32',width:36,height:84,source:karatGuide,sku:'MAD22-5-016-C-30',cents:4538,store:'Electrica Shop',url:'https://electrica-shop.by/product/differencialnyj-avtomat-iek-karat-avdt32-1pn-c-16a-30ma-6ka-mad22-5-016-c-30'},
 {br:'B10',ma:30,series:'CHINT NB1L',brand:'CHINT',face:'NB1L',width:36,height:86,source:chintCatalog,sku:'203237',cents:7871,store:'Elektroshop',url:'https://elektroshop.by/product/chint-203237-avdt-nb1l-1p-n-b10-30ma-tip/'},
 {br:'C10',ma:30,series:'IEK KARAT АВДТ32',brand:'IEK',face:'АВДТ32',width:36,height:84,source:karatGuide,sku:'MAD22-5-010-C-30',cents:5209,store:'Electrica Shop',url:'https://electrica-shop.by/product/differencialnyj-avtomat-avdt-32-c10a-30ma-iek-karat-mad22-5-010-c-30'},
 {br:'C16',ma:10,series:'IEK KARAT АВДТ32EM',brand:'IEK',face:'АВДТ32EM',width:36,height:86,source:karatEMGuide,sku:'KA-VD14-1-016-C-010-A',cents:9230,store:'Ultraprice',url:'https://ultraprice.by/product/vyklyuchatel-avtomaticheskij-iek-karat-avdt32em-1p-n-c16-10ma-ka-vd14-1-016-c-010-a'}
];
function productMarket(p){return p.offer||'https://ozon.by/search/?text='+encodeURIComponent(p.sku)}
function productName(p){return p.series+' '+p.br+' · '+p.ma+' мА · тип A'}
const siteSupply={id:17,name:'Гараж и беседка',modules:4};
const siteBuildings=[{name:'Гараж',distance:30,code:'Г'},{name:'Беседка',distance:10,code:'Б'}];
function siteBranches(f){
 return ['Освещение','Розетки'].map((name,i)=>({code:f.code+(i+1),name}));
}
const siteSupplyNote='Верхнее место бывшей Л12 занято общим металлорукавом Л17. Кабель проходит по потолку прихожей 2 и спускается к блоку из двух наружных розеток. Позже в этой точке появится фасадный щиток с двумя отходящими подземными ветвями. Положение верхней муфты эскизное, диаметр и совместимость с корпусом требуют проверки.';
const siteCable='медь 3×2,5 мм²';
const siteCableItem='Кабель Л17 до северного фасада';
const siteSocketLimit='До 16 А суммарно на обе розетки';
const siteCableSizing='Для общего участка от щита до фасада в проекте принята '+siteCable+' с ограничением 16 А суммарно на временный блок розеток. Длину измерьте по потолочной трассе с подъёмом и спуском. Перед закупкой электрик проверит ввод дома, условия прокладки и защиту линии. Для будущих подземных ветвей он отдельно проверит сечение, падение напряжения и отключение при коротком замыкании до каждой постройки.';
const siteWelderNote='Инверторный полуавтомат подберём позже под подтверждённые возможности линии. Для варианта на 230 В проверьте в паспорте требуемую защиту и входной ток при нужном режиме сварки. Часть доступного тока займут одновременно включённые приборы в беседке и гараже.';
// Единая раскладка для однолинейной схемы, реек и объёмной модели.
function cabinetEquipment(future){
 const circuits=[
  [1,'Свет кухни и прихожей 2','B10',null,'3×1,5'],
  [2,future?'Свет спальни и детских':'Свет спальни','B10',null,'3×1,5'],
  [3,'Рабочая зона кухни','C16',30],[5,'Холодильник, СВЧ и вытяжка','C16',30],
  [6,'Котёл','B10',30],[7,'Кухня-гостиная','C16',30],
  [8,'Фен и полотенцесушитель','C16',10],[9,'Стиральная машина','C16',30],
  [10,'Спальня','C16',30],[11,'Розетки обеих детских','C16',30],
  [13,'Прихожие и улица','C16',30],[14,'Обогрев ввода и выпуска','C10',30,'3×1,5'],
  [15,'Свет ванной и прихожей 1','B10',30,'3×1,5',true],
  [16,'Уличное освещение','B10',30,'3×1,5',true]
 ].map(([id,n,br,ma,c='3×2,5',diff=false])=>({id,n,br,ma,c,preliminary:diff,product:ma?groupProducts.find(p=>p.br===br&&p.ma===ma):null,rcbo:!!ma||diff,rcd:ma?'АВДТ '+ma+' мА':diff?'АВДТ · уставка по проекту':'—',stub:!future&&id===11}));
 const inputs=[{t:'Q0',s:'Ввод',w:2},{t:'KV1',s:'РН',w:2},{t:'FV1',s:'УЗИП',w:2},{t:'Wh',s:'Счётчик',w:6}];
 const rows=[inputs,[]];let occupied=0;
 // Сохраняем место обеих детских между этапами строительства.
 for(const g of [...circuits.filter(g=>g.id!==11),...circuits.filter(g=>g.id===11)]){
  const w=g.product?Math.ceil(g.product.width/18):1;
  if(occupied+w>12){rows.push([]);occupied=0}
  rows.at(-1).push({g:g.id,t:g.stub?'Л'+g.id:(g.rcbo?'QFD':'QF')+g.id,s:g.stub?'место':g.br+(g.ma?' '+g.ma:''),w,empty:g.stub});
  occupied+=w;
 }
 while(rows.length<4)rows.push([]);
 rows[3].push({t:'Л'+siteSupply.id,s:siteSupply.name,w:siteSupply.modules,empty:true,site:siteSupply});
 return {GROUPS:circuits,DIN:{rows},hueOf:g=>(g*53+200)%360};
}
let cabinetBundle='right';
function bundleComparison(){
 const rows=[
  ['Доступ к проводам','Жгут виден от ввода до ряда. Проще проследить линию и найти её маркировку.','На лицевой стороне видны короткие отводы. Скрытую часть труднее осмотреть.'],
  ['Сборка и ремонт','Проще уложить и заменить жилу с лицевой стороны. Плотный жгут может мешать доступу к крайним клеммам.','Боковой проход свободнее. Для замены скрытой жилы может понадобиться снять аппараты или рейку.'],
  ['Место для укладки','Нужен боковой зазор для жгута и его поворотов к клеммам.','Нужен зазор за установленной рейкой с учётом крепежа и изгиба жил. Полная глубина корпуса 120 мм включает и место под аппараты.'],
  ['Вместимость','12 модулей. В ряд помещаются шесть выбранных дифавтоматов.','Те же 12 модулей. Перенос жгута освобождает боковой проход.']
 ];
 return '<details class="bundle-compare"><summary>Сравнить укладку сбоку и за рейками</summary><table aria-label="Сравнение укладки жил внутри щита"><thead><tr><th scope="col">Критерий</th><th scope="col">Сбоку</th><th scope="col">За рейками</th></tr></thead><tbody>'+rows.map(([name,side,rear])=>'<tr><th scope="row">'+panelText(name)+'</th><td>'+panelText(side)+'</td><td>'+panelText(rear)+'</td></tr>').join('')+'</tbody></table>'+para('Для первой самостоятельной сборки проще разобраться в боковой укладке. Задний вариант стоит выбирать после примерки в корпусе с установленными аппаратами.')+'</details>';
}
function cabinetPage(){
 const stage=futureStage?'future':'current';
 return '<article class="panel-sheet cab-page"><h2>EKF PROXIMA ЩРН-48</h2><p>Навесной корпус · 610 × 300 × 120 мм · 4 ряда по 12 модулей · IP31</p><div class="eng-controls" role="group" aria-label="Трасса жил внутри щита"><strong>Укладка жил</strong>'+[['right','Справа'],['rear','За рейками']].map(([key,name])=>'<button data-cabinet-bundle="'+key+'" aria-pressed="'+(cabinetBundle===key)+'">'+name+'</button>').join('')+'</div>'+bundleComparison()+'<iframe id="cabinet-scene" title="Интерактивная модель распределительного щита" allowfullscreen src="Инженерная графика/щит.html?v=hall-feeds&amp;stage='+stage+'&amp;bundle='+cabinetBundle+'"></iframe><p>Вариант за рейками показан внутри корпуса. До монтажа измерьте свободную глубину между задней стенкой, крепежом и рейками с установленными аппаратами. Боковая и задняя укладка используют одинаковые 12 модулей на ряд. Электрик проверит радиусы изгиба, крепление жгута, нагрев и доступ к клеммам. При недостаточном просвете используйте боковой канал или более глубокий корпус.</p><p>У корпуса три штатных отверстия Ø 30 мм снизу. Верхние вводы и укладка жил показаны по эскизу дома. Перед покупкой электрику нужно проверить вводы металлорукавов, глубину выбранного счётчика и условия его установки.</p><p><a href="'+cabinetSpec.ozon+'" target="_blank" rel="noopener">Корпус на Ozon</a> · <a href="'+cabinetSpec.drawing+'" target="_blank" rel="noopener">Размерный чертёж EKF</a></p></article>';
}
