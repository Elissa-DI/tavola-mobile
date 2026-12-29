/** Colours of the drawings. SVG cannot read Tailwind classes. */
export const ART = {
  emerald: '#064E3B', // the same as the native splash in app.config.ts
  emeraldDeep: '#043A2C',
  emeraldLight: '#0F7A5C',
  champagne: '#F8E7C9',
  champagneDeep: '#E3C68F',
  cream: '#FFFAF0',
  pasta: '#E9B44C',
  pastaDeep: '#CC9130',
  tomato: '#C8553D',
  leaf: '#2F8F5B',
} as const

/** The drawings are made on a square of this size and scaled to the screen. */
export const ART_SIZE = 320
