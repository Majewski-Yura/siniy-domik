// Чертежи, данные и объёмная модель из «Инженерные сети 1».
(function(){
const f = n => +(+n).toFixed(3);
const fmt = (n,d=1) => (+n).toFixed(d).replace('.',',');
const esc = s => String(s).replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;');

/* ---------- house geometry (metres) ---------- */
const OUT=[0,0,7.45,8.95];
const GHOST=(()=>{ let g='<g class="ghostL">';
  g+='<rect class="ghost" x="7.45" y="0" width="2.8" height="8.95"/><path class="ghost thin" d="M7.45 .3H9.95V8.65H7.45M7.45 4.2H9.95M7.45 4.45H9.95"/>';
  [[2.69,3.57],[5.03,5.85]].forEach(([a,b])=>g+=`<rect class="fdoor" x="7.15" y="${a}" width=".3" height="${(b-a).toFixed(2)}"><title>Будущий проём в детскую</title></rect>`);
  g+='<text class="ghost-t" x="8.9" y="2.2">Детская Алисы</text><text class="ghost-s" x="8.9" y="2.45">пристройка — позже</text>';
  g+='<text class="ghost-t" x="8.9" y="6.5">Детская Лёши</text><text class="ghost-s" x="8.9" y="6.75">пристройка — позже</text>';
  return g+'</g>'; })();

const ROOMS=[
  {n:'Кухня-гостиная',x:.3,y:.3,w:4.2,h:3.9,lx:2.6,ly:3.05},
  {n:'Спальня',x:.3,y:4.45,w:4.2,h:4.2,lx:3.0,ly:6.63},
  {n:'Ванная',x:4.75,y:.3,w:2.4,h:2.15,lx:6.0,ly:1.85},
  {n:'Прихожая 2',x:4.75,y:2.57,w:2.4,h:1.63,lx:5.95,ly:3.5},
  {n:'Прихожая 1',x:4.75,y:4.45,w:2.4,h:4.2,lx:5.9,ly:6.43},
];
const HALL=[4.75,2.57,2.4,6.08], STUBS=[[4.75,4.2,1.08,.25],[6.75,4.2,.4,.25]];
const OPENINGS=[[4.5,3.32,.25,.78],[4.5,5.24,.25,.78],[5.68,2.45,.65,.12],[5.57,8.65,.99,.3]];
const WINDOWS=[[0,1.0,.3,.75],[0,2.55,.3,.75],[0,5.29,.3,.75],[0,6.94,.3,.75],[1.23,8.65,.75,.3],[2.78,8.65,.75,.3]];
const DOORS=[{h:[4.5,4.1],l:[3.72,4.1],o:[4.5,3.32]},{h:[4.5,5.24],l:[3.72,5.24],o:[4.5,6.02]},{h:[6.33,2.57],l:[6.33,3.22],o:[5.68,2.57]},{h:[6.56,8.95],l:[6.56,9.94],o:[5.57,8.95]}];
const FURN=[
  [.3,.3,.6,.6,'Котёл',0,1],[.9,.3,.61,.6,'Холод.'],[1.51,.3,.6,.6,'СВЧ ↑'],[2.11,.3,.6,.6,'Плита'],[2.71,.3,.61,.6,''],[3.32,.3,.6,.6,'Мойка',0,1],[3.92,.3,.58,.6,'Тумба'],
  [.3,1.76,1.7,.79,'Стол',.25],[.3,3.3,2.07,.9,'Диван'],[4.35,1.57,.15,1.06,''],
  [.3,4.45,1.6,.59,'Тумба, ТВ'],[1.9,4.45,2.6,.59,'Шкаф'],[.3,6.65,1.6,2,'Кровать 1,6×2'],
  [4.77,.5,.69,1.8,'Ванна',.25,1],[6.5,.53,.65,.345,'Унитаз',.15,1],[6.67,.92,.48,.79,'Раковина',0,1],[6.67,1.71,.48,.49,'СМ',0,1],[6.44,2.35,.71,.1,''],
  [4.77,6.15,.59,2.5,'Шкаф'],
];
const CHAIRS=[[.9,1.52],[1.51,1.52],[.9,2.79],[1.51,2.79]];

/* ---------- plumbing ---------- */
// PEX-a, collector layout, every pipe in one piece from the collector; all runs along walls inside the house
const COLD = [
  {pts:[[3.82,10.03],[3.82,8.95]], d:32, outside:true},
  {pts:[[3.82,8.95],[3.82,.72],[3.54,.72]], d:32, ground:true},
  {pts:[[3.3,.72],[3.15,.72],[3.15,.66]], d:20, n:'Подвод к коллектору'},
  {pts:[[2.76,.46],[.62,.46],[.62,.42]], d:16, n:'Котёл'},
  {pts:[[3.27,.38],[3.7,.38],[3.7,.32]], d:16, n:'Мойка'},
  {pts:[[3.27,.46],[5.22,.46],[5.22,.49]], d:16, n:'Ванна'},
  {pts:[[3.27,.5],[7.07,.5],[7.07,.6],[7.12,.6]], d:16, n:'Унитаз'},
  {pts:[[3.27,.58],[6.99,.58],[6.99,1.41],[7.12,1.41]], d:16, n:'Раковина'},
  {pts:[[3.27,.62],[6.95,.62],[6.95,1.95],[7.12,1.95]], d:16, n:'Стиральная машина'},
  {pts:[[2.95,.32],[2.95,-.14]], d:16, n:'Незамерзающий кран на улицу'},
];
const HOT = [
  {pts:[[.75,.42],[.75,.4],[2.76,.4]], d:20, n:'От котла к коллектору'},
  {pts:[[3.27,.34],[3.55,.34],[3.55,.32]], d:16, n:'Мойка'},
  {pts:[[3.27,.42],[5.07,.42],[5.07,.49]], d:16, n:'Ванна'},
  {pts:[[3.27,.54],[7.03,.54],[7.03,1.21],[7.12,1.21]], d:16, n:'Раковина'},
];
const RUNS = [
  {x:.55, y:.31, w:3.95, h:.35, t:'за гарнитуром, h 0,1–0,2'},
  {x:4.5, y:.38, w:.25, h:.28, t:''},
  {x:4.75, y:.31, w:2.4, h:.19, t:'ложная стена 20 см'},
  {x:6.91, y:.66, w:.24, h:1.5, t:''},
];
const KSH = {x:2.76, y:.32, w:.51, h:.34};
window.HOUSE=Object.assign(window.HOUSE||{},{WATER:{COLD,HOT}});
const SEW = [
  {pts:[[3.62,.32],[3.62,.42],[3.7,.5],[6.89,.5],[6.93,.46]], d:50},
  {pts:[[5.1,.72],[5.1,.64],[5.24,.5]], d:50},
  {pts:[[7.12,1.95],[7.07,1.9],[7.07,.5]], d:50},
  {pts:[[7.12,1.37],[7.07,1.31]], d:50},
  {pts:[[7.08,.71],[7.03,.5]], d:110},
  {pts:[[7.01,.4],[7.01,-1]], d:110, out:true},
];
const STACK = {x:7.01, y:.4};
const NODE = {x:3.42, y:.72};

const FIX = [
  {n:'Мойка на кухне', x:3.62, y:.3, r:'Кухня', c:'0,5', h:'0,5', s:'Ø50, 0,45', note:'Холодная и горячая — отдельными трубами от коллекторов, межосевое 15 см.'},
  {n:'Газовый котёл', x:.6, y:.55, r:'Кухня', c:'вход, ≈1,1', h:'выход, ≈1,1', s:'—', note:'Двухконтурный: холодная PEX-a 16 от коллектора на вход, горячая PEX-a 20 с выхода обратно в коллектор горячей воды. Обе трубы — за гарнитуром. Высоты — по паспорту котла.'},
  {n:'Ванна', x:4.77, y:.99, r:'Ванная', c:'0,8', h:'0,8', s:'Ø50, у пола', note:'Ванна 1,8 м. Смеситель — на ложной стене за изголовьем, на 15–20 см выше борта, межосевое 15 см; трубы приходят внутри ложной стены. Под ванной люк к сифону.'},
  {n:'Унитаз-компакт с косым выпуском', x:7.15, y:.6, r:'Ванная', c:'0,2', h:'—', s:'Ø110, косой 45°', note:'Керамин Толедо МЛ, 65×34,5 см. Косой выпуск уходит вниз под 45° — прямой манжетой Ø110 в косой тройник 110×110×45° на стояке у самого пола, без гофры. Холодная из короба у стены, сбоку от бачка, с угловым краном. Под унитазом между лагами — фанера 18–20 мм для крепления.'},
  {n:'Раковина', x:7.15, y:1.31, r:'Ванная', c:'0,55', h:'0,55', s:'Ø50, 0,5', note:'Горячая слева, холодная справа, межосевое 15–20 см.'},
  {n:'Незамерзающий уличный кран', x:2.95, y:-.1, r:'Улица, северная стена кухни', c:'0,5 снаружи', h:'—', s:'—', note:'Кран с длинным штоком сквозь стену: запорный клапан внутри, в тёплом коллекторном шкафу, снаружи только носик. Длина — под толщину стены с отделкой (≈ 350 мм). Ставится с уклоном 2–3° наружу, чтобы вода из штока стекала. На зиму шланг снимать, иначе вода в нём не даст крану опорожниться и его разорвёт.'},
  {n:'Стиральная машина', x:7.15, y:1.95, r:'Ванная', c:'0,6', h:'—', s:'Ø50, 0,6', note:'Вывод холодной с шаровым краном. Слив — через сифон с обратным клапаном, не ниже 0,5 м от пола.'},
];

/* ---------- draw ---------- */
const svg=document.getElementById('wplan'); let o='';
o+=`<rect class="wallfill" x="0" y="0" width="${OUT[2]}" height="${OUT[3]}"/>`;
ROOMS.forEach(r=>{ if(!r.n.startsWith('Прихожая')) o+=`<rect class="room" x="${r.x}" y="${r.y}" width="${r.w}" height="${r.h}"/>`; });
o+=`<rect class="room" x="${HALL[0]}" y="${HALL[1]}" width="${HALL[2]}" height="${HALL[3]}"/>`;
STUBS.forEach(s=>o+=`<rect class="wallfill" x="${s[0]}" y="${s[1]}" width="${s[2]}" height="${s[3]}"/>`);
OPENINGS.forEach(([x,y,w,h])=>{ const p=.016; o+= w<h ? `<rect class="opening" x="${f(x-p)}" y="${y}" width="${f(w+2*p)}" height="${h}"/>` : `<rect class="opening" x="${x}" y="${f(y-p)}" width="${w}" height="${f(h+2*p)}"/>`; });
WINDOWS.forEach(([x,y,w,h])=>{ o+=`<rect class="win" x="${x}" y="${y}" width="${w}" height="${h}"/>`;
  [.42,.58].forEach(k=>o+= w>h ? `<line class="winl" x1="${x}" y1="${f(y+h*k)}" x2="${f(x+w)}" y2="${f(y+h*k)}"/>` : `<line class="winl" x1="${f(x+w*k)}" y1="${y}" x2="${f(x+w*k)}" y2="${f(y+h)}"/>`); });
DOORS.forEach(d=>{ const [hx,hy]=d.h,[lx,ly]=d.l,[ox,oy]=d.o, r=Math.hypot(lx-hx,ly-hy), sw=((lx-hx)*(oy-hy)-(ly-hy)*(ox-hx))>0?1:0;
  o+=`<path class="swing" d="M${lx} ${ly}A${f(r)} ${f(r)} 0 0 ${sw} ${ox} ${oy}"/><line class="leaf" x1="${hx}" y1="${hy}" x2="${lx}" y2="${ly}"/>`; });
o+=`<g class="furnL">`;
FURN.forEach(([x,y,w,h,t,rx,wet])=>{ o+=`<rect class="furn${wet?' wet':''}" x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx||.02}"/>`;
  if(t){ const v=h>w*1.6&&w<.7, cx=f(x+w/2), cy=f(y+h/2); o+=`<text class="furn-t" x="${cx}" y="${cy}"${v?` transform="rotate(-90 ${cx} ${cy})"`:''}>${t}</text>`; } });
CHAIRS.forEach(([x,y])=>o+=`<circle class="furn" cx="${x}" cy="${y}" r=".22"/>`);
o+=`</g>`;
function dimV(x,ys){ let g=`<line class="dim" x1="${x}" y1="${ys[0]}" x2="${x}" y2="${ys[ys.length-1]}"/>`;
  ys.forEach(y=>g+=`<line class="dim" x1="${f(x-.07)}" y1="${y}" x2="${f(x+.07)}" y2="${y}"/><line class="dim" x1="${f(x-.045)}" y1="${f(y+.045)}" x2="${f(x+.045)}" y2="${f(y-.045)}"/>`);
  for(let i=0;i<ys.length-1;i++){ const h=ys[i+1]-ys[i]; if(h>=.25){ const cx=f(x-.06), cy=f((ys[i]+ys[i+1])/2); g+=`<text class="dim-t" x="${cx}" y="${cy}" transform="rotate(-90 ${cx} ${cy})">${Math.round(h*1000)}</text>`; } }
  return g; }
function dimH(y,xs){ let g=`<line class="dim" x1="${xs[0]}" y1="${y}" x2="${xs[xs.length-1]}" y2="${y}"/>`;
  xs.forEach(x=>g+=`<line class="dim" x1="${x}" y1="${f(y-.07)}" x2="${x}" y2="${f(y+.07)}"/><line class="dim" x1="${f(x-.045)}" y1="${f(y+.045)}" x2="${f(x+.045)}" y2="${f(y-.045)}"/>`);
  for(let i=0;i<xs.length-1;i++){ const w=xs[i+1]-xs[i]; if(w>=.25) g+=`<text class="dim-t" x="${f((xs[i]+xs[i+1])/2)}" y="${f(y+.2)}">${Math.round(w*1000)}</text>`; }
  return g; }
o+=dimV(-.3,[0,.3,4.2,4.45,8.65,8.95])+dimV(-.68,[0,8.95]);
o+=GHOST+dimH(10.33,[0,.3,4.5,4.75,7.15,7.45]);
ROOMS.forEach(r=>o+=`<text class="rl" x="${r.lx}" y="${r.ly}">${r.n}</text><text class="ra" x="${r.lx}" y="${f(r.ly+.22)}">${fmt(r.w)}×${fmt(r.h)} · ${fmt(r.w*r.h)} м²</text>`);
window.HOUSE=Object.assign(window.HOUSE||{},{planBase:o});

const path = pts => 'M'+pts.map(([x,y])=>`${f(x)} ${f(y)}`).join('L');
const plen = pts => pts.slice(1).reduce((a,p,i)=>a+Math.hypot(p[0]-pts[i][0],p[1]-pts[i][1]),0);
function arrowAt(a,b,cls,size=.09){ const mx=(a[0]+b[0])/2, my=(a[1]+b[1])/2, L=Math.hypot(b[0]-a[0],b[1]-a[1]); if(L<.35) return '';
  const ux=(b[0]-a[0])/L, uy=(b[1]-a[1])/L, px=-uy, py=ux;
  return `<path class="${cls}" d="M${f(mx+ux*size)} ${f(my+uy*size)}L${f(mx-ux*size+px*size*.7)} ${f(my-uy*size+py*size*.7)}L${f(mx-ux*size-px*size*.7)} ${f(my-uy*size-py*size*.7)}Z"/>`; }

// sewer
o+=`<g class="L-sew">`;
SEW.forEach(p=>{ o+=`<path class="p-sew${p.d===110?' big':''}" d="${path(p.pts)}"/>`; for(let i=0;i<p.pts.length-1;i++) o+=arrowAt(p.pts[i],p.pts[i+1],'arrow-s'); });
o+=`<text class="tag s" x="6.01" y=".67" text-anchor="middle">К1 Ø50 →</text>`;
o+=`<text class="tag s" x="7.15" y="-1.08" text-anchor="start">Выпуск К1 Ø110 · i=0,02 → септик (север)</text>`;
o+=`<text class="tag s" x="6.57" y="1.62" text-anchor="end">К1 Ø50</text>`;
o+=`<g class="el" tabindex="0" role="button" data-info="${esc('Стояк К1-1 Ø110 — в углу за унитазом, в коробе из ГКЛВ до потолка; ревизия на 1 м за люком 20×30. Выше — фановая труба сквозь потолок в гильзе, через чердак в утеплителе и над шиферной кровлей через эластичную проходку, сверху колпак. Внизу 2 отвода 45° в выпуск через стену.')}"><title>Стояк К1-1 Ø110</title><circle class="stack" cx="${STACK.x}" cy="${STACK.y}" r=".11"/></g>`;
o+=`<text class="tag s" x="6.81" y=".2" text-anchor="end">Ст К1-1</text>`;
o+=`</g>`;
// wall runs (boxes / behind cabinets)
o+=`<g class="runs">`;
RUNS.forEach(r=>{ o+=`<rect class="run" x="${r.x}" y="${r.y}" width="${r.w}" height="${r.h}" rx=".03"/>`; });
o+=`</g>`;
// hot
o+=`<g class="L-hot">`;
HOT.forEach(p=>o+=`<g class="el" tabindex="0" role="button" data-info="${esc('Горячая, PEX-a '+p.d+': '+p.n+'. Длина в плане ≈ '+fmt(plen(p.pts))+' м.')}"><title>${esc('Т3 · '+p.n)}</title><path class="p-hot${p.d===16?' thin':''}" d="${path(p.pts)}"/></g>`);
o+=`<text class="tag h" x="1.75" y=".26" text-anchor="middle">PEX-a 20 от котла</text>`;
o+=`</g>`;
// cold
o+=`<g class="L-cold">`;
COLD.forEach(p=>o+= p.d===16||p.n ? `<g class="el" tabindex="0" role="button" data-info="${esc('Холодная, PEX-a '+p.d+': '+p.n+'. Длина в плане ≈ '+fmt(plen(p.pts))+' м.')}"><title>${esc('В1 · '+p.n)}</title><path class="p-cold${p.d===16?' thin':''}" d="${path(p.pts)}"/></g>` : `<path class="p-cold${p.outside||p.ground?' p-in':''}" d="${path(p.pts)}"/>`);
o+=arrowAt([3.82,10.03],[3.82,9.08],'arrow-c',.1);
o+=`<text class="tag c" x="4.12" y=".84" text-anchor="middle">PEX-a 16 ×6 →</text>`;
o+=`<text class="tag c" x="3.7" y="9.78" text-anchor="end">Ввод В1 Ø32 ПНД — в грунте под домом</text>`;
o+=`<text class="tag c" x="3.72" y="1.3" text-anchor="end">подъём ввода: гильза + греющий кабель</text>`;
o+=`<g class="el" tabindex="0" role="button" data-info="${esc('Коллекторный шкаф (КШ) в модуле слева от мойки: коллектор холодной воды на 7 выходов (котёл, мойка, ванна, унитаз, раковина, стиральная машина, уличный кран) и горячей на 3 (мойка, ванна, раковина). У каждого выхода свой кран. Трубы подключаются переходниками «евроконус», их можно подтянуть. Под коллекторами — поддон.')}"><title>Коллекторный шкаф</title><rect class="node" x="${KSH.x}" y="${KSH.y}" width="${KSH.w}" height="${KSH.h}" rx=".03"/><line class="p-cold" x1="${KSH.x+.05}" y1=".44" x2="${KSH.x+KSH.w-.05}" y2=".44"/><line class="p-hot" x1="${KSH.x+.05}" y1=".56" x2="${KSH.x+KSH.w-.05}" y2=".56"/></g>`;
o+=`<text class="tag c" x="3.02" y=".24" text-anchor="middle">КШ</text>`;
o+=`<text class="tag c" x="3.08" y="-.36" text-anchor="start">незамерзающий кран (улица)</text>`;
o+=`<a href="#kdet" class="callout"><title>Узел А — подключение на кухне крупно</title><circle cx="2.45" cy="1.15" r=".14"/><text x="2.45" y="1.2">А</text></a><path class="callout-l" d="M2.55 1.05L2.85 .7"/>`;
o+=`<g class="el" tabindex="0" role="button" data-info="${esc('Узел ввода в шкафу под мойкой, у задней стенки: шаровой кран → фильтр грубой очистки → счётчик → обратный клапан → редуктор давления (3 бар) → кран.')}"><title>Узел ввода воды</title><rect class="node" x="${f(NODE.x-.12)}" y="${f(NODE.y-.1)}" width=".24" height=".2" rx=".03"/></g>`;
o+=`<text class="tag c" x="3.27" y=".9" text-anchor="end">УВ</text>`;
o+=`</g>`;
// outlets
const outlets=[];
const addO=(x,y,cls,info,title,r=.055)=>outlets.push(`<g class="el" tabindex="0" role="button" data-info="${esc(info)}"><title>${esc(title)}</title><circle class="${cls}" cx="${f(x)}" cy="${f(y)}" r="${r}"/></g>`);
FIX.forEach(fx=>{
  const info=`${fx.n}: холодная ${fx.c}, горячая ${fx.h}, канализация ${fx.s}. ${fx.note}`;
  if(fx.n==='Мойка на кухне'){ addO(3.7,0.33,'o-cold',info,fx.n); addO(3.55,0.33,'o-hot',info,fx.n); addO(3.62,0.33,'o-drain',info,fx.n,.045); }
  else if(fx.n==='Ванна'){ addO(5.22,0.5,'o-cold',info,fx.n); addO(5.07,0.5,'o-hot',info,fx.n); addO(5.1,0.72,'o-drain',info,fx.n,.06); }
  else if(fx.n.startsWith('Унитаз')){ addO(7.12,0.6,'o-cold',info,fx.n); addO(7.08,0.71,'o-drain',info,fx.n,.075); }
  else if(fx.n==='Раковина'){ addO(7.12,1.41,'o-cold',info,fx.n); addO(7.12,1.21,'o-hot',info,fx.n); addO(7.12,1.31,'o-drain',info,fx.n,.045); }
  else if(fx.n==='Стиральная машина'){ addO(7.12,1.95,'o-cold',info,fx.n,.05); addO(7.12,1.88,'o-drain',info,fx.n,.04); }
  else if(fx.n==='Газовый котёл'){ addO(0.62,0.42,'o-cold',info,fx.n); addO(0.75,0.42,'o-hot',info,fx.n); }
  else if(fx.n==='Незамерзающий уличный кран'){ outlets.push(`<g class="el" tabindex="0" role="button" data-info="${esc(info)}"><title>${esc(fx.n)}</title><circle class="o-cold" cx="2.95" cy="-.14" r=".07"/><path class="p-cold" d="M2.95 -.14L2.95 -.3M2.86 -.3L3.04 -.3"/></g>`); }
  else if(fx.via){ outlets.push(`<g class="el" tabindex="0" role="button" data-info="${esc(info)}"><title>${esc(fx.n)}</title><path class="p-cold" style="stroke-width:.02;stroke-dasharray:.04 .03" d="M3.7 .4L4.2 .4"/></g>`); }
});
o+=`<g>${outlets.join('')}</g>`;
svg.innerHTML=o;

/* ---------- interactions ---------- */
const info=document.getElementById('winfo');
const show=n=>{ info.innerHTML=`<span>${esc(n.dataset.info)}</span>`; };
svg.addEventListener('click',e=>{ const n=e.target.closest('.el'); if(n) show(n); });
svg.addEventListener('keydown',e=>{ const n=e.target.closest('.el'); if(n&&(e.key==='Enter'||e.key===' ')){ e.preventDefault(); show(n); } });
[['t-cold','hide-cold'],['t-hot','hide-hot'],['t-sew','hide-sew'],['t-tag','hide-tag'],['t-wfurn','hide-furn']].forEach(([id,c])=>{ const cb=document.getElementById(id); cb.addEventListener('change',()=>svg.classList.toggle(c,!cb.checked)); });

/* ---------- legend ---------- */
const LG=[
  ['В1 — холодная вода', `<path class="p-cold thin" d="M-.25 0H.25"/>`],
  ['Т3 — горячая вода', `<path class="p-hot thin" d="M-.25 0H.25"/>`],
  ['К1 — канализация Ø50 и уклон', `<path class="p-sew" d="M-.25 0H.25"/>${arrowAt([-.25,0],[.25,0],'arrow-s')}`],
  ['К1 — канализация Ø110', `<path class="p-sew big" d="M-.25 0H.25"/>`],
  ['Вывод холодной / горячей воды', `<circle class="o-cold" cx="-.09" cy="0" r=".07"/><circle class="o-hot" cx=".09" cy="0" r=".07"/>`],
  ['Слив в канализацию', `<circle class="o-drain" cx="0" cy="0" r=".08"/>`],
  ['Стояк канализации Ø110', `<circle class="stack" cx="0" cy="0" r=".12"/>`],
  ['Узел ввода воды (УВ)', `<rect class="node" x="-.14" y="-.1" width=".28" height=".2" rx=".03"/>`],
  ['Коллекторный шкаф (КШ)', `<rect class="node" x="-.2" y="-.14" width=".4" height=".28" rx=".03"/><line class="p-cold" x1="-.15" y1="-.04" x2=".15" y2="-.04"/><line class="p-hot" x1="-.15" y1=".06" x2=".15" y2=".06"/>`],
  ['PEX-a 16 к прибору (тонкая), PEX-a 20 (толстая)', `<path class="p-cold thin" d="M-.25 -.06H.25"/><path class="p-hot" d="M-.25 .08H.25"/>`],
  ['Трасса по стене: за гарнитуром или в коробе', `<rect class="run" x="-.25" y="-.1" width=".5" height=".2"/>`],
  ['Ввод в грунте под домом', `<path class="p-cold p-in" d="M-.25 0H.25"/>`],
];
document.getElementById('wlegend').innerHTML=LG.map(([t,s])=>`<div class="lg"><svg viewBox="-.3 -.3 .6 .6" aria-hidden="true">${s}</svg><span>${t}</span></div>`).join('');

/* ---------- points table ---------- */
const pill=(v,c)=> v==='—' ? `<span class="pill n">нет</span>` : `<span class="pill ${c}">${v}</span>`;
let pt=`<thead><tr><th>Прибор</th><th>Помещение</th><th>В1, м</th><th>Т3, м</th><th>К1</th><th>Примечание</th></tr></thead><tbody>`;
FIX.forEach(x=>pt+=`<tr><td>${x.n}</td><td>${x.r}</td><td>${pill(x.c,'c')}</td><td>${pill(x.h,'h')}</td><td>${pill(x.s,'s')}</td><td class="what">${x.note}</td></tr>`);
document.getElementById('points').innerHTML=pt+'</tbody>';

/* ---------- materials ---------- */
const sum=(arr,flt)=>arr.filter(flt).reduce((a,p)=>a+plen(p.pts),0);
const RISE16=.7+1.3+.05+.8+.45+1.0+.35, RISE20=1.0;
const pex16=sum(COLD,p=>p.d===16)+sum(HOT,p=>p.d===16)+RISE16+10*.3;
const pex20=sum(COLD,p=>p.d===20)+sum(HOT,p=>p.d===20)+RISE20+2*.3;
const g32=sum(COLD,p=>p.d===32&&!p.outside);
const sew50=sum(SEW,p=>p.d===50)+.5+.45+.6;
const sew110=sum(SEW,p=>p.d===110&&!p.out)+.3+1.0 /*выпуск через стену*/+2.7+1.2 /*стояк до кровли*/;
const up=v=>Math.ceil(v*1.15);
const MAT=[
  ['Труба PEX-a 16×2,2', up(pex16)+' м', 'Все трубы к приборам — цельными кусками от коллектора'],
  ['Труба PEX-a 20×2,8', up(pex20)+' м', 'Горячая от котла к коллектору и подвод от узла ввода к коллектору'],
  ['Коллектор холодной воды, 7 выходов, с кранами', '1', 'Из секций Valtec VTc.580 на 3 + 2 + 2 выхода. Котёл, мойка, ванна, унитаз, раковина, стиральная машина, уличный кран'],
  ['Незамерзающий уличный кран ½″, шток ≈ 350 мм', '1', 'Длина штока — под толщину стены с отделкой; с вакуумным прерывателем или обратным клапаном'],
  ['Коллектор горячей воды, 3 выхода, с кранами', '1', 'Мойка, ванна, раковина'],
  ['Переходник «евроконус» 16 на коллектор', '10 шт', 'Разъёмное соединение на виду, можно подтянуть'],
  ['Водорозетка 16×½″ на надвижной гильзе', '8 шт', 'Мойка ×2, ванна ×2, раковина ×2, унитаз, стиральная машина'],
  ['Переходники на надвижной гильзе с резьбой', '5 шт', 'К котлу (обычно ½″), на входы коллекторов и на уличный кран — по резьбе'],
  ['Гильзы надвижные 16 / 20', '15 / 4 шт', 'С запасом на ошибку'],
  ['Инструмент: расширитель с насадками 16/20, пресс, труборез', '1 комплект', 'Купить или взять в аренду'],
  ['Теплоизоляция для труб 9 мм', up(pex16+pex20)+' м', 'На все трубы: горячая — от потерь тепла, холодная — от конденсата'],
  ['Клипсы для PEX', '≈ '+Math.ceil((pex16+pex20)/.5/10)*10+' шт', 'Шаг 0,5 м'],
  ['Короб в ванной', 'по месту', 'Влагостойкий ГКЛ на профиле под плитку, вдоль северной и правой стены'],
  ['Ввод ПНД Ø32', up(g32)+' м + улица', 'В траншее ниже глубины промерзания, под домом прямо до точки под мойкой'],
  ['Утеплённая гильза на подъём ввода', '≈ 1 м', 'Труба Ø110 с утеплителем вокруг ввода — от грунта через подполье до пола'],
  ['Греющий кабель саморегулирующийся, ввод', '≈ 2 м', 'На подъёме ввода и 0,5 м в грунт, с термостатом. Розетка — линия Л14 на вкладке «Электрика»'],
  ['Греющий кабель саморегулирующийся, выпуск', '≈ 3 м', 'Выпуск Ø110 от стояка до входа в грунт'],
  ['Теплоизоляция канализации 20 мм (Ø50)', up(sew50)+' м', 'Все трубы Ø50 в подполье'],
  ['Теплоизоляция канализации 30–40 мм (Ø110)', up(sew110-2.7-1.2+1)+' м', 'Нижняя часть стояка и выпуск до грунта'],
  ['Подвесы для канализации к лагам', 'по месту', 'Шпилька + хомут: Ø50 — шаг 0,5 м, Ø110 — 1 м'],
  ['Люк в подполье', '1 шт', 'Через 70 см подполья можно добраться до любой трубы канализации'],
  ['Канализация ПП серая Ø50', up(sew50)+' м', 'Отводы 45°, тройники 50, ревизия у мойки — через сифон'],
  ['Канализация Ø110 (стояк, выпуск)', up(sew110)+' м', 'Стояк, косые тройники, отводы 2×45°, ревизия, фановая труба через потолок и шиферную кровлю: эластичная проходка и колпак'],
  ['Наружная канализация Ø110 (рыжая)', 'по месту', 'От выпуска до септика с северной стороны, уклон 2 см/м, ниже промерзания или в утеплителе'],
  ['Узел ввода', 'куплен', 'Кран, фильтр, счётчик, обратный клапан, редуктор, манометр — уже есть'],
  ['Угловые краны на приборы', '7 шт', 'Мойка ×2, раковина ×2, унитаз, стиральная машина, котёл'],
  ['Поддон под коллекторы', '1 шт', 'В нижней части коллекторного шкафа'],
];
document.getElementById('mat').innerHTML=`<thead><tr><th>Позиция</th><th>Кол-во</th><th>Комментарий</th></tr></thead><tbody>`+MAT.map(m=>`<tr><td>${m[0]}</td><td class="m">${m[1]}</td><td class="what">${m[2]}</td></tr>`).join('')+'</tbody>';
document.getElementById('matnote').textContent='Длины посчитаны по трассам на плане плюс подъёмы к выводам, по 0,3 м на подключение и 15% запаса.';

document.getElementById('wstats').innerHTML=
  `<div><b>7</b><span>приборов</span></div>`+
  `<div><b>${up(pex16)+up(pex20)}</b><span>м PEX-a</span></div>`+
  `<div><b>2</b><span>коллектора, 10 выходов</span></div>`+
  `<div><b>${fmt(sew50+sew110,0)}</b><span>м канализации</span></div>`+
  `<div><b>1</b><span>стояк и 1 выпуск</span></div>`;

/* ---------- detail A: kitchen wall elevation (x = along the wall, y = -height) ---------- */
(function(){
  const K=document.getElementById('kdet'); if(!K) return;
  K.setAttribute('viewBox','1.9 -1.02 3.42 1.5');
  const Y=h=>-h, P=pts=>'M'+pts.map(([x,h])=>`${f(x)} ${f(Y(h))}`).join('L');
  const pipe=(pts,cls)=>`<path class="halo" d="${P(pts)}"/><path class="${cls}" d="${P(pts)}"/>`;
  const T=(x,h,t,cls,anchor='start')=>`<text class="${cls}" x="${f(x)}" y="${f(Y(h))}" text-anchor="${anchor}">${esc(t)}</text>`;
  let k='';
  // floor, crawl space, partition
  k+=`<rect class="hatch" x="1.95" y="0" width="2.8" height=".04"/>`;
  k+=`<line class="flr" x1="1.95" y1="0" x2="4.75" y2="0"/>`;
  k+=T(2.0,-.12,'холодное подполье','ts');
  k+=`<rect class="hatch" x="4.5" y="-1.0" width=".25" height="1.04"/>`+T(4.625,.96,'перегородка','tm','middle');
  // cabinets + worktop
  [[2.11,2.71,'Плита'],[2.71,3.32,'КШ — коллекторы'],[3.32,3.92,'Мойка'],[3.92,4.5,'Тумба']].forEach(([a,b,t])=>{
    k+=`<rect class="cab" x="${a}" y="${Y(.86)}" width="${f(b-a)}" height=".76"/>`+T((a+b)/2,.8,t,'tm','middle');
  });
  k+=`<rect class="cab" x="1.95" y="${Y(.86)}" width=".16" height=".76"/>`;
  k+=`<rect class="wt" x="1.95" y="${Y(.9)}" width="2.55" height=".04"/>`+T(2.0,.93,'столешница 0,9','ts');
  // inlet: in ground, insulated sleeve with heating cable through the crawl space, rising at x=3.82
  k+=`<rect class="sleeve" x="3.76" y="0" width=".12" height=".42"/>`;
  let z='M3.785 .40'; for(let i=0;i<9;i++) z+=`L${i%2?3.785:3.855} ${f(.40-(i+1)*.042)}`; k+=`<path class="heat" d="${z}"/>`;
  k+=pipe([[3.82,-.46],[3.82,.32],[3.3,.32],[3.3,.52]],'kin');
  k+=T(3.9,-.2,'ввод ПНД Ø32 из грунта','tc')+T(3.9,-.25,'утеплённая гильза + греющий кабель','ts');
  // inlet assembly components on the horizontal run (h .32)
  const comp=[[3.77,'кран'],[3.69,'фильтр'],[3.6,'счётчик'],[3.51,'обр. клапан'],[3.42,'редуктор']];
  comp.forEach(([x,t],i)=>{
    if(i===2) k+=`<rect class="dev" x="${f(x-.03)}" y="${Y(.35)}" width=".06" height=".06" rx=".006"/>`;
    else if(i===0) k+=`<path class="dev" d="M${x-.025} ${Y(.345)}L${x+.025} ${Y(.295)}L${x+.025} ${Y(.345)}L${x-.025} ${Y(.295)}Z"/>`;
    else k+=`<circle class="dev" cx="${x}" cy="${Y(.32)}" r=".022"/>`;
    k+=`<text class="ts" x="${x}" y="${f(Y(.36))}" text-anchor="middle">${i+1}</text>`;
  });
  k+=`<line class="kc" x1="3.42" y1="${Y(.342)}" x2="3.42" y2="${Y(.40)}"/><circle class="dev" cx="3.42" cy="${Y(.42)}" r=".018"/>`;
  k+=T(3.62,.74,'УВ (узел ввода, h 0,32):','ts','middle')+T(3.62,.7,'1 кран · 2 фильтр · 3 счётчик','ts','middle')+T(3.62,.66,'4 обр. клапан · 5 редуктор','ts','middle');
  // collectors
  k+=`<line class="kc bar" x1="2.82" y1="${Y(.52)}" x2="3.28" y2="${Y(.52)}"/>`;
  k+=`<line class="kh bar" x1="2.95" y1="${Y(.62)}" x2="3.16" y2="${Y(.62)}"/>`;
  k+=T(2.14,.51,'коллектор холодной, 7 вых. →','tc')+T(2.14,.61,'коллектор горячей, 3 вых. →','th');
  // outdoor frost-free tap: from the top of the cold collector into the wall behind it
  k+=pipe([[2.95,.52],[2.95,.56]],'kc')+`<circle class="dev" cx="2.95" cy="${Y(.58)}" r=".022"/><circle cx="2.95" cy="${Y(.58)}" r=".007" style="fill:var(--cold)"/>`;
  k+=T(2.14,.565,'уличный кран — сквозь стену →','tc');
  // kitchen sink: straight from the collectors to wall outlets at 0,55
  k+=pipe([[2.99,.52],[2.99,.40],[3.7,.40],[3.7,.55]],'kc');
  k+=pipe([[3.015,.62],[3.015,.435],[3.55,.435],[3.55,.55]],'kh');
  [[3.55,'kh'],[3.7,'kc']].forEach(([x,c])=>{ k+=`<rect class="dev" x="${x-.018}" y="${Y(.575)}" width=".036" height=".04" style="stroke:var(--${c==='kh'?'hot':'cold'})"/>`; k+=`<path class="khose" d="M${x} ${Y(.575)}C${x} ${Y(.75)} 3.62 ${Y(.72)} 3.62 ${Y(.9)}"/>`; });
  k+=T(3.47,.6,'мойка Г','th','end')+T(3.78,.6,'Х','tc');
  // sink drain
  k+=`<path class="ks" d="M3.62 ${Y(.62)}L3.62 ${Y(-.4)}"/>`+T(3.6,-.36,'К1 Ø50 вниз в подполье','ts','end');
  // floor-level runs: lanes to the bathroom (right) and to the boiler (left)
  const BATH=[[3.09,.19,'kc','унитаз'],[3.19,.225,'kc','СМ'],[3.14,.26,'kc','раковина Х'],[3.115,.295,'kh','раковина Г'],[3.04,.33,'kc','ванна Х'],[3.065,.365,'kh','ванна Г']];
  BATH.forEach(([x,h,c,t])=>{
    const top = c==='kh' ? .62 : .52;
    k+=pipe([[x,top],[x,h],[4.5,h]],c);
    k+=T(4.83,h-.01,t,c==='kh'?'th':'tc');
  });
  k+=T(4.83,.41,'→ в ванную, 6 труб','t');
  k+=pipe([[1.95,.06],[4.5,.06]],'kr')+pipe([[1.95,.14],[4.5,.14]],'ks2');
  k+=pipe([[2.89,.52],[2.89,.225],[1.95,.225]],'kc');
  k+=pipe([[1.95,.185],[2.78,.185],[2.78,.62]],'kh kh20');
  k+=T(1.97,.235,'← к котлу, Х 0,225','tc')+T(1.97,.155,'← от котла, Г 0,185','th');
  k+=T(3.95,.155,'отопление: подача 0,14 →','tsup')+T(3.95,.075,'обратка 0,06 →','tret');
  // heights
  [[.55,'0,55'],[.62,'0,62'],[.32,'0,32'],[.19,'0,19']].forEach(([h,t])=>{ k+=`<line class="flr" x1="4.42" y1="${Y(h)}" x2="4.48" y2="${Y(h)}" style="stroke-width:.004"/>`+T(4.41,h-.01,t,'ts','end'); });
  K.innerHTML=k;
})();
})();



