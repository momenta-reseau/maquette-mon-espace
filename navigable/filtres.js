// Barre des sous-catégories : la pastille choisie est visible à l'arrivée,
// et le fondu n'apparaît que du côté où il reste quelque chose à voir.
(function () {
  document.querySelectorAll('.preciser.defilant .grille-besoins').forEach(function (rang) {
    var choisi = rang.querySelector('.besoin.choisi');
    if (choisi) rang.scrollLeft = choisi.parentElement.offsetLeft - (rang.clientWidth - choisi.offsetWidth) / 2;
    function maj() {
      var bout = rang.scrollWidth - rang.clientWidth;
      rang.classList.toggle('suite-droite', bout > 2 && rang.scrollLeft < bout - 2);
      rang.classList.toggle('suite-gauche', rang.scrollLeft > 2);
    }
    rang.addEventListener('scroll', maj, { passive: true });
    window.addEventListener('resize', maj);
    maj();
  });
})();
