export interface DiceTermResult {
  count: number;
  sides: number;
  sign: 1 | -1;
  rolls: number[];
}

export interface DiceRollResult {
  id: string;
  expression: string;
  terms: DiceTermResult[];
  modifier: number;
  total: number;
  isCritSuccess: boolean;
  isCritFailure: boolean;
  rolledAt: number;
}

export const DICE_HISTORY_KEY = 'rpg_dice_history_v1';

function secureRandomInt(max: number): number {
  if (max <= 1) return 1;
  if (
    typeof crypto !== 'undefined' &&
    typeof crypto.getRandomValues === 'function'
  ) {
    const range = max;
    const maxUint32 = 0xffffffff;
    const limit = maxUint32 - (maxUint32 % range);
    const buf = new Uint32Array(1);
    let value = 0;
    do {
      crypto.getRandomValues(buf);
      value = buf[0];
    } while (value >= limit);
    return (value % range) + 1;
  }
  return Math.floor(Math.random() * max) + 1;
}

export interface ParsedDiceExpression {
  normalized: string;
  terms: { count: number; sides: number; sign: 1 | -1 }[];
  modifier: number;
}

/**
 * Parses RPG dice expressions such as "1d20", "3d10", "2d6+4", "d20 - 1",
 * or multi-term expressions like "2d8+1d6+3".
 */
export function parseDiceExpression(
  raw: string,
): { ok: true; data: ParsedDiceExpression } | { ok: false; error: string } {
  const cleaned = raw.replace(/\s+/g, '').toLowerCase();
  if (!cleaned) {
    return { ok: false, error: 'Digite uma rolagem (ex: 1d20 ou 3d10+2).' };
  }

  // Split into signed tokens (+ or -)
  const tokens = cleaned.match(/[+-]?[^+-]+/g);
  if (!tokens || tokens.join('') !== cleaned) {
    return { ok: false, error: 'Formato inválido. Use algo como 1d20 ou 2d6+3.' };
  }

  const terms: { count: number; sides: number; sign: 1 | -1 }[] = [];
  let modifier = 0;

  for (const token of tokens) {
    const sign: 1 | -1 = token.startsWith('-') ? -1 : 1;
    const body =
      token.startsWith('+') || token.startsWith('-') ? token.slice(1) : token;

    if (!body) {
      return { ok: false, error: 'Expressão incompleta. Exemplo: 2d6+3.' };
    }

    const diceMatch = body.match(/^(\d*)d(\d+)$/);
    if (diceMatch) {
      const count = diceMatch[1] ? parseInt(diceMatch[1], 10) : 1;
      const sides = parseInt(diceMatch[2], 10);
      if (Number.isNaN(count) || count < 1 || count > 50) {
        return { ok: false, error: 'Use entre 1 e 50 dados por termo.' };
      }
      if (Number.isNaN(sides) || sides < 2 || sides > 1000) {
        return { ok: false, error: 'Use entre 2 e 1000 lados por dado.' };
      }
      terms.push({ count, sides, sign });
      continue;
    }

    if (/^\d+$/.test(body)) {
      const num = parseInt(body, 10);
      if (Number.isNaN(num) || num > 9999) {
        return { ok: false, error: 'Modificador muito alto.' };
      }
      modifier += sign * num;
      continue;
    }

    return {
      ok: false,
      error: `Trecho inválido "${token}". Use formatos como 1d20, 3d10 ou 2d6+4.`,
    };
  }

  if (terms.length === 0) {
    return { ok: false, error: 'Inclua pelo menos um dado (ex: 1d20).' };
  }

  const termStr = terms
    .map((t, i) => {
      const prefix = i === 0 ? (t.sign < 0 ? '-' : '') : t.sign < 0 ? ' - ' : ' + ';
      return `${prefix}${t.count}d${t.sides}`;
    })
    .join('');
  const modStr =
    modifier > 0 ? ` + ${modifier}` : modifier < 0 ? ` - ${Math.abs(modifier)}` : '';

  return {
    ok: true,
    data: {
      normalized: `${termStr}${modStr}`,
      terms,
      modifier,
    },
  };
}

export function rollDiceExpression(raw: string):
  | { ok: true; result: DiceRollResult }
  | { ok: false; error: string } {
  const parsed = parseDiceExpression(raw);
  if (!parsed.ok) return parsed;

  let total = parsed.data.modifier;
  const termResults: DiceTermResult[] = [];

  for (const term of parsed.data.terms) {
    const rolls: number[] = [];
    for (let i = 0; i < term.count; i += 1) {
      const val = secureRandomInt(term.sides);
      rolls.push(val);
      total += term.sign * val;
    }
    termResults.push({ ...term, rolls });
  }

  const isSingleD20 =
    termResults.length === 1 &&
    termResults[0].count === 1 &&
    termResults[0].sides === 20 &&
    termResults[0].sign === 1;

  const naturalRoll = isSingleD20 ? termResults[0].rolls[0] : null;
  const id =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID()
      : `roll-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

  return {
    ok: true,
    result: {
      id,
      expression: parsed.data.normalized,
      terms: termResults,
      modifier: parsed.data.modifier,
      total,
      isCritSuccess: naturalRoll === 20,
      isCritFailure: naturalRoll === 1,
      rolledAt: Date.now(),
    },
  };
}

export function loadDiceHistory(): DiceRollResult[] {
  try {
    const raw = window.localStorage.getItem(DICE_HISTORY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.slice(0, 20) : [];
  } catch {
    return [];
  }
}

export function saveDiceHistory(history: DiceRollResult[]): void {
  try {
    window.localStorage.setItem(
      DICE_HISTORY_KEY,
      JSON.stringify(history.slice(0, 20)),
    );
  } catch {
    // ignore storage quota errors
  }
}
