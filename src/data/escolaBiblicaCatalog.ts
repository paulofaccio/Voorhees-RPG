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
export type PurchasedSkillSource = 'shop' | 'class' | 'gang';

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

export type RpgGangId =
  | 'bullies'
  | 'nerds'
  | 'jocks'
  | 'preppies'
  | 'gossipers'
  | 'freaks'
  | 'arties'
  | 'bikers';

export const VALID_GANG_IDS: RpgGangId[] = [
  'bullies',
  'nerds',
  'jocks',
  'preppies',
  'gossipers',
  'freaks',
  'arties',
  'bikers',
];

export interface RpgGangMove {
  name: string;
  description: string;
  damage?: string;
  staminaCost?: string;
}

export interface RpgGangSkillDefinition {
  id: string;
  gangId: RpgGangId;
  gangName: string;
  name: string;
  description: string;
  cost: number;
  currency: '★';
}

export interface RpgGangDefinition {
  id: RpgGangId;
  name: string;
  subtitle: string;
  description: string;
  incomeSource: string;
  imageUrl: string;
  accentColor: string;
  moves: RpgGangMove[];
  skills: RpgGangSkillDefinition[];
}

export const RPG_GANGS: RpgGangDefinition[] = [
  {
    id: 'bullies',
    name: 'OS BULLIES',
    subtitle: 'Os Valentões',
    description:
      'OS BULLIES SÃO UM GRUPO DESORGANIZADO, NÃO POSSUEM UM AMBIENTE ESPECÍFICO MAS GERALMENTE ANDAM EM BANDO E ENCURRALAM SUA VÍTIMA. SÃO BONS DE BRIGA.',
    incomeSource:
      'OS VALENTÕES GANHAM DINHEIRO COM A INTIMIDAÇÃO ESCOLAR USANDO SUA HABILIDADE OU SENDO PAGOS PARA BATER EM ALGUÉM.',
    imageUrl: '/assets/aistudio/BOAS_VINDAS__33__20261215_194824_0032_db5ed4b8.png',
    accentColor: '#ef4444',
    moves: [
      {
        name: 'CUECÃO',
        description:
          'O CUECÃO SUSPENDE O JOGADOR NO AR PELA CUECA, ATORDOA POR UMA RODADA (PRECISA ATACAR POR TRÁS PARA FUNCIONAR).',
        damage: '1',
        staminaCost: '2',
      },
      {
        name: 'QUEBRA-CRÂNIO',
        description: 'ARREMESSA O JOGADOR CONTRA O CHÃO.',
        damage: '3 + FORÇA',
        staminaCost: '5',
      },
      {
        name: 'AGARRAR',
        description:
          'VOCÊ ENTRA EM UMA DISPUTA DE FORÇAS CONTRA ALGUM JOGADOR (1D6 + FORÇA, MELHOR DE 3; PODE GASTAR ESTAMINA PARA ACRESCENTAR NA PONTUAÇÃO). SE VENCER, PODE FAZER OUTRO GOLPE COM TOTAL SUCESSO OU EMPURRAR ATÉ ALGUM LUGAR (LIXEIRA, PENDURAR OU EMPURRAR).',
        staminaCost: '2',
      },
      {
        name: 'MONTAR ENCIMA',
        description:
          'VOCÊ MANTÉM O ADVERSÁRIO DE REFÉM DANDO 3 SOCOS A CADA RODADA, DISPUTANDO TESTE DE FORÇA A CADA RODADA (EXCETO SE ALGUM ALIADO DELE TE ATACAR).',
        damage: '3 por rodada',
        staminaCost: '4 (1 p/ cada rodada em cima)',
      },
    ],
    skills: [
      {
        id: 'gang_bullies_intimidar',
        gangId: 'bullies',
        gangName: 'OS BULLIES',
        name: 'INTIMIDAR',
        description:
          'VOCÊ ESCOLHE UM JOGADOR PARA INTIMIDAR. ELE USARÁ 3D10 + BRAVURA, PRECISANDO SUPERAR 22. CASO ELE PERCA, ELE DEVERÁ 5 DÓLARES PARA O BULLIER.',
        cost: 5,
        currency: '★',
      },
      {
        id: 'gang_bullies_oposicao',
        gangId: 'bullies',
        gangName: 'OS BULLIES',
        name: 'OPOSIÇÃO',
        description:
          'QUANDO FOR PEGO POR UMA FREIRA INSPETORA, VOCÊ GANHA +5 NO TESTE DE FORÇA.',
        cost: 10,
        currency: '★',
      },
    ],
  },
  {
    id: 'nerds',
    name: 'OS NERDS',
    subtitle: 'Os Esquisitos',
    description:
      'GERALMENTE APENAS OS NERDS SE GOSTAM, O GRUPO QUE AS PESSOAS MAIS MENOSPREZAM, EVITANDO CONTATO OU FAZENDO BULLYING.',
    incomeSource:
      'OS NERDS FATURAM COM SERVIÇOS DE LIÇÃO DE CASA, COM SUAS MESAS DE RPG PAGAS E COM A VENDA DE WALKIE-TALKIES.',
    imageUrl: '/assets/aistudio/BOAS_VINDAS__34__20261215_194824_0033_00917135.png',
    accentColor: '#22c55e',
    moves: [
      {
        name: 'ARRANHÃO',
        description:
          'CAUSA SANGRAMENTO, -1 POR RODADA (JOGADOR PODE TIRAR UMA RODADA PARA SEGURAR O FERIMENTO E O EFEITO SERÁ CANCELADO).',
        damage: '2',
        staminaCost: '3',
      },
      {
        name: 'JOELHADA NA BARRIGA',
        description: 'ATORDOA POR 1 RODADA.',
        damage: '2',
        staminaCost: '3',
      },
    ],
    skills: [
      {
        id: 'gang_nerds_dados_extras',
        gangId: 'nerds',
        gangName: 'OS NERDS',
        name: 'DADOS EXTRAS',
        description:
          'UMA VEZ POR SESSÃO VOCÊ PODE USAR UM DADO (1D10) A MAIS PARA CONSEGUIR UM TESTE QUE FALHOU.',
        cost: 10,
        currency: '★',
      },
      {
        id: 'gang_nerds_estudos',
        gangId: 'nerds',
        gangName: 'OS NERDS',
        name: 'ESTUDOS',
        description: 'VOCÊ ACRESCENTA +5 EM TESTES DE INTELECTO.',
        cost: 5,
        currency: '★',
      },
      {
        id: 'gang_nerds_nivel_maximo',
        gangId: 'nerds',
        gangName: 'OS NERDS',
        name: 'GANGUE NÍVEL MÁXIMO',
        description: 'SUA GANGUE APRENDE UM GOLPE NOVO DA PREFERÊNCIA DE VOCÊS.',
        cost: 50,
        currency: '★',
      },
    ],
  },
  {
    id: 'jocks',
    name: 'OS JOCKS',
    subtitle: 'Os Atletas',
    description:
      'OS JOCKS SÃO DESDE O FORTÃO MALHADO ATÉ A LÍDER DE TORCIDA GATA. OS ATLETAS COSTUMAM FICAR EM UMA ÁREA TREINANDO OU JOGANDO ALGO, SÃO POPULARES E "BEM VISTOS" NO GERAL.',
    incomeSource:
      'NÃO POSSUEM UMA RENDA ATIVA. SEUS FÃS PAGAM PRESENTES PARA ELES EM FORMA DE ADMIRAÇÃO.',
    imageUrl: '/assets/aistudio/BOAS_VINDAS__35__20261215_194824_0034_328ff87e.png',
    accentColor: '#3b82f6',
    moves: [
      {
        name: 'JOELHADA VOADORA',
        description: 'SALTA POR 3 METROS DERRUBANDO O INIMIGO.',
        damage: '3',
        staminaCost: '4',
      },
      {
        name: 'MONTAR ENCIMA',
        description:
          'VOCÊ MANTÉM O ADVERSÁRIO DE REFÉM DANDO 3 SOCOS A CADA RODADA, DISPUTANDO TESTE DE FORÇA A CADA RODADA (EXCETO SE ALGUM ALIADO DELE TE ATACAR).',
        damage: '3 por rodada',
        staminaCost: '4 (1 p/ cada rodada em cima)',
      },
    ],
    skills: [
      {
        id: 'gang_jocks_maratona',
        gangId: 'jocks',
        gangName: 'OS JOCKS',
        name: 'MARATONA',
        description:
          'NINGUÉM É NATURAL... UMA VEZ POR SESSÃO, EM UM COMBATE, VOCÊ PODE USAR ESSA HABILIDADE PARA CORRER 10 METROS.',
        cost: 10,
        currency: '★',
      },
      {
        id: 'gang_jocks_ate_a_falha',
        gangId: 'jocks',
        gangName: 'OS JOCKS',
        name: 'ATÉ A FALHA',
        description:
          'UMA VEZ POR SESSÃO, AO USAR ESSA HABILIDADE EM UM COMBATE, AO ESGOTAR TODA ESTAMINA, VOCÊ RECUPERA METADE DELA DE VOLTA.',
        cost: 15,
        currency: '★',
      },
      {
        id: 'gang_jocks_nivel_maximo',
        gangId: 'jocks',
        gangName: 'OS JOCKS',
        name: 'GANGUE NÍVEL MÁXIMO',
        description: 'SUA GANGUE APRENDE UM GOLPE NOVO DA PREFERÊNCIA DE VOCÊS.',
        cost: 50,
        currency: '★',
      },
    ],
  },
  {
    id: 'preppies',
    name: 'OS PREPPIES',
    subtitle: 'Os Riquinhos',
    description:
      'OS RIQUINHOS EM SUA ESMAGADORA MAIORIA NÃO SE ENTURMAM COM OUTROS GRUPOS. GRANDE PARTE SÃO MESQUINHOS QUE SE ACHAM MELHOR QUE TODO MUNDO. ELES POSSUEM UM DORMITÓRIO EXCLUSIVO FINANCIADO PELOS RESPECTIVOS FAMILIARES.',
    incomeSource:
      'OS RIQUINHOS RECEBEM MESADA ENVIADA PELOS SEUS RESPONSÁVEIS. MAS TAMBÉM VENDEM BEBIDAS ALCOÓLICAS ESCONDIDAS.',
    imageUrl: '/assets/aistudio/BOAS_VINDAS__36__20261215_194824_0035_f6a239f5.png',
    accentColor: '#eab308',
    moves: [
      {
        name: 'DEFESA APRIMORADA',
        description:
          'PODE SE DEFENDER DE QUALQUER GOLPE (MENOS AGARRAR) GASTANDO O MESMO VALOR DE ESTAMINA QUE O GOLPE DO INIMIGO CUSTAR.',
      },
      {
        name: 'JOELHADA NA BARRIGA',
        description: 'ATORDOA POR 1 RODADA.',
        damage: '2',
        staminaCost: '3',
      },
    ],
    skills: [
      {
        id: 'gang_preppies_zona_segura',
        gangId: 'preppies',
        gangName: 'OS PREPPIES',
        name: 'ZONA SEGURA',
        description:
          'O DORMITÓRIO EXCLUSIVO DOS RIQUINHOS É A ZONA SEGURA DELES, NÃO TEM COMO ATACÁ-LOS LÁ DENTRO.',
        cost: 0,
        currency: '★',
      },
      {
        id: 'gang_preppies_voz_de_prisao',
        gangId: 'preppies',
        gangName: 'OS PREPPIES',
        name: 'VOZ DE PRISÃO',
        description:
          'UMA VEZ POR SESSÃO, UM RIQUINHO PODE FAZER UMA ACUSAÇÃO FALSA CONTRA QUALQUER PERSONAGEM E ELE IRÁ AUTOMATICAMENTE CUMPRIR DETENÇÃO.',
        cost: 10,
        currency: '★',
      },
      {
        id: 'gang_preppies_nivel_maximo',
        gangId: 'preppies',
        gangName: 'OS PREPPIES',
        name: 'GANGUE NÍVEL MÁXIMO',
        description: 'SUA GANGUE APRENDE UM GOLPE NOVO DA PREFERÊNCIA DE VOCÊS.',
        cost: 40,
        currency: '★',
      },
    ],
  },
  {
    id: 'gossipers',
    name: 'OS GOSSIPERS',
    subtitle: 'Os Fofoqueiros',
    description:
      'OS GOSSIPERS SÃO FOFOQUEIROS DE ALTA CATEGORIA, SABEM DE TUDO E TODOS. CUIDADO COM O QUE VOCÊ FALA PRA ELE, OU MELHOR, CUIDADO COM A PAREDE, ELAS TÊM OUVIDOS. ELES GOSTAM DE INTRIGA, MAS TAMBÉM DE AJUDAR QUANDO QUEREM.',
    incomeSource:
      'OS GOSSIPERS VENDEM SEGREDOS, PEDIDOS DE ESPIONAGEM (STALKER) E INFORMAÇÕES VALIOSAS.',
    imageUrl: '/assets/aistudio/BOAS_VINDAS__40__20261215_194824_0039_4d6ae9fd.png',
    accentColor: '#c084fc',
    moves: [
      {
        name: 'ARRANHÃO',
        description:
          'CAUSA SANGRAMENTO, -1 POR RODADA (JOGADOR PODE TIRAR UMA RODADA PARA SEGURAR O FERIMENTO E O EFEITO SERÁ CANCELADO).',
        damage: '2',
        staminaCost: '3',
      },
    ],
    skills: [
      {
        id: 'gang_gossipers_stalker',
        gangId: 'gossipers',
        gangName: 'OS GOSSIPERS',
        name: 'STALKER',
        description:
          'UMA VEZ POR SESSÃO, ELE PODE USAR SUA HABILIDADE PARA PERSEGUIR UM JOGADOR QUE ESTIVER FAZENDO ALGO SOZINHO PARA DESCOBRIR COM DETALHES TUDO QUE ACONTECEU.',
        cost: 10,
        currency: '★',
      },
      {
        id: 'gang_gossipers_segredo',
        gangId: 'gossipers',
        gangName: 'OS GOSSIPERS',
        name: 'SEGREDO',
        description: 'AS TRANCAS DE SEUS ARMÁRIOS SÃO INVIOLÁVEIS.',
        cost: 5,
        currency: '★',
      },
      {
        id: 'gang_gossipers_nivel_maximo',
        gangId: 'gossipers',
        gangName: 'OS GOSSIPERS',
        name: 'GANGUE NÍVEL MÁXIMO',
        description: 'SUA GANGUE APRENDE UM GOLPE NOVO DA PREFERÊNCIA DE VOCÊS.',
        cost: 50,
        currency: '★',
      },
    ],
  },
  {
    id: 'freaks',
    name: 'OS FREAKS',
    subtitle: 'Os Alternativos',
    description:
      'OS ALTERNATIVOS VÃO DOS GÓTICOS, EMOS ATÉ OS PUNKS, LOLITAS E GYARU. OS ALTERNATIVOS SE UNEM POR SER CONHECIDOS COMO ABERRAÇÕES, ELES GOSTAM DE ORGANIZAR FESTAS EM ÁREAS ISOLADAS DO INTERNATO.',
    incomeSource:
      'OS ALTERNATIVOS VENDEM BARALHOS DE TAROT, POÇÕES DO AMOR E COCAÍNA.',
    imageUrl: '/assets/aistudio/BOAS_VINDAS__39__20261215_194824_0038_b9509ba5.png',
    accentColor: '#8b5cf6',
    moves: [
      {
        name: 'MORDIDA NO BRAÇO',
        description:
          'AO SER PEGO DE SURPRESA, MANTIDO COMO REFÉM OU SER SEGURADO. MORDE PARA ESCAPAR.',
        damage: '2',
        staminaCost: '2',
      },
      {
        name: 'MONTAR ENCIMA',
        description:
          'VOCÊ MANTÉM O ADVERSÁRIO DE REFÉM DANDO 3 SOCOS A CADA RODADA, DISPUTANDO TESTE DE FORÇA A CADA RODADA (EXCETO SE ALGUM ALIADO DELE TE ATACAR).',
        damage: '3 por rodada',
        staminaCost: '4 (1 p/ cada rodada em cima)',
      },
    ],
    skills: [
      {
        id: 'gang_freaks_cemiterio',
        gangId: 'freaks',
        gangName: 'OS FREAKS',
        name: 'CEMITÉRIO',
        description:
          'AO ENTRAR EM COMBATE COM MAIS DE 1 PESSOA, VOCÊ PENALIZA O PRIMEIRO DADO DE TODO MUNDO COM (-2).',
        cost: 15,
        currency: '★',
      },
      {
        id: 'gang_freaks_spikes',
        gangId: 'freaks',
        gangName: 'OS FREAKS',
        name: 'SPIKES',
        description: 'VOCÊ TEM UMA CHOKER E PODE USÁ-LA PARA COMBATE.',
        cost: 5,
        currency: '★',
      },
      {
        id: 'gang_freaks_nivel_maximo',
        gangId: 'freaks',
        gangName: 'OS FREAKS',
        name: 'GANGUE NÍVEL MÁXIMO',
        description: 'SUA GANGUE APRENDE UM GOLPE NOVO DA PREFERÊNCIA DE VOCÊS.',
        cost: 50,
        currency: '★',
      },
    ],
  },
  {
    id: 'arties',
    name: 'OS ARTIES',
    subtitle: 'Os Artistas',
    description:
      'OS ARTISTAS SÃO DESDE OS DESENHISTAS ATÉ OS AMANTES DO TEATRO, ELES FREQUENTAM O DRAMA CLUB QUE É UM AMBIENTE DESTINADO À ARTE. EMBORA NÃO POSSUAM MUITAS HABILIDADES DE LUTA, ELES COMPENSAM EM OUTROS ASPECTOS.',
    incomeSource:
      'OS ARTISTAS VENDEM A ARTE FEITA EM PINTURAS, APRESENTAÇÕES E MACONHA.',
    imageUrl: '/assets/aistudio/BOAS_VINDAS__38__20261215_194824_0037_02f2e521.png',
    accentColor: '#ec4899',
    moves: [
      {
        name: 'MORDIDA NO BRAÇO',
        description:
          'AO SER PEGO DE SURPRESA, MANTIDO COMO REFÉM OU SER SEGURADO. MORDE PARA ESCAPAR.',
        damage: '2',
        staminaCost: '2',
      },
    ],
    skills: [
      {
        id: 'gang_arties_treino',
        gangId: 'arties',
        gangName: 'OS ARTIES',
        name: 'TREINO',
        description:
          'DURANTE UM COMBATE, VOCÊ PODE COPIAR OS GOLPES DE LUTA DO SEU ADVERSÁRIO, MAS ANTES ELE PRECISA USAR CONTRA VOCÊ PRIMEIRO.',
        cost: 10,
        currency: '★',
      },
      {
        id: 'gang_arties_encantador',
        gangId: 'arties',
        gangName: 'OS ARTIES',
        name: 'ENCANTADOR',
        description:
          'ANIMAIS COMO RATOS E CORVOS COSTUMAM AJUDAR VOCÊS DE VEZ EM QUANDO: CAMINHOS, DICAS E OBJETIVOS.',
        cost: 5,
        currency: '★',
      },
      {
        id: 'gang_arties_nivel_maximo',
        gangId: 'arties',
        gangName: 'OS ARTIES',
        name: 'GANGUE NÍVEL MÁXIMO',
        description:
          'SUA GANGUE APRENDE TODOS OS GOLPES AO ATINGIR A FAMA NECESSÁRIA.',
        cost: 50,
        currency: '★',
      },
    ],
  },
  {
    id: 'bikers',
    name: 'OS BIKERS',
    subtitle: 'Os Pilotos',
    description:
      'OS BIKERS GOSTAM DE ANDAR DE SKATE, MOTO OU BICICLETA, POSSUEM CONHECIMENTO MECÂNICO E COSTUMAM SER ESTILOSOS.',
    incomeSource:
      'FAZENDO SERVIÇOS DE CONSERTO, SERVIÇOS DE ARROMBAMENTO DE CADEADOS EM ARMÁRIOS ESCOLARES E TRABALHOS MECÂNICOS.',
    imageUrl: '/assets/aistudio/BOAS_VINDAS__37__20261215_194824_0036_791b2ba2.png',
    accentColor: '#f97316',
    moves: [
      {
        name: 'QUEBRA-CRÂNIO',
        description: 'ARREMESSA O JOGADOR CONTRA O CHÃO.',
        damage: '3 + FORÇA',
        staminaCost: '5',
      },
      {
        name: 'AGARRAR',
        description:
          'VOCÊ ENTRA EM UMA DISPUTA DE FORÇAS CONTRA ALGUM JOGADOR (1D6 + FORÇA, MELHOR DE 3; PODE GASTAR ESTAMINA PARA ACRESCENTAR NA PONTUAÇÃO). SE VENCER, PODE FAZER OUTRO GOLPE COM TOTAL SUCESSO OU EMPURRAR ATÉ ALGUM LUGAR.',
        staminaCost: '2',
      },
    ],
    skills: [
      {
        id: 'gang_bikers_mao_na_graxa',
        gangId: 'bikers',
        gangName: 'OS BIKERS',
        name: 'MÃO NA GRAXA',
        description: 'GANHAM +5 AO TENTAR ARROMBAR CADEADOS DE ARMÁRIOS.',
        cost: 5,
        currency: '★',
      },
      {
        id: 'gang_bikers_blitz',
        gangId: 'bikers',
        gangName: 'OS BIKERS',
        name: 'BLITZ',
        description:
          'DURANTE UMA PERSEGUIÇÃO, VOCÊ PODE JOGAR GASOLINA PARA QUE QUEM ESTIVER TE PERSEGUINDO ESCORREGUE. (SÓ PODE USAR UMA VEZ POR SESSÃO)',
        cost: 10,
        currency: '★',
      },
      {
        id: 'gang_bikers_nivel_maximo',
        gangId: 'bikers',
        gangName: 'OS BIKERS',
        name: 'GANGUE NÍVEL MÁXIMO',
        description: 'SUA GANGUE APRENDE UM GOLPE NOVO DA PREFERÊNCIA DE VOCÊS.',
        cost: 40,
        currency: '★',
      },
    ],
  },
];

