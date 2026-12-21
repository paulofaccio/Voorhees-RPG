export type SkillCategoryId =
  | 'cura'
  | 'atributos'
  | 'combate'
  | 'detencao'
  | 'fama_dinheiro'
  | 'possessao'
  | 'protecao'
  | 'diversas';

export type SkillCurrency = '$' | '★';
export type PurchasedSkillSource = 'shop' | 'class';

export interface ShopSkillDefinition {
  id: string;
  name: string;
  description: string;
  category: SkillCategoryId;
  cost: number;
  currency: SkillCurrency;
}

export interface ClassSkillDefinition {
  id: string;
  classId: RpgClassId;
  className: string;
  name: string;
  description: string;
  cost: number;
  currency: '★';
}

export type RpgClassId = 'profana' | 'profetisa' | 'devota' | 'ateia' | 'herege';

export interface RpgClassAttribute {
  name: string;
  value: number;
}

export interface RpgClassDefinition {
  id: RpgClassId;
  name: string;
  description: string;
  imageUrl: string;
  accentColor: string;
  movement: string;
  passive?: string;
  disadvantage?: string;
  attributes: RpgClassAttribute[];
  skills: ClassSkillDefinition[];
}

export interface SkillCategoryMeta {
  id: SkillCategoryId;
  label: string;
  accentHex: string;
  bgTint: string;
  borderTint: string;
  textTint: string;
}

export const SKILL_CATEGORY_META: Record<SkillCategoryId, SkillCategoryMeta> = {
  cura: {
    id: 'cura',
    label: 'Cura',
    accentHex: '#22c55e',
    bgTint: 'rgba(34, 197, 94, 0.12)',
    borderTint: 'rgba(74, 222, 128, 0.42)',
    textTint: '#86efac',
  },
  atributos: {
    id: 'atributos',
    label: 'Atributos',
    accentHex: '#d946ef',
    bgTint: 'rgba(217, 70, 239, 0.12)',
    borderTint: 'rgba(232, 121, 249, 0.42)',
    textTint: '#f0abfc',
  },
  combate: {
    id: 'combate',
    label: 'Combate',
    accentHex: '#ef4444',
    bgTint: 'rgba(239, 68, 68, 0.13)',
    borderTint: 'rgba(248, 113, 113, 0.45)',
    textTint: '#fca5a5',
  },
  detencao: {
    id: 'detencao',
    label: 'Detenção',
    accentHex: '#3b82f6',
    bgTint: 'rgba(59, 130, 246, 0.13)',
    borderTint: 'rgba(96, 165, 250, 0.45)',
    textTint: '#93c5fd',
  },
  fama_dinheiro: {
    id: 'fama_dinheiro',
    label: 'Fama ou Dinheiro',
    accentHex: '#eab308',
    bgTint: 'rgba(234, 179, 8, 0.13)',
    borderTint: 'rgba(250, 204, 21, 0.45)',
    textTint: '#fde047',
  },
  possessao: {
    id: 'possessao',
    label: 'Possessão',
    accentHex: '#8b5cf6',
    bgTint: 'rgba(139, 92, 246, 0.14)',
    borderTint: 'rgba(167, 139, 250, 0.45)',
    textTint: '#c4b5fd',
  },
  protecao: {
    id: 'protecao',
    label: 'Proteção',
    accentHex: '#e2e8f0',
    bgTint: 'rgba(226, 232, 240, 0.1)',
    borderTint: 'rgba(226, 232, 240, 0.4)',
    textTint: '#f1f5f9',
  },
  diversas: {
    id: 'diversas',
    label: 'Diversas',
    accentHex: '#f97316',
    bgTint: 'rgba(249, 115, 22, 0.13)',
    borderTint: 'rgba(251, 146, 60, 0.45)',
    textTint: '#fdba74',
  },
};

