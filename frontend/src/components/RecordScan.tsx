import { useState } from 'react'
import { useStore } from '../state/store'
import { buildGraph, FICHE, NEEDS_CHECK, PATIENT_NODE, toObsidian } from '../rules/record'
import type { FieldState } from '../rules/record'
import { zip } from '../lib/zip'
import { Card, Sim } from './ui'

const BOX: Record<FieldState, { stroke: string; fill: string }> = {
  pending: { stroke: 'var(--color-warn)', fill: 'rgba(154,100,16,0.10)' },
  ok: { stroke: 'var(--color-ok)', fill: 'rgba(46,138,87,0.08)' },
  wrong: { stroke: 'var(--color-alert)', fill: 'rgba(194,65,45,0.10)' },
}

/** The scanned page, drawn as paper, with a box around every field the OCR read. */
function Fiche() {
  const st = useStore()
  return (
    <svg viewBox="0 0 600 700" className="h-auto w-full rounded-xl border border-line bg-[#fbfaf6]" role="img" aria-label="Scanned paper record, page 1">
      <text x={40} y={50} fontSize={20} fontWeight={700} fill="#333">
        FICHE DE SUIVI DIABÉTIQUE
      </text>
      <text x={40} y={76} fontSize={13} fill="#666">
        Cabinet Dr Trabelsi, Tunis. Page 1
      </text>
      <line x1={40} y1={92} x2={560} y2={92} stroke="#999" />
      {FICHE.map((f) => {
        const s = st.record.fields[f.id]
        const [x, y, w, h] = f.box
        const c = BOX[s?.state ?? 'pending']
        return (
          <g key={f.id}>
            <text x={x + 6} y={y + 13} fontSize={10} fill="#777">
              {f.heading}
            </text>
            <text
              x={x + 6}
              y={y + 29}
              fontSize={f.handwritten ? 16 : 13}
              fill={f.handwritten ? '#1d3b8a' : '#222'}
              fontFamily={f.handwritten ? '"Segoe Print", "Comic Sans MS", cursive' : 'Georgia, serif'}
            >
              {f.read}
            </text>
            <rect x={x} y={y} width={w} height={h} rx={4} fill={c.fill} stroke={c.stroke} strokeWidth={1.5} />
          </g>
        )
      })}
      <text x={360} y={680} fontSize={18} fill="#1d3b8a" fontFamily='"Segoe Print", cursive'>
        Dr Trabelsi
      </text>
    </svg>
  )
}

/** The confirmed record as a graph: the patient in the middle, one node per fact. */
function Graph() {
  const st = useStore()
  const g = buildGraph(st.record)
  const [picked, setPicked] = useState<string | null>(null)
  const cx = 360
  const cy = 210
  const others = g.nodes.slice(1)
  const pos = (i: number) => {
    const a = (i / others.length) * Math.PI * 2 - Math.PI / 2
    return { x: cx + Math.cos(a) * 150, y: cy + Math.sin(a) * 150, right: Math.cos(a) >= 0 }
  }
  const node = g.nodes.find((n) => n.id === picked)
  const download = () => {
    const url = URL.createObjectURL(zip(toObsidian(g, 'Dr. Trabelsi', st.record.confirmedOn ?? '')))
    const a = Object.assign(document.createElement('a'), { href: url, download: 'Fatma Ben Salah vault.zip' })
    a.click()
    URL.revokeObjectURL(url)
  }
  return (
    <div>
      <svg viewBox="0 0 720 420" className="h-auto w-full" role="group" aria-label="Record graph">
        {others.map((n, i) => {
          const p = pos(i)
          return <line key={n.id} x1={cx} y1={cy} x2={p.x} y2={p.y} stroke="var(--color-line)" strokeWidth={1.5} />
        })}
        {others.map((n, i) => {
          const p = pos(i)
          const on = picked === n.id
          const label = n.label.length > 24 ? `${n.label.slice(0, 23)}…` : n.label
          return (
            <g
              key={n.id}
              role="button"
              tabIndex={0}
              aria-pressed={on}
              aria-label={n.label}
              className="cursor-pointer outline-none"
              onClick={() => setPicked(on ? null : n.id)}
              onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && setPicked(on ? null : n.id)}
            >
              <circle cx={p.x} cy={p.y} r={on ? 9 : 7} fill={on ? 'var(--color-forest)' : 'var(--color-mint-strong)'} stroke="var(--color-forest)" />
              <text x={p.x + (p.right ? 13 : -13)} y={p.y + 4} fontSize={12} textAnchor={p.right ? 'start' : 'end'} fill="var(--color-ink)">
                {label}
              </text>
            </g>
          )
        })}
        <circle cx={cx} cy={cy} r={34} fill="var(--color-forest)" />
        <text x={cx} y={cy + 4} fontSize={12} fontWeight={700} textAnchor="middle" fill="white">
          Fatma
        </text>
      </svg>
      <p className="min-h-10 text-sm text-muted">
        {node
          ? `${g.edges.find((e) => e.to === node.id)?.rel}: ${node.label}${node.code ? `, code ${node.code}` : ''}. Source: ${node.source}.`
          : `${others.length} facts linked to ${PATIENT_NODE}. Select one to see where it was read.`}
      </p>
      <button onClick={download} className="mt-2 rounded-xl border-2 border-forest px-4 py-2 text-sm font-semibold text-forest">
        Download as Obsidian vault
      </button>
    </div>
  )
}

