export type PersonalFontId =
  | 'theme'
  | 'gothic'
  | 'literary'
  | 'modern'
  | 'cozy'
  | 'retro';

export interface FontPresetMeta {
  id: PersonalFontId;
  label: string;
  description: string;
  displayStack: string | null;
  bodyStack: string | null;
  sampleTitle: string;
}

export const FONT_PRESETS: FontPresetMeta[] = [
  {
    id: 'theme',
    label: 'Padrão do tema',
    description: 'Usa as fontes originais da mesa.',
    displayStack: null,
    bodyStack: null,
    sampleTitle: 'Lâmina da Noite',
  },
  {
    id: 'gothic',
    label: 'Gótico Clássico',
    description: 'Títulos dramáticos e leitura refinada.',
    displayStack: '"Cinzel", Georgia, serif',
    bodyStack: '"Cormorant Garamond", Georgia, serif',
    sampleTitle: 'Catedral das Sombras',
  },
  {
    id: 'literary',
    label: 'Livro Antigo',
    description: 'Elegante e confortável para histórias.',
    displayStack: '"Lora", Georgia, serif',
    bodyStack: '"Lora", Georgia, serif',
    sampleTitle: 'Crônicas do Reino',
  },
  {
    id: 'modern',
    label: 'Moderno & Limpo',
    description: 'Visual geométrico e leitura nítida.',
    displayStack: '"Space Grotesk", system-ui, sans-serif',
    bodyStack: '"DM Sans", system-ui, sans-serif',
    sampleTitle: 'Operação Eclipse',
  },
  {
    id: 'cozy',
    label: 'Manuscrito Cozy',
    description: 'Traço acolhedor de diário de viagem.',
    displayStack: '"Patrick Hand", "DM Sans", cursive',
    bodyStack: '"DM Sans", system-ui, sans-serif',
    sampleTitle: 'Diário da Fogueira',
  },
  {
    id: 'retro',
    label: 'Fita / Terror',
    description: 'Clima retrô de arquivo e suspense.',
    displayStack: '"VT323", "JetBrains Mono", monospace',
    bodyStack: '"DM Sans", system-ui, sans-serif',
    sampleTitle: 'ARQUIVO 1999',
  },
];

const FONT_STORAGE_KEY = 'rpg_personal_font_v1';

export function loadPersonalFont(): PersonalFontId {
  try {
    const raw = window.localStorage.getItem(FONT_STORAGE_KEY) as PersonalFontId | null;
    if (raw && FONT_PRESETS.some((p) => p.id === raw)) {
      return raw;
    }
  } catch {
    // ignore storage errors
  }
  return 'theme';
}

export function savePersonalFont(fontId: PersonalFontId): void {
  try {
    window.localStorage.setItem(FONT_STORAGE_KEY, fontId);
  } catch {
    // ignore storage errors
  }
}

export function applyPersonalFont(fontId: PersonalFontId): void {
  const root = document.documentElement;
  const preset = FONT_PRESETS.find((p) => p.id === fontId);
  if (!preset || preset.id === 'theme' || !preset.displayStack || !preset.bodyStack) {
    root.style.removeProperty('--theme-font-display');
    root.style.removeProperty('--theme-font-sans');
    return;
  }
  root.style.setProperty('--theme-font-display', preset.displayStack);
  root.style.setProperty('--theme-font-sans', preset.bodyStack);
}