export const SKILL_SHOP_ITEMS: ShopSkillDefinition[] = [
  // 1..8 (Página 1)
  {
    id: 'skill_terror_dos_hereges',
    name: 'TERROR DOS HEREGES',
    description:
      'NO NÍVEL 3 DE POSSESSÃO, VOCÊ PODE GASTAR UM INCENSÁRIO PELA CURA DE 2 ESTÁGIOS DA POSSESSÃO.',
    category: 'possessao',
    cost: 130,
    currency: '$',
  },
  {
    id: 'skill_face_card',
    name: 'FACE CARD',
    description:
      'SUA BELEZA MARCANTE PASSA MAIS CREDIBILIDADE AO TENTAR CONVENCER ALGUÉM. +2 EM TESTES DE BRAVURA AO TENTAR CONVENCER.',
    category: 'atributos',
    cost: 30,
    currency: '$',
  },
  {
    id: 'skill_cacador_de_demonios',
    name: 'CAÇADOR DE DEMÔNIOS',
    description:
      'SEMPRE QUE EXPULSAR UM DEMÔNIO, VOCÊ GANHA +2 EM TODOS OS TESTES DE BRAVURA.',
    category: 'atributos',
    cost: 30,
    currency: '$',
  },
  {
    id: 'skill_caes_do_inferno',
    name: 'CÃES DO INFERNO',
    description:
      'SE TIVER CARREGANDO UMA CRUZ, SUAS AÇÕES DE COMBATE CUSTAM 1 PONTO DE ESTAMINA A MENOS QUE O NORMAL.',
    category: 'combate',
    cost: 60,
    currency: '$',
  },
  {
    id: 'skill_anjo_da_guarda',
    name: 'ANJO DA GUARDA',
    description:
      'AO CHEGAR NO NÍVEL 3 DE POSSESSÃO, AO SEGURAR UM CRUCIFIXO, A ÁREA DE PROTEÇÃO É 3 METROS MAIOR QUE O NORMAL.',
    category: 'protecao',
    cost: 80,
    currency: '$',
  },
  {
    id: 'skill_contemplacao',
    name: 'CONTEMPLAÇÃO',
    description:
      'SEMPRE QUE GASTAR UM TURNO SEM AGIR, ENQUANTO ESTIVER SEGURANDO UMA CRUZ, VOCÊ RECEBE +1 DE CURA A CADA RODADA PARADO.',
    category: 'cura',
    cost: 60,
    currency: '$',
  },
  {
    id: 'skill_obstrucao',
    name: 'OBSTRUÇÃO',
    description:
      'QUANDO TIVER NO NÍVEL 3 OU MAIS DE DELINQUÊNCIA, VOCÊ GANHA +3 EM TESTES DE FORÇA CONTRA AS FREIRAS.',
    category: 'detencao',
    cost: 50,
    currency: '$',
  },
  {
    id: 'skill_centelha',
    name: 'CENTELHA',
    description: 'APRENDE UM GOLPE DE LUTA DA SUA PREFERÊNCIA.',
    category: 'combate',
    cost: 30,
    currency: '★',
  },

  // 9..18 (Página 2)
  {
    id: 'skill_trindade',
    name: 'TRINDADE',
    description:
      'VOCÊ RECEBE 3 PONTOS DE PROTEÇÃO DE DANO CONTRA O GOLPE TOQUE PÚTRIDO DA MATRIARCA.',
    category: 'protecao',
    cost: 80,
    currency: '$',
  },
  {
    id: 'skill_olho_de_horus',
    name: 'OLHO DE HÓRUS',
    description:
      'ENQUANTO VOCÊ NÃO TIVER EM ESTÁGIO DE POSSESSÃO, VOCÊ IDENTIFICA SERES NÃO-HUMANOS TENTANDO SE DISFARÇAR.',
    category: 'diversas',
    cost: 60,
    currency: '$',
  },
  {
    id: 'skill_almas_malditas',
    name: 'ALMAS MALDITAS',
    description:
      'PARA CADA AMIGO MORTO VOCÊ GANHA 1 PONTO EXTRA DE KARMA.',
    category: 'atributos',
    cost: 40,
    currency: '$',
  },
  {
    id: 'skill_vampirismo',
    name: 'VAMPIRISMO',
    description:
      'SEMPRE QUE UM ALIADO MORRER DE FORMA SOBRENATURAL, VOCÊ RECUPERA 4 PONTOS DE VIDA.',
    category: 'cura',
    cost: 60,
    currency: '$',
  },
  {
    id: 'skill_ancestralidade',
    name: 'ANCESTRALIDADE',
    description:
      'AO PORTAR ITENS INDÍGENAS, VOCÊ GANHA +1 EM TODOS OS TESTES.',
    category: 'atributos',
    cost: 45,
    currency: '$',
  },
  {
    id: 'skill_terceiro_olho',
    name: 'TERCEIRO OLHO',
    description:
      'VOCÊ VÊ QUALQUER SER SOBRENATURAL MESMO QUE TENTE SE ESCONDER NAS SOMBRAS OU ESTIVER EM UM PLANO ASTRAL DIFERENTE.',
    category: 'diversas',
    cost: 80,
    currency: '★',
  },
  {
    id: 'skill_numero_da_besta',
    name: 'NÚMERO DA BESTA',
    description:
      'AO ARROMBAR CADEADOS, VOCÊ GANHA 1D4 PARA SOMAR COM O TESTE.',
    category: 'diversas',
    cost: 50,
    currency: '$',
  },
  {
    id: 'skill_redentor',
    name: 'REDENTOR',
    description:
      'AO COMPRAR ESSA HABILIDADE E IR PARA O CASTIGO, VOCÊ CUMPRE 90% A MENOS DO TEMPO DE CASTIGO.',
    category: 'detencao',
    cost: 100,
    currency: '$',
  },
  {
    id: 'skill_ninfomaniaca',
    name: 'NINFOMANÍACA',
    description:
      'SEMPRE QUE TRANSAR, VOCÊ TIRA A PONTUAÇÃO MÁXIMA DO TESTE DE SEXO.',
    category: 'diversas',
    cost: 50,
    currency: '$',
  },
  {
    id: 'skill_internato_ditatorial',
    name: 'INTERNATO DITATORIAL',
    description:
      'NO NÍVEL MÁXIMO DE DELINQUÊNCIA, VOCÊ AINDA PODE FAZER TESTES DE FORÇA PARA PODER ESCAPAR.',
    category: 'detencao',
    cost: 90,
    currency: '$',
  },

  // 19..28 (Página 3)
  {
    id: 'skill_leviticos',
    name: 'LEVÍTICOS',
    description:
      'SEMPRE QUE TRANSAR COM ALGUÉM DO MESMO SEXO, VOCÊ GANHA DÓLARES EM RELAÇÃO AO VALOR DO DADO. (1, 2=5$/ 3,4, 5 =10$/ 6=20$)',
    category: 'fama_dinheiro',
    cost: 25,
    currency: '$',
  },
  {
    id: 'skill_victoria_secret',
    name: 'VICTORIA SECRET',
    description:
      'A SEGUNDA HABILIDADE DA MATRIARCA NÃO FUNCIONA MUITO BEM EM VOCÊ. PERDE 50% MENOS PONTOS DE KARMA.',
    category: 'atributos',
    cost: 40,
    currency: '$',
  },
  {
    id: 'skill_mae_de_todos',
    name: 'MÃE DE TODOS',
    description: 'ANDAR COM ALIADOS AUMENTA +1 EM TESTES DE BRAVURA.',
    category: 'atributos',
    cost: 25,
    currency: '$',
  },
  {
    id: 'skill_jardim_de_anjos',
    name: 'JARDIM DE ANJOS',
    description:
      'AO QUEBRAR UMA ESTÁTUA DE ANJO, VOCÊ RECUPERA 2 PONTOS DE ESTAMINA.',
    category: 'diversas',
    cost: 25,
    currency: '$',
  },
  {
    id: 'skill_lip_gloss',
    name: 'LIP GLOSS',
    description:
      'AO USAR UMA CARGA DO BATOM E BEIJAR A ESTÁTUA DA SANTA, VOCÊ FICA IMUNE POR UMA RODADA EXTRA.',
    category: 'protecao',
    cost: 40,
    currency: '$',
  },
  {
    id: 'skill_pecado_original',
    name: 'PECADO ORIGINAL',
    description: 'AO BEBER VINHO, VOCÊ SE CURA 2 PONTOS A MAIS.',
    category: 'cura',
    cost: 25,
    currency: '$',
  },
  {
    id: 'skill_raizes_do_mal',
    name: 'RAÍZES DO MAL',
    description:
      'APÓS O DIABO TE DEIXAR FLUTUANDO EM TRANSE, VOCÊ PODE SE SALVAR SOZINHO, SACRIFICANDO 3 PONTOS DE SAÚDE.',
    category: 'possessao',
    cost: 30,
    currency: '★',
  },
  {
    id: 'skill_ritual_de_sangue',
    name: 'RITUAL DE SANGUE',
    description:
      'AO TER UM FRASCO DE SANGUE, VOCÊ OFERECE O SANGUE CELESTIAL PARA O DIABO E ELE IRÁ PARAR DE TENTAR TE POSSUIR.',
    category: 'possessao',
    cost: 50,
    currency: '$',
  },
  {
    id: 'skill_rainha_do_md',
    name: 'RAINHA DO MD',
    description:
      'AO SOBREVIVER A UMA OVERDOSE, VOCÊ SE CURA DE TODOS ESTÁGIOS DE UMA POSSESSÃO.',
    category: 'possessao',
    cost: 25,
    currency: '$',
  },
  {
    id: 'skill_coelhinha',
    name: 'COELHINHA',
    description: 'SEMPRE QUE TRANSAR VOCÊ GANHA 10 DÓLARES.',
    category: 'fama_dinheiro',
    cost: 30,
    currency: '★',
  },

  // 29..38 (Página 4)
  {
    id: 'skill_apocalipse',
    name: 'APOCALIPSE',
    description:
      'GOLPES COMUNS NÃO GASTAM ESTAMINA PARA SEREM USADOS EM UMA BRIGA.',
    category: 'combate',
    cost: 100,
    currency: '$',
  },
  {
    id: 'skill_prisao_espiritual',
    name: 'PRISÃO ESPIRITUAL',
    description:
      'SEMPRE QUE FOR PRA DETENÇÃO VOCÊ NÃO PERDE OS PERTENCES QUE TIVER EM MÃOS.',
    category: 'detencao',
    cost: 90,
    currency: '$',
  },
  {
    id: 'skill_arritmia',
    name: 'ARRITMIA',
    description:
      'AO USAR 2 ENTORPECENTES DIFERENTES AO MESMO TEMPO, VOCÊ ENTRA EM ADRENALINA.',
    category: 'diversas',
    cost: 50,
    currency: '$',
  },
  {
    id: 'skill_gummy',
    name: 'GUMMY',
    description:
      'AO USAR ENTORPECENTES, O EFEITO "EMBREAGADO" DURA POR 4 RODADAS.',
    category: 'diversas',
    cost: 40,
    currency: '$',
  },
  {
    id: 'skill_amor_proprio',
    name: 'AMOR PRÓPRIO',
    description:
      'AO INGERIR UMA POÇÃO DO AMOR POR CONTA PRÓPRIA, VOCÊ GANHA UM TURNO EXTRA.',
    category: 'atributos',
    cost: 40,
    currency: '$',
  },
  {
    id: 'skill_mentora',
    name: 'MENTORA',
    description:
      'AO CUMPRIR MISSÕES SOZINHO, VOCÊ GANHA SEMPRE 20 REAIS E 20 PONTOS DE FAMA ADICIONAIS.',
    category: 'atributos',
    cost: 70,
    currency: '$',
  },
  {
    id: 'skill_genesis',
    name: 'GÊNESIS',
    description:
      'ENQUANTO ESTIVER NO EFEITO "EMBREAGADO" SEUS GOLPES CUSTAM 1 PONTO A MENOS DE ESTAMINA.',
    category: 'combate',
    cost: 100,
    currency: '$',
  },
  {
    id: 'skill_devocao_sombria',
    name: 'DEVOÇÃO SOMBRIA',
    description:
      'AO CARREGAR O TERÇO, VOCÊ GANHA UMA CARGA DE USO A MAIS EM TODOS OS ITENS.',
    category: 'combate',
    cost: 100,
    currency: '$',
  },
  {
    id: 'skill_imperatriz_do_destino',
    name: 'IMPERATRIZ DO DESTINO',
    description:
      'SACRIFICA 2 PONTOS DE VIDA PERMANENTE, MAS QUANDO UM ALIADO MORRER, VOCÊ O AMALDIÇOA PARA QUE ELE NUNCA VOLTE A VIDA, E NUNCA TENHA AÇÕES COMO ESPÍRITO OU DEMÔNIO.',
    category: 'atributos',
    cost: 150,
    currency: '$',
  },
  {
    id: 'skill_prom_queen',
    name: 'PROM QUEEN',
    description: 'VOCÊ GANHA 20 PONTOS DE FAMA A CADA SESSÃO.',
    category: 'fama_dinheiro',
    cost: 90,
    currency: '$',
  },

  // 39..48 (Página 5)
  {
    id: 'skill_intocavel',
    name: 'INTOCÁVEL',
    description: 'POÇÕES DO AMOR NÃO FUNCIONAM EM VOCÊ.',
    category: 'protecao',
    cost: 80,
    currency: '$',
  },
  {
    id: 'skill_conjuracao',
    name: 'CONJURAÇÃO',
    description:
      'TRANSFERE UMA ENTIDADE QUE ACERTAR USANDO UM ACETRE PARA OUTRO ALIADO.',
    category: 'combate',
    cost: 80,
    currency: '$',
  },
  {
    id: 'skill_preces_desesperadas',
    name: 'PRECES DESESPERADAS',
    description:
      'SE FALHAR EM UM TESTE SOBRENATURAL POR 1 OU 2 PONTOS, VOCÊ PODE FAZER UMA ORAÇÃO. (3D10) SE TIRAR 15, VOCÊ PASSA NO TESTE E GANHA OS PONTOS NECESSÁRIOS.',
    category: 'atributos',
    cost: 80,
    currency: '$',
  },
  {
    id: 'skill_7_de_espadas',
    name: '7 DE ESPADAS',
    description:
      'AO USAR CRUCIFIXOS, VOCÊ AUMENTA UMA CARGA DE PROTEÇÃO.',
    category: 'protecao',
    cost: 60,
    currency: '$',
  },
  {
    id: 'skill_anjo_da_morte',
    name: 'ANJO DA MORTE',
    description: 'VOCÊ APRENDE TODOS OS 3 GOLPES SECUNDÁRIOS.',
    category: 'combate',
    cost: 100,
    currency: '$',
  },
  {
    id: 'skill_bimbo_doll',
    name: 'BIMBO DOLL',
    description:
      'DURANTE UM COMBATE, CADA RODADA SEM USAR GOLPES E SEM SE LOCOMOVER, VOCÊ ACUMULA 1 PONTO. A CADA 2 PONTOS ACRESCENTA 1D4 PARA O PRÓXIMO TESTE.',
    category: 'combate',
    cost: 50,
    currency: '$',
  },
  {
    id: 'skill_hospedeiro',
    name: 'HOSPEDEIRO',
    description:
      'DEPOIS DE MORRER POR UM ANJO, CASO UM JOGADOR SEJA POSSUÍDO, VOCÊ PODE CURÁ-LO DA POSSESSÃO, E VOLTAR À VIDA NO LUGAR DELE, NO CORPO DELE MAS COM A SUA MENTE ANTIGA.',
    category: 'possessao',
    cost: 120,
    currency: '$',
  },
  {
    id: 'skill_garras_da_morte',
    name: 'GARRAS DA MORTE',
    description:
      'QUANDO TIVER PRESTES A MORRER, VOCÊ FAZ UMA TROCA: VOCÊ GANHA +5 PONTOS DE SAÚDE, MAS AUMENTA UM NÍVEL DO ESTADO DE POSSESSÃO.',
    category: 'cura',
    cost: 70,
    currency: '$',
  },
  {
    id: 'skill_transcendental',
    name: 'TRANSCENDENTAL',
    description:
      'AO ENTRAR EM CONTATO COM UM SERAPHIM OU SANGUE CELESTIAL, VOCÊ GANHA EFEITO DE IMUNIDADE SOBRENATURAL CONTRA A FREIRA DE SANGUE E DEMÔNIOS.',
    category: 'protecao',
    cost: 70,
    currency: '★',
  },
  {
    id: 'skill_acompanhante_de_luxo',
    name: 'ACOMPANHANTE DE LUXO',
    description:
      'AO PARTICIPAR DE ORGIAS, TODOS OS ENVOLVIDOS SÃO CURADOS. (+3 DE CURA)',
    category: 'cura',
    cost: 100,
    currency: '$',
  },
];

