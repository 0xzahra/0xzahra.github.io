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
