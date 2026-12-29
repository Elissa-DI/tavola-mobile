import type { LucideIcon } from 'lucide-react-native'
import { createContext, useCallback, useContext, useRef, useState, type ReactNode } from 'react'

import { Button, Sheet } from '@/components/ui'

export interface ConfirmOptions {
  title: string
  description?: string
  confirmLabel?: string
  cancelLabel?: string
  tone?: 'default' | 'destructive'
  icon?: LucideIcon
}

type Confirm = (options: ConfirmOptions) => Promise<boolean>
const ConfirmContext = createContext<Confirm | null>(null)

/** `if (await confirm({ title: 'Sign out?' })) ...` */
export function useConfirm(): Confirm {
  const confirm = useContext(ConfirmContext)
  if (!confirm) throw new Error('useConfirm needs <ConfirmProvider>')
  return confirm
}

export function ConfirmProvider({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false)
  const [options, setOptions] = useState<ConfirmOptions | null>(null)
  const answer = useRef<((yes: boolean) => void) | null>(null)

  const confirm = useCallback<Confirm>((next) => {
    answer.current?.(false)
    setOptions(next)
    setOpen(true)
    return new Promise((resolve) => {
      answer.current = resolve
    })
  }, [])

  const settle = (yes: boolean) => {
    setOpen(false)
    answer.current?.(yes)
    answer.current = null
  }

  return (
    <ConfirmContext.Provider value={confirm}>
      {children}
      <Sheet
        open={open}
        onClose={() => settle(false)}
        title={options?.title}
        description={options?.description}
        footer={
          <>
            <Button
              label={options?.confirmLabel ?? 'Confirm'}
              icon={options?.icon}
              variant={options?.tone === 'destructive' ? 'destructive' : 'primary'}
              onPress={() => settle(true)}
            />
            <Button
              label={options?.cancelLabel ?? 'Cancel'}
              variant="outline"
              onPress={() => settle(false)}
            />
          </>
        }
      />
    </ConfirmContext.Provider>
  )
}
