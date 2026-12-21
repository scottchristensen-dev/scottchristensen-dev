/* Arcade (2026-12-08). One page: the game list, and a player that opens over it (an iframe of play-game.html?embed=1)
   so ✕ brings you straight back to the list — no reload, scroll kept. One shared Godot engine (assets/play/godot.*,
   downloaded once and then cached) + one small pack per game. Nothing downloads until a game is opened.
   play_sync (Website Studio) rewrites GAMES entries (name, pck, file) when the Arcade ships a new pack — keep that shape. */
(function(){
  var WASM_ST=39514754, WASM_MT=38820072;
  /* 2026-12-12 iPhone lag: every Apple browser (all iOS/iPadOS browsers are WebKit, plus Mac Safari) gets the
     no-threads engine — Godot's own docs: threaded web exports always had problems on macOS/iOS.
     ?engine=st|mt on play.html forces one engine (testing); ?perf=1 shows fps / engine / sharpness in the game. */
  var UA=navigator.userAgent;
  var APPLE=/iPhone|iPad|iPod/.test(UA)||(/Macintosh/.test(UA)&&navigator.maxTouchPoints>1)||
    (/AppleWebKit/.test(UA)&&!/Chrome|Chromium|CriOS|Edg|OPR|Firefox|FxiOS|Android/.test(UA));
  var FORCE=new URLSearchParams(location.search).get('engine');
  coi();
  var GAMES={
    starfall:{name:'Starfall Tetris',pck:2319664,file:'starfall-b22c3da9.pck'},
    bloom:{name:'Hex Bloom',pck:662448,file:'bloom-b1d3093d.pck'},
    hex:{name:'Hex Dodge',pck:210180,file:'hex-51d3c092.pck'},
    tessera:{name:'Tessera',pck:231808,file:'tessera-dd6f9c7c.pck'},
    marble:{name:'Marble Roll',pck:255108,file:'marble-95bfb224.pck'},
    art:{name:'Art Toy',pck:308924,file:'art-a0716c7b.pck'}
,
    arena:{name:'Arena Shooter',pck:283908,file:'arena-d700623f.pck'},
    arrows:{name:'Arrow Escape',pck:220236,file:'arrows-3fffeb2a.pck'},
    decant:{name:'Decant',pck:216780,file:'decant-9aca8d5a.pck'},
    facet:{name:'Facet',pck:284068,file:'facet-30c63d1d.pck'},
    hold:{name:'Holdfast',pck:215576,file:'hold-d45bd7dd.pck'},
    kick:{name:'Kickoff',pck:215368,file:'kick-45255198.pck'},
    stride:{name:'Longstride',pck:216364,file:'stride-7d111bec.pck'},
    mill:{name:'Millstead',pck:212756,file:'mill-ccdb2298.pck'},
    pidi:{name:'Pidima',pck:305612,file:'pidi-be3b021a.pck'},
    race:{name:'Driftline',pck:527352,file:'race-fc25a580.pck'},
    triad:{name:'Triad',pck:224440,file:'triad-e2af0194.pck'},
    twofold:{name:'Twofold',pck:224944,file:'twofold-da95c97c.pck'},
    case:{name:'Gaslight',pck:199880,file:'case-3c03335c.pck'},
    dive:{name:'Fathom',pck:196284,file:'dive-f30ac7e0.pck'},
    paddle:{name:'Paddlewheel',pck:205392,file:'paddle-1e2a0f55.pck'},
    sherwood:{name:'Sherwood',pck:189468,file:'sherwood-d18c367e.pck'},
    wing:{name:'Second Star',pck:203132,file:'wing-15f0e452.pck'},
    escape:{name:'Latchkey',pck:197764,file:'escape-71c282ec.pck'},
    tumble:{name:'Tumbleglass',pck:281212,file:'tumble-2251b702.pck'}
  };
  /* Card text, tags and order. Tags: puzzle · action · 3d · build · creative. */
  /* Games whose layout works on a wide screen (all 18 checked 2026-12-09: each pack rendered at 1600×900 on its title and in play — the kit lays out sideways). A game not listed always uses the phone shape. */
  var WIDE={starfall:1,bloom:1,hex:1,tessera:1,marble:1,art:1,arena:1,arrows:1,decant:1,facet:1,hold:1,kick:1,stride:1,mill:1,pidi:1,race:1,triad:1,twofold:1};
  var INFO={
    starfall:{tag:'puzzle',line:'Falling blocks across four strange skies; eight modes, including a versus bot.',how:'Touch · keys: arrows, Space drop, C hold'},
    bloom:{tag:'puzzle',line:'Turn three tiles, match colours, grow a bloom. Five modes.',how:'Touch · keys: arrows pick, E / Q turn'},
    hex:{tag:'action',line:'Spin through the gaps; the walls land on the beat.',how:'Touch · keys: ← →'},
    tessera:{tag:'puzzle',line:'Fill a row or column to clear it; includes a 40-board adventure.',how:'Drag · keys: 1–3 pick, arrows, Enter, R turn'},
    marble:{tag:'3d',line:'Roll, jump and boost on the beat across 12 tracks.',how:'Drag · keys: arrows, Space jump'},
    art:{tag:'creative',line:'No score: lead a swarm that paints, and the ink plays notes.',how:'Drag · keys: arrows steer, Space dive'},
    twofold:{tag:'puzzle',line:'Drag two the same together; they grow into one. 12 levels, 14 world looks.',how:'Drag · keys: arrows, Enter pick / drop'},
    triad:{tag:'puzzle',line:'Tap tiles into the tray; three alike clear. Keep the tray from filling.',how:'Tap · keys: arrows, Enter'},
    facet:{tag:'puzzle',line:'Swap gems, line up three or more, chain the cascades.',how:'Swap · keys: arrows, Enter + arrow swaps'},
    decant:{tag:'puzzle',line:'Pour the colours until each tube holds one. Calm, with a timer if you want it.',how:'Tap · keys: arrows, Enter'},
    arrows:{tag:'puzzle',line:'Tap an arrow; if its way is clear, it flies out. Empty the board.',how:'Tap · keys: arrows, Enter'},
    pidi:{tag:'action',line:'Run, jump, reach the flag. My own run-and-jump engine.',how:'Touch · keys: arrows / WASD, Space jump'},
    stride:{tag:'action',line:'Endless lane runner: swipe to switch, up to jump, down to slide.',how:'Swipe · keys: arrows / WASD'},
    kick:{tag:'action',line:'One tap to shoot; read the keeper. Penalty rounds that get sharper.',how:'Tap · keys: arrows, Space'},
    arena:{tag:'3d',line:'First-person waves that land on the beat; three arenas.',how:'Drag to look · tap to fire · WASD, Space'},
    race:{tag:'3d',line:'Driftline: anti-grav racing. Hold a turn to drift, let go to boost.',how:'Touch · keys: ← →, Space'},
    hold:{tag:'build',line:'Holdfast: build towers on the path and hold the gate through the waves.',how:'Tap · keys: 1–4, Enter'},
    mill:{tag:'build',line:'Millstead: grow a town from one lemon stand. A quiet tycoon.',how:'Tap · keys: ↑ ↓, Enter, → buy, C cart'},
    case:{tag:'puzzle',line:'A quiet study, a locked case, and only logic to open it.',how:'Tap the grid · accuse when sure'},
    dive:{tag:'action',line:'Dig deep, haul treasure, surface before your air runs out.',how:'Hold a direction to swim or drill'},
    paddle:{tag:'action',line:'Tap to the beat. Keep the riverboat singing.',how:'Tap a lane on the beat · hold long notes'},
    sherwood:{tag:'action',line:'Draw, aim, let fly. Beat the wind and the Sheriff\'s men.',how:'Aim and let fly · mind the wind'},
    wing:{tag:'action',line:'Hold to dive, let go to soar. Fly to the second star.',how:'Hold to dive, let go to soar'},
    escape:{tag:'puzzle',line:'A locked room, a story, and the way out.',how:'Tap to search · hold an item, tap where it fits'},
    tumble:{tag:'puzzle',line:'Turn the room. Down follows you.',how:'Drag to turn the room · tap a lit cell'}
  };
  var ORDER=['starfall','bloom','twofold','triad','facet','tessera','decant','arrows','hex','pidi','stride','kick','marble','race','arena','hold','mill','art','case','dive','paddle','sherwood','wing','escape','tumble'];
  var TAGS={all:'All',puzzle:'Puzzle',action:'Action','3d':'3D',build:'Build',creative:'Creative'};
  /* 2026-12-10 smooth audio: the threaded engine (assets/play-mt) mixes sound on its own thread, so a heavy frame
     can't starve the music. It needs a cross-origin-isolated page (coi-sw.js adds the headers). Not isolated → the
     old no-threads engine, exactly as before. */
  var CAN_MT=!!(window.crossOriginIsolated&&typeof SharedArrayBuffer!=='undefined');
  var MT=FORCE==='mt'?CAN_MT:FORCE==='st'?false:(CAN_MT&&!APPLE);
  var WASM=MT?WASM_MT:WASM_ST, BASE=MT?'assets/play-mt/godot':'assets/play/godot';
  function $(id){ return document.getElementById(id); }
  function q(){ return new URLSearchParams(location.search); }
  function pack(id,g){ return 'assets/play/packs/'+(g.file||id+'.pck'); }

  /* What to tell a visitor whose browser has WebGL off — named for the browser they are actually in. */
  function glHelp(){
    var u=navigator.userAgent, phone=/Android|iPhone|iPad/.test(u);
    if(/Edg\//.test(u)) return 'In Edge: Settings → System and performance → turn on "Use graphics acceleration when available", then restart Edge.';
    if(/Firefox\//.test(u)) return 'In Firefox: Settings → General → Performance → untick "Use recommended performance settings" and tick "Use hardware acceleration when available", then restart Firefox. Also check about:config → webgl.disabled is false.';
    if(/Chrome\//.test(u)&&!phone) return 'In Chrome: Settings → System → turn on "Use graphics acceleration when available", then Relaunch. If it is already on, open chrome://gpu: "WebGL: Disabled" there means this computer\'s graphics driver is blocked.';
    if(/Safari\//.test(u)&&!/Chrome\//.test(u)) return 'In Safari: Settings → Advanced → turn on "Show features for web developers", then Feature Flags → make sure WebGL is on.';
    return 'Turn on hardware or graphics acceleration in this browser\'s settings, then restart it.';
  }
  function hasGL(){ try{ var c=document.createElement('canvas'); return !!(c.getContext('webgl2')||c.getContext('webgl')); }catch(e){ return false; } }

  /* ---------- the game page (play-game.html) ---------- */
  function player(){
    var stage=$('pl-stage'); if(!stage) return;
    var id=q().get('g')||'', g=GAMES[id], embed=q().get('embed')==='1';
    if(!embed){ location.replace('play.html'+(g?'#g='+id:'')); return; }   // old links open inside the Arcade
    document.documentElement.classList.add('embed');
    document.title=(g?g.name:'Game')+' — Play — Scott Christensen';
    if(!g){ fail('That game is not on the site.'); return; }
    $('pl-name').textContent=g.name;
    var msg=$('pl-msg'), bar=$('pl-prog'), load=$('pl-load');
    function fail(t){ msg.textContent=t; bar.hidden=true; load.classList.add('err');
      try{ parent.postMessage({arcade:'failed',id:id},location.origin); }catch(e){} }
    if(typeof Engine!=='undefined') go();
    else { var es=document.createElement('script'); es.src=BASE+'.js'; es.onload=go;
      es.onerror=function(){ fail('The game engine did not load. Check your connection and reload.'); };
      document.head.appendChild(es); }
    function go(){
    if(typeof Engine==='undefined'){ fail('The game engine did not load. Check your connection and reload.'); return; }
    try{ parent.postMessage({arcade:'engine',mt:MT},location.origin); }catch(e){}
    if(!Engine.isWebGLAvailable()){ fail('3D graphics (WebGL) are switched off in this browser, so the game cannot start. '+glHelp()+' The games also run on any recent phone.'); return; }
    var cv=$('canvas'), box=cv.parentNode, started=false, wide=q().get('wide')==='1';
    /* 2026-12-12 phones: no pinch / double-tap zoom, no long-press menu inside the game frame */
    ['gesturestart','gesturechange'].forEach(function(t){ document.addEventListener(t,function(e){ e.preventDefault(); },{passive:false}); });
    document.addEventListener('dblclick',function(e){ e.preventDefault(); });
    document.addEventListener('contextmenu',function(e){ e.preventDefault(); });
    /* 2026-12-12 sharpness: a pixel budget (phones draw far fewer pixels than DPR 2 asks for), then an automatic
       step down if the game keeps missing frames. Games use stretch canvas_items, so only sharpness changes — never
       the layout. The step is remembered per game on this device. */
    var COARSE=!!(window.matchMedia&&matchMedia('(pointer:coarse)').matches), CAP=COARSE?1.1e6:3.7e6;
    var RK='arcade-rs-'+id, scale=1, rnow=1, atFloor=false;
    try{ scale=Math.min(1,Math.max(0.3,parseFloat(localStorage.getItem(RK))||1)); }catch(e){}
    function fit(){ // Phone: a 9:16 column as tall as the screen. Wide (games that lay out sideways): the whole space.
      var w=box.clientWidth, h=box.clientHeight, cw=wide?w:Math.floor(Math.min(w, h*9/16));
      if(cw<1||h<1) return;
      cv.style.width=cw+'px'; cv.style.height=h+'px';
      // the engine runs with canvasResizePolicy 0 and follows the canvas buffer size, so resizing it here
      // (window resize, full screen, Phone/Wide switch) re-lays the game out live — no reload
      var dpr=Math.min(window.devicePixelRatio||1,2), capR=Math.min(dpr,Math.sqrt(CAP/(cw*h))), floor=Math.min(1,capR);
      var r=Math.max(floor,capR*scale); atFloor=r<=floor+0.001; rnow=r;
      var bw=Math.round(cw*r), bh=Math.round(h*r);
      if(cv.width!==bw||cv.height!==bh){ cv.width=bw; cv.height=bh; } }
    var fitT=0; function refit(){ fit(); clearTimeout(fitT); fitT=setTimeout(fit,300); } // iOS reports the new size late
    fit(); window.addEventListener('resize',refit); window.addEventListener('orientationchange',refit);
    if(window.visualViewport) visualViewport.addEventListener('resize',refit);
    if(window.ResizeObserver) new ResizeObserver(function(){ fit(); }).observe(box);
    /* Frame watch. Lag = more than 1 frame in 5 taking over 1.6× the device's normal frame time, two 2-second
       windows running. A steady 30 fps (iPhone Low Power Mode) is a cap, not lag, and never lowers anything. */
    var perf=q().get('perf')==='1', hud=null, fpsN=0, fpsT=0, fps=0;
    if(perf){ hud=document.createElement('div'); hud.className='pl-perf'; box.appendChild(hud); }
    function lower(){ if(atFloor) return; scale=Math.max(0.3,scale*0.85);
      try{ localStorage.setItem(RK,String(scale)); }catch(e){} fit(); }
    function watch(){
      var last=0, best=1e9, n=0, slow=0, t0=0, bad=0, skip=performance.now()+3000;
      function tick(t){
        if(document.hidden){ last=0; t0=0; requestAnimationFrame(tick); return; }
        if(last){ var d=t-last; if(d>4&&d<best) best=d; if(d<250&&t>skip){ n++; if(d>best*1.6) slow++; } fpsN++; }
        last=t; if(!t0) t0=t; if(!fpsT) fpsT=t;
        if(t-fpsT>=500){ fps=Math.round(fpsN*1000/(t-fpsT)); fpsN=0; fpsT=t;
          if(hud) hud.textContent=fps+' fps · '+(MT?'MT':'ST')+' engine · '+cv.width+'×'+cv.height+' @'+rnow.toFixed(2)+'x'+(atFloor?' (lowest)':''); }
        if(t-t0>=2000){ if(n>20&&slow/n>0.2){ bad++; if(bad>=2){ lower(); bad=0; skip=t+1500; } } else bad=0; n=0; slow=0; t0=t; }
        requestAnimationFrame(tick);
      }
      requestAnimationFrame(tick);
    }
    window.addEventListener('message',function(e){ if(e.origin!==location.origin||!e.data||e.data.arcade!=='layout') return;
      wide=!!e.data.wide; fit(); if(started) cv.focus(); });
    var sizes={}; sizes[BASE+'.wasm']=WASM; sizes[pack(id,g)]=g.pck;
    var engine=new Engine({executable:BASE, mainPack:pack(id,g), canvas:cv, canvasResizePolicy:0,
      focusCanvas:true, fileSizes:sizes, args:[], experimentalVK:false, ensureCrossOriginIsolationHeaders:false,
      gdextensionLibs:[], emscriptenPoolSize:8, godotPoolSize:4, serviceWorker:''});
    var mb=function(n){ return (n/1048576).toFixed(1); };
    engine.startGame({onProgress:function(cur,total){
      if(total>0){ bar.value=cur/total; msg.textContent='Loading '+g.name+' — '+mb(cur)+' of '+mb(total)+' MB'; }
      else msg.textContent='Loading '+g.name+'…';
    // 2026-12-09: Shift+Esc leaves the game (plain Esc stays the game's own pause / back)
    if(parent!==window) document.addEventListener('keydown',function(e){ if(e.key==='Escape'&&e.shiftKey){ e.preventDefault();
      try{ parent.postMessage({arcade:'close'},location.origin); }catch(x){} } },true);
    }}).then(function(){ started=true; load.hidden=true; stage.classList.add('on'); cv.focus(); watch();
      try{ parent.postMessage({arcade:'started',id:id},location.origin); }catch(e){}
    }, function(e){ fail('The game could not start: '+((e&&e.message)||e)+'. Tap ✕ and try again.'); });
    }
  }

  /* ---------- the Arcade page (play.html) ---------- */
  function arcade(){
    var grid=$('ar-grid'); if(!grid) return;
    var chips=$('ar-chips'), ov=$('ar-player'), frame=$('ar-frame'), title=$('ar-title'), hint=$('ar-hint');
    var cur='', filter='all', scrollY=0;
    var warn=$('ar-nogl'); if(warn&&!hasGL()){ warn.querySelector('[data-help]').textContent=glHelp(); warn.hidden=false; }
    function esc(s){ return String(s).replace(/[&<>"]/g,function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]; }); }
    function card(id){
      var g=GAMES[id], i=INFO[id]||{};
      return '<article class="game" data-tag="'+(i.tag||'')+'" data-id="'+id+'">'+
        '<img src="assets/img/play-'+id+'.webp" width="390" height="792" loading="lazy" class="no-zoom" alt="'+esc(g.name)+' in play">'+
        '<h3>'+esc(g.name)+'</h3><p>'+esc(i.line||'')+'</p>'+
        '<ul class="badges"><li>'+esc(TAGS[i.tag]||'')+'</li><li>'+esc(i.how||'')+'</li></ul>'+
        '<button type="button" class="btn" data-play="'+id+'" aria-label="Play '+esc(g.name)+'">▶ Play</button></article>';
    }
    var ids=ORDER.filter(function(k){ return GAMES[k]; }).concat(Object.keys(GAMES).filter(function(k){ return ORDER.indexOf(k)<0; }));
    grid.innerHTML=ids.map(card).join('');
    var count=$('ar-count'); if(count) count.textContent=ids.length;
    if(chips){
      chips.innerHTML=Object.keys(TAGS).map(function(t){ return '<button type="button" data-tag="'+t+'" aria-pressed="'+(t==='all')+'">'+TAGS[t]+'</button>'; }).join('');
      chips.addEventListener('click',function(e){ var b=e.target.closest('[data-tag]'); if(!b) return; filter=b.dataset.tag;
        Array.prototype.forEach.call(chips.children,function(c){ c.setAttribute('aria-pressed',c===b); });
        Array.prototype.forEach.call(grid.children,function(c){ c.hidden=filter!=='all'&&c.dataset.tag!==filter; }); });
    }
    function visible(){ return ids.filter(function(k){ return filter==='all'||(INFO[k]||{}).tag===filter; }); }
    /* Desktop: ⛶ full screen (the whole player: bar + game) and a Phone / Wide layout switch for games that lay
       out sideways. Wide is remembered; phones in portrait never see the switch (both layouts are the same there). */
    var fsBtn=$('ar-fs'), lyBtn=$('ar-layout'), canFS=!!(document.fullscreenEnabled||document.webkitFullscreenEnabled);
    var pref='wide'; try{ pref=localStorage.getItem('arcade-layout')||'wide'; }catch(e){}
    function isFS(){ return !!(document.fullscreenElement||document.webkitFullscreenElement); }
    function landscape(){ return window.innerWidth>window.innerHeight*1.1; }
    function wideNow(){ return !!(cur&&WIDE[cur]&&pref==='wide'&&landscape()); }
    function syncUI(){
      if(fsBtn){ fsBtn.hidden=!canFS; var on=isFS(); fsBtn.setAttribute('aria-pressed',on);
        var sm=window.innerWidth<640; fsBtn.textContent=on?(sm?'⤡':'⤡ Exit full screen'):(sm?'⛶':'⛶ Full screen'); fsBtn.setAttribute('aria-label',on?'Leave full screen':'Play full screen'); }
      if(lyBtn){ lyBtn.hidden=!(cur&&WIDE[cur]&&landscape()); var w=wideNow();
        lyBtn.setAttribute('aria-pressed',w); lyBtn.textContent=w?'▭ Wide':'▯ Phone';
        lyBtn.setAttribute('aria-label',w?'Wide layout on — switch to the phone shape':'Phone shape — switch to the wide layout'); }
    }
    function tellLayout(){ try{ frame.contentWindow.postMessage({arcade:'layout',wide:wideNow()},location.origin); }catch(e){} syncUI(); }
    function toggleFS(){
      if(isFS()){ (document.exitFullscreen||document.webkitExitFullscreen).call(document); return; }
      var r=(ov.requestFullscreen||ov.webkitRequestFullscreen); if(!r) return;
      try{ var p=r.call(ov,{navigationUI:'hide'}); if(p&&p.catch) p.catch(function(){}); }catch(e){}
    }
    if(fsBtn) fsBtn.addEventListener('click',toggleFS);
    if(lyBtn) lyBtn.addEventListener('click',function(){ pref=wideNow()?'phone':'wide';
      try{ localStorage.setItem('arcade-layout',pref); }catch(e){} tellLayout(); });
    document.addEventListener('fullscreenchange',syncUI); document.addEventListener('webkitfullscreenchange',syncUI);
    window.addEventListener('resize',function(){ if(cur) tellLayout(); });
    function open(id,push){
      var g=GAMES[id]; if(!g) return;
      if(cur===''){ scrollY=window.scrollY; }
      cur=id; title.textContent=g.name; hint.textContent='Loading…';
      var pq=q(), extra=(pq.get('perf')==='1'?'&perf=1':'')+(/^(st|mt)$/.test(pq.get('engine')||'')?'&engine='+pq.get('engine'):'');
      frame.src='play-game.html?g='+encodeURIComponent(id)+'&embed=1'+(wideNow()?'&wide=1':'')+extra; syncUI();
      if(ov.hidden){ document.body.style.top=(-scrollY)+'px'; }
      ov.hidden=false; document.body.classList.add('ar-open'); keys();
      if(push!==false){ try{ history.pushState({g:id},'','#g='+id); }catch(e){} }
    }
    function close(pop){
      if(cur===''){ return; }
      if(isFS()){ try{ (document.exitFullscreen||document.webkitExitFullscreen).call(document); }catch(e){} }
      frame.src='about:blank'; ov.hidden=true; document.body.classList.remove('ar-open'); document.body.style.top='';
      var was=cur; cur='';
      window.scrollTo(0,scrollY);
      var c=grid.querySelector('[data-play="'+was+'"]'); if(c) c.focus({preventScroll:true});
      if(!pop){ try{ history.pushState({},'',location.pathname); }catch(e){} }
    }
    function step(d){ var v=visible(), i=v.indexOf(cur); if(v.length<2) return; open(v[(i+d+v.length)%v.length]); }
    grid.addEventListener('click',function(e){ var b=e.target.closest('[data-play]'); if(b) open(b.dataset.play); });
    // 2026-12-09: keyboard play — keys go to the game frame, not the page (arrows used to scroll the page and the
    // game never heard them). Re-focus on load, on start, and whenever the stage itself is clicked.
    function keys(){ if(!cur) return; try{ frame.focus({preventScroll:true}); if(frame.contentWindow) frame.contentWindow.focus(); }catch(e){} }
    frame.addEventListener('load',keys);
    ov.addEventListener('click',function(e){ if(!e.target.closest('button,a')) keys(); });
    $('ar-close').addEventListener('click',function(){ close(false); });
    $('ar-next').addEventListener('click',function(){ step(1); });
    $('ar-prev').addEventListener('click',function(){ step(-1); });
    document.addEventListener('keydown',function(e){
      if(!cur) return;
      if(e.key==='Escape'&&!isFS()) close(false);
      else if((e.key==='f'||e.key==='F')&&!e.ctrlKey&&!e.metaKey&&!e.altKey){ e.preventDefault(); toggleFS(); } });
    window.addEventListener('popstate',function(){ var m=/#g=(\w+)/.exec(location.hash); if(m&&GAMES[m[1]]) open(m[1],false); else close(true); });
    window.addEventListener('message',function(e){ if(e.origin!==location.origin||!e.data||!e.data.arcade) return;
      if(e.data.arcade==='close'){ close(false); return; }
      hint.textContent=e.data.arcade==='started'?'Running · ✕ or Shift+Esc brings you back':'Could not start · ✕ or ▸ for another game';
      if(e.data.arcade==='started'){ tellLayout(); keys(); } });
    var m=/#g=(\w+)/.exec(location.hash); if(m&&GAMES[m[1]]) open(m[1],false);
  }

  /* Register the smooth-audio worker; on the very first visit, reload play.html once so the worker can isolate it. */
  function coi(){
    if(!('serviceWorker' in navigator)||window.top!==window) return;
    if(APPLE&&FORCE!=='mt'){ try{ navigator.serviceWorker.getRegistrations().then(function(rs){ rs.forEach(function(r){
      var w=r.active||r.waiting||r.installing; if(w&&/coi-sw\.js/.test(w.scriptURL)) r.unregister(); }); }).catch(function(){}); }catch(e){}
      return; }
    if(window.crossOriginIsolated||!window.isSecureContext) return;
    if(!/\/play(\.html)?$/.test(location.pathname)) return;
    navigator.serviceWorker.register('coi-sw.js').then(function(){
      return navigator.serviceWorker.ready; }).then(function(){
      var k='arcade-coi-reload'; try{ if(sessionStorage.getItem(k)) return; sessionStorage.setItem(k,'1'); }catch(e){ return; }
      location.reload(); }).catch(function(){});
  }
  function init(){ player(); arcade(); }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',init); else init();
})();
