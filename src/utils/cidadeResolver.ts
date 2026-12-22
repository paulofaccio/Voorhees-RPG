import {
  CidadeNightWeather,
  CidadePlayerSecret,
  CidadePublicPlayer,
  CidadeRevealedRole,
  CidadeTeam,
  getCidadeRoleIconKey,
  isAbilityBlockedByNightWeather,
} from '../types/cidadeDorme';

export interface CidadeVictoryResult {
  winnerTeam: CidadeTeam;
  message: string;
  winnerUids: string[];
}

export interface NightResolutionOutput {
  updatedPlayers: CidadePublicPlayer[];
  updatedSecrets: Record<string, CidadePlayerSecret>;
  dawnSummary: string;
  announcements: string[];
  deadHunterUid: string | null;
  victory: CidadeVictoryResult | null;
}

export interface VoteResolutionOutput {
  updatedPlayers: CidadePublicPlayer[];
  announcement: string;
  eliminatedUid: string | null;
  deadHunterUid: string | null;
  victory: CidadeVictoryResult | null;
}

export function buildRevealedRoles(
  players: CidadePublicPlayer[],
  secrets: Record<string, CidadePlayerSecret>,
): CidadeRevealedRole[] {
  return players.map((p) => {
    const sec = secrets[p.uid];
    return {
      uid: p.uid,
      displayName: p.displayName,
      roleName: sec?.roleName || p.revealedRoleName || 'Civil',
      team: sec?.team || (p.revealedTeam || 'civil'),
      iconKey: getCidadeRoleIconKey(sec?.ability || 'civilian', sec?.iconKey || p.revealedIconKey),
      alive: p.alive,
    };
  });
}

export function checkCidadeVictory(
  players: CidadePublicPlayer[],
  secrets: Record<string, CidadePlayerSecret>,
  eliminatedJesterUid?: string | null,
): CidadeVictoryResult | null {
  if (eliminatedJesterUid) {
    const jesterPlayer = players.find((p) => p.uid === eliminatedJesterUid);
    return {
      winnerTeam: 'neutral',
      message: `🟡 ${jesterPlayer?.displayName || 'O Bobo da Corte'} enganou a cidade e venceu sozinho na votação!`,
      winnerUids: [eliminatedJesterUid],
    };
  }

  let aliveMafia = 0;
  let aliveCivil = 0;
  for (const p of players) {
    if (!p.alive) continue;
    const team = secrets[p.uid]?.team ?? 'civil';
    if (team === 'mafia') aliveMafia += 1;
    else if (team === 'civil') aliveCivil += 1;
  }

  if (aliveMafia === 0) {
    return {
      winnerTeam: 'civil',
      message: '🟢 A Cidade venceu! Toda a Máfia foi eliminada.',
      winnerUids: players
        .filter(
          (p) =>
            p.alive &&
            !p.disconnected &&
            (secrets[p.uid]?.team ?? 'civil') === 'civil',
        )
        .map((p) => p.uid),
    };
  }

  if (aliveCivil === 0) {
    return {
      winnerTeam: 'mafia',
      message: '🔴 A Máfia venceu! Todos os Civis foram eliminados.',
      winnerUids: players
        .filter(
          (p) =>
            p.alive &&
            !p.disconnected &&
            (secrets[p.uid]?.team ?? 'civil') === 'mafia',
        )
        .map((p) => p.uid),
    };
  }

  return null;
}

