!function(t,i){"object"==typeof exports&&"undefined"!=typeof module?module.exports=i():"function"==typeof define&&define.amd?define(i):(t="undefined"!=typeof globalThis?globalThis:t||self).Lenis=i()}(this,(function(){"use strict";function clamp(t,i,e){return Math.max(t,Math.min(i,e))}class Animate{constructor(){this.isRunning=!1,this.value=0,this.from=0,this.to=0,this.currentTime=0}advance(t){var i;if(!this.isRunning)return;let e=!1;if(this.duration&&this.easing){this.currentTime+=t;const i=clamp(0,this.currentTime/this.duration,1);e=i>=1;const s=e?1:this.easing(i);this.value=this.from+(this.to-this.from)*s}else this.lerp?(this.value=function damp(t,i,e,s){return function lerp(t,i,e){return(1-e)*t+e*i}(t,i,1-Math.exp(-e*s))}(this.value,this.to,60*this.lerp,t),Math.round(this.value)===this.to&&(this.value=this.to,e=!0)):(this.value=this.to,e=!0);e&&this.stop(),null===(i=this.onUpdate)||void 0===i||i.call(this,this.value,e)}stop(){this.isRunning=!1}fromTo(t,i,{lerp:e,duration:s,easing:o,onStart:n,onUpdate:l}){this.from=this.value=t,this.to=i,this.lerp=e,this.duration=s,this.easing=o,this.currentTime=0,this.isRunning=!0,null==n||n(),this.onUpdate=l}}class Dimensions{constructor(t,i,{autoResize:e=!0,debounce:s=250}={}){this.wrapper=t,this.content=i,this.width=0,this.height=0,this.scrollHeight=0,this.scrollWidth=0,this.resize=()=>{this.onWrapperResize(),this.onContentResize()},this.onWrapperResize=()=>{this.wrapper instanceof Window?(this.width=window.innerWidth,this.height=window.innerHeight):(this.width=this.wrapper.clientWidth,this.height=this.wrapper.clientHeight)},this.onContentResize=()=>{this.wrapper instanceof Window?(this.scrollHeight=this.content.scrollHeight,this.scrollWidth=this.content.scrollWidth):(this.scrollHeight=this.wrapper.scrollHeight,this.scrollWidth=this.wrapper.scrollWidth)},e&&(this.debouncedResize=function debounce(t,i){let e;return function(...s){let o=this;clearTimeout(e),e=setTimeout((()=>{e=void 0,t.apply(o,s)}),i)}}(this.resize,s),this.wrapper instanceof Window?window.addEventListener("resize",this.debouncedResize,!1):(this.wrapperResizeObserver=new ResizeObserver(this.debouncedResize),this.wrapperResizeObserver.observe(this.wrapper)),this.contentResizeObserver=new ResizeObserver(this.debouncedResize),this.contentResizeObserver.observe(this.content)),this.resize()}destroy(){var t,i;null===(t=this.wrapperResizeObserver)||void 0===t||t.disconnect(),null===(i=this.contentResizeObserver)||void 0===i||i.disconnect(),this.wrapper===window&&this.debouncedResize&&window.removeEventListener("resize",this.debouncedResize,!1)}get limit(){return{x:this.scrollWidth-this.width,y:this.scrollHeight-this.height}}}class Emitter{constructor(){this.events={}}emit(t,...i){var e;let s=this.events[t]||[];for(let t=0,o=s.length;t<o;t++)null===(e=s[t])||void 0===e||e.call(s,...i)}on(t,i){var e;return(null===(e=this.events[t])||void 0===e?void 0:e.push(i))||(this.events[t]=[i]),()=>{var e;this.events[t]=null===(e=this.events[t])||void 0===e?void 0:e.filter((t=>i!==t))}}off(t,i){var e;this.events[t]=null===(e=this.events[t])||void 0===e?void 0:e.filter((t=>i!==t))}destroy(){this.events={}}}const t=100/6,i={passive:!1};class VirtualScroll{constructor(e,s={wheelMultiplier:1,touchMultiplier:1}){this.element=e,this.options=s,this.touchStart={x:0,y:0},this.lastDelta={x:0,y:0},this.window={width:0,height:0},this.emitter=new Emitter,this.onTouchStart=t=>{const{clientX:i,clientY:e}=t.targetTouches?t.targetTouches[0]:t;this.touchStart.x=i,this.touchStart.y=e,this.lastDelta={x:0,y:0},this.emitter.emit("scroll",{deltaX:0,deltaY:0,event:t})},this.onTouchMove=t=>{const{clientX:i,clientY:e}=t.targetTouches?t.targetTouches[0]:t,s=-(i-this.touchStart.x)*this.options.touchMultiplier,o=-(e-this.touchStart.y)*this.options.touchMultiplier;this.touchStart.x=i,this.touchStart.y=e,this.lastDelta={x:s,y:o},this.emitter.emit("scroll",{deltaX:s,deltaY:o,event:t})},this.onTouchEnd=t=>{this.emitter.emit("scroll",{deltaX:this.lastDelta.x,deltaY:this.lastDelta.y,event:t})},this.onWheel=i=>{let{deltaX:e,deltaY:s,deltaMode:o}=i;e*=1===o?t:2===o?this.window.width:1,s*=1===o?t:2===o?this.window.height:1,e*=this.options.wheelMultiplier,s*=this.options.wheelMultiplier,this.emitter.emit("scroll",{deltaX:e,deltaY:s,event:i})},this.onWindowResize=()=>{this.window={width:window.innerWidth,height:window.innerHeight}},window.addEventListener("resize",this.onWindowResize,!1),this.onWindowResize(),this.element.addEventListener("wheel",this.onWheel,i),this.element.addEventListener("touchstart",this.onTouchStart,i),this.element.addEventListener("touchmove",this.onTouchMove,i),this.element.addEventListener("touchend",this.onTouchEnd,i)}on(t,i){return this.emitter.on(t,i)}destroy(){this.emitter.destroy(),window.removeEventListener("resize",this.onWindowResize,!1),this.element.removeEventListener("wheel",this.onWheel,i),this.element.removeEventListener("touchstart",this.onTouchStart,i),this.element.removeEventListener("touchmove",this.onTouchMove,i),this.element.removeEventListener("touchend",this.onTouchEnd,i)}}return class Lenis{constructor({wrapper:t=window,content:i=document.documentElement,eventsTarget:e=t,smoothWheel:s=!0,syncTouch:o=!1,syncTouchLerp:n=.075,touchInertiaMultiplier:l=35,duration:r,easing:h=(t=>Math.min(1,1.001-Math.pow(2,-10*t))),lerp:a=.1,infinite:c=!1,orientation:u="vertical",gestureOrientation:d="vertical",touchMultiplier:p=1,wheelMultiplier:m=1,autoResize:v=!0,prevent:g,virtualScroll:S,__experimental__naiveDimensions:w=!1}={}){this._isScrolling=!1,this._isStopped=!1,this._isLocked=!1,this._preventNextNativeScrollEvent=!1,this._resetVelocityTimeout=null,this.time=0,this.userData={},this.lastVelocity=0,this.velocity=0,this.direction=0,this.animate=new Animate,this.emitter=new Emitter,this.onPointerDown=t=>{1===t.button&&this.reset()},this.onVirtualScroll=t=>{if("function"==typeof this.options.virtualScroll&&!1===this.options.virtualScroll(t))return;const{deltaX:i,deltaY:e,event:s}=t;if(this.emitter.emit("virtual-scroll",{deltaX:i,deltaY:e,event:s}),s.ctrlKey)return;const o=s.type.includes("touch"),n=s.type.includes("wheel");this.isTouching="touchstart"===s.type||"touchmove"===s.type;if(this.options.syncTouch&&o&&"touchstart"===s.type&&!this.isStopped&&!this.isLocked)return void this.reset();const l=0===i&&0===e,r="vertical"===this.options.gestureOrientation&&0===e||"horizontal"===this.options.gestureOrientation&&0===i;if(l||r)return;let h=s.composedPath();h=h.slice(0,h.indexOf(this.rootElement));const a=this.options.prevent;if(h.find((t=>{var i,e,s,l,r;return t instanceof HTMLElement&&("function"==typeof a&&(null==a?void 0:a(t))||(null===(i=t.hasAttribute)||void 0===i?void 0:i.call(t,"data-lenis-prevent"))||o&&(null===(e=t.hasAttribute)||void 0===e?void 0:e.call(t,"data-lenis-prevent-touch"))||n&&(null===(s=t.hasAttribute)||void 0===s?void 0:s.call(t,"data-lenis-prevent-wheel"))||(null===(l=t.classList)||void 0===l?void 0:l.contains("lenis"))&&!(null===(r=t.classList)||void 0===r?void 0:r.contains("lenis-stopped")))})))return;if(this.isStopped||this.isLocked)return void s.preventDefault();if(!(this.options.syncTouch&&o||this.options.smoothWheel&&n))return this.isScrolling="native",void this.animate.stop();s.preventDefault();let c=e;"both"===this.options.gestureOrientation?c=Math.abs(e)>Math.abs(i)?e:i:"horizontal"===this.options.gestureOrientation&&(c=i);const u=o&&this.options.syncTouch,d=o&&"touchend"===s.type&&Math.abs(c)>5;d&&(c=this.velocity*this.options.touchInertiaMultiplier),this.scrollTo(this.targetScroll+c,Object.assign({programmatic:!1},u?{lerp:d?this.options.syncTouchLerp:1}:{lerp:this.options.lerp,duration:this.options.duration,easing:this.options.easing}))},this.onNativeScroll=()=>{if(null!==this._resetVelocityTimeout&&(clearTimeout(this._resetVelocityTimeout),this._resetVelocityTimeout=null),this._preventNextNativeScrollEvent)this._preventNextNativeScrollEvent=!1;else if(!1===this.isScrolling||"native"===this.isScrolling){const t=this.animatedScroll;this.animatedScroll=this.targetScroll=this.actualScroll,this.lastVelocity=this.velocity,this.velocity=this.animatedScroll-t,this.direction=Math.sign(this.animatedScroll-t),this.isScrolling="native",this.emit(),0!==this.velocity&&(this._resetVelocityTimeout=setTimeout((()=>{this.lastVelocity=this.velocity,this.velocity=0,this.isScrolling=!1,this.emit()}),400))}},window.lenisVersion="1.1.13",t&&t!==document.documentElement&&t!==document.body||(t=window),this.options={wrapper:t,content:i,eventsTarget:e,smoothWheel:s,syncTouch:o,syncTouchLerp:n,touchInertiaMultiplier:l,duration:r,easing:h,lerp:a,infinite:c,gestureOrientation:d,orientation:u,touchMultiplier:p,wheelMultiplier:m,autoResize:v,prevent:g,virtualScroll:S,__experimental__naiveDimensions:w},this.dimensions=new Dimensions(t,i,{autoResize:v}),this.updateClassName(),this.targetScroll=this.animatedScroll=this.actualScroll,this.options.wrapper.addEventListener("scroll",this.onNativeScroll,!1),this.options.wrapper.addEventListener("pointerdown",this.onPointerDown,!1),this.virtualScroll=new VirtualScroll(e,{touchMultiplier:p,wheelMultiplier:m}),this.virtualScroll.on("scroll",this.onVirtualScroll)}destroy(){this.emitter.destroy(),this.options.wrapper.removeEventListener("scroll",this.onNativeScroll,!1),this.options.wrapper.removeEventListener("pointerdown",this.onPointerDown,!1),this.virtualScroll.destroy(),this.dimensions.destroy(),this.cleanUpClassName()}on(t,i){return this.emitter.on(t,i)}off(t,i){return this.emitter.off(t,i)}setScroll(t){this.isHorizontal?this.rootElement.scrollLeft=t:this.rootElement.scrollTop=t}resize(){this.dimensions.resize(),this.animatedScroll=this.targetScroll=this.actualScroll,this.emit()}emit(){this.emitter.emit("scroll",this)}reset(){this.isLocked=!1,this.isScrolling=!1,this.animatedScroll=this.targetScroll=this.actualScroll,this.lastVelocity=this.velocity=0,this.animate.stop()}start(){this.isStopped&&(this.isStopped=!1,this.reset())}stop(){this.isStopped||(this.isStopped=!0,this.animate.stop(),this.reset())}raf(t){const i=t-(this.time||t);this.time=t,this.animate.advance(.001*i)}scrollTo(t,{offset:i=0,immediate:e=!1,lock:s=!1,duration:o=this.options.duration,easing:n=this.options.easing,lerp:l=this.options.lerp,onStart:r,onComplete:h,force:a=!1,programmatic:c=!0,userData:u}={}){if(!this.isStopped&&!this.isLocked||a){if("string"==typeof t&&["top","left","start"].includes(t))t=0;else if("string"==typeof t&&["bottom","right","end"].includes(t))t=this.limit;else{let e;if("string"==typeof t?e=document.querySelector(t):t instanceof HTMLElement&&(null==t?void 0:t.nodeType)&&(e=t),e){if(this.options.wrapper!==window){const t=this.rootElement.getBoundingClientRect();i-=this.isHorizontal?t.left:t.top}const s=e.getBoundingClientRect();t=(this.isHorizontal?s.left:s.top)+this.animatedScroll}}if("number"==typeof t){if(t+=i,t=Math.round(t),this.options.infinite?c&&(this.targetScroll=this.animatedScroll=this.scroll):t=clamp(0,t,this.limit),t===this.targetScroll)return null==r||r(this),void(null==h||h(this));if(this.userData=null!=u?u:{},e)return this.animatedScroll=this.targetScroll=t,this.setScroll(this.scroll),this.reset(),this.preventNextNativeScrollEvent(),this.emit(),null==h||h(this),void(this.userData={});c||(this.targetScroll=t),this.animate.fromTo(this.animatedScroll,t,{duration:o,easing:n,lerp:l,onStart:()=>{s&&(this.isLocked=!0),this.isScrolling="smooth",null==r||r(this)},onUpdate:(t,i)=>{this.isScrolling="smooth",this.lastVelocity=this.velocity,this.velocity=t-this.animatedScroll,this.direction=Math.sign(this.velocity),this.animatedScroll=t,this.setScroll(this.scroll),c&&(this.targetScroll=t),i||this.emit(),i&&(this.reset(),this.emit(),null==h||h(this),this.userData={},this.preventNextNativeScrollEvent())}})}}}preventNextNativeScrollEvent(){this._preventNextNativeScrollEvent=!0,requestAnimationFrame((()=>{this._preventNextNativeScrollEvent=!1}))}get rootElement(){return this.options.wrapper===window?document.documentElement:this.options.wrapper}get limit(){return this.options.__experimental__naiveDimensions?this.isHorizontal?this.rootElement.scrollWidth-this.rootElement.clientWidth:this.rootElement.scrollHeight-this.rootElement.clientHeight:this.dimensions.limit[this.isHorizontal?"x":"y"]}get isHorizontal(){return"horizontal"===this.options.orientation}get actualScroll(){return this.isHorizontal?this.rootElement.scrollLeft:this.rootElement.scrollTop}get scroll(){return this.options.infinite?function modulo(t,i){return(t%i+i)%i}(this.animatedScroll,this.limit):this.animatedScroll}get progress(){return 0===this.limit?1:this.scroll/this.limit}get isScrolling(){return this._isScrolling}set isScrolling(t){this._isScrolling!==t&&(this._isScrolling=t,this.updateClassName())}get isStopped(){return this._isStopped}set isStopped(t){this._isStopped!==t&&(this._isStopped=t,this.updateClassName())}get isLocked(){return this._isLocked}set isLocked(t){this._isLocked!==t&&(this._isLocked=t,this.updateClassName())}get isSmooth(){return"smooth"===this.isScrolling}get className(){let t="lenis";return this.isStopped&&(t+=" lenis-stopped"),this.isLocked&&(t+=" lenis-locked"),this.isScrolling&&(t+=" lenis-scrolling"),"smooth"===this.isScrolling&&(t+=" lenis-smooth"),t}updateClassName(){this.cleanUpClassName(),this.rootElement.className=`${this.rootElement.className} ${this.className}`.trim()}cleanUpClassName(){this.rootElement.className=this.rootElement.className.replace(/lenis(-\w+)?/g,"").trim()}}}));
//# sourceMappingURL=lenis.min.js.map

