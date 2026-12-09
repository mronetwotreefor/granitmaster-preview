(() => {
 'use strict';
 const dialog=document.getElementById('image-dialog');
 if(!dialog)return;
 const picture=document.getElementById('large-model'),caption=dialog.querySelector('p');
 const controls=document.createElement('div');controls.className='case-gallery-controls';controls.hidden=true;
 const prev=document.createElement('button'),next=document.createElement('button'),count=document.createElement('span');
 prev.type=next.type='button';prev.textContent='‹';next.textContent='›';prev.setAttribute('aria-label','Предыдущий ракурс');next.setAttribute('aria-label','Следующий ракурс');count.setAttribute('aria-live','polite');
 controls.append(prev,count,next);caption.before(controls);
 let active=null;
 const slides=visual=>[...visual.querySelectorAll('[data-case-slide]')];
 function selected(visual){return Math.max(0,Number(visual.dataset.renderIndex)||0);}
 function updateModal(){
  if(!active)return;
  const previousFocus=document.activeElement;
  const all=slides(active),index=selected(active),slide=all[index];
  picture.src=slide.dataset.full;picture.alt=slide.dataset.caption;
  dialog.setAttribute('aria-label',slide.dataset.caption);
  caption.textContent='Визуализация по фотографии. Ракурс '+(index+1)+' из '+all.length+'. Детали могут отличаться от исходного объекта.';
  count.textContent=(index+1)+' / '+all.length+' · ракурсы';prev.disabled=index===0;next.disabled=index===all.length-1;
  if(previousFocus===next&&next.disabled)prev.focus();
  if(previousFocus===prev&&prev.disabled)next.focus();
 }
 function select(visual,index){
  const all=slides(visual),slide=all[index];if(!slide)return;
  visual.dataset.renderIndex=String(index);
  all.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===index)));
  const render=visual.querySelector('[data-case-view="render"]'),photo=visual.querySelector('[data-case-view="photo"]');
  for(const key of ['src','srcset','full','caption'])render.dataset[key]=slide.dataset[key]||'';
  render.setAttribute('aria-pressed','true');photo.setAttribute('aria-pressed','false');
  const img=visual.querySelector('.case-image'),zoom=visual.querySelector('.work-photo');
  img.src=slide.dataset.src;img.srcset=slide.dataset.srcset||'';img.alt=slide.dataset.caption;
  zoom.dataset.enlarge=slide.dataset.full;zoom.dataset.imageLabel=slide.dataset.caption;zoom.dataset.imageCaption='Визуализация по фотографии. Детали могут отличаться от исходного объекта.';
  visual.querySelector('.case-thumbnails').hidden=false;
  const source=visual.querySelector('[data-original-source]');if(source)source.hidden=true;
  visual.querySelector('.case-visual-note').textContent=zoom.dataset.imageCaption;
  if(active===visual&&dialog.open)updateModal();
 }
 document.querySelectorAll('.case-visual').forEach(visual=>{
  const thumbnails=visual.querySelector('.case-thumbnails');if(!thumbnails)return;
  slides(visual).forEach((button,index)=>button.addEventListener('click',()=>select(visual,index)));
  visual.querySelectorAll('[data-case-view]').forEach(button=>button.addEventListener('click',()=>{
   thumbnails.hidden=button.dataset.caseView==='photo';
   const source=visual.querySelector('[data-original-source]');if(source)source.hidden=button.dataset.caseView!=='photo';
   if(button.dataset.caseView==='render')select(visual,selected(visual));
  }));
 });
 // Core site.js opens the dialog and manages Escape/focus before this listener runs.
 document.addEventListener('click',event=>{
  const trigger=event.target.closest('[data-enlarge]');if(!trigger)return;
  const visual=trigger.closest('.case-visual');
  active=visual?.querySelector('[data-case-view="render"][aria-pressed="true"]')&&slides(visual).length>1?visual:null;
  controls.hidden=!active;dialog.classList.toggle('case-gallery-open',!!active);if(active)updateModal();
 });
 function step(delta){if(active)select(active,selected(active)+delta);}
 prev.addEventListener('click',()=>step(-1));next.addEventListener('click',()=>step(1));
 dialog.addEventListener('keydown',event=>{if(!active||!dialog.open||event.altKey||event.ctrlKey||event.metaKey)return;if(event.key==='ArrowLeft'||event.key==='ArrowRight'){event.preventDefault();step(event.key==='ArrowLeft'?-1:1);}});
 dialog.addEventListener('close',()=>{active=null;controls.hidden=true;dialog.classList.remove('case-gallery-open');});
})();
