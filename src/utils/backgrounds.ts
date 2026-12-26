export type AmbientEffectId =
  | 'none'
  | 'embers'
  | 'fireflies'
  | 'fog'
  | 'rain'
  | 'storm'
  | 'snow'
  | 'magic'
  | 'stars'
  | 'ash';

export type AnimationIntensity = 'soft' | 'normal' | 'vivid';
export type FontScaleId = 'sm' | 'md' | 'lg' | 'xl';

export type BackgroundCategory =
  | 'all'
  | 'cozy'
  | 'gothic'
  | 'horror-cozy'
  | 'horror'
  | 'mystic';

export type WallpaperMotif =
  | 'rain-window'
  | 'train-window'
  | 'city-balcony'
  | 'greenhouse'
  | 'bakery-lamp'
  | 'retro-desk'
  | 'lake-pier'
  | 'cinema-hall'
  | 'laundromat'
  | 'attic-vinyl'
  | 'beach-fire'
  | 'gothic-arch'
  | 'clocktower'
  | 'velvet-theater'
  | 'cypress-mist'
  | 'mirror-hall'
  | 'iron-balcony'
  | 'neon-motel'
  | 'lighthouse'
  | 'watchtower'
  | 'crt-desk'
  | 'subway'
  | 'hallway-doors'
  | 'blinds-moon'
  | 'projector'
  | 'diner-road';

export interface SceneBackdrop {
  gradient: string;
  glowColor: string;
  secondaryGlow?: string;
  accentColor: string;
  motif: WallpaperMotif;
}

export interface BackgroundPreset {
  id: string;
  title: string;
  subtitle: string;
  category: Exclude<BackgroundCategory, 'all'>;
  imageUrl: string | null;
  imageFilter?: string;
  sceneBackdrop?: SceneBackdrop;
  defaultEffect: AmbientEffectId;
  defaultOverlay: number;
}

export interface AmbientEffectMeta {
  id: AmbientEffectId;
  label: string;
}

export const AMBIENT_EFFECTS: AmbientEffectMeta[] = [
  { id: 'none', label: 'Parado' },
  { id: 'embers', label: 'Fogueira' },
  { id: 'rain', label: 'Chuva' },
  { id: 'storm', label: 'Tempestade' },
  { id: 'snow', label: 'Neve' },
  { id: 'fireflies', label: 'Vagalumes' },
  { id: 'fog', label: 'Névoa' },
  { id: 'magic', label: 'Magia' },
  { id: 'stars', label: 'Estrelas' },
  { id: 'ash', label: 'Cinzas' },
];

export const BACKGROUND_CATEGORIES: { id: BackgroundCategory; label: string }[] = [
  { id: 'all', label: 'Todos' },
  { id: 'cozy', label: 'Cozy' },
  { id: 'gothic', label: 'Gótico' },
  { id: 'horror-cozy', label: 'Terror Cozy' },
  { id: 'horror', label: 'Terror' },
  { id: 'mystic', label: 'Místico' },
];

export const PERSONAL_ACCENT_SWATCHES: { id: string; label: string; hex: string | null }[] = [
  { id: 'theme', label: 'Do tema', hex: null },
  { id: 'amber', label: 'Âmbar', hex: '#f59e0b' },
  { id: 'crimson', label: 'Carmesim', hex: '#e11d48' },
  { id: 'violet', label: 'Violeta', hex: '#8b5cf6' },
  { id: 'sky', label: 'Celeste', hex: '#38bdf8' },
  { id: 'emerald', label: 'Esmeralda', hex: '#10b981' },
  { id: 'rose', label: 'Rosa', hex: '#f472b6' },
  { id: 'gold', label: 'Dourado', hex: '#eab308' },
];

export const FONT_SCALE_OPTIONS: { id: FontScaleId; label: string; factor: number }[] = [
  { id: 'sm', label: 'Pequena', factor: 0.92 },
  { id: 'md', label: 'Normal', factor: 1 },
  { id: 'lg', label: 'Grande', factor: 1.09 },
  { id: 'xl', label: 'Maior', factor: 1.18 },
];

