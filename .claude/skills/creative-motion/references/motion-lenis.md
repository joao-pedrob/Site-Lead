# Motion (React) e Lenis

## Lenis (smooth scroll) integrado ao GSAP
`npm i lenis`
```tsx
import Lenis from "lenis";
import "lenis/dist/lenis.css";
useEffect(() => {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return; // scroll nativo
  const lenis = new Lenis({ lerp: 0.1, smoothWheel: true }); // touch: nativo por padrão (melhor no mobile)
  lenis.on("scroll", ScrollTrigger.update);
  const raf = (t: number) => lenis.raf(t * 1000);
  gsap.ticker.add(raf);
  gsap.ticker.lagSmoothing(0);
  return () => { gsap.ticker.remove(raf); lenis.destroy(); };
}, []);
```
Alternativa React: `import { ReactLenis } from "lenis/react"` com `autoRaf: false` e o mesmo ticker.
- Âncoras: `lenis.scrollTo("#contato", { offset: -80, duration: 1.4 })`.
- Modais/scroll interno: `data-lenis-prevent` no container.
- Não ative `syncTouch` no mobile salvo necessidade — causa sensação de lag.

## Motion (`motion/react`)
`npm i motion`. Use para UI reativa, não para narrativas longas de scroll.
```tsx
import { motion, useScroll, useTransform, useSpring, useReducedMotion, AnimatePresence } from "motion/react";
const reduce = useReducedMotion();
<motion.div whileHover={{ rotate: -2, y: -4 }} transition={{ type: "spring", stiffness: 380, damping: 18 }} />
```
- Layout/shared element: `layout`, `layoutId` (cartão vira página).
- Saída: `AnimatePresence` + `exit`.
- Scroll local simples: `const { scrollYProgress } = useScroll({ target, offset: ["start end", "end start"] })` + `useTransform`.
- Stop motion em Motion: `transition={{ ease: (t) => Math.floor(t * 10) / 10 }}` (10 passos) ou `steps(10)` em CSS.
- Springs dão vida a cursor/ímãs: `useSpring(x, { stiffness: 300, damping: 30 })`.
- Variants com `staggerChildren` + `delayChildren`; varie levemente delays (não uniforme).
