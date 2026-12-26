(() => {
  const d=document, root=d.documentElement;
  const header=d.querySelector('.site-head');
  const toggle=header.querySelector('.theme');
  const showTheme=t=>{
    root.dataset.theme=t;
    toggle.setAttribute('aria-label',t==='light'?'Switch to dark theme':'Switch to light theme');
    toggle.querySelector('.theme-label').textContent=t==='light'?'Dark mode':'Light mode';
    d.querySelector('meta[name="theme-color"]').content=t==='light'?'#f3efe4':'#17201b';
  };
  let pref;try{pref=localStorage.getItem('theme')}catch{}
  showTheme(pref==='dark'?'dark':'light');toggle.hidden=false;
  toggle.addEventListener('click',()=>{const t=root.dataset.theme==='light'?'dark':'light';showTheme(t);try{localStorage.setItem('theme',t)}catch{}});

  // Keep the plain links available on desktop and without JavaScript.
  const narrow=matchMedia('(max-width:720px)');
  const menu=header.querySelector('#menu-toggle');
  const options=header.querySelector('#site-options');
  const menuOpen=()=>menu.getAttribute('aria-expanded')==='true';
  function setMenu(open){
    menu.hidden=!narrow.matches;
    menu.setAttribute('aria-expanded',String(open));
    menu.querySelector('span').textContent=open?'Close':'Menu';
    options.hidden=narrow.matches&&!open;
  }
  setMenu(false);
  narrow.addEventListener('change',()=>{
    const focused=options.contains(d.activeElement);
    setMenu(false);
    if(focused&&narrow.matches)menu.focus({preventScroll:true});
  });
  menu.addEventListener('click',()=>setMenu(!menuOpen()));
  header.addEventListener('keydown',event=>{
    if(menuOpen()&&event.key==='Escape'){
      setMenu(false);
      menu.focus();
    }
  });
  options.addEventListener('click',event=>{
    const link=event.target.closest('a[href^="#"]');
    if(!link||!menuOpen()||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
    const section=d.querySelector(link.hash);
    setMenu(false);
    if(section){
      section.tabIndex=-1;
      section.focus({preventScroll:true});
    }
  });
  for(const type of ['click','focusin']){
    d.addEventListener(type,event=>{
      if(menuOpen()&&!header.contains(event.target))setMenu(false);
    });
  }
  const cards=[...d.querySelectorAll('[data-project]')];
  const booking=d.querySelector('#booking');
  const preview=d.querySelector('#project-preview');
  const cv=d.querySelector('#cv-preview');
  const certificate=d.querySelector('#company-certificate');
  const reel=d.querySelector('#preview-reel');
  const demo=d.querySelector('#preview-demo');
  preview.addEventListener('close',()=>{ if(!reel.hidden)reel.pause(); });
  for(const dialog of [booking,preview,cv,certificate]){
    dialog.querySelector('[data-close]').addEventListener('click',()=>dialog.close());
    dialog.addEventListener('click',event=>{
      if(event.target!==dialog)return;
      const box=dialog.getBoundingClientRect();
      if(event.clientX<box.left || event.clientX>box.right || event.clientY<box.top || event.clientY>box.bottom)dialog.close();
    });
  }
  if(typeof certificate.showModal==='function'){
    const link=d.querySelector('[data-certificate]');
    const copy=certificate.querySelector('[data-copy-rc]');
    const status=certificate.querySelector('.certificate-status');
    const image=certificate.querySelector('[data-certificate-image]');
    const first=certificate.querySelector('[data-close]');
    const last=certificate.querySelector('.certificate-links a:last-child');
    link.setAttribute('aria-haspopup','dialog');
    link.addEventListener('click',event=>{
      if(event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
      event.preventDefault();
      if(!image.hasAttribute('src'))image.src=link.href;
      status.textContent='';
      // Cancel any in-flight smooth anchor scroll before locking the viewport.
      window.scrollTo({top:window.scrollY,behavior:'instant'});
      certificate.showModal();
    });
    certificate.addEventListener('keydown',event=>{
      if(event.key!=='Tab'||event.altKey||event.ctrlKey||event.metaKey)return;
      const end=event.shiftKey?first:last;
      if(d.activeElement!==end)return;
      event.preventDefault();
      (event.shiftKey?last:first).focus();
    });
    if(navigator.clipboard?.writeText){
      copy.hidden=false;
      copy.addEventListener('click',async ()=>{
        try{
          await navigator.clipboard.writeText(certificate.querySelector('.certificate-rc strong').textContent);
          status.textContent='RC copied.';
        }catch{
          status.textContent='Couldn’t copy. Select and copy the number shown.';
        }
      });
    }
  }

  if(typeof booking.showModal==='function'&&typeof preview.showModal==='function'){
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

    const cvLink=d.querySelector('[data-cv]');
    if(cvLink&&typeof cv.showModal==='function')cvLink.addEventListener('click',event=>{
      if(event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
      event.preventDefault();cv.showModal();
    });

    cards.forEach(c=>c.addEventListener('click',event=>{
      if(event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
      event.preventDefault();
      preview.querySelector('#preview-title').textContent=c.querySelector('h3').textContent;
      preview.querySelector('#preview-description').textContent=c.querySelector('p').textContent.replace(/\s*↗$/,'');
      preview.querySelector('#preview-label').textContent=c.querySelector('.badge')?.textContent||'Selected work';
      const source=c.querySelector('img'), image=preview.querySelector('#preview-image');
      const featured=c.dataset.project==='grind-district';
      reel.hidden=!featured; demo.hidden=!featured;
      if(featured&&!reel.getAttribute('src'))reel.src=c.href;
      if(!featured&&!reel.paused)reel.pause();
      image.hidden=featured||!source;
      if(!featured&&source){image.src=source.currentSrc||source.src;image.alt=source.alt;}
      const visit=preview.querySelector('#preview-link');
      visit.href=featured?'https://www.grinddistrict.app/':c.href; visit.firstChild.textContent=featured?'Play Grind District ':(c.dataset.action||'Open project')+' ';
      preview.showModal();
      if(featured){
        reel.currentTime=0;
        // The visitor explicitly tapped Play. Native controls stay available if playback is blocked.
        void reel.play().catch(()=>{});
      }
    }));
  }
  const low=matchMedia('(prefers-reduced-motion: reduce)');
  const props=[...d.querySelectorAll('.project-sample')];
  const links=[...d.querySelectorAll('.site-head nav a')];
  const sections=links.map(a=>[a,d.querySelector(a.hash)]).sort((a,b)=>a[1].offsetTop-b[1].offsetTop);
  let raf=0;
  function paint(){
    raf=0;
    const height=innerHeight;
    let active;
    for(const [a,section] of sections)if(section.getBoundingClientRect().top<=height*.45)active=a;
    for(const a of links)if(a===active)a.setAttribute('aria-current','true');else a.removeAttribute('aria-current');
    for(const el of props) {
      const b=el.getBoundingClientRect();
      const phase=Math.max(-1,Math.min(1,(height*.52-b.top-b.height*.5)/Math.max(1,height)));
      el.style.setProperty('--drift',low.matches?'0px':(phase*24).toFixed(1)+'px');
      el.style.setProperty('--float',low.matches?'0px':(-phase*28).toFixed(1)+'px');
    }
  }
  const queue=()=>{if(!raf)raf=requestAnimationFrame(paint);};
  addEventListener('scroll',queue,{passive:true});addEventListener('resize',queue,{passive:true});addEventListener('load',queue,{once:true});low.addEventListener('change',queue);queue();
})();


(() => {
  const d = document, root = d.documentElement;
  const low = matchMedia('(prefers-reduced-motion: reduce)');

  // Scroll-driven portrait parallax and a slight scale settle.
  const portrait = d.querySelector('.hero-art img');
  const hero = d.querySelector('.hero');
  let praf = 0;
  function paintPortrait() {
    praf = 0;
    if (!portrait || !hero) return;
    if (low.matches) { portrait.style.removeProperty('--portrait-y'); portrait.style.removeProperty('--portrait-s'); return; }
    const h = hero.offsetHeight || 1;
    const t = Math.max(0, Math.min(1, scrollY / h));
    portrait.style.setProperty('--portrait-y', (t * 46).toFixed(1) + 'px');
    portrait.style.setProperty('--portrait-s', (1 - t * 0.06).toFixed(3));
  }
  const queuePortrait = () => { if (!praf) praf = requestAnimationFrame(paintPortrait); };
  addEventListener('scroll', queuePortrait, { passive: true });
  addEventListener('resize', queuePortrait, { passive: true });
  low.addEventListener('change', queuePortrait);
  paintPortrait();

  // Masked heading reveals and soft section reveals.
  const masks = [...d.querySelectorAll('main h2')];
  const blocks = [...d.querySelectorAll('.conversion-friction p, .method-list li, .project-deck, .project-sample, .agent, .studio-credit, .prototype-grid > *, .evidence-list article, .shop-note, .shop-item, .about-art, .about-copy > p:not(.kicker), .about-links, .faq-stack details, .contact-prompt, .contact-actions')];
  masks.forEach(el => el.classList.add('reveal-mask'));
  blocks.forEach(el => el.classList.add('reveal'));
  const groups = new Map();
  blocks.forEach(el => {
    const parent = el.parentElement;
    const i = groups.get(parent) || 0;
    groups.set(parent, i + 1);
    el.style.setProperty('--reveal-delay', Math.min(i, 4) * 0.09 + 's');
  });
  const all = [...masks, ...blocks];
  const showAll = () => all.forEach(el => el.classList.add('is-in'));
  if (low.matches || !('IntersectionObserver' in window)) {
    showAll();
  } else {
    root.classList.add('motion-ready');
    const io = new IntersectionObserver(entries => {
      for (const e of entries) {
        if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
      }
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.05 });
    all.forEach(el => io.observe(el));
    // Safety net: nothing stays invisible, even if the observer never fires (print, anchor jumps, odd viewports).
    const rescue = () => {
      const vh = innerHeight;
      all.forEach(el => {
        if (el.classList.contains('is-in')) return;
        const b = el.getBoundingClientRect();
        if (b.top < vh && b.bottom > 0) el.classList.add('is-in');
      });
    };
    addEventListener('scroll', () => requestAnimationFrame(rescue), { passive: true });
    addEventListener('beforeprint', showAll);
    setTimeout(() => {
      // Anything above the fold that the observer missed becomes visible.
      rescue();
      all.forEach(el => { if (el.getBoundingClientRect().top < innerHeight) el.classList.add('is-in'); });
    }, 2500);
    low.addEventListener('change', () => { if (low.matches) showAll(); });
  }

  // Shop rail: vertical wheel scrolls sideways on desktop, like the original shop reel.
  const rail = d.querySelector('.shop-rail');
  if (rail) {
    rail.addEventListener('wheel', e => {
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY) || e.ctrlKey) return;
      const max = rail.scrollWidth - rail.clientWidth;
      if (max < 2) return;
      const left = rail.scrollLeft;
      if ((e.deltaY > 0 && left < max - 1) || (e.deltaY < 0 && left > 1)) {
        e.preventDefault();
        rail.scrollLeft = left + e.deltaY;
      }
    }, { passive: false });
    rail.addEventListener('keydown', e => {
      const step = Math.max(240, rail.clientWidth * 0.6);
      if (e.key === 'ArrowRight') { rail.scrollBy({ left: step, behavior: low.matches ? 'auto' : 'smooth' }); e.preventDefault(); }
      if (e.key === 'ArrowLeft') { rail.scrollBy({ left: -step, behavior: low.matches ? 'auto' : 'smooth' }); e.preventDefault(); }
    });
  }
})();
