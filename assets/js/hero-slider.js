/**
 * Hero « carrousel » — adapté du CodePen Skoulix/pen/BRJRPd
 * (« Flickity - Hero Slider with Parallax Background Images ») :
 * carrousel Flickity en fond de .hero-band, fondu + zoom lent (Ken Burns)
 * sur la slide active (CSS), dégradé orange animé et couche scanlines.
 * Images : visuels des programmes du site officiel
 * https://www.ete-indien-editions.fr/#nos_programmes (liens <img> de la page).
 * Logo (prif.fr) révélé en « couleurs vives » par un spot de 5 cm (Ø 189 px)
 * qui suit la souris via un masque radial.
 * Utilisé UNIQUEMENT pour la section hero (.hero-band), sur les 6 pages.
 * Respecte prefers-reduced-motion (pas d'autoplay, pas d'animations).
 */
(function () {
  'use strict';

  var UPLOADS = 'https://www.ete-indien-editions.fr/wp-content/uploads/';
  var SLIDES = [
    { src: UPLOADS + 'Anne-Marie.jpg', label: 'Anne-Marie' },
    { src: UPLOADS + 'Flamant-Rose.jpg', label: 'Flamant rose' },
    { src: UPLOADS + 'Flash-Mobilite.jpg', label: 'Flash mobilité' },
    { src: UPLOADS + 'Mon-Olympe.jpg', label: 'Mon Olympe' },
    { src: UPLOADS + 'Ma-demarche-sante.jpg', label: 'Ma démarche santé' },
    { src: UPLOADS + 'Fais-Bouger-Ton-Quartier.jpg', label: 'Fais bouger ton quartier' },
    { src: UPLOADS + 'Corps-Coeur.jpg', label: 'Corps & Coeur' },
    { src: UPLOADS + 'programType-sj.png', label: 'Seconde Jeunesse' }
  ];

  function init() {
    var band = document.querySelector('.hero-band');
    var container = band && band.querySelector('.hero-slider');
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

    // Hauteur explicite du slider = hauteur du hero (sinon le hero reste noir :
    // les cellules en height:100% se résolvent à 0 sans hauteur de référence)
    function sizeSlider() {
      var h = band.clientHeight;
      if (!h) return;
      container.style.height = h + 'px';
      var vp = container.querySelector('.flickity-viewport');
      if (vp) vp.style.height = h + 'px';
      var cells = container.querySelectorAll('.hero-slide');
      for (var i = 0; i < cells.length; i++) cells[i].style.height = h + 'px';
    }
    flkty.on('ready', sizeSlider);
    sizeSlider();
    window.addEventListener('resize', function () { flkty.resize(); sizeSlider(); });

    // Spot lumineux de 5 cm (Ø 189 px) suivant la souris sur le logo
    var spot = band.querySelector('.hero-logo-spot');
    if (spot && !reduced) {
      band.addEventListener('mousemove', function (e) {
        var r = spot.getBoundingClientRect();
        spot.style.setProperty('--mx', (e.clientX - r.left) + 'px');
        spot.style.setProperty('--my', (e.clientY - r.top) + 'px');
      }, { passive: true });
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
