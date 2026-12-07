// Recherche de la maquette : approximative, dans le navigateur, sans envoi.
(function () {
  var mode = document.body.getAttribute('data-mode') || 'public';
  var q = new URLSearchParams(location.search).get('q') || '';
  var sortie = document.getElementById('resultats-recherche');
  var titre = document.getElementById('titre-recherche');
  function n(s) { return (s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase(); }
  var SYN = { nounou: 'gardienne', 'baby-sitter': 'gardienne', babysitter: 'gardienne', cpe: 'garderie', souper: 'repas', soupers: 'repas', traiteur: 'repas',
    epuisee: 'sante mentale', burnout: 'sante mentale', stress: 'stress', lavage: 'lessive', conjoint: 'partage', chum: 'partage', travail: 'travail', job: 'travail' };
  var mots = n(q).split(/[^a-z0-9-]+/).filter(function (m) { return m.length > 2; });
  mots = mots.concat(mots.map(function (m) { return SYN[m]; }).filter(Boolean));
  titre.textContent = q ? 'Ta recherche : ' + q : 'Ta recherche';
  fetch('../index-recherche.json').then(function (r) { return r.json(); }).then(function (idx) {
    var trouves = idx.map(function (e) {
      var t = n(e.t), x = n(e.x), score = 0;
      mots.forEach(function (m) { if (t.indexOf(m) >= 0) score += 3; else if (x.indexOf(m) >= 0) score += 1; });
      return { e: e, score: score };
    }).filter(function (r) { return r.score > 0; }).sort(function (a, b) { return b.score - a.score; });
    function groupe(nom, liste) {
      if (!liste.length) return '';
      return '<section class="res-groupe"><h2>' + nom + '</h2><ul>' + liste.map(function (r) {
        var e = r.e;
        if (e.s === 'outil' && mode === 'public') {
          return '<li><a class="res-verrou" href="' + e.p + '">🔒 ' + e.t + '<small>Outil de la cohorte, verrouillé</small></a></li>';
        }
        return '<li><a href="' + e.u + '">' + e.t + (e.s === 'outil' ? '<small>De ta cohorte</small>' : '') + '</a></li>';
      }).join('') + '</ul></section>';
    }
    var html = groupe('Ce qui te pèse', trouves.filter(function (r) { return r.e.s === 'besoin'; }).slice(0, 4))
      + groupe('Les ressources', trouves.filter(function (r) { return r.e.s !== 'besoin'; }).slice(0, 12));
    sortie.innerHTML = html || '<p>Rien ici pour l’instant. Essaie un autre mot, ou regarde par catégorie.</p>';
  });
})();
