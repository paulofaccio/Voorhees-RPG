import { useState } from 'react';
import {
  Award,
  Coins,
  Compass,
  Crown,
  Flame,
  Handshake,
  Lock,
  Plus,
  Shield,
  Skull,
  Sparkles,
  Star,
  Trash2,
  Trophy,
} from 'lucide-react';
import { ACHIEVEMENT_CATALOG } from '../data/campaignSystemsCatalog';
import {
  UserAchievementDoc,
  grantGmAchievement,
  revokeUserAchievement,
} from '../services/partyService';
import { soundEngine } from '../utils/soundEngine';

interface AchievementsShowcaseProps {
  targetUid: string;
  achievements: UserAchievementDoc[];
  isGlobalAdmin?: boolean;
  onNotify?: (msg: string) => void;
}

function renderMedalIcon(iconName: string, size = 16) {
  switch (iconName) {
    case 'trophy':
      return <Trophy size={size} />;
    case 'crown':
      return <Crown size={size} />;
    case 'shield':
      return <Shield size={size} />;
    case 'compass':
      return <Compass size={size} />;
    case 'flame':
      return <Flame size={size} />;
    case 'coins':
      return <Coins size={size} />;
    case 'handshake':
      return <Handshake size={size} />;
    case 'award':
      return <Award size={size} />;
    case 'skull':
      return <Skull size={size} />;
    case 'star':
      return <Star size={size} />;
    default:
      return <Sparkles size={size} />;
  }
}

export function AchievementsShowcase({
  targetUid,
  achievements,
  isGlobalAdmin = false,
  onNotify,
}: AchievementsShowcaseProps) {
  const [granting, setGranting] = useState(false);
  const [selectedMedalId, setSelectedMedalId] = useState('gm_mvp');

  const unlockedMap = new Map(achievements.map((a) => [a.id, a]));
  const gmPresets = ACHIEVEMENT_CATALOG.filter((a) => a.category === 'gm');
  const unlockedCount = achievements.length;

  const handleGrantGmMedal = async () => {
    if (!isGlobalAdmin || granting) return;
    const preset = gmPresets.find((m) => m.id === selectedMedalId);
    if (!preset) return;
    setGranting(true);
    try {
      await grantGmAchievement(targetUid, {
        id: preset.id,
        title: preset.title,
        description: preset.description,
        icon: preset.icon,
        color: preset.color,
      });
      soundEngine.playCue('levelup');
      onNotify?.(`Medalha "${preset.title}" concedida!`);
    } catch (err) {
      onNotify?.(err instanceof Error ? err.message : 'Erro ao conceder medalha.');
    } finally {
      setGranting(false);
    }
  };

  const handleRevoke = async (achievementId: string) => {
    if (!isGlobalAdmin || granting) return;
    setGranting(true);
    try {
      await revokeUserAchievement(targetUid, achievementId);
      onNotify?.('Medalha removida.');
    } catch (err) {
      onNotify?.(err instanceof Error ? err.message : 'Erro ao remover medalha.');
    } finally {
      setGranting(false);
    }
  };

  return (
    <div
      className="rounded-2xl border p-3.5 space-y-3"
      style={{
        backgroundColor: 'var(--bg-elevated)',
        borderColor: 'var(--border-color)',
      }}
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs font-bold">
          <Trophy size={15} className="text-amber-400" />
          <span>Conquistas & Medalhas</span>
        </div>
        <span className="text-[11px] font-semibold text-amber-300 tabular-nums">
          {unlockedCount} desbloqueada{unlockedCount === 1 ? '' : 's'}
        </span>
      </div>

      {isGlobalAdmin && (
        <div className="flex flex-wrap items-center gap-2 pt-1 border-t border-white/10">
          <select
            value={selectedMedalId}
            onChange={(e) => setSelectedMedalId(e.target.value)}
            className="flex-1 min-w-[150px] rounded-xl bg-black/50 border border-white/15 px-2.5 py-2 text-xs text-white"
          >
            {gmPresets.map((m) => (
              <option key={m.id} value={m.id}>
                Medalha do Mestre: {m.title}
              </option>
            ))}
          </select>
          <button
            type="button"
            disabled={granting}
            onClick={handleGrantGmMedal}
            className="min-h-[34px] inline-flex items-center gap-1 px-3 rounded-xl bg-purple-500/25 hover:bg-purple-500/35 border border-purple-400/40 text-xs font-bold text-purple-100 cursor-pointer disabled:opacity-50"
          >
            <Plus size={13} /> Conceder
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-60 overflow-y-auto pr-0.5">
        {ACHIEVEMENT_CATALOG.map((def) => {
          const unlocked = unlockedMap.get(def.id);
          return (
            <div
              key={def.id}
              className={`rounded-xl border px-3 py-2.5 flex items-start gap-2.5 transition ${
                unlocked
                  ? 'bg-white/[0.04]'
                  : 'bg-black/25 opacity-55'
              }`}
              style={{
                borderColor: unlocked ? `${def.color}55` : 'rgba(255,255,255,0.08)',
              }}
            >
              <div
                className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0 mt-0.5"
                style={{
                  backgroundColor: unlocked ? `${def.color}22` : 'rgba(255,255,255,0.06)',
                  color: unlocked ? def.color : '#71717a',
                }}
              >
                {unlocked ? renderMedalIcon(def.icon, 16) : <Lock size={14} />}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-1">
                  <div className="text-xs font-bold text-white truncate">{def.title}</div>
                  {unlocked && isGlobalAdmin && (
                    <button
                      type="button"
                      disabled={granting}
                      onClick={() => handleRevoke(def.id)}
                      title="Remover medalha"
                      className="text-zinc-500 hover:text-red-300 cursor-pointer"
                    >
                      <Trash2 size={12} />
                    </button>
                  )}
                </div>
                <div className="text-[11px] text-zinc-400 leading-snug">
                  {unlocked ? def.description : def.hint}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
