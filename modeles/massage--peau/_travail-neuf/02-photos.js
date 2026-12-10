  var persoPris = 0;
  function sienne() { return persoPris < PERSO.length ? PERSO[persoPris++] : null; }
  function tire(l, i) { return l[(GRAINE + (i || 0)) % l.length]; }
