/**
 * Infographies embarquées — bouton « Plein écran » par clic.
 * Injecte un lien (⤢ Plein écran, target=_blank) en haut à droite de chaque
 * bloc .infog-frame / .oppy-embed / .info-card .embed contenant une iframe,
 * pointant vers le fichier source de l'infographie ouvert en pleine page.
 */
(function () {
  'use strict';

  function init() {
    var boxes = document.querySelectorAll('.infog-frame, .oppy-embed, .info-card .embed');
    for (var i = 0; i < boxes.length; i++) {
      var box = boxes[i];
      var f = box.querySelector('iframe[src]');
      if (!f || box.querySelector('.infog-fullscreen-btn')) continue;
      var a = document.createElement('a');
      a.className = 'infog-fullscreen-btn';
      a.href = f.getAttribute('src');
      a.target = '_blank';
      a.rel = 'noopener';
      a.title = 'Ouvrir l’infographie en pleine page';
      a.setAttribute('aria-label', 'Ouvrir l’infographie en pleine page');
      a.innerHTML = '&#x26A2; Plein écran';
      box.appendChild(a);
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
