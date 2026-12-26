import type { RpgUniverse } from '../services/partyService';

export type EventCardCategory = 'weather' | 'combat' | 'mystery' | 'reward' | 'twist';
export type TimelineCategory = 'dice' | 'quest' | 'event' | 'trade' | 'status' | 'social';
export type AchievementCategory = 'cidade' | 'rpg' | 'social' | 'gm';

export interface BuiltInEventCard {
  id: string;
  universeId: RpgUniverse | 'all';
  title: string;
  category: EventCardCategory;
  description: string;
  color: string;
}

export const EVENT_CARD_CATEGORY_META: Record<
  EventCardCategory,
  { label: string; color: string }
> = {
  weather: { label: 'Clima', color: '#38bdf8' },
  combat: { label: 'Perigo', color: '#ef4444' },
  mystery: { label: 'Mistério', color: '#a855f7' },
  reward: { label: 'Sorte', color: '#f59e0b' },
  twist: { label: 'Reviravolta', color: '#ec4899' },
};

export const BUILTIN_EVENT_CARDS: BuiltInEventCard[] = [
  // Escola Bíblica / Sobrenatural
  {
    id: 'builtin_escola_apagao',
    universeId: 'escola',
    title: 'Apagão nos Corredores',
    category: 'weather',
    description:
      'As luzes da ala antiga piscam três vezes e apagam por completo. Lanternas e feitiços de luz revelam sombras que não estavam ali antes.',
    color: '#38bdf8',
  },
  {
    id: 'builtin_escola_sirene',
    universeId: 'escola',
    title: 'Toque do Sino Proibido',
    category: 'mystery',
    description:
      'O sino da capela toca fora de hora em um eco grave. Todos os personagens sentem um calafrio: testes de percepção recebem atenção imediata.',
    color: '#a855f7',
  },
  {
    id: 'builtin_escola_bencao',
    universeId: 'escola',
    title: 'Chama de Proteção',
    category: 'reward',
    description:
      'Uma brisa dourada atravessa o grupo. Quem estiver ferido recupera fôlego e o grupo encontra $ 15 esquecidos no armário de relíquias.',
    color: '#f59e0b',
  },
  {
    id: 'builtin_escola_emboscada',
    universeId: 'escola',
    title: 'Vulto na Biblioteca',
    category: 'combat',
    description:
      'Livros caem das prateleiras ao mesmo tempo! Uma entidade ou rival surge bloqueando a saída até alguém agir rápido.',
    color: '#ef4444',
  },
  {
    id: 'builtin_escola_bilhete',
    universeId: 'escola',
    title: 'Bilhete em Tinta Vermelha',
    category: 'twist',
    description:
      'Um envelope escorrega por baixo da porta com o nome de um jogador escrito à mão: um segredo da diretoria acaba de mudar de mãos.',
    color: '#ec4899',
  },
  {
    id: 'builtin_escola_neblina',
    universeId: 'escola',
    title: 'Neblina no Pátio',
    category: 'weather',
    description:
      'Uma neblina espessa engole o pátio central em segundos. Sons parecem vir de todas as direções ao mesmo tempo.',
    color: '#38bdf8',
  },

  // SCREAM / Woodsboro
  {
    id: 'builtin_scream_ligacao',
    universeId: 'scream',
    title: 'Chamada de Número Oculto',
    category: 'twist',
    description:
      'O celular de um dos jogadores toca agora! Uma voz distorcida pergunta qual é o seu filme de terror favorito e descreve onde vocês estão.',
    color: '#ec4899',
  },
  {
    id: 'builtin_scream_tempestade',
    universeId: 'scream',
    title: 'Tempestade Sem Sinal',
    category: 'weather',
    description:
      'Um trovão estremece Woodsboro e o sinal de celular cai a zero. Os vidros das janelas vibram com o vento forte.',
    color: '#38bdf8',
  },
  {
    id: 'builtin_scream_ghostface',
    universeId: 'scream',
    title: 'Passos no Andar de Cima',
    category: 'combat',
    description:
      'Uma tábua range no andar superior seguida de uma risada metálica. A próxima ação exige reflexo imediato ou combate.',
    color: '#ef4444',
  },
  {
    id: 'builtin_scream_chave',
    universeId: 'scream',
    title: 'Chave & Caixa de Fusíveis',
    category: 'reward',
    description:
      'Vocês encontram uma lanterna funcional, uma chave reserva do carro ou $ 20 num bolso deixado para trás.',
    color: '#f59e0b',
  },
  {
    id: 'builtin_scream_fita',
    universeId: 'scream',
    title: 'Gravação Comprometedora',
    category: 'mystery',
    description:
      'Um arquivo de áudio ou fita revela que alguém presente mentiu sobre onde estava na noite do primeiro ataque.',
    color: '#a855f7',
  },

  // YELLOWJACKETS / Sobrevivência na Mata
  {
    id: 'builtin_yj_nevasca',
    universeId: 'yellowjackets',
    title: 'Nevasca Repentina',
    category: 'weather',
    description:
      'O vento gelado corta a clareira e a temperatura despenca. Fogueiras descobertas se apagam e quem não tiver abrigo sente o frio.',
    color: '#38bdf8',
  },
  {
    id: 'builtin_yj_alcateia',
    universeId: 'yellowjackets',
    title: 'Uivos na Mata Fechada',
    category: 'combat',
    description:
      'Olhos amarelos cercam o perímetro do acampamento à noite. Os lobos testam as defesas e o estoque de carne.',
    color: '#ef4444',
  },
  {
    id: 'builtin_yj_simbolo',
    universeId: 'yellowjackets',
    title: 'Símbolo Entalhado na Árvore',
    category: 'mystery',
    description:
      'Uma árvore antiga exibe o símbolo estranho entalhado recentemente na casca. A bússola gira sem parar perto dela.',
    color: '#a855f7',
  },
  {
    id: 'builtin_yj_caca',
    universeId: 'yellowjackets',
    title: 'Rastro Fresco na Neve',
    category: 'reward',
    description:
      'Pegadas recentes levam até uma clareira com frutas silvestres preservadas e uma trilha clara de caça.',
    color: '#f59e0b',
  },
  {
    id: 'builtin_yj_sussurros',
    universeId: 'yellowjackets',
    title: 'A Floresta Escolhe',
    category: 'twist',
    description:
      'O silêncio toma a mata por dez segundos exatos. Um personagem ouve seu nome vindo de dentro da cabana vazia.',
    color: '#ec4899',
  },
];

