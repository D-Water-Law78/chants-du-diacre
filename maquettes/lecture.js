/* Écran « Apprendre » (#apprendre), sur le modèle d'Agios : le chant est coupé en phrases, on choisit
   la section à écouter et elle se répète ; la phrase s'affiche en grand et s'allume lettre par lettre.
   Toucher une case = répéter cette phrase (la retoucher = continuer) ; glisser sur plusieurs cases = les répéter
   ensemble ; toucher une lettre = aller à cette lettre. « À toi de chanter » reprend la section choisie. Temps : calage.js (outils/calage-paroles.py). */
(function () {
  var C = window.CALAGE || {}, $ = function (id) { return document.getElementById(id); }, scr = $('s-apprendre');
  if (!scr || !C.genethlion) return;
  var A = new Audio(), KEY = 'studio-apprendre', M = { id: 'genethlion', ok: {} };
  try { var sv = JSON.parse(localStorage.getItem(KEY)); if (sv && C[sv.id]) M = { id: sv.id, ok: sv.ok || {} }; } catch (e) {}
  function save() { try { localStorage.setItem(KEY, JSON.stringify(M)); } catch (e) {} }
  var ch = null, chId = null, L = [], P = [], part = -1, cur = -1, last = '', url = null, veut = null;
  var sel = null;   // section répétée : [1re phrase, dernière]
  var V = [1, 0.75, 0.5], vi = 0, HOLD = 1.5, NB = 9;
  A.preload = 'auto'; A.preservesPitch = A.webkitPreservesPitch = true;
  var mmss = function (s) { s = Math.max(0, Math.floor(s + .01)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
  var reste = function (s) { s = Math.ceil(s); return s >= 60 ? Math.floor(s / 60) + ' min ' + String(s % 60).padStart(2, '0') : s + ' s'; };
  var esc = function (t) { return t.replace(/&/g, '&amp;').replace(/</g, '&lt;'); };
  function ecrire(id, v) { var el = $(id); if (el.textContent !== v) el.textContent = v; }

  function charger(id) {
    if (chId === id) return;
    A.pause(); chId = id; ch = C[id]; sel = [0, 0]; cur = part = -1; last = ''; veut = null; var moi = id;
    P = []; ch.l.forEach(function (l, i) { if (l.titre || !i) P.push({ nom: l.titre || ch.ph, cop: l.titre === 'A Penchois' ? 'Apen{oic' : l.w[0].g.join(''), a: i, b: i }); else P[P.length - 1].b = i; });
    $('lx-parts').hidden = P.length < 2;
    $('lx-parts').innerHTML = P.map(function (p, k) { return '<button data-k="' + k + '">' + esc(p.nom) + '</button>'; }).join('');
    $('lx-ol').innerHTML = ch.l.map(function (l) {
      return '<li class="lx-l"><span class="cop" lang="cop" aria-hidden="true">' + l.w.map(function (w, j) {
        return '<span class="lx-w' + (w.t ? '' : ' off') + '" data-j="' + j + '">' + w.g.map(function (g) { return '<span class="lx-c">' + esc(g) + '</span>'; }).join('') + '</span>';
      }).join('') + '</span><span class="sr-only" lang="cop">' + l.w.map(function (w) { return w.u; }).join(' ') + '</span><small class="tr-fr">' + esc(l.fr) + '</small><small class="tr-ar" dir="rtl" lang="ar">' + esc(l.ar) + '</small></li>';
    }).join('');
    L = [].map.call($('lx-ol').children, function (el) {
      return { el: el, w: [].map.call(el.querySelectorAll('.lx-w'), function (w) { return { el: w, c: [].slice.call(w.children) }; }) };
    });
    // En ligne, le son se lit au fil du téléchargement ; en local (serveur qui ne sait pas découper) on le charge en entier pour pouvoir sauter partout
    var pret = function (u) { if (chId !== moi) return; if (url) URL.revokeObjectURL(url); url = u; A.src = u || ch.audio; A.playbackRate = V[vi]; };
    A.removeAttribute('src'); A.load(); veut = { t: ch.l[0].s, play: false };
    if (location.protocol === 'https:') pret(null); else fetch(ch.audio).then(function (r) { if (!r.ok) throw 0; return r.blob(); }).then(function (b) { pret(URL.createObjectURL(b)); }, function () { pret(null); });
    dessine(true);
  }
  A.addEventListener('loadedmetadata', function () { if (veut) { var v = veut; veut = null; A.currentTime = v.t; if (v.play) jouer(); } });
  function temps() { return veut ? veut.t : A.currentTime || 0; }
  function jouer() {
    if (A.readyState < 1) { veut = { t: temps(), play: true }; if (A.src) { var q = A.play(); if (q) q.catch(function () {}); } return; }   // lancé dès le doigt : l'iPhone l'exige
    A.playbackRate = V[vi]; var p = A.play(); if (p) p.catch(function () {});
  }
  function aller(t, play) {
    t = Math.max(0, Math.min(ch.dur - .1, t));
    if (A.readyState < 1) { veut = { t: t, play: !!(veut && veut.play) }; if (play) jouer(); } else { A.currentTime = t; if (play) jouer(); }
    dessine(true);
  }
  function ligneA(t) { var k = -1; ch.l.forEach(function (l, i) { if (l.s <= t + .02) k = i; }); return k; }
  function boucle() {   // la section répétée, en secondes, ou null
    return sel ? [ch.l[sel[0]].s, ch.l[sel[1]].e] : null;
  }
  function section() { var b = boucle(), l = ch.l[Math.max(0, cur)]; return b || [l.s, l.e]; }   // ce que montre la barre

  // Où en est-on : phrase, mot, lettre, et la part déjà chantée de cette lettre
  function etat(t) {
    var i = ligneA(t); if (i < 0) return { i: -1 };
    var l = ch.l[i], r = { i: i, j: -1, k: -1 };
    if (t >= l.e) { r.fini = true; return r; }
    l.w.forEach(function (w, j) { if (w.t && w.t[0] <= t + .021) r.j = j; });
    if (r.j < 0) return r;
    var w = l.w[r.j]; if (t >= w.e) { r.k = w.t.length; return r; }
    w.t.forEach(function (x, k) { if (x <= t + .021) r.k = k; });
    var a = w.t[r.k], b = r.k + 1 < w.t.length ? w.t[r.k + 1] : w.e;
    r.p = Math.max(0, Math.min(1, (t - a) / Math.max(.01, b - a))); r.d = b - a; r.r = b - t; r.g = w.g[r.k]; return r;
  }
  function peindre(i, e) {
    L[i].w.forEach(function (w, j) {
      var chante = !!ch.l[i].w[j].t;
      w.c.forEach(function (c, k) {
        var on = !e.fini && j === e.j && k === e.k;
        c.classList.toggle('f', chante && (!!e.fini || j < e.j || (j === e.j && k < e.k))); c.classList.toggle('c', on); c.classList.toggle('hold', on && e.d > HOLD);
        if (!on) c.style.removeProperty('--p');
      });
      w.el.classList.toggle('vu', chante && (!!e.fini || j <= e.j));
    });
  }

  // ---------- Cases des phrases ----------
  function cases(k) {
    part = k; var p = P[k], h = '';   // lettrine : la police Avva Marcos range Ⲅ sur la touche J
    $('lx-t').innerHTML = '<span class="sr-only">' + esc(p.nom) + '</span><span aria-hidden="true"><span class="lettrine">' + (p.cop[0] === 'G' ? 'J' : p.cop[0]) + '</span><span class="cop tc" lang="cop">' + esc(p.cop.slice(1)) + '</span><span class="ph">' + esc(p.nom) + '</span></span>';
    for (var i = p.a; i <= p.b; i++) {
      var l = ch.l[i], b = '';
      for (var n = 0; n < NB; n++) {   // volume réel de la phrase, en 9 barres
        var x = Math.floor((l.s + (l.e - l.s) * n / NB) * 2), y = Math.max(x + 1, Math.floor((l.s + (l.e - l.s) * (n + 1) / NB) * 2)), v = ch.onde.slice(x, y);
        b += '<i style="--h:' + Math.max(18, Math.round(v.reduce(function (q, z) { return q + z; }, 0) / (v.length || 1))) + '%"></i>';
      }
      h += '<button data-i="' + i + '" aria-label="Phrase ' + (i - p.a + 1) + ', ' + esc(l.fr) + ', ' + mmss(l.e - l.s) + '"><span class="bars">' + b + '</span><small>' + (i - p.a + 1) + '</small></button>';
    }
    $('lx-phr').style.setProperty('--n', p.b - p.a + 1); $('lx-phr').innerHTML = h;
    $('lx-parts').querySelectorAll('button').forEach(function (b, q) { b.setAttribute('aria-pressed', String(q === k)); });
    marquer(); reussies();
  }
  function marquer() {
    [].forEach.call($('lx-phr').children, function (b) {
      var i = +b.dataset.i, on = !!sel && i >= sel[0] && i <= sel[1];
      b.classList.toggle('loop', on); b.classList.toggle('now', i === Math.max(0, cur)); b.setAttribute('aria-pressed', String(on));
    });
    var a = P[part].a;
    ecrire('lx-quoi', !sel ? 'Écoute en continu' : sel[0] === sel[1] ? 'Boucle A–B sur la phrase ' + (sel[0] - a + 1) : 'Boucle A–B sur les phrases ' + (sel[0] - a + 1) + ' à ' + (sel[1] - a + 1));
  }

  function reussies() { var p = P[part], o = M.ok[chId] || [], n = o.filter(function (i) { return i >= p.a && i <= p.b; }).length; ecrire('lx-ok', n + ' phrase' + (n > 1 ? 's' : '') + ' sur ' + (p.b - p.a + 1) + ' réussie' + (n > 1 ? 's' : '')); }
  function dessine(force) {
    if (!ch) return;
    var t = temps(), e = etat(t), i = Math.max(0, e.i);
    if (e.i !== cur || force) {
      cur = e.i; last = '';
      L.forEach(function (l, n) { l.el.classList.toggle('cur', n === i); });
      var k = 0; P.forEach(function (p, n) { if (i >= p.a) k = n; });
      if (k !== part) cases(k); else marquer();
    }
    var cle = e.i < 0 ? 'avant' : e.fini ? 'fin' : e.j + ':' + e.k;
    if (cle !== last) { last = cle; peindre(i, e.i < 0 ? { j: -1, k: -1 } : e); }
    if (e.g) L[i].w[e.j].c[e.k].style.setProperty('--p', e.p.toFixed(3));
    [].forEach.call($('lx-phr').children, function (b) {
      var l = ch.l[+b.dataset.i], n = Math.round((t - l.s) / (l.e - l.s) * NB); n = +b.dataset.i === i ? Math.max(0, Math.min(NB, n)) : 0;
      if (b.n !== n) { b.n = n; [].forEach.call(b.firstChild.children, function (x, q) { x.classList.toggle('hit', q < n); }); }
    });
    var tenu = !!e.g && e.d > 3, joue = !A.paused || !!(veut && veut.play);
    var g = tenu ? '<span class="cop" lang="cop">' + esc(e.g) + '</span>' : '', G = $('lx-hold-g'); if (G.innerHTML !== g) G.innerHTML = g;
    ecrire('lx-hold-t', tenu ? 'Vocalise' : '');
    ecrire('lx-hold-n', tenu ? 'encore ' + reste(e.r / V[vi]) : '');
    var s = section(), S = $('lx-seek'), q = Math.max(0, Math.min(1, (t - s[0]) / (s[1] - s[0])));
    S.style.setProperty('--p', q.toFixed(4)); ecrire('lx-now', mmss(q * (s[1] - s[0]))); ecrire('lx-dur', mmss(s[1] - s[0]));
    if (S.v !== Math.round(t)) { S.v = Math.round(t); S.setAttribute('aria-valuemax', Math.round(s[1] - s[0])); S.setAttribute('aria-valuenow', Math.max(0, Math.round(t - s[0]))); }
    var pl = $('lx-play'); if (pl.classList.contains('playing') !== joue) { pl.classList.toggle('playing', joue); pl.setAttribute('aria-label', joue ? 'Pause' : 'Écouter'); }
  }
  (function image() {
    if (scr.classList.contains('on') && ch && !A.paused && !veut) {
      var b = boucle();
      if (b && !A.seeking && (A.currentTime >= b[1] - .03 || A.currentTime < b[0] - .5)) A.currentTime = b[0];
      dessine();
    }
    requestAnimationFrame(image);
  })();
  ['play', 'pause', 'seeked'].forEach(function (n) { A.addEventListener(n, function () { dessine(); }); });
  A.addEventListener('ended', function () { var b = boucle(); if (b) aller(b[0], true); else dessine(); });

  // ---------- Choisir la section ----------
  function choisir(a, b) {
    if (a === b && sel && sel[0] === a && sel[1] === a) { sel = null; dessine(true); return; }   // retouchée : on continue la suite
    sel = [Math.min(a, b), Math.max(a, b)]; aller(ch.l[sel[0]].s, true);
  }
  var F = $('lx-phr'), de = null, vers = null;
  function sous(ev) { var el = document.elementFromPoint(ev.clientX, ev.clientY); el = el && el.closest('#lx-phr button'); return el ? +el.dataset.i : null; }
  F.addEventListener('pointerdown', function (ev) { var b = ev.target.closest('button'); if (b && ev.button === 0) { de = vers = +b.dataset.i; F.setPointerCapture(ev.pointerId); } });
  F.addEventListener('pointermove', function (ev) {
    if (de == null) return; var i = sous(ev); if (i == null || i === vers) return; vers = i;
    [].forEach.call(F.children, function (b) { var n = +b.dataset.i; b.classList.toggle('loop', n >= Math.min(de, vers) && n <= Math.max(de, vers)); });
  });
  F.addEventListener('pointerup', function () { if (de != null) choisir(de, vers); de = null; });
  F.addEventListener('pointercancel', function () { de = null; marquer(); });
  F.addEventListener('click', function (ev) { var b = ev.target.closest('button'); if (b && ev.detail === 0) choisir(+b.dataset.i, +b.dataset.i); });   // clavier
  $('lx-parts').addEventListener('click', function (ev) { var b = ev.target.closest('button'); if (!b) return; var i = P[+b.dataset.k].a; sel = [i, i]; aller(ch.l[i].s); });
  // Toucher une lettre : le chant repart de là. On prend la lettre la plus proche du doigt, elles sont étroites.
  $('lx-ol').addEventListener('click', function (ev) {
    var i = Math.max(0, cur), best = 26, t = null;
    L[i].w.forEach(function (w, j) {
      var x = ch.l[i].w[j].t; if (x) w.c.forEach(function (c, k) {
        var q = c.getBoundingClientRect(), d = Math.hypot(Math.max(q.left - ev.clientX, 0, ev.clientX - q.right), Math.max(q.top - ev.clientY, 0, ev.clientY - q.bottom));
        d += Math.abs(ev.clientX - (q.left + q.right) / 2) / 1000;   // à égalité, le centre le plus proche
        if (d < best) { best = d; t = x[k]; }
      });
    });
    if (t != null) aller(t, true);
  });

  $('lx-play').addEventListener('click', function () {
    if (veut && veut.play) { veut.play = false; A.pause(); dessine(); return; }
    if (!A.paused) A.pause(); else { if (A.ended) A.currentTime = 0; jouer(); dessine(); }
  });
  $('lx-speed').addEventListener('click', function () { vi = (vi + 1) % V.length; A.playbackRate = V[vi]; this.textContent = String(V[vi]).replace('.', ',') + '×'; dessine(); });
  // Barre de la section : avancer dans une longue vocalise
  var W = $('lx-seek'), tire = null;
  function pos(ev) { var r = W.getBoundingClientRect(), x = Math.max(0, Math.min(.995, (ev.clientX - r.left) / r.width)); aller(tire[0] + x * (tire[1] - tire[0])); }
  W.addEventListener('pointerdown', function (ev) { tire = section(); W.setPointerCapture(ev.pointerId); pos(ev); });
  W.addEventListener('pointermove', function (ev) { if (tire) pos(ev); });
  ['pointerup', 'pointercancel'].forEach(function (n) { W.addEventListener(n, function () { tire = null; }); });
  W.addEventListener('keydown', function (ev) { var d = { ArrowLeft: -5, ArrowRight: 5 }[ev.key]; if (d) { ev.preventDefault(); var s = section(); aller(Math.max(s[0], Math.min(s[1] - .1, temps() + d))); } });

  document.addEventListener('click', function (ev) {
    var a = ev.target.closest('[data-lec]'); if (!a) return;
    M.id = a.dataset.lec; save(); var p = a.dataset.de === 'periode', b = $('lx-back');
    b.setAttribute('href', p ? '#periode' : '#chants'); b.lastChild.textContent = p ? 'Nativité' : 'Mes chants';
  });
  // Ce que « À toi de chanter » et « Réciter » reprennent d'ici
  function phrases() { return sel || [Math.max(0, cur), Math.max(0, cur)]; }
  var CHANT = {
    section: function () {
      var q = phrases(), p = P[part], b = boucle() || [ch.l[q[0]].s, ch.l[q[0]].e], un = q[0] === q[1], id = chId;
      var quoi = un ? 'Phrase ' + (q[0] - p.a + 1) : 'Phrases ' + (q[0] - p.a + 1) + ' à ' + (q[1] - p.a + 1);
      var txt = function (w) { return w.g.join(''); };
      return { nom: p.nom, quoi: quoi, pill: quoi.toLowerCase() + ' sur ' + (p.b - p.a + 1), duree: (b[1] - b[0]) * 1000 / V[vi],
        cop: ch.l.slice(q[0], q[1] + 1).map(function (l) { return l.w.filter(function (w) { return w.t; }).map(txt).join(' '); }).join(' '),
        fr: ch.l.slice(q[0], q[1] + 1).map(function (l) { return l.fr; }).join(' '), ar: ch.l.slice(q[0], q[1] + 1).map(function (l) { return l.ar; }).join(' '),
        joue: function (on) { if (on) aller(b[0], true); else { A.pause(); if (veut) veut.play = false; } },
        reussi: function () { var o = M.ok[id] || (M.ok[id] = []); for (var i = q[0]; i <= q[1]; i++) if (o.indexOf(i) < 0) o.push(i); save(); reussies(); } };
    },
    paroles: function () {
      return ch.l.slice(P[part].a, P[part].b + 1).map(function (l) { return '<li><b class="cop" lang="cop" aria-hidden="true">' + esc(l.w.map(function (w) { return w.g.join(''); }).join(' ')) + '</b><span class="sr-only" lang="cop">' + l.w.map(function (w) { return w.u; }).join(' ') + '</span><small class="tr-fr">' + esc(l.fr) + '</small><small class="tr-ar" dir="rtl" lang="ar">' + esc(l.ar) + '</small></li>'; }).join('');
    }
  };
  Object.defineProperty(CHANT, 'nom', { get: function () { return P[part].nom; } });
  function ouvrir() {
    var h = location.hash;
    if (h === '#apprendre') { charger(M.id); window.CHANT = CHANT; dessine(true); }
    else { A.pause(); if (veut) veut.play = false; if (h !== '#atoi' && h !== '#envoi') window.CHANT = null; }
    document.querySelectorAll('[data-ferme]').forEach(function (a) { a.setAttribute('href', window.CHANT ? '#apprendre' : '#chant'); });
  }
  addEventListener('hashchange', ouvrir); ouvrir();
})();
