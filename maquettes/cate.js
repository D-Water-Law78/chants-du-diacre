/* Le caté, semaine par semaine : le serviteur publie un point de rite (avec ses slides) et les chants vus,
   les élèves les retrouvent dans Séance, Rites, Cours et Historique. Contient aussi « Plus d'infos » (Point rite d'un chant).
   Textes gardés dans localStorage (studio-cate), slides importées dans IndexedDB (studio-slides) : rien ne quitte le téléphone.
   Données d'exemple : cate-donnees.js. Dans la vraie appli, ce sera la base partagée. */
(function () {
  var U = window.STUDIO, DEMO = window.CATE_DEMO; if (!U || !DEMO) return;
  var esc = function (t) { return U.esc(t).replace(/ ([:;?!»])/g, '\u00a0$1').replace(/« /g, '«\u00a0'); };   // espaces insécables
  var $ = U.$, tHTML = U.tHTML, fold = U.fold, KEY = 'studio-cate', C;
  var uid = function () { return Date.now().toString(36) + Math.random().toString(36).slice(2, 7); };
  var iso = function (d) { return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); };
  var jour = function (s) { var p = s.split('-'); return new Date(+p[0], p[1] - 1, +p[2]); };
  var date = function (s, o) { return jour(s).toLocaleDateString('fr-FR', o || { weekday: 'short', day: 'numeric', month: 'short' }); };
  var auj = function () { return iso(U.SAL.now()); };
  var pl = function (n, m) { return n + ' ' + m + (n > 1 ? 's' : ''); };

  // ---------- Données ----------
  function depart() {
    var x = U.SAL.now(); x.setHours(0, 0, 0, 0); x.setDate(x.getDate() - (x.getDay() + 1) % 7);   // dernier samedi
    return { infos: {}, cours: DEMO.cours.map(function (c, i) {
      var d = new Date(x); d.setDate(d.getDate() - 7 * c.s);
      return { id: 'demo' + i, d: iso(d), pub: c.pub, rite: c.rite && { t: c.rite.t, r: c.rite.r, s: JSON.parse(JSON.stringify(c.rite.d)) }, chants: c.chants.slice() };
    }) };
  }
  function lire() { try { C = JSON.parse(localStorage.getItem(KEY)); } catch (e) { C = null; } if (!C || !C.cours) C = depart(); }
  function garder() { try { localStorage.setItem(KEY, JSON.stringify(C)); return true; } catch (e) { U.toast('Plus de place sur ce téléphone'); return false; } }
  lire();
  var tri = function (a, b) { return a.d < b.d ? 1 : a.d > b.d ? -1 : 0; };
  var tous = function () { return C.cours.slice().sort(tri); };
  var vus = function () { var t = auj(); return tous().filter(function (c) { return c.pub && c.d <= t; }); };   // ce que l'élève voit
  var parId = function (id) { return C.cours.filter(function (c) { return c.id === id; })[0]; };

  // ---------- Slides ----------
  var base = null, urls = {};
  function db() {
    return base || (base = new Promise(function (ok, ko) {
      var r = indexedDB.open('studio-slides', 1);
      r.onupgradeneeded = function () { r.result.createObjectStore('f'); };
      r.onsuccess = function () { ok(r.result); }; r.onerror = function () { base = null; ko(r.error); };
    }));
  }
  function ranger(blob) {
    var k = uid();
    return db().then(function (d) { return new Promise(function (ok, ko) { var t = d.transaction('f', 'readwrite'); t.objectStore('f').put(blob, k); t.oncomplete = function () { ok(k); }; t.onerror = t.onabort = function () { ko(t.error); }; }); });
  }
  function url(k) {
    return urls[k] || (urls[k] = db().then(function (d) { return new Promise(function (ok, ko) { var r = d.transaction('f').objectStore('f').get(k); r.onsuccess = function () { r.result ? ok(URL.createObjectURL(r.result)) : ko(); }; r.onerror = ko; }); }));
  }
  // Efface les images qui ne servent plus à aucune semaine
  function menage() {
    var sert = {}; C.cours.forEach(function (c) { if (c.rite) c.rite.s.forEach(function (s) { if (s.k) sert[s.k] = 1; }); });
    db().then(function (d) { var o = d.transaction('f', 'readwrite').objectStore('f'), r = o.getAllKeys(); r.onsuccess = function () { r.result.forEach(function (k) { if (!sert[k]) { o.delete(k); delete urls[k]; } }); }; }).catch(function () {});
  }
  function diapo(s) {   // une slide importée (image) ou écrite sur le fond de fiche rite
    if (!s) return '<span class="sl"></span>';
    if (s.k) return '<span class="sl"><img data-k="' + esc(s.k) + '" alt=""></span>';
    return '<span class="sl fd"><span class="in"><b>' + esc(s.t) + '</b>' + (s.p || []).map(function (l) { return '<i>' + esc(l) + '</i>'; }).join('') + (s.ar ? '<span class="ar" dir="rtl" lang="ar">' + esc(s.ar) + '</span>' : '') + '</span></span>';
  }
  function images(el) { el.querySelectorAll('img[data-k]').forEach(function (i) { if (!i.src) url(i.dataset.k).then(function (u) { i.src = u; }, function () { i.alt = 'Slide introuvable sur ce téléphone'; }); }); }
  function mettre(id, h) { var el = $(id); if (el._h === h) return; el._h = h; el.innerHTML = h; images(el); }

  // ---------- Chants ----------
  var LEC = { 'Genethlion': 'genethlion', 'Iparthenos / pijinmisi': 'pijinmisi' }, PER = {}, TITRES = [];
  U.B.periodes.forEach(function (p) { p.chants.forEach(function (c) { if (!PER[c[1]]) { PER[c[1]] = []; TITRES.push(c[1]); } if (PER[c[1]].indexOf(p.nom) < 0) PER[c[1]].push(p.nom); }); });
  function lien(t) { return LEC[t] ? 'href="#apprendre" data-lec="' + LEC[t] + '"' : t === 'Agios' ? 'href="#chant"' : 'href="#fiche" data-fiche="' + U.esc(t) + '"'; }
  var cle = function (t) { return DEMO.alias[t] || t; };
  function infos(t) { return C.infos[cle(t)] || DEMO.infos[cle(t)] || {}; }
  var para = function (x) { return x.split(/\n+/).filter(Boolean).map(function (l) { return '<p>' + esc(l) + '</p>'; }).join(''); };
  var RUB = [['r', 'Point rite'], ['s', 'Signification'], ['q', 'Quand le chanter']];
  function vuAu(t) { return vus().filter(function (c) { return c.chants.some(function (x) { return cle(x) === cle(t); }); })[0]; }
  var periodes = function (t) { var k = PER[t] ? t : TITRES.filter(function (x) { return cle(x) === t; })[0]; return (PER[k] || []).join(', '); };
  function statut(t) {
    var a = U.etat().agios;
    if (t === 'Agios') return a === 'ok' ? ['g', 'Validé'] : a === 'ko' ? ['r', 'À revoir'] : ['y', 'En cours'];
    return t === 'Doxologie' ? ['g', 'Validé'] : null;
  }

  // ---------- Listes ----------
  function ligneRite(c) { return '<a class="press" href="#rite" data-rite="' + c.id + '">' + diapo(c.rite.s[0] || { t: c.rite.t }) + '<span><b>' + esc(c.rite.t) + '</b><small>Rite' + (c.rite.s.length ? ' · ' + pl(c.rite.s.length, 'slide') : '') + '</small></span>' + U.CHEV + '</a>'; }
  function ligneChant(t) { var s = statut(t); return '<a class="ch press" ' + lien(t) + '><span><b>' + tHTML(t, true) + '</b></span>' + (s ? '<span class="pill ' + s[0] + '">' + s[1] + '</span>' : U.CHEV) + '</a>'; }
  function semaine(c, f, q) {
    var ok = function (x) { return !q || fold(x).indexOf(q) > -1; };
    var r = c.rite && f !== 'chant' && ok(c.rite.t + ' ' + c.rite.r) ? ligneRite(c) : '';
    var h = f === 'rite' ? '' : c.chants.filter(function (t) { return ok(t + ' ' + (U.FR[t] || '')); }).map(ligneChant).join('');
    return r || h ? '<div class="sem"><span class="k">' + U.cap(date(c.d, { weekday: 'long', day: 'numeric', month: 'long' })) + '</span>' + r + h + '</div>' : '';
  }
  function parMois(liste, fn) {
    var out = '', m = '', bloc = '';
    var fin = function () { if (bloc) out += '<div class="sec"><h2>' + m + '</h2></div>' + bloc; bloc = ''; };
    liste.forEach(function (c) { var n = U.cap(date(c.d, { month: 'long', year: 'numeric' })); if (n !== m) { fin(); m = n; } bloc += fn(c); }); fin(); return out;
  }
  function carte(c, titre) {
    if (!c) return '<div class="ecard"><span class="k">' + titre + '</span><p style="margin:8px 2px 2px">Rien de publié pour l’instant.</p></div>';
    return '<div class="ecard"><span class="k"><span>' + titre + '</span><span>' + date(c.d) + '</span></span>' +
      (c.rite ? '<a class="ec-r press" href="#rite" data-rite="' + c.id + '">' + diapo(c.rite.s[0] || { t: c.rite.t }) + '<span><span class="k">Point de rite</span><b>' + esc(c.rite.t) + '</b></span></a>' : '') +
      c.chants.map(function (t) { return '<a class="ec-c press" ' + lien(t) + '><span>' + tHTML(t, true) + '</span>' + U.CHEV + '</a>'; }).join('') + '</div>';
  }
  var filtre = 'tout';
  function renderHist() {
    var raw = $('hist-q').value.trim(), q = fold(raw);
    mettre('hist-list', parMois(vus(), function (c) { return semaine(c, filtre, q); }) || '<p class="empty-note">' + (raw ? 'Rien ne correspond à « ' + esc(raw) + ' ».' : 'Rien pour l’instant.') + '</p>');
  }
  function renderRites() {
    var l = vus().filter(function (c) { return c.rite; }), n = l[0], q = fold($('rites-q').value.trim());
    mettre('rites-now', n && !q ? '<a class="rcard press" href="#rite" data-rite="' + n.id + '">' + diapo(n.rite.s[0] || { t: n.rite.t }) + '<span class="k"><span>En ce moment</span><span>' + date(n.d) + '</span></span><b class="t">' + esc(n.rite.t) + '</b><p>' + esc(n.rite.r) + '</p></a>' : '');
    mettre('rites-list', parMois(q ? l : l.slice(1), function (c) { return semaine(c, 'rite', q); }) || '<p class="empty-note">' + (q ? 'Aucun rite ne correspond.' : 'Les prochains rites arriveront ici.') + '</p>');
  }
  function render() {
    var v = vus(), m = auj().slice(0, 7), mois = v.filter(function (c) { return c.d.slice(0, 7) === m; });
    var nr = mois.filter(function (c) { return c.rite; }).length, nc = mois.reduce(function (a, c) { return a + c.chants.length; }, 0), nom = U.cap(U.SAL.now().toLocaleDateString('fr-FR', { month: 'long' }));
    mettre('ec-seance', carte(v[0], 'En ce moment au caté')); mettre('ec-serv', carte(v[0], 'En ce moment'));
    mettre('ec-cours', v.slice(0, 3).map(function (c) { return semaine(c, 'tout', ''); }).join('') || '<p class="empty-note">Rien pour l’instant.</p>');
    $('mois-k').textContent = nom; $('mois-t').textContent = nom; $('mois-n').textContent = nc;
    $('mois-sub2').textContent = (nc > 1 ? 'chants vus' : 'chant vu') + ' au caté, et ' + pl(nr, 'point') + ' de rite';
    $('mois-sub').textContent = mois.length ? pl(nr, 'point') + ' de rite et ' + pl(nc, 'chant') + ' vus au caté ce mois-ci.' : 'Pas encore de caté ce mois-ci.';
    mettre('mois-list', mois.map(function (c, i) { return (i ? '' : '<div style="height:14px"></div>') + semaine(c, 'tout', ''); }).join(''));
    $('hist-n').textContent = v.length;
    renderHist(); renderRites(); renderProg();
    var h = location.hash; if (h === '#rite') renderRite(); if (h === '#fiche') renderFiche();
  }
  $('hist-q').addEventListener('input', renderHist); $('rites-q').addEventListener('input', renderRites);
  function seg(id, fn) { $(id).addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; choix(id, b); fn(b); }); }
  function choix(id, b) { $(id).querySelectorAll('button').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); }); }
  seg('hist-f', function (b) { filtre = b.dataset.f; renderHist(); });

  // ---------- Un rite et ses slides ----------
  var AV = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M15 6l-6 6 6 6"/></svg>', AP = AV.replace('M15 6l-6 6 6 6', 'M9 6l6 6-6 6');
  var rite = null, n = 0;
  try { rite = sessionStorage.getItem('studio-rite'); } catch (e) {}
  function renderRite() {
    var c = parId(rite); if (!c || !c.rite || (document.documentElement.dataset.espace === 'servi' && vus().indexOf(c) < 0)) c = vus().filter(function (x) { return x.rite; })[0];
    if (!c) { location.hash = '#rites'; return; }
    rite = c.id; n = Math.min(n, Math.max(0, c.rite.s.length - 1));
    $('ri-date').textContent = U.cap(date(c.d)) + (c.pub ? '' : ' · brouillon'); $('ri-t').textContent = c.rite.t; $('ri-r').textContent = c.rite.r;
    mettre('ri-vue', c.rite.s.length ? '<div class="vue"><span role="button" tabindex="0" id="ri-gr" aria-label="Voir en plein écran" style="display:block">' + diapo(c.rite.s[n]) + '</span></div>' +
      '<div class="vnav"><button class="rd press" data-pas="-1" aria-label="Slide précédente"' + (n ? '' : ' disabled') + '>' + AV + '</button><span class="num" aria-live="polite">' + (n + 1) + ' / ' + c.rite.s.length + '</span><button class="rd press" data-pas="1" aria-label="Slide suivante"' + (n < c.rite.s.length - 1 ? '' : ' disabled') + '>' + AP + '</button></div>' +
      (c.rite.s.length > 1 ? '<div class="vmin">' + c.rite.s.map(function (s, i) { return '<button data-n="' + i + '" aria-label="Slide ' + (i + 1) + '"' + (i === n ? ' aria-current="true"' : '') + '>' + diapo(s) + '</button>'; }).join('') + '</div>' : '') +
      '<button class="btn dark press" data-plein style="margin-top:14px">Voir en plein écran</button>' : '<p class="empty-note">Pas de slides pour ce rite.</p>');
    mettre('ri-chants', c.chants.length ? '<div class="sec"><h2>Chants vus ce jour-là</h2></div><div class="sem">' + c.chants.map(ligneChant).join('').replace('class="ch press"', 'class="ch press" style="border-top:0"') + '</div>' : '');
    var P = $('plein'); if (!P.hidden) { P.querySelector('.zone').innerHTML = diapo(c.rite.s[n]) + barre(c); images(P); }
  }
  function barre(c) { return '<div class="pbar"><button data-pas="-1" aria-label="Slide précédente">Préc.</button><span class="num">' + (n + 1) + ' / ' + c.rite.s.length + '</span><button data-pas="1" aria-label="Slide suivante">Suiv.</button><button data-tourner>Tourner</button><button data-fin>Fermer</button></div>'; }
  function aller(k) { var c = parId(rite); if (!c) return; k = Math.max(0, Math.min(c.rite.s.length - 1, k)); if (k === n) return; n = k; var m = $('ri-vue').querySelector('.vmin'), x = m ? m.scrollLeft : 0; renderRite(); m = $('ri-vue').querySelector('.vmin'); if (m) { m.scrollLeft = x; var b = m.children[n]; if (b.offsetLeft < x || b.offsetLeft + b.offsetWidth > x + m.clientWidth) m.scrollLeft = b.offsetLeft - 40; } }
  function plein(on) {
    var P = $('plein'); P.hidden = !on; document.body.style.overflow = on ? 'hidden' : ''; if (!on) return;
    P.classList.toggle('tourne', innerHeight > innerWidth); P.innerHTML = '<div class="zone"></div>'; renderRite(); P.querySelector('[data-fin]').focus();
  }
  function glisser(el, sens) {   // glisser à gauche ou à droite change de slide
    var x = null, y = null;
    el.addEventListener('pointerdown', function (e) { x = e.clientX; y = e.clientY; });
    el.addEventListener('pointerup', function (e) { if (x == null) return; var dx = e.clientX - x, dy = e.clientY - y, d = sens() ? dy : dx, o = sens() ? dx : dy; x = null; if (Math.abs(d) > 40 && Math.abs(d) > Math.abs(o)) { el._gl = Date.now(); aller(n + (d < 0 ? 1 : -1)); } });
  }
  glisser($('plein'), function () { return $('plein').classList.contains('tourne'); });
  var vue = $('ri-vue'); vue.addEventListener('touchstart', function (e) { vue._x = e.target.closest('#ri-gr') ? e.touches[0].clientX : null; }, { passive: true });
  vue.addEventListener('touchend', function (e) { if (vue._x == null) return; var d = e.changedTouches[0].clientX - vue._x; vue._x = null; if (Math.abs(d) > 40) { if (e.cancelable) e.preventDefault(); aller(n + (d < 0 ? 1 : -1)); } });
  function toucheSlide(e) {
    var b = e.target.closest('[data-pas]'); if (b) { aller(n + +b.dataset.pas); return; }
    b = e.target.closest('[data-n]'); if (b) { aller(+b.dataset.n); return; }
    if (e.target.closest('[data-fin]')) { plein(false); return; }
    if (e.target.closest('[data-tourner]')) { $('plein').classList.toggle('tourne'); return; }
    if (e.target.closest('[data-plein], #ri-gr')) plein(true);
  }
  vue.addEventListener('click', toucheSlide); $('plein').addEventListener('click', toucheSlide);
  addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { if (!$('plein').hidden) plein(false); else U.closeSheets(); }
    if (location.hash !== '#rite') return;
    if (e.key === 'ArrowRight') aller(n + 1); if (e.key === 'ArrowLeft') aller(n - 1);
    if (e.key === 'Enter' && e.target.id === 'ri-gr') plein(true);
  });

  // ---------- Fiche d'un chant ----------
  var fiche = 'Doxologie';
  try { fiche = sessionStorage.getItem('studio-fiche') || fiche; } catch (e) {}
  function renderFiche() {
    var i = infos(fiche), v = vuAu(fiche), p = periodes(fiche);
    $('fi-t').innerHTML = tHTML(fiche, true);
    mettre('fi-corps', '<p class="sub">' + [U.FR[fiche], p].filter(Boolean).map(esc).join(' · ') + '</p>' + (v ? '<p class="sub">Vu au caté le ' + date(v.d, { day: 'numeric', month: 'long' }) + '</p>' : '') + '<div style="height:10px"></div>' +
      (i.r || i.s || i.q ? RUB.map(function (r) { return i[r[0]] ? '<div class="fbloc"><h2>' + r[1] + '</h2>' + para(i[r[0]]) + '</div>' : ''; }).join('') : '<div class="fbloc"><h2>Point rite</h2><p>Ton serviteur n’a pas encore écrit le point rite de ce chant.</p></div>') +
      '<div class="fbloc"><h2>Écouter et apprendre</h2><p>L’enregistrement et les paroles de ce chant arrivent bientôt.</p></div>');
  }

  // ---------- « Plus d'infos » ----------
  var info = { t: 'Agios', o: 'r' };
  function renderInfo() {
    var i = infos(info.t), x = i[info.o], v = vuAu(info.t);
    $('if-t').innerHTML = tHTML(info.t, true);
    $('if-per').textContent = [periodes(info.t), v ? 'vu au caté le ' + date(v.d, { day: 'numeric', month: 'long' }) : ''].filter(Boolean).join(' · ');
    choix('if-seg', $('if-seg').querySelector('[data-v="' + info.o + '"]'));
    $('if-txt').innerHTML = x ? para(x) : '<p class="rien">Ton serviteur n’a pas encore rempli cette partie.</p>';
    mettre('if-lien', v && v.rite ? '<a class="shortcut press" style="grid-template-columns:92px 1fr auto" href="#rite" data-rite="' + v.id + '">' + diapo(v.rite.s[0] || { t: v.rite.t }) + '<span><b>' + esc(v.rite.t) + '</b><span>Les slides de rite du même jour</span></span>' + U.CHEV + '</a>' : '');
  }
  seg('if-seg', function (b) { info.o = b.dataset.v; renderInfo(); });

  // ---------- Serviteur : programme ----------
  function renderProg() {
    var t = auj();
    mettre('pg-list', parMois(tous(), function (c) {
      var e = !c.pub ? ['y', 'Brouillon'] : c.d > t ? ['b', 'Prévu'] : ['g', 'Publié'];
      return '<div class="sem"><span class="k"><span>' + U.cap(date(c.d, { weekday: 'long', day: 'numeric', month: 'long' })) + '</span><span class="pill ' + e[0] + '">' + e[1] + '</span></span>' +
        (c.rite ? ligneRite(c) : '') + c.chants.map(function (x) { return '<a class="ch press" ' + lien(x) + '><span><b>' + tHTML(x, true) + '</b></span>' + U.CHEV + '</a>'; }).join('') +
        '<div class="ec-act"><a class="btn line press" href="#pedit" data-edit="' + c.id + '">Modifier</a>' + (c.pub ? '' : '<button class="btn brand press" data-publier="' + c.id + '">Publier</button>') + '</div></div>';
    }));
    renderPInfos();
  }
  function cherche(q, max) { q = fold(q.trim()); return TITRES.filter(function (t) { return fold(t + ' ' + (U.FR[t] || '')).indexOf(q) > -1; }).slice(0, max); }
  function renderPInfos() {
    var q = $('pg-q').value, l;
    if (q.trim()) l = cherche(q, 40); else { l = []; tous().forEach(function (c) { c.chants.forEach(function (t) { if (l.indexOf(t) < 0) l.push(t); }); }); }
    mettre('pg-res', (q.trim() ? '' : '<div class="sec"><h2>Vus au caté</h2></div>') + (l.length ? '<div class="sem"' + (q.trim() ? ' style="margin-top:12px"' : '') + '>' + l.map(function (t, k) {
      var i = infos(t), m = RUB.filter(function (r) { return i[r[0]]; }).length;
      return '<a class="ch press" href="#pinfo" data-pinfo="' + U.esc(t) + '"' + (k ? '' : ' style="border-top:0"') + '><span><b>' + tHTML(t, true) + '</b><small>' + esc((PER[t] || []).join(', ')) + '</small></span><span class="pill ' + (m === 3 ? 'g">Complet' : m ? 'y">En partie' : 'r">À écrire') + '</span></a>';
    }).join('') + '</div>' : '<p class="empty-note">Aucun chant ne correspond.</p>'));
  }
  $('pg-q').addEventListener('input', renderPInfos);
  seg('pg-seg', function (b) { $('pg-semaines').hidden = b.dataset.v !== 'semaines'; $('pg-chants').hidden = b.dataset.v !== 'chants'; });

  // Une semaine
  var E = null;
  function nouveau() { var x = jour(auj()), pris = C.cours.map(function (c) { return c.d; }); x.setDate(x.getDate() + (6 - x.getDay() + 7) % 7); while (pris.indexOf(iso(x)) > -1) x.setDate(x.getDate() + 7); return { id: null, d: iso(x), pub: false, rite: { t: '', r: '', s: [] }, chants: [] }; }
  function ouvrir(id) { var c = id && parId(id); E = c ? JSON.parse(JSON.stringify(c)) : nouveau(); if (!E.rite) E.rite = { t: '', r: '', s: [] }; $('pe-date').value = E.d; $('pe-t').value = E.rite.t; $('pe-r').value = E.rite.r; renderEdit(); }
  function renderEdit() {
    var s = E.rite.s;
    $('pe-pill').textContent = E.id ? 'Modifier la semaine' : 'Nouvelle semaine'; $('pe-del').hidden = !E.id; $('pe-del').textContent = 'Supprimer cette semaine'; $('pe-del')._ok = false;
    $('pe-brou').textContent = E.pub ? 'Retirer aux élèves (brouillon)' : 'Garder en brouillon'; $('pe-pub').textContent = E.id && E.pub ? 'Enregistrer' : 'Publier pour les élèves';
    $('pe-n').textContent = s.length ? pl(s.length, 'slide') : ''; $('pe-cn').textContent = E.chants.length ? pl(E.chants.length, 'chant') : '';
    var X = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round"><path d="M18 6L6 18M6 6l12 12"/></svg>';
    mettre('pe-slides', s.map(function (x, i) { return '<div data-i="' + i + '">' + diapo(x) + '<div class="ctl"><button data-a="g" aria-label="Avancer la slide ' + (i + 1) + '"' + (i ? '' : ' disabled') + '>' + AV.replace(/"20"/g, '"16"') + '</button><span class="num">' + (i + 1) + '</span><button data-a="d" aria-label="Reculer la slide ' + (i + 1) + '"' + (i < s.length - 1 ? '' : ' disabled') + '>' + AP.replace(/"20"/g, '"16"') + '</button><button data-a="x" aria-label="Retirer la slide ' + (i + 1) + '">' + X + '</button></div></div>'; }).join(''));
    mettre('pe-chants', E.chants.map(function (t, i) { return '<div class="pech"><b>' + tHTML(t, true) + '</b><button data-pr="' + U.esc(t) + '">Point rite</button><button data-cx="' + i + '" aria-label="Retirer ' + esc(t) + '">' + X + '</button></div>'; }).join('') || '<p class="note" style="margin:0 0 4px">Aucun chant pour cette semaine.</p>');
    pick();
  }
  function pick() { var q = $('cs-q').value; $('cs-pick').innerHTML = cherche(q, 50).map(function (t) { var u = E && E.chants.indexOf(t) > -1; return '<button data-c="' + U.esc(t) + '"' + (u ? ' disabled' : '') + '><span>' + tHTML(t, true) + '</span><small>' + (u ? 'Déjà ajouté' : esc(PER[t][0])) + '</small></button>'; }).join('') || '<p class="empty-note">Aucun chant ne correspond.</p>'; }
  $('cs-q').addEventListener('input', pick);
  $('cs-pick').addEventListener('click', function (e) { var b = e.target.closest('[data-c]'); if (!b || b.disabled) return; E.chants.push(b.dataset.c); $('cs-q').value = ''; U.closeSheets(); renderEdit(); });
  $('pe-slides').addEventListener('click', function (e) { var b = e.target.closest('[data-a]'); if (!b) return; var i = +b.closest('[data-i]').dataset.i, s = E.rite.s, x = s.splice(i, 1)[0]; if (b.dataset.a !== 'x') s.splice(b.dataset.a === 'g' ? i - 1 : i + 1, 0, x); renderEdit(); });
  $('pe-chants').addEventListener('click', function (e) { var b = e.target.closest('[data-cx]'); if (b) { E.chants.splice(+b.dataset.cx, 1); renderEdit(); return; } b = e.target.closest('[data-pr]'); if (b) { champs(); ouvrirInfo(b.dataset.pr); location.hash = '#pinfo'; } });
  function champs() { E.d = $('pe-date').value; E.rite.t = $('pe-t').value.trim(); E.rite.r = $('pe-r').value.trim(); }
  function enregistrer(pub) {
    champs();
    if (importe) { U.toast('Attends la fin de l’import'); return; }
    if (!E.d) { U.toast('Choisis la date du caté'); return; }
    if (!E.rite.t && E.rite.s.length) { U.toast('Donne un titre au point de rite'); $('pe-t').focus(); return; }
    if (!E.rite.t && !E.chants.length) { U.toast('Ajoute un rite ou un chant'); return; }
    var c = { id: E.id || uid(), d: E.d, pub: pub, rite: E.rite.t ? E.rite : null, chants: E.chants }, avant = C.cours;
    C.cours = C.cours.filter(function (x) { return x.id !== c.id; }).concat(c);
    if (!garder()) { C.cours = avant; return; }
    E = null; menage(); render(); location.hash = '#programme';
    U.toast(!pub ? 'Gardé en brouillon' : c.d > auj() ? 'Prévu : visible le ' + date(c.d, { day: 'numeric', month: 'long' }) : 'Publié : les élèves le voient');
  }
  $('pe-pub').addEventListener('click', function () { enregistrer(true); }); $('pe-brou').addEventListener('click', function () { enregistrer(false); });
  $('pe-del').addEventListener('click', function () { if (!this._ok) { this._ok = true; this.textContent = 'Toucher encore pour supprimer'; return; } var id = E.id; C.cours = C.cours.filter(function (x) { return x.id !== id; }); E = null; garder(); menage(); render(); location.hash = '#programme'; U.toast('Semaine supprimée'); });

  // Import : images telles quelles (réduites), PDF page par page
  var importe = false, MAX = 60;
  function toile(w, h) { var c = document.createElement('canvas'); c.width = Math.round(w); c.height = Math.round(h); return c; }
  function jpeg(c) { return new Promise(function (ok, ko) { c.toBlob(function (b) { b ? ok(b) : ko(); }, 'image/jpeg', .86); }); }
  function image(f) {
    return new Promise(function (ok, ko) { var i = new Image(), u = URL.createObjectURL(f); i.onload = function () { var r = Math.min(1, 1920 / Math.max(i.width, i.height)), c = toile(i.width * r, i.height * r), x = c.getContext('2d'); x.fillStyle = 'white'; x.fillRect(0, 0, c.width, c.height); x.drawImage(i, 0, 0, c.width, c.height); URL.revokeObjectURL(u); jpeg(c).then(ok, ko); }; i.onerror = function () { URL.revokeObjectURL(u); ko(); }; i.src = u; });
  }
  var pdfjs = null;
  function lirePDF() { return pdfjs || (pdfjs = new Promise(function (ok, ko) { var s = document.createElement('script'); s.src = '../vendor/pdf.min.js'; s.onload = function () { window.pdfjsLib.GlobalWorkerOptions.workerSrc = '../vendor/pdf.worker.min.js'; ok(window.pdfjsLib); }; s.onerror = function () { pdfjs = null; ko(); }; document.head.appendChild(s); })); }
  async function fichiers(liste) {
    var cible = E, rate = 0, lbl = $('pe-imp'), txt = 'Importer un PDF ou des images', trop = false; if (importe || !cible) return; importe = true;
    for (var k = 0; k < liste.length && !trop; k++) {
      var f = liste[k];
      try {
        if (f.type === 'application/pdf' || /\.pdf$/i.test(f.name)) {
          lbl.textContent = 'Lecture du PDF…';
          var lib = await lirePDF(), doc = await lib.getDocument({ data: await f.arrayBuffer(), isEvalSupported: false }).promise;
          for (var p = 1; p <= doc.numPages; p++) {
            if (cible.rite.s.length >= MAX) { trop = true; break; }
            lbl.textContent = 'Slide ' + p + ' sur ' + doc.numPages + '…';
            var pg = await doc.getPage(p), v = pg.getViewport({ scale: 1 }); v = pg.getViewport({ scale: 1600 / Math.max(v.width, v.height) });
            var c = toile(v.width, v.height); await pg.render({ canvasContext: c.getContext('2d'), viewport: v }).promise;
            cible.rite.s.push({ k: await ranger(await jpeg(c)) }); c.width = c.height = 0;
          }
          doc.destroy();
        } else { if (cible.rite.s.length >= MAX) { trop = true; break; } lbl.textContent = 'Image ' + (k + 1) + ' sur ' + liste.length + '…'; cible.rite.s.push({ k: await ranger(await image(f)) }); }
      } catch (err) { rate++; }
      if (E === cible) { champs(); renderEdit(); }
    }
    importe = false; lbl.textContent = txt; if (E === cible) { champs(); renderEdit(); }
    U.toast(trop ? 'Limite de ' + MAX + ' slides atteinte' : rate ? pl(rate, 'fichier') + ' illisible' + (rate > 1 ? 's' : '') + ' : essaie en PDF' : 'Slides importées');
  }
  $('pe-file').addEventListener('change', function () { var l = [].slice.call(this.files); this.value = ''; if (l.length) fichiers(l); });

  // Point rite d'un chant
  var pi = null, depuis = '#programme';
  function ouvrirInfo(t) { pi = t; depuis = location.hash === '#pedit' ? '#pedit' : '#programme'; var i = infos(t); $('pi-t').innerHTML = tHTML(t, true); RUB.forEach(function (r) { $('pi-' + r[0]).value = i[r[0]] || ''; }); }
  $('pi-ok').addEventListener('click', function () { var o = {}; RUB.forEach(function (r) { o[r[0]] = $('pi-' + r[0]).value.trim(); }); C.infos[cle(pi)] = o; if (!garder()) return; render(); U.toast('Enregistré : visible dans «\u00a0Plus d’infos\u00a0»'); location.hash = depuis; });

  // ---------- Navigation ----------
  var interne = false;
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a, button'); if (!a) return; var d = a.dataset;
    if (d.rite) { rite = d.rite; n = 0; try { sessionStorage.setItem('studio-rite', rite); } catch (x) {} if (location.hash === '#rite') renderRite(); }
    if (d.fiche) { fiche = d.fiche; try { sessionStorage.setItem('studio-fiche', fiche); } catch (x) {} }
    if (d.pinfo) ouvrirInfo(d.pinfo);
    if (d.edit) ouvrir(d.edit); else if ('nouveau' in d) ouvrir(null);
    if (d.publier) { var c = parId(d.publier); c.pub = true; garder(); render(); U.toast(c.d > auj() ? 'Prévu : visible le ' + date(c.d, { day: 'numeric', month: 'long' }) : 'Publié : les élèves le voient'); }
    if ('infos' in d) { info = { t: location.hash === '#apprendre' && window.CHANT ? cle(window.CHANT.nom) : 'Agios', o: 'r' }; renderInfo(); $('infosheet').classList.add('open'); $('sheet-bg').classList.add('open'); }
    if ('close' in d) U.closeSheets();
    if ('retour' in d && interne) { e.preventDefault(); history.back(); }
  });
  addEventListener('hashchange', function () {
    interne = true; var h = location.hash; if (!$('plein').hidden) plein(false);
    if (h === '#rite') renderRite(); if (h === '#fiche') renderFiche(); if (h === '#pedit' && !E) ouvrir(null);
    if (h === '#pinfo' && !pi) location.hash = '#programme';
  });
  addEventListener('storage', function (e) { if (e.key === KEY || e.key === null) { lire(); render(); } });
  window.CATE = { render: render, zero: function () { try { localStorage.removeItem(KEY); } catch (e) {} lire(); menage(); } };
  if (location.hash === '#pedit') ouvrir(null); if (location.hash === '#pinfo') location.hash = '#programme';
  render();
})();
