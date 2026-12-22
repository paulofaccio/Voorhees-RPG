import { ChangeEvent, FormEvent, MouseEvent as ReactMouseEvent, useEffect, useMemo, useRef, useState } from 'react';
import {
  Camera,
  Check,
  Compass,
  Eye,
  EyeOff,
  MapPin,
  Plus,
  Shield,
  Skull,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import {
  RpgMapPinDoc,
  RpgMapPinKind,
  RpgUniverse,
  RpgWorldStateDoc,
  deleteRpgMapPin,
  safeHomeBgImageUrl,
  saveRpgWorldStatePartial,
  upsertRpgMapPin,
} from '../services/partyService';
import { NpcPhotoCropModal } from './NpcPhotoCropModal';

interface CampaignMapModalProps {
  open: boolean;
  universe: RpgUniverse;
  worldState: RpgWorldStateDoc;
  pins: RpgMapPinDoc[];
  isGlobalAdmin: boolean;
  onClose: () => void;
  onNotify?: (msg: string) => void;
}

const PIN_KIND_META: Record<
  RpgMapPinKind,
  { label: string; defaultColor: string; icon: typeof MapPin }
> = {
  campus: { label: 'Local / Ponto', defaultColor: '#f59e0b', icon: Compass },
  danger: { label: 'Perigo', defaultColor: '#ef4444', icon: Skull },
  clue: { label: 'Pista', defaultColor: '#38bdf8', icon: Sparkles },
  safe: { label: 'Área Segura', defaultColor: '#22c55e', icon: Shield },
};

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith('image/')) {
      reject(new Error('Selecione um arquivo de imagem válido.'));
      return;
    }
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Não foi possível ler a imagem.'));
    reader.onload = () => {
      if (typeof reader.result === 'string') resolve(reader.result);
      else reject(new Error('Formato inválido.'));
    };
    reader.readAsDataURL(file);
  });
}

