# Three.js / React Three Fiber / WebGL

Use 3D só quando ele é o conceito (objeto herói, mundo navegável, material especial). Caso contrário, SVG/Canvas 2D é mais leve.

`npm i three @react-three/fiber @react-three/drei` (+ `@types/three` em TS). Pós-processamento só se essencial: `@react-three/postprocessing`.

## Esqueleto R3F
```tsx
<Canvas dpr={[1, 1.75]} gl={{ antialias: true, powerPreference: "high-performance" }} camera={{ fov: 35, position: [0, 0, 6] }}
        frameloop="demand" /* ou "always" se houver loop contínuo */ >
  <Suspense fallback={null}><Scene /></Suspense>
</Canvas>
```
- Controle por scroll: leia um progresso (ref atualizado por ScrollTrigger ou drei `ScrollControls`) dentro de `useFrame`; nunca setState por frame.
- Lerp/damp: `easing.damp3(obj.position, target, 0.25, delta)` (maath) ou `THREE.MathUtils.damp`.
- Stop motion em 3D: atualize a pose só quando `Math.floor(clock.elapsedTime * 10)` muda.
- Desmontar objeto: modelo GLTF com partes nomeadas; cada parte tem `origin` e `exploded` — interpole pelo progresso.

## Assets
- GLTF comprimido: `npx gltf-transform optimize in.glb out.glb --compress draco --texture-compress webp` (ou meshopt). Alvo < 2 MB.
- `useGLTF.preload(url)`; texturas KTX2/WebP; reutilize geometrias/materiais; `InstancedMesh` para muitas cópias.
- Estética papel/massinha: `MeshToonMaterial` com gradientMap de 3 tons, ou `MeshStandardMaterial` com roughness alta + normal map de impressão digital; luz principal dura + rim light.

## Shaders
Fragment shader para fundo/distorção (ruído, grão, ondulação de imagem no hover). Mantenha uniforms mínimos; passe `uTime`, `uProgress`, `uMouse`. Precisão `mediump` no mobile.

## Performance obrigatória
- `dpr` limitado; pause render fora da viewport (`frameloop="demand"` + `invalidate()`, ou desmonte o Canvas com IntersectionObserver).
- Mobile/baixa potência: detecte (`navigator.hardwareConcurrency <= 4` ou falha de WebGL) → imagem/vídeo estático de fallback.
- `prefers-reduced-motion`: cena estática no frame-chave, sem auto-rotação.
- Lazy-load do chunk 3D (`React.lazy`) para não pesar o primeiro paint.
