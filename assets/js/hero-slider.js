/**
 * Hero « slider parallax » — adapté du CodePen Skoulix/pen/BRJRPd
 * (« Flickity - Hero Slider with Parallax Background Images ») :
 * carrousel Flickity en fond de .hero-band, avec effet parallaxe sur les
 * images de fond via l'événement « scroll » de Flickity (backgroundPosition).
 * Images : visuels des programmes du site officiel
 * https://www.ete-indien-editions.fr/#nos_programmes (liens <img> de la page).
 * Utilisé UNIQUEMENT pour la section hero (.hero-band).
 * Respecte prefers-reduced-motion (pas d'autoplay ni de parallaxe).
 */
(function () {
  'use strict';

  var UPLOADS = 'https://www.ete-indien-editions.fr/wp-content/uploads/';
  var SLIDES = [
    { src: UPLOADS + 'Anne-Marie.jpg', label: 'Anne-Marie' },
    { src: UPLOADS + 'Flamant-Rose.jpg', label: 'Flamant rose' },
    { src: UPLOADS + 'Flash-Mobilite.jpg', label: 'Flash mobilité' },
    { src: UPLOADS + 'Ma-Nouvelle-Vie-a-Taux-Plein.jpg', label: 'Ma nouvelle vie à taux plein' },
    { src: UPLOADS + 'Haltere-Fourchette.jpg', label: 'Haltère et fourchette' },
    { src: UPLOADS + 'Salut-Les-Copains.jpg', label: 'Salut les copains' },
    { src: UPLOADS + 'Mon-Olympe.jpg', label: 'Mon Olympe' },
    { src: UPLOADS + 'Mon-Couple-sur-son-31.jpg', label: 'Mon couple sur son 31' },
    { src: UPLOADS + 'Des-Marcheurs-en-Bonne-Compagnie.jpg', label: 'Des marcheurs en bonne compagnie' },
    { src: UPLOADS + 'Ma-demarche-sante.jpg', label: 'Ma démarche santé' },
    { src: UPLOADS + 'Pleine-Conscience.jpg', label: 'Mon voyage intérieur' },
    { src: UPLOADS + 'Memhop.jpg', label: 'Mem\'hop' },
    { src: UPLOADS + 'Mon-ecormarche.jpg', label: 'Mon écomarche' },
    { src: UPLOADS + 'programType-mvem.png', label: 'Ma Vie en Mouvement' },
    { src: UPLOADS + 'Fais-Bouger-Ton-Quartier.jpg', label: 'Fais bouger ton quartier' },
    { src: UPLOADS + 'Corps-Coeur.jpg', label: 'Corps & Coeur' },
    { src: UPLOADS + 'programType-sj.png', label: 'Seconde Jeunesse' }
  ];

  function init() {
    var container = document.querySelector('.hero-band .hero-slider');
    if (!container || typeof Flickity === 'undefined') return;
    var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    SLIDES.forEach(function (slide) {
      var cell = document.createElement('div');
      cell.className = 'hero-slide';
      cell.style.backgroundImage = 'url("' + slide.src + '")';
      cell.setAttribute('role', 'img');
      cell.setAttribute('aria-label', slide.label);
      container.appendChild(cell);
    });

    var flkty = new Flickity(container, {
      cellAlign: 'left',
      contain: true,
      wrapAround: true,
      autoPlay: reduced ? false : 5000,
      pauseAutoPlayOnHover: true,
      pageDots: false,
      prevNextButtons: false,
      draggable: !reduced
    });

    if (!reduced) {
      // Parallaxe façon pen BRJRPd : décale le background de chaque slide selon le scroll Flickity
      flkty.on('scroll', function (progress) {
        var slides = container.querySelectorAll('.hero-slide');
        for (var i = 0; i < slides.length; i++) {
          slides[i].style.backgroundPosition = '50% ' + (50 - progress * 10).toFixed(2) + '%';
        }
      });
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
