import { useState } from 'react'
import { Camera } from 'lucide-react'
import { MEAL_DEMO, PORTION } from '../data/mock'
import type { Portion } from '../data/mock'
import { useStore } from '../state/store'
import { Card, Sim } from './ui'

const PORTIONS: { id: Portion; label: string }[] = [
  { id: 'small', label: 'Less' },
  { id: 'normal', label: 'Normal' },
  { id: 'large', label: 'More' },
]

/** Round to a friendly estimate; the photo cannot be more precise than this. */
const about = (v: number, step: number) => Math.round(v / step) * step

/**
 * Patient meal photo, simulated. Carbs and sodium lead; calories come last.
 * The patient confirms the portion before anything is saved: the estimate is
 * a suggestion, not a measurement.
 */
export function MealTab() {
  const st = useStore()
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
        <div className="mb-1 text-lg font-bold">Dinner</div>
        <p className="mb-4 text-[17px] text-muted">Take a photo before you eat.</p>
        <button
          onClick={() => setShot(true)}
          className="flex min-h-28 w-full items-center justify-center gap-3 rounded-[28px] bg-forest text-3xl font-bold text-white shadow-[0_6px_0_var(--color-forest-deep)] active:translate-y-1"
        >
          <Camera size={36} aria-hidden />
          Photo
        </button>
      </Card>
    )

  return (
    <>
      <Card>
        <div className="flex items-start justify-between gap-2">
          <div>
            <div className="text-lg font-bold">Dinner, {MEAL_DEMO.time}</div>
            <div className="text-[17px] text-muted">{MEAL_DEMO.name}</div>
          </div>
          <Sim />
        </div>

        <div className="mt-4 text-[17px] font-bold">How much did you eat?</div>
        <div className="mt-2 grid grid-cols-3 gap-2" role="radiogroup" aria-label="Portion">
          {PORTIONS.map((p) => (
            <button
              key={p.id}
              role="radio"
              aria-checked={portion === p.id}
              onClick={() => {
                setPortion(p.id)
                if (st.meal) st.logMeal(p.id)
              }}
              className={`rounded-2xl py-3 text-[17px] font-bold ${portion === p.id ? 'bg-forest text-white' : 'border-2 border-forest text-forest'}`}
            >
              {p.label}
            </button>
          ))}
        </div>
      </Card>

      <Card>
        <dl className="flex flex-col gap-4">
          <div>
            <dt className="text-[15px] text-muted">Carbohydrates</dt>
            <dd className="text-3xl font-bold">about {carbs} g</dd>
            <dd className="text-[15px] text-muted">Mostly {top.map((t) => t.name.split(',')[0].toLowerCase()).join(' and ')}</dd>
          </div>
          <div>
            <dt className="text-[15px] text-muted">Salt (sodium)</dt>
            <dd className={`text-3xl font-bold ${share >= 50 ? 'text-alert' : ''}`}>about {sodium} mg</dd>
            <dd className="text-[15px] text-muted">
              {share}% of the {MEAL_DEMO.sodiumDailyLimit} mg daily limit, mostly the sauce and bread
            </dd>
          </div>
          <div>
            <dt className="text-[15px] text-muted">Calories</dt>
            <dd className="text-xl font-bold">about {kcal}</dd>
          </div>
        </dl>
        <p className="mt-4 rounded-2xl bg-page p-4 text-[17px] leading-relaxed">
          Your sugar may be higher tonight. Your evening reading will show it, and your doctor sees this meal.
        </p>
        {st.meal ? (
          <div className="mt-3 rounded-2xl bg-ok-soft p-3 text-center text-[17px] font-bold text-ok">Saved to your diary</div>
        ) : (
          <div className="mt-3 grid grid-cols-2 gap-3">
            <button onClick={() => st.logMeal(portion)} className="rounded-2xl bg-forest py-3 text-lg font-bold text-white">
              Save
            </button>
            <button onClick={() => setShot(false)} className="rounded-2xl border-2 border-forest py-3 text-lg font-bold text-forest">
              Retake
            </button>
          </div>
        )}
      </Card>
    </>
  )
}
