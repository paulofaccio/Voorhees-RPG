import { ChangeEvent, FormEvent, useEffect, useState } from 'react';
import {
  Backpack,
  Gem,
  ImagePlus,
  Minus,
  Pencil,
  Plus,
  Trash2,
  Wand2,
  X,
} from 'lucide-react';
import {
  InventoryItem,
  ItemVisualType,
  RpgIconId,
  SpellItem,
  calculateTotalWeight,
  clamp,
  clampWeight,
  formatWeight,
} from '../types/character';
import {
  GAME_GALLERY,
  RPG_ICONS,
  VisualThumbnail,
  compressImageFile,
} from './IconLibrary';

type ActiveTab = 'items' | 'spells';

interface InventoryPanelProps {
  items: InventoryItem[];
  spells: SpellItem[];
  maxWeight: number;
  manaCurrent: number;
  manaMax: number;
  showMana?: boolean;
  readOnly?: boolean;
  onChangeMaxWeight: (next: number) => void;
  onSaveItem: (item: Omit<InventoryItem, 'id'>, editId?: string) => void;
  onUpdateQuantity: (id: string, nextQuantity: number) => void;
  onRemoveItem: (id: string) => void;
  onSaveSpell: (spell: Omit<SpellItem, 'id'>, editId?: string) => void;
  onCastSpell: (spell: SpellItem) => void;
  onRemoveSpell: (id: string) => void;
}

function getWeightVisuals(ratio: number) {
  if (ratio > 1) return { label: 'Sobrecarregado', colorVar: 'var(--hp-low)' };
  if (ratio > 0.8) return { label: 'Pesado', colorVar: 'var(--hunger-good)' };
  if (ratio > 0.5) return { label: 'Moderado', colorVar: 'var(--stamina-mid)' };
  return { label: 'Leve', colorVar: 'var(--hp-good)' };
}

