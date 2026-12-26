import { useState } from 'react';
import {
  AlarmClock,
  ChevronDown,
  ChevronUp,
  Dices,
  Eye,
  Lock,
  Plus,
  Radio,
  Share2,
  StopCircle,
  Trash2,
  Unlock,
  Users,
  Zap,
} from 'lucide-react';
import {
  MAX_LOBBY_CHARACTERS,
  MAX_LOBBY_PLAYERS,
} from '../types/character';
import {
  DiceRollResultDoc,
  DuelKind,
  LiveViewer,
  LobbyRosterEntry,
  SkillCheckConfigDoc,
  SkillCheckModeSetting,
  SkillCheckResultDoc,
  SkillCheckSpeed,
} from '../services/partyService';

interface GmLobbyBarProps {
  roster: LobbyRosterEntry[];
  activeCharId: string;
  viewers: LiveViewer[];
  isLive: boolean;
  lobbyOpen: boolean;
  isGlobalAdmin: boolean;
  currentUserId: string | null;
  skillCheckConfig: SkillCheckConfigDoc;
  skillCheckResults: SkillCheckResultDoc[];
  diceRollResults: DiceRollResultDoc[];
  timerRunning: boolean;
  closingSession?: boolean;
  diceActivePlayerId: string;
  diceActivePlayerName: string;
  diceStatus: string;
  diceLastExpression: string;
  diceLastTotal: number;
  diceLastBy: string;
  diceLastFlag: string;
  onSelectCharacter: (charId: string) => void;
  onAddCharacter: () => void;
  onRemoveCharacter: (charId: string) => void;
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
  onInvitePlayers: () => void;
  onOpenPartyModal: () => void;
  onCloseSession?: () => void;
  onReopenSession?: () => void;
  onOpenPlayerProfile?: (uid: string, fallbackName: string) => void;
}

