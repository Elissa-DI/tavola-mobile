import { useQuery } from '@tanstack/react-query'

import { authorizedAPI } from '@/config/axios.config'
import { unwrap, type ApiEnvelope } from '@/lib/api-envelope'
import { queryKeys } from '@/lib/query-keys'

/** When guests pay: before it is prepared, at the end, or whenever they like. */
export type PayTiming = 'first' | 'after' | 'any'

/** The owner sets this on the web. Asked again on each use, as it may change. */
export function useVenueSettings() {
  return useQuery({
    queryKey: queryKeys.venueSettings,
    queryFn: async () =>
      unwrap(
        (await authorizedAPI.get<ApiEnvelope<{ pay_timing: PayTiming }>>('/venue/settings')).data,
      ),
    staleTime: 0,
  })
}
