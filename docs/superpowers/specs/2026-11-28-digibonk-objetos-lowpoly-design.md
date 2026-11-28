# Objetos do cenário em low-poly estilizado — desenho curto

**Data:** 28/11/2026 · **Tamanho:** mudança pequena/média (só render dos 4 biomas)

## Por quê
O Wallace achou os cenários "vazios e mortos" e os objetos com cara de primitiva 3D. Esta etapa cuida **só do design
dos objetos do cenário** (árvores, pedras, tanques, máquinas, engrenagens, decoração). Encher o mapa e dar movimento
(vento, partículas, luzes) e os objetos de jogo (baús, altares, terminal, pontos de missão) ficam para etapas seguintes.

## Abordagens consideradas
- **A · Low-poly estilizado** (escolhida, testada no spike `spike/lowpoly-dw1` e aprovada): faces chapadas em 2–3 tons,
  contorno escuro, cor variando por cópia, gerado em código no sistema atual. Leve e bom de qualquer ângulo.
- B · Objetos 2D pintados (billboards): combina com os sprites, mas exige arte por objeto e fica chapado ao girar a câmera.
- C · Modelos 3D prontos (CC0): mais detalhe, mas estilo inconsistente, mais peso e quase nada com cara de Fábrica/Núcleo.

## Regras do estilo (valem para os 4 biomas)
1. **Objetos sem textura de foto**: material `MeshLambertMaterial` com `flatShading`, cor sólida. Texturas continuam
   no **chão** (não entra nesta etapa) e nos **gráficos**: faixa de perigo amarela/preta fica.
2. **Cor por instância** com pequena variação de tom/brilho, para cópias não parecerem carimbo.
3. **Contorno escuro** (casca invertida: mesma forma ~6–12% maior, só face de trás, cor quase preta do bioma) nos
   **objetos que colidem** e na decoração média (arbusto, toco, barril, caixote, console). Sem contorno em tufos, flores,
   cabos e decoração muito pequena, nem na borda distante (centenas de cópias).
4. Peças que ficam transparentes na frente do parceiro (copas, tanques, engrenagens): o contorno acompanha só as
   opacas, como no spike.
5. Neon e telas (Fábrica, Núcleo, metal da DW3) continuam `MeshBasicMaterial` brilhante.
6. O contorno vira utilitário comum em `src/render/biomes/common.ts` (`hull`, `colorsAt`, e um helper que faz o
   contorno de um `FadeCrowns` seguir as opacas), para os 4 biomas usarem igual.

## Por bioma
- **Floresta DW1:** o que o spike já faz (árvores facetadas, pedras irregulares, arbustos, tocos, cogumelos), arrumado.
- **Floresta DW3:** pinheiros facetados em verde mais frio, troncos e tocos com contorno; caixas/canos de metal em
  cinza-azulado chapado com o brilho ciano; placas amarelas chapadas; penhasco em 2 tons de terra.
- **Fábrica:** tanques com corpo + anéis em 2 tons (ferrugem/creme), máquinas em cinza com tampa mais clara, barris
  vermelho-ferrugem, caixotes em madeira, cones laranja; faixas de perigo mantidas; prédios da borda chapados.
- **Núcleo:** engrenagens e consoles em grafite com faces claras/escuras e contorno, telas e filetes em neon verde.
  Leve aumento de brilho dos objetos para o Núcleo não ficar ilegível (só objetos, sem mexer na luz geral).

## Fora do escopo
Densidade de decoração, chão, animação, partículas, luz geral, baús/altares/terminal/pontos de missão.

## Testes
`tests/render/biomes.test.ts`: em cada bioma, os objetos que colidem têm malha de contorno com a mesma quantidade
de instâncias; materiais de objeto não usam `map` (exceto faixa de perigo); copas/tanques/engrenagens têm cor por
instância. Conferência visual no Chrome dos 4 biomas, antes e depois.

## Fica com quem implementar
Tons exatos, espessura de cada contorno, número de faces de cada forma.
