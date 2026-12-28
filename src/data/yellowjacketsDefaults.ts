import type {
  CharacterAttribute,
  CharacterSkill,
  YjClassId,
  YjHierarchyRole,
} from '../types/character';

export type YellowjacketsCatalogKind =
  | 'class'
  | 'animal'
  | 'material'
  | 'weapon'
  | 'item'
  | 'recipe'
  | 'building'
  | 'sewing'
  | 'mechanic'
  | 'trauma'
  | 'skill'
  | 'hive_skill';

export type YellowjacketsCraftKind = 'item' | 'weapon' | 'building' | 'recipe' | 'sewing';
export type YellowjacketsCriarKind = 'sewing' | 'item' | 'weapon' | 'building';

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

export type YellowjacketsGeneralTabId =
  | 'class'
  | 'attributes'
  | 'backpack'
  | 'animal'
  | 'material'
  | 'mechanic'
  | 'trauma';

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
  yjClassId?: YjClassId | '';
  attributeCode?: string;
  hiveLevel?: number;
  hiveSide?: 'left' | 'right' | '';
  skillCost?: number;
  skillCurrency?: 'money' | 'fame';
  maxPlayers?: number;
  sortOrder: number;
}

export interface YjBaseAttributeMeta {
  id: string;
  code: 'VIG' | 'FOR' | 'DES' | 'INS' | 'INT' | 'PRE';
  name: string;
  shortTag: string;
  summary: string;
}

export const YJ_BASE_ATTRIBUTES: YjBaseAttributeMeta[] = [
  {
    id: 'yj-attr-vig',
    code: 'VIG',
    name: 'Vigor (VIG)',
    shortTag: 'Saúde, Frio, resistência',
    summary: 'Mede sua resistência física. Também serve para resistir ao frio extremo ou venenos.',
  },
  {
    id: 'yj-attr-for',
    code: 'FOR',
    name: 'Força (FOR)',
    shortTag: 'Dano, combate',
    summary: 'Mede sua força bruta, carregar aliados feridos, lutar corpo a corpo com animais, carregar coisas.',
  },
  {
    id: 'yj-attr-des',
    code: 'DES',
    name: 'Destreza (DES)',
    shortTag: 'Mira, Furtividade, Agilidade',
    summary:
      'Mede sua coordenação e agilidade. Serve para usar arcos, manejar facas com precisão, costurar roupas, esquivar-se de botes de cobras e realizar tarefas manuais delicadas.',
  },
  {
    id: 'yj-attr-ins',
    code: 'INS',
    name: 'Instinto (INS)',
    shortTag: 'Percepção, Rastreio, Sexto Sentido',
    summary:
      'É o seu sentido de caçadora. Serve para rastrear animais na neve, perceber predadores escondidos (como o Lince), pescar, usar armas de fogo (mirar) e localizar plantas úteis.',
  },
  {
    id: 'yj-attr-int',
    code: 'INT',
    name: 'Intelecto (INT)',
    shortTag: 'Medicina, Lógica, Estratégia',
    summary:
      'Mede seu conhecimento lógico e memória. Serve para criar remédios naturais, construir abrigos complexos, cozinhar receitas avançadas (como bolos e tortas) e consertar itens do avião.',
  },
  {
    id: 'yj-attr-pre',
    code: 'PRE',
    name: 'Presença (PRE)',
    shortTag: 'Liderança, moral, pressão',
    summary: 'Mede sua presença, impressão, moral e manipulação sobre as pessoas.',
  },
];

export interface YjBaseSkillMeta {
  id: string;
  name: string;
  attributeCode: 'VIG' | 'FOR' | 'DES' | 'INS' | 'INT' | 'PRE';
}

export const YJ_BASE_SKILLS: YjBaseSkillMeta[] = [
  { id: 'yj-skill-atletismo', name: 'Atletismo', attributeCode: 'DES' },
  { id: 'yj-skill-primeiros-socorros', name: 'Primeiros Socorros', attributeCode: 'INT' },
  { id: 'yj-skill-imunidade', name: 'Imunidade', attributeCode: 'VIG' },
  { id: 'yj-skill-rastreio', name: 'Rastreio', attributeCode: 'INS' },
  { id: 'yj-skill-luta', name: 'Luta', attributeCode: 'FOR' },
  { id: 'yj-skill-cozinhar', name: 'Cozinhar', attributeCode: 'INT' },
  { id: 'yj-skill-criacao', name: 'Criação', attributeCode: 'DES' },
  { id: 'yj-skill-furtividade', name: 'Furtividade', attributeCode: 'DES' },
  { id: 'yj-skill-tiro-arremesso', name: 'Tiro/Arremesso', attributeCode: 'DES' },
  { id: 'yj-skill-vontade-foco', name: 'Vontade/Foco', attributeCode: 'INS' },
  { id: 'yj-skill-lideranca', name: 'Liderança', attributeCode: 'PRE' },
  { id: 'yj-skill-ritual', name: 'Ritual', attributeCode: 'INS' },
  { id: 'yj-skill-adestrar', name: 'Adestrar', attributeCode: 'PRE' },
];

export interface YjClassMeta {
  id: YjClassId;
  catalogId: string;
  name: string;
  maxPlayers: number;
  limitLabel: string;
  accentHex: string;
  subtitle: string;
  description: string;
  attributesSummary: string;
  attrBonuses: Record<string, number>;
  skillBonuses: Record<string, number>;
}

export const YJ_CLASSES: YjClassMeta[] = [
  {
    id: 'capita',
    catalogId: 'yj_class_capita',
    name: 'Capitã',
    maxPlayers: 1,
    limitLabel: '1',
    accentHex: '#facc15',
    subtitle: 'Liderança · Comando de Campo',
    description:
      'Coordena a equipe, mantém a moral elevada sob pressão e guia o grupo nas decisões críticas dentro e fora da cabana.',
    attributesSummary: '+1 Presença · +1 Intelecto · +5 Liderança · +5 Vontade/Foco',
    attrBonuses: { 'yj-attr-pre': 1, 'yj-attr-int': 1 },
    skillBonuses: { 'yj-skill-lideranca': 5, 'yj-skill-vontade-foco': 5 },
  },
  {
    id: 'atacante',
    catalogId: 'yj_class_atacante',
    name: 'Atacante',
    maxPlayers: 2,
    limitLabel: '2',
    accentHex: '#ef4444',
    subtitle: 'Caça · Rastreio & Abate',
    description:
      'Especialista em seguir pegadas na floresta, abater presas e garantir carne e recursos com precisão cirúrgica.',
    attributesSummary: '+1 Instinto · +1 Destreza · +5 Tiro/Arremesso · +5 Rastreio',
    attrBonuses: { 'yj-attr-ins': 1, 'yj-attr-des': 1 },
    skillBonuses: { 'yj-skill-tiro-arremesso': 5, 'yj-skill-rastreio': 5 },
  },
  {
    id: 'zagueira',
    catalogId: 'yj_class_zagueira',
    name: 'Zagueira',
    maxPlayers: 2,
    limitLabel: '2',
    accentHex: '#3b82f6',
    subtitle: 'Linha de Frente · Proteção & Resistência',
    description:
      'Tanque físico do time: suporta o frio extremo, carrega aliadas feridas e segura o impacto contra predadores.',
    attributesSummary: '+1 Força · +1 Vigor · +5 Luta · +5 Atletismo',
    attrBonuses: { 'yj-attr-for': 1, 'yj-attr-vig': 1 },
    skillBonuses: { 'yj-skill-luta': 5, 'yj-skill-atletismo': 5 },
  },
  {
    id: 'goleira',
    catalogId: 'yj_class_goleira',
    name: 'Goleira',
    maxPlayers: 1,
    limitLabel: '1',
    accentHex: '#f97316',
    subtitle: 'Sentinela · Reflexos & Bloqueio',
    description:
      'Nunca baixa a guarda: reage primeiro a emboscadas, bloqueia ataques e vigia todo o perímetro do acampamento.',
    attributesSummary: '+1 Instinto · +1 Força · +5 Furtividade · +5 Luta',
    attrBonuses: { 'yj-attr-ins': 1, 'yj-attr-for': 1 },
    skillBonuses: { 'yj-skill-furtividade': 5, 'yj-skill-luta': 5 },
  },
  {
    id: 'reserva',
    catalogId: 'yj_class_reserva',
    name: 'Reserva',
    maxPlayers: 3,
    limitLabel: '2/3',
    accentHex: '#22c55e',
    subtitle: 'Suporte · Cozinha, Coleta & Socorros',
    description:
      'Suporte versátil do acampamento: otimiza rações e ervas, trata ferimentos graves e supre qualquer lacuna da equipe.',
    attributesSummary: '+1 Intelecto · +1 Vigor · +5 Primeiros Socorros · +5 Cozinhar',
    attrBonuses: { 'yj-attr-int': 1, 'yj-attr-vig': 1 },
    skillBonuses: { 'yj-skill-primeiros-socorros': 5, 'yj-skill-cozinhar': 5 },
  },
];

export interface YjHiveSkillSpec {
  id: string;
  yjClassId: YjClassId;
  level: 1 | 2 | 3 | 4 | 5;
  side: 'left' | 'right';
  name: string;
  description: string;
  defaultCost: number;
  defaultCurrency: 'money' | 'fame';
}

