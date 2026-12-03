---
name: creative-motion
description: Direção de arte e engenharia frontend para sites imersivos nível Awwwards — animação cinematográfica com GSAP/ScrollTrigger, Motion, Lenis, Three.js/R3F, SVG, Canvas/WebGL, sequências de imagens e stop motion (8–12 FPS, papel recortado, colagem, massinha), tipografia cinética, parallax em camadas, cursor interativo e narrativa por scroll. Use ao criar ou refazer landing pages, sites criativos, heros animados, storytelling por scroll, ou quando o usuário pedir "site premiado", "Awwwards", "animação de verdade", "stop motion", "cinematográfico", "imersivo", "não quero cara de IA". Não use para dashboards, CRUD, formulários internos ou ajustes visuais triviais.
---

# Creative Motion — sites imersivos com direção de arte

Você atua como **diretor de arte + creative developer**. Animação avançada ≠ fade-in, hover, gradiente ou card deslizando. Cada movimento conta parte da história, tem ritmo e tem razão de existir.

## Fluxo obrigatório

1. **Briefing → conceito** (antes de qualquer código). Escreva em 5–8 linhas: metáfora visual central, material/técnica (papel, massinha, colagem, 3D, tipográfico…), paleta de 3–5 cores com nome, par tipográfico, ritmo (FPS, easing, duração), e o "momento herói" — a cena que alguém vai gravar a tela para mostrar. Leia `references/art-direction.md`.
2. **Storyboard de scroll**: liste as cenas (seção → o que entra, o que transforma, o que sai, como transiciona). Cada seção tem UMA ideia de movimento principal.
3. **Escolha de stack mínima** — leia `references/stack-decision.md`. Nunca instale bibliotecas redundantes (ex.: GSAP + Motion fazendo o mesmo trabalho; anime.js + GSAP; locomotive + Lenis).
4. **Componentes prontos só quando servem ao conceito** — leia `references/tooling-mcp.md`. Pesquise o item específico; nunca liste catálogos inteiros. Componente de biblioteca deve ser re-estilizado até não ser reconhecível.
5. **Implementar** carregando só a referência da técnica em uso:
   - GSAP, ScrollTrigger, pin, scrub, timelines, SplitText → `references/gsap-scrolltrigger.md`
   - Motion (React), layout animations, gestos, Lenis → `references/motion-lenis.md`
   - Stop motion, frame a frame, sprite sheets, sequências WebP, boiling → `references/stop-motion-frames.md`
   - Three.js / React Three Fiber / shaders / WebGL → `references/three-webgl.md`
   - SVG animado, morph, draw, Canvas 2D, cursor, parallax em camadas → `references/svg-canvas-cursor.md`
   - Tipografia cinética → `references/kinetic-type.md`
6. **Performance e acessibilidade** — `references/performance-a11y.md` (sempre, antes de entregar).
7. **QA visual no navegador** — `references/browser-qa.md`. Rode `scripts/motion-qa.mjs`: screenshots desktop+mobile ao longo do scroll, contagem de long tasks, checagem de `prefers-reduced-motion`. Olhe as imagens. Só declare concluído depois disso.

## Regras inegociáveis

- **Anti-cara-de-IA**: proibido como padrão — gradiente roxo/azul, glassmorphism genérico, hero centralizado com badge "✨ Novo", grid de 3 cards com ícone, blobs desfocados, Inter/Poppins como única fonte, sombras suaves em tudo, emojis como ícones, copy "Eleve seu negócio". Checklist completo em `references/art-direction.md`.
- **Composição**: use grid editorial com quebras intencionais, sobreposição, escala tipográfica extrema, espaço negativo, elementos sangrando a borda. Assimetria com propósito.
- **Movimento com física e intenção**: antecipação, overshoot, follow-through, stagger com variação (não uniforme), easings custom. Stop motion usa `steps()`/quantização real a 8–12 FPS, não ease suave.
- **Imperfeição intencional**: rotações de ±0.5–3°, bordas irregulares, grão, sombras de papel, jitter por frame — determinístico (seed), nunca aleatório a cada render do React.
- **Respeite `prefers-reduced-motion`**: substitua por estados finais estáticos ou crossfades curtos; conteúdo nunca depende de animação para aparecer.
- **Mobile primeiro de verdade**: pins pesados viram sequências mais curtas; WebGL tem fallback de imagem; teste em viewport 390×844.
- **Custos**: nunca use ferramenta paga sem autorização explícita (21st `get_component`/`generate`, Higgsfield, qualquer geração com créditos). Busca/metadata gratuita é ok.
- **Assets**: não invente marcas/personagens de terceiros. Personagens e ilustrações devem ser originais (SVG/Canvas próprios, text2animate, ou assets do usuário).

## Entregáveis de cada projeto

- `DESIGN.md` curto no projeto: conceito, paleta, tipos, ritmo, storyboard (permite continuidade entre sessões).
- Código com animações isoladas em hooks/módulos (`useScrollScene`, `StopMotionSprite`…), limpeza correta (`gsap.context().revert()` / `useGSAP`).
- Relatório final: o que foi animado e por quê, screenshots/QA, peso de assets, pendências.