export const GAME_BACKGROUNDS: BackgroundPreset[] = [
  // ============================================================================
  // COZY (20 opções — foco moderno, aconchegante, menos medieval)
  // ============================================================================
  {
    id: 'cozy-rainy-bedroom',
    title: 'Quarto Lo-Fi na Chuva',
    subtitle: 'Abajur quente, plantas verdes e luzes da cidade na janela molhada.',
    category: 'cozy',
    imageUrl: '/src/assets/images/bg_cozy_rainy_bedroom_1797625744361.jpg',
    defaultEffect: 'rain',
    defaultOverlay: 36,
  },
  {
    id: 'cozy-midnight-cafe',
    title: 'Café da Meia-Noite',
    subtitle: 'Vinis na estante, café passado e chuva fina na vitrine.',
    category: 'cozy',
    imageUrl: '/src/assets/images/bg_cozy_midnight_cafe_1797625744435.jpg',
    defaultEffect: 'rain',
    defaultOverlay: 38,
  },
  {
    id: 'cozy-campfire',
    title: 'Fogueira Aconchegante',
    subtitle: 'Chamas vivas, brasas subindo e noite tranquila na mata.',
    category: 'cozy',
    imageUrl: '/src/assets/images/bg_cozy_campfire_1797623402060.jpg',
    defaultEffect: 'embers',
    defaultOverlay: 38,
  },
  {
    id: 'cozy-snow-cabin',
    title: 'Cabana na Neve',
    subtitle: 'Janela quentinha com flocos de neve caindo devagar lá fora.',
    category: 'cozy',
    imageUrl: '/src/assets/images/bg_cozy_snow_cabin_1797624163604.jpg',
    defaultEffect: 'snow',
    defaultOverlay: 38,
  },
  {
    id: 'cozy-tavern',
    title: 'Bistrô Chuvoso',
    subtitle: 'Lareira baixa e madeira quente enquanto chove lá fora.',
    category: 'cozy',
    imageUrl: '/src/assets/images/bg_cozy_tavern_1797623405039.jpg',
    defaultEffect: 'rain',
    defaultOverlay: 42,
  },
  {
    id: 'cozy-night-train',
    title: 'Trem Noturno',
    subtitle: 'Assento de veludo observando postes dourados e chuva na linha.',
    category: 'cozy',
    imageUrl: null,
    sceneBackdrop: {
      gradient: 'linear-gradient(155deg, #0b1628 0%, #16263d 48%, #261b18 100%)',
      glowColor: 'rgba(251, 191, 36, 0.34)',
      secondaryGlow: 'rgba(56, 189, 248, 0.2)',
      accentColor: '#fbbf24',
      motif: 'train-window',
    },
    defaultEffect: 'rain',
    defaultOverlay: 34,
  },
  {
    id: 'cozy-balcony-lights',
    title: 'Varanda com Pisca-Pisca',
    subtitle: 'Fios de luz âmbar sobre vasos e vista tranquila da cidade.',
    category: 'cozy',
    imageUrl: null,
    sceneBackdrop: {
      gradient: 'linear-gradient(165deg, #13182e 0%, #242142 52%, #3a231c 100%)',
      glowColor: 'rgba(253, 186, 116, 0.36)',
      secondaryGlow: 'rgba(129, 140, 248, 0.22)',
      accentColor: '#fdba74',
      motif: 'city-balcony',
    },
    defaultEffect: 'fireflies',
    defaultOverlay: 34,
  },
  {
    id: 'cozy-botanical-greenhouse',
    title: 'Estufa de Samambaias',
    subtitle: 'Vidro embaçado pela chuva, luz âmbar e folhas úmidas.',
    category: 'cozy',
    imageUrl: null,
    sceneBackdrop: {
      gradient: 'linear-gradient(160deg, #0b1f1a 0%, #133328 50%, #1b241c 100%)',
      glowColor: 'rgba(52, 211, 153, 0.26)',
      secondaryGlow: 'rgba(251, 191, 36, 0.24)',
      accentColor: '#6ee7b7',
      motif: 'greenhouse',
    },
    defaultEffect: 'rain',
    defaultOverlay: 34,
  },
  {
    id: 'cozy-sunrise-bakery',
    title: 'Padaria de Madrugada',
    subtitle: 'Forno aquecido, vitrine dourada e cheiro de pão antes do amanhecer.',
    category: 'cozy',
    imageUrl: null,
    sceneBackdrop: {
      gradient: 'linear-gradient(155deg, #271710 0%, #452414 52%, #1d1a26 100%)',
      glowColor: 'rgba(245, 158, 11, 0.42)',
      secondaryGlow: 'rgba(253, 224, 71, 0.2)',
      accentColor: '#f59e0b',
      motif: 'bakery-lamp',
    },
    defaultEffect: 'embers',
    defaultOverlay: 34,
  },
  {
    id: 'cozy-attic-vinyl',
    title: 'Sótão dos Vinis',
    subtitle: 'Vitrola girando, chá quente e chuva batendo na claraboia.',
    category: 'cozy',
    imageUrl: null,
    sceneBackdrop: {
      gradient: 'linear-gradient(160deg, #1a1625 0%, #2b1e30 50%, #3b231b 100%)',
      glowColor: 'rgba(244, 114, 182, 0.24)',
      secondaryGlow: 'rgba(251, 146, 60, 0.3)',
      accentColor: '#fb923c',
      motif: 'attic-vinyl',
    },
    defaultEffect: 'rain',
    defaultOverlay: 36,
  },
  {
    id: 'cozy-retro-desk',
    title: 'Estúdio Retrô Quentinho',
    subtitle: 'Monitor morno, luminária de mesa e chuva fina na madrugada.',
    category: 'cozy',
    imageUrl: null,
    sceneBackdrop: {
      gradient: 'linear-gradient(160deg, #121b28 0%, #1d2938 52%, #291e28 100%)',
      glowColor: 'rgba(56, 189, 248, 0.25)',
      secondaryGlow: 'rgba(251, 191, 36, 0.3)',
      accentColor: '#fcd34d',
      motif: 'retro-desk',
    },
    defaultEffect: 'rain',
    defaultOverlay: 36,
  },
  {
    id: 'cozy-sunset-pier',
    title: 'Píer ao Pôr do Sol',
    subtitle: 'Água calma refletindo lanternas quentes e o último raio dourado.',
    category: 'cozy',
    imageUrl: null,
    sceneBackdrop: {
      gradient: 'linear-gradient(180deg, #2d1b36 0%, #6b2d43 45%, #162236 100%)',
      glowColor: 'rgba(251, 146, 60, 0.4)',
      secondaryGlow: 'rgba(244, 114, 182, 0.24)',
      accentColor: '#fb923c',
      motif: 'lake-pier',
    },
    defaultEffect: 'fireflies',
    defaultOverlay: 32,
  },
  {
    id: 'cozy-night-laundromat',
    title: 'Lavanderia 24 Horas',
    subtitle: 'Luz pastel suave, zumbido calmo e asfalto molhado lá fora.',
    category: 'cozy',
    imageUrl: null,
    sceneBackdrop: {
      gradient: 'linear-gradient(160deg, #0e1e2b 0%, #163042 50%, #241e38 100%)',
      glowColor: 'rgba(103, 232, 249, 0.3)',
      secondaryGlow: 'rgba(244, 114, 182, 0.24)',
      accentColor: '#67e8f9',
      motif: 'laundromat',
    },
    defaultEffect: 'rain',
    defaultOverlay: 36,
  },
  {
    id: 'cozy-indie-cinema',
    title: 'Cinema Antigo Vazio',
    subtitle: 'Poltronas de veludo e feixe dourado cortando a sala calma.',
    category: 'cozy',
    imageUrl: null,
    sceneBackdrop: {
      gradient: 'linear-gradient(165deg, #220d16 0%, #3a1220 50%, #140f1d 100%)',
      glowColor: 'rgba(251, 191, 36, 0.3)',
      secondaryGlow: 'rgba(244, 63, 94, 0.22)',
      accentColor: '#fde68a',
      motif: 'cinema-hall',
    },
    defaultEffect: 'stars',
    defaultOverlay: 38,
  },
  {
    id: 'cozy-beach-bonfire',
    title: 'Fogueira na Praia',
    subtitle: 'Ondas calmas sob céu estrelado e brasa aquecendo a areia.',
    category: 'cozy',
    imageUrl: null,
    sceneBackdrop: {
      gradient: 'linear-gradient(180deg, #091428 0%, #132844 55%, #2b1d19 100%)',
      glowColor: 'rgba(249, 115, 22, 0.38)',
      secondaryGlow: 'rgba(56, 189, 248, 0.22)',
      accentColor: '#fb923c',
      motif: 'beach-fire',
    },
    defaultEffect: 'embers',
    defaultOverlay: 34,
  },
  {
    id: 'cozy-quiet-bookshop',
    title: 'Sebo de Esquina',
    subtitle: 'Estantes altas de madeira, abajures quentes e chá de camomila.',
    category: 'cozy',
    imageUrl: null,
    sceneBackdrop: {
      gradient: 'linear-gradient(155deg, #1f1712 0%, #352318 52%, #191a24 100%)',
      glowColor: 'rgba(245, 158, 11, 0.34)',
      secondaryGlow: 'rgba(167, 139, 250, 0.14)',
      accentColor: '#fbbf24',
      motif: 'rain-window',
    },
    defaultEffect: 'embers',
    defaultOverlay: 36,
  },
  {
    id: 'cozy-winter-tram',
    title: 'Bonde no Inverno',
    subtitle: 'Luzes natalinas desfocadas e flocos suaves na janela do bonde.',
    category: 'cozy',
    imageUrl: null,
    sceneBackdrop: {
      gradient: 'linear-gradient(160deg, #101b2e 0%, #1b2f4a 50%, #2b1f28 100%)',
      glowColor: 'rgba(253, 224, 71, 0.3)',
      secondaryGlow: 'rgba(147, 197, 253, 0.28)',
      accentColor: '#bae6fd',
      motif: 'train-window',
    },
    defaultEffect: 'snow',
    defaultOverlay: 34,
  },
  {
    id: 'cozy-tea-garden',
    title: 'Casa de Chá Noturna',
    subtitle: 'Lanternas de papel cor de pêssego sobre jardim calmo de bambus.',
    category: 'cozy',
    imageUrl: null,
    sceneBackdrop: {
      gradient: 'linear-gradient(165deg, #111c19 0%, #1e2d24 50%, #2d1f1b 100%)',
      glowColor: 'rgba(251, 146, 60, 0.32)',
      secondaryGlow: 'rgba(74, 222, 128, 0.2)',
      accentColor: '#fdba74',
      motif: 'greenhouse',
    },
    defaultEffect: 'fireflies',
    defaultOverlay: 36,
  },
  {
    id: 'cozy-penthouse-rain',
    title: 'Cobertura em Noite Chuvosa',
    subtitle: 'Janelas panorâmicas sobre luzes mornas de avenida distante.',
    category: 'cozy',
    imageUrl: null,
    sceneBackdrop: {
      gradient: 'linear-gradient(160deg, #0d1324 0%, #1c243b 50%, #2a2130 100%)',
      glowColor: 'rgba(251, 191, 36, 0.28)',
      secondaryGlow: 'rgba(96, 165, 250, 0.24)',
      accentColor: '#fcd34d',
      motif: 'city-balcony',
    },
    defaultEffect: 'rain',
    defaultOverlay: 34,
  },
  {
    id: 'cozy-starry-terrace',
    title: 'Terraço das Estrelas',
    subtitle: 'Cobertores sobre o sofá externo observando o céu limpo.',
    category: 'cozy',
    imageUrl: null,
    sceneBackdrop: {
      gradient: 'linear-gradient(180deg, #090d1f 0%, #181c3a 55%, #271f33 100%)',
      glowColor: 'rgba(196, 181, 253, 0.3)',
      secondaryGlow: 'rgba(251, 191, 36, 0.24)',
      accentColor: '#ddd6fe',
      motif: 'city-balcony',
    },
    defaultEffect: 'stars',
    defaultOverlay: 34,
  },

  // ============================================================================
  // GÓTICO (20 opções — foco dark-academia, vitoriano, urbano e romântico)
  // ============================================================================
  {
    id: 'gothic-conservatory',
    title: 'Conservatório Vitoriano',
    subtitle: 'Cúpula de vidro e ferro negro banhada pelo luar prateado.',
    category: 'gothic',
    imageUrl: '/src/assets/images/bg_gothic_conservatory_1797625744710.jpg',
    defaultEffect: 'fireflies',
    defaultOverlay: 42,
  },
  {
    id: 'gothic-dark-study',
    title: 'Gabinete Dark Academia',
    subtitle: 'Poltrona de veludo vinho, livros antigos e chuva na janela alta.',
    category: 'gothic',
    imageUrl: '/src/assets/images/bg_gothic_dark_study_1797625744274.jpg',
    defaultEffect: 'rain',
    defaultOverlay: 42,
  },
  {
    id: 'gothic-neon-alley',
    title: 'Beco Noir Chuvoso',
    subtitle: 'Chuva sobre calçada molhada e reflexos em neon sombrio.',
    category: 'gothic',
    imageUrl: '/src/assets/images/bg_gothic_neon_alley_1797624165061.jpg',
    defaultEffect: 'rain',
    defaultOverlay: 42,
  },
  {
    id: 'gothic-cathedral',
    title: 'Catedral Gótica',
    subtitle: 'Rosácea iluminada pelo luar e velas silenciosas.',
    category: 'gothic',
    imageUrl: '/src/assets/images/bg_gothic_cathedral_1797623402614.jpg',
    defaultEffect: 'ash',
    defaultOverlay: 46,
  },
  {
    id: 'gothic-castle-storm',
    title: 'Castelo na Tempestade',
    subtitle: 'Silhueta sombria sob nuvens pesadas e clarões distantes.',
    category: 'gothic',
    imageUrl: '/src/assets/images/bg_gothic_castle_storm_1797624163368.jpg',
    defaultEffect: 'storm',
    defaultOverlay: 44,
  },
  {
    id: 'gothic-iron-balcony',
    title: 'Varanda de Ferro ao Luar',
    subtitle: 'Grades ornamentadas com rosas negras sob lua cheia prateada.',
    category: 'gothic',
    imageUrl: null,
    sceneBackdrop: {
      gradient: 'linear-gradient(170deg, #0b0c18 0%, #191a30 50%, #261425 100%)',
      glowColor: 'rgba(203, 213, 225, 0.28)',
      secondaryGlow: 'rgba(225, 29, 72, 0.22)',
      accentColor: '#e2e8f0',
      motif: 'iron-balcony',
    },
    defaultEffect: 'fog',
    defaultOverlay: 40,
  },
  {
    id: 'gothic-velvet-opera',
    title: 'Ópera de Veludo Carmesim',
    subtitle: 'Cortinas pesadas bordô, camarotes vazios e candelabro em brasa.',
    category: 'gothic',
    imageUrl: null,
    sceneBackdrop: {
      gradient: 'linear-gradient(165deg, #16070d 0%, #310c19 52%, #110b16 100%)',
      glowColor: 'rgba(225, 29, 72, 0.34)',
      secondaryGlow: 'rgba(251, 191, 36, 0.2)',
      accentColor: '#fb7185',
      motif: 'velvet-theater',
    },
    defaultEffect: 'ash',
    defaultOverlay: 42,
  },
  {
    id: 'gothic-clocktower',
    title: 'Torre do Relógio',
    subtitle: 'Engrenagens monumentais e mostrador luminoso na neblina.',
    category: 'gothic',
    imageUrl: null,
    sceneBackdrop: {
      gradient: 'linear-gradient(165deg, #0b0e17 0%, #1b2234 50%, #2a211b 100%)',
      glowColor: 'rgba(234, 179, 8, 0.28)',
      secondaryGlow: 'rgba(148, 163, 184, 0.2)',
      accentColor: '#eab308',
      motif: 'clocktower',
    },
    defaultEffect: 'fog',
    defaultOverlay: 42,
  },
  {
    id: 'gothic-black-roses',
    title: 'Orquidário das Rosas Negras',
    subtitle: 'Jardim noturno de pétalas escuras e orvalho violeta.',
    category: 'gothic',
    imageUrl: null,
    sceneBackdrop: {
      gradient: 'linear-gradient(165deg, #0d0816 0%, #211033 52%, #140f1c 100%)',
      glowColor: 'rgba(167, 139, 250, 0.3)',
      secondaryGlow: 'rgba(244, 63, 94, 0.2)',
      accentColor: '#c4b5fd',
      motif: 'greenhouse',
    },
    defaultEffect: 'fireflies',
    defaultOverlay: 40,
  },
  {
    id: 'gothic-mirror-gallery',
    title: 'Galeria dos Espelhos',
    subtitle: 'Molduras prateadas refletindo lua fria no assoalho escuro.',
    category: 'gothic',
    imageUrl: null,
    sceneBackdrop: {
      gradient: 'linear-gradient(165deg, #090b12 0%, #181d2b 52%, #12101a 100%)',
      glowColor: 'rgba(148, 163, 184, 0.32)',
      secondaryGlow: 'rgba(99, 102, 241, 0.22)',
      accentColor: '#cbd5e1',
      motif: 'mirror-hall',
    },
    defaultEffect: 'ash',
    defaultOverlay: 42,
  },
  {
    id: 'gothic-cypress-garden',
    title: 'Jardim dos Ciprestes',
    subtitle: 'Alameda silenciosa entre ciprestes altos e névoa azulada.',
    category: 'gothic',
    imageUrl: null,
    sceneBackdrop: {
      gradient: 'linear-gradient(175deg, #080d14 0%, #122129 52%, #0c1218 100%)',
      glowColor: 'rgba(125, 211, 252, 0.22)',
      secondaryGlow: 'rgba(16, 185, 129, 0.14)',
      accentColor: '#7dd3fc',
      motif: 'cypress-mist',
    },
    defaultEffect: 'fog',
    defaultOverlay: 40,
  },
  {
    id: 'gothic-loft-rain',
    title: 'Loft Gótico na Chuva',
    subtitle: 'Arcos industriais escuros, vinil tocando e tempestade na cidade.',
    category: 'gothic',
    imageUrl: null,
    sceneBackdrop: {
      gradient: 'linear-gradient(165deg, #0c0d14 0%, #1d1a29 50%, #24121d 100%)',
      glowColor: 'rgba(244, 63, 94, 0.24)',
      secondaryGlow: 'rgba(139, 92, 246, 0.24)',
      accentColor: '#f43f5e',
      motif: 'gothic-arch',
    },
    defaultEffect: 'storm',
    defaultOverlay: 40,
  },
  {
    id: 'gothic-midnight-station',
    title: 'Estação Vitoriana Vazia',
    subtitle: 'Arcos de ferro e vapor branco sob lampiões âmbar da plataforma.',
    category: 'gothic',
    imageUrl: null,
    sceneBackdrop: {
      gradient: 'linear-gradient(165deg, #0d1018 0%, #1d202b 52%, #291c18 100%)',
      glowColor: 'rgba(245, 158, 11, 0.28)',
      secondaryGlow: 'rgba(148, 163, 184, 0.2)',
      accentColor: '#fbbf24',
      motif: 'subway',
    },
    defaultEffect: 'fog',
    defaultOverlay: 42,
  },
  {
    id: 'gothic-occult-parlor',
    title: 'Salão do Oculto',
    subtitle: 'Velas altas em castiçais de latão e cortinas púrpuras.',
    category: 'gothic',
    imageUrl: null,
    sceneBackdrop: {
      gradient: 'linear-gradient(165deg, #120817 0%, #26102e 50%, #1f0d15 100%)',
      glowColor: 'rgba(192, 132, 252, 0.28)',
      secondaryGlow: 'rgba(251, 146, 60, 0.22)',
      accentColor: '#d8b4fe',
      motif: 'gothic-arch',
    },
    defaultEffect: 'embers',
    defaultOverlay: 42,
  },
  {
    id: 'gothic-crimson-library',
    title: 'Acervo Carmesim',
    subtitle: 'Estantes negras até o teto e abajur vermelho sobre manuscritos.',
    category: 'gothic',
    imageUrl: null,
    sceneBackdrop: {
      gradient: 'linear-gradient(160deg, #14080c 0%, #2c0e17 50%, #18131d 100%)',
      glowColor: 'rgba(239, 68, 68, 0.3)',
      secondaryGlow: 'rgba(245, 158, 11, 0.16)',
      accentColor: '#f87171',
      motif: 'rain-window',
    },
    defaultEffect: 'ash',
    defaultOverlay: 42,
  },
  {
    id: 'gothic-silver-observatory',
    title: 'Observatório Noturno',
    subtitle: 'Cúpula entreaberta para o céu violeta e mapas lunares.',
    category: 'gothic',
    imageUrl: null,
    sceneBackdrop: {
      gradient: 'linear-gradient(170deg, #090b1a 0%, #161b38 50%, #110f1f 100%)',
      glowColor: 'rgba(129, 140, 248, 0.32)',
      secondaryGlow: 'rgba(226, 232, 240, 0.22)',
      accentColor: '#a5b4fc',
      motif: 'clocktower',
    },
    defaultEffect: 'stars',
    defaultOverlay: 40,
  },
  {
    id: 'gothic-violin-salon',
    title: 'Conservatório de Cordas',
    subtitle: 'Palco vazio de madeira escura sob chuva forte na janela ogival.',
    category: 'gothic',
    imageUrl: null,
    sceneBackdrop: {
      gradient: 'linear-gradient(165deg, #110d12 0%, #26181f 52%, #141724 100%)',
      glowColor: 'rgba(251, 146, 60, 0.25)',
      secondaryGlow: 'rgba(168, 85, 247, 0.2)',
      accentColor: '#fdba74',
      motif: 'velvet-theater',
    },
    defaultEffect: 'rain',
    defaultOverlay: 42,
  },
  {
    id: 'gothic-rainy-catwalk',
    title: 'Passarela na Chuva Ácida',
    subtitle: 'Gótico urbano moderno com letreiros frios e asfalto espelhado.',
    category: 'gothic',
    imageUrl: null,
    sceneBackdrop: {
      gradient: 'linear-gradient(165deg, #090c14 0%, #151c2e 50%, #241023 100%)',
      glowColor: 'rgba(236, 72, 153, 0.28)',
      secondaryGlow: 'rgba(56, 189, 248, 0.24)',
      accentColor: '#f472b6',
      motif: 'city-balcony',
    },
    defaultEffect: 'rain',
    defaultOverlay: 40,
  },
  {
    id: 'gothic-misty-bridge',
    title: 'Ponte do Nevoeiro',
    subtitle: 'Lampiões pretos alinhados desaparecendo na névoa prateada.',
    category: 'gothic',
    imageUrl: null,
    sceneBackdrop: {
      gradient: 'linear-gradient(175deg, #0a0e14 0%, #18202c 52%, #101319 100%)',
      glowColor: 'rgba(226, 232, 240, 0.26)',
      secondaryGlow: 'rgba(251, 191, 36, 0.16)',
      accentColor: '#e2e8f0',
      motif: 'lake-pier',
    },
    defaultEffect: 'fog',
    defaultOverlay: 40,
  },
  {
    id: 'gothic-violet-chapel',
    title: 'Capela Violeta',
    subtitle: 'Vitrais roxos frios e cinzas suaves flutuando no silêncio.',
    category: 'gothic',
    imageUrl: null,
    sceneBackdrop: {
      gradient: 'linear-gradient(170deg, #0c0716 0%, #1f1136 52%, #100b1c 100%)',
      glowColor: 'rgba(139, 92, 246, 0.34)',
      secondaryGlow: 'rgba(236, 72, 153, 0.18)',
      accentColor: '#a78bfa',
      motif: 'gothic-arch',
    },
    defaultEffect: 'ash',
    defaultOverlay: 42,
  },

  // ============================================================================
  // HORROR GAME COZY VIBES (20 opções — Safe Rooms, Silent Hill, Diner, VHS)
  // ============================================================================
  {
    id: 'hcozy-save-room',
    title: 'Sala Segura da Máquina',
    subtitle: 'Luminária verde, máquina de escrever e chuva calma na persiana.',
    category: 'horror-cozy',
    imageUrl: '/src/assets/images/bg_horror_cozy_saveroom_1797625746094.jpg',
    defaultEffect: 'rain',
    defaultOverlay: 38,
  },
  {
    id: 'hcozy-foggy-diner',
    title: 'Lanchonete na Neblina',
    subtitle: 'Cabine vermelha quentinha diante do neon perdido no nevoeiro.',
    category: 'horror-cozy',
    imageUrl: '/src/assets/images/bg_horror_cozy_diner_1797625746296.jpg',
    defaultEffect: 'fog',
    defaultOverlay: 36,
  },
  {
    id: 'hcozy-neon-motel',
    title: 'Motel Neon na Chuva',
    subtitle: 'Placa rosa e ciano piscando devagar no estacionamento molhado.',
    category: 'horror-cozy',
    imageUrl: null,
    sceneBackdrop: {
      gradient: 'linear-gradient(165deg, #0e0c18 0%, #1e182e 50%, #1a212e 100%)',
      glowColor: 'rgba(244, 63, 94, 0.34)',
      secondaryGlow: 'rgba(45, 212, 191, 0.24)',
      accentColor: '#fb7185',
      motif: 'neon-motel',
    },
    defaultEffect: 'rain',
    defaultOverlay: 38,
  },
  {
    id: 'hcozy-hotel-corridor',
    title: 'Corredor de Hotel Anos 90',
    subtitle: 'Carpete geométrico antigo, arandelas mornas e silêncio absoluto.',
    category: 'horror-cozy',
    imageUrl: null,
    sceneBackdrop: {
      gradient: 'linear-gradient(170deg, #1a0f12 0%, #2e1819 52%, #191518 100%)',
      glowColor: 'rgba(245, 158, 11, 0.34)',
      secondaryGlow: 'rgba(225, 29, 72, 0.2)',
      accentColor: '#fbbf24',
      motif: 'hallway-doors',
    },
    defaultEffect: 'ash',
    defaultOverlay: 38,
  },
  {
    id: 'hcozy-lighthouse-cabin',
    title: 'Cabine do Farol',
    subtitle: 'Facho quente varrendo a névoa espessa do mar à meia-noite.',
    category: 'horror-cozy',
    imageUrl: null,
    sceneBackdrop: {
      gradient: 'linear-gradient(170deg, #07111a 0%, #122430 52%, #1d2126 100%)',
      glowColor: 'rgba(253, 224, 71, 0.34)',
      secondaryGlow: 'rgba(56, 189, 248, 0.2)',
      accentColor: '#fde047',
      motif: 'lighthouse',
    },
    defaultEffect: 'fog',
    defaultOverlay: 36,
  },
  {
    id: 'hcozy-firewatch-tower',
    title: 'Guarita Florestal',
    subtitle: 'Torre de madeira acima dos pinheiros cobertos de névoa fria.',
    category: 'horror-cozy',
    imageUrl: null,
    sceneBackdrop: {
      gradient: 'linear-gradient(175deg, #0a1418 0%, #182a2c 50%, #291c14 100%)',
      glowColor: 'rgba(251, 146, 60, 0.36)',
      secondaryGlow: 'rgba(94, 234, 212, 0.18)',
      accentColor: '#fb923c',
      motif: 'watchtower',
    },
    defaultEffect: 'fireflies',
    defaultOverlay: 36,
  },
  {
    id: 'hcozy-roadside-gas',
    title: 'Posto na Estrada Vazia',
    subtitle: 'Cobertura fluorescente solitária no meio da rodovia com névoa.',
    category: 'horror-cozy',
    imageUrl: null,
    sceneBackdrop: {
      gradient: 'linear-gradient(170deg, #0b1218 0%, #16232b 52%, #241918 100%)',
      glowColor: 'rgba(52, 211, 153, 0.28)',
      secondaryGlow: 'rgba(249, 115, 22, 0.28)',
      accentColor: '#6ee7b7',
      motif: 'diner-road',
    },
    defaultEffect: 'fog',
    defaultOverlay: 36,
  },
  {
    id: 'hcozy-vhs-control',
    title: 'Sala de Controle VHS',
    subtitle: 'Monitores CRT âmbar, fitas cassete e zumbido aconchegante.',
    category: 'horror-cozy',
    imageUrl: null,
    sceneBackdrop: {
      gradient: 'linear-gradient(165deg, #0a1114 0%, #132226 52%, #1c1914 100%)',
      glowColor: 'rgba(45, 212, 191, 0.28)',
      secondaryGlow: 'rgba(251, 191, 36, 0.26)',
      accentColor: '#5eead4',
      motif: 'crt-desk',
    },
    defaultEffect: 'stars',
    defaultOverlay: 38,
  },
  {
    id: 'hcozy-apt-302',
    title: 'Apartamento 302',
    subtitle: 'Luar passando pelas persianas entreabertas e rádio chiando baixo.',
    category: 'horror-cozy',
    imageUrl: null,
    sceneBackdrop: {
      gradient: 'linear-gradient(165deg, #0d111a 0%, #1b2230 52%, #241f1c 100%)',
      glowColor: 'rgba(148, 163, 184, 0.3)',
      secondaryGlow: 'rgba(245, 158, 11, 0.22)',
      accentColor: '#cbd5e1',
      motif: 'blinds-moon',
    },
    defaultEffect: 'rain',
    defaultOverlay: 38,
  },
  {
    id: 'hcozy-school-library',
    title: 'Biblioteca Escolar à Noite',
    subtitle: 'Relógio parado, luminárias verdes nas mesas e chuva lá fora.',
    category: 'horror-cozy',
    imageUrl: null,
    sceneBackdrop: {
      gradient: 'linear-gradient(165deg, #0a1513 0%, #142b24 52%, #1c1a16 100%)',
      glowColor: 'rgba(74, 222, 128, 0.26)',
      secondaryGlow: 'rgba(251, 191, 36, 0.24)',
      accentColor: '#86efac',
      motif: 'rain-window',
    },
    defaultEffect: 'rain',
    defaultOverlay: 38,
  },
  {
    id: 'hcozy-quiet-infirmary',
    title: 'Enfermaria Silenciosa',
    subtitle: 'Cortina semiaberta, abajur morno e tranquilidade estranhamente segura.',
    category: 'horror-cozy',
    imageUrl: null,
    sceneBackdrop: {
      gradient: 'linear-gradient(165deg, #0c161c 0%, #182b33 52%, #1c2224 100%)',
      glowColor: 'rgba(125, 211, 252, 0.24)',
      secondaryGlow: 'rgba(253, 224, 71, 0.2)',
      accentColor: '#bae6fd',
      motif: 'blinds-moon',
    },
    defaultEffect: 'fog',
    defaultOverlay: 38,
  },
  {
    id: 'hcozy-last-subway',
    title: 'Metrô da Última Linha',
    subtitle: 'Azulejos antigos, placa amarela e trem silencioso na plataforma.',
    category: 'horror-cozy',
    imageUrl: null,
    sceneBackdrop: {
      gradient: 'linear-gradient(165deg, #0c1117 0%, #1a232e 52%, #242119 100%)',
      glowColor: 'rgba(250, 204, 21, 0.3)',
      secondaryGlow: 'rgba(96, 165, 250, 0.2)',
      accentColor: '#facc15',
      motif: 'subway',
    },
    defaultEffect: 'fog',
    defaultOverlay: 38,
  },
  {
    id: 'hcozy-konbini-3am',
    title: 'Conveniência às 03:00',
    subtitle: 'Prateleiras iluminadas por néon frio contrastando com a neblina.',
    category: 'horror-cozy',
    imageUrl: null,
    sceneBackdrop: {
      gradient: 'linear-gradient(165deg, #0c1622 0%, #162a3d 52%, #1c2329 100%)',
      glowColor: 'rgba(56, 189, 248, 0.3)',
      secondaryGlow: 'rgba(251, 146, 60, 0.24)',
      accentColor: '#7dd3fc',
      motif: 'laundromat',
    },
    defaultEffect: 'fog',
    defaultOverlay: 34,
  },
  {
    id: 'hcozy-projector-room',
    title: 'Sala de Projeção Empoeirada',
    subtitle: 'Feixe trêmulo de película antiga iluminando poeira no ar.',
    category: 'horror-cozy',
    imageUrl: null,
    sceneBackdrop: {
      gradient: 'linear-gradient(165deg, #140f12 0%, #261b1f 52%, #121014 100%)',
      glowColor: 'rgba(253, 224, 71, 0.32)',
      secondaryGlow: 'rgba(244, 63, 94, 0.16)',
      accentColor: '#fde68a',
      motif: 'projector',
    },
    defaultEffect: 'ash',
    defaultOverlay: 38,
  },
  {
    id: 'hcozy-inn-reception',
    title: 'Recepção de Pensão Antiga',
    subtitle: 'Quadro de chaves de latão, sino de balcão e lâmpada acolhedora.',
    category: 'horror-cozy',
    imageUrl: null,
    sceneBackdrop: {
      gradient: 'linear-gradient(165deg, #19120e 0%, #2e2017 52%, #171316 100%)',
      glowColor: 'rgba(245, 158, 11, 0.35)',
      secondaryGlow: 'rgba(167, 139, 250, 0.14)',
      accentColor: '#fbbf24',
      motif: 'hallway-doors',
    },
    defaultEffect: 'embers',
    defaultOverlay: 38,
  },
  {
    id: 'hcozy-safe-greenhouse',
    title: 'Estufa Refúgio',
    subtitle: 'Ervas verdes crescendo sob vidro sujo na chuva sombria.',
    category: 'horror-cozy',
    imageUrl: null,
    sceneBackdrop: {
      gradient: 'linear-gradient(165deg, #0b1915 0%, #163026 52%, #131a1c 100%)',
      glowColor: 'rgba(52, 211, 153, 0.3)',
      secondaryGlow: 'rgba(251, 191, 36, 0.2)',
      accentColor: '#6ee7b7',
      motif: 'greenhouse',
    },
    defaultEffect: 'rain',
    defaultOverlay: 36,
  },
  {
    id: 'hcozy-ham-radio-attic',
    title: 'Sótão do Rádio Amador',
    subtitle: 'Frequências noturnas piscando em laranja sob telhado chuvoso.',
    category: 'horror-cozy',
    imageUrl: null,
    sceneBackdrop: {
      gradient: 'linear-gradient(165deg, #11131c 0%, #1e2130 52%, #291b16 100%)',
      glowColor: 'rgba(251, 146, 60, 0.32)',
      secondaryGlow: 'rgba(56, 189, 248, 0.2)',
      accentColor: '#fb923c',
      motif: 'crt-desk',
    },
    defaultEffect: 'rain',
    defaultOverlay: 38,
  },
  {
    id: 'hcozy-basement-laundry',
    title: 'Lavanderia do Subsolo',
    subtitle: 'Lâmpada quente sobre escada segura e som de chuva no ralo.',
    category: 'horror-cozy',
    imageUrl: null,
    sceneBackdrop: {
      gradient: 'linear-gradient(165deg, #0d161b 0%, #1a2830 52%, #241f18 100%)',
      glowColor: 'rgba(250, 204, 21, 0.26)',
      secondaryGlow: 'rgba(45, 212, 191, 0.22)',
      accentColor: '#fde047',
      motif: 'laundromat',
    },
    defaultEffect: 'fog',
    defaultOverlay: 38,
  },
  {
    id: 'hcozy-nightwatch-cabin',
    title: 'Cabana do Vigia Noturno',
    subtitle: 'Lanterna na varanda diante dos pinheiros e névoa espessa.',
    category: 'horror-cozy',
    imageUrl: null,
    sceneBackdrop: {
      gradient: 'linear-gradient(170deg, #0a1414 0%, #162624 52%, #241a14 100%)',
      glowColor: 'rgba(245, 158, 11, 0.34)',
      secondaryGlow: 'rgba(110, 231, 183, 0.16)',
      accentColor: '#fbbf24',
      motif: 'watchtower',
    },
    defaultEffect: 'fog',
    defaultOverlay: 38,
  },
  {
    id: 'hcozy-silent-lake-pier',
    title: 'Píer do Lago Silencioso',
    subtitle: 'Lanterna pendurada na neblina branca sem fim sobre a água.',
    category: 'horror-cozy',
    imageUrl: null,
    sceneBackdrop: {
      gradient: 'linear-gradient(180deg, #0b1116 0%, #19242c 52%, #11181e 100%)',
      glowColor: 'rgba(203, 213, 225, 0.28)',
      secondaryGlow: 'rgba(251, 191, 36, 0.24)',
      accentColor: '#e2e8f0',
      motif: 'lake-pier',
    },
    defaultEffect: 'fog',
    defaultOverlay: 36,
  },

  // ============================================================================
  // TERROR & MÍSTICO (Existentes preservados)
  // ============================================================================
  {
    id: 'horror-ghost-ship',
    title: 'Navio Fantasma',
    subtitle: 'Galeão perdido na névoa do oceano ao luar.',
    category: 'horror',
    imageUrl: '/src/assets/images/bg_horror_ghost_ship_1797624163934.jpg',
    defaultEffect: 'fog',
    defaultOverlay: 42,
  },
  {
    id: 'horror-forest',
    title: 'Floresta Sombria',
    subtitle: 'Névoa densa e uma lanterna solitária na escuridão.',
    category: 'horror',
    imageUrl: '/src/assets/images/bg_horror_foggy_forest_1797623403088.jpg',
    defaultEffect: 'fog',
    defaultOverlay: 44,
  },
  {
    id: 'horror-victorian',
    title: 'Corredor Vitoriano',
    subtitle: 'Mansão abandonada banhada por luar gelado.',
    category: 'horror',
    imageUrl: '/src/assets/images/bg_horror_victorian_hall_1797623404158.jpg',
    defaultEffect: 'ash',
    defaultOverlay: 46,
  },
  {
    id: 'horror-chapel',
    title: 'Capela da Fita',
    subtitle: 'Corredor iluminado por velas sob suspense contínuo.',
    category: 'horror',
    imageUrl: '/src/assets/images/slasher_chapel_banner_1797621861328.jpg',
    defaultEffect: 'embers',
    defaultOverlay: 46,
  },
  {
    id: 'mystic-crystal-cave',
    title: 'Caverna de Cristal',
    subtitle: 'Lago subterrâneo refletindo cristais mágicos.',
    category: 'mystic',
    imageUrl: '/src/assets/images/bg_mystic_crystal_cave_1797624163830.jpg',
    defaultEffect: 'magic',
    defaultOverlay: 40,
  },
  {
    id: 'mystic-moon-forest',
    title: 'Bosque do Luar',
    subtitle: 'Arco antigo iluminado pela lua e vagalumes.',
    category: 'mystic',
    imageUrl: '/src/assets/images/bg_mystic_moon_forest_1797624163882.jpg',
    defaultEffect: 'fireflies',
    defaultOverlay: 38,
  },
  {
    id: 'mystic-library',
    title: 'Biblioteca Celestial',
    subtitle: 'Constelações e poeira estelar sobre tomos antigos.',
    category: 'mystic',
    imageUrl: '/src/assets/images/bg_celestial_library_1797623404335.jpg',
    defaultEffect: 'stars',
    defaultOverlay: 44,
  },
];

