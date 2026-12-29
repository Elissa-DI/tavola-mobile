import { useQuery } from '@tanstack/react-query'

import { queryKeys } from '@/lib/query-keys'

import { shiftService } from '../api/shift.service'

/** Shifts start and end on the minute, so what is shown follows along. */
export function useMyShifts() {
  return useQuery({
    queryKey: queryKeys.shifts.mine,
    queryFn: shiftService.mine,
    refetchInterval: 60_000,
  })
}
