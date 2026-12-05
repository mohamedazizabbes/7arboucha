import { useState } from 'react'
import { Phone } from 'lucide-react'
import { EMERGENCY, PATIENTS } from '../data/mock'
import { useStore } from '../state/store'
import { PhoneFrame } from '../components/PhoneFrame'
import { Card } from '../components/ui'
import { useTr } from '../dash-i18n'

const levelCls = {
  high: 'bg-alert-soft',
  mid: 'bg-warn-soft',
  info: 'bg-white',
}

export function FamilyApp() {
  const st = useStore()
  const tr = useTr()
  // Only what she agreed to share: her alerts if she allowed her family, mental health only if she also allowed that.
  const allowed = st.consent && st.consent !== 'refused' && st.consent.family
  const alerts = allowed ? st.alerts.filter((a) => !a.doctorOnly) : []
  const open = alerts.filter((a) => a.level !== 'info').length
  const taken = Object.values(st.today).filter((v) => v === 'ok' || v === 'family').length
  const total = Object.keys(st.today).length
  const [card, setCard] = useState(false)
  const p = PATIENTS.find((x) => x.id === EMERGENCY.patientId)!
  const tel = `tel:${EMERGENCY.patientPhone.replace(/\s/g, '')}`

  if (card)
    return (
      <PhoneFrame title={tr('Emergency card')} initials="NB" alerts={open}>
        <div className="flex flex-col gap-3 text-[17px]">
          <Card>
            <div className="text-2xl font-bold">{p.name}</div>
            <div className="text-muted">
              {tr('{age} years, blood group {g}', { age: p.age, g: EMERGENCY.bloodGroup })}
            </div>
            <div className="mt-3 font-bold">{tr('Conditions')}</div>
            <div>{tr(p.conditions)}</div>
            <div className="mt-3 font-bold">{tr('Allergies')}</div>
            <div className="text-alert">{tr(EMERGENCY.allergies)}</div>
          </Card>
          <div className="rounded-3xl bg-warn-soft p-4">
            <ul className="flex flex-col gap-2 font-bold">
              {EMERGENCY.alerts.map((a) => (
                <li key={a}>{tr(a)}</li>
              ))}
            </ul>
          </div>
          <Card>
            <div className="font-bold">{tr('Medicines')}</div>
            <ul className="mt-1">
              {(p.id === 'fatma' ? st.meds : p.meds).map((m) => (
                <li key={m.id} className="flex justify-between border-b border-line py-1.5 last:border-0">
                  <span>{tr(m.name)}</span>
                  <span className="text-muted">
                    {tr(m.dose)}, {m.time}
                  </span>
                </li>
              ))}
            </ul>
          </Card>
          <Card>
            <div className="flex justify-between gap-2">
              <span>{tr(EMERGENCY.doctor.name)}</span>
              <span className="text-muted">{EMERGENCY.doctor.phone}</span>
            </div>
            <div className="mt-2 flex justify-between gap-2">
              <span>{tr(EMERGENCY.contact.name)}</span>
              <span className="text-muted">{EMERGENCY.contact.phone}</span>
            </div>
          </Card>
          <a href="tel:190" className="flex items-center justify-center gap-2 rounded-2xl bg-alert py-4 text-xl font-bold text-white">
            <Phone size={22} aria-hidden /> {tr('Call SAMU 190')}
          </a>
          <p className="px-1 text-[15px] text-muted">
            {tr('Fatma approved sharing this card with her family and emergency services on {d}. It holds no other records.', { d: EMERGENCY.approved })}
          </p>
          <button onClick={() => setCard(false)} className="rounded-2xl border-2 border-forest py-3 font-bold text-forest">
            {tr('Back')}
          </button>
        </div>
      </PhoneFrame>
    )

  return (
    <PhoneFrame title={tr("Mum's care")} initials="NB" alerts={open}>
      <div className="flex flex-col gap-3">
        {allowed && (
        <div className="grid grid-cols-2 gap-3">
          <Card pad="p-4">
            <div className="text-[15px] text-muted">{tr('Today')}</div>
            <div className="mt-1 text-2xl font-bold">
              {tr('{a} of {b}', { a: taken, b: total })}
            </div>
            <div className="text-[15px] text-muted">{tr('medicines taken')}</div>
          </Card>
          <Card pad="p-4">
            <div className="text-[15px] text-muted">{tr('Last sugar')}</div>
            <div className={`mt-1 text-2xl font-bold ${st.isLow ? 'text-alert' : ''}`}>{st.reading.value}</div>
            <div className="text-[15px] text-muted">{tr('mg/dL at {t}', { t: st.reading.time })}</div>
          </Card>
        </div>
        )}

        <button
          onClick={() => setCard(true)}
          className="rounded-2xl border-2 border-alert bg-white py-3 text-[17px] font-bold text-alert"
        >
          {tr('Emergency card')}
        </button>

        <h2 className="mt-2 px-1 text-xl font-bold">{tr('Alerts')}</h2>
        {!allowed && <Card className="text-center text-muted">{tr('Fatma has not shared her alerts with you. She decides on her phone.')}</Card>}
        {allowed && alerts.length === 0 && <Card className="text-center text-muted">{tr('No alerts.')}</Card>}
        {alerts.map((a) => (
          <div key={a.id} className={`rounded-3xl p-4 ${levelCls[a.level]}`}>
            <div className="flex items-start justify-between gap-3">
              <strong className="text-[17px]">{tr(a.title)}</strong>
              <time className="whitespace-nowrap text-sm text-muted">{tr(a.time)}</time>
            </div>
            <p className="mt-1 text-[15px] text-muted">{tr(a.familyText ?? a.text)}</p>
            {a.id.startsWith('risk-') && (
              <p className="mt-1 text-sm font-semibold">
                {st.seen[a.id] ? tr('Seen by the doctor at {t}', { t: st.seen[a.id] }) : tr('Waiting for the doctor to confirm')}
              </p>
            )}
            {a.actionable && (
              <div className="mt-3 grid grid-cols-2 gap-2">
                <button onClick={() => st.takeMorning('family')} className="rounded-2xl bg-forest px-2 py-3 text-[15px] font-bold text-white">
                  {tr('I saw her take them')}
                </button>
                <a href={tel} className="flex items-center justify-center gap-2 rounded-2xl border-2 border-forest py-3 font-bold text-forest">
                  <Phone size={18} aria-hidden /> {tr('Call her')}
                </a>
              </div>
            )}
            {a.call && (
              <a href={tel} className="mt-3 flex w-full items-center justify-center gap-2 rounded-2xl bg-forest py-3 font-bold text-white">
                <Phone size={18} aria-hidden /> {tr('Call her')}
              </a>
            )}
          </div>
        ))}
      </div>
    </PhoneFrame>
  )
}
