interface Persisted {
  persist: { hasHydrated: () => boolean; onFinishHydration: (done: () => void) => () => void }
}

/** Resolves once what was saved on the phone is back in memory. */
export const hydrated = (store: Persisted) =>
  new Promise<void>((resolve) => {
    if (store.persist.hasHydrated()) return resolve()
    const stop = store.persist.onFinishHydration(() => {
      stop()
      resolve()
    })
  })
