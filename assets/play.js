/* Arcade (2026-12-08). One page: the game list, and a player that opens over it (an iframe of play-game.html?embed=1)
   so ✕ brings you straight back to the list — no reload, scroll kept. One shared Godot engine (assets/play/godot.*,
   downloaded once and then cached) + one small pack per game. Nothing downloads until a game is opened.
   play_sync (Website Studio) rewrites GAMES entries (name, pck, file) when the Arcade ships a new pack — keep that shape. */
(function(){
  var GAMES={
    starfall:{name:'Starfall Tetris',pck:2284920,file:'starfall-838b82e7.pck'},
    bloom:{name:'Hex Bloom',pck:191996,file:'bloom-9a604772.pck'},
    hex:{name:'Hex Dodge',pck:168444,file:'hex-f938d103.pck'},
    tessera:{name:'Tessera',pck:195752,file:'tessera-5bf0e1e6.pck'},
    marble:{name:'Marble Roll',pck:218076,file:'marble-fa48add0.pck'},
    art:{name:'Art Toy',pck:274180,file:'art-45cc246a.pck'}
,
    arena:{name:'Arena Shooter',pck:197288,file:'arena-bdd3877d.pck'},
    arrows:{name:'Arrow Escape',pck:180628,file:'arrows-a94bac31.pck'},
    decant:{name:'Decant',pck:177748,file:'decant-f9e91fb8.pck'},
    facet:{name:'Facet',pck:199172,file:'facet-d1e07ef0.pck'},
    hold:{name:'Holdfast',pck:179360,file:'hold-d59504b2.pck'},
    kick:{name:'Kickoff',pck:180096,file:'kick-d46e4fa4.pck'},
    stride:{name:'Longstride',pck:178868,file:'stride-59e1157c.pck'},
    mill:{name:'Millstead',pck:175548,file:'mill-42ef7551.pck'},
    pidi:{name:'Pidima',pck:271108,file:'pidi-6a32f44d.pck'},
    race:{name:'Driftline',pck:193964,file:'race-64c6150d.pck'},
    triad:{name:'Triad',pck:184352,file:'triad-a14fd042.pck'},
    twofold:{name:'Twofold',pck:186616,file:'twofold-7b1a4c73.pck'}
  };
  /* Card text, tags and order. Tags: puzzle · action · 3d · build · creative. */
  /* Games whose layout works on a wide screen (all 18 checked 2026-12-09: each pack rendered at 1600×900 on its title and in play — the kit lays out sideways). A game not listed always uses the phone shape. */
  var WIDE={starfall:1,bloom:1,hex:1,tessera:1,marble:1,art:1,arena:1,arrows:1,decant:1,facet:1,hold:1,kick:1,stride:1,mill:1,pidi:1,race:1,triad:1,twofold:1};
  var INFO={
    starfall:{tag:'puzzle',line:'Falling blocks across four strange skies; eight modes, including a versus bot.',how:'Touch · mouse'},
    bloom:{tag:'puzzle',line:'Turn three tiles, match colours, grow a bloom. Five modes.',how:'Touch · mouse'},
    hex:{tag:'action',line:'Spin through the gaps; the walls land on the beat.',how:'Touch · mouse'},
    tessera:{tag:'puzzle',line:'Fill a row or column to clear it; includes a 40-board adventure.',how:'Drag'},
    marble:{tag:'3d',line:'Roll, jump and boost on the beat across 12 tracks.',how:'Drag · jump'},
    art:{tag:'creative',line:'No score: lead a swarm that paints, and the ink plays notes.',how:'Drag'},
    twofold:{tag:'puzzle',line:'Drag two the same together; they grow into one. 12 levels, 14 world looks.',how:'Drag'},
    triad:{tag:'puzzle',line:'Tap tiles into the tray; three alike clear. Keep the tray from filling.',how:'Tap'},
    facet:{tag:'puzzle',line:'Swap gems, line up three or more, chain the cascades.',how:'Swap'},
    decant:{tag:'puzzle',line:'Pour the colours until each tube holds one. Calm, with a timer if you want it.',how:'Tap'},
    arrows:{tag:'puzzle',line:'Tap an arrow; if its way is clear, it flies out. Empty the board.',how:'Tap'},
    pidi:{tag:'action',line:'Run, jump, reach the flag. My own run-and-jump engine.',how:'Touch · keys'},
    stride:{tag:'action',line:'Endless lane runner: swipe to switch, up to jump, down to slide.',how:'Swipe · keys'},
    kick:{tag:'action',line:'One tap to shoot; read the keeper. Penalty rounds that get sharper.',how:'Tap'},
    arena:{tag:'3d',line:'First-person waves that land on the beat; three arenas.',how:'Drag to look · tap to fire · WASD'},
    race:{tag:'3d',line:'Driftline: anti-grav racing. Hold a turn to drift, let go to boost.',how:'Touch · keys'},
    hold:{tag:'build',line:'Holdfast: build towers on the path and hold the gate through the waves.',how:'Tap'},
    mill:{tag:'build',line:'Millstead: grow a town from one lemon stand. A quiet tycoon.',how:'Tap'}
  };
  var ORDER=['starfall','bloom','twofold','triad','facet','tessera','decant','arrows','hex','pidi','stride','kick','marble','race','arena','hold','mill','art'];
  var TAGS={all:'All',puzzle:'Puzzle',action:'Action','3d':'3D',build:'Build',creative:'Creative'};
  var WASM=39514754, BASE='assets/play/godot';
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
    if(typeof Engine==='undefined'){ fail('The game engine did not load. Check your connection and reload.'); return; }
    if(!Engine.isWebGLAvailable()){ fail('3D graphics (WebGL) are switched off in this browser, so the game cannot start. '+glHelp()+' The games also run on any recent phone.'); return; }
    var cv=$('canvas'), box=cv.parentNode, started=false, wide=q().get('wide')==='1';
    function fit(){ // Phone: a 9:16 column as tall as the screen. Wide (games that lay out sideways): the whole space.
      var w=box.clientWidth, h=box.clientHeight, cw=wide?w:Math.floor(Math.min(w, h*9/16));
      if(cw<1||h<1) return;
      cv.style.width=cw+'px'; cv.style.height=h+'px';
      // the engine runs with canvasResizePolicy 0 and follows the canvas buffer size, so resizing it here
      // (window resize, full screen, Phone/Wide switch) re-lays the game out live — no reload
      var r=Math.min(window.devicePixelRatio||1,2), bw=Math.round(cw*r), bh=Math.round(h*r);
      if(cv.width!==bw||cv.height!==bh){ cv.width=bw; cv.height=bh; } }
    fit(); window.addEventListener('resize',fit);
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
    }}).then(function(){ started=true; load.hidden=true; stage.classList.add('on'); cv.focus();
      try{ parent.postMessage({arcade:'started',id:id},location.origin); }catch(e){}
    }, function(e){ fail('The game could not start: '+((e&&e.message)||e)+'. Tap ✕ and try again.'); });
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
      frame.src='play-game.html?g='+encodeURIComponent(id)+'&embed=1'+(wideNow()?'&wide=1':''); syncUI();
      ov.hidden=false; document.body.classList.add('ar-open'); $('ar-close').focus();
      if(push!==false){ try{ history.pushState({g:id},'','#g='+id); }catch(e){} }
    }
    function close(pop){
      if(cur===''){ return; }
      if(isFS()){ try{ (document.exitFullscreen||document.webkitExitFullscreen).call(document); }catch(e){} }
      frame.src='about:blank'; ov.hidden=true; document.body.classList.remove('ar-open');
      var was=cur; cur='';
      window.scrollTo(0,scrollY);
      var c=grid.querySelector('[data-play="'+was+'"]'); if(c) c.focus({preventScroll:true});
      if(!pop){ try{ history.pushState({},'',location.pathname); }catch(e){} }
    }
    function step(d){ var v=visible(), i=v.indexOf(cur); if(v.length<2) return; open(v[(i+d+v.length)%v.length]); }
    grid.addEventListener('click',function(e){ var b=e.target.closest('[data-play]'); if(b) open(b.dataset.play); });
    $('ar-close').addEventListener('click',function(){ close(false); });
    $('ar-next').addEventListener('click',function(){ step(1); });
    $('ar-prev').addEventListener('click',function(){ step(-1); });
    document.addEventListener('keydown',function(e){
      if(!cur) return;
      if(e.key==='Escape'&&!isFS()) close(false);
      else if((e.key==='f'||e.key==='F')&&!e.ctrlKey&&!e.metaKey&&!e.altKey){ e.preventDefault(); toggleFS(); } });
    window.addEventListener('popstate',function(){ var m=/#g=(\w+)/.exec(location.hash); if(m&&GAMES[m[1]]) open(m[1],false); else close(true); });
    window.addEventListener('message',function(e){ if(e.origin!==location.origin||!e.data||!e.data.arcade) return;
      hint.textContent=e.data.arcade==='started'?'Running · ✕ brings you back':'Could not start · ✕ or ▸ for another game';
      if(e.data.arcade==='started') tellLayout(); });
    var m=/#g=(\w+)/.exec(location.hash); if(m&&GAMES[m[1]]) open(m[1],false);
  }
  function init(){ player(); arcade(); }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',init); else init();
})();
