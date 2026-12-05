import { useStore } from '../state/store'
import { useLang, type Key } from '../i18n'
import type { Lifestyle } from '../rules/lifestyle'
import { Card } from './ui'

type NumField = 'sleepHours' | 'activityMin' | 'meals'

/** Her own numbers, with big − and + buttons: easier than typing on a phone at 70. */
const NUMBERS: { field: NumField; label: Key; unit: Key; step: number; max: number; start: number }[] = [
  { field: 'sleepHours', label: 'life.sleep', unit: 'life.unit.h', step: 0.5, max: 16, start: 7 },
  { field: 'activityMin', label: 'life.activity', unit: 'life.unit.min', step: 10, max: 600, start: 0 },
  { field: 'meals', label: 'life.meals', unit: 'life.unit.meals', step: 1, max: 6, start: 3 },
]
const SICK: [NonNullable<Lifestyle['sick']>, Key][] = [
  ['no', 'life.sick.no'],
  ['fever', 'life.sick.fever'],
  ['vomiting', 'life.sick.vomiting'],
]
const TOGGLES: [keyof Lifestyle, Key][] = [
  ['fasting', 'life.fasting'],
  ['alcohol', 'life.alcohol'],
  ['stress', 'life.stress'],
]

const chip = (on: boolean) =>
  `rounded-2xl border-2 px-3 py-2.5 text-[16px] font-semibold ${on ? 'border-forest bg-forest text-white' : 'border-line bg-white text-ink'}`
const stepBtn = 'h-12 w-12 shrink-0 rounded-2xl border-2 border-line bg-white text-2xl font-bold text-forest disabled:opacity-40'

/** "Hygiène de vie": her own values each day. Each can add a risk and a sugar check (rules/lifestyle.ts). */
export function LifestyleCard() {
  const st = useStore()
  const { t } = useLang()
  const l = st.lifestyle
  const clamp = (v: number, max: number) => Math.max(0, Math.min(max, Math.round(v * 2) / 2))
  return (
    <Card>
      <div className="text-lg font-bold">{t('life.title')}</div>
      <p className="mb-3 text-[15px] text-muted">{t('life.why')}</p>
      {NUMBERS.map((n) => {
        const v = l[n.field]
        const set = (x: number | null) => st.setLifestyle({ [n.field]: x })
        return (
          <div key={n.field} className="mb-3">
            <label htmlFor={`life-${n.field}`} className="mb-1.5 block text-[16px] font-semibold">
              {t(n.label)}
            </label>
            <div className="flex items-center gap-2">
              <button
                type="button"
                aria-label={`${t(n.label)} −`}
                disabled={v === null || v <= 0}
                onClick={() => set(clamp((v ?? n.start) - n.step, n.max))}
                className={stepBtn}
              >
                −
              </button>
              <input
                id={`life-${n.field}`}
                inputMode="decimal"
                value={v ?? ''}
                placeholder="?"
                onChange={(e) => {
                  const x = Number.parseFloat(e.target.value.replace(',', '.'))
                  set(e.target.value === '' || Number.isNaN(x) ? null : clamp(x, n.max))
                }}
                className="h-12 w-20 min-w-0 rounded-2xl border-2 border-line text-center text-xl font-bold"
              />
              <button
                type="button"
                aria-label={`${t(n.label)} +`}
                disabled={v !== null && v >= n.max}
                onClick={() => set(v === null ? n.start || n.step : clamp(v + n.step, n.max))}
                className={stepBtn}
              >
                +
              </button>
              <span className="text-[16px] text-muted">{t(n.unit)}</span>
            </div>
          </div>
        )
      })}
      <fieldset className="mb-3">
        <legend className="mb-1.5 text-[16px] font-semibold">{t('life.sick')}</legend>
        <div className="flex flex-wrap gap-2">
          {SICK.map(([value, label]) => (
            <button
              key={value}
              type="button"
              aria-pressed={l.sick === value}
              onClick={() => st.setLifestyle({ sick: l.sick === value ? null : value })}
              className={chip(l.sick === value)}
            >
              {t(label)}
            </button>
          ))}
        </div>
      </fieldset>
      <div className="flex flex-wrap gap-2">
        {TOGGLES.map(([field, label]) => (
          <button
            key={field}
            type="button"
            aria-pressed={l[field] === true}
            onClick={() => st.setLifestyle({ [field]: l[field] ? null : true })}
            className={chip(l[field] === true)}
          >
            {t(label)}
          </button>
        ))}
      </div>
    </Card>
  )
}
