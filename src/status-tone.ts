/** The colours one status is drawn in: its dot or fill, the accent of its ring and glow, and its name. */
export interface StatusTone {
  /** Background class of the status dot, the cell wash, the bar fill and the tally dot. */
  dotClass: string
  /** Text class whose colour is only the currentColor of a ring, a dot glow or an acknowledgement, never text. Kept in its own string so a contrast check measures it as a mark. */
  accentClass: string
  /** Text class of the status name. Light shades are one step darker than the dot so the name holds 4.5:1 on a light card. */
  textClass: string
}

/** The hues statuses are told apart by. Which status takes which is the app's rule. */
export const STATUS_TONES = {
  blue: {
    dotClass: 'bg-blue-500 dark:bg-blue-500',
    accentClass: 'text-blue-600 dark:text-blue-500',
    textClass: 'text-blue-700 dark:text-blue-400',
  },
  yellow: {
    dotClass: 'bg-yellow-500 dark:bg-yellow-500',
    accentClass: 'text-yellow-700 dark:text-yellow-500',
    textClass: 'text-yellow-800 dark:text-yellow-400',
  },
  purple: {
    dotClass: 'bg-purple-500 dark:bg-purple-500',
    accentClass: 'text-purple-500 dark:text-purple-500',
    textClass: 'text-purple-700 dark:text-purple-300',
  },
  indigo: {
    dotClass: 'bg-indigo-500 dark:bg-indigo-500',
    accentClass: 'text-indigo-500 dark:text-indigo-500',
    textClass: 'text-indigo-700 dark:text-indigo-300',
  },
  cyan: {
    dotClass: 'bg-cyan-500 dark:bg-cyan-500',
    accentClass: 'text-cyan-700 dark:text-cyan-500',
    textClass: 'text-cyan-800 dark:text-cyan-400',
  },
  orange: {
    dotClass: 'bg-orange-500 dark:bg-orange-500',
    accentClass: 'text-orange-700 dark:text-orange-500',
    textClass: 'text-orange-800 dark:text-orange-300',
  },
  amber: {
    dotClass: 'bg-amber-500 dark:bg-amber-500',
    accentClass: 'text-amber-700 dark:text-amber-500',
    textClass: 'text-amber-800 dark:text-amber-300',
  },
  green: {
    dotClass: 'bg-green-500 dark:bg-green-500',
    accentClass: 'text-green-700 dark:text-green-500',
    textClass: 'text-green-800 dark:text-green-400',
  },
  emerald: {
    dotClass: 'bg-emerald-500 dark:bg-emerald-500',
    accentClass: 'text-emerald-700 dark:text-emerald-500',
    textClass: 'text-emerald-800 dark:text-emerald-400',
  },
  gray: {
    dotClass: 'bg-gray-500 dark:bg-gray-500',
    accentClass: 'text-gray-500 dark:text-gray-500',
    textClass: 'text-gray-600 dark:text-gray-400',
  },
  /** A neutral dot whose name reads as quiet text. */
  faded: {
    dotClass: 'bg-gray-400 dark:bg-gray-400',
    accentClass: 'text-gray-600 dark:text-gray-400',
    textClass: 'text-muted-foreground',
  },
} satisfies Record<string, StatusTone>

export type StatusToneName = keyof typeof STATUS_TONES

/** The classes a status dot takes: its background and the accent that its ring and glow draw in. */
export function toneDotClass(tone: StatusTone): string {
  return `${tone.dotClass} ${tone.accentClass}`
}

/** The background only, for a wash or a bar fill where no currentColor is drawn. */
export function toneBackgroundClass(tone: StatusTone): string {
  return tone.dotClass
}
