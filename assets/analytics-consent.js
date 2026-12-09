/* Commercial release consent. No external analytics request before opt-in. */
(()=>{'use strict';
 const node=document.getElementById('gm-release-config');
 let config={};try{config=JSON.parse(node?.textContent||'{}');}catch{}
 const key='gm-consent-v3',ttl=180*86400000;
 const box=document.getElementById('cookie-notice');
 const functional=document.getElementById('consent-functional');
 const analytics=document.getElementById('consent-analytics');
 const status=document.getElementById('consent-status');
 let choice=null,loaded=false,lastTrigger=null;
 try{localStorage.removeItem('gm-consent-v2');}catch{}
 try{const saved=JSON.parse(localStorage.getItem(key)||'null');
  if(saved?.version===3&&typeof saved.analytics==='boolean'&&typeof saved.functional==='boolean'&&Number.isFinite(saved.expires)&&saved.expires>Date.now()&&saved.expires<=Date.now()+ttl)choice=saved;
  else localStorage.removeItem(key);
 }catch{}
 const counter=Number(config.metrika?.counter_id);
 const enabled=config.metrika?.enabled===true&&Number.isSafeInteger(counter)&&counter>0;
 const canTrack=()=>enabled&&choice?.analytics===true&&choice.expires>Date.now();
 const goalNames=new Set(config.metrika?.goals||[]);
 function start(){
  if(!canTrack()||loaded)return;
  loaded=true;
  window.ym=window.ym||function(){(window.ym.a=window.ym.a||[]).push(arguments);};window.ym.l=Date.now();
  const tag=document.createElement('script');tag.async=true;tag.src='https://mc.yandex.ru/metrika/tag.js';tag.dataset.gmMetrika='';
  tag.onerror=()=>{loaded=false;if(Array.isArray(window.ym?.a))window.ym.a=[];tag.remove();};document.head.append(tag);
  window.ym(counter,'init',{webvisor:false,clickmap:false,trackLinks:false,trackHash:false,ecommerce:false,disableYtm:true,defer:true});
  // No form content, arbitrary query string, or URL fragment is sent.
  window.ym(counter,'hit',location.origin+location.pathname,{referer:document.referrer?new URL(document.referrer).origin:undefined});
 }
 function stop(){
  if(loaded&&typeof window.ym==='function')window.ym(counter,'destruct');
  loaded=false;
  document.querySelector('script[data-gm-metrika]')?.remove();
  // Only accessible first-party Metrika cookies. Other-domain storage is controlled by Yandex/browser.
  document.cookie.split(';').forEach(item=>{
   const name=item.trim().split('=')[0];if(!/^_ym_/.test(name))return;
   ['',location.hostname,'.'+location.hostname].forEach(domain=>{
    document.cookie=name+'=; Max-Age=0; Path=/'+(domain?'; Domain='+domain:'')+'; SameSite=Lax';
   });
  });
 }
 function show(trigger){
  if(!box)return;lastTrigger=trigger||null;
  functional.checked=choice?.functional===true;analytics.checked=choice?.analytics===true;
  box.hidden=false;document.body.classList.add('storage-notice-open');
  if(trigger)box.querySelector('[data-consent-action="necessary"]').focus();
 }
 function close(){
  box.hidden=true;document.body.classList.remove('storage-notice-open');
  if(lastTrigger?.isConnected)lastTrigger.focus({preventScroll:true});lastTrigger=null;
 }
 window.addEventListener('storage',event=>{
  if(event.key!==key&&event.key!==null)return;
  let next=null;
  try{const saved=JSON.parse(event.newValue||'null');
   if(saved?.version===3&&typeof saved.analytics==='boolean'&&typeof saved.functional==='boolean'&&Number.isFinite(saved.expires)&&saved.expires>Date.now()&&saved.expires<=Date.now()+ttl)next=saved;
  }catch{}
  choice=next;
  if(!choice?.functional){try{sessionStorage.removeItem('gm-choice-help-seen');}catch{}}
  if(loaded&&!canTrack())stop();else start();
  if(box&&!box.hidden){functional.checked=choice?.functional===true;analytics.checked=choice?.analytics===true;}
  window.dispatchEvent(new CustomEvent('gm-consent-change',{detail:{functional:choice?.functional===true,analytics:choice?.analytics===true}}));
 });
 // This is a nonmodal banner. Escape closes settings without granting consent.
 box?.addEventListener('keydown',event=>{if(event.key==='Escape'){event.preventDefault();close();}});
 function save(next){
  const wasTracking=canTrack();
  choice={version:3,functional:next.functional===true,analytics:next.analytics===true,expires:Date.now()+ttl};
  try{localStorage.setItem(key,JSON.stringify(choice));}catch{}
  if(!choice.functional){try{sessionStorage.removeItem('gm-choice-help-seen');}catch{}}
  if(wasTracking&&!canTrack())stop();else start();
  close();
  status.textContent=enabled?(choice.analytics?'Аналитика разрешена.':'Необязательная аналитика отключена.'):'Настройки сайта сохранены.';
  window.dispatchEvent(new CustomEvent('gm-consent-change',{detail:{functional:choice.functional,analytics:choice.analytics}}));
 }
 document.querySelectorAll('[data-consent-settings]').forEach(button=>button.addEventListener('click',()=>show(button)));
 box?.querySelectorAll('[data-consent-action]').forEach(button=>button.addEventListener('click',()=>{
  if(button.dataset.consentAction==='necessary')save({functional:false,analytics:false});
  else if(button.dataset.consentAction==='functional')save({functional:true,analytics:false});
  else if(button.dataset.consentAction==='all')save({functional:choice?.functional===true,analytics:true});
  else save({functional:functional.checked,analytics:analytics.checked});
 }));
 window.GMConsent={functionalAllowed:()=>choice?.functional===true,analyticsAllowed:canTrack};
 const recentGoals=new Map();
 window.GMTrack=(name)=>{
  if(!canTrack()||!goalNames.has(name)||typeof window.ym!=='function')return;
  const now=Date.now();if(recentGoals.has(name)&&now-recentGoals.get(name)<800)return;
  recentGoals.set(name,now);window.ym(counter,'reachGoal',name);
 };
 document.addEventListener('click',event=>{
  const link=event.target.closest('a[href]'),href=link?.getAttribute('href')||'';
  if(href.startsWith('tel:'))window.GMTrack('phone_clicked');
  else if(/^https:\/\/t\.me\//.test(href))window.GMTrack('telegram_clicked');
  else if(/^https:\/\/max\.ru\//.test(href))window.GMTrack('max_clicked');
  else if(/^https:\/\/(yandex\.ru\/maps|2gis\.ru\/)/.test(href))window.GMTrack('directions_clicked');
  if(event.target.closest('[data-request]'))window.GMTrack('request_opened');
 });
 // A delivery adapter emits this only after the server confirms acceptance.
 document.addEventListener('gm-lead-delivered',()=>window.GMTrack('lead_submitted'));
 if(!choice)show();else start();
})();
