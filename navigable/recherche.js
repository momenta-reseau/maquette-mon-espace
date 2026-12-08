// Recherche de la maquette : approximative, dans le navigateur, sans envoi.
// Les résultats sont des fiches de pro, comme dans les catégories.
(function () {
  var mode = document.body.getAttribute('data-mode') || 'public';
  var q = new URLSearchParams(location.search).get('q') || '';
  var sortie = document.getElementById('resultats-recherche');
  var titre = document.getElementById('titre-recherche');
  var champ = document.getElementById('q');
  if (champ) champ.value = q;
  function n(s) { return (s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase(); }
  function e(s) { return String(s || '').replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  var SYN = { nounou: 'gardienne', 'baby-sitter': 'gardienne', babysitter: 'gardienne', cpe: 'garderie', souper: 'repas', soupers: 'repas', traiteur: 'repas',
    epuisee: 'stress', burnout: 'stress', lavage: 'lessive', conjoint: 'partage', chum: 'partage', job: 'travail', dodo: 'sommeil' };
  var mots = n(q).split(/[^a-z0-9-]+/).filter(function (m) { return m.length > 2; });
  mots = mots.concat(mots.map(function (m) { return SYN[m]; }).filter(Boolean));
  titre.textContent = q ? 'Ta recherche : ' + q : 'Ta recherche';
  fetch('../index-recherche.json').then(function (r) { return r.json(); }).then(function (d) {
    function vignette(f, verrou, ouvert) {
      var dedans = f.img ? '<img src="../carres/' + f.img + '" alt="" loading="lazy">'
        : f.mom ? '<span class="vig-m">' + d.m + '</span>' : '<span class="vig-icone">' + (f.ico || '') + '</span>';
      var cls = 'vig' + (f.photo || verrou || ouvert ? ' vig-photo' : '') + (f.mom || verrou || ouvert ? ' vig-momenta' : '') + (f.img || f.mom ? '' : ' vig-truc');
      var badge = verrou ? d.m : ouvert ? d.ouvert : f.mom ? d.m : '';   // le cadenas reste sur le bouton, pas sur la photo
      return '<span class="' + cls + '">' + dedans + (badge ? '<span class="vig-badge">' + badge + '</span>' : '') + '</span>';
    }
    function carte(f) {
      if (f.s === 'outil') {
        var pub = mode === 'public';
        return '<article class="carte carte-fiche carte-pro ' + (pub ? 'carte-cohorte' : 'carte-membre carte-momenta') + '">'
          + '<div class="pro-tete">' + vignette(f, pub, !pub) + '<div><h3>' + e(f.t) + '</h3><p class="pro-meta">' + e(f.meta) + '</p></div></div>'
          + '<div class="pro-pourquoi"><span class="pro-label">' + (pub ? 'Parcours Essentielle' : 'Dans ton parcours') + '</span><p>' + e(f.q) + '</p></div>'
          + '<div class="gestes-carte"><a class="action-cohorte" href="' + (pub ? f.p : f.u) + '">' + (pub ? d.cadenas + 'Aller plus loin' : d.ouvert + 'Ouvrir mon cahier') + '</a></div></article>';
      }
      return '<article class="carte carte-fiche carte-pro' + (f.mom ? ' carte-momenta' : '') + '">'
        + '<div class="pro-tete">' + vignette(f) + '<div><h3><a href="' + f.u + '">' + e(f.t) + '</a></h3><p class="pro-meta">' + e(f.meta) + '</p></div></div>'
        + '<div class="pro-pourquoi"><span class="pro-label">' + e(f.label) + '</span><p>' + e(f.pq) + '</p></div>'
        + '<div class="gestes-carte"><a class="action-carte" href="' + f.u + '">Voir la fiche</a></div></article>';
    }
    var trouves = d.items.map(function (f) {
      var t = n(f.t), x = n(f.x), score = 0;
      mots.forEach(function (m) { if (t.indexOf(m) >= 0) score += 3; else if (x.indexOf(m) >= 0) score += 1; });
      return { f: f, score: score };
    }).filter(function (r) { return r.score > 0; }).sort(function (a, b) { return b.score - a.score; });
    var besoins = trouves.filter(function (r) { return r.f.s === 'besoin' || r.f.s === 'categorie'; }).slice(0, 4);
    var fiches = trouves.filter(function (r) { return r.f.s === 'fiche' || r.f.s === 'outil'; }).slice(0, 12);
    // au plus un cahier de la cohorte, jamais en premier
    var outil = fiches.filter(function (r) { return r.f.s === 'outil'; })[0];
    fiches = fiches.filter(function (r) { return r.f.s !== 'outil'; });
    if (outil && fiches.length >= 2) fiches.splice(2, 0, outil);
    var html = '';
    if (besoins.length) html += '<section class="preciser"><h2 class="titre-section">Tu cherches peut-être</h2><ul class="grille-besoins">'
      + besoins.map(function (r) { return '<li><a class="besoin" href="' + r.f.u + '">' + e(r.f.t) + '</a></li>'; }).join('') + '</ul></section>';
    if (fiches.length) html += '<h2 class="titre-section">' + fiches.length + ' ressource' + (fiches.length > 1 ? 's' : '') + '</h2><div class="grille-cartes">'
      + fiches.map(function (r) { return carte(r.f); }).join('') + '</div>';
    sortie.innerHTML = html || '<div class="vide"><p><strong>Rien ici pour l’instant.</strong></p><p>Essaie un autre mot, ou regarde par catégorie depuis l’onglet Ressources.</p></div>';
  });
})();
