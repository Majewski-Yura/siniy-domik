let interiorWall=null;
function studioWall(room,side){
 if(!ROOMS[room]){
  const candidates=roomsInStage.filter(r=>side===0?r.y<northEdge+.3:side===1?r.x+r.w>7:side===2?r.y+r.h>11.8:r.x<.3);
  room=ROOMS.indexOf(candidates.find(r=>r===ROOMS[visualRoom])||candidates[0]||roomsInStage[0]);
 }
 interiorWall={room,side};
 history.replaceState(null,'',modeHash());render();
 document.querySelector('[data-photo-side="'+side+'"]')?.focus({preventScroll:true});
}
function studioBar(){
 const room=ROOMS[interiorWall?.room??visualRoom];if(!room)return '';
 const back=interiorWall?'<button data-studio="back">← К '+(visualRoom<0?'дому':'комнате')+'</button><strong>'+esc(typ(room.n+' · '+wallDirections[interiorWall.side].toLowerCase()+' стена'))+'</strong>':'';
 return '<div class="eng-controls studio-bar">'+back+'<div class="studio-walls" role="group" aria-label="Стены комнаты">'+wallDirections.map((label,i)=>'<button data-photo-side="'+i+'" aria-pressed="'+(interiorWall?.side===i)+'">'+label+'</button>').join('')+'</div></div>';
}
