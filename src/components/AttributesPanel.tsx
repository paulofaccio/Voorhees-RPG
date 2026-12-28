import { FormEvent, useState } from 'react';
import { Award, Minus, Pencil, Plus, Sparkles, Table2, Trash2, X } from 'lucide-react';
import {
  CharacterAttribute,
  CharacterSkill,
  YjClassId,
  clamp,
} from '../types/character';
import { RpgUniverse } from '../services/partyService';
import {
  YJ_BASE_ATTRIBUTES,
  getYjClassMeta,
} from '../data/yellowjacketsDefaults';

interface AttributesPanelProps {
  attributes: CharacterAttribute[];
  skills?: CharacterSkill[];
  universe?: RpgUniverse;
  isAdmin?: boolean;
  yjClassId?: YjClassId | '';
  readOnly?: boolean;
  onSaveAttribute: (data: Omit<CharacterAttribute, 'id'>, editId?: string) => void;
  onUpdateValue: (id: string, nextValue: number) => void;
  onRemoveAttribute: (id: string) => void;
  onSaveSkill?: (data: Omit<CharacterSkill, 'id'>, editId?: string) => void;
  onUpdateSkillValue?: (id: string, nextValue: number) => void;
  onRemoveSkill?: (id: string) => void;
  onEnsureYjDefaults?: () => void;
}

interface ValueStepperCellProps {
  id: string;
  label: string;
  value: number;
  min?: number;
  max?: number;
  readOnly: boolean;
  showPlusFive?: boolean;
  onChange: (nextValue: number) => void;
}

function ValueStepperCell({
  id,
  label,
  value,
  min = -999,
  max = 9999,
  readOnly,
  showPlusFive = false,
  onChange,
}: ValueStepperCellProps) {
  const [draft, setDraft] = useState(String(value));
  const [editing, setEditing] = useState(false);

  const commit = () => {
    setEditing(false);
    const parsed = parseInt(draft, 10);
    if (Number.isNaN(parsed)) {
      setDraft(String(value));
      return;
    }
    const clamped = clamp(parsed, min, max);
    onChange(clamped);
    setDraft(String(clamped));
  };

  if (readOnly) {
    return (
      <span
        className="font-mono text-sm sm:text-base font-bold tabular-nums"
        style={{
          color: value > 0 ? '#fde68a' : 'var(--theme-text)',
        }}
      >
        {value > 0 && showPlusFive ? `+${value}` : value}
      </span>
    );
  }

  return (
    <div
      className="inline-flex items-center gap-1"
      role="group"
      aria-label={`Valor de ${label}`}
    >
      <button
        type="button"
        onClick={() => onChange(clamp(value - 1, min, max))}
        disabled={value <= min}
        aria-label={`Diminuir ${label} em 1`}
        className="touch-btn theme-btn-ghost flex h-8 w-8 items-center justify-center transition-transform active:scale-95 disabled:opacity-35"
      >
        <Minus className="h-3.5 w-3.5" aria-hidden="true" />
      </button>

      <label htmlFor={id} className="sr-only">
        Valor de {label}
      </label>
      <input
        id={id}
        type="number"
        inputMode="numeric"
        min={min}
        max={max}
        value={editing ? draft : String(value)}
        onFocus={(e) => {
          setDraft(String(value));
          setEditing(true);
          e.target.select();
        }}
        onChange={(e) => setDraft(e.target.value)}
        onBlur={commit}
        onKeyDown={(e) => {
          if (e.key === 'Enter') (e.target as HTMLInputElement).blur();
          if (e.key === 'Escape') {
            setDraft(String(value));
            setEditing(false);
            (e.target as HTMLInputElement).blur();
          }
        }}
        className="theme-input h-8 w-[4.8ch] px-1 text-center font-mono text-xs sm:text-sm font-bold tabular-nums"
      />

      <button
        type="button"
        onClick={() => onChange(clamp(value + 1, min, max))}
        disabled={value >= max}
        aria-label={`Aumentar ${label} em 1`}
        className="touch-btn theme-btn-ghost flex h-8 w-8 items-center justify-center transition-transform active:scale-95 disabled:opacity-35"
      >
        <Plus className="h-3.5 w-3.5" aria-hidden="true" />
      </button>

      {showPlusFive && (
        <button
          type="button"
          onClick={() => onChange(clamp(value + 5, min, max))}
          disabled={value + 5 > max}
          title={`Somar +5 em ${label}`}
          aria-label={`Somar +5 em ${label}`}
          className="touch-btn rounded-[var(--theme-radius-sm)] border border-amber-400/40 bg-amber-500/15 px-1.5 h-8 font-mono text-[11px] font-extrabold text-amber-200 hover:bg-amber-500/25 disabled:opacity-35"
        >
          +5
        </button>
      )}
    </div>
  );
}