export const RPG_GANGS_BY_ID: Record<RpgGangId, RpgGangDefinition> =
  Object.fromEntries(RPG_GANGS.map((g) => [g.id, g])) as Record<
    RpgGangId,
    RpgGangDefinition
  >;

export interface CatalogPurchasableSkill {
  id: string;
  name: string;
  description: string;
  source: PurchasedSkillSource;
  categoryLabel: string;
  categoryId: string;
  gangId?: RpgGangId;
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
  ...RPG_GANGS.flatMap((gang) =>
    gang.skills.map((skill) => ({
      id: skill.id,
      name: skill.name,
      description: skill.description,
      source: 'gang' as const,
      categoryLabel: gang.name,
      categoryId: gang.id,
      gangId: gang.id,
      cost: skill.cost,
      currency: skill.currency,
      accentHex: gang.accentColor,
    })),
  ),
];

export const ALL_PURCHASABLE_SKILLS_BY_ID: Record<string, CatalogPurchasableSkill> =
  Object.fromEntries(ALL_PURCHASABLE_SKILLS.map((s) => [s.id, s]));

export interface RpgItemSheetImage {
  id: string;
  title: string;
  imageUrl: string;
}

export const RPG_ITEM_SHEETS: RpgItemSheetImage[] = [
  {
    id: 'sheet_protecao',
    title: 'Itens de Proteção',
    imageUrl: '/assets/aistudio/BOAS_VINDAS__6__20261215_194822_0005_6755a4b1.png',
  },
  {
    id: 'sheet_combate_1',
    title: 'Itens de Combate',
    imageUrl: '/assets/aistudio/BOAS_VINDAS__9__20261215_194822_0008_a50d24ea.png',
  },
  {
    id: 'sheet_combate_2',
    title: 'Itens de Combate 2',
    imageUrl: '/assets/aistudio/BOAS_VINDAS__7__20261215_194822_0006_7d77f8de.png',
  },
  {
    id: 'sheet_ritual',
    title: 'Itens do Ritual',
    imageUrl: '/assets/aistudio/BOAS_VINDAS__8__20261215_194822_0007_2a75af77.png',
  },
  {
    id: 'sheet_artefatos',
    title: 'Artefatos',
    imageUrl: '/assets/aistudio/BOAS_VINDAS__10__20261215_194822_0009_9851c55e.png',
  },
  {
    id: 'sheet_auxilio',
    title: 'Itens de Auxílio',
    imageUrl: '/assets/aistudio/BOAS_VINDAS__11__20261215_194822_0010_c5c1e17d.png',
  },
  {
    id: 'sheet_entorpecentes',
    title: 'Entorpecentes',
    imageUrl: '/assets/aistudio/BOAS_VINDAS__12__20261215_194822_0011_eea1b3da.png',
  },
];

