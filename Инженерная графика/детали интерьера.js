// Объёмные детали для интерьерных рендеров Blender.
function interiorDetails(){
 const parts=[];let room=2,owner='',mount=null;
 const colors={plate:'#dedbd3',inset:'#aaa89e',socket:'#403e38',metal:'#92999a',duct:'#bac2c1',flue:'#eeeae0',gold:'#c89843',copper:'#ac7857',shade:'#666b61',lit:'#ffe3aa',blue:'#648a9e',red:'#af7366'};
 function solid(points,top,mat){
  const polygons=[points.slice().reverse(),top,...points.map((p,i)=>[p,points[(i+1)%points.length],top[(i+1)%points.length],top[i]])];
  parts.push({room,owner,mount,mat,color:colors[mat],polygons});
 }
 function box(x,y,z,w,d,h,mat){
  const ring=[[x,y,z],[x+w,y,z],[x+w,y+d,z],[x,y+d,z]];solid(ring,ring.map(([x,y])=>[x,y,z+h]),mat);
 }
 function tube(a,b,radius,mat,endRadius=radius,segments=16){
  const n=b.map((v,i)=>v-a[i]),len=Math.hypot(...n);if(!len)return;
  const [x,y,z]=n.map(v=>v/len),h=Math.hypot(x,y);
  const u=h>1e-6?[-y/h,x/h,0]:[1,0,0],v=[y*u[2]-z*u[1],z*u[0]-x*u[2],x*u[1]-y*u[0]];
  const ring=(p,r)=>Array.from({length:segments},(_,i)=>p.map((c,j)=>c+r*(u[j]*Math.cos(i*2*Math.PI/segments)+v[j]*Math.sin(i*2*Math.PI/segments))));
  solid(ring(a,radius),ring(b,endRadius),mat);
 }
 function path(points,r,mat){for(let i=1;i<points.length;i++)tube(points[i-1],points[i],r,mat)}
 for(const s of [...stageSockets,...SW]){
  room=ROOMS.findIndex(r=>r.n===s.r);
  const outside=s.r==='Улица';
  if(!outside&&(room<0||!inStage(s)))continue;
  const r=ROOMS[room],side=s.facadeRoom?['top','right','bottom','left'].indexOf(s.s):outside?1:['top','right','bottom','left'].indexOf(s.s);
  const horizontal=side%2===0,sign=outside?(side===3?-1:1):side===0||side===3?1:-1;
  const normal=outside?s.x:[r.y,r.x+r.w,r.y+r.h,r.x][side];
  const surface=s.r===bath&&s.s==='bottom'?s.y:normal;
  const along=horizontal?s.x:s.y,z=s.h??.9;
  mount=side;owner=s.name||(s.to?'Выключатель '+(SW.indexOf(s)+1):'');
  function pt(u,v,t){const axis=surface+sign*t;return horizontal?[along+u,axis,z+v]:[axis,along+u,z+v]}
  function plate(u,v,t,w,h,depth,mat){const a=pt(u,v,t),b=pt(u+w,v+h,t+depth);box(...a.map((q,i)=>Math.min(q,b[i])),...a.map((q,i)=>Math.abs(q-b[i])),mat)}
  const count=({double:2,triple:3,quad:4})[s.t]||1,width=.077+(count-1)*.071;
  plate(-width/2,-.039,0,width,.078,.012,'inset');plate(-width/2+.002,-.037,.012,width-.004,.074,.004,'plate');
  if(s.to){
   for(let i=0;i<s.k;i++)plate(-.028+i*.056/s.k,-.027,.016,.056/s.k-.002,.054,.004,'inset');
  }else for(let i=0;i<count;i++){
   const u=(i-(count-1)/2)*.071;
   if(s.t==='ip44'){plate(u-.027,-.027,.016,.054,.056,.01,'inset');plate(u-.014,-.025,.026,.028,.004,.003,'plate');continue}
   tube(pt(u,0,.016),pt(u,0,.019),.024,'inset');
   for(const shift of [-.0095,.0095])tube(pt(u+shift,0,.019),pt(u+shift,0,.020),.0038,'socket');
  }
 }
 room=6;mount=null;
 Object.assign(colors,{porcelain:'#f4f4ef',seatWhite:'#f7f7f3',paper:'#faf8ef',handle:'#a48a6e',button:'#d2d3cf'});
 owner='Круглая накладная чаша';
 mesh(basinPanels().map(p=>p.v),'porcelain');
 owner='Донный клапан чаши';
 tube([basin.x,basin.y,basin.top+.012],[basin.x,basin.y,basin.top+.017],.024,'metal',.023,40);
 owner='Высокий смеситель умывальника';
 const mixerX=4.754,mixerY=basin.y,spoutZ=1.135;
 tube([mixerX,mixerY,basin.top],[mixerX,mixerY,basin.top+.009],.028,'metal');
 tube([mixerX,mixerY,basin.top+.009],[mixerX,mixerY,spoutZ+.013],.017,'metal');
 path([[mixerX,mixerY,spoutZ],[basin.x-.025,mixerY,spoutZ],[basin.x-.015,mixerY,spoutZ-.015]],.012,'metal');
 tube([mixerX,mixerY,spoutZ+.012],[mixerX,mixerY,spoutZ+.031],.014,'metal');
 box(mixerX-.011,mixerY-.011,spoutZ+.03,.022,.070,.007,'metal');
 {
  const {length,width,cx}=wcPlan,back=wcBack;
  // Огибающая по размерному чертежу. Спинка примыкает к облицовке северной перегородки.
  function toiletPart(name,levels,mat){
   owner=name;
   const rings=levels.map(([z,len,w,inset=0])=>toiletOutline(back+inset,cx,len,w).map(([u,v])=>[u,v,z]));
   const faces=[rings[0].slice().reverse(),rings[rings.length-1]];
   for(let j=1;j<rings.length;j++)for(let k=0;k<rings[j].length;k++){
    const n=(k+1)%rings[j].length;
    faces.push([rings[j-1][k],rings[j-1][n],rings[j][n],rings[j][k]]);
   }
   mesh(faces,mat);
  }
  toiletPart('Подвесная чаша Damixa Lyra',[[.08,length*.75,width*.70],[.088,length*.79,width*.73],[.14,length*.86,width*.81],[.24,length*.94,width*.91],[.33,length*.985,width*.98],[.392,length,width],[.400,length-.002,width-.002]],'porcelain');
  toiletPart('Быстросъёмное сиденье Lyra',[[.402,length-.050,width-.022,.040],[.413,length-.044,width-.012,.040]],'porcelain');
  toiletPart('Закрытая крышка Lyra',[[.415,length-.044,width-.010,.040],[.426,length-.042,width-.008,.040],[.430,length-.046,width-.012,.040]],'seatWhite');
  owner='Двойная клавиша смыва';
  box(cx-.098,back,.957,.196,.014,.128,'button');
  for(const [offset,w] of [[-.079,.091],[.016,.062]])box(cx+offset,back+.014,.978,w,.005,.084,'porcelain');
  owner='Бумага на держателе';
  // Держатель прикреплён к облицовке стены рядом с кнопкой.
  const rollX=cx+.179,rollY=back+.080,rollZ=.82;
  box(rollX+.040,back,rollZ-.029,.040,.014,.058,'metal');
  tube([rollX+.060,back+.014,rollZ],[rollX+.060,rollY,rollZ],.009,'metal');
  tube([rollX-.060,rollY,rollZ],[rollX+.060,rollY,rollZ],.010,'metal');
  tube([rollX-.049,rollY,rollZ],[rollX+.049,rollY,rollZ],.055,'paper',.055,40);
  for(const end of [-.050,.050])tube([rollX+end,rollY,rollZ],[rollX+end+.001,rollY,rollZ],.015,'handle');
  box(rollX-.048,rollY+.052,rollZ-.11,.096,.002,.11,'paper');
 }
 mount=1;owner='Смеситель ванны и ручная лейка';
 for(const p of bathShowerParts())tube(p.a,p.b,p.r,p.finish,p.endRadius,24);
 room=6;mount=3;
 Object.assign(colors,{mirror:'#bfcfd0',mirrorLED:'#fff2d9',rim:'#786f65',glassDoor:'#34444b',dryer:'#74675e',cloth:'#97a59a',clothShade:'#839287'});
 {
 const mc=mirrorCabinet, cy=mc.centerY, z0=mc.bottom, w=mc.width, h=mc.height;
 const x0=mc.wallX+.008, front=x0+mc.depth;
 colors.cabinetWhite='#f3f3ef';
 owner=mc.name;
 // Четыре полки в двух секциях, корпус глубиной 134 мм вместе с фасадом.
 box(x0,cy-w/2+.012,z0+.03,.006,w-.024,h-.06,'cabinetWhite');
 for(const y of [cy-w/2+.012,cy-.008,cy+w/2-.028])box(x0,y,z0+.03,mc.depth-.018,.016,h-.06,'cabinetWhite');
 for(const z of [z0+.03,z0+h-.046])box(x0,cy-w/2+.012,z,mc.depth-.018,w-.024,.016,'cabinetWhite');
 for(const y of [cy-w/2+.028,cy+.008])for(const z of [z0+.28,z0+.53])box(x0,y,z,mc.depth-.026,w/2-.036,.016,'cabinetWhite');
 function outline(inset,r){
  const right=w/2-inset,top=h-inset,bottom=inset,points=[];
  for(const [y,z,angle] of [[right-r,top-r,0],[-right+r,top-r,90],[-right+r,bottom+r,180],[right-r,bottom+r,270]]){
   for(let i=0;i<=8;i++){
    const a=(angle+i*90/8)*Math.PI/180;points.push([cy+y+r*Math.cos(a),z0+z+r*Math.sin(a)]);
   }
  }
  return points;
 }
 function clipY(poly,edge,sign){
  const result=[];
  for(let i=0;i<poly.length;i++){
   const a=poly[(i+poly.length-1)%poly.length],b=poly[i],inside=p=>(p[0]-edge)*sign>=0;
   if(inside(a)!==inside(b))result.push([edge,a[1]+(b[1]-a[1])*(edge-a[0])/(b[0]-a[0])]);
   if(inside(b))result.push(b);
  }
  return result;
 }
 const frame=outline(0,.036),glass=outline(.016,.022).map(([y,z])=>[y,z0+.030+(z-z0-.016)*(h-.060)/(h-.032)]);
 for(const [left,right] of [[-.40,-.171],[-.169,.169],[.171,.40]]){
  for(const [poly,x1,x2,mat] of [[frame,front-.016,front-.003,'cabinetWhite'],[glass,front-.003,front,'mirror']]){
   const cut=clipY(clipY(poly,cy+left,1),cy+right,-1);
   solid(cut.map(p=>[x1,...p]),cut.map(p=>[x2,...p]),mat);
  }
 }
 owner='Отдельная подсветка за шкафом';
 const outside=outline(.003,.033),inside=outline(.013,.023);
 const ring=outside.map((p,i)=>[p,outside[(i+1)%outside.length],inside[(i+1)%inside.length],inside[i]].map(q=>[x0+.001,...q]));
 parts.push({room,owner,mount,mat:'mirrorLED',color:colors.mirrorLED,polygons:ring});
 }
 owner='Фен на настенном держателе';
 box(4.707,10.108,1.31,.022,.09,.09,'rim');tube([4.721,10.153,1.35],[4.82,10.153,1.35],.017,'metal');
 tube([4.81,10.16,1.29],[4.84,10.14,1.44],.019,'dryer');
 tube([4.84,10.08,1.46],[4.84,10.19,1.46],.046,'dryer',.041,32);
 tube([4.84,10.19,1.46],[4.84,10.265,1.46],.04,'socket',.021,32);
 for(const d of [-.019,-.010,0,.010,.019])box(4.815+d,10.078,1.442,.004,.003,.036,'socket');
 path([[4.81,10.16,1.29],[4.82,10.19,1.18],[4.81,10.19,1.09],[4.79,10.15,1.06],[4.76,10.085,1.11],[4.74,10.08,1.15]],.003,'socket');
 owner='Полотенце для рук';
 tube([4.71,11.24,1.46],[4.77,11.24,1.46],.014,'metal');
 const towelY=11.24;
 for(let i=0;i<10;i++){
  const y=towelY-.11+i*.022,x=4.78+.013*Math.sin(i*1.6),bottom=.968+.018*Math.cos(i*1.2);
  solid([[x,y,bottom],[x+.005,y,bottom],[x+.005,y+.023,bottom],[x,y+.023,bottom]],[[4.776,towelY+(y-towelY)*.22,1.46],[4.784,towelY+(y-towelY)*.22,1.46],[4.784,towelY+(y+.023-towelY)*.22,1.46],[4.776,towelY+(y+.023-towelY)*.22,1.46]],i%3===0?'clothShade':'cloth');
 }
 owner='Люк стиральной машины';mount=null;
 const hatch=(a,b,r,mat)=>tube([a,10.07,.42],[b,10.07,.42],r,mat,r,64);
 hatch(5.267,5.284,.205,'plate');hatch(5.284,5.293,.181,'metal');hatch(5.293,5.299,.156,'glassDoor');
 box(5.277,9.835,.685,.012,.20,.068,'inset');tube([5.272,10.15,.725],[5.295,10.15,.725],.034,'plate');
 room=2;mount=2;
 const hood=kitchenUpper.units.find(u=>u.insert==='hood'),hoodX=hood.x+hood.w/2;
 const wallY=kitchenUpper.y,ductY=wallY-.16;
 owner='Воздуховод вытяжки';tube([hoodX,ductY,hood.base+.06],[hoodX,ductY,2.60],.074,'duct');
 for(const z of [2.24,2.48,2.57])tube([hoodX,ductY,z],[hoodX,ductY,z+.014],.079,'metal');
 owner='Дымоход котла';const bx=boilerBody.x+boilerBody.w/2,by=wallY-boilerBody.depth/2,top=boilerBody.bottom+boilerBody.height;
 const elbow=Array.from({length:9},(_,i)=>{const a=i*Math.PI/16;return [bx-.085*(1-Math.cos(a)),by,2.06+.085*Math.sin(a)]});
 path([[bx,by,top],...elbow,[ROOMS[2].x,by,2.145]],.052,'flue');
 tube([bx,by,top+.03],[bx,by,top+.05],.057,'duct');tube([.255,by,2.145],[.27,by,2.145],.076,'flue');
 owner='Газовая труба';const gasY=wallY-.052;
 path([[ROOMS[2].x,7.20,2.36],[.32,7.20,2.36],[.32,gasY,2.36],[2.105,gasY,2.36],[2.105,gasY,1.10],[2.105,7.24,.79],[2.41,7.24,.79]],.014,'gold');
 path([[.32,gasY,2.36],[.32,gasY,1.025],[.32,by,1.025],[bx,by,1.025],[bx,by,boilerBody.bottom]],.014,'gold');
 owner='Подводки котла';
 for(const [i,off] of [-.155,-.08,.08,.155].entries()){
  const x=bx+off;path([[x,by,boilerBody.bottom],[x,by,.95],[x,wallY-.015,.95]],.010,'copper');
  tube([x,by,1.05],[x,by,1.08],.017,i<2?'red':'blue');
 }
 for(const light of LIGHT.filter(l=>l.r===kitchen)){
  const {x,y}=light;mount=null;
  if(light.t==='ceiling'){
   owner='Общий свет кухни';tube([x,y,2.54],[x,y,2.60],.19,'shade');tube([x,y,2.53],[x,y,2.54],.176,'lit');
  }else if(light.t==='pendant'){
   owner='Подвес над столом';tube([x,y,2.56],[x,y,2.60],.055,'shade');tube([x,y,1.82],[x,y,2.56],.006,'socket');
   tube([x,y,1.68],[x,y,1.85],.185,'shade',.044);tube([x,y,1.677],[x,y,1.685],.174,'lit');
  }else if(light.t==='strip'){
   owner='Подсветка столешницы';mount=2;
   box(x,y,1.479,light.x2-x,.026,.021,'metal');box(x,y+.003,1.474,light.x2-x,.020,.006,'lit');
  }
 }
 const decor={clay:'#b16e52',leaf:'#68835d',green:'#435e45',sage:'#9fae83',petal:'#d39a8c',ochre:'#d2a557',cream:'#ece0c8',walnut:'#916e50',apple:'#a84937',aqua:'#648c90',umber:'#89513d',linen:'#92a6a2',cotton:'#b8a7a2',cobalt:'#496780'};
 Object.assign(colors,decor);
 function mesh(polygons,mat){
  parts.push({room,owner,mount,mat,color:colors[mat],polygons});
 }
 function egg(x,y,z,rx,ry,rz,mat,leanX=0,leanY=0){
  const bands=[],polys=[],n=12;
  for(let j=1;j<8;j++){
   const b=-Math.PI/2+j*Math.PI/8,level=(Math.sin(b)+1)/2;
   bands.push(Array.from({length:n},(_,i)=>{const a=i*2*Math.PI/n;return [x+rx*Math.cos(b)*Math.cos(a)+leanX*level,y+ry*Math.cos(b)*Math.sin(a)+leanY*level,z+rz*Math.sin(b)]}));
  }
  for(let i=0;i<n;i++){
   const k=(i+1)%n;polys.push([[x,y,z-rz],bands[0][k],bands[0][i]]);
   for(let j=1;j<bands.length;j++)polys.push([bands[j-1][i],bands[j-1][k],bands[j][k],bands[j][i]]);
   polys.push([bands.at(-1)[i],bands.at(-1)[k],[x+leanX,y+leanY,z+rz]]);
  }
  mesh(polys,mat);
 }
 function plant(x,y,z,size,blossoms=false){
  owner=blossoms?'Цветы в керамическом горшке':'Комнатное растение';mount=null;
  const rim=z+size*.72;
  tube([x,y,z],[x,y,rim],size*.36,'clay',size*.49);
  tube([x,y,rim-.014],[x,y,rim+.004],size*.51,'clay');
  tube([x,y,rim+.004],[x,y,rim+.008],size*.43,'umber');
  for(let i=0;i<11;i++){
   const a=i*2.40,dx=Math.cos(a),dy=Math.sin(a),len=size*(.50+.15*(i%4)),h=size*(.65+.18*(i%3));
   const leafPoint=(t,width,level)=>[x+dx*len*t-dy*width,y+dy*len*t+dx*width,rim+h*level];
   const root=leafPoint(.07,0,.01),tip=leafPoint(1,0,.59),spine=leafPoint(.56,0,.82),w=size*.16;
   mesh([[root,leafPoint(.57,-w,.68),spine],[spine,leafPoint(.57,-w,.68),tip],[root,spine,leafPoint(.57,w,.65)],[spine,tip,leafPoint(.57,w,.65)]],i%2?'leaf':'green');
  }
  if(blossoms)for(let i=0;i<4;i++){
   const a=i*2.41,xx=x+size*.34*Math.cos(a),yy=y+size*.34*Math.sin(a),zz=rim+size*(1.15+.24*(i%2));
   tube([x,y,rim],[xx,yy,zz],.003,'green');
   for(let j=0;j<5;j++){const b=j*2*Math.PI/5;egg(xx+size*.075*Math.cos(b),yy+size*.075*Math.sin(b),zz,size*.073,size*.073,size*.055,'petal')}
   egg(xx,yy,zz+.008,size*.042,size*.042,size*.036,'ochre');
  }
 }
 function toyRabbit(x,y,z,k){
  owner='Игрушечный заяц';mount=null;
  const e=(a,b,c,w,d,h,m,lean=0)=>egg(x+a*k,y+b*k,z+c*k,w*k,d*k,h*k,m,lean*k);
  e(0,0,.105,.089,.067,.098,'cream');e(0,-.008,.212,.073,.062,.065,'cream');
  for(const side of [-1,1]){
   e(side*.034,.003,.298,.021,.022,.064,'cream',side*.013);
   e(side*.038,-.018,.302,.010,.009,.046,'petal',side*.012);
   e(side*.035,-.061,.219,.009,.006,.010,'socket');
   e(side*.049,-.03,.039,.042,.052,.034,'cream');
  }
  e(0,-.071,.199,.014,.009,.009,'clay');
 }
 function toyTrain(x,y,z){
  owner='Деревянный паровоз';mount=null;
  for(let i=0;i<2;i++){
   const xx=x+i*.175;box(xx,y,z+.042,.15,.078,.042,'walnut');
   box(xx+.013,y+.01,z+.084,.12,.058,i?.060:.080,i?'ochre':'aqua');
   for(const px of [.035,.115])for(const py of [-.005,.079])tube([xx+px,y+py,z+.035],[xx+px,y+py+.01,z+.035],.031,'umber');
  }
  box(x+.018,y+.001,z+.161,.065,.076,.033,'clay');
 }
 function duvet(x,y,w,d,south){
  owner='Одеяло со складками';mount=null;
  const uCount=27,vCount=29,rows=[],polys=[];
  for(let j=0;j<=vCount;j++){
   const v=j/vCount,row=[];
   for(let i=0;i<=uCount;i++){
    const u=i/uCount,edge=Math.pow(Math.abs(2*u-1),8);
    const head=.48+.075*Math.sin(6*u+.4)+.050*Math.sin(14*u);
    const along=head+(d-head+.018)*v;
    const px=x-.033+(w+.066)*u+.012*Math.sin(v*8)*edge;
    const py=y+(south?d-along:along);
    const folds=.024*Math.sin(19*u+7*v+1.8*Math.sin(5*v))+.015*Math.sin(13*v-6*u);
    const ridge=.055*Math.exp(-Math.pow((u-.28-.18*v)/.080,2));
    const turn=.069*Math.exp(-Math.pow((v-.09-.028*Math.cos(9*u))/.052,2));
    row.push([px,py,.576+folds+ridge+turn-.12*edge-.056*Math.pow(v,13)]);
   }rows.push(row);
  }
  for(let j=0;j<vCount;j++)for(let i=0;i<uCount;i++){
   const corners=[rows[j][i],rows[j][i+1],rows[j+1][i+1],rows[j+1][i]];
   polys.push(south?corners.reverse():corners);
  }
  mesh(polys,room===3?'linen':'cotton');
 }
 room=2;mount=null;owner='Хлеб на разделочной доске';
 box(2.78,6.82,.86,.34,.235,.021,'walnut');
 egg(2.95,6.93,.934,.126,.078,.072,'ochre');
 for(let i=-1;i<=1;i++)tube([2.95+i*.056-.014,6.90,1.00-.016*Math.abs(i)],[2.95+i*.056+.012,6.95,1.00-.016*Math.abs(i)],.005,'cream');
 owner='Фрукты в миске';tube([4.15,6.98,.86],[4.15,6.98,.928],.073,'aqua',.122);
 for(const [xx,yy,z,m] of [[-.051,-.027,.956,'apple'],[.039,-.035,.959,'ochre'],[.008,.044,.97,'apple']]){
  egg(4.15+xx,6.98+yy,z,.045,.044,.041,m);tube([4.15+xx,6.98+yy,z+.03],[4.15+xx+.006,6.98+yy,z+.051],.002,'walnut');
 }
 plant(.25,4.55,windowFinish.sillTop,.11);
 const fridge=FURN.find(f=>f[4]==='Холод.'),front=fridge[1]-.015,left=fridge[0];
 owner='Магниты на холодильнике';mount=2;
 const magnet=(u,z,r,mat)=>tube([left+u,front-.001,z],[left+u,front-.011,z],r,mat);
 const cottage=[[.105,1.55],[.17,1.55],[.17,1.603],[.137,1.635],[.105,1.603]];
 const houseFace=cottage.map(([u,z])=>[left+u,front-.010,z]);
 solid(houseFace,houseFace.map(([x,y,z])=>[x,y+.010,z]),'cobalt');
 box(left+.124,front-.013,1.57,.021,.003,.020,'cream');
 box(left+.326,front-.005,1.276,.112,.004,.145,'cream');
 for(let i=0;i<3;i++)box(left+.343,front-.006,1.315+i*.024,.056-i*.006,.001,.003,'inset');
 magnet(.380,1.413,.021,'clay');magnet(.272,1.61,.032,'ochre');magnet(.201,1.385,.019,'aqua');

 room=3;mount=null;owner='Кисти в стакане';
 tube([3.89,11.40,.81],[3.89,11.40,.889],.031,'aqua',.038);
 for(let i=0;i<6;i++){
  const a=i*2.40,dx=Math.cos(a),dy=Math.sin(a),h=.985+i%3*.025;
  const mid=[3.89+.044*dx,11.40+.044*dy,h];
  tube([3.89+.016*dx,11.40+.016*dy,.862],mid,.0045,'walnut');
  tube(mid,[mid[0]+.008*dx,mid[1]+.008*dy,h+.022],.006,'metal');
  tube([mid[0]+.008*dx,mid[1]+.008*dy,h+.022],[mid[0]+.014*dx,mid[1]+.014*dy,h+.051],.007,i%2?'umber':'ochre',.002);
 }
 owner='Краски на полке мольберта';
 for(let i=0;i<4;i++){
  const yy=10.93+.059*i;tube([3.90,yy,.811],[3.90,yy,.855],.021,['clay','aqua','ochre','cobalt'][i]);tube([3.90,yy,.855],[3.90,yy,.867],.022,'cream');
 }
 plant(.45,7.99,.52,.16,true);
 for(const f of FURN.filter(f=>f[4].startsWith('Кровать'))){
  const [x,y,w,d,name]=f;room=ROOMS.findIndex(r=>x>=r.x&&x<r.x+r.w&&y>=r.y&&y<r.y+r.h);
  duvet(x,y,w,d,southHeadboard(name));
 }
 if(futureStage){
  room=0;toyTrain(1.36,2.34,0);toyRabbit(1.60,2.94,.82,.88);plant(2.27,.55,.76,.105);
  room=1;toyRabbit(4.53,2.92,.82,1.06);toyTrain(5.34,.69,.76);plant(4.99,.50,.76,.115,true);
 }else{room=4;toyRabbit(schoolDesk.x+.19,schoolDesk.y+.93,schoolDesk.height,.67)}
 // Координаты на фотографии следуют краям самого полотна. Фон снимка остаётся за его контуром.
 function artwork(name,outline,width,height,origin,right,rise,back,sourceSize,corners){
  owner=name;const point=([u,v],depth)=>origin.map((n,i)=>n+(u-.5)*width*right[i]+v*height*rise[i]+depth*back[i]);
  const face=outline.map(p=>point(p,0)),rear=outline.map(p=>point(p,.022));
  solid(face,rear,'walnut');
  const edge=outline.slice().reverse();
  const uv=edge.map(([u,v])=>{
   const pixel=[0,1].map(i=>(1-v)*((1-u)*corners[0][i]+u*corners[1][i])+v*((1-u)*corners[3][i]+u*corners[2][i]));
   return [pixel[0]/sourceSize[0],1-pixel[1]/sourceSize[1]];
  });
  parts.push({room,owner,mount,mat:'canvas',color:'#ffffff',art:name+'.png',uv,polygons:[edge.map(p=>point(p,-.001))]});
 }
 const circle=Array.from({length:64},(_,i)=>[.5+.5*Math.cos(i*Math.PI/32),.5+.5*Math.sin(i*Math.PI/32)]);
 const arch=cap=>[[0,0],[1,0],...Array.from({length:33},(_,i)=>[.5+.5*Math.cos(i*Math.PI/32),1-cap+cap*Math.sin(i*Math.PI/32)])];
 room=2;mount=0;
 artwork('Лошади у моря',arch(.385),.40,.64,[1.42,3.527,1.32],[1,0,0],[0,0,1],[0,-1,0],[416,510],[[70,456],[324,457],[319,52],[69,52]]);
 room=3;mount=2;
 artwork('Цветущая ветка',circle,.49,.49,[2.32,11.823,1.32],[-1,0,0],[0,0,1],[0,1,0],[314,270],[[65,248],[268,248],[268,45],[65,45]]);
 mount=null;
 artwork('Морской берег',[[0,0],[1,0],[1,1],[0,1]],.505,.633,[3.85,11.16,.813],[0,1,0],[.186,0,.983],[1,0,0],[844,1048],[[86,997],[785,996],[774,130],[60,130]]);
 return parts;
}
