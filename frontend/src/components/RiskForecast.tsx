import { useStore } from '../state/store'
import { METRICS, THRESHOLDS } from '../rules/predict'
import type { Tier } from '../rules/predict'
import { Card, Pill } from './ui'
import { useTr } from '../dash-i18n'

const TONE = { green: 'ok', amber: 'warn', red: 'alert' } as const
const WORD: Record<Tier, string> = { green: 'Low risk', amber: 'Watch', red: 'High risk' }

/** Doctor side: the model's risk of a low tonight and a high in the next 12 hours, with its reasons. */
export function RiskForecast() {
  const st = useStore()
  const tr = useTr()
  const trained = st.predictions[0]?.trained
  if (!st.predictions.length)
    return (
      <Card>
        <h3 className="font-semibold">{tr('Next 12 hours')}</h3>
        <p className="mt-2 text-sm text-muted">{tr('Risk model switched off by the AI checks. The glucose rules still alert.')}</p>
      </Card>
    )
  return (
    <Card>
      <div className="mb-3 flex items-center justify-between gap-3">
        <h3 className="font-semibold">{tr('Next 12 hours')}</h3>
        <Pill tone="neutral">{tr(trained ? 'Trained model' : 'Model not trained yet')}</Pill>
      </div>
      <ul className="flex flex-col gap-4">
        {st.predictions.map((p) => (
          <li key={p.target}>
            <div className="flex items-baseline justify-between gap-3">
              <span className="text-sm font-semibold">{tr(p.label)}</span>
              <Pill tone={TONE[p.tier]}>{tr(WORD[p.tier])}</Pill>
            </div>
            <p className="mt-1 text-sm">
              {tr('Model: {p}%', { p: Math.round(p.p * 100) })}
              {METRICS && <span className="text-muted">{tr(', AUC {a} on unseen patients', { a: METRICS[p.target].auroc_cv_by_patient.toFixed(2) })}</span>}
            </p>
            {p.drivers.length > 0 && (
              <p className="mt-1 text-sm text-muted">{tr('Main reasons: {r}.', { r: p.drivers.map((d) => d.text[0].toLowerCase() + d.text.slice(1)).join(', ') })}</p>
            )}
            {p.byRule && <p className="mt-1 text-sm text-muted">{tr('Raised by a glucose rule; the model alone said {w}.', { w: tr(WORD[p.modelTier]).toLowerCase() })}</p>}
          </li>
        ))}
      </ul>
      <p className="mt-4 text-xs text-muted">
        {tr('Watch from {a}%, high from {r}%. The glucose rules still alert on their own.', { a: Math.round(THRESHOLDS.amber * 100), r: Math.round(THRESHOLDS.red * 100) })}
        {METRICS
          ? tr(' Trained on ShanghaiT2DM: {p} people with type 2 diabetes, {n} nights. Insulin without dinner, prednisone and meal size keep clinical weights the data cannot teach. Not yet checked on Tunisian patients.', { p: METRICS.hypoTonight.patients, n: METRICS.hypoTonight.nights.toLocaleString('en') })
          : tr(' Weights are set by hand until the model is trained.')}{' '}
        {tr('Not validated for clinical use.')}
      </p>
    </Card>
  )
}
