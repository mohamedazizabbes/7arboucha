import { useStore } from '../state/store'
import { METRICS, THRESHOLDS } from '../rules/predict'
import type { Tier } from '../rules/predict'
import { Card, Pill } from './ui'
import { useTr } from '../dash-i18n'

const TONE = { green: 'ok', amber: 'warn', red: 'alert' } as const
const WORD: Record<Tier, string> = { green: 'Low risk', amber: 'Watch', red: 'High risk' }

/** Doctor side: risk of a low tonight and a high in the next 12 hours, in one line each. Model details fold away. */
export function RiskForecast() {
  const st = useStore()
  const tr = useTr()
  if (!st.predictions.length)
    return (
      <Card>
        <h3 className="font-semibold">{tr('Next 12 hours')}</h3>
        <p className="mt-2 text-sm text-muted">{tr('Risk model switched off by the AI checks. The glucose rules still alert.')}</p>
      </Card>
    )
  return (
    <Card>
      <h3 className="mb-3 font-semibold">{tr('Next 12 hours')}</h3>
      <ul className="flex flex-col gap-3">
        {st.predictions.map((p) => (
          <li key={p.target}>
            <div className="flex items-baseline justify-between gap-3">
              <span className="text-sm font-semibold">{tr(p.label)}</span>
              <Pill tone={TONE[p.tier]}>{tr(WORD[p.tier])}</Pill>
            </div>
            {p.drivers.length > 0 && (
              <p className="mt-1 text-sm text-muted">
                {tr('Why: {r}.', { r: p.drivers.map((d) => tr(d.text)).join(', ') })}
              </p>
            )}
            {p.byRule && <p className="mt-1 text-sm text-muted">{tr('Set by her readings and today’s events, not by the model.')}</p>}
          </li>
        ))}
      </ul>
      <details className="mt-4 text-xs text-muted">
        <summary className="cursor-pointer font-semibold">{tr('How this is estimated')}</summary>
        <ul className="mt-2 flex flex-col gap-1">
          {st.predictions.map((p) => (
            <li key={p.target}>
              {tr(p.label)}: {tr('model {p}%', { p: Math.round(p.p * 100) })}
              {METRICS && tr(', AUC {a} on unseen patients', { a: METRICS[p.target].auroc_cv_by_patient.toFixed(2) })}
            </li>
          ))}
        </ul>
        <p className="mt-2">
          {tr('Watch from {a}%, high from {r}%. The glucose rules still alert on their own.', { a: Math.round(THRESHOLDS.amber * 100), r: Math.round(THRESHOLDS.red * 100) })}
          {METRICS
            ? tr(' Trained on ShanghaiT2DM: {p} people with type 2 diabetes, {n} nights. Insulin without dinner, prednisone and meal size keep clinical weights the data cannot teach. Not yet checked on Tunisian patients.', { p: METRICS.hypoTonight.patients, n: METRICS.hypoTonight.nights.toLocaleString('en') })
            : tr(' Weights are set by hand until the model is trained.')}
        </p>
      </details>
      <p className="mt-2 text-xs text-muted">{tr('An estimate to plan checks. Not validated for clinical use.')}</p>
    </Card>
  )
}