export type PersonalBackgroundMode = 'table' | 'preset' | 'upload' | 'none';

export interface PersonalBackgroundSettings {
  mode: PersonalBackgroundMode;
  presetId: string | null;
  customImageUrl: string | null;
  overlay: number; // 10..88 darkness over wallpaper
  effect: AmbientEffectId;
  panelOpacity: number; // 25..100 glass card opacity so wallpaper shows behind messages
  bgBlur: number; // 0..16 px blur on wallpaper image
  bgBrightness: number; // 55..130 % brightness
  animationIntensity: AnimationIntensity;
  fontScale: FontScaleId;
  personalAccent: string | null; // local-only accent override hex
}

export const DEFAULT_PERSONAL_BG: PersonalBackgroundSettings = {
  mode: 'preset',
  presetId: 'cozy-rainy-bedroom',
  customImageUrl: null,
  overlay: 36,
  effect: 'rain',
  panelOpacity: 66,
  bgBlur: 0,
  bgBrightness: 100,
  animationIntensity: 'vivid',
  fontScale: 'md',
  personalAccent: null,
};

const STORAGE_KEY = 'rpg_personal_bg_v2';
const LEGACY_STORAGE_KEY = 'rpg_personal_bg_v1';

const VALID_EFFECTS = new Set<AmbientEffectId>([
  'none',
  'embers',
  'fireflies',
  'fog',
  'rain',
  'storm',
  'snow',
  'magic',
  'stars',
  'ash',
]);

