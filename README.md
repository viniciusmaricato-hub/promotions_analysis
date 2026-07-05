# BetoAI — Ofertas Landing

Landing mobile (PT-BR, 390px) que agrega promoções públicas de casas de apostas, com a letra miúda à vista. Implementa a variação **3a — feed paginado** do handoff de design "Betting Offers Aggregator" (Claude Design): marca BetoAI em canvas escuro, verde-lima como cor primária, CTA em gradiente verde→azul e paginação real no feed.

## Funcionalidades

- Dados reais da API [Promotions Monitor](https://promotions-monitor.replit.app/api) (`GET /api/promotions`), com paginação no servidor e fallback automático para dados de exemplo quando a API está indisponível
- Feed de ofertas paginado: 3 por página (padrão), com botões Anterior/Próxima e números de página
- Seletor de tamanho de página (3 / 5 / 10 por página) com faixa "N–M de T"
- Cards de oferta com operador, tipo, recompensa, custo de entrada, rollover, validade e "Termos não divulgados" sempre explícito
- Rodapé escuro com aviso de jogo responsável e selo 18+

## Como rodar

Site estático — sem build. Sirva a raiz do projeto e abra no navegador:

```sh
python3 -m http.server 8000
# http://localhost:8000
```

## Integração com a API

A API exige uma chave no header `X-Api-Key` (formato `pm_...`) e só aceita requisições de navegador a partir de domínios liberados no CORS. Configure:

1. **Chave**: edite `apiKey` em `js/config.js`, ou defina em tempo de execução no console do navegador:
   ```js
   localStorage.setItem("beto.apiKey", "pm_sua_chave");
   ```
   (Atenção: qualquer chave embutida em um site estático é pública — use uma chave somente-leitura.)
2. **CORS**: libere o domínio onde o site está hospedado (e `http://localhost:8000` para desenvolvimento) na configuração do app Promotions Monitor.

O cliente (`js/api.js`) consome `GET /api/promotions?page&pageSize&confidenceScore=High` — o envelope é `{ promotions, total, page, pageSize }` — e traduz os campos da API (`operator`, `promoType`, `rewardValue`, `minDeposit`, `wageringRequirement`, `expiryDate`, `requiresDeposit`, `sourceUrl`, `postDate`) para o modelo dos cards, incluindo rótulos em PT-BR e datas curtas. Sem chave ou sem conexão, o feed exibe os dados de exemplo do handoff com o aviso "Sem conexão com a API".

## Estrutura

- `index.html` — marcação da página
- `css/styles.css` — tokens (cores/fontes do design system Use-Beto) e estilos dos componentes
- `js/config.js` — URL base da API, chave e filtro de confiança
- `js/api.js` — cliente da API Promotions Monitor e mapeamento para o modelo dos cards
- `js/app.js` — estado da página, renderização e paginação (dados de exemplo como fallback)
- `assets/beto-logo.svg` — logo Beto

As fontes licenciadas do design system (BinanceNova/BinancePlex) são substituídas por Inter e IBM Plex Sans, conforme o próprio handoff.
