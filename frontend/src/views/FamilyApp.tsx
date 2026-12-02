import { useEffect, useState } from 'react'
import { Phone } from 'lucide-react'
import { emergencyCard } from '../api/phone'
import type { EmergencyCard } from '../api/phone'
import { EMERGENCY, PATIENTS } from '../data/mock'
import { useStore } from '../state/store'
import { PhoneFrame } from '../components/PhoneFrame'
import { Card } from '../components/ui'

const levelCls = {
  high: 'bg-alert-soft',
  mid: 'bg-warn-soft',
  info: 'bg-white',
}

export function FamilyApp() {
  const st = useStore()
  const open = st.alerts.filter((a) => a.level !== 'info').length
  const taken = Object.values(st.today).filter((v) => v === 'ok' || v === 'family').length
  const total = Object.keys(st.today).length
  const [card, setCard] = useState(false)
  const p = PATIENTS.find((x) => x.id === EMERGENCY.patientId)!
  // The backend's card when it is up; the same fictional card from mock.ts when it is not.
  const [remote, setRemote] = useState<EmergencyCard | null>(null)
  useEffect(() => {
    if (card && st.online) emergencyCard().then(setRemote)
  }, [card, st.online])
  const c = remote
    ? {
        name: remote.name,
        age: remote.age,
        bloodGroup: remote.blood_group,
        conditions: remote.conditions,
        allergies: remote.allergies,
        warnings: remote.warnings,
        meds: remote.meds.map((m) => ({ key: m, name: m, detail: '' })),
        doctor: remote.doctor,
        contact: { name: remote.contact_name, phone: remote.contact_phone },
        approved: new Date(remote.approved_on).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }),
      }
    : {
        name: p.name,
        age: p.age,
        bloodGroup: EMERGENCY.bloodGroup,
        conditions: p.conditions,
        allergies: EMERGENCY.allergies,
        warnings: EMERGENCY.alerts,
        meds: p.meds.map((m) => ({ key: m.id, name: m.name, detail: `${m.dose}, ${m.time}` })),
        doctor: EMERGENCY.doctor,
        contact: EMERGENCY.contact,
        approved: EMERGENCY.approved,
      }

  if (card)
    return (
      <PhoneFrame title="Emergency card" initials="NB" alerts={open}>
        <div className="flex flex-col gap-3 text-[17px]">
          <Card>
            <div className="text-2xl font-bold">{c.name}</div>
            <div className="text-muted">
              {c.age} years, blood group {c.bloodGroup}
            </div>
            <div className="mt-3 font-bold">Conditions</div>
            <div>{c.conditions}</div>
            <div className="mt-3 font-bold">Allergies</div>
            <div className="text-alert">{c.allergies}</div>
          </Card>
          <div className="rounded-3xl bg-warn-soft p-4">
            <ul className="flex flex-col gap-2 font-bold">
              {c.warnings.map((a) => (
                <li key={a}>{a}</li>
              ))}
            </ul>
          </div>
          <Card>
            <div className="font-bold">Medicines</div>
            <ul className="mt-1">
              {c.meds.map((m) => (
                <li key={m.key} className="flex justify-between border-b border-line py-1.5 last:border-0">
                  <span>{m.name}</span>
                  {m.detail && <span className="text-muted">{m.detail}</span>}
                </li>
              ))}
            </ul>
          </Card>
          <Card>
            <div className="flex justify-between gap-2">
              <span>{c.doctor.name}</span>
              <span className="text-muted">{c.doctor.phone}</span>
            </div>
            <div className="mt-2 flex justify-between gap-2">
              <span>{c.contact.name}</span>
              <span className="text-muted">{c.contact.phone}</span>
            </div>
          </Card>
          <a href="tel:190" className="flex items-center justify-center gap-2 rounded-2xl bg-alert py-4 text-xl font-bold text-white">
            <Phone size={22} aria-hidden /> Call SAMU 190
          </a>
          <p className="px-1 text-[15px] text-muted">
            Fatma approved sharing this card with her family and emergency services on {c.approved}. It holds no other records.
          </p>
          <button onClick={() => setCard(false)} className="rounded-2xl border-2 border-forest py-3 font-bold text-forest">
            Back
          </button>
        </div>
      </PhoneFrame>
    )

  return (
    <PhoneFrame title="Mum's care" initials="NB" alerts={open}>
      <div className="flex flex-col gap-3">
        <div className="grid grid-cols-2 gap-3">
          <Card pad="p-4">
            <div className="text-[15px] text-muted">Today</div>
            <div className="mt-1 text-2xl font-bold">
              {taken} of {total}
            </div>
            <div className="text-[15px] text-muted">medicines taken</div>
          </Card>
          <Card pad="p-4">
            <div className="text-[15px] text-muted">Last sugar</div>
            <div className={`mt-1 text-2xl font-bold ${st.isLow ? 'text-alert' : ''}`}>{st.reading.value}</div>
            <div className="text-[15px] text-muted">mg/dL at {st.reading.time}</div>
          </Card>
        </div>

        <button
          onClick={() => setCard(true)}
          className="rounded-2xl border-2 border-alert bg-white py-3 text-[17px] font-bold text-alert"
        >
          Emergency card
        </button>

        <h2 className="mt-2 px-1 text-xl font-bold">Alerts</h2>
        {st.alerts.length === 0 && <Card className="text-center text-muted">No alerts.</Card>}
        {st.alerts.map((a) => (
          <div key={a.id} className={`rounded-3xl p-4 ${levelCls[a.level]}`}>
            <div className="flex items-start justify-between gap-3">
              <strong className="text-[17px]">{a.title}</strong>
              <time className="whitespace-nowrap text-sm text-muted">{a.time}</time>
            </div>
            <p className="mt-1 text-[15px] text-muted">{a.text}</p>
            {a.actionable && (
              <div className="mt-3 grid grid-cols-2 gap-2">
                <button onClick={() => st.takeMorning('family')} className="rounded-2xl bg-forest px-2 py-3 text-[15px] font-bold text-white">
                  I saw her take them
                </button>
                <button className="flex items-center justify-center gap-2 rounded-2xl border-2 border-forest py-3 font-bold text-forest">
                  <Phone size={18} aria-hidden /> Call her
                </button>
              </div>
            )}
            {a.call && (
              <button className="mt-3 flex w-full items-center justify-center gap-2 rounded-2xl bg-forest py-3 font-bold text-white">
                <Phone size={18} aria-hidden /> Call her
              </button>
            )}
          </div>
        ))}
      </div>
    </PhoneFrame>
  )
}