(function(){
const H=window.HOUSE, svg=document.getElementById('hplan'); if(!svg||!H||!H.planBase) return;
const f=n=>+(+n).toFixed(3), fmt=(n,d=1)=>(+n).toFixed(d).replace('.',','), esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;');
/* ---- heat loss ---- */
const TOUT=-25, U={log:.38, gs:.31, win:1.3, door:1.8, ceil:.5, floor:1.6, floorIns:.27}, NF=.75;
const ROOMS=[
  {n:'Кухня', A:16.38, hc:2.6, t:20, log:21.0, gs:0, win:1.65, door:0, ach:.5},
  {n:'Спальня', A:17.64, hc:2.6, t:20, log:20.2, gs:0, win:3.3, door:0, ach:.5},
  {n:'Ванная', A:5.16, hc:2.3, t:25, log:0, gs:10.5, win:0, door:0, m3h:25, extra:-200},
  {n:'Прихожая', A:13.99, hc:2.3, t:18, log:0, gs:17.5, win:0, door:2.08, ach:.5, extra:100},
];
ROOMS.forEach(r=>{ const dt=r.t-TOUT;
  const base=(r.log*U.log+r.gs*U.gs+r.win*U.win+r.door*U.door+r.A*U.ceil)*dt + .34*(r.m3h||r.A*r.hc*r.ach)*dt + (r.extra>0?r.extra:0);
  r.Q=1.1*(base + r.A*U.floor*NF*dt); r.Qi=1.1*(base + r.A*U.floorIns*NF*dt);
  r.towel = r.extra<0 ? -r.extra : 0;   // electric towel rail covers part of the bathroom
});
const kf=t=>Math.pow((62.5-t)/50,1.3);
/* ---- radiators: wall side, start along the wall, length (m) ---- */
const RAD=[
  {id:'Р1', r:'Кухня', t:'22', h:600, L:.8, nom:1480, wall:'L', x:.3, y:.975},
  {id:'Р2', r:'Кухня', t:'22', h:600, L:.7, nom:1295, wall:'L', x:.3, y:2.575},
  {id:'Р3', r:'Спальня', t:'22', h:600, L:.9, nom:1665, wall:'L', x:.3, y:5.215},
  {id:'Р4', r:'Спальня', t:'22', h:600, L:.9, nom:1665, wall:'B', x:2.705, y:8.65},
  {id:'Р5', r:'Ванная', t:'22', h:600, L:.8, nom:1480, wall:'T', x:5.65, y:.5},
  {id:'Р6', r:'Прихожая', t:'22', h:500, L:.8, nom:1280, wall:'R', x:7.15, y:6.2},
  {id:'Р7', r:'Прихожая', t:'22', h:500, L:1.0, nom:1600, wall:'R', x:7.15, y:7.28},
];
RAD.forEach(d=>{ const rm=ROOMS.find(r=>r.n===d.r); d.q=d.nom*kf(rm.t); });
H.HEAT={RAD};
/* ---- pipe runs (centre line of the supply/return pair), d = PEX-a size ---- */
const RUNS=[
  {n:'Западная ветка', d:20, pts:[[.6,.55],[.37,.55],[.37,5.98]]},
  {n:'Западная ветка, к Р4', d:16, pts:[[.37,5.98],[.37,8.58],[2.78,8.58]]},
  {n:'Восточная ветка', d:20, pts:[[.6,.55],[.6,.37],[7.08,.37],[7.08,6.2]]},
  {n:'Восточная ветка, к Р7', d:16, pts:[[7.08,6.2],[7.08,8.23]]},
];
const TEES=[];

function offs(pts,dd){ const n=pts.length, out=[], nv=(a,b)=>{ const L=Math.hypot(b[0]-a[0],b[1]-a[1]); return [(b[1]-a[1])/L,-(b[0]-a[0])/L]; };
  for(let i=0;i<n;i++){
    if(i===0){ const v=nv(pts[0],pts[1]); out.push([pts[0][0]+v[0]*dd,pts[0][1]+v[1]*dd]); }
    else if(i===n-1){ const v=nv(pts[n-2],pts[n-1]); out.push([pts[i][0]+v[0]*dd,pts[i][1]+v[1]*dd]); }
    else { const a=nv(pts[i-1],pts[i]), b=nv(pts[i],pts[i+1]), cr=Math.abs(a[0]*b[1]-a[1]*b[0]);
      out.push(cr<1e-6 ? [pts[i][0]+a[0]*dd,pts[i][1]+a[1]*dd] : [pts[i][0]+(a[0]+b[0])*dd,pts[i][1]+(a[1]+b[1])*dd]); }
  } return out; }
const P=pts=>'M'+pts.map(([x,y])=>`${f(x)} ${f(y)}`).join('L');
const plen=pts=>pts.slice(1).reduce((a,q,i)=>a+Math.hypot(q[0]-pts[i][0],q[1]-pts[i][1]),0);
let o=H.planBase;
o+=`<rect class="boil" x=".34" y=".34" width=".52" height=".52" rx=".04"/><text class="rad-t" x=".6" y=".6">К</text>`;
RUNS.forEach(r=>{ const u=r.under?' under':''; o+=`<path class="h-ret d${r.d}${u}" d="${P(offs(r.pts,-.028))}"/><path class="h-sup d${r.d}${u}" d="${P(offs(r.pts,.028))}"/>`; });
{ const GP=[[[7.15,2.63],[7.55,2.63],[7.55,.42],[9.83,.42],[9.83,8.53],[7.55,8.53],[7.55,8.13],[7.25,8.13]],[[9.83,4.78],[7.25,4.78]]];
  const GPATH=GP.map(pl=>`<path class="ghost" style="stroke:var(--sup)" d="${P(offs(pl,.028))}"/><path class="ghost" style="stroke:var(--ret)" d="${P(offs(pl,-.028))}"/>`).join('');
  const info=`Задел на детские — без фитингов. Сейчас трубы идут по стене прямо, через зоны будущих проёмов (там они временные). При пристройке: прорезать проём в детскую Алисы, трубу в проёме вырезать; конец, идущий от ванной, в углу Прихожей 2 (до двери, ≈ 10–15 см от проёма) завести сквозь стену в детскую Алисы — отверстие Ø 40–50 мм у пола, на высоте 5–15 см. Дальше — ветка детских вдоль стен, у пола, как везде в доме: по западной стене Алисы до угла (дверь не пересекает), по северной и восточной стенам к радиаторам детских, в детской Лёши — по северной стене к Р6 и по южной и западной — к Р7, сквозь стену у пола. Старые подводки Р6 и Р7 заглушить за радиаторами; куски труб в стене остаются пустыми.`;
  o+=`<g class="el" tabindex="0" role="button" data-info="${esc(info)}"><title>Задел отопления на детские: проход из Прихожей 2</title>${GPATH}<rect class="ghost" x="9.65" y="2.55" width=".1" height="1.1"/><rect class="ghost" x="9.65" y="5.45" width=".1" height="1"/><text class="ghost-s" x="9.55" y="3.15" style="text-anchor:end">радиатор</text><text class="ghost-s" x="9.55" y="5.95" style="text-anchor:end">радиатор</text><circle class="tee" cx="7.11" cy="2.63" r=".05"/><text class="ghost-s" x="8.7" y="1.2">потом: ветка детских</text><text class="ghost-s" x="6.95" y="3.18" style="text-anchor:end">временно</text><text class="ghost-s" x="6.95" y="5.5" style="text-anchor:end">временно</text></g>`; }
TEES.forEach(([x,y])=>o+=`<circle class="tee" cx="${x}" cy="${y}" r=".045"/>`);
RAD.forEach(d=>{
  let x,y,w,h,lx,ly;
  if(d.wall==='L'){ x=d.x+.13; y=d.y; w=.1; h=d.L; lx=x+.26; ly=y+h/2; }
  else if(d.wall==='R'){ x=d.x-.23; y=d.y; w=.1; h=d.L; lx=x-.17; ly=y+h/2; }
  else if(d.wall==='T'){ x=d.x; y=d.y+.13; w=d.L; h=.1; lx=x+w/2; ly=y+.27; }
  else { x=d.x; y=d.y-.23; w=d.L; h=.1; lx=x+w/2; ly=y-.17; }
  let fins=''; const n=Math.round(d.L/.1);
  for(let i=1;i<n;i++) fins += w>h ? `<line class="rad-l" x1="${f(x+i*w/n)}" y1="${f(y)}" x2="${f(x+i*w/n)}" y2="${f(y+h)}"/>` : `<line class="rad-l" x1="${f(x)}" y1="${f(y+i*h/n)}" x2="${f(x+w)}" y2="${f(y+i*h/n)}"/>`;
  const info=`${d.id} — ${d.r}: стальной панельный тип ${d.t}, ${d.h}×${Math.round(d.L*1000)} мм, нижнее подключение. По каталогу ${d.nom} Вт, в режиме 70/55 ≈ ${Math.round(d.q/10)*10} Вт.`;
  o+=`<g class="el" tabindex="0" role="button" data-info="${esc(info)}"><title>${esc(info)}</title><rect class="rad" x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}" rx=".015"/>${fins}<text class="rad-t" x="${f(lx)}" y="${f(ly)}">${d.id}</text></g>`;
});
svg.innerHTML=o;
const info=document.getElementById('hinfo');
const show=n=>{ info.innerHTML=`<span>${esc(n.dataset.info)}</span>`; };
svg.addEventListener('click',e=>{ const n=e.target.closest('.el'); if(n&&n.dataset.info) show(n); });
svg.addEventListener('keydown',e=>{ const n=e.target.closest('.el'); if(n&&(e.key==='Enter'||e.key===' ')){ e.preventDefault(); show(n); } });
[['t-sup','hide-sup'],['t-ret','hide-ret'],['t-hfurn','hide-furn']].forEach(([id,c])=>{ const cb=document.getElementById(id); cb.addEventListener('change',()=>svg.classList.toggle(c,!cb.checked)); });
/* ---- tables ---- */
let tl='<thead><tr><th>Помещение</th><th>t, °C</th><th>Потери, Вт</th><th>С утеплённым полом</th><th>Радиаторы</th><th>Отдают при 70/55</th><th></th></tr></thead><tbody>';
let sQ=0,sQi=0,sR=0;
ROOMS.forEach(r=>{ const rs=RAD.filter(d=>d.r===r.n), q=rs.reduce((a,d)=>a+d.q,0)+r.towel; sQ+=r.Q; sQi+=r.Qi; sR+=q;
  const ok=q>=r.Q*.97;
  tl+=`<tr><td>${r.n}</td><td class="m">+${r.t}</td><td class="m">${Math.round(r.Q/10)*10}</td><td class="m">${Math.round(r.Qi/10)*10}</td><td>${rs.map(d=>`${d.id}: ${d.t} ${d.h}×${Math.round(d.L*1000)}`).join('<br>')}${r.towel?'<br><span class="sub">+ электрический полотенцесушитель ≈ '+r.towel+' Вт</span>':''}</td><td class="m">${Math.round(q/10)*10}</td><td>${ok?'<span class="pill c">хватает</span>':'<span class="pill h">мало</span>'}</td></tr>`; });
tl+=`</tbody><tfoot><tr><td>Всего</td><td></td><td class="m">${fmt(sQ/1000)} кВт</td><td class="m">${fmt(sQi/1000)} кВт</td><td></td><td class="m">${fmt(sR/1000)} кВт</td><td></td></tr></tfoot>`;
document.getElementById('hloss').innerHTML=tl;
const L20=RUNS.filter(r=>r.d===20).reduce((a,r)=>a+plen(r.pts),0), L16=RUNS.filter(r=>r.d===16).reduce((a,r)=>a+plen(r.pts),0);
const pex20=Math.ceil((2*L20+4*1.1)*1.1), pex16=Math.ceil((2*L16+RAD.length*2*.3)*1.1);
const types={}; RAD.forEach(d=>{ const k=`Радиатор стальной тип ${d.t}, ${d.h}×${Math.round(d.L*1000)}, нижнее подключение (VK)`; (types[k]=types[k]||[]).push(d.id); });
const M=[
  ...Object.entries(types).map(([k,v])=>[k, v.length+' шт', v.join(', ')]),
  ['Термоголовки', RAD.length+' шт', 'На встроенные клапаны радиаторов'],
  ['Н-узел с кранами, прямой или угловой', RAD.length+' шт', 'Под нижнее подключение, евроконус ¾″'],
  ['Труба PEX-a 20×2,8', pex20+' м', 'Магистрали обеих веток, подача + обратка, с подъёмом к котлу'],
  ['Труба PEX-a 16×2,2', pex16+' м', 'Последние отрезки к Р4, Р7 и подводки к радиаторам'],
  ['Тройники на надвижной гильзе 20-16-20 / 20-20-16', '≈ 12 шт', 'Только за радиаторами'],
  ['Переходник евроконус ¾″ на PEX-a 16', (RAD.length*2)+' шт', 'Из стены в Н-узел'],
  ['Гильзы надвижные 20 / 16', '≈ 45 / 30 шт', 'С запасом'],
  ['Изоляция для труб 13 мм', (pex20+pex16)+' м', 'Все трубы отопления в стенах'],
  ['Гильзы для прохода сквозь стены', '≈ 12 шт', 'Отрезки трубы большего диаметра'],
  ['Краны ¾″ на подачу и обратку у котла', '2 шт', ''],
  ['Фильтр магнитно-сетчатый на обратку', '1 шт', 'Защищает насос и теплообменник котла'],
  ['Кран слива в нижней точке', '1 шт', 'У котла'],
  ['Утепление стен: минвата, пароизоляция, каркас, гипсокартон', 'см. вкладку', '«Утепление»'],
  ['Стабилизатор напряжения 500–600 ВА или инверторный ИБП с аккумулятором', '1 шт', 'Для котла; с чистой синусоидой'],
  ['Комнатный термостат (реле управления котлом)', '1 шт', 'Проводной, беспроводной или Wi-Fi/GSM — по клеммам «термостат» котла'],
  ['Провод 2×0,75 мм² к термостату', '≈ 2 м', 'От клемм котла до термостата рядом на стене'],
];
document.getElementById('hmat').innerHTML='<thead><tr><th>Позиция</th><th>Кол-во</th><th>Комментарий</th></tr></thead><tbody>'+M.map(m=>`<tr><td>${esc(m[0])}</td><td class="m">${m[1]}</td><td class="what">${esc(m[2])}</td></tr>`).join('')+'</tbody>';

/* ---- callout + detail Б: boiler connections, elevation of the north kitchen wall ---- */
(function(){
  const pl=document.getElementById('hplan');
  pl.insertAdjacentHTML('beforeend', `<a href="#bfig" class="callout b"><title>Узел Б — подключение котла крупно</title><circle cx="1.45" cy="1.05" r=".14"/><text x="1.45" y="1.1">Б</text></a><path class="callout-l" style="stroke:var(--sup)" d="M1.33 .97L.88 .7"/>`);
  const K=document.getElementById('bdet'); if(!K) return;
  K.setAttribute('viewBox','.05 -2.32 2.2 2.5');
  const Y=h=>-h, P=pts=>'M'+pts.map(([x,h])=>`${f(x)} ${f(Y(h))}`).join('L');
  const pipe=(pts,c)=>`<path class="halo" d="${P(pts)}"/><path class="${c}" d="${P(pts)}"/>`;
  const T=(x,h,t,c,a='start')=>`<text class="${c}" x="${f(x)}" y="${f(Y(h))}" text-anchor="${a}">${esc(t)}</text>`;
  const valve=(x,h)=>`<path class="bv" d="M${x-.022} ${Y(h+.018)}L${x+.022} ${Y(h-.018)}L${x+.022} ${Y(h+.018)}L${x-.022} ${Y(h-.018)}Z"/>`;
  const lead=(x1,h1,x2,h2)=>`<line class="lead" x1="${x1}" y1="${Y(h1)}" x2="${x2}" y2="${Y(h2)}"/>`;
  let k='';
  // floor, crawl space, west wall in section, fridge and a base cabinet
  k+=`<rect class="hatch" x=".05" y="0" width="2.2" height=".05"/><line class="flr" x1=".05" y1="0" x2="2.25" y2="0"/>`;
  k+=`<rect class="hatch" x=".1" y="${Y(2.3)}" width=".2" height="2.3"/>`;
  k+=`<text class="tm" x=".2" y="${Y(1.4)}" transform="rotate(-90 .2 ${Y(1.4)})">западная стена</text>`;
  k+=`<rect class="cab" x=".93" y="${Y(1.85)}" width=".57" height="1.85" rx=".02"/>`+T(1.215,1.75,'Холодильник','tm','middle');
  k+=`<rect class="cab" x="1.52" y="${Y(.86)}" width=".6" height=".76"/><rect class="cab" x="1.52" y="${Y(.9)}" width=".6" height=".04" style="fill:var(--furn-line)"/>`;
  // boiler + flue
  k+=`<rect class="boiler" x=".35" y="${Y(1.85)}" width=".5" height=".75" rx=".025"/>`+T(.6,1.55,'Котёл','tm','middle')+T(.6,1.5,'двухконтурный','tm','middle');
  k+=`<path class="bf" d="M.57 ${Y(1.85)}L.57 ${Y(2.08)}L.63 ${Y(2.08)}L.63 ${Y(1.85)}Z"/><circle class="bf" cx=".6" cy="${Y(2.12)}" r=".05"/>`;
  k+=T(.68,2.13,'коаксиальный дымоход — сквозь стену на улицу','ts');
  // connections 1..5 at h 1.1
  const C={sup:.42, dhw:.52, gas:.6, cw:.68, ret:.78};
  [[C.sup,1],[C.dhw,2],[C.gas,3],[C.cw,4],[C.ret,5]].forEach(([x,n])=>k+=T(x,1.15,String(n),'tn','middle'));
  // heating: supply split to west and east at floor level, return joins from both
  k+=pipe([[C.sup,1.1],[C.sup,.14]],'bs')+pipe([[.3,.14],[2.25,.14]],'bs');
  k+=pipe([[C.ret,1.1],[C.ret,.06]],'br')+pipe([[.3,.06],[2.25,.06]],'br');
  // hot water to the hot collector, cold water from the cold collector
  k+=pipe([[C.dhw,1.1],[C.dhw,.185],[2.25,.185]],'bh');
  k+=pipe([[2.25,.225],[C.cw,.225],[C.cw,1.1]],'bc');
  // gas: enters through the west wall above the worktop, open run to the boiler
  k+=`<rect class="bf" x=".1" y="${Y(.985)}" width=".2" height=".05" style="stroke:#C99A00"/>`+pipe([[.08,.96],[C.gas,.96],[C.gas,1.1]],'bg');
  k+=`<rect class="bv" x=".35" y="${Y(.977)}" width=".04" height=".034"/><path class="bv" d="M.45 ${Y(.978)}L.49 ${Y(.942)}L.45 ${Y(.942)}L.49 ${Y(.978)}Z"/>`+`<path class="bv" d="M${C.gas-.025} ${Y(1.035)}H${C.gas+.025}M${C.gas-.025} ${Y(1.055)}H${C.gas+.025}"/>`;
  // valves on water and heating, filters, drain
  [C.sup,C.dhw,C.cw,C.ret].forEach(x=>k+=valve(x,1.0));
  k+=`<rect class="bv" x="${C.cw-.022}" y="${Y(.84)}" width=".044" height=".07" rx=".01"/>`;
  k+=`<rect class="bv" x="${C.ret-.026}" y="${Y(.80)}" width=".052" height=".09" rx=".01"/><text class="tn" x="${C.ret}" y="${Y(.74)}" style="font-size:.03px;fill:var(--ink)">M</text>`;
  k+=`<path class="bv" d="M${C.ret} ${Y(.42)}H${C.ret+.05}V${Y(.38)}"/>`+valve(C.ret+.05,.36);
  // leaders and labels on the fridge face
  const L=[[C.sup+.02,1.0,'краны ¾″ / ½″ на всех четырёх трубах'],[.37,.94,'газ: с западной стены — термоклапан, кран, диэл. муфта'],[C.cw+.03,.805,'фильтр от накипи на холодной'],[C.ret+.03,.755,'магнитно-сетчатый фильтр на обратке'],[C.ret+.08,.36,'кран слива']];
  L.forEach(([x,h,t],i)=>{ const ly=1.36-i*.12; k+=lead(x,h,.96,ly)+T(.97,ly-.012,t,'ts'); });
  // socket on the west wall
  k+=`<rect class="el-s" x=".955" y="${Y(1.74)}" width=".05" height=".08" rx=".01" style="stroke-dasharray:.012 .008"/>`+T(1.04,1.69,'розетка котла h 1,7 — за холодильником','ts');
  k+=`<rect class="bv" x="1.1" y="${Y(2.12)}" width=".3" height=".18" rx=".02" style="stroke:var(--sw)"/>`+T(1.25,2.0,'СН','tm','middle')+T(1.43,2.02,'стабилизатор / ИБП над холодильником','ts');
  k+=`<path class="lowv" d="M.85 ${Y(1.8)}C1.0 ${Y(1.9)} 1.05 ${Y(1.95)} 1.1 ${Y(2.0)}" style="stroke:var(--ink);stroke-dasharray:none"/>`+T(.88,1.93,'шнур котла','ts');
  k+=`<rect class="bv" x=".24" y="${Y(1.62)}" width=".06" height=".09" style="stroke:var(--sw)"/>`+T(.97,1.57,'← термостат h 1,5 на западной стене, провод 2×0,75 к котлу','ts')+lead(.31,1.57,.96,1.58);
  // lane labels
  k+=T(2.23,.165,'→ восточная ветка, подача','ts','end')+T(2.23,.085,'→ восточная ветка, обратка','ts','end');
  k+=T(2.23,.2,'→ горячая к коллектору (PEX-a 20)','ts','end')+T(2.23,.24,'← холодная от коллектора (PEX-a 16)','ts','end');
  k+=T(.32,-.1,'↙ западная ветка: подача и обратка уходят в западную стену','ts');
  // heights
  [[1.1,'1,10'],[1.85,'1,85'],[.85,'0,85']].forEach(([h,t])=>k+=T(.88,h-.012,t,'ts','start'));
  K.innerHTML=k;
})();

document.getElementById('hstats').innerHTML=`<div><b>${fmt(sQ/1000)}</b><span>кВт теплопотери</span></div><div><b>${fmt(sQi/1000)}</b><span>кВт с утеплённым полом</span></div><div><b>${RAD.length}</b><span>радиаторов</span></div><div><b>${fmt(sR/1000)}</b><span>кВт дают при 70/55</span></div><div><b>${pex20+pex16}</b><span>м PEX-a</span></div>`;
})();


