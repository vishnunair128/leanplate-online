// Load after page rendering. Install only on the guest homepage or the corresponding preview pages.
(() => {
'use strict';
const css = `@media (min-width: 960px) {
  body[data-p=index]:not(.website-member) #hero1:has(.home-cover),
  body[data-p=index]:not(.website-member) #hero1:has(.home-cover) ~ .home-tools:has(#home-food-search) { max-width: 1180px; }
  body[data-p=index] #hero1 .home-cover { max-width: none; }
  body[data-p=index] #hero1 .home-cover .home-copy { display:grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1.32fr); column-gap:clamp(24px,4vw,64px); align-items:center; padding:20px 0; }
  body[data-p=index] #hero1 .home-cover h1 { font-size:clamp(2.4rem,3.7vw,3.4rem); line-height:1.08; margin:0; align-self:end; text-wrap:balance; }
  body[data-p=index] #hero1 .home-cover .lead { grid-column:1; align-self:start; margin:14px 0 0; }
  #hero1 .home-copy .home-cover-actions { grid-column:2; grid-row:1 / 3; grid-template-columns:repeat(2,minmax(0,1fr)); margin:0; align-items:stretch; }
  #hero1 .home-copy .home-cover-actions a { min-height:72px; gap:8px; padding:16px clamp(12px,1.5vw,22px); overflow-wrap:anywhere; }
}`;
if(document.querySelector('body[data-p=index] #hero1 .home-cover')) {
  const style=document.createElement('style'); style.textContent=css; document.head.append(style);
}
function resolveCategory(root,key){
 if(!key || typeof key!=='string')return null;
 const hits=[...root.querySelectorAll('[data-food-filters] a[data-food-category]')].filter(a=>a.dataset.foodCategory===key);
 if(hits.length!==1)return null;
 const a=hits[0];
 return a.matches('[href]') && a.tabIndex>=0 && !a.closest('[hidden],[inert],[aria-hidden=true],[aria-disabled=true]') && a.getClientRects().length && a.checkVisibility({opacityProperty:true,visibilityProperty:true})?a:null;
}
function restore(root,key){let a=resolveCategory(root,key);if(a&&document.activeElement===document.body)a.focus({preventScroll:true})}

const labels=['All','Breads & rice','Curries & protein','Breakfast','Snacks','Fruit & veg','Dairy & eggs','Sweets','Drinks'];
const nameOf=a=>a.textContent.trim().replace(/\s+/g,' ');
const rows=[...document.querySelectorAll('.text-output p')].filter(p=>{
 const items=[...p.querySelectorAll('a,strong')].filter(a=>!a.parentElement.closest('a,strong'));
 return items.length===labels.length && items.every((a,i)=>nameOf(a)===labels[i]);
});
if(rows.length===1){
 const row=rows[0], key='lpCategoryReturn';
 row.setAttribute('data-food-filters','');
 for(const a of row.querySelectorAll('a')) if(labels.includes(nameOf(a))) a.dataset.foodCategory=nameOf(a);
 function record(el){
  const a=el?.closest?.('[data-food-filters] a'), id=a?.dataset.foodCategory;
  const state={...history.state}; delete state[key];
  if(a && resolveCategory(document,id)===a)state[key]={id,path:location.pathname};
  history.replaceState(state,'');
 }
 document.addEventListener('focusin',e=>record(e.target));
 document.addEventListener('click',e=>{if(e.target.closest('a'))record(e.target)});
 window.addEventListener('pageshow',e=>{
  const saved=history.state?.[key];
  if(!e.persisted && performance.getEntriesByType('navigation')[0]?.type!=='back_forward'){record(null);return}
  if(saved?.path!==location.pathname)return;
  requestAnimationFrame(()=>{if(history.state?.[key]?.id===saved.id)restore(document,saved.id)});
 });
}
// Preserve the builder's native pointer handler and mirror its panel visibility.
const questions=document.querySelectorAll('.hl-faq-child');
questions.forEach((item,i)=>{
 const head=item.querySelector(':scope > .hl-faq-child-heading');
 const panel=item.querySelector(':scope > .hl-faq-child-panel');
 const title=head?.querySelector('h4');
 if(!title || !panel || title.querySelector('button'))return;
 const id=panel.id || 'lp-answer-'+i;
 if([...document.querySelectorAll('[id]')].some(el=>el!==panel&&el.id===id))return;
 panel.id=id;
 const button=document.createElement('button');button.type='button';
 button.style.cssText='font:inherit;color:inherit;background:none;border:none;text-align:inherit;padding:0;width:100%;cursor:pointer';
 button.setAttribute('aria-controls',id);
 button.append(...title.childNodes);title.append(button);
 function sync(){
  const open=panel.style.height!=='0px' && panel.style.height!=='0' && panel.style.opacity!=='0' && !panel.hidden && getComputedStyle(panel).display!=='none';
  if(!open && panel.contains(document.activeElement))button.focus();
  panel.inert=!open;panel.setAttribute('aria-hidden',String(!open));button.setAttribute('aria-expanded',String(open));
 }
 new MutationObserver(sync).observe(panel,{attributes:true,attributeFilter:['style','class','hidden']});sync();
});
})();
