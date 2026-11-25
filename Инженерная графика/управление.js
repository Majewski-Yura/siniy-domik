function engRefresh(){
 if(refreshWaterVolume())return;
 const active=document.activeElement;
 const id=active?.id,attr=active&&[...active.attributes].find(a=>a.name.startsWith('data-'));
 render();
 if(id)document.getElementById(id)?.focus({preventScroll:true});
 else if(attr)document.querySelector('['+attr.name+'="'+CSS.escape(attr.value)+'"]')?.focus({preventScroll:true});
}
function pickPipe(id){
 pipeFocus=pipeFocus===id?'':id;engRefresh();
}
document.addEventListener('click',e=>{
 const edition=e.target.closest('[data-pipe-edition]');
 if(edition){pipeEdition=edition.dataset.pipeEdition;history.replaceState(null,'',modeHash());engRefresh();return}
 const side=e.target.closest('[data-photo-side]');
 if(side){studioWall(interiorWall?.room??visualRoom,+side.dataset.photoSide);return}
 const frame=document.getElementById('cabinet-scene');
 if(frame&&!e.target.closest('button,a,input,select,textarea,label,[role="button"]'))frame.contentWindow?.postMessage({cabinet:'clear'},'*');
 const el=e.target.closest('[data-pipe-id],[data-studio],[data-clear-pipe]');
 if(!el)return;
 if(el.hasAttribute('data-clear-pipe'))pickPipe('');
 if(el.dataset.pipeId)pickPipe(el.dataset.pipeId);
 if(el.dataset.studio==='back'){selectInteriorRoom(visualRoom);return}
});
document.addEventListener('change',e=>{
 const t=e.target;
 if(t.hasAttribute('data-water-labels')){waterLabels=t.checked;engRefresh();return}
 if(t.hasAttribute('data-pipe-layer')){if(t.checked)pipeFilter.add(t.dataset.pipeLayer);else pipeFilter.delete(t.dataset.pipeLayer);const n=hydraulicModel().nodes.get(pipeFocus);if(n&&(![...n.layers].some(l=>pipeFilter.has(l))||waterFocusLayer&&!pipeFilter.has(waterFocusLayer))){pipeFocus='';waterFocusLayer=''}engRefresh()}
 if(t.dataset.pipeToggle){if(t.dataset.pipeToggle==='house')pipeHouse=t.checked;else pipeInsulation=t.checked;engRefresh()}
 if(t.hasAttribute('data-pipe-focus')){pipeFocus=t.value;waterFocusLayer='';engRefresh()}
});
document.addEventListener('keydown',e=>{
 if((e.key==='Enter'||e.key===' ')&&e.target.matches('[data-pipe-id]')){e.preventDefault();pickPipe(e.target.dataset.pipeId)}
});

window.addEventListener('message',event=>{
 const frame=document.getElementById('cabinet-scene');
 if(!frame||event.source!==frame.contentWindow)return;
 if(event.data?.cabinet==='rails')location.hash='electric/panel?panel=rails';
 if(event.data?.cabinet==='line'&&routedCircuits.some(([id])=>Number(id)===event.data.line))location.hash='electric/cables?scope='+event.data.line;
});
