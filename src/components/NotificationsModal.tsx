import { ChangeEvent, FormEvent, useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  Bell,
  Calendar,
  Globe,
  ImagePlus,
  LogIn,
  MessageSquare,
  Plus,
  Radio,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import {
  GlobalNotificationDoc,
  NotificationKind,
  PartyNotificationDoc,
} from '../services/partyService';
import { GAME_GALLERY, compressImageFile } from './IconLibrary';

export type NotificationScope = 'global' | 'party';

export interface UnifiedNotificationItem {
  id: string;
  scope: NotificationScope;
  authorUid: string;
  authorName: string;
  kind: NotificationKind;
  title: string;
  message: string;
  eventDate: string;
  imageUrl?: string;
  createdAtMs: number;
}

interface NotificationsModalProps {
  open: boolean;
  variant?: 'modal' | 'drawer';
  currentUserId: string | null;
  isOwner: boolean;
  hasActiveParty: boolean;
  partyNotifications: PartyNotificationDoc[];
  globalNotifications: GlobalNotificationDoc[];
  onSignIn: () => void;
  onCreateNotification: (payload: {
    scope: NotificationScope;
    title: string;
    message: string;
    kind: NotificationKind;
    eventDate: string;
    imageUrl: string;
  }) => Promise<void>;
  onDeleteNotification: (id: string, scope: NotificationScope) => Promise<void>;
  onClose: () => void;
}

const KIND_META: Record<
  NotificationKind,
  { label: string; icon: typeof Bell; color: string; bg: string }
> = {
  event: {
    label: 'Evento',
    icon: Calendar,
    color: '#fbbf24',
    bg: 'rgba(245, 158, 11, 0.16)',
  },
  session: {
    label: 'Sessão',
    icon: Radio,
    color: '#34d399',
    bg: 'rgba(16, 185, 129, 0.16)',
  },
  alert: {
    label: 'Aviso',
    icon: AlertTriangle,
    color: '#f87171',
    bg: 'rgba(239, 68, 68, 0.16)',
  },
  message: {
    label: 'Recado',
    icon: MessageSquare,
    color: '#60a5fa',
    bg: 'rgba(59, 130, 246, 0.16)',
  },
};

export function NotificationsModal({
  open,
  variant = 'modal',
  currentUserId,
  isOwner,
  hasActiveParty,
  partyNotifications,
  globalNotifications,
  onSignIn,
  onCreateNotification,
  onDeleteNotification,
  onClose,
}: NotificationsModalProps) {
  const [showForm, setShowForm] = useState(false);
  const [scope, setScope] = useState<NotificationScope>('global');
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [kind, setKind] = useState<NotificationKind>('alert');
  const [eventDate, setEventDate] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [imageError, setImageError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  if (!open) return null;

  const unifiedList: UnifiedNotificationItem[] = [
    ...globalNotifications.map((n) => ({
      id: n.id,
      scope: 'global' as const,
      authorUid: n.authorUid,
      authorName: n.authorName,
      kind: n.kind,
      title: n.title,
      message: n.message,
      eventDate: n.eventDate,
      imageUrl: n.imageUrl,
      createdAtMs: n.createdAt?.toMillis?.() ?? 0,
    })),
    ...partyNotifications.map((n) => ({
      id: n.id,
      scope: 'party' as const,
      authorUid: n.ownerId,
      authorName: n.authorName,
      kind: n.kind,
      title: n.title,
      message: n.message,
      eventDate: n.eventDate,
      imageUrl: n.imageUrl ?? '',
      createdAtMs: n.createdAt?.toMillis?.() ?? 0,
    })),
  ].sort((a, b) => b.createdAtMs - a.createdAtMs);

  const handleFilePick = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setImageError('');
    try {
      const compressed = await compressImageFile(file, 640, 0.78);
      if (compressed.length > 215000) {
        const smaller = await compressImageFile(file, 420, 0.68);
        if (smaller.length > 215000) {
          setImageError('Imagem muito pesada. Escolha outra menor.');
          return;
        }
        setImageUrl(smaller);
      } else {
        setImageUrl(compressed);
      }
    } catch (err) {
      setImageError(err instanceof Error ? err.message : 'Erro ao carregar imagem.');
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const cleanTitle = title.trim();
    const cleanMsg = message.trim();
    if (!cleanTitle) return;
    const effectiveScope: NotificationScope =
      isOwner && hasActiveParty ? scope : 'global';
    setSubmitting(true);
    try {
      await onCreateNotification({
        scope: effectiveScope,
        title: cleanTitle,
        message: cleanMsg,
        kind,
        eventDate: eventDate.trim(),
        imageUrl,
      });
      setTitle('');
      setMessage('');
      setEventDate('');
      setImageUrl('');
      setImageError('');
      setShowForm(false);
    } finally {
      setSubmitting(false);
    }
  };

  const isDrawer = variant === 'drawer';

  return (
    <div
      className={`animate-fade-in fixed inset-0 z-50 flex ${
        isDrawer
          ? 'justify-end'
          : 'items-end sm:items-center justify-center p-0 sm:p-4'
      }`}
      role="dialog"
      aria-modal="true"
      aria-labelledby="notifications-title"
    >
      <div
        className="absolute inset-0 bg-black/65 backdrop-blur-xs"
        onClick={onClose}
        aria-hidden="true"
      />
      <div
        className={`relative w-full overflow-y-auto border ${
          isDrawer
            ? 'animate-drawer-in h-dvh max-w-md border-l p-5 sm:p-6 pb-safe'
            : 'animate-sheet-up sm:max-w-lg max-h-[90dvh] rounded-t-[var(--theme-radius)] sm:rounded-[var(--theme-radius)] p-5 sm:p-6'
        }`}
        style={{
          backgroundColor: 'var(--theme-surface)',
          borderColor: 'var(--theme-border-strong)',
          boxShadow: 'var(--theme-shadow-elevated)',
        }}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <span
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[var(--theme-radius-sm)]"
              style={{
                backgroundColor: 'var(--theme-accent-soft)',
                color: 'var(--theme-accent-text)',
              }}
            >
              <Bell className="h-5 w-5" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <h2 id="notifications-title" className="theme-heading text-lg font-bold">
                Notificações & Eventos
              </h2>
              <p className="text-xs" style={{ color: 'var(--theme-text-muted)' }}>
                {isOwner
                  ? 'Veja avisos e eventos ou envie recados com texto e foto para todos no app.'
                  : 'Acompanhe os avisos, datas de sessão e recados do Mestre.'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar notificações"
            className="touch-btn flex h-10 w-10 shrink-0 items-center justify-center rounded-[var(--theme-radius-sm)]"
            style={{ color: 'var(--theme-text-muted)' }}
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Create notification CTA / form (Admin only) */}
        {isOwner ? (
          <div className="mt-4">
            {!currentUserId ? (
              <div className="theme-card-inset flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5">
                <p className="text-xs" style={{ color: 'var(--theme-text-muted)' }}>
                  Entre na sua conta para publicar notificações com texto ou fotos.
                </p>
              <button
                type="button"
                onClick={onSignIn}
                className="touch-btn theme-btn-primary inline-flex h-9 shrink-0 items-center justify-center gap-1.5 px-3.5 text-xs font-bold"
              >
                <LogIn className="h-3.5 w-3.5" aria-hidden="true" />
                Entrar / Criar Conta
              </button>
            </div>
          ) : !showForm ? (
            <button
              type="button"
              onClick={() => setShowForm(true)}
              className="touch-btn theme-btn-primary flex h-10 w-full items-center justify-center gap-2 px-4 text-xs font-bold"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              Criar notificação ou evento
            </button>
          ) : (
            <form
              onSubmit={(e) => void handleSubmit(e)}
              className="theme-card-inset space-y-3 p-4"
            >
              {isOwner && hasActiveParty && (
                <div className="grid grid-cols-2 gap-1.5">
                  <button
                    type="button"
                    onClick={() => setScope('global')}
                    className="touch-btn flex h-9 items-center justify-center gap-1.5 rounded-[var(--theme-radius-sm)] border px-2 text-xs font-semibold transition-colors"
                    style={
                      scope === 'global'
                        ? {
                            backgroundColor: 'var(--theme-accent)',
                            color: 'var(--theme-accent-contrast)',
                            borderColor: 'var(--theme-accent)',
                          }
                        : {
                            backgroundColor: 'var(--theme-surface)',
                            color: 'var(--theme-text-secondary)',
                            borderColor: 'var(--theme-border)',
                          }
                    }
                  >
                    <Globe className="h-3.5 w-3.5" />
                    Todos no app
                  </button>
                  <button
                    type="button"
                    onClick={() => setScope('party')}
                    className="touch-btn flex h-9 items-center justify-center gap-1.5 rounded-[var(--theme-radius-sm)] border px-2 text-xs font-semibold transition-colors"
                    style={
                      scope === 'party'
                        ? {
                            backgroundColor: 'var(--theme-accent)',
                            color: 'var(--theme-accent-contrast)',
                            borderColor: 'var(--theme-accent)',
                          }
                        : {
                            backgroundColor: 'var(--theme-surface)',
                            color: 'var(--theme-text-secondary)',
                            borderColor: 'var(--theme-border)',
                          }
                    }
                  >
                    <Users className="h-3.5 w-3.5" />
                    Só esta mesa
                  </button>
                </div>
              )}

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                {(['alert', 'event', 'session', 'message'] as NotificationKind[]).map(
                  (k) => {
                    const meta = KIND_META[k];
                    const active = kind === k;
                    return (
                      <button
                        key={k}
                        type="button"
                        onClick={() => setKind(k)}
                        className="touch-btn h-8 rounded-[var(--theme-radius-sm)] border text-xs font-semibold transition-colors"
                        style={
                          active
                            ? {
                                backgroundColor: meta.bg,
                                color: meta.color,
                                borderColor: meta.color,
                              }
                            : {
                                backgroundColor: 'var(--theme-surface)',
                                color: 'var(--theme-text-secondary)',
                                borderColor: 'var(--theme-border)',
                              }
                        }
                      >
                        {meta.label}
                      </button>
                    );
                  },
                )}
              </div>

              <input
                type="text"
                maxLength={80}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Título do aviso ou evento..."
                className="theme-input h-10 w-full px-3 text-sm"
                required
              />

              <input
                type="text"
                maxLength={60}
                value={eventDate}
                onChange={(e) => setEventDate(e.target.value)}
                placeholder="Data / horário (opcional, ex: Hoje às 21h)"
                className="theme-input h-10 w-full px-3 text-xs"
              />

              <textarea
                maxLength={400}
                rows={2}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Escreva sua mensagem para os jogadores..."
                className="theme-input w-full resize-none px-3 py-2 text-xs"
              />

              {/* Photo attachment picker */}
              <div className="space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span
                    className="text-[11px] font-semibold"
                    style={{ color: 'var(--theme-text-muted)' }}
                  >
                    Foto opcional
                  </span>
                  <div className="flex items-center gap-1.5">
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      onChange={(e) => void handleFilePick(e)}
                      className="hidden"
                    />
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="touch-btn theme-btn-ghost flex h-8 items-center gap-1.5 px-2.5 text-xs font-semibold"
                    >
                      <ImagePlus className="h-3.5 w-3.5" aria-hidden="true" />
                      {imageUrl ? 'Trocar foto' : 'Anexar foto'}
                    </button>
                    {imageUrl && (
                      <button
                        type="button"
                        onClick={() => {
                          setImageUrl('');
                          setImageError('');
                        }}
                        className="touch-btn flex h-8 items-center gap-1 rounded-[var(--theme-radius-sm)] px-2 text-xs font-semibold text-red-400 hover:bg-red-500/15"
                      >
                        <X className="h-3.5 w-3.5" />
                        Remover
                      </button>
                    )}
                  </div>
                </div>

                {/* Built-in quick illustration presets */}
                {!imageUrl && (
                  <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                    {GAME_GALLERY.slice(0, 6).map((asset) => (
                      <button
                        key={asset.url}
                        type="button"
                        onClick={() => {
                          setImageUrl(asset.url);
                          setImageError('');
                        }}
                        title={`Usar ilustração: ${asset.label}`}
                        className="h-10 w-10 shrink-0 overflow-hidden rounded-[var(--theme-radius-sm)] border transition-transform hover:scale-105"
                        style={{ borderColor: 'var(--theme-border)' }}
                      >
                        <img
                          src={asset.url}
                          alt={asset.label}
                          className="h-full w-full object-cover"
                        />
                      </button>
                    ))}
                  </div>
                )}

                {imageError && (
                  <p className="text-[11px] font-semibold text-red-400">{imageError}</p>
                )}

                {imageUrl && (
                  <div
                    className="overflow-hidden rounded-[var(--theme-radius-sm)] border"
                    style={{ borderColor: 'var(--theme-border)' }}
                  >
                    <img
                      src={imageUrl}
                      alt="Prévia da notificação"
                      className="max-h-44 w-full object-cover"
                    />
                  </div>
                )}
              </div>

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setShowForm(false);
                    setImageUrl('');
                    setImageError('');
                  }}
                  className="touch-btn theme-btn-ghost h-9 px-3 text-xs font-semibold"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={submitting || !title.trim()}
                  className="touch-btn theme-btn-primary h-9 px-4 text-xs font-bold disabled:opacity-40"
                >
                  {submitting ? 'Enviando...' : 'Publicar'}
                </button>
              </div>
              </form>
            )}
          </div>
        ) : (
          <div className="mt-4 theme-card-inset px-3.5 py-2.5">
            <p className="text-xs" style={{ color: 'var(--theme-text-muted)' }}>
              Apenas a conta do Mestre pode criar ou remover avisos e eventos.
            </p>
          </div>
        )}

        {/* Unified Feed */}
        <div className="mt-4 space-y-2.5">
          {unifiedList.length === 0 ? (
            <div className="theme-card-inset p-5 text-center space-y-1">
              <p className="text-sm font-semibold">Nenhuma notificação ainda</p>
              <p className="text-xs" style={{ color: 'var(--theme-text-muted)' }}>
                {isOwner
                  ? 'Crie um aviso em texto ou com foto acima para todos verem no sininho.'
                  : 'Quando o Mestre publicar um aviso ou horário de sessão, aparecerá aqui.'}
              </p>
            </div>
          ) : (
            unifiedList.map((n) => {
              const meta = KIND_META[n.kind] ?? KIND_META.message;
              const Icon = meta.icon;
              const canDelete = isOwner;
              return (
                <article
                  key={`${n.scope}-${n.id}`}
                  className="theme-card-inset flex flex-col gap-2.5 p-3.5"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-2.5 min-w-0">
                      <span
                        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[var(--theme-radius-sm)] mt-0.5"
                        style={{ backgroundColor: meta.bg, color: meta.color }}
                      >
                        <Icon className="h-4 w-4" aria-hidden="true" />
                      </span>
                      <div className="min-w-0 space-y-0.5">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span
                            className="rounded px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide"
                            style={{ backgroundColor: meta.bg, color: meta.color }}
                          >
                            {meta.label}
                          </span>
                          <span
                            className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[10px] font-semibold"
                            style={{
                              backgroundColor: 'var(--theme-surface)',
                              color: 'var(--theme-text-muted)',
                            }}
                          >
                            {n.scope === 'global' ? (
                              <>
                                <Globe className="h-2.5 w-2.5" aria-hidden="true" />
                                Todos no app
                              </>
                            ) : (
                              <>
                                <Users className="h-2.5 w-2.5" aria-hidden="true" />
                                Mesa
                              </>
                            )}
                          </span>
                          {n.eventDate && (
                            <span
                              className="text-[11px] font-semibold"
                              style={{ color: 'var(--theme-accent-text)' }}
                            >
                              {n.eventDate}
                            </span>
                          )}
                        </div>
                        <h3 className="text-sm font-bold leading-snug">{n.title}</h3>
                        {n.message && (
                          <p
                            className="text-xs leading-relaxed whitespace-pre-wrap"
                            style={{ color: 'var(--theme-text-muted)' }}
                          >
                            {n.message}
                          </p>
                        )}
                        <p className="text-[10px]" style={{ color: 'var(--theme-text-subtle)' }}>
                          Por {n.authorName}
                        </p>
                      </div>
                    </div>
                    {canDelete && (
                      <button
                        type="button"
                        onClick={() => void onDeleteNotification(n.id, n.scope)}
                        aria-label={`Remover aviso ${n.title}`}
                        className="touch-btn flex h-8 w-8 shrink-0 items-center justify-center rounded-[var(--theme-radius-sm)] hover:bg-red-500/15"
                        style={{ color: 'var(--theme-text-subtle)' }}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>

                  {n.imageUrl && (
                    <div
                      className="overflow-hidden rounded-[var(--theme-radius-sm)] border"
                      style={{ borderColor: 'var(--theme-border)' }}
                    >
                      <img
                        src={n.imageUrl}
                        alt={n.title}
                        className="max-h-60 w-full object-cover"
                      />
                    </div>
                  )}
                </article>
              );
            })
          )}
        </div>

        <button
          type="button"
          onClick={onClose}
          className="touch-btn theme-btn-ghost mt-5 flex h-10 w-full items-center justify-center text-xs font-semibold"
        >
          Fechar
        </button>
      </div>
    </div>
  );
}
