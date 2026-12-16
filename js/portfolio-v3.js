(() => {
  const d=document, root=d.documentElement;
  const toggle=d.querySelector('.theme');
  const showTheme=(t)=>{root.dataset.theme=t;toggle.setAttribute('aria-pressed',String(t==='light'));toggle.setAttribute('aria-label',t==='light'?'Switch to dark theme':'Switch to light theme');};
  let pref;try{pref=localStorage.getItem('theme')}catch{}
  showTheme(pref==='light'?'light':'dark');toggle.hidden=false;
  toggle.addEventListener('click',()=>{const t=root.dataset.theme==='light'?'dark':'light';showTheme(t);try{localStorage.setItem('theme',t)}catch{}});
  const panel=d.querySelector('.work-tools');
  const cards=[...d.querySelectorAll('.reel-track .panel')];
  panel.hidden=false;
  const booking=d.querySelector('#booking');
  const preview=d.querySelector('#project-preview');
  for(const dialog of [booking,preview]){
    dialog.querySelector('[data-close]').addEventListener('click',()=>dialog.close());
    dialog.addEventListener('click',event=>{
      if(event.target!==dialog)return;
      const box=dialog.getBoundingClientRect();
      if(event.clientX<box.left || event.clientX>box.right || event.clientY<box.top || event.clientY>box.bottom)dialog.close();
    });
  }
  if(typeof booking.showModal==='function'){
    const book=d.querySelector('[data-book]');
    if(book)book.addEventListener('click',event=>{
      if(event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
      event.preventDefault();
      if(!booking.querySelector('iframe')){
        const frame=d.createElement('iframe');
        const url=new URL(book.href);
        url.searchParams.set('embed_type','Inline');
        url.searchParams.set('embed_domain',location.hostname);
        frame.src=url.href;
        frame.title='Schedule a call with Zahrah on Calendly';
        frame.referrerPolicy='strict-origin-when-cross-origin';
        booking.querySelector('.booking-frame').append(frame);
      }
      booking.showModal();
    });

    cards.forEach(c=>c.addEventListener('click',event=>{
      if(event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
      event.preventDefault();
      preview.querySelector('#preview-title').textContent=c.querySelector('h3').textContent;
      preview.querySelector('#preview-description').textContent=c.querySelector('p').textContent.replace(/\s*↗$/,'');
      preview.querySelector('#preview-label').textContent=c.querySelector('.badge')?.textContent||'Selected work';
      const source=c.querySelector('img'), image=preview.querySelector('#preview-image');
      const art=preview.querySelector('#preview-art'), featured=c.dataset.project==='grind-district';
      art.hidden=!featured;
      art.replaceChildren();
      if(featured){
        art.append(c.querySelector('.district-art').cloneNode(true));
        preview.querySelector('#preview-description').textContent='Explore a free 3D city, try career skills and practise with play money. Pass lessons to build a CV from what you learn. No download or wallet needed to start.';
      }
      image.hidden=!source;
      if(source){image.src=source.currentSrc||source.src;image.alt=source.alt;}
      const visit=preview.querySelector('#preview-link');
      visit.href=c.href; visit.textContent=featured?'Play Grind District ↗':'Open project ↗';
      preview.showModal();
    }));
  }
  panel.addEventListener('click',e=>{
    const b=e.target.closest('button[data-filter]'); if(!b)return;
    for(const button of panel.querySelectorAll('button'))button.setAttribute('aria-pressed',String(button===b));

    for(const c of cards){
      const type=c.matches('.featured,[href*="netlify.app"]')?'apps':c.matches('.cv')?'profile':'agents';
      c.hidden=b.dataset.filter!=='all'&&b.dataset.filter!==type;
    }
  });
  const low=matchMedia('(prefers-reduced-motion: reduce)');
  const props=[...d.querySelectorAll('.hero-art,.about-art,.contact-art,.district-art')];
  const links=[...d.querySelectorAll('.site-head nav a')];
  const sections=links.map(a=>[a,d.querySelector(a.hash)]).sort((a,b)=>a[1].offsetTop-b[1].offsetTop);
  let raf=0;
  function paint(){
    raf=0;
    const height=innerHeight, r=Math.max(1, root.scrollHeight-height);
    root.style.setProperty('--p',Math.max(0,Math.min(1,scrollY/r)));
    let active;
    for(const [a,section] of sections)if(section.getBoundingClientRect().top<=height*.45)active=a;
    for(const a of links)if(a===active)a.setAttribute('aria-current','true');else a.removeAttribute('aria-current');
    for(const el of props) {
      const b=el.getBoundingClientRect();
      const phase=Math.max(-1,Math.min(1,(height*.52-b.top-b.height*.5)/Math.max(1,height)));
      el.style.setProperty('--drift',low.matches?'0px':(phase*72).toFixed(1)+'px');
      el.style.setProperty('--float',low.matches?'0px':(-phase*28).toFixed(1)+'px');
    }
  }
  const queue=()=>{if(!raf)raf=requestAnimationFrame(paint);};
  addEventListener('scroll',queue,{passive:true});addEventListener('resize',queue,{passive:true});addEventListener('load',queue,{once:true});low.addEventListener('change',queue);queue();
  if(matchMedia('(pointer: fine)').matches){
    for(const c of [...cards,...d.querySelectorAll('.prod')]) c.addEventListener('pointermove',e=>{
      if(low.matches)return;
      const b=c.getBoundingClientRect();
      c.style.setProperty('--mx',((e.clientX-b.left)*100/b.width).toFixed(1)+'%');
      c.style.setProperty('--my',((e.clientY-b.top)*100/b.height).toFixed(1)+'%');
    },{passive:true});
  }
})();
