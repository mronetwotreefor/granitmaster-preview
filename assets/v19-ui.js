(() => {
 'use strict';
 const menu=document.querySelector('.menu-button'),nav=document.querySelector('.main-nav');
 const groups=[...document.querySelectorAll('.nav-drop')];
 function closeMenu(focus=false){nav?.classList.remove('is-open');menu?.setAttribute('aria-expanded','false');menu?.setAttribute('aria-label','Открыть меню');groups.forEach(d=>d.open=false);if(focus)menu?.focus();}
 menu?.addEventListener('click',()=>{const open=menu.getAttribute('aria-expanded')!=='true';nav.classList.toggle('is-open',open);menu.setAttribute('aria-expanded',String(open));menu.setAttribute('aria-label',open?'Закрыть меню':'Открыть меню');});
 window.matchMedia('(min-width:1051px)').addEventListener('change',e=>{if(e.matches)closeMenu();});
 groups.forEach(d=>d.addEventListener('toggle',()=>{if(d.open)groups.forEach(other=>{if(other!==d)other.open=false;});}));
 document.addEventListener('click',e=>{if(!e.target.closest('.site-header'))groups.forEach(d=>d.open=false);if(e.target.closest('[data-request]'))closeMenu();});
 nav?.addEventListener('click',e=>{if(e.target.closest('a'))closeMenu();});
 document.addEventListener('keydown',e=>{if(e.key!=='Escape'||document.querySelector('dialog[open]'))return;const active=groups.find(d=>d.open);if(active){active.open=false;active.querySelector('summary').focus();}else if(nav?.classList.contains('is-open'))closeMenu(true);});

 const filters=[...document.querySelectorAll('[data-category-filter]')],cards=[...document.querySelectorAll('.model-card[data-default]')];
 filters.forEach(button=>button.addEventListener('click',()=>{const key=button.dataset.categoryFilter;filters.forEach(b=>b.setAttribute('aria-pressed',String(b===button)));let count=0;cards.forEach(c=>{const show=key==='all'?c.dataset.default==='true':key==='rectangular'?c.dataset.rectangular==='true':c.dataset.category===key;c.hidden=!show;if(show)count++;});const result=document.querySelector('.catalogue-count');if(result)result.textContent='Показано вариантов: '+count+'. Полный выбор в каталоге.';}));
 document.querySelectorAll('.material-toggle').forEach(button=>button.addEventListener('click',()=>{const open=button.getAttribute('aria-pressed')!=='true';button.setAttribute('aria-pressed',String(open));button.setAttribute('aria-label',button.dataset.material+(open?': показать визуализацию':': показать фактуру'));}));

 document.querySelectorAll('[data-case-view]').forEach(button=>button.addEventListener('click',()=>{
  const visual=button.closest('.case-visual'),img=visual.querySelector('.case-image'),zoom=visual.querySelector('.work-photo');
  visual.querySelectorAll('[data-case-view]').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
  img.src=button.dataset.src;if(button.dataset.srcset)img.srcset=button.dataset.srcset;else img.removeAttribute('srcset');
  img.alt=button.dataset.caption;zoom.dataset.enlarge=button.dataset.full;zoom.dataset.zoom=button.dataset.full;zoom.dataset.caption=button.dataset.caption;zoom.dataset.imageLabel=button.dataset.caption;
  const note=button.dataset.caseView==='photo'?(button.dataset.photoNote||'Фотография выполненного объекта. Личные надписи и портреты обезличены.'):'Визуализация по фотографии. Детали могут отличаться от исходного объекта.';
  zoom.dataset.imageCaption=note;visual.querySelector('.case-visual-note').textContent=note;
 }));
 const bar=document.querySelector('.mobile-action');
 const helpTopics={
  monument:['Покажите понравившуюся форму или расскажите о пожеланиях. Обсудим камень, размеры и оформление.','Хочу подобрать памятник: форма, камень и оформление.','/granitmaster-preview/catalog/','Посмотреть формы ↗'],
  installation:['Пригодятся фотография участка и примерные размеры. Обсудим памятник, основание, доставку и монтаж.','Хочу обсудить памятник с установкой и полный состав расчёта.','/ustanovka-pamyatnikov/','Что входит в установку ↗'],
  landscaping:['Покажите, что уже есть на участке. Выберем нужные покрытия и элементы, уточним последовательность работ.','Хочу обсудить благоустройство участка и состав работ.','/blagoustroistvo-mogil/','Варианты благоустройства ↗']
 };
 document.querySelectorAll('[data-help-topic]').forEach(button=>button.addEventListener('click',()=>{const topic=helpTopics[button.dataset.helpTopic];if(!topic)return;document.querySelectorAll('[data-help-topic]').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));document.querySelector('#choice-answer').textContent=topic[0];const request=document.querySelector('[data-choice-request]');request.dataset.requestSubject=topic[1];const link=document.querySelector('[data-choice-link]');link.href=topic[2];link.textContent=topic[3];}));
 if(bar){const visible=new Set();const observer=new IntersectionObserver(entries=>{entries.forEach(e=>e.isIntersecting?visible.add(e.target):visible.delete(e.target));bar.classList.toggle('v19-action-hidden',visible.size>0);},{threshold:.05});['.hero','#contacts','#site-footer'].forEach(s=>{const el=document.querySelector(s);if(el)observer.observe(el);});}
 const contactViews=new Set();const contactObserver=new IntersectionObserver(entries=>{entries.forEach(e=>e.isIntersecting?contactViews.add(e.target):contactViews.delete(e.target));document.body.classList.toggle('v19-contact-visible',contactViews.size>0);},{threshold:.1});['#company','#contacts','#site-footer'].forEach(s=>{const el=document.querySelector(s);if(el)contactObserver.observe(el);});

 // Same-origin document hints after explicit interest; no analytics, form data or cookies added.
 const warmed=new Set();
 function hint(event){const a=event.target.closest('a[href]');if(!a||warmed.size>=2||navigator.connection?.saveData||navigator.connection?.effectiveType?.includes('2g'))return;const target=new URL(a.href,location.href);if(target.origin!==location.origin||target.pathname===location.pathname||!['/ustanovka-pamyatnikov/','/granitmaster-preview/nashi-raboty/','/granitmaster-preview/catalog/family/','/blagoustroistvo-mogil/'].includes(target.pathname)||warmed.has(target.pathname))return;const link=document.createElement('link');link.rel='prefetch';link.href=target.pathname;link.as='document';document.head.append(link);warmed.add(target.pathname);}
 document.addEventListener('pointerover',hint,{passive:true});document.addEventListener('focusin',hint);
})();
