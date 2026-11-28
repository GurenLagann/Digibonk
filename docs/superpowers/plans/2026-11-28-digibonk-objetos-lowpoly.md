# Objetos do cenário em low-poly estilizado — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Trocar o visual dos objetos do cenário dos 4 biomas para low-poly estilizado: faces chapadas, cor por cópia, contorno escuro.

**Architecture:** Utilitários comuns em `src/render/biomes/common.ts` (casca de contorno, cor por instância, contorno que segue as copas opacas de um `FadeCrowns`); cada bioma troca materiais com textura de foto por `MeshLambertMaterial({ flatShading })` + cor por instância e adiciona as malhas `<nome>-ink`. Só render; sim e jogo não mudam.

**Tech Stack:** TypeScript, Three.js (InstancedMesh), Vitest.

**Spec:** `docs/superpowers/specs/2026-11-28-digibonk-objetos-lowpoly-design.md`

## Global Constraints

- Objetos sem textura de foto; chão continua com textura; faixa de perigo (`hazardTexture`) continua.
- Contorno = casca invertida (`side: THREE.BackSide`, `MeshBasicMaterial`), 6–12% maior, cor quase preta do bioma; nome da malha = nome do objeto + `-ink`.
- Contorno nos objetos que colidem e na decoração média; sem contorno em tufos, flores, cabos, decoração minúscula e borda distante.
- Peças com `FadeCrowns`: contorno só nas opacas, atualizado a cada `update`.
- Neon/telas continuam `MeshBasicMaterial`.
- Todo material/geometria novo passa por `bag` (o teste de dispose cobre).
- Base: branch `spike/lowpoly-dw1` (spike da DW1 sem commit) — o código do spike é reescrito usando os utilitários da Task 1.

## Review Focus

1. Copa transparente com contorno opaco por cima esconderia o parceiro → contorno de `FadeCrowns` precisa sumir junto (teste na Task 1).
2. Contorno com culling errado some de repente ao girar a câmera → a malha de contorno do `FadeCrowns` zera `boundingSphere` quando muda (teste na Task 1).
3. Troca de bioma (`MapView.setBiome`) deixando malhas `-ink` sobrando → coberto pelo teste existente de `setBiome`; o teste de dispose cobre materiais novos.
4. Núcleo ilegível → conferência visual na Task 5 (objetos mais claros que o chão).
5. Decoração com contorno quebrando "nada alto fora dos obstáculos" → o teste existente roda em todos os biomas a cada task.

---

### Task 1: Utilitários de contorno e cor por instância

**Files:**
- Modify: `src/render/biomes/common.ts`
- Test: `tests/render/lowpoly.test.ts` (novo)

**Interfaces:**
- Produces:
  - `hull(bag: Bag, geo: THREE.BufferGeometry, k?: number): THREE.BufferGeometry` — clone escalado `k` (padrão 1.07) em torno do centro da caixa.
  - `inkMaterial(bag: Bag, color?: number): THREE.MeshBasicMaterial` — `side: BackSide`, cor padrão `0x14240f`.
  - `colorsAt(mesh: THREE.InstancedMesh, fn: (i: number) => THREE.Color): THREE.InstancedMesh`.
  - `tint(base: number, i: number, dh?: number, dl?: number): THREE.Color` — HSL do `base` variado por `sin(i·k)` (determinístico).
  - `class InkCrowns { readonly mesh: THREE.InstancedMesh; constructor(bag, name, geo, mat, fade: FadeCrowns, k?: number); update(): void }` — `mesh.name = name`, copia matrizes e `count` de `fade.opaque` e zera `boundingSphere`.

- [ ] **Step 1: Testes que falham** em `tests/render/lowpoly.test.ts`:
  - `hull` de uma caixa 1×1×1 transladada para (0, 5, 0) com k = 1.1: caixa nova tem lado 1.1 e mesmo centro (0, 5, 0); a geometria original não muda.
  - `inkMaterial(bag).side === THREE.BackSide`.
  - `tint(0x408040, 3)` ≠ `tint(0x408040, 4)` e `tint(0x408040, 3)` igual a si mesmo em duas chamadas.
  - `InkCrowns` sobre um `FadeCrowns` de 3 copas: após `update()`, `mesh.count === 3`; mandar a câmera tapar uma copa e chamar `fade.update(...)` + `ink.update()` → `mesh.count === 2` e `mesh.boundingSphere === null`.
- [ ] **Step 2:** `npx vitest run tests/render/lowpoly.test.ts` → FAIL (exports não existem).
- [ ] **Step 3:** Implementar os 5 exports em `common.ts`.
- [ ] **Step 4:** `npx vitest run tests/render/lowpoly.test.ts` → PASS.
- [ ] **Step 5:** Commit `feat(render): utilitários de contorno e cor por instância para o low-poly`.

### Task 2: Floresta DW1

**Files:**
- Modify: `src/render/biomes/forestDw1.ts` (reescrever o spike com os utilitários)
- Modify: `tests/render/biomes.test.ts`

**Interfaces:**
- Consumes: Task 1.
- Produces: malhas `tree-trunk-ink`, `tree-crown-ink`, `rock-ink`, `decor-bush-ink`, `decor-stump-ink`; decoração nova `decor-mushroom-stem`, `decor-mushroom-cap`.

- [ ] **Step 1: Testes que falham** em `biomes.test.ts`, num `test.each` com a tabela `INKED: Record<BiomeId, string[]>` (por ora só `'floresta-dw1': ['tree-trunk', 'rock']`, demais `[]`):
  - para cada nome, existe `<nome>-ink` com `count` igual ao do objeto;
  - `CROWN[id]-ink` existe e `count` = `count` da copa opaca, antes e depois do `update` que tapa uma copa;
  - nenhum material de malha listada em `INKED[id]` nem da copa tem `map`.
  - DW1: existe `decor-mushroom-cap` com `count > 50` e `instanceColor`.
