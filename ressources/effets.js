/* Apparition douce au défilement. Usage : <script src="effets.js" defer data-cibles=".section, .image"></script> */
(function () {
  "use strict";
  var cibles = document.currentScript.dataset.cibles;
  if (!cibles || !window.IntersectionObserver || !window.matchMedia || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  /* rien ne bouge dans ce qui est déjà à l'écran : le haut de page s'affiche sans attendre */
  var bas = window.innerHeight * 0.92;
  var blocs = Array.prototype.filter.call(document.querySelectorAll(cibles), function (b) { return b.getBoundingClientRect().top > bas; });
  /* un bloc qui en contient d'autres laisse apparaître ceux-ci, jamais les deux à la fois */
  blocs = blocs.filter(function (b) { return !blocs.some(function (x) { return x !== b && b.contains(x); }); });
  var vue = new IntersectionObserver(function (entrees) {
    entrees.forEach(function (e) {
      if (!e.isIntersecting && e.boundingClientRect.top > 0) return;
      vue.unobserve(e.target); e.target.classList.add("fx-vu");
      /* une fois posé, le bloc retrouve ses styles d'origine */
      setTimeout(function () { e.target.classList.remove("fx", "fx-vu"); e.target.style.removeProperty("--fx-d"); }, 1100);
    });
  }, { rootMargin: "0px 0px -8% 0px" });
  blocs.forEach(function (b) {
    var rang = Array.prototype.filter.call(b.parentNode.children, function (x) { return blocs.indexOf(x) >= 0; }).indexOf(b);
    b.style.setProperty("--fx-d", Math.min(rang, 3) * 0.08 + "s"); b.classList.add("fx"); vue.observe(b);
  });
})();
