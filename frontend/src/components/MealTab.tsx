import { useState } from 'react'
import { Camera } from 'lucide-react'
import { MEAL_DEMO, PORTION } from '../data/mock'
import type { Portion } from '../data/mock'
import { useStore } from '../state/store'
import { Card, Sim } from './ui'
import { useLang } from '../i18n'
import type { Key } from '../i18n'

const PORTIONS: Portion[] = ['small', 'normal', 'large']

/** Round to a friendly estimate; the photo cannot be more precise than this. */
const about = (v: number, step: number) => Math.round(v / step) * step

/**
 * Patient meal photo, simulated. Carbs and sodium lead; calories come last.
 * The patient confirms the portion before anything is saved: the estimate is
 * a suggestion, not a measurement.
 */
export function MealTab() {
  const st = useStore()
  const { t } = useLang()
  const [shot, setShot] = useState(st.meal !== null)
  const [portion, setPortion] = useState<Portion>(st.meal ?? 'normal')
  const k = PORTION[portion]
  const carbs = about(MEAL_DEMO.items.reduce((a, i) => a + i.carbs, 0) * k, 5)
  const sodium = about(MEAL_DEMO.items.reduce((a, i) => a + i.sodium, 0) * k, 50)
  const kcal = about(MEAL_DEMO.calories * k, 10)
  const share = Math.round((sodium / MEAL_DEMO.sodiumDailyLimit) * 100)
  const top = [...MEAL_DEMO.items].sort((a, b) => b.carbs - a.carbs).slice(0, 2)

  if (!shot)
    return (
      <Card className="text-center">
        <div className="mb-1 text-lg font-bold">{t('dinner')}</div>
        <p className="mb-4 text-[17px] text-muted">{t('beforeEat')}</p>
        <button
          onClick={() => setShot(true)}
          className="flex min-h-28 w-full items-center justify-center gap-3 rounded-[28px] bg-forest text-3xl font-bold text-white shadow-[0_6px_0_var(--color-forest-deep)] active:translate-y-1"
        >
          <Camera size={36} aria-hidden />
          {t('takePhoto')}
        </button>
      </Card>
    )

  return (
    <>
      <Card>
        <div className="flex items-start justify-between gap-2">
          <div>
            <div className="text-lg font-bold">{t('dinnerAt', { t: MEAL_DEMO.time })}</div>
            <div className="text-[17px] text-muted">{t('mealName')}</div>
          </div>
          <Sim />
        </div>

        <div className="mt-4 text-[17px] font-bold">{t('howMuch')}</div>
        <div className="mt-2 grid grid-cols-3 gap-2" role="radiogroup" aria-label={t('portion')}>
          {PORTIONS.map((p) => (
            <button
              key={p}
              role="radio"
              aria-checked={portion === p}
              onClick={() => {
                setPortion(p)
                if (st.meal) st.logMeal(p)
              }}
              className={`rounded-2xl py-3 text-[17px] font-bold ${portion === p ? 'bg-forest text-white' : 'border-2 border-forest text-forest'}`}
            >
              {t(`portion.${p}`)}
            </button>
          ))}
        </div>
      </Card>

      <Card>
        <dl className="flex flex-col gap-4">
          <div>
            <dt className="text-[15px] text-muted">{t('carbs')}</dt>
            <dd className="text-3xl font-bold">{t('aboutG', { n: carbs })}</dd>
            <dd className="text-[15px] text-muted">{t('mostly', { x: top.map((f) => t(`food.${f.name}` as Key)).join(t('and')) })}</dd>
          </div>
          <div>
            <dt className="text-[15px] text-muted">{t('salt')}</dt>
            <dd className={`text-3xl font-bold ${share >= 50 ? 'text-alert' : ''}`}>{t('aboutMg', { n: sodium })}</dd>
            <dd className="text-[15px] text-muted">
              {t('saltShare', { p: share, l: MEAL_DEMO.sodiumDailyLimit })}
            </dd>
          </div>
          <div>
            <dt className="text-[15px] text-muted">{t('calories')}</dt>
            <dd className="text-xl font-bold">{t('about', { n: kcal })}</dd>
          </div>
        </dl>
        <p className="mt-4 rounded-2xl bg-page p-4 text-[17px] leading-relaxed">
          {t('mealNote')}
        </p>
        {st.meal ? (
          <div className="mt-3 rounded-2xl bg-ok-soft p-3 text-center text-[17px] font-bold text-ok">{t('savedDiary')}</div>
        ) : (
          <div className="mt-3 grid grid-cols-2 gap-3">
            <button onClick={() => st.logMeal(portion)} className="rounded-2xl bg-forest py-3 text-lg font-bold text-white">
              {t('save')}
            </button>
            <button onClick={() => setShot(false)} className="rounded-2xl border-2 border-forest py-3 text-lg font-bold text-forest">
              {t('retake')}
            </button>
          </div>
        )}
      </Card>
    </>
  )
}