export const RPG_CLASSES: RpgClassDefinition[] = [
  {
    id: 'profana',
    name: 'A PROFANA',
    description:
      'A PROFANA PODE ATÉ ACREDITAR EM DEUS, MAS TAMBÉM ACREDITA EM VÁRIAS OUTRAS COISAS E NÃO SE IMPORTA SE ALGO É ERRADO RELIGIOSAMENTE, O QUE IMPORTA É SER FELIZ, NÃO LIGA PRO CONCEITO DE "PECADO".',
    imageUrl: '/assets/aistudio/BOAS_VINDAS__23__20261215_194823_0022_b41131a0.png',
    accentColor: '#a855f7',
    movement: '3 Metros',
    attributes: [
      { name: 'Vitalidade', value: 11 },
      { name: 'Intelecto', value: 3 },
      { name: 'Estamina', value: 6 },
      { name: 'Força', value: 2 },
      { name: 'Sobrenatural', value: 3 },
      { name: 'Bravura', value: 2 },
      { name: 'Devoção', value: 2 },
      { name: 'Karma', value: 6 },
    ],
    skills: [
      {
        id: 'class_profana_feiticaria',
        classId: 'profana',
        className: 'A PROFANA',
        name: 'FEITIÇARIA',
        description:
          'VOCÊ PODE USAR BATOM PARA SELAR ESPELHOS. (IMPEDE ATAQUE ESPIRITUAL)',
        cost: 10,
        currency: '★',
      },
      {
        id: 'class_profana_cartomancia',
        classId: 'profana',
        className: 'A PROFANA',
        name: 'CARTOMANCIA',
        description:
          'UMA ÚNICA VEZ VOCÊ PODE USAR TAROT PARA ENCONTRAR O LUGAR ONDE TEM UM ITEM ALEATÓRIO PARA O RITUAL.',
        cost: 20,
        currency: '★',
      },
      {
        id: 'class_profana_quebrante',
        classId: 'profana',
        className: 'A PROFANA',
        name: 'QUEBRANTE',
        description:
          'TOCAR EM UM OBJETO AMALDIÇOADO NÃO AUMENTA SEU NÍVEL DE POSSESSÃO.',
        cost: 10,
        currency: '★',
      },
    ],
  },
  {
    id: 'profetisa',
    name: 'A PROFETISA',
    description:
      'VOCÊ É USADA POR DEUS PARA COMUNICAR SUAS VISÕES DIVINAS, OU PELO MENOS ACHA QUE É.',
    imageUrl: '/assets/aistudio/BOAS_VINDAS__25__20261215_194823_0024_518bc901.png',
    accentColor: '#eab308',
    movement: '2.5 Metros',
    passive: 'VOCÊ NUNCA SOFRE POSSESSÃO.',
    attributes: [
      { name: 'Vitalidade', value: 8 },
      { name: 'Intelecto', value: 1 },
      { name: 'Estamina', value: 5 },
      { name: 'Força', value: 1 },
      { name: 'Sobrenatural', value: 5 },
      { name: 'Bravura', value: 2 },
      { name: 'Devoção', value: 5 },
      { name: 'Karma', value: 10 },
    ],
    skills: [
      {
        id: 'class_profetisa_mae_celeste',
        classId: 'profetisa',
        className: 'A PROFETISA',
        name: 'MÃE CELESTE',
        description:
          'UMA VEZ POR SESSÃO, VOCÊ PODE REMOVER UM NÍVEL DE POSSESSÃO DE UM ALIADO COM UMA ORAÇÃO.',
        cost: 15,
        currency: '★',
      },
      {
        id: 'class_profetisa_chuva_de_bencaos',
        classId: 'profetisa',
        className: 'A PROFETISA',
        name: 'CHUVA DE BENÇÃOS',
        description:
          'DUAS VEZES POR SESSÃO. VOCÊ FAZ UMA ORAÇÃO E TODOS OS ALIADOS DA BATALHA CURAM 2 DE VIDA, INCLUINDO VOCÊ.',
        cost: 15,
        currency: '★',
      },
      {
        id: 'class_profetisa_espirito_santo',
        classId: 'profetisa',
        className: 'A PROFETISA',
        name: 'ESPÍRITO SANTO',
        description:
          'VOCÊ PODE DOAR SEUS PONTOS DE KARMA PARA CURAR ALIADOS DE ATAQUES ESPIRITUAIS.',
        cost: 15,
        currency: '★',
      },
    ],
  },
  {
    id: 'devota',
    name: 'A DEVOTA',
    description:
      'VOCÊ ACREDITA MUITO EM DEUS, SUA DEVOÇÃO É VISÍVEL E SUA FÉ É INABALÁVEL.',
    imageUrl: '/assets/aistudio/BOAS_VINDAS__24__20261215_194823_0023_76779662.png',
    accentColor: '#f472b6',
    movement: '3 Metros',
    attributes: [
      { name: 'Vitalidade', value: 10 },
      { name: 'Intelecto', value: 0 },
      { name: 'Estamina', value: 5 },
      { name: 'Força', value: 1 },
      { name: 'Sobrenatural', value: 0 },
      { name: 'Bravura', value: 1 },
      { name: 'Devoção', value: 5 },
      { name: 'Karma', value: 5 },
    ],
    skills: [
      {
        id: 'class_devota_versiculo',
        classId: 'devota',
        className: 'A DEVOTA',
        name: 'VERSÍCULO',
        description:
          'VOCÊ PODE BLOQUEAR UM ATAQUE FANTASMA DE UM AMIGO COM UMA BÍBLIA.',
        cost: 15,
        currency: '★',
      },
      {
        id: 'class_devota_em_nome_do_pai',
        classId: 'devota',
        className: 'A DEVOTA',
        name: 'EM NOME DO PAI',
        description:
          'AO SEGURAR UMA BÍBLIA VOCÊ GANHA +3 EM TESTES DE BRAVURA PARA FURTIVIDADE.',
        cost: 10,
        currency: '★',
      },
      {
        id: 'class_devota_amem',
        classId: 'devota',
        className: 'A DEVOTA',
        name: 'AMÉM',
        description:
          'AO ENFRENTAR DEMÔNIOS, SE A CRUZ FOR USADA POR VOCÊ, ELE QUEIMARÁ NO PRIMEIRO ATAQUE.',
        cost: 20,
        currency: '★',
      },
    ],
  },
  {
    id: 'ateia',
    name: 'A ATEIA',
    description:
      'VOCÊ NÃO ACREDITA EM NADA, PRA VOCÊ, AS PESSOAS SÃO APENAS CONCHAS COM NADA DENTRO E SEM PROPÓSITO.',
    imageUrl: '/assets/aistudio/BOAS_VINDAS__21__20261215_194823_0020_11b64027.png',
    accentColor: '#ec4899',
    movement: '3 Metros',
    disadvantage: 'A CRUZ/CRUCIFIXO NÃO FUNCIONAM NA MÃO DA ATEIA.',
    attributes: [
      { name: 'Vitalidade', value: 10 },
      { name: 'Intelecto', value: 5 },
      { name: 'Estamina', value: 9 },
      { name: 'Força', value: 2 },
      { name: 'Sobrenatural', value: 0 },
      { name: 'Bravura', value: 4 },
      { name: 'Devoção', value: 0 },
      { name: 'Karma', value: 0 },
    ],
    skills: [
      {
        id: 'class_ateia_anti_maldicoes',
        classId: 'ateia',
        className: 'A ATEIA',
        name: 'ANTI MALDIÇÕES',
        description:
          'NENHUM ALIADO QUE MORRER PODE AFETAR VOCÊ COMO ESPÍRITO.',
        cost: 20,
        currency: '★',
      },
      {
        id: 'class_ateia_ateismo',
        classId: 'ateia',
        className: 'A ATEIA',
        name: 'ATEÍSMO',
        description:
          'VOCÊ NÃO ACREDITA NO SOBRENATURAL, VOCÊ NÃO PODE SOFRER ATAQUES SOBRENATURAIS ANTES DO NÍVEL 3 DE POSSESSÃO.',
        cost: 10,
        currency: '★',
      },
      {
        id: 'class_ateia_blasfemia',
        classId: 'ateia',
        className: 'A ATEIA',
        name: 'BLASFÊMIA',
        description:
          'VOCÊ PODE REMOVER O EFEITO DE UM CRUCIFIXO, O QUEBRANDO, PARA CURAR +2 DE SAÚDE.',
        cost: 10,
        currency: '★',
      },
    ],
  },
  {
    id: 'herege',
    name: 'A HEREGE',
    description:
      'VOCÊ É COMPLETAMENTE PROMÍSCUA, NÃO SEGUE A RELIGIÃO COM CLAREZA MAS ACREDITA EM DEUS DO SEU JEITINHO.',
    imageUrl: '/assets/aistudio/BOAS_VINDAS__22__20261215_194823_0021_05997bae.png',
    accentColor: '#ef4444',
    movement: '3 Metros',
    attributes: [
      { name: 'Vitalidade', value: 10 },
      { name: 'Intelecto', value: 0 },
      { name: 'Estamina', value: 8 },
      { name: 'Força', value: 3 },
      { name: 'Sobrenatural', value: 2 },
      { name: 'Bravura', value: 3 },
      { name: 'Devoção', value: 1 },
      { name: 'Karma', value: 3 },
    ],
    skills: [
      {
        id: 'class_herege_po_de_anjo',
        classId: 'herege',
        className: 'A HEREGE',
        name: 'PÓ DE ANJO',
        description:
          'AO USAR COCAÍNA, VOCÊ DIMINUI UM NÍVEL DE POSSESSÃO.',
        cost: 25,
        currency: '★',
      },
      {
        id: 'class_herege_pecado_capital',
        classId: 'herege',
        className: 'A HEREGE',
        name: 'PECADO CAPITAL',
        description:
          'AO USAR UM VIBRADOR PARA ATACAR, O DANO PASSA A SER 3 + FORÇA',
        cost: 10,
        currency: '★',
      },
      {
        id: 'class_herege_exorcismo',
        classId: 'herege',
        className: 'A HEREGE',
        name: 'EXORCISMO',
        description:
          'NO NÍVEL 3 DE POSSESSÃO, VOCÊ RECUPERA 3 PONTOS DE ESTAMINA EM REPOUSO A CADA RODADA DO COMBATE.',
        cost: 15,
        currency: '★',
      },
    ],
  },
];

