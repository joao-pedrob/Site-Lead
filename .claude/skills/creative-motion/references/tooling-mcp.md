# Ferramentas e MCPs — uso econômico

Regra de ouro: **pesquise 1 item específico → veja → adapte**. Nunca chame "listar tudo" de um registry nem cole catálogos no contexto.

## shadcn MCP (Aceternity UI + React Bits) — gratuito
Servidor: `npx -y shadcn@latest mcp` (em `.mcp.json`). Registries em `components.json`:
```json
"registries": {
  "@aceternity": "https://ui.aceternity.com/registry/{name}.json",
  "@react-bits": "https://reactbits.dev/r/{name}.json"
}
```
Se o projeto não tiver `components.json`, crie-o (`npx shadcn@latest init`) ou use a CLI direto.
- Buscar: tool `search_items_in_registries` com query curta (ex.: "parallax", "split text", "cursor"), ou `npx shadcn@latest search @aceternity -q "parallax"`.
- Ver antes de instalar: `view_items_in_registries` / `npx shadcn@latest view @react-bits/SplitText-TS-TW` — confira `dependencies` (evite trazer lib redundante).
- Instalar: `npx shadcn@latest add @react-bits/<Nome>-TS-TW` (React Bits: sufixo `JS|TS` + `CSS|TW`).
- Aceternity costuma depender de `motion`; React Bits de `gsap`, `three`, `ogl`. Se o projeto já usa outra lib para a mesma função, **reescreva o efeito** na lib existente em vez de instalar.

## 21st.dev MCP — busca grátis, código pago
HTTP `https://21st.dev/api/mcp`, header `x-api-key`. Chave grátis em https://21st.dev/mcp.
- Em sessões na nuvem a chave é injetada pelo proxy (credencial do ambiente para o host `21st.dev`, header `x-api-key`); localmente exporte `API_KEY_21ST`.
- **Permitido**: `search`, `search_logo`, `get_inspiration` (metadata/inspiração).
- **Exige autorização do usuário**: `get_component` (retrieval pago) e `generate` (pago). Prefira reproduzir a ideia do componente encontrado manualmente.

## text2animate MCP — SVG animado a partir de texto (grátis, sem API key)
Plugin `text2animate@tom-pettit`. Tools: `get_best_practices`, `list_styles`, `create_animation`, `apply_edit`, `apply_patch`, `list_animations`, `open_preview`, `await_edit_request`.
- Bom para: personagens/mascotes SVG, ícones vivos, loops de ilustração, cenas de papel recortado em SVG.
- Preview local em `http://127.0.0.1:4321` (em nuvem, verifique via Playwright e screenshot).
- Exporte o SVG final para `src/assets/` e controle-o com GSAP se precisar sincronizar ao scroll.

## frontend-design (plugin oficial Anthropic)
Skill `frontend-design` — use em conjunto para princípios gerais de UI; esta skill (creative-motion) prevalece em direção de arte e movimento.

## Higgsfield MCP — PAGO
`https://mcp.higgsfield.ai/mcp` (conector OAuth no claude.ai; exige assinatura paga e consome créditos). **Nunca use sem autorização explícita para cada geração.** Alternativas gratuitas: ilustração/SVG em código, text2animate, Canvas procedural, fotos do cliente, ffmpeg para montar sequências.

## Pesquisa de referência
Awwwards, Codrops (tympanus.net/codrops), Godly (godly.website), GSAP Showcase (gsap.com/showcase). Use para extrair **princípios** (ritmo, transição, composição), nunca copiar layout, ilustração ou código de um site específico.
