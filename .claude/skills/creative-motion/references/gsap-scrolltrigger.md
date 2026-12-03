# GSAP + ScrollTrigger

Instalar: `npm i gsap @gsap/react`. Registrar uma vez:
```ts
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { useGSAP } from "@gsap/react";
gsap.registerPlugin(ScrollTrigger, SplitText, useGSAP);
```

## React: sempre `useGSAP` com scope (limpa sozinho)
```tsx
const root = useRef<HTMLDivElement>(null);
useGSAP(() => {
  const mm = gsap.matchMedia();
  mm.add({ motion: "(prefers-reduced-motion: no-preference)", desktop: "(min-width: 768px)" }, (ctx) => {
    const { motion, desktop } = ctx.conditions!;
    if (!motion) { gsap.set(".piece", { clearProps: "all" }); return; }
    const tl = gsap.timeline({
      scrollTrigger: { trigger: root.current, start: "top top", end: desktop ? "+=250%" : "+=140%", pin: true, scrub: 0.6 },
    });
    tl.to(".piece", { x: (i) => [-220, 160, -90, 260][i % 4], y: (i) => [-140, 90, 200, -60][i % 4],
                      rotation: (i) => (i % 2 ? 24 : -18), stagger: { each: 0.04, from: "random" }, ease: "none" })
      .addLabel("exploded")
      .to(".label", { autoAlpha: 1, stagger: 0.05 }, "exploded");
  });
}, { scope: root });
```
Use seletores relativos ao scope. Em SSR (TanStack Start/Next) tudo dentro de `useGSAP` roda só no cliente.

## Padrões de cena
- **Objeto que desmonta e remonta** (offsets proporcionais à viewport, ex.: `* Math.min(1, innerWidth/1100)`, + `invalidateOnRefresh: true` — px fixos jogam peças para fora da tela no mobile): cada peça é um elemento com posição montada (estado 0). Timeline scrubbed leva para "explodido" (vista explodida) → label → nova formação. Use `ease: "none"` no scrub e dê caráter com `CustomEase` nas sub-tweens.
- **Pin + sequência horizontal**: `x: () => -(track.scrollWidth - innerWidth)` com `invalidateOnRefresh: true`.
- **Match cut entre seções**: `Flip.getState(el)` → mover elemento para o container da próxima seção → `Flip.from(state, { scrollTrigger… })`.
- **Transição de máscara**: `clipPath: "circle(0% at 50% 50%)" → "circle(150% at 50% 50%)"` scrubbed.
- **Stop motion no scroll**: scrub mapeado para frame inteiro — `onUpdate: self => setFrame(Math.round(self.progress * (N-1)))` (ver stop-motion-frames.md). Ou `ease: "steps(12)"` numa tween.
- **Parallax em camadas**: `gsap.to(layer, { yPercent: -depth*20, ease: "none", scrollTrigger: { scrub: true } })` com depth 0.2…1.

## Regras
- Anime só `transform` e `opacity` (x, y, scale, rotation, autoAlpha). Evite top/left/width/filter animados.
- `scrub: 0.5–1` dá inércia; `scrub: true` é seco.
- Não crie ScrollTriggers em loop dentro de re-render; um contexto por seção.
- Após carregar imagens/fontes: `ScrollTrigger.refresh()`.
- `markers: true` só em debug — remova antes de entregar.
- `gsap.ticker.lagSmoothing(0)` só se integrar com Lenis.
- Easings com personalidade: `back.out(1.7)` (overshoot), `expo.inOut` (cinema), `CustomEase.create("snap","M0,0 C0.7,0 0.2,1 1,1")`, `steps(n)` (stop motion), `rough({ strength: 1, points: 20, taper: "none", randomize: false })` (tremido determinístico, plugin RoughEase em EasePack).
