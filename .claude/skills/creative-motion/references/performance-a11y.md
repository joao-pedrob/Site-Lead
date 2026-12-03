# Performance e acessibilidade (checar antes de entregar)

## Orçamento
- JS de animação no bundle inicial: GSAP core+ScrollTrigger ≈ 45 KB gz; three/R3F só em chunk lazy.
- Imagens: WebP/AVIF, `width/height` definidos, `loading="lazy"` abaixo da dobra, `fetchpriority="high"` no hero. Sequências: ≤ 4 MB total, versão mobile menor.
- Fontes: ≤ 2 famílias, subset, preload só da display do hero.
- Alvo: LCP < 2.5 s em 4G, CLS < 0.05, sem long tasks > 100 ms durante scroll (o script de QA mede).

## Regras de animação
- Só `transform`/`opacity`; `will-change` aplicado apenas durante a animação (GSAP faz com `force3D`).
- Nada de `filter: blur()` animado, `box-shadow` animado, `backdrop-filter` grande.
- Pare loops fora da viewport (IntersectionObserver / `ScrollTrigger` `toggleActions` / `onToggle`).
- Pins longos no mobile: encurte `end`, evite pin + vídeo pesado; use `ScrollTrigger.config({ ignoreMobileResize: true })` e `normalizeScroll` apenas se houver salto de barra de endereço.
- Canvas: DPR ≤ 2; WebGL ≤ 1.75 no mobile.
- `ScrollTrigger.refresh()` após imagens/fontes; meça `matchMedia` por breakpoint.

## prefers-reduced-motion (obrigatório)
- GSAP: `gsap.matchMedia()` com condição `(prefers-reduced-motion: no-preference)`; no ramo reduce, mostre estado final.
- CSS global de segurança:
```css
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after { animation-duration: .01ms !important; animation-iteration-count: 1 !important; transition-duration: .01ms !important; scroll-behavior: auto !important; }
}
```
- Lenis desligado; sem parallax; sequências mostram frame-chave; vídeo sem autoplay.
- Ofereça também um botão "pausar animações" em sites com muito loop (WCAG 2.2.2).

## Acessibilidade geral
- Conteúdo legível sem JS/animação (SSR do texto; estados iniciais via `gsap.set` só no cliente, ou classe `.js` no html).
- Contraste ≥ 4.5:1 no texto; foco visível; alvos de toque ≥ 44px.
- Elementos decorativos: `aria-hidden="true"`; canvas decorativo com `role="presentation"`.
- Nada piscando > 3 vezes/s com alto contraste (stop motion com flicker: cuidado com luminância).
- Cursor custom nunca substitui o foco do teclado.
