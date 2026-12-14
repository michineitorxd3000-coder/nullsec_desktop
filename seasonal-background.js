/* NULLSEC SEASONAL BACKGROUND — calendar-driven Glyph Worlds layer.
   Loads all local scenes, changes by the visitor's local calendar, and pauses off-screen. */
(function () {
  "use strict";
  if (window.NullsecSeasonalBackground) return;
  var ROOT = "seasonal/";
  var CORE = ["core/glyphs.js","core/engine.js","core/props.js","core/forest.js","core/fireworks.js","core/calendar.js"];
  var SCENES = ["scenes/spring.js","scenes/summer.js","scenes/autumn.js","scenes/winter.js","scenes/christmas.js","scenes/halloween.js","scenes/thanksgiving.js","scenes/newyear.js","scenes/july4.js","scenes/valentine.js"];
  var TITLES = {spring:"SPRING",summer:"SUMMER",autumn:"AUTUMN",winter:"WINTER",christmas:"CHRISTMAS",halloween:"HALLOWEEN",thanksgiving:"THANKSGIVING",newyear:"NEW YEAR'S EVE",july4:"INDEPENDENCE DAY",valentine:"VALENTINE'S DAY"};
  var ALLOWED_SCENES = Object.keys(TITLES);
  function previewScene() {
    try {
      var value = new URLSearchParams(window.location.search).get("seasonal");
      return value && ALLOWED_SCENES.indexOf(value.toLowerCase()) !== -1 ? value.toLowerCase() : "";
    } catch (_) { return ""; }
  }
  var forcedScene = previewScene();
  var canvas,label,detail,controller,activeScene="",stopped=false,timer=0,visibilityHandler;
  function addScript(path) {
    return new Promise(function(resolve,reject){
      var s=document.createElement("script"); s.src=ROOT+path; s.async=false;
      s.onload=resolve; s.onerror=function(){reject(new Error("Could not load "+s.src));};
      document.head.appendChild(s);
    });
  }
  function ensureUI() {
    var style=document.createElement("style"); style.id="nullsec-seasonal-style";
    style.textContent=
      "#nullsec-seasonal-canvas{position:fixed;inset:0;width:100vw;height:100vh;display:block;z-index:1;pointer-events:none;image-rendering:auto}" +
      "body.nullsec-seasonal-active #matrix-rain{opacity:0!important;visibility:hidden!important}" +
      "#nullsec-seasonal-info{position:fixed;left:24px;bottom:calc(24px + env(safe-area-inset-bottom));z-index:8;pointer-events:none;padding:10px 14px;border:1px solid rgba(255,255,255,.16);border-radius:10px;background:rgba(5,8,14,.48);backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);color:#fff;font:600 11px/1.5 'Rajdhani',sans-serif;letter-spacing:2px;text-transform:uppercase;text-shadow:0 2px 12px #000;max-width:min(78vw,340px)}" +
      "#nullsec-seasonal-info strong{display:block;font:700 17px/1.25 'Orbitron',sans-serif;letter-spacing:1.5px}" +
      "#nullsec-seasonal-info span{display:block;opacity:.76;margin-top:3px;letter-spacing:1.3px}" +
      "@media(max-width:600px){#nullsec-seasonal-info{left:12px;bottom:calc(12px + env(safe-area-inset-bottom));padding:8px 10px}#nullsec-seasonal-info strong{font-size:13px}}";
    document.head.appendChild(style);
    canvas=document.createElement("canvas"); canvas.id="nullsec-seasonal-canvas"; canvas.setAttribute("aria-hidden","true");
    document.body.insertBefore(canvas,document.body.firstChild);
    var panel=document.createElement("div"); panel.id="nullsec-seasonal-info"; panel.setAttribute("aria-live","polite");
    label=document.createElement("strong"); detail=document.createElement("span");
    panel.appendChild(label); panel.appendChild(detail); document.body.appendChild(panel);
    document.body.classList.add("nullsec-seasonal-active");
  }
  function seasonFor(date) {
    var m=date.getMonth()+1;
    return m>=3&&m<=5?"spring":m>=6&&m<=8?"summer":m>=9&&m<=11?"autumn":"winter";
  }
  function refreshDate(force) {
    if(!window.GlyphWorlds||!GlyphWorlds.calendar||!controller)return;
    var now=new Date(),season=seasonFor(now),scheduled=GlyphWorlds.calendar.sceneFor(now),scene=forcedScene||scheduled,event=scene!==season;
    label.textContent=forcedScene?TITLES[scene]+" PREVIEW":(event?TITLES[scene]:TITLES[season]+" SEASON");
    var dateText=new Intl.DateTimeFormat(undefined,{weekday:"long",month:"long",day:"numeric"}).format(now);
    detail.textContent=(forcedScene?"MANUAL PREVIEW  •  ":event?"SPECIAL EVENT  •  ":"CURRENT SEASON  •  ")+dateText;
    if(force||controller.current()!==scene){controller.setScene(scene,2.2);activeScene=scene;}
  }
  function start() {
    if(stopped)return;
    ensureUI();
    var chain=Promise.resolve();
    CORE.concat(SCENES).forEach(function(file){chain=chain.then(function(){return addScript(file);});});
    chain.then(function(){
      if(stopped||!window.GlyphWorlds||!GlyphWorlds.mount)return;
      var first=forcedScene||GlyphWorlds.calendar.sceneFor(new Date());
      controller=GlyphWorlds.mount(canvas,first,{fps:30,speed:1,fade:2.2});
      activeScene=first; refreshDate(false);
      timer=window.setInterval(function(){refreshDate(false);},60000);
      // GlyphWorlds.mount owns animation pause/resume; this listener only refreshes the date label.
      visibilityHandler=function(){if(!document.hidden)refreshDate(false);};
      document.addEventListener("visibilitychange",visibilityHandler);
    }).catch(function(error){
      console.error("[Nullsec Seasonal Background]",error);
      if(label)label.textContent="SEASONAL BACKGROUND UNAVAILABLE";
      if(detail)detail.textContent="Check seasonal asset files";
    });
  }
  window.NullsecSeasonalBackground={
    refresh:function(){refreshDate(true);},
    current:function(){return activeScene;},
    destroy:function(){
      stopped=true;if(timer)clearInterval(timer);
      if(controller)controller.destroy();
      if(visibilityHandler)document.removeEventListener("visibilitychange",visibilityHandler);
      document.body.classList.remove("nullsec-seasonal-active");
      ["nullsec-seasonal-canvas","nullsec-seasonal-info","nullsec-seasonal-style"].forEach(function(id){var el=document.getElementById(id);if(el)el.remove();});
    }
  };
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",start,{once:true});else start();
})();