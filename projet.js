/* Questionnaire de prise de contact. Envoi vers Google Apps Script (meme service que la bulle). */
(function () {
  "use strict";
  var URL_ENVOI = "https://script.google.com/macros/s/AKfycbxPhTgSCdsrndFelXd6KTIf7JS6liiERa3panesydVfHqV0vFfcSP9dN3WZ7Xj1jMUWpg/exec";
  var form = document.querySelector("form.quest"), etat = document.getElementById("etat");
  var bouton = form.querySelector("[type=submit]");
  function dire(t) { etat.textContent = t; etat.hidden = false; }
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var vide = Array.prototype.find.call(form.querySelectorAll("[required]"), function (c) { return !c.value.trim(); });
    if (vide) { dire("Remplissez : " + form.querySelector('label[for="' + vide.id + '"]').textContent + "."); return vide.focus(); }
    var mail = form.elements.email;
    if (!/^[^\s@,;]+@[^\s@,;]+\.[^\s@,;]{2,}$/.test(mail.value.trim())) { dire("Indiquez un e-mail valide."); return mail.focus(); }
    var reponses = [["Origine", "Questionnaire de prise de contact"]];
    Array.prototype.forEach.call(form.querySelectorAll("input,textarea"), function (c) {
      if (c.name !== "site_web" && c.value.trim()) reponses.push([form.querySelector('label[for="' + c.id + '"]').textContent, c.value.trim()]);
    });
    bouton.disabled = true; dire("Envoi en cours…");
    fetch(URL_ENVOI, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify({ type: "question", miel: form.elements.site_web.value, reponses: reponses }) })
      .then(function (r) { return r.json(); })
      .then(function (r) {
        if (!r.ok) throw new Error();
        form.hidden = true; document.getElementById("merci").hidden = false; window.scrollTo(0, 0);
        if (window.goatcounter && window.goatcounter.count) window.goatcounter.count({ path: "questionnaire-envoi", event: true });
      })
      .catch(function () { bouton.disabled = false; dire("L'envoi n'a pas abouti. Vos réponses restent affichées : réessayez ou écrivez à contact.takeifa@gmail.com."); });
  });
})();
