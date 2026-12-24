/* =====================================================================
   CONTEÚDO DO SITE DA DECK PETISCARIA
   ---------------------------------------------------------------------
   Este é o ÚNICO arquivo que precisa ser mexido no dia a dia.
   Troque o que está entre aspas, salve e publique de novo.

   Dicas:
   - Mantenha as aspas "..." e a vírgula no fim de cada linha.
   - Para incluir um item, copie um bloco { ... }, cole logo abaixo e
     troque os textos. Para tirar um item, apague o bloco inteiro.
   - PREÇO: escreva só o número, com ponto nos centavos.
       preco: 12        aparece como R$ 12,00
       preco: 12.5      aparece como R$ 12,50
       preco: null      não mostra preço nenhum
     O total do pedido só aparece quando todos os itens escolhidos
     tiverem preço.
   - FOTO: coloque o arquivo na pasta img/ e escreva o caminho,
     por exemplo  foto: "img/coracao.jpg".
     Use sempre foto do próprio item. Sem foto, deixe  foto: "".
     (Nome sem ponto, como "frango", é das fotos que já vieram no site,
     na pasta img/fotos.)
   - O que está marcado com  // PROVISÓRIO  ainda precisa do dado real.
   ===================================================================== */

const SITE = {
  // ---------- Dados da casa ----------
  nome: "Deck Petiscaria",
  cidade: "Rondonópolis – MT, 78714-257",
  endereco: "R. Irmã Bernarda, 203 – Jardim Santa Fé",
  // Endereço completo para o mapa. Vazio = o mapa e o aviso de cookies não aparecem.
  mapaBusca: "R. Irmã Bernarda, 203, Jardim Santa Fé, Rondonópolis - MT, 78714-257",

  // WhatsApp: só números, começando com 55 e o DDD (ex.: "55" + DDD + número).
  // Vazio ou fora do formato = os botões mostram "WhatsApp a definir" e não abrem conversa.
  whatsapp: "5566997226414",

  // Redes sociais. Vazio = não aparece
  instagram: "deckpetiscaria1",        // sem @
  facebook: "https://www.facebook.com/share/1AGcMG83DT/",   // endereço completo

  // ---------- Dados legais (aparecem na Política de Privacidade) ----------
  razaoSocial: "Razão social a definir",   // PROVISÓRIO
  cnpj: "a definir",                       // PROVISÓRIO
  emailPrivacidade: "",                    // PROVISÓRIO: e-mail para pedidos sobre dados
  politicaAtualizadaEm: "24/12/2026",

  // ---------- Abertura ----------
  titulo: "Espetinho na brasa e jantinha",
  subtitulo: "Monte o pedido aqui e envie pelo WhatsApp da casa.",

  // ---------- Cardápio ----------
  // Copiado do cardápio da casa em 24/12/2026.
  //
  // tamanhos: use no lugar de preco quando o item tem mais de um tamanho:
  //   tamanhos: [{ nome: "Meia", preco: 20 }, { nome: "Inteira", preco: 30 }]

  // jantinha: tipo de jantinha em que o espeto entra (ver "tipos" logo abaixo).
  //   "" = o espeto só é vendido à parte.
  // espeto: recorte que cai no prato e no saquinho (img/prato/espeto-<nome>-560.webp e -1120.webp).
  // fotoDescricao: o que a foto mostra, para quem usa leitor de tela.
  espetinhos: [
    { nome: "Carne", preco: 14, jantinha: "simples", espeto: "carne", foto: "carne-brasa", fotoDescricao: "Espetos de carne assando sobre o carvão" },
    { nome: "Filé de frango", preco: 14, jantinha: "simples", espeto: "file-de-frango", foto: "frango", fotoDescricao: "Espetos de frango assando na churrasqueira" },
    { nome: "Linguiça toscana", preco: 14, jantinha: "simples", espeto: "linguica", foto: "linguica", fotoDescricao: "Linguiças douradas na grelha" },
    { nome: "Linguiça apimentada", preco: 14, jantinha: "simples", espeto: "linguica", foto: "linguica", fotoDescricao: "Linguiças douradas na grelha" },
    { nome: "Linguiça de frango com pequi", preco: 14, jantinha: "simples", espeto: "linguica", foto: "linguica", fotoDescricao: "Linguiças douradas na grelha" },
    { nome: "Linguiça mista com pimenta", preco: 14, jantinha: "simples", espeto: "linguica", foto: "linguica", fotoDescricao: "Linguiças douradas na grelha" },
    { nome: "Calabresa", preco: 14, jantinha: "simples", espeto: "calabresa", foto: "calabresa", fotoDescricao: "Calabresa assada no espeto" },
    { nome: "Kafta com queijo", preco: 14, jantinha: "simples", espeto: "kafta", foto: "espeto-carvao", fotoDescricao: "Espeto de kafta sobre o carvão aceso" },
    { nome: "Kafta com pimenta", preco: 14, jantinha: "simples", espeto: "kafta", foto: "espeto-carvao", fotoDescricao: "Espeto de kafta sobre o carvão aceso" },
    { nome: "Lombinho de porco", preco: 14, jantinha: "especial", espeto: "lombinho", foto: "lombinho", fotoDescricao: "Espetos de lombo em cubos sobre tábua de madeira" },
    { nome: "Queijo", preco: 14, jantinha: "especial", espeto: "queijo-coalho", foto: "queijo-coalho", fotoDescricao: "Espeto de queijo dourado na brasa" },
    { nome: "Coração de frango", preco: 16, jantinha: "especial", espeto: "coracao", foto: "coracao", fotoDescricao: "Espeto de coração de frango" },
    { nome: "Medalhão de frango", preco: 16, jantinha: "especial", espeto: "medalhao", foto: "medalhao-de-frango", fotoDescricao: "Medalhões de frango enrolados no bacon" },
    { nome: "Medalhão de carne", preco: 14, jantinha: "especial", espeto: "medalhao-de-carne", foto: "medalhao-de-carne", fotoDescricao: "Medalhões de carne enrolados no bacon" },
    { nome: "Meio da asa", preco: 16, jantinha: "especial", espeto: "meio-da-asa", foto: "meio-da-asa", fotoDescricao: "Espeto de meio da asa dourado" },
    { nome: "Pão de alho", preco: 16, jantinha: "", espeto: "pao-de-alho", foto: "pao-de-alho-espeto", fotoDescricao: "Pão de alho assado na brasa" },
    { nome: "Cupim na mostarda", preco: 27, jantinha: "costela-cupim", espeto: "cupim", foto: "cupim", fotoDescricao: "Espetos de carne caramelizada" },
    { nome: "Costela", preco: 27, jantinha: "costela-cupim", espeto: "costela", foto: "costela", fotoDescricao: "Espetos de carne bem assada" },
    { nome: "Picanha", preco: 32, jantinha: "picanha", espeto: "picanha", foto: "picanha", fotoDescricao: "Espeto de picanha com a capa de gordura dourada" },
  ],

  // A jantinha leva um espeto só, à escolha. Os outros vão à parte, no
  // saquinho, e cada um entra no pedido com o próprio preço.
  jantinha: {
    nome: "Jantinha",
    acompanha: ["arroz", "salada", "mandioca cozida", "purê de batata", "farofa"],
    // noPedido: como o tipo aparece no nome do item ("Jantinha especial com espeto de...")
    tipos: [
      { id: "simples", nome: "Simples", noPedido: "simples", preco: 25 },
      { id: "especial", nome: "Especial", noPedido: "especial", preco: 27 },
      { id: "costela-cupim", nome: "Costela ou cupim", noPedido: "", preco: 37 },
      { id: "picanha", nome: "Picanha", noPedido: "", preco: 42 },
    ],
  },

  panquecas: [
    { nome: "Jantinha de panqueca", descricao: "Arroz, panqueca, salada, batata palha e molho branco.", preco: 27 },
    { nome: "Panqueca simples", descricao: "Molho e batata palha.", preco: 20 },
  ],

  porcoes: [
    {
      nome: "Batata especial",
      foto: "batata-especial",
      fotoDescricao: "Batata frita coberta com queijo cheddar e bacon",
      tamanhos: [{ nome: "Meia", preco: 35 }, { nome: "Inteira", preco: 45 }],
    },
    {
      nome: "Frango a passarinho",
      foto: "frango-a-passarinho",
      fotoDescricao: "Travessa de frango frito com mandioca e batata",
      preco: 45,
    },
    {
      nome: "Batata simples",
      foto: "batata",
      fotoDescricao: "Cesta de batata frita sobre mesa de madeira",
      tamanhos: [{ nome: "Meia", preco: 25 }, { nome: "Inteira", preco: 35 }],
    },
    {
      nome: "Mandioca frita",
      foto: "mandioca-frita",
      fotoDescricao: "Pedaços de mandioca frita no prato",
      tamanhos: [{ nome: "Meia", preco: 20 }, { nome: "Inteira", preco: 28 }],
    },
    { nome: "Calabresa acebolada", tamanhos: [{ nome: "Meia", preco: 20 }, { nome: "Inteira", preco: 30 }] },
    { nome: "Porção mista", descricao: "Calabresa, batata frita e mandioca frita.", preco: 45 },
    { nome: "Acréscimo de bacon", preco: 5 },
    { nome: "Acréscimo de queijo", preco: 5 },
  ],

  adicionais: [
    { nome: "Arroz", tamanhos: [{ nome: "Meia", preco: 6 }, { nome: "Inteira", preco: 12 }] },
    { nome: "Purê de batata", tamanhos: [{ nome: "Meia", preco: 6 }, { nome: "Inteira", preco: 12 }] },
    { nome: "Farofa", tamanhos: [{ nome: "Meia", preco: 6 }, { nome: "Inteira", preco: 12 }] },
    { nome: "Salada", tamanhos: [{ nome: "Meia", preco: 6 }, { nome: "Inteira", preco: 12 }] },
    { nome: "Vinagrete", tamanhos: [{ nome: "Meia", preco: 6 }, { nome: "Inteira", preco: 12 }] },
    { nome: "Mandioca", tamanhos: [{ nome: "Meia", preco: 6 }, { nome: "Inteira", preco: 12 }] },
  ],

  // alcoolica: true  mostra "Venda proibida para menores de 18 anos".
  bebidas: [
    {
      grupo: "Cervejas",
      alcoolica: true,
      itens: [
        { nome: "Skol lata", preco: 5 },
        { nome: "Brahma Chopp lata", preco: 5 },
        { nome: "Brahma Duplo Malte lata", preco: 5 },
        { nome: "Itaipava lata", preco: 5 },
        { nome: "Petra lata", preco: 5 },
        { nome: "Império lata", preco: 5 },
        { nome: "Heineken long neck", preco: 11 },
        { nome: "Heineken Zero long neck", preco: 11 },
        { nome: "Budweiser long neck", preco: 9 },
        { nome: "Império long neck", preco: 8 },
        { nome: "Stella long neck", preco: 11 },
        { nome: "Heineken 600 ml", preco: 20 },
        { nome: "Original 600 ml", preco: 16 },
        { nome: "Império 600 ml", preco: 14 },
        { nome: "Skol 600 ml", preco: 14 },
        { nome: "Stella 600 ml", preco: 16 },
        { nome: "Spaten 600 ml", preco: 16 },
        { nome: "Brahma Chopp 600 ml", preco: 15 },
        { nome: "Brahma Duplo Malte 600 ml", preco: 13 },
        { nome: "Petra 600 ml", preco: 12 },
        { nome: "Itaipava 600 ml", preco: 12 },
      ],
    },
    {
      grupo: "Refrigerantes",
      itens: [
        { nome: "Coca-Cola lata", preco: 6 },
        { nome: "Coca-Cola Zero lata", preco: 6 },
        { nome: "Fanta lata", preco: 6 },
        { nome: "Fanta Uva lata", preco: 6 },
        { nome: "Sprite lata", preco: 6 },
        { nome: "Guaraná Antarctica lata", preco: 6 },
        { nome: "Coca-Cola 500 ml", preco: 8 },
        { nome: "Fanta 500 ml", preco: 8 },
        { nome: "Tubaína 600 ml", preco: 8 },
        { nome: "Coca-Cola 1 litro", preco: 12 },
        { nome: "Fanta 1 litro", preco: 12 },
        { nome: "Guaraná Antarctica 1 litro", preco: 12 },
        { nome: "Coca-Cola 1,5 litro", preco: 15 },
        { nome: "Coca-Cola Zero 1,5 litro", preco: 15 },
        { nome: "Fanta 1,5 litro", preco: 15 },
        { nome: "Guaraná Antarctica 1,5 litro", preco: 15 },
        { nome: "Coca-Cola 2 litros", preco: 18 },
        { nome: "Fanta 2 litros", preco: 17 },
        { nome: "Fanta Uva 2 litros", preco: 17 },
        { nome: "Guaraná Antarctica 2 litros", preco: 17 },
        { nome: "Kitubaína 2 litros", preco: 17 },
      ],
    },
    {
      grupo: "Sucos",
      itens: [
        { nome: "Suco de maracujá", tamanhos: [{ nome: "Copo 400 ml", preco: 9 }, { nome: "Jarra 800 ml", preco: 16 }] },
        { nome: "Suco de acerola", tamanhos: [{ nome: "Copo 400 ml", preco: 9 }, { nome: "Jarra 800 ml", preco: 16 }] },
        { nome: "Suco de abacaxi com hortelã", tamanhos: [{ nome: "Copo 400 ml", preco: 9 }, { nome: "Jarra 800 ml", preco: 16 }] },
        { nome: "Suco de caju", tamanhos: [{ nome: "Copo 400 ml", preco: 9 }, { nome: "Jarra 800 ml", preco: 16 }] },
        { nome: "Acréscimo de leite no suco", preco: 4 },
      ],
    },
    {
      grupo: "Água e tônica",
      itens: [
        { nome: "Água sem gás", preco: 5 },
        { nome: "Água com gás", preco: 5 },
        { nome: "H2OH!", preco: 7 },
        { nome: "Água tônica", preco: 6 },
        { nome: "Schweppes Citrus", preco: 7 },
      ],
    },
  ],

  // ---------- Como o cliente recebe o pedido ----------
  // pedeEndereco: true  mostra o campo de endereço.
  // aConfirmar: true    mostra "(a confirmar)" ao lado. Apague quando for certo.
  // Se a casa não faz entrega, apague a linha da entrega.
  formasDePedido: [
    { nome: "Retirar no balcão", aConfirmar: true },                     // PROVISÓRIO
    { nome: "Comer na casa" },
    { nome: "Entrega", pedeEndereco: true },
  ],
  taxaEntrega: "A verificar, de acordo com o endereço.",

  // ---------- Horário ----------
  // Uma linha por dia. Exemplo:  { dia: "Sexta-feira", horas: "18h às 23h" }
  // Quando for o real, troque para  horarioAConfirmar: false
  horarioAConfirmar: false,
  horarios: [
    { dia: "Segunda-feira", horas: "Fechado" },
    { dia: "Terça-feira", horas: "Fechado" },
    { dia: "Quarta-feira", horas: "18h às 23h" },
    { dia: "Quinta-feira", horas: "18h às 23h" },
    { dia: "Sexta-feira", horas: "18h às 23h" },
    { dia: "Sábado", horas: "18h às 23h" },
    { dia: "Domingo", horas: "18h às 23h" },
  ],
};
