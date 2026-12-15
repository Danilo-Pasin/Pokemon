import type { HistoryPoint } from '@/lib/cards'
import { formatBRL } from '@/lib/fx'

const W = 600
const H = 160
const PAD = 8

/** Grafico do valor da colecao ao longo do tempo (SVG simples, sem biblioteca). */
export function ValueChart({ points }: { points: HistoryPoint[] }) {
  if (points.length === 0) return null

  const fmtDay = (d: string) => new Date(`${d}T12:00:00`).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' })
  const last = points[points.length - 1]
  const first = points[0]
  const diff = last.valor_brl - first.valor_brl

  const values = points.map((p) => p.valor_brl)
  const min = Math.min(...values)
  const max = Math.max(...values)
  const span = max - min || 1
  const x = (i: number) => (points.length === 1 ? W / 2 : PAD + (i / (points.length - 1)) * (W - PAD * 2))
  const y = (v: number) => H - PAD - ((v - min) / span) * (H - PAD * 2)
  const path = points.map((p, i) => `${i === 0 ? 'M' : 'L'}${x(i).toFixed(1)},${y(p.valor_brl).toFixed(1)}`).join(' ')

  return (
    <section aria-label="Valor da coleção ao longo do tempo" className="mt-10 rounded-3xl border border-border bg-surface/80 p-5 sm:p-6">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <h2 className="text-sm font-semibold uppercase tracking-widest text-accent-2">Valor ao longo do tempo</h2>
          <p className="mt-1 text-2xl font-semibold tabular-nums text-success">{formatBRL(last.valor_brl)}</p>
        </div>
        {points.length > 1 && (
          <p className={`text-sm tabular-nums ${diff >= 0 ? 'text-success' : 'text-accent'}`}>
            {diff >= 0 ? '+' : '−'}
            {formatBRL(Math.abs(diff))} desde {fmtDay(first.dia)}
          </p>
        )}
      </div>

      {points.length > 1 ? (
        <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Valor de ${formatBRL(first.valor_brl)} em ${fmtDay(first.dia)} para ${formatBRL(last.valor_brl)} em ${fmtDay(last.dia)}`} className="mt-4 h-40 w-full">
          <path d={`${path} L${x(points.length - 1)},${H - PAD} L${x(0)},${H - PAD} Z`} className="fill-accent-strong/15" />
          <path d={path} fill="none" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" className="stroke-accent-strong" />
          <circle cx={x(points.length - 1)} cy={y(last.valor_brl)} r="4" className="fill-accent-strong" />
        </svg>
      ) : (
        <p className="mt-3 text-sm text-muted">O gráfico aparece a partir do segundo dia de registro. O valor é atualizado todo dia.</p>
      )}
      <p className="mt-2 text-xs text-muted">
        {points.length} {points.length === 1 ? 'registro' : 'registros'} · cartas com quantidade acima de zero, convertidas em R$ pelo câmbio do dia
      </p>
    </section>
  )
}