export const YJ_HIVE_SKILLS: YjHiveSkillSpec[] = [
  // CAPITÃ
  {
    id: 'yj_hive_capita_n1_left',
    yjClassId: 'capita',
    level: 1,
    side: 'left',
    name: 'Voz de Comando',
    description: 'Aliados que ouvirem seu grito recebem +5 em qualquer teste por 1 turno.',
    defaultCost: 1,
    defaultCurrency: 'money',
  },
  {
    id: 'yj_hive_capita_n1_right',
    yjClassId: 'capita',
    level: 1,
    side: 'right',
    name: 'Voz da Razão',
    description: 'Você pode forçar um aliado em pânico a refazer um teste de Vontade/Foco com bônus de +5.',
    defaultCost: 1,
    defaultCurrency: 'money',
  },
  {
    id: 'yj_hive_capita_n2_left',
    yjClassId: 'capita',
    level: 2,
    side: 'left',
    name: 'Reagrupar',
    description: 'Se o grupo estiver disperso em combate, você pode dar um comando que permite que todos se movam sem gastar estamina. (Uma vez por combate)',
    defaultCost: 1,
    defaultCurrency: 'money',
  },
  {
    id: 'yj_hive_capita_n2_right',
    yjClassId: 'capita',
    level: 2,
    side: 'right',
    name: 'Presença Autoritária',
    description: 'Intimida alguns animais apenas com a postura, e também intimidade suas colegas com +3 de presença.',
    defaultCost: 1,
    defaultCurrency: 'money',
  },
  {
    id: 'yj_hive_capita_n3_left',
    yjClassId: 'capita',
    level: 3,
    side: 'left',
    name: 'Punição Exemplar',
    description: 'Cause 2 de dano a um aliado para que ele recupere 15 de Estamina (adrenalina pelo medo).',
    defaultCost: 1,
    defaultCurrency: 'money',
  },
  {
    id: 'yj_hive_capita_n3_right',
    yjClassId: 'capita',
    level: 3,
    side: 'right',
    name: 'Ordens da Capitã',
    description: 'Marca um inimigo; todos que o atacarem recuperam 5 de Estamina.',
    defaultCost: 1,
    defaultCurrency: 'money',
  },
  {
    id: 'yj_hive_capita_n4_left',
    yjClassId: 'capita',
    level: 4,
    side: 'left',
    name: 'Treinadora',
    description: 'Quando você obtém um Sucesso Crítico, todos os aliados recuperam 10 de Estamina.',
    defaultCost: 1,
    defaultCurrency: 'money',
  },
  {
    id: 'yj_hive_capita_n4_right',
    yjClassId: 'capita',
    level: 4,
    side: 'right',
    name: 'Abuso de Autoridade',
    description: 'Durante um combate, ao usar essa habilidade, você sugere algo a algum jogador, caso ele não obedeça, ele será penalizado com um dado a menos na próxima ação. Ao usar essa habilidade você não se locomove e nem ataca na rodada.',
    defaultCost: 1,
    defaultCurrency: 'money',
  },
  {
    id: 'yj_hive_capita_n5_left',
    yjClassId: 'capita',
    level: 5,
    side: 'left',
    name: 'Exército de Zangões',
    description: 'Você e suas aliadas podem trocar de posição instantaneamente no campo sem gastar ação e estamina.',
    defaultCost: 1,
    defaultCurrency: 'money',
  },
  {
    id: 'yj_hive_capita_n5_right',
    yjClassId: 'capita',
    level: 5,
    side: 'right',
    name: 'Pelo Bem da Colméia',
    description: 'Você da um comando que buffa um aliado dando 10PV de escudo, 2 movimentos de locomoção e 2 de ataque.',
    defaultCost: 1,
    defaultCurrency: 'money',
  },

  // ATACANTE
  {
    id: 'yj_hive_atacante_n1_left',
    yjClassId: 'atacante',
    level: 1,
    side: 'left',
    name: 'Açougueira',
    description: 'Devido ao seu conhecimento anatômico, a Atacante extrai sempre +1P de Carne adicional de qualquer animal abatido, sem precisar rolar dados extras.',
    defaultCost: 1,
    defaultCurrency: 'money',
  },
  {
    id: 'yj_hive_atacante_n1_right',
    yjClassId: 'atacante',
    level: 1,
    side: 'right',
    name: 'Passo de Predador',
    description: 'A Atacante ignora penalidades de movimento em terrenos difíceis (lama ou neve fofa) e não faz barulho ao caminhar sobre folhas secas durante o Outono.',
    defaultCost: 1,
    defaultCurrency: 'money',
  },
  {
    id: 'yj_hive_atacante_n2_left',
    yjClassId: 'atacante',
    level: 2,
    side: 'left',
    name: 'Sede de Abate',
    description: 'Recupera 5 de Vida ao dar o golpe final em um animal.',
    defaultCost: 1,
    defaultCurrency: 'money',
  },
  {
    id: 'yj_hive_atacante_n2_right',
    yjClassId: 'atacante',
    level: 2,
    side: 'right',
    name: 'Sangue nos Olhos',
    description: 'Vantagem em rastrear alvos que já perderam metade da vida.',
    defaultCost: 1,
    defaultCurrency: 'money',
  },
  {
    id: 'yj_hive_atacante_n3_left',
    yjClassId: 'atacante',
    level: 3,
    side: 'left',
    name: 'Ataque de Salto',
    description: 'Gasta 12 de Estamina para saltar sobre um inimigo, ignorando a Defesa Passiva.',
    defaultCost: 1,
    defaultCurrency: 'money',
  },
  {
    id: 'yj_hive_atacante_n3_right',
    yjClassId: 'atacante',
    level: 3,
    side: 'right',
    name: 'Camuflagem',
    description: 'Passar sangue de presa no corpo concede +10 em Furtividade na floresta.',
    defaultCost: 1,
    defaultCurrency: 'money',
  },
  {
    id: 'yj_hive_atacante_n4_left',
    yjClassId: 'atacante',
    level: 4,
    side: 'left',
    name: 'Lesão Corporal',
    description: 'Usar esse ataque faz com que reduza a movimentação do alvo pela metade por 3 turnos.',
    defaultCost: 1,
    defaultCurrency: 'money',
  },
  {
    id: 'yj_hive_atacante_n4_right',
    yjClassId: 'atacante',
    level: 4,
    side: 'right',
    name: 'Golpe de Oportunidade',
    description: 'Sempre que um inimigo te ataca e depois tentar recuar em combate, você consegue fazer um ataque antes da locomoção.',
    defaultCost: 1,
    defaultCurrency: 'money',
  },
  {
    id: 'yj_hive_atacante_n5_left',
    yjClassId: 'atacante',
    level: 5,
    side: 'left',
    name: 'Predadora Alfa',
    description: 'Você marca um inimigo, durante o combate você irá andar apenas metade do normal, mas, você ignora qualquer obstáculo e distância para ir até o alvo marcado, ignorando a defesa passiva.',
    defaultCost: 1,
    defaultCurrency: 'money',
  },
  {
    id: 'yj_hive_atacante_n5_right',
    yjClassId: 'atacante',
    level: 5,
    side: 'right',
    name: 'Frenesi da Alcateia',
    description: 'Você realiza um ataque contra todos os inimigos visíveis no campo. Para cada acerto, você recupera 10 de Estamina.',
    defaultCost: 1,
    defaultCurrency: 'money',
  },

  // ZAGUEIRA
  {
    id: 'yj_hive_zagueira_n1_left',
    yjClassId: 'zagueira',
    level: 1,
    side: 'left',
    name: 'Pulmão de Urso',
    description: 'Consegue carregar um aliado nas costas sem perder velocidade.',
    defaultCost: 1,
    defaultCurrency: 'money',
  },
  {
    id: 'yj_hive_zagueira_n1_right',
    yjClassId: 'zagueira',
    level: 1,
    side: 'right',
    name: 'Muralha de Carne',
    description: 'Reduz o dano de área (explosões/desabamentos) para aliados atrás de você.',
    defaultCost: 1,
    defaultCurrency: 'money',
  },
  {
    id: 'yj_hive_zagueira_n2_left',
    yjClassId: 'zagueira',
    level: 2,
    side: 'left',
    name: 'Rainha dos Ventos',
    description: 'Não pode ser movida por ventos de tempestade ou correntezas.',
    defaultCost: 1,
    defaultCurrency: 'money',
  },
  {
    id: 'yj_hive_zagueira_n2_right',
    yjClassId: 'zagueira',
    level: 2,
    side: 'right',
    name: 'Rainha do Inverno',
    description: 'O dano de hipotermia é reduzido pela metade.',
    defaultCost: 1,
    defaultCurrency: 'money',
  },
  {
    id: 'yj_hive_zagueira_n3_left',
    yjClassId: 'zagueira',
    level: 3,
    side: 'left',
    name: 'Estômago de Aço',
    description: 'Pode comer plantas venenosas (nível baixo) sem sofrer efeitos.',
    defaultCost: 1,
    defaultCurrency: 'money',
  },
  {
    id: 'yj_hive_zagueira_n3_right',
    yjClassId: 'zagueira',
    level: 3,
    side: 'right',
    name: 'Provocação Feral',
    description: 'Força um animal a te atacar por 1 rodada, protegendo aliados.',
    defaultCost: 1,
    defaultCurrency: 'money',
  },
  {
    id: 'yj_hive_zagueira_n4_left',
    yjClassId: 'zagueira',
    level: 4,
    side: 'left',
    name: 'Recuperação de Choque',
    description: 'Recupera 5 PV se sofrer um dano maior que 25 de uma vez.',
    defaultCost: 1,
    defaultCurrency: 'money',
  },
  {
    id: 'yj_hive_zagueira_n4_right',
    yjClassId: 'zagueira',
    level: 4,
    side: 'right',
    name: 'Impacto Brutal',
    description: 'Ao atacar com ombrada, empurra o inimigo 3 metros para trás.',
    defaultCost: 1,
    defaultCurrency: 'money',
  },
  {
    id: 'yj_hive_zagueira_n5_left',
    yjClassId: 'zagueira',
    level: 5,
    side: 'left',
    name: 'Mãe Ursa',
    description: 'Ao usar essa habilidade, você vira um escudo humano, pelas próximas duas rodadas, o dano cometido pelos inimigos, voltam 90% para eles.',
    defaultCost: 1,
    defaultCurrency: 'money',
  },
  {
    id: 'yj_hive_zagueira_n5_right',
    yjClassId: 'zagueira',
    level: 5,
    side: 'right',
    name: 'Investida Assassina',
    description: 'Você corre em uma linha reta afetando tudo que esteja no caminho, causando dano. (1d12)',
    defaultCost: 1,
    defaultCurrency: 'money',
  },

  // GOLEIRA
  {
    id: 'yj_hive_goleira_n1_left',
    yjClassId: 'goleira',
    level: 1,
    side: 'left',
    name: 'Franga',
    description: 'Você calculou errado a onde a bola iria cair. Não sofre dano de quedas de até 5 metros.',
    defaultCost: 1,
    defaultCurrency: 'money',
  },
  {
    id: 'yj_hive_goleira_n1_right',
    yjClassId: 'goleira',
    level: 1,
    side: 'right',
    name: 'Mãos Firmes',
    description: 'Suas armas nunca "escorregam" ou caem da mão, mesmo com lama.',
    defaultCost: 1,
    defaultCurrency: 'money',
  },
  {
    id: 'yj_hive_goleira_n2_left',
    yjClassId: 'goleira',
    level: 2,
    side: 'left',
    name: 'Esquiva Perfeita',
    description: 'Pode rolar para escapar de um ataque, movendo-se 2 metros.',
    defaultCost: 1,
    defaultCurrency: 'money',
  },
  {
    id: 'yj_hive_goleira_n2_right',
    yjClassId: 'goleira',
    level: 2,
    side: 'right',
    name: 'Goleira Implacável',
    description: 'Você consegue segurar flechas e pedras arremessadas contra você. Recebe +5 em testes de coisas atiradas contra você.',
    defaultCost: 1,
    defaultCurrency: 'money',
  },
  {
    id: 'yj_hive_goleira_n3_left',
    yjClassId: 'goleira',
    level: 3,
    side: 'left',
    name: 'Em Alerta',
    description: 'A Goleira nunca é considerada "Surpresa" no primeiro turno de um combate. Se um animal atacar o grupo pelas costas, ela é a única que pode reagir imediatamente.',
    defaultCost: 1,
    defaultCurrency: 'money',
  },
  {
    id: 'yj_hive_goleira_n3_right',
    yjClassId: 'goleira',
    level: 3,
    side: 'right',
    name: 'Estática',
    description: 'Ficar parada, aumenta suas chances de um animal ignorar você e ir embora.',
    defaultCost: 1,
    defaultCurrency: 'money',
  },
  {
    id: 'yj_hive_goleira_n4_left',
    yjClassId: 'goleira',
    level: 4,
    side: 'left',
    name: 'Posição de Bloqueio',
    description: 'Ao ficar parada, sem usar ações de movimento, você bloqueia metade do ataque recebendo apenas 50% do dano.',
    defaultCost: 1,
    defaultCurrency: 'money',
  },
  {
    id: 'yj_hive_goleira_n4_right',
    yjClassId: 'goleira',
    level: 4,
    side: 'right',
    name: 'Sentinela',
    description: 'Você analisa o ambiente, ninguém do seu campo de visão pode escapar de você num combate, nem se esconder.',
    defaultCost: 1,
    defaultCurrency: 'money',
  },
  {
    id: 'yj_hive_goleira_n5_left',
    yjClassId: 'goleira',
    level: 5,
    side: 'left',
    name: 'Ninguém Faz Gol',
    description: 'Você protege uma área de 2 metros (um aliado, um animal) durante 3 rodadas, a defesa da área sobe para 20. Você não deixa ninguém passar.',
    defaultCost: 1,
    defaultCurrency: 'money',
  },
  {
    id: 'yj_hive_goleira_n5_right',
    yjClassId: 'goleira',
    level: 5,
    side: 'right',
    name: 'Troféu de Goleira',
    description: 'No gol você sempre fica em posição. A cada rodada que você estiver parada, você estaca 1 ponto de defesa passiva. Caso você ande ou ataque, o medidor zera e volta ao normal.',
    defaultCost: 1,
    defaultCurrency: 'money',
  },

  // RESERVA
  {
    id: 'yj_hive_reserva_n1_left',
    yjClassId: 'reserva',
    level: 1,
    side: 'left',
    name: 'Nutricionista',
    description: 'Comidas preparadas por você recuperam +5 de Estamina.',
    defaultCost: 1,
    defaultCurrency: 'money',
  },
  {
    id: 'yj_hive_reserva_n1_right',
    yjClassId: 'reserva',
    level: 1,
    side: 'right',
    name: 'Tempo Livre',
    description: 'Você fica tanto tempo na reserva que arruma outros afazeres. Você sempre coleta mais itens de frutas e vegetais.',
    defaultCost: 1,
    defaultCurrency: 'money',
  },
  {
    id: 'yj_hive_reserva_n2_left',
    yjClassId: 'reserva',
    level: 2,
    side: 'left',
    name: 'Economia Doméstica:',
    description: 'Tem chances de não gastar ingredientes ao cozinhar pratos complexos.',
    defaultCost: 1,
    defaultCurrency: 'money',
  },
  {
    id: 'yj_hive_reserva_n2_right',
    yjClassId: 'reserva',
    level: 2,
    side: 'right',
    name: 'Resiliência',
    description: 'Reduz o consumo de comida necessário, podendo se saciar com frutas e vegetais sem cozinhar.',
    defaultCost: 1,
    defaultCurrency: 'money',
  },
  {
    id: 'yj_hive_reserva_n3_left',
    yjClassId: 'reserva',
    level: 3,
    side: 'left',
    name: 'Plano Para Viagem',
    description: 'Dobra a capacidade de transporte de itens.',
    defaultCost: 1,
    defaultCurrency: 'money',
  },
  {
    id: 'yj_hive_reserva_n3_right',
    yjClassId: 'reserva',
    level: 3,
    side: 'right',
    name: 'Toxicofobia',
    description: 'Pode criar antídotos para Veneno de Cobra ou Víbora usando apenas ervas.',
    defaultCost: 1,
    defaultCurrency: 'money',
  },
  {
    id: 'yj_hive_reserva_n4_left',
    yjClassId: 'reserva',
    level: 4,
    side: 'left',
    name: 'Enfermeira',
    description: 'Bandagens feitas por você, recuperam +10 de Vida.',
    defaultCost: 1,
    defaultCurrency: 'money',
  },
  {
    id: 'yj_hive_reserva_n4_right',
    yjClassId: 'reserva',
    level: 4,
    side: 'right',
    name: 'Armazenamento',
    description: 'Sempre que faltar um vegetal ou fruta para alguma receita, você vasculha seu bolso e encontra algum que tinha estocado a um tempo.',
    defaultCost: 1,
    defaultCurrency: 'money',
  },
  {
    id: 'yj_hive_reserva_n5_left',
    yjClassId: 'reserva',
    level: 5,
    side: 'left',
    name: 'Assumir Posição',
    description: 'Você cansa de ficar sentada na arquibancada esperando. Você pode "copiar" uma habilidade de qualquer outro arquétipo do grupo até o final da sessão, tornando-se a peça que falta no time.',
    defaultCost: 1,
    defaultCurrency: 'money',
  },
  {
    id: 'yj_hive_reserva_n5_right',
    yjClassId: 'reserva',
    level: 5,
    side: 'right',
    name: 'Reanimar',
    description: 'Você aprendeu muito sobre cuidados médicos. Quando um aliado estiver abatido com 0 PV, você gasta 2 rodadas reanimando ele, ele fica incapacitado de lutar mas não morre. (essa habilidade não vale para aliados que foram brutalmente feridos com: membros arrancados, cortes muito profundos e etc).',
    defaultCost: 1,
    defaultCurrency: 'money',
  },
];

export function createYellowjacketsBaseAttributes(): CharacterAttribute[] {
  return YJ_BASE_ATTRIBUTES.map((attr) => ({
    id: attr.id,
    name: attr.name,
    value: 0,
  }));
}

export function createYellowjacketsBaseSkills(
  extraCatalogSkills?: { id: string; name: string; attributeCode?: string }[],
): CharacterSkill[] {
  const base: CharacterSkill[] = YJ_BASE_SKILLS.map((sk) => ({
    id: sk.id,
    name: sk.name,
    attributeCode: sk.attributeCode,
    value: 0,
    notes: '',
  }));
  if (!extraCatalogSkills || extraCatalogSkills.length === 0) return base;
  const seen = new Set(base.map((b) => b.name.toLowerCase()));
  for (const extra of extraCatalogSkills) {
    const cleanName = extra.name.trim();
    if (!cleanName || seen.has(cleanName.toLowerCase())) continue;
    seen.add(cleanName.toLowerCase());
    base.push({
      id: extra.id,
      name: cleanName,
      attributeCode: (extra.attributeCode || '').trim().toUpperCase(),
      value: 0,
      notes: '',
    });
  }
  return base;
}

export function getYjClassMeta(classId: YjClassId | '' | undefined | null): YjClassMeta | null {
  if (!classId) return null;
  return YJ_CLASSES.find((c) => c.id === classId) || null;
}

/**
 * Ensures the 6 base attributes and 13 base skills exist on the sheet,
 * subtracts the previous class's starting bonuses (if any), and adds the new class's bonuses.
 * Preserves any free GM edits already on the sheet.
 */
export function applyYjClassBonusDelta(
  currentAttributes: CharacterAttribute[],
  currentSkills: CharacterSkill[],
  prevClassId: YjClassId | '' | undefined,
  nextClassId: YjClassId | '' | undefined,
): { attributes: CharacterAttribute[]; skills: CharacterSkill[] } {
  const baseAttrs = createYellowjacketsBaseAttributes();
  const attrMap = new Map<string, CharacterAttribute>();
  for (const b of baseAttrs) attrMap.set(b.id, { ...b });
  for (const existing of currentAttributes) {
    const byName = baseAttrs.find(
      (b) => b.name.toLowerCase() === existing.name.toLowerCase(),
    );
    const key = attrMap.has(existing.id) ? existing.id : byName ? byName.id : existing.id;
    const prev = attrMap.get(key);
    attrMap.set(key, {
      id: key,
      name: prev ? prev.name : existing.name,
      value: existing.value,
    });
  }

  const baseSkills = createYellowjacketsBaseSkills();
  const skillMap = new Map<string, CharacterSkill>();
  for (const b of baseSkills) skillMap.set(b.id, { ...b });
  for (const existing of currentSkills) {
    const byName = baseSkills.find(
      (b) => b.name.toLowerCase() === existing.name.toLowerCase(),
    );
    const key = skillMap.has(existing.id) ? existing.id : byName ? byName.id : existing.id;
    const prev = skillMap.get(key);
    skillMap.set(key, {
      id: key,
      name: prev ? prev.name : existing.name,
      attributeCode: existing.attributeCode || prev?.attributeCode || '',
      value: existing.value,
      notes: existing.notes || '',
    });
  }

  const prevMeta = getYjClassMeta(prevClassId);
  const nextMeta = getYjClassMeta(nextClassId);

  if (prevMeta) {
    for (const [attrId, delta] of Object.entries(prevMeta.attrBonuses)) {
      const target = attrMap.get(attrId);
      if (target) target.value = Math.max(-999, target.value - delta);
    }
    for (const [skillId, delta] of Object.entries(prevMeta.skillBonuses)) {
      const target = skillMap.get(skillId);
      if (target) target.value = Math.max(-99, target.value - delta);
    }
  }

  if (nextMeta) {
    for (const [attrId, delta] of Object.entries(nextMeta.attrBonuses)) {
      const target = attrMap.get(attrId);
      if (target) target.value = Math.min(9999, target.value + delta);
    }
    for (const [skillId, delta] of Object.entries(nextMeta.skillBonuses)) {
      const target = skillMap.get(skillId);
      if (target) target.value = Math.min(999, target.value + delta);
    }
  }

  return {
    attributes: Array.from(attrMap.values()),
    skills: Array.from(skillMap.values()),
  };
}

