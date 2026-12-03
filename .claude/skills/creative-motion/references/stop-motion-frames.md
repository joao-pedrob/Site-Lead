# Stop motion, frame a frame e sequências de imagens

Stop motion autêntico = **tempo discretizado**. A posição só muda a cada 1/8–1/12 s ("on twos/threes"). Interpolação suave estraga o efeito.

## 1. Quantizar qualquer animação
- CSS: `animation: walk 1s steps(12) infinite;` ou `transition-timing-function: steps(8, end)`.
- GSAP: `ease: "steps(12)"` numa tween; para timelines inteiras use um ticker próprio:
```ts
const FPS = 10; const tl = gsap.timeline({ paused: true }) /* …tweens suaves… */;
let acc = 0;
const tick = (_t: number, dt: number) => { acc += dt; const step = 1000 / FPS;
  if (acc >= step) { tl.time(Math.floor((tl.time() + acc / 1000) * FPS) / FPS); acc %= step; } };
gsap.ticker.add(tick); // remove no cleanup
```
- Scroll: quantize o progresso: `const f = Math.floor(self.progress * TOTAL)`; aplique só quando `f` muda.

## 2. Jitter / boil determinístico (sensação "feito à mão")
```ts
const rand = (seed: number) => { const x = Math.sin(seed * 9301 + 49297) * 233280; return x - Math.floor(x); };
// a cada frame f, aplique deslocamento ±1px e rotação ±0.6° por elemento i
el.style.transform = `translate(${(rand(f*7+i)-.5)*2}px, ${(rand(f*13+i)-.5)*2}px) rotate(${(rand(f*3+i)-.5)*1.2}deg)`;
```
Para traços: alterne 3 variações de `path d` (ou 3 filtros `feTurbulence` com seeds diferentes pré-definidos — troque o atributo `filter`, não anime o filtro).

## 3. Sprite sheet (loops curtos de personagem)
Uma imagem com N frames lado a lado; mostre um por vez:
```css
.sprite { width: 240px; aspect-ratio: 1; background: url(walk.webp) 0 0 / 1200% 100%; animation: run 1s steps(12) infinite; }
@keyframes run { to { background-position: 100% 0; } }   /* steps(N) com N = frames; com /N*100% e 100% final usar steps(N-1) se o último frame for o fim */
```
Gerar a partir de frames PNG: `ffmpeg -i frame_%03d.png -vf "scale=240:-1,tile=12x1" -frames:v 1 -c:v libwebp -quality 82 walk.webp`.

## 4. Sequência de imagens WebP scrubbed (produto girando, objeto desmontando)
- Exportar: `ffmpeg -i clip.mp4 -vf "fps=12,scale=1280:-1" -c:v libwebp -quality 75 seq/f_%03d.webp` (mobile: gere uma versão 720px).
- 60–120 frames é o teto razoável; mire < 3–4 MB no total. Pré-carregue progressivamente (primeiro, último e a cada 4 frames; depois o resto).
- Desenhe em `<canvas>` (não troque `src` de `<img>`):
```ts
const imgs = urls.map(u => { const i = new Image(); i.decoding = "async"; i.src = u; return i; });
const ctx = canvas.getContext("2d")!; let last = -1;
ScrollTrigger.create({ trigger: section, start: "top top", end: "+=300%", pin: true, scrub: true,
  onUpdate: (s) => { const f = Math.min(imgs.length - 1, Math.floor(s.progress * imgs.length));
    if (f !== last && imgs[f].complete) { ctx.drawImage(imgs[f], 0, 0, canvas.width, canvas.height); last = f; } } });
```
- Use `createImageBitmap` para decodificar fora da thread principal quando possível. Canvas dimensionado com `devicePixelRatio` limitado a 2.
- Reduced motion: mostre só o frame final (ou um frame-chave) como `<img>`.

## 5. Frames feitos em código
Sem câmera/assets? Gere poses em SVG (ou via text2animate) e alterne visibilidade de `<g>` por frame — leve e nítido. Ex.: 4 poses de boca, 3 de braço, piscar.

## 6. Massinha/papel com fotos reais
Fotografe com fundo neutro e luz fixa, 8–12 fotos por segundo de ação; remova o fundo (rembg/IA local ou cliente envia recortado); monte sequência WebP com alpha (`-c:v libwebp -lossless 0 -quality 80`, preserva transparência).
