(()=>{'use strict';
const privacyBox=document.getElementById('cookie-notice');
const functionalStorageAllowed=()=>window.GMConsent?.functionalAllowed()===true;
const sessionStorageKeys=new Set(['gm-choice-help-seen']);
function readSession(key){try{return sessionStorageKeys.has(key)&&functionalStorageAllowed()?sessionStorage.getItem(key):null;}catch{return null;}}
function writeSession(key,value){try{if(sessionStorageKeys.has(key)&&functionalStorageAllowed()&&(value==='0'||value==='1'))sessionStorage.setItem(key,value);else sessionStorage.removeItem(key);}catch{}}
if(!functionalStorageAllowed()){try{sessionStorage.removeItem('gm-choice-help-seen');}catch{}}
let storagePreferencesChanged=()=>{};
window.addEventListener('gm-consent-change',()=>storagePreferencesChanged());
const menu=document.querySelector('.menu-toggle');
const nav=document.querySelector('.nav');
function closeMenu(){nav?.classList.remove('open');menu?.setAttribute('aria-expanded','false');menu?.setAttribute('aria-label','Открыть меню');}
menu?.addEventListener('click',()=>{const open=nav.classList.toggle('open');menu.setAttribute('aria-expanded',String(open));menu.setAttribute('aria-label',open?'Закрыть меню':'Открыть меню');if(open&&helpBox&&!helpBox.hidden)hideHelp();});
nav?.addEventListener('click',event=>{if(event.target.closest('a'))closeMenu();});
document.addEventListener('keydown',event=>{if(event.key==='Escape'&&nav?.classList.contains('open')){closeMenu();menu.focus();}});

const grid=document.querySelector('[data-catalogue]');
const stoneColour=document.getElementById('stone-colour');
if(stoneColour){
 const stoneType=document.getElementById('stone-type');
 const stones=[...document.querySelectorAll('[data-stone-colour]')];
 const filterStones=()=>{let count=0;stones.forEach(card=>{card.hidden=(!!stoneColour.value&&card.dataset.stoneColour!==stoneColour.value)||(!!stoneType?.value&&card.dataset.stoneType!==stoneType.value);if(!card.hidden)count++;});document.getElementById('stone-results').textContent='Образцов: '+count+'.';};
 stoneColour.addEventListener('change',filterStones);
 stoneType?.addEventListener('change',filterStones);
 document.getElementById('stone-reset')?.addEventListener('click',()=>{stoneColour.value='';if(stoneType)stoneType.value='';filterStones();stoneColour.focus();});
 // A direct sample link always remains visible regardless of the previous filter.
 window.addEventListener('hashchange',()=>{stoneColour.value='';if(stoneType)stoneType.value='';filterStones();});filterStones();
}
if(grid){
 const query=document.getElementById('catalogue-query'),group=document.getElementById('catalogue-group');
 const counter=document.getElementById('catalogue-results'),more=document.getElementById('catalogue-more'),empty=document.getElementById('catalogue-empty');
 const cards=[...grid.querySelectorAll('[data-card]')];let limit=12;
 const filter=()=>{
  const search=query.value.trim().toLocaleLowerCase('ru');
  const found=cards.filter(card=>(!group.value||(card.dataset.collections||card.dataset.category).split(' ').includes(group.value))&&(!search||card.dataset.search.includes(search)));
  cards.forEach(card=>card.hidden=true);found.slice(0,limit).forEach(card=>card.hidden=false);
  counter.textContent='Найдено: '+found.length+'. Показано: '+Math.min(limit,found.length)+'.';
  empty.hidden=found.length>0;more.hidden=found.length<=limit;
 };
 query.addEventListener('input',()=>{limit=12;filter();});
 group.addEventListener('change',()=>{if((grid.dataset.category||'')!==group.value){location.href=group.value?'/granitmaster-preview/catalog/'+group.value+'/':'/granitmaster-preview/catalog/';return;}limit=12;filter();});
 more.addEventListener('click',()=>{limit+=12;filter();});
 document.querySelector('[data-reset]')?.addEventListener('click',()=>{query.value='';group.value=grid.dataset.category||'';limit=12;filter();query.focus();});
 filter();
}

const dialog=document.getElementById('request-dialog'),imageDialog=document.getElementById('image-dialog');
const form=document.getElementById('request-form'),modelLabel=document.getElementById('request-model');
const error=document.getElementById('contact-error'),prepared=document.getElementById('request-prepared'),text=document.getElementById('request-text');
const contact=document.getElementById('request-contact');
let selected='',selectedId='',subject='';const returnFocus=new WeakMap();
function openDialog(target,trigger){returnFocus.set(target,trigger);closeMenu();document.body.classList.add('dialog-open');target.showModal();}
[dialog,imageDialog].filter(Boolean).forEach(target=>{
 target.addEventListener('close',()=>{document.body.classList.remove('dialog-open');const previous=returnFocus.get(target);if(previous?.getClientRects().length)previous.focus();else document.querySelector('main [data-request],main a[href]')?.focus();});
 target.addEventListener('keydown',event=>{
  if(event.key!=='Tab')return;
  const controls=[...target.querySelectorAll('button,input,textarea,select,a[href],summary')].filter(control=>{
   if(control.disabled||control.closest('[hidden]'))return false;
   const closedDetails=control.closest('details:not([open])');
   if(closedDetails&&!(control.tagName==='SUMMARY'&&control.parentElement===closedDetails))return false;
   return control.getClientRects().length>0;
  });
  const first=controls[0],last=controls[controls.length-1];
  if(event.shiftKey&&document.activeElement===first){event.preventDefault();last.focus();}
  else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first.focus();}
 });
 target.addEventListener('click',event=>{if(event.target!==target)return;const r=target.getBoundingClientRect();if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)target.close();});
});
document.addEventListener('click',event=>{
 if(event.target.closest('a[href^="tel:"],a[data-contact-channel],a[data-review-entry]'))hideHelp();
 const trigger=event.target.closest('[data-request]');
 if(trigger){
  hideHelp();document.getElementById('message-draft').open=false;
  selected=trigger.dataset.modelName||'';selectedId=trigger.dataset.modelId||'';subject=trigger.dataset.requestSubject||'';
  form.reset();form.dataset.modelId=selectedId;contact.removeAttribute('aria-invalid');
  error.hidden=true;prepared.hidden=true;modelLabel.textContent=selected||subject;modelLabel.hidden=!(selected||subject);
  openDialog(dialog,trigger);dialog.querySelector('.dialog-primary-call').focus();return;
 }
 const enlarge=event.target.closest('[data-enlarge]');
 if(enlarge){
  const picture=document.getElementById('large-model');
  picture.src=enlarge.dataset.enlarge;picture.alt=enlarge.dataset.imageLabel||'Форма модели';
  imageDialog.setAttribute('aria-label',enlarge.dataset.imageLabel||'Просмотр изображения');
  imageDialog.querySelector('p').textContent=enlarge.dataset.imageCaption||'Форма из каталога. Материал и размеры согласуются для заказа.';
  openDialog(imageDialog,enlarge);imageDialog.querySelector('[data-image-close]').focus();
 }
});
document.querySelector('[data-dialog-close]')?.addEventListener('click',()=>dialog.close());
document.querySelector('[data-image-close]')?.addEventListener('click',()=>imageDialog.close());
form?.addEventListener('input',()=>{prepared.hidden=true;});
contact?.addEventListener('input',()=>{error.hidden=true;contact.removeAttribute('aria-invalid');});
form?.addEventListener('submit',event=>{
 event.preventDefault();
 const digits=contact.value.replace(/\D/g,'');
 if(!/^(7|8)\d{10}$/.test(digits)){error.hidden=false;contact.setAttribute('aria-invalid','true');contact.focus();return;}
 error.hidden=true;contact.removeAttribute('aria-invalid');
 const name=document.getElementById('request-name').value.trim(),wishes=document.getElementById('request-wishes').value.trim();
 text.value=['Здравствуйте! Хочу обсудить расчёт.',selected?'Выбранная модель: '+selected:(subject?'Тема: '+subject:'Модель пока не выбрана.'),name?'Имя: '+name:'','Телефон: '+contact.value,wishes?'Пожелания: '+wishes:''].filter(Boolean).join('\n');
 prepared.hidden=false;document.getElementById('copy-status').textContent='Текст обращения готов — нажмите кнопку ниже, чтобы скопировать и открыть Telegram или MAX.';text.focus();
});
document.getElementById('request-copy')?.addEventListener('click',async()=>{
 try{await navigator.clipboard.writeText(text.value);document.getElementById('copy-status').textContent='Текст скопирован в буфер обмена — вставьте его в чате с мастером или позвоните.';}
 catch{document.getElementById('copy-status').textContent='Выделите текст обращения и скопируйте его вручную.';text.focus();text.select();}
});

