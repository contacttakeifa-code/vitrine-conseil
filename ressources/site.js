/* Vitrine Conseil : menu, choix du métier, grille, formulaires. Envoi par le même service Google qu'avant. */
(function () {
  "use strict";
  var ENVOI = "https://script.google.com/macros/s/AKfycbxPhTgSCdsrndFelXd6KTIf7JS6liiERa3panesydVfHqV0vFfcSP9dN3WZ7Xj1jMUWpg/exec";
  var MAIL = /^[^\s@,;]+@[^\s@,;]+\.[^\s@,;]{2,}$/;
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function compter(n) { if (window.goatcounter && window.goatcounter.count) window.goatcounter.count({ path: n, title: n, event: true }); }
  function envoyer(miel, reponses) {
    return fetch(ENVOI, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify({ type: "question", miel: miel, reponses: reponses }) })
      .then(function (r) { return r.json(); }).then(function (r) { if (!r.ok) throw new Error(); });
  }

  var menu = $("details.menu");
  if (menu) {
    menu.addEventListener("click", function (e) { if (e.target.closest("a")) menu.open = false; });
    document.addEventListener("click", function (e) { if (!menu.contains(e.target)) menu.open = false; });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && menu.open) { menu.open = false; $("summary", menu).focus(); } });
  }

  /* la capture défile dans son cadre : on lui donne la hauteur du cadre */
  function cadres() { $$(".ecran").forEach(function (c) { c.style.setProperty("--h", c.clientHeight + "px"); }); }
  cadres(); window.addEventListener("resize", cadres);

  var choix = $(".choix");
  if (choix) {
    var point = $(".point", choix), cadre = choix.parentNode, lien = $(".ecran", cadre), img = $("img", lien), plaque = $(".plaque", cadre);
    var placer = function (b) { point.style.transform = "translate(" + (b.offsetLeft + 1) + "px," + (b.offsetTop + b.offsetHeight + 11 - choix.clientHeight) + "px)"; };
    var courant = $("[aria-pressed=true]", choix); placer(courant);
    window.addEventListener("resize", function () { placer(courant); });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { placer(courant); });
    choix.addEventListener("click", function (e) {
      var b = e.target.closest("button"); if (!b) return;
      courant.setAttribute("aria-pressed", "false"); b.setAttribute("aria-pressed", "true"); courant = b; placer(b);
      var n = b.dataset.ex, autre = $$(".exemple img").filter(function (i) { return i.src.indexOf("/" + n + ".webp") > 0; })[0];
      img.src = "ressources/images/" + n + ".webp"; if (autre) { img.height = autre.getAttribute("height"); img.alt = autre.alt; }
      lien.href = "demo-" + n + ".html"; lien.setAttribute("aria-label", "Ouvrir le site d'exemple " + b.dataset.t);
      plaque.firstChild.nodeValue = b.dataset.t; $("small", plaque).textContent = b.dataset.s;
    });
  }

  var diag = $("#diagnostic form");
  if (diag) {
    var cases = $$("input", diag), titres = $$(".points h3").map(function (h) { return h.textContent; }), compte = false;
    diag.addEventListener("change", function () {
      var ok = cases.filter(function (c) { return c.checked; }).length, reste = cases.filter(function (c) { return !c.checked; }).slice(0, 3);
      var v = ok < 5 ? ["Commencez par le haut de page", "Tant qu'on n'y lit pas votre métier et votre contact, le reste compte peu."]
        : ok < 8 ? ["La base est là", "Les points non cochés sont vos prochaines corrections. Plusieurs se règlent sans refaire le site."]
        : ok < 10 ? ["Votre site est clair", "Il reste un ou deux détails à reprendre. Vous n'avez sans doute pas besoin d'un nouveau site."]
        : ["Rien à corriger ici", "Refaites le tour dans six mois, surtout pour les dates et les liens."];
      $("#score").textContent = ok + "/10"; $("#verdict").textContent = v[0]; $("#phrase").textContent = v[1];
      $("#priorites").hidden = !reste.length;
      $("#prio-titre").textContent = reste.length > 1 ? "Vos " + reste.length + " priorités" : "Votre priorité";
      var ol = $("#prio-liste"); ol.textContent = "";
      reste.forEach(function (c) { var li = document.createElement("li"), a = document.createElement("a"); a.href = "#point-" + c.value; a.textContent = titres[c.value - 1]; li.appendChild(a); ol.appendChild(li); });
      if (!compte && ok >= 3) { compte = true; compter("grille-commencee"); }
    });
  }

  var q = $("form.question");
  if (q) q.addEventListener("submit", function (e) {
    e.preventDefault();
    var m = q.elements.message, mail = q.elements.email, etat = $(".etat", q), b = $("[type=submit]", q);
    function dire(t) { etat.textContent = t; etat.hidden = false; }
    if (!m.value.trim()) { dire("Écrivez votre question."); return m.focus(); }
    if (!MAIL.test(mail.value.trim())) { dire("Cette adresse e-mail semble incomplète. C'est là que je vous répondrai."); return mail.focus(); }
    b.disabled = true; dire("Envoi en cours…");
    envoyer(q.elements.site_web.value, [["E-mail", mail.value.trim()], ["Question", m.value.trim()]])
      .then(function () { q.reset(); dire("Merci, votre question est partie. Réponse par e-mail sous 48 h."); compter("question-envoi"); })
      .catch(function () { b.disabled = false; dire("Le message n'est pas parti. Réessayez, ou écrivez à contact.takeifa@gmail.com."); });
  });

  var f = $("form.quest");
  if (f) {
    if (/formule=pilote/.test(location.search)) $$("[name=formule]", f).forEach(function (r) { if (r.value === "Une place pilote") r.checked = true; });
    var bloc = $("#bloc-site");
    f.addEventListener("change", function () { var c = $("[name=etat]:checked", f); bloc.hidden = !!c && /pas de site/.test(c.value); });
    f.addEventListener("submit", function (e) {
      e.preventDefault();
      var etat = $("#etat"), b = $("[type=submit]", f), nom = f.elements.nom, mail = f.elements.email;
      function dire(t) { etat.textContent = t; etat.hidden = false; }
      if (!$("[name=metier]:checked", f)) { dire("Choisissez votre métier."); return $("[name=metier]", f).focus(); }
      if (!nom.value.trim()) { dire("Indiquez votre nom, pour que je sache à qui répondre."); return nom.focus(); }
      if (!MAIL.test(mail.value.trim())) { dire("Cette adresse e-mail semble incomplète. Vérifiez-la, c'est là que je vous répondrai."); return mail.focus(); }
      var rep = [["Origine", "Questionnaire du site"]];
      $$("fieldset", f).forEach(function (g) { var v = $$("input:checked", g).map(function (i) { return i.value; }); if (v.length) rep.push([$("legend", g).textContent, v.join(", ")]); });
      [["site", "Site actuel"], ["plus", "Autre chose à savoir"], ["nom", "Prénom et nom"], ["email", "E-mail"]].forEach(function (c) { var x = f.elements[c[0]]; if (x.value.trim() && !(c[0] === "site" && bloc.hidden)) rep.push([c[1], x.value.trim()]); });
      b.disabled = true; dire("Envoi en cours…");
      envoyer(f.elements.site_web.value, rep)
        .then(function () { f.hidden = true; $("#merci").hidden = false; window.scrollTo(0, 0); compter("questionnaire-envoi"); })
        .catch(function () { b.disabled = false; dire("L'envoi n'a pas abouti. Vos réponses sont toujours là : réessayez, ou écrivez à contact.takeifa@gmail.com."); });
    });
  }
})();
