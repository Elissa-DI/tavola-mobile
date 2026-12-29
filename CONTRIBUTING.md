# How this app is built

## Folders

```
src/
  app/          routes only. One line per file, the screen lives in a feature
  components/
    ui/         basic parts: Button, Input, Text, Sheet, Badge
    common/     parts with behaviour: useConfirm, toast, EmptyState, ErrorState
    layout/     Screen, AppHeader, TabBar
    motion/     PressableScale, Enter
  config/       env and the two axios instances
  features/     one folder per subject, see below
  hooks/ lib/   shared hooks and plain functions
  store/        what the whole app remembers: session, app mode
  theme/        colours, the same as on the web
```

A feature has `api/` (`<name>.service.ts`, the only place that calls axios),
`hooks/` (React Query around the service), `interfaces/` (types copied from the
API), `schemas/` (zod), `components/`, `screens/`, sometimes `store/` and `lib/`,
and an `index.ts` with what others may use. Import other features through that
index only.

## Rules

- Style with Tailwind classes. No `StyleSheet.create`, no colour codes: use the
  theme names (`bg-card`, `text-muted-foreground`). `style` is only for animated
  or measured values. Animated parts are `AnimatedView` and `AnimatedPressable` from
  `components/motion/animated`, not `Animated.View`: the browser preview needs it.
- Every weight is its own font: `font-medium`, `font-semibold`, `font-bold`,
  `font-display`, never `font-[600]`. Text goes through `Text`, icons through
  `Icon`, presses through `PressableScale` or a component built on it.
- `publicAPI` for sign-in and guests, `authorizedAPI` for staff.
- Query keys come from `lib/query-keys.ts`, error texts from `getApiErrorMessage`.
- Lists use FlatList. Loading shows skeletons, never a full-screen spinner. Every
  list has an empty and an error state, and pull to refresh.
- Anything that cannot be undone asks first with `useConfirm`.
- Touch targets are at least 44 points, icon-only buttons have a label, text can
  grow, movement respects "reduce motion".
- Files are kebab-case, components PascalCase, one main component per file, under
  about 200 lines.
- Comments say why, in short plain sentences.
- Before you finish: `bun run check`.
