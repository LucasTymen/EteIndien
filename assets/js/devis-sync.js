/* Charge le modèle partagé et injecte la barre transversale "avis chiffré"
   (liens vers toutes les infographies avec les paramètres courants en query string). */
(function () {
  var s = document.createElement('script');
  s.src = 'assets/js/devis.js';
  s.onload = function () { if (window.Devis) window.Devis.injectKit(); };
  document.head.appendChild(s);
})();
