/* Menu tiroir mobile et bouton fixe du bas. */
(function () {
  "use strict";
  var ouvrir = document.getElementById("menu-ouvrir"), tiroir = document.getElementById("tiroir");
  if (ouvrir && tiroir) {
    ouvrir.addEventListener("click", function () { tiroir.showModal(); ouvrir.setAttribute("aria-expanded", "true"); });
    tiroir.addEventListener("close", function () { ouvrir.setAttribute("aria-expanded", "false"); });
    /* croix, lien choisi ou toucher hors du panneau (le fond = la boite dialog elle-meme) */
    tiroir.addEventListener("click", function (e) { if (e.target === tiroir || e.target.closest("a,.tiroir-fermer")) tiroir.close(); });
  }
  var premier = document.querySelector("header .bouton, main .bouton");
  if (premier && "IntersectionObserver" in window) {
    new IntersectionObserver(function (v) {
      document.body.classList.toggle("barre-vue", !v[0].isIntersecting && v[0].boundingClientRect.top < 0);
    }).observe(premier);
  } else document.body.classList.add("barre-vue");
})();