// One non-personal session flag only. Names, phones and wishes stay in the form DOM.
const helpBox=document.getElementById('choice-help');
const sessionKey='gm-choice-help-seen';
let helpSeen=false,helpReady=false;
helpSeen=readSession(sessionKey)==='1';
function rememberHelp(){helpSeen=true;writeSession(sessionKey,'1');}
storagePreferencesChanged=()=>{writeSession(sessionKey,helpSeen?'1':'0');};
function hideHelp(){
 const focusInside=helpBox?.contains(document.activeElement);
 if(helpBox)helpBox.hidden=true;rememberHelp();
 if(focusInside){
  const nearby=[...document.querySelectorAll('main a[href],main button,main summary')].find(element=>{const r=element.getBoundingClientRect();return r.width>0&&r.height>0&&r.top>=0&&r.bottom<=innerHeight;});
  (nearby||menu||document.querySelector('main a[href]'))?.focus({preventScroll:true});
 }
}
function considerHelp(){
 if(!helpBox||helpSeen||!helpReady||document.hidden||document.querySelector('dialog[open]')||nav?.classList.contains('open')||!privacyBox?.hidden)return;
 if(document.activeElement?.matches('input,textarea,select'))return;
 const distance=document.documentElement.scrollHeight-innerHeight;
 if(distance<300||scrollY/distance<.6)return;
 helpBox.hidden=false;rememberHelp();
}
setTimeout(()=>{helpReady=true;considerHelp();},45000);
window.addEventListener('scroll',considerHelp,{passive:true});
document.querySelector('[data-help-close]')?.addEventListener('click',hideHelp);
helpBox?.addEventListener('click',event=>{if(event.target.closest('a[href]'))hideHelp();});
document.addEventListener('keydown',event=>{if(event.key==='Escape'&&helpBox&&!helpBox.hidden)hideHelp();});
const hero=document.querySelector('.showroom-hero');
const mobileAction=document.querySelector('.mobile-action');
if(hero&&mobileAction&&'IntersectionObserver' in window){
 mobileAction.classList.add('await-scroll');
 new IntersectionObserver(entries=>{mobileAction.classList.toggle('await-scroll',entries[0].isIntersecting);},{threshold:0}).observe(hero);
}
})();
// At the footer the contact links are visible; avoid a duplicate fixed bar.
if('IntersectionObserver' in window){
 const footer=document.querySelector('.footer');
 if(footer)new IntersectionObserver(entries=>{document.body.classList.toggle('footer-visible',entries[0].isIntersecting);},{threshold:0.05}).observe(footer);
}
// Native category groups in the approved navigation.
document.querySelectorAll('.home-nav-group').forEach(group=>group.addEventListener('toggle',()=>{
 if(group.open)document.querySelectorAll('.home-nav-group').forEach(other=>{if(other!==group)other.open=false;});
}));
document.addEventListener('keydown',event=>{
 if(event.key!=='Escape')return;
 const open=[...document.querySelectorAll('.home-nav-group[open]')];if(!open.length)return;
 open.forEach(group=>group.open=false);
 const toggle=document.querySelector('.menu-toggle');
 (toggle?.getClientRects().length?toggle:open[0].querySelector('summary'))?.focus();
});
