import { useStore } from '../state/store'
import { useLang, type Key } from '../i18n'
import type { Lifestyle } from '../rules/lifestyle'
import { Card } from './ui'

type Row<K extends keyof Lifestyle> = { field: K; label: Key; options: [NonNullable<Lifestyle[K]>, Key][] }

const ROWS = [
  { field: 'sleep', label: 'life.sleep', options: [['short', 'life.sleep.short'], ['ok', 'life.sleep.ok']] } as Row<'sleep'>,
  { field: 'activity', label: 'life.activity', options: [['none', 'life.activity.none'], ['walk', 'life.activity.walk'], ['hard', 'life.activity.hard']] } as Row<'activity'>,
  { field: 'sick', label: 'life.sick', options: [['no', 'life.sick.no'], ['fever', 'life.sick.fever'], ['vomiting', 'life.sick.vomiting']] } as Row<'sick'>,
]
const TOGGLES: [keyof Lifestyle, Key][] = [
  ['fasting', 'life.fasting'],
  ['alcohol', 'life.alcohol'],
  ['stress', 'life.stress'],
]

const chip = (on: boolean) =>
  `rounded-2xl border-2 px-3 py-2.5 text-[16px] font-semibold ${on ? 'border-forest bg-forest text-white' : 'border-line bg-white text-ink'}`

/** "Hygiène de vie": a few taps a day. Each answer can add a risk and a sugar check (rules/lifestyle.ts). */
export function LifestyleCard() {
  const st = useStore()
  const { t } = useLang()
  const l = st.lifestyle
  return (
    <Card>
      <div className="text-lg font-bold">{t('life.title')}</div>
      <p className="mb-3 text-[15px] text-muted">{t('life.why')}</p>
      {ROWS.map((row) => (
        <fieldset key={row.field} className="mb-3">
          <legend className="mb-1.5 text-[16px] font-semibold">{t(row.label)}</legend>
          <div className="flex flex-wrap gap-2">
            {row.options.map(([value, label]) => (
              <button
                key={String(value)}
                type="button"
                aria-pressed={l[row.field] === value}
                onClick={() => st.setLifestyle({ [row.field]: l[row.field] === value ? null : value })}
                className={chip(l[row.field] === value)}
              >
                {t(label)}
              </button>
            ))}
          </div>
        </fieldset>
      ))}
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
