function startTour(host,exit){
 const T=window.THREE,scene=new T.Scene(),camera=new T.PerspectiveCamera(76,1,.045,25);
 const renderer=new T.WebGLRenderer({antialias:true});
 renderer.outputEncoding=T.sRGBEncoding;
 const gl=renderer.getContext(),info=gl.getExtension('WEBGL_debug_renderer_info');
 const software=info&&/swiftshader|llvmpipe/i.test(gl.getParameter(info.UNMASKED_RENDERER_WEBGL));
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
 #tour output{position:absolute;top:76px;left:50%;transform:translateX(-50%);padding:9px 12px;border-radius:8px;background:#14201ef2;white-space:nowrap;max-width:96%;font-size:13px}
 #tour .markers button{position:absolute;transform:translate(-50%,-50%);background:#15201fde;border-radius:28px;padding:9px 14px;min-height:38px;box-shadow:0 2px 10px #0002;font-weight:550;white-space:nowrap}
 #tour .markers button:hover{color:#bcfa78}
 #tour aside canvas{cursor:pointer}
 #tour header,#tour aside,#tour .pad,#tour .guide,#tour output{z-index:2}
 @media(max-width:540px){#tour header{flex-wrap:wrap}#tour select{flex:1}#tour .markers button{font-size:12px}#tour output{white-space:normal;width:max-content}}
 </style><header><a>← Назад</a><select aria-label="Перейти в комнату">${mapRooms((r,i)=>'<option value="'+i+'">'+r.n+'</option>').join('')}</select><button aria-pressed="true" title="Свет во всём доме">Свет</button><button id="panorama">360°</button></header>
 <div class="markers"></div><output aria-live="polite" hidden></output>
 <aside><canvas width="300" aria-label="Положение и направление взгляда"></canvas></aside>
 <div class="guide">WASD · идти　 Мышь · осмотр　 360° · вид из Blender</div>
 <div class="pad">${['Вперёд','Влево','Назад','Вправо'].map((n,i)=>'<button aria-label="'+n+'">'+'↑←↓→'[i]+'</button>').join('')}</div>`;
 host.prepend(view);
 for(const name of ['click','change'])host.addEventListener(name,e=>e.stopPropagation());
 host.querySelector('a').href=exit;
 const select=host.querySelector('select'),lamp=host.querySelector('header button');
 const map=host.querySelector('aside canvas'),ctx=map.getContext('2d');
 map.height=Math.round(houseDepth*40);
 // Координаты плана в метрах, вертикаль в Three.js направлена по Y.
 const glowing=[],fixtures=[];
 const barriers=FURN.filter(f=>f[4]!=='ТВ над столом').map(f=>f.slice(0,4));
 for(const [a,b] of CHAIRS)barriers.push([a-.16,b-.16,.32,.32]);
 if(!futureStage)barriers.push([5.27,4.09,.38,.39]);
 barriers.push([4.7,9.83,.61,2.02],[6.74,6.8,.36,.47]);
 // Материалы задаются в метрах. Развёртка зависит от ориентации грани.
 let seed=38;
 const random=()=>((seed=seed*16807%2147483647)/2147483647);
 function surface(type){
  const c=document.createElement('canvas');c.width=c.height=512;
  const b=c.getContext('2d'),im=b.createImageData(512,512);
  for(let j=0;j<512;j++)for(let i=0;i<512;i++){
   const a=i*Math.PI/256,t=j*Math.PI/256;
   const ring=92*t+4*Math.sin(a+.65*Math.cos(3*t))+1.6*Math.sin(a*3+t*6)+.55*Math.cos(12*t+a*2);
   const value=type==='wood'?226+8*Math.sin(ring)+10*Math.sin(18*t+2*Math.sin(a))+6*Math.cos(ring*2)+(random()-.5)*18:
    type==='cloth'?208+17*Math.sin(i*Math.PI/2)*Math.sin(j*Math.PI/2)+(random()-.5)*48:247+random()*8;
   const k=(j*512+i)*4;im.data[k]=im.data[k+1]=im.data[k+2]=value;im.data[k+3]=255;
  }
  b.putImageData(im,0,0);
  const map=new T.CanvasTexture(c);map.wrapS=map.wrapT=T.RepeatWrapping;map.anisotropy=4;
  return map;
 }
 // Размытая листва за стеклом, без привязки к фактическому ландшафту.
 const green=document.createElement('canvas');green.width=green.height=768;
 const brush=green.getContext('2d'),gradient=brush.createLinearGradient(0,0,0,768);
 gradient.addColorStop(0,'#c5e0ef');gradient.addColorStop(.56,'#fdfbf2');gradient.addColorStop(1,'#d5dea6');
 brush.fillStyle=gradient;brush.fillRect(0,0,768,768);
 for(let i=0;i<160;i++){
  const x=random()*768,y=260+random()*460+Math.sin(x*.011)*120;
  for(let j=0;j<90;j++){
   brush.fillStyle=['#64785139','#88975639','#fcffd744','#a4b77c42'][j%4];
   brush.beginPath();brush.arc(x+(random()-.5)*146,y+(random()-.5)*120,4+random()*15,0,Math.PI*2);brush.fill();
  }
 }
 brush.filter='blur(9px)';brush.drawImage(green,0,0);
 const garden=new T.CanvasTexture(green);garden.wrapS=T.RepeatWrapping;
 const wood=surface('wood'),cloth=surface('cloth'),plaster=surface('wall');
 const shiny=[],mirrors=[];
 function material(kind,vertexColors=true){
  const params={vertexColors,side:T.DoubleSide};
  if(kind==='sky')return new T.MeshBasicMaterial({side:T.DoubleSide,map:garden});
  const config={
   wood:[wood,.0009,22,0x12100e,.045],cloth:[cloth,.0015,5,0x050505,0],
   wall:[plaster,.0008,5,0x020202,0],metal:[null,0,75,0x969696,.54],
   glass:[null,0,105,0x505050,.23],mirror:[null,0,130,0x616161,.94],
   satin:[null,0,35,0x161616,.06],solid:[null,0,22,0x090909,0]
  };
  const [map,bumpScale,shininess,specular,reflectivity]=config[kind]||config.solid;
  const mat=new T.MeshPhongMaterial({...params,map,bumpMap:map,bumpScale,shininess,specular,reflectivity,combine:T.MixOperation});
  if(reflectivity)shiny.push(mat);
  return mat;
 }
 function uvFor(geo,kind){
  const p=geo.attributes.position,n=geo.attributes.normal,uv=[];
  for(let i=0;i<p.count;i++){
   const up=Math.abs(n.getY(i))>127*.65,x=p.getX(i),z=p.getZ(i),h=p.getY(i);
   let u=up||Math.abs(n.getZ(i))>127*.6?x:z,v=up?z:h;
   if(kind==='sky'){u*=.49;v=(h-.75)/1.33}
   if(kind==='cloth'){u*=3;v*=3}
   if(kind==='wood'){if(!up)[u,v]=[v,u];u*=.62;v*=1.65}
   uv.push(u,v);
  }
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 }
 const reflection=new T.WebGLRenderTarget(640,640,{minFilter:T.LinearFilter});
 const virtual=new T.PerspectiveCamera(),projection=new T.Matrix4();
 const mirrorMaterial=new T.ShaderMaterial({side:T.DoubleSide,
  uniforms:{reflection:{value:reflection.texture},projection:{value:projection}},
  vertexShader:`uniform mat4 projection; varying vec4 vRef;
   void main(){vec4 p=modelMatrix*vec4(position,1.);vRef=projection*p;gl_Position=projectionMatrix*viewMatrix*p;}`,
  fragmentShader:`uniform sampler2D reflection; varying vec4 vRef;
   void main(){vec2 uv=.5+.5*vRef.xy/vRef.w;gl_FragColor=vec4(texture2D(reflection,uv).rgb*.9+vec3(.023,.035,.034),1.);
   #include <encodings_fragment>
   }`});
 const mirrorX=mirrorCabinet.wallX+.008+mirrorCabinet.depth;
 function reflect(){
  if(software||camera.position.z<7.40||camera.position.x<mirrorX)return;
  const direction=camera.getWorldDirection(new T.Vector3());direction.x*=-1;
  virtual.position.copy(camera.position);virtual.position.x=2*mirrorX-camera.position.x;
  virtual.lookAt(direction.add(virtual.position));virtual.projectionMatrix.copy(camera.projectionMatrix);virtual.updateMatrixWorld();
  projection.multiplyMatrices(virtual.projectionMatrix,virtual.matrixWorldInverse);
  for(const m of mirrors)m.visible=false;
  renderer.clippingPlanes=[new T.Plane(new T.Vector3(1,0,0),-mirrorX-.002)];
  renderer.setRenderTarget(reflection);renderer.render(scene,virtual);renderer.setRenderTarget(null);
  renderer.clippingPlanes=[];for(const m of mirrors)m.visible=true;
 }
 // Треугольники Blender в полумиллиметрах, нормали и цвет на вершину.
 for(const [kind,encoded] of Object.entries(window.tourGeometry)){
  const raw=atob(encoded),count=raw.length/12;
  const v=new Float32Array(count*3),normals=new Int8Array(count*3),colors=new Float32Array(count*3);
  for(let i=0;i<count;i++)for(let j=0;j<3;j++){
   const offset=i*12,k=i*3+j;
   v[k]=((raw.charCodeAt(offset+2*j)|(raw.charCodeAt(offset+2*j+1)<<8))<<16>>16)/2000;
   normals[k]=raw.charCodeAt(offset+6+j);
   colors[k]=Math.pow(raw.charCodeAt(offset+9+j)/255,2.2);
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.BufferAttribute(v,3));
  geo.setAttribute('normal',new T.BufferAttribute(normals,3,true));
  geo.setAttribute('color',new T.BufferAttribute(colors,3));
  uvFor(geo,kind);
  const mat=kind==='mirror'?mirrorMaterial:material(kind);
  if(kind==='lit')glowing.push(mat);
  const mesh=new T.Mesh(geo,mat);mesh.castShadow=kind!=='sky';mesh.receiveShadow=true;
  if(kind==='mirror')mirrors.push(mesh);scene.add(mesh);
 }
 delete window.tourGeometry;
 for(const {h:[x,y],l:[u,v]} of DOORS)barriers.push([Math.min(x,u),Math.min(y,v),Math.abs(x-u)||.04,Math.abs(y-v)||.04]);
 scene.background=new T.Color(0xc5dfe9);
 const daylight=new T.HemisphereLight(0xfffaf3,0xffeee1,.92);scene.add(daylight);
 const sun=new T.DirectionalLight(0xfff7ef,.28);sun.position.set(-3,5,2);scene.add(sun);

 for(const l of LIGHT.filter(inStage)){
  const room=ROOMS.find(r=>r.n===l.r);
  if(!room||l.t==='fan')continue;
  let z=roomCeiling(room)-.12,x=l.x,y=l.y;
  if(l.t==='strip'){x=(x+l.x2)/2;y-=.14;z=1.39}
  else if(l.t==='wall'){z=l.h||1.6;y+=l.s==='bottom'?-.25:.24}
  else if(l.t==='pendant')z=1.60;
  const light=new T.PointLight(0xffecd0,0,l.t==='ceiling'?3.3:1.65,1.6);
  light.position.set(x,z,y);light.powerOn=l.t==='ceiling'?1.4:.91;fixtures.push(light);scene.add(light);
 }
 function lightSwitch(on){
  lamp.setAttribute('aria-pressed',String(on));
  for(const light of fixtures)light.intensity=on?light.powerOn:0;
  for(const mat of glowing)mat.emissive.setHex(on?0xffdc91:0);
  daylight.intensity=on?.59:.32;
 }
 lamp.onclick=()=>{
  setPanorama(false);
  lightSwitch(lamp.getAttribute('aria-pressed')!=='true');
  previous='';lastRoom=null;for(const rt of probes.values())rt.dispose();probes.clear();
 };lightSwitch(true);
 // Свет с западного фасада проходит через оконные проёмы.
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
 sun.position.set(-5,4,10);sun.target.position.set(3,0,7);scene.add(sun.target);
 sun.castShadow=true;sun.intensity=1.55;
 sun.shadow.mapSize.setScalar(software?512:2048);
 Object.assign(sun.shadow.camera,{left:-7,right:7,top:7,bottom:-7,near:.2,far:24});
 sun.shadow.camera.updateProjectionMatrix();sun.shadow.normalBias=.008;sun.shadow.bias=-.00025;
 renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true;
 const probes=new Map();
 let lastRoom;
 function roomReflections(room){
  if(software||!room||lastRoom===room)return;
  lastRoom=room;
  if(probes.has(room)){for(const mat of shiny)mat.envMap=probes.get(room).texture;return}
  const probe=new T.WebGLCubeRenderTarget(128,{generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter});
  const probeCam=new T.CubeCamera(.045,30,probe);
  probes.set(room,probe);
  const center=new T.Vector3(room.x+room.w/2,1.42,room.y+room.h/2);
  probeCam.position.copy(center);
  for(const mat of shiny){mat.envMap=null;mat.needsUpdate=true}
  probeCam.update(renderer,scene);
  for(const mat of shiny){mat.envMap=probe.texture;mat.needsUpdate=true}
 }
 // Экранное затенение стыков, рассеянное свечение и мягкая компрессия ярких участков.
 // Кубическая карта расстояний исключает поверхности, закрытые от камеры Blender.
 const ranges=new T.WebGLCubeRenderTarget(software?256:512,{minFilter:T.NearestFilter,magFilter:T.NearestFilter,generateMipmaps:false});
 const rangeCamera=new T.CubeCamera(.045,25,ranges);
 const rangeMat=new T.ShaderMaterial({side:T.DoubleSide,
  vertexShader:'varying vec3 p;void main(){p=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}',
  fragmentShader:'varying vec3 p;void main(){float z=length(p-cameraPosition)*8.;gl_FragColor=vec4(floor(z)/255.,fract(z),0.,1.);}'});
 let rangeStop;
 function projectLight(){
  const tex=panoramaMat.uniforms.image360.value;
  const enabled=tex&&lamp.getAttribute('aria-pressed')==='true';
  const u=film.uniforms;
  u.strength.value=enabled?1:0;u.photo.value=enabled?tex:null;
  if(!enabled)return;
  if(rangeStop!==active){
   rangeCamera.position.set(active.x,1.53,active.y);
   scene.overrideMaterial=rangeMat;
   rangeCamera.update(renderer,scene);
   scene.overrideMaterial=null;
   rangeStop=active;
  }
  u.origin.value.copy(rangeCamera.position);u.pose.value.copy(camera.matrixWorld);
 }
 const post=renderer.capabilities.isWebGL2;
 const target=new T.WebGLRenderTarget(1,1);
 target.depthTexture=new T.DepthTexture(1,1,T.UnsignedIntType);
 const screen=new T.Scene(),ortho=new T.OrthographicCamera(-1,1,1,-1,0,1);
 const size=new T.Vector2(),projectionScale=new T.Vector2();
 const film=new T.ShaderMaterial({uniforms:{ranges:{value:ranges.texture},origin:{value:new T.Vector3()},pose:{value:new T.Matrix4()},strength:{value:0},photo:{value:null},src:{value:target.texture},depthMap:{value:target.depthTexture},resolution:{value:size},focal:{value:projectionScale}},
  vertexShader:`varying vec2 coord;void main(){coord=uv;gl_Position=vec4(position.xy,0.,1.);}`,
  fragmentShader:`varying vec2 coord;uniform sampler2D src,depthMap;uniform vec2 resolution,focal;
   uniform samplerCube ranges;uniform sampler2D photo;
   uniform vec3 origin;uniform mat4 pose;uniform float strength;
   vec2 panoUV(vec3 v){return vec2(.5+atan(v.x,-v.z)*.1591549431,.5+asin(clamp(normalize(v).y,-1.,1.))*.3183098862);}
   vec3 positionAt(vec2 uv){
    float depth=texture2D(depthMap,uv).r;
    float z=1.125/(25.-depth*24.955);
    return vec3((2.*uv-1.)*z/focal,-z);
   }
   void main(){
    vec3 p=positionAt((floor(coord*resolution)+.5)/resolution),n=normalize(cross(dFdx(p),dFdy(p)));
    vec2 delta=1./resolution;
    float a=6.283*fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
    vec2 dir=vec2(cos(a),sin(a));float ao=0.;vec3 glow=vec3(0.);
    for(int i=0;i<20;i++){
     float t=(float(i)+.5)/20.;
     vec2 sampleUV=coord+dir*(1.75*delta+focal*t*t*.15/max(.45,-p.z));
     vec3 diff=positionAt((floor(sampleUV*resolution)+.5)/resolution)-p;float d=length(diff);
     ao+=max(0.,dot(n,diff)/max(d,.001)-.12-.0005/max(d,.001))*(1.-smoothstep(.02,.33,d));
     vec3 s=texture2D(src,coord+dir*delta*t*21.).rgb;
     glow+=max(s-.79,vec3(0.));
     dir=mat2(-.73737,.67549,-.67549,-.73737)*dir;
    }
    vec3 c=texture2D(src,coord).rgb;
    vec3 around=(texture2D(src,coord+vec2(delta.x,0)).rgb+texture2D(src,coord-vec2(delta.x,0)).rgb+
     texture2D(src,coord+vec2(0,delta.y)).rgb+texture2D(src,coord-vec2(0,delta.y)).rgb)*.25;
    c=mix(c,around,.24)*exp(-.118*ao)+glow*.018;
    c=1.-exp(-1.68*c);c=max(vec3(0.),(c-.035)*1.09);
    c*=1.-.24*dot(coord-.5,coord-.5);
    c=pow(c,vec3(.454545));
    if(strength>0.){
     vec3 v=(pose*vec4(p,1.)).xyz-origin;
     vec2 rg=textureCube(ranges,v).rg;
     float dist=length(v),error=abs(dist-(rg.x*255.+rg.y)*.125);
     float weight=1.-smoothstep(.006,.035,error/max(1.,dist));
     float facing=dot(mat3(pose)*n,-normalize(v));
     weight*=smoothstep(.03,.28,facing);
     vec3 baked=texture2D(photo,panoUV(v)).rgb;
     c=mix(c,baked,.94*weight);
    }
    gl_FragColor=vec4(c,1.);
   }`});
 screen.add(new T.Mesh(new T.PlaneGeometry(2,2),film));
 let settle;
 function paint(room,still=false){
  roomReflections(room);reflect();
  if(!post){renderer.render(scene,camera);return}
  renderer.getDrawingBufferSize(size);
  const scale=software?Math.min(1,(still?960:560)/Math.max(size.x,size.y)):still?Math.max(1,Math.min(2,2250/Math.max(size.x,size.y))):Math.min(1,1450/Math.max(size.x,size.y));
  size.multiplyScalar(scale).floor();
  clearTimeout(settle);
  if(!still)settle=setTimeout(()=>paint(room,true),280);
  target.setSize(size.x,size.y);
  projectionScale.set(camera.projectionMatrix.elements[0],camera.projectionMatrix.elements[5]);
  renderer.setRenderTarget(target);renderer.render(scene,camera);
  renderer.setRenderTarget(null);projectLight();renderer.render(screen,ortho);
 }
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
 // Позиции панорам Cycles. Взгляд вдоль северной оси соответствует центру изображения.
 const stops=[
  [5,6.22,8.46,0,futureStage?'entry':'hall','Прихожая 1'],
  [4,5.89,futureStage?5.87:5.97,-.18,futureStage?'passage':'desk','Прихожая 2'],
  [2,2.1,5.13,3.02,futureStage?'future':'kitchen','Кухня'],
  [2,2.52,6.14,-.79,futureStage?'lounge':'dining','Гостиная'],
  [3,2.55,9.50,-2.52,'bed','Спальня'],
  [6,5.94,10.47,-2.37,futureStage?'wash':'bath','Ванная'],
  ...(futureStage?[[0,2.32,2.17,-.64,'kids1','Детская Алисы'],[1,5.68,2.04,.16,'kids2','Детская Лёши']]:[])
 ].map(([room,x,y,heading,file,name],id)=>({room,x,y,heading,file,name,id}));
 // Координаты переходов совпадают с проёмами, а не с центрами соседних комнат.
 const links=[[0,1,6.21,7.53],[0,4,4.56,8.93],[0,5,5.98,9.69],[1,2,4.56,6.17],[2,3,2.52,6.14],[3,1,4.56,6.17],[3,2,2.1,5.13],[1,7,5.9,3.36],[2,6,2.56,3.36],[3,6,2.56,3.36]];
 const panoButton=host.querySelector('#panorama'),status=host.querySelector('output');
 const markers=host.querySelector('.markers');
 const loader=new T.TextureLoader(),cache=new Map();
 let active=null,mode360=true,requestId=0,noticeTimer;
 function notice(message,hide=false){
  clearTimeout(noticeTimer);status.textContent=message;status.hidden=!message;
  if(hide)noticeTimer=setTimeout(()=>status.hidden=true,3500);
 }
 const background=new T.Scene(),screenCam=new T.OrthographicCamera(-1,1,1,-1,0,1);
 const basis=new T.Matrix3(),lens=new T.Vector2();
 const uvFunction=`
 vec2 panoramaUV(vec3 v){
  return vec2(.5+atan(v.x,-v.z)*.1591549431,.5+asin(clamp(normalize(v).y,-1.,1.))*.3183098862);
 }`;
 const panoramaMat=new T.ShaderMaterial({
  uniforms:{image360:{value:null},basis:{value:basis},lens:{value:lens}},
  vertexShader:'varying vec2 at;void main(){at=position.xy;gl_Position=vec4(position.xy,0.,1.);}',
  fragmentShader:`varying vec2 at;uniform mat3 basis;uniform vec2 lens;uniform sampler2D image360;
   ${uvFunction}
   void main(){vec3 ray=basis*vec3(at/lens,-1.);gl_FragColor=texture2D(image360,panoramaUV(ray));}`
 });
 background.add(new T.Mesh(new T.PlaneGeometry(2,2),panoramaMat));
 function view360(){
  clearTimeout(settle);
  camera.updateMatrixWorld();basis.setFromMatrix4(camera.matrixWorld);
  lens.set(camera.projectionMatrix.elements[0],camera.projectionMatrix.elements[5]);
  renderer.render(background,screenCam);
  for(const b of markers.children){
   const p=b.point.clone().project(camera);
   b.hidden=p.z>1||p.z<0||Math.abs(p.x)>.85||Math.abs(p.y)>.76;
   b.style.left='clamp(70px,'+(p.x+1)*50+'%,calc(100% - 70px))';b.style.top=(1-p.y)*50+'%';
  }
 }
 function doors(stop){
  markers.replaceChildren();
  const destinations=new Set();
  for(const [a,b,u,v] of links){
   if(a!==stop.id&&b!==stop.id)continue;
   const to=a===stop.id?b:a;
   if(!stops[to]||destinations.has(to)||(stop.id===1&&to===3)||(stop.id===6&&to===3))continue;
   destinations.add(to);
   const btn=document.createElement('button');
   btn.textContent='↑ '+stops[to].name;
   const within=stop.room===stops[to].room;
   btn.point=new T.Vector3(within?stops[to].x:u,within?.86:.96,within?stops[to].y:v);
   btn.onclick=()=>jump(to,!within);markers.append(btn);
  }
 }
 function choose(stop){
  if(active===stop)return;
  active=stop;select.value=stop.id;doors(stop);
  const id=++requestId;
  panoramaMat.uniforms.image360.value=null;
  function show(tex){
   if(id!==requestId){tex.dispose();return}
   notice('');tex.minFilter=T.LinearFilter;tex.generateMipmaps=false;
   cache.delete(stop.file);cache.set(stop.file,tex);
   if(cache.size>3){const key=cache.keys().next().value;cache.get(key).dispose();cache.delete(key)}
   panoramaMat.uniforms.image360.value=tex;previous='';
  }
  if(cache.has(stop.file))show(cache.get(stop.file));
  else{
   notice('Загружаю вид · '+stop.name);
   loader.load(window.tourImages?.[stop.file]||'tour/'+stop.file+'.jpg',show,undefined,()=>{
    if(id!==requestId)return;
    setPanorama(false);notice('Панорама недоступна. Включена свободная ходьба.',true);
   });
  }
 }
 function setPanorama(on){
  mode360=on;previous='';markers.hidden=!on;
  panoButton.setAttribute('aria-pressed',String(on));
  panoButton.title=on?'Перейти к свободной ходьбе':'Осмотреться с ближайшей точки съёмки';

 }
 function jump(id,keep=false){
  const stop=stops[id];if(!stop)return;
  x=stop.x;y=stop.y;
  if(!keep){yaw=stop.heading;pitch=id===5?-.36:-.14}
  select.value=id;choose(stop);previous='';
 }
 function nearest(room){
  const candidates=stops.filter(s=>s.room===ROOMS.indexOf(room));
  return (candidates.length?candidates:stops).reduce((a,b)=>Math.hypot(x-a.x,y-a.y)<=Math.hypot(x-b.x,y-b.y)?a:b);
 }
 let x,y,yaw,pitch,last=0,previous='';
 select.innerHTML=stops.map(s=>'<option value="'+s.id+'">'+s.name+'</option>').join('');
 select.onchange=()=>{jump(+select.value);select.blur()};
 panoButton.onclick=()=>{
  if(mode360){setPanorama(false);return}
  if(lamp.getAttribute('aria-pressed')==='false')lamp.click();
  const pick=nearest(roomsInStage.find(r=>contains([r.x,r.y,r.w,r.h],x,y)));
  if(!panoramaMat.uniforms.image360.value)active=null;
  setPanorama(true);jump(pick.id,true);
 };
 jump(0);setPanorama(true);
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
  if(mode360)setPanorama(false);
  const a=x+forward*Math.sin(yaw)+side*Math.cos(yaw),b=y-forward*Math.cos(yaw)+side*Math.sin(yaw);
  if(free(a,y))x=a;if(free(x,b))y=b;
 }
 function drawMap(){
  ctx.setTransform(40,0,0,40,0,-northEdge*40);
  ctx.clearRect(0,northEdge,7.5,houseDepth);
  ctx.fillStyle='#e4ebe4';for(const rect of paths)ctx.fillRect(...rect);
  ctx.fillStyle='#9cafa7';for(const rect of barriers)ctx.fillRect(...rect);
  for(const s of stops){
   ctx.fillStyle='#34554b';ctx.beginPath();ctx.arc(s.x,s.y,.125,0,Math.PI*2);ctx.fill();
  }
  ctx.save();ctx.translate(Math.min(x,7.19),y);ctx.rotate(yaw);
  ctx.fillStyle='#37694360';ctx.beginPath();ctx.moveTo(0,0);ctx.arc(0,0,1.2,-2.22,-.92);ctx.fill();
  ctx.beginPath();ctx.arc(0,0,.18,0,Math.PI*2);ctx.fillStyle='#baff69';ctx.fill();ctx.strokeStyle='#142c21';ctx.lineWidth=.07;ctx.stroke();ctx.restore();
 }
 map.onclick=e=>{
  const rect=map.getBoundingClientRect(),mx=(e.clientX-rect.left)*7.5/rect.width,my=northEdge+(e.clientY-rect.top)*houseDepth/rect.height;
  const hit=stops.reduce((a,b)=>Math.hypot(mx-a.x,my-a.y)<Math.hypot(mx-b.x,my-b.y)?a:b);
  jump(hit.id);
 };
 function resize(){
  camera.aspect=innerWidth/innerHeight;camera.fov=camera.aspect<1?90:73;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);
 }
 window.addEventListener('resize',resize);resize();

 function frame(now){
  const dt=Math.min(.10,(now-last)/1000);last=now;
  yaw+=dt*1.8*(Number(keys.has("KeyE"))-Number(keys.has("KeyQ")));
  const down=i=>Number(keys.has(codes[i])||Array.from(touch.values()).includes(i)||keys.has(arrows[i]));
  const f=down(0)-down(2),s=down(3)-down(1),speed=dt*1.45/Math.max(1,Math.hypot(f,s));
  if(f||s)move(f*speed,s*speed);
  const state=[x,y,yaw,pitch,innerWidth,innerHeight,daylight.intensity].join(',');
  if(state!==previous){
   const room=roomsInStage.find(r=>contains([r.x,r.y,r.w,r.h],x,y));
   if(!mode360&&room){
    const candidate=nearest(room);
    if(active?.room!==candidate.room||Math.hypot(x-candidate.x,y-candidate.y)+.35<Math.hypot(x-active.x,y-active.y))choose(candidate);
   }
   camera.position.set(x,1.53,y);camera.rotation.set(pitch,-yaw,0,'YXZ');
   const ready=mode360&&panoramaMat.uniforms.image360.value;
   markers.hidden=!ready;
   if(ready)view360();else if(!mode360)paint(room);
   drawMap();previous=state;
  }
  requestAnimationFrame(frame);
 }
 requestAnimationFrame(frame);
}
