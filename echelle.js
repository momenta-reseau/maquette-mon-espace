// Ajuste chaque écran d'ordinateur à la largeur de son cadre.
function ajuster(){document.querySelectorAll('.ecran-large').forEach(function(c){var f=c.querySelector('iframe');f.style.transform='scale('+(c.clientWidth/1280)+')';});}
window.addEventListener('resize',ajuster);ajuster();
