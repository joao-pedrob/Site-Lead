# Tipografia cinética

GSAP SplitText (grátis): `SplitText.create(el, { type: "lines,words,chars", mask: "lines", autoSplit: true, onSplit(self) { return gsap.from(self.chars, {...}); } })` — `autoSplit` refaz o split no resize/carregamento de fonte; retorne a animação para ela ser revertida corretamente. Aguarde `document.fonts.ready` se não usar autoSplit.

Acessibilidade: SplitText adiciona `aria-label` no pai e `aria-hidden` nos fragmentos (padrão `aria: "auto"`). Não quebre texto que o leitor de tela precisa ler em ordem.

## Receitas com caráter (evite o fade-up genérico)
- **Carimbo/placa**: chars entram com `scale: 2.4, rotation: random(-14,14), autoAlpha: 0` → `ease: "steps(3)"` ou `back.out(3)`, stagger 0.03 aleatório. Som visual de "batida".
- **Recorte de papel**: cada palavra é um "recorte" com fundo de cor, rotação ±3°, entra quantizado a 10 FPS com jitter.
- **Peso variável no scroll**: fonte variável, anime `fontVariationSettings: "'wght' 200" → "'wght' 900"` por scrub (limite a títulos).
- **Linhas mascaradas**: `mask: "lines"` + `yPercent: 110 → 0`, `ease: "expo.out"`, stagger 0.08 — clássico editorial, use com moderação.
- **Texto em trilho**: palavra gigante em `x` horizontal com scrub enquanto a seção está pinada (escala 15–25vw).
- **Scramble/decodificação**: ScrambleTextPlugin para dados/números técnicos (ex.: "18 anos", códigos de peça).
- **Texto que reage ao cursor**: chars próximos ao ponteiro ganham `y`/`rotation` por distância (calcule posições no resize).

## Ritmo
Varie stagger (`from: "random"` ou função), não use o mesmo delay em todos. Títulos longos: anime palavras, não chars. Corpo de texto não anima por letra.

## Armadilhas (vistas em QA)
- `type: "chars"` sozinho deixa o navegador quebrar linha NO MEIO da palavra. Use sempre `type: "words,chars"` (ou `lines,words,chars`).
