import { useState } from 'react';
import { FileText, Trash2 } from 'lucide-react';

interface NotesPanelProps {
  notes: string;
  readOnly?: boolean;
  onChange: (value: string) => void;
}

export function NotesPanel({ notes, readOnly = false, onChange }: NotesPanelProps) {
  const [confirmClear, setConfirmClear] = useState(false);

  const handleClear = () => {
    onChange('');
    setConfirmClear(false);
  };

  return (
    <section
      aria-label="Anotações da sessão"
      className="theme-card p-5 sm:p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <span
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[var(--theme-radius-sm)]"
            style={{
              backgroundColor: 'var(--theme-accent-soft)',
              color: 'var(--theme-accent-text)',
            }}
            aria-hidden="true"
          >
            <FileText className="h-[18px] w-[18px]" strokeWidth={2} />
          </span>
          <h2 className="theme-heading text-lg font-bold">Anotações</h2>
        </div>

        <div className="flex items-center gap-3 text-xs">
          {!readOnly && notes.length > 0 && !confirmClear && (
            <button
              type="button"
              onClick={() => setConfirmClear(true)}
              className="touch-btn flex min-h-[36px] items-center gap-1.5 rounded-[var(--theme-radius-sm)] px-2.5 text-xs font-medium whitespace-nowrap transition-colors"
              style={{ color: 'var(--theme-text-muted)' }}
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              Limpar
            </button>
          )}

          {!readOnly && confirmClear && (
            <div className="flex items-center gap-2">
              <span style={{ color: 'var(--theme-text-secondary)' }}>
                Apagar notas?
              </span>
              <button
                type="button"
                onClick={handleClear}
                className="touch-btn min-h-[36px] rounded-[var(--theme-radius-sm)] px-3 text-xs font-semibold whitespace-nowrap"
                style={{
                  backgroundColor: 'var(--danger-bg)',
                  color: 'var(--danger-text)',
                }}
              >
                Sim
              </button>
              <button
                type="button"
                onClick={() => setConfirmClear(false)}
                className="touch-btn min-h-[36px] rounded-[var(--theme-radius-sm)] px-2.5 text-xs font-medium whitespace-nowrap"
                style={{ color: 'var(--theme-text-muted)' }}
              >
                Não
              </button>
            </div>
          )}

          {!confirmClear && (
            <span
              className="font-mono tabular-nums"
              style={{ color: 'var(--theme-text-subtle)' }}
            >
              {notes.length} {notes.length === 1 ? 'caractere' : 'caracteres'}
            </span>
          )}
        </div>
      </div>

      <label htmlFor="session-notes" className="sr-only">
        Anotações sobre condições, ferimentos, itens rápidos ou observações da sessão
      </label>
      {readOnly ? (
        <div
          className="theme-card-inset mt-4 min-h-[140px] w-full whitespace-pre-wrap px-4 py-3.5 text-[15px] leading-relaxed"
          style={{
            color: notes ? 'var(--theme-text)' : 'var(--theme-text-muted)',
          }}
        >
          {notes || 'Nenhuma anotação registrada nesta ficha.'}
        </div>
      ) : (
        <textarea
          id="session-notes"
          value={notes}
          onChange={(e) => {
            if (confirmClear) setConfirmClear(false);
            onChange(e.target.value);
          }}
          rows={6}
          placeholder="Anote condições, ferimentos, itens rápidos ou observações da sessão..."
          className="theme-input mt-4 min-h-[150px] w-full resize-y px-4 py-3.5 text-[15px] leading-relaxed"
        />
      )}
    </section>
  );
}