/**
 * Ensures any Yellowjackets character sheet has all 6 base attributes
 * (VIG, FOR, DES, INS, INT, PRE) and migrates legacy 4-attribute sheets
 * (Força, Agilidade, Intelecto, Vigor).
 */
export function normalizeYellowjacketsAttributes(
  currentAttributes: CharacterAttribute[] | undefined | null,
  yjClassId?: YjClassId | '' | undefined,
): { attributes: CharacterAttribute[]; changed: boolean } {
  const input = Array.isArray(currentAttributes) ? currentAttributes : [];
  if (input.length === 0) {
    return { attributes: createYellowjacketsBaseAttributes(), changed: true };
  }

  const LEGACY_GENERIC_IDS = new Set([
    'attr-forca',
    'attr-agilidade',
    'attr-intelecto',
    'attr-vigor',
  ]);
  const isUntouchedLegacyDefault4 =
    input.length === 4 &&
    input.every((a) => LEGACY_GENERIC_IDS.has(a.id) && a.value === 10);

  const findBaseTargetId = (attr: CharacterAttribute): string | null => {
    const cleanId = (attr.id || '').trim().toLowerCase();
    const cleanName = (attr.name || '').trim().toLowerCase();
    for (const b of YJ_BASE_ATTRIBUTES) {
      if (cleanId === b.id) return b.id;
      if (cleanName === b.name.toLowerCase()) return b.id;
      if (cleanName.includes(`(${b.code.toLowerCase()})`)) return b.id;
    }
    if (cleanId === 'attr-vigor' || cleanName === 'vigor') return 'yj-attr-vig';
    if (cleanId === 'attr-forca' || cleanName === 'força' || cleanName === 'forca') {
      return 'yj-attr-for';
    }
    if (cleanId === 'attr-agilidade' || cleanName === 'agilidade' || cleanName === 'destreza') {
      return 'yj-attr-des';
    }
    if (cleanName === 'instinto') return 'yj-attr-ins';
    if (cleanId === 'attr-intelecto' || cleanName === 'intelecto') return 'yj-attr-int';
    if (cleanName === 'presença' || cleanName === 'presenca') return 'yj-attr-pre';
    return null;
  };

  const baseMap = new Map<string, CharacterAttribute>();
  for (const b of YJ_BASE_ATTRIBUTES) {
    baseMap.set(b.id, { id: b.id, name: b.name, value: 0 });
  }
  const customExtras: CharacterAttribute[] = [];
  const classMeta = getYjClassMeta(yjClassId);

  if (isUntouchedLegacyDefault4) {
    if (classMeta) {
      for (const [attrId, bonus] of Object.entries(classMeta.attrBonuses)) {
        const target = baseMap.get(attrId);
        if (target) target.value += bonus;
      }
    }
    return { attributes: Array.from(baseMap.values()), changed: true };
  }

  for (const existing of input) {
    const mappedId = findBaseTargetId(existing);
    if (mappedId && baseMap.has(mappedId)) {
      const target = baseMap.get(mappedId)!;
      target.value = existing.value;
    } else if (existing.name?.trim()) {
      customExtras.push(existing);
    }
  }

  const next = [...Array.from(baseMap.values()), ...customExtras];
  const changed =
    next.length !== input.length ||
    next.some(
      (a, idx) =>
        a.id !== input[idx]?.id ||
        a.name !== input[idx]?.name ||
        a.value !== input[idx]?.value,
    );

  return { attributes: next, changed };
}

export interface YjSavageryStage {
  minPercent: number;
  maxPercent: number;
  id: 'civilizada' | 'adaptada' | 'barbara' | 'feral' | 'bestial' | 'rainha';
  title: string;
  color: string;
  summary: string;
  advantages: { title?: string; text: string }[];
  disadvantages: { title?: string; text: string }[];
}

export const YJ_SAVAGERY_STAGES: YjSavageryStage[] = [
  {
    minPercent: 0,
    maxPercent: 24,
    id: 'civilizada',
    title: 'Civilizada',
    color: '#10b981',
    summary: 'Esse é o estado inicial, você não apresenta nenhuma característica desumana.',
    advantages: [],
    disadvantages: [],
  },
  {
    minPercent: 25,
    maxPercent: 49,
    id: 'adaptada',
    title: 'Adaptada',
    color: '#eab308',
    summary: 'Você está começando a perder a esperança em ser resgatada e começa a perder alguns sentidos.',
    advantages: [
      {
        text: '+2 em Instinto. Você ganha a perícia Rastreio (caso não tenha) ou recebe +5 nela.',
      },
    ],
    disadvantages: [
      {
        text: '-2 em Presença. Sua educação começa a falhar; você soa mais ríspida e impaciente.',
      },
    ],
  },
  {
    minPercent: 50,
    maxPercent: 74,
    id: 'barbara',
    title: 'Bárbara',
    color: '#f97316',
    summary:
      'A floresta faz sentido para você. A moralidade humana parece distante: a sobrevivência do grupo é a única lei que importa.',
    advantages: [
      {
        text: '+2 em Vigor e +2 em Força. Seus músculos se tornam densos e sua resistência ao frio aumenta.',
      },
    ],
    disadvantages: [
      {
        text: '-2 em Intelecto. Pensar em soluções complexas ou tecnologia (como consertar o rádio) torna-se irritante e confuso.',
      },
    ],
  },
  {
    minPercent: 75,
    maxPercent: 89,
    id: 'feral',
    title: 'Feral',
    color: '#fb7185',
    summary: 'Acima da média, você se sente cada vez com mais sede e perdeu todas as esperanças de ser salva.',
    advantages: [
      {
        text: '+5 em todas as perícias de Luta, Furtividade e Atletismo. Você ganha "Visão na Penumbra" (ignora escuridão leve).',
      },
    ],
    disadvantages: [
      {
        text: '-5 em todas as perícias de Primeiros Socorros, Cozinhar e Liderança. Seus dedos parecem "grossos" demais para tarefas delicadas e sua voz soa como um rosnado. Você não consegue mais usar armas de fogo com precisão (sofre -10 no teste), preferindo armas brancas ou as mãos.',
      },
    ],
  },
  {
    minPercent: 90,
    maxPercent: 99,
    id: 'bestial',
    title: 'Bestial',
    color: '#ef4444',
    summary: 'Você é uma besta, uma guerreira, a sua sede fica cada vez maior pelo poder.',
    advantages: [
      {
        text: '+4 em Destreza e Instinto. Você ganha um bônus de +10 em Vontade/Foco contra qualquer efeito de medo ou pânico.',
      },
    ],
    disadvantages: [
      {
        text: 'Seu atributo Intelecto e Presença são reduzidos a 0. Você não consegue mais ler mapas ou formular frases complexas.',
      },
    ],
  },
  {
    minPercent: 100,
    maxPercent: 100,
    id: 'rainha',
    title: 'Rainha dos Chifres',
    color: '#be123c',
    summary:
      'Você foi coroada a rainha, anseia pelo poder, sua humanidade esgotou, você é uma ditadora cruel e todos estão à sua disposição.',
    advantages: [
      {
        title: 'Rainha',
        text: 'Você ganha a perícia Ritual (+15). Ela substitui a Liderança. Quando você comanda, as outras não obedecem por respeito, mas por temor religioso.',
      },
      {
        title: 'Comissária da morte',
        text: 'Você aponta para uma pessoa (NPC ou Jogadora). Todos os aliados ganham +10 de bônus para atacar ou rastrear aquele alvo específico.',
      },
      {
        title: 'Sentença de Sangue',
        text: 'Quando você fere alguém, a ferida nunca cicatriza naturalmente enquanto você estiver viva.',
      },
      {
        title: 'Banquete',
        text: 'Quem comer da carne que você abençoou ignora qualquer penalidade de Sanidade (Vontade/Foco) por canibalismo naquela noite.',
      },
    ],
    disadvantages: [
      {
        title: 'Voz do Abismo',
        text: 'Você perde a capacidade de falar normalmente. Sua comunicação se torna gestos, olhares e sons guturais. Qualquer teste que envolva diplomacia ou lógica moderna falha automaticamente.',
      },
      {
        title: 'Dependência de Sacrifício',
        text: 'Se passar mais de 3 dias sem que um ritual de sangue seja realizado em sua honra, você começa a perder 10 de Vida máxima por dia. A Rainha precisa ser alimentada.',
      },
      {
        title: 'Incapacidade Técnica',
        text: 'Você esquece como usar qualquer tecnologia. Não consegue usar bússolas, armas de fogo complexas ou sinalizadores. Para você, apenas o osso, a pedra e o aço bruto fazem sentido.',
      },
    ],
  },
];

export function getYjSavageryStage(savagery?: number | null): YjSavageryStage {
  const val = typeof savagery === 'number' && Number.isFinite(savagery)
    ? Math.min(Math.max(Math.round(savagery), 0), 100)
    : 0;
  for (let i = YJ_SAVAGERY_STAGES.length - 1; i >= 0; i -= 1) {
    if (val >= YJ_SAVAGERY_STAGES[i].minPercent) {
      return YJ_SAVAGERY_STAGES[i];
    }
  }
  return YJ_SAVAGERY_STAGES[0];
}

export interface YjLossOfHopeAction {
  id: string;
  label: string;
  delta: number;
}

export const YJ_LOSS_OF_HOPE_ACTIONS: YjLossOfHopeAction[] = [
  { id: 'hope-raw-meat', label: 'Comer carne crua pela primeira vez', delta: 5 },
  { id: 'hope-three-nights', label: 'Passar 3 noites seguidas sem dormir na escuridão', delta: 10 },
  { id: 'hope-sleep-cold', label: 'Dormir no frio sem fogo ou abrigo, aceitando o frio', delta: 10 },
  { id: 'hope-alpha-predator', label: 'Matar predador alfa (Urso ou Lobo Branco) corpo a corpo', delta: 10 },
  { id: 'hope-assault-ally', label: 'Agredir violentamente membro do grupo por recursos', delta: 10 },
  { id: 'hope-keep-cannibalism', label: 'Continuar cometendo canibalismo', delta: 10 },
  { id: 'hope-drink-blood', label: 'Beber o sangue de uma presa recém-abatida para se hidratar', delta: 15 },
  { id: 'hope-leave-wounded', label: 'Deixar um aliado ferido para trás pela própria segurança', delta: 15 },
  { id: 'hope-first-ritual', label: 'Participar do primeiro ritual de sangue coletivo do grupo', delta: 15 },
  { id: 'hope-self-sacrifice', label: 'Auto-sacrifício de membro ou marcar pele com símbolos da Rainha', delta: 20 },
  { id: 'hope-first-cannibal', label: 'Comer carne humana por necessidade extrema (1ª vez)', delta: 25 },
  { id: 'hope-burn-keepsake', label: 'Destruir ou queimar objeto sentimental do mundo civilizado', delta: 25 },
  { id: 'hope-altar-sacrifice', label: 'Sacrificar animal de grande porte em altar ritualístico', delta: 30 },
  { id: 'hope-hunt-marked', label: 'Caçar e abater deliberadamente um "aliado" marcado pela floresta', delta: 30 },
  { id: 'hope-pleasure-cannibal', label: 'Comer carne humana por prazer ou busca de poder', delta: 30 },
];

export interface YjHierarchyRoleMeta {
  id: YjHierarchyRole;
  title: string;
  tierLabel: string;
  howToBecome: string;
  description: string;
  color: string;
}

export const YJ_HIERARCHY_ROLES: YjHierarchyRoleMeta[] = [
  {
    id: 'rainha',
    title: 'Rainha dos Chifres',
    tierLabel: 'O Ápice',
    howToBecome: '100% de Selvageria',
    description:
      'Personificação da própria vontade da floresta. Transcendeu a humanidade, tornando-se o árbitro final da vida, da morte e do banquete.',
    color: '#be123c',
  },
  {
    id: 'lider',
    title: 'Líder do Bando',
    tierLabel: 'O Comando',
    howToBecome: 'Sobreviver a uma caçada de cartas',
    description:
      'Escolhida pela sorte das cartas, carrega o peso da sobrevivência prática, comanda a caça e mantém a ordem entre os famintos.',
    color: '#f97316',
  },
  {
    id: 'profetiza',
    title: 'A Profetiza',
    tierLabel: 'Elo Espiritual',
    howToBecome: 'Nível de ritual',
    description:
      'Interpreta os sussurros do vento e as visões das sombras. É o elo espiritual e a bússola que justifica o injustificável.',
    color: '#a855f7',
  },
  {
    id: 'sobrevivente',
    title: 'Sobrevivente',
    tierLabel: 'O Alicerce',
    howToBecome: 'Base inicial do bando',
    description:
      'A força de trabalho, a carne e os olhos do bando. Sua lealdade é testada a cada pôr do sol para subir na hierarquia ou servir ao ritual.',
    color: '#64748b',
  },
];

export function getYjHierarchyRoleMeta(
  role: YjHierarchyRole | '' | undefined | null,
): YjHierarchyRoleMeta {
  return (
    YJ_HIERARCHY_ROLES.find((r) => r.id === role) ||
    YJ_HIERARCHY_ROLES[YJ_HIERARCHY_ROLES.length - 1]
  );
}

