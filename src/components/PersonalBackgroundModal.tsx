import { useEffect, useState } from 'react';
import {
  Check,
  Type,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import {
  FONT_SCALE_OPTIONS,
  PersonalBackgroundSettings,
} from '../utils/backgrounds';
import { FONT_PRESETS, PersonalFontId } from '../utils/fonts';
import { SoundPreferences, soundEngine } from '../utils/soundEngine';

export type PersonalPrefsTab = 'font' | 'sound';

interface PersonalBackgroundModalProps {
  open: boolean;
  initialTab?: PersonalPrefsTab;
  settings: PersonalBackgroundSettings;
  fontId: PersonalFontId;
  soundPrefs: SoundPreferences;
  hasTableBackground?: boolean;
  isLobbyContext?: boolean;
  onChange: (next: PersonalBackgroundSettings) => void;
  onChangeFont: (fontId: PersonalFontId) => void;
  onChangeSound: (prefs: SoundPreferences) => void;
  onClose: () => void;
}

export function PersonalBackgroundModal({
  open,
  initialTab = 'font',
  settings,
  fontId,
  soundPrefs,
  onChange,
  onChangeFont,
  onChangeSound,
  onClose,
}: PersonalBackgroundModalProps) {
  const [tab, setTab] = useState<PersonalPrefsTab>(initialTab);

  useEffect(() => {
    if (open) {
      setTab(initialTab === 'sound' ? 'sound' : 'font');
    }
  }, [open, initialTab]);

  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="animate-fade-in fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 backdrop-blur-[2px]"
      style={{ backgroundColor: 'rgba(0, 0, 0, 0.48)' }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="personal-bg-title"
      onClick={onClose}
    >
      <div
        className="animate-sheet-up theme-card w-full sm:max-w-2xl max-h-[90dvh] overflow-y-auto p-5 sm:p-6 pb-safe rounded-t-3xl sm:rounded-[var(--theme-radius)]"
        onClick={(e) => e.stopPropagation()}
      >
        <div
          aria-hidden="true"
          className="mx-auto mb-3.5 h-1.5 w-10 rounded-full sm:hidden"
          style={{ backgroundColor: 'var(--theme-border-strong)' }}
        />

        {/* Header */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <span
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[var(--theme-radius-sm)]"
              style={{
                backgroundColor: 'var(--theme-accent-soft)',
                color: 'var(--theme-accent-text)',
              }}
              aria-hidden="true"
            >
              {tab === 'sound' ? (
                soundPrefs.enabled ? (
                  <Volume2 className="h-5 w-5" />
                ) : (
                  <VolumeX className="h-5 w-5" />
                )
              ) : (
                <Type className="h-5 w-5" />
              )}
            </span>
            <div>
              <h2 id="personal-bg-title" className="theme-heading text-lg font-bold">
                Som e Fontes (Só você)
              </h2>
              <p className="mt-0.5 text-xs sm:text-sm" style={{ color: 'var(--theme-text-muted)' }}>
                Ajuste a fonte de leitura e o volume no seu aparelho — os fundos do RPG são definidos pelo Mestre.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar som e fontes"
            className="touch-btn flex h-10 w-10 shrink-0 items-center justify-center rounded-[var(--theme-radius-sm)]"
            style={{ color: 'var(--theme-text-muted)' }}
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Main Section Tabs (Sound & Fonts Only) */}
        <div
          role="tablist"
          aria-label="Seções de som e fontes"
          className="mt-4 grid grid-cols-2 gap-1 rounded-[var(--theme-radius-sm)] border p-1"
          style={{
            backgroundColor: 'var(--theme-surface-inset)',
            borderColor: 'var(--theme-border)',
          }}
        >
          {(
            [
              { id: 'font', label: 'Fontes', Icon: Type },
              { id: 'sound', label: 'Som', Icon: soundPrefs.enabled ? Volume2 : VolumeX },
            ] as const
          ).map(({ id, label, Icon }) => {
            const active = tab === id;
            return (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setTab(id)}
                className="touch-btn flex h-10 items-center justify-center gap-1.5 rounded-[calc(var(--theme-radius-sm)-2px)] text-xs font-bold transition-all"
                style={
                  active
                    ? {
                        backgroundColor: 'var(--theme-accent)',
                        color: 'var(--theme-accent-contrast)',
                      }
                    : { color: 'var(--theme-text-muted)' }
                }
              >
                <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{label}</span>
              </button>
            );
          })}
        </div>

        {/* TAB 1: PERSONAL FONTS & SIZE */}
        {tab === 'font' && (
          <div className="mt-4 space-y-4">
            <div className="theme-card-inset p-3.5 space-y-2">
              <span className="text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--theme-text-muted)' }}>
                Tamanho das letras
              </span>
              <div className="grid grid-cols-4 gap-1.5">
                {FONT_SCALE_OPTIONS.map((sc) => {
                  const active = settings.fontScale === sc.id;
                  return (
                    <button
                      key={sc.id}
                      type="button"
                      onClick={() => onChange({ ...settings, fontScale: sc.id })}
                      aria-pressed={active}
                      className="touch-btn h-9 rounded-[var(--theme-radius-sm)] border text-xs font-semibold"
                      style={
                        active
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
                      {sc.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {FONT_PRESETS.map((preset) => {
                const isSelected = fontId === preset.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => onChangeFont(preset.id)}
                    aria-pressed={isSelected}
                    className="touch-btn theme-card-inset flex flex-col items-start gap-1.5 p-4 text-left transition-all active:scale-[0.98]"
                    style={
                      isSelected
                        ? {
                            borderColor: 'var(--theme-accent)',
                            boxShadow: '0 0 0 2px var(--theme-accent)',
                          }
                        : undefined
                    }
                  >
                    <div className="flex w-full items-center justify-between gap-2">
                      <span
                        className="text-xs font-bold uppercase tracking-wider"
                        style={{ color: 'var(--theme-accent-text)' }}
                      >
                        {preset.label}
                      </span>
                      {isSelected && (
                        <Check
                          className="h-4 w-4 shrink-0"
                          style={{ color: 'var(--theme-accent-text)' }}
                          aria-hidden="true"
                        />
                      )}
                    </div>
                    <p
                      className="text-xl font-bold leading-snug"
                      style={{
                        fontFamily: preset.displayStack ?? undefined,
                        color: 'var(--theme-text)',
                      }}
                    >
                      {preset.sampleTitle}
                    </p>
                    <p
                      className="text-xs leading-relaxed"
                      style={{
                        fontFamily: preset.bodyStack ?? undefined,
                        color: 'var(--theme-text-muted)',
                      }}
                    >
                      {preset.description}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* TAB 2: PERSONAL SOUND PREFERENCES (LOCAL ONLY) */}
        {tab === 'sound' && (
          <div className="mt-4 space-y-4">
            <div className="theme-card-inset flex items-center justify-between gap-4 p-4">
              <div>
                <p className="text-sm font-bold" style={{ color: 'var(--theme-text)' }}>
                  Seu áudio pessoal
                </p>
                <p className="text-xs mt-0.5" style={{ color: 'var(--theme-text-muted)' }}>
                  Apenas o Mestre pode ativar os sons do lobby para todos. Aqui você só liga/desliga no seu aparelho.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  const next = { ...soundPrefs, enabled: !soundPrefs.enabled };
                  onChangeSound(next);
                  if (next.enabled) {
                    soundEngine.unlock();
                    soundEngine.playCue('heal');
                  }
                }}
                aria-pressed={soundPrefs.enabled}
                className="touch-btn flex h-10 shrink-0 items-center gap-1.5 rounded-[var(--theme-radius-sm)] px-3.5 text-xs font-bold transition-colors"
                style={
                  soundPrefs.enabled
                    ? {
                        backgroundColor: 'var(--theme-accent)',
                        color: 'var(--theme-accent-contrast)',
                      }
                    : {
                        backgroundColor: 'var(--danger-bg)',
                        color: 'var(--danger-text)',
                        border: '1px solid var(--danger-border)',
                      }
                }
              >
                {soundPrefs.enabled ? (
                  <>
                    <Volume2 className="h-4 w-4" aria-hidden="true" />
                    Ligado
                  </>
                ) : (
                  <>
                    <VolumeX className="h-4 w-4" aria-hidden="true" />
                    Desligado
                  </>
                )}
              </button>
            </div>

            <div className="theme-card-inset p-4 space-y-2.5">
              <div className="flex items-center justify-between text-xs">
                <label
                  htmlFor="personal-sound-volume"
                  className="font-semibold"
                  style={{ color: 'var(--theme-text-secondary)' }}
                >
                  Volume pessoal (mantido suave)
                </label>
                <span className="font-mono font-bold tabular-nums" style={{ color: 'var(--theme-text)' }}>
                  {soundPrefs.enabled ? `${soundPrefs.volume}%` : 'Mudo'}
                </span>
              </div>
              <input
                id="personal-sound-volume"
                type="range"
                min={0}
                max={100}
                step={5}
                disabled={!soundPrefs.enabled}
                value={soundPrefs.volume}
                onChange={(e) => {
                  const next = { ...soundPrefs, volume: Number(e.target.value) };
                  onChangeSound(next);
                  soundEngine.unlock();
                }}
                className="w-full cursor-pointer accent-[var(--theme-accent)] disabled:opacity-40"
              />
              <button
                type="button"
                disabled={!soundPrefs.enabled}
                onClick={() => {
                  soundEngine.unlock();
                  soundEngine.playCue('dice');
                }}
                className="touch-btn theme-btn-ghost h-9 px-3 text-xs font-semibold disabled:opacity-40"
              >
                Testar som local (dado)
              </button>
            </div>
          </div>
        )}

        <button
          type="button"
          onClick={onClose}
          className="touch-btn theme-btn-primary mt-5 flex h-11 w-full items-center justify-center px-4 text-sm font-semibold"
        >
          Concluir
        </button>
      </div>
    </div>
  );
}
