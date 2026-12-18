!function(t,i){"object"==typeof exports&&"undefined"!=typeof module?module.exports=i():"function"==typeof define&&define.amd?define(i):(t="undefined"!=typeof globalThis?globalThis:t||self).Lenis=i()}(this,(function(){"use strict";function clamp(t,i,e){return Math.max(t,Math.min(i,e))}class Animate{constructor(){this.isRunning=!1,this.value=0,this.from=0,this.to=0,this.currentTime=0}advance(t){var i;if(!this.isRunning)return;let e=!1;if(this.duration&&this.easing){this.currentTime+=t;const i=clamp(0,this.currentTime/this.duration,1);e=i>=1;const s=e?1:this.easing(i);this.value=this.from+(this.to-this.from)*s}else this.lerp?(this.value=function damp(t,i,e,s){return function lerp(t,i,e){return(1-e)*t+e*i}(t,i,1-Math.exp(-e*s))}(this.value,this.to,60*this.lerp,t),Math.round(this.value)===this.to&&(this.value=this.to,e=!0)):(this.value=this.to,e=!0);e&&this.stop(),null===(i=this.onUpdate)||void 0===i||i.call(this,this.value,e)}stop(){this.isRunning=!1}fromTo(t,i,{lerp:e,duration:s,easing:o,onStart:n,onUpdate:l}){this.from=this.value=t,this.to=i,this.lerp=e,this.duration=s,this.easing=o,this.currentTime=0,this.isRunning=!0,null==n||n(),this.onUpdate=l}}class Dimensions{constructor(t,i,{autoResize:e=!0,debounce:s=250}={}){this.wrapper=t,this.content=i,this.width=0,this.height=0,this.scrollHeight=0,this.scrollWidth=0,this.resize=()=>{this.onWrapperResize(),this.onContentResize()},this.onWrapperResize=()=>{this.wrapper instanceof Window?(this.width=window.innerWidth,this.height=window.innerHeight):(this.width=this.wrapper.clientWidth,this.height=this.wrapper.clientHeight)},this.onContentResize=()=>{this.wrapper instanceof Window?(this.scrollHeight=this.content.scrollHeight,this.scrollWidth=this.content.scrollWidth):(this.scrollHeight=this.wrapper.scrollHeight,this.scrollWidth=this.wrapper.scrollWidth)},e&&(this.debouncedResize=function debounce(t,i){let e;return function(...s){let o=this;clearTimeout(e),e=setTimeout((()=>{e=void 0,t.apply(o,s)}),i)}}(this.resize,s),this.wrapper instanceof Window?window.addEventListener("resize",this.debouncedResize,!1):(this.wrapperResizeObserver=new ResizeObserver(this.debouncedResize),this.wrapperResizeObserver.observe(this.wrapper)),this.contentResizeObserver=new ResizeObserver(this.debouncedResize),this.contentResizeObserver.observe(this.content)),this.resize()}destroy(){var t,i;null===(t=this.wrapperResizeObserver)||void 0===t||t.disconnect(),null===(i=this.contentResizeObserver)||void 0===i||i.disconnect(),this.wrapper===window&&this.debouncedResize&&window.removeEventListener("resize",this.debouncedResize,!1)}get limit(){return{x:this.scrollWidth-this.width,y:this.scrollHeight-this.height}}}class Emitter{constructor(){this.events={}}emit(t,...i){var e;let s=this.events[t]||[];for(let t=0,o=s.length;t<o;t++)null===(e=s[t])||void 0===e||e.call(s,...i)}on(t,i){var e;return(null===(e=this.events[t])||void 0===e?void 0:e.push(i))||(this.events[t]=[i]),()=>{var e;this.events[t]=null===(e=this.events[t])||void 0===e?void 0:e.filter((t=>i!==t))}}off(t,i){var e;this.events[t]=null===(e=this.events[t])||void 0===e?void 0:e.filter((t=>i!==t))}destroy(){this.events={}}}const t=100/6,i={passive:!1};class VirtualScroll{constructor(e,s={wheelMultiplier:1,touchMultiplier:1}){this.element=e,this.options=s,this.touchStart={x:0,y:0},this.lastDelta={x:0,y:0},this.window={width:0,height:0},this.emitter=new Emitter,this.onTouchStart=t=>{const{clientX:i,clientY:e}=t.targetTouches?t.targetTouches[0]:t;this.touchStart.x=i,this.touchStart.y=e,this.lastDelta={x:0,y:0},this.emitter.emit("scroll",{deltaX:0,deltaY:0,event:t})},this.onTouchMove=t=>{const{clientX:i,clientY:e}=t.targetTouches?t.targetTouches[0]:t,s=-(i-this.touchStart.x)*this.options.touchMultiplier,o=-(e-this.touchStart.y)*this.options.touchMultiplier;this.touchStart.x=i,this.touchStart.y=e,this.lastDelta={x:s,y:o},this.emitter.emit("scroll",{deltaX:s,deltaY:o,event:t})},this.onTouchEnd=t=>{this.emitter.emit("scroll",{deltaX:this.lastDelta.x,deltaY:this.lastDelta.y,event:t})},this.onWheel=i=>{let{deltaX:e,deltaY:s,deltaMode:o}=i;e*=1===o?t:2===o?this.window.width:1,s*=1===o?t:2===o?this.window.height:1,e*=this.options.wheelMultiplier,s*=this.options.wheelMultiplier,this.emitter.emit("scroll",{deltaX:e,deltaY:s,event:i})},this.onWindowResize=()=>{this.window={width:window.innerWidth,height:window.innerHeight}},window.addEventListener("resize",this.onWindowResize,!1),this.onWindowResize(),this.element.addEventListener("wheel",this.onWheel,i),this.element.addEventListener("touchstart",this.onTouchStart,i),this.element.addEventListener("touchmove",this.onTouchMove,i),this.element.addEventListener("touchend",this.onTouchEnd,i)}on(t,i){return this.emitter.on(t,i)}destroy(){this.emitter.destroy(),window.removeEventListener("resize",this.onWindowResize,!1),this.element.removeEventListener("wheel",this.onWheel,i),this.element.removeEventListener("touchstart",this.onTouchStart,i),this.element.removeEventListener("touchmove",this.onTouchMove,i),this.element.removeEventListener("touchend",this.onTouchEnd,i)}}return class Lenis{constructor({wrapper:t=window,content:i=document.documentElement,eventsTarget:e=t,smoothWheel:s=!0,syncTouch:o=!1,syncTouchLerp:n=.075,touchInertiaMultiplier:l=35,duration:r,easing:h=(t=>Math.min(1,1.001-Math.pow(2,-10*t))),lerp:a=.1,infinite:c=!1,orientation:u="vertical",gestureOrientation:d="vertical",touchMultiplier:p=1,wheelMultiplier:m=1,autoResize:v=!0,prevent:g,virtualScroll:S,__experimental__naiveDimensions:w=!1}={}){this._isScrolling=!1,this._isStopped=!1,this._isLocked=!1,this._preventNextNativeScrollEvent=!1,this._resetVelocityTimeout=null,this.time=0,this.userData={},this.lastVelocity=0,this.velocity=0,this.direction=0,this.animate=new Animate,this.emitter=new Emitter,this.onPointerDown=t=>{1===t.button&&this.reset()},this.onVirtualScroll=t=>{if("function"==typeof this.options.virtualScroll&&!1===this.options.virtualScroll(t))return;const{deltaX:i,deltaY:e,event:s}=t;if(this.emitter.emit("virtual-scroll",{deltaX:i,deltaY:e,event:s}),s.ctrlKey)return;const o=s.type.includes("touch"),n=s.type.includes("wheel");this.isTouching="touchstart"===s.type||"touchmove"===s.type;if(this.options.syncTouch&&o&&"touchstart"===s.type&&!this.isStopped&&!this.isLocked)return void this.reset();const l=0===i&&0===e,r="vertical"===this.options.gestureOrientation&&0===e||"horizontal"===this.options.gestureOrientation&&0===i;if(l||r)return;let h=s.composedPath();h=h.slice(0,h.indexOf(this.rootElement));const a=this.options.prevent;if(h.find((t=>{var i,e,s,l,r;return t instanceof HTMLElement&&("function"==typeof a&&(null==a?void 0:a(t))||(null===(i=t.hasAttribute)||void 0===i?void 0:i.call(t,"data-lenis-prevent"))||o&&(null===(e=t.hasAttribute)||void 0===e?void 0:e.call(t,"data-lenis-prevent-touch"))||n&&(null===(s=t.hasAttribute)||void 0===s?void 0:s.call(t,"data-lenis-prevent-wheel"))||(null===(l=t.classList)||void 0===l?void 0:l.contains("lenis"))&&!(null===(r=t.classList)||void 0===r?void 0:r.contains("lenis-stopped")))})))return;if(this.isStopped||this.isLocked)return void s.preventDefault();if(!(this.options.syncTouch&&o||this.options.smoothWheel&&n))return this.isScrolling="native",void this.animate.stop();s.preventDefault();let c=e;"both"===this.options.gestureOrientation?c=Math.abs(e)>Math.abs(i)?e:i:"horizontal"===this.options.gestureOrientation&&(c=i);const u=o&&this.options.syncTouch,d=o&&"touchend"===s.type&&Math.abs(c)>5;d&&(c=this.velocity*this.options.touchInertiaMultiplier),this.scrollTo(this.targetScroll+c,Object.assign({programmatic:!1},u?{lerp:d?this.options.syncTouchLerp:1}:{lerp:this.options.lerp,duration:this.options.duration,easing:this.options.easing}))},this.onNativeScroll=()=>{if(null!==this._resetVelocityTimeout&&(clearTimeout(this._resetVelocityTimeout),this._resetVelocityTimeout=null),this._preventNextNativeScrollEvent)this._preventNextNativeScrollEvent=!1;else if(!1===this.isScrolling||"native"===this.isScrolling){const t=this.animatedScroll;this.animatedScroll=this.targetScroll=this.actualScroll,this.lastVelocity=this.velocity,this.velocity=this.animatedScroll-t,this.direction=Math.sign(this.animatedScroll-t),this.isScrolling="native",this.emit(),0!==this.velocity&&(this._resetVelocityTimeout=setTimeout((()=>{this.lastVelocity=this.velocity,this.velocity=0,this.isScrolling=!1,this.emit()}),400))}},window.lenisVersion="1.1.13",t&&t!==document.documentElement&&t!==document.body||(t=window),this.options={wrapper:t,content:i,eventsTarget:e,smoothWheel:s,syncTouch:o,syncTouchLerp:n,touchInertiaMultiplier:l,duration:r,easing:h,lerp:a,infinite:c,gestureOrientation:d,orientation:u,touchMultiplier:p,wheelMultiplier:m,autoResize:v,prevent:g,virtualScroll:S,__experimental__naiveDimensions:w},this.dimensions=new Dimensions(t,i,{autoResize:v}),this.updateClassName(),this.targetScroll=this.animatedScroll=this.actualScroll,this.options.wrapper.addEventListener("scroll",this.onNativeScroll,!1),this.options.wrapper.addEventListener("pointerdown",this.onPointerDown,!1),this.virtualScroll=new VirtualScroll(e,{touchMultiplier:p,wheelMultiplier:m}),this.virtualScroll.on("scroll",this.onVirtualScroll)}destroy(){this.emitter.destroy(),this.options.wrapper.removeEventListener("scroll",this.onNativeScroll,!1),this.options.wrapper.removeEventListener("pointerdown",this.onPointerDown,!1),this.virtualScroll.destroy(),this.dimensions.destroy(),this.cleanUpClassName()}on(t,i){return this.emitter.on(t,i)}off(t,i){return this.emitter.off(t,i)}setScroll(t){this.isHorizontal?this.rootElement.scrollLeft=t:this.rootElement.scrollTop=t}resize(){this.dimensions.resize(),this.animatedScroll=this.targetScroll=this.actualScroll,this.emit()}emit(){this.emitter.emit("scroll",this)}reset(){this.isLocked=!1,this.isScrolling=!1,this.animatedScroll=this.targetScroll=this.actualScroll,this.lastVelocity=this.velocity=0,this.animate.stop()}start(){this.isStopped&&(this.isStopped=!1,this.reset())}stop(){this.isStopped||(this.isStopped=!0,this.animate.stop(),this.reset())}raf(t){const i=t-(this.time||t);this.time=t,this.animate.advance(.001*i)}scrollTo(t,{offset:i=0,immediate:e=!1,lock:s=!1,duration:o=this.options.duration,easing:n=this.options.easing,lerp:l=this.options.lerp,onStart:r,onComplete:h,force:a=!1,programmatic:c=!0,userData:u}={}){if(!this.isStopped&&!this.isLocked||a){if("string"==typeof t&&["top","left","start"].includes(t))t=0;else if("string"==typeof t&&["bottom","right","end"].includes(t))t=this.limit;else{let e;if("string"==typeof t?e=document.querySelector(t):t instanceof HTMLElement&&(null==t?void 0:t.nodeType)&&(e=t),e){if(this.options.wrapper!==window){const t=this.rootElement.getBoundingClientRect();i-=this.isHorizontal?t.left:t.top}const s=e.getBoundingClientRect();t=(this.isHorizontal?s.left:s.top)+this.animatedScroll}}if("number"==typeof t){if(t+=i,t=Math.round(t),this.options.infinite?c&&(this.targetScroll=this.animatedScroll=this.scroll):t=clamp(0,t,this.limit),t===this.targetScroll)return null==r||r(this),void(null==h||h(this));if(this.userData=null!=u?u:{},e)return this.animatedScroll=this.targetScroll=t,this.setScroll(this.scroll),this.reset(),this.preventNextNativeScrollEvent(),this.emit(),null==h||h(this),void(this.userData={});c||(this.targetScroll=t),this.animate.fromTo(this.animatedScroll,t,{duration:o,easing:n,lerp:l,onStart:()=>{s&&(this.isLocked=!0),this.isScrolling="smooth",null==r||r(this)},onUpdate:(t,i)=>{this.isScrolling="smooth",this.lastVelocity=this.velocity,this.velocity=t-this.animatedScroll,this.direction=Math.sign(this.velocity),this.animatedScroll=t,this.setScroll(this.scroll),c&&(this.targetScroll=t),i||this.emit(),i&&(this.reset(),this.emit(),null==h||h(this),this.userData={},this.preventNextNativeScrollEvent())}})}}}preventNextNativeScrollEvent(){this._preventNextNativeScrollEvent=!0,requestAnimationFrame((()=>{this._preventNextNativeScrollEvent=!1}))}get rootElement(){return this.options.wrapper===window?document.documentElement:this.options.wrapper}get limit(){return this.options.__experimental__naiveDimensions?this.isHorizontal?this.rootElement.scrollWidth-this.rootElement.clientWidth:this.rootElement.scrollHeight-this.rootElement.clientHeight:this.dimensions.limit[this.isHorizontal?"x":"y"]}get isHorizontal(){return"horizontal"===this.options.orientation}get actualScroll(){return this.isHorizontal?this.rootElement.scrollLeft:this.rootElement.scrollTop}get scroll(){return this.options.infinite?function modulo(t,i){return(t%i+i)%i}(this.animatedScroll,this.limit):this.animatedScroll}get progress(){return 0===this.limit?1:this.scroll/this.limit}get isScrolling(){return this._isScrolling}set isScrolling(t){this._isScrolling!==t&&(this._isScrolling=t,this.updateClassName())}get isStopped(){return this._isStopped}set isStopped(t){this._isStopped!==t&&(this._isStopped=t,this.updateClassName())}get isLocked(){return this._isLocked}set isLocked(t){this._isLocked!==t&&(this._isLocked=t,this.updateClassName())}get isSmooth(){return"smooth"===this.isScrolling}get className(){let t="lenis";return this.isStopped&&(t+=" lenis-stopped"),this.isLocked&&(t+=" lenis-locked"),this.isScrolling&&(t+=" lenis-scrolling"),"smooth"===this.isScrolling&&(t+=" lenis-smooth"),t}updateClassName(){this.cleanUpClassName(),this.rootElement.className=`${this.rootElement.className} ${this.className}`.trim()}cleanUpClassName(){this.rootElement.className=this.rootElement.className.replace(/lenis(-\w+)?/g,"").trim()}}}));
//# sourceMappingURL=lenis.min.js.map