export function GmLobbyBar({
  roster,
  activeCharId,
  viewers,
  isLive,
  lobbyOpen,
  isGlobalAdmin,
  skillCheckConfig,
  timerRunning,
  closingSession = false,
  diceActivePlayerId,
  diceActivePlayerName,
  diceStatus,
  diceLastExpression,
  diceLastTotal,
  diceLastBy,
  onSelectCharacter,
  onAddCharacter,
  onRemoveCharacter,
  onAssignPlayer,
  onGrantDiceTurn,
  onEndDiceTurn,
  onRemoveViewer,
  onStartTimer,
  onStopTimer,
  onTriggerSkillCheck,
  onOpenLobbyPreview,
  onInvitePlayers,
  onOpenPartyModal,
  onCloseSession,
  onReopenSession,
  onOpenPlayerProfile,
}: GmLobbyBarProps) {
  const [expanded, setExpanded] = useState(false);
  const [quickPrompt, setQuickPrompt] = useState('');
  const activeEntry = roster.find((e) => e.id === activeCharId) ?? roster[0];

  return (
    <section
      aria-label="Barra rápida do Mestre na Ficha"
      className="theme-card p-3 sm:p-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2 min-w-0">
          <span className="inline-flex items-center gap-1.5 rounded-[var(--theme-radius-sm)] border border-amber-400/50 bg-amber-500/15 px-2.5 py-1 text-xs font-extrabold text-amber-200">
            <Users className="h-3.5 w-3.5" aria-hidden="true" />
            Mesa ({roster.length}/{MAX_LOBBY_CHARACTERS})
          </span>
          <span className="text-xs font-semibold truncate">
            Editando: <strong>{activeEntry?.character.name || 'Personagem'}</strong>
          </span>
          <span
            className="text-[11px] font-medium"
            style={{ color: 'var(--theme-text-muted)' }}
          >
            · {viewers.length}/{MAX_LOBBY_PLAYERS} jogadores
            {isLive ? (lobbyOpen ? ' · Ao vivo' : ' · Trancada') : ' · Local'}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={onOpenLobbyPreview}
            className="touch-btn theme-btn-primary inline-flex h-8 items-center gap-1.5 px-3 text-xs font-bold"
          >
            <Eye className="h-3.5 w-3.5" aria-hidden="true" />
            Lobby
          </button>
          <button
            type="button"
            onClick={onInvitePlayers}
            className="touch-btn theme-btn-ghost inline-flex h-8 items-center gap-1 px-2.5 text-xs font-semibold"
          >
            <Share2 className="h-3.5 w-3.5" aria-hidden="true" />
            Convidar
          </button>
          <button
            type="button"
            onClick={onOpenPartyModal}
            className="touch-btn theme-btn-ghost inline-flex h-8 items-center gap-1 px-2.5 text-xs font-semibold"
          >
            <Radio className="h-3.5 w-3.5" aria-hidden="true" />
            Mesa
          </button>
          {isGlobalAdmin && isLive && (
            lobbyOpen && onCloseSession ? (
              <button
                type="button"
                disabled={closingSession}
                onClick={onCloseSession}
                className="touch-btn inline-flex h-8 items-center gap-1 rounded-[var(--theme-radius-sm)] border border-rose-400/40 bg-rose-500/15 px-2.5 text-xs font-semibold text-rose-200 hover:bg-rose-500/25 disabled:opacity-50"
              >
                <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                {closingSession ? 'Fechando...' : 'Fechar sala'}
              </button>
            ) : !lobbyOpen && onReopenSession ? (
              <button
                type="button"
                onClick={onReopenSession}
                className="touch-btn inline-flex h-8 items-center gap-1 rounded-[var(--theme-radius-sm)] border border-emerald-400/40 bg-emerald-500/15 px-2.5 text-xs font-semibold text-emerald-200 hover:bg-emerald-500/25"
              >
                <Unlock className="h-3.5 w-3.5" aria-hidden="true" />
                Reabrir
              </button>
            ) : null
          )}
          <button
            type="button"
            onClick={() => setExpanded((prev) => !prev)}
            className="touch-btn theme-btn-ghost inline-flex h-8 items-center gap-1 px-2.5 text-xs font-semibold"
          >
            {expanded ? (
              <>
                <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
                Recolher
              </>
            ) : (
              <>
                <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                Gerenciar
              </>
            )}
          </button>
        </div>
      </div>

      {/* Character Switcher Strip */}
      <div className="mt-3 flex flex-wrap items-center gap-1.5">
        {roster.map((entry) => {
          const selected = entry.id === activeCharId;
          return (
            <div key={entry.id} className="inline-flex items-center gap-0.5">
              <button
                type="button"
                onClick={() => onSelectCharacter(entry.id)}
                className={`touch-btn rounded-[var(--theme-radius-sm)] border px-2.5 py-1.5 text-xs font-bold transition ${
                  selected
                    ? 'border-amber-400/70 bg-amber-500/20 text-amber-100'
                    : 'border-white/12 bg-black/25 hover:bg-white/10'
                }`}
              >
                {entry.character.name || 'Sem nome'}
                {entry.assignedPlayerName ? ` · ${entry.assignedPlayerName}` : ''}
              </button>
              {roster.length > 1 && (
                <button
                  type="button"
                  onClick={() => onRemoveCharacter(entry.id)}
                  aria-label={`Remover ${entry.character.name || 'personagem'}`}
                  className="flex h-7 w-7 items-center justify-center rounded border border-white/10 text-rose-300/80 hover:bg-rose-500/20"
                >
                  <Trash2 className="h-3 w-3" aria-hidden="true" />
                </button>
              )}
            </div>
          );
        })}
        {roster.length < MAX_LOBBY_CHARACTERS && (
          <button
            type="button"
            onClick={onAddCharacter}
            className="touch-btn inline-flex items-center gap-1 rounded-[var(--theme-radius-sm)] border border-dashed border-white/25 px-2.5 py-1.5 text-xs font-semibold hover:bg-white/10"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            Novo personagem
          </button>
        )}
      </div>

      {expanded && (
        <div
          className="mt-3 space-y-3 border-t pt-3"
          style={{ borderColor: 'var(--theme-divider)' }}
        >
          {/* Active Character Player Assignment */}
          {activeEntry && (
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="font-bold">Dono de {activeEntry.character.name}:</span>
              <select
                value={activeEntry.assignedPlayerId || ''}
                onChange={(e) => {
                  const uid = e.target.value;
                  const found = viewers.find((v) => v.viewerId === uid) ?? null;
                  onAssignPlayer(activeEntry.id, found?.viewerId ?? '', found?.displayName ?? '');
                }}
                className="theme-input h-8 px-2.5 text-xs"
              >
                <option value="">Sem jogador vinculado</option>
                {viewers.map((v) => (
                  <option key={v.viewerId} value={v.viewerId}>
                    {v.displayName}
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Players & Dice Turn */}
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-bold">
                Jogadores conectados ({viewers.length})
                {diceActivePlayerName && diceStatus !== 'idle'
                  ? ` · Vez do dado: ${diceActivePlayerName}`
                  : ''}
              </span>
              {diceLastTotal > 0 && diceLastBy && (
                <span style={{ color: 'var(--theme-text-muted)' }}>
                  Último dado: {diceLastBy} ({diceLastExpression} = {diceLastTotal})
                </span>
              )}
              {diceActivePlayerId && (
                <button
                  type="button"
                  onClick={onEndDiceTurn}
                  className="touch-btn theme-btn-ghost h-7 px-2 text-[11px] font-bold"
                >
                  Encerrar vez do dado
                </button>
              )}
            </div>
            {viewers.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {viewers.map((v) => (
                  <div
                    key={v.viewerId}
                    className="inline-flex items-center gap-1 rounded-[var(--theme-radius-sm)] border border-white/12 bg-black/25 px-2 py-1 text-[11px]"
                  >
                    <button
                      type="button"
                      onClick={() => onOpenPlayerProfile?.(v.viewerId, v.displayName)}
                      className="font-semibold hover:underline"
                    >
                      {v.displayName}
                    </button>
                    <button
                      type="button"
                      onClick={() => onGrantDiceTurn(v)}
                      title="Liberar vez de jogar o dado"
                      className="rounded bg-amber-500/20 px-1.5 py-0.5 text-[10px] font-bold text-amber-200 hover:bg-amber-500/30"
                    >
                      <Dices className="h-3 w-3 inline mr-0.5" aria-hidden="true" />
                      Dado
                    </button>
                    {onRemoveViewer && (
                      <button
                        type="button"
                        onClick={() => void onRemoveViewer(v)}
                        aria-label={`Remover ${v.displayName}`}
                        className="text-rose-300/80 hover:text-rose-200"
                      >
                        ×
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Quick Timer & Skill Check */}
          {isGlobalAdmin && (
            <div className="flex flex-wrap items-center gap-2 text-xs">
              {onStartTimer && !timerRunning && (
                <button
                  type="button"
                  onClick={() => void onStartTimer(60)}
                  className="touch-btn theme-btn-ghost inline-flex h-8 items-center gap-1 px-2.5 text-xs font-semibold"
                >
                  <AlarmClock className="h-3.5 w-3.5 text-amber-300" aria-hidden="true" />
                  Timer 1m
                </button>
              )}
              {onStopTimer && timerRunning && (
                <button
                  type="button"
                  onClick={() => void onStopTimer()}
                  className="touch-btn inline-flex h-8 items-center gap-1 rounded-[var(--theme-radius-sm)] border border-rose-400/40 bg-rose-500/15 px-2.5 text-xs font-semibold text-rose-200"
                >
                  <StopCircle className="h-3.5 w-3.5" aria-hidden="true" />
                  Parar Timer
                </button>
              )}
              {onTriggerSkillCheck && (
                <div className="flex flex-wrap items-center gap-1.5 flex-1 min-w-[200px]">
                  <input
                    type="text"
                    value={quickPrompt}
                    onChange={(e) => setQuickPrompt(e.target.value)}
                    placeholder={skillCheckConfig.prompt || 'Teste rápido (ex: Furtividade)'}
                    className="theme-input h-8 flex-1 min-w-[140px] px-2.5 text-xs"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      void onTriggerSkillCheck({
                        prompt: quickPrompt.trim() || skillCheckConfig.prompt || 'Teste de Reflexo!',
                      })
                    }
                    className="touch-btn theme-btn-primary inline-flex h-8 items-center gap-1 px-3 text-xs font-bold"
                  >
                    <Zap className="h-3.5 w-3.5" aria-hidden="true" />
                    Disparar teste
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </section>
  );
}
