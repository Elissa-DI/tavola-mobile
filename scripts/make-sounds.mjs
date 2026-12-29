// Writes assets/sounds/*.wav, one per notification channel. Run: bun scripts/make-sounds.mjs
// The notes are those of the web app, see tavola-frontend
// src/features/notifications/lib/alert-sounds.ts. `order` is only for guests.
import { Buffer } from 'node:buffer'
import { mkdirSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const RATE = 44100
const OUT = fileURLToPath(new URL('../assets/sounds/', import.meta.url))

// Overtones as [multiple, loudness]: they make a bell, a glass or a horn.
const BELL = [
  [1, 0.5],
  [2, 0.3],
  [2.76, 0.25],
  [5.4, 0.12],
]
const GLASS = [
  [1, 0.5],
  [2.32, 0.3],
  [4.25, 0.15],
]
const WOOD = [
  [1, 0.8],
  [4, 0.2],
]
const CHIME = [
  [1, 0.6],
  [2, 0.25],
  [3, 0.12],
]
const HORN = [
  [1, 0.35],
  [2, 0.12],
]

// notes: [second it starts, frequency]. peak: 1 is as loud as a file can be.
const SOUNDS = {
  kitchen: {
    tone: BELL,
    length: 0.9,
    peak: 0.9,
    notes: [
      [0, 1175],
      [0.17, 1175],
      [0.34, 1175],
      [0.95, 1175],
    ],
  },
  bar: {
    tone: GLASS,
    length: 0.45,
    peak: 0.9,
    notes: [
      [0, 2093],
      [0.09, 2637],
      [0.5, 2093],
      [0.59, 2637],
    ],
  },
  deliver: {
    tone: WOOD,
    length: 0.4,
    peak: 0.9,
    notes: [
      [0, 784],
      [0.13, 1047],
      [0.26, 1319],
      [0.7, 784],
      [0.83, 1047],
      [0.96, 1319],
    ],
  },
  call: {
    tone: CHIME,
    length: 0.9,
    peak: 0.9,
    notes: [
      [0, 1319],
      [0.35, 1047],
      [1.1, 1319],
      [1.45, 1047],
    ],
  },
  cancelled: {
    tone: HORN,
    wave: 'saw',
    length: 0.35,
    peak: 0.8,
    notes: [
      [0, 523],
      [0.22, 415],
      [0.44, 311],
    ],
  },
  attention: {
    tone: HORN,
    wave: 'square',
    length: 0.2,
    peak: 0.8,
    notes: [
      [0, 880],
      [0.18, 659],
      [0.36, 880],
      [0.54, 659],
      [0.72, 880],
      [0.9, 659],
    ],
  },
  update: { tone: [[1, 1]], length: 0.4, peak: 0.4, notes: [[0, 880]] },
  order: {
    tone: CHIME,
    length: 1.1,
    peak: 0.6,
    notes: [
      [0, 784],
      [0.22, 988],
      [0.44, 1175],
    ],
  },
}

/** Saw and square are built from sines below half the rate, or they would hiss. */
function partials(hz, wave) {
  if (!wave) return [[hz, 1]]
  const list = []
  for (let n = 1; n * hz < RATE / 2 && n < 40; n += wave === 'square' ? 2 : 1)
    list.push([n * hz, 1 / n])
  return list
}

function render({ tone, wave, length, peak, notes }) {
  const end = Math.max(...notes.map(([at]) => at)) + length
  const samples = new Float64Array(Math.ceil((end + 0.02) * RATE))
  for (const [at, hz] of notes) {
    for (const [multiple, loudness] of tone) {
      const fades = length / Math.sqrt(multiple) // overtones die first, as on a real bell
      for (const [frequency, share] of partials(hz * multiple, wave)) {
        if (frequency >= RATE / 2) continue
        for (let i = 0; i < fades * RATE; i++) {
          const t = i / RATE
          const gain = t < 0.006 ? t / 0.006 : 0.0002 ** ((t - 0.006) / (fades - 0.006))
          samples[Math.floor(at * RATE) + i] +=
            loudness * share * gain * Math.sin(2 * Math.PI * frequency * t)
        }
      }
    }
  }
  const loudest = samples.reduce((most, value) => Math.max(most, Math.abs(value)), 0)
  return samples.map((value) => (value / loudest) * peak)
}

function wav(samples) {
  const file = Buffer.alloc(44 + samples.length * 2)
  file.write('RIFF', 0)
  file.writeUInt32LE(file.length - 8, 4)
  file.write('WAVEfmt ', 8)
  file.writeUInt32LE(16, 16)
  file.writeUInt16LE(1, 20) // PCM
  file.writeUInt16LE(1, 22) // mono
  file.writeUInt32LE(RATE, 24)
  file.writeUInt32LE(RATE * 2, 28)
  file.writeUInt16LE(2, 32)
  file.writeUInt16LE(16, 34)
  file.write('data', 36)
  file.writeUInt32LE(samples.length * 2, 40)
  samples.forEach((value, i) => file.writeInt16LE(Math.round(value * 32767), 44 + i * 2))
  return file
}

mkdirSync(OUT, { recursive: true })
for (const [name, sound] of Object.entries(SOUNDS)) {
  const samples = render(sound)
  writeFileSync(`${OUT}${name}.wav`, wav(samples))
  console.log(`${name}.wav`, `${(samples.length / RATE).toFixed(2)} s`)
}
