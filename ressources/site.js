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
      img.srcset = "ressources/images/" + n + "-720.webp 720w, ressources/images/" + n + ".webp 1200w"; img.src = "ressources/images/" + n + ".webp"; if (autre) { img.height = autre.getAttribute("height"); img.alt = autre.alt; }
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

  function plusDeRappel() { try { localStorage.setItem("vc-rappel", "1"); } catch (e) { /* stockage refusé */ } }
  document.addEventListener("click", function (e) { if (e.target.closest("a[href*='calendly.com']")) plusDeRappel(); });

  /* formulaires de question : celui du bas de page et celui de la bulle */
  function brancher(q) {
    q.addEventListener("submit", function (e) {
      e.preventDefault();
      var m = q.elements.message, mail = q.elements.email, etat = $(".etat", q), b = $("[type=submit]", q);
      function dire(t) { etat.textContent = t; etat.hidden = false; }
      if (!m.value.trim()) { dire("Écrivez votre question."); return m.focus(); }
      if (!MAIL.test(mail.value.trim())) { dire("Cette adresse e-mail semble incomplète. C'est là que je vous répondrai."); return mail.focus(); }
      b.disabled = true; dire("Envoi en cours…");
      envoyer(q.elements.site_web.value, [["E-mail", mail.value.trim()], ["Question", m.value.trim()]])
        .then(function () { q.reset(); b.disabled = false; dire("Merci, votre question est partie. Réponse par e-mail sous 48\u00a0h."); compter("question-envoi"); plusDeRappel(); })
        .catch(function () { b.disabled = false; dire("Le message n'est pas parti. Réessayez, ou écrivez à contact.takeifa@gmail.com."); });
    });
  }
  $$("form.question").forEach(brancher);

  /* devis d'exemple : un clic change la formule */
  var devis = $(".devis");
  if (devis) devis.addEventListener("click", function (e) {
    var b = e.target.closest("button"); if (!b) return;
    var p = +b.dataset.p, euros = function (n) { return String(n).replace(/(\d)(\d{3})$/, "$1\u00a0$2") + "\u00a0€"; };
    $$("button", devis).forEach(function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); });
    $("#d-nom").textContent = b.dataset.n; $("#d-pages").textContent = b.dataset.a; $("#d-rev").textContent = b.dataset.r; $("#d-form").textContent = b.dataset.g;
    $$(".d-total", devis).forEach(function (x) { x.textContent = euros(p); });
    $$(".d-moitie", devis).forEach(function (x) { x.textContent = euros(p / 2); });
  });

  /* en bas à droite : une question par écrit, et le rappel de l'appel, une seule fois, après une vraie lecture */
  var appel = $("a[href*='calendly.com']"), pageQuest = $("form.quest"), base = ($("link[rel=stylesheet]").getAttribute("href") || "").replace("ressources/site.css", "");
  if (appel && !pageQuest) {
    var coin = document.createElement("div"); coin.className = "coin";
    coin.innerHTML = '<section class="volet" id="volet-question" aria-label="Poser une question" hidden><button class="fermer" type="button" aria-label="Fermer">×</button><h2>Votre question</h2><p>Je vous réponds par e-mail, sous 48\u00a0h.</p><form class="question" novalidate><p class="champ"><label for="b-message">Message</label><textarea id="b-message" name="message" rows="3" maxlength="2000" required></textarea></p><p class="champ"><label for="b-email">Votre e-mail</label><input id="b-email" name="email" type="email" autocomplete="email" maxlength="200" required></p><p class="miel" aria-hidden="true"><label for="b-site">Ne pas remplir</label><input id="b-site" name="site_web" type="text" tabindex="-1" autocomplete="off"></p><button class="btn" type="submit">Envoyer</button><p class="petit" style="margin-top:13px">Votre e-mail sert à vous répondre. <a href="' + base + 'confidentialite.html">Données personnelles</a></p><p class="etat" role="status" hidden></p></form></section><button class="poser" type="button" aria-expanded="false" aria-controls="volet-question"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M4 5h16v11H11l-5 4v-4H4z"/></svg>Une question\u00a0?</button>';
    document.body.appendChild(coin);
    var volet = $("#volet-question"), poser = $(".poser"), rappel = null;
    brancher($("form", volet));
    var ouvrir = function (o) { volet.hidden = !o; poser.hidden = o; poser.setAttribute("aria-expanded", o ? "true" : "false"); if (o) { fermerRappel(); $("textarea", volet).focus(); compter("question-ouverte"); } else poser.focus(); };
    var fermerRappel = function () { if (rappel) { rappel.remove(); rappel = null; } };
    poser.addEventListener("click", function () { ouvrir(true); });
    $(".fermer", volet).addEventListener("click", function () { ouvrir(false); });
    document.addEventListener("keydown", function (e) { if (e.key !== "Escape") return; if (rappel) { fermerRappel(); compter("rappel-ferme"); } else if (!volet.hidden) ouvrir(false); });
    /* la bulle s'efface quand le formulaire du bas de page est à l'écran */
    var bas = $("section.sombre form.question");
    if (bas && window.IntersectionObserver) new IntersectionObserver(function (x) { if (volet.hidden) poser.hidden = x[0].isIntersecting; }).observe(bas);

    var vu = true; try { vu = !!localStorage.getItem("vc-rappel"); } catch (e) { vu = true; }
    var voir = /[?&]voir=rappel(&|$)/.test(location.search); /* pour contrôler la fenêtre sans attendre */
    if ((!vu || voir) && $(".haut")) {
      var secondes = voir ? 44 : 0, loin = voir ? 1 : 0, bouge = Date.now(), fini = false;
      window.addEventListener("scroll", function () { bouge = Date.now(); loin = Math.max(loin, (window.scrollY + window.innerHeight) / document.documentElement.scrollHeight); }, { passive: true });
      document.addEventListener("click", function (e) { if (e.target.closest("a[href*='projet.html'],.poser")) fini = true; if (e.target.closest("a[href*='calendly.com']")) fini = true; });
      var h = setInterval(function () {
        if (fini) return clearInterval(h);
        if (document.hidden || Date.now() - bouge > 20000) return; /* on ne compte que la lecture active */
        secondes++;
        var fin = $("main > section:last-of-type"), ecrit = /^(INPUT|TEXTAREA)$/.test((document.activeElement || {}).tagName || "");
        if (secondes < 45 || loin < 0.5 || ecrit || (fin && fin.getBoundingClientRect().top < window.innerHeight)) return;
        clearInterval(h); try { localStorage.setItem("vc-rappel", "1"); } catch (e) { return; }
        rappel = document.createElement("section"); rappel.className = "volet rappel"; rappel.setAttribute("aria-label", "Réserver un appel");
        rappel.innerHTML = '<button class="fermer" type="button" aria-label="Fermer">×</button><div class="qui"><img src="' + base + 'ressources/images/aubin.webp" width="55" height="55" alt=""><h2>Vous hésitez encore\u00a0?</h2></div><p>Quinze minutes suffisent pour savoir quelle formule vous convient, ou si votre site actuel fait l\'affaire.</p><a class="btn" target="_blank" rel="noopener">Choisir un créneau</a>';
        $("a", rappel).href = appel.href;
        $("a", rappel).addEventListener("click", function () { compter("rappel-clic"); fermerRappel(); });
        $(".fermer", rappel).addEventListener("click", function () { compter("rappel-ferme"); fermerRappel(); });
        coin.insertBefore(rappel, poser); compter("rappel-vu");
      }, 1000);
    }
  }

  var f = $("form.quest");
  if (f) {
    if (/formule=pilote/.test(location.search)) $$("[name=formule]", f).forEach(function (r) { if (r.value === "Une place pilote") r.checked = true; });
    if (/metier=autre/.test(location.search)) $$("[name=metier]", f).forEach(function (r) { if (r.value === "Autre métier") r.checked = true; });
    f.addEventListener("submit", function (e) {
      e.preventDefault();
      var etat = $("#etat"), b = $("[type=submit]", f), nom = f.elements.nom, mail = f.elements.email;
      function dire(t) { etat.textContent = t; etat.hidden = false; }
      if (!$("[name=metier]:checked", f)) { dire("Choisissez votre métier."); return $("[name=metier]", f).focus(); }
      if (!nom.value.trim()) { dire("Indiquez votre nom, pour que je sache à qui répondre."); return nom.focus(); }
      if (!MAIL.test(mail.value.trim())) { dire("Cette adresse e-mail semble incomplète. Vérifiez-la, c'est là que je vous répondrai."); return mail.focus(); }
      var rep = [["Origine", "Questionnaire du site"]];
      $$("fieldset", f).forEach(function (g) { var v = $$("input:checked", g).map(function (i) { return i.value; }); if (v.length) rep.push([$("legend", g).textContent, v.join(", ")]); });
      [["plus", "Projet"], ["nom", "Prénom et nom"], ["email", "E-mail"]].forEach(function (c) { var x = f.elements[c[0]]; if (x.value.trim()) rep.push([c[1], x.value.trim()]); });
      b.disabled = true; dire("Envoi en cours…");
      envoyer(f.elements.site_web.value, rep)
        .then(function () { f.hidden = true; $("#merci").hidden = false; window.scrollTo(0, 0); compter("questionnaire-envoi"); plusDeRappel(); })
        .catch(function () { b.disabled = false; dire("L'envoi n'a pas abouti. Vos réponses sont toujours là : réessayez, ou écrivez à contact.takeifa@gmail.com."); });
    });
  }
})();
