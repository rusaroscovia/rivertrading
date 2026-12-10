










(function () {
  'use strict';

  var base = 'images/landing-slides/';
  if (document.currentScript && document.currentScript.src) {
    base = new URL('../images/landing-slides/', document.currentScript.src).href;
  }

  var files = [
    { file: 'WEBPHOTOS-25.jpg', alt: 'Pink River clothes hangers, side view' },
    { file: 'WEBPHOTOS-33.jpg', alt: 'River photoelectric smoke detector' },
    { file: '_WEBPHOTOS-01.jpg', alt: 'River packaged pliers' },
    { file: 'WEBPHOTOS-24.jpg', alt: 'Pink River clothes hangers' },
    { file: 'WEBPHOTOS-32.jpg', alt: 'River tool set in a case' },
    { file: 'WEBPHOTOS-07.jpg', alt: 'River cable wire' },
    { file: 'WEBPHOTOS-04.jpg', alt: 'River smoke detector mounting base' }
  ];

  window.RIVER_PHOTOS = files.map(function (photo) {
    return { src: base + encodeURI(photo.file), alt: photo.alt };
  });
})();
