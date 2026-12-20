import { FormEvent, useEffect, useState } from 'react';
import {
  ExternalLink,
  Globe,
  Instagram,
  Link2,
  MessageSquare,
  Pencil,
  Plus,
  Save,
  ShieldCheck,
  Sparkles,
  Trash2,
  Tv,
  Video,
  X,
  Youtube,
} from 'lucide-react';
import {
  HomeConfigDoc,
  VoorheesSocialLink,
  VoorheesSocialPlatform,
  safeVoorheesSocialUrl,
  updateVoorheesProfile,
} from '../services/partyService';

interface VoorheesModalProps {
  open: boolean;
  config: HomeConfigDoc;
  isGlobalAdmin: boolean;
  adminDisplayName: string;
  onClose: () => void;
  onNotify?: (msg: string) => void;
}

const PLATFORM_META: Record<
  VoorheesSocialPlatform,
  { label: string; placeholder: string; color: string; bg: string }
> = {
  instagram: {
    label: 'Instagram',
    placeholder: 'https://instagram.com/seu_perfil',
    color: '#f472b6',
    bg: 'rgba(236, 72, 153, 0.16)',
  },
  youtube: {
    label: 'YouTube',
    placeholder: 'https://youtube.com/@seu_canal',
    color: '#f87171',
    bg: 'rgba(239, 68, 68, 0.16)',
  },
  twitch: {
    label: 'Twitch',
    placeholder: 'https://twitch.tv/seu_canal',
    color: '#c084fc',
    bg: 'rgba(168, 85, 247, 0.16)',
  },
  tiktok: {
    label: 'TikTok',
    placeholder: 'https://tiktok.com/@seu_perfil',
    color: '#38bdf8',
    bg: 'rgba(56, 189, 248, 0.16)',
  },
  discord: {
    label: 'Discord',
    placeholder: 'https://discord.gg/seu_convite',
    color: '#818cf8',
    bg: 'rgba(99, 102, 241, 0.16)',
  },
  x: {
    label: 'X / Twitter',
    placeholder: 'https://x.com/seu_perfil',
    color: '#e4e4e7',
    bg: 'rgba(161, 161, 170, 0.16)',
  },
  website: {
    label: 'Outro Link',
    placeholder: 'https://seu-site.com',
    color: '#fbbf24',
    bg: 'rgba(245, 158, 11, 0.16)',
  },
};

function renderPlatformIcon(platform: VoorheesSocialPlatform) {
  switch (platform) {
    case 'instagram':
      return <Instagram className="h-4 w-4" aria-hidden="true" />;
    case 'youtube':
      return <Youtube className="h-4 w-4" aria-hidden="true" />;
    case 'twitch':
      return <Tv className="h-4 w-4" aria-hidden="true" />;
    case 'tiktok':
      return <Video className="h-4 w-4" aria-hidden="true" />;
    case 'discord':
      return <MessageSquare className="h-4 w-4" aria-hidden="true" />;
    case 'x':
      return <Link2 className="h-4 w-4" aria-hidden="true" />;
    default:
      return <Globe className="h-4 w-4" aria-hidden="true" />;
  }
}

