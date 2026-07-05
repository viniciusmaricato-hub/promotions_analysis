/* BetoAI — Ofertas landing: paginated feed (3 per page, prev/next + page numbers,
   page-size dropdown). Offers are fetched from the Promotions Monitor API
   (js/api.js + js/config.js) with server-side pagination; when the API is
   unreachable or no key is configured, the feed falls back to this bundled
   sample data from the design handoff. */

const SAMPLE_OFFERS = [
  {
    op: "Betano", initial: "B", type: "Odds Turbinadas",
    reward: "Odds turbinadas até 10.0",
    detail: "Super odds em Brasil x Argentina, mercado vencedor da partida, limitadas a R$ 20 por conta.",
    cost: "Aposte R$ 20 para liberar", costFree: false,
    rollover: null, termsUnknown: false,
    expiry: "Só hoje", postedShort: "hoje", url: "#"
  },
  {
    op: "KTO", initial: "K", type: "Sem Depósito",
    reward: "R$ 50 em freebet no cadastro",
    detail: "Crédito de freebet liberado ao concluir o cadastro e a verificação de identidade. Sem depósito inicial.",
    cost: "Sem depósito", costFree: true,
    rollover: null, termsUnknown: true,
    expiry: null, postedShort: "3 jul", url: "#"
  },
  {
    op: "Blaze", initial: "B", type: "Bônus de Depósito",
    reward: "Dobro do 1º depósito até R$ 1.000",
    detail: "Bônus de 100% sobre o primeiro depósito para novos jogadores com conta verificada.",
    cost: "Depósito mín. R$ 40", costFree: false,
    rollover: "35x rollover", termsUnknown: false,
    expiry: null, postedShort: "2 jul", url: "#"
  },
  {
    op: "Bet7k", initial: "B7", type: "Sem Depósito",
    reward: "R$ 20 grátis no cadastro",
    detail: "Crédito liberado após verificação de identidade e reconhecimento facial. Apenas novas contas.",
    cost: "Sem depósito", costFree: true,
    rollover: null, termsUnknown: true,
    expiry: null, postedShort: "2 jul", url: "#"
  },
  {
    op: "Brazino777", initial: "Bz", type: "Rodadas Grátis",
    reward: "Até 400 Rodadas Grátis",
    detail: "300 giros de boas-vindas + 100 em Gates of Brazino com o código INSTAGRAM100. Exige verificação de identidade.",
    cost: "Depósito obrigatório", costFree: false,
    rollover: "30x rollover", termsUnknown: false,
    expiry: "Termina 3 set", postedShort: "1 jul", url: "#"
  },
  {
    op: "Estrela Bet", initial: "E", type: "Cashback",
    reward: "Cashback de 20% até R$ 500",
    detail: "Receba 20% das perdas líquidas da semana de volta, creditado toda segunda-feira.",
    cost: "Depósito obrigatório", costFree: false,
    rollover: "5x rollover", termsUnknown: false,
    expiry: "Toda segunda", postedShort: "30 jun", url: "#"
  },
  {
    op: "Sportingbet", initial: "S", type: "Freebet",
    reward: "R$ 10 em freebet por vitória do Brasil",
    detail: "Aposte R$ 50 em Brasil campeão da Copa e ganhe R$ 10 em freebet a cada vitória da seleção.",
    cost: "Aposte R$ 50 para liberar", costFree: false,
    rollover: null, termsUnknown: true,
    expiry: "Em dias de jogo do Brasil", postedShort: "29 jun", url: "#"
  },
  {
    op: "Superbet", initial: "Sb", type: "Torneio",
    reward: "R$ 300 mil em prêmios",
    detail: "Torneio de slots com ranking semanal: cada R$ 1 apostado soma 1 ponto no placar geral.",
    cost: "Depósito mín. R$ 30", costFree: false,
    rollover: null, termsUnknown: true,
    expiry: "Termina 15 jul", postedShort: "28 jun", url: "#"
  },
  {
    op: "Cassino Pix", initial: "C", type: "Rodadas Grátis",
    reward: "100 rodadas em Fortune Tiger",
    detail: "Rodadas creditadas em até 24h após o primeiro depósito via Pix confirmado.",
    cost: "Depósito mín. R$ 25", costFree: false,
    rollover: "40x rollover", termsUnknown: false,
    expiry: "Termina 10 jul", postedShort: "27 jun", url: "#"
  },
  {
    op: "Parimatch", initial: "P", type: "Indicação",
    reward: "R$ 30 por amigo indicado",
    detail: "Convide amigos pelo seu link; o bônus cai quando o indicado faz a primeira aposta.",
    cost: "Sem depósito", costFree: true,
    rollover: null, termsUnknown: true,
    expiry: null, postedShort: "26 jun", url: "#"
  }
];

const PAGE_SIZE_OPTIONS = [3, 5, 10];

const state = { pageIndex: 0, pageSize: 3, apiDown: false };

