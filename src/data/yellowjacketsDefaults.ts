export type YellowjacketsCatalogKind =
  | 'class'
  | 'animal'
  | 'weapon'
  | 'item'
  | 'recipe'
  | 'building'
  | 'sewing'
  | 'mechanic'
  | 'trauma';

export type YellowjacketsCraftKind = 'item' | 'weapon' | 'building' | 'recipe' | 'sewing';

export type YjClothingSlot = 'head' | 'torso' | 'legs' | 'feet' | 'accessory';

export const YJ_CLOTHING_SLOTS: {
  id: YjClothingSlot;
  label: string;
  shortLabel: string;
  hint: string;
}[] = [
  { id: 'head', label: 'Cabeça', shortLabel: 'Cabeça', hint: 'Gorros, capuzes e toucas térmicas' },
  { id: 'torso', label: 'Torso', shortLabel: 'Torso', hint: 'Casacos, jaquetas e suéteres pesados' },
  { id: 'legs', label: 'Calças', shortLabel: 'Calças', hint: 'Calças forradas e perneiras de frio' },
  { id: 'feet', label: 'Pés', shortLabel: 'Pés', hint: 'Botas forradas e meias de lã' },
  { id: 'accessory', label: 'Acessório', shortLabel: 'Acessório', hint: 'Luvas, cachecóis e mantas' },
];

export const YJ_SEASON_PRESETS: string[] = [
  'Primavera',
  'Verão',
  'Outono',
  'Inverno',
  'Nevasca Severa',
];

export type YellowjacketsGeneralTabId = 'class' | 'backpack' | 'animal' | 'mechanic' | 'trauma';

export interface YellowjacketsRequirement {
  itemName: string;
  qty: number;
}

export interface YellowjacketsStarterTemplate {
  id: string;
  kind: YellowjacketsCatalogKind;
  name: string;
  subtitle: string;
  description: string;
  attributes: string;
  passive: string;
  weakness: string;
  imageUrl: string;
  galleryImages: string[];
  requirements: YellowjacketsRequirement[];
  outputQty: number;
  clothingSlot?: YjClothingSlot | '';
  warmthBonus?: number;
  sortOrder: number;
}

export const YELLOWJACKETS_TAB_META: {
  id: YellowjacketsGeneralTabId;
  label: string;
  shortLabel: string;
  description: string;
}[] = [
  {
    id: 'class',
    label: 'Classes',
    shortLabel: 'Classes',
    description: 'Papéis de sobrevivência editáveis (nome, atributos, foto e fraqueza).',
  },
  {
    id: 'backpack',
    label: 'Mochila & Vestuário',
    shortLabel: 'Mochila',
    description: 'Recursos da sobrevivente e slots fixos de roupas para segurar o frio.',
  },
  {
    id: 'animal',
    label: 'Animais',
    shortLabel: 'Animais',
    description: 'Fauna da floresta, perigos de caça e recursos obtidos.',
  },
  {
    id: 'mechanic',
    label: 'Mecânicas',
    shortLabel: 'Mecânicas',
    description: 'Guias de regras com múltiplas fotos explicativas do Mestre.',
  },
  {
    id: 'trauma',
    label: 'Traumas',
    shortLabel: 'Traumas',
    description: '1 trauma ativo por jogador, atribuído exclusivamente pelo Mestre.',
  },
];

export const YELLOWJACKETS_CRAFT_TAB_META = {
  id: 'craft' as const,
  label: 'Área de Craft',
  shortLabel: 'Craft',
  description: 'Costure roupas térmicas, cozinhe, construa abrigos e crie armas gastando materiais da mochila.',
};

export const YELLOWJACKETS_CRAFT_FILTERS: {
  id: 'all' | YellowjacketsCraftKind;
  label: string;
  singularLabel: string;
}[] = [
  { id: 'all', label: 'Todos', singularLabel: 'Craft' },
  { id: 'sewing', label: 'Costurar', singularLabel: 'Roupa' },
  { id: 'recipe', label: 'Cozinhar', singularLabel: 'Receita' },
  { id: 'building', label: 'Construções', singularLabel: 'Construção' },
  { id: 'weapon', label: 'Armas', singularLabel: 'Arma' },
  { id: 'item', label: 'Itens', singularLabel: 'Item' },
];