export function VoorheesModal({
  open,
  config,
  isGlobalAdmin,
  adminDisplayName,
  onClose,
  onNotify,
}: VoorheesModalProps) {
  const [editing, setEditing] = useState(false);
  const [bioDraft, setBioDraft] = useState('');
  const [socialsDraft, setSocialsDraft] = useState<VoorheesSocialLink[]>([]);
  const [newPlatform, setNewPlatform] = useState<VoorheesSocialPlatform>('instagram');
  const [newLabel, setNewLabel] = useState('');
  const [newUrl, setNewUrl] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setEditing(false);
    setError(null);
    setBioDraft(config.voorheesBio || '');
    setSocialsDraft(config.voorheesSocials ? [...config.voorheesSocials] : []);
    setNewLabel('');
    setNewUrl('');
  }, [open, config]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !busy) onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, busy, onClose]);

  if (!open) return null;

  const socials = config.voorheesSocials ?? [];
  const displayBio =
    (config.voorheesBio || '').trim() ||
    'Mestre e criador da Central de RPG\'s. Acompanhe os projetos, mesas e lives pelas redes sociais abaixo!';

  const handleAddLink = () => {
    setError(null);
    if (socialsDraft.length >= 8) {
      setError('Limite máximo de 8 redes sociais atingido.');
      return;
    }
    const safeUrl = safeVoorheesSocialUrl(newUrl);
    if (!safeUrl) {
      setError('Digite um endereço válido (ex: https://instagram.com/voorhees).');
      return;
    }
    const label = (newLabel.trim() || PLATFORM_META[newPlatform].label).slice(0, 40);
    const id = `soc_${Date.now().toString(36).slice(-6)}_${socialsDraft.length + 1}`.replace(
      /[^a-zA-Z0-9_-]/g,
      '',
    );
    setSocialsDraft((prev) => [...prev, { id, platform: newPlatform, label, url: safeUrl }]);
    setNewLabel('');
    setNewUrl('');
  };

  const handleRemoveLink = (id: string) => {
    setSocialsDraft((prev) => prev.filter((item) => item.id !== id));
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    // If user typed a link in the inputs and clicked Save directly, validate & append it cleanly
    let finalList = [...socialsDraft];
    if (newUrl.trim()) {
      const safeUrl = safeVoorheesSocialUrl(newUrl);
      if (!safeUrl) {
        setError('O link preenchido não é válido. Corrija ou limpe o campo.');
        return;
      }
      if (finalList.length < 8) {
        const label = (newLabel.trim() || PLATFORM_META[newPlatform].label).slice(0, 40);
        const id = `soc_${Date.now().toString(36).slice(-6)}`.replace(/[^a-zA-Z0-9_-]/g, '');
        finalList = [...finalList, { id, platform: newPlatform, label, url: safeUrl }];
      }
    }

    setBusy(true);
    try {
      await updateVoorheesProfile({
        bio: bioDraft,
        socials: finalList,
        currentConfig: config,
        updatedByName: adminDisplayName,
      });
      setEditing(false);
      setNewLabel('');
      setNewUrl('');
      onNotify?.('Painel "Conheça Voorhees" atualizado para todos!');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao salvar perfil do criador.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div
      className="animate-fade-in fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 backdrop-blur-sm"
      style={{ backgroundColor: 'rgba(0,0,0,0.68)' }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="voorhees-modal-title"
      onClick={() => {
        if (!busy) onClose();
      }}
    >
      <div
        className="animate-sheet-up relative w-full sm:max-w-lg max-h-[90dvh] overflow-y-auto rounded-t-3xl sm:rounded-[var(--theme-radius)] border p-5 sm:p-6 pb-safe space-y-4"
        style={{
          backgroundColor: 'var(--theme-surface)',
          borderColor: 'var(--theme-border-strong)',
          boxShadow: 'var(--theme-shadow-elevated)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <span
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[var(--theme-radius-sm)] border"
              style={{
                backgroundColor: 'var(--theme-accent-soft)',
                borderColor: 'var(--theme-accent)',
                color: 'var(--theme-accent-text)',
              }}
            >
              <Sparkles className="h-5 w-5" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <h2 id="voorhees-modal-title" className="theme-heading text-lg font-bold truncate">
                Conheça Voorhees
              </h2>
              <p className="text-xs" style={{ color: 'var(--theme-text-muted)' }}>
                Voorhees_S2 · Criador & Mestre
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {isGlobalAdmin && !editing && (
              <button
                type="button"
                onClick={() => setEditing(true)}
                className="touch-btn theme-btn-ghost flex h-10 items-center gap-1.5 px-3 text-xs font-bold"
              >
                <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                Editar
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              disabled={busy}
              aria-label="Fechar painel Conheça Voorhees"
              className="touch-btn flex h-10 w-10 items-center justify-center rounded-[var(--theme-radius-sm)]"
              style={{ color: 'var(--theme-text-muted)' }}
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {error && (
          <div className="rounded-xl border border-red-500/35 bg-red-500/10 px-3.5 py-2.5 text-xs text-red-200">
            {error}
          </div>
        )}

        {editing && isGlobalAdmin ? (
          <form onSubmit={(e) => void handleSave(e)} className="space-y-4">
            <div className="flex items-center gap-2 text-xs font-bold text-amber-300">
              <ShieldCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Editando para todos os jogadores</span>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="voorhees-bio-input"
                className="text-xs font-semibold"
                style={{ color: 'var(--theme-text-secondary)' }}
              >
                Sua biografia / apresentação
              </label>
              <textarea
                id="voorhees-bio-input"
                rows={3}
                maxLength={500}
                value={bioDraft}
                onChange={(e) => setBioDraft(e.target.value)}
                placeholder="Fale sobre suas mesas, horários de live, projetos..."
                className="theme-input w-full resize-none px-3 py-2 text-sm"
              />
            </div>

            {/* Existing links */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs font-semibold">
                <span style={{ color: 'var(--theme-text-secondary)' }}>
                  Suas redes sociais ({socialsDraft.length}/8)
                </span>
              </div>

              {socialsDraft.length > 0 && (
                <div className="space-y-1.5">
                  {socialsDraft.map((item) => {
                    const meta = PLATFORM_META[item.platform] ?? PLATFORM_META.website;
                    return (
                      <div
                        key={item.id}
                        className="theme-card-inset flex items-center justify-between gap-2 p-2.5"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span
                            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[var(--theme-radius-sm)]"
                            style={{ backgroundColor: meta.bg, color: meta.color }}
                          >
                            {renderPlatformIcon(item.platform)}
                          </span>
                          <div className="min-w-0">
                            <p className="text-xs font-bold truncate">
                              {item.label} · {meta.label}
                            </p>
                            <p
                              className="text-[11px] truncate"
                              style={{ color: 'var(--theme-text-muted)' }}
                            >
                              {item.url}
                            </p>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleRemoveLink(item.id)}
                          aria-label={`Remover ${item.label}`}
                          className="touch-btn flex h-9 w-9 shrink-0 items-center justify-center rounded-[var(--theme-radius-sm)] hover:bg-red-500/15"
                          style={{ color: 'var(--danger-text)' }}
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Add new link */}
              {socialsDraft.length < 8 && (
                <div className="theme-card-inset space-y-2.5 p-3">
                  <p className="text-xs font-bold">Adicionar rede social</p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <select
                      value={newPlatform}
                      onChange={(e) => setNewPlatform(e.target.value as VoorheesSocialPlatform)}
                      aria-label="Rede social"
                      className="theme-input h-10 px-3 text-xs"
                    >
                      {(Object.keys(PLATFORM_META) as VoorheesSocialPlatform[]).map((plat) => (
                        <option key={plat} value={plat}>
                          {PLATFORM_META[plat].label}
                        </option>
                      ))}
                    </select>
                    <input
                      type="text"
                      maxLength={40}
                      value={newLabel}
                      onChange={(e) => setNewLabel(e.target.value)}
                      placeholder="Nome ou @ (ex: @voorhees_s2)"
                      className="theme-input h-10 px-3 text-xs"
                    />
                  </div>
                  <div className="flex gap-2">
                    <input
                      type="url"
                      maxLength={300}
                      value={newUrl}
                      onChange={(e) => setNewUrl(e.target.value)}
                      placeholder={PLATFORM_META[newPlatform].placeholder}
                      className="theme-input h-10 flex-1 px-3 text-xs"
                    />
                    <button
                      type="button"
                      onClick={handleAddLink}
                      className="touch-btn theme-btn-ghost flex h-10 shrink-0 items-center gap-1 px-3 text-xs font-bold"
                    >
                      <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                      Incluir
                    </button>
                  </div>
                </div>
              )}
            </div>

            <div className="flex items-center justify-end gap-2 pt-1">
              <button
                type="button"
                disabled={busy}
                onClick={() => {
                  setEditing(false);
                  setError(null);
                  setBioDraft(config.voorheesBio || '');
                  setSocialsDraft(config.voorheesSocials ? [...config.voorheesSocials] : []);
                }}
                className="touch-btn theme-btn-ghost h-10 px-4 text-xs font-semibold"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={busy}
                className="touch-btn theme-btn-primary flex h-10 items-center gap-1.5 px-5 text-xs font-bold disabled:opacity-50"
              >
                <Save className="h-4 w-4" aria-hidden="true" />
                {busy ? 'Salvando...' : 'Salvar Alterações'}
              </button>
            </div>
          </form>
        ) : (
          <div className="space-y-4">
            <div className="theme-card-inset p-4">
              <p className="text-sm leading-relaxed whitespace-pre-wrap" style={{ color: 'var(--theme-text)' }}>
                {displayBio}
              </p>
            </div>

            <div className="space-y-2">
              <h3
                className="text-xs font-bold uppercase tracking-wider"
                style={{ color: 'var(--theme-text-muted)' }}
              >
                Redes Sociais
              </h3>
              {socials.length === 0 ? (
                <div className="theme-card-inset p-4 text-center space-y-2">
                  <p className="text-xs" style={{ color: 'var(--theme-text-muted)' }}>
                    {isGlobalAdmin
                      ? 'Você ainda não adicionou links de redes sociais. Clique em Editar acima para colocar seus links!'
                      : 'O criador ainda não adicionou links por aqui.'}
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {socials.map((item) => {
                    const meta = PLATFORM_META[item.platform] ?? PLATFORM_META.website;
                    return (
                      <a
                        key={item.id}
                        href={item.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="touch-btn theme-card-inset flex min-h-[48px] items-center justify-between gap-2.5 p-3 transition-colors hover:border-[var(--theme-accent)]"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span
                            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[var(--theme-radius-sm)]"
                            style={{ backgroundColor: meta.bg, color: meta.color }}
                          >
                            {renderPlatformIcon(item.platform)}
                          </span>
                          <div className="min-w-0">
                            <p className="text-xs font-bold truncate">{item.label}</p>
                            <p className="text-[11px] truncate" style={{ color: 'var(--theme-text-muted)' }}>
                              {meta.label}
                            </p>
                          </div>
                        </div>
                        <ExternalLink
                          className="h-3.5 w-3.5 shrink-0"
                          style={{ color: 'var(--theme-text-muted)' }}
                          aria-hidden="true"
                        />
                      </a>
                    );
                  })}
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={onClose}
              className="touch-btn theme-btn-ghost flex h-10 w-full items-center justify-center text-xs font-semibold"
            >
              Fechar
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
