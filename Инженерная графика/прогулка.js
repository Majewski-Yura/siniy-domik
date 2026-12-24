function startTour(host,exit){
 const T=window.THREE,scene=new T.Scene(),camera=new T.PerspectiveCamera(76,1,.025,35);
 const renderer=new T.WebGLRenderer({antialias:true});
 renderer.outputEncoding=T.sRGBEncoding;
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.65));
 const view=renderer.domElement;
 host.innerHTML=`<style>
 body{margin:0;overflow:hidden}
 #tour{position:fixed;inset:0;background:#16201f;color:white;font:14px system-ui;isolation:isolate;user-select:none}
 #tour canvas{touch-action:none}#tour>canvas{position:absolute;inset:0;cursor:grab;z-index:-1}
 #tour>canvas:active{cursor:grabbing}
 #tour :is(a,select,button,.guide,aside){font:inherit;color:inherit;background:#15201ff2;border:1px solid #ffffff38;border-radius:10px;padding:10px 14px;text-decoration:none}
 #tour :is(a,select,button){cursor:pointer;min-height:44px}
 #tour :focus-visible{outline:3px solid #91de36}
 #tour header{display:flex;gap:8px;position:absolute;left:16px;right:16px;top:max(16px,env(safe-area-inset-top));align-items:center}
 #tour select{font-weight:600;min-width:0;margin-right:auto}
 #tour [aria-pressed=true]{background:#c2fa84;color:#192815}
 #tour aside{position:absolute;right:16px;bottom:20px;padding:8px}
 #tour aside canvas{display:block;width:132px}
 #tour .guide{position:absolute;bottom:20px;left:50%;transform:translateX(-50%);white-space:nowrap;font-size:13px}
 #tour .pad{position:absolute;bottom:24px;left:24px;display:grid;grid-template-columns:repeat(3,46px);gap:4px}
 #tour .pad button{font-size:21px;padding:0;touch-action:none}
 #tour .pad button:first-child{grid-column:2}#tour .pad button:nth-child(2){grid-column:1}
 #tour .pad button:active{background:#bcfa78;color:#142113}
 @media(max-width:860px),(pointer:coarse){#tour .guide{display:none}#tour aside canvas{width:96px}#tour .pad{left:12px;bottom:14px}#tour aside{right:12px;bottom:14px}#tour header{left:8px;right:8px;gap:5px}#tour :is(a,select,button){font-size:13px;padding:8px}}
 </style><header><a>← Назад</a><select aria-label="Перейти в комнату">${mapRooms((r,i)=>'<option value="'+i+'">'+r.n+'</option>').join('')}</select><button aria-pressed="true" title="Свет во всём доме">Свет</button></header>
 <aside><canvas width="300" aria-label="Положение и направление взгляда"></canvas></aside>
 <div class="guide">Ходьба · WASD или стрелки　 Поворот · мышь или Q/E</div>
 <div class="pad">${['Вперёд','Влево','Назад','Вправо'].map((n,i)=>'<button aria-label="'+n+'">'+'↑←↓→'[i]+'</button>').join('')}</div>`;
 host.prepend(view);
 for(const name of ['click','change'])host.addEventListener(name,e=>e.stopPropagation());
 host.querySelector('a').href=exit;
 const select=host.querySelector('select'),lamp=host.querySelector('header button');
 const map=host.querySelector('aside canvas'),ctx=map.getContext('2d');
 map.height=Math.round(houseDepth*40);
 // Координаты плана в метрах, вертикаль в Three.js направлена по Y.
 const groups=new Map(),glowing=[],fixtures=[];
 const palette={'#798995':'#efe9df','#c3d7dc':'#f8f6ee','#7799a7':'#c1e0e7','#b59a77':'#d7b184','#8c8170':'#bd9873','#c8d4d4':'#faf8f3','#364450':'#252d31','#acb7b8':'#f4efe7'};
 function polygon(points,color,kind='solid'){
  if(points.length<3)return;
  if(!groups.has(kind))groups.set(kind,{v:[],c:[]});
  const {v,c}=groups.get(kind),rgb=new T.Color(palette[color]||color||'#eee9df').convertSRGBToLinear();
  for(let i=2;i<points.length;i++)for(const [x,y,z] of [points[0],points[i-1],points[i]]){
   v.push(x,z,y);c.push(rgb.r,rgb.g,rgb.b);
  }
 }
 function block(x,y,z,w,d,h,col,kind){
  const ring=[[x,y,z],[x+w,y,z],[x+w,y+d,z],[x,y+d,z]],top=ring.map(([a,b])=>[a,b,z+h]);
  polygon(ring,col,kind);polygon(top,col,kind);
  ring.forEach((p,i)=>polygon([p,ring[(i+1)%4],top[(i+1)%4],top[i]],col,kind));
 }
 const barriers=FURN.filter(f=>f[4]!=='ТВ над столом').map(f=>f.slice(0,4));
 for(const [a,b] of CHAIRS)barriers.push([a-.16,b-.16,.32,.32]);
 if(!futureStage)barriers.push([5.27,4.09,.38,.39]);
 barriers.push([4.7,9.83,.61,2.02],[6.74,6.8,.36,.47]);
 const faces=buildHouseSurfaces();
 for(const [index,f] of faces.entries()){
  if(['Накладная чаша','Унитаз','Клавиша смыва'].includes(f.owner))continue;
  // План сверху пропускает нижние грани призм. Внутри дома они видны.
  if(f.n[2]===1&&f.owner!=='Свод арки'){
   const base=f.v.map((_,j)=>faces[index+j+1]?.v[0]);
   if(base.every(p=>p&&p[2]>.001&&p[2]<f.v[0][2]))polygon(base.reverse(),f.paint);
  }
  polygon(f.v,f.paint,f.paint==='#7799a7'?'sky':f.owner.startsWith('Бра')&&f.v.length===24?'lit':'solid');
 }
 for(const part of interiorDetails()){
  if(!inStage(ROOMS[part.room]||{}))continue;
  if(part.art){
   // Сохраняем подрамники, на полотнах показываем условный пейзаж.
   const poly=part.polygons[0],heights=poly.map(p=>p[2]),bottom=Math.min(...heights),h=Math.max(...heights)-bottom;
   const geo=new T.BufferGeometry(),positions=[],colors=[];
   const center=poly.reduce((a,p)=>a.map((n,i)=>n+p[i]/poly.length),[0,0,0]);
   function vertex([x,y,z]){
    positions.push(x,z,y);
    const t=(z-bottom)/h;
    const c=new T.Color(t>.57?0xb9d3de:t>.38?0xefd7ad:t>.24?0x8fa29a:0x376272).convertSRGBToLinear();
    colors.push(c.r,c.g,c.b);
   }
   for(let i=0;i<poly.length;i++){vertex(center);vertex(poly[i]);vertex(poly[(i+1)%poly.length])}
   geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
   scene.add(new T.Mesh(geo,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})));continue;
  }
  for(const poly of part.polygons)polygon(poly,part.color,part.mat==='lit'?'lit':'solid');
 }
 const oak='#cbab87',trim='#fff9ee';
 for(const {h:[x,y],l:[u,v],o:[ox,oy]} of DOORS){
  const along=x!==u,sign=Math.sign(along?u-x:v-y),len=Math.abs(u-x)+Math.abs(v-y);
  barriers.push([Math.min(x,u),Math.min(y,v),Math.abs(x-u)||.035,Math.abs(y-v)||.035]);
  for(const side of [-1,1]){
   const edge=side<0?-.004:.039;
   function hardware(a,z,w,h,depth,c){
    const start=sign>0?a:-a-w,b=side<0?edge-depth:edge;
    block(x+(along?start:b),y+(along?b:start),z,along?w:depth,along?depth:w,h,c);
   }
   hardware(.06,.09,len-.12,1.85,.008,oak);
   hardware(len-.1,.94,.045,.14,.025,'#504638');
   hardware(len-.19,1.02,.12,.021,.065,'#574f44');
   for(const z of [.18,1.72])hardware(0,z,.02,.10,.015,'#514940');
  }
  const ax=Math.min(x,ox),ay=Math.min(y,oy),offset=x===7.35?-.25:0;
  for(const shift of [-.018,.25]){
   for(const n of [-.053,len])block(ax+(along?shift+offset:n),ay+(along?n:shift),0,along?.018:.053,along?.053:.018,2.06,oak);
   block(ax+(along?shift+offset:-.053),ay+(along?-.053:shift),2.04,along?.018:len+.106,along?len+.106:.018,.06,oak);
  }
 }
 // Плинтусы прерываются на всю ширину проёмов.
 for(const r of roomsInStage){
  const {x,y,w,h}=r;
  block(x,y,roomCeiling(r),w,h,.05,'#fffaf1');
  for(const [horizontal,pos,from,size,dir] of [[true,y,x,w,1],[true,y+h,x,w,-1],[false,x,y,h,1],[false,x+w,y,h,-1]]){
   let start=from;
   function strip(end){
    const a=pos+(dir<0?-.016:0);
    if(end>start)block(horizontal?start:a,horizontal?a:start,0,horizontal?end-start:.016,horizontal?.016:end-start,.075,trim);
   }
   for(const [a,b,c,d] of OPENINGS.map(o=>horizontal?o:[o[1],o[0],o[3],o[2]]).sort((p,q)=>p[0]-q[0])){
    if(a<from||a>=from+size||Math.min(Math.abs(pos-b),Math.abs(pos-b-d))>.001)continue;
    strip(a);start=a+c;
   }
   strip(from+size);
  }
 }

 for(let i=0;i<53;i++)for(let j=0;j<4;j++)block(.31+i*.067,7.395,.86+j*.2,.065,.005,.198,['#f3e8d6','#ece0d1','#f6eddf'][(i+j*7)%3]);
 block(2.41,7.22,.87,.026,.026,.32,'#969a9a');block(2.41,7.05,1.17,.026,.18,.026,'#969a9a');
 for(const [kind,{v,c}] of groups){
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(v,3));geo.setAttribute('color',new T.Float32BufferAttribute(c,3));geo.computeVertexNormals();
  const opts={vertexColors:true,side:T.DoubleSide};
  const mat=kind==='sky'?new T.MeshBasicMaterial(opts):new T.MeshPhongMaterial({...opts,specular:0x080706});
  if(kind==='lit')glowing.push(mat);
  scene.add(new T.Mesh(geo,mat));
 }
 // Доски и контактные тени в единой текстуре пола.
 const floor=document.createElement('canvas'),g=floor.getContext('2d');
 floor.width=1470;floor.height=2420;
 let seed=38;
 const random=()=>((seed=seed*16807%2147483647)/2147483647);
 g.fillStyle='#957453';g.fillRect(0,0,1470,2420);
 for(let y=0;y<2420;y+=35)for(let x=-random()*300;x<1470;x+=310){
  g.fillStyle='hsl(33,42%,'+(68+random()*10)+'%)';g.fillRect(x,y,309,34);
  g.fillStyle='#794b2420';
  for(let k=0;k<42;k++)g.fillRect(x+random()*230,y+random()*34,random()*78,.65);
 }
 g.fillStyle='#b2afa9';g.fillRect(940,1966,480,404);
 g.fillStyle='#ded8ce';for(let x=940;x<1420;x+=120)for(let y=1966;y<2370;y+=120)g.fillRect(x,y,119,119);
 for(const r of roomsInStage){
  g.save();g.beginPath();g.rect(r.x*200,r.y*200,r.w*200,r.h*200);g.clip();
  g.shadowBlur=40;g.shadowColor='#503318aa';g.strokeStyle='#674537';g.lineWidth=1;g.stroke();g.restore();
 }
 for(const [x,y,w,d] of barriers){
  g.shadowBlur=33;g.shadowColor='#422616ac';g.fillStyle='#5d351632';g.fillRect(x*200,y*200,w*200,d*200);
 }
 const tex=new T.CanvasTexture(floor);tex.encoding=T.sRGBEncoding;tex.anisotropy=4;
 const plane=new T.Mesh(new T.PlaneGeometry(7.35,12.1),new T.MeshPhongMaterial({map:tex,specular:0x080706}));
 plane.rotation.x=-Math.PI/2;plane.position.set(3.675,0,6.05);scene.add(plane);
 scene.background=new T.Color(0xc5dfe9);
 const daylight=new T.HemisphereLight(0xfffaf3,0xffeee1,.92);scene.add(daylight);
 const sun=new T.DirectionalLight(0xfff7ef,.28);sun.position.set(-3,5,2);scene.add(sun);
 const bulb=new T.MeshLambertMaterial({color:0xfff4dc});glowing.push(bulb);
 for(const l of LIGHT.filter(inStage)){
  const room=ROOMS.find(r=>r.n===l.r);
  if(!room||l.t==='fan')continue;
  let z=roomCeiling(room)-.12,x=l.x,y=l.y;
  if(l.t==='ceiling'&&room!==ROOMS[2]){
   const shade=new T.Mesh(new T.CylinderGeometry(.16,.16,.07,32),bulb);
   shade.position.set(x,z+.084,y);scene.add(shade);
  }else if(l.t==='strip'){x=(x+l.x2)/2;y-=.14;z=1.39}
  else if(l.t==='wall'){z=l.h||1.6;y+=l.s==='bottom'?-.25:.24}
  else if(l.t==='pendant')z=1.60;
  const light=new T.PointLight(0xffecd0,0,l.t==='ceiling'?3.3:1.65,1.6);
  light.position.set(x,z,y);light.powerOn=l.t==='ceiling'?1.15:.85;fixtures.push(light);scene.add(light);
 }
 function lightSwitch(on){
  lamp.setAttribute('aria-pressed',String(on));
  for(const light of fixtures)light.intensity=on?light.powerOn:0;
  for(const mat of glowing)mat.emissive.setHex(on?0xffdc91:0);
  daylight.intensity=on?.58:.35;
 }
 lamp.onclick=()=>lightSwitch(lamp.getAttribute('aria-pressed')!=='true');lightSwitch(true);
 const paths=[...roomsInStage.map(({x,y,w,h})=>[x,y,w,h]),...OPENINGS,[7.35,7.9,1.45,1.49]];
 const contains=([a,b,w,d],x,y)=>x>=a&&x<=a+w&&y>=b&&y<=b+d;
 const radius=.15,perimeter=Array.from({length:16},(_,i)=>[radius*Math.cos(i*Math.PI/8),radius*Math.sin(i*Math.PI/8)]);
 function free(a,b){
  return perimeter.every(([dx,dy])=>paths.some(p=>contains(p,a+dx,b+dy)))&&
   !barriers.some(([u,v,w,d])=>Math.hypot(Math.max(0,u-a,a-u-w),Math.max(0,v-b,b-v-d))<radius);
 }
 // Небольшая площадка у входа.
 const porch=new T.Mesh(new T.BoxGeometry(1.5,.1,1.55),new T.MeshLambertMaterial({color:0xa6907a}));
 porch.position.set(8.1,-.05,8.65);scene.add(porch);
 const starts=[[2.56,2.86,0],[5.9,2.85,-.3],[2.05,4.11,.14],[3.18,8.85,-.71],[6.2,6.97,-.11],[7.18,8.59,-Math.PI/2],[5.93,10.07,-.28]];
 let x,y,yaw,pitch;
 function jump(i){
  [x,y,yaw]=starts[i];
  if([2,3,6].includes(i))yaw=Math.PI-yaw;
  pitch=i===6?-.4:-.16;select.value=i;
 }
 jump(5);select.onchange=()=>{jump(+select.value);select.blur()};
 const keys=new Set(),touch=new Map(),codes=['KeyW','KeyA','KeyS','KeyD'],arrows=['ArrowUp','ArrowLeft','ArrowDown','ArrowRight'];
 window.addEventListener('keydown',e=>{
  if(e.code==='Escape')location.assign(exit);
  if(e.target===select&&arrows.includes(e.code))return;
  if(['KeyQ','KeyE'].includes(e.code)||codes.includes(e.code)||arrows.includes(e.code)){keys.add(e.code);e.preventDefault()}
 });
 window.addEventListener('keyup',e=>keys.delete(e.code));
 window.addEventListener('blur',()=>{keys.clear();touch.clear()});
 host.querySelectorAll('.pad button').forEach((b,i)=>{
  b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);touch.set(e.pointerId,i)};
  b.onlostpointercapture=e=>touch.delete(e.pointerId);
  b.onclick=e=>{if(!e.detail)move(i===0?.2:i===2?-.2:0,i===1?-.2:i===3?.2:0)};
 });
 let drag;
 view.onpointerdown=e=>{view.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY];select.blur()};
 view.onlostpointercapture=()=>drag=null;
 view.onpointermove=e=>{
  if(!drag||!view.hasPointerCapture(e.pointerId))return;
  yaw+=(e.clientX-drag[0])*.005;pitch=Math.max(-1.48,Math.min(1.48,pitch-(e.clientY-drag[1])*.005));drag=[e.clientX,e.clientY];
 };
 function move(forward,side){
  const a=x+forward*Math.sin(yaw)+side*Math.cos(yaw),b=y-forward*Math.cos(yaw)+side*Math.sin(yaw);
  if(free(a,y))x=a;if(free(x,b))y=b;
 }
 function drawMap(){
  ctx.setTransform(40,0,0,40,0,-northEdge*40);
  ctx.clearRect(0,northEdge,7.5,houseDepth);
  ctx.fillStyle='#e4ebe4';for(const rect of paths)ctx.fillRect(...rect);
  ctx.fillStyle='#9cafa7';for(const rect of barriers)ctx.fillRect(...rect);
  ctx.save();ctx.translate(Math.min(x,7.19),y);ctx.rotate(yaw);
  ctx.fillStyle='#37694360';ctx.beginPath();ctx.moveTo(0,0);ctx.arc(0,0,1.2,-2.22,-.92);ctx.fill();
  ctx.beginPath();ctx.arc(0,0,.18,0,Math.PI*2);ctx.fillStyle='#baff69';ctx.fill();ctx.strokeStyle='#142c21';ctx.lineWidth=.07;ctx.stroke();ctx.restore();
 }
 function resize(){
  camera.aspect=innerWidth/innerHeight;camera.fov=camera.aspect<1?90:73;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);
 }
 window.addEventListener('resize',resize);resize();
 let last=0,previous='';
 function frame(now){
  const dt=Math.min(.05,(now-last)/1000);last=now;
  yaw+=dt*1.8*(Number(keys.has("KeyE"))-Number(keys.has("KeyQ")));
  const down=i=>Number(keys.has(codes[i])||Array.from(touch.values()).includes(i)||keys.has(arrows[i]));
  const f=down(0)-down(2),s=down(3)-down(1),speed=dt*1.45/Math.max(1,Math.hypot(f,s));
  if(f||s)move(f*speed,s*speed);
  const state=[x,y,yaw,pitch,innerWidth,innerHeight,daylight.intensity].join(',');
  if(state!==previous){
   const room=roomsInStage.find(r=>contains([r.x,r.y,r.w,r.h],x,y));
   if(room&&document.activeElement!==select)select.value=ROOMS.indexOf(room);
   camera.position.set(x,1.58,y);camera.rotation.set(pitch,-yaw,0,'YXZ');
   renderer.render(scene,camera);drawMap();previous=state;
  }
  requestAnimationFrame(frame);
 }
 requestAnimationFrame(frame);
}
