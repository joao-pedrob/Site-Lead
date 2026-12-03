# QA visual no navegador

Nunca declare uma página animada pronta sem olhar screenshots reais.

## Script
`node <skill>/scripts/motion-qa.mjs <url> [outDir] [--steps 8] [--wait 450]`
(em sessões na nuvem `require('playwright')` já funciona; Chromium pré-instalado. Localmente: `npm i -D playwright && npx playwright install chromium`.)

Faz, em desktop (1440×900) e mobile (390×844, touch):
1. Carrega a página, espera rede ociosa e fontes.
2. Rola em N passos até o fim (rolagem real com `mouse.wheel`, para ativar Lenis/ScrollTrigger), screenshot por passo.
3. Mede long tasks (>50 ms) durante a rolagem, CLS no carregamento (alvo < 0.05) e durante o scroll (informativo: pins geram falso positivo), erros de console e requests com falha.
4. Repete em `reducedMotion: "reduce"` e confere se todo o texto ficou visível (elementos com opacity 0 ou visibility hidden contendo texto são listados).
5. Grava `report.json` + PNGs em `outDir` (padrão: `./.qa-motion`). Adicione `.qa-motion/` ao `.gitignore`.

## Depois de rodar
- Abra (Read) os PNGs de pontos-chave: hero, cada pin, transições, footer, e os do mobile.
- Procure: elementos cortados, sobreposição indesejada, texto invisível, pins com espaço vazio, saltos de layout, frame de sequência em branco.
- Long tasks recorrentes > 100 ms durante scroll → otimize (menos elementos animados, canvas menor, lazy de 3D).
- Para checar stop motion, use `--frames <seletor>` para capturar 12 screenshots de 83 ms do elemento e conferir a cadência quantizada (frames repetidos em pares = on twos).
- Screenshot que o usuário vai ver: `deviceScaleFactor: 2` (flag `--hd`).
