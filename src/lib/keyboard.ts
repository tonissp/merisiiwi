import { CharValue } from './statuses'

export type KeyValue = CharValue | 'ENTER' | 'DELETE'

// Letter rows of the Finnish physical keyboard layout
export const KEYBOARD_ROWS: CharValue[][] = [
  ['q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p', 'å'],
  ['a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l', 'ö', 'ä'],
  ['z', 'x', 'c', 'v', 'b', 'n', 'm'],
]
