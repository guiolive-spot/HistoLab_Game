/* HistoLab · conteúdo das fases. Para criar um desafio novo, adicione HL.addPhase({...}) no fim deste arquivo
   (ou em outro arquivo js carregado depois de engine.js). Campos: id, title, sub, diagnosis, takeaways[], glossary[[termo, def]], steps[].
   Cada passo: {type, st (estação da rota), title, text, ...campos do tipo}. Veja engine.js para os tipos. */
{
const HL = window.HL;

/* ===================== FASE 1 · PELE NORMAL ===================== */
HL.addPhase({
  id: 'pele', title: 'Pele normal', sub: 'Biópsia, fixação e HE',
  diagnosis: 'Pele com epiderme, derme e hipoderme preservadas',
  takeaways: [
    'O corte histológico é uma fatia de 4–5 µm de uma peça que foi coletada, fixada, desidratada, incluída em parafina e corada.',
    'Sem coloração quase nada se vê: os tecidos são transparentes. A hematoxilina (básica) cora núcleos de roxo; a eosina (ácida) cora citoplasma e colágeno de rosa.',
    'Orientar a peça perpendicular à superfície permite ver as camadas em sequência: epiderme → derme → hipoderme.',
    'Para se orientar, procure primeiro o epitélio (borda livre, muito núcleo), depois siga para a profundidade.'
  ],
  glossary: [
    ['Punch', 'Bisturi circular descartável que retira um cilindro de pele com todas as camadas.'],
    ['Fixação', 'Interrompe a autólise e preserva a estrutura; o formol forma pontes entre proteínas.'],
    ['Diafanização', 'Troca do álcool por um solvente miscível com parafina (xilol); a peça fica translúcida.'],
    ['Basofilia / acidofilia', 'Afinidade por corantes básicos (hematoxilina) ou ácidos (eosina).']
  ],
  steps: [
    {type: 'info', st: 'Paciente', scene: 'arm', title: 'Uma biópsia de pele normal',
     text: 'Paciente de 34 anos terá retirado um pequeno fragmento de pele normal do antebraço, para comparação com uma lesão. Sua missão: levar esse fragmento até a lâmina e reconhecer cada camada ao microscópio.'},
    {type: 'choice', st: 'Biópsia', scene: 'tray', title: 'Escolha o instrumento',
     q: 'Qual instrumento retira um cilindro de pele com todas as camadas, de forma rápida e padronizada?',
     opts: [
       {t: 'Punch de 4 mm', ok: true, why: 'Isso. O punch corta um cilindro que vai da epiderme à hipoderme, ideal para dermatologia.'},
       {t: 'Agulha fina (punção aspirativa)', why: 'A punção aspirativa colhe células soltas (citologia), sem a arquitetura do tecido. Para histologia precisamos do fragmento inteiro.'},
       {t: 'Bisturi, raspando só a superfície (shaving)', why: 'O shaving pega só a epiderme e a derme superficial. Perderíamos a hipoderme.'}
     ]},
    {type: 'slider', st: 'Biópsia', scene: 'depth', title: 'Profundidade do punch',
     text: 'O punch gira e desce pela pele. Pare quando o cilindro contiver as três camadas, sem atingir o músculo.',
     q: 'Até que profundidade o punch deve descer?', min: .5, max: 9, step: .5, start: 1, unit: 'mm', ok: [3.5, 7.5],
     msg: {low: 'Raso demais: o cilindro ainda não chegou à hipoderme (tecido adiposo).', high: 'Fundo demais: você chegou ao músculo, desnecessário para esta biópsia.', ok: 'Ótimo. O cilindro contém epiderme, derme e um pouco de hipoderme.'}},
    {type: 'info', st: 'Biópsia', scene: 'transfer', anim: true, title: 'Da pele para o frasco',
     text: 'O punch sai com o cilindro de pele: epiderme em cima, derme no meio e um pouco de gordura (hipoderme) embaixo. Na prática, o cilindro é levantado com uma pinça delicada, sem esmagar, e a base é cortada com tesoura. Ele vai na hora para um frasco identificado com o nome do paciente e o local da biópsia. Cada minuto fora do fixador é tempo de autólise.'},
    {type: 'choice', st: 'Fixação', scene: 'jar', sceneV: 15, title: 'Escolha o fixador',
     q: 'Em que líquido o fragmento deve ser colocado logo após a coleta?',
     opts: [
       {t: 'Formalina 10% tamponada', ok: true, why: 'Correto. É o fixador de rotina: preserva bem a morfologia e é compatível com HE e imuno-histoquímica.'},
       {t: 'Soro fisiológico', why: 'Soro não fixa. As enzimas da própria célula começam a digeri-la (autólise) em minutos.'},
       {t: 'Água destilada', why: 'Além de não fixar, a água é hipotônica: as células incham e se rompem.'},
       {t: 'Álcool 70%', why: 'Álcool fixa por desidratação e retrai muito o tecido. É usado em citologia, não para biópsias de rotina.'}
     ]},
    {type: 'slider', st: 'Fixação', scene: 'jar', title: 'Quanto fixador?',
     q: 'Qual a proporção entre o volume de formol e o volume da peça?', min: 1, max: 30, step: 1, start: 2, unit: ': 1', ok: [10, 20],
     msg: {low: 'Pouco fixador: ele se esgota e o centro da peça sofre autólise.', high: 'Funciona, mas é desperdício e gera mais resíduo tóxico. A recomendação é 10 a 20 vezes.', ok: 'Isso: 10 a 20 vezes o volume da peça.'}},
    {type: 'slider', st: 'Fixação', scene: 'fixTime', title: 'Tempo de fixação',
     q: 'Por quanto tempo a peça fica no formol?', min: 1, max: 96, step: 1, start: 2, unit: 'h', ok: [12, 48],
     msg: {low: 'O formol penetra devagar. O centro ainda não foi fixado.', high: 'Tempo demais endurece a peça e prejudica técnicas como a imuno-histoquímica.', ok: 'Fixação adequada: entre 6–12 h para fragmentos pequenos e até 48 h. Aqui, 24 h é o ideal.'}},
    {type: 'order', st: 'Processamento', scene: 'processor', title: 'Processamento: da água à parafina',
     text: 'A parafina não se mistura com água. Por isso a peça passa por uma sequência de banhos antes de ser incluída.',
     q: 'Coloque as etapas na ordem certa.',
     items: ['Lavagem do fixador', 'Desidratação em álcoois crescentes (70% → 100%)', 'Diafanização no xilol', 'Impregnação em parafina líquida (≈60 °C)', 'Inclusão: bloco de parafina'],
     hint: 'Lembre: primeiro tirar a água, depois um solvente que se mistura com a parafina.',
     why: 'Exato. O álcool retira a água, o xilol retira o álcool e deixa a peça translúcida, e a parafina quente ocupa os espaços. Ao esfriar, forma um bloco firme o bastante para ser cortado.'},
    {type: 'choice', st: 'Microtomia', scene: 'orient', title: 'Orientação no bloco', keep: true,
     q: 'Para ver as camadas da pele em sequência na lâmina, como orientar o cilindro no bloco?',
     opts: [
       {t: 'A: cortar perpendicular à superfície da pele', ok: true, why: 'Sim. Cada fatia mostra da superfície (epiderme) até a profundidade (hipoderme). É o corte que você verá no microscópio.'},
       {t: 'B: cortar paralelo à superfície', why: 'Um corte paralelo (tangencial) mostra uma camada de cada vez: só epiderme, ou só derme. Fica muito difícil se orientar.'}
     ]},
    {type: 'slider', st: 'Microtomia', scene: 'microtome', title: 'Espessura do corte',
     q: 'Qual a espessura de rotina para cortes em parafina corados por HE?', min: 1, max: 15, step: 1, start: 12, unit: 'µm', ok: [3, 6],
     msg: {low: 'Fino demais para a parafina: o corte rasga e dobra.', high: 'Espesso demais: várias camadas de células se sobrepõem e a imagem fica borrada.', ok: 'Correto: 4–5 µm, menos que o diâmetro de uma hemácia (≈7 µm). A fita é esticada em banho-maria e pescada na lâmina.'}},
    {type: 'order', st: 'Coloração', scene: 'rack', title: 'Bateria de coloração HE',
     q: 'O corte está na lâmina, ainda com parafina. Ordene a coloração.',
     items: ['Desparafinizar no xilol', 'Hidratar em álcoois decrescentes até a água', 'Hematoxilina (núcleos)', 'Lavar e diferenciar', 'Eosina (citoplasma)', 'Desidratar, xilol e montar com lamínula'],
     hint: 'Os corantes são aquosos: o corte precisa voltar à água antes de corar.',
     why: 'Perfeito. É o processamento ao contrário: tira a parafina, volta à água, cora, e desidrata de novo para montar a lamínula com resina.'},
    {type: 'reveal', st: 'Coloração', tissue: 'skin', stains: ['none', 'he'], title: 'Antes e depois da coloração',
     q: 'Arraste até o fim e compare o mesmo corte sem coloração e corado por HE.',
     why: 'Sem coloração o corte é quase transparente: o contraste vem do corante. A hematoxilina, básica, liga-se a ácidos nucleicos (núcleos roxos). A eosina, ácida, liga-se a proteínas do citoplasma e ao colágeno (rosa).'},
    {type: 'identify', st: 'Microscopia', tissue: 'skin', stain: 'he', stains: ['none', 'he'], title: 'Encontre as três camadas',
     text: 'Comece na objetiva de 4× (panorâmica). A borda livre com muitos núcleos é a epiderme. Qualquer ponto da camada certa vale.',
     q: 'Marque cada camada na lâmina.',
     targets: [
       {id: 'epiderme', label: 'Epiderme', ask: 'Procure a faixa superficial, de células coladas e muitos núcleos roxos.', hint: 'É a borda de cima, com a capa rosa de queratina.', why: 'Epiderme: epitélio estratificado pavimentoso queratinizado. Não tem vasos; nutre-se por difusão a partir da derme.'},
       {id: 'derme', label: 'Derme', ask: 'Agora a camada rosa, rica em fibras, logo abaixo do epitélio.', hint: 'Fica entre o epitélio e o tecido gorduroso.', why: 'Derme: tecido conjuntivo. A parte papilar (frouxa) encaixa-se nas cristas epidérmicas; a reticular tem feixes grossos de colágeno.'},
       {id: 'hipoderme', label: 'Hipoderme', ask: 'Por fim, a camada profunda de células grandes e “vazias”.', hint: 'Procure os círculos claros no fundo do corte.', why: 'Hipoderme: tecido adiposo. A gordura foi dissolvida pelo álcool e xilol no processamento, por isso os adipócitos parecem vazios.'}
     ]},
    {type: 'identify', st: 'Microscopia', tissue: 'skin', stain: 'he', mag: 1, title: 'Anexos e detalhes',
     text: 'Use 10× e 40× para os detalhes. A objetiva de 40× tem anel azul, a de 10× amarelo e a de 4× vermelho.',
     q: 'Encontre estas estruturas.',
     targets: [
       {id: 'corneo', label: 'Estrato córneo', ask: 'Lamelas rosas, sem núcleos, no topo da epiderme.', why: 'Células mortas, achatadas, cheias de queratina. Sem núcleo, ficam só rosas.'},
       {id: 'basal', label: 'Camada basal', ask: 'A fileira de núcleos colunares encostada na derme. Use 40×.', hint: 'Siga a linha ondulada entre epiderme e derme.', why: 'A camada basal divide-se e renova a epiderme. É onde começam muitas alterações neoplásicas.'},
       {id: 'foliculo', label: 'Folículo piloso', ask: 'Um tubo oblíquo de epitélio que desce da superfície até a hipoderme.', hint: 'Fica no lado direito do corte.', why: 'Folículo piloso: invaginação da epiderme que produz o pelo.'},
       {id: 'sebacea', label: 'Glândula sebácea', ask: 'Lóbulos claros, espumosos, encostados no folículo.', why: 'Glândula holócrina: a célula inteira se desfaz para liberar o sebo dentro do folículo.'},
       {id: 'sudoripara', label: 'Glândula sudorípara', ask: 'Um novelo de tubos pequenos na derme profunda.', hint: 'Na derme profunda, junto à gordura: novelos de pequenos tubos.', why: 'Glândula tubular enovelada; o ducto sobe e se abre na superfície.'}
     ]},
    {type: 'choice', st: 'Interpretação', tissue: 'skin', title: 'Interprete',
     q: 'Por que os adipócitos da hipoderme aparecem “vazios” no HE?',
     opts: [
       {t: 'O álcool e o xilol do processamento dissolveram os lipídios', ok: true, why: 'Exato. É um artefato técnico conhecido. Para ver gordura usa-se corte por congelação e corantes como o Sudan.'},
       {t: 'São células mortas sem citoplasma', why: 'Não. Os adipócitos estão vivos; o citoplasma é uma borda fina empurrada por uma grande gota de gordura.'},
       {t: 'A eosina não penetra na hipoderme', why: 'A eosina cora as bordas e os septos. O espaço vazio é onde estava a gordura.'}
     ]}
  ]
});

/* ===================== FASE 2 · INTESTINO E TRÊS COLORAÇÕES ===================== */
HL.addPhase({
  id: 'intestino', title: 'Intestino grosso', sub: 'HE, picrosirius e azul de toluidina',
  diagnosis: 'Parede colônica com quatro camadas preservadas',
  takeaways: [
    'O tubo digestivo tem quatro camadas: mucosa, submucosa, muscular externa e serosa (ou adventícia).',
    'Uma biópsia endoscópica pega só mucosa e um pouco de submucosa; para ver a parede inteira é preciso um segmento cirúrgico.',
    'Cada coloração responde a uma pergunta: o HE mostra a arquitetura; o picrosirius destaca o colágeno (vermelho); o azul de toluidina revela metacromasia em mastócitos e mucinas.',
    'No cólon, as criptas são retas, paralelas, cheias de células caliciformes: guarde essa imagem para a fase 3.'
  ],
  glossary: [
    ['Cripta de Lieberkühn', 'Glândula tubular reta da mucosa intestinal.'],
    ['Célula caliciforme', 'Célula epitelial que secreta muco; no HE parece um vacúolo claro.'],
    ['Metacromasia', 'O corante muda de cor ao se ligar a moléculas muito aniônicas (heparina, mucinas sulfatadas): azul vira púrpura.'],
    ['Picrosirius', 'Vermelho Sirius em ácido pícrico: liga-se às fibras de colágeno; o resto fica amarelo.']
  ],
  steps: [
    {type: 'info', st: 'Paciente', scene: 'gut', title: 'Agora, um órgão em camadas',
     text: 'Um segmento de cólon foi retirado em cirurgia. A margem distante da doença é normal e será sua lâmina de estudo. Vamos ver a mesma região com três colorações diferentes, em cortes seriados.'},
    {type: 'choice', st: 'Biópsia', scene: 'gut', sceneV: 1, sceneOk: 2, title: 'Que amostra mostra a parede toda?',
     q: 'Você quer ver todas as camadas da parede intestinal. Qual amostra serve?',
     opts: [
       {t: 'Segmento de ressecção cirúrgica', ok: true, why: 'Sim. A ressecção traz a espessura completa da parede: mucosa, submucosa, muscular e serosa.'},
       {t: 'Biópsia com pinça durante a colonoscopia', why: 'A pinça endoscópica é ótima para diagnóstico, mas pega só mucosa e um pouco da submucosa.'},
       {t: 'Raspado da mucosa', why: 'O raspado traz células soltas, sem arquitetura.'}
     ]},
    {type: 'choice', st: 'Fixação', scene: 'jar', sceneV: 15, title: 'Um cuidado a mais com o intestino',
     q: 'A mucosa intestinal sofre autólise muito rápido. O que fazer com a peça cirúrgica?',
     opts: [
       {t: 'Abrir o segmento, lavar o conteúdo e fixar logo, esticado sobre uma placa', ok: true, why: 'Correto. Abrir permite ao formol chegar à mucosa; esticar evita que a peça se enrole e distorça as camadas.'},
       {t: 'Fixar o tubo fechado, como veio', why: 'O formol não chega rápido à mucosa por dentro do tubo: as criptas se desfazem.'},
       {t: 'Deixar na geladeira até o dia seguinte, sem fixador', why: 'A refrigeração só atrasa a autólise. Sem fixador, a mucosa se perde.'}
     ]},
    {type: 'identify', st: 'Microscopia', tissue: 'colon', stain: 'he', title: 'As quatro camadas no HE',
     text: 'O HE é a coloração panorâmica: use-o para se orientar antes de qualquer técnica especial. A luz do intestino está no topo.',
     q: 'Marque as camadas, da luz para fora.',
     targets: [
       {id: 'mucosa', label: 'Mucosa', ask: 'A camada voltada para a luz, com glândulas tubulares paralelas.', why: 'Mucosa: epitélio cilíndrico com criptas, lâmina própria (conjuntivo frouxo cheio de linfócitos) e muscular da mucosa.'},
       {id: 'muscular da mucosa', label: 'Muscular da mucosa', ask: 'Uma faixa fina de músculo logo abaixo das criptas. Use 10×.', hint: 'É a linha fina que separa as criptas do conjuntivo frouxo.', why: 'Fina camada de músculo liso: limite inferior da mucosa. Essa linha será decisiva na fase 3.'},
       {id: 'submucosa', label: 'Submucosa', ask: 'Conjuntivo com vasos maiores, abaixo da mucosa.', why: 'Submucosa: tecido conjuntivo denso não modelado, com vasos, nervos (plexo de Meissner) e células de defesa.'},
       {id: 'muscular externa', label: 'Muscular externa', ask: 'Duas camadas grossas de músculo liso.', why: 'Camada circular interna e longitudinal externa. Entre elas, o plexo mioentérico (Auerbach) coordena o peristaltismo.'},
       {id: 'serosa', label: 'Serosa', ask: 'O revestimento mais externo, fino.', why: 'Conjuntivo coberto por mesotélio. Onde o órgão não é recoberto por peritônio, chama-se adventícia.'}
     ]},
    {type: 'identify', st: 'Microscopia', tissue: 'colon', stain: 'picro', stains: ['he', 'picro', 'tol'], title: 'Picrosirius: onde está o colágeno?',
     text: 'No picrosirius o colágeno fica vermelho e o músculo e o citoplasma, amarelos. Compare com o HE nos botões abaixo do microscópio.',
     q: 'Usando o picrosirius, marque:',
     targets: [
       {id: 'submucosa', label: 'Camada mais rica em colágeno', stain: 'picro', stainHint: 'Use o picrosirius: no HE, colágeno e músculo são ambos rosa.', ask: 'Qual camada fica mais vermelha?', why: 'A submucosa é a camada de colágeno mais abundante. É ela que dá resistência à parede: suturas cirúrgicas se apoiam nela.'},
       {id: 'muscular externa', label: 'Músculo (amarelo)', stain: 'picro', stainHint: 'Troque para o picrosirius para separar o músculo (amarelo) do colágeno (vermelho).', ask: 'Agora uma camada que fica amarela.', why: 'Músculo liso não é colágeno: fica amarelo pelo ácido pícrico. No HE você não separava bem as duas coisas.'},
       {id: 'serosa', label: 'Fina capa de colágeno externa', stain: 'picro', ask: 'Uma linha vermelha fina na borda externa.', why: 'A serosa também tem colágeno. Em fibroses, o picrosirius mostra o aumento de vermelho e permite medir sua área.'}
     ]},
    {type: 'identify', st: 'Microscopia', tissue: 'colon', stain: 'tol', stains: ['he', 'picro', 'tol'], title: 'Azul de toluidina: metacromasia',
     text: 'O azul de toluidina cora núcleos de azul. Moléculas muito aniônicas, como a heparina dos mastócitos e as mucinas, mudam a cor do corante para púrpura: é a metacromasia.',
     q: 'Com o azul de toluidina, encontre:',
     targets: [
       {id: 'caliciforme', label: 'Células caliciformes (muco púrpura)', stain: 'tol', stainHint: 'No HE o muco aparece claro e quase vazio. Troque para o azul de toluidina.', ask: 'Nas criptas, procure vacúolos púrpuras. Qualquer caliciforme vale.', hint: 'Estão em todas as criptas normais, intercaladas com as células cilíndricas. Use 10× ou 40×.', why: 'As mucinas ácidas das caliciformes coram em púrpura (metacromasia).'},
       {id: 'mastocito', label: 'Mastócito (grânulos púrpuras)', stain: 'tol', stainHint: 'No HE, o mastócito parece uma célula comum. Use o azul de toluidina.', ask: 'Na submucosa, células ovais cheias de grânulos púrpuras. Há várias: qualquer uma vale. Use 10× ou 40×.', hint: 'Estão espalhados pela submucosa, entre as fibras e perto dos vasos.', why: 'Os grânulos dos mastócitos têm heparina e histamina. São células da inflamação e da alergia, quase invisíveis no HE.'},
       {id: 'plexo', label: 'Plexo mioentérico', ask: 'Entre as duas camadas musculares, um grupo claro de células nervosas.', why: 'O plexo de Auerbach comanda o peristaltismo. Sua ausência causa a doença de Hirschsprung (megacólon congênito).'}
     ]},
    {type: 'choice', st: 'Interpretação', tissue: 'colon', title: 'Escolha a coloração certa',
     q: 'Um paciente com doença inflamatória crônica pode estar desenvolvendo fibrose da submucosa. Qual coloração ajuda a medir isso?',
     opts: [
       {t: 'Picrosirius', ok: true, why: 'Sim: o colágeno fica vermelho em fundo amarelo, e a área pode até ser quantificada em luz polarizada.'},
       {t: 'Azul de toluidina', why: 'O azul de toluidina destaca mastócitos e mucinas, não o colágeno.'},
       {t: 'Só o HE basta', why: 'No HE, colágeno e músculo liso são ambos rosa. Quantificar fibrose fica impreciso.'}
     ]}
  ]
});

/* ===================== FASE 3 · NORMAL VS CÂNCER ===================== */
HL.addPhase({
  id: 'cancer', title: 'Normal vs câncer', sub: 'Adenocarcinoma de cólon',
  diagnosis: 'Adenocarcinoma invasor, infiltra a submucosa (pT1)',
  takeaways: [
    'O diagnóstico de câncer nasce de alterações simples, vistas uma a uma: arquitetura das glândulas, forma e tamanho dos núcleos, mitoses e, sobretudo, invasão.',
    'Comparar com o tecido normal ao lado é o melhor método: criptas retas e caliciformes versus glândulas irregulares, fundidas e com núcleos empilhados.',
    'Ultrapassar a muscular da mucosa define a invasão no cólon: é aí que o tumor ganha acesso a vasos linfáticos e pode dar metástases.',
    'A profundidade da invasão (pT1, pT2…) muda o tratamento: a histologia orienta a decisão clínica.'
  ],
  glossary: [
    ['Atipia', 'Desvio da forma normal da célula: núcleo grande, irregular, escuro (hipercromático), nucléolo evidente.'],
    ['Relação núcleo/citoplasma', 'Nas células malignas o núcleo ocupa uma fração maior da célula.'],
    ['Padrão cribriforme', 'Glândula com vários lúmens, como uma peneira.'],
    ['Desmoplasia', 'Reação fibrosa do estroma em volta do tumor invasor.'],
    ['pT1', 'Tumor que invade a submucosa, sem chegar à muscular própria.']
  ],
  steps: [
    {type: 'info', st: 'Paciente', scene: 'gut', title: 'Uma lesão na colonoscopia',
     text: 'Paciente de 62 anos, com sangue nas fezes e anemia. A colonoscopia mostrou uma lesão vegetante; o segmento foi retirado. Você recebe uma lâmina com a borda da lesão: de um lado, mucosa normal; do outro, o tumor.'},
    {type: 'reveal', st: 'Coloração', tissue: 'colonCa', stains: ['none', 'he'], cx: 300, cy: 200, title: 'A lâmina chega do laboratório',
     q: 'Passe a lâmina pela coloração e compare os dois lados do corte.',
     why: 'Repare: à esquerda, criptas retas e regulares; à direita, glândulas irregulares, amontoadas e mais roxas (mais núcleos, núcleos maiores).'},
    {type: 'identify', st: 'Microscopia', tissue: 'colonCa', ref: 'colon', refLabel: 'Cólon normal (fase 2)', label: 'Lâmina do paciente', stain: 'he', title: 'Arquitetura: compare lado a lado',
     text: 'À esquerda está a referência normal. À direita, a lâmina do paciente. Use 4× para a arquitetura.',
     q: 'Na lâmina do paciente, marque:',
     targets: [
       {id: 'mucosa normal', label: 'Mucosa normal', ask: 'Onde as criptas ainda são retas, paralelas e com caliciformes?', hint: 'Lado esquerdo da lâmina.', why: 'Mucosa normal: serve de controle interno. Sempre compare o suspeito com o normal da mesma lâmina.'},
       {id: 'adenocarcinoma', ids: ['adenocarcinoma', 'glandula atipica'], label: 'Glândulas atípicas', ask: 'Agora a área de glândulas irregulares e fundidas.', hint: 'Lado direito, na altura da mucosa.', why: 'Glândulas de tamanhos e formas variados, “costas com costas”, algumas cribriformes, sem caliciformes. A arquitetura perdeu a organização.'},
       {id: 'invasão da submucosa', label: 'Invasão da submucosa', ask: 'Onde há glândulas tumorais abaixo da muscular da mucosa?', hint: 'Procure glândulas no conjuntivo, onde a linha muscular fina desaparece.', why: 'As glândulas atravessaram a muscular da mucosa e estão na submucosa, envoltas por estroma fibroso (desmoplasia). Isso define carcinoma invasor.'}
     ]},
    {type: 'identify', st: 'Microscopia', tissue: 'colonCa', stain: 'he', mag: 1, cx: 560, cy: 120, title: 'Citologia: os núcleos contam a história',
     text: 'Na objetiva de 40×, olhe as células uma a uma. Arraste o campo pela área tumoral.',
     q: 'Encontre estas alterações celulares:',
     targets: [
       {id: 'pleomorfismo', label: 'Núcleo pleomórfico', mag: 2, ask: 'Um núcleo muito maior e mais escuro que os vizinhos, com nucléolo.', hint: 'Em qualquer glândula tumoral: um núcleo bem maior e mais escuro que os vizinhos. Use 40×.', why: 'Pleomorfismo e hipercromasia: núcleos de tamanhos diferentes, escuros, com nucléolo evidente. A relação núcleo/citoplasma aumenta.'},
       {id: 'mitose', label: 'Mitose atípica', mag: 2, ask: 'Uma figura em estrela, de cromossomos condensados.', hint: 'Espalhadas pela área tumoral: figura escura em estrela, com halo claro.', why: 'Mitose atípica (multipolar): divisão desordenada, sinal de instabilidade genômica.'},
       {id: 'necrose', label: 'Necrose “suja”', ask: 'Um lúmen cheio de material rosa com fragmentos de núcleos.', hint: 'Glândulas tumorais com o centro rosa “sujo” e pontinhos escuros.', why: 'A necrose intraluminal com restos nucleares é típica do adenocarcinoma colorretal e ajuda a reconhecer metástases dele em outros órgãos.'},
       {id: 'caliciforme', label: 'Caliciformes normais', ask: 'Para comparar: caliciformes na mucosa normal.', why: 'No normal, núcleos pequenos, basais e alinhados, com muitas caliciformes. No tumor, núcleos empilhados e quase sem muco.'}
     ]},
    {type: 'choice', st: 'Interpretação', tissue: 'colonCa', title: 'Qual achado define a malignidade?',
     q: 'Atipia nuclear também existe em lesões pré-malignas (adenomas). Qual achado confirma que este tumor é um carcinoma invasor?',
     opts: [
       {t: 'Glândulas atípicas além da muscular da mucosa, na submucosa', ok: true, why: 'Exato. No cólon, a invasão da submucosa marca o carcinoma: lá existem vasos linfáticos, que levam às metástases.'},
       {t: 'Núcleos grandes e escuros', why: 'Atipia nuclear aparece também em adenomas com displasia. Sozinha, não prova invasão.'},
       {t: 'Diminuição das células caliciformes', why: 'É um sinal de alteração, mas não define malignidade.'}
     ]},
    {type: 'choice', st: 'Diagnóstico', scene: 'report', title: 'Assine o laudo',
     q: 'Junte as peças: glândulas irregulares e cribriformes, atipia, mitoses atípicas, necrose suja e invasão da submucosa. Qual o diagnóstico?',
     opts: [
       {t: 'Adenocarcinoma invasor do cólon, invadindo a submucosa (pT1)', ok: true, why: 'Correto. Alterações simples, somadas, levam a um diagnóstico complexo, com estadiamento e decisão de tratamento.'},
       {t: 'Adenoma tubular com displasia de baixo grau', why: 'O adenoma fica confinado à mucosa. Aqui há glândulas na submucosa.'},
       {t: 'Colite (inflamação)', why: 'Inflamação distorce criptas, mas não produz glândulas atípicas invadindo a submucosa.'},
       {t: 'Mucosa colônica normal', why: 'Compare com a referência: a arquitetura está claramente alterada.'}
     ]}
  ]
});
}
