import { useState } from 'react'

import { ErrorState } from '@/components/common'
import { Sheet, Skeleton } from '@/components/ui'

import { useBill } from '../hooks/use-bill'
import { NewBill, type BillableOrder } from './new-bill'
import { TakePayment } from './take-payment'

/** Creates the bill if there is none yet, then takes the payment. Mount it to open it. */
export function BillSheet({ order, onClose }: { order: BillableOrder; onClose: () => void }) {
  const [createdId, setCreatedId] = useState<string>()
  const id = order.bill?.id ?? createdId
  const bill = useBill(id)

  if (!id) {
    return <NewBill order={order} onClose={onClose} onCreated={(b) => setCreatedId(b.id)} />
  }
  if (!bill.data) {
    return (
      <Sheet open onClose={onClose} title="Take payment">
        {bill.isError ? (
          <ErrorState error={bill.error} onRetry={() => void bill.refetch()} />
        ) : (
          <Skeleton className="h-56 rounded-3xl" />
        )}
      </Sheet>
    )
  }
  return <TakePayment bill={bill.data} onClose={onClose} />
}
