import { useEffect, useState } from 'react';
import {
  AlarmClock,
  CheckCircle2,
  Dices,
  Eye,
  Play,
  Plus,
  Radio,
  Share2,
  Shield,
  ShieldCheck,
  Star,
  StopCircle,
  Swords,
  Trash2,
  UserCheck,
  Users,
  X,
  XCircle,
  Zap,
} from 'lucide-react';
import {
  MAX_LOBBY_CHARACTERS,
  MAX_LOBBY_PLAYERS,
} from '../types/character';
import {
  DEFAULT_SKILL_CHECK_CONFIG,
  DUEL_KIND_LABELS,
  DiceRollResultDoc,
  DiceTurnStatus,
  DuelKind,
  LiveViewer,
  LobbyRosterEntry,
  SKILL_CHECK_SPEED_META,
  SkillCheckConfigDoc,
  SkillCheckModeSetting,
  SkillCheckResultDoc,
  SkillCheckSpeed,
  isCompetitionDuelMode,
} from '../services/partyService';

interface GmLobbyBarProps {
  roster: LobbyRosterEntry[];
  activeCharId: string;
  viewers: LiveViewer[];
  isLive: boolean;
  lobbyOpen?: boolean;
  isGlobalAdmin?: boolean;
  currentUserId?: string | null;
  skillCheckConfig?: SkillCheckConfigDoc;
  skillCheckResults?: SkillCheckResultDoc[];
  diceRollResults?: DiceRollResultDoc[];
  timerRunning?: boolean;
  closingSession?: boolean;
  diceActivePlayerId: string;
  diceActivePlayerName: string;
  diceStatus: DiceTurnStatus;
  diceLastExpression: string;
  diceLastTotal: number;
  diceLastBy: string;
  diceLastFlag: '' | 'crit' | 'fail';
  onSelectCharacter: (id: string) => void;
  onAddCharacter: () => void;
  onRemoveCharacter: (id: string) => void;
  onAssignPlayer: (charId: string, viewerId: string, viewerName: string) => void;
  onGrantDiceTurn: (viewer: LiveViewer) => void;
  onEndDiceTurn: () => void;
  onRemoveViewer?: (viewer: LiveViewer) => void | Promise<void>;
  onStartTimer?: (seconds: number) => void | Promise<void>;
  onStopTimer?: () => void | Promise<void>;
  onUpdateSkillCheckConfig?: (
    patch: Partial<{
      enabled: boolean;
      mode: SkillCheckModeSetting;
      targetUid: string;
      targetUids: string[];
      targetName: string;
      speed: SkillCheckSpeed;
      prompt: string;
    }>,
  ) => Promise<void>;
  onTriggerSkillCheck?: (
    overrides?: Partial<{
      mode: SkillCheckModeSetting;
      targetUid: string;
      targetUids: string[];
      targetName: string;
      speed: SkillCheckSpeed;
      prompt: string;
    }>,
  ) => Promise<void>;
  onTriggerTugDuel?: (duel: {
    duelKind?: DuelKind;
    playerAUid: string;
    playerAName: string;
    playerBUid: string;
    playerBName: string;
    speed: SkillCheckSpeed;
    prompt: string;
  }) => Promise<void>;
  onTestSkillCheck?: (
    mode: SkillCheckModeSetting,
    prompt: string,
    speed?: SkillCheckSpeed,
  ) => void;
  onDeleteSkillCheckResult?: (resultId: string) => Promise<void>;
  onClearSkillCheckResults?: () => Promise<void>;
  onDeleteDiceRollResult?: (resultId: string) => Promise<void>;
  onClearDiceRollResults?: () => Promise<void>;
  onOpenLobbyPreview: () => void;
  onInvitePlayers?: () => void;
  onOpenPartyModal?: () => void;
  onCloseSession?: () => void;
  onReopenSession?: () => void;
  onOpenPlayerProfile?: (uid: string, fallbackName: string) => void;
}

