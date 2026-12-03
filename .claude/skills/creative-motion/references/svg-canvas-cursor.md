# SVG animado, Canvas 2D, cursor e parallax

## SVG
- Draw-on: GSAP DrawSVG (`drawSVG: "0%" → "100%"`) ou `stroke-dasharray/dashoffset` com `pathLength="1"`.
- Morph: GSAP MorphSVG (`morphSVG: "#forma2"`); formas com nº de pontos parecidos morfam melhor.
- Personagem SVG: agrupe partes em `<g>` com `transform-origin` no pivô (`transform-box: fill-box`). Animar `<g>` inteiro, não paths individuais.
- Filtros (`feTurbulence`, `feDisplacementMap`) são caros: aplique em elementos pequenos, não anime `baseFrequency` continuamente; troque entre filtros pré-definidos em stop motion.
- Máscaras/recortes de papel: `<clipPath>` com path irregular; rasgo = path com zig-zag aleatório gerado uma vez (seed).
- Gere SVGs complexos com text2animate quando útil; depois limpe (SVGO) e controle via GSAP.

## Canvas 2D
- Partículas/confete de papel/poeira: um único canvas, array de objetos, `requestAnimationFrame` (ou `gsap.ticker`), pare quando fora da tela.
- DPR: `canvas.width = w * Math.min(devicePixelRatio, 2)` + `ctx.scale`.
- Pré-renderize sprites em `OffscreenCanvas` e use `drawImage` em vez de redesenhar paths.

## Cursor
```ts
const xTo = gsap.quickTo(cursor, "x", { duration: 0.35, ease: "power3" });
const yTo = gsap.quickTo(cursor, "y", { duration: 0.35, ease: "power3" });
addEventListener("pointermove", (e) => { xTo(e.clientX); yTo(e.clientY); }, { passive: true });
```
- Só em `(hover: hover) and (pointer: fine)`; mantenha o cursor nativo visível para acessibilidade ou use `cursor: none` apenas em áreas decorativas.
- Ideias com propósito: objeto que segue o cursor com atraso (inércia de papel), olhos de personagem seguindo (clamp de ângulo), botões magnéticos (`quickTo` em x/y com 30% da distância), cursor que vira ferramenta contextual (lupa, chave inglesa), elementos que se afastam (repulsão por distância).
- Não dispare layout no pointermove (sem getBoundingClientRect por evento — cacheie no resize).

## Parallax em múltiplas camadas
- 3–5 camadas com `data-depth`; scroll: `yPercent = -depth * k` via ScrollTrigger scrub; mouse: `x/y = (mouse - centro) * depth * 0.02` com quickTo.
- Perspectiva real: container com `perspective: 1200px`, camadas com `translateZ` + `scale` compensado; cuidado com texto borrado — use em ilustração.
- Mobile: reduza amplitude pela metade; sem parallax de mouse; reduced-motion: zero.