export interface AchievementDefinition {
  id: string;
  title: string;
  description: string;
  category: AchievementCategory;
  icon: string;
  color: string;
  hint: string;
}

export const ACHIEVEMENT_CATALOG: AchievementDefinition[] = [
  {
    id: 'cidade_first_win',
    title: 'Sobrevivente da Cidade',
    description: 'Venceu sua primeira partida oficial de Cidade Dorme.',
    category: 'cidade',
    icon: 'trophy',
    color: '#f59e0b',
    hint: 'Vença 1 partida em Cidade Dorme.',
  },
  {
    id: 'cidade_5_wins',
    title: 'Estrategista Noturno',
    description: 'Alcançou 5 vitórias no ranking global de Cidade Dorme.',
    category: 'cidade',
    icon: 'crown',
    color: '#eab308',
    hint: 'Vença 5 partidas em Cidade Dorme.',
  },
  {
    id: 'cidade_10_games',
    title: 'Veterano da Guerra Civil',
    description: 'Participou de 10 ou mais partidas completas em Cidade Dorme.',
    category: 'cidade',
    icon: 'shield',
    color: '#38bdf8',
    hint: 'Complete 10 partidas em Cidade Dorme.',
  },
  {
    id: 'rpg_nat20',
    title: 'Destino Perfeito (Nat 20)',
    description: 'Tirou um 20 Natural crítico em uma rolagem oficial na mesa.',
    category: 'rpg',
    icon: 'sparkles',
    color: '#fbbf24',
    hint: 'Role 20 natural em um d20 durante a sessão.',
  },
  {
    id: 'rpg_quest_first',
    title: 'Primeira Missão Cumprida',
    description: 'Recebeu recompensa pela conclusão de uma missão oficial.',
    category: 'rpg',
    icon: 'compass',
    color: '#10b981',
    hint: 'Conclua 1 missão oficial com recompensa do Mestre.',
  },
  {
    id: 'rpg_quest_3',
    title: 'Lenda em Ascensão',
    description: 'Completou 3 missões de campanha ao lado do grupo.',
    category: 'rpg',
    icon: 'flame',
    color: '#f97316',
    hint: 'Conclua 3 missões de campanha.',
  },
  {
    id: 'rpg_vault_contributor',
    title: 'Guardião do Baú',
    description: 'Contribuiu com ouro ou itens para o Baú Compartilhado do grupo.',
    category: 'social',
    icon: 'coins',
    color: '#f59e0b',
    hint: 'Deposite ouro ou item no Baú do Grupo.',
  },
  {
    id: 'rpg_trade_generous',
    title: 'Parceiro de Troca',
    description: 'Realizou uma troca direta com outro jogador na mesa.',
    category: 'social',
    icon: 'handshake',
    color: '#38bdf8',
    hint: 'Envie ou aceite uma troca direta entre jogadores.',
  },
  {
    id: 'gm_mvp',
    title: 'MVP da Sessão',
    description: 'Honraria concedida pelo Mestre pela atuação marcante na mesa.',
    category: 'gm',
    icon: 'star',
    color: '#c084fc',
    hint: 'Concedida exclusivamente pelo Mestre.',
  },
  {
    id: 'gm_hero',
    title: 'Coragem Heroica',
    description: 'Medalha do Mestre por salvar o grupo em um momento crítico.',
    category: 'gm',
    icon: 'award',
    color: '#f43f5e',
    hint: 'Concedida exclusivamente pelo Mestre.',
  },
  {
    id: 'gm_survivor',
    title: 'Intocável',
    description: 'Medalha especial do Mestre por escapar ileso de um perigo mortal.',
    category: 'gm',
    icon: 'skull',
    color: '#22c55e',
    hint: 'Concedida exclusivamente pelo Mestre.',
  },
];

export const ACHIEVEMENT_BY_ID: Record<string, AchievementDefinition> = Object.fromEntries(
  ACHIEVEMENT_CATALOG.map((item) => [item.id, item]),
);