function mk3DWater(PFX,project){
const host=document.getElementById(PFX); if(!host) return;
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;');
let started=false;
new IntersectionObserver((entries,observer)=>{
 if(started||!entries.some(e=>e.isIntersecting))return;
 started=true;observer.disconnect();
 try{build()}catch(error){
  console.error(error);
  if(project){parent.postMessage({heating:'fallback'},'*');return}
  const message=document.createElement('p');message.textContent='Для 3D-модели требуется WebGL. Чертежи доступны во вкладке «Планы и узлы».';
  host.replaceChildren(message);
 }
}).observe(host);

function build(){
  const T=window.THREE; host.querySelector('.s3d-load').remove();
  const css=n=>getComputedStyle(document.documentElement).getPropertyValue(n).trim();
  const VX=1;                                     // true proportions
  const P=(x,h,y)=>new T.Vector3(x,h*VX,y);       // plan x, height, plan y
  const scene=new T.Scene(), cam=new T.PerspectiveCamera(35,1,.05,200);
  const ren=new T.WebGLRenderer({antialias:true,alpha:true}); ren.setPixelRatio(Math.min(2,window.devicePixelRatio||1)); host.prepend(ren.domElement);
  if(project)ren.domElement.addEventListener('webglcontextlost',()=>parent.postMessage({heating:'fallback'},'*'),{once:true});
  scene.add(new T.HemisphereLight(0xffffff,0x6a5a48,.9));
  const dl=new T.DirectionalLight(0xffffff,.6); dl.position.set(4,8,6); scene.add(dl);
  const root=new T.Group(); scene.add(root);
  const M=(c,o={})=>new T.MeshStandardMaterial(Object.assign({color:c,roughness:.6,metalness:.05},o));
  const layers={house:[],ins:[],ground:[],cold:[],hot:[],heat:[],sew:[]}, items=[], all=[];
  const reg=(o,layer)=>{ all.push(o); if(layer) layers[layer].push(o); root.add(o); return o; };
  const boxM=(x1,x2,y1,y2,h1,h2,mat,layer)=>{ const m=new T.Mesh(new T.BoxGeometry(x2-x1,(h2-h1)*VX,y2-y1),mat); m.position.set((x1+x2)/2,(h1+h2)/2*VX,(y1+y2)/2); return reg(m,layer); };
  // ---- context: ground, foundation, floor, low walls, fixtures
  const glass=(c,op)=>M(c,{transparent:true,opacity:op,depthWrite:false});
  const LABELS=[];
  const label=(txt,p,ref,small)=>{ const c=document.createElement('canvas'), g=c.getContext('2d'), fs=small?26:30, pad=10;
    g.font=`600 ${fs}px system-ui,sans-serif`; const w=Math.ceil(g.measureText(txt).width)+pad*2, h=fs+pad*1.4; c.width=w; c.height=h;
    g.font=`600 ${fs}px system-ui,sans-serif`; g.fillStyle='rgba(251,251,249,.92)'; g.strokeStyle='rgba(34,38,44,.35)'; g.lineWidth=2;
    g.beginPath(); g.roundRect?g.roundRect(1,1,w-2,h-2,8):g.rect(1,1,w-2,h-2); g.fill(); g.stroke();
    g.fillStyle='#22262c'; g.textBaseline='middle'; g.fillText(txt,pad,h/2+1);
    const tx=new T.CanvasTexture(c); tx.minFilter=T.LinearFilter;
    const sp=new T.Sprite(new T.SpriteMaterial({map:tx,depthTest:false,transparent:true})); const H=small?.075:.09; sp.scale.set(H*w/h,H,1);
    sp.position.copy(P(...p)); sp.renderOrder=10; sp.userData={ref}; scene.add(sp); LABELS.push(sp); return sp; };
  const PIPES=[],proxies=[];
  let labelsOn=true;
  if(project){
    renderCurrentHeating(project,{T,M,reg,boxM,glass,items,all,root,label,proxies});
  }else{
  boxM(-.3,7.75,-1.6,9.23,-.74,-.72,glass(0x8b6b4a,.35),'ground');
  [[0,7.45,0,.3],[0,7.45,8.65,8.95],[0,.3,0,8.95],[7.15,7.45,0,8.95],[4.5,4.75,0,8.95]].forEach(([a,b,c,d])=>boxM(a,b,c,d,-.72,-.22,glass(0x9aa0a6,.35),'ground'));
  boxM(0,7.45,0,8.95,-.22,0,glass(0xc99b6b,.18),'house');                       // joists + boards
  [[0,7.45,0,.3],[0,.3,0,8.95],[4.5,4.75,0,8.95],[7.15,7.45,0,8.95],[0,7.45,8.65,8.95],[4.75,7.15,2.45,2.57],[.3,4.5,4.2,4.45]].forEach(([a,b,c,d])=>boxM(a,b,c,d,0,.22,glass(0xbfc4c8,.14),'house'));
  const fixM=glass(0xe3eefb,.4);
  const FIXT=[
    {id:'sinkK',n:'Мойка на кухне',b:[3.32,3.92,.3,.9,0,.86],l:'Сифон мойки → Ø50 вниз сквозь пол в подполье. Слив на высоте ≈ 0,45 м.'},
    {id:'bath',n:'Ванна',b:[4.77,5.46,.5,2.3,0,.55],l:'Сифон ванны у пола → Ø50 сквозь пол. Под ванной — люк к сифону.'},
    {id:'wc',n:'Унитаз напольный',b:[6.5,7.15,.53,.875,0,.4],l:'Керамин Толедо МЛ, косой выпуск: труба уходит вниз под 45° — манжетой Ø110 в косой тройник на стояке у самого пола.'},
    {id:'sinkB',n:'Раковина в ванной',b:[6.67,7.15,.92,1.71,.75,.86],l:'Сифон → Ø50 в стене на высоте ≈ 0,5 м, вниз сквозь пол.'},
    {id:'wm',n:'Стиральная машина',b:[6.67,7.15,1.71,2.2,0,.85],l:'Сливной шланг — в сифон с обратным клапаном на высоте ≥ 0,5 м, дальше Ø50 вниз сквозь пол.'},
  ];
  // ---- fixtures, modelled in real metres (x, height, plan y of the centre)
  const FX=Object.fromEntries(FIXT.map(f=>[f.id,f]));
  const ceramic=M(0xf7f7f4,{roughness:.22}), chrome=M(0xc9ced3,{metalness:.35,roughness:.22}), steel=M(0xc4c9cd,{metalness:.3,roughness:.3,side:T.DoubleSide});
  const wood=M(0xd8c3a5,{roughness:.7}), stone=M(0x8d8a86,{roughness:.5}), dglass=M(0x2b3440,{roughness:.1,metalness:.3}), mirror=M(0xcfe0ea,{roughness:.05,metalness:.15});
  const inside=c=>M(c,{roughness:.25,side:T.BackSide});
  const fx=(id,geo,mat,x,h,y,o={})=>{ const m=new T.Mesh(geo,mat.clone()); m.position.copy(P(x,h,y)); m.scale.y=VX;
    if(o.rx) m.rotation.x=o.rx; if(o.ry) m.rotation.y=o.ry; if(o.rz) m.rotation.z=o.rz; if(o.sx) m.scale.x=o.sx; if(o.sz) m.scale.z=o.sz;
    reg(m,'house'); m.userData={kind:'fix',id,t:FX[id].n,l:FX[id].l}; items.push(m); return m; };
  // rounded rectangle; with a hole → a rim. Lies flat (XZ), extruded upwards by depth
  const rr=(w,d,r)=>{ const sh=new T.Shape(), x=-w/2, y=-d/2; r=Math.min(r,w/2,d/2);
    sh.moveTo(x+r,y); sh.lineTo(x+w-r,y); sh.quadraticCurveTo(x+w,y,x+w,y+r); sh.lineTo(x+w,y+d-r); sh.quadraticCurveTo(x+w,y+d,x+w-r,y+d);
    sh.lineTo(x+r,y+d); sh.quadraticCurveTo(x,y+d,x,y+d-r); sh.lineTo(x,y+r); sh.quadraticCurveTo(x,y,x+r,y); return sh; };
  const rim=(w,d,r,hw,hd,hr,depth)=>{ const sh=rr(w,d,r); if(hw){ const hole=rr(hw,hd,hr); sh.holes.push(new T.Path(hole.getPoints(24).reverse())); }
    const g=new T.ExtrudeGeometry(sh,{depth,bevelEnabled:false,curveSegments:16}); g.rotateX(-Math.PI/2); return g; };
  const cyl=(rt,rb,h,seg=24)=>new T.CylinderGeometry(rt,rb,h,seg);
  // kitchen sink: base cabinet, worktop with a cut-out, steel bowl, faucet (against the north wall, facing south)
  fx('sinkK',new T.BoxGeometry(.6,.82,.56),wood,3.62,.41,.6);
  fx('sinkK',rim(.62,.62,.01,.46,.4,.04,.04),stone,3.62,.86,.61);
  fx('sinkK',rim(.48,.42,.05,.44,.38,.04,.012),steel,3.62,.9,.61);
  fx('sinkK',new T.BoxGeometry(.44,.19,.38),inside(0xc3c8cc),3.62,.805,.61);
  fx('sinkK',cyl(.018,.022,.3),chrome,3.62,1.05,.37);
  fx('sinkK',cyl(.012,.012,.2),chrome,3.62,1.19,.46,{rx:Math.PI/2});
  fx('sinkK',cyl(.012,.012,.06),chrome,3.62,1.16,.555);
  // bath: tub shell with a bowl, bottom, faucet on the north end (along the west wall)
  fx('bath',rim(.7,1.8,.08,.58,1.66,.22,.55),ceramic,5.12,0,1.4);
  fx('bath',new T.BoxGeometry(.6,.04,1.68),ceramic,5.12,.1,1.4);
  fx('bath',cyl(.016,.016,.16),chrome,5.12,.74,.53);
  fx('bath',cyl(.012,.012,.14),chrome,5.12,.8,.59,{rx:Math.PI/2});
  fx('bath',cyl(.03,.03,.02),chrome,5.07,.8,.51,{rx:Math.PI/2});
  fx('bath',cyl(.03,.03,.02),chrome,5.22,.8,.51,{rx:Math.PI/2});
  // toilet: back to the east wall, facing west
  fx('wc',new T.BoxGeometry(.17,.36,.38),ceramic,7.05,.63,.7);
  fx('wc',new T.BoxGeometry(.19,.03,.4),ceramic,7.05,.825,.7);
  fx('wc',cyl(.12,.1,.38),ceramic,6.9,.19,.7,{sx:1.3});
  fx('wc',cyl(.19,.14,.14),ceramic,6.82,.33,.7,{sx:1.35});
  fx('wc',cyl(.195,.195,.025),M(0xffffff,{roughness:.3}),6.82,.415,.7,{sx:1.35});
  fx('wc',cyl(.02,.02,.04),chrome,7.05,.86,.7);
  // bathroom washbasin on a vanity, faucet and mirror (east wall, facing west)
  fx('sinkB',new T.BoxGeometry(.44,.7,.6),M(0xffffff,{roughness:.45}),6.93,.35,1.31);
  fx('sinkB',rim(.48,.64,.05,.38,.48,.12,.12),ceramic,6.91,.72,1.31);
  fx('sinkB',new T.BoxGeometry(.38,.1,.48),inside(0xeef0f0),6.91,.79,1.31);
  fx('sinkB',cyl(.014,.018,.16),chrome,7.09,.92,1.31);
  fx('sinkB',cyl(.01,.01,.1),chrome,7.04,.99,1.31,{rz:Math.PI/2});
  fx('sinkB',new T.BoxGeometry(.02,.6,.5),mirror,7.14,1.45,1.31);
  // washing machine: body, door ring, glass, control panel (east wall, door facing west)
  fx('wm',new T.BoxGeometry(.46,.85,.48),M(0xfbfbfb,{roughness:.35}),6.92,.425,1.955);
  fx('wm',new T.TorusGeometry(.15,.025,12,32),chrome,6.685,.42,1.955,{ry:Math.PI/2});
  fx('wm',cyl(.13,.13,.01,32),dglass,6.685,.42,1.955,{rz:Math.PI/2});
  fx('wm',new T.BoxGeometry(.01,.08,.42),M(0xd5d8db),6.685,.79,1.955);
  fx('wm',cyl(.025,.025,.02),dglass,6.68,.79,1.85,{rz:Math.PI/2});
  // ---- pipes
  const sewC=css('--sewer')||'#7B5626';
  const pipeMat=d=>M(d===110?0x8a8f96:0x9ea3a8,{roughness:.5});
  const tube=(pts,r,mat)=>{ const path=new T.CurvePath(); for(let i=0;i<pts.length-1;i++) path.add(new T.LineCurve3(pts[i],pts[i+1]));
    return new T.Mesh(new T.TubeGeometry(path,Math.max(8,pts.length*10),r,12,false),mat); };
  const len=pts=>pts.slice(1).reduce((a,q,i)=>a+Math.hypot(q[0]-pts[i][0],q[2]-pts[i][2]),0);
  // horizontal run in plan with a constant slope: [[x,y],…], start height, slope → [[x,h,y],…]
  const run=(xy,h0,i)=>{ let h=h0, out=[[xy[0][0],h,xy[0][1]]]; for(let k=1;k<xy.length;k++){ const d=Math.hypot(xy[k][0]-xy[k-1][0],xy[k][1]-xy[k-1][1]); h-=d*i; out.push([xy[k][0],h,xy[k][1]]); } return out; };
  const V=pts=>pts.map(([x,h,y])=>P(x,h,y));
  const hitMat=new T.MeshBasicMaterial({visible:false});
  const proxy=(pts,r,ref)=>{ const px=tube(V(pts),r,hitMat); px.userData={ref}; root.add(px); proxies.push(px); };
  // a right-angle corner becomes two 45° bends: the corner is cut by c along both legs
  const chamfer=(pts,c)=>{ const out=[pts[0]];
    for(let i=1;i<pts.length-1;i++){ const a=pts[i-1], b=pts[i], n=pts[i+1];
      const u=[b[0]-a[0],b[1]-a[1],b[2]-a[2]], v=[n[0]-b[0],n[1]-b[1],n[2]-b[2]], lu=Math.hypot(...u), lv=Math.hypot(...v);
      const ang=Math.acos(Math.max(-1,Math.min(1,(u[0]*v[0]+u[1]*v[1]+u[2]*v[2])/lu/lv)))*180/Math.PI;
      if(ang>70&&ang<110&&lu>c*1.5&&lv>c*1.5){ out.push([b[0]-u[0]/lu*c,b[1]-u[1]/lu*c,b[2]-u[2]/lu*c],[b[0]+v[0]/lv*c,b[1]+v[1]/lv*c,b[2]+v[2]/lv*c]); }
      else out.push(b); }
    out.push(pts[pts.length-1]); return out; };
  const addPipe=(o)=>{ if(o.id!=='stack') o.pts=chamfer(o.pts,o.d===110?.12:.07); const m=tube(V(o.pts),o.d===110?.055:.026,pipeMat(o.d)); m.userData=Object.assign({kind:'pipe'},o); reg(m); items.push(m); PIPES.push(m); proxy(o.pts,o.d===110?.1:.08,m);
    if(o.ins){ const sh=tube(V(o.pts),(o.d===110?.055:.026)+(o.d===110?.035:.02),glass(0xf0cf5e,.28)); sh.userData={ins:o.id}; reg(sh,'ins'); }
    return m; };
  const kMain=run([[3.62,.46],[3.62,.5],[6.89,.5],[6.93,.46]],-.30,.03);   // 20 cm from the north wall
  const hTee=kMain[kMain.length-1][1];
  addPipe({id:'kRise',d:50,n:'Ø50 от мойки вниз',to:'kMain',pts:[[3.62,.45,.4],[3.62,-.24,.4],[3.62,-.3,.46]],l:'Вертикальный спуск от сифона мойки сквозь пол, внизу — отвод 45° в магистраль (второй отвод 45° — уже на магистрали). В полу — гильза, щель запенить и загерметизировать.',ins:true});
  addPipe({id:'kMain',d:50,n:'К1 Ø50 — магистраль от кухни',to:'stack',pts:kMain,l:`Под лагами в подполье, в 20 см от северного фундамента (у самой стены холоднее всего, там продухи), на подвесах шпилька + хомут через 0,5 м. Длина ≈ ${len(kMain).toFixed(1).replace('.',',')} м, уклон 3 см/м к стояку (перепад ≈ ${Math.round(len(kMain)*3)} см). Отводы только 45°, без провисов. Утеплитель 20 мм.`,ins:true});
  const hB=kMain[2][1]+(.95-.72)*0+0.0;
  const hMain=(x)=>{ for(let i=0;i<kMain.length-1;i++){ const a=kMain[i], b=kMain[i+1]; if(Math.abs(a[2]-.5)<1e-6&&Math.abs(b[2]-.5)<1e-6&&x>=Math.min(a[0],b[0])&&x<=Math.max(a[0],b[0])) return a[1]+(b[1]-a[1])*(x-a[0])/(b[0]-a[0]); } return -.33; };
  addPipe({id:'bath',d:50,n:'Ø50 от ванны',to:'kMain',pts:[[5.1,.02,.72],[5.1,-.24,.72],[5.1,-.29,.67],[5.1,-.30,.64],[5.24,hMain(5.29),.5]],l:'Сквозь пол под ванной, в магистраль — косым тройником 45° по ходу стока.',ins:true});
  const bRun=run([[7.055,1.89],[7.055,.5]],-.26,.03);
  addPipe({id:'wmRise',d:50,n:'Ø50 от стиральной машины',to:'bRun',pts:[[7.12,.6,1.95],[7.055,.5,1.95],[7.055,-.2,1.95],[7.055,-.26,1.89]],l:'Сифон с обратным клапаном на 0,5–0,6 м, внизу — отвод 45° в линию; дальше в коробе вниз сквозь пол.',ins:true});
  addPipe({id:'sinkRise',d:50,n:'Ø50 от раковины',to:'bRun',pts:[[7.12,.5,1.37],[7.055,.5,1.37],[7.055,-.21,1.37],[7.055,-.272,1.31]],l:'Сифон раковины → в коробе вниз сквозь пол, внизу — под 45° по ходу стока в линию вдоль восточной стены тройником 45°.',ins:true});
  addPipe({id:'bRun',d:50,n:'К1 Ø50 — вдоль восточной стены ванной',to:'stack',pts:[...bRun,[7.08,bRun[1][1]-.02,.44]],l:`В подполье вдоль стены, уклон 3 см/м к стояку, длина ≈ ${len(bRun).toFixed(1).replace('.',',')} м. Принимает раковину и стиральную машину. Утеплитель 20 мм.`,ins:true});
  addPipe({id:'wcOut',d:110,n:'Косой выпуск унитаза Ø110',to:'stack',pts:[[7.025,.17,.65],[7,.13,.55],[6.985,.07,.44]],l:'Выпуск унитаза направлен вниз под 45°: прямая манжета Ø110 → косой тройник 110×110×45° на стояке у пола. Гофра не нужна — нет провиса, где стоит вода.'});
  const hBot=Math.min(hTee,bRun[bRun.length-1][1])-.12;
  addPipe({id:'stack',d:110,n:'Стояк К1-1 Ø110',to:'out',pts:[[7.01,3.9,.4],[7.01,hBot,.4]],l:'В углу ванной за унитазом. Над полом — тройник 110/110 для унитаза; ревизия на 1 м за люком; стояк зашит в угловой короб ≈ 20×20 см с шумоизоляцией; выше — фановая труба сквозь потолок, чердак (в утеплителе) и кровлю. Внизу в подполье — тройники 110/50 для веток и два отвода 45° в выпуск.',ins:false});
  const outPts=[[7.01,hBot,.4],[7.06,hBot-.13,.27],[7.06,hBot-.135,.12],[7.06,hBot-.165,-1.4]];
  addPipe({id:'out',d:110,n:'Выпуск К1 Ø110',to:null,pts:outPts,l:'Два отвода 45° от стояка и сквозь фундамент северной стены в гильзе (труба Ø160 с зазором, заделать эластичным герметиком). Уклон 2 см/м. До входа в грунт — утеплитель 30–40 мм и греющий кабель; дальше — рыжая наружная труба ниже промерзания к септику с северной стороны.',ins:true});
  // stack details: revision, vent cap, ceiling and roof marks
  const rev=reg(new T.Mesh(new T.CylinderGeometry(.075,.075,.12,18),M(0x6d7278))); rev.position.copy(P(7.01,1.0,.4)); rev.userData={kind:'part',to:'stack',t:'Ревизия на стояке',l:'На высоте 1 м от пола, лючок в коробе обязательно — через неё прочищают стояк и выпуск.'}; items.push(rev);
  const cap=reg(new T.Mesh(new T.CylinderGeometry(.08,.06,.12,18),M(0x555a60))); cap.position.copy(P(7.01,3.95,.4)); cap.userData={kind:'part',to:'stack',t:'Фановая труба над кровлей',l:'Выводится на 0,3–0,5 м выше кровли, сверху — колпак или дефлектор. Не ближе 4 м по горизонтали от окон. Без вентиляции сифоны срывает и появляется запах; труба вентилирует и септик.'}; items.push(cap);
  const pen=(h,r,t,l,c)=>{ const m=reg(new T.Mesh(new T.CylinderGeometry(r,r,.05,24),glass(c,.65))); m.position.copy(P(7.06,h,.4)); m.userData={kind:'part',to:'stack',t,l}; items.push(m); return m; };
  pen(2.3,.09,'Проход сквозь потолок','Гильза в деревянном потолке, зазор — негорючим утеплителем; пароизоляция потолка вокруг трубы проклеена, иначе тёплый влажный воздух уйдёт в опилки.',0x9aa0a6);
  pen(3.6,.13,'Проходка кровли для шифера Ø110','Эластичная проходка Fireway №5 с алюминиевой юбкой: конус срезается по трубе, юбка обжимается по волне шифера на кровельный герметик и крепится саморезами. Отверстие в шифере резать мокрым способом и в респираторе — старый шифер может содержать асбест.',0x6d7278);
  { const ins=reg(new T.Mesh(new T.CylinderGeometry(.095,.095,.86,20),glass(0xf0cf5e,.35)),'ins'); ins.position.copy(P(7.01,3.17,.4)); ins.userData={ins:'stack'}; }
  { const bx=boxM(4.75,7.15,.3,.5,0,2.3,glass(0xe3eefb,.25),'house'); bx.userData={kind:'part',to:'stack',t:'Ложная стена 20 см (ГКЛВ)',l:'Вдоль всей северной стены ванной, от пола до потолка, глубина 20 см от чистовой стены: свободностоящий каркас ПС 50 с шагом 40 см (под плитку), ГКЛВ в 2 слоя или ГКЛВ + ЦСП. Внутри — стояк Ø110 в шумоизоляции, трубы воды и подводка смесителя. На северной стене за ней остаётся ЭППС с пароизоляцией.'}; items.push(bx);
    const niche=boxM(4.82,5.42,.38,.5,1.05,1.95,glass(0x9fc3d8,.35),'house'); niche.userData={kind:'part',to:'stack',t:'Ниша над ванной',l:'≈ 60×90 см на всю ширину ванны, глубина 12 см, от 1,05 до 1,95 м (низ на 50 см выше борта), две полки — на 1,35 и 1,65 м — из стекла или того же ГКЛВ под плитку. Глубже нельзя: за нишей ЭППС на стене и стойки каркаса. Трубы смесителя поднимаются только до 0,8 м, в нишу не заходят. Каркас ниши — ПС и ПН, дно с уклоном 2–3° к ванне, углы — гидроизоляционной лентой.'}; items.push(niche);
    [[1.34,1.36],[1.64,1.66]].forEach(([a,b])=>{ const shelf=boxM(4.82,5.42,.38,.5,a,b,glass(0xffffff,.6),'house'); shelf.userData={kind:'part',to:'stack',t:'Полка в нише',l:'Стекло 6–8 мм на держателях или ГКЛВ под плитку; полки на 1,35 и 1,65 м.'}; items.push(shelf); }); }
  { const hatch=reg(new T.Mesh(new T.BoxGeometry(.01,.3,.2),M(0xcfd3d6))); hatch.rotation.y=Math.PI/2; hatch.position.copy(P(6.9,1.0,.505)); hatch.userData={kind:'part',to:'stack',t:'Люк 20×30 к ревизии стояка',l:'Нажимной, под плитку, на высоте 1 м над ревизией: через него прочищают стояк и выпуск.'}; items.push(hatch);
    const h2=reg(new T.Mesh(new T.BoxGeometry(.01,.3,.2),M(0xcfd3d6))); h2.rotation.y=Math.PI/2; h2.position.copy(P(5.7,.3,.505)); h2.userData={kind:'part',to:'stack',t:'Люк 20×30 к трубам в ложной стене',l:'Сбоку от ванны у пола: доступ к подводке смесителя и пучку труб внутри ложной стены.'}; items.push(h2); }
  const sleeve=reg(new T.Mesh(new T.CylinderGeometry(.085,.085,.3,18),glass(0x9aa0a6,.6)),'ground'); sleeve.rotation.x=Math.PI/2; sleeve.position.copy(P(7.06,hBot-.085,.15));
  sleeve.userData={kind:'part',to:'out',t:'Гильза в фундаменте',l:'Труба Ø160 сквозь фундамент, выпуск Ø110 внутри с зазором — чтобы фундамент при осадке не раздавил трубу. Зазор заделать эластичным герметиком.'}; items.push(sleeve);
  // heating cable along the outlet
  const hc=tube(V(outPts.slice(0,4).map(([x,h,y],k)=>[x+.05,h-.04,y])),.008,M(0xc2412d)); reg(hc); proxy(outPts.slice(0,4).map(([x,h,y])=>[x+.05,h-.04,y]),.05,hc); hc.userData={kind:'part',to:'out',t:'Греющий кабель на выпуске',l:'Саморегулирующийся, от стояка до входа в грунт, под утеплителем. Вилка — в розетку IP44 у стояка за люком в коробе (линия Л14).'}; items.push(hc);
  // ---- fittings, siphons, sleeves, hangers
  const fitMat=c=>M(c,{roughness:.45});
  const GREY=0x5d6570, TEE=0x3f6fb0, BEND=0x7a5a2e, SIPH=0xe8e8e8;
  const FITS=[];
  const part=(mesh,to,t,l)=>{ reg(mesh); mesh.userData={kind:'part',to,t,l}; items.push(mesh); FITS.push(mesh); return mesh; };
  const ball=(p,r,c)=>{ const m=new T.Mesh(new T.SphereGeometry(r,16,12),fitMat(c)); m.position.copy(P(...p)); return m; };
  const cylAt=(p,r,h,c,rot)=>{ const m=new T.Mesh(new T.CylinderGeometry(r,r,h,18),fitMat(c)); m.position.copy(P(...p)); if(rot) m.rotation.set(...rot); return m; };
  const deg=(a,b,c)=>{ const u=[b[0]-a[0],(b[1]-a[1]),b[2]-a[2]], v=[c[0]-b[0],(c[1]-b[1]),c[2]-b[2]]; const lu=Math.hypot(...u), lv=Math.hypot(...v); if(!lu||!lv) return 0;
    return Math.acos(Math.max(-1,Math.min(1,(u[0]*v[0]+u[1]*v[1]+u[2]*v[2])/lu/lv)))*180/Math.PI; };
  // bends inside every pipe: 90° turns are made of two 45° bends, never one 90° under the floor
  PIPES.forEach(pp=>{ const o=pp.userData, pts=o.pts, r=o.d===110?.075:.04;
    for(let i=1;i<pts.length-1;i++){ const a=deg(pts[i-1],pts[i],pts[i+1]); if(a<20) continue;
      const two=a>60, name=two?`Отвод ${Math.round(a)}° — переделать на 2×45°`:`Отвод 45° (Ø${o.d})`;
      part(ball(pts[i],r,BEND),o.id,name,(two?'Поворот на 90° собирают из двух отводов по 45° — на 87° сток тормозит и засоряется. ':'Плавный поворот 45°. ')+'Соединение раструбное: гладкий конец до упора в раструб с резиновым кольцом, кольцо смазать силиконовой смазкой или мылом. Раструбы — против хода стока.'); } });
  // junctions where one pipe enters another
  const JUN=[
    [[3.62,-.27,.43],'kMain','2 отвода 45° + прочистка (Ø50)','Переход со спуска мойки в горизонталь — двумя отводами 45°. Рядом в начале магистрали — прочистка (ревизия Ø50) с крышкой: длинная кухонная линия засоряется первой.',BEND,.045],
    [[5.24,hMain(5.29),.5],'kMain','Косой тройник 50×50×45°','Ветка от ванны подходит под 45° и врезается в магистраль косым тройником по ходу стока. Прямые тройники 87° и отводы 90° в горизонтали не ставят — там копится засор.',TEE,.045],
    [[7.055,-.272,1.31],'bRun','Косой тройник 50×50×45°','Спуск раковины в линию вдоль стены — косым тройником по ходу стока.',TEE,.045],
    [[7.055,-.23,1.92],'bRun','2 отвода 45° (Ø50)','Спуск стиральной машины переходит в горизонталь двумя отводами 45°.',BEND,.045],
    [[7.01,hTee,.4],'stack','Косой тройник 110×50×45°','Магистраль от кухни входит в стояк внизу, в подполье, — косым тройником 110/50 с переходом.',TEE,.08],
    [[7.06,bRun[bRun.length-1][1]-.02,.4],'stack','Косой тройник 110×50×45°','Линия от раковины и стиральной машины входит в стояк — косым тройником 110/50.',TEE,.08],
    [[7.01,.06,.4],'stack','Косой тройник 110×110×45° (у пола)','На стояке у самого пола — косой тройник: выпуск унитаза входит в него сверху под 45° по ходу стока.',TEE,.085],
    [[7.06,hBot-.065,.335],'out','2 отвода 45° (Ø110)','Низ стояка → выпуск: два отвода 45°, на них упор (подставка или хомут), чтобы стояк не садился.',BEND,.08],
  ];
  JUN.forEach(([pt,to,t,l,c,r])=>part(ball(pt,r,c),to,t,l));
  part(cylAt([3.9,-.31,.5],.035,.07,GREY,[0,0,Math.PI/2]),'kMain','Прочистка Ø50','Ревизия с крышкой в начале магистрали — к ней доступ из подполья через люк.');
  // floor sleeves where pipes go through the floor
  [[3.62,.40,'kRise'],[5.15,.72,'bath'],[7.105,1.95,'wmRise'],[7.105,1.31,'sinkRise'],[7.06,.4,'stack']].forEach(([x,y,to])=>{ const d110=to==='stack';
    part(cylAt([x,-.11,y],d110?.085:.05,.22,0xa8aeb4),to,`Гильза в полу (${d110?'Ø160 на Ø110':'Ø75 на Ø50'})`,'Отрезок трубы большего диаметра сквозь доски и утеплитель — труба свободно ходит при усадке. Щель — эластичный герметик, сверху — декоративная накладка.'); });
  // siphons and connections at the fixtures
  part(cylAt([3.62,.55,.5],.035,.16,SIPH),'kRise','Сифон мойки (бутылочный, 1½″×40)','Сифон с выпуском 40 мм → переходная манжета 40/50 в отвод Ø50 у стены. Слив посудомойки не нужен.');
  part(cylAt([5.05,.07,.72],.04,.1,SIPH),'bath','Обвязка ванны: слив-перелив','Сифон ванны с переливом, выпуск 40 мм → манжета 40/50. Под ванной — люк в экране для доступа.');
  part(cylAt([6.93,.55,1.31],.03,.14,SIPH),'sinkRise','Сифон раковины','Бутылочный сифон 1¼″×32 → манжета 32/50 в отвод у стены.');
  part(cylAt([7.1,.62,1.95],.03,.12,SIPH),'wmRise','Сифон стиральной машины с обратным клапаном','Встраиваемый или накладной сифон с обратным клапаном на высоте 0,5–0,6 м — без клапана вода из канализации может уйти в машину.');
  part(cylAt([7.015,.155,.57],.06,.1,0xe0e0e0,[Math.PI/4,0,0]),'wcOut','Манжета косого выпуска Ø110','Прямая резиновая манжета: одной стороной на керамический выпуск унитаза, другой — в раструб косого тройника. Подбирается по выпуску купленной модели.');
  // hangers under the joists along the horizontal runs: rod + clamp
  const hang=(pts,step,to,r)=>{ let acc=0; for(let i=0;i<pts.length-1;i++){ const a=pts[i], b=pts[i+1], L=Math.hypot(b[0]-a[0],b[2]-a[2]); if(L<.05) continue;
      for(let t=(step-acc%step)%step||step/2;t<L;t+=step){ const k=t/L, q=[a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k,a[2]+(b[2]-a[2])*k];
        const clamp=new T.Mesh(new T.TorusGeometry(r+.008,.006,6,16),fitMat(0x777c82)); clamp.position.copy(P(...q));
        if(Math.abs(b[0]-a[0])>Math.abs(b[2]-a[2])) clamp.rotation.y=Math.PI/2;
        part(clamp,to,'Подвес: шпилька М8 + хомут с резинкой',`Шаг для Ø50 — 0,5 м, для Ø110 — 1 м. Шпилька вкручивается в лагу снизу, длиной под уклон трубы.`);
        const rod=new T.Mesh(new T.CylinderGeometry(.004,.004,Math.abs(q[1]+.2)*VX,6),fitMat(0x777c82)); rod.position.copy(P(q[0],(q[1]-.2)/2,q[2])); reg(rod); rod.userData={kind:'part',to}; }
      acc+=L; } };
  const ptsOf=id=>PIPES.find(x=>x.userData.id===id).userData.pts; hang(ptsOf('kMain'),.5,'kMain',.026); hang(ptsOf('bRun').slice(0,-1),.5,'bRun',.026); hang(outPts.slice(0,3),1,'out',.055);

  // ---- labels (sprites, always face the camera)
  const pipeBy=id=>PIPES.find(x=>x.userData.id===id), fixBy=id=>items.find(x=>x.userData.kind==='fix'&&x.userData.id===id);
  label('Мойка',[3.62,1.35,.6],fixBy('sinkK')); label('Ванна',[5.12,.8,1.2],fixBy('bath')); label('Унитаз',[6.85,1.0,.65],fixBy('wc'));
  label('Раковина',[6.91,1.85,1.31],fixBy('sinkB')); label('Стиральная машина',[6.91,1.05,1.96],fixBy('wm'));
  label('К1 Ø50 · уклон 3 см/м',[5.55,-.42,.5],pipeBy('kMain')); label('К1 Ø50 · 3 см/м',[7.15,-.42,1.65],pipeBy('bRun'));
  label('Стояк К1-1 Ø110',[7.01,2.2,.4],pipeBy('stack')); label('Выпуск Ø110 · 2 см/м → септик',[7.01,-.85,-.9],pipeBy('out'));
  label('Ревизия за люком 20×30',[6.85,1.15,.4],rev,true); label('Ложная стена 20 см',[5.95,2.2,.5],items.find(x=>x.userData.t==='Ложная стена 20 см (ГКЛВ)'),true); label('Ниша 60×90',[5.12,2.05,.5],items.find(x=>x.userData.t==='Ниша над ванной'),true); label('Утеплитель на чердаке',[7.2,3.2,.4],null,true); label('Проходка кровли (шифер)',[7.25,3.62,.4],items.find(x=>x.userData.t==='Проходка кровли для шифера Ø110'),true); label('Фановая труба над кровлей',[7.01,4.15,.4],cap,true);
  label('Гильза в фундаменте',[7.01,-.45,.1],sleeve,true); label('Греющий кабель',[7.15,-.78,-.5],hc,true);
  FITS.forEach(f=>{ if(/^Подвес/.test(f.userData.t)) return; const q=f.position; label(f.userData.t.replace(/ \(.*\)$/,'').replace('Косой тройник','тройник'),[q.x+.02,q.y/VX+.1,q.z],f,true); });
  const hg=FITS.find(f=>/^Подвес/.test(f.userData.t)); if(hg) label('подвесы через 0,5 м',[hg.position.x,hg.position.y/VX-.12,hg.position.z],hg,true);

  // ======== water supply: inlet, node, collectors, PEX-a lines, outlets ========
  const WCOL={cold:0x1c66c9,hot:0xcf3a2c}, brass=M(0xc8a24a,{roughness:.35,metalness:.4});
  const W=(window.HOUSE&&window.HOUSE.WATER)||{COLD:[],HOT:[]};
  const wMat=sys=>M(WCOL[sys],{roughness:.4});
  const wreg=(o,sys,wid,u)=>{ reg(o,sys); o.userData=Object.assign({wid},u||{}); return o; };
  const RW=d=>d===32?.016:d===20?.01:.008, RB=d=>d===32?.3:d===20?.1:.08;
  const curveOf=(pts,r)=>{ const Q=V(pts), path=new T.CurvePath(); let prev=Q[0];
    const seg=(a,b)=>{ if(a.distanceTo(b)>1e-5) path.add(new T.LineCurve3(a.clone(),b.clone())); };
    for(let i=1;i<Q.length-1;i++){ const a=Q[i-1], b=Q[i], c=Q[i+1], u=b.clone().sub(a), v=c.clone().sub(b), lu=u.length(), lv=v.length();
      if(lu<1e-6||lv<1e-6||u.angleTo(v)<.03) continue;
      const rr=Math.min(r,lu/2,lv/2), p1=b.clone().sub(u.normalize().multiplyScalar(rr)), p2=b.clone().add(v.normalize().multiplyScalar(rr));
      seg(prev,p1); path.add(new T.QuadraticBezierCurve3(p1,b.clone(),p2)); prev=p2; }
    seg(prev,Q[Q.length-1]); return path; };
  const tubeC=(pts,r,mat,br)=>new T.Mesh(new T.TubeGeometry(curveOf(pts,br),Math.max(24,pts.length*28),r,10,false),mat);
  const wpipe=(pts,d,sys,wid,u)=>{ const m=tubeC(pts,RW(d),wMat(sys),RB(d)); wreg(m,sys,wid,Object.assign({kind:'wpipe',d,pts},u)); items.push(m); proxy(pts,.04,m);
    const sh=tubeC(pts,RW(d)+.009,glass(0xd9dde2,.3),RB(d)); reg(sh,'ins'); (sh.lay=sh.lay||new Set()).add(sys); sh.userData={wid,wins:1}; return m; };
  const CY=.4;   // collectors hang on the wall inside the cabinet, in front of the drywall
  const wpart=(mesh,sys,wid,t,l)=>{ wreg(mesh,sys,wid,{kind:'wpart',t,l}); items.push(mesh); return mesh; };
  const knob=(p,c)=>{ const m=new T.Mesh(new T.BoxGeometry(.05,.012,.016),M(c)); m.position.copy(P(...p)); return m; };
  // inlet from the ground: PE Ø32 in the insulated sleeve with a heating cable, up under the sink
  wpipe([[3.82,-1.3,9.23],[3.82,-1.3,.48],[3.82,.32,.48],[3.8,.32,.48]],32,'cold','supply',{t:'Ввод В1 — ПНД Ø32',l:'От врезки в центральный водопровод — в траншее ниже промерзания (≈ 1,2–1,4 м), под домом до точки под мойкой, вверх через подполье. Врезку и счётчик согласовать с водоканалом.'});
  const slv=new T.Mesh(new T.CylinderGeometry(.06,.06,.72*VX,18),glass(0xe3eefb,.45)); slv.position.copy(P(3.82,-.36,.48));
  wpart(slv,'cold','supply','Утеплённая гильза ввода','Труба Ø110 с утеплителем вокруг ввода от грунта до пола и греющий кабель на трубе — подъём ввода через холодное подполье не замёрзнет.');
  const hcw=tube(V([[3.84,-1.0,.5],[3.84,.2,.5]]),.005,M(0xc2412d)); wpart(hcw,'cold','supply','Греющий кабель ввода','Саморегулирующийся, на подъёме ввода и 0,5 м в грунт. Вилка — в розетку IP44 в шкафу мойки (линия Л14).');
  // inlet node: valve → filter → meter → check valve → reducer
  const NODE=[[3.77,'Шаровой кран на вводе','Перекрывает весь дом. Полнопроходной ¾″–1″.','valve'],[3.69,'Фильтр грубой очистки','Сетчатый, с промывкой — до счётчика.','f'],[3.6,'Счётчик воды','Опломбирует водоканал, стрелкой по ходу воды; до и после — прямые участки по паспорту.','m'],[3.51,'Обратный клапан','Не даёт воде из дома уйти обратно в сеть.','c'],[3.42,'Редуктор давления 3 бар','В сети бывает 5–6 бар — редуктор бережёт коллекторы и смесители. С манометром.','r']];
  NODE.forEach(([x,t,l,k])=>{ let m;
    if(k==='m') m=new T.Mesh(new T.BoxGeometry(.06,.06,.06),M(0x2f5f9e));
    else if(k==='f') m=new T.Mesh(new T.CylinderGeometry(.022,.022,.08,14),brass);
    else if(k==='r') m=new T.Mesh(new T.CylinderGeometry(.03,.03,.05,14),brass);
    else m=new T.Mesh(new T.SphereGeometry(.024,14,10),brass);
    m.position.copy(P(x,.32,.48)); if(k==='f') m.position.y-=.03*VX; wpart(m,'cold','supply',t,l);
    if(k==='valve'){ const kb=knob([x,.355,.48],0xc0392b); wpart(kb,'cold','supply',t,l); } });
  wpipe([[3.8,.32,.48],[3.3,.32,.48]],20,'cold','supply',{t:'Узел ввода',l:'Вдоль задней стенки шкафа мойки, в 12 см от гипсокартона, перед сливом мойки. Кран → фильтр → счётчик → обратный клапан → редуктор 3 бар. Узел уже куплен; переход с ПНД Ø32 — компрессионной муфтой на резьбу.'});
  // collectors: Valtec VTc.580.NE — body 1″, outlets ¾″ eurocone every 50 mm downwards, ball valve with a butterfly handle on each
  const STEP=.05, CYC=.4, CYH=.47;          // cold right on the brackets, hot 7 cm further from the wall so its pipes pass in front of the cold one
  const nickel=M(0xd7d9db,{metalness:.55,roughness:.3});
  const hexN=(x,h,y,r,len,mat,rot)=>{ const m=new T.Mesh(new T.CylinderGeometry(r,r,len,6),mat); m.position.copy(P(x,h,y)); if(rot) m.rotation.set(...rot); return m; };
  const coll=(sys,h,cy,xs,joints,inlet,wid,t,l)=>{
    const x1=xs[0]-.03, x2=xs[xs.length-1]+.03;
    const body=hexN((x1+x2)/2,h,cy,.018,x2-x1,nickel,[0,0,Math.PI/2]); wreg(body,sys,wid,{kind:'wcoll',t,l}); items.push(body);
    joints.forEach(x=>wpart(hexN(x,h,cy,.022,.016,nickel,[0,0,Math.PI/2]),sys,wid,'Стык секций коллектора','Секции Valtec свинчиваются между собой через прокладку — так холодный коллектор собран из 3 + 2 + 2 выходов.'));
    xs.forEach(x=>{
      wpart(hexN(x,h-.03,cy,.011,.03,nickel),sys,wid,t,'Выход ¾″ с встроенным шаровым краном.');
      const hd=new T.Mesh(new T.BoxGeometry(.012,.006,.04),M(sys==='cold'?0x2f5f9e:0xc0392b)); hd.position.copy(P(x,h,cy+.03)); wpart(hd,sys,wid,'Кран-бабочка на выходе','Перекрывает один прибор, не трогая остальные. Синие — холодная, красные — горячая.');
      wpart(hexN(x,h-.055,cy,.014,.018,brass),sys,wid,'Евроконус ¾″ × 16','Гайка евроконуса с разрезным кольцом: разъёмное подключение PEX-a 16 к выходу коллектора, на виду, можно подтянуть.'); });
    // end cap and inlet with a ball valve
    const capX=inlet==='right'?x1-.012:x2+.012, inX=inlet==='right'?x2:x1, dir=inlet==='right'?1:-1;
    wpart(hexN(capX,h,cy,.02,.02,M(0x8a8f96),[0,0,Math.PI/2]),sys,wid,'Заглушка коллектора 1″','Глухой торец коллектора.');
    wpart(hexN(inX+dir*.025,h,cy,.02,.035,brass,[0,0,Math.PI/2]),sys,wid,'Кран 1″ на входе коллектора','Перекрывает весь коллектор; за ним — переходник на PEX-a 20.');
    const lev=new T.Mesh(new T.BoxGeometry(.008,.05,.01),M(sys==='cold'?0x2f5f9e:0xc0392b)); lev.position.copy(P(inX+dir*.025,h+.035,cy+.012)); wpart(lev,sys,wid,'Кран 1″ на входе коллектора','Рычаг вдоль трубы — открыт.');
    // wall brackets
    [x1+.01,x2-.01].forEach(x=>{ const br=new T.Mesh(new T.BoxGeometry(.012,.04,cy-FN0+.02),M(0x9aa0a6)); br.position.copy(P(x,h,(cy+FN0)/2)); wpart(br,sys,wid,'Кронштейн коллектора','Крепит коллектор к стене (через гипсокартон — в закладную доску или стойку каркаса).'); });
    return {x1,x2,inX:inX+dir*.045}; };
  const FN0=.3625;
  const XC=[2.89,2.94,2.99,3.04,3.09,3.14,3.19], XH=[3.015,3.065,3.215];   // hot outlets between the cold ones — their pipes pass between
  const cC=coll('cold',.52,CYC,XC,[3.015,3.115],'right','collC','Коллектор холодной воды, 7 выходов','Valtec VTc.580.NE из секций 3 + 2 + 2, выходы ¾″ через 50 мм с кранами-бабочками. Слева направо: котёл, уличный кран, мойка, ванна, унитаз, раковина, стиральная машина. Вход 1″ справа — от узла ввода. Под коллекторами — поддон.');
  const cH=coll('hot',.62,CYH,XH,[],'left','collH','Коллектор горячей воды, 3 выхода','Valtec VTc.580.NE на 3 выхода: мойка, ванна, раковина. Вход 1″ слева — горячая PEX-a 20 от котла. Висит на 10 см выше холодного и на 7 см дальше от стены, выходы — между выходами холодного: его трубы опускаются перед холодным коллектором и уходят в стену между его трубами.');
  const tray=boxM(2.8,3.3,.37,.55,.12,.13,M(0xb9bec3,{roughness:.5}),'cold'); tray.userData={wid:'collC',kind:'wpart',t:'Поддон под коллекторами',l:'На дне шкафа, под всеми трубами: ловит капли с евроконусов. Рядом можно положить датчик протечки.'}; items.push(tray);
  wpipe([[3.3,.32,.48],[3.3,.52,CYC],[cC.inX,.52,CYC]],20,'cold','supply',{t:'Подвод к коллектору PEX-a 20',l:'От редуктора в торец коллектора холодной воды — переходник на надвижной гильзе 20 × 1″.'});
  // lines from the collectors to the fixtures
  // ---- routes as they will really be: in the wall frame behind the drywall, in the bottom strip
  // north wall (kitchen + bathroom): wall face y .30, frame 50 mm, drywall face y .3625 → pipes at y .335
  // east wall of the bathroom: wall face x 7.15, box/frame → pipes at x 7.165, drywall face x 7.1375
  const YN=.335, XE=7.115, FN=.3625, FE=7.0875;
  const CX={cold:{'Котёл':2.89,'Незамерзающий кран на улицу':2.94,'Мойка':2.99,'Ванна':3.04,'Унитаз':3.09,'Раковина':3.14,'Стиральная машина':3.19},hot:{'Мойка':3.015,'Ванна':3.065,'Раковина':3.115}};
  const LN={'cold|Унитаз':.19,'cold|Стиральная машина':.225,'cold|Раковина':.26,'hot|Раковина':.295,'cold|Ванна':.33,'hot|Ванна':.365,'cold|Мойка':.40,'hot|Мойка':.435,'cold|Котёл':.225,'hot|Котёл':.185};   // over the heating (0,06 / 0,14); the nearer outlet always on top so no riser crosses a lane
  const TGT={ // where the line leaves the wall: [plan x, plan y, outlet height, wall]
    'cold|Мойка':[3.7,FN,.55,'N'],'hot|Мойка':[3.55,FN,.55,'N'],
    'cold|Ванна':[5.22,.5,.8,'N'],'hot|Ванна':[5.07,.5,.8,'N'],
    'cold|Унитаз':[FE,.6,.2,'E'],'cold|Раковина':[FE,1.41,.55,'E'],'hot|Раковина':[FE,1.21,.55,'E'],'cold|Стиральная машина':[FE,1.95,.6,'E'],
    'cold|Котёл':[.68,.44,1.05,'N']};
  const OUT={'Мойка':['Водорозетка 16×½″ + угловой кран','Настенный угольник на надвижной гильзе выходит сквозь гипсокартон; на нём угловой кран ½″×⅜″ и гибкая подводка к смесителю.'],
    'Ванна':['Водорозетка 16×½″ (смеситель)','Пара настенных угольников на одной планке, межосевое 150 мм, на 15–20 см выше борта.'],
    'Унитаз':['Водорозетка 16×½″ + угловой кран','Сбоку от бачка, h ≈ 0,2 м; кран ½″×⅜″ и подводка к бачку.'],
    'Раковина':['Водорозетка 16×½″ + угловой кран','Межосевое 200 мм, горячая слева.'],
    'Стиральная машина':['Водорозетка 16×½″ + кран ¾″ для СМ','Кран с выходом ¾″ под заливной шланг машины.'],
    'Котёл':['Переход 16×½″ + кран','На вход холодной воды котла — переходник на надвижной гильзе с накидной гайкой ½″, перед ним кран и фильтр от накипи.'],
    'Незамерзающий кран на улицу':['Незамерзающий кран TIM, шток 550 мм','Сквозь северную стену на h ≈ 0,58 м; клапан внутри в тепле, снаружи только носик. Уклон 2–3° наружу.']};
  const lines=[];
  const outletAt=(sys,wid,n,x,y,h,wall)=>{ const nx=wall==='E'?-1:0, ny=wall==='E'?0:1;   // outward normal of the wall
    const body=new T.Mesh(new T.CylinderGeometry(.011,.011,.04,12),brass); body.position.copy(P(x-nx*.01,h-.012,y-ny*.01)); wpart(body,sys,wid,OUT[n][0],OUT[n][1]);
    const plate=new T.Mesh(new T.BoxGeometry(wall==='E'?.004:.045,.045,wall==='E'?.045:.004),brass); plate.position.copy(P(x-nx*.012,h,y-ny*.012)); wpart(plate,sys,wid,OUT[n][0],OUT[n][1]);
    const spout=new T.Mesh(new T.CylinderGeometry(.01,.01,.03,12),brass); spout.rotation.set(ny?Math.PI/2:0,0,nx?Math.PI/2:0); spout.position.copy(P(x+nx*.01,h,y+ny*.01)); wpart(spout,sys,wid,OUT[n][0],OUT[n][1]);
    if(/угловой кран/.test(OUT[n][0])){ const v=new T.Mesh(new T.CylinderGeometry(.01,.01,.035,12),chrome); v.rotation.set(ny?Math.PI/2:0,0,nx?Math.PI/2:0); v.position.copy(P(x+nx*.04,h,y+ny*.04)); wpart(v,sys,wid,'Угловой кран ½″×⅜″','Хромированный, с гибкой подводкой к смесителю или бачку.');
      const hd=new T.Mesh(new T.CylinderGeometry(.009,.009,.012,10),chrome); hd.position.copy(P(x+nx*.045,h+.02,y+ny*.045)); wpart(hd,sys,wid,'Угловой кран ½″×⅜″','Ручка крана.'); }
    if(/кран ¾″ для СМ|Переход 16×½″ \+ кран/.test(OUT[n][0])){ const v=new T.Mesh(new T.CylinderGeometry(.012,.012,.03,12),brass); v.rotation.set(ny?Math.PI/2:0,0,nx?Math.PI/2:0); v.position.copy(P(x+nx*.035,h,y+ny*.035)); wpart(v,sys,wid,OUT[n][0],'Шаровой кран на выходе.');
      const lv=new T.Mesh(new T.BoxGeometry(.01,.035,.008),M(0xc0392b)); lv.position.copy(P(x+nx*.035,h+.025,y+ny*.035)); wpart(lv,sys,wid,OUT[n][0],'Рычаг крана.'); } };
  // mounting planks behind paired outlets (one plank — exact spacing and depth for both)
  const plank=(x1,y1,x2,y2,h,t)=>{ const m=boxM(Math.min(x1,x2)-.04,Math.max(x1,x2)+.04,Math.min(y1,y2)-(x1===x2?.04:0),Math.max(y1,y2)+(x1===x2?.04:0),h-.03,h+.03,M(0x8a8f96,{roughness:.5}),'cold');
    m.userData={wid:'collC',kind:'wpart',t:'Монтажная планка водорозеток',l:t}; items.push(m); };
  const line=(sys,n)=>{ const key=sys+'|'+n, wid=sys[0]+'_'+n, h0=sys==='cold'?.52:.62, yc=sys==='cold'?CYC:CYH, xo=CX[sys][n];
    let pts;   // from the eurocone straight down, then a smooth bend into the wall behind the cabinet
    if(n==='Незамерзающий кран на улицу'){ pts=[[xo,h0-.065,yc],[xo,.3,yc],[xo,.3,.33],[xo,.5,.3],[xo,.57,0],[xo,.565,-.14]]; }
    else { const lane=LN[key], [tx,ty,th,wall]=TGT[key];
      pts=[[xo,h0-.065,yc]]; if(lane+.05<h0-.065) pts.push([xo,lane+.03,yc]); pts.push([xo,lane,YN]);
      if(n==='Котёл') pts.push([tx,lane,YN],[tx,.38,YN],[tx,.45,ty],[tx,th,ty]);
      else if(wall==='N'){ pts.push([tx,lane,YN],[tx,th,YN],[tx,th,ty]); }
      else { pts.push([XE,lane,YN],[XE,lane,ty],[XE,th,ty],[tx,th,ty]); } }
    const m=wpipe(pts,16,sys,wid,{t:(sys==='cold'?'В1':'Т3')+' PEX-a 16 → '+n.toLowerCase(),src:sys==='cold'?'collC':'collH',
      l:`Цельная труба от коллектора до выхода, в стене за гипсокартоном: у пола над трубами отопления, в канале, вырезанном в утеплителе, на высоте ${Math.round((LN[key]||.58)*100)} см. Длина ≈ ${len(pts).toFixed(1).replace('.',',')} м + подъём. Повороты — плавным изгибом PEX-a радиусом ≥ 8 см (5 диаметров), без фитингов; трубу держат клипсы через 0,5 м. Изоляция 9 мм.`});
    lines.push(m);
    const last=pts[pts.length-1];
    if(n==='Котёл'){ bValve(.68,.44,'cold',wid,OUT[n][0],OUT[n][1]); const fl=new T.Mesh(new T.CylinderGeometry(.024,.024,.07,14),glass(0xbfe3ff,.75)); fl.position.copy(P(.68,.84,.44)); wpart(fl,'cold',wid,'Фильтр от накипи','Полифосфатный, на входе холодной воды в котёл — бережёт теплообменник ГВС.'); return; }
    outletAt(sys,wid,n,last[0],last[2],last[1],n==='Незамерзающий кран на улицу'?'N':(TGT[key]||[])[3]); };
  // ball valve on a vertical pipe under the boiler, lever to the front
  function bValve(x,y,sys,wid,t,l){ const b=new T.Mesh(new T.SphereGeometry(.018,14,10),brass); b.position.copy(P(x,1.0,y)); const lv=new T.Mesh(new T.BoxGeometry(.01,.01,.05),M(sys==='cold'?0x2f5f9e:sys==='gas'?0xe2b400:0xc0392b)); lv.position.copy(P(x,1.0,y+.035));
    [b,lv].forEach(o=>{ if(sys==='heat') hpart(o,wid,t,l); else wpart(o,sys,wid,t,l); }); }
  ['Котёл','Незамерзающий кран на улицу','Мойка','Ванна','Унитаз','Раковина','Стиральная машина'].forEach(n=>line('cold',n));
  plank(3.55,FN-.006,3.7,FN-.006,.55,'Мойка: планка на две водорозетки, межосевое 150 мм — смеситель встанет ровно.');
  plank(5.12,.494,5.27,.494,.8,'Ванна: планка на две водорозетки смесителя, межосевое 150 мм, на ложной стене за изголовьем.');
  plank(FE+.006,1.21,FE+.006,1.41,.55,'Раковина: планка на две водорозетки, межосевое 200 мм.');
  ['Мойка','Ванна','Раковина'].forEach(n=>line('hot',n));
  // hot water from the boiler: PEX-a 20 down the wall under the boiler, along the bottom strip, up into the hot collector
  { const pts=[[.52,1.05,.44],[.52,.45,.44],[.52,.38,YN],[.52,.185,YN],[2.78,.185,YN],[2.78,.185,.42],[2.78,.5,.45],[2.82,.62,CYH],[cH.inX,.62,CYH]];
    lines.push(wpipe(pts,20,'hot','boilerHot',{src:'collH',t:'Т3 PEX-a 20 от котла',l:'С выхода ГВС котла (½″) — кран и переходник 20×½″; вниз в шкафу под котлом, в стене у пола на 18,5 см, сразу над отоплением; в коллекторном шкафу выходит из стены и поднимается в торец коллектора горячей воды.'}));
    bValve(.52,.44,'hot','boilerHot','Переход 20×½″ + кран (ГВС котла)','Выход горячей воды котла; кран, чтобы снять котёл без слива системы.'); }

  // ======== heating: combi boiler, two-pipe dead-end system on PEX-a 20/16 in the walls, steel panel radiators with bottom connection ========
  const HC={s:0xd9480f,r:0x8048c8}, XW=.335, YS=8.615, XEH=7.125, YB=.32, HEAT=[];
  function hpart(mesh,wid,t,l){ reg(mesh,'heat'); mesh.userData={wid,kind:'wpart',t,l}; items.push(mesh); return mesh; }
  const hpipe=(pts,d,k,wid,t,l)=>{ const m=tubeC(pts,RW(d),M(HC[k],{roughness:.4}),RB(d)); reg(m,'heat'); m.userData={wid,kind:'wpipe',d,pts,t,l}; items.push(m); proxy(pts,.04,m); HEAT.push(m);
    const sh=tubeC(pts,RW(d)+.013,glass(0xd9dde2,.3),RB(d)); reg(sh,'ins'); (sh.lay=sh.lay||new Set()).add('heat'); sh.userData={wid,wins:1}; return m; };
  const tee=(p,wid,d)=>hpart((()=>{ const m=new T.Mesh(new T.BoxGeometry(.036,.036,.036),brass); m.position.copy(P(...p)); return m; })(),wid,'Тройник на надвижной гильзе '+(d||'20-16-20'),'Латунный, PPSU или латунь; гильза надвигается инструментом — соединение можно замуровать в стену. Тройники — только у радиаторов.');
  // boiler: 42 × 72 × 30 cm on the north wall, bottom at 1,1 m; coaxial flue through the wall
  const white=M(0xf3f3f1,{roughness:.35});
  const boil=new T.Mesh(new T.BoxGeometry(.42,.72,.3),white); boil.position.copy(P(.6,1.47,FN+.15)); reg(boil); boil.userData={wid:'H_B',kind:'wpart',t:'Котёл газовый двухконтурный',l:'Настенный, ≈ 42×72×30 см, низ на 1,1 м. Снизу слева направо: подача отопления, горячая вода, газ, холодная вода, обратка. Греет дом и воду для кухни, ванной и раковины.'}; items.push(boil);
  const disp=new T.Mesh(new T.BoxGeometry(.13,.05,.004),M(0x2b2f33)); disp.position.copy(P(.6,1.3,FN+.302)); reg(disp); disp.userData=Object.assign({},boil.userData); items.push(disp);
  const flue=tubeC([[.6,1.83,.51],[.6,2.06,.51],[.6,2.06,-.22]],.05,white,.09); reg(flue); flue.userData={wid:'H_B',kind:'wpart',t:'Коаксиальный дымоход 60/100',l:'Вверх из котла и горизонтально сквозь северную стену с уклоном 1–2° наружу; в стене — гильза и негорючий утеплитель.'}; items.push(flue);
  // fittings under the boiler: supply .42, hot water .52, gas .60, cold .68, return .78
  [.42,.52,.6,.68,.78].forEach(x=>{ const st=new T.Mesh(new T.CylinderGeometry(.011,.011,.06,10),brass); st.position.copy(P(x,1.08,.44)); reg(st); st.userData=Object.assign({},boil.userData); items.push(st); });
  bValve(.42,.44,'heat','H_B','Кран ¾″ на подаче','Отсекает котёл от системы — котёл снимают без слива радиаторов.');
  bValve(.78,.44,'heat','H_B','Кран ¾″ на обратке','Вместе с краном на подаче отсекает котёл.');
  hpart((()=>{ const m=new T.Mesh(new T.BoxGeometry(.055,.1,.055),M(0x3d4247)); m.position.copy(P(.78,.8,.44)); return m; })(),'H_B','Магнитно-сетчатый фильтр на обратке','Ловит окалину и шлам до котла — бережёт насос и теплообменник. Промывать раз в сезон.');
  hpart((()=>{ const m=new T.Mesh(new T.CylinderGeometry(.006,.006,.05,8),brass); m.rotation.z=Math.PI/2; m.position.copy(P(.81,.6,.44)); return m; })(),'H_B','Кран слива','В нижней точке у котла — сливать систему.');
  // gas: steel pipe from outside through the wall below the boiler, open run
  { const gas=M(0xe2b400,{roughness:.45,metalness:.2}), g=tubeC([[-.12,.96,.52],[.6,.96,.52],[.6,.96,.44],[.6,1.06,.44]],.0105,gas,.03);
    const GL='Ввод с улицы сквозь западную стену в гильзе, на высоте ≈ 0,96 м — над столешницей, и открыто вдоль стены к патрубку газа котла. Сразу после ввода — термозапорный клапан, затем кран; у котла — диэлектрическая муфта. Проект и монтаж — облгаз.';
    hpart(g,'H_B','Газ — стальная труба ½″',GL);
    const gs=new T.Mesh(new T.CylinderGeometry(.022,.022,.3,14),glass(0xf5e3a0,.5)); gs.rotation.z=Math.PI/2; gs.position.copy(P(.15,.96,.52)); hpart(gs,'H_B','Гильза газовой трубы в западной стене','Стальная гильза на всю толщину стены, зазор заделать эластичным герметиком; ось трубы в гильзе по центру.');
    [[.37,'Термозапорный клапан'],[.47,'Газовый кран']].forEach(([x,t])=>{ const m=new T.Mesh(new T.CylinderGeometry(.016,.016,.035,12),gas); m.rotation.z=Math.PI/2; m.position.copy(P(x,.96,.52)); hpart(m,'H_B',t,GL); });
    { const m=new T.Mesh(new T.CylinderGeometry(.016,.016,.03,12),M(0x3d4247)); m.position.copy(P(.6,1.02,.44)); hpart(m,'H_B','Диэлектрическая муфта',GL); } }
  // risers from the boiler into the wall; the return goes down 2 cm deeper so the water pipes at 0,22 / 0,30 pass in front of it
  hpipe([[.42,1.05,.44],[.42,.45,.44],[.42,.38,YN],[.42,.14,YN]],20,'s','H_B','Подача от котла','Вниз в шкафу под котлом, в стену и к полу — на 14 см. Здесь тройник: западная и восточная ветки.');
  hpipe([[.78,1.05,.44],[.78,.45,.44],[.78,.38,.31],[.78,.06,.31]],20,'r','H_B','Обратка в котёл','С обеих веток на высоте 6 см, вверх в шкаф под котлом через фильтр и кран. В стене идёт на 2 см глубже — трубы воды к котлу проходят перед ней.');
  tee([.42,.14,YN],'H_B','20-20-20'); tee([.78,.06,.31],'H_B','20-20-20');
  const LW='Две трубы — подача и обратка — идут вместе; на каждый радиатор тройник, последний радиатор — на конце ветки (тупиковая схема). Повороты — плавным изгибом PEX-a радиусом ≥ 10 см, в изоляции 13 мм, клипсы через 0,5 м.';
  // west branch: north wall → west wall → south wall of the bedroom (Р1–Р4)
  hpipe([[.42,.14,YN],[XW,.14,YN],[XW,.14,5.255]],20,'s','H_W','Подача PEX-a 20 — западная ветка','В стене у пола на 14 см: Р1, Р2 на кухне, Р3 в спальне. '+LW);
  hpipe([[XW,.14,5.255],[XW,.14,YS],[2.745,.14,YS]],16,'s','H_W','Подача PEX-a 16 — к Р4','После Р3 труба тоньше: дальше только один радиатор. '+LW);
  hpipe([[.78,.06,.31],[.72,.06,YN],[XW,.06,YN],[XW,.06,5.305]],20,'r','H_W','Обратка PEX-a 20 — западная ветка','В стене у пола на 6 см. '+LW);
  hpipe([[XW,.06,5.305],[XW,.06,YS],[2.795,.06,YS]],16,'r','H_W','Обратка PEX-a 16 — от Р4',LW);
  // east branch: up behind the kitchen cabinets over the water pipes, above the bath fittings in the false wall, down again in the hall (Р5–Р7)
  const LE='По всей трассе у самого пола — обратка 6 см, подача 14 см, ниже всех труб воды (вода идёт над ними, 18–44 см). В ванной — внутри ложной стены за стояком и в восточной стене позади сливов и выпуска унитаза. Над трубами можно ставить нижние розетки на 30 см.';
  hpipe([[.42,.14,YN],[4.75,.14,YN],[4.81,.14,YB],[XEH,.14,YB],[XEH,.14,6.24]],20,'s','H_E','Подача PEX-a 20 — восточная ветка',LE+' '+LW);
  hpipe([[XEH,.14,6.24],[XEH,.14,7.32]],16,'s','H_E','Подача PEX-a 16 — к Р7',LW);
  hpipe([[.78,.06,.31],[.84,.06,YN],[4.75,.06,YN],[4.81,.06,YB],[XEH,.06,YB],[XEH,.06,6.29]],20,'r','H_E','Обратка PEX-a 20 — восточная ветка',LE+' '+LW);
  hpipe([[XEH,.06,6.29],[XEH,.06,7.37]],16,'r','H_E','Обратка PEX-a 16 — от Р7',LW);
  // radiators: steel panel type 22, bottom 14 cm above the floor, 4 cm off the drywall; H-valve block under the connection end
  const RADS=((window.HOUSE||{}).HEAT||{}).RAD||[];
  const RW3={L:{W:(a,h,o)=>[XW+o,h,a],face:.0275,br:'H_W'},R:{W:(a,h,o)=>[XEH-o,h,a],face:.0375,br:'H_E'},B:{W:(a,h,o)=>[a,h,YS-o],face:.0275,br:'H_W'},T:{W:(a,h,o)=>[a,h,YB+o],face:.18,br:'H_E'}};
  const boxW=(W,a1,a2,h1,h2,o1,o2,mat)=>{ const p=W(a1,h1,o1), q=W(a2,h2,o2); return boxM(Math.min(p[0],q[0]),Math.max(p[0],q[0]),Math.min(p[2],q[2]),Math.max(p[2],q[2]),h1,h2,mat,'heat'); };
  const radM=M(0xf7f7f5,{roughness:.4}), grill=M(0xd5d8db,{roughness:.6}), LAST={'Р4':1,'Р7':1};
  RADS.forEach(d=>{ const w=RW3[d.wall], W=w.W, f=w.face, a0=(d.wall==='T'||d.wall==='B')?d.x:d.y, a1=a0+d.L, H=d.h/1000, hb=.14, ht=hb+H, wid=w.br;
    const endHi=d.wall==='T', ce=endHi?a1:a0, sg=endHi?-1:1, c1=ce+sg*.04, c2=ce+sg*.09;   // c1 — supply, c2 — return
    const t=`${d.id} — ${d.r}: радиатор тип ${d.t}, ${d.h}×${Math.round(d.L*1000)}`, l=`Стальной панельный тип ${d.t} (две панели и два ряда рёбер), ${d.h}×${Math.round(d.L*1000)} мм, нижнее подключение со встроенным клапаном. ≈ ${Math.round(d.q/10)*10} Вт в режиме 70/55. Низ на 14 см от пола, 4 см от стены — так тёплый воздух идёт вверх вдоль стены.`;
    [[f+.04,f+.065],[f+.115,f+.14]].forEach(([o1,o2])=>{ const m=boxW(W,a0,a1,hb,ht,o1,o2,radM); m.userData={wid,kind:'wpart',t,l}; items.push(m); });
    const g=boxW(W,a0+.01,a1-.01,ht-.012,ht-.002,f+.065,f+.115,grill); g.userData={wid,kind:'wpart',t,l}; items.push(g);
    for(let a=a0+.03;a<a1-.02;a+=.05){ const r=boxW(W,a,a+.008,hb+.02,ht-.02,f+.036,f+.04,radM); r.userData={wid,kind:'wpart',t,l}; items.push(r); }
    // thermostatic head on the built-in valve, top of the connection end
    { const p=W(ce-sg*.045,ht-.06,f+.09), m=new T.Mesh(new T.CylinderGeometry(.026,.026,.08,16),white); m.position.copy(P(...p)); if(d.wall==='L'||d.wall==='R') m.rotation.x=Math.PI/2; else m.rotation.z=Math.PI/2; hpart(m,wid,'Термоголовка '+d.id,'На встроенном клапане радиатора: держит температуру в комнате. На ближних к котлу радиаторах клапан прикрыть предварительной настройкой.'); }
    { const p=W(a1-sg*.02-(endHi?0:0),ht-.03,f+.09), m=new T.Mesh(new T.CylinderGeometry(.006,.006,.02,8),chrome); m.position.copy(P(...(endHi?W(a0+.02,ht-.03,f+.09):W(a1-.02,ht-.03,f+.09)))); hpart(m,wid,'Кран Маевского','Сверху на дальнем конце — стравить воздух после заполнения.'); }
    // H-valve block and the branch from the mains
    { const hn=boxW(W,Math.min(c1,c2)-.02,Math.max(c1,c2)+.02,hb-.055,hb-.025,f+.01,f+.08,brass); hn.userData={wid,kind:'wpart',t:'Н-узел с кранами '+d.id,l:'Угловой Н-узел ¾″ евроконус: два крана — радиатор снимают без слива системы. Трубы выходят из стены на 10 см.'}; items.push(hn);
      [c1,c2].forEach(a=>{ const n=new T.Mesh(new T.CylinderGeometry(.009,.009,.03,10),brass); n.position.copy(P(...W(a,hb-.012,f+.09))); hpart(n,wid,'Н-узел с кранами '+d.id,'Ниппели в нижние патрубки радиатора, межосевое 50 мм.'); }); }
    {
      hpipe([W(c1,.14,0),W(c1,.1,0),W(c1,.1,f+.01)],16,'s',wid,'Подача PEX-a 16 → '+d.id,LAST[d.id]?'Конец подачи — угольник на надвижной гильзе и выход из стены в Н-узел.':'Тройник на подаче (14 см), вниз на 10 см и из стены в Н-узел.');
      hpipe([W(c2,.06,0),W(c2,.1,0),W(c2,.1,f+.01)],16,'r',wid,'Обратка PEX-a 16 ← '+d.id,LAST[d.id]?'Конец обратки — угольник и выход из стены.':'Из Н-узла в стену и вниз в тройник на обратке (6 см).');
      if(!LAST[d.id]){ tee(W(c1,.14,0),wid); tee(W(c2,.06,0),wid); } }
    label(d.id,[...(()=>{ const p=W((a0+a1)/2,ht+.1,f+.09); return [p[0],p[1],p[2]]; })()],items.find(x=>x.userData.t===t),true); });
  // clips on the heating pipes every 0,5 m
  HEAT.forEach(m=>{ const pts=m.userData.pts;
    for(let i=0;i<pts.length-1;i++){ const a=pts[i], b=pts[i+1], L=Math.hypot(b[0]-a[0],b[2]-a[2]); if(L<.4||Math.abs(b[1]-a[1])>.01) continue;
      for(let t=.25;t<L-.1;t+=.5){ const k=t/L, q=[a[0]+(b[0]-a[0])*k,a[1],a[2]+(b[2]-a[2])*k], ax=Math.abs(b[0]-a[0])>.01;
        const c=new T.Mesh(new T.BoxGeometry(ax?.012:.032,.03,ax?.032:.012),M(0x6d7278)); c.position.copy(P(...q)); hpart(c,m.userData.wid,'Клипса для PEX','Держит трубу отопления в канале через 0,5 м.'); } } });
  label('Котёл двухконтурный',[.6,2.0,.8],boil); label('Дымоход 60/100',[.6,2.2,.1],flue,true);
  label('Подача отопления',[1.5,.25,.45],HEAT[2],true); label('Обратка',[1.5,.0,.45],HEAT[4],true);
  label('Отопление у пола — под трубами воды',[3.9,.0,.5],HEAT[6],true);
  label('Фильтр на обратке',[.95,.8,.55],items.find(x=>x.userData.t==='Магнитно-сетчатый фильтр на обратке'),true); label('Газ с западной стены',[.12,1.12,.62],items.find(x=>x.userData.t==='Газ — стальная труба ½″'),true);
  // clips holding the pipes in the wall channel every 0,5 m
  lines.forEach(m=>{ const pts=m.userData.pts; if(!pts) return; let acc=.25;
    for(let i=0;i<pts.length-1;i++){ const a=pts[i], b=pts[i+1], L=Math.hypot(b[0]-a[0],b[2]-a[2]); if(L<.4||Math.abs(b[1]-a[1])>.01) continue;
      for(let t=acc;t<L-.1;t+=.5){ const k=t/L, q=[a[0]+(b[0]-a[0])*k,a[1],a[2]+(b[2]-a[2])*k];
        const c=new T.Mesh(new T.BoxGeometry(Math.abs(b[0]-a[0])>.01?.012:.028,.026,Math.abs(b[0]-a[0])>.01?.028:.012),M(0x6d7278)); c.position.copy(P(...q));
        reg(c,m.userData.wid==='boilerHot'||/^h_/.test(m.userData.wid)?'hot':'cold'); c.userData={wid:m.userData.wid,kind:'wpart',t:'Клипса для PEX',l:'Держит трубу в канале через каждые 0,5 м и по 10 см до и после поворота.'}; items.push(c); } } });
  // drywall and insulation of the walls the pipes run in (cut-away, see-through)
  const dw=(x1,x2,y1,y2,h,c,op)=>{ const m=boxM(x1,x2,y1,y2,0,h,glass(c,op),'house'); m.userData={}; return m; };
  dw(.3,4.5,FN-.0125,FN,1.2,0xffffff,.22);  dw(FE-.0125,FE,.3,2.45,1.2,0xe3eefb,.22);
  dw(.3,4.5,.3,FN-.0125,.25,0xf0cf5e,.18); dw(4.75,7.15,.3,FN-.0125,.25,0x9fc3d8,.18); dw(FE-.0125+.0,7.15,.3,2.45,.25,0x9fc3d8,.18);
  label('гипсокартон',[1.4,1.25,FN],null,true); label('канал в утеплителе: отопление 6/14, вода 18–44 см',[1.4,.5,FN],null,true);
  // water labels
  label('Ввод ПНД Ø32',[3.82,-1.15,2],items.find(x=>x.userData.wid==='supply'&&x.userData.kind==='wpipe'));
  label('Узел ввода: кран · фильтр · счётчик · обр. клапан · редуктор',[3.6,.5,.95],items.find(x=>x.userData.t==='Счётчик воды'),true);
  label('Коллектор В1, 7 выходов',[3.05,.44,.62],items.find(x=>x.userData.wid==='collC'&&x.userData.kind==='wcoll'),true);
  label('Коллектор Т3, 3 выхода',[3.05,.73,.62],items.find(x=>x.userData.wid==='collH'&&x.userData.kind==='wcoll'),true);
  label('евроконусы ¾″×16 · краны-бабочки',[3.32,.42,.52],items.find(x=>x.userData.t==='Евроконус ¾″ × 16'),true); label('поддон',[2.72,.13,.58],items.find(x=>x.userData.t==='Поддон под коллекторами'),true);
  label('Утеплённая гильза + греющий кабель',[3.95,-.5,.48],slv,true);
  items.filter(x=>x.userData.kind==='wpart'&&OUTN(x)).forEach(x=>{ const q=x.position; label(x.userData.t,[q.x,q.y/VX+.09,q.z],x,true); });
  function OUTN(x){ return Object.values(OUT).some(o=>o[0]===x.userData.t); }
  lines.forEach(m=>{ const pts=m.userData.pts||null; });

  }
  // ---- camera
  const WH=PFX==='h3d';   // on the heating tab the whole house is in view, not only the wet zone
  const T0=project?P(3.675,.3,(project.north+12.1)/2):WH?P(4.3,.3,4.83):P(5.35,.25,.75);
  const resize=()=>{ const w=host.clientWidth,h=host.clientHeight; if(!w||!h) return; ren.setSize(w,h,false); cam.aspect=w/h; cam.updateProjectionMatrix(); };
  new ResizeObserver(resize).observe(host); resize();
  const nv=NAV3D({host,cam,target:T0,home:{rx:WH?-.8:-.62,ry:WH?.45:.5,dist:project?Math.max(15,(12.1-project.north)*1.92):WH?11.5:7.6},dMin:.4,dMax:25,rxMin:-1.45,rxMax:1.2,onClick:e=>hit(e),
    pickables:()=>[...items,...proxies].filter(o=>o.visible&&(!o.userData.ref||o.userData.ref.visible)),
    views:{top:{rx:-1.45,ry:0,dist:WH?14:8.5,t:T0},front:{rx:-.05,ry:0,dist:WH?12:6.5,t:T0},side:{rx:-.05,ry:Math.PI/2,dist:WH?12:6.5,t:T0}}});
  // ---- focus: the clicked element + the way its water takes to the outlet
  all.forEach(o=>(Array.isArray(o.material)?o.material:[o.material]).forEach(mt=>{ mt.userData.op=mt.opacity; mt.userData.tr=mt.transparent; }));
  const byId=id=>PIPES.find(p=>p.userData.id===id);
  const FIXPIPE={sinkK:'kRise',bath:'bath',wc:'wcOut',sinkB:'sinkRise',wm:'wmRise'};
  function wchain(o){ const u=o.userData, ids=new Set([u.wid]);
    const pipe=items.find(x=>x.userData.kind==='wpipe'&&x.userData.wid===u.wid), src=pipe&&pipe.userData.src;
    if(u.kind==='wcoll'){ items.forEach(x=>{ if(x.userData.src===u.wid) ids.add(x.userData.wid); }); }
    if(src) ids.add(src);
    if(ids.has('collC')) ids.add('supply');
    if(ids.has('collH')){ ids.add('boilerHot'); ids.add('c_Котёл'); }
    if(u.wid==='boilerHot'){ ids.add('collH'); ids.add('c_Котёл'); }
    if(u.wid==='supply') ids.add('collC');
    if(/^H_/.test(u.wid)) ids.add('H_B');
    if(u.wid==='H_B'){ ids.add('H_W'); ids.add('H_E'); ids.add('boilerHot'); ids.add('c_Котёл'); }
    const S=new Set(); all.forEach(x=>{ if(x.userData&&ids.has(x.userData.wid)) S.add(x); });
    items.forEach(x=>{ if(x.userData.kind==='fix'){ const n=x.userData.id, map={sinkK:'Мойка',bath:'Ванна',wc:'Унитаз',sinkB:'Раковина',wm:'Стиральная машина'};
      if(ids.has('c_'+map[n])||ids.has('h_'+map[n])) S.add(x); } });
    return S; }
  function chain(o){ if(project){
    const own=o.userData,key=own.projectId,branch=own.branch;
    return new Set(all.filter(m=>{const u=m.userData;return u.projectId===key||(branch&&(u.branch===branch||u.branch==='boiler'||branch==='boiler'&&u.branch))}));
   }if(o.userData.wid) return wchain(o); const S=new Set([o]); if(o.userData.kind==='fix') items.forEach(x=>{ if(x.userData.kind==='fix'&&x.userData.id===o.userData.id) S.add(x); }); let id=o.userData.kind==='fix'?FIXPIPE[o.userData.id]:o.userData.kind==='part'?o.userData.to:o.userData.id;
    while(id){ const pp=byId(id); if(!pp) break; S.add(pp); all.forEach(x=>{ if(x.userData.ins===id) S.add(x); }); id=pp.userData.to; }
    items.forEach(x=>{ if(x.userData.kind==='part'&&[...S].some(p=>p.userData&&p.userData.id===x.userData.to)) S.add(x); });
    if(o.userData.kind==='pipe'){ // upstream: fixtures and branches that drain into this pipe
      const up=id0=>{ PIPES.forEach(pp=>{ if(pp.userData.to===id0){ S.add(pp); all.forEach(x=>{ if(x.userData.ins===pp.userData.id) S.add(x); }); up(pp.userData.id); } }); };
      up(o.userData.id); items.forEach(x=>{ if(x.userData.kind==='fix'&&S.has(byId(FIXPIPE[x.userData.id]))) S.add(x); }); }
    else if(o.userData.kind==='fix') S.add(o);
    return S; }
  let focused=null;
  function syncLabels(){ LABELS.forEach(l=>{ const r=l.userData.ref; l.visible=labelsOn&&(!focused||(r&&focused.has(r)))&&(!r||r.visible!==false); }); }
  function setFocus(S){ focused=S; setTimeout(syncLabels); all.forEach(o=>{ const on=!S||S.has(o);
    (Array.isArray(o.material)?o.material:[o.material]).forEach(mt=>{ if(on){ mt.opacity=mt.userData.op; mt.transparent=mt.userData.tr; mt.depthWrite=!mt.userData.tr; } else { mt.transparent=true; mt.opacity=Math.min(mt.userData.op,.08); mt.depthWrite=false; } mt.needsUpdate=true; }); }); }
  const ray=new T.Raycaster(), info=document.getElementById(PFX+'info');
  function hit(e){ const r=host.getBoundingClientRect(); ray.setFromCamera(new T.Vector2((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1),cam);
    const ok=o=>o.visible&&(!focused||focused.has(o));
    const vis=[...items.filter(ok),...proxies.filter(p=>ok(p.userData.ref))];
    const hs=ray.intersectObjects(vis,false), h=hs[0];
    if(!h){ if(focused){ setFocus(null);if(project)parent.postMessage({heating:'pick'},'*'); info.innerHTML='<span class="hint">Выделение снято. Нажмите на трубу, стояк, ревизию или прибор.</span>'; } return; }
    const o=h.object.userData.ref||h.object, u=o.userData; setFocus(chain(o));if(project)parent.postMessage({heating:'pick',title:u.t,description:u.l},'*');
    const d=u.kind==='wpipe'||u.kind==='wpart'||u.kind==='wcoll'?'':(u.d&&!String(u.n||'').includes('Ø')?` · Ø${u.d}`:'');
    info.innerHTML=`<span><b>${esc(u.t||u.n)}${d}</b> — ${esc(u.l)} <span class="hint">${u.wid?(/^H_/.test(u.wid)?'Ярко — эта ветка отопления с радиаторами и котёл.':'Ярко — эта линия, её фитинги, коллектор и путь воды от ввода.'):'Ярко — этот элемент и путь стока до выпуска'+(u.kind==='pipe'?' и всё, что в него стекает':'')+'.'}</span></span>`; }
  // ---- buttons and layers
  const btn=id=>document.getElementById(id);
  // layers: an object is visible only if every layer it belongs to is on
  if(!project)layers.sew=all.filter(o=>o.userData&&(o.userData.kind==='pipe'||o.userData.kind==='part'||o.userData.ins));
  Object.entries(layers).forEach(([k,arr])=>arr.forEach(o=>(o.lay=o.lay||new Set()).add(k)));
  all.forEach(o=>{ if(o.userData&&o.userData.wins){ o.lay.delete('sew'); } });
  const flags={house:true,ins:true,ground:true,sew:true,cold:true,hot:true,heat:true};
  const updVis=()=>{ all.forEach(o=>{ if(o.lay) o.visible=[...o.lay].every(k=>flags[k]); }); syncLabels(); };
  [[PFX+'-house','house'],[PFX+'-ins','ins'],[PFX+'-ground','ground'],[PFX+'-sew','sew'],[PFX+'-cold','cold'],[PFX+'-hot','hot'],[PFX+'-heat','heat']].forEach(([id,k])=>{ const cb=btn(id); cb.addEventListener('change',()=>{ flags[k]=cb.checked; updVis(); }); });
  btn(PFX+'-lab').addEventListener('change',e=>{ labelsOn=e.target.checked; syncLabels(); });
  // respect switches changed before the model finished loading
  [[PFX+'-house','house'],[PFX+'-ins','ins'],[PFX+'-ground','ground'],[PFX+'-sew','sew'],[PFX+'-cold','cold'],[PFX+'-hot','hot'],[PFX+'-heat','heat']].forEach(([id,k])=>{ flags[k]=btn(id).checked; }); labelsOn=btn(PFX+'-lab').checked; updVis();
  (function loop(){ requestAnimationFrame(loop); if(!host.offsetParent) return; nv.update(); ren.render(scene,cam); })();
}
}

if(new URLSearchParams(location.search).get('layout')==='current'){
 document.getElementById('ref-nav').hidden=true;
 document.getElementById('h3dfig').style.height='100dvh';
 window.addEventListener('message',function receive(e){
  if(e.source!==parent||e.data?.heating!=='model')return;
  window.removeEventListener('message',receive);mk3DWater('h3d',e.data.data);
 });
 parent.postMessage({heating:'ready'},'*');
}else mk3DWater(legacyScene);