export const YELLOWJACKETS_TAB_META: {
  id: YellowjacketsGeneralTabId;
  label: string;
  shortLabel: string;
  description: string;
}[] = [
  {
    id: 'class',
    label: 'Classes & Colmeia',
    shortLabel: 'Classes',
    description: 'As 5 posições oficiais do time, limites de vagas e árvore de habilidades Nível 1→5.',
  },
  {
    id: 'attributes',
    label: 'Atributos & Perícias',
    shortLabel: 'Atributos',
    description: 'Guia oficial dos 6 atributos, 13+ perícias, dificuldade base 35 e fórmula de vida.',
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
    id: 'material',
    label: 'Materiais',
    shortLabel: 'Materiais',
    description: 'Recursos naturais, sucatas e suprimentos obtidos por coleta e exploração.',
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

export const YELLOWJACKETS_CRIAR_TAB_META = {
  id: 'craft' as const,
  label: 'Criar',
  shortLabel: 'Criar',
  description: 'Estação de criação: costure roupas térmicas, crie itens, forje armas e erga construções.',
};

export const YELLOWJACKETS_COOK_TAB_META = {
  id: 'craft' as const,
  label: 'Cozinhar',
  shortLabel: 'Cozinhar',
  description: 'Prepare refeições, caldos quentes e chás gastando ingredientes da mochila.',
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

export const YELLOWJACKETS_CRIAR_FILTERS: {
  id: 'all' | YellowjacketsCriarKind;
  label: string;
  singularLabel: string;
}[] = [
  { id: 'all', label: 'Tudo de Criar', singularLabel: 'Criar' },
  { id: 'sewing', label: 'Costurar', singularLabel: 'Roupa' },
  { id: 'item', label: 'Itens', singularLabel: 'Item' },
  { id: 'weapon', label: 'Armas', singularLabel: 'Arma' },
  { id: 'building', label: 'Construções', singularLabel: 'Construção' },
];

export const YELLOWJACKETS_STARTER_CATALOG: YellowjacketsStarterTemplate[] = [
  // As 5 Classes Oficiais de Yellowjackets
  ...YJ_CLASSES.map((cls, idx) => ({
    id: cls.catalogId,
    kind: 'class' as const,
    name: cls.name,
    subtitle: `${cls.subtitle} · Limite: ${cls.limitLabel}`,
    description: cls.description,
    attributes: cls.attributesSummary,
    passive: `Colmeia de Habilidades Nível 1 ao 5 (Ultimate no Nível 5)`,
    weakness: '',
    imageUrl: '',
    galleryImages: [],
    requirements: [],
    outputQty: 1,
    yjClassId: cls.id,
    maxPlayers: cls.maxPlayers,
    sortOrder: (idx + 1) * 10,
  })),

  // As 50 Habilidades Oficiais da Colmeia (Nível 1..5 · Esquerda | Direita)
  ...YJ_HIVE_SKILLS.map((sk, idx) => ({
    id: sk.id,
    kind: 'hive_skill' as const,
    name: sk.name,
    subtitle: `Nível ${sk.level}${sk.level === 5 ? ' · Ultimate' : ''} · ${sk.side === 'left' ? 'Esquerda' : 'Direita'}`,
    description: sk.description,
    attributes: '',
    passive: '',
    weakness: '',
    imageUrl: '',
    galleryImages: [],
    requirements: [],
    outputQty: 1,
    yjClassId: sk.yjClassId,
    hiveLevel: sk.level,
    hiveSide: sk.side,
    skillCost: sk.defaultCost,
    skillCurrency: sk.defaultCurrency,
    sortOrder: idx + 1,
  })),

  // Materiais de Coleta (aba Materiais)
  {
    id: 'yj_mat_madeira',
    kind: 'material',
    name: 'Madeira Firme',
    subtitle: 'Recurso de Coleta · Floresta',
    description: 'Toras e galhos secos colhidos na mata para manter a fogueira acesa e erguer abrigos.',
    attributes: 'Tipo: Material Estrutural',
    passive: 'Essencial para construções, lanças e fogueiras.',
    weakness: 'Pesada para carregar em grande volume.',
    imageUrl: '',
    galleryImages: [],
    requirements: [],
    outputQty: 1,
    sortOrder: 10,
  },
  {
    id: 'yj_mat_ervas',
    kind: 'material',
    name: 'Ervas Silvestres',
    subtitle: 'Recurso de Coleta · Riacho e Clareira',
    description: 'Folhas, raízes e brotos comestíveis ou medicinais colhidos perto da água.',
    attributes: 'Tipo: Botânico / Medicinal',
    passive: 'Base para chás calmantes, caldos quentes e cataplasmas.',
    weakness: 'Difícil de encontrar durante nevascas intensas.',
    imageUrl: '',
    galleryImages: [],
    requirements: [],
    outputQty: 1,
    sortOrder: 20,
  },
  {
    id: 'yj_mat_corda',
    kind: 'material',
    name: 'Corda de Nylon',
    subtitle: 'Recurso de Coleta · Destroços do Avião',
    description: 'Cabos e tiras resistentes retirados da bagagem e das saídas de emergência.',
    attributes: 'Tipo: Amarração & Armadilhas',
    passive: 'Garante firmeza em cabanas, roupas e armadilhas de caça.',
    weakness: 'Suprimento limitado nos destroços.',
    imageUrl: '',
    galleryImages: [],
    requirements: [],
    outputQty: 1,
    sortOrder: 30,
  },
  {
    id: 'yj_mat_sucata',
    kind: 'material',
    name: 'Sucata Metálica',
    subtitle: 'Recurso de Coleta · Fuselagem',
    description: 'Placas de alumínio, arames e ferragens do avião para reforçar portas e forjar pontas.',
    attributes: 'Tipo: Metal & Ferragem',
    passive: 'Serve para ferramentas, cercas reforçadas e armas improvisadas.',
    weakness: 'Produz ruído metálico ao transportar na mata.',
    imageUrl: '',
    galleryImages: [],
    requirements: [],
    outputQty: 1,
    sortOrder: 40,
  },
  {
    id: 'yj_mat_pele',
    kind: 'material',
    name: 'Pele & Couro',
    subtitle: 'Recurso de Coleta · Caça',
    description: 'Couro curado e peles espessas obtidas ao esfolar presas da floresta.',
    attributes: 'Tipo: Têxtil & Isolamento Térmico',
    passive: 'Matéria-prima principal para costurar casacos, botas e luvas contra o frio.',
    weakness: 'Exige cuidado na limpeza para não atrair predadores pelo cheiro.',
    imageUrl: '',
    galleryImages: [],
    requirements: [],
    outputQty: 1,
    sortOrder: 50,
  },
  {
    id: 'yj_mat_pedra',
    kind: 'material',
    name: 'Pedra Afiada',
    subtitle: 'Recurso de Coleta · Margens e Encostas',
    description: 'Lascas de rocha dura e sílex apropriadas para pontas de flecha, facas e pederneira.',
    attributes: 'Tipo: Mineral & Corte',
    passive: 'Usada na criação de armas rústicas e ferramentas de acampamento.',
    weakness: 'Lascas podem quebrar após impactos muito fortes.',
    imageUrl: '',
    galleryImages: [],
    requirements: [],
    outputQty: 1,
    sortOrder: 60,
  },
  {
    id: 'yj_mat_pano',
    kind: 'material',
    name: 'Retalhos de Tecido',
    subtitle: 'Recurso de Coleta · Bagagens',
    description: 'Uniformes rasgados, cachecóis e panos reaproveitáveis das malas da equipe.',
    attributes: 'Tipo: Têxtil & Curativo',
    passive: 'Necessário para costura de roupas e preparo de ataduras.',
    weakness: 'Encharca rápido na neve sem camada de couro.',
    imageUrl: '',
    galleryImages: [],
    requirements: [],
    outputQty: 1,
    sortOrder: 70,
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
  {
    id: 'yj_mech_selvageria',
    kind: 'mechanic',
    name: 'Termômetro de Selvageria',
    subtitle: '0% Civilizada até 100% Rainha dos Chifres',
    description:
      'Mede a perda de humanidade sob influência da floresta: 0% Civilizada · 25% Adaptada (começa a perder sentidos) · 50% Bárbara (sobrevivência acima da moral) · 75% Feral (perdeu esperança de resgate) · 90% Bestial (sede por poder) · 100% Rainha dos Chifres (coroada ditadora cruel).',
    attributes: 'Estágios: 0% · 25% · 50% · 75% · 90% · 100%',
    passive: 'O Mestre ajusta a % na ficha de cada sobrevivente para liberar referência de estágio.',
    weakness: 'Quanto maior a %, mais distante da civilização a personagem se torna.',
    imageUrl: '/assets/aistudio/11_20261225_232715_0008_be4b969c.png',
    galleryImages: ['/assets/aistudio/11_20261225_232715_0008_be4b969c.png'],
    requirements: [],
    outputQty: 1,
    sortOrder: 30,
  },
  {
    id: 'yj_mech_vantagens_selvageria',
    kind: 'mechanic',
    name: 'Vantagens & Desvantagens (Selvageria)',
    subtitle: 'Bônus e Penalidades por Estágio',
    description:
      '25% Adaptada (+2 INS, Rastreio +5 / -2 PRE) · 50% Bárbara (+2 VIG, +2 FOR / -2 INT) · 75% Feral (+5 Luta/Furtiv./Atlet., Visão na Penumbra / -5 Prim.Soc./Coz./Lid., -10 Armas de Fogo) · 90% Bestial (+4 DES/INS, +10 Vontade vs medo / INT e PRE a 0) · 100% Rainha dos Chifres (4 Poderes e 3 Maldições).',
    attributes: 'Rainha 100%: Ritual +15, Comissária da Morte (+10 aliados), Sentença de Sangue, Banquete',
    passive: 'Consulte o card ativo diretamente na ficha conforme a % editada pelo Mestre.',
    weakness: 'Rainha 100%: Voz do Abismo, Dependência de Sacrifício (-10 PV máx/dia após 3 dias) e Incapacidade Técnica.',
    imageUrl: '/assets/aistudio/12_20261225_232715_0009_6c40bffb.png',
    galleryImages: ['/assets/aistudio/12_20261225_232715_0009_6c40bffb.png'],
    requirements: [],
    outputQty: 1,
    sortOrder: 40,
  },
  {
    id: 'yj_mech_esperanca',
    kind: 'mechanic',
    name: 'Perdendo a Esperança',
    subtitle: 'A Entidade: a Floresta (+5% a +30%)',
    description:
      'Ações aumentam Selvageria: +5% carne crua 1ª vez · +10% 3 noites no escuro / dormir no frio / matar alfa corpo a corpo / agredir aliado / continuar canibalismo · +15% beber sangue / abandonar ferido / 1º ritual coletivo · +20% auto-sacrifício/marcar pele · +25% 1º canibalismo / queimar objeto sentimental · +30% sacrificar animal grande / abater aliado marcado / canibalismo por poder.',
    attributes: 'Atalhos +5% a +30% disponíveis na ficha para o Mestre',
    passive: 'A floresta oferece bônus de Selvageria para justificar a violência pela sobrevivência.',
    weakness: 'Cobra memórias de casa, empatia e faz o resgate parecer uma ameaça.',
    imageUrl: '/assets/aistudio/14_20261225_232715_0011_9c7285ac.png',
    galleryImages: ['/assets/aistudio/14_20261225_232715_0011_9c7285ac.png'],
    requirements: [],
    outputQty: 1,
    sortOrder: 50,
  },
  {
    id: 'yj_mech_raizes',
    kind: 'mechanic',
    name: 'Raízes do Mal (A Ordem da Floresta)',
    subtitle: 'Hierarquia Absoluta do Bando',
    description:
      'Hierarquia editável pelo Mestre: Rainha dos Chifres (O Ápice — 100% de Selvageria, árbitro final da vida, morte e banquete) · Líder do Bando (sobreviver a uma caçada de cartas, comanda a caça) · A Profetiza (Nível de ritual, interpreta visões) · As Sobreviventes (O Alicerce, força de trabalho ou sacrifício).',
    attributes: '4 Cargos: Rainha dos Chifres · Líder do Bando · Profetiza · Sobrevivente',
    passive: 'O cargo de cada jogadora aparece na ficha e nos cards do Lobby.',
    weakness: 'No sistema das raízes, quem não sobe pode virar o próximo sacrifício.',
    imageUrl: '/assets/aistudio/10_20261225_232715_0007_01ac0e44.png',
    galleryImages: [
      '/assets/aistudio/10_20261225_232715_0007_01ac0e44.png',
      '/assets/aistudio/9_20261225_232715_0006_1e9eb61c.png',
    ],
    requirements: [],
    outputQty: 1,
    sortOrder: 60,
  },
  {
    id: 'yj_mech_ritual_cacada',
    kind: 'mechanic',
    name: 'A Caçada (O Ritual das Cartas)',
    subtitle: 'Contagem · Farejo · O Veredito',
    description:
      'Quando falta comida, tiram cartas em círculo (quem pega a Rainha é a presa). Estágio 1 Contagem: perseguidoras rolam 3d20+INS+Rastreio (meta 45); presa rola 1d100+Furtiv.+Atlet. (80+ escolhe 1 benefício). Estágio 2 Farejo: perseguidoras 3d20+INS+Rastreio vs vítima 3d20+INS+Furtividade. Estágio 3 O Veredito: duelo 1d100.',
    attributes: 'Estágio 3 (1d100 vs 1d100): Presa vence -> escapa e vira Líder | Caçador vence -> captura',
    passive: 'Vítima 80+ no Estágio 1 escolhe: distrair perseguidor, +10 no Estágio 3 ou pedra pontuda.',
    weakness: 'Se o caçador vencer o veredito, não há mais rolagens e o grupo decide o destino da presa.',
    imageUrl: '/assets/aistudio/13_20261225_232715_0010_df94fcf6.png',
    galleryImages: ['/assets/aistudio/13_20261225_232715_0010_df94fcf6.png'],
    requirements: [],
    outputQty: 1,
    sortOrder: 70,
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

  // =========================================================================
  // TABELA OFICIAL DE INGREDIENTES / RECURSOS DE COLETA (13 ITENS)
  // =========================================================================
  {
    id: 'yj_mat_ossos',
    kind: 'material',
    name: 'Ossos',
    subtitle: 'Origem: Animal · Alimento / Arma',
    description: 'Ossos limpos aproveitados de presas da floresta. Servem tanto para sopas nutritivas quanto para forjar lanças, facas e manguais.',
    attributes: 'Utilidade: Alimento / Arma',
    passive: 'Material essencial para armamentos avançados e caldos.',
    weakness: '',
    imageUrl: '',
    galleryImages: [],
    requirements: [],
    outputQty: 1,
    sortOrder: 80,
  },
  {
    id: 'yj_mat_veneno',
    kind: 'material',
    name: 'Veneno',
    subtitle: 'Origem: Víbora / Aranha · Armamento',
    description: 'Toxina extraída com cuidado de presas de víboras ou glândulas de aranhas da mata.',
    attributes: 'Utilidade: Armamento',
    passive: 'Aplicado em flechas para causar dano extra contínuo.',
    weakness: 'Perigoso de extrair sem teste de cuidado.',
    imageUrl: '',
    galleryImages: [],
    requirements: [],
    outputQty: 1,
    sortOrder: 90,
  },
  {
    id: 'yj_mat_carvao',
    kind: 'material',
    name: 'Carvão',
    subtitle: 'Origem: Sobras Fogueira · Item',
    description: 'Fragmentos carbonizados recolhidos das cinzas da fogueira após queimar lenha grossa.',
    attributes: 'Utilidade: Item / Construção',
    passive: 'Usado em filtros de água, colas e fogueiras fortes.',
    weakness: '',
    imageUrl: '',
    galleryImages: [],
    requirements: [],
    outputQty: 1,
    sortOrder: 100,
  },
  {
    id: 'yj_mat_cinzas',
    kind: 'material',
    name: 'Cinzas',
    subtitle: 'Origem: Queimados · Item',
    description: 'Pó fino restante de queimadas e fogueiras. Útil para sabão artesanal e tempero Sal Negro.',
    attributes: 'Utilidade: Item / Tempero',
    passive: 'Componente de higiene e culinária improvisada.',
    weakness: '',
    imageUrl: '',
    galleryImages: [],
    requirements: [],
    outputQty: 1,
    sortOrder: 110,
  },
  {
    id: 'yj_mat_graveto',
    kind: 'material',
    name: 'Graveto',
    subtitle: 'Origem: Solo / Árvores · Item',
    description: 'Ramos finos e secos encontrados facilmente pelo chão da floresta.',
    attributes: 'Utilidade: Item / Arma / Fogo',
    passive: 'Base para flechas, arcos, tochas, cestas e fogueiras.',
    weakness: 'Quebra sob grande pressão se usado sozinho.',
    imageUrl: '',
    galleryImages: [],
    requirements: [],
    outputQty: 1,
    sortOrder: 120,
  },
  {
    id: 'yj_mat_pedregulho',
    kind: 'material',
    name: 'Pedregulho',
    subtitle: 'Origem: Solo · Item',
    description: 'Pedras soltas colhidas nas trilhas, encostas e margens secas.',
    attributes: 'Utilidade: Item / Arma / Construção',
    passive: 'Serve para pontas, porretes, facas, fogueiras e poços.',
    weakness: '',
    imageUrl: '',
    galleryImages: [],
    requirements: [],
    outputQty: 1,
    sortOrder: 130,
  },
  {
    id: 'yj_mat_agua',
    kind: 'material',
    name: 'Água',
    subtitle: 'Origem: Rios / Mares / Lagos · Alimento',
    description: 'Água doce coletada de córregos ou lagos próximos. Recomenda-se ferver ou filtrar antes de beber.',
    attributes: 'Utilidade: Alimento / Hidratação',
    passive: 'Usada em chás, sopas, ensopados, sabão e higiene.',
    weakness: 'Contaminada pode causar doenças se não for fervida.',
    imageUrl: '',
    galleryImages: [],
    requirements: [],
    outputQty: 1,
    sortOrder: 140,
  },
  {
    id: 'yj_mat_penas',
    kind: 'material',
    name: 'Penas',
    subtitle: 'Origem: Aves · Item',
    description: 'Plumas leves coletadas de aves abatidas ou ninhos na copa das árvores.',
    attributes: 'Utilidade: Item / Munição',
    passive: 'Estabiliza o voo de flechas e serve para iscas.',
    weakness: '',
    imageUrl: '',
    galleryImages: [],
    requirements: [],
    outputQty: 1,
    sortOrder: 150,
  },
  {
    id: 'yj_mat_teia',
    kind: 'material',
    name: 'Teia',
    subtitle: 'Origem: Aranhas · Item',
    description: 'Fios densos e pegajosos colhidos em troncos ocos e fendas escuras.',
    attributes: 'Utilidade: Item / Armamento',
    passive: 'Fio resistente para cordas de arco, redes de pesca e amarrações.',
    weakness: '',
    imageUrl: '',
    galleryImages: [],
    requirements: [],
    outputQty: 1,
    sortOrder: 160,
  },
  {
    id: 'yj_mat_chifres',
    kind: 'material',
    name: 'Chifres',
    subtitle: 'Origem: Cornígeros · Roupas',
    description: 'Galhadas duras retiradas de cervos e outros animais cornígeros da floresta.',
    attributes: 'Utilidade: Roupas / Ritual / Item',
    passive: 'Usado para berrantes, adornos térmicos e símbolos do bando.',
    weakness: '',
    imageUrl: '',
    galleryImages: [],
    requirements: [],
    outputQty: 1,
    sortOrder: 170,
  },
  {
    id: 'yj_mat_pele_animal',
    kind: 'material',
    name: 'Pele',
    subtitle: 'Origem: Animal · Roupas',
    description: 'Pele bruta ou curtida obtida de animais caçados. Protege contra umidade e vento frio.',
    attributes: 'Utilidade: Roupas / Construção',
    passive: 'Indispensável para cantis, tapetes, tendas e casacos.',
    weakness: '',
    imageUrl: '',
    galleryImages: [],
    requirements: [],
    outputQty: 1,
    sortOrder: 180,
  },
  {
    id: 'yj_mat_la',
    kind: 'material',
    name: 'Lã',
    subtitle: 'Origem: Cabra / Coelho · Roupas',
    description: 'Fibras macias e quentes retiradas de cabras montesas ou pelagem de coelhos.',
    attributes: 'Utilidade: Roupas / Isolamento',
    passive: 'Excelente isolante térmico para gorros, luvas e tapetes.',
    weakness: '',
    imageUrl: '',
    galleryImages: [],
    requirements: [],
    outputQty: 1,
    sortOrder: 190,
  },
  {
    id: 'yj_mat_minerais',
    kind: 'material',
    name: 'Minerais',
    subtitle: 'Origem: Cavernas · Itens',
    description: 'Minérios brutos e pedras metálicas extraídas do interior de grutas e cavernas.',
    attributes: 'Utilidade: Itens / Ferramentas',
    passive: 'Servem para amoladores, grelhas e travas de gaiola.',
    weakness: 'Extração em cavernas expõe ao escuro e acidentes.',
    imageUrl: '',
    galleryImages: [],
    requirements: [],
    outputQty: 1,
    sortOrder: 200,
  },

  // =========================================================================
  // TABELA OFICIAL DE COMIDAS (20 RECEITAS — COZINHAR)
  // =========================================================================
  {
    id: 'yj_recipe_maionese',
    kind: 'recipe',
    name: 'Maionese',
    subtitle: 'Comida · +1 de fome por unidade',
    description: 'Molho cremoso batido no acampamento com ovos, gordura e vegetais frescos.',
    attributes: 'Efeito: +1 de fome por unidade',
    passive: 'Acompanhamento energético fácil de porcionar.',
    weakness: 'Estraga rápido se ficar fora da dispensa.',
    imageUrl: '',
    galleryImages: [],
    requirements: [
      { itemName: 'Ovos', qty: 1 },
      { itemName: 'Gordura', qty: 1 },
      { itemName: 'Vegetais', qty: 1 },
    ],
    outputQty: 1,
    sortOrder: 40,
  },
  {
    id: 'yj_recipe_peixe_molho',
    kind: 'recipe',
    name: 'Peixe ao Molho',
    subtitle: 'Comida Coletiva · +1 de fome (até 3 pessoas)',
    description: 'Panelada de peixes cozidos lentamente em água com ervas e legumes da mata.',
    attributes: 'Efeito: +1 de fome (até 3 pessoas)',
    passive: 'Ótimo prato para alimentar um grupo pequeno.',
    weakness: '',
    imageUrl: '',
    galleryImages: [],
    requirements: [
      { itemName: 'Peixes', qty: 3 },
      { itemName: 'Água', qty: 1 },
      { itemName: 'Vegetais', qty: 1 },
    ],
    outputQty: 1,
    sortOrder: 50,
  },
  {
    id: 'yj_recipe_geleia_frutas',
    kind: 'recipe',
    name: 'Geleia de Frutas',
    subtitle: 'Comida · +1 de fome por unidade',
    description: 'Doce concentrado feito ao apurar frutas silvestres com mel sobre fogo baixo.',
    attributes: 'Efeito: +1 de fome por unidade',
    passive: 'Conserva por vários dias sem estragar facilmente.',
    weakness: '',
    imageUrl: '',
    galleryImages: [],
    requirements: [
      { itemName: 'Frutas', qty: 2 },
      { itemName: 'Mel', qty: 1 },
    ],
    outputQty: 1,
    sortOrder: 60,
  },
  {
    id: 'yj_recipe_pure_batata',
    kind: 'recipe',
    name: 'Purê de Batata',
    subtitle: 'Comida · +1 de fome por unidade',
    description: 'Tubérculos e vegetais amassados com leite e gordura quente para aquecer o estômago.',
    attributes: 'Efeito: +1 de fome por unidade',
    passive: 'Refeição reconfortante em noites frias.',
    weakness: '',
    imageUrl: '',
    galleryImages: [],
    requirements: [
      { itemName: 'Vegetais', qty: 2 },
      { itemName: 'Leite', qty: 1 },
      { itemName: 'Gordura', qty: 1 },
    ],
    outputQty: 1,
    sortOrder: 70,
  },
  {
    id: 'yj_recipe_torta_frango',
    kind: 'recipe',
    name: 'Torta de Frango',
    subtitle: 'Comida Coletiva · +2 de fome (até 4 pessoas)',
    description: 'Torta rústica assada na grelha com carne de pássaros, leite, ovos e legumes.',
    attributes: 'Efeito: +2 de fome (até 4 pessoas)',
    passive: 'Refeição farta ideal para dividir após uma boa caçada.',
    weakness: '',
    imageUrl: '',
    galleryImages: [],
    requirements: [
      { itemName: 'Pássaros', qty: 2 },
      { itemName: 'Leite', qty: 1 },
      { itemName: 'Ovos', qty: 1 },
      { itemName: 'Vegetais', qty: 1 },
    ],
    outputQty: 1,
    sortOrder: 80,
  },
  {
    id: 'yj_recipe_moqueca_peixe',
    kind: 'recipe',
    name: 'Moqueca de Peixe',
    subtitle: 'Comida · +2 de fome por unidade',
    description: 'Ensopado aromático de peixes frescos cozidos com vegetais, leite e caldo quente.',
    attributes: 'Efeito: +2 de fome por unidade',
    passive: 'Aquece bem o corpo e repõe energia vital.',
    weakness: '',
    imageUrl: '',
    galleryImages: [],
    requirements: [
      { itemName: 'Peixes', qty: 2 },
      { itemName: 'Vegetais', qty: 1 },
      { itemName: 'Leite', qty: 1 },
      { itemName: 'Água', qty: 1 },
    ],
    outputQty: 1,
    sortOrder: 90,
  },
  {
    id: 'yj_recipe_salada',
    kind: 'recipe',
    name: 'Salada',
    subtitle: 'Comida Leve · +1 de fome por unidade',
    description: 'Combinação fresca de vegetais e ervas lavadas para manter a equipe nutrida sem acender fogo.',
    attributes: 'Efeito: +1 de fome por unidade',
    passive: 'Não exige fogo para preparar.',
    weakness: '',
    imageUrl: '',
    galleryImages: [],
    requirements: [
      { itemName: 'Vegetais', qty: 2 },
      { itemName: 'Ervas', qty: 1 },
    ],
    outputQty: 1,
    sortOrder: 100,
  },
  {
    id: 'yj_recipe_sal_negro',
    kind: 'recipe',
    name: 'Sal Negro',
    subtitle: 'Tempero · Base de Receitas',
    description: 'Mistura picante de cinzas finas da fogueira e pimenta silvestre usada como tempero forte.',
    attributes: 'Efeito: Tempero (usado em Omelete e Guisados)',
    passive: 'Realça pratos simples e ajuda na conservação.',
    weakness: '',
    imageUrl: '',
    galleryImages: [],
    requirements: [
      { itemName: 'Cinzas', qty: 1 },
      { itemName: 'Pimenta', qty: 1 },
    ],
    outputQty: 2,
    sortOrder: 110,
  },
  {
    id: 'yj_recipe_carne_assada',
    kind: 'recipe',
    name: 'Carne Assada',
    subtitle: 'Comida · +1 de fome a cada 2 unidades',
    description: 'Cortes de carne crua curados no sal e assados na brasa viva.',
    attributes: 'Efeito: +1 de fome a cada 2 unidades',
    passive: 'Prática e durável para expedições.',
    weakness: '',
    imageUrl: '',
    galleryImages: [],
    requirements: [
      { itemName: 'Carne Crua', qty: 1 },
      { itemName: 'Sal', qty: 1 },
    ],
    outputQty: 2,
    sortOrder: 120,
  },
  {
    id: 'yj_recipe_sopa_legumes',
    kind: 'recipe',
    name: 'Sopa de Legumes',
    subtitle: 'Comida · +1 de fome a cada 2 unidades',
    description: 'Duas porções de vegetais cozidas em água fervida na fogueira.',
    attributes: 'Efeito: +1 de fome a cada 2 unidades',
    passive: 'Hidrata levemente enquanto combate a fome.',
    weakness: '',
    imageUrl: '',
    galleryImages: [],
    requirements: [
      { itemName: 'Vegetais', qty: 2 },
      { itemName: 'Água', qty: 1 },
    ],
    outputQty: 2,
    sortOrder: 130,
  },
  {
    id: 'yj_recipe_sopa_ossos',
    kind: 'recipe',
    name: 'Sopa de Ossos',
    subtitle: 'Comida · +1 de fome a cada 2 unidades',
    description: 'Caldo nutritivo extraído de ossos fervidos com ervas aromáticas em água quente.',
    attributes: 'Efeito: +1 de fome a cada 2 unidades',
    passive: 'Aproveita restos de caça em dias escassos.',
    weakness: '',
    imageUrl: '',
    galleryImages: [],
    requirements: [
      { itemName: 'Ossos', qty: 1 },
      { itemName: 'Ervas', qty: 1 },
      { itemName: 'Água', qty: 1 },
    ],
    outputQty: 2,
    sortOrder: 140,
  },
  {
    id: 'yj_recipe_cha_ervas',
    kind: 'recipe',
    name: 'Chá de Ervas',
    subtitle: 'Infusão · +1 de sede / Usado para cura',
    description: 'Ervas fervidas em água limpa (com açúcar opcional). Acalma dores e auxilia na recuperação.',
    attributes: 'Efeito: +1 de sede / Usado para cura',
    passive: 'Ajuda na cura de ferimentos e febre leve.',
    weakness: '',
    imageUrl: '',
    galleryImages: [],
    requirements: [
      { itemName: 'Ervas', qty: 1 },
      { itemName: 'Água', qty: 1 },
    ],
    outputQty: 1,
    sortOrder: 150,
  },
  {
    id: 'yj_recipe_ensopado_texugo',
    kind: 'recipe',
    name: 'Ensopado de Texugo',
    subtitle: 'Comida · +2 de fome por unidade',
    description: 'Carne forte de texugo cozida lentamente com gordura e água para amaciar.',
    attributes: 'Efeito: +2 de fome por unidade',
    passive: 'Alta densidade calórica contra o inverno.',
    weakness: '',
    imageUrl: '',
    galleryImages: [],
    requirements: [
      { itemName: 'Carne de Texugo', qty: 1 },
      { itemName: 'Gordura', qty: 1 },
      { itemName: 'Água', qty: 1 },
    ],
    outputQty: 1,
    sortOrder: 160,
  },
  {
    id: 'yj_recipe_vinho_frutas',
    kind: 'recipe',
    name: 'Vinho de Frutas',
    subtitle: 'Bebida · +1 de sede / Embriagado (-5 DES)',
    description: 'Três porções de frutas fermentadas com mel. Sacia a sede, mas entorpece os reflexos.',
    attributes: 'Efeito: +1 de sede · Embriagado (-5 DES)',
    passive: 'Eleva temporariamente o ânimo do grupo.',
    weakness: 'Causa penalidade de -5 em Destreza após beber.',
    imageUrl: '',
    galleryImages: [],
    requirements: [
      { itemName: 'Frutas', qty: 3 },
      { itemName: 'Mel', qty: 1 },
    ],
    outputQty: 1,
    sortOrder: 170,
  },
  {
    id: 'yj_recipe_bolo_frutas',
    kind: 'recipe',
    name: 'Bolo de Frutas',
    subtitle: 'Comida · +1 fome (2 uni) / +2 fome (inteiro: 5)',
    description: 'Assado doce com frutas, ovos, leite e mel. Rende fatias para dividir no bando.',
    attributes: 'Efeito: +1 de fome 2 unidades / +2 de fome (inteiro: 5)',
    passive: 'Melhora a moral da equipe.',
    weakness: '',
    imageUrl: '',
    galleryImages: [],
    requirements: [
      { itemName: 'Frutas', qty: 2 },
      { itemName: 'Ovos', qty: 1 },
      { itemName: 'Leite', qty: 1 },
      { itemName: 'Mel', qty: 1 },
    ],
    outputQty: 5,
    sortOrder: 180,
  },
  {
    id: 'yj_recipe_torta_nozes',
    kind: 'recipe',
    name: 'Torta de Nozes',
    subtitle: 'Comida · +3 de fome a cada 2 unidades (uni: 5)',
    description: 'Torta densa preparada com nozes colhidas, ovos, leite e açúcar.',
    attributes: 'Efeito: +3 de fome a cada 2 unidades (uni: 5)',
    passive: 'Uma das comidas que mais recuperam fome na cabana.',
    weakness: '',
    imageUrl: '',
    galleryImages: [],
    requirements: [
      { itemName: 'Nozes', qty: 2 },
      { itemName: 'Ovos', qty: 1 },
      { itemName: 'Leite', qty: 1 },
      { itemName: 'Açúcar', qty: 1 },
    ],
    outputQty: 5,
    sortOrder: 190,
  },
  {
    id: 'yj_recipe_omelete',
    kind: 'recipe',
    name: 'Omelete',
    subtitle: 'Comida · +1 fome 2 uni · +10 Estamina',
    description: 'Ovos batidos na grelha temperados com Sal Negro para repor fôlego rapidamente.',
    attributes: 'Efeito: +1 de fome a cada 2 uni · Recupera +10 Estamina',
    passive: 'Excelente antes de sair para caçar ou explorar.',
    weakness: '',
    imageUrl: '',
    galleryImages: [],
    requirements: [
      { itemName: 'Ovos', qty: 2 },
      { itemName: 'Sal Negro', qty: 1 },
    ],
    outputQty: 2,
    sortOrder: 200,
  },
  {
    id: 'yj_recipe_guisado_cogumelos',
    kind: 'recipe',
    name: 'Guisado de Cogumelos',
    subtitle: 'Comida · +2 de fome a cada 2 unidades',
    description: 'Cogumelos comestíveis cozidos com vegetais e pitada de Sal Negro.',
    attributes: 'Efeito: +2 de fome a cada 2 unidades',
    passive: 'Rende 2 porções substanciais sem precisar de carne.',
    weakness: '',
    imageUrl: '',
    galleryImages: [],
    requirements: [
      { itemName: 'Cogumelos', qty: 2 },
      { itemName: 'Vegetais', qty: 1 },
      { itemName: 'Sal Negro', qty: 1 },
    ],
    outputQty: 2,
    sortOrder: 210,
  },
  {
    id: 'yj_recipe_cha_cogumelo',
    kind: 'recipe',
    name: 'Chá de Cogumelo',
    subtitle: 'Infusão · Efeito: Alucinógeno',
    description: 'Infusão intensa feita com cogumelo da floresta, ervas e água.',
    attributes: 'Efeito: Alucinógeno',
    passive: 'Pode provocar visões intensas da Floresta em rituais.',
    weakness: 'Alucinações alteram a percepção e testes sociais.',
    imageUrl: '',
    galleryImages: [],
    requirements: [
      { itemName: 'Cogumelos', qty: 1 },
      { itemName: 'Ervas', qty: 1 },
      { itemName: 'Água', qty: 1 },
    ],
    outputQty: 1,
    sortOrder: 220,
  },
  {
    id: 'yj_recipe_guisado_insetos',
    kind: 'recipe',
    name: 'Guisado de Insetos',
    subtitle: 'Comida · +1 fome 2 uni · +5 Estamina/Vida',
    description: 'Cozido rústico de insetos temperado com sal e plantas locais para emergências extremas.',
    attributes: 'Efeito: +1 de fome a cada 2 uni · Recupera +5 Estamina/Vida',
    passive: 'Recupera Estamina e Vida mesmo quando falta caça.',
    weakness: 'Pode incomodar sobreviventes menos adaptadas.',
    imageUrl: '',
    galleryImages: [],
    requirements: [
      { itemName: 'Insetos', qty: 3 },
      { itemName: 'Sal', qty: 1 },
      { itemName: 'Plantas', qty: 1 },
    ],
    outputQty: 2,
    sortOrder: 230,
  },

  // =========================================================================
  // TABELA OFICIAL DE ITENS CRIÁVEIS (22 ITENS — SEM GAIOLA E SEM BANHEIRA)
  // =========================================================================
  {
    id: 'yj_item_cera',
    kind: 'item',
    name: 'Cera',
    subtitle: 'Item · Ingrediente: Mel',
    description: 'Cera purificada extraída de favos e mel. Essencial para velas, cantis e vedação.',
    attributes: 'Utilidade: Base de velas e impermeabilização',
    passive: 'Torna recipientes, baldes e banheiras à prova de vazamento.',
    weakness: '',
    imageUrl: '',
    galleryImages: [],
    requirements: [
      { itemName: 'Mel', qty: 1 },
    ],
    outputQty: 1,
    sortOrder: 80,
  },
  {
    id: 'yj_item_vela',
    kind: 'item',
    name: 'Vela',
    subtitle: 'Iluminação · Cera + Tendão',
    description: 'Vela artesanal moldada com cera e pavio trançado de tendão.',
    attributes: 'Utilidade: Iluminação portátil e Postes de Luz',
    passive: 'Ilumina abrigos sem consumir lenha constante.',
    weakness: 'Apaga facilmente ao ar livre com vento forte.',
    imageUrl: '',
    galleryImages: [],
    requirements: [
      { itemName: 'Cera', qty: 1 },
      { itemName: 'Tendão', qty: 1 },
    ],
    outputQty: 1,
    sortOrder: 90,
  },
  {
    id: 'yj_item_tocha_tabela',
    kind: 'item',
    name: 'Tocha',
    subtitle: 'Iluminação · Graveto + Gordura',
    description: 'Graveto firme embebido em gordura animal para manter a chama acesa em trilhas noturnas.',
    attributes: 'Utilidade: Luz forte noturna e defesa contra animais',
    passive: 'Ajuda a acender fogueiras e afasta predadores no escuro.',
    weakness: 'Consome com o tempo sob chuva ou neve.',
    imageUrl: '',
    galleryImages: [],
    requirements: [
      { itemName: 'Graveto', qty: 1 },
      { itemName: 'Gordura', qty: 1 },
    ],
    outputQty: 1,
    sortOrder: 95,
  },
  {
    id: 'yj_item_cola',
    kind: 'item',
    name: 'Cola',
    subtitle: 'Material · Pele Sapo + Fogo',
    description: 'Adesivo espesso fervido no fogo com pele de sapo e carvão para fixar juntas de madeira.',
    attributes: 'Utilidade: Fixação estrutural e reparos',
    passive: 'Usada em mesas, móveis e reforços de armas.',
    weakness: '',
    imageUrl: '',
    galleryImages: [],
    requirements: [
      { itemName: 'Pele Sapo', qty: 1 },
      { itemName: 'Carvão', qty: 1 },
    ],
    outputQty: 1,
    sortOrder: 100,
  },
  {
    id: 'yj_item_filtro_agua',
    kind: 'item',
    name: 'Filtro de Água',
    subtitle: 'Sobrevivência · Purificação',
    description: 'Filtro em camadas de carvão, pedregulho e tecido para tornar água de rios e lagos potável.',
    attributes: 'Utilidade: Purifica Água contaminada',
    passive: 'Evita infecções estomacais no acampamento.',
    weakness: '',
    imageUrl: '',
    galleryImages: [],
    requirements: [
      { itemName: 'Carvão', qty: 2 },
      { itemName: 'Pedregulho', qty: 2 },
      { itemName: 'Retalhos de Tecido', qty: 1 },
    ],
    outputQty: 1,
    sortOrder: 110,
  },
  {
    id: 'yj_item_remedio',
    kind: 'item',
    name: 'Remédio',
    subtitle: 'Médico · Cura & Infecção',
    description: 'Preparado concentrado com ervas medicinais, mel e água para tratar febre e ferimentos graves.',
    attributes: 'Utilidade: Cura ferimentos e reduz risco de infecção',
    passive: 'Recupera saúde e ajuda em testes de Primeiros Socorros.',
    weakness: 'Uso único por dose.',
    imageUrl: '',
    galleryImages: [],
    requirements: [
      { itemName: 'Ervas', qty: 2 },
      { itemName: 'Mel', qty: 1 },
      { itemName: 'Água', qty: 1 },
    ],
    outputQty: 1,
    sortOrder: 120,
  },
  {
    id: 'yj_item_sabao',
    kind: 'item',
    name: 'Sabão',
    subtitle: 'Higiene · Gordura + Cinzas + Água',
    description: 'Barra artesanal produzida com cinzas, gordura e água para limpar feridas, mãos e roupas.',
    attributes: 'Utilidade: Higiene e assepsia',
    passive: 'Reduz odor de sangue e evita infecções em cortes.',
    weakness: '',
    imageUrl: '',
    galleryImages: [],
    requirements: [
      { itemName: 'Gordura', qty: 1 },
      { itemName: 'Cinzas', qty: 1 },
      { itemName: 'Água', qty: 1 },
    ],
    outputQty: 1,
    sortOrder: 130,
  },
  {
    id: 'yj_item_amolador',
    kind: 'item',
    name: 'Amolador',
    subtitle: 'Ferramenta · Manutenção de Armas',
    description: 'Pedra abrasiva moldada com minerais densos para recuperar o fio de facas, machados e lanças.',
    attributes: 'Utilidade: Afia lâminas e pontas',
    passive: 'Mantém armas cortantes eficientes por mais cenas.',
    weakness: '',
    imageUrl: '',
    galleryImages: [],
    requirements: [
      { itemName: 'Pedregulho', qty: 2 },
      { itemName: 'Minerais', qty: 1 },
    ],
    outputQty: 1,
    sortOrder: 140,
  },
  {
    id: 'yj_item_escada',
    kind: 'item',
    name: 'Escada',
    subtitle: 'Exploração · Acesso Vertical',
    description: 'Escada portátil amarrada com corda resistente para alcançar árvores altas, sótãos e barrancos.',
    attributes: 'Utilidade: Escalada segura sem depender de testes extremos',
    passive: 'Facilita coleta em alturas e resgates.',
    weakness: '',
    imageUrl: '',
    galleryImages: [],
    requirements: [
      { itemName: 'Madeira', qty: 3 },
      { itemName: 'Graveto', qty: 2 },
      { itemName: 'Corda', qty: 2 },
    ],
    outputQty: 1,
    sortOrder: 150,
  },
  {
    id: 'yj_item_coleira',
    kind: 'item',
    name: 'Coleira',
    subtitle: 'Captura · Pele + Tendão',
    description: 'Tira firme de pele curtida costurada com tendão para conter ou conduzir animais pequenos.',
    attributes: 'Utilidade: Condução ou contenção de animais',
    passive: 'Ajuda a transportar presas vivas até a gaiola.',
    weakness: '',
    imageUrl: '',
    galleryImages: [],
    requirements: [
      { itemName: 'Pele', qty: 1 },
      { itemName: 'Tendão', qty: 1 },
    ],
    outputQty: 1,
    sortOrder: 160,
  },
  {
    id: 'yj_item_tapete',
    kind: 'item',
    name: 'Tapete',
    subtitle: 'Abrigo · Pele + Lã',
    description: 'Manta espessa tecida com pele e lã para forrar o chão gelado da cabana ou tenda.',
    attributes: 'Utilidade: Conforto térmico no descanso',
    passive: 'Reduz desconforto do frio ao dormir no chão.',
    weakness: '',
    imageUrl: '',
    galleryImages: [],
    requirements: [
      { itemName: 'Pele', qty: 2 },
      { itemName: 'Lã', qty: 2 },
    ],
    outputQty: 1,
    sortOrder: 170,
  },
  {
    id: 'yj_item_regador',
    kind: 'item',
    name: 'Regador',
    subtitle: 'Cultivo · Madeira + Cera',
    description: 'Recipiente de madeira vedado com cera e bico estreito para regar vasos e ervas cultivadas.',
    attributes: 'Utilidade: Irrigação de vasos e ervas',
    passive: 'Mantém mudas e plantas medicinais vivas no acampamento.',
    weakness: '',
    imageUrl: '',
    galleryImages: [],
    requirements: [
      { itemName: 'Madeira', qty: 1 },
      { itemName: 'Cera', qty: 1 },
      { itemName: 'Corda', qty: 1 },
    ],
    outputQty: 1,
    sortOrder: 180,
  },
  {
    id: 'yj_item_berrante',
    kind: 'item',
    name: 'Berrante',
    subtitle: 'Sinalização · Chifres + Tendão',
    description: 'Chifre perfurado e amarrado com tendão capaz de emitir um som grave ouvido por toda a clareira.',
    attributes: 'Utilidade: Sinal de alerta ou reunião à distância',
    passive: 'Chama aliados perdidos na mata ou sinaliza perigo.',
    weakness: 'O som também chama atenção de animais e inimigos.',
    imageUrl: '',
    galleryImages: [],
    requirements: [
      { itemName: 'Chifres', qty: 1 },
      { itemName: 'Tendão', qty: 1 },
    ],
    outputQty: 1,
    sortOrder: 190,
  },
  {
    id: 'yj_item_rede_pesca',
    kind: 'item',
    name: 'Rede de Pesca',
    subtitle: 'Coleta · Corda + Teia + Graveto',
    description: 'Malha trançada com corda e fios de teia presa em aros de graveto para pescar em rios e lagos.',
    attributes: 'Utilidade: Pesca passiva e captura de peixes',
    passive: 'Aumenta o rendimento na coleta de Peixes.',
    weakness: '',
    imageUrl: '',
    galleryImages: [],
    requirements: [
      { itemName: 'Corda', qty: 2 },
      { itemName: 'Teia', qty: 2 },
      { itemName: 'Graveto', qty: 1 },
    ],
    outputQty: 1,
    sortOrder: 200,
  },
  {
    id: 'yj_item_isca',
    kind: 'item',
    name: 'Isca',
    subtitle: 'Pesca & Caça · Insetos + Penas',
    description: 'Pequenos atrativos montados com insetos e penas brilhantes para peixes e armadilhas.',
    attributes: 'Utilidade: Aumenta sucesso em pesca e armadilhas',
    passive: 'Rende 2 unidades por fabricação.',
    weakness: '',
    imageUrl: '',
    galleryImages: [],
    requirements: [
      { itemName: 'Insetos', qty: 1 },
      { itemName: 'Penas', qty: 1 },
    ],
    outputQty: 2,
    sortOrder: 210,
  },
  {
    id: 'yj_item_cantil',
    kind: 'item',
    name: 'Cantil',
    subtitle: 'Expedição · Pele + Cera + Tendão',
    description: 'Bolsa de couro costurada com tendão e selada internamente com cera para levar água.',
    attributes: 'Utilidade: Reserva portátil de Água em trilhas',
    passive: 'Evita desidratação durante caçadas longas.',
    weakness: '',
    imageUrl: '',
    galleryImages: [],
    requirements: [
      { itemName: 'Pele', qty: 1 },
      { itemName: 'Cera', qty: 1 },
      { itemName: 'Tendão', qty: 1 },
    ],
    outputQty: 1,
    sortOrder: 220,
  },
  {
    id: 'yj_item_corda_artesanal',
    kind: 'item',
    name: 'Corda',
    subtitle: 'Material · Teia + Tendão',
    description: 'Cabo resistente trançado a partir de fios de teia e tiras secas de tendão.',
    attributes: 'Utilidade: Base para armas, construções e armadilhas',
    passive: 'Supre falta de cordas de nylon dos destroços.',
    weakness: '',
    imageUrl: '',
    galleryImages: [],
    requirements: [
      { itemName: 'Teia', qty: 2 },
      { itemName: 'Tendão', qty: 1 },
    ],
    outputQty: 1,
    sortOrder: 230,
  },
  {
    id: 'yj_item_balde',
    kind: 'item',
    name: 'Balde',
    subtitle: 'Utilitário · Madeira + Corda + Cera',
    description: 'Recipiente reforçado de madeira selado com cera e alça de corda.',
    attributes: 'Utilidade: Coleta água e apaga incêndios',
    passive: 'Necessário para erguer Tanque de Roupas e Poço.',
    weakness: '',
    imageUrl: '',
    galleryImages: [],
    requirements: [
      { itemName: 'Madeira', qty: 2 },
      { itemName: 'Corda', qty: 1 },
      { itemName: 'Cera', qty: 1 },
    ],
    outputQty: 1,
    sortOrder: 240,
  },
  {
    id: 'yj_item_grelha',
    kind: 'item',
    name: 'Grelha',
    subtitle: 'Cozinha · Minerais + Sucata Metálica',
    description: 'Grade metálica montada com ferragens para apoiar panelas e assar carnes sobre a brasa.',
    attributes: 'Utilidade: Melhora preparo de comidas na fogueira',
    passive: 'Permite preparar tortas, omeletes e carnes com mais eficiência.',
    weakness: '',
    imageUrl: '',
    galleryImages: [],
    requirements: [
      { itemName: 'Minerais', qty: 2 },
      { itemName: 'Sucata Metálica', qty: 1 },
    ],
    outputQty: 1,
    sortOrder: 250,
  },
  {
    id: 'yj_item_recipientes',
    kind: 'item',
    name: 'Recipientes',
    subtitle: 'Armazenamento · Madeira + Cera',
    description: 'Potes e caixas fechadas de madeira tratada para guardar alimentos, grãos e temperos.',
    attributes: 'Utilidade: Conservação de mantimentos e líquidos',
    passive: 'Componente necessário para montar a Dispensa.',
    weakness: '',
    imageUrl: '',
    galleryImages: [],
    requirements: [
      { itemName: 'Madeira', qty: 2 },
      { itemName: 'Cera', qty: 1 },
    ],
    outputQty: 1,
    sortOrder: 260,
  },
  {
    id: 'yj_item_cesta',
    kind: 'item',
    name: 'Cesta',
    subtitle: 'Coleta · Graveto + Plantas',
    description: 'Cesto trançado de vime e gravetos para organizar frutas, cogumelos, ovos e vegetais colhidos.',
    attributes: 'Utilidade: Transporte de coleta vegetal',
    passive: 'Facilita trazer mais recursos em expedições curtas.',
    weakness: '',
    imageUrl: '',
    galleryImages: [],
    requirements: [
      { itemName: 'Graveto', qty: 3 },
      { itemName: 'Plantas', qty: 2 },
    ],
    outputQty: 1,
    sortOrder: 270,
  },
  {
    id: 'yj_item_trouxinha',
    kind: 'item',
    name: 'Trouxinha',
    subtitle: 'Transporte · Retalhos de Tecido + Corda',
    description: 'Saco compacto amarrado ao ombro ou cinto para carregar ferramentas e rações extras.',
    attributes: 'Utilidade: Carga leve de viagem',
    passive: 'Ajuda a dividir peso e suprimentos entre os jogadores.',
    weakness: '',
    imageUrl: '',
    galleryImages: [],
    requirements: [
      { itemName: 'Retalhos de Tecido', qty: 2 },
      { itemName: 'Corda', qty: 1 },
    ],
    outputQty: 1,
    sortOrder: 280,
  },

  // =========================================================================
  // TABELA OFICIAL DE ARMAMENTOS (14 ARMAS — INCLUINDO ITENS ENCONTRADOS)
  // =========================================================================
  {
    id: 'yj_weapon_table_lanca',
    kind: 'weapon',
    name: 'Lança',
    subtitle: 'Armamento · Dano: 1d10',
    description: 'Haste firme com ponta de pedregulho amarrada por tendão. Eficaz para manter distância ou arremesso.',
    attributes: 'Dano: 1 dado d10',
    passive: 'Alcance médio e caça à distância.',
    weakness: 'Corpo a corpo o dano é reduzido.',
    imageUrl: '',
    galleryImages: [],
    requirements: [
      { itemName: 'Madeira', qty: 1 },
      { itemName: 'Pedregulho', qty: 1 },
      { itemName: 'Tendão', qty: 1 },
    ],
    outputQty: 1,
    sortOrder: 40,
  },
  {
    id: 'yj_weapon_lanca_melhor',
    kind: 'weapon',
    name: 'Lança Melhor',
    subtitle: 'Armamento · Dano: 1d10 + 1d4',
    description: 'Versão reforçada com pontas e farpas de ossos amarradas junto ao pedregulho.',
    attributes: 'Dano: 1d10 + 1d4',
    passive: 'Maior poder de perfuração contra predadores grandes.',
    weakness: 'Corpo a corpo pode perder vantagem de alcance.',
    imageUrl: '',
    galleryImages: [],
    requirements: [
      { itemName: 'Madeira', qty: 1 },
      { itemName: 'Tendão', qty: 1 },
      { itemName: 'Pedregulho', qty: 1 },
      { itemName: 'Ossos', qty: 3 },
    ],
    outputQty: 1,
    sortOrder: 50,
  },
  {
    id: 'yj_weapon_porrete',
    kind: 'weapon',
    name: 'Porrete',
    subtitle: 'Armamento · Dano: 1d6 + 1d4',
    description: 'Clava pesada de madeira com quatro pedras fixadas na ponta por tendão.',
    attributes: 'Dano: 1d6 + 1d4',
    passive: 'Golpes contundentes com chance de atordoar.',
    weakness: '',
    imageUrl: '',
    galleryImages: [],
    requirements: [
      { itemName: 'Madeira', qty: 1 },
      { itemName: 'Pedregulho', qty: 4 },
      { itemName: 'Tendão', qty: 1 },
    ],
    outputQty: 1,
    sortOrder: 60,
  },
  {
    id: 'yj_weapon_porrete_melhor',
    kind: 'weapon',
    name: 'Porrete Melhor',
    subtitle: 'Armamento · Dano: 2d6',
    description: 'Clava brutal recheada de pedras e espinhos de ossos bem amarrados.',
    attributes: 'Dano: 2d6',
    passive: 'Alto impacto em combate corpo a corpo.',
    weakness: '',
    imageUrl: '',
    galleryImages: [],
    requirements: [
      { itemName: 'Madeira', qty: 1 },
      { itemName: 'Pedregulho', qty: 5 },
      { itemName: 'Tendão', qty: 1 },
      { itemName: 'Ossos', qty: 4 },
    ],
    outputQty: 1,
    sortOrder: 70,
  },
  {
    id: 'yj_weapon_faca_osso',
    kind: 'weapon',
    name: 'Faca de Osso',
    subtitle: 'Armamento · Dano: 1d6 + 3',
    description: 'Lâmina afiada entalhada em dois ossos densos com empunhadura de tendão.',
    attributes: 'Dano: 1d6 + 3',
    passive: 'Leve, rápida e letal de perto.',
    weakness: '',
    imageUrl: '',
    galleryImages: [],
    requirements: [
      { itemName: 'Ossos', qty: 2 },
      { itemName: 'Tendão', qty: 1 },
    ],
    outputQty: 1,
    sortOrder: 80,
  },
  {
    id: 'yj_weapon_faca_pedra',
    kind: 'weapon',
    name: 'Faca de Pedra',
    subtitle: 'Armamento · Dano: 1d6',
    description: 'Lascas de pedregulho lascadas até criar gume e presas em cabo de tendão.',
    attributes: 'Dano: 1d6',
    passive: 'Útil também para esfolar caça e cortar gravetos.',
    weakness: '',
    imageUrl: '',
    galleryImages: [],
    requirements: [
      { itemName: 'Pedregulho', qty: 2 },
      { itemName: 'Tendão', qty: 1 },
    ],
    outputQty: 1,
    sortOrder: 90,
  },
  {
    id: 'yj_weapon_cotoveleira',
    kind: 'weapon',
    name: 'Cotoveleira',
    subtitle: 'Armadura / Defesa · DEF 8',
    description: 'Proteção rígida moldada com casco de tartaruga e tiras firmes de tendão.',
    attributes: 'Defesa: DEF 8',
    passive: 'Reduz impacto e cortes recebidos em combate.',
    weakness: '',
    imageUrl: '',
    galleryImages: [],
    requirements: [
      { itemName: 'Casco Tartaruga', qty: 1 },
      { itemName: 'Tendão', qty: 1 },
    ],
    outputQty: 1,
    sortOrder: 100,
  },
  {
    id: 'yj_weapon_arco_flecha',
    kind: 'weapon',
    name: 'Arco e Flecha',
    subtitle: 'Armamento · Dano: 1d10',
    description: 'Arco flexível feito com gravetos firmes, corda de teia e tendão com empunhadura de couro.',
    attributes: 'Dano: 1d10 (Alcance Longo · Silencioso)',
    passive: 'Ataque à distância sem alertar toda a floresta.',
    weakness: 'Consome Flechas ou Flechas Envenenadas.',
    imageUrl: '',
    galleryImages: [],
    requirements: [
      { itemName: 'Graveto', qty: 2 },
      { itemName: 'Teia', qty: 1 },
      { itemName: 'Tendão', qty: 1 },
      { itemName: 'Couro', qty: 1 },
    ],
    outputQty: 1,
    sortOrder: 110,
  },
  {
    id: 'yj_weapon_flecha',
    kind: 'weapon',
    name: 'Flecha',
    subtitle: 'Munição · Sem dano isolado (Rende 3)',
    description: 'Munição para Arco montada com haste de graveto, estabilizador de pena e ponta de pedra.',
    attributes: 'Dano: - (Munição para Arco e Flecha)',
    passive: 'Rende 3 unidades por criação.',
    weakness: '',
    imageUrl: '',
    galleryImages: [],
    requirements: [
      { itemName: 'Graveto', qty: 1 },
      { itemName: 'Penas', qty: 1 },
      { itemName: 'Pedregulho', qty: 1 },
    ],
    outputQty: 3,
    sortOrder: 120,
  },
  {
    id: 'yj_weapon_flecha_envenenada',
    kind: 'weapon',
    name: 'Flecha Envenenada',
    subtitle: 'Munição Letal · Dano: 1d10 + 1d4',
    description: 'Flechas comuns com a ponta banhada em veneno de víbora ou aranha.',
    attributes: 'Dano: 1d10 + 1d4 (Veneno)',
    passive: 'Rende 3 unidades com efeito venenoso ao atingir.',
    weakness: '',
    imageUrl: '',
    galleryImages: [],
    requirements: [
      { itemName: 'Graveto', qty: 1 },
      { itemName: 'Penas', qty: 1 },
      { itemName: 'Pedregulho', qty: 1 },
      { itemName: 'Veneno', qty: 1 },
    ],
    outputQty: 3,
    sortOrder: 130,
  },
  {
    id: 'yj_weapon_mangual',
    kind: 'weapon',
    name: 'Mangual',
    subtitle: 'Armamento Pesado · Dano: 3d6',
    description: 'Cabo de madeira ligado por tendão a uma esfera pesada de pedras cravadas com oito ossos.',
    attributes: 'Dano: 3 dados d6',
    passive: 'Maior poder destrutivo dentre as armas artesanais.',
    weakness: 'Exige grande quantidade de ossos para forjar.',
    imageUrl: '',
    galleryImages: [],
    requirements: [
      { itemName: 'Madeira', qty: 1 },
      { itemName: 'Pedregulho', qty: 2 },
      { itemName: 'Tendão', qty: 1 },
      { itemName: 'Ossos', qty: 8 },
    ],
    outputQty: 1,
    sortOrder: 140,
  },
  {
    id: 'yj_weapon_espingarda',
    kind: 'weapon',
    name: 'Espingarda',
    subtitle: 'Item pronto encontrado · Não criável · Dano: 2d20',
    description: 'Arma de fogo pesada encontrada intacta na cabana ou destroços. Não pode ser fabricada pelos sobreviventes.',
    attributes: 'Dano: 2 dados d20 (Item pronto encontrado)',
    passive: 'Poder de parada extremo contra qualquer ameaça.',
    weakness: 'Não criável · Munição rara e disparo estrondoso.',
    imageUrl: '',
    galleryImages: [],
    requirements: [],
    outputQty: 1,
    sortOrder: 150,
  },
  {
    id: 'yj_weapon_machado',
    kind: 'weapon',
    name: 'Machado',
    subtitle: 'Item pronto encontrado · Não criável · Dano: 1d20',
    description: 'Machado de ferro forjado encontrado no acampamento ou avião. Não pode ser fabricado pelos sobreviventes.',
    attributes: 'Dano: 1 dado d20 (Item pronto encontrado)',
    passive: 'Corta lenha rapidamente e causa dano severo.',
    weakness: 'Não criável · Precisa ser encontrado em jogo ou entregue pelo Mestre.',
    imageUrl: '',
    galleryImages: [],
    requirements: [],
    outputQty: 1,
    sortOrder: 160,
  },
  {
    id: 'yj_weapon_estilingue',
    kind: 'weapon',
    name: 'Estilingue',
    subtitle: 'Armamento Leve · Dano: 1d4',
    description: 'Forquilha de graveto com tiras elásticas de tendão para arremessar pedregulhos com precisão.',
    attributes: 'Dano: 1d4 (Alcance Médio · Discreto)',
    passive: 'Ótimo para caçar pássaros, esquilos e distrair ameaças.',
    weakness: 'Pouco efetivo contra predadores grandes.',
    imageUrl: '',
    galleryImages: [],
    requirements: [
      { itemName: 'Graveto', qty: 1 },
      { itemName: 'Tendão', qty: 1 },
      { itemName: 'Pedregulho', qty: 1 },
    ],
    outputQty: 1,
    sortOrder: 170,
  },

  // =========================================================================
  // TABELA OFICIAL DE CONSTRUÇÕES (19 ESTRUTURAS — INCLUI GAIOLA E BANHEIRA)
  // =========================================================================
  {
    id: 'yj_build_fogueira_leve',
    kind: 'building',
    name: 'Fogueira Leve',
    subtitle: 'Construção Básica · Calor & Cozinha Rápida',
    description: 'Pequena fogueira de chão cercada por pedras para aquecer rapidamente e preparar receitas simples.',
    attributes: 'Utilidade: Calor local e cozimento básico',
    passive: 'Fácil de montar em paradas curtas ou abrigos improvisados.',
    weakness: 'Apaga rápido sem reposição de lenha.',
    imageUrl: '',
    galleryImages: [],
    requirements: [
      { itemName: 'Graveto', qty: 4 },
      { itemName: 'Pedregulho', qty: 3 },
    ],
    outputQty: 1,
    sortOrder: 40,
  },
  {
    id: 'yj_build_fogueira_forte',
    kind: 'building',
    name: 'Fogueira Forte',
    subtitle: 'Construção Principal · Calor Intenso',
    description: 'Fogueira estruturada com toras firmes, pedras altas e leito de carvão que aquece todo o acampamento.',
    attributes: 'Utilidade: Aquece vários sobreviventes e espanta lobos',
    passive: 'Permite cozinhar receitas complexas e suporta ventos frios.',
    weakness: '',
    imageUrl: '',
    galleryImages: [],
    requirements: [
      { itemName: 'Madeira', qty: 5 },
      { itemName: 'Pedregulho', qty: 4 },
      { itemName: 'Carvão', qty: 2 },
    ],
    outputQty: 1,
    sortOrder: 50,
  },
  {
    id: 'yj_build_espantalho',
    kind: 'building',
    name: 'Espantalho',
    subtitle: 'Perímetro · Alarme & Proteção',
    description: 'Boneco rústico erguido com estacas, panos e corda na borda da clareira para intimidar invasores.',
    attributes: 'Utilidade: Protege cultivos e marca limites do território',
    passive: 'Ajuda a afastar aves e animais menores da área cercada.',
    weakness: '',
    imageUrl: '',
    galleryImages: [],
    requirements: [
      { itemName: 'Madeira', qty: 3 },
      { itemName: 'Retalhos de Tecido', qty: 2 },
      { itemName: 'Corda', qty: 2 },
    ],
    outputQty: 1,
    sortOrder: 60,
  },
  {
    id: 'yj_build_tanque_roupas',
    kind: 'building',
    name: 'Tanque de Roupas',
    subtitle: 'Acampamento · Higiene & Lavagem',
    description: 'Tino firme de madeira vedado para lavar vestimentas térmicas e manter o bando limpo.',
    attributes: 'Utilidade: Lavagem de roupas e remoção de sujeira/sangue',
    passive: 'Reduz o risco de infecções em feridos no acampamento.',
    weakness: '',
    imageUrl: '',
    galleryImages: [],
    requirements: [
      { itemName: 'Madeira', qty: 4 },
      { itemName: 'Pedregulho', qty: 2 },
      { itemName: 'Corda', qty: 2 },
      { itemName: 'Balde', qty: 1 },
    ],
    outputQty: 1,
    sortOrder: 70,
  },
  {
    id: 'yj_build_gaiola',
    kind: 'building',
    name: 'Gaiola',
    subtitle: 'Construção · Contenção & Captura',
    description: 'Estrutura gradeada resistente com madeira, gravetos, cordas e trava mineral para conter presas ou ameaças.',
    attributes: 'Utilidade: Mantém animais ou prisioneiros em segurança',
    passive: 'Evita fugas durante a noite no acampamento.',
    weakness: '',
    imageUrl: '',
    galleryImages: [],
    requirements: [
      { itemName: 'Madeira', qty: 5 },
      { itemName: 'Graveto', qty: 4 },
      { itemName: 'Corda', qty: 2 },
      { itemName: 'Minerais', qty: 1 },
    ],
    outputQty: 1,
    sortOrder: 80,
  },
  {
    id: 'yj_build_placa_local',
    kind: 'building',
    name: 'Placa de Local',
    subtitle: 'Orientação · Marcação de Trilha',
    description: 'Poste com tábuas escritas a carvão para indicar fontes de água, armadilhas e caminhos seguros.',
    attributes: 'Utilidade: Evita que sobreviventes se percam na mata',
    passive: 'Facilita navegação entre a cabana e áreas de coleta.',
    weakness: '',
    imageUrl: '',
    galleryImages: [],
    requirements: [
      { itemName: 'Madeira', qty: 2 },
      { itemName: 'Graveto', qty: 2 },
      { itemName: 'Carvão', qty: 1 },
    ],
    outputQty: 1,
    sortOrder: 90,
  },
  {
    id: 'yj_build_cerca',
    kind: 'building',
    name: 'Cerca',
    subtitle: 'Defesa · Barreira Perimetral',
    description: 'Paliçada baixa de estacas fincadas e amarradas com corda ao redor do acampamento.',
    attributes: 'Utilidade: Barreira defensiva contra predadores',
    passive: 'Atrasa invasões noturnas de lobos e outros animais.',
    weakness: '',
    imageUrl: '',
    galleryImages: [],
    requirements: [
      { itemName: 'Madeira', qty: 5 },
      { itemName: 'Graveto', qty: 3 },
      { itemName: 'Corda', qty: 2 },
    ],
    outputQty: 1,
    sortOrder: 100,
  },
  {
    id: 'yj_build_tenda_pequena',
    kind: 'building',
    name: 'Tenda Pequena',
    subtitle: 'Abrigo · Proteção Individual (1–2 pessoas)',
    description: 'Tenda compacta armada com armação de madeira e cobertura de pele curtida.',
    attributes: 'Utilidade: Abrigo portátil contra chuva e sereno',
    passive: 'Protege até 2 pessoas durante descanso fora da cabana.',
    weakness: '',
    imageUrl: '',
    galleryImages: [],
    requirements: [
      { itemName: 'Madeira', qty: 4 },
      { itemName: 'Pele', qty: 3 },
      { itemName: 'Corda', qty: 2 },
    ],
    outputQty: 1,
    sortOrder: 110,
  },
  {
    id: 'yj_build_poco',
    kind: 'building',
    name: 'Poço',
    subtitle: 'Infraestrutura · Água no Acampamento',
    description: 'Escavação revestida em pedras com sarilho de madeira, corda e balde para puxar água.',
    attributes: 'Utilidade: Fonte fixa de Água perto da base',
    passive: 'Dispensa caminhadas diárias até rios distantes.',
    weakness: '',
    imageUrl: '',
    galleryImages: [],
    requirements: [
      { itemName: 'Pedregulho', qty: 8 },
      { itemName: 'Madeira', qty: 4 },
      { itemName: 'Corda', qty: 2 },
      { itemName: 'Balde', qty: 1 },
    ],
    outputQty: 1,
    sortOrder: 120,
  },
  {
    id: 'yj_build_bau',
    kind: 'building',
    name: 'Baú',
    subtitle: 'Armazenamento · Suprimentos Seguros',
    description: 'Caixa reforçada com madeira e sucata metálica para guardar armas, ferramentas e itens raros.',
    attributes: 'Utilidade: Depósito protegido no acampamento',
    passive: 'Protege o estoque do grupo contra chuva e animais.',
    weakness: '',
    imageUrl: '',
    galleryImages: [],
    requirements: [
      { itemName: 'Madeira', qty: 5 },
      { itemName: 'Sucata Metálica', qty: 2 },
      { itemName: 'Corda', qty: 1 },
    ],
    outputQty: 1,
    sortOrder: 130,
  },
  {
    id: 'yj_build_poste_luz',
    kind: 'building',
    name: 'Poste de Luz',
    subtitle: 'Iluminação · Segurança Noturna',
    description: 'Haste alta de madeira com suporte suspenso equipado com velas protegidas.',
    attributes: 'Utilidade: Ilumina área externa durante a noite',
    passive: 'Reduz penalidade de escuridão ao redor da cabana.',
    weakness: '',
    imageUrl: '',
    galleryImages: [],
    requirements: [
      { itemName: 'Madeira', qty: 4 },
      { itemName: 'Corda', qty: 2 },
      { itemName: 'Vela', qty: 2 },
    ],
    outputQty: 1,
    sortOrder: 140,
  },
  {
    id: 'yj_build_varal_roupas',
    kind: 'building',
    name: 'Varal de Roupas',
    subtitle: 'Utilidade · Secagem Rápida',
    description: 'Fio esticado entre postes de gravetos para secar roupas molhadas e curar tiras de pele.',
    attributes: 'Utilidade: Seca vestimentas encharcadas pela neve/chuva',
    passive: 'Evita perder temperatura por usar roupa molhada.',
    weakness: '',
    imageUrl: '',
    galleryImages: [],
    requirements: [
      { itemName: 'Graveto', qty: 4 },
      { itemName: 'Corda', qty: 3 },
    ],
    outputQty: 1,
    sortOrder: 150,
  },
  {
    id: 'yj_build_dispensa',
    kind: 'building',
    name: 'Dispensa',
    subtitle: 'Cozinha · Conservação de Comidas',
    description: 'Armário fechado com potes e recipientes elevados para armazenar alimentos longe de roedores.',
    attributes: 'Utilidade: Preserva comidas e ingredientes por mais tempo',
    passive: 'Organiza estoques coletivos de refeições e temperos.',
    weakness: '',
    imageUrl: '',
    galleryImages: [],
    requirements: [
      { itemName: 'Madeira', qty: 6 },
      { itemName: 'Corda', qty: 3 },
      { itemName: 'Recipientes', qty: 2 },
    ],
    outputQty: 1,
    sortOrder: 160,
  },
  {
    id: 'yj_build_vaso',
    kind: 'building',
    name: 'Vaso',
    subtitle: 'Cultivo · Mudas & Ervas',
    description: 'Vaso de pedra e barro preparado para cultivar ervas medicinais ou plantas perto do abrigo.',
    attributes: 'Utilidade: Cultivo controlado dentro do acampamento',
    passive: 'Facilita manter estoque regular de Ervas.',
    weakness: '',
    imageUrl: '',
    galleryImages: [],
    requirements: [
      { itemName: 'Pedregulho', qty: 3 },
      { itemName: 'Água', qty: 2 },
    ],
    outputQty: 1,
    sortOrder: 170,
  },
  {
    id: 'yj_build_tenda_grande',
    kind: 'building',
    name: 'Tenda Grande',
    subtitle: 'Abrigo Coletivo · Grupo Completo',
    description: 'Tenda ampla de madeira firme coberta com várias peles e lonas costuradas.',
    attributes: 'Utilidade: Abrigo espaçoso para todo o bando e enfermaria',
    passive: 'Forte proteção contra vento, chuva e frio intenso.',
    weakness: '',
    imageUrl: '',
    galleryImages: [],
    requirements: [
      { itemName: 'Madeira', qty: 8 },
      { itemName: 'Pele', qty: 6 },
      { itemName: 'Corda', qty: 4 },
      { itemName: 'Retalhos de Tecido', qty: 2 },
    ],
    outputQty: 1,
    sortOrder: 180,
  },
  {
    id: 'yj_build_banheira',
    kind: 'building',
    name: 'Banheira',
    subtitle: 'Construção · Higiene, Aquecimento & Relaxamento',
    description: 'Tino grande de madeira impermeabilizado com cera e abastecido com água limpa para banhos quentes.',
    attributes: 'Utilidade: Limpeza profunda, reduz exaustão e trata hipotermia leve',
    passive: 'Ajuda a recuperar moral e higienizar sobreviventes após combates.',
    weakness: '',
    imageUrl: '',
    galleryImages: [],
    requirements: [
      { itemName: 'Madeira', qty: 6 },
      { itemName: 'Cera', qty: 3 },
      { itemName: 'Água', qty: 3 },
      { itemName: 'Pedregulho', qty: 2 },
    ],
    outputQty: 1,
    sortOrder: 190,
  },
  {
    id: 'yj_build_bancos',
    kind: 'building',
    name: 'Bancos',
    subtitle: 'Acampamento · Descanso em Roda',
    description: 'Assentos firmes de madeira dispostos ao redor da fogueira para reuniões e descanso.',
    attributes: 'Utilidade: Conforto ao redor do fogo e conselhos do bando',
    passive: 'Mantém o grupo elevado do chão úmido.',
    weakness: '',
    imageUrl: '',
    galleryImages: [],
    requirements: [
      { itemName: 'Madeira', qty: 4 },
      { itemName: 'Corda', qty: 2 },
    ],
    outputQty: 1,
    sortOrder: 200,
  },
  {
    id: 'yj_build_mesa',
    kind: 'building',
    name: 'Mesa',
    subtitle: 'Oficina & Refeições · Base de Trabalho',
    description: 'Bancada estável colada e amarrada em madeira firme para preparo de alimentos e montagem de peças.',
    attributes: 'Utilidade: Superfície para cozinhar, costurar e curar feridos',
    passive: 'Organiza ferramentas e reduz desperdício de materiais.',
    weakness: '',
    imageUrl: '',
    galleryImages: [],
    requirements: [
      { itemName: 'Madeira', qty: 6 },
      { itemName: 'Cola', qty: 2 },
      { itemName: 'Corda', qty: 2 },
    ],
    outputQty: 1,
    sortOrder: 210,
  },
  {
    id: 'yj_build_rede_descanso',
    kind: 'building',
    name: 'Rede de Descanso',
    subtitle: 'Repouso · Sono Elevado',
    description: 'Rede suspensa entre troncos com pano resistente e cordas reforçadas.',
    attributes: 'Utilidade: Sono mais seguro longe do solo e insetos',
    passive: 'Melhora recuperação de Fôlego/Estamina durante pausas.',
    weakness: '',
    imageUrl: '',
    galleryImages: [],
    requirements: [
      { itemName: 'Corda', qty: 4 },
      { itemName: 'Retalhos de Tecido', qty: 3 },
      { itemName: 'Madeira', qty: 2 },
    ],
    outputQty: 1,
    sortOrder: 220,
  },
];

export const YJ_SUGGESTED_BACKPACK_ITEMS: string[] = [
  'Madeira',
  'Madeira Firme',
  'Graveto',
  'Pedregulho',
  'Pedra Afiada',
  'Ossos',
  'Veneno',
  'Carvão',
  'Cinzas',
  'Água',
  'Água Fervida',
  'Penas',
  'Teia',
  'Chifres',
  'Pele',
  'Pele & Couro',
  'Couro',
  'Lã',
  'Minerais',
  'Tendão',
  'Mel',
  'Gordura',
  'Ovos',
  'Vegetais',
  'Leite',
  'Peixes',
  'Pássaros',
  'Frutas',
  'Nozes',
  'Açúcar',
  'Sal',
  'Sal Negro',
  'Pimenta',
  'Carne Crua',
  'Carne de Texugo',
  'Cogumelos',
  'Insetos',
  'Plantas',
  'Ervas',
  'Ervas Silvestres',
  'Pele Sapo',
  'Casco Tartaruga',
  'Corda',
  'Corda de Nylon',
  'Sucata Metálica',
  'Retalhos de Tecido',
  'Retalhos & Pele',
  'Cera',
  'Vela',
  'Cola',
  'Balde',
  'Recipientes',
];

const YJ_EQUIVALENT_INGREDIENT_GROUPS: string[][] = [
  ['pedra', 'pedras', 'pedregulho', 'pedregulhos', 'pedra afiada'],
  ['madeira', 'madeiras', 'madeira firme'],
  ['erva', 'ervas', 'ervas silvestres'],
  ['corda', 'cordas', 'corda de nylon'],
  ['pele', 'peles', 'couro', 'couros', 'pele & couro', 'retalhos & pele'],
  ['retalho', 'retalhos', 'tecido', 'tecidos', 'retalhos de tecido'],
  ['agua', 'aguas', 'agua fervida'],
  ['vegetal', 'vegetais', 'legume', 'legumes'],
  ['sucata', 'sucata metalica'],
  ['tocha', 'tocha improvisada'],
  ['osso', 'ossos'],
  ['pena', 'penas'],
  ['ovo', 'ovos'],
  ['fruta', 'frutas'],
  ['peixe', 'peixes'],
  ['passaro', 'passaros'],
  ['cogumelo', 'cogumelos'],
  ['inseto', 'insetos'],
  ['planta', 'plantas'],
  ['noz', 'nozes'],
  ['chifre', 'chifres'],
  ['graveto', 'gravetos'],
  ['mineral', 'minerais'],
  ['recipiente', 'recipientes'],
  ['cera', 'ceras'],
  ['vela', 'velas'],
  ['balde', 'baldes'],
  ['tendao', 'tendoes'],
];

function normalizeYjIngredientToken(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\s+/g, ' ');
}

function singularizeYjToken(norm: string): string {
  if (norm.endsWith('es') && norm.length > 4 && !norm.endsWith('les') && !norm.endsWith('zes')) {
    return norm.slice(0, -1);
  }
  if (norm.endsWith('zes') && norm.length > 4) {
    return `${norm.slice(0, -2)}z`;
  }
  if (norm.endsWith('ais') && norm.length > 4) {
    return `${norm.slice(0, -3)}al`;
  }
  if (norm.endsWith('s') && norm.length > 3 && !norm.endsWith('ss')) {
    return norm.slice(0, -1);
  }
  return norm;
}

export function matchesIngredientName(backpackItemName: string, requirementName: string): boolean {
  const a = normalizeYjIngredientToken(backpackItemName);
  const b = normalizeYjIngredientToken(requirementName);
  if (!a || !b) return false;
  if (a === b) return true;
  if (singularizeYjToken(a) === singularizeYjToken(b)) return true;

  for (const group of YJ_EQUIVALENT_INGREDIENT_GROUPS) {
    const matchesA = group.some((token) => token === a || singularizeYjToken(token) === singularizeYjToken(a));
    const matchesB = group.some((token) => token === b || singularizeYjToken(token) === singularizeYjToken(b));
    if (matchesA && matchesB) return true;
  }
  return false;
}

export function isFoundOnlyYjWeapon(entry: {
  id: string;
  kind: YellowjacketsCatalogKind;
  subtitle?: string;
  requirements?: YellowjacketsRequirement[];
}): boolean {
  if (entry.kind !== 'weapon') return false;
  if ((entry.requirements || []).length > 0) return false;
  const sub = normalizeYjIngredientToken(entry.subtitle || '');
  return (
    entry.id === 'yj_weapon_espingarda' ||
    entry.id === 'yj_weapon_machado' ||
    sub.includes('item pronto encontrado') ||
    sub.includes('nao criavel')
  );
}

export const YELLOWJACKETS_STARTER_IDS: Set<string> = new Set([
  ...YELLOWJACKETS_STARTER_CATALOG.map((item) => item.id),
  ...YJ_CLASSES.map((cls) => cls.catalogId),
  ...YJ_HIVE_SKILLS.map((sk) => sk.id),
]);

export function isOfficialYellowjacketsEntryId(entryId: string): boolean {
  return YELLOWJACKETS_STARTER_IDS.has(entryId);
}

export function convertYjFoodTextToPositive(raw: string): string {
  if (!raw) return raw;
  return raw.replace(
    /-\s*([1-9]\d*)(?=\s+(?:de\s+)?(?:fome|sede)\b)/gi,
    '+$1',
  );
}

