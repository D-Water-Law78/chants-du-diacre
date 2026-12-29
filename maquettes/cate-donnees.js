/* Contenu d'exemple du caté : ce qui a été enseigné chaque semaine (rite + chants) et le « Point rite » de chaque chant.
   Rubriques tirées du livre « Service du Diacre » (chap. 1, 3, 7, 10, 11, 23), reformulées. Tout se modifie dans l'espace serviteur.
   s = semaines avant le dernier samedi (-1 = le samedi à venir, en brouillon). Une diapo : { t: titre, p: [lignes], ar: arabe }. */
window.CATE_DEMO = {
  cours: [
    { s: -1, pub: false, rite: { t: 'La fête de l’Épiphanie', r: 'Préparer la fête : le baptême du Seigneur dans le Jourdain, le 11 Touba.', d: [
      { t: 'La fête de l’Épiphanie', p: ['Le baptême du Seigneur dans le Jourdain', '11 Touba'], ar: 'عيد الغطاس المجيد' },
      { t: 'L’air des prières', p: ['Du 7 au 10 Touba : air annuel', 'Du 11 au 13 Touba : air joyeux, de l’Épiphanie jusqu’à Cana'] }] }, chants: [] },
    { s: 0, pub: true, rite: { t: 'La nuit de la Nativité', r: 'L’ordre des chants de la liturgie de la fête, et pourquoi on chante sur l’air joyeux.', d: [
      { t: 'La nuit de la Nativité', p: ['Ce que le diacre chante, et à quel moment'], ar: 'عيد الميلاد المجيد' },
      { t: 'Après le Synaxaire', p: ['1. Iparthenos', '2. Pijinmisi', '3. Genethlion', '4. Apenchois', '5. Le Trisagion, sur l’air joyeux'] },
      { t: 'Le Trisagion de la fête', p: ['Aux trois couplets, on chante :', '« qui est né de la Vierge »'], ar: 'الذي ولد من العذراء' },
      { t: 'L’air joyeux', p: ['De la Nativité à la Circoncision', 'Puis l’air annuel, du 7 au 10 Touba'] }] }, chants: ['Genethlion', 'Iparthenos / pijinmisi'] },
    { s: 1, pub: true, rite: { t: 'Le Paramoun de la Nativité', r: 'Le jour qui prépare la fête : son jeûne, ses chants, et pourquoi il dure parfois trois jours.', d: [
      { t: 'Le Paramoun', p: ['Le jour de préparation, juste avant la fête'], ar: 'برمون عيد الميلاد' },
      { t: 'Combien de jours ?', p: ['Un jour, le plus souvent', 'Deux jours si la fête tombe un samedi', 'Trois jours si elle tombe un dimanche'] },
      { t: 'Le jeûne', p: ['Pas de poisson ni de fruits de mer', 'Les prières suivent le rite annuel'] }] }, chants: ['Hos de kiahk'] },
    { s: 2, pub: true, rite: { t: 'Kiahk, le mois de Marie', r: 'Un mois pour se préparer à la Nativité, avec ses propres mélodies.', d: [
      { t: 'Le mois de Kiahk', p: ['Le mois de Marie, la Mère de Dieu', 'Un mois de préparation à la Nativité'], ar: 'شهر كيهك' },
      { t: 'En semaine', p: ['Prières de la 3e, 6e et 9e heure', 'On chante Tichori'] },
      { t: 'Samedi et dimanche', p: ['Prières de la 3e et 6e heure', 'On chante Taichori'] },
      { t: 'À la communion', p: ['Les chants prennent la mélodie de Kiahk', 'Tiparthenos se chante en semaine'] }] }, chants: ['Tiparthenos'] },
    { s: 3, pub: true, rite: { t: 'L’encensoir d’or', r: 'Ce que représentent l’encensoir, la braise et l’encens.', d: [
      { t: 'L’encensoir d’or', p: ['Une image de la Vierge Marie'], ar: 'المجمرة الذهب' },
      { t: 'Que veut dire chaque chose ?', p: ['L’encensoir : le sein de la Vierge', 'La braise : la divinité', 'Le parfum : notre Sauveur'] },
      { t: 'Pendant la liturgie', p: ['À « Il s’est incarné et s’est fait homme »,', 'le prêtre met une pincée d’encens dans l’encensoir'] }] }, chants: ['Taichori'] },
    { s: 5, pub: true, rite: { t: 'Se tenir à l’église', r: 'Les gestes du diacre, de son arrivée jusqu’à la fin de la liturgie.', d: [
      { t: 'Se tenir à l’église', p: ['Le diacre entre à l’église comme on entre au ciel'], ar: 'تعليمات للشمامسة' },
      { t: 'En arrivant', p: ['Signe de croix en entrant', 'Marcher lentement', 'Trois prosternations devant l’autel', 'Demander la bénédiction du prêtre'] },
      { t: 'Pendant la prière', p: ['Ne parler à personne', 'Ne pas sortir avant la fin', 'Pour saluer : la main sur la poitrine, en inclinant la tête'] }] }, chants: ['Agios'] },
    { s: 7, pub: true, rite: { t: 'Le Trisagion', r: 'Trois couplets, trois moments du salut : né, crucifié, ressuscité.', d: [
      { t: 'Le Trisagion', p: ['Saint Dieu, Saint Fort, Saint Immortel'], ar: 'قدوس الله، قدوس القوي' },
      { t: 'Les trois couplets', p: ['1. Qui est né de la Vierge', '2. Qui a été crucifié pour nous', '3. Qui est ressuscité et monté au ciel'] },
      { t: 'Sa place', p: ['Après le Synaxaire', 'Avant l’oraison de l’Évangile'] }] }, chants: [] },
    { s: 10, pub: true, rite: null, chants: ['Fai etafenf'] },
    { s: 14, pub: true, rite: { t: 'Le Nayrouz', r: 'Le nouvel an copte, le 1er Tout : la fête des martyrs.', d: [
      { t: 'Le Nayrouz', p: ['Nouvel an copte et fête des martyrs', '1er Tout'], ar: 'عيد النيروز' },
      { t: 'Une année nouvelle', p: ['« Bénis la couronne de cette année par tes bienfaits »', 'Le rite de la fête dure jusqu’au 16 Tout'] }] }, chants: ['Doxologie', 'Quatrain'] }
  ],
  // r = petites infos (Point rite), s = signification, q = quand le chanter
  infos: {
    'Genethlion': {
      r: 'Hymne propre à la fête de la Nativité, écrite en grec.\nElle a été retrouvée par le Comité du Renouveau des églises dans un manuscrit de l’an 1519 des Martyrs (1803).\nTrès peu de mots, de très longues vocalises : on prend le temps de contempler.',
      s: '« Genethlion » veut dire « naissance ». Le chant s’émerveille devant l’enfant de la crèche.\nLe « chef charpentier », c’est saint Joseph : il voit de ses yeux le Seigneur devenu homme.',
      q: 'Dans la nuit de la Nativité, à la liturgie.\nAprès le Synaxaire : Iparthenos, Pijinmisi, puis Genethlion. Ensuite viennent Apenchois et le Trisagion.' },
    'Pijinmisi': {
      r: 'Hymne de la Nativité, chantée juste après Iparthenos et juste avant Genethlion.',
      s: '« Pijinmisi » veut dire « la naissance ». Le Christ naît de la Vierge, comme les prophètes l’avaient annoncé : une naissance surprenante et glorieuse.',
      q: 'Dans la nuit de la Nativité, à la liturgie, après le Synaxaire et Iparthenos.' },
    'Apenchois': {
      r: 'Il suit Genethlion à la Nativité. Le même début, « Notre Seigneur Jésus-Christ », se retrouve à d’autres périodes de l’année.',
      s: 'Notre Seigneur Jésus-Christ, né de la Vierge à Bethléem de Judée, selon les prophéties. Les anges chantent avec nous.',
      q: 'Dans la nuit de la Nativité : après Genethlion, juste avant le Trisagion.' },
    'Agios': {
      r: 'C’est le Trisagion, « trois fois saint », chanté en grec.\nIl a trois couplets : né de la Vierge, crucifié pour nous, ressuscité et monté au ciel. À certaines fêtes, un seul des trois est répété.',
      s: 'On proclame que celui qui est né, qui a été crucifié et qui est ressuscité est vraiment Dieu : saint, fort et immortel. Puis on lui demande : « aie pitié de nous ».',
      q: 'À chaque liturgie, après le Synaxaire et avant l’Évangile.\nLa version apprise ici est celle de la Semaine sainte : « qui as été crucifié pour nous ».' },
    'Taichori': {
      r: 'Il parle de l’encensoir d’or pur, dans les mains du prêtre Aaron.\nEn semaine, pendant les jeûnes, on chante Tichori à la place (sauf au Carême et au jeûne de Ninive).',
      s: 'L’encensoir est une image de la Vierge Marie, et son parfum est notre Sauveur.',
      q: 'Les dimanches de l’année et les jours de fête, avant l’épître de saint Paul.\nLe Vendredi saint, on le chante sur l’air triste.' },
    'Fai etafenf': {
      r: 'Le Vendredi saint, il suit Taichori et précède « Tenouosht ».',
      s: 'Voici celui qui s’est offert lui-même en sacrifice sur la croix, pour notre salut.',
      q: 'Le Vendredi saint, à la 6e heure, devant l’icône de la crucifixion.' },
    'Tiparthenos': {
      r: '« Tiparthenos » veut dire « la Vierge ». Il se chante sur la mélodie de Kiahk.',
      s: 'Le mois de Kiahk est le mois de Marie : on se prépare avec elle à la naissance du Christ.',
      q: 'Pendant le mois de Kiahk, à la communion, du lundi au samedi.' }
  },
  alias: { 'Iparthenos / pijinmisi': 'Pijinmisi', 'A Penchois': 'Apenchois' }
};
