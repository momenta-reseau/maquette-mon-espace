// Dans un cadre de présentation (?vers=outil), descendre jusqu'au cahier
// sans faire défiler la page qui contient le cadre.
(function () {
  if (location.search.indexOf('vers=outil') < 0) return;
  var el = document.getElementById('outil');
  if (el) window.scrollTo(0, el.getBoundingClientRect().top + window.scrollY - 16);
})();