export interface RpgConsultationItem {
  id: string;
  name: string;
  groupLabel: string;
  tierLabel?: string;
  description: string;
}

export const RPG_CONSULTATION_ITEMS: RpgConsultationItem[] = [
  // Itens de Proteção
  {
    id: 'item_cruz_madeira',
    name: 'Cruz de Madeira',
    groupLabel: 'Itens de Proteção',
    tierLabel: 'Nível 1',
    description:
      'Protege 1 ataque sobrenatural em uma pequena área (4m² a partir do objeto).',
  },
  {
    id: 'item_cruz_prata',
    name: 'Cruz de Prata',
    groupLabel: 'Itens de Proteção',
    tierLabel: 'Nível 2',
    description: 'Protege 2 ataques sobrenaturais em uma pequena área.',
  },
  {
    id: 'item_cruz_gotica',
    name: 'Cruz Gótica',
    groupLabel: 'Itens de Proteção',
    tierLabel: 'Nível 3',
    description: 'Protege 3 ataques sobrenaturais em uma área média.',
  },
  {
    id: 'item_agua_benta',
    name: 'Água Benta',
    groupLabel: 'Itens de Proteção',
    tierLabel: 'Nível 1',
    description: 'Ao arremessar, paralisa a entidade por 1 rodada. 1 uso.',
  },
  {
    id: 'item_frasco_maior',
    name: 'Frasco Maior',
    groupLabel: 'Itens de Proteção',
    tierLabel: 'Nível 2',
    description: 'Ao arremessar, paralisa a entidade por 1 rodada. 2 usos.',
  },
  {
    id: 'item_acetre',
    name: 'Acetre',
    groupLabel: 'Itens de Proteção',
    tierLabel: 'Nível 3',
    description: 'Ao arremessar, paralisa a entidade por 1 rodada. 3 usos.',
  },

  // Itens de Combate 2
  {
    id: 'item_estatua_santa',
    name: 'Estátua da Santa',
    groupLabel: 'Itens de Combate',
    description:
      'Ao beijar a estátua, pode usá-la apenas uma vez. Você fica protegido de um golpe sobrenatural pelas próximas 3 rodadas; caso seja atacado, o efeito acaba.',
  },
  {
    id: 'item_estatua_anjo',
    name: 'Estátua de Anjo',
    groupLabel: 'Itens de Combate',
    description:
      'Ao quebrar a pequena estátua de anjo, regenera seus pontos de karma.',
  },
  {
    id: 'item_incensario',
    name: 'Incensário',
    groupLabel: 'Itens de Combate',
    description:
      'Usado para desacelerar entidades malignas que estiverem te perseguindo; assim que usado, dura 3 rodadas.',
  },
  {
    id: 'item_hostia',
    name: 'Hóstia',
    groupLabel: 'Itens de Combate',
    description: 'Ao consumir, sua próxima ação não custa estamina.',
  },
  {
    id: 'item_calice_vinho',
    name: 'Cálice de Vinho',
    groupLabel: 'Itens de Combate',
    description: 'Ao beber, você regenera 3 pontos de saúde.',
  },
  {
    id: 'item_sal_negro_protecao',
    name: 'Sal Negro',
    groupLabel: 'Itens de Combate',
    description:
      'Use em portas ou crie círculos para se proteger de espíritos e demônios.',
  },

  // Itens de Combate (Armas & Drogas)
  {
    id: 'item_cantil_whisky',
    name: 'Cantil de Whisky',
    groupLabel: 'Itens de Combate',
    tierLabel: 'Entorpecente',
    description:
      'Ao consumir, o jogador ganha +2 de bravura até o efeito de embriagado passar.',
  },
  {
    id: 'item_cocaina',
    name: 'Cocaína',
    groupLabel: 'Itens de Combate',
    tierLabel: 'Entorpecente',
    description: 'Ao consumir, o jogador recupera 6 pontos de estamina.',
  },
  {
    id: 'item_maconha',
    name: 'Maconha',
    groupLabel: 'Itens de Combate',
    tierLabel: 'Entorpecente',
    description:
      'Ao consumir, o jogador se locomove por 7 metros no combate uma única vez.',
  },
  {
    id: 'item_choker',
    name: 'Choker',
    groupLabel: 'Itens de Combate',
    description:
      'Ao enrolar na mão como um soco inglês, causa mais dano em golpes com socos. Dano: +2.',
  },
  {
    id: 'item_candelabro',
    name: 'Candelabro',
    groupLabel: 'Itens de Combate',
    description: 'Usado para rituais e também para atacar. Dano: 2 + Força.',
  },
  {
    id: 'item_vibrador',
    name: 'Vibrador',
    groupLabel: 'Itens de Combate',
    description: 'Usado para atacar. Dano: 1 + Força.',
  },

  // Itens do Ritual
  {
    id: 'item_batom',
    name: 'Batom',
    groupLabel: 'Itens do Ritual',
    description: 'Objeto usado para desenhar pentagramas e selar portais.',
  },
  {
    id: 'item_terco',
    name: 'Terço',
    groupLabel: 'Itens do Ritual',
    description: 'Item necessário para realizar o ritual.',
  },
  {
    id: 'item_velas',
    name: 'Velas',
    groupLabel: 'Itens do Ritual',
    description: 'Objeto necessário para realizar o ritual.',
  },
  {
    id: 'item_livro_maldito',
    name: 'Livro Maldito',
    groupLabel: 'Itens do Ritual',
    description:
      'Livro necessário para completar o ritual. (Obrigatório encontrá-lo)',
  },
  {
    id: 'item_caixa_demonio',
    name: 'Caixa de Demônio',
    groupLabel: 'Itens do Ritual',
    description:
      'Prisão espiritual de seres malignos; prende demônios se usado corretamente.',
  },
  {
    id: 'item_sal_negro_ritual',
    name: 'Sal Negro (Ritual)',
    groupLabel: 'Itens do Ritual',
    description: 'Também usado para finalizar o ritual.',
  },

  // Artefatos
  {
    id: 'item_apito_asteca',
    name: 'Apito Asteca',
    groupLabel: 'Artefatos',
    description:
      'Você pode ter duas ações. 1- Você apita e pode invocar um ser paranormal aleatório. 2- Você pode usá-lo para parar uma interação direta do Diabo.',
  },
  {
    id: 'item_totem_indigena',
    name: 'Totem Indígena',
    groupLabel: 'Artefatos',
    description: 'Usado para reanimar um colega morto.',
  },
  {
    id: 'item_adaga',
    name: 'Adaga',
    groupLabel: 'Artefatos',
    description: 'Usado para derrotar a Freira Matriarca.',
  },
  {
    id: 'item_filtro_sonhos',
    name: 'Filtro dos Sonhos',
    groupLabel: 'Artefatos',
    description:
      'Ao pendurar em um cômodo, seres sobrenaturais são atraídos para o filtro para o destruir, ignorando quem estiver por perto até quebrá-lo.',
  },
  {
    id: 'item_mascara_asteca',
    name: 'Máscara Asteca',
    groupLabel: 'Artefatos',
    description: 'Ao usar, nenhuma entidade sobrenatural te enxergará.',
  },
  {
    id: 'item_sangue_celestial',
    name: 'Sangue Celestial',
    groupLabel: 'Artefatos',
    description:
      'Usado para exterminar qualquer criatura quando banhado em alguma arma (exceto o Diabo ou o Seraphim) e também para enlouquecer os curiosos.',
  },

  // Itens de Auxílio
  {
    id: 'item_tarot',
    name: 'Tarot',
    groupLabel: 'Itens de Auxílio',
    description:
      'Usado para guiar consulentes, previsões e conselhos. (Roleplay)',
  },
  {
    id: 'item_tabuleiro_ouija',
    name: 'Tabuleiro Ouija',
    groupLabel: 'Itens de Auxílio',
    description: 'Objeto para comunicação com espíritos.',
  },
  {
    id: 'item_biblia_sagrada',
    name: 'Bíblia Sagrada',
    groupLabel: 'Itens de Auxílio',
    description: 'Objeto usado para estudo.',
  },
  {
    id: 'item_chaves_madre',
    name: 'Chaves da Madre',
    groupLabel: 'Itens de Auxílio',
    description:
      'Para acessar a sala do livro, precisa da chave da Freira Madre.',
  },
  {
    id: 'item_dinheiro',
    name: 'Dinheiro',
    groupLabel: 'Itens de Auxílio',
    description: 'Usado para comprar itens ou subornar.',
  },
  {
    id: 'item_pocao_amor',
    name: 'Poção do Amor',
    groupLabel: 'Itens de Auxílio',
    description: 'Quem tomar se apaixonará pela dona da poção.',
  },
];

