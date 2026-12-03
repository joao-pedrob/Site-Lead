# Direção de arte

## Do briefing ao conceito
Pergunte (ou deduza do material): quem é o público, o que deve sentir em 5 segundos, qual a matéria-prima da marca (oficina, cozinha, consultório…). Transforme isso numa **metáfora material**:
- Oficina de empilhadeiras → manual técnico + placas pintadas + peças que se desmontam em vista explodida.
- Confeitaria → massinha / cut-out de papel com cobertura escorrendo em stop motion.
- Estúdio jurídico → papel timbrado, carimbos, colagem de recortes de jornal.

Escreva o conceito em `DESIGN.md`: metáfora · técnica · paleta (nomes + hex) · tipos · ritmo (FPS, easings) · momento herói · storyboard.

## Técnicas de estética artesanal
- **Papel recortado**: formas SVG com borda irregular (path com ruído leve), `filter: drop-shadow(2px 3px 0 rgba(0,0,0,.18))` deslocada (sombra de papel, sem blur alto), textura de fibra em overlay (`mix-blend-mode: multiply`, PNG/WebP pequeno em tile), rotações ±1–3°.
- **Colagem**: fotos recortadas (fundo removido) + fita adesiva SVG + rasgos com `clip-path`/máscara SVG; sobreposição em camadas com z-depth para parallax.
- **Massinha/claymation**: formas arredondadas com gradiente radial de luz suave + specular pequeno, sombra de contato, deformação squash & stretch, "impressões digitais" (noise sutil); animação em 12 FPS com leve variação de forma por frame (boil).
- **Grão e imperfeição**: SVG `feTurbulence` estático (não animar o filtro — caro) ou textura de ruído pré-renderizada; em stop motion, troque entre 2–3 variações de ruído por frame.
- **Boiling lines**: 3 versões levemente diferentes do mesmo traço alternando a 8–12 FPS (ver stop-motion-frames.md).

## Personagens
- Silhuetas fortes, legíveis em 48px. Rig simples: cabeça, olhos (piscada a cada 3–6 s com jitter), boca (2–4 poses), braços com rotação em pivô.
- Expressões por pose-chave, não interpolação contínua (combina com stop motion).
- Olhos seguindo o cursor (com limite e lerp) dão vida barata e eficaz.
- Movimento natural: antecipação antes do salto, overshoot ao parar, respiração (scale Y 1 → 1.02 em loop lento), secondary motion (antena, cabelo) com atraso.

## Composição
- Grid editorial de 12 colunas com elementos quebrando a grade; um tipo gigante (clamp até 18–25vw) contra texto pequeno.
- Profundidade: 3–5 camadas (fundo, meio, sujeito, primeiro plano, partículas) com velocidades distintas.
- Transições entre seções como cortes de cinema: wipe, máscara crescendo de um objeto, objeto que sai de uma seção e entra na próxima (match cut), cortina de papel.

## Checklist anti-cara-de-IA (reprovar se ≥2 itens)
- [ ] Gradiente roxo/azul/rosa genérico ou blobs desfocados no fundo
- [ ] Hero centralizado com pill "✨ Novo" + título + 2 botões
- [ ] Grid de 3 cards iguais com ícone lucide + título + texto
- [ ] Glassmorphism sem motivo
- [ ] Só Inter/Poppins/Roboto; sem contraste tipográfico
- [ ] Todo elemento entra com fade-up igual, mesmo delay
- [ ] Copy vazia ("soluções inovadoras", "eleve seu negócio")
- [ ] Sombras suaves e cantos arredondados iguais em tudo
- [ ] Ícones emoji como sistema visual
- [ ] Nenhum elemento ilustrativo próprio da marca

## Tipografia
Combine display com personalidade (grotesca condensada, serifa expressiva, slab industrial, script desenhada) + texto legível. Fontes gratuitas: Google Fonts / Fontshare. Self-host com `font-display: swap`, subset latin.
