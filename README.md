# BetoAI — Ofertas Landing

Landing mobile (PT-BR, 390px) que agrega promoções públicas de casas de apostas, com a letra miúda à vista. Implementa a variação **3a — feed paginado** do handoff de design "Betting Offers Aggregator" (Claude Design): marca BetoAI em canvas escuro, verde-lima como cor primária, CTA em gradiente verde→azul e paginação real no feed.

## Funcionalidades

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

## Estrutura

- `index.html` — marcação da página
- `css/styles.css` — tokens (cores/fontes do design system Use-Beto) e estilos dos componentes
- `js/app.js` — dados das ofertas e lógica de paginação
- `assets/beto-logo.svg` — logo Beto

As fontes licenciadas do design system (BinanceNova/BinancePlex) são substituídas por Inter e IBM Plex Sans, conforme o próprio handoff. Os links "Ver oferta" usam `#` como placeholder até os posts originais serem conectados aos dados em `js/app.js`.
