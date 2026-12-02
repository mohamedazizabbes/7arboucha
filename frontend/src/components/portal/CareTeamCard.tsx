import type { CareTeamMember } from '../../api/types'
import { Card, Pill } from '../ui'

export function CareTeamCard({ team, me }: { team: CareTeamMember[]; me: string }) {
  return (
    <Card>
      <h3 className="mb-3 font-semibold">Care team</h3>
      <ul className="flex flex-col divide-y divide-line text-sm">
        {team.map((m) => (
          <li key={m.clinician.id} className="flex flex-wrap items-start justify-between gap-x-4 gap-y-1 py-2.5 first:pt-0 last:pb-0">
            <div className="min-w-0">
              <div className="font-semibold">
                {m.clinician.name}
                {m.clinician.id === me && <span className="font-normal text-muted"> (you)</span>}
              </div>
              <div className="text-muted">{m.clinician.specialty}</div>
              <div>{m.responsibility}</div>
            </div>
            <div className="flex flex-col items-end gap-1">
              <Pill tone={m.role === 'lead' ? 'ok' : 'neutral'}>{m.role === 'lead' ? 'Lead' : 'Member'}</Pill>
              <a href={`tel:${m.clinician.phone.replace(/\s/g, '')}`} className="rounded text-forest underline-offset-2 hover:underline">
                {m.clinician.phone}
              </a>
            </div>
          </li>
        ))}
      </ul>
    </Card>
  )
}