export const ENTORPECENTES_RULES = {
  drugsIncluded: ['Cantil de Whisky', 'Cocaína', 'Maconha'],
  summary:
    'Quando usar algum desses 3 itens considerados como "Drogas", você fica no efeito de Embriagado por 2 rodadas. Cuidado! Ao usar dois tipos de drogas diferentes em um curto período de tempo, pode te causar Overdose.',
  drunkEffect:
    'Embriagado: Causa confusão mental, verá coisas que não saberá se é verdade ou não, pode fazer você tropeçar e também dificulta um ponto de DT em golpes.',
  overdoseEffect:
    'Overdose: Ao usar uma dose alta de entorpecentes, você entra em overdose. Caso tenha overdose com alguém por perto, essa pessoa irá te socorrer e o teste será mais fácil: aliado que socorre joga 3D6 e a pessoa em overdose joga 1D6 para ajudar no teste; somando os dois valores, vocês precisam superar 12. Caso tenha uma overdose sozinho, suas chances de sobrevivência são baixas: você joga 1D6 e precisa tirar 6.',
};

export interface EscolaNpcGroupMeta {
  gangId: RpgGangId;
  groupTitle: string;
  accentColor: string;
}

export interface EscolaNpcDefinition {
  id: string;
  name: string;
  gangId: RpgGangId;
  groupTitle: string;
  accentColor: string;
}

