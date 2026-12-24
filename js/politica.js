/* Preenche a Política de Privacidade com os dados do conteudo.js. */
(function () {
  "use strict";
  document.querySelectorAll("[data-campo]").forEach((el) => {
    const v = SITE[el.dataset.campo];
    if (v) el.textContent = v;
  });
  // Trechos sobre o mapa e os cookies só aparecem quando o site tem mapa
  document.querySelectorAll("[data-mostrar-se]").forEach((el) => { el.hidden = !SITE[el.dataset.mostrarSe]; });
  document.querySelectorAll("[data-mostrar-sem]").forEach((el) => { el.hidden = !!SITE[el.dataset.mostrarSem]; });
  document.getElementById("ano").textContent = new Date().getFullYear();
  document.getElementById("enderecoCompleto").textContent = [SITE.endereco, SITE.cidade].filter(Boolean).join(", ");

  // Sem dado real, o texto "a definir" do HTML fica no lugar e não há link
  if (SITE.emailPrivacidade) {
    const a = document.createElement("a");
    a.href = "mailto:" + encodeURIComponent(SITE.emailPrivacidade).replace("%40", "@");
    a.textContent = SITE.emailPrivacidade;
    document.getElementById("emailPrivacidade").replaceChildren(a);
  }
  const numero = String(SITE.whatsapp || "");
  if (/^55[1-9][1-9](9\d{8}|[2-5]\d{7})$/.test(numero)) {
    const a = document.createElement("a");
    a.href = "https://wa.me/" + numero + "?text=" +
      encodeURIComponent("Olá, " + SITE.nome + "! Tenho uma dúvida sobre privacidade e meus dados.");
    a.target = "_blank";
    a.rel = "noopener noreferrer";
    a.textContent = "(" + numero.slice(2, 4) + ") " + numero.slice(4, -4) + "-" + numero.slice(-4);
    document.getElementById("whatsPrivacidade").replaceChildren(a);
  }
})();
