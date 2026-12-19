'use strict';
const host=document.querySelector('#earth'),select=document.querySelector('#part'),note=document.querySelector('#note');
const fmt=s=>s.replace(/(^|[ (])(в|у|на|и|с|к|по|от|до|со|из|за|для|не|по) /giu,'$1$2 ').replace(/ —/g,' —').replace(/ (\S+)$/,' $1');
const params=new URLSearchParams(location.search);
const dim=(key,fallback)=>{const n=Number(params.get(key));return n>0&&n<10?n:fallback};
const west=params.get('side')!=='east';
const span=dim('span',west?5.24:2.11),height=dim('height',1.5),level=dim('level',.12),rodX=dim('rod',west?1:.54);
const offset=dim('offset',west?1.74:.355),under=-dim('burial',.15);
const T=THREE,scene=new T.Scene(),camera=new T.PerspectiveCamera(37,1,.02,80);
scene.background=new T.Color(0x182025);
const renderer=new T.WebGLRenderer({canvas:host.querySelector('canvas'),antialias:true});
renderer.setPixelRatio(Math.min(2,devicePixelRatio));
scene.add(new T.HemisphereLight(0xf1fbff,0x959f98,1.5));
const sun=new T.DirectionalLight(0xfff1d5,1);sun.position.set(-2,6,5);scene.add(sun);
const pick=[],groups=[],movable=[];
function group(label,description){
 const g=new T.Group();g.userData={label,description};scene.add(g);groups.push(g);
 select.add(new Option(label,String(groups.length-1)));return g;
}
function mesh(parent,geom,color,x,y,z,opacity=1){
 const m=new T.Mesh(geom,new T.MeshStandardMaterial({color,transparent:opacity<1,opacity,depthWrite:opacity===1}));
 m.position.set(x,y,z);parent.add(m);if(groups.includes(parent))pick.push(m);return m;
}
const box=(g,w,h,d,c,x,y,z,op)=>mesh(g,new T.BoxGeometry(w,h,d),c,x,y,z,op);
const cyl=(g,r,l,c,x,y,z)=>mesh(g,new T.CylinderGeometry(r,r,l,20),c,x,y,z);
const gShield=group('Щит и шина PE','Южная стена прихожей 2, западнее арки. Проводник к наружному узлу показан от шины PE. Схему ввода определят технические условия.');
box(gShield,.30,.61,.12,0x90a3ab,-span,height,offset);
box(gShield,.24,.06,.04,0x76e79c,-span,height-.2,offset-.05);
const gRoute=group(west?'Проводник к западному фасаду':'Проводник к фасаду',west?'Проводник проходит под полом Прихожей 2 и кухни. Западный выход показан севернее газового ввода к плите.':'Высоту прохода, материал и переход к наружной полосе уточнит электрик.');
const topY=-.18;
function line(a,b){
 const v=new T.Vector3(...a),w=new T.Vector3(...b),mid=v.clone().lerp(w,.5);
 const m=cyl(gRoute,.023,v.distanceTo(w),0x79e4ad,...mid.toArray());
 m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),w.sub(v).normalize());
}
const rise=west?-.25:-.33;
const route=[[-span,height,offset],[-span,under,offset],[-span,under,0],[rise,under,0],[rise,level,0],[rodX,level,0],[rodX,topY,0]];
route.slice(1).forEach((p,i)=>line(route[i],p));
const wall=group(west?'Западная стена кухни':'Стена дома','Место прохода, привязку к углу и расстояние до коммуникаций нужно снять на месте.');
box(wall,.16,2.4,1.15,0xaac9d5,0,1.2,-.12,.2);
box(scene,span,.08,1.25,0x48565c,-span/2,-.04,-.24);
box(scene,1.22,.045,1.25,0x847554,.64,-.02,-.24,.45);
const part=id=>earthKit.parts.find(row=>row[0]===id);
const makePart=id=>{const [,n,q,d]=part(id);return group(n+' · '+q,d)};
const clamp=makePart('62845');
box(clamp,.21,.09,.13,0xd3be84,rodX,topY,0);
for(const x of [-.065,.065])cyl(clamp,.024,.12,0x9a9fa4,rodX+x,topY,0);
const rods=makePart('90136'),couplers=makePart('90227'),tip=makePart('90326');
function moving(m,step){movable.push({m,step,rest:m.position.y})}
for(let i=0;i<earthKit.count;i++){
 const y=topY-i*earthKit.rodLength;
 moving(cyl(rods,.041,earthKit.rodLength,0xb5c8cf,rodX,y-earthKit.rodLength/2,0),i);
 if(i) moving(cyl(couplers,.076,.15,0xdcc391,rodX,y,0),i-.5);
}
const end=mesh(tip,new T.ConeGeometry(.063,.18,18),0x9cb4c0,rodX,topY-6-.09,0);end.rotation.z=Math.PI;moving(end,3);
const range=new T.GridHelper(5,10,0x516057,0x334139);range.position.set(-.3,-.064,0);scene.add(range);
const normal='EZETEK ZN-6 · 60235. От щита до зажима показан путь проводника, под зажимом — четыре оцинкованные секции.';
const target=new T.Vector3(-.54,-2.05,0);
let current=null;
function choose(g,point){
 current=g;select.value=g?String(groups.indexOf(g)):'';
 note.textContent=fmt(g?g.userData.description:normal);
 for(const m of pick)m.material.emissive.setHex(m.parent===g?0x455f38:0);
 if(g)nav.focusAt(point||new T.Box3().setFromObject(g).getCenter(new T.Vector3()));else nav.clearPivot();
}
const nav=NAV3D({host,cam:camera,target,home:{rx:-.13,ry:.25,dist:14.3},dMin:.33,dMax:40,inspection:true,pickables:()=>pick,
 onReset:()=>choose(null),onClick:e=>{
 const rect=host.getBoundingClientRect(),ray=new T.Raycaster();
 ray.setFromCamera(new T.Vector2((e.clientX-rect.left)/rect.width*2-1,1-(e.clientY-rect.top)/rect.height*2),camera);
 const hit=ray.intersectObjects(pick)[0];choose(hit?.object.parent||null,hit?.point);
 }});
select.onchange=()=>{if(select.value===''){choose(null);nav.go(nav.home)}else choose(groups[Number(select.value)])};
const explode=document.querySelector('#explode');
explode.onclick=()=>{const open=explode.getAttribute('aria-pressed')==='false';explode.setAttribute('aria-pressed',String(open));explode.textContent=open?'Собрать секции':'Разнести секции';for(const {m,step,rest} of movable)m.position.y=rest-(open?.32*step:0);if(current)choose(current)};
new ResizeObserver(()=>{const w=host.clientWidth,h=host.clientHeight;camera.aspect=w/h;camera.updateProjectionMatrix();renderer.setSize(w,h,false)}).observe(host);
choose(null);renderer.setAnimationLoop(()=>{nav.update();renderer.render(scene,camera)});
