import { FormEvent, useEffect, useRef, useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  Globe,
  LogIn,
  Send,
  ShieldCheck,
  Trash2,
  User as UserIcon,
} from 'lucide-react';
import {
  GlobalChatMessageDoc,
  safeHexColorOptional,
  safeProfilePhotoUrl,
} from '../services/partyService';

interface GlobalChatPanelProps {
  messages: GlobalChatMessageDoc[];
  currentUserId: string | null;
  isGlobalAdmin?: boolean;
  onSendMessage: (text: string) => Promise<void>;
  onDeleteMessage?: (messageId: string) => Promise<void>;
  onOpenPlayerProfile: (uid: string, fallbackName: string) => void;
  onSignIn: () => void;
}

function formatMessageTime(msg: GlobalChatMessageDoc): string {
  const date = msg.createdAt?.toDate ? msg.createdAt.toDate() : null;
  if (!date) return '';
  return date.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
}

export function GlobalChatPanel({
  messages,
  currentUserId,
  isGlobalAdmin = false,
  onSendMessage,
  onDeleteMessage,
  onOpenPlayerProfile,
  onSignIn,
}: GlobalChatPanelProps) {
  const [expanded, setExpanded] = useState(false);
  const [draft, setDraft] = useState('');
  const [sending, setSending] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const feedRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!expanded || !feedRef.current) return;
    feedRef.current.scrollTop = feedRef.current.scrollHeight;
  }, [expanded, messages.length]);

  const latest = messages.length > 0 ? messages[messages.length - 1] : null;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const clean = draft.trim();
    if (!clean || !currentUserId) return;
    setSending(true);
    try {
      await onSendMessage(clean);
      setDraft('');
    } finally {
      setSending(false);
    }
  };

  return (
    <section
      aria-label="Bate-papo Global do Servidor"
      className="theme-card overflow-hidden"
    >
      {/* Collapsible Header */}
      <button
        type="button"
        onClick={() => setExpanded((prev) => !prev)}
        aria-expanded={expanded}
        className="touch-btn flex w-full items-center justify-between gap-3 p-4 text-left transition-colors hover:bg-white/[0.03]"
      >
        <div className="flex items-center gap-3 min-w-0">
          <span
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[var(--theme-radius-sm)]"
            style={{
              backgroundColor: 'var(--theme-accent-soft)',
              color: 'var(--theme-accent-text)',
            }}
          >
            <Globe className="h-5 w-5" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h2 className="theme-heading text-sm sm:text-base font-bold">
                Bate-papo Global
              </h2>
              {currentUserId && messages.length > 0 && (
                <span
                  className="font-mono text-xs font-bold tabular-nums"
                  style={{ color: 'var(--theme-accent-text)' }}
                >
                  ({messages.length})
                </span>
              )}
            </div>
            <p className="text-xs truncate" style={{ color: 'var(--theme-text-muted)' }}>
              {expanded
                ? 'Converse com todos os jogadores do servidor · toque em um nome para ver o perfil'
                : currentUserId
                  ? latest
                    ? `${latest.senderName}: ${latest.text}`
                    : 'Sala aberta para todos os jogadores do servidor'
                  : 'Entre na sua conta para conversar com todo o servidor'}
            </p>
          </div>
        </div>

        <span
          className="flex h-9 shrink-0 items-center gap-1 rounded-[var(--theme-radius-sm)] border px-3 text-xs font-bold"
          style={{
            backgroundColor: 'var(--theme-surface-inset)',
            borderColor: 'var(--theme-border)',
            color: 'var(--theme-text)',
          }}
        >
          {expanded ? (
            <>
              Recolher
              <ChevronUp className="h-4 w-4" aria-hidden="true" />
            </>
          ) : (
            <>
              Abrir
              <ChevronDown className="h-4 w-4" aria-hidden="true" />
            </>
          )}
        </span>
      </button>

      {/* Expanded Chat Body */}
      {expanded && (
        <div
          className="border-t p-4 space-y-3"
          style={{ borderColor: 'var(--theme-divider)' }}
        >
          {!currentUserId ? (
            <div className="theme-card-inset p-5 text-center space-y-3">
              <p className="text-sm font-semibold">
                Entre na sua conta para participar do Bate-papo Global
              </p>
              <p className="text-xs" style={{ color: 'var(--theme-text-muted)' }}>
                Todos os usuários conectados ao servidor podem enviar mensagens e visitar perfis por aqui.
              </p>
              <button
                type="button"
                onClick={onSignIn}
                className="touch-btn theme-btn-primary inline-flex h-10 items-center gap-2 px-5 text-xs font-bold"
              >
                <LogIn className="h-4 w-4" />
                Entrar / Criar Conta
              </button>
            </div>
          ) : (
            <>
              <div
                ref={feedRef}
                className="max-h-72 min-h-[150px] overflow-y-auto space-y-2 pr-1"
              >
                {messages.length === 0 ? (
                  <div className="theme-card-inset p-6 text-center text-xs" style={{ color: 'var(--theme-text-muted)' }}>
                    Nenhuma mensagem ainda. Mande um oi para o pessoal do servidor!
                  </div>
                ) : (
                  messages.map((msg) => {
                    const isMine = msg.senderUid === currentUserId;
                    const canDelete = Boolean(onDeleteMessage && (isMine || isGlobalAdmin));
                    const accent = safeHexColorOptional(msg.senderAccentColor) || 'var(--theme-accent)';
                    const photo = safeProfilePhotoUrl(msg.senderPhotoUrl);
                    const timeStr = formatMessageTime(msg);
                    const meta = [msg.senderTitle, msg.senderClass].filter(Boolean).join(' · ');

                    return (
                      <div
                        key={msg.id}
                        className="theme-card-inset flex items-start gap-2.5 px-3 py-2.5"
                      >
                        <button
                          type="button"
                          onClick={() => onOpenPlayerProfile(msg.senderUid, msg.senderName)}
                          title={`Ver perfil de ${msg.senderName}`}
                          className="h-9 w-9 shrink-0 overflow-hidden rounded-xl border flex items-center justify-center cursor-pointer transition-transform hover:scale-105"
                          style={{
                            borderColor: accent,
                            backgroundColor: 'var(--theme-surface)',
                          }}
                        >
                          {photo ? (
                            <img
                              src={photo}
                              alt={msg.senderName}
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <UserIcon className="h-4 w-4" style={{ color: 'var(--theme-text-muted)' }} />
                          )}
                        </button>

                        <div className="flex-1 min-w-0">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex flex-wrap items-center gap-1.5 min-w-0">
                              <button
                                type="button"
                                onClick={() => onOpenPlayerProfile(msg.senderUid, msg.senderName)}
                                className="text-xs font-bold hover:underline truncate max-w-[170px] cursor-pointer"
                                style={{ color: accent }}
                              >
                                {msg.senderName}
                                {isMine ? ' (Você)' : ''}
                              </button>
                              {msg.isAdmin && (
                                <ShieldCheck
                                  className="h-3.5 w-3.5 shrink-0 text-amber-300"
                                  aria-label="Admin"
                                />
                              )}
                              {meta && (
                                <span
                                  className="text-[10px] truncate max-w-[180px]"
                                  style={{ color: 'var(--theme-text-muted)' }}
                                >
                                  · {meta}
                                </span>
                              )}
                            </div>

                            <div className="flex items-center gap-1.5 shrink-0">
                              {timeStr && (
                                <span
                                  className="font-mono text-[10px] tabular-nums"
                                  style={{ color: 'var(--theme-text-subtle)' }}
                                >
                                  {timeStr}
                                </span>
                              )}
                              {canDelete && (
                                <button
                                  type="button"
                                  disabled={deletingId === msg.id}
                                  onClick={async () => {
                                    if (!onDeleteMessage) return;
                                    setDeletingId(msg.id);
                                    try {
                                      await onDeleteMessage(msg.id);
                                    } finally {
                                      setDeletingId((cur) => (cur === msg.id ? null : cur));
                                    }
                                  }}
                                  aria-label="Apagar mensagem"
                                  className="flex h-6 w-6 items-center justify-center rounded-md hover:bg-red-500/15 text-zinc-400 hover:text-red-300 cursor-pointer disabled:opacity-40"
                                >
                                  <Trash2 className="h-3 w-3" />
                                </button>
                              )}
                            </div>
                          </div>

                          <p className="mt-1 text-xs sm:text-sm leading-relaxed break-words">
                            {msg.text}
                          </p>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>

              <form onSubmit={(e) => void handleSubmit(e)} className="flex gap-2">
                <input
                  type="text"
                  maxLength={400}
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  placeholder="Escreva no bate-papo global do servidor..."
                  aria-label="Mensagem no bate-papo global"
                  className="theme-input h-11 flex-1 px-3.5 text-sm"
                />
                <button
                  type="submit"
                  disabled={sending || !draft.trim()}
                  className="touch-btn theme-btn-primary flex h-11 items-center gap-1.5 px-4 text-xs font-bold whitespace-nowrap disabled:opacity-40"
                >
                  <Send className="h-3.5 w-3.5" aria-hidden="true" />
                  {sending ? '...' : 'Enviar'}
                </button>
              </form>
            </>
          )}
        </div>
      )}
    </section>
  );
}
