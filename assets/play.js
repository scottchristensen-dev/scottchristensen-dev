/* Play page player (2026-12-04). One shared Godot engine (assets/play/godot.*) + one small pack per game.
   Nothing downloads until a game page is opened. ?g=<id> picks the game; unknown ids go back to the list. */
(function(){
  var GAMES={
    starfall:{name:'Starfall Tetris',pck:2254712,file:'starfall-10d84d0d.pck'},
    bloom:{name:'Hex Bloom',pck:157164,file:'bloom-d60c910e.pck'},
    hex:{name:'Hex Dodge',pck:144876,file:'hex-b2e78c2c.pck'},
    tessera:{name:'Tessera',pck:155752,file:'tessera-757885d7.pck'},
    marble:{name:'Marble Roll',pck:182860,file:'marble-d5e70c9e.pck'},
    art:{name:'Art Toy',pck:232152,file:'art-0864c07a.pck'}
  };
  var WASM=39514754, BASE='assets/play/godot';
  function $(id){ return document.getElementById(id); }
  function init(){
    var stage=$('pl-stage'); if(!stage) return;
    var id=new URLSearchParams(location.search).get('g')||'', g=GAMES[id];
    if(!g){ location.replace('play.html'); return; }
    document.title=g.name+' — Play — Scott Christensen';
    $('pl-name').textContent=g.name; $('pl-title').textContent=g.name;
    var msg=$('pl-msg'), bar=$('pl-prog'), load=$('pl-load');
    function fail(t){ msg.textContent=t; bar.hidden=true; load.classList.add('err'); }
    if(typeof Engine==='undefined'){ fail('The game engine did not load. Check your connection and reload.'); return; }
    if(!Engine.isWebGLAvailable()){ fail('This browser has 3D graphics (WebGL) switched off, so the game cannot run here. Try Chrome, Edge, Firefox or Safari.'); return; }
    var cv=$('canvas'), box=cv.parentNode;
    function fit(){ // portrait games: use the whole space on a phone, a 9:16 column on a wide screen
      var w=box.clientWidth, h=box.clientHeight, cw=Math.floor(Math.min(w, h*9/16));
      cv.style.width=cw+'px'; cv.style.height=h+'px';
      if(!started){ var r=Math.min(window.devicePixelRatio||1,2); cv.width=Math.round(cw*r); cv.height=Math.round(h*r); } }
    var started=false;
    fit(); window.addEventListener('resize',fit);
    var sizes={}; sizes[BASE+'.wasm']=WASM; sizes['assets/play/packs/'+(g.file||id+'.pck')]=g.pck;
    var engine=new Engine({executable:BASE, mainPack:'assets/play/packs/'+(g.file||id+'.pck'), canvas:$('canvas'), canvasResizePolicy:0,
      focusCanvas:true, fileSizes:sizes, args:[], experimentalVK:false, ensureCrossOriginIsolationHeaders:false,
      gdextensionLibs:[], emscriptenPoolSize:8, godotPoolSize:4, serviceWorker:''});
    var mb=function(n){ return (n/1048576).toFixed(1); };
    engine.startGame({onProgress:function(cur,total){
      if(total>0){ bar.value=cur/total; msg.textContent='Loading '+g.name+' — '+mb(cur)+' of '+mb(total)+' MB'; }
      else msg.textContent='Loading '+g.name+'…';
    }}).then(function(){ started=true; load.hidden=true; stage.classList.add('on'); }, function(e){
      fail('The game could not start: '+((e&&e.message)||e)+'. Reload to try again.');
    });
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',init); else init();
})();