const feedEl = document.getElementById("feed");
const pagerEl = document.getElementById("pager");
const rangeEl = document.getElementById("pager-range");
const statusEl = document.getElementById("feed-status");
const sizeButton = document.getElementById("page-size-button");
const sizeLabel = document.getElementById("page-size-label");
const sizeMenu = document.getElementById("page-size-menu");

/* Fetch one page from the API (server-side pagination). Once the API fails,
   stay on the sample data for the rest of the session instead of retrying
   on every page turn. */
async function getPage(pageIndex, pageSize) {
  if (!state.apiDown) {
    try {
      const { offers, total } = await window.BetoApi.fetchPromotions({ page: pageIndex + 1, pageSize });
      return { offers, total };
    } catch (err) {
      console.warn("Falha ao buscar promoções na API; usando dados de exemplo.", err);
      state.apiDown = true;
    }
  }
  const start = pageIndex * pageSize;
  return { offers: SAMPLE_OFFERS.slice(start, start + pageSize), total: SAMPLE_OFFERS.length };
}

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text != null) node.textContent = text;
  return node;
}

function renderCard(offer) {
  const card = el("article", "offer-card");

  const top = el("div", "offer-card__top");
  top.append(
    el("div", "offer-card__avatar", offer.initial),
    el("div", "offer-card__operator", offer.op),
    el("div", "offer-card__type", offer.type)
  );

  const badges = el("div", "offer-card__badges");
  badges.append(el("div", offer.costFree ? "badge badge--cost badge--cost-free" : "badge badge--cost", offer.cost));
  if (offer.rollover) badges.append(el("div", "badge badge--rollover", offer.rollover));
  if (offer.termsUnknown) badges.append(el("div", "badge badge--unknown", "Termos não divulgados"));
  if (offer.expiry) badges.append(el("div", "badge badge--expiry", offer.expiry));

  const footer = el("div", "offer-card__footer");
  const cta = el("a", "offer-card__cta");
  cta.href = offer.url;
  cta.append("Ver oferta ", el("span", "offer-card__cta-arrow", "→"));
  footer.append(el("div", "offer-card__posted", offer.postedShort), cta);

  card.append(
    top,
    el("h2", "offer-card__reward", offer.reward),
    el("p", "offer-card__detail", offer.detail),
    badges,
    footer
  );
  return card;
}

let renderSeq = 0;

async function render() {
  const seq = ++renderSeq;
  const { offers, total } = await getPage(state.pageIndex, state.pageSize);
  if (seq !== renderSeq) return; // a newer page request superseded this one

  const totalPages = Math.max(1, Math.ceil(total / state.pageSize));
  if (state.pageIndex > totalPages - 1) {
    state.pageIndex = totalPages - 1;
    return render();
  }
  const start = state.pageIndex * state.pageSize;

  feedEl.replaceChildren(...offers.map(renderCard));
  rangeEl.textContent = `${start + 1}–${Math.min(total, start + offers.length)} de ${total}`;
  sizeLabel.textContent = `${state.pageSize} por página`;
  statusEl.hidden = !state.apiDown;

  const prev = el("button", "pager__nav", "‹");
  prev.type = "button";
  prev.disabled = state.pageIndex === 0;
  prev.setAttribute("aria-label", "Página anterior");
  prev.addEventListener("click", () => { state.pageIndex -= 1; render(); });

  const next = el("button", "pager__nav", "›");
  next.type = "button";
  next.disabled = state.pageIndex === totalPages - 1;
  next.setAttribute("aria-label", "Próxima página");
  next.addEventListener("click", () => { state.pageIndex += 1; render(); });

  const pages = Array.from({ length: totalPages }, (_, n) => {
    const page = el("button", "pager__page", String(n + 1));
    page.type = "button";
    page.setAttribute("aria-label", `Página ${n + 1}`);
    if (n === state.pageIndex) page.setAttribute("aria-current", "page");
    page.addEventListener("click", () => { state.pageIndex = n; render(); });
    return page;
  });

  pagerEl.replaceChildren(prev, ...pages, next);
}

function renderSizeMenu() {
  sizeMenu.replaceChildren(...PAGE_SIZE_OPTIONS.map((n) => {
    const option = el("button", "page-size__option", `${n} por página`);
    option.type = "button";
    option.setAttribute("role", "option");
    option.setAttribute("aria-selected", String(n === state.pageSize));
    option.addEventListener("click", () => {
      state.pageSize = n;
      state.pageIndex = 0;
      closeSizeMenu();
      render();
    });
    return option;
  }));
}

function openSizeMenu() {
  renderSizeMenu();
  sizeMenu.hidden = false;
  sizeButton.setAttribute("aria-expanded", "true");
}

function closeSizeMenu() {
  sizeMenu.hidden = true;
  sizeButton.setAttribute("aria-expanded", "false");
}

sizeButton.addEventListener("click", () => {
  sizeMenu.hidden ? openSizeMenu() : closeSizeMenu();
});

document.addEventListener("click", (e) => {
  if (!sizeMenu.hidden && !e.target.closest(".page-size")) closeSizeMenu();
});

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") closeSizeMenu();
});

render();
