/* Light/dark: a saved choice wins; otherwise the visitor's phone/computer setting (and it follows that
   setting live until they press 🌓). Runs in <head> so there's no flash. site.css has a no-JS fallback. */
(function(){
  var K='scd-theme', d=document.documentElement, mq=window.matchMedia&&matchMedia('(prefers-color-scheme: dark)');
  function saved(){ try{ var t=localStorage.getItem(K); return (t==='dark'||t==='light')?t:''; }catch(e){ return ''; } }
  function apply(){ d.dataset.theme=saved()||(mq&&mq.matches?'dark':'light'); }
  apply();
  if(mq){ var on=function(){ if(!saved()) apply(); }; mq.addEventListener?mq.addEventListener('change',on):mq.addListener&&mq.addListener(on); }
  document.addEventListener('click',function(e){
    if(!e.target.closest('[data-theme-toggle]')) return;
    var n=d.dataset.theme==='dark'?'light':'dark'; d.dataset.theme=n;
    try{ localStorage.setItem(K,n); }catch(e){}
  });
})();

/* Pictures open large when tapped (2026-11-19; sets added 2026-12-09). In a gallery, grid or section the large view
   steps ‹ › (buttons, arrow keys, swipe) through that same set only. Esc, ✕ or a tap outside the picture closes. */
(function(){
  var dlg, items=[], at=0, from=null;
  function box(){
    if(dlg) return dlg;
    dlg=document.createElement('dialog'); dlg.className='zoom-view'; dlg.setAttribute('aria-label','Large view');
    dlg.innerHTML='<button type="button" class="zoom-x" aria-label="Close">✕</button>'+
      '<button type="button" class="zoom-nav zoom-prev" aria-label="Previous">‹</button><figure></figure>'+
      '<button type="button" class="zoom-nav zoom-next" aria-label="Next">›</button>';
    dlg.addEventListener('click',function(e){
      if(swiped){ swiped=false; return; }
      if(e.target.closest('.zoom-prev')) return go(-1);
      if(e.target.closest('.zoom-next')) return go(1);
      if(e.target.closest('video,figcaption')) return;
      dlg.close();
    });
    dlg.addEventListener('keydown',function(e){ if(e.key==='ArrowLeft'){e.preventDefault();go(-1);} if(e.key==='ArrowRight'){e.preventDefault();go(1);} });
    var x0=null, swiped=false;
    dlg.addEventListener('pointerdown',function(e){ x0=e.clientX; });
    dlg.addEventListener('pointerup',function(e){ if(x0!==null&&Math.abs(e.clientX-x0)>50){ swiped=true; go(e.clientX<x0?1:-1); } x0=null; });
    dlg.addEventListener('close',function(){ var f=dlg.querySelector('figure'); f.innerHTML='';
      if(from&&from.gal) from.gal.goTo(at); from=null; });
    document.body.appendChild(dlg); return dlg;
  }
  function slideOf(el){ var s=el.closest('.gal-slide'); return s; }
  function itemOf(el){
    var s=slideOf(el), cap=s&&s.querySelector('figcaption'), v=s&&s.querySelector('video');
    if(v) return {v:v.querySelector('source')?v.querySelector('source').src:v.src, poster:v.poster, alt:v.getAttribute('aria-label')||'', cap:cap?cap.textContent:''};
    var fc=el.closest('figure')&&el.closest('figure').querySelector('figcaption');
    return {src:el.currentSrc||el.src, alt:el.alt||'', cap:(cap||fc)?(cap||fc).textContent:''};
  }
  function draw(){
    var it=items[at], f=dlg.querySelector('figure');
    f.innerHTML='';
    if(it.v){ var v=document.createElement('video'); v.controls=true; v.muted=true; v.playsInline=true; v.autoplay=true; v.poster=it.poster||'';
      v.src=it.v; v.setAttribute('aria-label',it.alt); f.appendChild(v); }
    else { var im=document.createElement('img'); im.src=it.src; im.alt=it.alt; f.appendChild(im); }
    var c=document.createElement('figcaption'); c.textContent=(items.length>1?(at+1)+' / '+items.length+' · ':'')+(it.cap||''); f.appendChild(c);
    dlg.querySelector('.zoom-prev').hidden=dlg.querySelector('.zoom-next').hidden=items.length<2;
  }
  function go(d){ if(items.length<2) return; at=(at+d+items.length)%items.length; draw(); }
  function show(el){
    var g=el.closest('.gal'), scope=g||el.closest('.grid,.phones,section')||document.body, list;
    if(g){ list=[].slice.call(g.querySelectorAll('.gal-slide')).map(function(s){ return s.querySelector('img,video'); }); }
    else { list=[].slice.call(scope.querySelectorAll('img')).filter(zoomable); }
    items=list.map(itemOf); at=Math.max(0,list.indexOf(el)); from={gal:g&&g._gal};
    box(); draw(); if(dlg.showModal) dlg.showModal(); else dlg.setAttribute('open','');
  }
  function zoomable(el){ return el&&el.tagName==='IMG'&&!el.closest('a,button,dialog,header,.no-zoom'); }
  document.addEventListener('click',function(e){ if(zoomable(e.target)){ e.preventDefault(); show(e.target); } });
  document.addEventListener('keydown',function(e){ if((e.key==='Enter'||e.key===' ')&&zoomable(e.target)){ e.preventDefault(); show(e.target); } });
  function mark(){ Array.prototype.forEach.call(document.querySelectorAll('main img'),function(i){
    if(!zoomable(i)) return; i.tabIndex=0; i.setAttribute('role','button'); if(!i.title) i.title='Tap to enlarge'; }); }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',mark); else mark();
})();

