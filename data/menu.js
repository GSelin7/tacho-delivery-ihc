// Cardápio e dados iniciais do Tacho (Santa Tereza, Belo Horizonte)

export const RESTAURANT = {
  name: 'Tacho',
  tagline: 'Cozinha mineira feita na hora',
  neighborhood: 'Santa Tereza, BH',
  address: 'Rua Mármore, 284 · Santa Tereza',
  hoursLabel: 'Aberto agora · fechamos às 22h30',
  kitchenNote: 'Feijão tropeiro saindo em lotes frescos a cada 15 min.',
  phone: '(31) 3461-8240',
  whatsapp: '(31) 99418-8240',
  fidelity: {
    current: 3,
    goal: 6,
    reward: 'Porção de pão de queijo da Canastra por nossa conta'
  }
};

export const CATEGORIES = [
  { id: 'pratos', label: 'Pratos da casa' },
  { id: 'dividir', label: 'Para dividir' },
  { id: 'quitandas', label: 'Petiscos & quitandas' },
  { id: 'sobremesas', label: 'Sobremesas' },
  { id: 'bebidas', label: 'Bebidas' }
];

export const FILTERS = [
  { id: 'vegetariano', label: 'Vegetariano', icon: 'leaf' },
  { id: 'sem-lactose', label: 'Sem lactose', icon: 'shield-check' },
  { id: 'ate-40', label: 'Até R$ 40', icon: 'tag' },
  { id: 'dividir', label: 'Para dividir', icon: 'users' }
];

