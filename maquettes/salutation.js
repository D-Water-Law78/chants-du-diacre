/* Copie automatique de src/app/greeting.js (vraie appli) pour la maquette : ne pas modifier ici,
   relancer outils/maquettes-depuis-appli.py. Donne window.Salutation = { greet, copticDate, now }. */
(function () {
const COPTIC_MONTHS = ['Tout', 'Babah', 'Hatour', 'Kiahk', 'Touba', 'Amshir', 'Baramhat', 'Baramoudah', 'Bashans', 'Baounah', 'Abib', 'Mesra', 'Nasi'];

function copticDate(date) {
  var jdn = Math.floor(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86400000) + 2440588;
  var epoch = 1825030; // 1er Tout de l'an 1 des Martyrs
  var year = Math.floor((4 * (jdn - epoch) + 1463) / 1461);
  var doy = jdn - (epoch + 365 * (year - 1) + Math.floor(year / 4));
  return { day: doy % 30 + 1, month: COPTIC_MONTHS[Math.floor(doy / 30)], year: year };
}

/*
 * Salutation de l'accueil, à la manière de Claude : elle change avec l'heure, le jour,
 * et le calendrier copte (fêtes, temps pascal, Kiahk, fête du saint patron du prénom).
 *
 * greet(date, firstName, options) renvoie { text, before, name, after, sub, kind } :
 *   - text   : la phrase complète (lecteurs d'écran, titre)
 *   - before / name / after : pour poser la lettrine sur l'initiale du prénom
 *   - sub    : une ligne discrète sous la salutation (fête, temps liturgique), ou ''
 *   - kind   : 'fete' | 'patron' | 'temps' | 'jour' | 'heure' (pour la page de présentation)
 *
 * Pour ajouter une salutation : complétez une des listes ci-dessous ({n} = prénom).
 */

/* ---------- Salutations selon l'heure (rotation, comme Claude) ---------- */
const BY_HOUR = {
  nuit:     ['Encore debout, {n} ?', 'Bonsoir, {n}', 'Salut, oiseau de nuit', 'Une dernière révision, {n} ?'],
  matin:    ['Bonjour, {n}', 'Bonne matinée, {n}', 'Bien dormi, {n} ?', 'Un café et un chant, {n} ?'],
  midi:     ['Bonjour, {n}', 'Bon appétit, {n}', 'Rebonjour, {n}'],
  aprem:    ['Bon après-midi, {n}', 'Rebonjour, {n}', 'On révise, {n} ?'],
  soir:     ['Bonsoir, {n}', 'Belle soirée, {n}', 'Ta journée s’est bien passée, {n} ?'],
  toujours: ['Bon retour, {n}', 'Content de te revoir, {n}', 'Quoi de neuf, {n} ?']
};

/* ---------- Selon le jour de la semaine ---------- */
const BY_DAY = [
  // [jour (0 = dimanche), heure min, heure max, phrase, ligne du dessous, réservé au mode église]
  [0, 5, 13, 'Bonne liturgie, {n}', 'Dimanche, jour du Seigneur', true],
  [0, 5, 22, 'Bon dimanche, {n}', '', false],
  [1, 5, 12, 'Bon lundi, {n}', '', false],
  [5, 5, 22, 'Bon vendredi, {n}', '', false],
  [6, 18, 24, 'Bonne Tasbeha, {n}', 'Louange du samedi soir', true]
];

/* ---------- Fêtes fixes, au calendrier copte (jour, mois) ---------- */
// mois : 1 Tout, 2 Babah, 3 Hatour, 4 Kiahk, 5 Touba, 6 Amshir, 7 Baramhat, 8 Baramoudah,
//        9 Bashans, 10 Baounah, 11 Abib, 12 Mesra, 13 Nasi
const FEASTS = [
  [1, 1, 'Bon Nayrouz, {n}', 'Nouvel an copte, fête des martyrs'],
  [17, 1, 'Bonne fête de la Croix, {n}', 'Fête de la Croix glorieuse'],
  [18, 1, 'Bonne fête de la Croix, {n}', 'Fête de la Croix glorieuse'],
  [19, 1, 'Bonne fête de la Croix, {n}', 'Fête de la Croix glorieuse'],
  [11, 5, 'Bonne fête de l’Épiphanie, {n}', 'Baptême du Seigneur dans le Jourdain'],
  [13, 5, 'Bonne fête, {n}', 'Noces de Cana'],
  [8, 6, 'Bonne fête, {n}', 'Présentation du Seigneur au Temple'],
  [29, 7, 'Bonne fête de l’Annonciation, {n}', 'Annonciation à la Vierge Marie'],
  [24, 9, 'Bonne fête, {n}', 'Entrée du Seigneur en Égypte'],
  [13, 12, 'Bonne fête de la Transfiguration, {n}', 'Transfiguration du Seigneur'],
  [16, 12, 'Bonne fête de la Vierge, {n}', 'Assomption de la Vierge Marie']
];

/* ---------- Fêtes des saints patrons : « Bonne fête, Pierre » ---------- */
// [jour, mois copte, prénoms (sans accents, en minuscules), ligne du dessous]
const PATRONS = [
  [2, 1, ['jean', 'youhanna', 'yoannis', 'john', 'johann'], 'Saint Jean-Baptiste'],
  [12, 3, ['michel', 'mikhail', 'michael', 'mikael', 'mickael', 'michail'], 'Saint Michel archange'],
  [15, 3, ['mina', 'mena', 'menas'], 'Saint Mina le thaumaturge'],
  [25, 3, ['mercure', 'philopater', 'filopater', 'mercurius', 'abusefein', 'abousefein'], 'Saint Mercure (Abou Sefein)'],
  [3, 4, ['raphael', 'rafael'], 'Saint Raphaël archange'],
  [8, 4, ['samuel', 'samwel', 'samouil'], 'Saint Samuel le Confesseur'],
  [22, 4, ['gabriel', 'gebrail', 'gibrail'], 'Saint Gabriel archange'],
  [1, 5, ['etienne', 'stephane', 'estephanos', 'stephen', 'stefan', 'istafanous'], 'Saint Étienne, premier diacre'],
  [13, 5, ['demiana', 'dimyana', 'damiana', 'demyana'], 'Sainte Démiana'],
  [22, 5, ['antoine', 'antonios', 'anthony', 'antony', 'antonio', 'antoun'], 'Saint Antoine le Grand'],
  [30, 6, ['kyrillos', 'kirollos', 'kirolos', 'cyrille'], 'Saint pape Cyrille VI'],
  [23, 8, ['georges', 'george', 'guirguis', 'gerges', 'girgis', 'jirjis'], 'Saint Georges'],
  [30, 8, ['marc', 'markos', 'marco', 'mark', 'marcos', 'morcos', 'morkos'], 'Saint Marc l’évangéliste'],
  [7, 9, ['athanase', 'athanasius', 'athanasios', 'atef'], 'Saint Athanase l’apostolique'],
  [24, 10, ['moise', 'moussa', 'moses', 'moyses'], 'Saint Moïse le Noir'],
  [3, 11, ['cyril', 'kirillos'], 'Saint Cyrille d’Alexandrie'],
  [5, 11, ['pierre', 'boutros', 'peter', 'petros', 'paul', 'boulos', 'paulos', 'bola', 'paula'], 'Saints Pierre et Paul, apôtres'],
  [7, 11, ['chenouda', 'shenouda', 'shenoda', 'chenoudah'], 'Saint Chenouda l’archimandrite'],
  [8, 11, ['bichoy', 'bishoy', 'pishoy', 'bishoi', 'bichoi'], 'Saint Bichoy'],
  [24, 11, ['abanoub', 'abanob', 'abanoob', 'apanoub'], 'Saint Abanoub'],
  [26, 11, ['joseph', 'youssef', 'yousef', 'youssif', 'josef', 'yosef'], 'Saint Joseph le charpentier'],
  [16, 12, ['marie', 'mariam', 'maria', 'myriam', 'mary', 'marianne', 'meriam', 'mariem'], 'Assomption de la Vierge Marie']
];

/* ---------- Calcul des dates ---------- */
var DAY = 86400000;
function ymd(d) { return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate(); }
function dayNum(d) { return Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / DAY); }

// Pâques orthodoxe (comput julien, converti en grégorien : +13 jours de 1900 à 2099).
function orthodoxEaster(year) {
  var a = year % 4, b = year % 7, c = year % 19;
  var d = (19 * c + 15) % 30, e = (2 * a + 4 * b - d + 34) % 7;
  var month = Math.floor((d + e + 114) / 31), day = ((d + e + 114) % 31) + 1;
  return new Date(year, month - 1, day + 13);
}

var COPTIC_INDEX = { Tout: 1, Babah: 2, Hatour: 3, Kiahk: 4, Touba: 5, Amshir: 6, Baramhat: 7, Baramoudah: 8, Bashans: 9, Baounah: 10, Abib: 11, Mesra: 12, Nasi: 13 };

// Temps liturgique du jour : fête majeure ou période (sert à la salutation et à la ligne du dessous).
function liturgicalDay(date) {
  var c = copticDate(date), cm = COPTIC_INDEX[c.month];
  var md = (date.getMonth() + 1) * 100 + date.getDate();
  var off = dayNum(date) - dayNum(orthodoxEaster(date.getFullYear()));

  // Fêtes du cycle de Pâques
  if (off === 0) return { kind: 'fete', phrase: 'Christ est ressuscité, {n}', sub: 'En vérité, il est ressuscité' };
  if (off === -7) return { kind: 'fete', phrase: 'Bonne fête des Rameaux, {n}', sub: 'Hosanna au plus haut des cieux' };
  if (off === 39) return { kind: 'fete', phrase: 'Bonne fête de l’Ascension, {n}', sub: 'Ascension du Seigneur' };
  if (off === 49) return { kind: 'fete', phrase: 'Bonne Pentecôte, {n}', sub: 'Descente du Saint-Esprit' };
  if (off === -2) return { kind: 'temps', sub: 'Vendredi saint' };
  if (off === -3) return { kind: 'temps', sub: 'Jeudi saint' };
  if (off === -1) return { kind: 'temps', sub: 'Samedi de la Joie' };
  if (off > -7 && off < 0) return { kind: 'temps', sub: 'Semaine sainte' };

  // Noël (7 janvier) et fêtes fixes : elles passent avant les temps de jeûne
  if (md === 107) return { kind: 'fete', phrase: 'Joyeux Noël, {n}', sub: 'Le Christ est né' };
  for (var i = 0; i < FEASTS.length; i++) {
    if (FEASTS[i][0] === c.day && FEASTS[i][1] === cm) return { kind: 'fete', phrase: FEASTS[i][2], sub: FEASTS[i][3] };
  }

  // Temps du cycle de Pâques
  if (off > 0 && off < 49) return { kind: 'temps', phrase: 'Christ est ressuscité, {n}', sub: 'Temps pascal', often: true };
  if (off === -8) return { kind: 'temps', sub: 'Samedi de Lazare' };
  if (off >= -55 && off < -8) return { kind: 'temps', phrase: 'Bon carême, {n}', sub: 'Grand Carême' };
  if (off >= -69 && off <= -67) return { kind: 'temps', sub: 'Jeûne de Ninive' };
  if (off === -66) return { kind: 'temps', sub: 'Pâque de Jonas' };
  if (off > 49 && md < 712) return { kind: 'temps', sub: 'Jeûne des Apôtres' };

  // Périodes
  if (cm === 4) return { kind: 'temps', phrase: 'Bon Kiahk, {n}', sub: 'Mois de Kiahk', kiahk: true };
  if (md >= 1125 || md < 107) return { kind: 'temps', sub: 'Jeûne de la Nativité' };
  if (cm === 12 && c.day < 16) return { kind: 'temps', sub: 'Jeûne de la Vierge' };
  return null;
}

function fold(s) { return String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase(); }

function patronOf(date, firstName) {
  var key = fold(firstName);
  if (!key) return null;
  var c = copticDate(date), cm = COPTIC_INDEX[c.month];
  for (var i = 0; i < PATRONS.length; i++) {
    var p = PATRONS[i];
    if (p[0] === c.day && p[1] === cm && p[2].indexOf(key) !== -1) return { kind: 'patron', phrase: 'Bonne fête, {n}', sub: p[3] };
  }
  return null;
}

function slotOf(h) {
  if (h < 5) return 'nuit';
  if (h < 12) return 'matin';
  if (h < 14) return 'midi';
  if (h < 18) return 'aprem';
  if (h < 22) return 'soir';
  return 'nuit';
}

// Petit hasard stable : la même salutation pendant toute une visite, une autre à la prochaine.
function pick(list, seed) {
  var h = 2166136261;
  for (var i = 0; i < seed.length; i++) { h ^= seed.charCodeAt(i); h = Math.imul(h, 16777619); }
  return list[(h >>> 0) % list.length];
}

function sessionSeed() {
  try {
    var s = sessionStorage.getItem('greet-seed');
    if (!s) { s = String(Math.random()).slice(2, 8); sessionStorage.setItem('greet-seed', s); }
    return s;
  } catch (e) { return '1'; }
}

function shape(phrase, name, sub, kind) {
  var text = name ? phrase.replace('{n}', name) : phrase.replace(/,? ?\{n\}/, '').replace(/\s+\?$/, ' ?');
  var at = name ? phrase.indexOf('{n}') : -1;
  return {
    text: text,
    before: at === -1 ? text : phrase.slice(0, at),
    name: at === -1 ? '' : name,
    after: at === -1 ? '' : phrase.slice(at + 3),
    sub: sub || '',
    kind: kind
  };
}

/*
 * options.church : true (défaut) = salutations de Claude + calendrier copte ; false = Claude seulement.
 * options.seed   : pour forcer une variante (page de présentation).
 */
function greet(date, name, options) {
  options = options || {};
  var church = options.church !== false;
  var seed = (options.seed != null ? String(options.seed) : sessionSeed()) + ':' + ymd(date);
  var h = date.getHours(), dow = date.getDay(), slot = slotOf(h);

  var lit = church ? liturgicalDay(date) : null;
  var patron = church ? patronOf(date, name) : null;

  if (lit && lit.kind === 'fete') return shape(lit.phrase, name, lit.sub, 'fete');
  if (patron) return shape(patron.phrase, name, patron.sub + (lit && lit.sub ? ' · ' + lit.sub : ''), 'patron');

  var sub = lit ? lit.sub : '';
  // Temps pascal : « Christ est ressuscité » la plupart du temps, comme on se salue à l'église.
  if (lit && lit.phrase && lit.often && pick([1, 1, 0], seed + 'p')) return shape(lit.phrase, name, sub, 'temps');
  // Samedi soir de Kiahk : la Tasbeha de Kiahk, la plus belle de l'année.
  if (lit && lit.kiahk && dow === 6 && h >= 18) return shape('Bonne Tasbeha de Kiahk, {n}', name, 'Mois de Kiahk', 'temps');

  var day = BY_DAY.filter(function (d) { return d[0] === dow && h >= d[1] && h < d[2] && (church || !d[5]); });
  var pool = BY_HOUR[slot].map(function (p) { return { p: p, k: 'heure' }; })
    .concat(BY_HOUR.toujours.map(function (p) { return { p: p, k: 'heure' }; }))
    .concat(day.map(function (d) { return { p: d[3], k: 'jour', s: d[4] }; }));
  // Une salutation de saison de temps en temps (Bon carême, Bon Kiahk).
  if (lit && lit.phrase && !lit.often) pool.push({ p: lit.phrase, k: 'temps' }, { p: lit.phrase, k: 'temps' });
  // Le jour (dimanche, samedi soir) a plus de chances de sortir que les autres.
  day.forEach(function (d) { pool.push({ p: d[3], k: 'jour', s: d[4] }); });

  var g = pick(pool, seed + slot);
  return shape(g.p, name, sub || g.s || '', g.k);
}

// Toutes les salutations possibles à un instant donné (page de présentation).
function candidates(date, name, options) {
  var seen = {}, out = [];
  for (var i = 0; i < 60; i++) {
    var g = greet(date, name, { church: options && options.church, seed: 's' + i });
    if (!seen[g.text]) { seen[g.text] = 1; out.push(g); }
  }
  return out;
}

// Heure courante ; ?maintenant=2027-05-02T09:30 simule une autre date (démo).
function now() {
  try {
    var q = new URLSearchParams(location.search).get('maintenant');
    if (q && !isNaN(new Date(q))) { var s = window.__fakeStart || (window.__fakeStart = Date.now()); return new Date(new Date(q).getTime() + (Date.now() - s)); }
  } catch (e) {}
  return new Date();
}
window.Salutation = { greet: greet, copticDate: copticDate, liturgicalDay: liturgicalDay, now: now, COPTIC_MONTHS: COPTIC_MONTHS };
})();
