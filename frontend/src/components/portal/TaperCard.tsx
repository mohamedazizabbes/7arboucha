import type { TaperStep } from '../../api/types'
import { Card } from '../ui'
import { day } from './format'

const short: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'short' }

export function TaperCard({ taper, drug, prescriber }: { taper: TaperStep[]; drug: string; prescriber?: string }) {
  return (
    <Card>
      <h3 className="font-semibold">{drug} taper</h3>
      {prescriber && <p className="text-sm text-muted">Prescribed by {prescriber}</p>}
      <table className="mt-2 w-full text-sm">
        <tbody>
          {taper.map((s) => (
            <tr key={s.start} className={`border-b border-line last:border-0 ${s.current ? 'font-semibold text-forest' : ''}`}>
              <td className="py-2">
                {day(s.start, short)} to {day(s.end, short)}
              </td>
              <td className="py-2 text-right">
                {s.dose_mg} mg{s.current ? ' (now)' : ''}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </Card>
  )
}
