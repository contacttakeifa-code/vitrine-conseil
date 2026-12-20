/* Mini-messagerie « Une question ? ». Envoi vers Google Apps Script (kit_interactif/apps_script.gs). */
window.ENVOI_URL = window.ENVOI_URL || "https://script.google.com/macros/s/AKfycbxPhTgSCdsrndFelXd6KTIf7JS6liiERa3panesydVfHqV0vFfcSP9dN3WZ7Xj1jMUWpg/exec";
(function () {
  "use strict";
  var bulle = document.getElementById("question"), boite = document.getElementById("messagerie");
  if (!bulle || !boite) return;
  var form = boite.querySelector("form"), etat = boite.querySelector(".msg-etat"), envoyer = form.querySelector("[type=submit]");

  function ouvrir(oui) {
    boite.hidden = !oui;
    bulle.setAttribute("aria-expanded", oui);
    if (oui) form.elements.message.focus(); else bulle.focus();
  }
  bulle.addEventListener("click", function () {
    /* tant que l'envoi n'est pas active : comportement d'avant (e-mail), aucun formulaire mort en ligne */
    if (!window.ENVOI_URL) { location.href = "mailto:contact.takeifa@gmail.com?subject=Une%20question"; return; }
    ouvrir(boite.hidden);
  });
  boite.querySelector(".msg-fermer").addEventListener("click", function () { ouvrir(false); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !boite.hidden) ouvrir(false); });

  function dire(texte, ok) { etat.textContent = texte; etat.dataset.ok = ok ? "oui" : "non"; etat.hidden = false; }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var m = form.elements.message, mail = form.elements.email;
    if (!m.value.trim()) { dire("Écrivez votre question.", false); return m.focus(); }
    if (!/^[^\s@,;]+@[^\s@,;]+\.[^\s@,;]{2,}$/.test(mail.value.trim())) { dire("Indiquez un e-mail valide pour recevoir la réponse.", false); return mail.focus(); }
    if (!window.ENVOI_URL) return dire("Envoi pas encore activé : rien n'a été transmis.", false);
    var reponses = [["E-mail", mail.value.trim()], ["Question", m.value.trim()]];
    var prenom = form.elements.prenom.value.trim();
    if (prenom) reponses.push(["Prénom", prenom]);
    envoyer.disabled = true; dire("Envoi en cours…", true);
    fetch(window.ENVOI_URL, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify({ type: "question", miel: form.elements.site_web.value, reponses: reponses }) })
      .then(function (r) { return r.json(); })
      .then(function (r) {
        if (!r.ok) throw new Error();
        form.hidden = true; etat.hidden = true; boite.querySelector(".msg-merci").hidden = false;
      })
      .catch(function () {
        envoyer.disabled = false; dire("L'envoi n'a pas abouti. Votre message reste affiché : réessayez ou ", false);
        var lien = document.createElement("a"); /* secours seulement */
        lien.href = "mailto:contact.takeifa@gmail.com?subject=Une%20question&body=" + encodeURIComponent(m.value.trim());
        lien.textContent = "écrivez-nous par e-mail"; etat.appendChild(lien); etat.appendChild(document.createTextNode("."));
      });
  });
})();
