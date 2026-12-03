# Escolha de stack (mínima, sem redundância)

Versões de referência (dez/2026): gsap 3.15 (todos os plugins grátis: SplitText, ScrollSmoother, MorphSVG, DrawSVG, Flip, Physics2D, CustomEase…), @gsap/react 2.1, motion 14, lenis 1.3, three 0.187, @react-three/fiber 9, @react-three/drei 10. Confira com `npm view <pkg> version` antes de instalar.

| Necessidade | Escolha | Evite junto |
|---|---|---|
| Narrativa por scroll, pin, scrub, timelines longas | **GSAP + ScrollTrigger** | Motion `useScroll` para a mesma cena |
| Micro-interações React, layout/shared element, gestos, exit | **Motion** (`motion/react`) | GSAP Flip para o mesmo caso |
| Smooth scroll | **Lenis** (integrado ao ticker do GSAP) | ScrollSmoother + Lenis, locomotive-scroll |
| 3D, partículas, shaders | **R3F + drei** (React) ou **three** puro (vanilla) | OGL + three no mesmo projeto |
| Shader 2D leve (fundo, distorção de imagem) | **OGL** ou fragment shader em R3F | — |
| Stop motion / frame a frame | CSS `steps()` ou canvas com sprite sheet/WebP sequence + GSAP para controlar o frame | Lottie para o mesmo caso |
| SVG morph/draw | GSAP MorphSVG/DrawSVG | snap.svg, vivus |
| Tipografia cinética | GSAP SplitText | splitting.js + SplitText |

Padrão comum premium: **GSAP + ScrollTrigger + Lenis** (+ R3F só se houver 3D real). Motion só entra se houver muita UI React com estado (menus, modais, filtros).

Projeto vanilla/Astro: GSAP + Lenis + three puro. Projeto Next/Vite React: `@gsap/react` (`useGSAP`), Lenis `lenis/react`.

Antes de instalar, rode `grep -E '"(gsap|motion|framer-motion|lenis|three|ogl|animejs|lottie)' package.json` e reaproveite o que existe. `framer-motion` legado → migre o import para `motion/react` só se for tocar no código.
