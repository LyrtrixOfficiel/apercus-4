  /* ---------- le soleil de la maison (lever et coucher, d'après sa latitude et sa longitude) ---------- */
  function soleil(date, lat, lon) {
    if (lat == null || lon == null) return null;
    var debut = Date.UTC(date.getFullYear(), 0, 1), n = Math.floor((Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) - debut) / 864e5) + 1;
    var g = 2 * Math.PI / 365 * (n - 1);
    var eq = 229.18 * (0.000075 + 0.001868 * Math.cos(g) - 0.032077 * Math.sin(g) - 0.014615 * Math.cos(2 * g) - 0.040849 * Math.sin(2 * g));
    var de = 0.006918 - 0.399912 * Math.cos(g) + 0.070257 * Math.sin(g) - 0.006758 * Math.cos(2 * g) + 0.000907 * Math.sin(2 * g) - 0.002697 * Math.cos(3 * g) + 0.00148 * Math.sin(3 * g);
    var la = lat * Math.PI / 180;
    var c = Math.cos(90.833 * Math.PI / 180) / (Math.cos(la) * Math.cos(de)) - Math.tan(la) * Math.tan(de);
    if (c < -1 || c > 1) return null;
    var ha = Math.acos(c) * 180 / Math.PI;
    var minuit = Date.UTC(date.getFullYear(), date.getMonth(), date.getDate());
    function h(m) {
      var d = new Date(minuit + m * 6e4);
      try {
        var t = d.toLocaleTimeString('fr-FR', { timeZone: 'Europe/Paris', hour: 'numeric', minute: '2-digit' }).split(':');
        return +t[0] + ' h ' + t[1];
      } catch (x) { return d.getHours() + ' h ' + ('0' + d.getMinutes()).slice(-2); }
    }
    return { lever: h(720 - 4 * (lon + ha) - eq), coucher: h(720 - 4 * (lon - ha) - eq) };
  }
