/* Microinterações. O site funciona inteiro sem este arquivo: aqui só há
   movimento, e nada fica escondido se algo falhar.
   A placa que balança, a troca de foto, o menu e a resposta dos botões ao
   toque são só CSS (estilo.css). */
(function () {
  "use strict";

  const raiz = document.documentElement;
  const $ = (id) => document.getElementById(id);
  const menosMovimento = window.matchMedia("(prefers-reduced-motion: reduce)");
  const SAIDA = "cubic-bezier(.23, 1, .32, 1)";
  const ENTRADA_SAIDA = "cubic-bezier(.77, 0, .175, 1)";
  if (!raiz.animate) return;

  // ---------- Toque ou teclado ----------
  // Quem usa o teclado repete muito a ação: recebe a resposta sem animação
  document.addEventListener("keydown", () => { raiz.dataset.entrada = "teclado"; }, true);
  document.addEventListener("pointerdown", () => { raiz.dataset.entrada = "toque"; }, true);
  const semMovimento = () => menosMovimento.matches || raiz.dataset.entrada === "teclado";

  // ---------- Altura do aviso de cookies ----------
  // A barra do pedido usa esta medida para ficar logo acima dele
  const aviso = document.querySelector(".aviso-cookies");
  if (aviso && window.ResizeObserver) {
    new ResizeObserver(() => {
      if (!aviso.hidden) raiz.style.setProperty("--altura-aviso", aviso.offsetHeight + "px");
    }).observe(aviso);
  }

  // ---------- Pedido ----------
  const barra = $("barraPedido");
  const contagem = $("barraContagem");
  const itens = $("comandaItens");
  let origem = null;       // botão tocado
  let posicoes = null;     // onde cada linha da comanda estava antes da mudança
  let quantidades = {};    // chave → número que estava na tela

  const lerQuantidades = () => {
    const q = {};
    itens.querySelectorAll("[data-chave]").forEach((li) => {
      q[li.dataset.chave] = Number(li.querySelector(".contador__numero").textContent);
    });
    return q;
  };

  // Antes de o site.js agir: guarda de onde o item sai e onde estão as linhas
  document.addEventListener("click", (e) => {
    origem = e.target.closest("[data-adicionar], #formJantinha button[type=submit]");
    posicoes = null;
    if (e.target.closest("#comandaItens [data-acao]")) {
      posicoes = new Map([...itens.children].map((li) => [li.dataset.chave, li.getBoundingClientRect().top]));
    }
  }, true);

  // A foto que viaja é a do próprio item; sem foto, vai só o "+1"
  function fotoDoItem(botao) {
    const sabor = botao.closest("[data-sabor]");
    if (sabor) return document.querySelector('.palco__foto[data-foto="' + sabor.dataset.sabor + '"]');
    const bloco = botao.closest(".porcao--foto, .jantinha");
    return bloco ? bloco.querySelector("img") : null;
  }

  function pulsarBarra() {
    if (barra.hidden) return;
    barra.animate(
      [{ transform: "none" }, { transform: "scale(1.035)", offset: 0.35 }, { transform: "none" }],
      { duration: 260, easing: SAIDA }
    );
    contagem.animate(
      [{ transform: "translateY(.6em)", opacity: 0 }, { transform: "none", opacity: 1 }],
      { duration: 220, easing: SAIDA }
    );
  }

  // Dois eixos com curvas diferentes desenham um arco
  function voarParaBarra(botao) {
    const de = botao.getBoundingClientRect();
    const TAM = 52;
    const x0 = de.left + de.width / 2 - TAM / 2;
    const y0 = de.top + de.height / 2 - TAM / 2;
    // offset* ignora o movimento de entrada da barra
    const x1 = barra.offsetLeft + 34 - TAM / 2;
    const y1 = barra.offsetTop + barra.offsetHeight / 2 - TAM / 2;

    const voo = document.createElement("div");
    const eixoY = document.createElement("div");
    const item = document.createElement("div");
    voo.className = "voo";
    item.className = "voo__item";
    voo.setAttribute("aria-hidden", "true");
    const foto = fotoDoItem(botao);
    if (foto && foto.complete && foto.naturalWidth) {
      const img = document.createElement("img");
      img.src = foto.currentSrc || foto.src;
      img.alt = "";
      img.style.objectPosition = getComputedStyle(foto).objectPosition;
      item.appendChild(img);
    } else {
      item.textContent = "+1";
    }
    eixoY.appendChild(item);
    voo.appendChild(eixoY);
    document.body.appendChild(voo);

    const tempo = { duration: 480, fill: "forwards" };
    const ida = voo.animate(
      [{ transform: "translateX(" + x0 + "px)" }, { transform: "translateX(" + x1 + "px)" }],
      Object.assign({ easing: SAIDA }, tempo)
    );
    eixoY.animate(
      [{ transform: "translateY(" + y0 + "px)" }, { transform: "translateY(" + y1 + "px)" }],
      Object.assign({ easing: ENTRADA_SAIDA }, tempo)
    );
    item.animate(
      [{ transform: "scale(.9)", opacity: 0 }, { transform: "scale(1)", opacity: 1, offset: 0.15 }, { transform: "scale(1)", opacity: 1, offset: 0.8 }, { transform: "scale(.55)", opacity: 0 }],
      tempo
    );
    const fim = () => { voo.remove(); pulsarBarra(); };
    ida.onfinish = fim;
    ida.oncancel = () => voo.remove();
  }

  function moverLinhas() {
    [...itens.children].forEach((li) => {
      const antes = posicoes.get(li.dataset.chave);
      if (antes === undefined) return;
      const falta = antes - li.getBoundingClientRect().top;
      if (Math.abs(falta) < 1) return;
      li.animate([{ transform: "translateY(" + falta + "px)" }, { transform: "none" }], { duration: 240, easing: SAIDA });
    });
  }

  // O número sobe quando aumenta e desce quando diminui
  function girarNumero(chave, antes, agora) {
    const li = [...itens.children].find((l) => l.dataset.chave === chave);
    if (!li || antes === undefined || antes === agora) return;
    li.querySelector(".contador__numero").animate(
      [{ transform: "translateY(" + (agora > antes ? ".6em" : "-.6em") + ")", opacity: 0 }, { transform: "none", opacity: 1 }],
      { duration: 180, easing: SAIDA }
    );
  }

  document.addEventListener("pedido:mudou", (e) => {
    const chave = e.detail.chave;
    const antes = quantidades;
    quantidades = lerQuantidades();
    if (semMovimento()) return;

    if (posicoes) {
      moverLinhas();
      girarNumero(chave, antes[chave], quantidades[chave]);
    } else if (origem && chave && quantidades[chave] !== antes[chave]) {
      const selo = origem.parentElement.querySelector(".no-pedido:not(:empty)");
      if (selo) selo.animate([{ transform: "scale(.9)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 180, easing: SAIDA });
      if (!barra.hidden) voarParaBarra(origem);
    }
    posicoes = null;
  });

  // ---------- Prato e saquinho ----------
  // O espeto encosta aos 58% da queda (320 ms): o prato cede, o papel amassa um pouco, e voltam
  document.addEventListener("espeto:caiu", (e) => {
    if (semMovimento()) return;
    const noSaco = e.detail.onde === "saco";
    document.querySelector(noSaco ? ".saco__frente" : ".prato__base").animate(
      [{ transform: "none" }, { transform: noSaco ? "scale(1.02, .975)" : "translateY(5px) scale(.988)", offset: 0.35 }, { transform: "none" }],
      { duration: 260, delay: 315, easing: SAIDA }
    );
  });

  // ---------- Revelação escalonada ----------
  // Só no que ainda está abaixo da tela; quem chega junto entra em sequência
  const alvos = [...document.querySelectorAll(".porcao")];
  if (alvos.length && window.IntersectionObserver && !menosMovimento.matches) {
    const revelar = (el, atraso) => {
      if (!el.classList.contains("a-revelar")) return;
      el.classList.remove("a-revelar");
      if (semMovimento()) return;
      el.animate(
        [{ opacity: 0, transform: "translateY(14px)" }, { opacity: 1, transform: "none" }],
        { duration: 420, delay: atraso, easing: SAIDA, fill: "backwards" }
      );
    };
    const observador = new IntersectionObserver((entradas) => {
      entradas.filter((e) => e.isIntersecting).forEach((e, i) => {
        observador.unobserve(e.target);
        revelar(e.target, Math.min(i * 60, 240));
      });
    }, { rootMargin: "0px 0px -6% 0px" });
    alvos.forEach((el) => {
      if (el.getBoundingClientRect().top <= window.innerHeight) return;
      el.classList.add("a-revelar");
      observador.observe(el);
      el.addEventListener("focusin", () => revelar(el, 0), { once: true });
    });
    window.addEventListener("beforeprint", () => alvos.forEach((el) => el.classList.remove("a-revelar")));
  }
})();
