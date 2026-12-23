import type {
  CheckedEntitlement,
  Invoice as SalableInvoice,
  SubscriptionListItem,
  TokenBalance as SalableTokenBalance,
  TokenBalanceRecord,
} from '@salable/sdk/dist/sdk/models'
import type { z } from 'zod'
import type { apiErrorSchema } from './schemas'

// The page's state is built from the SDK's response models, narrowed to the
// fields it displays. The readers in `lib/` replace `undefined` with `null` so
// the state survives `getServerSideProps` serialisation, hence
// `Required<Pick<>>`. Identifiers and totals the page relies on are
// additionally non-null.

/** What an entry in the entitlement check represents. Token and meter entries are only returned for owner-scoped checks. */
export type EntitlementType = 'entitlement' | 'meter' | 'token'

export type Entitlement = Omit<
  Required<Pick<CheckedEntitlement, 'value' | 'type' | 'expiryDate'>>,
  'type'
> & { type: EntitlementType | null }

export type Subscription = Required<
  Pick<
    SubscriptionListItem,
    | 'status'
    | 'startDate'
    | 'cancelAtPeriodEnd'
    | 'cancelledAt'
    | 'isPerpetual'
    | 'ownerId'
  >
> & { id: NonNullable<SubscriptionListItem['id']> }

/** Stripe's invoice statuses, as returned by the subscription invoices endpoint. */
export type InvoiceStatus = 'draft' | 'open' | 'paid' | 'uncollectible' | 'void'

/**
 * One row of a subscription's invoice list. While the subscription is set to
 * renew the list also previews the upcoming invoice, which has no number and
 * no hosted or PDF link yet.
 */
export type Invoice = Required<
  Pick<
    SalableInvoice,
    | 'number'
    | 'created'
    | 'periodStart'
    | 'periodEnd'
    | 'total'
    | 'currency'
    | 'hostedInvoiceUrl'
    | 'invoicePdf'
    | 'billingReason'
  >
> & { id: string; status: InvoiceStatus | null; upcoming: boolean }

export type TokenRecord = Required<
  Pick<TokenBalanceRecord, 'recordId' | 'remaining' | 'expiresAt' | 'source'>
>

export type TokenBalance = {
  balance: NonNullable<SalableTokenBalance['balance']>
  records: TokenRecord[]
}

export type SubscriptionSummary = {
  /** The owner's live Starter subscription, or null when not subscribed. */
  starter: Subscription | null
}

/** Error body returned by every API route on a non-2xx status. */
export type ApiErrorResponse = z.infer<typeof apiErrorSchema>
