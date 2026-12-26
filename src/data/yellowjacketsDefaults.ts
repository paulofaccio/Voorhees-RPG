import type { CharacterAttribute, CharacterSkill, YjClassId } from '../types/character';

export type YellowjacketsCatalogKind =
  | 'class'
  | 'animal'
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
