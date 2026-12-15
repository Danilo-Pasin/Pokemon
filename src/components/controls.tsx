'use client'

export type SortOption<T extends string> = { id: T; label: string }

/** Seletor de ordenacao (estilo da referencia: botao de ordenar ao lado da busca). */
export function SortSelect<T extends string>({
  value,
  options,
  onChange,
  id,
}: {
  value: T
  options: SortOption<T>[]
  onChange: (v: T) => void
  id: string
}) {
  return (
    <label className="block">
      <span className="sr-only">Ordenar por</span>
      <select
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value as T)}
        className="w-full rounded-full border border-border bg-surface px-4 py-2.5 text-sm focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/30 sm:w-auto"
      >
        {options.map((o) => (
          <option key={o.id} value={o.id}>
            Ordenar: {o.label}
          </option>
        ))}
      </select>
    </label>
  )
}

export type Chip = { key: string; label: string; onRemove: () => void }

/** Chips dos filtros ativos, cada um com botao para remover. */
export function ActiveChips({ chips, onClear }: { chips: Chip[]; onClear: () => void }) {
  if (chips.length === 0) return null
  return (
    <ul aria-label="Filtros ativos" className="mb-4 flex flex-wrap items-center gap-2">
      {chips.map((c) => (
        <li key={c.key}>
          <button
            type="button"
            onClick={c.onRemove}
            aria-label={`Remover filtro ${c.label}`}
            className="flex items-center gap-1.5 rounded-full border border-accent/40 bg-accent/10 px-3 py-1 text-xs font-medium text-accent transition-colors hover:bg-accent/20"
          >
            {c.label}
            <span aria-hidden="true">×</span>
          </button>
        </li>
      ))}
      {chips.length > 1 && (
        <li>
          <button type="button" onClick={onClear} className="px-2 text-xs text-muted underline-offset-4 hover:text-foreground hover:underline">
            Limpar tudo
          </button>
        </li>
      )}
    </ul>
  )
}