/** Doctor side: scan the paper record, check what the OCR read, then add it to the record graph. */
export function RecordScan() {
  const st = useStore()
  const r = st.record
  const pending = FICHE.filter((f) => r.fields[f.id]?.state === 'pending').length

  if (r.status === 'none')
    return (
      <Card>
        <div className="flex items-center justify-between gap-3">
          <h3 className="font-semibold">Paper record</h3>
          <Sim />
        </div>
        <p className="mt-2 text-sm text-muted">Not scanned. The app cannot answer her questions about her treatment until you scan and check it.</p>
        <button onClick={st.scanRecord} className="mt-3 rounded-xl bg-forest px-4 py-2.5 text-sm font-semibold text-white">
          Scan paper record
        </button>
      </Card>
    )

  return (
    <Card>
      <div className="mb-3 flex items-center justify-between gap-3">
        <h3 className="font-semibold">Paper record</h3>
        <Sim />
      </div>
      <div className="grid gap-5 xl:grid-cols-2">
        <Fiche />
        <div>
          <p className="mb-2 text-sm text-muted">
            Read by OCR. Check every field under {Math.round(NEEDS_CHECK * 100)}%; correct the text if it is wrong.
          </p>
          <ul className="flex flex-col">
            {FICHE.map((f) => {
              const s = r.fields[f.id]
              return (
                <li key={f.id} className="border-b border-line py-2 last:border-0">
                  <div className="flex items-baseline justify-between gap-2 text-xs text-muted">
                    <label htmlFor={`f-${f.id}`}>
                      {f.heading}
                      {f.code ? `, ${f.code}` : ''}
                    </label>
                    <span className={f.confidence < NEEDS_CHECK ? 'font-semibold text-warn' : ''}>
                      {Math.round(f.confidence * 100)}%{f.handwritten ? ', handwritten' : ''}
                    </span>
                  </div>
                  <div className="mt-1 flex gap-2">
                    <input
                      id={`f-${f.id}`}
                      value={s.read}
                      onChange={(e) => st.setField(f.id, s.state, e.target.value)}
                      className={`min-w-0 flex-1 rounded-lg border px-2 py-1 text-sm ${s.state === 'pending' ? 'border-warn' : s.state === 'wrong' ? 'border-alert text-muted line-through' : 'border-line'}`}
                    />
                    <button
                      aria-pressed={s.state === 'ok'}
                      onClick={() => st.setField(f.id, 'ok')}
                      className={`rounded-lg px-2.5 text-sm font-semibold ${s.state === 'ok' ? 'bg-ok-soft text-ok' : 'border border-forest text-forest'}`}
                    >
                      Correct
                    </button>
                    <button
                      aria-pressed={s.state === 'wrong'}
                      onClick={() => st.setField(f.id, 'wrong')}
                      className={`rounded-lg px-2.5 text-sm font-semibold ${s.state === 'wrong' ? 'bg-alert-soft text-alert' : 'border border-line text-muted'}`}
                    >
                      Leave out
                    </button>
                  </div>
                </li>
              )
            })}
          </ul>
          {r.status === 'review' && (
            <div className="mt-3 flex items-center justify-between gap-3">
              <span className="text-sm text-muted">{pending ? `${pending} fields to check` : 'All fields checked'}</span>
              <button
                disabled={pending > 0}
                onClick={st.confirmRecord}
                className="rounded-xl bg-forest px-4 py-2.5 text-sm font-semibold text-white disabled:bg-line disabled:text-muted"
              >
                Add to her record
              </button>
            </div>
          )}
        </div>
      </div>
      {r.status === 'confirmed' && (
        <div className="mt-5 border-t border-line pt-4">
          <h3 className="font-semibold">Record graph</h3>
          <p className="mb-2 text-sm text-muted">Checked {r.confirmedOn}. Her questions in the app are answered only from these facts.</p>
          <Graph />
        </div>
      )}
    </Card>
  )
}
