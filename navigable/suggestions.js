// Saisie semi-automatique de la barre de recherche (maquette) :
// tout se passe dans le navigateur, rien n'est envoyé.
(function () {
  var champs = document.querySelectorAll('form.barre-recherche input[name="q"]');
  if (!champs.length) return;
  var mode = document.body.getAttribute('data-mode') || (location.pathname.indexOf('/membre/') >= 0 ? 'membre' : 'public');
  function n(s) { return (s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase(); }
  function e(s) { return String(s || '').replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  var SYN = { nounou: 'gardienne', babysitter: 'gardienne', cpe: 'garderie', souper: 'repas', soupers: 'repas', traiteur: 'repas',
    epuisee: 'stress', burnout: 'stress', lavage: 'lessive', conjoint: 'partage', chum: 'partage', job: 'travail', dodo: 'sommeil' };
  var POPULAIRES = ['b-repas-prepares.html', 'b-gardienne.html', 'b-partage-des-taches.html', 'b-retour-au-travail.html', 'b-culpabilite.html'];
  var donnees = null, attente = null;
  function charger() {
    if (!attente) attente = fetch('../index-recherche.json').then(function (r) { return r.json(); }).then(function (d) { donnees = d; return d; });
    return attente;
  }
  // le texte tapé en gras, comme dans Google on met en valeur ce qui complète
  function surligner(titre, q) {
    var i = n(titre).indexOf(n(q));
    if (!q || i < 0) return e(titre);
    return e(titre.slice(0, i)) + '<b>' + e(titre.slice(i, i + q.length)) + '</b>' + e(titre.slice(i + q.length));
  }
  function vignette(f) {
    if (f.img) return '<span class="sg-vig"><img src="../carres/' + f.img + '" alt=""></span>';
    if (f.mom) return '<span class="sg-vig sg-m">' + donnees.m + '</span>';
    if (f.ico) return '<span class="sg-vig sg-ico">' + f.ico + '</span>';
    return '<span class="sg-vig sg-ico"></span>';
  }
  var LOUPE = '<svg viewBox="0 0 256 256" fill="currentColor" aria-hidden="true"><path d="M229.66,218.34l-50.07-50.06a88.11,88.11,0,1,0-11.31,11.31l50.06,50.07a8,8,0,0,0,11.32-11.32ZM40,112a72,72,0,1,1,72,72A72.08,72.08,0,0,1,40,112Z"/></svg>';
  function chercher(q) {
    var nq = n(q).trim();
    var mots = nq.split(/[^a-z0-9-]+/).filter(Boolean);
    mots = mots.concat(mots.map(function (m) { return SYN[m]; }).filter(Boolean));
    return donnees.items.map(function (f) {
      var t = n(f.t), x = n(f.x), s = 0;
      if (t.indexOf(nq) === 0) s += 10;
      else if ((' ' + t).indexOf(' ' + nq) >= 0) s += 7;
      else if (t.indexOf(nq) >= 0) s += 4;
      mots.forEach(function (m) {
        if (m.length < 2) return;
        if ((' ' + t).indexOf(' ' + m) >= 0) s += 3; else if (m.length > 2 && x.indexOf(m) >= 0) s += 1;
      });
      return { f: f, s: s };
    }).filter(function (r) { return r.s > 0; }).sort(function (a, b) { return b.s - a.s || a.f.t.length - b.f.t.length; });
  }
  function lien(f) { return f.s === 'outil' ? (mode === 'public' ? f.p : f.u) : f.u; }
  function options(q) {
    var o = [];
    if (!q.trim()) {
      POPULAIRES.forEach(function (u) {
        var f = donnees.items.filter(function (x) { return x.u === u; })[0];
        if (f) o.push({ html: '<span class="sg-vig sg-ico">' + LOUPE + '</span><span class="sg-texte"><span>' + e(f.t) + '</span></span>', href: f.u, groupe: o.length ? null : 'Souvent cherché' });
      });
      return o;
    }
    var r = chercher(q);
    r.filter(function (x) { return x.f.s === 'categorie' || x.f.s === 'besoin'; }).slice(0, 3).forEach(function (x) {
      o.push({ html: '<span class="sg-vig sg-ico">' + LOUPE + '</span><span class="sg-texte"><span>' + surligner(x.f.t, q) + '</span></span><span class="sg-type">' + (x.f.s === 'categorie' ? 'Catégorie' : 'Besoin') + '</span>', href: x.f.u });
    });
    var fiches = r.filter(function (x) { return x.f.s === 'fiche'; }).slice(0, 4);
    var outil = r.filter(function (x) { return x.f.s === 'outil' && x.s >= 3; })[0];   // seulement si le titre correspond
    if (outil && fiches.length >= 1) fiches.splice(1, 0, outil);   // au plus un atelier, jamais en premier
    fiches.forEach(function (x, i) {
      var f = x.f, verrou = f.s === 'outil' && mode === 'public';
      var meta = f.s === 'outil' ? (verrou ? 'Parcours Essentielle' : 'Dans ton parcours') + ' · ' + f.meta : f.meta;
      o.push({ html: vignette(f) + '<span class="sg-texte"><span>' + surligner(f.t, q) + '</span><span class="sg-meta">' + (verrou ? donnees.cadenas : '') + e(meta) + '</span></span>',
        href: lien(f), groupe: i === 0 ? 'Ressources' : null });
    });
    o.push({ html: '<span class="sg-vig sg-ico">' + LOUPE + '</span><span class="sg-texte"><span>Chercher « ' + e(q.trim()) + ' »</span></span>', href: 'recherche.html?q=' + encodeURIComponent(q.trim()), fin: true });
    return o;
  }
  Array.prototype.forEach.call(champs, function (champ, k) {
    var form = champ.form, boite = form || champ.parentElement;   // la liste prend toute la largeur du formulaire
    boite.classList.add('sg-boite');
    var liste = document.createElement('ul');
    liste.className = 'suggestions'; liste.id = 'suggestions-' + k; liste.setAttribute('role', 'listbox'); liste.hidden = true;
    liste.setAttribute('aria-label', 'Suggestions');
    boite.appendChild(liste);
    champ.setAttribute('role', 'combobox'); champ.setAttribute('aria-autocomplete', 'list');
    champ.setAttribute('aria-expanded', 'false'); champ.setAttribute('aria-controls', liste.id);
    var actif = -1, courantes = [];
    function fermer() { liste.hidden = true; champ.setAttribute('aria-expanded', 'false'); champ.removeAttribute('aria-activedescendant'); actif = -1; }
    function marquer(i) {
      var items = liste.querySelectorAll('[role=option]');
      Array.prototype.forEach.call(items, function (li, j) { li.setAttribute('aria-selected', j === i ? 'true' : 'false'); });
      actif = i;
      if (i >= 0) { champ.setAttribute('aria-activedescendant', items[i].id); items[i].scrollIntoView({ block: 'nearest' }); }
      else champ.removeAttribute('aria-activedescendant');
    }
    function ouvrir() {
      charger().then(function () {
        courantes = options(champ.value);
        if (!courantes.length || document.activeElement !== champ) return fermer();
        liste.innerHTML = courantes.map(function (o, i) {
          return (o.groupe ? '<li class="sg-groupe" role="presentation">' + o.groupe + '</li>' : '')
            + '<li role="option" id="' + liste.id + '-' + i + '" aria-selected="false" class="sg-option' + (o.fin ? ' sg-fin' : '') + '" data-i="' + i + '">' + o.html + '</li>';
        }).join('');
        liste.hidden = false; champ.setAttribute('aria-expanded', 'true'); actif = -1;
      });
    }
    function aller(i) { location.href = courantes[i].href; }
    champ.addEventListener('input', ouvrir);
    champ.addEventListener('focus', ouvrir);
    champ.addEventListener('blur', function () { setTimeout(fermer, 120); });
    champ.addEventListener('keydown', function (ev) {
      var nb = liste.querySelectorAll('[role=option]').length;
      if (ev.key === 'ArrowDown') { ev.preventDefault(); if (liste.hidden) ouvrir(); else marquer((actif + 1) % nb); }
      else if (ev.key === 'ArrowUp') { ev.preventDefault(); if (!liste.hidden) marquer(actif <= 0 ? nb - 1 : actif - 1); }
      else if (ev.key === 'Escape') { if (!liste.hidden) { ev.preventDefault(); fermer(); } }
      else if (ev.key === 'Enter' && !liste.hidden && actif >= 0) { ev.preventDefault(); aller(actif); }
    });
    liste.addEventListener('mousedown', function (ev) { ev.preventDefault(); });   // garder le focus dans le champ
    liste.addEventListener('click', function (ev) {
      var li = ev.target.closest('[role=option]');
      if (li) aller(+li.getAttribute('data-i'));
    });
    if (form) form.addEventListener('submit', fermer);
  });
})();