export const YELLOWJACKETS_STARTER_CATALOG: YellowjacketsStarterTemplate[] = [
  // Classes (5 editáveis — GM troca nomes e coloca fotos)
  {
    id: 'yj_class_capita',
    kind: 'class',
    name: 'Capitã de Campo',
    subtitle: 'Liderança · Moral do Grupo',
    description:
      'Mantém o time unido mesmo quando o pânico se espalha pela floresta. Boa em coordenar buscas e decidir prioridades.',
    attributes: 'Liderança +2 · Carisma +2 · Furtividade -1',
    passive: 'Voz de Comando: Aliados próximos recebem +1 em testes de resistência ao medo.',
    weakness: 'Culpa do Capitão: Sofre pressão extra quando alguém do grupo se fere.',
    imageUrl: '',
    galleryImages: [],
    requirements: [],
    outputQty: 1,
    sortOrder: 10,
  },
  {
    id: 'yj_class_cacadora',
    kind: 'class',
    name: 'Caçadora da Mata',
    subtitle: 'Rastreio · Armadilhas & Tiro',
    description:
      'Especialista em ler pegadas na neve, montar armadilhas e abater presas para evitar a fome do acampamento.',
    attributes: 'Pontaria +2 · Sobrevivência +2 · Sociabilidade -1',
    passive: 'Olho de Predador: +2 ao rastrear animais ou identificar trilhas recentes.',
    weakness: 'Isolamento: Fica inquieta durante longas discussões dentro da cabana.',
    imageUrl: '',
    galleryImages: [],
    requirements: [],
    outputQty: 1,
    sortOrder: 20,
  },
  {
    id: 'yj_class_curandeira',
    kind: 'class',
    name: 'Socorrista Improvisada',
    subtitle: 'Primeiros Socorros · Ervas',
    description:
      'Usa restos de kit médico, ataduras limpas e plantas da mata para estancar sangramentos e evitar infecções.',
    attributes: 'Medicina +2 · Intelecto +2 · Força -1',
    passive: 'Mãos Firmes: Recupera +2 de vida extra ao tratar ferimentos com itens médicos.',
    weakness: 'Esgotamento: Gasta mais fôlego quando falta suprimento médico.',
    imageUrl: '',
    galleryImages: [],
    requirements: [],
    outputQty: 1,
    sortOrder: 30,
  },
  {
    id: 'yj_class_batedora',
    kind: 'class',
    name: 'Batedora dos Trilhos',
    subtitle: 'Exploração · Corrida & Coleta',
    description:
      'Ágil e resistente, percorre grandes distâncias entre os destroços do avião e o lago atrás de materiais úteis.',
    attributes: 'Agilidade +2 · Fôlego +2 · Defesa -1',
    passive: 'Passo Leve: Dobra a chance de achar madeira, corda ou sucata útil em expedições.',
    weakness: 'Impulsiva: Corre riscos maiores ao explorar sozinha regiões desconhecidas.',
    imageUrl: '',
    galleryImages: [],
    requirements: [],
    outputQty: 1,
    sortOrder: 40,
  },
  {
    id: 'yj_class_mistica',
    kind: 'class',
    name: 'Mística da Clareira',
    subtitle: 'Presságios · Instinto da Floresta',
    description:
      'Percebe padrões nos sonhos, nos símbolos entalhados e nas mudanças bruscas do clima antes do resto do grupo.',
    attributes: 'Percepção +2 · Instinto +2 · Vigor -1',
    passive: 'Visão Noturna: Percebe perigos ocultos e eventos incomuns antes da emboscada.',
    weakness: 'Mente Aberta: Mais vulnerável a alucinações e traumas psicológicos.',
    imageUrl: '',
    galleryImages: [],
    requirements: [],
    outputQty: 1,
    sortOrder: 50,
  },

  // Recursos / Itens iniciais (para Mochila e Craft)
  {
    id: 'yj_item_carne',
    kind: 'item',
    name: 'Carne Crua',
    subtitle: 'Recurso Base · Caça',
    description: 'Corte fresco obtido na caça. Precisa ser assado antes de consumir com segurança.',
    attributes: 'Tipo: Ingrediente de Cozinha',
    passive: 'Usado para preparar refeições nutritivas na fogueira.',
    weakness: 'Estraga rápido sem sal ou defumação.',
    imageUrl: '',
    galleryImages: [],
    requirements: [],
    outputQty: 1,
    sortOrder: 10,
  },
  {
    id: 'yj_item_ervas',
    kind: 'item',
    name: 'Ervas Silvestres',
    subtitle: 'Recurso Base · Coleta',
    description: 'Folhas, raízes e brotos comestíveis ou medicinais colhidos perto do riacho.',
    attributes: 'Tipo: Ingrediente / Cura leve',
    passive: 'Base para chás calmantes, caldos quentes e cataplasmas.',
    weakness: 'Raras durante nevascas intensas.',
    imageUrl: '',
    galleryImages: [],
    requirements: [],
    outputQty: 1,
    sortOrder: 20,
  },
  {
    id: 'yj_item_madeira',
    kind: 'item',
    name: 'Madeira Firme',
    subtitle: 'Recurso Base · Coleta',
    description: 'Toras e galhos secos próprios para fogueira, paredes de cabana e paliçadas.',
    attributes: 'Tipo: Material Estrutural',
    passive: 'Essencial para construções do acampamento e combustível.',
    weakness: 'Ocupa bastante espaço ao carregar em grandes quantidades.',
    imageUrl: '',
    galleryImages: [],
    requirements: [],
    outputQty: 1,
    sortOrder: 30,
  },
  {
    id: 'yj_item_corda',
    kind: 'item',
    name: 'Corda de Nylon',
    subtitle: 'Recurso Base · Coleta',
    description: 'Cabos e tiras resistentes retirados da bagagem e das saídas de emergência.',
    attributes: 'Tipo: Amarração & Armadilhas',
    passive: 'Garante firmeza em cabanas, abrigos e armadilhas de caça.',
    weakness: 'Recurso limitado aos destroços.',
    imageUrl: '',
    galleryImages: [],
    requirements: [],
    outputQty: 1,
    sortOrder: 40,
  },
  {
    id: 'yj_item_sucata',
    kind: 'item',
    name: 'Sucata Metálica',
    subtitle: 'Recurso Base · Coleta',
    description: 'Placas de alumínio, parafusos e peças do avião úteis para reforçar portas e forjar pontas.',
    attributes: 'Tipo: Metal & Ferragem',
    passive: 'Permite construir cercas reforçadas e armas improvisadas.',
    weakness: 'Faz barulho ao transportar na mata.',
    imageUrl: '',
    galleryImages: [],
    requirements: [],
    outputQty: 1,
    sortOrder: 50,
  },
  {
    id: 'yj_item_kit',
    kind: 'item',
    name: 'Atadura Improvisada',
    subtitle: 'Médico · Craft de Sobrevivência',
    description: 'Tecido amarrado e tratado com ervas para conter cortes profundos e evitar infecções.',
    attributes: 'Recupera +6 HP',
    passive: 'Estabiliza aliados em estado grave.',
    weakness: 'Uso único por aplicação.',
    imageUrl: '',
    galleryImages: [],
    requirements: [
      { itemName: 'Ervas Silvestres', qty: 2 },
      { itemName: 'Corda de Nylon', qty: 1 },
    ],
    outputQty: 1,
    sortOrder: 60,
  },
  {
    id: 'yj_item_tocha',
    kind: 'item',
    name: 'Tocha Improvisada',
    subtitle: 'Iluminação · Craft de Sobrevivência',
    description: 'Bastão firme envolvido com tiras amarradas para iluminar trilhas noturnas e afastar lobos.',
    attributes: 'Luz & Defesa contra Frio/Escuridão',
    passive: 'Reduz desvantagem noturna e ajuda a acender fogueiras.',
    weakness: 'Consome rápido sob chuva forte.',
    imageUrl: '',
    galleryImages: [],
    requirements: [
      { itemName: 'Madeira Firme', qty: 1 },
      { itemName: 'Corda de Nylon', qty: 1 },
    ],
    outputQty: 1,
    sortOrder: 70,
  },
  {
    id: 'yj_item_tecido',
    kind: 'item',
    name: 'Retalhos & Pele',
    subtitle: 'Recurso Base · Costura',
    description: 'Tecido grosso de uniformes, mantas do avião e couro tratado de caça para costurar roupas térmicas.',
    attributes: 'Tipo: Material de Costura',
    passive: 'Indispensável na estação Costurar para produzir peças que somam temperatura.',
    weakness: 'Precisa secar longe da chuva antes de costurar.',
    imageUrl: '',
    galleryImages: [],
    requirements: [],
    outputQty: 1,
    sortOrder: 55,
  },

  // Costurar (Roupas Térmicas com Slot Fixo e Bônus de Temperatura)
  {
    id: 'yj_sewing_calca',
    kind: 'sewing',
    name: 'Calça Térmica Forrada',
    subtitle: 'Slot: Calças · +5 °C de Temperatura',
    description: 'Calça reforçada com forro duplo de tecido e pele costurada para barrar o vento gelado nas pernas.',
    attributes: 'Proteção Térmica: +5 °C · Slot Fixo: Calças',
    passive: 'Soma +5 pontos no medidor de temperatura ao equipar no vestuário.',
    weakness: 'Só funciona quando equipada no slot Calças.',
    imageUrl: '',
    galleryImages: [],
    requirements: [
      { itemName: 'Retalhos & Pele', qty: 2 },
      { itemName: 'Corda de Nylon', qty: 1 },
    ],
    outputQty: 1,
    clothingSlot: 'legs',
    warmthBonus: 5,
    sortOrder: 10,
  },
  {
    id: 'yj_sewing_casaco',
    kind: 'sewing',
    name: 'Casaco de Pele Costurado',
    subtitle: 'Slot: Torso · +8 °C de Temperatura',
    description: 'Jaqueta pesada remendada com couro tratado e camadas de lã para segurar o calor vital no tronco.',
    attributes: 'Proteção Térmica: +8 °C · Slot Fixo: Torso',
    passive: 'Principal camada contra nevascas ao equipar no slot Torso.',
    weakness: 'Exige bastante material de costura.',
    imageUrl: '',
    galleryImages: [],
    requirements: [
      { itemName: 'Retalhos & Pele', qty: 3 },
      { itemName: 'Corda de Nylon', qty: 2 },
    ],
    outputQty: 1,
    clothingSlot: 'torso',
    warmthBonus: 8,
    sortOrder: 20,
  },
  {
    id: 'yj_sewing_botas',
    kind: 'sewing',
    name: 'Botas Forradas para Neve',
    subtitle: 'Slot: Pés · +5 °C de Temperatura',
    description: 'Botas vedadas com tiras de nylon e palmilha grossa para impedir queimaduras de gelo nos pés.',
    attributes: 'Proteção Térmica: +5 °C · Slot Fixo: Pés',
    passive: 'Soma +5 pontos de temperatura quando equipada no slot Pés.',
    weakness: 'Precisa ser reparada após trilhas longas na lama.',
    imageUrl: '',
    galleryImages: [],
    requirements: [
      { itemName: 'Retalhos & Pele', qty: 2 },
      { itemName: 'Corda de Nylon', qty: 1 },
    ],
    outputQty: 1,
    clothingSlot: 'feet',
    warmthBonus: 5,
    sortOrder: 30,
  },
  {
    id: 'yj_sewing_gorro',
    kind: 'sewing',
    name: 'Gorro de Lã Grossa',
    subtitle: 'Slot: Cabeça · +3 °C de Temperatura',
    description: 'Touca costurada à mão que cobre as orelhas e reduz a perda de calor pela cabeça.',
    attributes: 'Proteção Térmica: +3 °C · Slot Fixo: Cabeça',
    passive: 'Leve e fácil de costurar para completar a meta do clima.',
    weakness: '',
    imageUrl: '',
    galleryImages: [],
    requirements: [
      { itemName: 'Retalhos & Pele', qty: 1 },
      { itemName: 'Corda de Nylon', qty: 1 },
    ],
    outputQty: 1,
    clothingSlot: 'head',
    warmthBonus: 3,
    sortOrder: 40,
  },
  {
    id: 'yj_sewing_luvas',
    kind: 'sewing',
    name: 'Cachecol & Luvas de Lã',
    subtitle: 'Slot: Acessório · +4 °C de Temperatura',
    description: 'Conjunto térmico para aquecer pescoço e dedos sem perder firmeza para segurar ferramentas.',
    attributes: 'Proteção Térmica: +4 °C · Slot Fixo: Acessório',
    passive: 'Complementa o vestuário até atingir a temperatura exigida pela estação.',
    weakness: '',
    imageUrl: '',
    galleryImages: [],
    requirements: [
      { itemName: 'Retalhos & Pele', qty: 2 },
    ],
    outputQty: 1,
    clothingSlot: 'accessory',
    warmthBonus: 4,
    sortOrder: 50,
  },

  // Receitas (Cozinhar)
  {
    id: 'yj_recipe_espeto',
    kind: 'recipe',
    name: 'Carne Assada na Brasa',
    subtitle: 'Refeição Forte · +6 Fome / +2 HP',
    description: 'Carne bem passada sobre lenha seca para recuperar energia no frio.',
    attributes: 'Efeito: Sacia muita fome e aquece o corpo.',
    passive: 'Garante alimento seguro após caçada bem-sucedida.',
    weakness: '',
    imageUrl: '',
    galleryImages: [],
    requirements: [
      { itemName: 'Carne Crua', qty: 1 },
      { itemName: 'Madeira Firme', qty: 1 },
    ],
    outputQty: 1,
    sortOrder: 10,
  },
  {
    id: 'yj_recipe_caldo',
    kind: 'recipe',
    name: 'Caldo Quente da Mata',
    subtitle: 'Refeição Leve · +4 Fome / +3 Sede',
    description: 'Sopa rala com carne, ervas e água fervida na lata ou panela da cabana.',
    attributes: 'Efeito: Recupera Fome e Sede juntas.',
    passive: 'Ajuda a conter calafrios e fraqueza.',
    weakness: '',
    imageUrl: '',
    galleryImages: [],
    requirements: [
      { itemName: 'Carne Crua', qty: 1 },
      { itemName: 'Ervas Silvestres', qty: 2 },
    ],
    outputQty: 1,
    sortOrder: 20,
  },
  {
    id: 'yj_recipe_cha',
    kind: 'recipe',
    name: 'Chá de Casca e Ervas',
    subtitle: 'Infusão · +4 Sede / +1 Moral',
    description: 'Bebida quente preparada na fogueira para acalmar tremores e repor líquidos.',
    attributes: 'Efeito: Hidrata e reduz tensão.',
    passive: 'Alivia sintomas iniciais de pânico.',
    weakness: '',
    imageUrl: '',
    galleryImages: [],
    requirements: [
      { itemName: 'Ervas Silvestres', qty: 2 },
      { itemName: 'Madeira Firme', qty: 1 },
    ],
    outputQty: 1,
    sortOrder: 30,
  },

  // Construções
  {
    id: 'yj_build_fogueira',
    kind: 'building',
    name: 'Fogueira Protegida',
    subtitle: 'Estrutura Básica · Calor & Cozinha',
    description: 'Círculo de pedras com cobertura de galhos que protege a chama do vento noturno.',
    attributes: 'Benefício: Permite cozinhar à noite e afasta animais menores.',
    passive: 'Reduz penalidade de frio no acampamento.',
    weakness: '',
    imageUrl: '',
    galleryImages: [],
    requirements: [
      { itemName: 'Madeira Firme', qty: 3 },
    ],
    outputQty: 1,
    sortOrder: 10,
  },
  {
    id: 'yj_build_cabana',
    kind: 'building',
    name: 'Cabana Reforçada',
    subtitle: 'Abrigo Principal · Proteção Total',
    description: 'Estrutura de toras vedada com corda e placas metálicas contra nevascas e predadores.',
    attributes: 'Benefício: Abriga o grupo durante tempestades severas.',
    passive: 'Aumenta segurança em descanso noturno.',
    weakness: '',
    imageUrl: '',
    galleryImages: [],
    requirements: [
      { itemName: 'Madeira Firme', qty: 6 },
      { itemName: 'Corda de Nylon', qty: 2 },
      { itemName: 'Sucata Metálica', qty: 2 },
    ],
    outputQty: 1,
    sortOrder: 20,
  },
  {
    id: 'yj_build_armadilha',
    kind: 'building',
    name: 'Armadilha de Laço',
    subtitle: 'Caça Passiva · Coleta',
    description: 'Sistema de laço camuflado na trilha para capturar lebres e aves sem gastar munição.',
    attributes: 'Benefício: Chance diária de obter Carne Crua.',
    passive: 'Ajuda o grupo quando ninguém sai para caçar.',
    weakness: '',
    imageUrl: '',
    galleryImages: [],
    requirements: [
      { itemName: 'Madeira Firme', qty: 2 },
      { itemName: 'Corda de Nylon', qty: 1 },
    ],
    outputQty: 1,
    sortOrder: 30,
  },

  // Animais
  {
    id: 'yj_animal_cervo',
    kind: 'animal',
    name: 'Cervo da Clareira',
    subtitle: 'Presa Arisca · Médio Porte',
    description: 'Animal veloz que foge ao menor som de galho quebrado. Fonte valiosa de alimento.',
    attributes: 'Dificuldade: Média · Espólio: 3x Carne Crua',
    passive: 'Costuma aparecer ao amanhecer perto do lago.',
    weakness: 'Foge imediatamente se errar o primeiro disparo.',
    imageUrl: '',
    galleryImages: [],
    requirements: [],
    outputQty: 1,
    sortOrder: 10,
  },
  {
    id: 'yj_animal_lobo',
    kind: 'animal',
    name: 'Lobo Cinzento',
    subtitle: 'Predador em Alcateia · Perigoso',
    description: 'Caça em grupo durante a noite atraído pelo cheiro de sangue ou comida aberta.',
    attributes: 'Perigo: Alto · Espólio: 2x Carne Crua',
    passive: 'Ataca em conjunto flanqueando quem estiver isolado.',
    weakness: 'Recua diante de fogo forte ou tiros de aviso.',
    imageUrl: '',
    galleryImages: [],
    requirements: [],
    outputQty: 1,
    sortOrder: 20,
  },
  {
    id: 'yj_animal_urso',
    kind: 'animal',
    name: 'Urso Pardo',
    subtitle: 'Apex da Floresta · Letal',
    description: 'Territorial e extremamente forte. Um único golpe pode deixar um sobrevivente inconsciente.',
    attributes: 'Perigo: Extremo · Espólio: 5x Carne Crua',
    passive: 'Resiste a armas leves.',
    weakness: 'Evita barulhos altos quando não está encurralado.',
    imageUrl: '',
    galleryImages: [],
    requirements: [],
    outputQty: 1,
    sortOrder: 30,
  },

  // Armas
  {
    id: 'yj_weapon_rifle',
    kind: 'weapon',
    name: 'Rifle de Caça Antigo',
    subtitle: 'Longo Alcance · Restauração Pesada',
    description: 'Espingarda de ferrolho restaurada com peças metálicas e coronha firme. Precisa de mira estável.',
    attributes: 'Dano: Alto · Alcance: Longo',
    passive: 'Ideal para abater presas grandes à distância.',
    weakness: 'O estampido ecoa pela floresta inteira.',
    imageUrl: '',
    galleryImages: [],
    requirements: [
      { itemName: 'Sucata Metálica', qty: 4 },
      { itemName: 'Madeira Firme', qty: 2 },
    ],
    outputQty: 1,
    sortOrder: 10,
  },
  {
    id: 'yj_weapon_machadinha',
    kind: 'weapon',
    name: 'Machadinha de Incêndio',
    subtitle: 'Corpo a Corpo & Corte',
    description: 'Lâmina metálica encaixada e amarrada em cabo firme. Serve tanto para rachar lenha quanto para defesa próxima.',
    attributes: 'Dano: Médio/Alto · Ferramenta de Madeira',
    passive: 'Facilita coleta de Madeira Firme.',
    weakness: 'Exige proximidade perigosa em combate.',
    imageUrl: '',
    galleryImages: [],
    requirements: [
      { itemName: 'Madeira Firme', qty: 2 },
      { itemName: 'Sucata Metálica', qty: 2 },
    ],
    outputQty: 1,
    sortOrder: 20,
  },
  {
    id: 'yj_weapon_lanca',
    kind: 'weapon',
    name: 'Lança Improvisada',
    subtitle: 'Alcance Curto · Artesanal',
    description: 'Cabo longo de madeira com ponta metálica amarrada por tiras de nylon.',
    attributes: 'Dano: Médio · Mantém distância',
    passive: 'Boa contra lobos e armadilhas de estaca.',
    weakness: 'Pode quebrar em impacto crítico.',
    imageUrl: '',
    galleryImages: [],
    requirements: [
      { itemName: 'Madeira Firme', qty: 2 },
      { itemName: 'Corda de Nylon', qty: 1 },
      { itemName: 'Sucata Metálica', qty: 1 },
    ],
    outputQty: 1,
    sortOrder: 30,
  },

  // Mecânicas (com suporte a múltiplas fotos)
  {
    id: 'yj_mech_fome',
    kind: 'mechanic',
    name: 'Fome, Frio & Sobrevivência',
    subtitle: 'Regras de Desgaste Diário',
    description:
      'A cada virada de dia ou tempestade, os sobreviventes perdem pontos de Fome e Sede. Alimentos preparados e abrigos erguidos na aba Craft evitam penalidades nos testes.',
    attributes: 'Frequência: Por cena / turno de descanso',
    passive: 'Dormir em cabana protegida reduz o desgaste pela metade.',
    weakness: 'Zerar Fome ou Sede aplica desvantagem em força e percepção.',
    imageUrl: '',
    galleryImages: [],
    requirements: [],
    outputQty: 1,
    sortOrder: 10,
  },
  {
    id: 'yj_mech_cacada',
    kind: 'mechanic',
    name: 'Expedição, Coleta & Caça',
    subtitle: 'Como Encher a Mochila',
    description:
      'Sair do acampamento exige teste de Percepção ou Sobrevivência. Sucessos rendem Madeira Firme, Ervas Silvestres, Sucata ou encontros com Animais. Os itens vão direto para a Mochila para cozinhar ou construir.',
    attributes: 'Teste sugerido: 1d20 + Sobrevivência',
    passive: 'Ir em dupla reduz o risco de emboscada.',
    weakness: 'Falha crítica atrai predadores ou causa lesão.',
    imageUrl: '',
    galleryImages: [],
    requirements: [],
    outputQty: 1,
    sortOrder: 20,
  },

  // Traumas (catálogo para atribuição exclusiva do Mestre — máximo 1 por jogador)
  {
    id: 'yj_trauma_alucinacao',
    kind: 'trauma',
    name: 'Ecos na Mata',
    subtitle: 'Trauma Psicológico · Alucinações',
    description: 'O sobrevivente escuta vozes familiares vindas de entre as árvores mesmo quando todos estão em silêncio.',
    attributes: 'Limite: 1 trauma ativo por jogador (Mestre)',
    passive: 'Gatilho: Noites sem fogueira ou isolamento.',
    weakness: 'Desvantagem em testes sociais quando estiver sozinho.',
    imageUrl: '',
    galleryImages: [],
    requirements: [],
    outputQty: 1,
    sortOrder: 10,
  },
  {
    id: 'yj_trauma_paranoia',
    kind: 'trauma',
    name: 'Desconfiança Crônica',
    subtitle: 'Trauma Social · Paranóia',
    description: 'A certeza de que alguém do próprio time está escondendo comida ou tramando algo às escuras.',
    attributes: 'Limite: 1 trauma ativo por jogador (Mestre)',
    passive: 'Gatilho: Falta de comida ou objetos desaparecidos.',
    weakness: 'Dificuldade para aceitar ajuda médica ou dividir recursos.',
    imageUrl: '',
    galleryImages: [],
    requirements: [],
    outputQty: 1,
    sortOrder: 20,
  },
  {
    id: 'yj_trauma_frio',
    kind: 'trauma',
    name: 'Hipotermia Crônica',
    subtitle: 'Trauma Físico · Frio da Nevasca',
    description: 'Depois de quase congelar fora do abrigo, as extremidades tremem sempre que o vento sopra forte.',
    attributes: 'Limite: 1 trauma ativo por jogador (Mestre)',
    passive: 'Gatilho: Clima de chuva ou neve.',
    weakness: '-1 em testes de destreza ou mira ao ar livre sem calor próximo.',
    imageUrl: '',
    galleryImages: [],
    requirements: [],
    outputQty: 1,
    sortOrder: 30,
  },
  {
    id: 'yj_trauma_insonia',
    kind: 'trauma',
    name: 'Vigília Eterna',
    subtitle: 'Trauma Físico · Insônia',
    description: 'Cada vez que fecha os olhos, revive o momento da queda na floresta e desperta sem ar.',
    attributes: 'Limite: 1 trauma ativo por jogador (Mestre)',
    passive: 'Gatilho: Turnos noturnos na cabana.',
    weakness: 'Recupera menos Fôlego durante descansos.',
    imageUrl: '',
    galleryImages: [],
    requirements: [],
    outputQty: 1,
    sortOrder: 40,
  },
];
