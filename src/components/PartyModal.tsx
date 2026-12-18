import { FormEvent, useEffect, useState } from 'react';
import {
  Check,
  Copy,
  Eye,
  Link2,
  LogIn,
  LogOut,
  Radio,
  Share2,
  StopCircle,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import { User } from 'firebase/auth';
import {
  LiveViewer,
  buildLivePartyInviteLink,
  isValidPartyCode,
} from '../services/partyService';

interface PartyModalProps {
  open: boolean;
  user: User | null;
  authReady: boolean;
  activePartyId: string | null;
  lobbyOpen?: boolean;
  groupName: string;
  viewers: LiveViewer[];
  syncStatus: 'idle' | 'syncing' | 'synced' | 'error';
  onSignIn: () => Promise<void>;
  onSignOut: () => Promise<void>;
  onChangeGroupName: (name: string) => void;
  onCreateLiveParty: (name: string) => Promise<void>;
  onShareInvite?: () => Promise<void>;
  onCloseSession?: () => Promise<void>;
  onReopenSession?: () => Promise<void>;
  onDisconnectParty: () => void;
  onDeleteLiveParty: () => Promise<void>;
  onJoinByCode: (code: string) => void;
  onRemoveViewer: (viewerUid: string, seatNumber?: number) => Promise<void>;
  onOpenPreview: () => void;
  onClose: () => void;
}

export function PartyModal({
  open,
  user,
  authReady,
  activePartyId,
  lobbyOpen = true,
  groupName,
  viewers,
  syncStatus,
  onSignIn,
  onSignOut,
  onChangeGroupName,
  onCreateLiveParty,
  onShareInvite,
  onCloseSession,
  onReopenSession,
  onDisconnectParty,
  onDeleteLiveParty,
  onJoinByCode,
  onRemoveViewer,
  onOpenPreview,
  onClose,
}: PartyModalProps) {
  const [copied, setCopied] = useState(false);
  const [busy, setBusy] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [joinCode, setJoinCode] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [confirmCloseSession, setConfirmCloseSession] = useState(false);

  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  useEffect(() => {
    if (!open) {
      setErrorMsg(null);
      setConfirmDelete(false);
      setConfirmCloseSession(false);
      setCopied(false);
    }
  }, [open]);

  if (!open) return null;

  const inviteUrl = activePartyId ? buildLivePartyInviteLink(activePartyId) : '';

  const handleCopy = async () => {
    if (!inviteUrl) return;
    try {
      await navigator.clipboard.writeText(inviteUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      const input = document.getElementById(
        'live-party-invite-url',
      ) as HTMLInputElement | null;
      if (input) {
        input.select();
        document.execCommand('copy');
        setCopied(true);
        window.setTimeout(() => setCopied(false), 2200);
      }
    }
  };

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setErrorMsg(null);
    try {
      await onCreateLiveParty(groupName.trim() || 'Grupo de RPG');
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : 'Não foi possível criar o grupo ao vivo.',
      );
    } finally {
      setBusy(false);
    }
  };

  const handleSignIn = async () => {
    setBusy(true);
    setErrorMsg(null);
    try {
      await onSignIn();
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Erro ao entrar com Google.',
      );
    } finally {
      setBusy(false);
    }
  };

  const handleJoin = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = joinCode.trim();
    const extracted = trimmed.includes('#party=')
      ? decodeURIComponent(trimmed.split('#party=')[1] ?? '').trim()
      : trimmed;
    if (!isValidPartyCode(extracted)) {
      setErrorMsg('Código de grupo inválido.');
      return;
    }
    setErrorMsg(null);
    onJoinByCode(extracted);
    setJoinCode('');
    onClose();
  };

  const handleDelete = async () => {
    setBusy(true);
    setErrorMsg(null);
    try {
      await onDeleteLiveParty();
      setConfirmDelete(false);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Não foi possível excluir o grupo.',
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <div
      className="animate-fade-in fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 backdrop-blur-sm"
      style={{ backgroundColor: 'var(--theme-overlay)' }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="party-modal-title"
      onClick={onClose}
    >
      <div
        className="animate-sheet-up theme-card w-full sm:max-w-lg max-h-[90dvh] overflow-y-auto p-6 pb-safe rounded-t-3xl sm:rounded-[var(--theme-radius)]"
        style={{ backgroundColor: 'var(--theme-surface-elevated)' }}
        onClick={(e) => e.stopPropagation()}
      >
        <div
          aria-hidden="true"
          className="mx-auto mb-4 h-1.5 w-10 rounded-full sm:hidden"
          style={{ backgroundColor: 'var(--theme-border-strong)' }}
        />

        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <span
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[var(--theme-radius-sm)]"
              style={{
                backgroundColor: 'var(--theme-accent-soft)',
                color: 'var(--theme-accent-text)',
              }}
              aria-hidden="true"
            >
              <Users className="h-5 w-5" />
            </span>
            <div>
              <h2 id="party-modal-title" className="theme-heading text-lg font-bold">
                Grupo ao vivo (Party)
              </h2>
              <p className="mt-0.5 text-sm" style={{ color: 'var(--theme-text-muted)' }}>
                Só você edita. Amigos convidados acompanham em tempo real.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar grupo"
            className="touch-btn flex h-11 w-11 shrink-0 items-center justify-center rounded-[var(--theme-radius-sm)]"
            style={{ color: 'var(--theme-text-muted)' }}
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {errorMsg && (
          <div
            role="alert"
            className="mt-4 rounded-[var(--theme-radius-sm)] border px-3.5 py-2.5 text-xs font-medium"
            style={{
              backgroundColor: 'var(--danger-bg)',
              borderColor: 'var(--danger-border)',
              color: 'var(--danger-text)',
            }}
          >
            {errorMsg}
          </div>
        )}

        {/* Auth section */}
        <div className="theme-card-inset mt-5 p-4">
          {!authReady ? (
            <p className="text-sm" style={{ color: 'var(--theme-text-muted)' }}>
              Verificando sessão...
            </p>
          ) : user ? (
            <div className="flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p
                  className="text-sm font-semibold truncate"
                  style={{ color: 'var(--theme-text)' }}
                >
                  {user.displayName || 'Conta conectada'}
                </p>
                <p
                  className="text-xs truncate"
                  style={{ color: 'var(--theme-text-muted)' }}
                >
                  {user.email}
                </p>
              </div>
              <button
                type="button"
                onClick={() => void onSignOut()}
                disabled={busy}
                className="touch-btn theme-btn-ghost flex h-10 shrink-0 items-center gap-1.5 px-3 text-xs font-semibold whitespace-nowrap"
              >
                <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                Sair
              </button>
            </div>
          ) : (
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <p
                  className="text-sm font-semibold"
                  style={{ color: 'var(--theme-text)' }}
                >
                  Entre para transmitir ao vivo
                </p>
                <p
                  className="text-xs mt-0.5"
                  style={{ color: 'var(--theme-text-muted)' }}
                >
                  Sua conta garante que apenas você possa editar o grupo.
                </p>
              </div>
              <button
                type="button"
                onClick={() => void handleSignIn()}
                disabled={busy}
                className="touch-btn theme-btn-primary flex h-11 shrink-0 items-center justify-center gap-2 px-4 text-sm font-semibold whitespace-nowrap"
              >
                <LogIn className="h-4 w-4" aria-hidden="true" />
                Entrar / Criar Conta
              </button>
            </div>
          )}
        </div>

        {/* Owner live party controls */}
        {user && !activePartyId && (
          <form onSubmit={handleCreate} className="mt-5 space-y-3">
            <div>
              <label
                htmlFor="party-group-name"
                className="mb-1.5 block text-xs font-semibold"
                style={{ color: 'var(--theme-text-secondary)' }}
              >
                Nome do grupo
              </label>
              <input
                id="party-group-name"
                type="text"
                value={groupName}
                onChange={(e) => onChangeGroupName(e.target.value)}
                placeholder="Ex: Companhia da Capela"
                maxLength={60}
                className="theme-input h-11 w-full px-3.5 text-sm"
              />
            </div>

            <button
              type="submit"
              disabled={busy}
              className="touch-btn theme-btn-primary flex h-12 w-full items-center justify-center gap-2 px-4 text-sm font-semibold whitespace-nowrap transition-transform active:scale-[0.98]"
            >
              <Radio className="h-4 w-4" aria-hidden="true" />
              {busy ? 'Criando grupo...' : 'Criar grupo ao vivo'}
            </button>
          </form>
        )}

        {user && activePartyId && (
          <div className="mt-5 space-y-4">
            <div className="theme-card-inset p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs font-semibold">
                  <Link2
                    className="h-4 w-4 shrink-0"
                    style={{ color: 'var(--theme-accent-text)' }}
                    aria-hidden="true"
                  />
                  <span style={{ color: 'var(--theme-text)' }}>
                    Convite em tempo real · Código{' '}
                    <span className="font-mono">{activePartyId}</span>
                  </span>
                </div>

                <span
                  className="text-xs"
                  style={{ color: 'var(--theme-text-muted)' }}
                >
                  {syncStatus === 'syncing'
                    ? 'Sincronizando...'
                    : syncStatus === 'error'
                      ? 'Falha ao sincronizar'
                      : 'Transmitindo ao vivo'}
                </span>
              </div>

              <div className="mt-3">
                <label
                  htmlFor="party-group-name-edit"
                  className="mb-1 block text-xs font-medium"
                  style={{ color: 'var(--theme-text-muted)' }}
                >
                  Nome do grupo
                </label>
                <input
                  id="party-group-name-edit"
                  type="text"
                  value={groupName}
                  onChange={(e) => onChangeGroupName(e.target.value)}
                  maxLength={60}
                  className="theme-input h-10 w-full px-3 text-sm"
                />
              </div>

              <div className="mt-3 flex flex-col sm:flex-row gap-2">
                <label htmlFor="live-party-invite-url" className="sr-only">
                  Link de convite ao vivo
                </label>
                <input
                  id="live-party-invite-url"
                  type="text"
                  readOnly
                  value={inviteUrl}
                  onFocus={(e) => e.currentTarget.select()}
                  className="theme-input h-11 flex-1 px-3 font-mono text-xs truncate"
                />
                <button
                  type="button"
                  onClick={() => void handleCopy()}
                  className="touch-btn theme-btn-primary flex h-11 shrink-0 items-center justify-center gap-2 px-4 text-sm font-semibold whitespace-nowrap transition-transform active:scale-[0.98]"
                >
                  {copied ? (
                    <>
                      <Check className="h-4 w-4" aria-hidden="true" />
                      Copiado
                    </>
                  ) : (
                    <>
                      <Copy className="h-4 w-4" aria-hidden="true" />
                      Copiar convite
                    </>
                  )}
                </button>
                {onShareInvite && (
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => void onShareInvite()}
                    className="touch-btn theme-btn-ghost flex h-11 shrink-0 items-center justify-center gap-2 px-4 text-sm font-semibold whitespace-nowrap"
                  >
                    <Share2 className="h-4 w-4" aria-hidden="true" />
                    Compartilhar
                  </button>
                )}
              </div>

              {(onCloseSession || onReopenSession) && (
                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-[var(--theme-radius-sm)] border p-2.5" style={{ borderColor: 'var(--theme-border)' }}>
                  <span className="text-xs font-medium" style={{ color: 'var(--theme-text-muted)' }}>
                    {lobbyOpen ? 'Sessão aberta aos jogadores' : 'Sessão encerrada (lobby salvo)'}
                  </span>
                  {lobbyOpen && onCloseSession ? (
                    !confirmCloseSession ? (
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => setConfirmCloseSession(true)}
                        className="touch-btn flex h-9 items-center gap-1.5 rounded-[var(--theme-radius-sm)] border px-3 text-xs font-bold whitespace-nowrap"
                        style={{
                          backgroundColor: 'var(--danger-bg)',
                          color: 'var(--danger-text)',
                          borderColor: 'var(--danger-border)',
                        }}
                      >
                        <StopCircle className="h-3.5 w-3.5" aria-hidden="true" />
                        Encerrar sessão
                      </button>
                    ) : (
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          disabled={busy}
                          onClick={async () => {
                            setBusy(true);
                            setErrorMsg(null);
                            try {
                              await onCloseSession();
                              setConfirmCloseSession(false);
                            } catch (err) {
                              setErrorMsg(
                                err instanceof Error
                                  ? err.message
                                  : 'Não foi possível encerrar a sessão.',
                              );
                            } finally {
                              setBusy(false);
                            }
                          }}
                          className="touch-btn flex h-9 items-center gap-1 rounded-[var(--theme-radius-sm)] bg-red-600 px-3 text-xs font-bold text-white whitespace-nowrap"
                        >
                          Confirmar
                        </button>
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => setConfirmCloseSession(false)}
                          className="touch-btn theme-btn-ghost h-9 px-2.5 text-xs font-semibold"
                        >
                          Cancelar
                        </button>
                      </div>
                    )
                  ) : !lobbyOpen && onReopenSession ? (
                    <button
                      type="button"
                      disabled={busy}
                      onClick={async () => {
                        setBusy(true);
                        setErrorMsg(null);
                        try {
                          await onReopenSession();
                        } catch (err) {
                          setErrorMsg(
                            err instanceof Error
                              ? err.message
                              : 'Não foi possível reabrir a sessão.',
                          );
                        } finally {
                          setBusy(false);
                        }
                      }}
                      className="touch-btn theme-btn-primary flex h-9 items-center gap-1.5 px-3 text-xs font-bold whitespace-nowrap"
                    >
                      <Radio className="h-3.5 w-3.5" aria-hidden="true" />
                      Reabrir sessão
                    </button>
                  ) : null}
                </div>
              )}

              <p
                className="mt-2.5 text-xs leading-relaxed"
                style={{ color: 'var(--theme-text-muted)' }}
              >
                Envie este link para seus amigos. Tudo que você atualizar (Vida, Mana,
                Estamina, Status, Possessão, Fome, Sede, Itens, Magias, Notas e Tema)
                aparecerá na tela deles ao vivo, sem permissão de edição.
              </p>
            </div>

            {/* Live viewers list */}
            <div>
              <div className="flex items-center justify-between gap-2">
                <h3
                  className="text-xs font-semibold"
                  style={{ color: 'var(--theme-text-secondary)' }}
                >
                  Jogadores conectados ({viewers.length}/12)
                </h3>
                <span
                  className="flex items-center gap-1 text-xs"
                  style={{ color: 'var(--theme-text-muted)' }}
                >
                  <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                  Somente consulta
                </span>
              </div>

              {viewers.length === 0 ? (
                <p
                  className="mt-2 rounded-[var(--theme-radius-sm)] border border-dashed py-3 px-3 text-center text-xs"
                  style={{
                    borderColor: 'var(--theme-border)',
                    color: 'var(--theme-text-muted)',
                  }}
                >
                  Qualquer amigo com o link pode assistir ao lobby ao vivo.
                  Quando entrarem com Google, ocupam uma vaga (até 12 jogadores) e aparecem aqui.
                </p>
              ) : (
                <ul
                  className="mt-2 divide-y border-t"
                  style={{ borderColor: 'var(--theme-divider)' }}
                >
                  {viewers.map((v) => (
                    <li
                      key={v.viewerId}
                      className="flex items-center justify-between gap-3 py-2.5"
                      style={{ borderColor: 'var(--theme-divider)' }}
                    >
                      <div className="min-w-0">
                        <p
                          className="text-sm font-medium truncate"
                          style={{ color: 'var(--theme-text)' }}
                        >
                          {v.seatNumber ? `#${v.seatNumber} · ` : ''}
                          {v.displayName}
                        </p>
                        <p
                          className="text-xs"
                          style={{ color: 'var(--theme-text-muted)' }}
                        >
                          Permissão: apenas consultar
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          void onRemoveViewer(v.viewerId, v.seatNumber)
                        }
                        aria-label={`Remover ${v.displayName} da lista`}
                        className="touch-btn flex h-10 w-10 items-center justify-center rounded-[var(--theme-radius-sm)]"
                        style={{ color: 'var(--theme-text-subtle)' }}
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div
              className="flex flex-wrap items-center justify-between gap-2 border-t pt-3"
              style={{ borderColor: 'var(--theme-divider)' }}
            >
              <button
                type="button"
                onClick={onDisconnectParty}
                className="touch-btn h-10 rounded-[var(--theme-radius-sm)] px-3 text-xs font-medium"
                style={{ color: 'var(--theme-text-muted)' }}
              >
                Desconectar deste grupo
              </button>

              {!confirmDelete ? (
                <button
                  type="button"
                  onClick={() => setConfirmDelete(true)}
                  className="touch-btn h-10 rounded-[var(--theme-radius-sm)] px-3 text-xs font-semibold"
                  style={{ color: 'var(--danger-text)' }}
                >
                  Encerrar e excluir grupo
                </button>
              ) : (
                <div className="flex items-center gap-2">
                  <span
                    className="text-xs"
                    style={{ color: 'var(--theme-text-secondary)' }}
                  >
                    Excluir grupo?
                  </span>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => void handleDelete()}
                    className="touch-btn h-10 rounded-[var(--theme-radius-sm)] px-3 text-xs font-semibold"
                    style={{
                      backgroundColor: 'var(--danger-bg)',
                      color: 'var(--danger-text)',
                    }}
                  >
                    Sim
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmDelete(false)}
                    className="touch-btn h-10 rounded-[var(--theme-radius-sm)] px-2.5 text-xs"
                    style={{ color: 'var(--theme-text-muted)' }}
                  >
                    Não
                  </button>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Join a friend's live party */}
        <div
          className="mt-5 border-t pt-4"
          style={{ borderColor: 'var(--theme-divider)' }}
        >
          <form onSubmit={handleJoin} className="space-y-2">
            <label
              htmlFor="join-party-code"
              className="block text-xs font-semibold"
              style={{ color: 'var(--theme-text-secondary)' }}
            >
              Assistir grupo de um amigo
            </label>
            <div className="flex gap-2">
              <input
                id="join-party-code"
                type="text"
                value={joinCode}
                onChange={(e) => setJoinCode(e.target.value)}
                placeholder="Cole o código ou link #party=..."
                className="theme-input h-11 flex-1 px-3.5 text-sm"
              />
              <button
                type="submit"
                className="touch-btn theme-btn-ghost flex h-11 shrink-0 items-center justify-center px-4 text-sm font-semibold whitespace-nowrap"
              >
                Assistir
              </button>
            </div>
          </form>
        </div>

        <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenPreview();
            }}
            className="touch-btn theme-btn-ghost flex h-12 w-full items-center justify-center gap-2 px-4 text-sm font-semibold whitespace-nowrap"
          >
            <Eye className="h-4 w-4" aria-hidden="true" />
            Ver como amigo
          </button>
          <button
            type="button"
            onClick={onClose}
            className="touch-btn theme-btn-ghost flex h-12 w-full items-center justify-center px-4 text-sm font-semibold whitespace-nowrap"
          >
            Fechar
          </button>
        </div>
      </div>
    </div>
  );
}