const VALID_MODES = new Set<PersonalBackgroundMode>([
  'table',
  'preset',
  'upload',
  'none',
]);

const VALID_INTENSITY = new Set<AnimationIntensity>(['soft', 'normal', 'vivid']);
const VALID_FONT_SCALES = new Set<FontScaleId>(['sm', 'md', 'lg', 'xl']);

function clampInt(val: unknown, fallback: number, min: number, max: number): number {
  const num = Number(val);
  if (!Number.isFinite(num)) return fallback;
  return Math.min(max, Math.max(min, Math.round(num)));
}

export function getBackgroundPresetById(id: string | null): BackgroundPreset | null {
  if (!id) return null;
  return GAME_BACKGROUNDS.find((bg) => bg.id === id) ?? null;
}

export function getBackgroundPresetByUrl(url: string | null): BackgroundPreset | null {
  if (!url) return null;
  return GAME_BACKGROUNDS.find((bg) => bg.imageUrl === url) ?? null;
}

export function loadPersonalBackground(): PersonalBackgroundSettings {
  try {
    const raw =
      window.localStorage.getItem(STORAGE_KEY) ??
      window.localStorage.getItem(LEGACY_STORAGE_KEY);
    if (!raw) return DEFAULT_PERSONAL_BG;
    const parsed = JSON.parse(raw) as Partial<PersonalBackgroundSettings>;
    const mode = VALID_MODES.has(parsed.mode as PersonalBackgroundMode)
      ? (parsed.mode as PersonalBackgroundMode)
      : 'preset';
    const effect = VALID_EFFECTS.has(parsed.effect as AmbientEffectId)
      ? (parsed.effect as AmbientEffectId)
      : 'embers';
    const customImageUrl =
      typeof parsed.customImageUrl === 'string' &&
      (parsed.customImageUrl.startsWith('data:image/') ||
        parsed.customImageUrl.startsWith('/src/assets/images/'))
        ? parsed.customImageUrl
        : null;
    const presetId =
      typeof parsed.presetId === 'string' && getBackgroundPresetById(parsed.presetId)
        ? parsed.presetId
        : null;
    const personalAccent =
      typeof parsed.personalAccent === 'string' &&
      /^#[0-9a-fA-F]{6}$/.test(parsed.personalAccent)
        ? parsed.personalAccent
        : null;

    return {
      mode:
        mode === 'preset' && !presetId
          ? 'preset'
          : mode === 'upload' && !customImageUrl
            ? 'table'
            : mode,
      presetId: presetId ?? DEFAULT_PERSONAL_BG.presetId,
      customImageUrl,
      overlay: clampInt(parsed.overlay, 38, 10, 88),
      effect,
      panelOpacity: clampInt(parsed.panelOpacity, 66, 22, 100),
      bgBlur: clampInt(parsed.bgBlur, 0, 0, 16),
      bgBrightness: clampInt(parsed.bgBrightness, 100, 55, 130),
      animationIntensity: VALID_INTENSITY.has(parsed.animationIntensity as AnimationIntensity)
        ? (parsed.animationIntensity as AnimationIntensity)
        : 'vivid',
      fontScale: VALID_FONT_SCALES.has(parsed.fontScale as FontScaleId)
        ? (parsed.fontScale as FontScaleId)
        : 'md',
      personalAccent,
    };
  } catch {
    return DEFAULT_PERSONAL_BG;
  }
}

