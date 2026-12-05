import { useEffect, useRef, useState } from 'react'
import { Camera, QrCode } from 'lucide-react'
import { QRCodeSVG } from 'qrcode.react'
import { useStore } from '../state/store'
import { buildGraph, FICHE, fromOcr, groupBox, NEEDS_CHECK, PATIENT_NODE, toObsidian } from '../rules/record'
import type { FieldRead, FieldState, ScanInfo } from '../rules/record'
import { createMobileScan, deleteMobileScan, mobileScanState, ocrBase, ocrHealth, ocrToken, scanPhoto, setOcrBase, setOcrToken } from '../lib/ocr'
import type { Backend, OcrHealth } from '../lib/ocr'
import { logIncident } from '../lib/supervisor'
import { zip } from '../lib/zip'
import { Card, Sim } from './ui'
import { useTr } from '../dash-i18n'

const BOX: Record<FieldState, { stroke: string; fill: string }> = {
  pending: { stroke: 'var(--color-warn)', fill: 'rgba(154,100,16,0.10)' },
  ok: { stroke: 'var(--color-ok)', fill: 'rgba(46,138,87,0.08)' },
  wrong: { stroke: 'var(--color-alert)', fill: 'rgba(194,65,45,0.10)' },
}

/** The sample scan, drawn as paper, with a box around every field. */
function Fiche() {
  const st = useStore()
  return (
    <svg viewBox="0 0 600 700" className="h-auto w-full rounded-xl border border-line bg-[#fbfaf6]" role="img" aria-label="Sample paper record, page 1">
      <text x={40} y={50} fontSize={20} fontWeight={700} fill="#333">
        FICHE DE SUIVI DIABÉTIQUE
      </text>
      <text x={40} y={76} fontSize={13} fill="#666">
        Cabinet Dr Trabelsi, Tunis. Page 1
      </text>
      <line x1={40} y1={92} x2={560} y2={92} stroke="#999" />
      {[...new Set(FICHE.map((f) => f.heading))].map((heading) => {
        const g = groupBox(heading)
        if (!g) return null
        return (
          <g key={heading}>
            <rect x={g[0]} y={g[1]} width={g[2]} height={g[3]} rx={4} fill="none" stroke="#bbb" />
            <text x={g[0] + 6} y={g[1] + 13} fontSize={10} fill="#777">
              {heading}
            </text>
          </g>
        )
      })}
      {FICHE.map((f) => {
        const s = st.record.fields[f.id]
        const [x, y, w, h] = f.box
        const c = BOX[s?.state ?? 'pending']
        const grouped = groupBox(f.heading) !== null
        return (
          <g key={f.id}>
            {!grouped && (
              <text x={x + 6} y={y + 13} fontSize={10} fill="#777">
                {f.heading}
              </text>
            )}
            <text
              x={x + 6}
              y={y + (grouped ? 17 : 29)}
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
      <text x={360} y={650} fontSize={18} fill="#1d3b8a" fontFamily='"Segoe Print", cursive'>
        Dr Trabelsi
      </text>
    </svg>
  )
}

/** A real scan: the doctor's photo with the boxes where the model read each field. */
function Photo({ scan }: { scan: ScanInfo }) {
  const st = useStore()
  return (
    <div className="relative h-fit">
      <img src={scan.image} alt="Photo of the paper record" className="block w-full rounded-xl border border-line" />
      <svg viewBox="0 0 1000 1000" preserveAspectRatio="none" className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden>
        {FICHE.map((f) => {
          const s = st.record.fields[f.id]
          if (!s?.box) return null
          const [x1, y1, x2, y2] = s.box
          const c = BOX[s.state]
          return (
            <rect
              key={f.id}
              x={x1}
              y={y1}
              width={Math.max(4, x2 - x1)}
              height={Math.max(4, y2 - y1)}
              fill={c.fill}
              stroke={c.stroke}
              strokeWidth={2}
              vectorEffect="non-scaling-stroke"
            />
          )
        })}
      </svg>
    </div>
  )
}

/** The confirmed record as a graph: the patient in the middle, one node per fact. */
function Graph() {
  const st = useStore()
  const tr = useTr()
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
        {tr('Download as Obsidian vault')}
      </button>
    </div>
  )
}

const WHERE: Record<Backend, string> = { ollama: 'on this computer', openrouter: 'in the cloud' }

/** The doctor starts a phone scan on the computer, then reviews its OCR result here. */
function StartScan() {
  const st = useStore()
  const tr = useTr()
  const [health, setHealth] = useState<OcrHealth | null | undefined>(undefined)
  const [busy, setBusy] = useState(false)
  const [secs, setSecs] = useState(0)
  const [error, setError] = useState('')
  const [sessionId, setSessionId] = useState('')
  const [address, setAddress] = useState(ocrBase() === '/ocr' ? '' : ocrBase())
  const [key, setKey] = useState(ocrToken)
  const [place, setPlace] = useState(0)
  const [qrError, setQrError] = useState('')
  const [mobileStatus, setMobileStatus] = useState<'waiting' | 'processing'>('waiting')
  const loadScanRef = useRef(st.loadScan)
  useEffect(() => {
    loadScanRef.current = st.loadScan
  }, [st.loadScan])

  useEffect(() => {
    void ocrHealth().then(setHealth)
  }, [])
  useEffect(() => {
    if (!busy) return
    const id = window.setInterval(() => setSecs((s) => s + 1), 1000)
    return () => window.clearInterval(id)
  }, [busy])
  useEffect(() => {
    if (!sessionId) return
    let active = true
    let requestPending = false
    const poll = async () => {
      if (requestPending) return
      requestPending = true
      try {
        const state = await mobileScanState(sessionId)
        if (!active) return
        if (state.status === 'processing') setMobileStatus('processing')
        if (state.status === 'failed') {
          setQrError(state.error ?? 'The photo could not be read. Start a new scan.')
          void deleteMobileScan(sessionId)
          setSessionId('')
          return
        }
        if (state.status === 'ready' && state.result) {
          const result = state.result
          loadScanRef.current(fromOcr(result.fields), {
            backend: result.backend,
            model: result.model,
            ms: result.ms,
            image: result.image,
          })
          await deleteMobileScan(sessionId)
          if (active) setSessionId('')
        }
      } catch (e) {
        if (!active) return
        const message = e instanceof Error ? e.message : 'The phone scan could not be reached.'
        setQrError(message.includes('expired') ? message : 'Cannot reach the OCR computer. Check that it is still running and both devices are on the same Wi-Fi.')
        if (message.includes('expired')) setSessionId('')
      } finally {
        requestPending = false
      }
    }
    void poll()
    const timer = window.setInterval(() => void poll(), 1500)
    return () => {
      active = false
      window.clearInterval(timer)
    }
  }, [sessionId])

  const read = async (file: File | undefined) => {
    if (!file) return
    setError('')
    setSecs(0)
    setBusy(true)
    try {
      setPlace(0)
      const r = await scanPhoto(file, 'ollama', (j) => setPlace(j.status === 'queued' ? (j.position ?? 0) : 0))
      st.loadScan(fromOcr(r.fields), { backend: r.backend, model: r.model, ms: r.ms, image: URL.createObjectURL(file) })
    } catch (e) {
      const msg = e instanceof Error ? e.message : 'The OCR failed.'
      logIncident('record', msg)
      setError(msg)
    }
    setBusy(false)
  }

  const startPhoneScan = async () => {
    setQrError('')
    try {
      const id = await createMobileScan()
      setMobileStatus('waiting')
      setSessionId(id)
    } catch (e) {
      setQrError(e instanceof Error ? e.message : 'Could not start a phone scan.')
    }
  }

  const cancelPhoneScan = () => {
    if (sessionId) void deleteMobileScan(sessionId)
    setSessionId('')
  }
  const ready = Boolean(health?.backends.ollama.ok) && !busy
  const phoneUrl = sessionId
    ? (() => {
        const url = new URL(`/scan/${sessionId}`, window.location.origin)
        if (import.meta.env.DEV && import.meta.env.VITE_LAN_HOST) url.hostname = import.meta.env.VITE_LAN_HOST
        if (ocrBase() !== '/ocr') url.searchParams.set('ocr', ocrBase())
        return url.toString()
      })()
    : ''

  return (
    <Card>
      <h3 className="font-semibold">{tr('Paper record')}</h3>
      <p className="mt-2 text-sm text-muted">{tr('Photos stay on this clinic’s Wi-Fi. Review every field before saving.')}</p>
      {!sessionId && (
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <button
            onClick={() => void startPhoneScan()}
            disabled={!ready}
            className="inline-flex items-center gap-2 rounded-xl bg-forest px-4 py-3 text-sm font-semibold text-white disabled:bg-line disabled:text-muted"
          >
            <QrCode size={18} aria-hidden />
            {tr('Scan with phone')}
          </button>
          <label
            className={`inline-flex items-center gap-2 rounded-xl border-2 border-forest px-4 py-2.5 text-sm font-semibold text-forest focus-within:outline-2 focus-within:outline-forest ${ready ? 'cursor-pointer' : 'opacity-50'}`}
          >
            <Camera size={18} aria-hidden />
            {busy
              ? place > 0
                ? tr('In line: {n} before you, {s} s', { n: place, s: secs })
                : tr('Reading {where}, {s} s', { where: tr('on this computer'), s: secs })
              : tr('Choose photo on this computer')}
            <input
              type="file"
              accept="image/jpeg,image/png"
              className="sr-only"
              disabled={!ready}
              onChange={(e) => {
                void read(e.target.files?.[0])
                e.target.value = ''
              }}
            />
          </label>
          <button onClick={st.scanRecord} disabled={busy} className="rounded-xl border border-line px-4 py-2.5 text-sm text-muted disabled:opacity-50">
            {tr('Use the sample scan')}
          </button>
        </div>
      )}
      {sessionId && (
        <div className="mt-4 flex flex-wrap items-center gap-5 rounded-2xl bg-page p-4">
          <QRCodeSVG value={phoneUrl} size={190} level="M" marginSize={2} aria-label={tr('QR code to open the phone fiche scanner')} />
          <div className="min-w-52 flex-1">
            <p className="font-semibold">{tr('Scan this code with the patient’s phone')}</p>
            <p className="mt-1 text-sm text-muted">{tr('Same Wi-Fi. Expires after 15 minutes.')}</p>
            <p role="status" className="mt-3 text-sm font-semibold text-forest">
              {tr(mobileStatus === 'waiting' ? 'Waiting for the phone…' : 'Photo received. Reading it on this computer…')}
            </p>
            <button onClick={cancelPhoneScan} className="mt-3 rounded-xl border border-line px-4 py-2 text-sm text-muted">
              {tr('Cancel scan')}
            </button>
          </div>
        </div>
      )}
      <p aria-live="polite" className="mt-2 text-sm">
        {(error || qrError) && <span className="text-alert">{tr(error || qrError)}</span>}
        {!error && !qrError && !health && <span className="text-muted">{tr(health === null ? 'OCR service is not running. Start it with: python ocr/server.py' : 'Checking scanner…')}</span>}
        {!error && !qrError && health && !health.backends.ollama.ok && <span className="text-muted">{tr('Local OCR is unavailable. Check that Ollama is running with the fiche model.')}</span>}
      </p>
      <form
        className="mt-3 flex flex-wrap items-center gap-2 text-sm"
        onSubmit={(e) => {
          e.preventDefault()
          setOcrBase(address)
          setOcrToken(key)
          setHealth(undefined)
          void ocrHealth().then(setHealth)
        }}
      >
        <label htmlFor="ocr-url" className="text-muted">{tr('OCR server address')}</label>
        <input
          id="ocr-url"
          value={address}
          onChange={(e) => setAddress(e.target.value)}
          placeholder="https://….trycloudflare.com"
          className="min-w-64 flex-1 rounded-xl border border-line px-3 py-2"
        />
        <label htmlFor="ocr-key" className="text-muted">{tr('OCR key')}</label>
        <input
          id="ocr-key"
          type="password"
          autoComplete="off"
          value={key}
          onChange={(e) => setKey(e.target.value)}
          className="w-40 rounded-xl border border-line px-3 py-2"
        />
        <button className="rounded-xl border-2 border-forest px-3 py-1.5 font-semibold text-forest">{tr('Connect')}</button>
      </form>
    </Card>
  )
}

/** The field's name in the doctor's language; the fiche itself stays as written. */
const LABEL: Record<string, string> = {
  name: 'Full name', born: 'Date of birth', blood: 'Blood group', allergy: 'Allergies', dt2: 'Diagnosis', symptoms: 'Symptoms',
  hta: 'Medical history', pmr: 'Medical history', met: 'Treatment', ins: 'Treatment', pred: 'Treatment',
  targets: 'Glycemic targets', hypo: 'If low (under 70)', visit: 'Next visit', doctor: 'Treating doctor',
}

function confText(f: (typeof FICHE)[number], s: FieldRead, real: boolean, tr: (s: string) => string) {
  if (!real) return { text: `${Math.round(f.confidence * 100)}%${f.handwritten ? `, ${tr('handwritten')}` : ''}`, low: f.confidence < NEEDS_CHECK }
  if (s.conf === null || s.conf === undefined) return { text: tr('no score'), low: true }
  return { text: `${Math.round(s.conf * 100)}%`, low: s.conf < NEEDS_CHECK }
}

/** Doctor side: scan the paper record, check what the OCR read, then add it to the record graph. */
export function RecordScan() {
  const st = useStore()
  const tr = useTr()
  const r = st.record
  const pending = FICHE.filter((f) => r.fields[f.id]?.state === 'pending').length

  if (r.status === 'none') return <StartScan />

  return (
    <Card>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <h3 className="font-semibold">{tr('Paper record')}</h3>
        {r.scan ? (
          <span className="text-sm text-muted">
            {tr('Read by {m} {where} in {s} s', { m: r.scan.model, where: tr(WHERE[r.scan.backend]), s: Math.round(r.scan.ms / 1000) })}
          </span>
        ) : (
          <Sim />
        )}
      </div>
      <div className="grid gap-5 xl:grid-cols-2">
        {r.scan ? <Photo scan={r.scan} /> : <Fiche />}
        <div>
          <p className="mb-2 text-sm text-muted">
            {tr('Check every field under {p}%', { p: Math.round(NEEDS_CHECK * 100) })}{r.scan ? tr(', every medicine and every Arabic field') : ''}{tr('. Correct the text if it is wrong.')}
          </p>
          <ul className="flex flex-col">
            {FICHE.map((f) => {
              const s = r.fields[f.id]
              const c = confText(f, s, Boolean(r.scan), tr)
              const notes = (s.warnings ?? []).filter((w) => !w.includes('always checked'))
              return (
                <li key={f.id} className="border-b border-line py-2 last:border-0">
                  <div className="flex items-baseline justify-between gap-2 text-xs text-muted">
                    <label htmlFor={`f-${f.id}`}>
                      {tr(LABEL[f.id] ?? f.heading)}
                      {f.code ? `, ${f.code}` : ''}
                    </label>
                    <span className={c.low ? 'font-semibold text-warn' : ''}>{c.text}</span>
                  </div>
                  <div className="mt-1 flex gap-2">
                    <input
                      id={`f-${f.id}`}
                      dir="auto"
                      value={s.read}
                      onChange={(e) => st.setField(f.id, s.state, e.target.value)}
                      className={`min-w-0 flex-1 rounded-lg border px-2 py-1 text-sm ${s.state === 'pending' ? 'border-warn' : s.state === 'wrong' ? 'border-alert text-muted line-through' : 'border-line'}`}
                    />
                    <button
                      aria-pressed={s.state === 'ok'}
                      disabled={!s.read.trim()}
                      onClick={() => st.setField(f.id, 'ok')}
                      className={`rounded-lg px-2.5 text-sm font-semibold disabled:opacity-40 ${s.state === 'ok' ? 'bg-ok-soft text-ok' : 'border border-forest text-forest'}`}
                    >
                      {tr('Correct')}
                    </button>
                    <button
                      aria-pressed={s.state === 'wrong'}
                      onClick={() => st.setField(f.id, 'wrong')}
                      className={`rounded-lg px-2.5 text-sm font-semibold ${s.state === 'wrong' ? 'bg-alert-soft text-alert' : 'border border-line text-muted'}`}
                    >
                      {tr('Leave out')}
                    </button>
                  </div>
                  {notes.length > 0 && s.state === 'pending' && <p className="mt-1 text-xs text-warn">{notes.join(' ')}</p>}
                </li>
              )
            })}
          </ul>
          {r.status === 'review' && (
            <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
              <span className="text-sm text-muted">{pending ? tr('{n} fields to check', { n: pending }) : tr('All fields checked')}</span>
              <div className="flex gap-2">
                <button onClick={st.resetRecord} className="rounded-xl border border-line px-4 py-2.5 text-sm font-semibold text-muted">
                  {tr('Scan again')}
                </button>
                <button
                  disabled={pending > 0}
                  onClick={st.confirmRecord}
                  className="rounded-xl bg-forest px-4 py-2.5 text-sm font-semibold text-white disabled:bg-line disabled:text-muted"
                >
                  {tr('Add to her record')}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
      {r.status === 'confirmed' && (
        <div className="mt-5 border-t border-line pt-4">
          <h3 className="font-semibold">{tr('Record graph')}</h3>
          <p className="mb-2 text-sm text-muted">Checked {r.confirmedOn}. Her questions in the app are answered only from these facts.</p>
          <Graph />
        </div>
      )}
    </Card>
  )
}