/* Franck Lobbe, artisan peintre · comportement du site (Lenis, licence MIT, est réuni juste au-dessus à la construction). */
(function () {
  'use strict';
  var d = document, html = d.documentElement;
  var calme = /[?&]calme=1/.test(location.search);
  // « réduire les animations » est souvent activé d'office sous Windows : la peinture, qui ne fait bouger aucun élément, se joue quand même ; le défilement lissé, la parallaxe et les glissements, non
  var doux = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fixe = html.classList.contains('fixe');
  var tactile = window.matchMedia('(hover: none)').matches;

  // ---------------------------------------------------------------- défilement doux
  var lenis = null;
  if (!calme && !doux && !fixe && !tactile && typeof Lenis === 'function') {
    lenis = new Lenis({ lerp: 0.1, wheelMultiplier: 0.95, smoothWheel: true });
    (function boucle(t) { lenis.raf(t); requestAnimationFrame(boucle); })(performance.now());
    d.querySelectorAll('a[href^="#"]').forEach(function (a) {
      a.addEventListener('click', function (e) {
        var cible = d.querySelector(a.getAttribute('href'));
        if (cible) { e.preventDefault(); lenis.scrollTo(cible, { offset: -90 }); }
      });
    });
  }

  // ---------------------------------------------------------------- apparitions
  var aVoir = d.querySelectorAll('.entre, .peint');
  if (fixe || calme || !('IntersectionObserver' in window)) {
    aVoir.forEach(function (el) { el.classList.add('vu'); });
  } else {
    var io = new IntersectionObserver(function (entrees) {
      entrees.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('vu'); io.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
    aVoir.forEach(function (el) { io.observe(el); });
  }

  aVoir.forEach(function (el) { el.addEventListener('animationend', function (e) { if (e.animationName === 'brosse' && e.target === el) el.classList.add('fini'); }); });

  // ---------------------------------------------------------------- les bords de section, peints au fil du défilement
  var bords = [].slice.call(d.querySelectorAll('.bord:not(.bas)'));
  function peindreBords() {
    if (calme || fixe) return;
    bords.forEach(function (b) { var r = b.getBoundingClientRect(), h = window.innerHeight; b.style.setProperty('--a', Math.max(0, Math.min(1, (h * 1.02 - r.top) / (h * .5))).toFixed(3)); });
  }

  // ---------------------------------------------------------------- l'accueil : le relevé de la façade se trace, puis la brosse passe
  var petit = window.matchMedia('(max-width: 900px)').matches, leger = petit && (window.devicePixelRatio || 1) < 2.5 ? '-900.webp' : '-1800.webp';
  function heros() {
    var zone = d.querySelector('.heros-photo'); if (!zone) return;
    var toile = zone.querySelector('canvas'), pal = d.querySelector('.teintes'), moteur, secours = function () { zone.classList.remove('prete'); zone.classList.add('secours'); if (pal) pal.hidden = true; };
    if (calme || typeof Peinture !== 'function') return secours();
    try { moteur = new Peinture(toile, { perdu: secours }); } catch (e) { return secours(); }
    var trop = setTimeout(secours, 6000), pos = petit ? [.46, .5] : [.6, .3];
    Promise.all([moteur.charger('dessin', 'images/facade-dessin' + leger), moteur.charger('photo', 'images/colombages-facade' + leger), moteur.charger('masque', 'images/facade-enduit' + leger)]).then(function () {
      clearTimeout(trop); zone.classList.remove('secours'); zone.classList.add('prete');
      moteur.poser('dessin', 'photo', pos);
      if (fixe) { moteur.plein = 1; pret(); moteur.lancer(); return; }
      moteur.trace = 0; moteur.occupe = true;
      var depuis = 0, l = moteur.l, h = moteur.h, r = h * (petit ? .15 : .145);
      moteur.chaque = function (dt) {
        depuis += dt; moteur.trace = Math.min(1, depuis / 1.25);
        if (depuis > 3.9) moteur.plein = Math.min(1, moteur.plein + dt * 1.4);
        if (moteur.plein >= 1) { moteur.chaque = null; moteur.occupe = false; }
      };
      // cinq grands passages, comme on couvre un mur : on revient sur ses pas, de haut en bas
      [[[-.08, .16], [.3, .05], [.7, .1], [1.1, .02]], [[1.1, .3], [.72, .24], [.34, .36], [-.08, .3]], [[-.08, .56], [.3, .46], [.7, .55], [1.1, .44]], [[1.1, .72], [.7, .66], [.32, .78], [-.08, .7]], [[-.08, .95], [.3, .86], [.7, .97], [1.1, .88]]].forEach(function (c, i) {
        moteur.coup({ points: c.map(function (p) { return [p[0] * l, p[1] * h]; }), r: r, duree: .82, dans: 1.05 + i * .5, charge: .82, fini: i === 4 ? pret : null });
      });
    }, secours);

    // ensuite, c'est au visiteur : la souris peint l'enduit, une pastille repeint toute la façade
    var prete = false, brosse = null;
    function pret() {
      prete = true; if (!pal) return;
      setTimeout(function () { moteur.vernis = 1; pal.classList.add('la'); }, fixe ? 0 : 1300);
    }
    var pastilles = pal ? [].slice.call(pal.querySelectorAll('button')) : [], rgb = function (b) { return b.dataset.rgb.split(',').map(function (x) { return x / 255; }); };
    brosse = pastilles[3];
    pastilles.forEach(function (b, n) {
      b.addEventListener('click', function () {
        pastilles.forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
        brosse = b; var t = rgb(b), c = moteur.cadre('photo', pos), l = moteur.l, h = moteur.h, coul = t.concat(n ? 1 : 0);
        moteur.vernis = 1; moteur.fraiche = t; moteur.coups = [];
        var P = function (x, y) { return [(x - c[2]) / c[0] * l, (y - c[3]) / c[1] * h]; }, r = .125 / c[1] * h;
        // dans le sens de la façade, en suivant ses lignes de fuite
        [[[.17, .56], [.45, .32], [.86, -.04]], [[.95, .2], [.6, .37], [.17, .62]], [[.17, .68], [.5, .56], [.95, .42]], [[.95, .62], [.5, .68], [.17, .72]], [[.17, .78], [.5, .82], [.95, .85]]].forEach(function (k, i) {
          moteur.coup({ points: k.map(function (p) { return P(p[0], p[1]); }), r: r, duree: .62, dans: i * .3, charge: .97, couleur: coul });
        });
      });
    });
    var trait = null;
    d.querySelector('.heros').addEventListener('pointermove', function (e) {
      if (!prete || e.pointerType !== 'mouse' || !moteur.vernis || moteur.coups.length || e.target.closest('a, button, .teintes')) { trait = null; return; }
      var b = toile.getBoundingClientRect(), p = [e.clientX - b.left, e.clientY - b.top];
      moteur.lum = [p[0] / b.width, p[1] / b.height];
      if (!trait || Math.hypot(p[0] - trait.pt[0], p[1] - trait.pt[1]) > 320) { trait = { pt: p, s: 0, r: Math.max(46, b.height * .075), graine: Math.random() * 50, charge: .9, dir: null }; return; }
      if (Math.hypot(p[0] - trait.pt[0], p[1] - trait.pt[1]) < 7) return;
      var t = rgb(brosse); moteur.fraiche = t; trait.couleur = t.concat(brosse === pastilles[0] ? 0 : 1);
      moteur.segment(trait, p); moteur.lancer();
    });
    window.addEventListener('resize', function () { if (moteur.taille()) { moteur.coups = []; moteur.chaque = null; moteur.occupe = false; moteur.trace = 1; moteur.plein = 1; if (!prete) pret(); moteur.lancer(); } });
  }
  heros();

  // ---------------------------------------------------------------- l'accueil : les chantiers, repeints l'un sur l'autre au défilement
  function scene() {
    var sc = d.querySelector('.scene'); if (!sc || petit) return;
    var simple = function () { sc.classList.add('simple'); }, moteur;
    if (calme || typeof Peinture !== 'function') return simple();
    try { moteur = new Peinture(sc.querySelector('canvas'), { perdu: simple }); } catch (e) { return simple(); }
    var etapes = [].slice.call(sc.querySelectorAll('.etape')).map(function (e) { return { el: e, suite: e.dataset.suite.split(','), pos: e.dataset.pos.split(',').map(function (x) { return x.trim().split(' ').map(Number); }) }; });
    var noms = etapes.reduce(function (a, e) { return a.concat(e.suite); }, []), ici = null, posIci = [.5, .5], file = [], en = -1, occupe = false, presse = false, attend = null;
    var charge = new IntersectionObserver(function (x) {
      if (!x[0].isIntersecting) return; charge.disconnect();
      var c = d.createElement('canvas'); c.width = c.height = 4; var k = c.getContext('2d'); k.fillStyle = '#e8e8e4'; k.fillRect(0, 0, 4, 4); moteur.images.vide = { t: moteur.texture(0, 0, c), r: 1 }; ici = 'vide';
      Promise.all(noms.map(function (n) { return moteur.charger(n, 'images/' + n + '-1800.webp'); })).then(function () { ici = 'vide'; suivre(); window.addEventListener('scroll', suivre, { passive: true }); }, simple);
    }, { rootMargin: '900px 0px' });
    charge.observe(sc);
    function suivre() {
      var h = window.innerHeight, r = sc.getBoundingClientRect(); if (r.top > h * .7 || r.bottom < 0) return;
      var n = 0; etapes.forEach(function (e, i) { if (e.el.getBoundingClientRect().top < h * .55) n = i; });
      if (n === en) return;
      var monte = n < en; en = n; clearTimeout(attend);
      file = etapes[n].suite.map(function (x, i) { return [x, etapes[n].pos[i] || etapes[n].pos[0]]; }); if (monte) file = file.slice(-1);
      presse = occupe; peindre();
    }
    function peindre() {
      if (occupe || !file.length) return; var x = file.shift(); if (x[0] === ici) return peindre();
      occupe = true; moteur.vider(); moteur.poser(ici, x[0], posIci, x[1]); moteur.fraiche = [.93, .91, .86];
      var l = moteur.l, h = moteur.h, r = h * .15, sens = en % 2, base = [[[-.1, .14], [.5, .05], [1.1, .12]], [[1.1, .38], [.5, .3], [-.1, .4]], [[-.1, .64], [.5, .56], [1.1, .62]], [[1.1, .9], [.5, .84], [-.1, .92]]];
      if (sens) { base = [[[.12, -.1], [.04, .5], [.13, 1.1]], [[.38, 1.1], [.3, .5], [.38, -.1]], [[.62, -.1], [.56, .5], [.64, 1.1]], [[.88, 1.1], [.82, .5], [.9, -.1]]]; r = l * .15; }
      var t = 0; moteur.occupe = true;
      base.forEach(function (c, i) { moteur.coup({ points: c.map(function (p) { return [p[0] * l, p[1] * h]; }), r: r, duree: .6, dans: i * .3, charge: .84 }); });
      moteur.chaque = function (dt) {
        t += dt; if (t > 1.35 || presse) moteur.plein = Math.min(1, moteur.plein + dt * (presse ? 5 : 2)); // on défile vite : le chantier en cours se termine d'un coup
        if (moteur.plein >= 1 && (presse || (t > 1.9 && !moteur.coups.length))) {
          presse = false; moteur.coups = []; moteur.chaque = null; moteur.occupe = false; ici = x[0]; posIci = x[1]; occupe = false; if (file.length) attend = setTimeout(peindre, 750); }
      };
    }
    window.addEventListener('resize', function () { if (moteur.taille() && ici) { moteur.coups = []; moteur.chaque = null; moteur.occupe = false; occupe = false; if (moteur.B) { ici = moteur.B; moteur.plein = 1; } moteur.lancer(); } });
  }
  scene();

  setTimeout(function () { html.classList.add('pret'); }, 40);

  // ---------------------------------------------------------------- en-tête, barre mobile
  var entete = d.querySelector('.entete'), barre = d.querySelector('.barre-mobile');
  var dernier = 0;
  function surDefile() {
    var y = window.scrollY;
    entete.classList.toggle('defile', y > 30);
    entete.classList.toggle('cachee', y > 500 && y > dernier + 4 && !html.classList.contains('menu-ouvert'));
    if (y < dernier - 4) entete.classList.remove('cachee');
    if (barre) barre.classList.toggle('visible', y > window.innerHeight * .9 && !d.querySelector('.formulaire'));
    dernier = y;
  }
  window.addEventListener('scroll', surDefile, { passive: true });
  surDefile();

  // ---------------------------------------------------------------- menu plein écran
  var bouton = d.querySelector('.bouton-menu'), menu = d.getElementById('menu-plein');
  function basculer(ouvrir) {
    bouton.setAttribute('aria-expanded', ouvrir ? 'true' : 'false');
    bouton.querySelector('.mot').textContent = ouvrir ? 'Fermer' : 'Menu';
    html.classList.toggle('menu-ouvert', ouvrir);
    if (ouvrir) { menu.hidden = false; requestAnimationFrame(function () { menu.classList.add('ouvert'); }); if (lenis) lenis.stop(); }
    else { menu.classList.remove('ouvert'); setTimeout(function () { if (!menu.classList.contains('ouvert')) menu.hidden = true; }, 700); if (lenis) lenis.start(); }
  }
  if (bouton && menu) {
    bouton.addEventListener('click', function () { basculer(bouton.getAttribute('aria-expanded') !== 'true'); });
    d.addEventListener('keydown', function (e) { if (e.key === 'Escape' && html.classList.contains('menu-ouvert')) basculer(false); });
    menu.querySelectorAll('a').forEach(function (a) { a.addEventListener('click', function () { basculer(false); }); });
  }

  // ---------------------------------------------------------------- parallaxe
  var paras = [].slice.call(d.querySelectorAll('.parallaxe'));
  function image() {
    var h = window.innerHeight; peindreBords();
    if (!calme && !doux) paras.forEach(function (img) {
      var r = img.parentNode.getBoundingClientRect();
      if (r.bottom < -100 || r.top > h + 100) return;
      var p = (r.top + r.height / 2 - h / 2) / h;
      img.style.setProperty('--p', (p * -9).toFixed(2) + '%');
    });
  }
  var attente = false;
  function demande() { if (!attente) { attente = true; requestAnimationFrame(function () { attente = false; image(); }); } }
  window.addEventListener('scroll', demande, { passive: true });
  window.addEventListener('resize', demande);
  image();

  // ---------------------------------------------------------------- à vous de peindre : le même mur, brut puis fini, et la brosse dans la main du visiteur
  function mur() {
    var zone = d.querySelector('.mur-cadre'); if (!zone) return;
    var toile = zone.querySelector('canvas'), bouton = d.querySelector('.mur-bouton'), moteur, pret = false, trait = null, fini = false;
    var simple = function () { zone.classList.add('simple'); zone.classList.remove('prete'); bouton.hidden = true; d.querySelector('.mur-invite').hidden = true; };
    if (calme || typeof Peinture !== 'function') return simple();
    try { moteur = new Peinture(toile, { perdu: simple }); } catch (e) { return simple(); }
    var pos = [.42, .55], R = function () { return Math.max(38, Math.min(moteur.h * .115, 92)); };
    var approche = new IntersectionObserver(function (x) {
      if (!x[0].isIntersecting) return; approche.disconnect();
      var t = petit ? '-900.webp' : '-1400.webp';
      Promise.all([moteur.charger('brut', 'images/mur-pose' + t), moteur.charger('fini', 'images/mur-peint' + t)]).then(function () {
        moteur.poser('brut', 'fini', pos); moteur.fraiche = [.97, .965, .945]; moteur.lum = [.4, .2]; zone.classList.add('prete'); moteur.lancer();
        if (fixe) { pret = true; return; }
        // le premier coup de brosse se donne tout seul, pour montrer ce qu'il y a à faire
        var montre = new IntersectionObserver(function (y) {
          if (!y[0].isIntersecting) return; montre.disconnect(); var l = moteur.l, h = moteur.h;
          moteur.coup({ points: [[-.08 * l, .3 * h], [.16 * l, .25 * h], [.4 * l, .33 * h], [.63 * l, .27 * h]], r: R() * 1.15, duree: 1.15, dans: .25, charge: .86 });
          moteur.coup({ points: [[.52 * l, .5 * h], [.3 * l, .47 * h], [.1 * l, .54 * h], [-.08 * l, .5 * h]], r: R() * 1.15, duree: 1, dans: 1.25, charge: .86, fini: function () { pret = true; zone.classList.add('a-vous'); } });
        }, { threshold: .45 }); montre.observe(zone);
      }, simple);
    }, { rootMargin: '700px 0px' }); approche.observe(zone);
    zone.addEventListener('pointermove', function (e) {
      if (!pret || fini) return;
      var b = toile.getBoundingClientRect(), p = [e.clientX - b.left, e.clientY - b.top], evts = e.getCoalescedEvents ? e.getCoalescedEvents() : [];
      if (!trait || Math.hypot(p[0] - trait.pt[0], p[1] - trait.pt[1]) > 380) { trait = { pt: p, s: 0, r: R(), graine: Math.random() * 50, charge: .9, dir: null }; return; }
      (evts.length ? evts.map(function (v) { return [v.clientX - b.left, v.clientY - b.top]; }) : [p]).forEach(function (q) { if (Math.hypot(q[0] - trait.pt[0], q[1] - trait.pt[1]) > 6) moteur.segment(trait, q); });
      moteur.lancer();
    });
    zone.addEventListener('pointerleave', function () { trait = null; });
    zone.addEventListener('pointerdown', function () { trait = null; });
    bouton.addEventListener('click', function () {
      if (!moteur.images.fini) return; var l = moteur.l, h = moteur.h; pret = true; moteur.coups = []; moteur.chaque = null; moteur.occupe = false;
      if (fini) { fini = false; moteur.vider(); moteur.lancer(); bouton.textContent = 'Tout peindre'; return; }
      fini = true; bouton.textContent = 'Recommencer'; var t = 0;
      [.1, .33, .56, .79, .97].forEach(function (y, i) { var g = i % 2, x = [-.1, .3, .7, 1.1]; if (g) x.reverse(); moteur.coup({ points: x.map(function (v, k) { return [v * l, (y + (k % 2 ? -.03 : .03)) * h]; }), r: h * .15, duree: .7, dans: i * .36, charge: .86 }); });
      moteur.occupe = true; moteur.chaque = function (dt) { t += dt; if (t > 1.9) moteur.plein = Math.min(1, moteur.plein + dt * 1.6); if (moteur.plein >= 1 && !moteur.coups.length) { moteur.chaque = null; moteur.occupe = false; } };
    });
    window.addEventListener('resize', function () { if (moteur.images.fini && moteur.taille()) { moteur.coups = []; trait = null; if (!fini) moteur.plein = 0; pret = true; moteur.lancer(); } });
  }
  mur();

  // ---------------------------------------------------------------- réalisations : visionneuse
  var oeuvres = [].slice.call(d.querySelectorAll('.oeuvre'));
  var vis = d.querySelector('.visionneuse');
  if (vis && oeuvres.length) {
    var vImg = vis.querySelector('img'), vLeg = vis.querySelector('figcaption'), courant = 0;
    var montrer = function (i) {
      var visibles = oeuvres;
      courant = (i + visibles.length) % visibles.length;
      var o = visibles[courant], btn = o.querySelector('button');
      vImg.src = btn.dataset.grand; vImg.alt = o.querySelector('img').alt;
      vLeg.textContent = o.querySelector('figcaption').textContent;
    };
    oeuvres.forEach(function (o) {
      o.querySelector('button').addEventListener('click', function () {
        var visibles = oeuvres;
        montrer(visibles.indexOf(o));
        vis.showModal();
        if (lenis) lenis.stop();
      });
    });
    vis.querySelector('.visionneuse-fermer').addEventListener('click', function () { vis.close(); });
    vis.querySelector('.visionneuse-prec').addEventListener('click', function () { montrer(courant - 1); });
    vis.querySelector('.visionneuse-suiv').addEventListener('click', function () { montrer(courant + 1); });
    vis.addEventListener('close', function () { if (lenis) lenis.start(); });
    vis.addEventListener('click', function (e) { if (e.target === vis) vis.close(); });
    vis.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') montrer(courant - 1);
      if (e.key === 'ArrowRight') montrer(courant + 1);
    });
  }

  // ---------------------------------------------------------------- formulaire : en aperçu, rien n'est envoyé
  var form = d.querySelector('form[data-netlify]');
  if (form && !/netlify\.app$|francklobbe/.test(location.hostname)) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (form.querySelector('.note-apercu')) return;
      var note = d.createElement('p');
      note.className = 'note-apercu';
      note.setAttribute('role', 'status');
      note.textContent = "Ceci est un aperçu du site : le formulaire sera actif à la mise en ligne. En attendant, appelez le 06 81 40 05 96.";
      form.appendChild(note);
    });
  }
})();
