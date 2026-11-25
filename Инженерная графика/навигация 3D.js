window.NAV3D=function(o){
  const T=window.THREE, host=o.host, cam=o.cam, pfx=host.id, TAU=Math.PI*2;
  const home={rx:o.home.rx, ry:o.home.ry, dist:o.home.dist, t:o.target.clone()};
  const cur={rx:home.rx, ry:home.ry, dist:home.dist, t:home.t.clone()}, goal={rx:home.rx, ry:home.ry, dist:home.dist, t:home.t.clone()};
  const dMin=o.dMin, dMax=o.dMax, rxMin=o.rxMin??-1.5, rxMax=o.rxMax??1.2;
  const SKIP='.btn,.chip,button,input,label,select,.e3d-card,.nav3d-help';
  const clampG=()=>{ goal.rx=Math.max(rxMin,Math.min(rxMax,goal.rx)); goal.dist=Math.max(dMin,Math.min(dMax,goal.dist)); };
  const basis=()=>{ const c=Math.cos(goal.rx), back=new T.Vector3(Math.sin(goal.ry)*c,-Math.sin(goal.rx),Math.cos(goal.ry)*c),
    right=new T.Vector3(Math.cos(goal.ry),0,-Math.sin(goal.ry)), up=new T.Vector3().crossVectors(back,right).normalize(); return {back,right,up}; };
  const ndc=(x,y)=>{ const r=host.getBoundingClientRect(); return new T.Vector2((x-r.left)/r.width*2-1,-(y-r.top)/r.height*2+1); };
  const ray=new T.Raycaster(), gcam=cam.clone();
  let inertia=null;
  const stop=()=>{ inertia=null; };
  // Сдвиг кадра сохраняется при вращении вокруг выбранной детали.
  let pivot=null;
  function focusAt(point){
    stop();pivot=point.clone();goal.t.copy(point);
  }
  function rotate(dx,dy){
    const old=pivot&&basis(),offset=pivot&&goal.t.clone().sub(pivot);
    goal.ry-=dx*.008;goal.rx+=dy*.006;clampG();
    if(pivot){
      const next=basis();goal.t.copy(pivot);
      for(const axis of ['right','up','back'])goal.t.addScaledVector(next[axis],offset.dot(old[axis]));
    }
  }
  function resetView(){if(o.onReset)o.onReset();pivot=null;go(home)}
  function stepVertical(direction){stop();pan(0,direction*host.clientHeight*.13)}

  function pan(dx,dy){ const {right,up}=basis(), k=2*goal.dist*Math.tan(cam.fov*Math.PI/360)/Math.max(1,host.clientHeight);
    goal.t.addScaledVector(right,-dx*k).addScaledVector(up,dy*k); }
  function zoomAt(f,x,y){ const nd=Math.max(dMin,Math.min(dMax,goal.dist*f)); f=nd/goal.dist; if(Math.abs(1-f)<1e-4) return;
    if(x!==undefined&&!pivot){ const {back}=basis(), p=new T.Vector3(); gcam.copy(cam); gcam.position.copy(goal.t).addScaledVector(back,goal.dist); gcam.lookAt(goal.t); gcam.updateMatrixWorld();
      ray.setFromCamera(ndc(x,y),gcam);
      if(ray.ray.intersectPlane(new T.Plane().setFromNormalAndCoplanarPoint(back,goal.t),p)) goal.t.lerp(p,1-f); }
    goal.dist=nd; }
  function go(v){ stop(); goal.rx=v.rx; goal.ry=v.ry+TAU*Math.round((goal.ry-v.ry)/TAU); goal.dist=v.dist; if(v.t) goal.t.copy(v.t); clampG(); }
  function flyTo(e){ if(!o.pickables) return; ray.setFromCamera(ndc(e.clientX,e.clientY),cam);
    const h=ray.intersectObjects(o.pickables(),false)[0]; if(h){ stop(); if(!pivot)goal.t.copy(h.point); goal.dist=Math.max(dMin,goal.dist*.45); } }
  // ---- pointers: 1 finger / left button — rotate; right button, Shift or 2 fingers — move; pinch — zoom
  host.tabIndex=0; host.classList.add('nav3d-host');
  const ptr=new Map(); let mode=null, moved=0, lastT=0, vel={x:0,y:0}, pinch=null;
  const two=()=>{ const [a,b]=[...ptr.values()]; return {cx:(a.x+b.x)/2, cy:(a.y+b.y)/2, d:Math.hypot(a.x-b.x,a.y-b.y)}; };
  host.addEventListener('contextmenu',e=>{ if(!e.target.closest(SKIP)) e.preventDefault(); });
  host.addEventListener('pointerdown',e=>{ if(e.target.closest(SKIP)) return; stop(); host.focus({preventScroll:true});
    ptr.set(e.pointerId,{x:e.clientX,y:e.clientY}); try{ host.setPointerCapture(e.pointerId); }catch(_){}
    if(ptr.size===1){ mode=(e.button===1||e.button===2||e.shiftKey||e.ctrlKey||e.metaKey)?'pan':'rot'; moved=0; lastT=performance.now(); vel={x:0,y:0}; }
    else if(ptr.size===2){ mode='pinch'; moved=99; pinch=two(); }
    host.classList.add('nav-drag'); });
  host.addEventListener('pointermove',e=>{ const p=ptr.get(e.pointerId); if(!p) return;
    const dx=e.clientX-p.x, dy=e.clientY-p.y; p.x=e.clientX; p.y=e.clientY;
    if(mode==='pinch'){ if(ptr.size<2) return; const q=two(); if(pinch.d>10&&q.d>10) zoomAt(pinch.d/q.d,q.cx,q.cy); pan(q.cx-pinch.cx,q.cy-pinch.cy); pinch=q; return; }
    moved+=Math.abs(dx)+Math.abs(dy);
    if(mode==='rot'){ rotate(dx,dy); const now=performance.now(), dt=Math.max(8,now-lastT); vel={x:vel.x*.5+dx*16/dt*.5, y:vel.y*.5+dy*16/dt*.5}; lastT=now; }
    else pan(dx,dy); });
  const end=e=>{ if(!ptr.has(e.pointerId)) return; ptr.delete(e.pointerId);
    if(ptr.size===0){
      if(mode==='rot'&&moved<6&&e.type==='pointerup'&&e.button===0){ if(o.onClick) o.onClick(e); }
      else if(mode==='rot'&&performance.now()-lastT<90&&Math.hypot(vel.x,vel.y)>1.2) inertia={x:vel.x,y:vel.y};
      mode=null; host.classList.remove('nav-drag'); }
    else if(ptr.size===1){ mode='rot'; moved=99; } };
  host.addEventListener('pointerup',end); host.addEventListener('pointercancel',end);
  host.addEventListener('wheel',e=>{ if(e.target.closest('.e3d-card,.nav3d-help')) return; e.preventDefault(); stop();
    const k=e.deltaMode===1?33:e.deltaMode===2?400:1;
    if(e.ctrlKey) zoomAt(Math.exp(e.deltaY*k*.012),e.clientX,e.clientY);                 // trackpad pinch
    else zoomAt(Math.exp(Math.max(-80,Math.min(80,e.deltaY*k))*.0028),e.clientX,e.clientY); },{passive:false});
  host.addEventListener('dblclick',e=>{ if(!e.target.closest(SKIP)) flyTo(e); });
  // ---- keyboard (when the model has focus)
  host.addEventListener('keydown',e=>{ if(e.target!==host||e.metaKey||e.ctrlKey||e.altKey) return;
    const s=e.shiftKey?3:1, k=e.key.length===1?e.key.toLowerCase():e.key; let ok=true; stop();
    if(k==='ArrowLeft') rotate(-22*s,0); else if(k==='ArrowRight') rotate(22*s,0);
    else if(k==='ArrowUp') rotate(0,-22*s); else if(k==='ArrowDown') rotate(0,22*s);
    else if(o.inspection&&k==='PageUp')stepVertical(1);
    else if(o.inspection&&k==='PageDown')stepVertical(-1);
    else if(k==='w'||k==='ц') pan(0,50*s); else if(k==='s'||k==='ы') pan(0,-50*s);
    else if(k==='a'||k==='ф') pan(50*s,0); else if(k==='d'||k==='в') pan(-50*s,0);
    else if(k==='+'||k==='='||k==='q'||k==='й') zoomAt(.85); else if(k==='-'||k==='_'||k==='e'||k==='у') zoomAt(1.18);
    else if(k==='r'||k==='к'||k==='0'||k==='Home') resetView();
    else if(k==='f'||k==='а') setFS(!fsOn); else if(k==='Escape'&&fsOn) setFS(false);
    else if(k==='?'||k===',') toggleHelp();
    else ok=false;
    if(ok){ e.preventDefault(); e.stopPropagation(); } });
  // ---- fullscreen: the whole figure (model + caption) fills the window
  const fig=host.closest('figure')||host; let fsOn=false;
  function setFS(on){ fsOn=on; fig.classList.toggle('nav3d-fs',on); document.documentElement.classList.toggle('nav3d-lock',on);
    fsB.textContent=on?'✕':'⛶'; fsB.title=on?'Свернуть (Esc)':'Во весь экран (F)'; fsB.setAttribute('aria-label',fsB.title); fsB.classList.toggle('on',on);
    try{ if(on&&fig.requestFullscreen&&!document.fullscreenElement) fig.requestFullscreen().catch(()=>{});
      if(!on&&document.fullscreenElement===fig) document.exitFullscreen().catch(()=>{}); }catch(_){}
    host.focus({preventScroll:true}); if(!on) fig.scrollIntoView({block:'nearest'}); }
  document.addEventListener('fullscreenchange',()=>{ if(fsOn&&document.fullscreenElement!==fig&&!document.fullscreenElement) setFS(false); });
  document.addEventListener('keydown',e=>{ if(fsOn&&e.key==='Escape') setFS(false); });
  // ---- buttons: views, zoom, fullscreen, help
  const bar=host.querySelector('.s3d-bar'), $=id=>document.getElementById(pfx+'-'+id);
  const mkB=(id,txt,before)=>{ let b=$(id); if(!b){ b=document.createElement('button'); b.className='btn'; b.type='button'; b.id=pfx+'-'+id; b.textContent=txt; } if(!b.parentNode||before) bar.insertBefore(b,before||null); return b; };
  const NAMES={top:'Сверху',front:'Спереди',side:'Сбоку'};
  ['top','front','side'].forEach(k=>{ if(o.views&&o.views[k]) mkB(k,NAMES[k],$('reset')).onclick=()=>go(pivot?{...o.views[k],dist:goal.dist,t:pivot}:o.views[k]); });
  if($('reset')) $('reset').onclick=resetView;
  if(o.inspection){$('up').onclick=()=>stepVertical(1);$('down').onclick=()=>stepVertical(-1)}
  if($('in')) $('in').onclick=()=>{ stop(); zoomAt(.8); };
  if($('out')) $('out').onclick=()=>{ stop(); zoomAt(1.25); };
  const fsB=mkB('fs','⛶'); fsB.title='Во весь экран (F)'; fsB.setAttribute('aria-label',fsB.title); fsB.onclick=()=>setFS(!fsOn);
  const hB=mkB('help','?'); hB.setAttribute('aria-label','Как управлять'); hB.title='Как управлять (клавиша ?)';
  const help=document.createElement('div'); help.className='nav3d-help'; help.hidden=true;
  help.innerHTML='<b>Как управлять</b><ul>'+
    '<li><b>Вращать</b> — тянуть левой кнопкой или одним пальцем</li>'+
    '<li><b>Сдвигать</b> — правой кнопкой, с Shift или двумя пальцами</li>'+
    (o.inspection?'<li>Выберите деталь щелчком, чтобы вращать щит вокруг неё. Кнопки «Выше» и «Ниже» или Page Up и Page Down сдвигают вид.</li>':'')+
    '<li><b>Масштаб</b> — колесо или щипок, приближает к точке под курсором</li>'+
    '<li><b>Двойной щелчок</b> — подлететь к детали</li>'+
    '<li><b>Клавиши</b> — щёлкните по модели: стрелки вращают, WASD сдвигают, +/− масштаб, R — исходный вид, F — во весь экран, Shift — быстрее</li></ul>';
  host.appendChild(help);
  function toggleHelp(){ help.hidden=!help.hidden; hB.classList.toggle('on',!help.hidden); }
  hB.onclick=toggleHelp; help.addEventListener('click',()=>{ help.hidden=true; hB.classList.remove('on'); });
  // ---- per frame: inertia and smooth approach to the goal
  let lastUpdate=performance.now();
  function update(){
    const now=performance.now(),ticks=o.inspection?Math.max(.1,Math.min(12,(now-lastUpdate)*.06)):1;lastUpdate=now;
    if(inertia){ rotate(inertia.x,inertia.y); const decay=Math.pow(.93,ticks);inertia.x*=decay;inertia.y*=decay; if(Math.hypot(inertia.x,inertia.y)<.08) inertia=null; }
    const a=1-Math.pow(.78,ticks); cur.rx+=(goal.rx-cur.rx)*a; cur.ry+=(goal.ry-cur.ry)*a; cur.dist*=Math.pow(goal.dist/cur.dist,a); cur.t.lerp(goal.t,a);
    const c=Math.cos(cur.rx); cam.position.set(cur.t.x+cur.dist*Math.sin(cur.ry)*c, cur.t.y-cur.dist*Math.sin(cur.rx), cur.t.z+cur.dist*Math.cos(cur.ry)*c); cam.lookAt(cur.t); }
  const api={update, go, home, focusAt,clearPivot:()=>{pivot=null}, zoomAt, pan, rotate, goal, cur, dragging:()=>ptr.size>0}; host.nav3d=api; return api;
};
