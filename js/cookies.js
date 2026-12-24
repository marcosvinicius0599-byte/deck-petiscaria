/* Aviso de cookies (LGPD). Usado no site e na política de privacidade.
   O site não cria cookies próprios: só guarda a escolha do visitante no
   armazenamento local. O mapa do Google (opcional) só carrega com aceite.
   Sem mapaBusca no conteudo.js não há mapa nem o que escolher: o aviso não aparece. */
(function () {
  "use strict";

  const CHAVE = "deck-cookies";
  const ACEITO = "aceito";
  const ESSENCIAL = "essencial";
  const temMapa = !!SITE.mapaBusca;
  let escolhaNaVisita = null; // usada quando o navegador não deixa guardar
  let voltarFocoPara = null;

  function ler() {
    let valor = null;
    try { valor = localStorage.getItem(CHAVE); } catch (e) { /* sem armazenamento */ }
    valor = valor || escolhaNaVisita;
    return valor === ACEITO || valor === ESSENCIAL ? valor : null;
  }
  function gravar(valor) {
    escolhaNaVisita = valor;
    try { localStorage.setItem(CHAVE, valor); } catch (e) { /* vale só nesta visita */ }
    document.dispatchEvent(new CustomEvent("cookies:mudou", { detail: valor }));
  }

  const aviso = document.createElement("section");
  aviso.className = "aviso-cookies";
  aviso.setAttribute("aria-label", "Aviso de cookies");
  aviso.hidden = true;
  aviso.innerHTML =
    '<p class="aviso-cookies__texto">Usamos cookies só no mapa. ' +
    '<a href="politica-de-privacidade.html">Política de privacidade</a></p>' +
    '<div class="aviso-cookies__botoes">' +
      '<button type="button" class="botao-cookie" data-escolha="' + ACEITO + '">Aceitar cookies</button>' +
      '<button type="button" class="botao-cookie" data-escolha="' + ESSENCIAL + '">Recusar</button>' +
    "</div>";
  document.body.appendChild(aviso);

  function mostrar() {
    aviso.hidden = false;
    document.body.classList.add("com-aviso-cookies");
  }
  function fechar() {
    aviso.hidden = true;
    document.body.classList.remove("com-aviso-cookies");
    if (voltarFocoPara) voltarFocoPara.focus({ preventScroll: true });
    voltarFocoPara = null;
  }
  // Aberto a pedido do visitante: o foco vai para a escolha atual
  function abrir() {
    voltarFocoPara = document.activeElement !== document.body ? document.activeElement : null;
    mostrar();
    aviso.querySelector('[data-escolha="' + (ler() || ESSENCIAL) + '"]').focus({ preventScroll: true });
  }

  // API usada pelo site.js
  window.CookiesDeck = {
    mapaPermitido: () => ler() === ACEITO,
    permitirMapa: () => { gravar(ACEITO); fechar(); },
    abrir: abrir,
  };

  aviso.addEventListener("click", (e) => {
    const botao = e.target.closest("[data-escolha]");
    if (!botao) return;
    gravar(botao.dataset.escolha);
    fechar();
  });
  document.addEventListener("click", (e) => {
    if (temMapa && e.target.closest("[data-abrir-cookies]")) abrir();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !aviso.hidden && ler()) fechar();
  });

  // A escolha mudou em outra aba (a política pode abrir em aba nova) ou a página
  // voltou pelo botão Voltar: o mapa acompanha a escolha atual
  function sincronizar() {
    document.dispatchEvent(new CustomEvent("cookies:mudou", { detail: ler() }));
    if (ler() && !aviso.hidden) fechar();
  }
  window.addEventListener("storage", (e) => {
    if (e.key !== CHAVE && e.key !== null) return;
    escolhaNaVisita = null;
    sincronizar();
  });
  window.addEventListener("pageshow", (e) => { if (e.persisted) sincronizar(); });

  if (temMapa && !ler()) mostrar();
})();
