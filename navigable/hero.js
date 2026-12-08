// Le hero de l'accueil : quand sa recherche sort de l'écran,
// une barre compacte glisse en haut pour garder la recherche à portée.
(function () {
  var form = document.querySelector('.entree.hero form');
  var barre = document.querySelector('.recherche-collee');
  if (!form || !barre || !('IntersectionObserver' in window)) return;
  function montrer(oui) {
    barre.classList.toggle('visible', oui);
    if (oui) { barre.removeAttribute('inert'); barre.setAttribute('aria-hidden', 'false'); }
    else {
      if (barre.contains(document.activeElement)) return;   // ne pas l'enlever sous les doigts
      barre.setAttribute('inert', ''); barre.setAttribute('aria-hidden', 'true');
    }
  }
  new IntersectionObserver(function (e) {
    montrer(!e[0].isIntersecting && e[0].boundingClientRect.top < 0);
  }).observe(form);
})();
