/* Monta o site a partir do conteudo.js. Não é preciso mexer aqui no dia a dia.
   Eventos para o interacoes.js (disparados no document):
   - "sabor:mudou"  detail: { indice }            foto do palco trocou
   - "pedido:mudou" detail: { chave, contagem }   item entrou, saiu ou mudou de quantidade */
(function () {
  "use strict";

  const $ = (id) => document.getElementById(id);
  const MAX_POR_ITEM = 50;
  const MAX_LINK = 4000; // tamanho do link do WhatsApp; acima disso o texto pode chegar cortado

  // Todo texto do conteudo.js passa por aqui antes de virar HTML
  const esc = (t) =>
    String(t ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  // Aceita número ou texto ("12,50"); qualquer outra coisa vale como "sem preço"
  function lerPreco(p) {
    if (p === null || p === undefined || p === "") return null;
    const n = typeof p === "string" ? Number(p.replace(",", ".")) : p;
    return typeof n === "number" && Number.isFinite(n) && n > 0 ? n : null;
  }
  const reais = (n) => "R$ " + n.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const minuscula = (t) => { const s = String(t ?? ""); return s.charAt(0).toLowerCase() + s.slice(1); };

  // ---------- WhatsApp ----------
  // 55 + DDD + celular (9 dígitos, começa com 9) ou fixo (8 dígitos). A mesma regra está no politica.js
  const whatsPronto = () => /^55[1-9][1-9](9\d{8}|[2-5]\d{7})$/.test(String(SITE.whatsapp || ""));
  const linkWhats = (texto) => "https://wa.me/" + SITE.whatsapp + "?text=" + encodeURIComponent(texto);

  document.querySelectorAll(".js-whats").forEach((a) => {
    if (whatsPronto()) {
      a.href = linkWhats("Olá, " + SITE.nome + "! Vim pelo site.");
      return;
    }
    a.removeAttribute("href");
    a.setAttribute("role", "link");
    a.setAttribute("aria-disabled", "true");
    a.classList.add("a-definir");
    a.querySelector(".js-whats-texto").textContent = "WhatsApp a definir";
  });
  if (!whatsPronto()) {
    $("botaoPedidoTexto").textContent = "WhatsApp a definir";
    $("botaoPedido").setAttribute("aria-disabled", "true");
    $("botaoPedido").classList.add("a-definir");
    $("notaPedido").textContent = "O WhatsApp da casa ainda não foi informado. Por enquanto, o pedido não pode ser enviado.";
  }

  // ---------- Textos simples ----------
  document.querySelectorAll("[data-campo]").forEach((el) => {
    const v = SITE[el.dataset.campo];
    if (v) el.textContent = v;
  });
  document.querySelectorAll("[data-mostrar-se]").forEach((el) => {
    el.hidden = !SITE[el.dataset.mostrarSe];
  });
  $("ano").textContent = new Date().getFullYear();

  // ---------- Fotos ----------
  // "frango" = img/fotos/frango-800.webp e -1600.webp; "img/x.jpg" = arquivo único
  function tagFoto(item, sizes, classe) {
    const descricao = esc(item.fotoDescricao || item.nome);
    const comum = ' class="' + classe + '" alt="' + descricao + '" loading="lazy" decoding="async">';
    if (/[./]/.test(item.foto)) return '<img src="' + esc(item.foto) + '"' + comum;
    const base = "img/fotos/" + esc(item.foto);
    return '<img src="' + base + '-800.webp" srcset="' + base + "-800.webp 800w, " + base + '-1600.webp 1600w" sizes="' + sizes + '"' + comum;
  }

  // ---------- Catálogo: tudo o que pode entrar no pedido ----------
  // chave → { nome, preco, alcoolica }. Só entra no pedido o que está aqui.
  const catalogo = new Map();
  const j = SITE.jantinha;
  const tipoDe = (s) => j.tipos.find((t) => t.id === s.jantinha) || null;
  // Item com tamanhos vira uma entrada por tamanho: "p0-1" = Batata especial (inteira)
  function registrar(chave, item, prefixo, alcoolica) {
    const nome = prefixo ? prefixo + minuscula(item.nome) : item.nome;
    if (!item.tamanhos) { catalogo.set(chave, { nome: nome, preco: lerPreco(item.preco), alcoolica: !!alcoolica }); return; }
    item.tamanhos.forEach((t, k) => catalogo.set(chave + "-" + k, { nome: nome + " (" + minuscula(t.nome) + ")", preco: lerPreco(t.preco), alcoolica: !!alcoolica }));
  }
  SITE.espetinhos.forEach((s, i) => {
    catalogo.set("e" + i, { nome: "Espeto de " + minuscula(s.nome), preco: lerPreco(s.preco) });
    const tipo = tipoDe(s);
    if (tipo) catalogo.set("j" + i, { nome: j.nome + (tipo.noPedido ? " " + tipo.noPedido : "") + " com espeto de " + minuscula(s.nome), preco: lerPreco(tipo.preco) });
  });
  SITE.panquecas.forEach((p, i) => registrar("q" + i, p));
  SITE.porcoes.forEach((p, i) => registrar("p" + i, p));
  SITE.adicionais.forEach((p, i) => registrar("a" + i, p, "Adicional de "));
  SITE.bebidas.forEach((g, n) => g.itens.forEach((b, i) => registrar("b" + n + "." + i, b, "", g.alcoolica)));

  const htmlPreco = (p) => (lerPreco(p) === null ? "" : '<span class="preco">' + reais(lerPreco(p)) + "</span>");
  const htmlDescricao = (t) => (t ? '<span class="item__descricao">' + esc(t) + "</span>" : "");
  const htmlMais = (chave) =>
    '<span class="no-pedido" data-qtd-de="' + chave + '"></span>' +
    '<button class="mais" type="button" data-adicionar="' + chave + '" aria-label="Adicionar ' +
    esc(minuscula(catalogo.get(chave).nome)) + ' ao pedido"><span aria-hidden="true">+</span></button>';

  // Um preço: valor e "+". Mais de um tamanho: um botão por tamanho
  function htmlCompra(chave, item) {
    if (!item.tamanhos) return htmlPreco(item.preco) + htmlMais(chave);
    return '<div class="tamanhos">' + item.tamanhos.map((t, k) => {
      const c = chave + "-" + k;
      return '<button class="opcao tamanho" type="button" data-adicionar="' + c + '" aria-label="Adicionar ' + esc(minuscula(catalogo.get(c).nome)) + ' ao pedido">' +
        '<span aria-hidden="true">+</span><span>' + esc(t.nome) + "</span>" + htmlPreco(t.preco) + '<span class="tamanho__qtd" data-qtd-de="' + c + '"></span></button>';
    }).join("") + "</div>";
  }
  const htmlLinha = (chave, item) =>
    '<li class="linha-menu' + (item.tamanhos ? " linha-menu--tamanhos" : "") + '"><div class="linha-menu__texto"><span class="linha-menu__nome">' + esc(item.nome) + "</span>" +
    htmlDescricao(item.descricao) + "</div>" + htmlCompra(chave, item) + "</li>";

  // ---------- Espetinhos ----------
  // O sabor só vira botão (troca a foto) quando existe foto dele mesmo
  $("listaEspetinhos").innerHTML = SITE.espetinhos
    .map((s, i) => {
      const texto = '<span class="item__nome">' + esc(s.nome) + "</span>" + htmlDescricao(s.descricao);
      const rotulo = s.foto
        ? '<button class="sabor__ver" type="button" data-ver="' + i + '" aria-pressed="false">' + texto + "</button>"
        : '<div class="sabor__texto">' + texto + "</div>";
      return '<li class="sabor' + (s.foto ? " sabor--foto" : "") + '" data-sabor="' + i + '">' + rotulo + htmlPreco(s.preco) + htmlMais("e" + i) + "</li>";
    })
    .join("");
  $("palcoFotos").innerHTML = SITE.espetinhos
    .map((s, i) => (s.foto ? tagFoto(s, "(min-width: 900px) 110vw, 70vw", "palco__foto").replace("<img", '<img data-foto="' + i + '"').replace(" src=", " data-src=").replace(" srcset=", " data-srcset=") : ""))
    .join("");

  let saborAtual = -1;
  function mostrarSabor(i) {
    const sabor = SITE.espetinhos[i];
    if (!sabor || !sabor.foto || i === saborAtual) return;
    saborAtual = i;
    // A foto só é baixada quando o sabor é aberto; a anterior fica até a nova estar pronta
    const nova = $("palcoFotos").querySelector('[data-foto="' + i + '"]');
    if (nova.dataset.src) {
      if (nova.dataset.srcset) nova.srcset = nova.dataset.srcset;
      nova.src = nova.dataset.src;
      delete nova.dataset.src;
    }
    const trocarFoto = () => {
      if (saborAtual !== i) return;
      $("palcoFotos").querySelectorAll("[data-foto]").forEach((img) => {
        img.classList.toggle("ativa", img === nova);
        img.setAttribute("aria-hidden", String(img !== nova));
      });
    };
    if (nova.complete && nova.naturalWidth) trocarFoto();
    else ["load", "error"].forEach((ev) => nova.addEventListener(ev, trocarFoto, { once: true }));
    document.querySelectorAll("#listaEspetinhos .sabor").forEach((li) => {
      const ativo = Number(li.dataset.sabor) === i;
      li.classList.toggle("ativo", ativo);
      const ver = li.querySelector("[data-ver]");
      if (ver) ver.setAttribute("aria-pressed", String(ativo));
    });
    document.dispatchEvent(new CustomEvent("sabor:mudou", { detail: { indice: i } }));
  }
  const primeiroComFoto = SITE.espetinhos.findIndex((s) => s.foto);
  document.querySelector(".palco").hidden = primeiroComFoto < 0;
  mostrarSabor(primeiroComFoto);
  $("listaEspetinhos").addEventListener("click", (e) => {
    const ver = e.target.closest("[data-ver]");
    if (ver) mostrarSabor(Number(ver.dataset.ver));
  });
  $("listaEspetinhos").addEventListener("pointerover", (e) => {
    const li = e.pointerType === "mouse" && e.target.closest(".sabor--foto");
    if (li) mostrarSabor(Number(li.dataset.sabor));
  });

  // ---------- Jantinha: um espeto no prato, os outros no saquinho ----------
  let doPrato = null;  // { sabor, el } ou null
  let modoSabores = null;
  let doSaco = [];     // [{ sabor, lugar, el }], na ordem em que entraram
  const MAX_SACO = 20;
  // Lugares na boca do saco (% da largura); do 8º em diante o espeto conta, mas não aparece
  const LUGARES = [50, 33, 67, 41, 59, 27, 73];
  const juntar = (l) => (l.length < 2 ? l.join("") : l.slice(0, -1).join(", ") + " e " + l[l.length - 1]);

  const acompanha = juntar(j.acompanha.map((a) => String(a)));
  $("jantinhaDescricao").textContent = acompanha.charAt(0).toUpperCase() + acompanha.slice(1) + ", com um espeto à sua escolha.";
  $("pratoBase").alt = "Prato visto de cima com " + acompanha;
  const htmlOpcao = (grupo, valor, texto, extra) =>
    '<label class="opcao"><input type="radio" name="' + grupo + '" value="' + valor + '"><span>' + esc(texto) + (extra || "") + "</span></label>";
  // Antes do primeiro espeto: sabores por tipo de jantinha. Depois: todos, pelo preço à parte
  function desenharSabores() {
    const grupos = new Map();
    SITE.espetinhos.forEach((s, i) => {
      const tipo = tipoDe(s);
      if (!doPrato && !tipo) return;
      const preco = lerPreco(doPrato ? s.preco : tipo.preco);
      const chave = doPrato ? "R$" + preco : tipo.id;
      if (!grupos.has(chave)) grupos.set(chave, { titulo: doPrato ? "" : tipo.nome, preco: preco, sabores: [] });
      grupos.get(chave).sabores.push(i);
    });
    $("opcoesJantinha").innerHTML = [...grupos.values()].sort((a, b) => (a.preco || 0) - (b.preco || 0)).map((g) =>
      '<div class="grupo-espetos"><p class="grupo-espetos__titulo">' + (g.titulo ? "<span>" + esc(g.titulo) + "</span> " : "") +
      (g.preco === null ? "" : "<strong>" + reais(g.preco) + "</strong>" + (doPrato ? " cada" : "")) + '</p><div class="escolhas__opcoes">' +
      g.sabores.map((i) => '<button class="opcao opcao--espeto" type="button" data-espeto="' + i + '"><span aria-hidden="true">+</span>' + esc(SITE.espetinhos[i].nome) + "</button>").join("") +
      "</div></div>").join("");
  }

  const caminhoEspeto = (s, w) => "img/prato/espeto-" + s.espeto + "-" + w + ".webp";
  const temRecorte = (s) => /^[a-z0-9-]+$/.test(String(s.espeto || ""));
  function imagemEspeto(s) {
    const img = new Image();
    img.sizes = "(min-width: 900px) min(42vw, 78svh), min(80vw, 31svh)";
    img.srcset = caminhoEspeto(s, 560) + " 560w, " + caminhoEspeto(s, 1120) + " 1120w";
    img.src = caminhoEspeto(s, 560);
    img.alt = "";
    return img;
  }
  // Baixa os recortes quando a seção se aproxima, para o espeto cair na hora do toque
  const guardados = [];
  new IntersectionObserver((entradas, obs) => {
    if (!entradas.some((e) => e.isIntersecting)) return;
    obs.disconnect();
    SITE.espetinhos.filter(temRecorte).forEach((s) => guardados.push(imagemEspeto(s)));
  }, { rootMargin: "900px 0px" }).observe($("prato"));

  // Só cai depois de a imagem estar pronta, para não aparecer pela metade
  function soltar(item, caixa, onde) {
    const s = SITE.espetinhos[item.sabor];
    if (!temRecorte(s)) return;
    const img = imagemEspeto(s);
    item.el.appendChild(img);
    const cair = () => {
      if (item.saiu) return;
      caixa.appendChild(item.el);
      document.dispatchEvent(new CustomEvent("espeto:caiu", { detail: { onde: onde } }));
    };
    img.decode().then(cair, cair);
  }
  function retirar(item) {
    if (!item) return;
    item.saiu = true;
    item.el.classList.add("saindo");
    setTimeout(() => item.el.remove(), 220);
  }
  function novoItem(sabor, classe) {
    const el = document.createElement("div");
    el.className = "espeto " + classe;
    return { sabor: sabor, el: el, saiu: false };
  }
  function porNoPrato(i) {
    doPrato = novoItem(i, "espeto--prato");
    soltar(doPrato, $("pratoEspeto"), "prato");
    $("anuncio").textContent = "Espeto de " + minuscula(SITE.espetinhos[i].nome) + " na jantinha.";
  }
  function porNoSaco(i) {
    if (doSaco.length >= MAX_SACO) {
      $("erroJantinha").textContent = "No saquinho cabem " + MAX_SACO + " espetos por vez. Adicione ao pedido e monte outro.";
      $("erroJantinha").scrollIntoView({ block: "nearest" });
      return false;
    }
    const item = novoItem(i, "espeto--saco");
    item.lugar = LUGARES.findIndex((l, n) => !doSaco.some((p) => p.lugar === n));
    doSaco.push(item);
    if (item.lugar >= 0) {
      const x = LUGARES[item.lugar];
      item.el.style.left = x + "%";
      item.el.style.setProperty("--giro", (x - 50) * 0.42 + "deg");
      item.el.style.setProperty("--fundo", (item.lugar % 3) * 5 + "cqw");
      soltar(item, $("sacoEspetos"), "saco");
    }
    $("anuncio").textContent = "Espeto de " + minuscula(SITE.espetinhos[i].nome) + " no saquinho.";
    return true;
  }
  function tirarDoSaco(sabor) {
    const n = doSaco.map((p) => p.sabor).lastIndexOf(sabor);
    if (n < 0) return;
    retirar(doSaco.splice(n, 1)[0]);
    // Um espeto que estava sem lugar passa a aparecer
    const escondido = doSaco.find((p) => p.lugar < 0);
    if (escondido) {
      doSaco.splice(doSaco.indexOf(escondido), 1);
      porNoSaco(escondido.sabor);
    }
    $("anuncio").textContent = "Um espeto de " + minuscula(SITE.espetinhos[sabor].nome) + " saiu do saquinho.";
  }
  function desenharMontagem() {
    $("erroJantinha").textContent = "";
    $("montagem").classList.toggle("com-saco", doSaco.length > 0);
    $("escolhidos").hidden = !doPrato && !doSaco.length;
    $("fecharJantinha").hidden = !doPrato && !doSaco.length;
    $("noSaco").hidden = !doSaco.length;
    $("legendaJantinha").textContent = doPrato ? "Quer levar mais espetos?" : "Escolha o espeto da jantinha";
    $("avisoSaco").textContent = doPrato ? "A jantinha leva um espeto só. Os outros vão à parte, no saquinho." : "";
    const item = doPrato ? catalogo.get("j" + doPrato.sabor) : null;
    const tipo = doPrato ? tipoDe(SITE.espetinhos[doPrato.sabor]) : null;
    $("rotuloJantinha").textContent = "Na jantinha" + (tipo && tipo.noPedido ? " " + tipo.noPedido : "") + ":";
    $("espetoJantinha").textContent = doPrato
      ? minuscula(SITE.espetinhos[doPrato.sabor].nome) + (item.preco === null ? "" : ", " + reais(item.preco))
      : "escolha o espeto";
    $("trocarEspeto").hidden = !doPrato;
    if (modoSabores !== !!doPrato) {
      modoSabores = !!doPrato;
      desenharSabores();
    }
    const vezes = contarSaco();
    $("noSacoLista").innerHTML = [...vezes]
      .map(([i, q]) => {
        const nome = esc(minuscula(SITE.espetinhos[i].nome));
        return '<li><button class="escolhidos__item" type="button" data-tirar="' + i + '" aria-label="Tirar um espeto de ' + nome + ' do saquinho"><span>' + q + "x " + nome + '</span><span aria-hidden="true">×</span></button></li>';
      })
      .join("");
    const n = doSaco.length;
    const precos = [item ? item.preco : null].concat(doSaco.map((p) => lerPreco(SITE.espetinhos[p.sabor].preco)));
    const soma = precos.includes(null) ? "" : ": " + reais(precos.reduce((a, b) => a + b, 0));
    $("botaoJantinha").textContent = (n ? "Adicionar tudo" : "Adicionar jantinha") + soma;
  }
  function contarSaco() {
    const vezes = new Map();
    doSaco.forEach((p) => vezes.set(p.sabor, (vezes.get(p.sabor) || 0) + 1));
    return vezes;
  }
  $("opcoesJantinha").addEventListener("click", (e) => {
    const botao = e.target.closest("[data-espeto]");
    const i = botao ? Number(botao.dataset.espeto) : -1;
    if (!SITE.espetinhos[i]) return;
    const primeiro = !doPrato;
    if (primeiro) {
      if (!tipoDe(SITE.espetinhos[i])) return;
      porNoPrato(i);
    } else if (!porNoSaco(i)) return;
    desenharMontagem();
    if (primeiro) {
      // A lista mudou: mantém o foco no mesmo sabor e mostra o aviso do saquinho
      const mesmo = $("opcoesJantinha").querySelector('[data-espeto="' + i + '"]');
      if (mesmo) mesmo.focus({ preventScroll: true });
      $("campoEspetinhoJantinha").scrollIntoView({ block: "start" });
    }
  });
  $("trocarEspeto").addEventListener("click", () => {
    retirar(doPrato);
    doPrato = null;
    desenharMontagem();
    $("anuncio").textContent = "Escolha o novo espeto da jantinha.";
    $("opcoesJantinha").querySelector("button").focus({ preventScroll: true });
  });
  $("noSacoLista").addEventListener("click", (e) => {
    const botao = e.target.closest("[data-tirar]");
    if (!botao) return;
    const posicao = [...$("noSacoLista").children].indexOf(botao.closest("li"));
    tirarDoSaco(Number(botao.dataset.tirar));
    desenharMontagem();
    const restantes = $("noSacoLista").querySelectorAll("button");
    (restantes[Math.min(posicao, restantes.length - 1)] || $("trocarEspeto")).focus({ preventScroll: true });
  });
  desenharMontagem();
  let adicionadaEm = 0;
  $("formJantinha").addEventListener("submit", (e) => {
    e.preventDefault();
    if (!doPrato) {
      if (Date.now() - adicionadaEm < 800) return; // toque duplo
      $("erroJantinha").textContent = "Escolha o espeto que vai na jantinha.";
      $("opcoesJantinha").querySelector("button").focus();
      return;
    }
    const passou = [...contarSaco()].some(([i, q]) => (pedido.get("e" + i) || 0) + q > MAX_POR_ITEM);
    contarSaco().forEach((q, i) => mudar("e" + i, q, true));
    mudar("j" + doPrato.sabor, 1);
    adicionadaEm = Date.now();
    // Prato e saquinho ficam livres para montar outra
    retirar(doPrato);
    doSaco.forEach(retirar);
    doPrato = null;
    doSaco = [];
    desenharMontagem();
    if (passou) $("erroJantinha").textContent = "O pedido aceita até " + MAX_POR_ITEM + " espetos de cada sabor. O que passou disso ficou de fora.";
  });

  // ---------- Porções e bebidas ----------
  $("listaPorcoes").innerHTML = SITE.porcoes
    .map((p, i) =>
      '<li class="porcao' + (p.foto ? " porcao--foto" : " porcao--texto") + '">' +
      (p.foto ? '<div class="porcao__foto">' + tagFoto(p, "(min-width: 900px) 90vw, 70vw", "porcao__img") + "</div>" : "") +
      '<div class="porcao__linha"><div class="porcao__texto"><h3 class="item__nome">' + esc(p.nome) + "</h3>" + htmlDescricao(p.descricao) + "</div>" + htmlCompra("p" + i, p) + "</div></li>")
    .join("");
  $("listaPanquecas").innerHTML = SITE.panquecas.map((p, i) => htmlLinha("q" + i, p)).join("");
  $("listaAdicionais").innerHTML = SITE.adicionais.map((p, i) => htmlLinha("a" + i, p)).join("");
  // Listas longas: cada grupo abre e fecha
  $("listaBebidas").innerHTML = SITE.bebidas
    .map((g, n) =>
      '<details class="gaveta"' + (n === 0 ? " open" : "") + "><summary>" + esc(g.grupo) + '</summary><ul class="lista-menu">' +
      g.itens.map((b, i) => htmlLinha("b" + n + "." + i, b)).join("") + "</ul></details>")
    .join("");
  $("avisoIdade").hidden = !SITE.bebidas.some((g) => g.alcoolica);

  // ---------- Pedido (fica só na memória desta página) ----------
  const pedido = new Map(); // chave → quantidade
  const contar = () => [...pedido.values()].reduce((a, b) => a + b, 0);
  const textoContagem = (n) => n + (n === 1 ? " item" : " itens");

  // Total em centavos, ou null se algum item estiver sem preço
  function totalCentavos() {
    let soma = 0;
    for (const [chave, qtd] of pedido) {
      const preco = catalogo.get(chave).preco;
      if (preco === null) return null;
      soma += Math.round(preco * 100) * qtd;
    }
    return soma;
  }

  // quieto: vários itens de uma vez; só o último avisa as animações
  function mudar(chave, passo, quieto) {
    const item = catalogo.get(chave);
    if (!item) return;
    const antes = pedido.get(chave) || 0;
    const depois = Math.min(MAX_POR_ITEM, Math.max(0, antes + passo));
    if (depois) pedido.set(chave, depois);
    else pedido.delete(chave);

    if (depois === antes) $("anuncio").textContent = "O limite é de " + MAX_POR_ITEM + " por item.";
    else if (!depois) $("anuncio").textContent = item.nome + " saiu do pedido.";
    else $("anuncio").textContent = item.nome + ": " + depois + " no pedido.";
    desenharPedido();
    if (!quieto) document.dispatchEvent(new CustomEvent("pedido:mudou", { detail: { chave: chave, contagem: contar() } }));
  }

  // O pedido é sempre mostrado e enviado nesta ordem, com os títulos separados
  const GRUPOS = [["j", "Jantinha"], ["e", "Espetos à parte"], ["q", "Panquecas"], ["p", "Porções"], ["a", "Adicionais"], ["b", "Bebidas"]];
  const porGrupo = () =>
    GRUPOS.map(([letra, titulo]) => ({ titulo: titulo, itens: [...pedido].filter(([chave]) => chave[0] === letra) })).filter((g) => g.itens.length);
  const comTaxa = () => { const f = formaEscolhida(); return !!(f && f.pedeEndereco); };

  function desenharPedido() {
    const n = contar();
    $("comandaVazia").hidden = n > 0;
    $("formPedido").hidden = n === 0;
    $("avisoPedido").textContent = "";

    $("comandaItens").innerHTML = porGrupo().flatMap((g) => g.itens.map((it, n) => [it[0], it[1], n ? "" : g.titulo]))
      .map(([chave, qtd, grupo]) => {
        const item = catalogo.get(chave);
        const nome = esc(item.nome);
        const valor = item.preco === null ? "" : '<span class="preco">' + reais((Math.round(item.preco * 100) * qtd) / 100) + "</span>";
        return (
          '<li class="linha-pedido" data-chave="' + chave + '">' + (grupo ? '<span class="linha-pedido__grupo">' + grupo + "</span>" : "") + '<span class="linha-pedido__nome">' + nome + "</span>" + valor +
          '<div class="contador" role="group" aria-label="Quantidade de ' + nome + '">' +
          '<button type="button" data-acao="menos" aria-label="Tirar um"><span aria-hidden="true">−</span></button>' +
          '<span class="contador__numero">' + qtd + "</span>" +
          '<button type="button" data-acao="mais" aria-label="Pôr mais um"><span aria-hidden="true">+</span></button></div>' +
          '<button class="botao-texto" type="button" data-acao="remover" aria-label="Remover ' + nome + '">Remover</button></li>'
        );
      })
      .join("");

    const total = totalCentavos();
    $("comandaTotal").textContent = total === null ? "Valor a confirmar com a casa." : "Total: " + reais(total / 100) + (comTaxa() ? " + taxa de entrega" : "");
    $("comandaIdade").hidden = ![...pedido.keys()].some((c) => catalogo.get(c).alcoolica);

    // Quantidade ao lado de cada item do cardápio
    document.querySelectorAll("[data-qtd-de]").forEach((el) => {
      const qtd = pedido.get(el.dataset.qtdDe);
      el.innerHTML = qtd ? '<span aria-hidden="true">' + qtd + '</span><span class="so-leitor">' + qtd + " no pedido</span>" : "";
    });
    let jantinhas = 0;
    pedido.forEach((qtd, chave) => { if (chave[0] === "j") jantinhas += qtd; });
    $("qtdJantinha").textContent = jantinhas ? jantinhas + " no pedido" : "";

    $("barraContagem").textContent = textoContagem(n);
    atualizarBarra();
  }

  document.querySelector("main").addEventListener("click", (e) => {
    const botao = e.target.closest("[data-adicionar]");
    if (botao) mudar(botao.dataset.adicionar, 1);
  });

  $("comandaItens").addEventListener("click", (e) => {
    const botao = e.target.closest("[data-acao]");
    if (!botao) return;
    const linha = botao.closest("[data-chave]");
    const chave = linha.dataset.chave;
    const posicao = [...$("comandaItens").children].indexOf(linha);
    const acao = botao.dataset.acao;
    mudar(chave, acao === "mais" ? 1 : acao === "menos" ? -1 : -MAX_POR_ITEM);

    // A lista foi redesenhada: devolve o foco para o mesmo botão, ou para o vizinho
    const linhas = $("comandaItens").children;
    const mesma = [...linhas].find((l) => l.dataset.chave === chave);
    const alvo = mesma || linhas[Math.min(posicao, linhas.length - 1)];
    if (alvo) alvo.querySelector('[data-acao="' + acao + '"]').focus({ preventScroll: true });
    else $("tituloPedido").focus({ preventScroll: true });
  });

  $("limparPedido").addEventListener("click", () => {
    pedido.clear();
    $("formPedido").reset();
    encerrarBusca();
    mudarLocal(null);
    atualizarForma();
    desenharPedido();
    $("anuncio").textContent = "Pedido vazio.";
    $("tituloPedido").focus({ preventScroll: true });
    document.dispatchEvent(new CustomEvent("pedido:mudou", { detail: { chave: null, contagem: 0 } }));
  });

  // Barra fixa: só com item no pedido e com a comanda fora da tela
  let comandaVisivel = false;
  function atualizarBarra() {
    const mostrar = contar() > 0 && !comandaVisivel;
    $("barraPedido").hidden = !mostrar;
    document.body.classList.toggle("com-barra-pedido", mostrar);
  }
  new IntersectionObserver((entradas) => {
    comandaVisivel = entradas[entradas.length - 1].isIntersecting;
    atualizarBarra();
  }).observe($("pedido"));

  // ---------- Dados de quem pede ----------
  $("opcoesForma").innerHTML = SITE.formasDePedido
    .map((f, i) => htmlOpcao("forma", i, f.nome, f.aConfirmar ? ' <small class="opcao__nota">(a confirmar)</small>' : ""))
    .join("");
  const formaEscolhida = () => {
    const marcada = $("opcoesForma").querySelector("input:checked");
    // Só vale opção que existe no conteudo.js
    return marcada ? SITE.formasDePedido.find((f, i) => String(i) === marcada.value) : null;
  };
  function erro(campo, aviso, texto) {
    $(aviso).textContent = texto;
    if ($(campo).tagName === "INPUT") {
      if (texto) $(campo).setAttribute("aria-invalid", "true");
      else $(campo).removeAttribute("aria-invalid");
    }
    $(campo).classList.toggle("com-erro", !!texto);
  }
  function atualizarForma() {
    const forma = formaEscolhida();
    const entrega = !!(forma && forma.pedeEndereco);
    $("campoEndereco").hidden = !entrega;
    $("pEndereco").required = entrega && precisaEndereco();
    erro("campoForma", "erroForma", "");
    erro("pEndereco", "erroEndereco", "");
    if (contar()) desenharPedido();
  }
  $("opcoesForma").addEventListener("change", atualizarForma);
  const taxa = String(SITE.taxaEntrega || "A verificar.");
  $("taxaEntrega").textContent = taxa;

  // ---------- Localização da entrega ----------
  // Só é lida quando a pessoa toca no botão; fica na memória e vai na mensagem
  let local = null;  // { lat, lng, imprecisa }
  let busca = 0;     // número da busca atual: resposta de busca antiga é ignorada
  let relogio = 0;
  const precisaEndereco = () => !local || local.imprecisa;
  const linkLocal = () => "https://www.google.com/maps?q=" + local.lat + "," + local.lng;
  function encerrarBusca() { busca++; clearTimeout(relogio); relogio = 0; }
  function mudarLocal(novo, texto) {
    local = novo;
    $("localTexto").textContent = texto || "";
    $("localAcoes").hidden = !local;
    $("enderecoOpcional").hidden = precisaEndereco();
    $("pegarLocal").setAttribute("aria-label", local ? "Atualizar a minha localização" : "Usar a minha localização atual");
    $("pegarLocal").classList.toggle("alfinete--marcado", !!local);
    if (local) $("verLocal").href = linkLocal();
    else $("verLocal").removeAttribute("href");
    $("pEndereco").required = precisaEndereco() && !$("campoEndereco").hidden;
    erro("pEndereco", "erroEndereco", "");
  }
  // Se já havia uma localização boa, a falha ao atualizar não a apaga
  function falhouLocal(texto) {
    mudarLocal(local, local ? "Não deu para atualizar. Vale a localização anterior." : texto);
  }
  $("pegarLocal").addEventListener("click", () => {
    if (relogio) return;
    if (!navigator.geolocation) {
      falhouLocal("Este navegador não informa a localização. Escreva o endereço.");
      return;
    }
    const minha = ++busca;
    $("localTexto").textContent = "Buscando a sua localização… Se o navegador pedir, toque em permitir.";
    // Limite próprio: o do navegador não conta enquanto a permissão está aberta
    relogio = setTimeout(() => {
      if (minha !== busca) return;
      encerrarBusca();
      falhouLocal("A localização demorou demais. Tente de novo ou escreva o endereço.");
    }, 25000);
    navigator.geolocation.getCurrentPosition(
      (p) => {
        if (minha !== busca) return;
        encerrarBusca();
        const metros = Math.round(p.coords.accuracy);
        const imprecisa = !(metros <= 150);
        mudarLocal(
          { lat: p.coords.latitude.toFixed(6), lng: p.coords.longitude.toFixed(6), imprecisa: imprecisa },
          imprecisa
            ? "Localização incluída, mas com erro de cerca de " + metros.toLocaleString("pt-BR") + " m. Escreva também o endereço."
            : "Localização atual incluída no pedido."
        );
      },
      (e) => {
        if (minha !== busca) return;
        encerrarBusca();
        falhouLocal(e.code === 1
          ? "A localização não foi permitida. Escreva o endereço."
          : "Não deu para achar a sua localização. Escreva o endereço.");
      },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 }
    );
  });
  $("tirarLocal").addEventListener("click", () => { encerrarBusca(); mudarLocal(null, "Localização retirada."); $("pegarLocal").focus({ preventScroll: true }); });
  $("pNome").addEventListener("input", () => erro("pNome", "erroNome", ""));
  $("pEndereco").addEventListener("input", () => erro("pEndereco", "erroEndereco", ""));

  // Tira caracteres de controle, invisíveis e de inversão de texto, e corta no limite
  // (por caractere inteiro, para não quebrar emoji e travar o encodeURIComponent)
  function limpar(texto, max, comLinhas) {
    const limpo = String(texto)
      .replace(/\r\n?/g, "\n")
      .replace(comLinhas ? /[\u0000-\u0009\u000b-\u001f\u007f-\u009f\u2028-\u202e\u2066-\u2069]/g : /[\u0000-\u001f\u007f-\u009f\u2028-\u202e\u2066-\u2069]/g, " ")
      .replace(/[\u061c\u200b\u200e\u200f\u2060\ufeff]/g, "")
      .replace(/\n\s*\n\s*\n/g, "\n\n")
      .replace(/[\ud800-\udfff]/gu, "")
      .trim();
    return Array.from(limpo).slice(0, max).join("").trim();
  }

  // Confere os campos e devolve o texto da mensagem, ou null se faltar algo
  function montarMensagem() {
    if (!contar()) return null;
    const nome = limpar($("pNome").value, 80);
    const forma = formaEscolhida();
    const endereco = limpar($("pEndereco").value, 160);
    const obs = limpar($("pObs").value, 300, true);
    const faltaEndereco = !!(forma && forma.pedeEndereco && !endereco && precisaEndereco());

    erro("pNome", "erroNome", nome ? "" : "Escreva o seu nome.");
    erro("campoForma", "erroForma", forma ? "" : "Escolha como você quer receber.");
    erro("pEndereco", "erroEndereco", faltaEndereco ? (local ? "Escreva também o endereço: a localização está imprecisa." : "Escreva o endereço ou toque no alfinete.") : "");
    if (!nome) { $("pNome").focus(); return null; }
    if (!forma) { $("opcoesForma").querySelector("input").focus(); return null; }
    if (faltaEndereco) { $("pEndereco").focus(); return null; }

    const total = totalCentavos();
    const valor = (item, qtd) => (item.preco === null ? "" : " – " + reais((Math.round(item.preco * 100) * qtd) / 100));
    const linhas = ["*PEDIDO – " + String(SITE.nome).toUpperCase() + "*"];
    porGrupo().forEach((g) => {
      linhas.push("", "*" + g.titulo + "*");
      g.itens.forEach(([chave, qtd]) => {
        const item = catalogo.get(chave);
        linhas.push("▪️ " + qtd + "x " + item.nome + valor(item, qtd));
      });
    });
    linhas.push("", "*Total:* " + (total === null ? "a confirmar" : reais(total / 100) + (forma.pedeEndereco ? " + taxa de entrega" : "")));
    linhas.push("", "*Nome:* " + nome, "*Receber:* " + forma.nome);
    if (forma.pedeEndereco) {
      if (endereco) linhas.push("*Endereço:* " + endereco);
      if (local) linhas.push("📍 *Localização:* " + linkLocal());
      linhas.push("*Taxa de entrega:* " + taxa.replace(/\.$/, ""));
    }
    if (obs) linhas.push("", "*Observação:* " + obs);
    return linhas.join("\n");
  }

  // O aviso fica logo abaixo do botão; se estiver fora da tela, a página rola até ele
  function avisar(texto) {
    $("avisoPedido").textContent = texto;
    $("avisoPedido").scrollIntoView({ block: "nearest" });
  }
  $("formPedido").addEventListener("submit", (e) => {
    e.preventDefault();
    $("avisoPedido").textContent = "";
    const mensagem = montarMensagem();
    if (!mensagem) return;
    if (!whatsPronto()) {
      avisar("O pedido não foi enviado: falta o WhatsApp da casa.");
      return;
    }
    const link = linkWhats(mensagem);
    if (link.length > MAX_LINK) {
      avisar("O pedido ficou longo demais para o WhatsApp. Encurte a observação ou tire algum item.");
      return;
    }
    // Abre no próprio clique, para o navegador não bloquear
    window.open(link, "_blank", "noopener,noreferrer");
    avisar("Confira a mensagem no WhatsApp e toque em enviar.");
  });

  // ---------- Horário ----------
  const DIAS = ["domingo", "segunda", "terça", "quarta", "quinta", "sexta", "sábado"];
  const hoje = DIAS[new Date().getDay()];
  $("listaHorarios").innerHTML = SITE.horarios
    .map((h) => {
      const ehHoje = String(h.dia).toLowerCase().startsWith(hoje);
      return (
        '<div class="dia' + (ehHoje ? " dia--hoje" : "") + '"><dt>' + esc(h.dia) + (ehHoje ? '<span class="dia__hoje">, hoje</span>' : "") +
        "</dt><dd>" + esc(h.horas) + "</dd></div>"
      );
    })
    .join("");

  // ---------- Onde fica ----------
  function ligarRede(classe, endereco) {
    document.querySelectorAll(classe).forEach((a) => {
      if (endereco) a.href = endereco;
      a.hidden = !endereco;
    });
  }
  const ig = String(SITE.instagram || "").trim().replace(/^@/, "");
  ligarRede(".js-instagram", /^[A-Za-z0-9._]{1,30}$/.test(ig) ? "https://www.instagram.com/" + ig : "");
  const fb = String(SITE.facebook || "").trim();
  ligarRede(".js-facebook", /^https:\/\/(www\.|m\.)?facebook\.com\/[^\s]+$/.test(fb) ? fb : "");
  // Mapa do Google: só carrega com endereço definido e com o aceite (LGPD)
  function atualizarMapa() {
    const busca = encodeURIComponent(SITE.mapaBusca || "");
    const permitido = !!busca && window.CookiesDeck.mapaPermitido();
    let iframe = $("mapa").querySelector("iframe");
    $("mapaAcoes").hidden = !busca;
    if (!busca) $("mapaTexto").textContent = "O mapa aparece aqui quando o endereço for definido.";
    else $("abrirMaps").href = "https://www.google.com/maps/search/?api=1&query=" + busca;
    if (permitido && !iframe) {
      iframe = document.createElement("iframe");
      iframe.title = "Mapa: " + SITE.nome;
      iframe.loading = "lazy";
      iframe.referrerPolicy = "strict-origin-when-cross-origin";
      iframe.src = "https://www.google.com/maps?q=" + busca + "&output=embed";
      $("mapa").appendChild(iframe);
    } else if (!permitido && iframe) {
      iframe.remove();
    }
    $("mapaBloqueio").hidden = permitido;
  }
  $("carregarMapa").addEventListener("click", () => window.CookiesDeck.permitirMapa());
  document.addEventListener("cookies:mudou", atualizarMapa);
  atualizarMapa();

  // ---------- Topo e menu do celular ----------
  // A placa pequena do topo só aparece depois que a placa grande sai da tela
  new IntersectionObserver((entradas) => {
    document.body.classList.toggle("passou-placa", !entradas[entradas.length - 1].isIntersecting);
  }).observe(document.querySelector(".fachada__placa"));

  const menu = $("menu");
  const botaoMenu = $("menuBotao");
  function abrirMenu(aberto) {
    menu.classList.toggle("aberta", aberto);
    botaoMenu.setAttribute("aria-expanded", String(aberto));
    botaoMenu.textContent = aberto ? "Fechar" : "Menu";
  }
  botaoMenu.addEventListener("click", () => abrirMenu(!menu.classList.contains("aberta")));
  menu.addEventListener("click", (e) => { if (e.target.closest("a")) abrirMenu(false); });
  document.addEventListener("click", (e) => { if (!e.target.closest("#barraTopo")) abrirMenu(false); });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && menu.classList.contains("aberta")) { abrirMenu(false); botaoMenu.focus(); }
  });

  desenharPedido();
})();
