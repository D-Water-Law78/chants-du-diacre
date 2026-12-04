/* Maquettes : affiche l'écran nommé dans l'adresse (#accueil, #chants, #chant), fait jouer les boutons
   lecture (8 secondes simulées), suit les lignes de paroles et ouvre les menus. */
(function () {
  function show() {
    var id = (location.hash || '#accueil').slice(1);
    var el = document.getElementById('s-' + id) || document.querySelector('.screen');
    document.querySelectorAll('.screen').forEach(function (s) { s.classList.toggle('on', s === el); });
    document.querySelectorAll('.open').forEach(function (o) { o.classList.remove('open'); });
    window.scrollTo(0, 0);
  }
  addEventListener('hashchange', show);
  show();

  document.querySelectorAll('[data-play]').forEach(function (b) {
    var root = b.closest('[data-player]') || document;
    var t = null, start = 0, dur = 8000;
    b.addEventListener('click', function (e) {
      e.preventDefault();
      if (t) { cancelAnimationFrame(t); t = null; b.classList.remove('playing'); return; }
      b.classList.add('playing');
      dur = 8000 / (parseFloat(root.dataset && root.dataset.speed) || 1);
      start = performance.now() - (parseFloat(root.style.getPropertyValue('--p') || 0) * dur);
      (function tick(now) {
        var p = Math.min(1, (now - start) / dur);
        root.style.setProperty('--p', p.toFixed(4));
        root.querySelectorAll('[data-time]').forEach(function (el) { el.textContent = '0:0' + Math.floor(p * 8); });
        var beats = root.querySelectorAll('[data-beat]');
        beats.forEach(function (el, i) { el.classList.toggle('hit', i < Math.round(p * beats.length)); });
        var lines = root.querySelectorAll('[data-line]');
        var cur = Math.min(lines.length - 1, Math.floor(p * lines.length));
        lines.forEach(function (el, i) { el.classList.toggle('cur', i === cur); el.classList.toggle('done', i < cur); });
        if (p < 1) t = requestAnimationFrame(tick);
        else { t = null; b.classList.remove('playing'); root.style.setProperty('--p', 0); }
      })(performance.now());
    });
  });

  // Menus et volets : un bouton data-toggle="#id" ouvre ou ferme l'élément visé
  document.querySelectorAll('[data-toggle]').forEach(function (b) {
    b.addEventListener('click', function (e) {
      e.preventDefault();
      var el = document.querySelector(b.getAttribute('data-toggle'));
      if (el) { el.classList.toggle('open'); b.setAttribute('aria-expanded', String(el.classList.contains('open'))); }
    });
  });
})();