export const MENU_ITEMS = [
  {
    id: 'feijao-tropeiro',
    category: 'pratos',
    name: 'Feijão tropeiro do Tacho',
    shortDesc: 'Feijão roxinho solto, linguiça artesanal de pernil, couve fininha, ovo caipira e farinha de mandioca torrada.',
    description: 'Preparado na panela de ferro em pequenos lotes para manter o feijão inteiro e a farinha úmida na medida. Acompanha arroz branco soltinho, torresmo de barriga bem pururucado e uma rodela de laranja.',
    price: 44.90,
    weight: '520g',
    prepTime: '30–40 min',
    image: 'assets/images/feijao-tropeiro.jpg',
    imageAlt: 'Prato de feijão tropeiro mineiro com arroz, couve refogada, ovo e torresmo',
    featured: true,
    featuredTag: 'Prato do dia',
    badges: ['Mais pedido'],
    tags: ['sem-lactose'],
    allergens: ['Contém ovo', 'Sem lactose'],
    requiredGroups: [
      {
        id: 'ponto-ovo',
        title: 'Ponto do ovo caipira',
        required: true,
        options: [
          { id: 'gema-mole', label: 'Gema mole', price: 0 },
          { id: 'gema-firme', label: 'Gema bem passada', price: 0 },
          { id: 'sem-ovo', label: 'Sem ovo', price: 0 }
        ]
      },
      {
        id: 'acompanhamento',
        title: 'Arroz de acompanhamento',
        required: true,
        options: [
          { id: 'arroz-branco', label: 'Arroz branco soltinho', price: 0 },
          { id: 'arroz-alho', label: 'Arroz com alho dourado', price: 2.50 },
          { id: 'sem-arroz', label: 'Trocar por mais couve', price: 0 }
        ]
      }
    ],
    addons: [
      { id: 'torresmo-extra', label: 'Porção extra de torresmo (80g)', price: 11.00 },
      { id: 'ovo-extra', label: 'Ovo caipira frito adicional', price: 5.00 },
      { id: 'banana-frita', label: 'Banana-da-terra grelhada', price: 7.50 },
      { id: 'pimenta-casa', label: 'Pimenta biquinho e cumari da casa', price: 3.00 }
    ]
  },
  {
    id: 'tutu-mineira',
    category: 'pratos',
    name: 'Tutu à mineira com lombo',
    shortDesc: 'Tutu cremoso de feijão preto, lombo suíno assado lentamente no alho, arroz, couve no alho e ovo cozido.',
    description: 'Nosso tutu leva feijão batido no ponto de colher, temperado com bacon defumado e cheiro-verde. O lombo fica marinando 12 horas em limão-cravo, alho e louro antes de ir ao forno.',
    price: 46.50,
    weight: '550g',
    prepTime: '35–45 min',
    image: 'assets/images/tutu-mineira.jpg',
    imageAlt: 'Tutu de feijão cremoso servido com lombo fatiado, couve e arroz',
    badges: ['Clássico da casa'],
    tags: ['sem-lactose'],
    allergens: ['Contém ovo', 'Sem lactose'],
    requiredGroups: [
      {
        id: 'molho-lombo',
        title: 'Molho do lombo',
        required: true,
        options: [
          { id: 'no-prato', label: 'Por cima do lombo', price: 0 },
          { id: 'a-parte', label: 'Enviado em potinho à parte', price: 0 }
        ]
      }
    ],
    addons: [
      { id: 'couve-extra', label: 'Couve refogada na manteiga de garrafa', price: 7.00 },
      { id: 'linguiça', label: 'Gomo de linguiça artesanal acebolada', price: 12.00 },
      { id: 'farofa-alho', label: 'Farofa crocante de alho (100g)', price: 6.50 }
    ]
  },
  {
    id: 'frango-quiabo',
    category: 'pratos',
    name: 'Frango com quiabo e angu',
    shortDesc: 'Sobrecoxa dourada no colorau, quiabo refogado sem baba, angu cremoso de fubá moinho d’água e arroz.',
    description: 'Receita de fogão lento: sobrecoxa desossada e bem selada na panela grossa, cozida no próprio caldo com alho e cebolinha. O angu vai em embalagem térmica separada para chegar cremoso.',
    price: 39.90,
    weight: '540g',
    prepTime: '35–45 min',
    image: 'assets/images/frango-quiabo.jpg',
    imageAlt: 'Prato mineiro com frango ao molho, quiabo, angu de milho e arroz',
    badges: ['Mais pedido'],
    tags: ['sem-lactose', 'ate-40'],
    allergens: ['Sem glúten', 'Sem lactose'],
    requiredGroups: [
      {
        id: 'corte-frango',
        title: 'Corte do frango',
        required: true,
        options: [
          { id: 'sobrecoxa-osso', label: 'Sobrecoxa com osso (tradicional)', price: 0 },
          { id: 'sobrecoxa-desossada', label: 'Sobrecoxa desossada', price: 3.00 }
        ]
      }
    ],
    addons: [
      { id: 'quiabo-extra', label: 'Porção extra de quiabo grelhado', price: 8.50 },
      { id: 'angu-extra', label: 'Potinho extra de angu (180g)', price: 7.00 },
      { id: 'queijo-ralado', label: 'Queijo Canastra ralado grosso', price: 8.00 }
    ]
  },
  {
    id: 'canjiquinha',
    category: 'pratos',
    name: 'Canjiquinha com costelinha',
    shortDesc: 'Milho quebrado cozido no caldo de costela suína defumada, cheiro-verde fresco e couve rasgada.',
    description: 'Conforto de noite fresca em Belo Horizonte. A costelinha desmancha do osso depois de 3 horas no caldo aromático, finalizada com folha de ora-pro-nóbis fresca.',
    price: 38.50,
    weight: '500g',
    prepTime: '30–40 min',
    image: 'assets/images/canjiquinha.jpg',
    imageAlt: 'Cumbuca de canjiquinha mineira com pedaços de costelinha de porco e cheiro-verde',
    badges: [],
    tags: ['sem-lactose', 'ate-40'],
    allergens: ['Sem glúten', 'Sem lactose'],
    requiredGroups: [
      {
        id: 'couve-canjiquinha',
        title: 'Finalização',
        required: true,
        options: [
          { id: 'com-ora-pro-nobis', label: 'Com ora-pro-nóbis e cheiro-verde', price: 0 },
          { id: 'so-cheiro-verde', label: 'Apenas cheiro-verde', price: 0 },
          { id: 'sem-verdes', label: 'Sem folhas verdes', price: 0 }
        ]
      }
    ],
    addons: [
      { id: 'queijo-minas', label: 'Cubos de queijo meia cura (60g)', price: 9.00 },
      { id: 'pimenta-casa', label: 'Pimenta da casa à parte', price: 3.00 }
    ]
  },
  {
    id: 'tropeiro-vegano',
    category: 'pratos',
    name: 'Tropeiro de feijão verde e cogumelos',
    shortDesc: 'Versão vegetariana com feijão de corda, shimeji dourado no alho, couve, polenta grelhada e farofa de milho.',
    description: 'Pensado sem improvisos: feijão verde cozido al dente, cogumelos salteados na panela de ferro com páprica defumada, banana-da-terra e polenta dourada.',
    price: 39.00,
    weight: '500g',
    prepTime: '30–40 min',
    image: 'assets/images/tropeiro-vegano.jpg',
    imageAlt: 'Tropeiro vegetariano com feijão, farofa, arroz e polenta dourada',
    badges: ['Vegetariano'],
    tags: ['vegetariano', 'sem-lactose', 'ate-40'],
    allergens: ['100% vegetal', 'Sem lactose'],
    requiredGroups: [
      {
        id: 'ovo-veg',
        title: 'Deseja ovo caipira?',
        required: true,
        options: [
          { id: 'sem-ovo-vegano', label: 'Sem ovo (opção vegana)', price: 0 },
          { id: 'com-ovo-mole', label: 'Com ovo caipira de gema mole', price: 4.50 }
        ]
      }
    ],
    addons: [
      { id: 'banana-frita', label: 'Banana-da-terra grelhada', price: 7.50 },
      { id: 'queijo-canastra', label: 'Fatias de queijo Canastra grelhado', price: 9.50 }
    ]
  },
  {
    id: 'costelinha-jabuticaba',
    category: 'dividir',
    name: 'Costelinha no molho de jabuticaba',
    shortDesc: 'Costelinha assada por 4 horas, glaceada em redução de jabuticaba da serra. Vai com arroz, mandioca na manteiga e couve.',
    description: 'Nossa peça inteira para dividir bem sem economia. A carne solta com o garfo e o molho agridoce de jabuticaba vai separado para manter a casquinha dourada no transporte.',
    price: 108.00,
    weight: '1,1 kg · Serve 2 pessoas',
    prepTime: '40–50 min',
    image: 'assets/images/costelinha-jabuticaba.jpg',
    imageAlt: 'Costelinha de porco dourada com redução escura de jabuticaba',
    badges: ['Serve 2 pessoas', 'Mais pedido'],
    tags: ['dividir'],
    allergens: ['Contém derivados de leite (manteiga na mandioca)'],
    requiredGroups: [
      {
        id: 'mandioca-preparo',
        title: 'Como prefere a mandioca?',
        required: true,
        options: [
          { id: 'cozida-manteiga', label: 'Cozida na manteiga de garrafa', price: 0 },
          { id: 'frita-crocante', label: 'Frita bem sequinha (sem lactose)', price: 0 }
        ]
      }
    ],
    addons: [
      { id: 'feijao-tropeiro-meia', label: 'Meia porção de tropeiro (300g)', price: 24.00 },
      { id: 'molho-extra', label: 'Potinho extra de molho de jabuticaba', price: 8.00 },
      { id: 'pao-queijo-4', label: '4 pães de queijo quentinhos', price: 14.00 }
    ]
  },
  {
    id: 'feijoada-tacho',
    category: 'dividir',
    name: 'Feijoada completa no tacho',
    shortDesc: 'Feijão preto encorpado com costelinha, paio e carne-seca. Acompanha arroz, couve, farofa, torresmo e laranja.',
    description: 'Cortes selecionados e bem dessalgados, sem excesso de gordura. Embalada em potes separados para montar o prato em casa do jeito que cada um gosta.',
    price: 114.00,
    weight: '1,2 kg · Serve 2 a 3 pessoas',
    prepTime: '40–50 min',
    image: 'assets/images/feijoada-tacho.jpg',
    imageAlt: 'Feijoada brasileira servida em tigela de barro com acompanhamentos',
    badges: ['Serve 2 pessoas'],
    tags: ['dividir', 'sem-lactose'],
    allergens: ['Sem glúten', 'Sem lactose'],
    requiredGroups: [
      {
        id: 'molho-feijoada',
        title: 'Caldinho apimentado de feijão',
        required: true,
        options: [
          { id: 'pimenta-suave', label: 'Suave', price: 0 },
          { id: 'pimenta-forte', label: 'Mais picante', price: 0 },
          { id: 'sem-pimenta', label: 'Sem pimenta', price: 0 }
        ]
      }
    ],
    addons: [
      { id: 'torresmo-extra', label: 'Torresmo de rolo extra (120g)', price: 15.00 },
      { id: 'arroz-extra', label: 'Porção extra de arroz branco', price: 9.00 }
    ]
  },
  {
    id: 'pao-de-queijo',
    category: 'quitandas',
    name: 'Pão de queijo da Canastra (6 un.)',
    shortDesc: 'Assados na hora com polvilho azedo e queijo Canastra curado 22 dias. Casquinha crocante e miolo puxa-puxa.',
    description: 'Feitos com receita de fazenda de São Roque de Minas — nada de mistura pronta. Seguem em saco de papel kraft ventilado para não murchar no caminho.',
    price: 22.00,
    weight: '270g (6 unidades)',
    prepTime: '20–30 min',
    image: 'assets/images/pao-de-queijo.jpg',
    imageAlt: 'Cesta com pães de queijo dourados recém-assados',
    badges: ['Mais pedido'],
    tags: ['vegetariano', 'ate-40'],
    allergens: ['Contém leite e ovo', 'Sem glúten'],
    requiredGroups: [
      {
        id: 'acompanhamento-pq',
        title: 'Quer recheio ou acompanhamento?',
        required: true,
        options: [
          { id: 'tradicional', label: 'Puro, quentinho', price: 0 },
          { id: 'requeijao-raspa', label: 'Com potinho de requeijão de raspa', price: 7.50 },
          { id: 'pernil-desfiado', label: 'Recheados com pernil desfiado', price: 14.00 }
        ]
      }
    ],
    addons: [
      { id: 'doce-leite-pote', label: 'Potinho de doce de leite Viçosa (60g)', price: 6.50 }
    ]
  },
  {
    id: 'mandioca-torresmo',
    category: 'quitandas',
    name: 'Mandioca frita com torresmo',
    shortDesc: 'Mandioca amarela cozida e frita até ficar dourada por fora, acompanhada de torresmo sequinho e limão-cravo.',
    description: 'Porção generosa para abrir o apetite ou acompanhar a bebida. Vai com sal de ervas e maionese de alho assado à parte.',
    price: 34.00,
    weight: '420g · Serve 2 pessoas',
    prepTime: '25–35 min',
    image: 'assets/images/mandioca-torresmo.jpg',
    imageAlt: 'Porção de mandioca frita dourada em tábua rústica',
    badges: ['Serve 2 pessoas'],
    tags: ['dividir', 'sem-lactose', 'ate-40'],
    allergens: ['Sem glúten', 'Sem lactose'],
    requiredGroups: [
      {
        id: 'opcao-torresmo',
        title: 'Composição da porção',
        required: true,
        options: [
          { id: 'mista', label: 'Mandioca + torresmo de barriga', price: 0 },
          { id: 'so-mandioca', label: 'Apenas mandioca frita (vegetariano)', price: -4.00 }
        ]
      }
    ],
    addons: [
      { id: 'queijo-derretido', label: 'Creme de queijo meia cura à parte', price: 9.00 }
    ]
  },
  {
    id: 'doce-leite-queijo',
    category: 'sobremesas',
    name: 'Doce de leite de tacho com queijo',
    shortDesc: 'Doce de leite artesanal cozido lentamente em tacho de cobre, servido com duas fatias de queijo Minas frescal.',
    description: 'Textura cremosa, cor de caramelo âmbar e dulçor equilibrado pelo sal suave do queijo fresco da serra.',
    price: 21.50,
    weight: '190g',
    prepTime: '20–30 min',
    image: 'assets/images/doce-leite-queijo.jpg',
    imageAlt: 'Doce de leite cremoso servido ao lado de queijo branco mineiro',
    badges: ['Mais pedido'],
    tags: ['vegetariano', 'ate-40'],
    allergens: ['Contém leite', 'Sem glúten'],
    requiredGroups: [
      {
        id: 'queijo-tipo',
        title: 'Tipo do queijo',
        required: true,
        options: [
          { id: 'minas-frescal', label: 'Minas frescal (suave)', price: 0 },
          { id: 'canastra-meia-cura', label: 'Canastra meia cura (mais intenso)', price: 3.00 }
        ]
      }
    ],
    addons: [
      { id: 'castanha-baru', label: 'Farofinha de castanha de baru', price: 4.50 }
    ]
  },
  {
    id: 'romeu-julieta',
    category: 'sobremesas',
    name: 'Goiabada cascão quente com Canastra',
    shortDesc: 'Goiabada cascão artesanal de Ponte Nova aquecida sobre fatia espessa de queijo Canastra grelhado.',
    description: 'Chega em pote térmico próprio para manter a goiabada macia e o queijo levemente dourado nas bordas.',
    price: 23.00,
    weight: '180g',
    prepTime: '20–30 min',
    image: 'assets/images/romeu-julieta.jpg',
    imageAlt: 'Fatia de queijo Minas coberta com goiabada cascão',
    badges: [],
    tags: ['vegetariano', 'ate-40'],
    allergens: ['Contém leite', 'Sem glúten'],
    requiredGroups: [],
    addons: [
      { id: 'requeijao-doce', label: 'Colherada de nata fresca', price: 4.00 }
    ]
  },
  {
    id: 'pudim-leite',
    category: 'sobremesas',
    name: 'Pudim de leite sem furinhos',
    shortDesc: 'Fatia alta de pudim liso assado em banho-maria lento, com calda de caramelo escuro no ponto certo.',
    description: 'Fica 12 horas descansando antes do corte para firmar sem perder a cremosidade. Calda extra enviada junto.',
    price: 18.90,
    weight: '160g',
    prepTime: '20–30 min',
    image: 'assets/images/pudim-leite.jpg',
    imageAlt: 'Pudim de leite condensado com calda brilhante de caramelo',
    badges: [],
    tags: ['vegetariano', 'ate-40'],
    allergens: ['Contém leite e ovo', 'Sem glúten'],
    requiredGroups: [],
    addons: []
  },
  {
    id: 'suco-goiaba',
    category: 'bebidas',
    name: 'Suco de goiaba vermelha',
    shortDesc: 'Polpa natural batida na hora, encorpado e gelado. Garrafa lacrada de 400 ml.',
    description: 'Feito com goiaba vermelha madura, sem conservantes. Escolha se prefere adoçado ou puro.',
    price: 13.50,
    weight: '400 ml',
    prepTime: '15–20 min',
    image: 'assets/images/suco-goiaba.jpg',
    imageAlt: 'Copo de suco natural de goiaba vermelha gelado',
    badges: ['Natural'],
    tags: ['vegetariano', 'sem-lactose', 'ate-40'],
    allergens: ['100% vegetal', 'Sem lactose'],
    requiredGroups: [
      {
        id: 'acucar-suco',
        title: 'Adoçar?',
        required: true,
        options: [
          { id: 'sem-acucar', label: 'Sem açúcar (puro)', price: 0 },
          { id: 'pouco-acucar', label: 'Pouco açúcar demerara', price: 0 },
          { id: 'adocante', label: 'Enviar sachês de adoçante à parte', price: 0 }
        ]
      }
    ],
    addons: [
      { id: 'hortela', label: 'Bater com folhas de hortelã', price: 1.50 }
    ]
  },
  {
    id: 'mate-casa',
    category: 'bebidas',
    name: 'Mate da casa com limão-cravo',
    shortDesc: 'Infusão artesanal de erva-mate tostada, gelada e finalizada com suco fresco de limão-cravo.',
    description: 'Preparado todas as manhãs aqui na cozinha, levemente adoçado com açúcar mascavo. Garrafa de 400 ml.',
    price: 11.90,
    weight: '400 ml',
    prepTime: '15–20 min',
    image: 'assets/images/mate-casa.jpg',
    imageAlt: 'Chá mate gelado com rodela de limão',
    badges: ['Feito na casa'],
    tags: ['vegetariano', 'sem-lactose', 'ate-40'],
    allergens: ['Contém cafeína', 'Sem lactose'],
    requiredGroups: [
      {
        id: 'gelo-mate',
        title: 'Temperatura',
        required: true,
        options: [
          { id: 'bem-gelado', label: 'Bem gelado (sem gelo na garrafa)', price: 0 },
          { id: 'com-copo-gelo', label: 'Enviar copo com gelo à parte', price: 1.00 }
        ]
      }
    ],
    addons: []
  },
  {
    id: 'guarana',
    category: 'bebidas',
    name: 'Guaraná Antarctica lata',
    shortDesc: 'Lata 350 ml bem gelada.',
    description: 'Refrigerante tradicional em lata de 350 ml, mantido a 2°C.',
    price: 7.50,
    weight: '350 ml',
    prepTime: '15–20 min',
    image: 'assets/images/guarana.jpg',
    imageAlt: 'Lata de refrigerante Guaraná Antarctica 350ml',
    badges: [],
    tags: ['vegetariano', 'sem-lactose', 'ate-40'],
    allergens: ['Sem lactose'],
    requiredGroups: [
      {
        id: 'versao-guarana',
        title: 'Versão',
        required: true,
        options: [
          { id: 'original', label: 'Original', price: 0 },
          { id: 'zero', label: 'Zero açúcar', price: 0 }
        ]
      }
    ],
    addons: []
  }
];

