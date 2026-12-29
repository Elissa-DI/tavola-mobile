import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import { toast } from '@/components/common'
import { getApiErrorMessage } from '@/lib/api-error'
import { tableTitle } from '@/lib/format'
import { queryKeys } from '@/lib/query-keys'
import { useCan } from '@/store/session.store'

import { callService } from '../api/call.service'
import type { WaiterCall } from '../interfaces'
import { POLL_MS } from './use-refresh'

const calls = queryKeys.orders.calls

export function useMyCalls() {
  return useQuery({
    queryKey: [...calls, 'mine'],
    queryFn: callService.mine,
    enabled: useCan('orders.update'),
    refetchInterval: POLL_MS,
  })
}

export function useOpenCalls() {
  return useQuery({
    queryKey: [...calls, 'open'],
    queryFn: callService.open,
    enabled: useCan('orders.view'),
    refetchInterval: POLL_MS,
  })
}

type Step = 'acknowledge' | 'resolve'

/** The answer shows at once; when the server refuses, the call comes back as it was. */
export function useCallActions() {
  const client = useQueryClient()
  const mutation = useMutation({
    mutationFn: ({ call, step }: { call: WaiterCall; step: Step }) => callService[step](call.id),
    onMutate: async ({ call, step }) => {
      await client.cancelQueries({ queryKey: calls })
      const before = client.getQueriesData<WaiterCall[]>({ queryKey: calls })
      client.setQueriesData<WaiterCall[]>({ queryKey: calls }, (list) =>
        step === 'resolve'
          ? list?.filter((c) => c.id !== call.id)
          : list?.map((c) => (c.id === call.id ? { ...c, status: 'acknowledged' } : c)),
      )
      return { before }
    },
    onSuccess: (_answer, { call, step }) => {
      const place = tableTitle(call.table_label)
      toast.success(step === 'resolve' ? `${place} is taken care of` : `On the way to ${place}`)
    },
    onError: (error, { step }, context) => {
      context?.before.forEach(([key, data]) => client.setQueryData(key, data))
      toast.error(
        getApiErrorMessage(
          error,
          step === 'resolve' ? 'Could not close the call' : 'Could not take the call',
        ),
      )
    },
    onSettled: () => client.invalidateQueries({ queryKey: calls }),
  })

  return {
    acknowledge: (call: WaiterCall) => mutation.mutate({ call, step: 'acknowledge' }),
    resolve: (call: WaiterCall) => mutation.mutate({ call, step: 'resolve' }),
    pendingId: mutation.isPending ? mutation.variables.call.id : undefined,
  }
}
