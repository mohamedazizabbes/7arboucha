import { useStore } from '../state/store'
import { METRICS, THRESHOLDS } from '../rules/predict'
import type { Tier } from '../rules/predict'
import { Card, Pill } from './ui'

const TONE = { green: 'ok', amber: 'warn', red: 'alert' } as const
const WORD: Record<Tier, string> = { green: 'Low risk', amber: 'Watch', red: 'High risk' }

/** Doctor side: the model's risk of a low tonight and a high in the next 12 hours, with its reasons. */
export function RiskForecast() {
  const st = useStore()
  const trained = st.predictions[0]?.trained
  if (!st.predictions.length)
    return (
      <Card>
        <h3 className="font-semibold">Next 12 hours</h3>
        <p className="mt-2 text-sm text-muted">Risk model switched off by the AI checks. The glucose rules still alert.</p>
      </Card>
    )
  return (
    <Card>
      <div className="mb-3 flex items-center justify-between gap-3">
        <h3 className="font-semibold">Next 12 hours</h3>
        <Pill tone="neutral">{trained ? 'Trained model' : 'Model not trained yet'}</Pill>
      </div>
      <ul className="flex flex-col gap-4">
        {st.predictions.map((p) => (
          <li key={p.target}>
            <div className="flex items-baseline justify-between gap-3">
              <span className="text-sm font-semibold">{p.label}</span>
              <Pill tone={TONE[p.tier]}>{WORD[p.tier]}</Pill>
            </div>
            <p className="mt-1 text-sm">
              Model: {Math.round(p.p * 100)}%
              {METRICS && <span className="text-muted">, AUC {METRICS[p.target].auroc_cv_by_patient.toFixed(2)} on unseen patients</span>}
            </p>
            {p.drivers.length > 0 && (
              <p className="mt-1 text-sm text-muted">Main reasons: {p.drivers.map((d) => d.text[0].toLowerCase() + d.text.slice(1)).join(', ')}.</p>
            )}
            {p.byRule && <p className="mt-1 text-sm text-muted">Raised by a glucose rule; the model alone said {WORD[p.modelTier].toLowerCase()}.</p>}
          </li>
        ))}
      </ul>
      <p className="mt-4 text-xs text-muted">
        Watch from {Math.round(THRESHOLDS.amber * 100)}%, high from {Math.round(THRESHOLDS.red * 100)}%. The glucose rules still alert on their own.
        {METRICS
          ? ` Trained on ShanghaiT2DM: ${METRICS.hypoTonight.patients} people with type 2 diabetes, ${METRICS.hypoTonight.nights.toLocaleString('en')} nights. Insulin without dinner, prednisone and meal size keep clinical weights the data cannot teach. Not yet checked on Tunisian patients.`
          : ' Weights are set by hand until the model is trained.'}{' '}
        Not validated for clinical use.
      </p>
    </Card>
  )
}