/* Franck Lobbe, artisan peintre · comportement du site (Lenis, licence MIT, est réuni juste au-dessus à la construction). */
(function () {
  'use strict';
  var d = document, html = d.documentElement;
  var calme = window.matchMedia('(prefers-reduced-motion: reduce)').matches || /[?&]calme=1/.test(location.search);
  var fixe = html.classList.contains('fixe');
  var tactile = window.matchMedia('(hover: none)').matches;
  try { sessionStorage.setItem('fl-vu', '1'); } catch (e) {}
  var rideau = d.querySelector('.rideau');
  if (rideau) setTimeout(function () { rideau.remove(); }, html.classList.contains('deja') ? 0 : 1800);

  // ---------------------------------------------------------------- défilement doux
  var lenis = null;
  if (!calme && !fixe && !tactile && typeof Lenis === 'function') {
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
  var aVoir = d.querySelectorAll('.entre');
  if (fixe || calme || !('IntersectionObserver' in window)) {
    aVoir.forEach(function (el) { el.classList.add('vu'); });
  } else {
    var io = new IntersectionObserver(function (entrees) {
      entrees.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('vu'); io.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
    aVoir.forEach(function (el) { io.observe(el); });
  }

  // ---------------------------------------------------------------- l'accueil : ses chantiers, au passage du rouleau
  var diapos = d.querySelectorAll('.diapo');
  if (diapos.length > 1) {
    var barres = d.querySelectorAll('.heros-barre'), legendeHeros = d.querySelector('.heros-legende'), rouleau = d.querySelector('.heros-rouleau');
    var DUREE = 7000, PASSE = calme ? 0 : 1600, courant = 0, minuteur = null, occupe = false;
    html.style.setProperty('--duree-diapo', DUREE / 1000 + 's');
    var aller = function (n) {
      if (occupe || n === courant) return;
      occupe = true;
      var ancien = diapos[courant], nouveau = diapos[n];
      barres.forEach(function (b, i) { b.classList.toggle('active', i === n); b.classList.toggle('vue', i < n); });
      if (legendeHeros) legendeHeros.textContent = barres[n].getAttribute('data-legende');
      if (PASSE) {
        nouveau.classList.add('arrive');
        if (rouleau) { rouleau.classList.remove('passe'); void rouleau.offsetWidth; rouleau.classList.add('passe'); }
      }
      setTimeout(function () { ancien.classList.remove('active'); nouveau.classList.remove('arrive'); nouveau.classList.add('active'); occupe = false; }, PASSE);
      courant = n;
      relancer();
    };
    var relancer = function () { clearTimeout(minuteur); minuteur = setTimeout(function () { aller((courant + 1) % diapos.length); }, DUREE); };
    barres.forEach(function (b, i) { b.addEventListener('click', function () { aller(i); }); });
    d.addEventListener('visibilitychange', function () { if (d.hidden) clearTimeout(minuteur); else relancer(); });
    relancer();
  }

  // ---------------------------------------------------------------- les métiers basculent un peu sous la souris
  if (!tactile && !calme) {
    d.querySelectorAll('.metier').forEach(function (m) {
      var ph = m.querySelector('.metier-photo');
      if (!ph) return;
      m.addEventListener('mousemove', function (e) {
        var r = ph.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
        ph.style.setProperty('--ry', (x * 8).toFixed(2) + 'deg'); ph.style.setProperty('--rx', (-y * 8).toFixed(2) + 'deg');
      });
      m.addEventListener('mouseleave', function () { ph.style.setProperty('--ry', '0deg'); ph.style.setProperty('--rx', '0deg'); });
    });
  }

  // ---------------------------------------------------------------- en-tête, barre mobile
  var entete = d.querySelector('.entete'), barre = d.querySelector('.barre-mobile');
  var dernier = 0;
  function surDefile() {
    var y = window.scrollY;
    entete.classList.toggle('defile', y > 30);
    entete.classList.toggle('cachee', y > 500 && y > dernier + 4 && !html.classList.contains('menu-ouvert'));
    if (y < dernier - 4) entete.classList.remove('cachee');
    if (barre) barre.classList.toggle('visible', y > 420);
    dernier = y;
  }
  window.addEventListener('scroll', surDefile, { passive: true });
  surDefile();

  // ---------------------------------------------------------------- menu plein écran
  var bouton = d.querySelector('.bouton-menu'), menu = d.getElementById('menu-plein');
  function basculer(ouvrir) {
    bouton.setAttribute('aria-expanded', ouvrir ? 'true' : 'false');
    html.classList.toggle('menu-ouvert', ouvrir);
    if (ouvrir) { menu.hidden = false; requestAnimationFrame(function () { menu.classList.add('ouvert'); }); if (lenis) lenis.stop(); }
    else { menu.classList.remove('ouvert'); setTimeout(function () { if (!menu.classList.contains('ouvert')) menu.hidden = true; }, 700); if (lenis) lenis.start(); }
  }
  if (bouton && menu) {
    bouton.addEventListener('click', function () { basculer(bouton.getAttribute('aria-expanded') !== 'true'); });
    d.addEventListener('keydown', function (e) { if (e.key === 'Escape' && html.classList.contains('menu-ouvert')) basculer(false); });
    menu.querySelectorAll('a').forEach(function (a) { a.addEventListener('click', function () { basculer(false); }); });
  }

  // ---------------------------------------------------------------- parallaxe et chantier horizontal
  var paras = [].slice.call(d.querySelectorAll('.parallaxe'));
  var chantier = d.querySelector('.chantier'), piste = d.querySelector('.chantier-piste'), jauge = d.querySelector('.chantier-jauge');
  var horizontal = window.matchMedia('(min-width: 901px)');
  function image() {
    var h = window.innerHeight;
    if (!calme) paras.forEach(function (img) {
      var r = img.parentNode.getBoundingClientRect();
      if (r.bottom < -100 || r.top > h + 100) return;
      var p = (r.top + r.height / 2 - h / 2) / h;
      img.style.setProperty('--p', (p * -9).toFixed(2) + '%');
    });
    if (chantier && piste && horizontal.matches) {
      var rc = chantier.getBoundingClientRect();
      var course = chantier.offsetHeight - h;
      var avance = Math.min(1, Math.max(0, -rc.top / course));
      var dist = piste.scrollWidth - window.innerWidth;
      piste.style.transform = 'translate3d(' + (-avance * dist).toFixed(1) + 'px,0,0)';
      if (jauge) jauge.style.setProperty('--avance', avance.toFixed(3));
    }
  }
  var attente = false;
  function demande() { if (!attente) { attente = true; requestAnimationFrame(function () { attente = false; image(); }); } }
  window.addEventListener('scroll', demande, { passive: true });
  window.addEventListener('resize', demande);
  image();

  // ---------------------------------------------------------------- avant, après
  var comparer = d.querySelector('.comparer');
  if (comparer) {
    var range = comparer.querySelector('.comparer-range');
    var imgAvant = comparer.querySelector('.comparer-avant img'), imgApres = comparer.querySelector('.comparer-apres');
    var poser = function (v) { comparer.style.setProperty('--pos', v + '%'); range.value = v; };
    range.addEventListener('input', function () { poser(range.value); });
    // une petite démonstration du curseur à la première apparition
    if (!calme && !fixe && 'IntersectionObserver' in window) {
      var vu = new IntersectionObserver(function (en) {
        if (!en[0].isIntersecting) return;
        vu.disconnect();
        var t0 = performance.now();
        (function anime(t) {
          var k = Math.min(1, (t - t0) / 1800);
          poser((50 + Math.sin(k * Math.PI * 2) * 22 * (1 - k)).toFixed(1));
          if (k < 1 && !comparer.matches(':active')) requestAnimationFrame(anime);
        })(t0);
      }, { threshold: 0.6 });
      vu.observe(comparer);
    }
    var onglets = d.querySelectorAll('.avap-onglets button'), legende = d.querySelector('.avap-legende');
    onglets.forEach(function (b) {
      b.addEventListener('click', function () {
        if (b.getAttribute('aria-selected') === 'true') return;
        onglets.forEach(function (o) { o.setAttribute('aria-selected', o === b ? 'true' : 'false'); });
        comparer.classList.add('change');
        setTimeout(function () {
          imgAvant.src = 'images/' + b.dataset.avant + '-1800.webp';
          imgApres.src = 'images/' + b.dataset.apres + '-1800.webp';
          imgAvant.alt = 'Pendant : ' + b.dataset.legende.split(':')[0].toLowerCase() + ', avant peinture';
          imgApres.alt = 'Après : ' + b.dataset.legende.split(':')[0].toLowerCase() + ', terminé';
          legende.textContent = b.dataset.legende;
          poser(50);
          var fini = function () { comparer.classList.remove('change'); };
          imgApres.decode ? imgApres.decode().then(fini, fini) : fini();
        }, 450);
      });
    });
  }

  // ---------------------------------------------------------------- réalisations : filtres et visionneuse
  var oeuvres = [].slice.call(d.querySelectorAll('.oeuvre'));
  d.querySelectorAll('.filtres button').forEach(function (b, _, tous) {
    b.addEventListener('click', function () {
      tous.forEach(function (o) { o.setAttribute('aria-pressed', o === b ? 'true' : 'false'); });
      var f = b.dataset.filtre;
      oeuvres.forEach(function (o) { o.hidden = !(f === 'tout' || o.dataset.cat === f); });
      if (lenis) lenis.resize();
    });
  });
  var vis = d.querySelector('.visionneuse');
  if (vis && oeuvres.length) {
    var vImg = vis.querySelector('img'), vLeg = vis.querySelector('figcaption'), courant = 0;
    var montrer = function (i) {
      var visibles = oeuvres.filter(function (o) { return !o.hidden; });
      courant = (i + visibles.length) % visibles.length;
      var o = visibles[courant], btn = o.querySelector('button');
      vImg.src = btn.dataset.grand; vImg.alt = o.querySelector('img').alt;
      vLeg.textContent = o.querySelector('figcaption b').textContent;
    };
    oeuvres.forEach(function (o) {
      o.querySelector('button').addEventListener('click', function () {
        var visibles = oeuvres.filter(function (x) { return !x.hidden; });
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
