# LP 3D Igreja — Templo PIB Curitiba 2026 + "Montar palco"

Landing page em Three.js do templo da PIB Curitiba, feita com o modelo real do SketchUp. Tem um modo **Montar palco**, onde o usuário arrasta instrumentos, equipamentos, cadeiras do coral e personagens para o palco e depois gera um PDF da montagem.

- Repositório (público, branch `main`): https://github.com/fabermota-maker/montar_palco_pib_26tt
- Site (GitHub Pages, atualiza ~1 min depois do push): https://fabermota-maker.github.io/montar_palco_pib_26tt/

## Regras de trabalho (obrigatórias)

1. **Responder sempre em português do Brasil.**
2. **Ser fiel ao projeto.** Usar só a geometria real do SKP/GLB. Nunca inventar estrutura nem medida. Se algo não puder ser lido do modelo, avisar e parar. Medida provisória tem que ser dita como provisória (e registrada na `observacao` do item).
3. **Nunca mexer nos originais do usuário:** arquivos `.skp`, `INSTRUMENTS 3D/`, `model_src/`.
4. **Nunca apagar nem sobrescrever a montagem do usuário** (`localStorage['pib-montagem']`). Antes de testar, fazer backup em `sessionStorage` e restaurar depois. Nunca deixar itens de teste salvos.
5. **Perguntar antes de baixar ou instalar qualquer coisa.**
6. **Não duplicar itens da biblioteca:** se o arquivo repete um tipo que já existe, não adicionar.
7. **Manter a LP leve e rápida** (GLBs comprimidos com meshopt + webp, sem bibliotecas pesadas novas).
8. **Toda mudança: commit + push + conferir online** (curl no site até aparecer o trecho novo).
9. **"save"** = copiar `assets data index.html lib models serve.js` para `_versoes/<AAAA-MM-DD>_<descricao>/` + commit + push.
10. Mudanças em `data/biblioteca.json` que não foram feitas por mim podem vir do botão **"Aplicar"** (o usuário ajusta medidas na página e o `serve.js` grava no arquivo). Perguntar antes de commitar essas.
11. Mensagens de commit terminam com `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.

## Estrutura

| Caminho | O que é |
|---|---|
| `index.html` | Toda a aplicação (~2.250 linhas, JS em módulo, Three.js r160 via importmap, jsPDF 2.5.1) |
| `serve.js` | Servidor local: `node serve.js` → http://localhost:8765. `POST /salvar-medidas` grava medidas no `biblioteca.json`. Manda `.svg` como octet-stream (por isso os sprites são carregados via fetch → Blob → canvas) |
| `data/biblioteca.json` | Itens da biblioteca: `id, nome, categoria, arquivo, medidas {largura, profundidade, altura}, frente` (graus; lado que a plateia vê), `credito` (CC-BY), `precisaApoio`, `apoio`, `coral`, `base`, `sprite`, `retornos`, `oculto` |
| `data/equip_fixos.json` | 24 equipamentos fixos padrão do palco (travados, fora do `pib-montagem`, botão "equip.fixos") |
| `data/poltronas*.json`, `plateia_skp.json`, `cotas.json`, `paredes_internas.json` | Plateia (3.489 poltronas da planta oficial), cotas e paredes |
| `models/templo.glb` | Templo exportado do SKP (SketchUp → DAE → Blender → gltf-transform) |
| `models/instrumentos/` | GLBs da biblioteca |
| `assets/` | Texturas, telão, planta e personagens 2D (`regente.svg`, `backvocal.svg`, `dirigente.svg`) |
| `lib/postprocessing-stub.js` | Stub do importmap para a N8AO |
| `_versoes/`, `model_src/`, `INSTRUMENTS 3D/` | Só locais (no `.gitignore`) |

## Conceitos do `index.html`

- **Cards** (abas laterais): Equip. Som, Equip. Vídeo, Instrumentos (ordem alfabética) e por último **Conjunto**. Categoria → card em `CARD_OF_CAT`. Categorias atuais incluem Cordas, Metais, Drum, Sinos, Acessórios, Equip. fixos, Equip. Vídeo fixos e **Direção**.
- **Superfícies:** `surfaceAt(x, z)` lê o piso real por raycast em `walkMeshes` (lento, ~0,9 ms/raio). `tierAt` usa só as faces planas dos degraus. `footprintOK` exige os 4 cantos no mesmo nível.
- **Plataforma do palco** (andaime com decks amarelos): começa oculta (Camadas). Com ela visível, os itens podem ficar em cima (as frestas entre módulos são ignoradas via `PLAT_BOX`). Ao ocultar, os itens em cima dela somem junto (`syncPlatItems`).
- **Ligações entre itens:** `attach`/`userData.sobre` (sino sobre a mesa) e `follow`/`userData.segue` (retornos do Regente). `carry(o)` move os dois tipos. Salvos como `s` e `f` no `pib-montagem`.
- **Conjunto** (antigo "Kit music."): ícones em `KIT`, guardados em `userData.kit` (campo `k`). Conjunto padrão ao arrastar: tabelas do usuário em `CONJ` / `CONJ_OF` (VL, GT, BX, TC, PN, RG, BV, DR). O n-ésimo item do tipo recebe o n-ésimo conjunto.
- **Coral:** `FILEIRAS=[43,44,49,53,51]`, `CHOIR_MAX=240`, preenchido do meio para as pontas. `APOIO=20` cadeiras nos degraus do lado direito (6/7/7), sem invadir os blocos amarelos das escadas (lidos da geometria). A janela do coral leva ~9 s no primeiro cálculo.
- **Personagens 2D** (`entry.sprite`): plano com textura do SVG, sempre virado para a câmera (billboard). O Regente traz 2 monitores JBL JRX200 ligados a ele.
- **PDF** (A4 paisagem): página 1 só a planta do palco (sem paredes e poltronas, só números). Da página 2 em diante: resumo e cartões 4 por linha com foto, medida, ícones do conjunto e tabela "Espaço no palco".
- **Sombras:** VSMShadowMap suave. Para sprites, `customDepthMaterial` com alphaTest.
- `window.BUILD` expõe funções internas para testes (build, surfaceAt, openCoro, gerarPdf, enterBuild, setCollapsed…).

## Como testar na prévia

- Servidor: configuração `lp-igreja` (porta 8765) do preview, ou `node serve.js` nesta pasta.
- Arrasto sintético da biblioteca: `pointerdown` no `#lib .item[data-id] b`, vários `pointermove` na janela, esperar ~1,5 s, `pointerup`. Precisa de viewport de pelo menos 1280×800 (abaixo disso entra o layout mobile). Voltar o viewport ao normal no fim.
- Sempre: backup do `pib-montagem` → teste → restaurar → recarregar.

## Pipeline de modelos

- **SketchUp 2026** sem interface: `SketchUp.exe arquivo.skp -RubyStartup script.rb` (passar o .skp junto evita a trava na tela de boas-vindas). Grupos com subgrupos espelhados saem deformados no DAE: achatar em memória (explode, sem salvar) e exportar separado.
- **Blender 3.3** sem interface para limpar/converter. Materiais "PBR Dielectric/Metal" e Cycles Diffuse/Glossy saem brancos no glTF (converter para Principled). Nó Bump vira normal map errado (desligar).
- **gltf-transform** `optimize --palette false --simplify false` (meshopt + webp). Para reduzir peças texturizadas usar `simplify`, não o decimate do Blender.
- Arquivos novos chegam em `INSTRUMENTS 3D/` (01_EQP FILM, 02_INST, 03_EQP_SOM), muitas vezes com escala errada: conferir a medida real com o usuário.