export interface CatalogPurchasableSkill {
  id: string;
  name: string;
  description: string;
  source: PurchasedSkillSource;
  categoryLabel: string;
  categoryId: string;
  cost: number;
  currency: SkillCurrency;
  accentHex: string;
}

export const ALL_PURCHASABLE_SKILLS: CatalogPurchasableSkill[] = [
  ...SKILL_SHOP_ITEMS.map((item) => ({
    id: item.id,
    name: item.name,
    description: item.description,
    source: 'shop' as const,
    categoryLabel: SKILL_CATEGORY_META[item.category].label,
    categoryId: item.category,
    cost: item.cost,
    currency: item.currency,
    accentHex: SKILL_CATEGORY_META[item.category].accentHex,
  })),
  ...RPG_CLASSES.flatMap((cls) =>
    cls.skills.map((skill) => ({
      id: skill.id,
      name: skill.name,
      description: skill.description,
      source: 'class' as const,
      categoryLabel: cls.name,
      categoryId: cls.id,
      cost: skill.cost,
      currency: skill.currency,
      accentHex: cls.accentColor,
    })),
  ),
];

export const ALL_PURCHASABLE_SKILLS_BY_ID: Record<string, CatalogPurchasableSkill> =
  Object.fromEntries(ALL_PURCHASABLE_SKILLS.map((s) => [s.id, s]));
