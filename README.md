# HistoLab · da biópsia ao diagnóstico

Jogo educativo de histologia para o navegador. O aluno acompanha uma amostra do paciente até o laudo:
coleta da biópsia, fixação, processamento, microtomia, coloração, microscopia e interpretação. O objetivo é
mostrar de onde vem o corte histológico e treinar a orientação e a interpretação de lâminas.

**Jogue online: <https://guiolive-spot.github.io/HistoLab_Game/>**

Material didático do Instituto de Biologia (IB) da Unicamp, de autoria do Prof. Dr. Guilherme Oliveira Barbosa (Laboratório SPOT).

## Como abrir

Acesse <https://guiolive-spot.github.io/HistoLab_Game/> (página de entrada) ou vá direto ao jogo em
<https://guiolive-spot.github.io/HistoLab_Game/jogo.html>.

Para usar sem internet, baixe o repositório e abra `index.html` num navegador: não há instalação nem dependências.

## Fases

1. **Pele normal**: biópsia por punch, fixação, processamento, microtomia, HE; epiderme, derme, hipoderme e anexos.
2. **Intestino grosso**: as quatro camadas da parede em HE, picrosirius e azul de toluidina.
3. **Normal vs câncer**: cólon normal e adenocarcinoma lado a lado, até o laudo (pT1).

## Estrutura

| Arquivo | Conteúdo |
| --- | --- |
| `index.html` | Página de entrada: ideia, objetivos, fases e referências |
| `jogo.html` | O jogo |
| `css/style.css` | Visual (preto e branco Unicamp, verde e azul) |
| `js/geom.js` | Geometria e desenho célula a célula |
| `js/tissues.js` | Paletas das colorações e tecido da pele |
| `js/tissues-colon.js` | Cólon normal e adenocarcinoma |
| `js/scenes.js` | Cenas de bancada (instrumentos, frascos, micrótomo…) |
| `js/engine.js` | Motor do jogo: microscópio, tipos de passo, pontuação |
| `js/phases.js` | Conteúdo das fases (perguntas, explicações, alvos) |
| `assets/` | Logotipos |

## Como adicionar uma fase

No fim de `js/phases.js`, acrescente um bloco `HL.addPhase({...})` com `id`, `title`, `sub`, `diagnosis`,
`takeaways`, `glossary` e `steps`. Cada passo tem um `type`:

- `info`: texto e cena;
- `choice`: pergunta de múltipla escolha, com explicação em cada opção;
- `slider`: valor numérico com faixa correta (profundidade, volume, tempo, espessura);
- `order`: ordenar etapas;
- `reveal`: comparar duas colorações do mesmo corte;
- `identify`: marcar estruturas no microscópio. Um alvo pode ser uma camada (`regionAt` do tecido) ou uma
  estrutura registrada no desenho (`m.feat`); toda ocorrência registrada é aceita.

Um tecido novo é criado com `HL.addTissue(id, {w, h, build, regionAt})`, como em `js/tissues-colon.js`.

## Autoria

**Prof. Dr. Guilherme Oliveira Barbosa**
Professor de Biologia Tecidual (Histologia)
Departamento de Biologia Estrutural e Funcional
Laboratório de Sinalização Parácrina na Organização Tecidual (SPOT)
Instituto de Biologia, Universidade Estadual de Campinas (Unicamp)

### Como citar

BARBOSA, G.O. *HistoLab: da biópsia ao diagnóstico*. Campinas: Instituto de Biologia, Unicamp, 2026.
Disponível em: <https://guiolive-spot.github.io/HistoLab_Game/>.

## Referências para estudo

1. JUNQUEIRA, L.C.; CARNEIRO, J. *Histologia Básica: texto e atlas*. 14. ed. Rio de Janeiro: Guanabara Koogan, 2023.
2. JOAZEIRO, P.P.; PEREIRA, L.A.V.D.; CONSONNI, S.R. *Histologia & Microscopia Virtual*. Maringá: The Life Press, 2021. Disponível em: <http://www.histologia.com.br>.

Os desenhos são esquemáticos, inspirados em lâminas reais mas não fotográficos. Os casos clínicos são fictícios.