export function resolveCidadeNight(params: {
  round: number;
  nightWeather: CidadeNightWeather;
  players: CidadePublicPlayer[];
  secrets: Record<string, CidadePlayerSecret>;
}): NightResolutionOutput {
  const { round, nightWeather, players } = params;
  const nextSecrets: Record<string, CidadePlayerSecret> = {};
  for (const [uid, s] of Object.entries(params.secrets)) {
    nextSecrets[uid] = { ...s };
  }

  const playerMap = new Map<string, CidadePublicPlayer>();
  const nextPlayers = players.map((p) => {
    const copy = { ...p, voteTargetUid: '' };
    playerMap.set(copy.uid, copy);
    return copy;
  });

  // Check if Serial Killer is currently alive BEFORE resolving tonight
  const anySkAlive = nextPlayers.some(
    (p) => p.alive && nextSecrets[p.uid]?.ability === 'serial_killer',
  );

  // 1. Resolve Silencing first (Ocultador de Evidências + Confeiteira Doce Silenciador)
  const silencedUids = new Set<string>();
  for (const p of nextPlayers) {
    if (!p.alive) continue;
    const sec = nextSecrets[p.uid];
    if (!sec || sec.nightActionRound !== round || !sec.nightTargetUid) continue;
    if (!playerMap.get(sec.nightTargetUid)?.alive) continue;

    const weatherCheck = isAbilityBlockedByNightWeather(
      sec.ability,
      nightWeather,
      sec.nightActionKind,
    );
    if (weatherCheck.blocked) continue;

    if (
      (sec.ability === 'evidence_hider' && sec.nightActionKind === 'silence') ||
      (sec.ability === 'confectioner' && sec.nightActionKind === 'silence_candy')
    ) {
      silencedUids.add(sec.nightTargetUid);
      if (sec.ability === 'confectioner') {
        sec.usedSilenceCandy = true;
      }
    }
  }

  for (const silencedUid of silencedUids) {
    const targetP = playerMap.get(silencedUid);
    if (targetP) {
      targetP.silencedRound = round;
    }
    const targetSec = nextSecrets[silencedUid];
    if (targetSec) {
      targetSec.nightReport =
        'Você foi silenciado nesta noite! Suas ações noturnas foram anuladas e você não poderá votar hoje.';
      targetSec.nightReportRound = round;
    }
  }

  const isActionValidThisNight = (p: CidadePublicPlayer, sec?: CidadePlayerSecret): boolean => {
    if (!p.alive || !sec) return false;
    if (silencedUids.has(p.uid)) return false;
    if (sec.nightActionRound !== round || !sec.nightTargetUid) return false;
    const weatherCheck = isAbilityBlockedByNightWeather(
      sec.ability,
      nightWeather,
      sec.nightActionKind,
    );
    if (weatherCheck.blocked) return false;
    return Boolean(playerMap.get(sec.nightTargetUid)?.alive);
  };

  // 2. Gather Protections (Anjo & Guarda Noturno shield)
  const protectedUids = new Set<string>();
  for (const p of nextPlayers) {
    const sec = nextSecrets[p.uid];
    if (!isActionValidThisNight(p, sec)) continue;
    if (sec.ability === 'angel' && sec.nightActionKind === 'protect') {
      protectedUids.add(sec.nightTargetUid);
    } else if (sec.ability === 'night_watch' && sec.nightActionKind === 'guard_protect') {
      protectedUids.add(sec.nightTargetUid);
      sec.usedGuardProtect = true;
    }
  }

  // 3. Gather Companion visits (Acompanhante)
  const companionVisits = new Map<string, string>(); // companionUid -> visitedUid
  for (const p of nextPlayers) {
    const sec = nextSecrets[p.uid];
    if (!isActionValidThisNight(p, sec)) continue;
    if (sec.ability === 'companion' && sec.nightActionKind === 'visit') {
      companionVisits.set(p.uid, sec.nightTargetUid);
    }
  }

  // 4. Gather Attacks (Serial Killer, Assassin succession, Confeiteira Poison, Guarda Noturno Kill, Psicopata)
  // Track lethal attackers by targetUid so Hacker can see who attacked a Civil
  const mafiaKillAttempts = new Map<string, { attackerUid: string; attackerName: string; attackerRole: string }[]>();
  const allKillAttempts = new Map<string, { attackerUid: string; attackerName: string; attackerRole: string; reason: CidadePublicPlayer['eliminatedReason'] }[]>();

  const pushAttack = (
    targetUid: string,
    attacker: CidadePublicPlayer,
    attackerSec: CidadePlayerSecret,
    reason: CidadePublicPlayer['eliminatedReason'],
    isMafiaAttack: boolean,
  ) => {
    const list = allKillAttempts.get(targetUid) ?? [];
    list.push({
      attackerUid: attacker.uid,
      attackerName: attacker.displayName,
      attackerRole: attackerSec.roleName,
      reason,
    });
    allKillAttempts.set(targetUid, list);
    if (isMafiaAttack) {
      const mList = mafiaKillAttempts.get(targetUid) ?? [];
      mList.push({
        attackerUid: attacker.uid,
        attackerName: attacker.displayName,
        attackerRole: attackerSec.roleName,
      });
      mafiaKillAttempts.set(targetUid, mList);
    }
  };

  for (const p of nextPlayers) {
    const sec = nextSecrets[p.uid];
    if (!isActionValidThisNight(p, sec)) continue;

    if (sec.ability === 'serial_killer' && sec.nightActionKind === 'kill') {
      pushAttack(sec.nightTargetUid, p, sec, 'night', true);
    } else if (
      sec.ability === 'assassin' &&
      !anySkAlive &&
      sec.nightActionKind === 'kill'
    ) {
      pushAttack(sec.nightTargetUid, p, sec, 'night', true);
    } else if (sec.ability === 'confectioner' && sec.nightActionKind === 'poison_candy') {
      sec.usedPoisonCandy = true;
      pushAttack(sec.nightTargetUid, p, sec, 'poison', true);
    } else if (sec.ability === 'night_watch' && sec.nightActionKind === 'guard_kill') {
      sec.usedGuardKill = true;
      pushAttack(sec.nightTargetUid, p, sec, 'night', false);
    } else if (sec.ability === 'psychopath' && sec.nightActionKind === 'psycho_challenge') {
      const targetSec = nextSecrets[sec.nightTargetUid];
      if (
        targetSec &&
        targetSec.psychoChallengeRound === round &&
        targetSec.psychoGuess >= 1 &&
        targetSec.psychoGuess <= 6 &&
        targetSec.psychoGuess === sec.nightNumber
      ) {
        pushAttack(sec.nightTargetUid, p, sec, 'psychopath', true);
      } else if (targetSec) {
        targetSec.nightReport = `Você escapou do desafio do Psicopata! (Seu número: ${targetSec.psychoGuess || 'nenhum'})`;
        targetSec.nightReportRound = round;
      }
    }
  }

  // 5. Resolve deaths & Companion rule
  const deaths: { uid: string; reason: CidadePublicPlayer['eliminatedReason'] }[] = [];
  const attackedCivilUids = new Set<string>();

  for (const [targetUid, attacks] of allKillAttempts.entries()) {
    const targetP = playerMap.get(targetUid);
    const targetSec = nextSecrets[targetUid];
    if (!targetP || !targetP.alive) continue;

    if (targetSec?.team === 'civil' && mafiaKillAttempts.has(targetUid)) {
      attackedCivilUids.add(targetUid);
    }

    // Companion away-from-home escape check:
    // If Companion visited someone else tonight and wasn't blocked, assassin/SK missed her at home!
    const visitedElsewhere = companionVisits.has(targetUid) && companionVisits.get(targetUid) !== targetUid;
    if (
      visitedElsewhere &&
      attacks.every((a) => a.reason === 'night') &&
      mafiaKillAttempts.has(targetUid)
    ) {
      if (targetSec) {
        targetSec.nightReport =
          'Você escapou de um ataque durante a noite porque não estava em casa!';
        targetSec.nightReportRound = round;
      }
      continue;
    }

    if (protectedUids.has(targetUid)) {
      if (targetSec && !silencedUids.has(targetUid)) {
        targetSec.nightReport = 'Você sofreu um ataque à noite, mas foi protegido!';
        targetSec.nightReportRound = round;
      }
      continue;
    }

    deaths.push({ uid: targetUid, reason: attacks[0].reason });
  }

  // Companion visit fate: dies if visiting Máfia OR visiting a Civil attacked tonight
  for (const [compUid, visitedUid] of companionVisits.entries()) {
    if (deaths.some((d) => d.uid === compUid)) continue;
    const visitedSec = nextSecrets[visitedUid];
    const visitedPlayer = playerMap.get(visitedUid);
    if (!visitedSec || !visitedPlayer) continue;

    if (visitedSec.team === 'mafia') {
      if (!protectedUids.has(compUid)) {
        deaths.push({ uid: compUid, reason: 'companion' });
      }
    } else if (visitedSec.team === 'civil' && attackedCivilUids.has(visitedUid)) {
      if (!protectedUids.has(compUid)) {
        deaths.push({ uid: compUid, reason: 'companion' });
      }
    } else {
      const compSec = nextSecrets[compUid];
      if (compSec && !silencedUids.has(compUid)) {
        compSec.nightReport = `Sua visita à casa de ${visitedPlayer.displayName} foi tranquila.`;
        compSec.nightReportRound = round;
      }
    }
  }

  // 6. Apply deaths publicly
  const announcements: string[] = [];
  let deadHunterUid: string | null = null;
  for (const d of deaths) {
    const p = playerMap.get(d.uid);
    const sec = nextSecrets[d.uid];
    if (!p || !p.alive) continue;
    p.alive = false;
    p.eliminatedReason = d.reason;
    p.eliminatedRound = round;
    p.revealedRoleName = sec?.roleName || 'Civil';
    p.revealedTeam = sec?.team || 'civil';
    p.revealedIconKey = getCidadeRoleIconKey(sec?.ability || 'civilian', sec?.iconKey);

    const reasonText =
      d.reason === 'poison'
        ? 'envenenado(a) na calada da noite'
        : d.reason === 'psychopath'
          ? 'vítima do jogo mortal do Psicopata'
          : d.reason === 'companion'
            ? 'eliminado(a) durante uma visita perigosa'
            : 'encontrado(a) sem vida ao amanhecer';
    announcements.push(`💀 ${p.displayName} (${p.revealedRoleName}) foi ${reasonText}.`);

    if (sec?.ability === 'hunter' && !deadHunterUid) {
      deadHunterUid = p.uid;
    }
  }

  // 7. Resolve Vidente & Hacker private reports
  for (const p of nextPlayers) {
    const sec = nextSecrets[p.uid];
    if (!isActionValidThisNight(p, sec)) continue;
    const targetP = playerMap.get(sec.nightTargetUid);
    const targetSec = nextSecrets[sec.nightTargetUid];
    if (!targetP || !targetSec) continue;

    if (sec.ability === 'seer' && sec.nightActionKind === 'investigate') {
      sec.nightReport = `🔮 Visão: ${targetP.displayName} possui o cargo de ${targetSec.roleName} (${targetSec.team === 'mafia' ? 'Máfia' : targetSec.team === 'neutral' ? 'Neutro' : 'Civil'}).`;
      sec.nightReportRound = round;
    } else if (sec.ability === 'hacker' && sec.nightActionKind === 'camera') {
      // Check if watched player is Mafia and attacked anyone tonight
      const watchedAttackedSomeone = Array.from(allKillAttempts.values()).some((list) =>
        list.some((att) => att.attackerUid === targetP.uid),
      );
      if (targetSec.team === 'mafia' && watchedAttackedSomeone) {
        sec.nightReport = `📷 Câmera em ${targetP.displayName}: flagrou um ataque! Cargo revelado: ${targetSec.roleName} (Máfia).`;
      } else if (
        targetSec.team === 'civil' &&
        allKillAttempts.has(targetP.uid)
      ) {
        const attackers = allKillAttempts.get(targetP.uid)!;
        const names = attackers.map((a) => `${a.attackerName} (${a.attackerRole})`).join(', ');
        sec.nightReport = `📷 Câmera em ${targetP.displayName}: flagrou o ataque feito por ${names}!`;
      } else {
        sec.nightReport = `📷 Câmera em ${targetP.displayName}: nenhum ataque registrado nesta casa.`;
      }
      sec.nightReportRound = round;
    }
  }

  // 8. Clear per-night choices so stale targets don't carry over
  for (const sec of Object.values(nextSecrets)) {
    if (sec.nightActionRound === round) {
      sec.nightTargetUid = '';
      sec.nightNumber = 0;
      sec.nightActionKind = 'none';
    }
    if (sec.psychoChallengeRound === round) {
      sec.psychoGuess = 0;
    }
  }

  const dawnSummary =
    announcements.length > 0
      ? announcements.join(' ')
      : '🌅 O sol nasceu e ninguém morreu esta noite!';

  // Check victory only after Hunter check (if Hunter died, let Hunter shoot first unless game already clearly over? Better: let Hunter fire first if alive players remain, else check victory!)
  const aliveOthers = nextPlayers.filter((p) => p.alive).length;
  if (deadHunterUid && aliveOthers > 0) {
    return {
      updatedPlayers: nextPlayers,
      updatedSecrets: nextSecrets,
      dawnSummary,
      announcements,
      deadHunterUid,
      victory: null,
    };
  }

  const victory = checkCidadeVictory(nextPlayers, nextSecrets);
  return {
    updatedPlayers: nextPlayers,
    updatedSecrets: nextSecrets,
    dawnSummary,
    announcements,
    deadHunterUid: null,
    victory,
  };
}