export function CampaignMapModal({
  open,
  universe,
  worldState,
  pins,
  isGlobalAdmin,
  onClose,
  onNotify,
}: CampaignMapModalProps) {
  const [selectedPinId, setSelectedPinId] = useState<string | null>(null);
  const [mapTitleDraft, setMapTitleDraft] = useState(worldState.mapTitle);
  const [savingTitle, setSavingTitle] = useState(false);

  const [placingPin, setPlacingPin] = useState(false);
  const [editingPinId, setEditingPinId] = useState<string | undefined>(undefined);
  const [pinTitle, setPinTitle] = useState('');
  const [pinDesc, setPinDesc] = useState('');
  const [pinKind, setPinKind] = useState<RpgMapPinKind>('campus');
  const [pinColor, setPinColor] = useState('#f59e0b');
  const [pinX, setPinX] = useState(500);
  const [pinY, setPinY] = useState(500);
  const [pinUnlocked, setPinUnlocked] = useState(true);
  const [savingPin, setSavingPin] = useState(false);

  const [mapCropSrc, setMapCropSrc] = useState<string | null>(null);
  const [savingMapImage, setSavingMapImage] = useState(false);
  const mapStageRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setMapTitleDraft(worldState.mapTitle);
  }, [worldState.mapTitle]);

  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !mapCropSrc) onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, mapCropSrc, onClose]);

  const visiblePins = useMemo(
    () => (isGlobalAdmin ? pins : pins.filter((p) => p.unlocked)),
    [pins, isGlobalAdmin],
  );

  const selectedPin = useMemo(
    () => visiblePins.find((p) => p.id === selectedPinId) ?? visiblePins[0] ?? null,
    [visiblePins, selectedPinId],
  );

  if (!open) return null;

  const isScream = universe === 'scream';
  const accent = isScream ? '#ef4444' : '#f59e0b';
  const safeMapImg = safeHomeBgImageUrl(worldState.mapImageUrl);

  const handleMapClick = (e: ReactMouseEvent<HTMLDivElement>) => {
    if (!isGlobalAdmin || !placingPin || !mapStageRef.current) return;
    const rect = mapStageRef.current.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const xPermille = Math.max(20, Math.min(980, Math.round(((e.clientX - rect.left) / rect.width) * 1000)));
    const yPermille = Math.max(20, Math.min(980, Math.round(((e.clientY - rect.top) / rect.height) * 1000)));
    setPinX(xPermille);
    setPinY(yPermille);
  };

  const handleStartNewPin = () => {
    setEditingPinId(undefined);
    setPinTitle('');
    setPinDesc('');
    setPinKind('campus');
    setPinColor('#f59e0b');
    setPinX(500);
    setPinY(500);
    setPinUnlocked(true);
    setPlacingPin(true);
  };

  const handleEditPin = (pin: RpgMapPinDoc) => {
    setEditingPinId(pin.id);
    setPinTitle(pin.title);
    setPinDesc(pin.description);
    setPinKind(pin.kind);
    setPinColor(pin.color || PIN_KIND_META[pin.kind].defaultColor);
    setPinX(pin.x);
    setPinY(pin.y);
    setPinUnlocked(pin.unlocked);
    setPlacingPin(true);
  };

  const handleSavePin = async (e: FormEvent) => {
    e.preventDefault();
    if (!isGlobalAdmin || savingPin) return;
    setSavingPin(true);
    try {
      const savedId = await upsertRpgMapPin(universe, {
        id: editingPinId,
        title: pinTitle,
        description: pinDesc,
        x: pinX,
        y: pinY,
        color: pinColor,
        kind: pinKind,
        unlocked: pinUnlocked,
      });
      setSelectedPinId(savedId);
      setPlacingPin(false);
      onNotify?.(editingPinId ? 'Ponto do mapa atualizado!' : 'Novo ponto adicionado ao mapa!');
    } catch (err) {
      onNotify?.(err instanceof Error ? err.message : 'Erro ao salvar ponto no mapa.');
    } finally {
      setSavingPin(false);
    }
  };

  const handleSaveMapTitle = async () => {
    if (!isGlobalAdmin || savingTitle) return;
    setSavingTitle(true);
    try {
      await saveRpgWorldStatePartial(universe, { mapTitle: mapTitleDraft });
      onNotify?.('Nome do mapa atualizado!');
    } catch (err) {
      onNotify?.(err instanceof Error ? err.message : 'Erro ao salvar nome do mapa.');
    } finally {
      setSavingTitle(false);
    }
  };

  const handleSelectMapImage = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || !isGlobalAdmin) return;
    try {
      const dataUrl = await readFileAsDataUrl(file);
      setMapCropSrc(dataUrl);
    } catch (err) {
      onNotify?.(err instanceof Error ? err.message : 'Erro ao ler imagem do mapa.');
    }
  };

  const handleConfirmMapImage = async (croppedDataUrl: string) => {
    if (!isGlobalAdmin) return;
    setSavingMapImage(true);
    try {
      await saveRpgWorldStatePartial(universe, { mapImageUrl: croppedDataUrl });
      setMapCropSrc(null);
      onNotify?.('Imagem do mapa atualizada para toda a mesa!');
    } catch (err) {
      onNotify?.(err instanceof Error ? err.message : 'Erro ao salvar imagem do mapa.');
    } finally {
      setSavingMapImage(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/75 p-0 sm:p-4 backdrop-blur-sm animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-label="Mapa Interativo da Campanha"
    >
      <div
        className="relative flex max-h-[92dvh] w-full max-w-5xl flex-col overflow-hidden rounded-t-3xl sm:rounded-2xl border shadow-2xl"
        style={{
          backgroundColor: 'var(--theme-surface-elevated)',
          borderColor: 'var(--theme-border-strong)',
        }}
      >
        {/* Header */}
        <div
          className="flex flex-wrap items-center justify-between gap-3 border-b px-4 py-4 sm:px-6"
          style={{ borderColor: 'var(--theme-divider)' }}
        >
          <div className="flex items-center gap-3 min-w-0">
            <span
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border"
              style={{
                backgroundColor: `${accent}22`,
                borderColor: accent,
                color: accent,
              }}
            >
              <MapPin className="h-5 w-5" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <h2 className="theme-heading text-lg sm:text-xl font-extrabold tracking-tight truncate">
                {worldState.mapTitle || 'Mapa Interativo'}
              </h2>
              <p className="text-xs truncate" style={{ color: 'var(--theme-text-muted)' }}>
                {visiblePins.length} {visiblePins.length === 1 ? 'local marcado' : 'locais marcados'} · Toque nos pinos para inspecionar
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {isGlobalAdmin && (
              <>
                <label className="touch-btn theme-btn-ghost flex min-h-[42px] cursor-pointer items-center gap-1.5 border px-3 text-xs font-bold whitespace-nowrap">
                  <Camera className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{safeMapImg ? 'Trocar Mapa' : 'Imagem do Mapa'}</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => void handleSelectMapImage(e)}
                    className="sr-only"
                  />
                </label>
                <button
                  type="button"
                  onClick={handleStartNewPin}
                  className="touch-btn theme-btn-primary flex min-h-[42px] items-center gap-1.5 px-3 text-xs font-bold whitespace-nowrap"
                >
                  <Plus className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>Novo Pino</span>
                </button>
              </>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Fechar mapa interativo"
              className="touch-btn theme-btn-ghost flex h-11 w-11 items-center justify-center"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto px-4 py-4 sm:px-6 space-y-4">
          {isGlobalAdmin && (
            <div className="flex flex-wrap items-center gap-2">
              <input
                type="text"
                maxLength={80}
                value={mapTitleDraft}
                onChange={(e) => setMapTitleDraft(e.target.value)}
                placeholder="Nome do mapa..."
                className="theme-input h-9 flex-1 min-w-[180px] px-3 text-xs font-semibold"
              />
              <button
                type="button"
                disabled={savingTitle}
                onClick={() => void handleSaveMapTitle()}
                className="touch-btn theme-btn-ghost flex h-9 items-center gap-1 border px-3 text-xs font-bold"
              >
                <Check className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{savingTitle ? '...' : 'Salvar Nome'}</span>
              </button>
              {safeMapImg && (
                <button
                  type="button"
                  onClick={() =>
                    void saveRpgWorldStatePartial(universe, { mapImageUrl: '' }).then(() =>
                      onNotify?.('Imagem do mapa removida.'),
                    )
                  }
                  className="touch-btn flex h-9 items-center gap-1 rounded-lg border border-red-400/35 bg-red-500/15 px-3 text-xs font-bold text-red-200"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Remover Fundo</span>
                </button>
              )}
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
            {/* Map Stage */}
            <div className="lg:col-span-8 space-y-2">
              {placingPin && isGlobalAdmin && (
                <div className="rounded-xl border border-amber-400/45 bg-amber-500/15 px-3 py-2 text-xs font-semibold text-amber-100">
                  Toque em qualquer ponto do mapa abaixo para posicionar o marcador ({Math.round(pinX / 10)}%, {Math.round(pinY / 10)}%).
                </div>
              )}

              <div
                ref={mapStageRef}
                onClick={handleMapClick}
                className={`relative w-full aspect-[3/2] overflow-hidden rounded-2xl border select-none ${
                  placingPin && isGlobalAdmin ? 'cursor-crosshair ring-2 ring-amber-400/70' : ''
                }`}
                style={{
                  borderColor: 'var(--theme-border-strong)',
                  background: safeMapImg
                    ? '#09090b'
                    : isScream
                      ? 'radial-gradient(circle at 30% 25%, rgba(220,38,38,0.22), #0a080d 72%)'
                      : 'radial-gradient(circle at 35% 25%, rgba(245,158,11,0.18), #0d1320 75%)',
                }}
              >
                {safeMapImg ? (
                  <img
                    src={safeMapImg}
                    alt={worldState.mapTitle}
                    draggable={false}
                    className="h-full w-full object-cover pointer-events-none select-none"
                  />
                ) : (
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 opacity-25"
                    style={{
                      backgroundImage:
                        'linear-gradient(to right, rgba(255,255,255,0.22) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.22) 1px, transparent 1px)',
                      backgroundSize: '40px 40px',
                    }}
                  />
                )}

                {!safeMapImg && visiblePins.length === 0 && !placingPin && (
                  <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center p-6 text-center">
                    <Compass className="h-10 w-10 text-white/30 mb-2" aria-hidden="true" />
                    <p className="text-xs font-semibold text-white/60">
                      {isGlobalAdmin
                        ? 'Envie uma imagem do mapa ou adicione pinos diretamente na grade.'
                        : 'O Mestre ainda está revelando locais neste mapa.'}
                    </p>
                  </div>
                )}

                {/* Existing Pins */}
                {visiblePins.map((pin) => {
                  const meta = PIN_KIND_META[pin.kind] ?? PIN_KIND_META.campus;
                  const PinIcon = meta.icon;
                  const color = pin.color || meta.defaultColor;
                  const active = selectedPin?.id === pin.id;
                  return (
                    <button
                      key={pin.id}
                      type="button"
                      onClick={(ev) => {
                        ev.stopPropagation();
                        setSelectedPinId(pin.id);
                      }}
                      style={{
                        left: `${pin.x / 10}%`,
                        top: `${pin.y / 10}%`,
                        borderColor: active ? '#ffffff' : color,
                        backgroundColor: active ? color : 'rgba(9, 9, 11, 0.9)',
                        color: active ? '#09090b' : color,
                      }}
                      aria-label={pin.title}
                      className={`absolute -translate-x-1/2 -translate-y-1/2 flex h-9 w-9 items-center justify-center rounded-full border-2 shadow-lg transition-transform hover:scale-110 ${
                        !pin.unlocked ? 'opacity-60 border-dashed' : ''
                      }`}
                    >
                      <PinIcon className="h-4 w-4" aria-hidden="true" />
                    </button>
                  );
                })}

                {/* Preview marker while placing */}
                {placingPin && isGlobalAdmin && (
                  <div
                    aria-hidden="true"
                    style={{
                      left: `${pinX / 10}%`,
                      top: `${pinY / 10}%`,
                      borderColor: '#ffffff',
                      backgroundColor: pinColor,
                    }}
                    className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 flex h-10 w-10 items-center justify-center rounded-full border-2 text-zinc-950 shadow-2xl animate-pulse"
                  >
                    <MapPin className="h-5 w-5" />
                  </div>
                )}
              </div>
            </div>

            {/* Right Sidebar: Selected Pin Details + GM Editor */}
            <div className="lg:col-span-4 space-y-3">
              {placingPin && isGlobalAdmin ? (
                <form
                  onSubmit={(e) => void handleSavePin(e)}
                  className="rounded-xl border p-3.5 space-y-2.5"
                  style={{
                    backgroundColor: 'var(--theme-surface-inset)',
                    borderColor: accent,
                  }}
                >
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-extrabold uppercase tracking-wider">
                      {editingPinId ? 'Editar Local' : 'Novo Marcador'}
                    </h3>
                    <button
                      type="button"
                      onClick={() => setPlacingPin(false)}
                      className="text-xs hover:underline"
                      style={{ color: 'var(--theme-text-muted)' }}
                    >
                      Fechar
                    </button>
                  </div>

                  <input
                    type="text"
                    required
                    maxLength={60}
                    value={pinTitle}
                    onChange={(e) => setPinTitle(e.target.value)}
                    placeholder="Nome do local (ex: Capela Norte)"
                    className="theme-input h-9 w-full px-2.5 text-xs"
                  />

                  <div className="grid grid-cols-2 gap-2">
                    <select
                      value={pinKind}
                      onChange={(e) => {
                        const next = e.target.value as RpgMapPinKind;
                        setPinKind(next);
                        setPinColor(PIN_KIND_META[next].defaultColor);
                      }}
                      className="theme-input h-9 px-2 text-xs"
                    >
                      {(Object.keys(PIN_KIND_META) as RpgMapPinKind[]).map((k) => (
                        <option key={k} value={k}>
                          {PIN_KIND_META[k].label}
                        </option>
                      ))}
                    </select>
                    <input
                      type="color"
                      value={pinColor}
                      onChange={(e) => setPinColor(e.target.value)}
                      aria-label="Cor do marcador"
                      className="h-9 w-full rounded-lg cursor-pointer bg-transparent border border-white/15"
                    />
                  </div>

                  <textarea
                    rows={3}
                    maxLength={400}
                    value={pinDesc}
                    onChange={(e) => setPinDesc(e.target.value)}
                    placeholder="Descrição, segredos ou perigos deste local..."
                    className="theme-input w-full px-2.5 py-2 text-xs"
                  />

                  <label className="flex items-center gap-2 text-xs font-semibold cursor-pointer">
                    <input
                      type="checkbox"
                      checked={pinUnlocked}
                      onChange={(e) => setPinUnlocked(e.target.checked)}
                      className="h-4 w-4 accent-amber-400"
                    />
                    <span>Visível para os jogadores</span>
                  </label>

                  <button
                    type="submit"
                    disabled={savingPin || !pinTitle.trim()}
                    className="touch-btn theme-btn-primary h-10 w-full text-xs font-extrabold disabled:opacity-50"
                  >
                    {savingPin ? 'Salvando...' : 'Salvar Marcador'}
                  </button>
                </form>
              ) : selectedPin ? (
                <div
                  className="rounded-xl border p-4 space-y-2.5"
                  style={{
                    backgroundColor: 'var(--theme-surface-inset)',
                    borderColor: selectedPin.color || accent,
                  }}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <span
                        className="text-[10px] font-extrabold uppercase tracking-wider"
                        style={{ color: selectedPin.color || accent }}
                      >
                        {PIN_KIND_META[selectedPin.kind]?.label || 'Local'}
                        {!selectedPin.unlocked && ' · Oculto'}
                      </span>
                      <h3 className="theme-heading text-base font-extrabold break-words">
                        {selectedPin.title}
                      </h3>
                    </div>

                    {isGlobalAdmin && (
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() =>
                            void upsertRpgMapPin(universe, {
                              ...selectedPin,
                              unlocked: !selectedPin.unlocked,
                            })
                          }
                          title={selectedPin.unlocked ? 'Ocultar' : 'Revelar'}
                          className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/15 bg-black/30 hover:bg-white/10"
                        >
                          {selectedPin.unlocked ? (
                            <Eye className="h-3.5 w-3.5 text-emerald-300" />
                          ) : (
                            <EyeOff className="h-3.5 w-3.5 text-zinc-400" />
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleEditPin(selectedPin)}
                          className="rounded-lg border border-white/15 bg-black/30 px-2 h-8 text-[11px] font-bold hover:bg-white/10"
                        >
                          Editar
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            void deleteRpgMapPin(universe, selectedPin.id).then(() =>
                              onNotify?.('Ponto removido do mapa.'),
                            )
                          }
                          aria-label={`Excluir ${selectedPin.title}`}
                          className="flex h-8 w-8 items-center justify-center rounded-lg border border-red-400/35 bg-red-500/15 text-red-200 hover:bg-red-500/30"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    )}
                  </div>

                  <p className="text-xs leading-relaxed whitespace-pre-wrap break-words" style={{ color: 'var(--theme-text-secondary)' }}>
                    {selectedPin.description || 'Nenhuma observação registrada para este local.'}
                  </p>
                </div>
              ) : (
                <div className="theme-card-inset p-4 text-xs" style={{ color: 'var(--theme-text-muted)' }}>
                  Nenhum marcador selecionado ainda.
                </div>
              )}

              {/* Quick List of Pins */}
              {visiblePins.length > 0 && (
                <div className="space-y-1.5 max-h-56 overflow-y-auto pr-1">
                  {visiblePins.map((pin) => {
                    const active = selectedPin?.id === pin.id;
                    return (
                      <button
                        key={pin.id}
                        type="button"
                        onClick={() => setSelectedPinId(pin.id)}
                        className="flex w-full items-center justify-between gap-2 rounded-lg border px-3 py-2 text-left text-xs transition-colors"
                        style={{
                          borderColor: active ? pin.color || accent : 'var(--theme-border)',
                          backgroundColor: active ? `${pin.color || accent}1f` : 'var(--theme-surface)',
                        }}
                      >
                        <span className="flex items-center gap-2 min-w-0 font-bold truncate">
                          <span
                            className="h-2.5 w-2.5 rounded-full shrink-0"
                            style={{ backgroundColor: pin.color || accent }}
                          />
                          <span className="truncate">{pin.title}</span>
                        </span>
                        {!pin.unlocked && (
                          <EyeOff className="h-3.5 w-3.5 text-zinc-400 shrink-0" />
                        )}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {mapCropSrc && (
        <NpcPhotoCropModal
          open={Boolean(mapCropSrc)}
          npcName="Mapa"
          title={`Recortar ${worldState.mapTitle || 'Mapa'}`}
          imageDataUrl={mapCropSrc}
          accentColor={accent}
          aspectRatio={3 / 2}
          maxBytes={340000}
          saving={savingMapImage}
          onCancel={() => {
            if (!savingMapImage) setMapCropSrc(null);
          }}
          onConfirm={handleConfirmMapImage}
        />
      )}
    </div>
  );
}
