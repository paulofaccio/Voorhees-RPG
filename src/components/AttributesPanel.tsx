import { FormEvent, useState } from 'react';
import { Minus, Pencil, Plus, Table2, Trash2, X } from 'lucide-react';
import { CharacterAttribute, clamp } from '../types/character';

interface AttributesPanelProps {
  attributes: CharacterAttribute[];
  readOnly?: boolean;
  onSaveAttribute: (data: Omit<CharacterAttribute, 'id'>, editId?: string) => void;
  onUpdateValue: (id: string, nextValue: number) => void;
  onRemoveAttribute: (id: string) => void;
}

interface AttributeValueCellProps {
  attr: CharacterAttribute;
  readOnly: boolean;
  onUpdateValue: (id: string, nextValue: number) => void;
}

function AttributeValueCell({
  attr,
  readOnly,
  onUpdateValue,
}: AttributeValueCellProps) {
  const [draft, setDraft] = useState(String(attr.value));
  const [editing, setEditing] = useState(false);

  const commit = () => {
    setEditing(false);
    const parsed = parseInt(draft, 10);
    if (Number.isNaN(parsed)) {
      setDraft(String(attr.value));
      return;
    }
    const clamped = clamp(parsed, -999, 9999);
    onUpdateValue(attr.id, clamped);
    setDraft(String(clamped));
  };

  if (readOnly) {
    return (
      <span
        className="font-mono text-base font-bold tabular-nums"
        style={{ color: 'var(--theme-text)' }}
      >
        {attr.value}
      </span>
    );
  }

  return (
    <div
      className="inline-flex items-center gap-1"
      role="group"
      aria-label={`Valor de ${attr.name}`}
    >
      <button
        type="button"
        onClick={() => onUpdateValue(attr.id, clamp(attr.value - 1, -999, 9999))}
        disabled={attr.value <= -999}
        aria-label={`Diminuir ${attr.name} em 1`}
        className="touch-btn theme-btn-ghost flex h-9 w-9 items-center justify-center transition-transform active:scale-95 disabled:opacity-35"
      >
        <Minus className="h-3.5 w-3.5" aria-hidden="true" />
      </button>

      <label htmlFor={`attr-val-${attr.id}`} className="sr-only">
        Valor de {attr.name}
      </label>
      <input
        id={`attr-val-${attr.id}`}
        type="number"
        inputMode="numeric"
        min={-999}
        max={9999}
        value={editing ? draft : String(attr.value)}
        onFocus={(e) => {
          setDraft(String(attr.value));
          setEditing(true);
          e.target.select();
        }}
        onChange={(e) => setDraft(e.target.value)}
        onBlur={commit}
        onKeyDown={(e) => {
          if (e.key === 'Enter') (e.target as HTMLInputElement).blur();
          if (e.key === 'Escape') {
            setDraft(String(attr.value));
            setEditing(false);
            (e.target as HTMLInputElement).blur();
          }
        }}
        className="theme-input h-9 w-[5ch] px-1.5 text-center font-mono text-sm font-bold tabular-nums"
      />

      <button
        type="button"
        onClick={() => onUpdateValue(attr.id, clamp(attr.value + 1, -999, 9999))}
        disabled={attr.value >= 9999}
        aria-label={`Aumentar ${attr.name} em 1`}
        className="touch-btn theme-btn-ghost flex h-9 w-9 items-center justify-center transition-transform active:scale-95 disabled:opacity-35"
      >
        <Plus className="h-3.5 w-3.5" aria-hidden="true" />
      </button>
    </div>
  );
}

export function AttributesPanel({
  attributes,
  readOnly = false,
  onSaveAttribute,
  onUpdateValue,
  onRemoveAttribute,
}: AttributesPanelProps) {
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [valueDraft, setValueDraft] = useState('10');
  const [formError, setFormError] = useState<string | null>(null);
  const [confirmRemoveId, setConfirmRemoveId] = useState<string | null>(null);

  const resetForm = () => {
    setEditingId(null);
    setName('');
    setValueDraft('10');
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

  const atLimit = attributes.length >= 50;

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

        {!readOnly && (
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
      {!readOnly && showForm && (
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
            {!readOnly && !showForm && (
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
                  {!readOnly && (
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
                        <AttributeValueCell
                          attr={attr}
                          readOnly={readOnly}
                          onUpdateValue={onUpdateValue}
                        />
                      </td>
                      {!readOnly && (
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
