/* Démarre le résumé "avis chiffré" dans le livre blanc (conteneur [data-devis-summary]). */
(function () {
  document.addEventListener('DOMContentLoaded', function () {
    if (!window.Devis) return;
    var el = document.querySelector('[data-devis-summary]');
    if (!el) return;
    var h = Devis.load();
    Devis.renderSummary(el, h, Devis.compute(h));
  });
})();
