import { METER_SLUG, OWNER } from './constants'
import { getSalable } from './salable'
import type { UsageRecord, UsageRecordStatus, UsageSummary } from './types'

const STATUSES: ReadonlySet<string> = new Set<UsageRecordStatus>([
  'recorded',
  'current',
  'final',
  'overage',
])

/**
 * The owner's usage records for one meter. The guide only
 * asks for `status: ['current']`; `final` is included too so the demo can show
 * a period being closed when the Pro subscription is cancelled. Newest first,
 * so the current record is always on the first page. An owner Salable has not
 * seen yet simply gets an empty list. `undefined` fields become `null` so the
 * result can be passed through `getServerSideProps`.
 */
export async function getUsage(): Promise<UsageSummary> {
  const response = await getSalable().api.usageRecords.get({
    queryParameters: {
      owner: OWNER,
      meterSlug: METER_SLUG,
      status: ['current', 'final', 'overage', 'recorded'],
      sort: 'desc',
      limit: '25',
    },
  })

  const records: UsageRecord[] = (response?.data ?? []).flatMap((r) =>
    r.id
      ? [
          {
            id: r.id,
            status: isStatus(r.status) ? r.status : null,
            count: r.count ?? 0,
            recordedAt: r.recordedAt ?? null,
            createdAt: r.createdAt ?? null,
            updatedAt: r.updatedAt ?? null,
          },
        ]
      : []
  )

  return {
    current: records.find((r) => r.status === 'current') ?? null,
    records,
  }
}

function isStatus(
  value: string | null | undefined
): value is UsageRecordStatus {
  return STATUSES.has(value ?? '')
}
