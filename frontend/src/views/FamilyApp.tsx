import { Phone } from 'lucide-react'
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