export const ESCOLA_NPC_GROUPS: EscolaNpcGroupMeta[] = [
  { gangId: 'preppies', groupTitle: 'Preppies (Ricos)', accentColor: '#eab308' },
  { gangId: 'nerds', groupTitle: 'Nerds', accentColor: '#22c55e' },
  { gangId: 'bullies', groupTitle: 'Bulliers', accentColor: '#ef4444' },
  { gangId: 'gossipers', groupTitle: 'Gossipers', accentColor: '#c084fc' },
  { gangId: 'jocks', groupTitle: 'Jocks', accentColor: '#3b82f6' },
  { gangId: 'bikers', groupTitle: 'Bikers', accentColor: '#f97316' },
  { gangId: 'freaks', groupTitle: 'Freakys', accentColor: '#8b5cf6' },
  { gangId: 'arties', groupTitle: 'Arties', accentColor: '#ec4899' },
];

export const ESCOLA_NPCS: EscolaNpcDefinition[] = [
  // Preppies (Ricos)
  { id: 'preppies_philip', name: 'Philip', gangId: 'preppies', groupTitle: 'Preppies (Ricos)', accentColor: '#eab308' },
  { id: 'preppies_tristan', name: 'Tristan', gangId: 'preppies', groupTitle: 'Preppies (Ricos)', accentColor: '#eab308' },
  { id: 'preppies_winnie', name: 'Winnie', gangId: 'preppies', groupTitle: 'Preppies (Ricos)', accentColor: '#eab308' },

  // Nerds
  { id: 'nerds_lavanya', name: 'Lavanya', gangId: 'nerds', groupTitle: 'Nerds', accentColor: '#22c55e' },
  { id: 'nerds_gibson', name: 'Gibson', gangId: 'nerds', groupTitle: 'Nerds', accentColor: '#22c55e' },
  { id: 'nerds_eugene', name: 'Eugene', gangId: 'nerds', groupTitle: 'Nerds', accentColor: '#22c55e' },

  // Bulliers
  { id: 'bullies_sylas', name: 'Sylas', gangId: 'bullies', groupTitle: 'Bulliers', accentColor: '#ef4444' },
  { id: 'bullies_bronxs', name: 'Bronxs', gangId: 'bullies', groupTitle: 'Bulliers', accentColor: '#ef4444' },
  { id: 'bullies_hudson', name: 'Hudson', gangId: 'bullies', groupTitle: 'Bulliers', accentColor: '#ef4444' },

  // Gossipers
  { id: 'gossipers_savannah', name: 'Savannah', gangId: 'gossipers', groupTitle: 'Gossipers', accentColor: '#c084fc' },
  { id: 'gossipers_niran', name: 'Niran', gangId: 'gossipers', groupTitle: 'Gossipers', accentColor: '#c084fc' },
  { id: 'gossipers_mona', name: 'Mona', gangId: 'gossipers', groupTitle: 'Gossipers', accentColor: '#c084fc' },

  // Jocks
  { id: 'jocks_trevor', name: 'Trevor', gangId: 'jocks', groupTitle: 'Jocks', accentColor: '#3b82f6' },
  { id: 'jocks_jayden', name: 'Jayden', gangId: 'jocks', groupTitle: 'Jocks', accentColor: '#3b82f6' },
  { id: 'jocks_brooklyn', name: 'Brooklyn', gangId: 'jocks', groupTitle: 'Jocks', accentColor: '#3b82f6' },

  // Bikers
  { id: 'bikers_tatum', name: 'Tatum', gangId: 'bikers', groupTitle: 'Bikers', accentColor: '#f97316' },
  { id: 'bikers_shane', name: 'Shane', gangId: 'bikers', groupTitle: 'Bikers', accentColor: '#f97316' },
  { id: 'bikers_colt', name: 'Colt', gangId: 'bikers', groupTitle: 'Bikers', accentColor: '#f97316' },

  // Freakys
  { id: 'freaks_onyx', name: 'Onyx', gangId: 'freaks', groupTitle: 'Freakys', accentColor: '#8b5cf6' },
  { id: 'freaks_vesper', name: 'Vesper', gangId: 'freaks', groupTitle: 'Freakys', accentColor: '#8b5cf6' },
  { id: 'freaks_astra', name: 'Astra', gangId: 'freaks', groupTitle: 'Freakys', accentColor: '#8b5cf6' },

  // Arties
  { id: 'arties_autumn', name: 'Autumn', gangId: 'arties', groupTitle: 'Arties', accentColor: '#ec4899' },
  { id: 'arties_bryanna', name: 'Bryanna', gangId: 'arties', groupTitle: 'Arties', accentColor: '#ec4899' },
  { id: 'arties_daisy', name: 'Daisy', gangId: 'arties', groupTitle: 'Arties', accentColor: '#ec4899' },
];

export const NPC_RELATIONSHIP_STATUS_PRESETS: string[] = [
  'Desconhecido',
  'Colega',
  'Amigo',
  'Aliado',
  'Melhor Amigo',
  'Crush',
  'Rival',
  'Hostil',
  'Inimigo',
];