/* Galleries (2026-12-09): swipe on phones, ‹ › buttons, arrow keys on the focused gallery, a count and dots.
   Without JavaScript the track still scrolls sideways. A video that leaves view is paused. */
(function(){
  function init(g){
    var t=g.querySelector('.gal-track'), s=[].slice.call(t.children), n=s.length;
    if(n<2) return;
    var bar=document.createElement('div'); bar.className='gal-bar';
    bar.innerHTML='<button type="button" class="gal-prev" aria-label="Previous picture">‹</button>'+
      '<div class="gal-mid"><span class="gal-count" aria-live="polite"></span><span class="gal-dots" aria-hidden="true">'+
      s.map(function(){return '<i></i>';}).join('')+'</span></div>'+
      '<button type="button" class="gal-next" aria-label="Next picture">›</button>';
    g.appendChild(bar);
    var cnt=bar.querySelector('.gal-count'), dots=[].slice.call(bar.querySelectorAll('.gal-dots i')),
        prev=bar.querySelector('.gal-prev'), next=bar.querySelector('.gal-next'), cur=-1;
    function idx(){ return Math.max(0,Math.min(n-1,Math.round(t.scrollLeft/Math.max(1,t.clientWidth)))); }
    function paint(){ var i=idx(); if(i===cur) return; cur=i;
      cnt.textContent=(i+1)+' / '+n; dots.forEach(function(d,k){ d.className=k===i?'on':''; });
      prev.disabled=i===0; next.disabled=i===n-1;
      s.forEach(function(sl,k){ sl.setAttribute('aria-hidden',k===i?'false':'true');
        var v=sl.querySelector('video'); if(v&&k!==i&&!v.paused) v.pause(); }); }
    function goTo(i){ i=Math.max(0,Math.min(n-1,i)); t.scrollTo({left:i*t.clientWidth,behavior:'smooth'}); }
    g._gal={goTo:goTo};
    prev.addEventListener('click',function(){ goTo(idx()-1); });
    next.addEventListener('click',function(){ goTo(idx()+1); });
    t.tabIndex=0;
    t.addEventListener('keydown',function(e){ if(e.key==='ArrowLeft'){e.preventDefault();goTo(idx()-1);} if(e.key==='ArrowRight'){e.preventDefault();goTo(idx()+1);} });
    var raf=0; t.addEventListener('scroll',function(){ if(!raf) raf=requestAnimationFrame(function(){ raf=0; paint(); }); },{passive:true});
    window.addEventListener('resize',function(){ cur=-1; paint(); });
    paint();
  }
  function all(){ [].forEach.call(document.querySelectorAll('.gal'),init); }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',all); else all();
})();

/* Looping clips (2026-11-25): a ⏸ button on each; visitors who ask for reduced motion get the still picture. */
(function(){
  function set(v,b,play){ if(play){ var p=v.play(); if(p&&p.catch) p.catch(function(){}); } else v.pause();
    b.textContent=play?'⏸':'▶'; b.setAttribute('aria-label',play?'Pause the clip':'Play the clip'); }
  function init(){
    var still=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
    Array.prototype.forEach.call(document.querySelectorAll('video[data-loop]'),function(v){
      var b=document.createElement('button'); b.type='button'; b.className='lp';
      v.parentNode.insertBefore(b,v.nextSibling);
      var held=false;                                   /* 2026-12-30: play only on screen; a visitor's own pause sticks */
      if(still){ v.removeAttribute('autoplay'); held=true; set(v,b,false); }
      else if('IntersectionObserver' in window){ set(v,b,v.autoplay);
        new IntersectionObserver(function(es){ var on=es[es.length-1].isIntersecting; if(!held) set(v,b,on); },{threshold:.25}).observe(v); }
      else set(v,b,true);
      b.addEventListener('click',function(){ held=!v.paused; set(v,b,v.paused); });
    });
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',init); else init();
})();
