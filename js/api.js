/* Promotions Monitor API client.
   GET {apiBaseUrl}/promotions?page&pageSize[&confidenceScore] with X-Api-Key
   → { promotions: [...], total, page, pageSize }, promotion fields in
   camelCase (operator, platform, postDate, promoType, offerDetails,
   minDeposit, rewardValue, wageringRequirement, expiryDate, requiresDeposit,
   sourceUrl, rawPostText, confidenceScore). Maps each promotion to the
   offer-card model used by app.js. */

(function () {
  const MONTHS_PT = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];

  // promoType arrives in English for older prompt versions.
  const TYPE_LABELS = {
    "Free Spins": "Rodadas Grátis",
    "No Deposit": "Sem Depósito",
    "No Deposit Bonus": "Sem Depósito",
    "Deposit Bonus": "Bônus de Depósito",
    "Free Bet": "Freebet",
    "Freebet": "Freebet",
    "Cashback": "Cashback",
    "Tournament": "Torneio",
    "Referral": "Indicação",
    "Odds Boost": "Odds Turbinadas",
    "Other": "Oferta"
  };

  function shortDate(iso) {
    if (!iso) return null;
    const date = new Date(iso);
    if (Number.isNaN(date.getTime())) return null;
    const today = new Date();
    const sameDay = (a, b) => a.getDate() === b.getDate() && a.getMonth() === b.getMonth() && a.getFullYear() === b.getFullYear();
    if (sameDay(date, today)) return "hoje";
    const yesterday = new Date(today);
    yesterday.setDate(today.getDate() - 1);
    if (sameDay(date, yesterday)) return "ontem";
    return `${date.getDate()} ${MONTHS_PT[date.getMonth()]}`;
  }

  function initialFor(operator) {
    const words = (operator || "?").trim().split(/\s+/);
    if (words.length > 1) return (words[0][0] + words[1][0]).toUpperCase();
    const word = words[0];
    const digit = word.slice(1).match(/\d/);
    return digit ? (word[0] + digit[0]).toUpperCase() : word[0].toUpperCase();
  }

  function truncate(text, max) {
    if (!text) return null;
    const clean = text.replace(/\s+/g, " ").trim();
    return clean.length > max ? clean.slice(0, max - 1).trimEnd() + "…" : clean;
  }

  function money(value) {
    const num = Number(value);
    return Number.isFinite(num) ? `R$ ${num.toLocaleString("pt-BR")}` : String(value);
  }

  function rolloverLabel(wagering) {
    if (wagering == null) return null;
    const str = String(wagering).trim();
    if (/^\d+([.,]\d+)?$/.test(str)) return `${str}x rollover`;
    return /rollover/i.test(str) ? str : `${str} rollover`;
  }

  function costFor(promo) {
    if (promo.requiresDeposit === false) return { cost: "Sem depósito", costFree: true, known: true };
    if (promo.minDeposit != null) return { cost: `Depósito mín. ${money(promo.minDeposit)}`, costFree: false, known: true };
    if (promo.requiresDeposit === true) return { cost: "Depósito obrigatório", costFree: false, known: true };
    return { cost: "Custo não divulgado", costFree: false, known: false };
  }

  function mapPromotion(promo) {
    const { cost, costFree, known: costKnown } = costFor(promo);
    const rollover = rolloverLabel(promo.wageringRequirement);
    const expiry = shortDate(promo.expiryDate);
    const reward = promo.rewardValue || truncate(promo.offerDetails, 60) || "Detalhes no post original";
    return {
      op: promo.operator || "Operador",
      initial: initialFor(promo.operator),
      type: TYPE_LABELS[promo.promoType] || promo.promoType || "Oferta",
      reward,
      detail: (reward === promo.rewardValue ? truncate(promo.offerDetails, 160) : null)
        || truncate(promo.rawPostText, 160)
        || `Detectado no ${promo.platform || "post original"}.`,
      cost,
      costFree,
      rollover,
      termsUnknown: !rollover || !costKnown,
      expiry: expiry ? (expiry === "hoje" ? "Só hoje" : `Termina ${expiry}`) : null,
      postedShort: shortDate(promo.postDate) || shortDate(promo.detectedAt) || "",
      url: promo.sourceUrl || "#"
    };
  }

  async function fetchPromotions({ page, pageSize }) {
    const config = window.BETO_CONFIG;
    const url = new URL(`${config.apiBaseUrl}/promotions`);
    url.searchParams.set("page", String(page));
    url.searchParams.set("pageSize", String(pageSize));
    if (config.confidenceScore) url.searchParams.set("confidenceScore", config.confidenceScore);

    const response = await fetch(url, {
      headers: config.apiKey ? { "X-Api-Key": config.apiKey } : {}
    });
    if (!response.ok) throw new Error(`API respondeu ${response.status}`);
    const body = await response.json();
    return {
      offers: (body.promotions || []).map(mapPromotion),
      total: body.total ?? (body.promotions || []).length
    };
  }

  window.BetoApi = { fetchPromotions, mapPromotion };
})();
