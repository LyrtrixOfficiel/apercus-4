// Comportements communs : défilement doux, en-tête, menu, titres gravés, apparitions, parallaxe,
// reflets au survol, galerie, horaires du jour, formulaire.
(function () {
  const html = document.documentElement;
  const tactile = matchMedia('(hover: none)').matches;

  // ouverture de l'accueil : le rideau, puis tout s'anime ; une seule fois par visite
  const ouverture = document.querySelector('.ouverture-accueil');
  const intro = document.querySelector('.intro');
  if (ouverture) {
    let vu = false; try { vu = sessionStorage.getItem('intro-vue') === '1'; } catch (e) {}
    const ouvrir = () => ouverture.classList.add('ouvert');
    if (!intro || vu) { if (intro) intro.classList.add('fini'); requestAnimationFrame(() => setTimeout(ouvrir, 60)); }
    else {
      try { sessionStorage.setItem('intro-vue', '1'); } catch (e) {}
      setTimeout(() => intro.classList.add('t1'), 120);
      setTimeout(() => { intro.classList.add('t2'); }, 1500);
      setTimeout(ouvrir, 1750);
      setTimeout(() => intro.classList.add('fini'), 2900);
    }
    // les photos bougent doucement avec la souris, chacune à sa profondeur
    const photos = [...ouverture.querySelectorAll('[data-prof]')];
    let mx = 0, my = 0, cx = 0, cy = 0;
    if (!matchMedia('(hover: none)').matches) addEventListener('pointermove', (e) => { mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5; }, { passive: true });
    const flotte = () => {
      cx += (mx - cx) * .06; cy += (my - cy) * .06;
      const d = Math.min(1, scrollY / innerHeight);
      photos.forEach((p) => { const k = +p.dataset.prof; p.style.transform = `translate3d(${(-cx * k).toFixed(2)}px, ${(-cy * k - d * k * (innerWidth < 900 ? .6 : 2.2)).toFixed(2)}px, 0)`; });
      requestAnimationFrame(flotte);
    };
    requestAnimationFrame(flotte);
  }

  // défilement doux (molette comprise), comme sur les autres sites Kazura
  let lenis = null;
  if (window.Lenis) {
    lenis = new Lenis({ duration: 1.15, easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)), smoothWheel: true, touchMultiplier: 1.4 });
    const boucle = (t) => { lenis.raf(t); requestAnimationFrame(boucle); };
    requestAnimationFrame(boucle);
    document.querySelectorAll('a[href^="#"]').forEach((a) => a.addEventListener('click', (e) => {
      const cible = document.querySelector(a.getAttribute('href'));
      if (cible) { e.preventDefault(); lenis.scrollTo(cible, { offset: -70 }); }
    }));
  }
  window.lenis = lenis;

  // en-tête : se remplit après l'accueil, se cache en descendant, revient en remontant
  const entete = document.querySelector('.entete');
  let dernier = 0;
  const surDefile = () => {
    const y = scrollY;
    entete.classList.toggle('plein', y > 40);
    entete.classList.toggle('cache', y > 500 && y > dernier && !html.classList.contains('menu-ouvert'));
    dernier = y;
    const appel = document.querySelector('.appel-mobile');
    if (appel) appel.classList.toggle('vue', y > innerHeight * 0.7);
  };
  addEventListener('scroll', surDefile, { passive: true }); surDefile();

  // menu plein écran
  const bouton = document.querySelector('.bouton-menu');
  if (bouton) bouton.addEventListener('click', () => {
    const ouvert = html.classList.toggle('menu-ouvert');
    bouton.setAttribute('aria-expanded', ouvert);
    entete.classList.remove('cache');
    bouton.querySelector('span').textContent = ouvert ? 'Fermer' : 'Menu';
    if (lenis) ouvert ? lenis.stop() : lenis.start();
  });
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && html.classList.contains('menu-ouvert')) bouton.click(); });

  // titres gravés : chaque lettre arrive à son tour, puis l'or passe
  document.querySelectorAll('.grave').forEach((t) => {
    let i = 0;
    const couper = (noeud) => {
      [...noeud.childNodes].forEach((n) => {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach((mot) => {
            if (!mot) return;
            if (/^\s+$/.test(mot)) { frag.appendChild(document.createTextNode(' ')); return; }
            const m = document.createElement('span'); m.className = 'm';
            for (const ch of mot) { const l = document.createElement('span'); l.className = 'l'; l.textContent = ch; l.style.setProperty('--i', i++); m.appendChild(l); }
            frag.appendChild(m);
          });
          n.replaceWith(frag);
        } else if (n.nodeType === 1 && n.tagName !== 'BR') couper(n);
      });
    };
    // la ponctuation qui suit un mot en italique reste collée à lui (sinon le point passe seul à la ligne)
    t.querySelectorAll('em').forEach((em) => {
      const n = em.nextSibling;
      if (n && n.nodeType === 3 && /^[.,;:!?]/.test(n.textContent)) {
        const g = document.createElement('span'); g.className = 'groupe';
        const p = n.textContent.match(/^[.,;:!?]+/)[0];
        n.textContent = n.textContent.slice(p.length);
        em.replaceWith(g); g.appendChild(em); g.appendChild(document.createTextNode(p));
      }
    });
    t.setAttribute('aria-label', t.textContent.replace(/\s+/g, ' ').trim());
    couper(t);
    t.querySelectorAll('.m').forEach((m) => m.setAttribute('aria-hidden', 'true'));
    const e = document.createElement('span'); e.className = 'eclat'; e.setAttribute('aria-hidden', 'true'); t.appendChild(e);
  });

  // apparitions
  const io = new IntersectionObserver((entrees) => entrees.forEach((en) => {
    if (en.isIntersecting) { en.target.classList.add('vu'); io.unobserve(en.target); }
  }), { rootMargin: '0px 0px -12% 0px', threshold: 0.05 });
  document.querySelectorAll('[data-r], .grave, .cadre-photo, .etapes, .vue-groupe').forEach((el) => io.observe(el));
  // filet de sécurité : si l'observateur tarde (onglet en arrière-plan, navigateur ancien), on vérifie nous-mêmes
  const SEL = '[data-r]:not(.vu), .grave:not(.vu), .cadre-photo:not(.vu), .vue-groupe:not(.vu)';
  let attenteVerif = false;
  const verifier = () => {
    attenteVerif = false;
    const h = innerHeight * 0.92;
    document.querySelectorAll(SEL).forEach((el) => { const r = el.getBoundingClientRect(); if (r.top < h && r.bottom > 0) el.classList.add('vu'); });
  };
  addEventListener('scroll', () => { if (!attenteVerif) { attenteVerif = true; requestAnimationFrame(verifier); } }, { passive: true });
  addEventListener('load', verifier); setTimeout(verifier, 400);

  // parallaxe des fonds et des photos marquées data-px
  const px = [...document.querySelectorAll('.fond, [data-px]')];
  const parallaxe = () => {
    const h = innerHeight;
    px.forEach((el) => {
      const r = el.parentElement.getBoundingClientRect();
      if (r.bottom < -100 || r.top > h + 100) return;
      const k = parseFloat(el.dataset.px || '0.12');
      const p = (r.top + r.height / 2 - h / 2) / h;
      el.style.transform = `translate3d(0, ${(-p * k * 100).toFixed(2)}%, 0)`;
    });
  };
  addEventListener('scroll', () => requestAnimationFrame(parallaxe), { passive: true }); parallaxe();

  // colonnes de réalisations qui glissent à des vitesses différentes
  const cols = [...document.querySelectorAll('[data-vit]')];
  if (cols.length) {
    const glisse = () => cols.forEach((c) => {
      const r = c.parentElement.getBoundingClientRect();
      const p = (r.top + r.height / 2 - innerHeight / 2) / innerHeight;
      c.style.transform = `translate3d(0, ${(p * parseFloat(c.dataset.vit)).toFixed(1)}px, 0)`;
    });
    addEventListener('scroll', () => requestAnimationFrame(glisse), { passive: true }); glisse();
  }

  // carte du secteur : les communes à leur vraie place (latitude, longitude), le Rhin, et les trajets depuis Saint-Pierre
  document.querySelectorAll('[data-carte]').forEach((box) => {
    const V = [
      ['Saint-Pierre', 48.383, 7.466, 1], ['Barr', 48.408, 7.449], ['Epfig', 48.359, 7.463], ['Obernai', 48.462, 7.482],
      ['Strasbourg', 48.573, 7.752], ['Haguenau', 48.816, 7.79], ['Colmar', 48.079, 7.358], ['Marckolsheim', 48.163, 7.546],
    ];
    const RHIN = [[47.98, 7.56], [48.1, 7.58], [48.2, 7.63], [48.3, 7.71], [48.42, 7.75], [48.52, 7.79], [48.6, 7.83], [48.7, 7.93], [48.8, 8.05], [48.9, 8.15], [48.97, 8.23]];
    const VOSGES = [[47.98, 7.08], [48.1, 7.12], [48.22, 7.2], [48.32, 7.25], [48.42, 7.28], [48.55, 7.22], [48.68, 7.2], [48.8, 7.28], [48.95, 7.4]];
    const k = 520, cl = Math.cos(48.4 * Math.PI / 180);
    const P = (la, lo) => [((lo - 7.0) * k * cl + 40).toFixed(1), ((49.02 - la) * k + 20).toFixed(1)];
    const [bx, by] = P(V[0][1], V[0][2]);
    let s = `<svg viewBox="0 0 560 600" role="img" aria-label="Carte des communes où nous intervenons">`;
    s += `<defs><radialGradient id="halo"><stop offset="0" stop-color="#c4a467" stop-opacity=".5"/><stop offset="1" stop-color="#c4a467" stop-opacity="0"/></radialGradient></defs>`;
        s += `<path d="M${VOSGES.map((p) => P(p[0], p[1]).join(' ')).join(' L')}" fill="none" stroke="rgba(243,239,232,.035)" stroke-width="44" stroke-linecap="round" stroke-linejoin="round"/>`;
    s += `<text x="${P(48.24, 7.06)[0]}" y="${P(48.24, 7.06)[1]}" fill="rgba(243,239,232,.4)" font-size="12" letter-spacing="4" font-family="Manrope" transform="rotate(-75 ${P(48.24, 7.06).join(' ')})">VOSGES</text>`;
    s += `<path class="rhin" d="M${RHIN.map((p) => P(p[0], p[1]).join(' ')).join(' L')}" fill="none" stroke="#6f8ea3" stroke-opacity=".55" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`;
    s += `<text x="${+P(48.33, 7.74)[0] + 10}" y="${P(48.33, 7.74)[1]}" fill="#8fa9ba" font-size="13" font-style="italic" font-family="Cormorant Garamond">le Rhin</text>`;
    V.slice(1).forEach(([n, la, lo], i) => {
      const [x, y] = P(la, lo);
      const lg = Math.hypot(x - bx, y - by);
      s += `<line class="trajet" x1="${bx}" y1="${by}" x2="${x}" y2="${y}" stroke="#c4a467" stroke-width="1.2" stroke-dasharray="${lg.toFixed(0)}" stroke-dashoffset="${lg.toFixed(0)}" style="transition:stroke-dashoffset 1.6s ${0.3 + i * 0.12}s cubic-bezier(.2,.7,.1,1)" opacity=".7"/>`;
    });
    V.forEach(([n, la, lo, base], i) => {
      const [x, y] = P(la, lo);
      const droite = ['Strasbourg', 'Haguenau', 'Marckolsheim', 'Obernai', 'Epfig'].includes(n);
      if (base) s += `<circle cx="${x}" cy="${y}" r="46" fill="url(#halo)"><animate attributeName="r" values="30;52;30" dur="4s" repeatCount="indefinite"/></circle>`;
      s += `<circle cx="${x}" cy="${y}" r="${base ? 7 : 4.5}" fill="${base ? '#e2c78f' : '#f3efe8'}" class="ville" style="transition:opacity .8s ${0.6 + i * 0.12}s"/>`;
      s += `<text x="${+x + (droite ? 12 : -12)}" y="${+y + 4}" text-anchor="${droite ? 'start' : 'end'}" fill="${base ? '#e2c78f' : 'rgba(243,239,232,.85)'}" font-family="${base ? 'Cormorant Garamond' : 'Manrope'}" font-size="${base ? 22 : 13}" font-weight="${base ? 600 : 500}" class="ville" style="transition:opacity .8s ${0.6 + i * 0.12}s">${n}</text>`;
    });
    s += '</svg>';
    box.innerHTML = s;
    const st = document.createElement('style');
    st.textContent = '.carte .ville{opacity:0}.carte.vu .ville{opacity:1}.carte.vu .trajet{stroke-dashoffset:0}';
    document.head.appendChild(st);
  });

  // horaires : la ligne du jour en or
  const jour = (new Date().getDay() + 6) % 7;
  document.querySelectorAll('.horaires tr').forEach((tr) => { if (+tr.dataset.j === jour) tr.classList.add('aujourdhui'); });
  document.querySelectorAll('[data-ouvert]').forEach((el) => {
    const d = new Date(), m = d.getHours() * 60 + d.getMinutes(), j = (d.getDay() + 6) % 7;
    const plages = [[[540, 720], [840, 1080]], [[540, 720], [840, 1080]], [[540, 720], [840, 1080]], [[540, 720], [840, 1080]], [[540, 720], [840, 1020]], [], []][j];
    const ouvert = plages.some(([a, b]) => m >= a && m < b);
    el.textContent = ouvert ? 'Ouvert en ce moment' : (j === 5 && m < 720 ? 'Samedi matin, sur rendez-vous' : 'Fermé en ce moment, laissez-nous un message');
    el.classList.toggle('est-ouvert', ouvert);
  });

  // galerie filtrable + visionneuse
  const mur = document.querySelector('.mur');
  if (mur) {
    const figures = [...mur.querySelectorAll('figure')];
    document.querySelectorAll('.filtres button').forEach((b) => b.addEventListener('click', () => {
      document.querySelectorAll('.filtres button').forEach((x) => x.setAttribute('aria-pressed', x === b));
      const f = b.dataset.f;
      figures.forEach((fig) => fig.classList.toggle('cache', f !== 'tout' && fig.dataset.cat !== f));
      if (lenis) lenis.resize();
    }));
    const vis = document.querySelector('.visionneuse');
    const im = vis.querySelector('img'), leg = vis.querySelector('p');
    let cur = 0;
    const visibles = () => figures.filter((f) => !f.classList.contains('cache'));
    const montrer = (i) => {
      const v = visibles(); cur = (i + v.length) % v.length;
      const f = v[cur], img = f.querySelector('img');
      im.src = img.dataset.grand || img.src; im.alt = img.alt; leg.textContent = f.querySelector('figcaption')?.textContent || '';
    };
    figures.forEach((f) => f.addEventListener('click', () => { montrer(visibles().indexOf(f)); vis.classList.add('ouverte'); lenis && lenis.stop(); }));
    const fermer = () => { vis.classList.remove('ouverte'); lenis && lenis.start(); };
    vis.querySelector('.fermer').onclick = fermer;
    vis.querySelector('.prec').onclick = (e) => { e.stopPropagation(); montrer(cur - 1); };
    vis.querySelector('.suiv').onclick = (e) => { e.stopPropagation(); montrer(cur + 1); };
    vis.addEventListener('click', (e) => { if (e.target === vis) fermer(); });
    addEventListener('keydown', (e) => {
      if (!vis.classList.contains('ouverte')) return;
      if (e.key === 'Escape') fermer(); if (e.key === 'ArrowLeft') montrer(cur - 1); if (e.key === 'ArrowRight') montrer(cur + 1);
    });
  }

  // formulaire : reprend l'esquisse du composeur ; en aperçu, rien ne part
  const form = document.querySelector('form.formulaire');
  if (form) {
    const q = new URLSearchParams(location.search);
    const esq = q.get('esquisse');
    if (esq) {
      form.querySelector('[name="objet"]').value = 'Un nouveau monument';
      form.querySelector('[name="message"]').value = 'Bonjour, voici l’esquisse faite sur votre site :\n' + esq + '\n\n';
    }
    if (q.get('objet')) form.querySelector('[name="objet"]').value = q.get('objet');
    form.addEventListener('submit', (e) => {
      if (form.dataset.apercu === '1') {
        e.preventDefault();
        form.querySelector('.note-apercu').classList.add('vue');
      }
    });
  }
})();
