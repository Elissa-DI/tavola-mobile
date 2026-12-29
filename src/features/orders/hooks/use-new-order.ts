import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router'
import { useCallback, useEffect, useState } from 'react'
import { BackHandler } from 'react-native'

import { toast, useConfirm } from '@/components/common'
import { useTables } from '@/features/tables'
import { getApiErrorMessage } from '@/lib/api-error'
import { tableTitle } from '@/lib/format'

import type { DraftLine, MenuItem, Order } from '../interfaces'
import { hasOptions, plainLine } from '../lib/dish'
import { useDraft, useDraftReady } from '../store/draft.store'
import { useFetchDish } from './use-menu'

interface OpenDish {
  item: MenuItem
  /** The line that is being changed, if any. */
  line?: DraftLine
  /** Different on every opening, so old choices never show up again. */
  opening: number
}

/** The steps of taking an order, and what opens when. */
export function useNewOrder() {
  const router = useRouter()
  const confirm = useConfirm()
  const fetchDish = useFetchDish()
  const { table } = useLocalSearchParams<{ table?: string }>()
  const ready = useDraftReady()
  const type = useDraft((s) => s.type)
  const tableId = useDraft((s) => s.tableId)
  const tables = useTables().data

  const [asking, setAsking] = useState(false)
  const [reviewing, setReviewing] = useState(false)
  const [sent, setSent] = useState<Order | null>(null)
  const [busyId, setBusyId] = useState<string>()
  const [dish, setDish] = useState<OpenDish | null>(null)
  const [dishOpen, setDishOpen] = useState(false)

  const chosen = tables?.find((t) => t.id === tableId)
  // A table can be closed while the order is being put together.
  const gone = !!tables && (!chosen || !chosen.active || chosen.state === 'out_of_service')
  const placed = type === 'takeaway' || (tableId !== null && !gone)
  const place = type === 'takeaway' ? 'Takeaway' : chosen ? tableTitle(chosen.label) : 'Table'
  const step = sent ? 'sent' : asking || !placed ? 'place' : reviewing ? 'review' : 'menu'

  // "New order here" on a table opens this tab with the table in the address.
  useEffect(() => {
    if (!table || !ready) return
    const start = async () => {
      router.setParams({ table: undefined })
      const draft = useDraft.getState()
      const elsewhere = draft.type !== 'dine_in' || (!!draft.tableId && draft.tableId !== table)
      if (draft.lines.length > 0 && elsewhere) {
        const fresh = await confirm({
          title: 'You have an unfinished order',
          description: 'Starting a new one here removes the dishes you picked for the other order.',
          confirmLabel: 'Start a new order',
          cancelLabel: 'Keep the unfinished one',
        })
        if (!fresh) return
        draft.reset()
      }
      draft.set({ type: 'dine_in', tableId: table })
      setSent(null)
      setAsking(false)
      setReviewing(false)
    }
    void start()
  }, [table, ready, router, confirm])

  const back = useCallback(() => {
    if (step === 'place' && asking && placed) setAsking(false)
    else if (step === 'review') setReviewing(false)
    else return false
    return true
  }, [step, asking, placed])

  // The back button of Android goes one step back before it leaves the tab.
  useFocusEffect(
    useCallback(() => {
      const sub = BackHandler.addEventListener('hardwareBackPress', back)
      return () => sub.remove()
    }, [back]),
  )

  /** `quick` adds a dish that has nothing to choose without opening it. */
  const open = async (
    id: string,
    { quick = false, line }: { quick?: boolean; line?: DraftLine } = {},
  ) => {
    setBusyId(id)
    try {
      // A line that is opened again may hold sizes that no longer exist.
      const item = await fetchDish(id, !!line)
      if (quick && !hasOptions(item)) return useDraft.getState().add(plainLine(item))
      setDish((last) => ({ item, line, opening: (last?.opening ?? 0) + 1 }))
      setDishOpen(true)
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'Could not open this dish'))
    } finally {
      setBusyId(undefined)
    }
  }

  const finishDish = (line: DraftLine) => {
    const draft = useDraft.getState()
    if (dish?.line) draft.replace(dish.line.uid, line)
    else draft.add(line)
    setDishOpen(false)
  }

  return {
    ready,
    step,
    place,
    placed,
    sent,
    busyId,
    dish,
    dishOpen,
    open,
    finishDish,
    closeDish: () => setDishOpen(false),
    back,
    canGoBack: step === 'review' || (step === 'place' && asking && placed),
    askPlace: () => setAsking(true),
    pickedPlace: () => setAsking(false),
    review: () => setReviewing(true),
    finish: (order: Order) => {
      setSent(order)
      setReviewing(false)
    },
    startAgain: () => setSent(null),
  }
}
