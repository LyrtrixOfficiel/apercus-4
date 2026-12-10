
  /* ---------- départ ---------- */
  function depart() {
    if (lenis) lenis.start();
    H.classList.add('parti');
    observe(); mesure();
  }
  var h0 = (location.hash || '').slice(1);
  montre(PAGES.some(function (p) { return p.id === h0; }) ? h0 : 'accueil', true);
  W.addEventListener('hashchange', function () { var h = (location.hash || '').slice(1); if (PAGES.some(function (p) { return p.id === h; })) montre(h); });
  var prets = D.fonts && D.fonts.ready ? D.fonts.ready : Promise.resolve();
  if (H.classList.contains('ouverture-active')) {
    if (lenis) lenis.stop();
    ouverture();
  }
  prets.then(function () { ajusteTout(); mesure(); if (!H.classList.contains('ouverture-active')) depart(); });
  W.addEventListener('load', function () { ajusteTout(); mesure(); });
  phrase();
})();
