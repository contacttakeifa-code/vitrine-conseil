/* Mesure d'audience Microsoft Clarity : rien n'est chargé avant « Accepter ». */
(function () {
  "use strict";
  var CLE = "mesure-audience", ID = "zw5n5t9xkz", bandeau = null, charge = false, decales = [];
  function lire() { try { return localStorage.getItem(CLE); } catch (e) { return null; } }
  function noter(v) { try { localStorage.setItem(CLE, v); } catch (e) {} }

  function charger() {
    if (charge) return;
    charge = true;
    window.clarity = window.clarity || function () { (window.clarity.q = window.clarity.q || []).push(arguments); };
    window.clarity("consentv2", { ad_Storage: "denied", analytics_Storage: "granted" });
    var s = document.createElement("script");
    s.async = true;
    s.src = "https://www.clarity.ms/tag/" + ID;
    document.head.appendChild(s);
  }

  function retirer() {
    if (window.clarity) window.clarity("consent", false);
    ["_clck", "_clsk"].forEach(function (n) {
      var h = location.hostname.split(".");
      var fin = n + "=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/";
      document.cookie = fin;
      while (h.length > 1) { document.cookie = fin + "; domain=." + h.join("."); h.shift(); }
    });
    try { sessionStorage.removeItem("_cltk"); } catch (e) {}
  }

  function fermer() {
    decales.forEach(function (d) { d[0].style.bottom = d[1]; });
    decales = [];
    document.body.style.paddingBottom = "";
    if (bandeau) { bandeau.remove(); bandeau = null; }
  }

  /* les éléments fixes du bas (bouton de contact) et le pied de page restent au-dessus du bandeau */
  function placer() {
    decales.forEach(function (d) { d[0].style.bottom = d[1]; });
    decales = [];
    var h = bandeau.offsetHeight;
    [].forEach.call(document.body.querySelectorAll("*"), function (el) {
      if (el === bandeau || bandeau.contains(el)) return;
      var c = getComputedStyle(el);
      if (c.position !== "fixed" || c.bottom === "auto" || el.getBoundingClientRect().top < innerHeight / 2 && el.offsetHeight) return;
      decales.push([el, el.style.bottom]);
      el.style.bottom = (parseFloat(c.bottom) + h) + "px";
    });
    document.body.style.paddingBottom = "";
    document.body.style.paddingBottom = (parseFloat(getComputedStyle(document.body).paddingBottom) + h) + "px";
  }

  function choisir(v) {
    var avant = lire();
    noter(v);
    fermer();
    if (v === "oui") charger();
    else if (avant === "oui" || charge) { retirer(); location.reload(); }
  }

  function bouton(texte, v) {
    var b = document.createElement("button");
    b.type = "button";
    b.textContent = texte;
    b.addEventListener("click", function () { choisir(v); });
    return b;
  }

  function ouvrir() {
    if (bandeau) return;
    bandeau = document.createElement("div");
    bandeau.className = "bandeau-mesure";
    bandeau.setAttribute("role", "region");
    bandeau.setAttribute("aria-label", "Mesure d'audience");
    var p = document.createElement("p");
    p.textContent = "Ce site mesure son audience avec Microsoft Clarity, qui dépose des cookies. Vous pouvez accepter ou refuser.";
    var zone = document.createElement("div");
    zone.appendChild(bouton("Accepter", "oui"));
    zone.appendChild(bouton("Refuser", "non"));
    bandeau.appendChild(p);
    bandeau.appendChild(zone);
    document.body.appendChild(bandeau);
    placer();
  }

  var style = document.createElement("style");
  style.textContent =
    ".bandeau-mesure{position:fixed;left:0;right:0;bottom:0;z-index:60;box-sizing:border-box;display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:10px 22px;padding:12px 16px;background:var(--papier,#F4F0E6);color:var(--encre,#0F2433);border-top:1.5px solid var(--encre,#0F2433);font-family:var(--texte,sans-serif);font-size:.92rem;line-height:1.45}" +
    ".bandeau-mesure p{margin:0;max-width:40em}" +
    ".bandeau-mesure div{display:grid;grid-template-columns:1fr 1fr;gap:10px;width:min(300px,100%)}" +
    ".bandeau-mesure button{font:600 .95rem var(--texte,sans-serif);padding:10px 8px;cursor:pointer;background:var(--blanc,#FFFDF8);color:var(--encre,#0F2433);border:2px solid var(--encre,#0F2433)}" +
    ".gerer-cookies{font:inherit;color:inherit;background:none;border:0;padding:0;cursor:pointer;text-decoration:underline}" +
    ".gerer-cookies-seul{text-align:center;font-size:.85rem;margin:24px 16px}" +
    "@media print{.bandeau-mesure,.gerer-cookies,.gerer-cookies-seul{display:none}}";

  function demarrer() {
    document.head.appendChild(style);
    var lien = document.createElement("button");
    lien.type = "button";
    lien.className = "gerer-cookies";
    lien.textContent = "Gérer les cookies";
    lien.addEventListener("click", ouvrir);
    var p = document.createElement("p");
    p.appendChild(lien);
    var pied = document.querySelector("footer .bloc") || document.querySelector("footer");
    if (!pied) { p.className = "gerer-cookies-seul"; pied = document.body; }
    pied.appendChild(p);
    var v = lire();
    if (v === "oui") charger();
    else if (v !== "non") ouvrir();
    addEventListener("resize", function () { if (bandeau) placer(); });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", demarrer);
  else demarrer();
})();