export const INITIAL_ADDRESSES = [
  {
    id: 'addr-casa',
    label: 'Casa',
    icon: 'home',
    cep: '31010-220',
    street: 'Rua Mármore',
    number: '412',
    complement: 'Apto 204 · Bloco B',
    neighborhood: 'Santa Tereza',
    city: 'Belo Horizonte',
    reference: 'Em frente à padaria da esquina',
    instructions: 'Tocar interfone 204',
    distanceKm: 1.4,
    fee: 6.90,
    eta: '35–45 min'
  },
  {
    id: 'addr-trabalho',
    label: 'Trabalho',
    icon: 'briefcase',
    cep: '30130-170',
    street: 'Rua Pernambuco',
    number: '1080',
    complement: 'Sala 502',
    neighborhood: 'Savassi',
    city: 'Belo Horizonte',
    reference: 'Prédio de tijolinho ao lado da livraria',
    instructions: 'Deixar na portaria',
    distanceKm: 4.2,
    fee: 11.90,
    eta: '45–55 min'
  }
];

// Simulação local de consulta de CEP de BH para validação imediata sem depender de API externa
export const CEP_LOOKUP = {
  '31010-220': { street: 'Rua Mármore', neighborhood: 'Santa Tereza', distanceKm: 1.4, fee: 6.90, eta: '35–45 min' },
  '31015-020': { street: 'Rua Dores do Indaiá', neighborhood: 'Santa Tereza', distanceKm: 1.1, fee: 5.90, eta: '30–40 min' },
  '30130-170': { street: 'Rua Pernambuco', neighborhood: 'Savassi', distanceKm: 4.2, fee: 11.90, eta: '45–55 min' },
  '30140-071': { street: 'Rua Bernardo Guimarães', neighborhood: 'Funcionários', distanceKm: 3.6, fee: 9.90, eta: '40–50 min' },
  '30180-090': { street: 'Rua Curitiba', neighborhood: 'Lourdes', distanceKm: 4.8, fee: 12.90, eta: '45–55 min' },
  '31030-080': { street: 'Rua Pouso Alegre', neighborhood: 'Floresta', distanceKm: 2.1, fee: 7.90, eta: '35–45 min' }
};