const ATTR_CODE_OPTIONS = ['DES', 'INT', 'VIG', 'INS', 'FOR', 'PRE'] as const;

export function AttributesPanel({
  attributes,
  skills = [],
  universe = 'escola',
  isAdmin = true,
  yjClassId = '',
  readOnly = false,
  onSaveAttribute,
  onUpdateValue,
  onRemoveAttribute,
  onSaveSkill,
  onUpdateSkillValue,
  onRemoveSkill,
  onEnsureYjDefaults,
}: AttributesPanelProps) {
  const isYj = universe === 'yellowjackets';
  const effectiveReadOnly = readOnly || (isYj && !isAdmin);

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [valueDraft, setValueDraft] = useState(isYj ? '0' : '10');
  const [formError, setFormError] = useState<string | null>(null);
  const [confirmRemoveId, setConfirmRemoveId] = useState<string | null>(null);

  // Perícias form state (Yellowjackets)
  const [mobilePane, setMobilePane] = useState<'both' | 'attrs' | 'skills'>('both');
  const [showSkillForm, setShowSkillForm] = useState(false);
  const [editingSkillId, setEditingSkillId] = useState<string | null>(null);
  const [skillName, setSkillName] = useState('');
  const [skillAttrCode, setSkillAttrCode] = useState<string>('DES');
  const [skillValueDraft, setSkillValueDraft] = useState('0');
  const [skillNotes, setSkillNotes] = useState('');
  const [skillFormError, setSkillFormError] = useState<string | null>(null);
  const [confirmRemoveSkillId, setConfirmRemoveSkillId] = useState<string | null>(null);

  const resetForm = () => {
    setEditingId(null);
    setName('');
    setValueDraft(isYj ? '0' : '10');
    setFormError(null);
  };

  const openCreate = () => {
    resetForm();
    setShowForm(true);
  };

  const openEdit = (attr: CharacterAttribute) => {
    setEditingId(attr.id);
    setName(attr.name);
    setValueDraft(String(attr.value));
    setFormError(null);
    setConfirmRemoveId(null);
    setShowForm(true);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) {
      setFormError('Digite o nome do atributo.');
      return;
    }
    const parsed = parseInt(valueDraft, 10);
    const safeValue = Number.isNaN(parsed) ? 0 : clamp(parsed, -999, 9999);
    onSaveAttribute({ name: trimmed, value: safeValue }, editingId ?? undefined);
    setShowForm(false);
    resetForm();
  };

  const resetSkillForm = () => {
    setEditingSkillId(null);
    setSkillName('');
    setSkillAttrCode('DES');
    setSkillValueDraft('0');
    setSkillNotes('');
    setSkillFormError(null);
  };

  const openCreateSkill = () => {
    resetSkillForm();
    setShowSkillForm(true);
  };

  const openEditSkill = (sk: CharacterSkill) => {
    setEditingSkillId(sk.id);
    setSkillName(sk.name);
    setSkillAttrCode(sk.attributeCode || 'DES');
    setSkillValueDraft(String(sk.value));
    setSkillNotes(sk.notes || '');
    setSkillFormError(null);
    setConfirmRemoveSkillId(null);
    setShowSkillForm(true);
  };

  const handleSkillSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!onSaveSkill) return;
    const trimmed = skillName.trim();
    if (!trimmed) {
      setSkillFormError('Digite o nome da perícia.');
      return;
    }
    const parsed = parseInt(skillValueDraft, 10);
    const safeVal = Number.isNaN(parsed) ? 0 : clamp(parsed, -99, 999);
    onSaveSkill(
      {
        name: trimmed,
        attributeCode: skillAttrCode.trim().toUpperCase().slice(0, 12),
        value: safeVal,
        notes: skillNotes.trim().slice(0, 120),
      },
      editingSkillId ?? undefined,
    );
    setShowSkillForm(false);
    resetSkillForm();
  };

  const atLimit = attributes.length >= 50;
  const atSkillLimit = skills.length >= 50;
  const yjClassMeta = isYj ? getYjClassMeta(yjClassId) : null;
  const missingYjBase =
    isYj &&
    (attributes.length < YJ_BASE_ATTRIBUTES.length ||
      YJ_BASE_ATTRIBUTES.some(
        (b) =>
          !attributes.some(
            (a) =>
              a.id === b.id ||
              a.name.toLowerCase() === b.name.toLowerCase() ||
              a.name.toLowerCase().includes(`(${b.code.toLowerCase()})`),
          ),
      ) ||
      skills.length === 0);

  if (!isYj) {
    return (
      <section
        aria-label="Tabela de Atributos"
        className="theme-card p-5 sm:p-6 transition-colors duration-200"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <span
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[var(--theme-radius-sm)]"
              style={{
                backgroundColor: 'var(--theme-accent-soft)',
                color: 'var(--theme-accent-text)',
              }}
              aria-hidden="true"
            >
              <Table2 className="h-[18px] w-[18px]" strokeWidth={2} />
            </span>
            <div className="min-w-0">
              <h2 className="theme-heading text-base font-bold truncate">
                Atributos ({attributes.length})
              </h2>
              <p
                className="text-xs truncate"
                style={{ color: 'var(--theme-text-muted)' }}
              >
                Crie atributos e defina seus valores livremente.
              </p>
            </div>
          </div>

          {!effectiveReadOnly && (
            <button
              type="button"
              disabled={!showForm && atLimit}
              onClick={() => {
                if (showForm) {
                  setShowForm(false);
                  resetForm();
                } else {
                  openCreate();
                }
              }}
              className="touch-btn theme-btn-ghost flex h-11 items-center gap-1.5 px-3.5 text-sm font-semibold whitespace-nowrap transition-transform active:scale-[0.97] disabled:opacity-40"
            >
              {showForm ? (
                <>
                  <X className="h-4 w-4" aria-hidden="true" />
                  Fechar
                </>
              ) : (
                <>
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  Novo atributo
                </>
              )}
            </button>
          )}
        </div>

        {/* Add / Edit Attribute Form */}
        {!effectiveReadOnly && showForm && (
          <form
            onSubmit={handleSubmit}
            className="animate-fade-in theme-card-inset mt-4 p-4 space-y-3"
          >
            <h3 className="theme-heading text-sm font-bold">
              {editingId ? 'Editar atributo' : 'Criar novo atributo'}
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
              <div className="sm:col-span-8">
                <label
                  htmlFor="attr-name"
                  className="mb-1 block text-xs font-medium"
                  style={{ color: 'var(--theme-text-muted)' }}
                >
                  Nome do atributo
                </label>
                <input
                  id="attr-name"
                  type="text"
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    if (formError) setFormError(null);
                  }}
                  placeholder="Ex: Força, Carisma, Fé, Sanidade..."
                  maxLength={40}
                  autoFocus
                  className="theme-input h-11 w-full px-3 text-sm"
                />
              </div>
              <div className="sm:col-span-4">
                <label
                  htmlFor="attr-initial-value"
                  className="mb-1 block text-xs font-medium"
                  style={{ color: 'var(--theme-text-muted)' }}
                >
                  Valor
                </label>
                <input
                  id="attr-initial-value"
                  type="number"
                  inputMode="numeric"
                  min={-999}
                  max={9999}
                  value={valueDraft}
                  onChange={(e) => setValueDraft(e.target.value)}
                  className="theme-input h-11 w-full px-3 font-mono text-sm tabular-nums"
                />
              </div>
            </div>

            {formError && (
              <p
                className="text-xs font-medium"
                style={{ color: 'var(--danger-text)' }}
                role="alert"
              >
                {formError}
              </p>
            )}

            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  setShowForm(false);
                  resetForm();
                }}
                className="touch-btn h-10 rounded-[var(--theme-radius-sm)] px-4 text-sm font-medium whitespace-nowrap"
                style={{ color: 'var(--theme-text-muted)' }}
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="touch-btn theme-btn-primary h-10 px-4 text-sm font-semibold whitespace-nowrap transition-transform active:scale-[0.97]"
              >
                {editingId ? 'Salvar alterações' : 'Adicionar'}
              </button>
            </div>
          </form>
        )}

        {/* Attributes Table */}
        <div className="mt-4">
          {attributes.length === 0 ? (
            <div
              className="rounded-[var(--theme-radius-sm)] border border-dashed px-4 py-8 text-center"
              style={{ borderColor: 'var(--theme-border)' }}
            >
              <p className="text-sm" style={{ color: 'var(--theme-text-muted)' }}>
                Nenhum atributo cadastrado ainda.
              </p>
              {!effectiveReadOnly && !showForm && (
                <button
                  type="button"
                  onClick={openCreate}
                  className="touch-btn theme-btn-ghost mt-3 inline-flex h-10 items-center gap-1.5 px-4 text-sm font-semibold whitespace-nowrap"
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  Criar primeiro atributo
                </button>
              )}
            </div>
          ) : (
            <div
              className="overflow-x-auto rounded-[var(--theme-radius-sm)] border"
              style={{ borderColor: 'var(--theme-border)' }}
            >
              <table className="w-full border-collapse text-left">
                <thead>
                  <tr
                    className="border-b text-xs font-semibold"
                    style={{
                      backgroundColor: 'var(--theme-surface-inset)',
                      borderColor: 'var(--theme-divider)',
                      color: 'var(--theme-text-muted)',
                    }}
                  >
                    <th className="px-3.5 py-2.5">Atributo</th>
                    <th className="px-3.5 py-2.5 text-center sm:text-left">
                      Valor
                    </th>
                    {!effectiveReadOnly && (
                      <th className="px-3.5 py-2.5 text-right w-28">Ações</th>
                    )}
                  </tr>
                </thead>
                <tbody
                  className="divide-y"
                  style={{ borderColor: 'var(--theme-divider)' }}
                >
                  {attributes.map((attr) => {
                    const isConfirming = confirmRemoveId === attr.id;
                    return (
                      <tr
                        key={attr.id}
                        style={{ borderColor: 'var(--theme-divider)' }}
                      >
                        <td
                          className="px-3.5 py-2.5 text-sm font-semibold"
                          style={{ color: 'var(--theme-text)' }}
                        >
                          {attr.name}
                        </td>
                        <td className="px-3.5 py-2.5 text-center sm:text-left">
                          <ValueStepperCell
                            id={`attr-val-${attr.id}`}
                            label={attr.name}
                            value={attr.value}
                            readOnly={effectiveReadOnly}
                            onChange={(val) => onUpdateValue(attr.id, val)}
                          />
                        </td>
                        {!effectiveReadOnly && (
                          <td className="px-3.5 py-2.5 text-right">
                            {isConfirming ? (
                              <div className="inline-flex items-center justify-end gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => {
                                    onRemoveAttribute(attr.id);
                                    setConfirmRemoveId(null);
                                  }}
                                  className="touch-btn h-9 rounded-[var(--theme-radius-sm)] px-2.5 text-xs font-semibold whitespace-nowrap"
                                  style={{
                                    backgroundColor: 'var(--danger-bg)',
                                    color: 'var(--danger-text)',
                                  }}
                                >
                                  Sim
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmRemoveId(null)}
                                  className="touch-btn h-9 rounded-[var(--theme-radius-sm)] px-2 text-xs font-medium whitespace-nowrap"
                                  style={{ color: 'var(--theme-text-muted)' }}
                                >
                                  Não
                                </button>
                              </div>
                            ) : (
                              <div className="inline-flex items-center justify-end gap-0.5">
                                <button
                                  type="button"
                                  onClick={() => openEdit(attr)}
                                  aria-label={`Editar ${attr.name}`}
                                  className="touch-btn flex h-9 w-9 items-center justify-center rounded-[var(--theme-radius-sm)] transition-colors"
                                  style={{ color: 'var(--theme-text-subtle)' }}
                                >
                                  <Pencil className="h-4 w-4" aria-hidden="true" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmRemoveId(attr.id)}
                                  aria-label={`Remover ${attr.name}`}
                                  className="touch-btn flex h-9 w-9 items-center justify-center rounded-[var(--theme-radius-sm)] transition-colors"
                                  style={{ color: 'var(--theme-text-subtle)' }}
                                >
                                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                                </button>
                              </div>
                            )}
                          </td>
                        )}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </section>
    );
  }

  // Yellowjackets Side-by-Side Atributos + Perícias View
  return (
    <section
      aria-label="Atributos e Perícias de Yellowjackets"
      className="theme-card p-5 sm:p-6 space-y-4 transition-colors duration-200"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-2.5 min-w-0">
          <span
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[var(--theme-radius-sm)] border border-amber-400/40 bg-amber-500/15 text-amber-200"
            aria-hidden="true"
          >
            <Table2 className="h-[18px] w-[18px]" strokeWidth={2} />
          </span>
          <div className="min-w-0 space-y-0.5">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="theme-heading text-base font-bold">
                Atributos ({attributes.length}) &amp; Perícias ({skills.length})
              </h2>
              {yjClassMeta && (
                <span
                  className="font-mono text-xs font-bold"
                  style={{ color: yjClassMeta.accentHex }}
                >
                  · Classe: {yjClassMeta.name}
                </span>
              )}
            </div>
            <p className="text-xs" style={{ color: 'var(--theme-text-muted)' }}>
              15 pontos para distribuir · Dificuldade Base: 35 · Teste: 3d20 + Atributo + Perícia · PV ref.: 20 + VIG × 10 (vida manual)
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {missingYjBase && !effectiveReadOnly && onEnsureYjDefaults && (
            <button
              type="button"
              onClick={onEnsureYjDefaults}
              className="touch-btn inline-flex h-10 items-center gap-1.5 rounded-[var(--theme-radius-sm)] border border-emerald-400/45 bg-emerald-500/15 px-3 text-xs font-bold text-emerald-200 hover:bg-emerald-500/25 whitespace-nowrap"
            >
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              Completar Base YJ
            </button>
          )}
        </div>
      </div>

      {/* Mobile View Switcher (Atributos | Perícias | Lado a Lado) */}
      <div className="flex lg:hidden items-center gap-1.5 rounded-[var(--theme-radius-sm)] border border-white/10 bg-black/25 p-1">
        {(
          [
            { id: 'both', label: 'Tudo' },
            { id: 'attrs', label: `Atributos (${attributes.length})` },
            { id: 'skills', label: `Perícias (${skills.length})` },
          ] as const
        ).map((opt) => (
          <button
            key={opt.id}
            type="button"
            onClick={() => setMobilePane(opt.id)}
            className={`touch-btn flex-1 min-h-[38px] rounded-[var(--theme-radius-sm)] px-2 text-xs font-bold transition ${
              mobilePane === opt.id
                ? 'bg-amber-500/25 text-amber-100 border border-amber-400/50'
                : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            {opt.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* LEFT COLUMN: 6 BASE ATTRIBUTES */}
        <div
          className={`lg:col-span-5 space-y-3 ${
            mobilePane === 'skills' ? 'hidden lg:block' : ''
          }`}
        >
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-amber-200">
              Atributos Base ({attributes.length})
            </h3>
            {!effectiveReadOnly && (
              <button
                type="button"
                disabled={!showForm && atLimit}
                onClick={() => {
                  if (showForm) {
                    setShowForm(false);
                    resetForm();
                  } else {
                    openCreate();
                  }
                }}
                className="touch-btn theme-btn-ghost flex h-9 items-center gap-1 px-2.5 text-xs font-semibold whitespace-nowrap disabled:opacity-40"
              >
                {showForm ? (
                  <>
                    <X className="h-3.5 w-3.5" aria-hidden="true" />
                    Fechar
                  </>
                ) : (
                  <>
                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    Novo
                  </>
                )}
              </button>
            )}
          </div>

          {!effectiveReadOnly && showForm && (
            <form
              onSubmit={handleSubmit}
              className="animate-fade-in theme-card-inset p-3.5 space-y-2.5"
            >
              <p className="text-xs font-bold">
                {editingId ? 'Editar atributo' : 'Adicionar atributo'}
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-2">
                <input
                  type="text"
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    if (formError) setFormError(null);
                  }}
                  placeholder="Nome (ex: Fôlego)"
                  maxLength={40}
                  className="theme-input sm:col-span-8 h-10 px-2.5 text-xs"
                />
                <input
                  type="number"
                  inputMode="numeric"
                  min={-999}
                  max={9999}
                  value={valueDraft}
                  onChange={(e) => setValueDraft(e.target.value)}
                  className="theme-input sm:col-span-4 h-10 px-2.5 font-mono text-xs tabular-nums"
                />
              </div>
              {formError && (
                <p className="text-xs text-rose-300 font-medium" role="alert">
                  {formError}
                </p>
              )}
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setShowForm(false);
                    resetForm();
                  }}
                  className="touch-btn h-9 px-3 text-xs font-medium"
                  style={{ color: 'var(--theme-text-muted)' }}
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="touch-btn theme-btn-primary h-9 px-3.5 text-xs font-bold"
                >
                  {editingId ? 'Salvar' : 'Adicionar'}
                </button>
              </div>
            </form>
          )}

          <div
            className="overflow-x-auto rounded-[var(--theme-radius-sm)] border"
            style={{ borderColor: 'var(--theme-border)' }}
          >
            <table className="w-full border-collapse text-left">
              <thead>
                <tr
                  className="border-b text-[11px] font-semibold uppercase tracking-wider"
                  style={{
                    backgroundColor: 'var(--theme-surface-inset)',
                    borderColor: 'var(--theme-divider)',
                    color: 'var(--theme-text-muted)',
                  }}
                >
                  <th className="px-3 py-2">Atributo</th>
                  <th className="px-3 py-2 text-right">Valor</th>
                  {!effectiveReadOnly && <th className="px-2 py-2 text-right w-16" />}
                </tr>
              </thead>
              <tbody
                className="divide-y"
                style={{ borderColor: 'var(--theme-divider)' }}
              >
                {attributes.map((attr) => {
                  const baseMeta = YJ_BASE_ATTRIBUTES.find(
                    (b) =>
                      b.id === attr.id ||
                      b.name.toLowerCase() === attr.name.toLowerCase(),
                  );
                  const isConfirming = confirmRemoveId === attr.id;
                  return (
                    <tr key={attr.id} style={{ borderColor: 'var(--theme-divider)' }}>
                      <td className="px-3 py-2">
                        <p className="text-xs sm:text-sm font-bold leading-tight">
                          {attr.name}
                        </p>
                        {baseMeta && (
                          <p
                            className="text-[11px] leading-tight mt-0.5"
                            style={{ color: 'var(--theme-text-muted)' }}
                          >
                            {baseMeta.shortTag}
                          </p>
                        )}
                      </td>
                      <td className="px-3 py-2 text-right">
                        <ValueStepperCell
                          id={`yj-attr-${attr.id}`}
                          label={attr.name}
                          value={attr.value}
                          readOnly={effectiveReadOnly}
                          onChange={(val) => onUpdateValue(attr.id, val)}
                        />
                      </td>
                      {!effectiveReadOnly && (
                        <td className="px-2 py-2 text-right">
                          {isConfirming ? (
                            <div className="inline-flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() => {
                                  onRemoveAttribute(attr.id);
                                  setConfirmRemoveId(null);
                                }}
                                className="touch-btn h-8 rounded px-2 text-[11px] font-bold bg-rose-500/20 text-rose-200"
                              >
                                Sim
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmRemoveId(null)}
                                className="touch-btn h-8 rounded px-1.5 text-[11px]"
                                style={{ color: 'var(--theme-text-muted)' }}
                              >
                                Não
                              </button>
                            </div>
                          ) : (
                            <div className="inline-flex items-center gap-0.5">
                              <button
                                type="button"
                                onClick={() => openEdit(attr)}
                                aria-label={`Editar ${attr.name}`}
                                className="touch-btn flex h-8 w-8 items-center justify-center rounded"
                                style={{ color: 'var(--theme-text-subtle)' }}
                              >
                                <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmRemoveId(attr.id)}
                                aria-label={`Remover ${attr.name}`}
                                className="touch-btn flex h-8 w-8 items-center justify-center rounded"
                                style={{ color: 'var(--theme-text-subtle)' }}
                              >
                                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                              </button>
                            </div>
                          )}
                        </td>
                      )}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* RIGHT COLUMN: PERÍCIAS (13+ STARTING AT 0, EDITABLE BY GM) */}
        <div
          className={`lg:col-span-7 space-y-3 ${
            mobilePane === 'attrs' ? 'hidden lg:block' : ''
          }`}
        >
          <div className="flex items-center justify-between gap-2">
            <h3 className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-amber-200">
              <Award className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>Perícias ({skills.length})</span>
            </h3>
            {!effectiveReadOnly && onSaveSkill && (
              <button
                type="button"
                disabled={!showSkillForm && atSkillLimit}
                onClick={() => {
                  if (showSkillForm) {
                    setShowSkillForm(false);
                    resetSkillForm();
                  } else {
                    openCreateSkill();
                  }
                }}
                className="touch-btn theme-btn-ghost flex h-9 items-center gap-1 px-2.5 text-xs font-semibold whitespace-nowrap disabled:opacity-40"
              >
                {showSkillForm ? (
                  <>
                    <X className="h-3.5 w-3.5" aria-hidden="true" />
                    Fechar
                  </>
                ) : (
                  <>
                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    Nova perícia
                  </>
                )}
              </button>
            )}
          </div>

          {!effectiveReadOnly && showSkillForm && onSaveSkill && (
            <form
              onSubmit={handleSkillSubmit}
              className="animate-fade-in theme-card-inset p-3.5 space-y-2.5"
            >
              <p className="text-xs font-bold">
                {editingSkillId ? 'Editar perícia' : 'Adicionar nova perícia'}
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-2">
                <input
                  type="text"
                  value={skillName}
                  onChange={(e) => {
                    setSkillName(e.target.value);
                    if (skillFormError) setSkillFormError(null);
                  }}
                  placeholder="Ex: Natação, Navegação, Costura..."
                  maxLength={40}
                  className="theme-input sm:col-span-5 h-10 px-2.5 text-xs"
                />
                <select
                  value={skillAttrCode}
                  onChange={(e) => setSkillAttrCode(e.target.value)}
                  className="theme-input sm:col-span-4 h-10 px-2 text-xs font-semibold"
                >
                  {ATTR_CODE_OPTIONS.map((code) => (
                    <option key={code} value={code}>
                      Atributo: {code}
                    </option>
                  ))}
                </select>
                <input
                  type="number"
                  inputMode="numeric"
                  min={-99}
                  max={999}
                  value={skillValueDraft}
                  onChange={(e) => setSkillValueDraft(e.target.value)}
                  className="theme-input sm:col-span-3 h-10 px-2.5 font-mono text-xs tabular-nums"
                />
              </div>
              <input
                type="text"
                value={skillNotes}
                onChange={(e) => setSkillNotes(e.target.value)}
                placeholder="Observação curta (opcional)"
                maxLength={120}
                className="theme-input h-9 w-full px-2.5 text-xs"
              />
              {skillFormError && (
                <p className="text-xs text-rose-300 font-medium" role="alert">
                  {skillFormError}
                </p>
              )}
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setShowSkillForm(false);
                    resetSkillForm();
                  }}
                  className="touch-btn h-9 px-3 text-xs font-medium"
                  style={{ color: 'var(--theme-text-muted)' }}
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="touch-btn theme-btn-primary h-9 px-3.5 text-xs font-bold"
                >
                  {editingSkillId ? 'Salvar' : 'Adicionar'}
                </button>
              </div>
            </form>
          )}

          {skills.length === 0 ? (
            <div
              className="rounded-[var(--theme-radius-sm)] border border-dashed px-4 py-6 text-center text-xs"
              style={{ borderColor: 'var(--theme-border)', color: 'var(--theme-text-muted)' }}
            >
              Nenhuma perícia na ficha ainda.
            </div>
          ) : (
            <div
              className="overflow-x-auto rounded-[var(--theme-radius-sm)] border"
              style={{ borderColor: 'var(--theme-border)' }}
            >
              <table className="w-full border-collapse text-left">
                <thead>
                  <tr
                    className="border-b text-[11px] font-semibold uppercase tracking-wider"
                    style={{
                      backgroundColor: 'var(--theme-surface-inset)',
                      borderColor: 'var(--theme-divider)',
                      color: 'var(--theme-text-muted)',
                    }}
                  >
                    <th className="px-3 py-2">Perícia</th>
                    <th className="px-3 py-2 text-right">Bônus</th>
                    {!effectiveReadOnly && <th className="px-2 py-2 text-right w-16" />}
                  </tr>
                </thead>
                <tbody
                  className="divide-y"
                  style={{ borderColor: 'var(--theme-divider)' }}
                >
                  {skills.map((sk) => {
                    const isConfirming = confirmRemoveSkillId === sk.id;
                    return (
                      <tr key={sk.id} style={{ borderColor: 'var(--theme-divider)' }}>
                        <td className="px-3 py-2">
                          <div className="flex flex-wrap items-baseline gap-1.5">
                            <span
                              className="text-xs sm:text-sm font-semibold"
                              style={{ color: 'var(--theme-text)' }}
                            >
                              {sk.name}
                            </span>
                            {sk.attributeCode && (
                              <span
                                className="font-mono text-[11px] font-bold"
                                style={{ color: 'var(--theme-text-muted)' }}
                              >
                                ({sk.attributeCode})
                              </span>
                            )}
                          </div>
                          {sk.notes && (
                            <p
                              className="text-[11px] truncate max-w-[220px]"
                              style={{ color: 'var(--theme-text-muted)' }}
                            >
                              {sk.notes}
                            </p>
                          )}
                        </td>
                        <td className="px-3 py-2 text-right">
                          {onUpdateSkillValue ? (
                            <ValueStepperCell
                              id={`yj-skill-${sk.id}`}
                              label={sk.name}
                              value={sk.value}
                              min={-99}
                              max={999}
                              showPlusFive
                              readOnly={effectiveReadOnly}
                              onChange={(val) => onUpdateSkillValue(sk.id, val)}
                            />
                          ) : (
                            <span className="font-mono text-sm font-bold tabular-nums">
                              {sk.value > 0 ? `+${sk.value}` : sk.value}
                            </span>
                          )}
                        </td>
                        {!effectiveReadOnly && (
                          <td className="px-2 py-2 text-right">
                            {isConfirming && onRemoveSkill ? (
                              <div className="inline-flex items-center gap-1">
                                <button
                                  type="button"
                                  onClick={() => {
                                    onRemoveSkill(sk.id);
                                    setConfirmRemoveSkillId(null);
                                  }}
                                  className="touch-btn h-8 rounded px-2 text-[11px] font-bold bg-rose-500/20 text-rose-200"
                                >
                                  Sim
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmRemoveSkillId(null)}
                                  className="touch-btn h-8 rounded px-1.5 text-[11px]"
                                  style={{ color: 'var(--theme-text-muted)' }}
                                >
                                  Não
                                </button>
                              </div>
                            ) : (
                              <div className="inline-flex items-center gap-0.5">
                                {onSaveSkill && (
                                  <button
                                    type="button"
                                    onClick={() => openEditSkill(sk)}
                                    aria-label={`Editar perícia ${sk.name}`}
                                    className="touch-btn flex h-8 w-8 items-center justify-center rounded"
                                    style={{ color: 'var(--theme-text-subtle)' }}
                                  >
                                    <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                                  </button>
                                )}
                                {onRemoveSkill && (
                                  <button
                                    type="button"
                                    onClick={() => setConfirmRemoveSkillId(sk.id)}
                                    aria-label={`Remover perícia ${sk.name}`}
                                    className="touch-btn flex h-8 w-8 items-center justify-center rounded"
                                    style={{ color: 'var(--theme-text-subtle)' }}
                                  >
                                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                                  </button>
                                )}
                              </div>
                            )}
                          </td>
                        )}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

