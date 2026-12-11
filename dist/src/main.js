(()=>{
 const themeButton=document.getElementById('themeToggle'),systemTheme=matchMedia('(prefers-color-scheme: dark)');
 function applyTheme(theme){
  document.documentElement.dataset.theme=theme;
  const dark=theme==='dark';
  if(themeButton){themeButton.setAttribute('aria-pressed',String(dark));themeButton.setAttribute('aria-label',dark?'Switch to light mode':'Switch to dark mode');themeButton.title=dark?'Switch to light mode':'Switch to dark mode';const label=themeButton.querySelector('span');if(label)label.textContent=dark?'Light mode':'Dark mode';}
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content',dark?'#191e28':'#fbfaf7');
 }
 applyTheme(document.documentElement.dataset.theme||'light');
 themeButton?.addEventListener('click',()=>{const theme=document.documentElement.dataset.theme==='dark'?'light':'dark';applyTheme(theme);try{localStorage.setItem('anish-theme',theme);}catch{}});
 systemTheme.addEventListener('change',event=>{try{if(localStorage.getItem('anish-theme'))return;}catch{}applyTheme(event.matches?'dark':'light');});
 const toggle=document.getElementById('navToggle'),menu=document.getElementById('mobileMenu');
 function closeMenu(){if(!menu)return;menu.hidden=true;menu.classList.remove('is-open');toggle?.setAttribute('aria-expanded','false');toggle?.setAttribute('aria-label','Open menu');}
 toggle?.addEventListener('click',()=>{const open=toggle.getAttribute('aria-expanded')!=='true';menu.hidden=!open;menu.classList.toggle('is-open',open);toggle.setAttribute('aria-expanded',String(open));toggle.setAttribute('aria-label',open?'Close menu':'Open menu');});
 menu?.querySelectorAll('a').forEach(a=>a.addEventListener('click',closeMenu));
 document.addEventListener('keydown',e=>{if(e.key==='Escape'){const focused=menu?.contains(document.activeElement);closeMenu();if(focused)toggle.focus();}});
 matchMedia('(min-width:761px)').addEventListener('change',closeMenu);
 const year=document.getElementById('year');if(year)year.textContent=new Date().getFullYear();
 const recordButtons=[...document.querySelectorAll('[data-record-filter]')];
 recordButtons.forEach(button=>button.addEventListener('click',()=>{
  const filter=button.dataset.recordFilter;
  recordButtons.forEach(item=>item.setAttribute('aria-pressed',String(item===button)));
  document.querySelectorAll('[data-record-column]').forEach(column=>{column.hidden=filter!=='all'&&column.dataset.recordColumn!==filter;});
  document.querySelector('.record-columns').classList.toggle('is-focused',filter!=='all');
  document.getElementById('record-status').textContent=filter==='all'?'Showing publications and conferences.':filter==='publication'?'Showing 1 publication.':'Showing 2 conferences.';
 }));
 const periodicName=document.querySelector('.periodic-name');
 const periodicTiles=document.querySelector('.periodic-tiles');
 const elementTiles=[...document.querySelectorAll('.element-tile')];
 elementTiles.forEach(button=>button.addEventListener('click',()=>{
  const lifted=button.getAttribute('aria-pressed')!=='true';
  elementTiles.forEach(t=>t.setAttribute('aria-pressed',String(t===button&&lifted)));
 }));
 document.addEventListener('click',e=>{
  if(periodicName&&!periodicName.contains(e.target)){
   elementTiles.forEach(t=>t.setAttribute('aria-pressed','false'));
  }
 });
 document.addEventListener('keydown',e=>{
  if(e.key==='Escape'){
   elementTiles.forEach(t=>t.setAttribute('aria-pressed','false'));
  }
 });
 if(periodicTiles&&periodicTiles.classList.contains('is-swirling')){
  const completeSwirl=()=>{
   if(periodicTiles.dataset.swirled==='true')return;
   periodicTiles.classList.remove('is-swirling');
   periodicTiles.dataset.swirled='true';
  };
  if(matchMedia('(prefers-reduced-motion: reduce)').matches){
   completeSwirl();
  }else{
   const firstCard=elementTiles[0]?.querySelector('.element-card')||elementTiles[0];
   firstCard?.addEventListener('animationend',e=>{
    if(e.animationName==='periodic-tile-swirl')completeSwirl();
   },{once:true});
   setTimeout(completeSwirl,1800);
  }
 }
 const journey=document.querySelector('.journey');if(!journey)return;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)'),steps=[...document.querySelectorAll('.story-step')],stage=document.querySelector('.stage');
 const get=id=>document.getElementById(id),clamp=(v)=>Math.min(1,Math.max(0,v)),fade=(id,v)=>get(id).setAttribute('opacity',clamp(v));
 const captions=['A schematic cell · scroll to look inside','Inside the nucleus · where RNA processing begins','Alternative splicing · different transcripts from the same gene','Combining four tools · a model I am developing','From computational analysis to experimental follow-up'];
 let queued=false;
 function render(){queued=false;
  if(reduced.matches){get('cell-camera').setAttribute('transform','');fade('cell-camera',1);fade('cell-shell',1);fade('nucleus',1);fade('chromatin',1);fade('rna-camera',0);fade('analysis-view',0);fade('bench-view',0);return;}
  const height=steps[0].getBoundingClientRect().height;
  const p=Math.max(0,Math.min(4,(scrollY-journey.offsetTop)/height));
  const zoom=clamp(p),scale=1+zoom*1.7;
  get('cell-camera').setAttribute('transform',`translate(${450-435*scale} ${380-350*scale}) scale(${scale})`);
  fade('cell-shell',1-clamp((p-.3)*1.9));fade('chromatin',1-clamp((p-1)*3));
  fade('cell-camera',1-clamp((p-1.05)*2.6));
  const rna=clamp((p-1.05)*2.5)*(1-clamp((p-2.5)*3));fade('rna-camera',rna);
  const splice=clamp((p-1.8)*2.4);
  fade('intron-a',1-splice*.9);fade('intron-b',1-splice*.9);fade('intron-label',1-splice);fade('splice-join',splice);fade('isoform-two',splice);
  get('intron-a').setAttribute('transform',`translate(0 ${-splice*70})`);get('intron-b').setAttribute('transform',`translate(0 ${-splice*70})`);
  get('rna-camera').setAttribute('transform',`translate(0 ${-splice*40})`);
  fade('analysis-view',clamp((p-2.5)*3)*(1-clamp((p-3.45)*3)));
  fade('bench-view',clamp((p-3.5)*3));
  const index=Math.min(4,Math.floor(p+.4));
  stage.dataset.chapter=String(index);
  get('stage-count').textContent=`${index+1} / 5`;
  document.querySelector('.scene-caption').textContent=captions[index];
  stage.style.background=index===1?'var(--scene-nucleus)':index===2?'var(--scene-rna)':index>=3?'var(--scene-lab)':'var(--scene-cell)';
  document.querySelectorAll('.chapter-nav a').forEach((a,i)=>{if(i===index)a.setAttribute('aria-current','step');else a.removeAttribute('aria-current');});
 }
 function schedule(){if(!queued){queued=true;requestAnimationFrame(render);}}
 addEventListener('scroll',schedule,{passive:true});addEventListener('resize',schedule);reduced.addEventListener('change',schedule);render();
})();