export function InventoryPanel({
  items,
  spells,
  maxWeight,
  manaCurrent,
  manaMax,
  showMana = true,
  readOnly = false,
  onChangeMaxWeight,
  onSaveItem,
  onUpdateQuantity,
  onRemoveItem,
  onSaveSpell,
  onCastSpell,
  onRemoveSpell,
}: InventoryPanelProps) {
  const [activeTab, setActiveTab] = useState<ActiveTab>('items');
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  // Shared form fields
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [visualType, setVisualType] = useState<ItemVisualType>('icon');
  const [showGallery, setShowGallery] = useState(false);
  const [icon, setIcon] = useState<RpgIconId>('sword');
  const [photoDataUrl, setPhotoDataUrl] = useState<string | null>(null);
  const [photoLoading, setPhotoLoading] = useState(false);

  // Item-specific fields
  const [qty, setQty] = useState('1');
  const [weight, setWeight] = useState('0');

  // Spell-specific field
  const [manaCost, setManaCost] = useState('3');

  const [formError, setFormError] = useState<string | null>(null);

  const [maxWeightDraft, setMaxWeightDraft] = useState(String(maxWeight));
  const [editingMaxWeight, setEditingMaxWeight] = useState(false);
  const [confirmRemoveId, setConfirmRemoveId] = useState<string | null>(null);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  useEffect(() => {
    if (!editingMaxWeight) setMaxWeightDraft(String(maxWeight));
  }, [maxWeight, editingMaxWeight]);

  const totalWeight = calculateTotalWeight(items);
  const safeMaxWeight = Math.max(1, maxWeight);
  const rawRatio = totalWeight / safeMaxWeight;
  const clampedScale = Math.min(Math.max(rawRatio, 0), 1);
  const percent = Math.round(rawRatio * 100);
  const weightVisuals = getWeightVisuals(rawRatio);
  const totalUnits = items.reduce((sum, item) => sum + item.quantity, 0);

  const resetForm = () => {
    setEditingId(null);
    setName('');
    setDescription('');
    setVisualType('icon');
    setShowGallery(false);
    setIcon(activeTab === 'items' ? 'sword' : 'flame');
    setPhotoDataUrl(null);
    setQty('1');
    setWeight('0');
    setManaCost('3');
    setFormError(null);
  };

  const openCreateForm = (tab: ActiveTab = activeTab) => {
    setActiveTab(tab);
    setEditingId(null);
    setName('');
    setDescription('');
    setVisualType('icon');
    setIcon(tab === 'items' ? 'sword' : 'flame');
    setPhotoDataUrl(null);
    setQty('1');
    setWeight('0');
    setManaCost('3');
    setFormError(null);
    setShowForm(true);
  };

  const openEditItem = (item: InventoryItem) => {
    setActiveTab('items');
    setEditingId(item.id);
    setName(item.name);
    setDescription(item.description);
    setVisualType(item.visualType);
    setIcon(item.icon);
    setPhotoDataUrl(item.photoDataUrl);
    setQty(String(item.quantity));
    setWeight(String(item.weight));
    setFormError(null);
    setShowForm(true);
  };

  const openEditSpell = (spell: SpellItem) => {
    setActiveTab('spells');
    setEditingId(spell.id);
    setName(spell.name);
    setDescription(spell.description);
    setVisualType(spell.visualType);
    setIcon(spell.icon);
    setPhotoDataUrl(spell.photoDataUrl);
    setManaCost(String(spell.manaCost));
    setFormError(null);
    setShowForm(true);
  };

  const switchTab = (tab: ActiveTab) => {
    setActiveTab(tab);
    setConfirmRemoveId(null);
    setShowForm(false);
    resetForm();
  };

  const handlePhotoSelect = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setPhotoLoading(true);
    setFormError(null);
    try {
      const compressed = await compressImageFile(file);
      setPhotoDataUrl(compressed);
      setVisualType('photo');
    } catch (err) {
      setFormError(
        err instanceof Error ? err.message : 'Erro ao carregar a foto.',
      );
    } finally {
      setPhotoLoading(false);
      e.target.value = '';
    }
  };

  const commitMaxWeight = () => {
    setEditingMaxWeight(false);
    const parsed = parseFloat(maxWeightDraft.replace(',', '.'));
    if (Number.isNaN(parsed)) {
      setMaxWeightDraft(String(maxWeight));
      return;
    }
    const clamped = clampWeight(parsed, 1, 9999);
    onChangeMaxWeight(clamped);
    setMaxWeightDraft(String(clamped));
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) {
      setFormError(
        activeTab === 'items'
          ? 'Digite o nome do item.'
          : 'Digite o nome da magia.',
      );
      return;
    }

    const finalVisualType: ItemVisualType =
      visualType === 'photo' && photoDataUrl ? 'photo' : 'icon';

    if (activeTab === 'items') {
      const parsedQty = parseInt(qty, 10);
      const safeQty = Number.isNaN(parsedQty) ? 1 : clamp(parsedQty, 1, 999);
      const parsedWeight = parseFloat(weight.replace(',', '.'));
      const safeWeight = Number.isNaN(parsedWeight)
        ? 0
        : clampWeight(parsedWeight, 0, 9999);

      onSaveItem(
        {
          name: trimmed,
          quantity: safeQty,
          weight: safeWeight,
          description: description.trim(),
          visualType: finalVisualType,
          icon,
          photoDataUrl: finalVisualType === 'photo' ? photoDataUrl : null,
        },
        editingId ?? undefined,
      );
    } else {
      const parsedCost = parseInt(manaCost, 10);
      const safeCost = Number.isNaN(parsedCost) ? 0 : clamp(parsedCost, 0, 999);

      onSaveSpell(
        {
          name: trimmed,
          manaCost: safeCost,
          description: description.trim(),
          visualType: finalVisualType,
          icon,
          photoDataUrl: finalVisualType === 'photo' ? photoDataUrl : null,
        },
        editingId ?? undefined,
      );
    }

    setShowForm(false);
    resetForm();
  };

  return (
    <section
      aria-label="Inventário e Magias"
      className="theme-card p-5 sm:p-6 transition-colors duration-200"
    >
      {/* Header with Segmented Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div
          className="theme-card-inset inline-flex items-center gap-1 p-1"
          role="tablist"
          aria-label="Alternar entre Itens e Magias"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'items'}
            onClick={() => switchTab('items')}
            className="touch-btn flex h-10 items-center gap-2 rounded-[var(--theme-radius-sm)] px-3.5 text-sm font-semibold whitespace-nowrap transition-colors"
            style={
              activeTab === 'items'
                ? {
                    backgroundColor: 'var(--theme-accent)',
                    color: 'var(--theme-accent-contrast)',
                  }
                : { color: 'var(--theme-text-muted)' }
            }
          >
            <Backpack className="h-4 w-4" aria-hidden="true" />
            <span>Itens ({items.length})</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'spells'}
            onClick={() => switchTab('spells')}
            className="touch-btn flex h-10 items-center gap-2 rounded-[var(--theme-radius-sm)] px-3.5 text-sm font-semibold whitespace-nowrap transition-colors"
            style={
              activeTab === 'spells'
                ? {
                    backgroundColor: 'var(--theme-accent)',
                    color: 'var(--theme-accent-contrast)',
                  }
                : { color: 'var(--theme-text-muted)' }
            }
          >
            <Wand2 className="h-4 w-4" aria-hidden="true" />
            <span>Magias ({spells.length})</span>
          </button>
        </div>

        {!readOnly && (
          <button
            type="button"
            onClick={() => {
              if (showForm) {
                setShowForm(false);
                resetForm();
              } else {
                openCreateForm(activeTab);
              }
            }}
            className="touch-btn theme-btn-ghost flex h-11 items-center gap-1.5 px-3.5 text-sm font-semibold whitespace-nowrap transition-transform active:scale-[0.97]"
          >
            {showForm ? (
              <>
                <X className="h-4 w-4" aria-hidden="true" />
                Fechar
              </>
            ) : (
              <>
                <Plus className="h-4 w-4" aria-hidden="true" />
                {activeTab === 'items' ? 'Novo item' : 'Nova magia'}
              </>
            )}
          </button>
        )}
      </div>

      {/* Contextual summary bar */}
      {activeTab === 'items' ? (
        <div className="mt-5">
          <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-2">
            <div className="flex flex-wrap items-baseline gap-1.5">
              <span
                className="font-mono text-2xl font-bold tabular-nums"
                style={{ color: 'var(--theme-text)' }}
              >
                {formatWeight(totalWeight)}
              </span>
              <span
                className="font-mono text-lg"
                style={{ color: 'var(--theme-text-subtle)' }}
                aria-hidden="true"
              >
                /
              </span>
              {readOnly ? (
                <span
                  className="font-mono text-base font-semibold tabular-nums"
                  style={{ color: 'var(--theme-text-secondary)' }}
                >
                  {formatWeight(maxWeight)}
                </span>
              ) : (
                <>
                  <label htmlFor="inventory-max-weight" className="sr-only">
                    Capacidade máxima de peso em quilogramas
                  </label>
                  <div className="inline-flex items-center gap-1">
                    <input
                      id="inventory-max-weight"
                      type="text"
                      inputMode="decimal"
                      value={maxWeightDraft}
                      onFocus={(e) => {
                        setEditingMaxWeight(true);
                        e.target.select();
                      }}
                      onChange={(e) => setMaxWeightDraft(e.target.value)}
                      onBlur={commitMaxWeight}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') (e.target as HTMLInputElement).blur();
                        if (e.key === 'Escape') {
                          setMaxWeightDraft(String(maxWeight));
                          setEditingMaxWeight(false);
                          (e.target as HTMLInputElement).blur();
                        }
                      }}
                      className="theme-input w-[4.5ch] px-1.5 py-0.5 text-center font-mono text-base font-semibold tabular-nums"
                    />
                    <Pencil
                      className="h-3 w-3"
                      style={{ color: 'var(--theme-text-subtle)' }}
                      aria-hidden="true"
                    />
                  </div>
                </>
              )}
              <span className="text-sm" style={{ color: 'var(--theme-text-muted)' }}>
                kg
              </span>
            </div>

            <div className="flex items-center gap-2 text-xs sm:text-sm font-semibold">
              <span style={{ color: weightVisuals.colorVar }}>
                {weightVisuals.label}
              </span>
              <span style={{ color: 'var(--theme-text-subtle)' }} aria-hidden="true">
                ·
              </span>
              <span
                className="font-mono tabular-nums"
                style={{ color: 'var(--theme-text-secondary)' }}
              >
                {percent}%
              </span>
            </div>
          </div>

          <div
            role="progressbar"
            aria-label="Peso carregado"
            aria-valuenow={totalWeight}
            aria-valuemin={0}
            aria-valuemax={safeMaxWeight}
            className="mt-3 h-2.5 w-full overflow-hidden rounded-full"
            style={{ backgroundColor: 'var(--theme-track)' }}
          >
            <div
              className="h-full w-full origin-left rounded-full transition-[transform,background-color] duration-200 ease-out will-change-transform"
              style={{
                transform: `scaleX(${clampedScale})`,
                backgroundColor: weightVisuals.colorVar,
              }}
            />
          </div>

          <p className="mt-2 text-xs" style={{ color: 'var(--theme-text-muted)' }}>
            {items.length} {items.length === 1 ? 'tipo de item' : 'tipos de itens'}
            <span className="mx-1.5" aria-hidden="true">
              ·
            </span>
            {totalUnits} {totalUnits === 1 ? 'unidade' : 'unidades'} no total
          </p>
        </div>
      ) : showMana ? (
        <div
          className="theme-card-inset mt-5 flex items-center justify-between gap-3 px-4 py-3 text-sm"
        >
          <span style={{ color: 'var(--theme-text-muted)' }}>
            Mana disponível para lançar magias
          </span>
          <span
            className="flex items-center gap-1.5 font-mono font-bold tabular-nums"
            style={{ color: 'var(--mana-good)' }}
          >
            <Gem className="h-4 w-4" aria-hidden="true" />
            {manaCurrent}/{manaMax}
          </span>
        </div>
      ) : null}

      {/* Add / Edit Item or Spell Form */}
      {!readOnly && showForm && (
        <form
          onSubmit={handleSubmit}
          className="animate-fade-in theme-card-inset mt-5 p-4 space-y-4"
        >
          <div className="flex items-center justify-between">
            <h3
              className="theme-heading text-sm font-bold"
            >
              {editingId
                ? activeTab === 'items'
                  ? 'Editar item'
                  : 'Editar magia'
                : activeTab === 'items'
                  ? 'Criar novo item'
                  : 'Criar nova magia'}
            </h3>
          </div>

          {/* Visual selector: Icon, Built-in Gallery, or Photo upload */}
          <div>
            <div className="flex flex-wrap items-center gap-3">
              <VisualThumbnail
                visualType={visualType}
                icon={icon}
                photoDataUrl={photoDataUrl}
                alt={name || 'Prévia visual'}
                sizeClass="h-14 w-14"
              />

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setVisualType('icon');
                    setShowGallery(false);
                  }}
                  className="touch-btn h-10 rounded-[var(--theme-radius-sm)] border px-3 text-xs font-semibold whitespace-nowrap transition-colors"
                  style={
                    visualType === 'icon' && !showGallery
                      ? {
                          backgroundColor: 'var(--theme-accent)',
                          color: 'var(--theme-accent-contrast)',
                          borderColor: 'transparent',
                        }
                      : {
                          backgroundColor: 'var(--theme-surface)',
                          color: 'var(--theme-text-secondary)',
                          borderColor: 'var(--theme-border)',
                        }
                  }
                >
                  Usar ícone
                </button>

                <button
                  type="button"
                  onClick={() => setShowGallery((prev) => !prev)}
                  className="touch-btn h-10 rounded-[var(--theme-radius-sm)] border px-3 text-xs font-semibold whitespace-nowrap transition-colors"
                  style={
                    showGallery ||
                    (visualType === 'photo' &&
                      !!photoDataUrl?.startsWith('/src/assets/images/'))
                      ? {
                          backgroundColor: 'var(--theme-accent)',
                          color: 'var(--theme-accent-contrast)',
                          borderColor: 'transparent',
                        }
                      : {
                          backgroundColor: 'var(--theme-surface)',
                          color: 'var(--theme-text-secondary)',
                          borderColor: 'var(--theme-border)',
                        }
                  }
                >
                  Fotos do jogo
                </button>

                <label
                  className="touch-btn flex h-10 cursor-pointer items-center gap-1.5 rounded-[var(--theme-radius-sm)] border px-3 text-xs font-semibold whitespace-nowrap transition-colors"
                  style={
                    visualType === 'photo' &&
                    !!photoDataUrl?.startsWith('data:image/')
                      ? {
                          backgroundColor: 'var(--theme-accent)',
                          color: 'var(--theme-accent-contrast)',
                          borderColor: 'transparent',
                        }
                      : {
                          backgroundColor: 'var(--theme-surface)',
                          color: 'var(--theme-text-secondary)',
                          borderColor: 'var(--theme-border)',
                        }
                  }
                >
                  <ImagePlus className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>
                    {photoLoading
                      ? 'Carregando...'
                      : photoDataUrl?.startsWith('data:image/')
                        ? 'Trocar foto'
                        : 'Enviar foto'}
                  </span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => {
                      setShowGallery(false);
                      void handlePhotoSelect(e);
                    }}
                    className="sr-only"
                  />
                </label>

                {photoDataUrl && (
                  <button
                    type="button"
                    onClick={() => {
                      setPhotoDataUrl(null);
                      setVisualType('icon');
                    }}
                    className="touch-btn h-10 rounded-[var(--theme-radius-sm)] px-2.5 text-xs font-medium"
                    style={{ color: 'var(--danger-text)' }}
                  >
                    Remover foto
                  </button>
                )}
              </div>
            </div>

            {showGallery && (
              <div
                className="mt-3 grid grid-cols-3 sm:grid-cols-5 gap-2"
                role="group"
                aria-label="Fotos do jogo"
              >
                {GAME_GALLERY.map((asset) => {
                  const selected =
                    visualType === 'photo' && photoDataUrl === asset.url;
                  return (
                    <button
                      key={asset.id}
                      type="button"
                      onClick={() => {
                        setPhotoDataUrl(asset.url);
                        setIcon(asset.defaultIcon);
                        setVisualType('photo');
                      }}
                      className="touch-btn group flex flex-col items-center gap-1 rounded-[var(--theme-radius-sm)] border p-1 transition-all active:scale-95"
                      style={{
                        backgroundColor: 'var(--theme-surface)',
                        borderColor: selected
                          ? 'var(--theme-accent)'
                          : 'var(--theme-divider)',
                        boxShadow: selected
                          ? '0 0 0 2px var(--theme-accent)'
                          : undefined,
                      }}
                    >
                      <div className="aspect-square w-full overflow-hidden rounded-[calc(var(--theme-radius-sm)-2px)]">
                        <img
                          src={asset.url}
                          alt={asset.label}
                          referrerPolicy="no-referrer"
                          className="h-full w-full object-cover"
                        />
                      </div>
                      <span
                        className="w-full truncate text-center text-[10px] font-medium"
                        style={{ color: 'var(--theme-text-secondary)' }}
                      >
                        {asset.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}

            {visualType === 'icon' && !showGallery && (
              <div
                className="mt-3 grid grid-cols-7 gap-1.5"
                role="group"
                aria-label="Escolher ícone"
              >
                {RPG_ICONS.map(({ id, label, Icon }) => {
                  const selected = icon === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      title={label}
                      aria-label={`Ícone ${label}`}
                      aria-pressed={selected}
                      onClick={() => setIcon(id)}
                      className="touch-btn flex h-10 items-center justify-center rounded-[var(--theme-radius-sm)] border transition-all active:scale-95"
                      style={
                        selected
                          ? {
                              backgroundColor: 'var(--theme-accent)',
                              color: 'var(--theme-accent-contrast)',
                              borderColor: 'transparent',
                            }
                          : {
                              backgroundColor: 'var(--theme-surface)',
                              color: 'var(--theme-text-secondary)',
                              borderColor: 'var(--theme-divider)',
                            }
                      }
                    >
                      <Icon className="h-4 w-4" strokeWidth={2} />
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
            <div className={activeTab === 'items' ? 'sm:col-span-6' : 'sm:col-span-8'}>
              <label
                htmlFor="entry-name"
                className="mb-1 block text-xs font-medium"
                style={{ color: 'var(--theme-text-muted)' }}
              >
                {activeTab === 'items' ? 'Nome do item' : 'Nome da magia'}
              </label>
              <input
                id="entry-name"
                type="text"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (formError) setFormError(null);
                }}
                placeholder={
                  activeTab === 'items'
                    ? 'Ex: Corda, Tocha, Adaga'
                    : 'Ex: Bola de Fogo, Cura Rápida'
                }
                maxLength={60}
                autoFocus
                className="theme-input h-11 w-full px-3 text-sm"
              />
            </div>

            {activeTab === 'items' ? (
              <div className="grid grid-cols-2 sm:col-span-6 gap-3">
                <div>
                  <label
                    htmlFor="entry-qty"
                    className="mb-1 block text-xs font-medium"
                    style={{ color: 'var(--theme-text-muted)' }}
                  >
                    Quantidade
                  </label>
                  <input
                    id="entry-qty"
                    type="number"
                    inputMode="numeric"
                    min={1}
                    max={999}
                    value={qty}
                    onChange={(e) => setQty(e.target.value)}
                    className="theme-input h-11 w-full px-3 font-mono text-sm tabular-nums"
                  />
                </div>
                <div>
                  <label
                    htmlFor="entry-weight"
                    className="mb-1 block text-xs font-medium"
                    style={{ color: 'var(--theme-text-muted)' }}
                  >
                    Peso un. (kg)
                  </label>
                  <input
                    id="entry-weight"
                    type="text"
                    inputMode="decimal"
                    value={weight}
                    onChange={(e) => setWeight(e.target.value)}
                    placeholder="0,5"
                    className="theme-input h-11 w-full px-3 font-mono text-sm tabular-nums"
                  />
                </div>
              </div>
            ) : (
              <div className="sm:col-span-4">
                <label
                  htmlFor="entry-mana-cost"
                  className="mb-1 block text-xs font-medium"
                  style={{ color: 'var(--theme-text-muted)' }}
                >
                  Custo de Mana
                </label>
                <input
                  id="entry-mana-cost"
                  type="number"
                  inputMode="numeric"
                  min={0}
                  max={999}
                  value={manaCost}
                  onChange={(e) => setManaCost(e.target.value)}
                  className="theme-input h-11 w-full px-3 font-mono text-sm tabular-nums"
                />
              </div>
            )}
          </div>

          <div>
            <label
              htmlFor="entry-description"
              className="mb-1 block text-xs font-medium"
              style={{ color: 'var(--theme-text-muted)' }}
            >
              Descrição (opcional)
            </label>
            <textarea
              id="entry-description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={2}
              maxLength={300}
              placeholder={
                activeTab === 'items'
                  ? 'Efeito, bônus ou observação sobre o item...'
                  : 'Dano, alcance, duração ou efeito da magia...'
              }
              className="theme-input w-full resize-y px-3 py-2.5 text-sm leading-relaxed"
            />
          </div>

          {formError && (
            <p className="text-xs font-medium" style={{ color: 'var(--danger-text)' }} role="alert">
              {formError}
            </p>
          )}

          <div className="flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => {
                setShowForm(false);
                resetForm();
              }}
              className="touch-btn h-11 rounded-[var(--theme-radius-sm)] px-4 text-sm font-medium whitespace-nowrap"
              style={{ color: 'var(--theme-text-muted)' }}
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="touch-btn theme-btn-primary h-11 px-4 text-sm font-semibold whitespace-nowrap transition-transform active:scale-[0.97]"
            >
              {editingId
                ? 'Salvar alterações'
                : activeTab === 'items'
                  ? 'Salvar item'
                  : 'Salvar magia'}
            </button>
          </div>
        </form>
      )}

      {/* List content */}
      <div className="mt-4">
        {activeTab === 'items' ? (
          items.length === 0 ? (
            <div
              className="rounded-[var(--theme-radius-sm)] border border-dashed px-4 py-8 text-center"
              style={{ borderColor: 'var(--theme-border)' }}
            >
              <p className="text-sm" style={{ color: 'var(--theme-text-muted)' }}>
                Nenhum item na mochila ainda.
              </p>
              {!readOnly && !showForm && (
                <button
                  type="button"
                  onClick={() => openCreateForm('items')}
                  className="touch-btn theme-btn-ghost mt-3 inline-flex h-11 items-center gap-1.5 px-4 text-sm font-semibold whitespace-nowrap"
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  Adicionar primeiro item
                </button>
              )}
            </div>
          ) : (
            <ul
              className="divide-y border-t"
              style={{ borderColor: 'var(--theme-divider)' }}
            >
              {items.map((item) => {
                const subtotal =
                  Math.round(item.quantity * item.weight * 100) / 100;
                const isConfirming = confirmRemoveId === item.id;
                const isExpanded = expandedId === item.id;

                return (
                  <li
                    key={item.id}
                    className="py-3.5"
                    style={{ borderColor: 'var(--theme-divider)' }}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-start gap-3 min-w-0 flex-1">
                        <VisualThumbnail
                          visualType={item.visualType}
                          icon={item.icon}
                          photoDataUrl={item.photoDataUrl}
                          alt={item.name}
                          sizeClass="h-12 w-12"
                        />

                        <div className="min-w-0 flex-1">
                          <button
                            type="button"
                            onClick={() =>
                              item.description
                                ? setExpandedId(isExpanded ? null : item.id)
                                : undefined
                            }
                            className="text-left w-full"
                          >
                            <p
                              className="text-[15px] font-semibold truncate"
                              style={{ color: 'var(--theme-text)' }}
                            >
                              {item.name}
                            </p>
                            <p
                              className="mt-0.5 text-xs font-mono tabular-nums"
                              style={{ color: 'var(--theme-text-muted)' }}
                            >
                              {formatWeight(item.weight)} kg un
                              <span className="mx-1.5" aria-hidden="true">
                                ·
                              </span>
                              <span style={{ color: 'var(--theme-text-secondary)' }}>
                                {formatWeight(subtotal)} kg total
                              </span>
                              {readOnly && (
                                <>
                                  <span className="mx-1.5" aria-hidden="true">
                                    ·
                                  </span>
                                  <span>{item.quantity}x</span>
                                </>
                              )}
                            </p>
                            {item.description && (
                              <p
                                className={`mt-1 text-xs leading-relaxed ${
                                  isExpanded ? '' : 'line-clamp-2'
                                }`}
                                style={{ color: 'var(--theme-text-muted)' }}
                              >
                                {item.description}
                              </p>
                            )}
                          </button>
                        </div>
                      </div>

                      {!readOnly &&
                        (isConfirming ? (
                          <div className="flex items-center gap-2 shrink-0">
                            <span
                              className="text-xs"
                              style={{ color: 'var(--theme-text-secondary)' }}
                            >
                              Remover?
                            </span>
                            <button
                              type="button"
                              onClick={() => {
                                onRemoveItem(item.id);
                                setConfirmRemoveId(null);
                              }}
                              className="touch-btn h-10 rounded-[var(--theme-radius-sm)] px-3 text-xs font-semibold whitespace-nowrap"
                              style={{
                                backgroundColor: 'var(--danger-bg)',
                                color: 'var(--danger-text)',
                              }}
                            >
                              Sim
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmRemoveId(null)}
                              className="touch-btn h-10 rounded-[var(--theme-radius-sm)] px-2.5 text-xs font-medium whitespace-nowrap"
                              style={{ color: 'var(--theme-text-muted)' }}
                            >
                              Não
                            </button>
                          </div>
                        ) : (
                          <div className="flex items-center gap-1 shrink-0">
                            <div
                              className="theme-card-inset flex items-center"
                              role="group"
                              aria-label={`Quantidade de ${item.name}`}
                            >
                              <button
                                type="button"
                                onClick={() =>
                                  onUpdateQuantity(
                                    item.id,
                                    Math.max(1, item.quantity - 1),
                                  )
                                }
                                disabled={item.quantity <= 1}
                                aria-label={`Diminuir quantidade de ${item.name}`}
                                className="touch-btn flex h-10 w-10 items-center justify-center rounded-l-[var(--theme-radius-sm)] disabled:opacity-30"
                                style={{ color: 'var(--theme-text-secondary)' }}
                              >
                                <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                              </button>
                              <span
                                className="min-w-[2.4ch] text-center font-mono text-sm font-bold tabular-nums"
                                style={{ color: 'var(--theme-text)' }}
                                aria-live="polite"
                              >
                                {item.quantity}
                              </span>
                              <button
                                type="button"
                                onClick={() =>
                                  onUpdateQuantity(
                                    item.id,
                                    Math.min(999, item.quantity + 1),
                                  )
                                }
                                disabled={item.quantity >= 999}
                                aria-label={`Aumentar quantidade de ${item.name}`}
                                className="touch-btn flex h-10 w-10 items-center justify-center rounded-r-[var(--theme-radius-sm)] disabled:opacity-30"
                                style={{ color: 'var(--theme-text-secondary)' }}
                              >
                                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                              </button>
                            </div>

                            <button
                              type="button"
                              onClick={() => openEditItem(item)}
                              aria-label={`Editar ${item.name}`}
                              className="touch-btn flex h-10 w-10 items-center justify-center rounded-[var(--theme-radius-sm)] transition-colors"
                              style={{ color: 'var(--theme-text-subtle)' }}
                            >
                              <Pencil className="h-4 w-4" aria-hidden="true" />
                            </button>

                            <button
                              type="button"
                              onClick={() => setConfirmRemoveId(item.id)}
                              aria-label={`Remover ${item.name}`}
                              className="touch-btn flex h-10 w-10 items-center justify-center rounded-[var(--theme-radius-sm)] transition-colors"
                              style={{ color: 'var(--theme-text-subtle)' }}
                            >
                              <Trash2 className="h-4 w-4" aria-hidden="true" />
                            </button>
                          </div>
                        ))}
                    </div>
                  </li>
                );
              })}
            </ul>
          )
        ) : spells.length === 0 ? (
          <div
            className="rounded-[var(--theme-radius-sm)] border border-dashed px-4 py-8 text-center"
            style={{ borderColor: 'var(--theme-border)' }}
          >
            <p className="text-sm" style={{ color: 'var(--theme-text-muted)' }}>
              Nenhuma magia cadastrada ainda.
            </p>
            {!readOnly && !showForm && (
              <button
                type="button"
                onClick={() => openCreateForm('spells')}
                className="touch-btn theme-btn-ghost mt-3 inline-flex h-11 items-center gap-1.5 px-4 text-sm font-semibold whitespace-nowrap"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                Criar primeira magia
              </button>
            )}
          </div>
        ) : (
          <ul
            className="divide-y border-t"
            style={{ borderColor: 'var(--theme-divider)' }}
          >
            {spells.map((spell) => {
              const isConfirming = confirmRemoveId === spell.id;
              const isExpanded = expandedId === spell.id;
              const canCast = !showMana || manaCurrent >= spell.manaCost;

              return (
                <li
                  key={spell.id}
                  className="py-3.5"
                  style={{ borderColor: 'var(--theme-divider)' }}
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-start gap-3 min-w-0 flex-1">
                      <VisualThumbnail
                        visualType={spell.visualType}
                        icon={spell.icon}
                        photoDataUrl={spell.photoDataUrl}
                        alt={spell.name}
                        sizeClass="h-12 w-12"
                      />

                      <div className="min-w-0 flex-1">
                        <button
                          type="button"
                          onClick={() =>
                            spell.description
                              ? setExpandedId(isExpanded ? null : spell.id)
                              : undefined
                          }
                          className="text-left w-full"
                        >
                          <p
                            className="text-[15px] font-semibold truncate"
                            style={{ color: 'var(--theme-text)' }}
                          >
                            {spell.name}
                          </p>
                          {showMana && (
                            <p
                              className="mt-0.5 text-xs font-mono tabular-nums font-medium"
                              style={{ color: 'var(--mana-good)' }}
                            >
                              Custo: {spell.manaCost} Mana
                            </p>
                          )}
                          {spell.description && (
                            <p
                              className={`mt-1 text-xs leading-relaxed ${
                                isExpanded ? '' : 'line-clamp-2'
                              }`}
                              style={{ color: 'var(--theme-text-muted)' }}
                            >
                              {spell.description}
                            </p>
                          )}
                        </button>
                      </div>
                    </div>

                    {!readOnly &&
                      (isConfirming ? (
                        <div className="flex items-center gap-2 shrink-0">
                          <span
                            className="text-xs"
                            style={{ color: 'var(--theme-text-secondary)' }}
                          >
                            Remover?
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              onRemoveSpell(spell.id);
                              setConfirmRemoveId(null);
                            }}
                            className="touch-btn h-10 rounded-[var(--theme-radius-sm)] px-3 text-xs font-semibold whitespace-nowrap"
                            style={{
                              backgroundColor: 'var(--danger-bg)',
                              color: 'var(--danger-text)',
                            }}
                          >
                            Sim
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmRemoveId(null)}
                            className="touch-btn h-10 rounded-[var(--theme-radius-sm)] px-2.5 text-xs font-medium whitespace-nowrap"
                            style={{ color: 'var(--theme-text-muted)' }}
                          >
                            Não
                          </button>
                        </div>
                      ) : (
                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={() => onCastSpell(spell)}
                            disabled={showMana && !canCast && spell.manaCost > 0}
                            className="touch-btn flex h-10 items-center gap-1.5 rounded-[var(--theme-radius-sm)] border px-3 text-xs font-semibold whitespace-nowrap transition-transform active:scale-[0.96] disabled:cursor-not-allowed disabled:opacity-40"
                            style={{
                              backgroundColor: canCast
                                ? 'color-mix(in srgb, var(--mana-good) 16%, var(--theme-surface-inset))'
                                : 'var(--theme-surface-inset)',
                              borderColor: canCast
                                ? 'color-mix(in srgb, var(--mana-good) 40%, var(--theme-border))'
                                : 'var(--theme-border)',
                              color: canCast
                                ? 'var(--mana-good)'
                                : 'var(--theme-text-subtle)',
                            }}
                          >
                            <Wand2 className="h-3.5 w-3.5" aria-hidden="true" />
                            Lançar
                          </button>

                          <button
                            type="button"
                            onClick={() => openEditSpell(spell)}
                            aria-label={`Editar ${spell.name}`}
                            className="touch-btn flex h-10 w-10 items-center justify-center rounded-[var(--theme-radius-sm)] transition-colors"
                            style={{ color: 'var(--theme-text-subtle)' }}
                          >
                            <Pencil className="h-4 w-4" aria-hidden="true" />
                          </button>

                          <button
                            type="button"
                            onClick={() => setConfirmRemoveId(spell.id)}
                            aria-label={`Remover ${spell.name}`}
                            className="touch-btn flex h-10 w-10 items-center justify-center rounded-[var(--theme-radius-sm)] transition-colors"
                            style={{ color: 'var(--theme-text-subtle)' }}
                          >
                            <Trash2 className="h-4 w-4" aria-hidden="true" />
                          </button>
                        </div>
                      ))}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </section>
  );
}
