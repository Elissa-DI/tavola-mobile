/** Mirrored from the Go backend (internal/domain/invoice.go). Money is in cents. */
export type BillStatus = 'draft' | 'open' | 'paid' | 'void' | 'refunded'
export type PaymentMethod = 'cash' | 'card' | 'mobile_money' | 'bank_transfer' | 'other'

export interface Bill {
  id: string
  number: string
  status: BillStatus
  currency: string
  subtotal_cents: number
  tax_cents: number
  tip_cents: number
  discount_cents: number
  total_cents: number
  amount_paid_cents: number
}

export interface CreateBillPayload {
  order_id: string
  tax_cents?: number
  tip_cents?: number
  discount_cents?: number
  guest_name?: string
  guest_phone?: string
}

export interface PayPayload {
  provider: 'manual'
  method: PaymentMethod
  amount_cents: number
  /** The same key on a retry records one payment. */
  idempotency_key: string
  reference?: string
}
