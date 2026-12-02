import type { SummaryItem } from '../../api/types'
import { Card } from '../ui'

export function SummaryCard({ items, error }: { items?: SummaryItem[]; error?: string }) {
  return (
    <Card>
      <h3 className="mb-3 font-semibold">Pre-visit summary</h3>
      {error ? (
        <p role="alert" className="text-sm text-alert">
          Could not load the summary: {error}
        </p>
      ) : !items ? (
        <p className="text-sm text-muted">Loading</p>
      ) : (
        <ol className="flex list-decimal flex-col gap-2.5 pl-5 text-sm leading-relaxed">
          {items.map((s, i) => (
            <li key={i}>
              {s.text} <span className="text-xs text-teal">{s.source}</span>
            </li>
          ))}
          {!items.length && <li>No changes since the last visit.</li>}
        </ol>
      )}
      <p className="mt-4 text-xs text-muted">Built from the logs by fixed rules. Check before use.</p>
    </Card>
  )
}
