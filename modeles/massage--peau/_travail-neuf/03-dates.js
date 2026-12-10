  /* ---------------- dates et saisons ---------------- */
  var AUJ = (function () { var m = /[?&]date=(\d{4})-(\d\d)-(\d\d)/.exec(Q); return m ? new Date(+m[1], +m[2] - 1, +m[3], 11) : new Date(); })();
  function dernierDim(a, mo) { var d = new Date(a, mo + 1, 0); while (d.getDay()) d.setDate(d.getDate() - 1); return d; }
  function nDim(a, mo, n) { var d = new Date(a, mo, 1); while (d.getDay()) d.setDate(d.getDate() + 1); d.setDate(d.getDate() + 7 * (n - 1)); return d; }
  var OCCASION = (function () {
    var a = AUJ.getFullYear(), j0 = new Date(a, AUJ.getMonth(), AUJ.getDate());
    var L = [[new Date(a, 1, 14), 'la Saint-Valentin', 'Pour la Saint-Valentin, offrez une heure à deux mains.', 35],
      [dernierDim(a, 4), 'la fête des mères', 'La fête des mères approche : et si elle s’allongeait, pour une fois ?', 40],
      [nDim(a, 5, 3), 'la fête des pères', 'Pour la fête des pères, une heure sans rien à réparer.', 30],
      [new Date(a, 11, 25), 'Noël', 'Noël approche : sous le sapin, une heure rien qu’à soi.', 45],
      [new Date(a + 1, 1, 14), 'la Saint-Valentin', 'Pour la Saint-Valentin, offrez une heure à deux mains.', 35]];
    for (var i = 0; i < L.length; i++) { var n = Math.round((L[i][0] - j0) / 864e5); if (n >= 0 && n <= L[i][3]) return { n: L[i][1], t: L[i][2], j: n }; }
    return { n: '', t: 'Un anniversaire, une naissance, un merci : une heure de calme, ça s’offre très bien.', j: -1 };
  })();