export function resolveCidadeVoting(params: {
  round: number;
  players: CidadePublicPlayer[];
  secrets: Record<string, CidadePlayerSecret>;
  peaceDayActive: boolean;
  voteManipulated: boolean;
}): VoteResolutionOutput {
  const { round, peaceDayActive, voteManipulated } = params;
  const nextPlayers = params.players.map((p) => ({ ...p }));

  if (peaceDayActive) {
    nextPlayers.forEach((p) => {
      p.voteTargetUid = '';
    });
    return {
      updatedPlayers: nextPlayers,
      announcement: '🕊️ Dia da Paz decretado pelo Prefeito! Ninguém foi eliminado hoje.',
      eliminatedUid: null,
      deadHunterUid: null,
      victory: null,
    };
  }

  if (voteManipulated) {
    nextPlayers.forEach((p) => {
      p.voteTargetUid = '';
    });
    return {
      updatedPlayers: nextPlayers,
      announcement: '🎭 A votação foi manipulada nas sombras! A expulsão foi anulada.',
      eliminatedUid: null,
      deadHunterUid: null,
      victory: null,
    };
  }

  const tally = new Map<string, number>();
  for (const p of nextPlayers) {
    if (!p.alive || p.silencedRound === round) continue;
    if (!p.voteTargetUid || p.voteTargetUid === 'skip') {
      tally.set('skip', (tally.get('skip') ?? 0) + (p.mayorRevealed ? 2 : 1));
      continue;
    }
    const weight = p.mayorRevealed ? 2 : 1;
    tally.set(p.voteTargetUid, (tally.get(p.voteTargetUid) ?? 0) + weight);
  }

  nextPlayers.forEach((p) => {
    p.voteTargetUid = '';
  });

  let topKey = '';
  let topVotes = 0;
  let tied = false;

  for (const [target, count] of tally.entries()) {
    if (count > topVotes) {
      topVotes = count;
      topKey = target;
      tied = false;
    } else if (count === topVotes && count > 0) {
      tied = true;
    }
  }

  if (!topKey || topKey === 'skip' || tied) {
    return {
      updatedPlayers: nextPlayers,
      announcement: tied
        ? '⚖️ Houve empate na votação! Ninguém foi eliminado hoje.'
        : '🗳️ A cidade decidiu pular a votação. Ninguém foi eliminado.',
      eliminatedUid: null,
      deadHunterUid: null,
      victory: null,
    };
  }

  const victim = nextPlayers.find((p) => p.uid === topKey && p.alive);
  if (!victim) {
    return {
      updatedPlayers: nextPlayers,
      announcement: '🗳️ Nenhum alvo válido foi eliminado.',
      eliminatedUid: null,
      deadHunterUid: null,
      victory: null,
    };
  }

  const sec = params.secrets[victim.uid];
  victim.alive = false;
  victim.eliminatedReason = 'vote';
  victim.eliminatedRound = round;
  victim.revealedRoleName = sec?.roleName || 'Civil';
  victim.revealedTeam = sec?.team || 'civil';
  victim.revealedIconKey = getCidadeRoleIconKey(sec?.ability || 'civilian', sec?.iconKey);

  const announcement = `🗳️ A cidade votou e expulsou ${victim.displayName} (${victim.revealedRoleName}) com ${topVotes} voto(s)!`;

  // Bobo da Corte instant win if eliminated by voting!
  if (sec?.ability === 'jester') {
    return {
      updatedPlayers: nextPlayers,
      announcement,
      eliminatedUid: victim.uid,
      deadHunterUid: null,
      victory: checkCidadeVictory(nextPlayers, params.secrets, victim.uid),
    };
  }

  // Hunter final shot check
  const aliveOthers = nextPlayers.filter((p) => p.alive).length;
  if (sec?.ability === 'hunter' && aliveOthers > 0) {
    return {
      updatedPlayers: nextPlayers,
      announcement,
      eliminatedUid: victim.uid,
      deadHunterUid: victim.uid,
      victory: null,
    };
  }

  return {
    updatedPlayers: nextPlayers,
    announcement,
    eliminatedUid: victim.uid,
    deadHunterUid: null,
    victory: checkCidadeVictory(nextPlayers, params.secrets),
  };
}
