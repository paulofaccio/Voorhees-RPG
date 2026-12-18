import { ComponentType, useState } from 'react';
import {
  Backpack,
  BookOpen,
  Church,
  Compass,
  Cross,
  Crown,
  Eye,
  Flame,
  FlaskConical,
  Gem,
  Ghost,
  Heart,
  KeyRound,
  Leaf,
  Moon,
  ScrollText,
  Shield,
  Skull,
  Sword,
  Wand2,
  Zap,
} from 'lucide-react';
import { ItemVisualType, RpgIconId } from '../types/character';

interface IconDefinition {
  id: RpgIconId;
  label: string;
  Icon: ComponentType<{ className?: string; strokeWidth?: number }>;
}

export interface GameGalleryAsset {
  id: string;
  label: string;
  url: string;
  defaultIcon: RpgIconId;
}

export const GAME_GALLERY: GameGalleryAsset[] = [
  {
    id: 'rosario-vela',
    label: 'Rosário e Vela',
    url: '/src/assets/images/item_rosario_vela_1797621861765.jpg',
    defaultIcon: 'cross',
  },
  {
    id: 'diario-capela',
    label: 'Diário da Capela',
    url: '/src/assets/images/item_diario_capela_1797621861813.jpg',
    defaultIcon: 'book',
  },
  {
    id: 'veu-sombrio',
    label: 'Véu Sombrio',
    url: '/src/assets/images/item_veu_sombrio_1797621863101.jpg',
    defaultIcon: 'ghost',
  },
  {
    id: 'halo-carmesim',
    label: 'Halo Carmesim',
    url: '/src/assets/images/spell_halo_carmesim_1797621862828.jpg',
    defaultIcon: 'church',
  },
  {
    id: 'capela-vhs',
    label: 'Capela VHS',
    url: '/src/assets/images/slasher_chapel_banner_1797621861328.jpg',
    defaultIcon: 'eye',
  },
];

export const RPG_ICONS: IconDefinition[] = [
  { id: 'cross', label: 'Cruz', Icon: Cross },
  { id: 'church', label: 'Capela', Icon: Church },
  { id: 'ghost', label: 'Fantasma', Icon: Ghost },
  { id: 'eye', label: 'Olho', Icon: Eye },
  { id: 'key', label: 'Chave', Icon: KeyRound },
  { id: 'skull', label: 'Crânio', Icon: Skull },
  { id: 'sword', label: 'Espada', Icon: Sword },
  { id: 'shield', label: 'Escudo', Icon: Shield },
  { id: 'potion', label: 'Poção', Icon: FlaskConical },
  { id: 'scroll', label: 'Pergaminho', Icon: ScrollText },
  { id: 'flame', label: 'Fogo', Icon: Flame },
  { id: 'zap', label: 'Raio', Icon: Zap },
  { id: 'gem', label: 'Gema', Icon: Gem },
  { id: 'book', label: 'Grimório', Icon: BookOpen },
  { id: 'wand', label: 'Varinha', Icon: Wand2 },
  { id: 'moon', label: 'Lua', Icon: Moon },
  { id: 'leaf', label: 'Erva', Icon: Leaf },
  { id: 'compass', label: 'Bússola', Icon: Compass },
  { id: 'heart', label: 'Coração', Icon: Heart },
  { id: 'backpack', label: 'Mochila', Icon: Backpack },
  { id: 'crown', label: 'Coroa', Icon: Crown },
];

const ICON_MAP: Record<
  RpgIconId,
  ComponentType<{ className?: string; strokeWidth?: number }>
> = RPG_ICONS.reduce(
  (acc, entry) => {
    acc[entry.id] = entry.Icon;
    return acc;
  },
  {} as Record<RpgIconId, ComponentType<{ className?: string; strokeWidth?: number }>>,
);

export function getRpgIcon(id: RpgIconId) {
  return ICON_MAP[id] ?? Backpack;
}

interface VisualThumbnailProps {
  visualType: ItemVisualType;
  icon: RpgIconId;
  photoDataUrl: string | null;
  alt: string;
  sizeClass?: string;
}

export function VisualThumbnail({
  visualType,
  icon,
  photoDataUrl,
  alt,
  sizeClass = 'h-12 w-12',
}: VisualThumbnailProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const Icon = getRpgIcon(icon);
  const showPhoto =
    visualType === 'photo' && !!photoDataUrl && failedSrc !== photoDataUrl;

  if (showPhoto) {
    return (
      <div
        className={`${sizeClass} shrink-0 overflow-hidden rounded-[var(--theme-radius-sm)] border`}
        style={{
          borderColor: 'var(--theme-border)',
          backgroundColor: 'var(--theme-surface-inset)',
        }}
      >
        <img
          src={photoDataUrl}
          alt={alt}
          referrerPolicy="no-referrer"
          onError={() => setFailedSrc(photoDataUrl)}
          className="h-full w-full object-cover"
        />
      </div>
    );
  }

  return (
    <span
      aria-hidden="true"
      className={`${sizeClass} flex shrink-0 items-center justify-center rounded-[var(--theme-radius-sm)] border`}
      style={{
        backgroundColor: 'var(--theme-accent-soft)',
        borderColor: 'var(--theme-divider)',
        color: 'var(--theme-accent-text)',
      }}
    >
      <Icon className="h-5 w-5" strokeWidth={2} />
    </span>
  );
}

/**
 * Compresses an uploaded image file to a small JPEG data URL (max 256px)
 * so user photos persist reliably inside localStorage.
 */
export function compressImageFile(
  file: File,
  maxDim = 256,
  quality = 0.72,
): Promise<string> {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith('image/')) {
      reject(new Error('Selecione um arquivo de imagem válido.'));
      return;
    }

    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Não foi possível ler a imagem.'));
    reader.onload = () => {
      const result = reader.result;
      if (typeof result !== 'string') {
        reject(new Error('Formato de imagem inválido.'));
        return;
      }

      const img = new Image();
      img.onerror = () => reject(new Error('Não foi possível processar a imagem.'));
      img.onload = () => {
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          if (width > height) {
            height = Math.round((height * maxDim) / width);
            width = maxDim;
          } else {
            width = Math.round((width * maxDim) / height);
            height = maxDim;
          }
        }

        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, width);
        canvas.height = Math.max(1, height);
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(result);
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        try {
          resolve(canvas.toDataURL('image/jpeg', quality));
        } catch {
          resolve(result);
        }
      };
      img.src = result;
    };
    reader.readAsDataURL(file);
  });
}