- [ ] **Step 2:** rodar → FAIL.
- [ ] **Step 3:** Implementar: copas `crownGeometry(bag, 0)` + cor `HSL(0.29 ± 0.035, 0.5, 0.36 ± 0.07)`; tronco cilindro de 6 lados `0x7a5233`; pedra irregular (mover `lumpyRock` do spike para `forestDw1.ts`) com `tint` cinza `HSL ~0.2, 0.1, 0.36`; arbustos e pedrinhas com cor por instância; cogumelos (talo `0xf2ead8`, chapéu `0xd8432f / 0xe8a23a / 0xf0e6d0`, moitinhas de 3–5, 120 no total); contornos pela Task 1. Ajustar o teste de dispose: a copa não tem mais `map` (checar a textura do chão no lugar).
- [ ] **Step 4:** `npx vitest run tests/render` → PASS.
- [ ] **Step 5:** Commit `feat(render): Floresta DW1 em low-poly estilizado`.

### Task 3: Floresta DW3

**Files:** Modify `src/render/biomes/forestDw3.ts`, `tests/render/biomes.test.ts` (`INKED['floresta-dw3'] = ['pine-trunk', 'metal-box', 'metal-pipe']`).

**Interfaces:** Consumes Task 1. Produces `pine-crown-ink`, `pine-trunk-ink`, `metal-box-ink`, `metal-pipe-ink`, `decor-stump-ink`, `decor-sign-ink`.

- [ ] **Step 1:** Estender `INKED` (+ asserção de cor por instância em `metal-box`) → rodar → FAIL.
- [ ] **Step 2:** Implementar: pinheiros `pineGeometry` com 6 lados, verde frio `HSL(0.36 ± 0.03, 0.45, 0.3 ± 0.06)`; troncos/tocos `0x6e4a30`; caixas e canos cinza-azulado `HSL(0.58, 0.12, 0.55 ± 0.06)`; brilho ciano mantido; placas `0xe6c85a` chapadas; penhasco em 2 tons de terra sem textura (`flatShading`, `0xb08a5c` com variação por face pelo próprio flat shading).
- [ ] **Step 3:** `npx vitest run tests/render` → PASS.
- [ ] **Step 4:** Commit `feat(render): Floresta DW3 em low-poly estilizado`.

### Task 4: Fábrica

**Files:** Modify `src/render/biomes/factory.ts` (só `buildFactory` e helpers), `tests/render/biomes.test.ts` (`INKED.fabrica = ['machine']`).

**Interfaces:** Consumes Task 1. Produces `tank-ink`, `machine-ink`, `decor-barrel-ink`, `decor-crate-ink`. Contorno da Fábrica `0x1c1a16`.

- [ ] **Step 1:** Estender `INKED` → FAIL.
- [ ] **Step 2:** Implementar: tanque em 2 tons — corpo creme `0xe8dcc8` e anéis/domo ferrugem `0xa8582f` (geometria com grupos de material ou dois `InstancedMesh` com as mesmas matrizes: `tank` corpo e `tank-ring`), cor por instância no corpo; máquina cinza `0x8c8e88` com tampa mais clara; barris `0xb04a2a`, caixotes `0xb88a5a`, canos `0x9a6040`, cones laranja; faixas de perigo e neon mantidos; prédios da borda chapados `0xc8c6bc`. Se `tank-ring` for malha separada, ela precisa acompanhar o fade (usar um segundo `FadeCrowns` com as mesmas copas) — escolher a geometria única com dois materiais se o `FadeCrowns` não aceitar array de materiais.
- [ ] **Step 3:** `npx vitest run tests/render` → PASS.
- [ ] **Step 4:** Commit `feat(render): Fábrica em low-poly estilizado`.

### Task 5: Núcleo

**Files:** Modify `src/render/biomes/factory.ts` (`buildFactoryCore`), `tests/render/biomes.test.ts` (`INKED.nucleo = ['console']`).

**Interfaces:** Consumes Task 1. Produces `gear-ink`, `console-ink`, `decor-crate-ink`. Contorno do Núcleo `0x050807`.

- [ ] **Step 1:** Estender `INKED` + asserção: cor média das instâncias de `gear` com luminância HSL ≥ 0.45 → FAIL.
- [ ] **Step 2:** Implementar: engrenagens grafite claro `HSL(0.4, 0.06, 0.5 ± 0.06)`, consoles `0x5c6662`, caixotes `0x4c5652`; telas, lâmpadas e filetes neon iguais.
- [ ] **Step 3:** `npx vitest run tests/render` → PASS.
- [ ] **Step 4:** Commit `feat(render): Núcleo em low-poly estilizado`.

### Task 6: Conferência e fechamento

- [ ] **Step 1:** `npx vitest run`, `npx tsc --noEmit`, `npm run build` → tudo verde.
- [ ] **Step 2:** Chrome em `http://digibonk.local/?debug`: foto dos 4 biomas com "Trocar bioma"; conferir contorno visível, copas/tanques/engrenagens ficando transparentes sem contorno na frente do parceiro, Núcleo legível.
- [ ] **Step 3:** `tools/painel/conteudo.json`: em `planos`, nova entrada `{ "n": "Visual", "d": "28/11", "t": "Objetos do cenário em low-poly", ... "f": "plans/2026-11-28-digibonk-objetos-lowpoly.md" }`; `npm run painel`.
- [ ] **Step 4:** Commit `docs: painel com o low-poly dos objetos`.
