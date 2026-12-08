// Le lecteur Vimeo ne se charge qu'au geste de la visiteuse (règle « zéro tiers ») :
// avant, rien ne part chez Vimeo, pas même son adresse IP.
(function () {
  var boite = document.getElementById('video');
  if (!boite || !boite.dataset.src) return;
  function lancer(ev) {
    if (ev) ev.preventDefault();
    if (boite.querySelector('iframe')) return;
    var f = document.createElement('iframe');
    f.src = boite.dataset.src;
    f.title = boite.dataset.titre || 'Vidéo';
    f.allow = 'autoplay; fullscreen; picture-in-picture';
    f.allowFullscreen = true;
    boite.innerHTML = '';
    boite.appendChild(f);
    boite.classList.add('joue');
    boite.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }
  document.querySelectorAll('[data-lancer]').forEach(function (b) { b.addEventListener('click', lancer); });
  // arrivée depuis une carte « Regarder la vidéo » : ce toucher-là était déjà le geste
  if (location.hash === '#video') lancer();
})();
