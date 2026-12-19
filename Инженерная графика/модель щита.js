// Геометрия, материалы, навигация и восемь этапов из «Инженерные сети 1».
const H=cabinetEquipment(new URLSearchParams(location.search).get('stage')==='future');
const rearBundle=new URLSearchParams(location.search).get('bundle')==='rear';
const host=document.getElementById('s3d');
const typ=v=>String(v).replace(/(^|[\s(])(в|во|на|и|а|но|к|с|у|о|от|до|по|из|за|не|ни|для|без|при|что|как|под|над|через|со) /giu,'$1$2 ').replace(/ —/g,' —').replace(/ (\S+)$/,' $1');
const esc=s=>typ(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;');
function build(){
  const T=window.THREE; host.querySelector('.s3d-load').remove();
  const css=n=>getComputedStyle(document.documentElement).getPropertyValue(n).trim();
  const hue=g=>new T.Color().setHSL(H.hueOf(g)/360,.62,.45);
  const rows=H.DIN.rows, NR=rows.length;
  // dimensions, mm
  const MW=18, RP=cabinetSpec.railPitch, X0=-6*MW;
  const {width:BW,height:BH,depth:BD}=cabinetSpec;
  const yRow=i=>BH/2-cabinetSpec.firstRail-i*RP;                 // rail centre
  const scene=new T.Scene();
  const cam=new T.PerspectiveCamera(32,1,10,5000);
  const ren=new T.WebGLRenderer({antialias:true,alpha:true});
  ren.setPixelRatio(Math.min(2,window.devicePixelRatio||1));
  host.prepend(ren.domElement);
  scene.add(new T.HemisphereLight(0xffffff,0x667788,.70));
  const dl=new T.DirectionalLight(0xffffff,.53); dl.position.set(300,500,600); scene.add(dl);
  const dl2=new T.DirectionalLight(0xffffff,.19); dl2.position.set(-400,-200,300); scene.add(dl2);
  const root=new T.Group(); scene.add(root);
  const M=(c,o={})=>new T.MeshStandardMaterial(Object.assign({color:c,roughness:.6,metalness:.05},o));
  const box=(w,h,d,m,x,y,z,parent=root)=>{ const b=new T.Mesh(new T.BoxGeometry(w,h,d),m); b.position.set(x,y,z); parent.add(b); return b; };
  const white=M(0xf4f4f1), grey=M(0xd5d7d8), dark=M(0x3a3f45), metal=M(0xbfc3c6,{metalness:.7,roughness:.35});
  // a wire or cable along a polyline: every corner is a smooth bend, both ends are closed
  const tubeAlong=(pts,r,mat,bend,flat)=>{ bend=bend??Math.max(4,r*3);
    const V=pts.map(q=>new T.Vector3(...q)).filter((v,i,a)=>i===0||v.distanceTo(a[i-1])>1e-3);
    const path=new T.CurvePath(); let prev=V[0].clone();
    for(let i=1;i<V.length-1;i++){ const a=V[i-1], b=V[i], c=V[i+1], d1=b.clone().sub(a), d2=c.clone().sub(b);
      const rr=Math.min(bend,d1.length()/2,d2.length()/2), p1=b.clone().addScaledVector(d1.normalize(),-rr), p2=b.clone().addScaledVector(d2.normalize(),rr);
      if(prev.distanceTo(p1)>1e-3) path.add(new T.LineCurve3(prev,p1));
      if(d1.angleTo(d2)>1e-3) path.add(new T.QuadraticBezierCurve3(p1,b.clone(),p2)); else path.add(new T.LineCurve3(p1,p2));
      prev=p2; }
    path.add(new T.LineCurve3(prev,V[V.length-1]));
    const L=path.getLength(), t=new T.Mesh(new T.TubeGeometry(path,Math.min(600,Math.max(12,Math.ceil(L/1.6))),r,12,false),mat); root.add(t);
    [[0,path.getTangentAt(0).negate()],[1,path.getTangentAt(1)]].forEach(([u,dir])=>{
      const cap=flat?new T.Mesh(new T.CylinderGeometry(r,r,.3,12),mat):new T.Mesh(new T.SphereGeometry(r,12,8),mat);
      cap.position.copy(path.getPointAt(u)); if(flat) cap.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),dir.normalize()); cap.isCap=true; t.add(cap); });
    return t; };
  // every object is tagged with the assembly stage it belongs to
  const mark=st=>root.traverse(o=>{ if((o.isMesh||o.isLineSegments)&&o.stage===undefined){
    o.stage=st; o.material=Array.isArray(o.material)?o.material.map(m=>m.clone()):o.material.clone(); } });
  const pick=[], GROUPS=H.GROUPS, modPos={}, C=GROUPS.filter(g=>g.id>0&&(g.br!=='—'||g.stub));
  const hexOf=c=>'#'+c.getHexString();
  // 1 — enclosure in the wall niche
  box(BW+260,BH+260,10,M(css('--wall')||'#bfc4c8',{roughness:.9}),0,0,-BD/2-8);
  box(BW,BH,4,white,0,0,-BD/2+2);
  box(2,BH,BD,grey,-BW/2+1,0,0); box(2,BH,BD,grey,BW/2-1,0,0);
  const ports={}, xIn=-BW/2+25, zIn=-5, earthX=-55, bottomZ=-BD/2+40;
  for(const g of C){
    const [across,depth]=cabinetEntryOffset(g.id);
    ports[g.id]={x:across*BW,z:depth*BD};
  }
  function endPlate(y,holes){
    const plate=new T.Shape();
    plate.moveTo(-BW/2,-BD/2);plate.lineTo(BW/2,-BD/2);
    plate.lineTo(BW/2,BD/2);plate.lineTo(-BW/2,BD/2);plate.closePath();
    for(const {x,z,r} of holes){
      const cut=new T.Path();cut.absarc(x,-z,r,0,2*Math.PI,true);plate.holes.push(cut);
    }
    const face=new T.Mesh(new T.ExtrudeGeometry(plate,{depth:2,bevelEnabled:false,curveSegments:20}),grey);
    face.rotation.x=-Math.PI/2;face.position.y=y;root.add(face);
  }
  const [siteAcross,siteDepth]=cabinetEntryOffset(siteSupply.id);
  const siteX=siteAcross*BW,siteZ=siteDepth*BD;
  endPlate(BH/2-2,[...Object.values(ports).map(p=>({...p,r:10})),{x:xIn,z:zIn,r:13},{x:siteX,z:siteZ,r:10}]);
  endPlate(-BH/2,[-55,0,55].map(x=>({x,z:bottomZ,r:15})));
  mark(1);
  const pipeMat=M(0x9aa0a6,{roughness:.8});
  C.forEach(g=>{ const {x,z}=ports[g.id];
    const tube=new T.Mesh(new T.CylinderGeometry(10,10,240,16),pipeMat); tube.position.set(x,BH/2+120,z); root.add(tube); tube.rel=[g.id]; tube.role='pipe';
    const ring=new T.Mesh(new T.CylinderGeometry(11,11,8,16),new T.MeshStandardMaterial({color:hue(g.id),roughness:.5})); ring.position.set(x,BH/2+2,z); root.add(ring); ring.rel=[g.id]; ring.role='gland';
    ring.userData={t:'Ввод Л'+g.id, l:g.n+' — металлорукав РЗ-ЦХ 15 в муфте «металлорукав — коробка», кабель '+g.c+(g.stub?' (задел, не подключён)':'')}; pick.push(ring);
  });
  function sitePart(mesh,f){
    mesh.device='site'+f.id;
    mesh.userData={t:'Л'+f.id+' · '+f.name,l:siteSupplyNote+' '+siteSocketLimit+'. '+siteCableSizing+' '+siteWelderNote,site:f};
    pick.push(mesh);
  }
  const fitting=new T.Mesh(new T.CylinderGeometry(11,11,8,28),M(0x537779));
  fitting.position.set(siteX,BH/2+2,siteZ);root.add(fitting);sitePart(fitting,siteSupply);
  const sleeve=tubeAlong([[siteX,BH/2+4,siteZ],[siteX,BH/2+240,siteZ]],10,pipeMat,4,true);
  sitePart(sleeve,siteSupply);
  for(const x of [0,55]){
    const plug=new T.Mesh(new T.CylinderGeometry(15.6,15.6,3,28),dark);
    plug.position.set(x,-BH/2,bottomZ);root.add(plug);
  }
  const inTube=new T.Mesh(new T.CylinderGeometry(13,13,240,16),dark); inTube.position.set(xIn,BH/2+120,zIn); root.add(inTube);
  inTube.userData={t:'Вводной кабель · общая оболочка',l:'В однофазном эскизе к Q0 подходят две жилы одного кабеля. Коричневая L — фаза, синяя N — нейтраль. Фактический состав ввода уточняется.'}; pick.push(inTube);
  mark(2);
  // 3 — DIN rails, N and PE buses
  rows.forEach((row,ri)=>box(cabinetSpec.railLength,35,7,M(0xc9cdd1,{metalness:.35,roughness:.45}),0,yRow(ri),-BD/2+33.5));
  const yN=-BH/2+55, yPE=-BH/2+28;
  const bus=(y,c,bx,w,n)=>{ const b=box(w,10,10,M(c,{metalness:.5,roughness:.4}),bx,y,-BD/2+30);
    for(let i=0;i<n;i++) box(4,4,6,metal,bx-w/2+6+i*8.6,y+6,-BD/2+33); return b; };
  const hPE=i=>-116+i*8.6, hN=i=>4+i*8.6;          // holes of the PE and N buses
  const busN=bus(yN,0x1f62d6,48,100,11); busN.userData={t:'Шина N',l:'Рабочая нейтраль. Световые группы QF1 и QF2 показаны по первой версии.'}; busN.role='busN';
  const peHoles=C.length+2,peWidth=12+(peHoles-1)*8.6;
  const busPE=bus(yPE,0x2e9e4f,-122+peWidth/2,peWidth,peHoles); busPE.userData={t:'Шина PE',l:'Шина защитных проводников PE.'}; busPE.role='busPE';
  // Открытые основания каналов. Между правым каналом и стенкой виден зазор.
  const ductM=M(0x485762), lip=M(0x687884);
  const xR0=112,xR1=BW/2-9,yT0=BH/2-7,yT1=BH/2-49;
  const yB0=-BH/2+5,yB1=-BH/2+21;
  function tray(x0,x1,y0,y1,depth,label){
    const base=box(x1-x0,y1-y0,2,ductM,(x0+x1)/2,(y0+y1)/2,depth);
    base.role='duct';base.userData={t:label,l:'Крышка снята. Выберите цветную жилу, чтобы выделить её путь.'};
    pick.push(base);
  }
  tray(-BW/2+9,xR1,yT1,yT0,-46,'Верхний канал');
  if(!rearBundle)tray(xR0,xR1,yB1,yT1,-21,'Правый канал');
  tray(-112,xR1,yB0,yB1,-46,'Нижний канал');
  if(!rearBundle)box(1.5,yT0-yB0,49,lip,xR1,(yT0+yB0)/2,-1);
  mark(3);
  // labels on module faces
  const tex=(t,s,stripe,product)=>{ const c=document.createElement('canvas'); c.width=128; c.height=256; const g=c.getContext('2d');
    g.fillStyle='#fbfbf8'; g.fillRect(0,0,128,256);
    if(stripe){ g.fillStyle=stripe; g.fillRect(10,10,108,14); }
    g.fillStyle='#22262c'; g.textAlign='center'; g.font='600 30px system-ui,sans-serif'; g.fillText(t,64,58);
    g.fillStyle='#646b74'; g.font='500 21px system-ui,sans-serif'; String(s||'').split(' ').slice(0,2).forEach((w,i)=>g.fillText(w,64,206+i*26));
    if(product){
      g.fillStyle='#f6f7f4';g.fillRect(0,0,128,256);
      g.textAlign='left';g.fillStyle=product.brand==='IEK'?'#262828':'#164a88';g.font='bold 23px Arial';g.fillText(product.brand,6,26);
      g.fillStyle='#233039';g.font='bold 20px Arial';g.fillText(product.face,6,52,116);
      g.font='bold 23px Arial';g.fillText(product.br,6,165);
      g.font='18px Arial';g.fillText(product.ma+' mA  A',6,188);
      g.fillStyle=stripe;g.fillRect(4,216,120,4);g.fillStyle='#30383e';g.font='bold 21px Arial';g.fillText(t,6,246);
    }
    const tx=new T.CanvasTexture(c); tx.anisotropy=4; return tx; };
  const meterNote='Показан однофазный вариант. Вход получает питание от Q0, выход ведёт к распределению. Число фаз и порядок клемм уточняют по техническим условиям и паспорту выбранного счётчика.';
  const meterWays=[
    {label:'L вход',note:'Фаза от вводного аппарата Q0 к счётчику.',peer:'Q0'},
    {label:'L выход',note:'Фаза после учёта идёт к вводной гребёнке аппаратов KV1 и FV1.',peer:'feed'},
    {label:'N вход',note:'Нейтраль от вводного узла к счётчику.',peer:'Q0'},
    {label:'N выход',note:'Нейтраль после учёта идёт к шине N.',peer:'busN'}
  ];
  let meterFace;
  // Каждая запись связывает оба конца с теми же объектами, которые видны на чертеже.
  const inputLinks=[];
  function inputLink(devices,parts,ends=[]){inputLinks.push({devices,parts,ends})}
  const INPUT=new Set(['Q0','KV1','FV1','Wh']);
  function modules(inputOnly){
    rows.forEach((row,ri)=>{ const y=yRow(ri); let x=X0;
      row.forEach(m=>{ const G=GROUPS.find(g=>g.id===m.g),product=G?.product;
        const w=product?.width??(m.w*MW-1.2),cx=x+m.w*MW/2; x+=m.w*MW;
        if(INPUT.has(m.t)!==inputOnly) return;
        modPos[m.g!==undefined?m.g:m.t]={x:cx,y,empty:!!m.empty};
        if(m.site){
          const plate=box(w,42,3,M(0x486064),cx,y,BD/2-24);
          const c=document.createElement('canvas');c.width=320;c.height=144;
          const ctx=c.getContext('2d');ctx.fillStyle='#32474b';ctx.fillRect(0,0,320,144);
          ctx.textAlign='center';ctx.fillStyle='#ebf7f7';ctx.font='bold 44px Arial';
          ctx.fillText(m.t,160,58);ctx.font='36px Arial';ctx.fillText(m.s,160,112,300);
          const label=new T.Mesh(new T.PlaneGeometry(w-2,39),M(0xffffff,{map:new T.CanvasTexture(c)}));
          label.position.set(cx,y,BD/2-22);root.add(label);
          sitePart(plate,m.site);sitePart(label,m.site);return;
        }
        if(m.empty){
          const ghost=new T.Mesh(new T.BoxGeometry(w,86,55),new T.MeshStandardMaterial({color:0xcfd3d6,transparent:true,opacity:.25}));
          ghost.position.set(cx,y,-BD/2+63); root.add(ghost); ghost.rel=[m.g]; ghost.role='module';
          const e=new T.LineSegments(new T.EdgesGeometry(ghost.geometry),new T.LineBasicMaterial({color:0x7a8088})); e.position.copy(ghost.position); root.add(e); e.rel=[m.g]; e.role='module';
          ghost.userData={t:'Место под '+m.t, l:'Задел на детскую: кабель заведён в щит, концы изолированы. Дифавтомат C16 30 мА тип A ставится при пристройке.'}; pick.push(ghost);
          return;
        }
        if(m.t==='Wh'){
          const body=box(w,86,55,white,cx,y,-BD/2+63);
          const canvas=document.createElement('canvas');canvas.width=384;canvas.height=256;
          const g=canvas.getContext('2d');g.fillStyle='#e6e8e5';g.fillRect(0,0,384,256);
          g.fillStyle='#35434a';g.font='600 28px sans-serif';g.fillText('Счётчик',22,45);
          g.fillStyle='#9fb7a9';g.fillRect(22,62,290,90);g.fillStyle='#20312b';
          g.font='34px monospace';g.fillText('00000 кВт·ч',35,119);
          const face=new T.Mesh(new T.PlaneGeometry(w-2,84),M(0xffffff,{map:new T.CanvasTexture(canvas)}));
          face.scale.y=.53;box(w-1,44,12,white,cx,y,BD/2-28).device='Wh';face.position.set(cx,y,BD/2-21.6);root.add(face);
          body.userData=face.userData={t:'Счётчик · вход и выход',l:meterNote};meterFace=face;
          for(const part of [face,body])part.device='Wh';
          pick.push(face,body);return;
        }
        const stripe=m.g!==undefined?hexOf(hue(m.g)):null;
        const label=new T.MeshStandardMaterial({map:tex(m.t,m.s,stripe,product),roughness:.7});
        const body=new T.Mesh(new T.BoxGeometry(w,product?.height??86,55),white); body.position.set(cx,y,-BD/2+63); root.add(body);
        const nose=box(w,44,25,white,cx,y,BD/2-35);
        const badge=new T.Mesh(new T.PlaneGeometry(w-1,44),label);badge.position.set(cx,y,BD/2-22);root.add(badge);
        const parts=[body,nose,badge];
        const lev=box(product?12:Math.min(w-6,12+(m.w-1)*14),9,10,m.t==='Q0'?M(0xc0392b):product?M(product.brand==='IEK'?0xefb32b:0x3977a7):dark,product?cx-9:cx,y+4,BD/2-17); parts.push(lev);
        if(product){
          parts.push(box(4,4,4,M(0x607180),cx+9,y+4,BD/2-20));
          for(const sign of [-1,1])for(const pole of [-1,1]){
            const screw=new T.Mesh(new T.CylinderGeometry(2,2,1.4,12),metal);
            screw.rotation.x=Math.PI/2;screw.position.set(cx+pole*w/4,y+sign*34,BD/2-28.5);root.add(screw);parts.push(screw);
          }
        }
        parts.forEach(o=>{ o.device=m.t; o.rel=m.g!==undefined?[m.g]:[]; o.role='module'; });
        body.userData={t:m.t+(G?' · Л'+G.id:''), l:G?(G.n+' — '+G.br+(G.rcd!=='—'?', '+G.rcd:'')+', кабель '+G.c):({Q0:'Вводной кабель подходит сверху. От Q0 к счётчику идут коричневая фаза L и синяя нейтраль N. Число полюсов и номинал уточняются по техническим условиям.',KV1:'В эскизе фаза приходит со счётчика через верхнюю гребёнку. Выход реле идёт к гребёнке групповых аппаратов. Цепь питания самого реле уточняется по его модели.',FV1:'Устройство защиты от импульсных перенапряжений. Показаны ответвление от фазной гребёнки и связь с защитной шиной PE. Исполнение и длину проводников проверяют по системе заземления и паспорту УЗИП.'}[m.t]||m.s)};
        if(product){body.userData.product=product;body.userData.l+=' · '+productName(product)+' · '+product.sku+'. Эскиз серии.'+(G.preliminary?' Номинал этой группы предварительный.':'')}
        for(const part of parts){part.userData=body.userData;pick.push(part)}
      });
    });
  }
  // 4 — input devices, 5 — line breakers and RCBOs
  modules(true); mark(4);
  modules(false); mark(5);
  // 6 — comb busbars of the phase, jumper between rails
  const copper=M(0xb87333,{metalness:.6,roughness:.4}), combs=[];
  rows.forEach((row,ri)=>{ const y=yRow(ri); let x=X0, first=null, last=null; const fed=[];
    row.forEach(m=>{ const cx=x+m.w*MW/2; x+=m.w*MW; if(m.empty||m.t==='Q0'||m.t==='Wh') return; if(m.t==='KV1'){ first=cx; return; } first=first??cx; last=cx; if(m.g!==undefined) fed.push(m.g); });
    if(first!==null&&last!==null&&last>=first){ const cb=box(last-first+20,4,6,ri?M(0x85503a):copper,(first+last)/2,y+47,-BD/2+60); cb.rel=fed; cb.role='comb';
      cb.userData={t:'Распределение фазы, рейка '+(ri+1),l:'Условная связь питания групп '+fed.map(g=>'Л'+g).join(', ')+'. Для аппаратов разных серий электрик подбирает распределительный блок и отдельные соединения.'}; combs.push({x:first-6,y:y+47,bar:cb});
      if(ri>0){
        const branch=fed.filter(id=>GROUPS.find(g=>g.id===id).rcbo);
        const neutral=box(last-first+20,4,5,M(0x30669c),(first+last)/2,y+58,-14);
        neutral.role='supplyN';neutral.rel=branch;
        neutral.userData={t:'Распределение N',l:'Нейтраль до дифавтоматов этого ряда. Выход N каждого аппарата остаётся отдельным.'};
        const tap=hN(3+ri),side=-133+ri*4;
        const nfeed=tubeAlong([[tap,yN+4,-30],[tap,yN+23,-30],[side,yN+23,-30],[side,y+58,-30],[first-6,y+58,-30],[first-6,y+58,-14]],1.7,M(0x316bb1));
        nfeed.role='supplyN';nfeed.rel=branch;nfeed.userData=neutral.userData;
        for(const id of fed){
          const g=GROUPS.find(item=>item.id===id),px=modPos[id].x;
          const lx=px-(g.product?.width??0)/4,nx=px+(g.product?.width??0)/4;
          const top=y+(g.product?.height??86)/2;
          const addContact=(x,z,barY,role,pole,mat)=>{
            const info={t:'Л'+id+' · вход '+pole,l:pole==='L'?'Коричневый отвод соединяет распределитель фазы с входом L аппарата.':'Синий отвод соединяет распределитель нейтрали с входом N дифавтомата.'};
            const pin=tubeAlong([[x,barY,z],[x,top+.4,z]],1.45,mat);
            const port=box(6,1,5,dark,x,top+.35,z);
            for(const mesh of [pin,port]){mesh.role=role;mesh.rel=[id];mesh.userData=info;}
          };
          addContact(lx,0,y+47,'comb','L',M(0x865233));
          if(g.rcbo)addContact(nx,-14,y+58,'supplyN','N',M(0x316bb1));
        }
      }
      if(ri===0){
        cb.role='feed';cb.userData={t:'Гребёнка вводного ряда',l:'Фаза со счётчика питает KV1 и параллельную ветвь FV1.'};
        for(const id of ['KV1','FV1']){
          const pos=modPos[id],tooth=box(4,7,4,copper,pos.x,pos.y+44,-BD/2+60);
          tooth.device=id;tooth.userData={t:id+' · вход фазы',l:'Соединение верхней гребёнки с аппаратом.'};
          inputLink([id],[cb,tooth]);
        }
      }
    }
  });
  const xJ=X0-14, zW=-BD/2+60;
  if(combs.length>1){
    const relay=modPos.KV1,first=combs[1];
    const out=tubeAlong([[relay.x,relay.y-42,zW],[relay.x,relay.y-51,zW],[xJ,relay.y-51,zW],[xJ,first.y,zW],[first.x,first.y,zW]],2.6,M(0x8b4a1c));
    out.userData={t:'Выход KV1',l:'От реле напряжения к гребёнке первого ряда групповых аппаратов.'};
    inputLink(['KV1'],[out,first.bar]);
  }
  for(let i=2;i<combs.length;i++) tubeAlong([[combs[i-1].x,combs[i-1].y,zW],[xJ,combs[i-1].y,zW],[xJ,combs[i].y,zW],[combs[i].x,combs[i].y,zW]],2.6,M(0x8b4a1c));
  mark(6);
  // 7 — cables. Sheath ends 2 cm inside the top duct; cores run in the ducts and leave them through the slots:
  // L and N to the bottom terminals of their breaker (one height per line, the leftmost breaker lowest — no crossings),
  // PE and the N of plain breakers along the bottom duct up into their bus holes.
  const zC=-BD/2+30;
  const peBand=document.createElement('canvas');peBand.width=8;peBand.height=64;
  const paint=peBand.getContext('2d');
  paint.fillStyle='#298544';paint.fillRect(0,0,8,64);
  paint.fillStyle='#e7ce45';paint.fillRect(0,7,8,13);paint.fillRect(0,39,8,13);
  const LC=M(0x8b4a1c), NC=M(0x1f62d6), PC=M(0xffffff,{map:new T.CanvasTexture(peBand)});
  // Функциональные входы и выходы эскизного счётчика без заводской нумерации.
  const wh=modPos.Wh,inlet=modPos.Q0, bankY=wh.y-35, contactZ=BD/2-22;
  for(const [i,way] of meterWays.entries()){
    const x=wh.x+(i-1.5)*24, laneY=wh.y-51-i*8, z=18-i*6;
    const start=[x,bankY-6,contactZ], path=[start,[x,laneY,contactZ],[x,laneY,z]];
    if(way.peer==='Q0'){
      const dest=inlet.x+(i===0?-8:8);
      path.push([dest,laneY,z],[dest,inlet.y-42,z]);
    }else if(way.peer==='feed'){
      const bus=combs[0],side=X0-9;
      path.push([side,laneY,z],[side,bus.y,z],[bus.x,bus.y,z],[bus.x,bus.y,zW]);
    }else{
      const side=-BW/2+14;
      path.push([side,laneY,z],[side,yN+17,z],[hN(0),yN+17,z],[hN(0),yN+17,zC],[hN(0),yN+4,zC]);
    }
    const wire=tubeAlong(path,2.1,i<2?LC:NC,5);
    const socket=box(22,15,10,dark,x,bankY,contactZ-2);
    const c=document.createElement('canvas');c.width=160;c.height=80;
    const ctx=c.getContext('2d');ctx.fillStyle=i<2?'#81472f':'#245a89';ctx.fillRect(0,0,160,80);
    ctx.fillStyle='#fff';ctx.font='bold 38px sans-serif';ctx.textAlign='center';ctx.fillText(way.label,80,52);
    const label=new T.Mesh(new T.PlaneGeometry(22,12),new T.MeshBasicMaterial({map:new T.CanvasTexture(c)}));
    label.position.set(x,bankY,contactZ+3.2);root.add(label);
    for(const part of [wire,socket,label]){
      part.meterWay=i;part.userData={t:'Счётчик · '+way.label,l:way.note};pick.push(part);
    }
    if(way.peer==='Q0'||way.peer==='feed'){
      inputLink(way.peer==='Q0'?['Q0']:['KV1','FV1'],[wire,socket,label],['Wh']);
    }
    way.terminal=socket;way.wire=wire;
  }
  const fv=modPos.FV1,peTap=hPE(peHoles-1);
  // Условный путь за рейками. Отдельное место на PE сохраняется на обоих этапах дома.
  const backZ=-BD/2+12;
  const fvEarth=tubeAlong([[fv.x,fv.y-42,15],[fv.x,fv.y-54,15],[fv.x,fv.y-54,backZ],
    [fv.x,yPE+18,backZ],[peTap,yPE+18,backZ],[peTap,yPE+18,zC],[peTap,yPE+4,zC]],2.4,PC);
  fvEarth.userData={t:'FV1 · защитный проводник',l:'Связь УЗИП с шиной PE. Расположение клемм и маршрут в монтажном проекте зависят от выбранных аппаратов.'};
  inputLink(['FV1'],[fvEarth,busPE]);
  const rowOf=g=>rows.findIndex(r=>r.some(m=>m.g===g.id)), ex={}, byRow={};
  C.forEach(g=>{ if(modPos[g.id]) (byRow[rowOf(g)]=byRow[rowOf(g)]||[]).push(g); });
  Object.values(byRow).forEach(list=>{ let y=null; list.slice().sort((a,b)=>modPos[b.id].x-modPos[a.id].x).forEach(g=>{ y=y??modPos[g.id].y-50; ex[g.id]=y; y-=g.stub?10:5.4; }); });   // a spare line hangs below its own horizontals, the next line passes under it
  let nN=1, nP=peHoles-2;
  C.forEach((g,i)=>{ const p=modPos[g.id]; if(!p) return; const {x,z}=ports[g.id], thin=/1,5/.test(g.c), rc=thin?1.45:1.6, rs=thin?4.2:4.8, yk=ex[g.id];
    const yS=BH/2-16, yl=BH/2-23-(i%5)*4.3;
    const laneX=k=>rearBundle?(i-7)*4.6:xR0+5+(i%5)*4.6+k*.28;
    const laneZ=k=>rearBundle?-50+k*5:-17+(Math.floor(i/5)*3+k)*4.5;
    const sh=tubeAlong([[x,BH/2+4,z],[x,yS,z]],rs,M(hue(g.id)),undefined,true);
    sh.rel=[g.id]; sh.role='sheath'; sh.userData={t:'Кабель Л'+g.id+' в оболочке', l:g.n+' · '+g.c+'. '+(g.stub?'Три жилы оканчиваются изолированным заделом.':g.rcbo?'Коричневая L и синяя N идут к QFD'+g.id+', жёлто-зелёная PE — на защитную шину.':'Коричневая L идёт к QF'+g.id+', синяя N — на шину нейтрали, жёлто-зелёная PE — на защитную шину.')}; pick.push(sh);
    const core=(pts,mat,kind,t,l)=>{ const c=tubeAlong(pts,rc,mat,5); c.rel=[g.id]; c.role='core'; c.kind=kind; c.userData={t:'Л'+g.id+' · '+t,l}; pick.push(c); return c; };
    const top=(dx,dz,xe,ze)=>[[x+dx,yS+2,z+dz],[x+dx,yl-dz,z+dz],[x+dx,yl-dz,ze],[xe,yl-dz,ze]];
    if(g.stub){
      // spare line: the cores leave the duct under their empty place, hang down, every end in a cap; a tag on a tie
      const capM=M(0x22262c,{roughness:.5}), zs=8, yE=yk-2*3.6-18;
      [[LC,'L',-1.8,1],[PC,'PE',0,-2.1],[NC,'N',1.8,1]].forEach(([mt,k,dx,dz],o)=>{ const yo=yk-o*3.6, xc=p.x-4+o*4;
        core([...top(dx,dz,laneX(o),laneZ(o)),[laneX(o),yo,laneZ(o)],[xc,yo,laneZ(o)],[xc,yo,zs],[xc,yE,zs]],mt,k,'жила '+k+' (задел)','Конец изолирован колпачком и подписан, к клеммам и шинам не подключён');
        const cap=new T.Mesh(new T.CylinderGeometry(rc+.8,rc+.5,6,14),capM); cap.position.set(xc,yE-2,zs); root.add(cap); cap.rel=[g.id]; cap.role='core'; cap.kind=k;
        cap.userData={t:'Л'+g.id+' · колпачок на жиле '+k,l:'Изолирующий колпачок: жила не подключена, пока не появится детская'}; pick.push(cap); });
      const tie=new T.Mesh(new T.TorusGeometry(6.6,.55,8,28),dark); tie.rotation.x=Math.PI/2; tie.position.set(p.x,yE+10,zs); root.add(tie); tie.rel=[g.id]; tie.role='core';
      const tc=document.createElement('canvas'); tc.width=256; tc.height=96; const tg=tc.getContext('2d');
      tg.fillStyle='#fffbe6'; tg.fillRect(0,0,256,96); tg.fillStyle=hexOf(hue(g.id)); tg.fillRect(0,0,14,96);
      tg.fillStyle='#22262c'; tg.textAlign='center'; tg.font='700 40px system-ui,sans-serif'; tg.fillText('Л'+g.id,135,42); tg.font='500 26px system-ui,sans-serif'; tg.fillText('задел',135,78);
      const tagM=new T.MeshStandardMaterial({map:new T.CanvasTexture(tc),roughness:.7}), tagE=M(0xfffbe6);
      const tag=new T.Mesh(new T.BoxGeometry(16,6,.8),[tagE,tagE,tagE,tagE,tagM,tagE]); tag.position.set(p.x,yE+2,zs+7.4); root.add(tag);
      tag.rel=[g.id]; tag.role='core'; tag.userData={t:'Л'+g.id+' · бирка задела',l:g.n+' — кабель '+g.c+' проложен, концы изолированы. При пристройке — дифавтомат C16 30 мА тип A на свободное место'}; pick.push(tag);
      tubeAlong([[p.x,yE+10,zs+6.6],[p.x,yE+5,zs+7.4]],.35,M(0x9aa0a6)).rel=[g.id];
      return;
    }
    const rcd=g.rcd!=='—', zL=laneZ(0), zN=laneZ(1), zP=laneZ(2);
    const phaseX=p.x-(g.product?.width??0)/4,neutralX=p.x+(g.product?.width??0)/4;
    core([...top(-1.8,1,laneX(0),zL),[laneX(0),yk,zL],[phaseX,yk,zL],[phaseX,yk,0],[phaseX,p.y-42,0]],LC,'L','фаза L','В нижнюю клемму '+(rcd?'дифавтомата':'автомата')+' линии; сверху фаза приходит с гребёнки');
    if(rcd) core([...top(1.8,1,laneX(1),zN),[laneX(1),yk-2,zN],[neutralX,yk-2,zN],[neutralX,yk-2,0],[neutralX,p.y-42,0]],NC,'N','ноль N','Только в нижнюю клемму N этого же дифавтомата — не на общую шину N и не к нулю другой линии');
    else { const bx=hN(nN++); core([...top(1.8,1,laneX(1),zN),[laneX(1),(yB0+yB1)/2,zN],[bx,(yB0+yB1)/2,zN],[bx,(yB0+yB1)/2,zC],[bx,yN-5,zC]],NC,'N','ноль N','На шину N — у обычного автомата ноль общий'); }
    const bx=hPE(nP--); core([...top(0,-2.1,laneX(2),zP),[laneX(2),(yB0+yB1)/2,zP],[bx,(yB0+yB1)/2,zP],[bx,(yB0+yB1)/2,zC],[bx,yPE-5,zC]],PC,'PE','земля PE','На шину PE снизу, по одному проводу в отверстие');
  });
  const q0=modPos.Q0;
  const splitY=BH/2-24;
  const jacket=tubeAlong([[xIn,BH/2,zIn],[xIn,splitY,zIn]],13,dark,0,true);
  jacket.userData=inTube.userData;
  const entryDetail=[jacket];
  if(q0){
    for(const [side,kind,mat] of [[-1,'L',LC],[1,'N',NC]]){
      const startX=xIn+side*4.5,terminalX=q0.x+side*8,terminalZ=14;
      const bendY=q0.y+(side<0?61:71);
      const core=tubeAlong([[startX,splitY+.4,zIn],[startX,bendY,zIn],
        [terminalX,bendY,zIn],[terminalX,bendY,terminalZ],[terminalX,q0.y+42,terminalZ]],2.8,mat,6);
      core.userData={t:'Ввод Q0 · '+kind,l:kind==='L'?'Коричневая фазная жила выходит из общей оболочки и приходит на вход Q0.':'Синяя нейтральная жила того же кабеля приходит на второй вход Q0.'};
      const tag=box(12,9,2,mat,terminalX,q0.y+36,BD/2-28);
      const c=document.createElement('canvas');c.width=c.height=64;
      const ctx=c.getContext('2d');ctx.fillStyle=kind==='L'?'#844424':'#245b97';ctx.fillRect(0,0,64,64);
      ctx.fillStyle='white';ctx.font='bold 48px sans-serif';ctx.textAlign='center';ctx.fillText(kind,32,49);
      const letter=new T.Mesh(new T.PlaneGeometry(11,8),new T.MeshBasicMaterial({map:new T.CanvasTexture(c)}));
      letter.position.copy(tag.position);letter.position.z+=1.2;root.add(letter);
      tag.userData=letter.userData=core.userData;
      entryDetail.push(core,tag,letter);
      inputLink(['Q0'],[inTube,jacket,core,tag,letter]);
    }
    const sl=tubeAlong([[earthX,-BH/2-170,bottomZ],[earthX,-BH/2-2,bottomZ]],9.5,M(0x9aa0a6,{roughness:.8}),undefined,true);
    sl.userData={t:'Металлорукав провода заземления',l:'Снизу, из подполья вверх в перегородке до щита'}; pick.push(sl);
    const gr=new T.Mesh(new T.CylinderGeometry(11,11,8,20),dark); gr.position.set(earthX,-BH/2+1,bottomZ); root.add(gr);
    const gw=tubeAlong([[earthX,-BH/2-8,bottomZ],[earthX,-BH/2+12,bottomZ],[hPE(0),-BH/2+12,bottomZ],[hPE(0),yPE-5,zC]],2.8,PC,8); gw.role='gnd';
    gw.userData={t:'Проводник заземления',l:'Трасса к заземлителю намечена через восточную стену. Исполнение ввода и присоединение уточняют по техническим условиям.'};
    gr.userData=gw.userData; pick.push(gw,gr); }
  mark(7);
  // 8 — front cover and door
  const fz=BD/2-25,cov=M(0xc7cacf), cw=cabinetSpec.coverWidth,ch=cabinetSpec.coverHeight;
  const aperture=220, side=(cw-aperture)/2;
  const strip=(top,bottom)=>box(aperture,top-bottom,1.5,cov,0,(top+bottom)/2,fz);
  strip(ch/2,yRow(0)+23);
  for(let i=0;i<NR-1;i++)strip(yRow(i)-23,yRow(i+1)+23);
  strip(yRow(NR-1)-23,-ch/2);
  for(const sign of [-1,1]){
    box(side,ch,1.5,cov,sign*(aperture+side)/2,0,fz);
    for(const y of [-ch/2+11,ch/2-11]){
      const screw=new T.Mesh(new T.CylinderGeometry(3.8,3.8,2,16),dark);
      screw.rotation.x=Math.PI/2;screw.position.set(sign*(cw/2-7),y,fz+1);root.add(screw);
    }
  }
  rows.forEach((row,i)=>{
    let used=0;
    for(const m of row){
      if(m.empty)box(m.w*MW-1,45,2,cov,X0+(used+m.w/2)*MW,yRow(i),fz+1);
      used+=m.w;
    }
    const free=12-used;
    if(free>0)box(free*MW,45,2,cov,X0+(used+free/2)*MW,yRow(i),fz+1);
  });
  // Глухая стальная дверь с замком слева и петлями справа.
  const hinge=new T.Group();hinge.position.set(BW/2-3,0,BD/2-2);root.add(hinge);
  const door=new T.Group();hinge.add(door);
  box(BW-12,BH-12,3,M(0xcacbcb),-(BW-6)/2,0,0,door);
  for(const sign of [-1,1]){
    box(BW,5,5,grey,0,sign*(BH/2-2.5),BD/2-3);
    box(5,BH-10,5,grey,sign*(BW/2-2.5),0,BD/2-3);
  }
  const lock=new T.Mesh(new T.CylinderGeometry(9,9,5,28),dark);
  lock.rotation.x=Math.PI/2;lock.position.set(-BW+33,0,3);door.add(lock);
  box(2,8,1,metal,-BW+33,0,6,door);
  let doorOpen=true, doorAng=1.95, doorTarget=1.95; hinge.rotation.y=doorAng;
  mark(8);
  pick.forEach(o=>{ if(o.userData&&o.userData.t) o.userData.st=o.stage; });
  root.traverse(o=>{ if(o.userData&&o.userData.t&&!pick.includes(o)) pick.push(o); });

  // camera orbit
  const D0=Math.max(BW,BH)*2.25, target=new T.Vector3(0,22,0);
  function resize(){ const w=host.clientWidth, h=host.clientHeight; if(!w||!h) return; ren.setSize(w,h,false); cam.aspect=w/h; cam.zoom=Math.min(1,cam.aspect*1.25); cam.updateProjectionMatrix(); }
  new ResizeObserver(resize).observe(host); resize();
  const nv=NAV3D({host,cam,target,home:{rx:-.10,ry:-.22,dist:D0},dMin:D0*.04,dMax:D0*2.5,rxMin:-1.5,rxMax:1.2,inspection:true,onReset:()=>{if(focused)setStage(stage)},onClick:e=>hit(e),
    pickables:()=>pick.filter(o=>o.visible),
    views:{front:{rx:0,ry:0,dist:D0*1.15,t:target},top:{rx:-1.45,ry:0,dist:D0*1.3,t:target},side:{rx:-.05,ry:Math.PI/2,dist:D0}}});
  const ray=new T.Raycaster(), info=document.getElementById('s3dinfo');
  const allMesh=[]; root.traverse(o=>{ if(o.isMesh||o.isLineSegments) allMesh.push(o); });
  allMesh.forEach(o=>(Array.isArray(o.material)?o.material:[o.material]).forEach(mt=>{ mt.userData.op=mt.opacity; mt.userData.tr=mt.transparent; }));
  const occluders=allMesh.filter(o=>o.isMesh&&(o.stage===1||o.stage===8));
  const has=(o,g)=>o.rel&&o.rel.includes(g);
  function related(o){
    const S=new Set([o]);
    if(o.device==='Wh'||o.meterWay!==undefined){
      const whole=o.meterWay===undefined;
      const peers=whole?meterWays.map(w=>w.peer):[meterWays[o.meterWay].peer];
      allMesh.forEach(x=>{
        if(x.device==='Wh'||(x.meterWay!==undefined&&(whole||x.meterWay===o.meterWay))||peers.includes(x.device)||peers.includes(x.role))S.add(x);
      });
    } else if(o.role==='core'){ const g=o.rel[0];
      allMesh.forEach(x=>{ if(has(x,g)&&['sheath','gland','pipe'].includes(x.role)) S.add(x); });
      const G=H.GROUPS.find(q=>q.id===g), rcd=G&&G.rcd!=='—';
      if(G?.stub){
        allMesh.forEach(x=>{if(has(x,g)&&x.role==='core'&&x.kind===o.kind)S.add(x)});
        return S;
      }
      if(o.kind==='L') allMesh.forEach(x=>{ if(has(x,g)&&(x.role==='module'||x.role==='comb')) S.add(x); });
      if(o.kind==='N') allMesh.forEach(x=>{ if(rcd?(has(x,g)&&x.role==='module'):x.role==='busN') S.add(x); });
      if(o.kind==='PE') allMesh.forEach(x=>{ if(x.role==='busPE') S.add(x); });
    } else if(o.role==='busN'||o.role==='busPE'){
      const k=o.role==='busN'?'N':'PE'; allMesh.forEach(x=>{ if(x.role==='core'&&x.kind===k&&x.visible){const g=GROUPS.find(g=>has(x,g.id));if(g&&!g.stub&&(k==='PE'||!g.rcbo))S.add(x);} if(x.role===o.role) S.add(x); });
      allMesh.forEach(x=>{ if(k==='PE'&&x.role==='gnd') S.add(x); });
    } else if(['comb','supplyN'].includes(o.role)&&o.rel?.length){
      const neutral=o.role==='supplyN';
      allMesh.forEach(x=>{
        const sameGroup=x.rel?.some(id=>o.rel.includes(id));
        if((sameGroup&&(x.role===o.role||x.role==='module'))||(neutral&&x.role==='busN'))S.add(x);
      });
    } else if(o.rel&&o.rel.length){
      allMesh.forEach(x=>{ if(x.rel&&x.rel.some(g=>o.rel.includes(g))) S.add(x); });
      if(o.role!=='comb') allMesh.forEach(x=>{ if(x.role==='core'&&o.rel.includes(x.rel[0])&&x.kind!=='L'){ const G=H.GROUPS.find(q=>q.id===x.rel[0]);
        if(G?.stub)return;
        if(x.kind==='PE') allMesh.forEach(b=>{ if(b.role==='busPE') S.add(b); });
        if(x.kind==='N'&&G&&G.rcd==='—') allMesh.forEach(b=>{ if(b.role==='busN') S.add(b); }); } });
    } else if(o.device){allMesh.forEach(x=>{if(x.device===o.device)S.add(x)})}
    for(const link of inputLinks){
      if(!link.devices.includes(o.device)&&!link.parts.includes(o))continue;
      for(const part of link.parts)S.add(part);
      const onConductor=link.parts.includes(o);
      for(const x of allMesh)if((onConductor&&link.devices.includes(x.device))||link.ends.includes(x.device))S.add(x);
    }
    return S;
  }
  let focused=null;
  function setFocus(S){ focused=S;const toggle=document.getElementById('s3d-bundle');toggle.setAttribute('aria-pressed',String(!!S?.bundle));toggle.textContent=S?.bundle?'Вернуть корпус':'Рассмотреть жгут';
    allMesh.forEach(o=>{ const on=!S||S.has(o)||(o.parent&&o.parent!==root&&(!o.isCap||S.has(o.parent)));
      (Array.isArray(o.material)?o.material:[o.material]).forEach(mt=>{ if(on){ mt.opacity=mt.userData.op; mt.transparent=mt.userData.tr; mt.depthWrite=true; }
        else { mt.transparent=true; mt.opacity=Math.min(mt.userData.op,.07); mt.depthWrite=false; } mt.needsUpdate=true; }); }); }
  function hit(e){ const r=host.getBoundingClientRect(); const v=new T.Vector2((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1);
    ray.setFromCamera(v,cam);
    const vis=pick.filter(o=>o.visible&&(!focused||focused.has(o)));
    const h=ray.intersectObjects(vis,false)[0]||(focused&&ray.intersectObjects(pick.filter(o=>o.visible),false)[0]);
    // Корпус и закрытая дверца перекрывают выбор скрытых за ними аппаратов.
    if(h&&!focused?.bundle){const cover=ray.intersectObjects(occluders.filter(o=>o.visible),false)[0];
      if(cover&&cover.distance<h.distance-.1){window.clearCabinetSelection();return}
    }
    if(!h){window.clearCabinetSelection();return}
    selectPart(h.object,h.point);
  }
  function fitParts(parts){
    const bounds=new T.Box3();
    for(const part of parts)bounds.expandByObject(part);
    const sphere=bounds.getBoundingSphere(new T.Sphere());
    const halfAngle=Math.atan(Math.tan(T.MathUtils.degToRad(cam.getEffectiveFOV()/2))*Math.min(cam.aspect,1));
    nv.go({rx:-.06,ry:-.10,t:sphere.center,dist:sphere.radius*1.25/Math.sin(halfAngle)});
  }
  function selectPart(o,hitPoint,close=false){
    const meter=o.device==='Wh'||o.meterWay!==undefined;
    const inputDevice=INPUT.has(o.device)&&!meter;
    if((meter||inputDevice||o===inTube)&&stage!==7)setStage(7);

    const S=related(o);
    setFocus(S);
    // Длинный провод вращается вокруг места щелчка, аппарат — вокруг своего корпуса.
    let center;
    if(o.geometry.type==='TubeGeometry'&&hitPoint)center=hitPoint;
    else if(o.device&&modPos[o.device])center=new T.Vector3(modPos[o.device].x,modPos[o.device].y,4);
    else center=new T.Box3().setFromObject(o).getCenter(new T.Vector3());
    nv.focusAt(center);
    if(close)nv.go({rx:-.07,ry:-.08,dist:Math.min(nv.goal.dist,D0*.32),t:center});

    info.innerHTML=`<span><b>${esc(o.userData.t)}</b> — ${esc(o.userData.l)}${S?' <span class="hint">Остальное приглушено — нажмите на пустое место, чтобы вернуть.</span>':''}</span>`;
    if(['comb','supplyN'].includes(o.role)){
      const detail=document.createElement('button');detail.type='button';detail.className='btn';detail.textContent='Схема L и N';
      detail.onclick=()=>document.getElementById('distribution-detail').showModal();info.prepend(detail);
    }
    if(o.userData.product){
      const product=o.userData.product,link=document.createElement('a');link.href=product.url;link.target='_blank';link.rel='noopener';
      link.textContent=product.store+' · '+product.sku;info.appendChild(link);
      const ozon=link.cloneNode(false);ozon.href=productMarket(product);ozon.textContent='Поиск на Ozon';info.appendChild(ozon);
    }
    if(meter){
      const controls=document.createElement('div');controls.className='meter-paths';
      for(const [i,way] of meterWays.entries()){
        const button=document.createElement('button');button.type='button';button.className='btn';
        button.textContent=way.label;button.setAttribute('aria-pressed',String(i===o.meterWay));
        button.onclick=()=>{selectPart(way.terminal);info.querySelector('[aria-pressed="true"]').focus({preventScroll:true})};
        controls.appendChild(button);
      }
      if(o.meterWay!==undefined){
        const fit=document.createElement('button');fit.type='button';fit.className='btn';fit.textContent='Вся жила';
        fit.onclick=()=>fitParts([meterWays[o.meterWay].wire]);
        controls.appendChild(fit);
      }
      info.prepend(controls);
    }else if(inputDevice){
      const fit=document.createElement('button');fit.type='button';fit.className='btn';fit.textContent='Все соединения '+o.device;
      fit.onclick=()=>fitParts(S);info.prepend(fit);
    }else if(stage===7)addLinePicker(o.userData.site?.id??(o.rel?.length===1?o.rel[0]:0));
    const line=o.rel?.length===1&&o.rel[0];
    if(line){
      const group=GROUPS.find(g=>g.id===line);
      if(group?.product&&!group.stub&&o.role!=='module'){
        const component=pick.find(m=>m.role==='module'&&m.device==='QFD'+line);
        const show=document.createElement('button');show.type='button';show.className='btn';
        show.textContent='QFD'+line+' · '+group.product.series;
        show.onclick=()=>selectPart(component,null,true);info.appendChild(show);
      }
      const route=document.createElement('button'); route.type='button';route.className='btn';route.textContent='Показать трассу Л'+line;
      route.onclick=()=>{parent.postMessage({cabinet:'line',line},'*')};info.appendChild(route);
    } }
  function addLinePicker(active=0){
    const select=document.createElement('select');
    select.className='btn';select.setAttribute('aria-label','Выбрать линию щита');
    select.add(new Option('Все линии','0'));
    for(const g of C)select.add(new Option(typ('Л'+g.id+' · '+g.n+(g.stub?' (задел)':'')),String(g.id)));
    select.add(new Option('Л'+siteSupply.id+' · '+siteSupply.name+' (фасад)',String(siteSupply.id)));
    select.value=String(active);
    select.onchange=()=>{
      const cable=pick.find(o=>o.role==='sheath'&&has(o,Number(select.value)));
      const part=cable||pick.findLast(o=>o.device==='site'+select.value);
      if(part)selectPart(part);else setStage(7);
    };
    info.appendChild(select);
  }
  window.clearCabinetSelection=()=>{if(focused){setStage(stage);nv.go(nv.home)}};
  window.addEventListener('message',e=>{if(e.source===parent&&e.data?.cabinet==='clear')window.clearCabinetSelection()});
  document.addEventListener('click',e=>{if(!host.contains(e.target)&&!e.target.closest('button,a,select,option,dialog'))window.clearCabinetSelection()});
  const btn=id=>document.getElementById(id);
  function inspectBundle(){
    setStage(7);
    const wires=new Set(allMesh.filter(o=>['core','sheath','gland','busPE','busN'].includes(o.role)));
    wires.bundle=true;setFocus(wires);
    nv.go({rx:-.08,ry:rearBundle?Math.PI*.82:.48,dist:D0*1.16,t:new T.Vector3(0,32,-22)});
  }
  btn('s3d-bundle').onclick=()=>{if(focused?.bundle){setStage(7);nv.go(nv.home)}else inspectBundle()};
  btn('s3d-door').onclick=()=>{window.clearCabinetSelection(); if(stage===7)setStage(8); doorOpen=!doorOpen; doorTarget=doorOpen?1.95:0; btn('s3d-door').textContent=doorOpen?'Закрыть дверцу':'Открыть дверцу'; };
  const STAGES=[
    ['Корпус','Щит на южной стене прихожей 2, западнее арки.'],
    ['Вводы','Металлорукава и вводной кабель показаны у верхней стенки корпуса.'],
    ['Рейки и шины','Внутри видны DIN-рейки, кабель-каналы и две отдельные шины — рабочая N и защитная PE.'],
    ['Вводные аппараты','На верхней рейке расположены Q0, реле напряжения KV1, УЗИП FV1 и счётчик. Состав вводного узла уточняется по техническим условиям.'],
    ['Автоматы линий','QF1 питает кухню и прихожую 2, QF2 — спальную группу. QFD15 защищает общую линию света ванной, прихожей 1 и фонаря у входа. Допустимость объединения подтвердить до монтажа. Номиналы новых аппаратов уточняются по расчёту.'],
    ['Распределение','Распределение по рядам условно. Для разных серий аппаратов нужны проверенные изготовителями соединения.'],
    ['Путь жил',rearBundle?'Жгут проходит внутри щита за рейками. Выберите линию, чтобы проследить выход к клемме. Геометрия требует проверки по фактическому зазору.':'Под верхними вводами жилы расходятся и поворачивают в правый канал. Щёлкните по жиле, чтобы проследить её до аппарата или шины.'],
    ['Крышка и дверца','Откройте дверцу для осмотра аппаратов. Этап 7 показывает проводку со снятой лицевой панелью.'],
  ];
  let stage=8;
  const steps=document.createElement('div'); steps.className='s3d-steps';
  steps.innerHTML='<button class="btn" type="button" data-s="prev" aria-label="Предыдущий этап">‹</button>'+STAGES.map((st,i)=>`<button class="btn" type="button" data-s="${i+1}" title="${esc(st[0])}">${i+1}</button>`).join('')+'<button class="btn" type="button" data-s="next" aria-label="Следующий этап">›</button>';
  host.appendChild(steps);
  function setStage(n){ stage=Math.max(1,Math.min(8,n)); if(focused){setFocus(null);nv.clearPivot();nv.go(nv.home)}
    root.traverse(o=>{ if(o.stage===undefined) return; o.visible=o.stage<=stage;
      (Array.isArray(o.material)?o.material:[o.material]).forEach(mt=>{ if(mt.emissive){ mt.emissive.setHex(o.stage===stage&&stage<7?0x2950c2:0x000000); mt.emissiveIntensity=.35; } }); });
    hinge.visible=stage>=8;btn('s3d-door').disabled=stage<7;
    btn('s3d-wires').setAttribute('aria-pressed',String(stage===7));btn('s3d-wires').classList.toggle('on',stage===7);
    steps.querySelectorAll('[data-s]').forEach(b=>b.classList.toggle('on',b.dataset.s==String(stage)));
    const st=STAGES[stage-1]; info.innerHTML=`<span><b>Этап ${stage} из 8 · ${esc(st[0])}.</b> ${esc(st[1])} <span class="hint">${stage<7?'Синим подсвечены добавленные детали.':''}</span></span>`; if(stage===7)addLinePicker(); }
  steps.addEventListener('click',e=>{ const b=e.target.closest('[data-s]'); if(!b) return; const v=b.dataset.s; setStage(v==='prev'?stage-1:v==='next'?stage+1:+v);
    if(stage<8&&doorOpen===false){ doorOpen=true; doorTarget=1.95; btn('s3d-door').textContent='Закрыть дверцу'; } });
  btn('s3d-entry').onclick=()=>{
    if(stage!==7)setStage(7);
    selectPart(jacket);
    fitParts(entryDetail);
  };
  btn('s3d-meter').onclick=()=>selectPart(meterFace,null,true);
  btn('s3d-wires').onclick=()=>{setStage(stage===7?8:7)};
  setStage(7);
  if(rearBundle)inspectBundle();
  let frame,lastDraw=performance.now();
  addEventListener('pagehide',()=>{cancelAnimationFrame(frame);ren.dispose();ren.forceContextLoss()},{once:true});
  (function loop(){ frame=requestAnimationFrame(loop); if(!host.offsetParent) return;
    const now=performance.now(),elapsed=(now-lastDraw)/1000;lastDraw=now;
    doorAng+=(doorTarget-doorAng)*(1-Math.exp(-9*elapsed)); hinge.rotation.y=doorAng; nv.update(); ren.render(scene,cam); })();
}

try{build()}catch(error){
 console.error(error);
 host.replaceChildren();
 const message=document.createElement('p');message.className='fallback';message.textContent='Для объёмного вида требуется WebGL. Раскладка всех аппаратов доступна на схеме реек.';
 const button=document.createElement('button');button.className='btn';button.textContent='Открыть рейки щита';
 button.onclick=()=>parent.postMessage({cabinet:'rails'},'*');
 message.append(' ',button);host.appendChild(message);
}
