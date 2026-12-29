import { authorizedAPI } from '@/config/axios.config'
import { unwrap, type ApiEnvelope } from '@/lib/api-envelope'

import type {
  Board,
  CreateOrderPayload,
  Order,
  ServeTiming,
  Ticket,
  TicketStatus,
} from '../interfaces'

type TicketList = ApiEnvelope<{ tickets: Ticket[] | null }>

/** Every call to the orders engine. Lists arrive wrapped, single things do not. */
export const orderService = {
  async list(): Promise<Order[]> {
    const res = await authorizedAPI.get<ApiEnvelope<{ orders: Order[] | null }>>('/orders')
    return unwrap(res.data).orders ?? []
  },

  async get(id: string): Promise<Order> {
    return unwrap((await authorizedAPI.get<ApiEnvelope<Order>>(`/orders/${id}`)).data)
  },

  async create(body: CreateOrderPayload): Promise<Order> {
    return unwrap((await authorizedAPI.post<ApiEnvelope<Order>>('/orders', body)).data)
  },

  async cancel(id: string, reason: string): Promise<Order> {
    const res = await authorizedAPI.post<ApiEnvelope<Order>>(`/orders/${id}/cancel`, { reason })
    return unwrap(res.data)
  },

  /** Sends an order that waits for payment to the stations; the guest pays at the end. */
  async release(id: string): Promise<Order> {
    return unwrap((await authorizedAPI.post<ApiEnvelope<Order>>(`/orders/${id}/release`)).data)
  },

  async board(): Promise<Board> {
    const board = unwrap((await authorizedAPI.get<ApiEnvelope<Board>>('/me/board')).data)
    return { stations: board.stations ?? [], tickets: board.tickets ?? [] }
  },

  async setTicketStation(id: string, station_id: string): Promise<Ticket> {
    const res = await authorizedAPI.patch<ApiEnvelope<Ticket>>(`/tickets/${id}/station`, {
      station_id,
    })
    return unwrap(res.data)
  },

  /** Everything that has not reached a guest yet, in the whole venue. */
  async liveTickets(): Promise<Ticket[]> {
    const res = await authorizedAPI.get<TicketList>('/tickets', {
      params: { status: 'queued,preparing,ready' },
    })
    return unwrap(res.data).tickets ?? []
  },

  /** Ready, and mine to carry. */
  async myTickets(): Promise<Ticket[]> {
    return unwrap((await authorizedAPI.get<TicketList>('/me/tickets')).data).tickets ?? []
  },

  async setTicketStatus(id: string, status: TicketStatus): Promise<Ticket> {
    const res = await authorizedAPI.patch<ApiEnvelope<Ticket>>(`/tickets/${id}/status`, { status })
    return unwrap(res.data)
  },

  async setServeTiming(id: string, timing: ServeTiming): Promise<Ticket> {
    const res = await authorizedAPI.patch<ApiEnvelope<Ticket>>(`/tickets/${id}/serve-timing`, {
      timing,
    })
    return unwrap(res.data)
  },

  async getAvailability(): Promise<boolean> {
    const res =
      await authorizedAPI.get<ApiEnvelope<{ available: boolean }>>('/me/waiter-availability')
    return unwrap(res.data).available
  },

  async setAvailability(available: boolean): Promise<void> {
    await authorizedAPI.put('/me/waiter-availability', { available })
  },
}