export function GmLobbyBar({
  roster,
  activeCharId,
  viewers,
  isLive,
  lobbyOpen = true,
  isGlobalAdmin = false,
  currentUserId = null,
  skillCheckConfig = DEFAULT_SKILL_CHECK_CONFIG,
  skillCheckResults = [],
  diceRollResults = [],
  timerRunning = false,
  closingSession = false,
  diceActivePlayerId,
  diceActivePlayerName,
  diceStatus,
  diceLastExpression,
  diceLastTotal,
  diceLastBy,
  diceLastFlag,
  onSelectCharacter,
  onAddCharacter,
  onRemoveCharacter,
  onAssignPlayer,
  onGrantDiceTurn,
  onEndDiceTurn,
  onRemoveViewer,
  onStartTimer,
  onStopTimer,
  onUpdateSkillCheckConfig,
  onTriggerSkillCheck,
  onTriggerTugDuel,
  onTestSkillCheck,
  onDeleteSkillCheckResult,
  onClearSkillCheckResults,
  onDeleteDiceRollResult,
  onClearDiceRollResults,
  onOpenLobbyPreview,
  onInvitePlayers,
  onOpenPartyModal,
  onCloseSession,
  onReopenSession,
  onOpenPlayerProfile,
}: GmLobbyBarProps) {
  const [scPrompt, setScPrompt] = useState(skillCheckConfig.prompt);
  const [scBusy, setScBusy] = useState(false);
  const [tugPlayerAUid, setTugPlayerAUid] = useState('');
  const [tugPlayerBUid, setTugPlayerBUid] = useState('');
  const [timerBusy, setTimerBusy] = useState(false);
  const [removingViewerId, setRemovingViewerId] = useState<string | null>(null);
  const [showSkillHistory, setShowSkillHistory] = useState(true);
  const [showDiceHistory, setShowDiceHistory] = useState(true);
  const [deletingSkillId, setDeletingSkillId] = useState<string | null>(null);
  const [confirmClearSkills, setConfirmClearSkills] = useState(false);
  const [clearingSkills, setClearingSkills] = useState(false);
  const [deletingDiceId, setDeletingDiceId] = useState<string | null>(null);
  const [confirmClearDice, setConfirmClearDice] = useState(false);
  const [clearingDice, setClearingDice] = useState(false);

  useEffect(() => {
    setScPrompt(skillCheckConfig.prompt);
  }, [skillCheckConfig.prompt]);

  return (
    <section
      aria-label="Mesa e controle de lobby"
      className="theme-card p-4 sm:p-5 space-y-4"
    >
      {/* Roster header */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Users
            className="h-4 w-4 shrink-0"
            style={{ color: 'var(--theme-accent-text)' }}
            aria-hidden="true"
          />
          <h2 className="theme-heading text-sm font-bold">
            Personagens no Lobby ({roster.length}/{MAX_LOBBY_CHARACTERS})
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {isGlobalAdmin && onInvitePlayers && (
            <button
              type="button"
              onClick={onInvitePlayers}
              className="touch-btn theme-btn-primary flex h-9 items-center gap-1.5 px-3 text-xs font-semibold whitespace-nowrap"
            >
              <Share2 className="h-3.5 w-3.5" aria-hidden="true" />
              {isLive ? 'Convidar' : 'Abrir e Convidar'}
            </button>
          )}

          {isGlobalAdmin && !isLive && onOpenPartyModal && !onInvitePlayers && (
            <button
              type="button"
              onClick={onOpenPartyModal}
              className="touch-btn theme-btn-primary flex h-9 items-center gap-1.5 px-3 text-xs font-semibold whitespace-nowrap"
            >
              <Radio className="h-3.5 w-3.5" aria-hidden="true" />
              Abrir ao vivo
            </button>
          )}

          {isGlobalAdmin && isLive && lobbyOpen && onCloseSession && (
            <button
              type="button"
              disabled={closingSession}
              onClick={onCloseSession}
              className="touch-btn flex h-9 items-center gap-1.5 rounded-[var(--theme-radius-sm)] border px-3 text-xs font-bold whitespace-nowrap disabled:opacity-60"
              style={{
                backgroundColor: 'var(--danger-bg)',
                color: 'var(--danger-text)',
                borderColor: 'var(--danger-border)',
              }}
            >
              <StopCircle className="h-3.5 w-3.5" aria-hidden="true" />
              {closingSession ? 'Encerrando...' : 'Encerrar sessão'}
            </button>
          )}

          {isGlobalAdmin && isLive && !lobbyOpen && onReopenSession && (
            <button
              type="button"
              onClick={onReopenSession}
              className="touch-btn theme-btn-primary flex h-9 items-center gap-1.5 px-3 text-xs font-bold whitespace-nowrap"
            >
              <Radio className="h-3.5 w-3.5" aria-hidden="true" />
              Reabrir sessão
            </button>
          )}

          <button
            type="button"
            onClick={onOpenLobbyPreview}
            className="touch-btn theme-btn-ghost flex h-9 items-center gap-1.5 px-3 text-xs font-semibold whitespace-nowrap"
          >
            <Eye className="h-3.5 w-3.5" aria-hidden="true" />
            Ver lobby
          </button>

          <button
            type="button"
            onClick={onAddCharacter}
            disabled={roster.length >= MAX_LOBBY_CHARACTERS}
            className="touch-btn theme-btn-primary flex h-9 items-center gap-1.5 px-3 text-xs font-semibold whitespace-nowrap disabled:opacity-40"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            Novo personagem
          </button>
        </div>
      </div>

      {/* Horizontal / Grid Character Selector */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
        {roster.map((entry) => {
          const isSelected = entry.id === activeCharId;
          const c = entry.character;
          const assignedViewer = entry.assignedPlayerId
            ? viewers.find((v) => v.viewerId === entry.assignedPlayerId)
            : undefined;
          const isCharTurn =
            Boolean(entry.assignedPlayerId) &&
            diceActivePlayerId === entry.assignedPlayerId;
          const charWaitingRoll = isCharTurn && diceStatus === 'allowed';
          const charHasRolled = isCharTurn && diceStatus === 'rolled';

          return (
            <div
              key={entry.id}
              className="theme-card-inset relative flex flex-col gap-2 p-3 transition-colors"
              style={
                isCharTurn
                  ? {
                      borderColor: 'rgba(245, 158, 11, 0.75)',
                      backgroundColor: isSelected
                        ? 'var(--theme-accent-soft)'
                        : undefined,
                    }
                  : isSelected
                    ? {
                        borderColor: 'var(--theme-accent)',
                        backgroundColor: 'var(--theme-accent-soft)',
                      }
                    : undefined
              }
            >
              <div className="flex items-start justify-between gap-2">
                <button
                  type="button"
                  onClick={() => onSelectCharacter(entry.id)}
                  className="min-w-0 flex-1 text-left"
                >
                  <p
                    className="text-xs font-bold truncate"
                    style={{ color: 'var(--theme-text)' }}
                  >
                    {c.name || 'Personagem'}
                  </p>
                  <div
                    className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 font-mono text-[11px] tabular-nums"
                    style={{ color: 'var(--theme-text-muted)' }}
                  >
                    <span className="inline-flex items-center gap-0.5">
                      <Star className="h-3 w-3" aria-hidden="true" />
                      Nv. {c.level ?? 1}
                    </span>
                    <span>
                      {c.hp.current}/{c.hp.max}
                    </span>
                    {(c.shield ?? 0) > 0 && (
                      <span className="inline-flex items-center gap-0.5 text-sky-400">
                        <Shield className="h-3 w-3" aria-hidden="true" />
                        +{c.shield}
                      </span>
                    )}
                  </div>
                </button>

                {roster.length > 1 && (
                  <button
                    type="button"
                    onClick={() => onRemoveCharacter(entry.id)}
                    title={`Remover ${c.name || 'personagem'}`}
                    aria-label={`Remover ${c.name || 'personagem'}`}
                    className="touch-btn flex h-7 w-7 shrink-0 items-center justify-center rounded-[var(--theme-radius-sm)] opacity-65 hover:opacity-100"
                    style={{ color: 'var(--theme-text-muted)' }}
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                )}
              </div>

              {/* Per-character player assignment & direct dice button */}
              {isLive && (
                <div
                  className="flex flex-wrap items-center justify-between gap-1.5 border-t pt-2"
                  style={{ borderColor: 'var(--theme-divider)' }}
                >
                  <select
                    aria-label={`Atribuir jogador para ${c.name || 'personagem'}`}
                    value={entry.assignedPlayerId}
                    onChange={(e) => {
                      const uid = e.target.value;
                      const match = viewers.find((v) => v.viewerId === uid);
                      onAssignPlayer(
                        entry.id,
                        uid,
                        match?.displayName ?? '',
                      );
                    }}
                    className="theme-input h-8 min-w-0 flex-1 px-2 text-[11px]"
                  >
                    <option value="">Sem jogador</option>
                    {viewers.map((v) => (
                      <option key={v.viewerId} value={v.viewerId}>
                        #{v.seatNumber ?? '?'} {v.displayName}
                      </option>
                    ))}
                  </select>

                  {assignedViewer && !isCharTurn && (
                    <button
                      type="button"
                      onClick={() => onGrantDiceTurn(assignedViewer)}
                      title={`Liberar dado para ${assignedViewer.displayName}`}
                      className="touch-btn theme-btn-primary flex h-8 shrink-0 items-center gap-1 px-2.5 text-[11px] font-semibold whitespace-nowrap"
                    >
                      <Dices className="h-3.5 w-3.5" aria-hidden="true" />
                      Dado
                    </button>
                  )}

                  {assignedViewer && (charWaitingRoll || charHasRolled) && (
                    <button
                      type="button"
                      onClick={onEndDiceTurn}
                      title="Encerrar turno"
                      className="touch-btn theme-btn-ghost flex h-8 shrink-0 items-center gap-1 px-2 text-[11px] font-semibold whitespace-nowrap"
                    >
                      <StopCircle className="h-3.5 w-3.5" aria-hidden="true" />
                      Encerrar
                    </button>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Hint when players haven't joined yet */}
      {isLive && viewers.length === 0 && (
        <div
          className="flex items-center gap-2 border-t pt-2.5 text-[11px]"
          style={{ borderColor: 'var(--theme-divider)', color: 'var(--theme-text-subtle)' }}
        >
          <UserCheck className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>
            Assim que seus amigos entrarem no link do lobby, você poderá atribuir cada personagem a um jogador e liberar o dado direto no card dele.
          </span>
        </div>
      )}

      {/* Turn-based Dice Permission Controls */}
      {isLive && (
        <div
          className="border-t pt-3 space-y-2.5"
          style={{ borderColor: 'var(--theme-divider)' }}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs font-semibold">
              <Dices
                className="h-4 w-4 shrink-0"
                style={{ color: 'var(--theme-accent-text)' }}
                aria-hidden="true"
              />
              <span style={{ color: 'var(--theme-text-secondary)' }}>
                Permissão de dados ({viewers.length}/{MAX_LOBBY_PLAYERS} jogadores)
              </span>
            </div>

            {diceLastExpression && (
              <span
                className="font-mono text-xs tabular-nums"
                style={{ color: 'var(--theme-text-muted)' }}
              >
                Último: <strong>{diceLastBy}</strong> · {diceLastExpression} ={' '}
                <strong
                  style={{
                    color:
                      diceLastFlag === 'crit'
                        ? '#10b981'
                        : diceLastFlag === 'fail'
                          ? '#ef4444'
                          : 'var(--theme-text)',
                  }}
                >
                  {diceLastTotal}
                </strong>
              </span>
            )}
          </div>

          {viewers.length === 0 ? (
            <p className="text-xs" style={{ color: 'var(--theme-text-subtle)' }}>
              Quando os jogadores entrarem no lobby pelo link de convite, você poderá liberar o dado para cada um aqui.
            </p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {viewers.map((v) => {
                const isTurn = diceActivePlayerId === v.viewerId;
                const isWaitingRoll = isTurn && diceStatus === 'allowed';
                const hasRolled = isTurn && diceStatus === 'rolled';

                return (
                  <div
                    key={v.viewerId}
                    className="theme-card-inset flex flex-wrap items-center justify-between gap-2 px-3 py-2.5"
                    style={
                      isTurn
                        ? { borderColor: 'rgba(245, 158, 11, 0.7)' }
                        : undefined
                    }
                  >
                    {onOpenPlayerProfile ? (
                      <button
                        type="button"
                        onClick={() => onOpenPlayerProfile(v.viewerId, v.displayName)}
                        className="flex items-center gap-2 min-w-0 text-left hover:opacity-85 cursor-pointer"
                        title={`Ver perfil de ${v.displayName}`}
                      >
                        <span
                          className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full font-mono text-[11px] font-bold"
                          style={{
                            backgroundColor: isTurn
                              ? '#f59e0b'
                              : 'var(--theme-accent-soft)',
                            color: isTurn ? '#111827' : 'var(--theme-accent-text)',
                          }}
                        >
                          {v.seatNumber ?? '?'}
                        </span>
                        <div className="min-w-0">
                          <p className="text-xs font-semibold truncate underline decoration-white/20 underline-offset-2" style={{ color: 'var(--theme-text)' }}>
                            {v.displayName}
                          </p>
                          <p className="text-[11px]" style={{ color: 'var(--theme-text-muted)' }}>
                            {isWaitingRoll
                              ? 'Pode rolar agora'
                              : hasRolled
                                ? 'Em turno · pode continuar rolando'
                                : 'Ver perfil'}
                          </p>
                        </div>
                      </button>
                    ) : (
                      <div className="flex items-center gap-2 min-w-0">
                        <span
                          className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full font-mono text-[11px] font-bold"
                          style={{
                            backgroundColor: isTurn
                              ? '#f59e0b'
                              : 'var(--theme-accent-soft)',
                            color: isTurn ? '#111827' : 'var(--theme-accent-text)',
                          }}
                        >
                          {v.seatNumber ?? '?'}
                        </span>
                        <div className="min-w-0">
                          <p className="text-xs font-semibold truncate" style={{ color: 'var(--theme-text)' }}>
                            {v.displayName}
                          </p>
                          <p className="text-[11px]" style={{ color: 'var(--theme-text-muted)' }}>
                            {isWaitingRoll
                              ? 'Pode rolar agora'
                              : hasRolled
                                ? 'Em turno · pode continuar rolando'
                                : 'Aguardando liberação'}
                          </p>
                        </div>
                      </div>
                    )}

                    <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                      {!isTurn && (
                        <button
                          type="button"
                          onClick={() => onGrantDiceTurn(v)}
                          className="touch-btn theme-btn-primary flex h-8 items-center gap-1 px-2.5 text-[11px] font-semibold whitespace-nowrap"
                        >
                          <Dices className="h-3.5 w-3.5" aria-hidden="true" />
                          Liberar dado
                        </button>
                      )}

                      {(isWaitingRoll || hasRolled) && (
                        <button
                          type="button"
                          onClick={onEndDiceTurn}
                          className="touch-btn theme-btn-ghost flex h-8 items-center gap-1 px-2.5 text-[11px] font-semibold whitespace-nowrap"
                        >
                          <StopCircle className="h-3.5 w-3.5" aria-hidden="true" />
                          Encerrar turno
                        </button>
                      )}

                      {isGlobalAdmin && onRemoveViewer && v.viewerId !== currentUserId && (
                        <button
                          type="button"
                          disabled={removingViewerId === v.viewerId}
                          onClick={async () => {
                            setRemovingViewerId(v.viewerId);
                            try {
                              await onRemoveViewer(v);
                            } finally {
                              setRemovingViewerId((cur) => (cur === v.viewerId ? null : cur));
                            }
                          }}
                          title={`Remover ${v.displayName} da mesa`}
                          aria-label={`Remover ${v.displayName} da mesa`}
                          className="touch-btn flex h-8 items-center gap-1 rounded-[var(--theme-radius-sm)] border border-red-400/40 bg-red-500/15 px-2 text-[11px] font-semibold text-red-200 hover:bg-red-500/25 disabled:opacity-50 whitespace-nowrap"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          Remover
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {diceActivePlayerName &&
            !viewers.some((v) => v.viewerId === diceActivePlayerId) && (
              <div className="flex items-center justify-between text-xs">
                <span style={{ color: 'var(--theme-text-muted)' }}>
                  Turno ativo de {diceActivePlayerName}.
                </span>
                <button
                  type="button"
                  onClick={onEndDiceTurn}
                  className="touch-btn theme-btn-ghost h-8 px-2.5 text-[11px] font-semibold"
                >
                  Encerrar turno
                </button>
              </div>
            )}

        </div>
      )}

      {/* GM Countdown Timer Controls */}
      {isGlobalAdmin && (onStartTimer || onStopTimer) && (
        <div
          className="border-t pt-3 flex flex-wrap items-center justify-between gap-2"
          style={{ borderColor: 'var(--theme-divider)' }}
        >
          <div className="flex items-center gap-1.5 text-xs font-bold text-amber-200">
            <AlarmClock className="h-4 w-4 text-amber-300 shrink-0" aria-hidden="true" />
            <span>Temporizador</span>
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            {onStartTimer &&
              [
                { label: '10s', sec: 10 },
                { label: '15s', sec: 15 },
                { label: '30s', sec: 30 },
                { label: '1 min', sec: 60 },
              ].map((preset) => (
                <button
                  key={preset.sec}
                  type="button"
                  disabled={timerBusy}
                  onClick={async () => {
                    setTimerBusy(true);
                    try {
                      await onStartTimer(preset.sec);
                    } finally {
                      setTimerBusy(false);
                    }
                  }}
                  className="touch-btn h-8 rounded-lg border border-amber-400/40 bg-amber-500/15 px-2.5 text-[11px] font-bold text-amber-100 tabular-nums hover:bg-amber-500/25 disabled:opacity-50"
                >
                  {preset.label}
                </button>
              ))}
            {timerRunning && onStopTimer && (
              <button
                type="button"
                disabled={timerBusy}
                onClick={async () => {
                  setTimerBusy(true);
                  try {
                    await onStopTimer();
                  } finally {
                    setTimerBusy(false);
                  }
                }}
                className="touch-btn flex h-8 items-center gap-1 rounded-lg border border-red-400/45 bg-red-500/20 px-2.5 text-[11px] font-bold text-red-100 hover:bg-red-500/30 disabled:opacity-50"
              >
                <StopCircle className="h-3 w-3" aria-hidden="true" />
                Parar
              </button>
            )}
          </div>
        </div>
      )}

      {/* Admin-only Skill Check Controls */}
      {isGlobalAdmin && (onUpdateSkillCheckConfig || onTriggerSkillCheck || onTriggerTugDuel || onTestSkillCheck) && (() => {
        const targetMap = new Map<string, string>();
        viewers.forEach((v) => {
          if (v.viewerId) targetMap.set(v.viewerId, v.displayName || 'Jogador');
        });
        roster.forEach((r) => {
          if (r.assignedPlayerId && !targetMap.has(r.assignedPlayerId)) {
            targetMap.set(
              r.assignedPlayerId,
              r.assignedPlayerName || r.character?.name || 'Jogador',
            );
          }
        });
        const eligibleTargets = Array.from(targetMap.entries()).map(([uid, name]) => ({
          uid,
          name,
        }));
        const selectedUids =
          skillCheckConfig.targetUids && skillCheckConfig.targetUids.length > 0
            ? skillCheckConfig.targetUids
            : skillCheckConfig.targetUid
              ? [skillCheckConfig.targetUid]
              : [];
        const activeSpeed: SkillCheckSpeed = skillCheckConfig.speed || 'normal';
        const activeSpeedMeta = SKILL_CHECK_SPEED_META[activeSpeed];
        const isCompetitionMode = isCompetitionDuelMode(skillCheckConfig.mode);
        const activeDuelKind: DuelKind = isCompetitionMode
          ? (skillCheckConfig.mode as DuelKind)
          : 'tug';
        const activeDuelLabel = DUEL_KIND_LABELS[activeDuelKind];
        const resolvedTugAUid = eligibleTargets.some((t) => t.uid === tugPlayerAUid)
          ? tugPlayerAUid
          : (eligibleTargets[0]?.uid ?? '');
        const resolvedTugBUid = eligibleTargets.some(
          (t) => t.uid === tugPlayerBUid && t.uid !== resolvedTugAUid,
        )
          ? tugPlayerBUid
          : (eligibleTargets.find((t) => t.uid !== resolvedTugAUid)?.uid ?? '');
        const tugPlayerA = eligibleTargets.find((t) => t.uid === resolvedTugAUid) ?? null;
        const tugPlayerB = eligibleTargets.find((t) => t.uid === resolvedTugBUid) ?? null;

        const toggleTargetUid = async (uid: string) => {
          if (!onUpdateSkillCheckConfig) return;
          const exists = selectedUids.includes(uid);
          const nextUids = exists
            ? selectedUids.filter((id) => id !== uid)
            : [...selectedUids, uid].slice(0, 12);
          const names = nextUids.map((id) => targetMap.get(id) || 'Jogador');
          const targetName =
            nextUids.length === 0
              ? 'Todos os jogadores'
              : nextUids.length === 1
                ? names[0]
                : `${names.slice(0, 2).join(', ')}${names.length > 2 ? ` +${names.length - 2}` : ''}`;
          setScBusy(true);
          try {
            await onUpdateSkillCheckConfig({
              targetUid: nextUids.length === 1 ? nextUids[0] : '',
              targetUids: nextUids,
              targetName,
            });
          } finally {
            setScBusy(false);
          }
        };

        return (
          <div
            className="border-t pt-3 space-y-2.5"
            style={{ borderColor: 'var(--theme-divider)' }}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-bold text-amber-200">
                {isCompetitionMode ? (
                  <Swords className="h-4 w-4 text-amber-300 shrink-0" aria-hidden="true" />
                ) : (
                  <ShieldCheck className="h-4 w-4 text-amber-300 shrink-0" aria-hidden="true" />
                )}
                <span>Skill Check (Admin) · {activeSpeedMeta.label}</span>
              </div>

              {isLive && onUpdateSkillCheckConfig && (
                <button
                  type="button"
                  disabled={scBusy}
                  onClick={async () => {
                    setScBusy(true);
                    try {
                      await onUpdateSkillCheckConfig({
                        enabled: !skillCheckConfig.enabled,
                      });
                    } finally {
                      setScBusy(false);
                    }
                  }}
                  className={`touch-btn h-7 whitespace-nowrap rounded-lg border px-2.5 text-[11px] font-bold ${
                    skillCheckConfig.enabled
                      ? 'border-emerald-400/45 bg-emerald-500/20 text-emerald-200'
                      : 'border-white/15 bg-black/25 text-zinc-300'
                  }`}
                >
                  {skillCheckConfig.enabled ? 'Ativado' : 'Desativado'}
                </button>
              )}
            </div>

            {/* Format selector */}
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-1.5">
              {(
                [
                  { id: 'needle', label: 'Ponteiro' },
                  { id: 'tap', label: 'Alvo Rápido' },
                  { id: 'shrink', label: 'Círculo' },
                  { id: 'mash', label: 'Encher Barra' },
                  { id: 'pressure', label: 'Manter na Linha' },
                  { id: 'tug', label: 'Cabo de Guerra' },
                  { id: 'targets', label: 'Chuva de Alvos' },
                  { id: 'precision', label: 'Duelo de Precisão' },
                  { id: 'sequence', label: 'Sequência Relâmpago' },
                  { id: 'random', label: 'Aleatório' },
                ] as { id: SkillCheckModeSetting; label: string }[]
              ).map((opt) => {
                const selected = skillCheckConfig.mode === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    disabled={scBusy || !onUpdateSkillCheckConfig}
                    onClick={async () => {
                      if (!onUpdateSkillCheckConfig) return;
                      setScBusy(true);
                      try {
                        await onUpdateSkillCheckConfig({ mode: opt.id });
                      } finally {
                        setScBusy(false);
                      }
                    }}
                    className="touch-btn whitespace-nowrap rounded-lg border py-1.5 px-2 text-[11px] font-semibold truncate disabled:opacity-60"
                    style={
                      selected
                        ? {
                            backgroundColor: 'var(--theme-accent)',
                            borderColor: 'var(--theme-accent)',
                            color: 'var(--theme-accent-contrast)',
                          }
                        : {
                            backgroundColor: 'var(--theme-surface-inset)',
                            borderColor: 'var(--theme-border)',
                            color: 'var(--theme-text-muted)',
                          }
                    }
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>

            {/* Speed & difficulty selector */}
            <div className="grid grid-cols-3 gap-1.5">
              {(['normal', 'fast', 'extreme'] as SkillCheckSpeed[]).map((spd) => {
                const selected = activeSpeed === spd;
                const meta = SKILL_CHECK_SPEED_META[spd];
                return (
                  <button
                    key={spd}
                    type="button"
                    disabled={scBusy || !onUpdateSkillCheckConfig}
                    onClick={async () => {
                      if (!onUpdateSkillCheckConfig) return;
                      setScBusy(true);
                      try {
                        await onUpdateSkillCheckConfig({ speed: spd });
                      } finally {
                        setScBusy(false);
                      }
                    }}
                    className="touch-btn whitespace-nowrap rounded-lg border py-1.5 px-2 text-[11px] font-semibold tabular-nums disabled:opacity-60"
                    style={
                      selected
                        ? {
                            backgroundColor:
                              spd === 'extreme'
                                ? 'rgba(239, 68, 68, 0.28)'
                                : spd === 'fast'
                                  ? 'rgba(245, 158, 11, 0.28)'
                                  : 'rgba(16, 185, 129, 0.24)',
                            borderColor:
                              spd === 'extreme'
                                ? 'rgba(248, 113, 113, 0.7)'
                                : spd === 'fast'
                                  ? 'rgba(251, 191, 36, 0.7)'
                                  : 'rgba(52, 211, 153, 0.65)',
                            color: '#f8fafc',
                          }
                        : {
                            backgroundColor: 'var(--theme-surface-inset)',
                            borderColor: 'var(--theme-border)',
                            color: 'var(--theme-text-muted)',
                          }
                    }
                  >
                    {meta.label}
                  </button>
                );
              })}
            </div>

            {/* Multi-player target selector OR 2-Duelist picker for Competitive Duels */}
            {isCompetitionMode ? (
              <div className="theme-card-inset p-2.5 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                  <span className="flex items-center gap-1 font-bold text-amber-200">
                    <Swords className="h-3.5 w-3.5 text-amber-300" aria-hidden="true" />
                    Duelistas · {activeDuelLabel}
                  </span>
                  {tugPlayerA && tugPlayerB && (
                    <span className="font-semibold text-zinc-200 truncate max-w-[210px]">
                      {tugPlayerA.name} × {tugPlayerB.name}
                    </span>
                  )}
                </div>

                {eligibleTargets.length < 2 ? (
                  <p className="text-[11px]" style={{ color: 'var(--theme-text-muted)' }}>
                    Aguardando 2 jogadores na mesa para o duelo ao vivo (você pode clicar em Testar contra o Bot).
                  </p>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <div className="space-y-1">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-amber-300">
                        Jogador 1 (Esquerda)
                      </p>
                      <div className="flex flex-wrap gap-1">
                        {eligibleTargets.map((target) => {
                          const selected = target.uid === resolvedTugAUid;
                          return (
                            <button
                              key={`bar-tug-a-${target.uid}`}
                              type="button"
                              disabled={scBusy}
                              onClick={() => {
                                if (target.uid === resolvedTugBUid) {
                                  setTugPlayerBUid(resolvedTugAUid);
                                }
                                setTugPlayerAUid(target.uid);
                              }}
                              className="touch-btn h-7 whitespace-nowrap rounded-lg border px-2 text-[11px] font-semibold max-w-[140px] truncate"
                              style={
                                selected
                                  ? {
                                      backgroundColor: 'rgba(245, 158, 11, 0.28)',
                                      borderColor: 'rgba(251, 191, 36, 0.8)',
                                      color: '#fef3c7',
                                    }
                                  : {
                                      backgroundColor: 'var(--theme-surface-inset)',
                                      borderColor: 'var(--theme-border)',
                                      color: 'var(--theme-text-muted)',
                                    }
                              }
                            >
                              {target.name}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div className="space-y-1">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-emerald-300">
                        Jogador 2 (Direita)
                      </p>
                      <div className="flex flex-wrap gap-1">
                        {eligibleTargets.map((target) => {
                          const selected = target.uid === resolvedTugBUid;
                          return (
                            <button
                              key={`bar-tug-b-${target.uid}`}
                              type="button"
                              disabled={scBusy}
                              onClick={() => {
                                if (target.uid === resolvedTugAUid) {
                                  setTugPlayerAUid(resolvedTugBUid);
                                }
                                setTugPlayerBUid(target.uid);
                              }}
                              className="touch-btn h-7 whitespace-nowrap rounded-lg border px-2 text-[11px] font-semibold max-w-[140px] truncate"
                              style={
                                selected
                                  ? {
                                      backgroundColor: 'rgba(16, 185, 129, 0.24)',
                                      borderColor: 'rgba(52, 211, 153, 0.8)',
                                      color: '#d1fae5',
                                    }
                                  : {
                                      backgroundColor: 'var(--theme-surface-inset)',
                                      borderColor: 'var(--theme-border)',
                                      color: 'var(--theme-text-muted)',
                                    }
                              }
                            >
                              {target.name}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              onUpdateSkillCheckConfig && (
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-[11px]">
                    <span style={{ color: 'var(--theme-text-muted)' }}>
                      Jogadores alvo:
                    </span>
                    <span className="font-semibold text-amber-200 truncate max-w-[200px]">
                      {selectedUids.length === 0
                        ? 'Todos os jogadores'
                        : skillCheckConfig.targetName}
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    <button
                      type="button"
                      disabled={scBusy}
                      onClick={async () => {
                        setScBusy(true);
                        try {
                          await onUpdateSkillCheckConfig({
                            targetUid: '',
                            targetUids: [],
                            targetName: 'Todos os jogadores',
                          });
                        } finally {
                          setScBusy(false);
                        }
                      }}
                      className="touch-btn h-8 whitespace-nowrap rounded-lg border px-2.5 text-[11px] font-semibold"
                      style={
                        selectedUids.length === 0
                          ? {
                              backgroundColor: 'var(--theme-accent)',
                              borderColor: 'var(--theme-accent)',
                              color: 'var(--theme-accent-contrast)',
                            }
                          : {
                              backgroundColor: 'var(--theme-surface-inset)',
                              borderColor: 'var(--theme-border)',
                              color: 'var(--theme-text-muted)',
                            }
                      }
                    >
                      Todos os jogadores
                    </button>
                    {eligibleTargets.map((target) => {
                      const checked = selectedUids.includes(target.uid);
                      return (
                        <button
                          key={target.uid}
                          type="button"
                          disabled={scBusy}
                          onClick={() => void toggleTargetUid(target.uid)}
                          className="touch-btn h-8 whitespace-nowrap rounded-lg border px-2.5 text-[11px] font-semibold max-w-[160px] truncate"
                          style={
                            checked
                              ? {
                                  backgroundColor: 'rgba(16, 185, 129, 0.24)',
                                  borderColor: 'rgba(52, 211, 153, 0.7)',
                                  color: '#ecfdf5',
                                }
                              : {
                                  backgroundColor: 'var(--theme-surface-inset)',
                                  borderColor: 'var(--theme-border)',
                                  color: 'var(--theme-text-muted)',
                                }
                          }
                        >
                          {target.name}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )
            )}

            <div className="flex flex-wrap items-center gap-2">
              <input
                type="text"
                maxLength={60}
                value={scPrompt}
                onChange={(e) => setScPrompt(e.target.value)}
                placeholder={
                  isCompetitionMode
                    ? `Título: ${activeDuelLabel}...`
                    : 'Mensagem curta da Skill Check...'
                }
                className="theme-input h-8 flex-1 min-w-[140px] px-2.5 text-[11px]"
              />

              {onTestSkillCheck && (
                <button
                  type="button"
                  onClick={() =>
                    onTestSkillCheck(
                      skillCheckConfig.mode,
                      scPrompt.trim() ||
                        (isCompetitionMode ? `${activeDuelLabel}!` : 'Teste de Reflexo!'),
                      activeSpeed,
                    )
                  }
                  className="touch-btn theme-btn-ghost flex h-8 whitespace-nowrap items-center gap-1 px-2.5 text-[11px] font-semibold"
                >
                  <Zap className="h-3 w-3 text-amber-300" />
                  Testar
                </button>
              )}

              {isLive && (isCompetitionMode
                ? onTriggerTugDuel && (
                    <button
                      type="button"
                      disabled={
                        scBusy ||
                        !tugPlayerA ||
                        !tugPlayerB ||
                        tugPlayerA.uid === tugPlayerB.uid
                      }
                      onClick={async () => {
                        if (!tugPlayerA || !tugPlayerB) return;
                        setScBusy(true);
                        try {
                          await onTriggerTugDuel({
                            duelKind: activeDuelKind,
                            playerAUid: tugPlayerA.uid,
                            playerAName: tugPlayerA.name,
                            playerBUid: tugPlayerB.uid,
                            playerBName: tugPlayerB.name,
                            speed: activeSpeed,
                            prompt: scPrompt.trim() || `${activeDuelLabel}!`,
                          });
                        } finally {
                          setScBusy(false);
                        }
                      }}
                      className="touch-btn flex h-8 whitespace-nowrap items-center gap-1 rounded-[var(--theme-radius-sm)] bg-amber-500 px-3 text-[11px] font-bold text-zinc-950 tabular-nums disabled:opacity-50"
                    >
                      <Swords className="h-3 w-3" />
                      Duelo ({activeSpeedMeta.shortLabel})
                    </button>
                  )
                : onTriggerSkillCheck && (
                    <button
                      type="button"
                      disabled={scBusy}
                      onClick={async () => {
                        setScBusy(true);
                        try {
                          await onTriggerSkillCheck({
                            prompt: scPrompt.trim() || 'Teste de Reflexo!',
                            speed: activeSpeed,
                          });
                        } finally {
                          setScBusy(false);
                        }
                      }}
                      className="touch-btn flex h-8 whitespace-nowrap items-center gap-1 rounded-[var(--theme-radius-sm)] bg-amber-500 px-3 text-[11px] font-bold text-zinc-950 tabular-nums"
                    >
                      <Play className="h-3 w-3" />
                      Disparar ({activeSpeedMeta.shortLabel})
                    </button>
                  ))}
            </div>

            {skillCheckResults.length > 0 && (
              <div className="border-t pt-2.5 space-y-1.5" style={{ borderColor: 'var(--theme-divider)' }}>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-[11px] font-bold uppercase tracking-wider" style={{ color: 'var(--theme-text-muted)' }}>
                    Últimos resultados na mesa ({skillCheckResults.length})
                  </p>
                  <div className="flex items-center gap-1.5">
                    {isGlobalAdmin && onClearSkillCheckResults && (
                      confirmClearSkills ? (
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            disabled={clearingSkills}
                            onClick={async () => {
                              setClearingSkills(true);
                              try {
                                await onClearSkillCheckResults();
                                setConfirmClearSkills(false);
                              } finally {
                                setClearingSkills(false);
                              }
                            }}
                            className="touch-btn flex h-7 items-center gap-1 rounded-lg bg-red-600 px-2 text-[10px] font-bold text-white whitespace-nowrap disabled:opacity-50"
                          >
                            {clearingSkills ? 'Apagando...' : 'Confirmar limpar'}
                          </button>
                          <button
                            type="button"
                            disabled={clearingSkills}
                            onClick={() => setConfirmClearSkills(false)}
                            className="touch-btn theme-btn-ghost flex h-7 items-center px-2 text-[10px] font-semibold"
                          >
                            Cancelar
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmClearSkills(true)}
                          className="touch-btn flex h-7 items-center gap-1 rounded-lg border border-red-400/40 bg-red-500/15 px-2 text-[10px] font-bold text-red-200 whitespace-nowrap hover:bg-red-500/25"
                        >
                          <Trash2 className="h-3 w-3" aria-hidden="true" />
                          Limpar tudo
                        </button>
                      )
                    )}
                    <button
                      type="button"
                      onClick={() => setShowSkillHistory((v) => !v)}
                      className="touch-btn theme-btn-ghost flex h-7 items-center gap-1 px-2 text-[10px] font-bold"
                    >
                      {showSkillHistory ? (
                        <>
                          <X className="h-3 w-3" aria-hidden="true" />
                          Fechar
                        </>
                      ) : (
                        'Abrir'
                      )}
                    </button>
                  </div>
                </div>
                {showSkillHistory && (
                  <div className="flex flex-wrap gap-1.5">
                    {skillCheckResults.slice(0, 6).map((res) => (
                      <span
                        key={res.id}
                        className={`inline-flex items-center gap-1.5 rounded-lg border px-2 py-1 text-[11px] font-semibold ${
                          res.passed
                            ? 'border-emerald-400/40 bg-emerald-500/15 text-emerald-100'
                            : 'border-red-400/40 bg-red-500/15 text-red-100'
                        }`}
                      >
                        {res.passed ? (
                          <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
                        ) : (
                          <XCircle className="h-3.5 w-3.5 text-red-400 shrink-0" />
                        )}
                        <span className="truncate max-w-[110px]">{res.playerName}</span>
                        <span
                          className={`rounded px-1.5 py-0.5 text-[10px] font-extrabold uppercase ${
                            res.passed ? 'bg-emerald-500 text-zinc-950' : 'bg-red-500 text-white'
                          }`}
                        >
                          {res.passed ? 'Acertou' : 'Errou'}
                        </span>
                        <span className="font-mono text-[10px] opacity-80 tabular-nums">
                          {(res.reactionMs / 1000).toFixed(2)}s
                        </span>
                        {isGlobalAdmin && onDeleteSkillCheckResult && (
                          <button
                            type="button"
                            disabled={deletingSkillId === res.id}
                            onClick={async () => {
                              setDeletingSkillId(res.id);
                              try {
                                await onDeleteSkillCheckResult(res.id);
                              } finally {
                                setDeletingSkillId((cur) => (cur === res.id ? null : cur));
                              }
                            }}
                            title={`Apagar resultado de ${res.playerName}`}
                            aria-label={`Apagar resultado de ${res.playerName}`}
                            className="ml-0.5 flex h-5 w-5 items-center justify-center rounded text-red-300 hover:bg-red-500/30 disabled:opacity-50"
                          >
                            <Trash2 className="h-3 w-3" aria-hidden="true" />
                          </button>
                        )}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        );
      })()}

      {/* Dice Roll History directly below Skill Check */}
      {(isLive || isGlobalAdmin || diceRollResults.length > 0) && (
        <div className="border-t pt-2.5 space-y-1.5" style={{ borderColor: 'var(--theme-divider)' }}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider" style={{ color: 'var(--theme-text-muted)' }}>
              <Dices className="h-3.5 w-3.5 text-amber-400" aria-hidden="true" />
              Histórico de Dados ({diceRollResults.length})
            </p>
            <div className="flex items-center gap-1.5">
              {isGlobalAdmin && diceRollResults.length > 0 && onClearDiceRollResults && (
                confirmClearDice ? (
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      disabled={clearingDice}
                      onClick={async () => {
                        setClearingDice(true);
                        try {
                          await onClearDiceRollResults();
                          setConfirmClearDice(false);
                        } finally {
                          setClearingDice(false);
                        }
                      }}
                      className="touch-btn flex h-7 items-center gap-1 rounded-lg bg-red-600 px-2 text-[10px] font-bold text-white whitespace-nowrap disabled:opacity-50"
                    >
                      {clearingDice ? 'Apagando...' : 'Confirmar limpar'}
                    </button>
                    <button
                      type="button"
                      disabled={clearingDice}
                      onClick={() => setConfirmClearDice(false)}
                      className="touch-btn theme-btn-ghost flex h-7 items-center px-2 text-[10px] font-semibold"
                    >
                      Cancelar
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmClearDice(true)}
                    className="touch-btn flex h-7 items-center gap-1 rounded-lg border border-red-400/40 bg-red-500/15 px-2 text-[10px] font-bold text-red-200 whitespace-nowrap hover:bg-red-500/25"
                  >
                    <Trash2 className="h-3 w-3" aria-hidden="true" />
                    Limpar tudo
                  </button>
                )
              )}
              <button
                type="button"
                onClick={() => setShowDiceHistory((v) => !v)}
                className="touch-btn theme-btn-ghost flex h-7 items-center gap-1 px-2 text-[10px] font-bold"
              >
                {showDiceHistory ? (
                  <>
                    <X className="h-3 w-3" aria-hidden="true" />
                    Fechar
                  </>
                ) : (
                  'Abrir'
                )}
              </button>
            </div>
          </div>
          {showDiceHistory && (
            diceRollResults.length === 0 ? (
              <p className="text-[11px]" style={{ color: 'var(--theme-text-muted)' }}>
                Nenhuma rolagem registrada ainda. Role um dado para aparecer aqui.
              </p>
            ) : (
              <div className="flex flex-wrap gap-1.5">
                {diceRollResults.slice(0, 8).map((res) => (
                  <span
                    key={res.id}
                    className={`inline-flex items-center gap-1.5 rounded-lg border px-2 py-1 text-[11px] font-semibold ${
                      res.flag === 'crit'
                        ? 'border-emerald-400/40 bg-emerald-500/15 text-emerald-100'
                        : res.flag === 'fail'
                          ? 'border-red-400/40 bg-red-500/15 text-red-100'
                          : 'border-amber-400/30 bg-amber-500/10 text-zinc-100'
                    }`}
                  >
                    <span className="truncate max-w-[110px]">
                      {res.playerName}
                      {res.isGm ? ' (Mestre)' : ''}
                    </span>
                    <span className="font-mono text-[10px] opacity-80 tabular-nums">
                      {res.expression}
                    </span>
                    <span
                      className={`rounded px-1.5 py-0.5 font-mono text-[10px] font-extrabold tabular-nums ${
                        res.flag === 'crit'
                          ? 'bg-emerald-500 text-zinc-950'
                          : res.flag === 'fail'
                            ? 'bg-red-500 text-white'
                            : 'bg-amber-400 text-zinc-950'
                      }`}
                    >
                      {res.total}
                    </span>
                    {isGlobalAdmin && onDeleteDiceRollResult && (
                      <button
                        type="button"
                        disabled={deletingDiceId === res.id}
                        onClick={async () => {
                          setDeletingDiceId(res.id);
                          try {
                            await onDeleteDiceRollResult(res.id);
                          } finally {
                            setDeletingDiceId((cur) => (cur === res.id ? null : cur));
                          }
                        }}
                        title={`Apagar rolagem de ${res.playerName}`}
                        aria-label={`Apagar rolagem de ${res.playerName}`}
                        className="ml-0.5 flex h-5 w-5 items-center justify-center rounded text-red-300 hover:bg-red-500/30 disabled:opacity-50"
                      >
                        <Trash2 className="h-3 w-3" aria-hidden="true" />
                      </button>
                    )}
                  </span>
                ))}
              </div>
            )
          )}
        </div>
      )}
    </section>
  );
}