export function savePersonalBackground(settings: PersonalBackgroundSettings): boolean {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
    return true;
  } catch {
    return false;
  }
}

function contrastForHex(hex: string): string {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return '#ffffff';
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  const yiq = (r * 299 + g * 587 + b * 114) / 1000;
  return yiq >= 150 ? '#0b0d11' : '#ffffff';
}

function hexAlpha(hex: string, alpha: number): string {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return `rgba(245, 158, 11, ${alpha})`;
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

export function applyPersonalVisuals(
  settings: PersonalBackgroundSettings,
  hasActiveBg: boolean,
): void {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  if (hasActiveBg) {
    root.setAttribute('data-has-bg', 'true');
  } else {
    root.removeAttribute('data-has-bg');
  }
  root.style.setProperty('--panel-opacity', `${settings.panelOpacity}%`);
  root.style.setProperty('--panel-inset-opacity', `${Math.max(18, settings.panelOpacity - 12)}%`);
  root.style.setProperty('--panel-blur', `${hasActiveBg ? Math.max(4, Math.min(16, Math.round(settings.bgBlur + 6))) : 0}px`);

  const scaleMeta =
    FONT_SCALE_OPTIONS.find((s) => s.id === settings.fontScale) ?? FONT_SCALE_OPTIONS[1];
  root.style.fontSize = `${Math.round(scaleMeta.factor * 100)}%`;

  if (settings.personalAccent) {
    root.style.setProperty('--personal-accent', settings.personalAccent);
    root.style.setProperty('--theme-accent', settings.personalAccent);
    root.style.setProperty('--theme-accent-contrast', contrastForHex(settings.personalAccent));
    root.style.setProperty('--theme-accent-soft', hexAlpha(settings.personalAccent, 0.22));
    root.style.setProperty('--theme-accent-text', settings.personalAccent);
  } else {
    root.style.removeProperty('--personal-accent');
  }
}

export interface EffectiveBackground {
  imageUrl: string | null;
  imageFilter?: string;
  sceneBackdrop?: SceneBackdrop | null;
  overlay: number;
  effect: AmbientEffectId;
  label: string;
}

export function resolveEffectiveBackground(
  personal: PersonalBackgroundSettings,
  tableBgImage: string | null,
  tableBgOverlay: number,
  defaultPresetId?: string,
): EffectiveBackground {
  if (personal.mode === 'none') {
    return {
      imageUrl: null,
      sceneBackdrop: null,
      overlay: personal.overlay,
      effect: personal.effect,
      label: personal.effect === 'none' ? 'Sem fundo' : 'Efeito animado',
    };
  }

  if (personal.mode === 'preset') {
    const preset = getBackgroundPresetById(personal.presetId);
    if (preset) {
      return {
        imageUrl: preset.imageUrl,
        imageFilter: preset.imageFilter,
        sceneBackdrop: preset.sceneBackdrop ?? null,
        overlay: personal.overlay,
        effect: personal.effect,
        label: preset.title,
      };
    }
  }

  if (personal.mode === 'upload' && personal.customImageUrl) {
    return {
      imageUrl: personal.customImageUrl,
      sceneBackdrop: null,
      overlay: personal.overlay,
      effect: personal.effect,
      label: 'Foto pessoal',
    };
  }

  if (tableBgImage) {
    const matched = getBackgroundPresetByUrl(tableBgImage);
    return {
      imageUrl: tableBgImage,
      imageFilter: matched?.imageFilter,
      sceneBackdrop: matched?.sceneBackdrop ?? null,
      overlay: clampInt(tableBgOverlay, 48, 10, 88),
      effect: matched ? matched.defaultEffect : personal.effect,
      label: matched ? matched.title : 'Fundo da mesa',
    };
  }

  if (defaultPresetId) {
    const fallback = getBackgroundPresetById(defaultPresetId);
    if (fallback) {
      return {
        imageUrl: fallback.imageUrl,
        imageFilter: fallback.imageFilter,
        sceneBackdrop: fallback.sceneBackdrop ?? null,
        overlay: fallback.defaultOverlay,
        effect: fallback.defaultEffect,
        label: fallback.title,
      };
    }
  }

  return {
    imageUrl: null,
    sceneBackdrop: null,
    overlay: clampInt(tableBgOverlay, 48, 10, 88),
    effect: personal.effect,
    label: 'Padrão do tema',
  };
}

export interface GlobalUniverseBgOverride {
  mode?: 'default' | 'preset' | 'upload' | 'url';
  presetId?: string;
  imageUrl?: string;
  overlay?: number;
  customLabel?: string;
}

export function resolveEffectiveBackgroundWithGlobal(
  personal: PersonalBackgroundSettings,
  tableBgImage: string | null,
  tableBgOverlay: number,
  defaultPresetId?: string,
  globalOverride?: GlobalUniverseBgOverride | null,
): EffectiveBackground {
  if (globalOverride && globalOverride.mode === 'preset' && globalOverride.presetId) {
    const preset = getBackgroundPresetById(globalOverride.presetId);
    if (preset) {
      return {
        imageUrl: preset.imageUrl,
        imageFilter: preset.imageFilter,
        sceneBackdrop: preset.sceneBackdrop ?? null,
        overlay: clampInt(globalOverride.overlay ?? preset.defaultOverlay, 50, 20, 90),
        effect: personal.effect !== 'none' ? personal.effect : preset.defaultEffect,
        label: preset.title,
      };
    }
  }
  if (
    globalOverride &&
    (globalOverride.mode === 'upload' || globalOverride.mode === 'url') &&
    globalOverride.imageUrl
  ) {
    return {
      imageUrl: globalOverride.imageUrl,
      sceneBackdrop: null,
      overlay: clampInt(globalOverride.overlay ?? 50, 50, 20, 90),
      effect: personal.effect,
      label: globalOverride.customLabel || 'Fundo global',
    };
  }
  return resolveEffectiveBackground(personal, tableBgImage, tableBgOverlay, defaultPresetId);
}