export const COUPONS = {
  MINEIRO10: {
    code: 'MINEIRO10',
    type: 'fixed',
    value: 10.00,
    minSubtotal: 50.00,
    description: 'R$ 10,00 de desconto em pedidos a partir de R$ 50,00'
  },
  PRIMEIRACOMPRA: {
    code: 'PRIMEIRACOMPRA',
    type: 'free_shipping',
    value: 0,
    minSubtotal: 30.00,
    description: 'Entrega grátis em pedidos acima de R$ 30,00'
  }
};

export const PAST_ORDERS = [
  {
    id: '4782',
    date: '18 nov · 12h40',
    status: 'Entregue',
    total: 74.80,
    addressLabel: 'Casa · Rua Mármore, 412',
    items: [
      {
        productId: 'feijao-tropeiro',
        name: 'Feijão tropeiro do Tacho',
        qty: 1,
        unitPrice: 44.90,
        optionsSummary: ['Gema mole', 'Arroz branco soltinho']
      },
      {
        productId: 'pao-de-queijo',
        name: 'Pão de queijo da Canastra (6 un.)',
        qty: 1,
        unitPrice: 22.00,
        optionsSummary: ['Puro, quentinho']
      }
    ]
  },
  {
    id: '4695',
    date: '09 nov · 20h15',
    status: 'Entregue',
    total: 58.70,
    addressLabel: 'Casa · Rua Mármore, 412',
    items: [
      {
        productId: 'frango-quiabo',
        name: 'Frango com quiabo e angu',
        qty: 1,
        unitPrice: 39.90,
        optionsSummary: ['Sobrecoxa com osso (tradicional)']
      },
      {
        productId: 'mate-casa',
        name: 'Mate da casa com limão-cravo',
        qty: 1,
        unitPrice: 11.90,
        optionsSummary: ['Bem gelado (sem gelo na garrafa)']
      }
    ]
  }
];
