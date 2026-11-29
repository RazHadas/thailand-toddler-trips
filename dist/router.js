// Shared by /he/ and /en/: per-item URLs (hash routes), share buttons, language switch.
// Routes:  #<view>            e.g. #daytrips
//          #plan/day-<n>      Chiang Mai day n (1-based)
//          #<view>/<slug>     a day trip, café, water park or attraction (data-slug)
// Slugs are identical in both languages, so switching language keeps the same item.
(()=>{
const LANG=document.documentElement.lang==='en'?'en':'he';
const T={
  he:{share:'🔗 קישור לשיתוף',copied:'✓ הקישור הועתק',other:'English',otherLang:'en',switchLabel:'Switch to English'},
  en:{share:'🔗 Share link',copied:'✓ Link copied',other:'עברית',otherLang:'he',switchLabel:'מעבר לעברית'}
}[LANG];
let applying=false;

const viewBtn=v=>document.querySelector(`nav button[data-view="${v}"]`);
const activeView=()=>document.querySelector('.view.active')?.id||'plan';
const archived=()=>document.body.classList.contains('trip-archived');

// ---- language switch -------------------------------------------------
const hero=document.querySelector('.hero');
const sw=document.createElement('a');
sw.className='langswitch';sw.textContent=T.other;sw.setAttribute('aria-label',T.switchLabel);
sw.lang=T.otherLang;sw.hreflang=T.otherLang;
sw.addEventListener('click',()=>{try{localStorage.setItem('trip-lang',T.otherLang)}catch(_){}});
(hero?.querySelector('.sectionswitch')||hero)?.appendChild(sw);
const updateSwitch=()=>{sw.href=`../${T.otherLang}/${location.hash}`};
try{localStorage.setItem('trip-lang',LANG)}catch(_){}

const css=document.createElement('style');
css.textContent=`.langswitch{margin-inline-start:auto;background:#ffffff26;color:#fff;border:1px solid #ffffff55;border-radius:999px;padding:5px 12px;font-size:.82rem;font-weight:700;text-decoration:none}
.sharebtn{display:inline-flex;align-items:center;gap:4px;margin-top:10px;border:1px solid var(--line);background:#fff;color:var(--green,#17483b);border-radius:999px;padding:5px 11px;font:inherit;font-size:.8rem;font-weight:700;cursor:pointer}
.sharebtn.done{background:var(--mint,#e3f3ea)}
.routed{outline:3px solid #f2b866;outline-offset:2px;transition:outline-color 1.2s}
[data-slug],[data-card]{scroll-margin-top:16px}`;
document.head.appendChild(css);

// ---- sections: Hua Hin (default) / Chiang Mai --------------------------
const HOME={huahin:'daytrips',away:'trips'};
function syncSection(){
  const v=activeView();
  document.body.dataset.section=document.getElementById(v)?.dataset.section||'huahin';
  document.body.dataset.view=v;
}

// ---- hash <-> state ---------------------------------------------------
function setHash(h){
  if(location.hash.slice(1)!==h)history.replaceState(null,'',location.pathname+location.search+(h?'#'+h:''));
  updateSwitch();
}
function flash(el){
  document.querySelectorAll('.routed').forEach(x=>x.classList.remove('routed'));
  el.classList.add('routed');
  setTimeout(()=>el.classList.remove('routed'),1800);
}
function go(hash){
  const [view,slug]=decodeURIComponent(hash||'').split('/');
  const panel=view&&document.getElementById(view);
  if(!panel||!panel.classList.contains('view')||!viewBtn(view))return false;
  if(panel.hasAttribute('data-trip-only')&&archived())return false;
  applying=true;
  try{
    viewBtn(view).click();
    syncSection();
    if(!slug)return true;
    let target=null;
    if(view==='plan'){
      const m=/^day-(\d+)$/.exec(slug);
      const b=m&&document.querySelector(`#days .daybtn[data-i="${+m[1]-1}"]`);
      if(b){b.click();target=document.querySelector(`[data-card="${+m[1]-1}"]`);b.scrollIntoView({block:'nearest',inline:'center'})}
    }else{
      const tb=panel.querySelector(`[data-tripbtn][data-slug="${slug}"]`);
      if(tb){tb.click();target=panel.querySelector(`[data-tripcard][data-slug="${slug}"]`)}
      else target=panel.querySelector(`article[data-slug="${slug}"]`);
    }
    if(target){target.scrollIntoView({block:'start'});flash(target)}
    return true;
  }finally{applying=false}
}

// Clicks handled by app.js first (they bubble up to document), then we record the URL.
document.addEventListener('click',e=>{
  if(applying)return;
  syncSection();
  const gs=e.target.closest('[data-go-section]');
  if(gs){const v=HOME[gs.dataset.goSection];go(v);setHash(v);window.scrollTo({top:0,behavior:'auto'});return}
  const ov=e.target.closest('[data-open-view]');
  if(ov){const v=ov.dataset.openView;if(go(v))setHash(v);window.scrollTo({top:0,behavior:'auto'});return}
  const nb=e.target.closest('nav button[data-view]');
  if(nb){setHash(nb.dataset.view==='plan'&&!archived()?'plan':nb.dataset.view);return}
  const tb=e.target.closest('[data-tripbtn][data-slug]');
  if(tb){setHash('daytrips/'+tb.dataset.slug);return}
  const db=e.target.closest('#days .daybtn[data-i]');
  if(db){setHash('plan/day-'+(+db.dataset.i+1));return}
  if(e.target.closest('#archiveTrip,#restoreTrip'))setHash(activeView());
});
window.addEventListener('hashchange',()=>{if(!go(location.hash.slice(1)))setHash(activeView());updateSwitch()});

// ---- share buttons ------------------------------------------------------
function routeOf(el){
  if(el.hasAttribute('data-card'))return 'plan/day-'+(+el.dataset.card+1);
  const view=el.closest('.view')?.id;
  return view&&el.dataset.slug?`${view}/${el.dataset.slug}`:null;
}
document.querySelectorAll('[data-card],[data-tripcard][data-slug],article.quick[data-slug],article.attraction[data-slug]').forEach(card=>{
  const route=routeOf(card);if(!route)return;
  const b=document.createElement('button');
  b.type='button';b.className='sharebtn';b.textContent=T.share;b.dataset.route=route;
  card.appendChild(b);
});
document.addEventListener('click',async e=>{
  const b=e.target.closest('.sharebtn');if(!b)return;
  setHash(b.dataset.route);
  const url=location.href;
  try{
    if(navigator.share&&matchMedia('(pointer:coarse)').matches){await navigator.share({url,title:document.title});return}
    await navigator.clipboard.writeText(url);
  }catch(_){return}
  b.textContent=T.copied;b.classList.add('done');
  setTimeout(()=>{b.textContent=T.share;b.classList.remove('done')},1600);
});

// ---- initial route ---------------------------------------------------------
if(location.hash&&!go(location.hash.slice(1)))setHash(activeView());
syncSection();
updateSwitch();
})();
