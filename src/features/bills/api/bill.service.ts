import { authorizedAPI } from '@/config/axios.config'
import { unwrap, type ApiEnvelope } from '@/lib/api-envelope'

import type { Bill, CreateBillPayload, PayPayload } from '../interfaces'

export const billService = {
  async get(id: string): Promise<Bill> {
    return unwrap((await authorizedAPI.get<ApiEnvelope<Bill>>(`/invoices/${id}`)).data)
  },

  async create(body: CreateBillPayload): Promise<Bill> {
    return unwrap((await authorizedAPI.post<ApiEnvelope<Bill>>('/invoices', body)).data)
  },

  async pay(id: string, body: PayPayload): Promise<Bill> {
    return unwrap((await authorizedAPI.post<ApiEnvelope<Bill>>(`/invoices/${id}/pay`, body)).data)
  },
}
