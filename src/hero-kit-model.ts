import type { SkillKitTagFilterLabels } from './skill-kit-tag-filter.js'

export type HeroSkillKitOption = {
  id: string
  name: string
  /** True for a kit shipped with the server. Absent reads as a custom kit. */
  builtIn?: boolean
  /** True for a scan Kit, the read-only Kit a skill base makes. Absent reads as a custom kit. */
  scan?: boolean
  /** The server's icon for the kit as an image source. Absent when the kit has none. */
  icon?: string
  /** The keys of the kit's members, as a kit stores them: `builtIn:<slug>` or `installed:<baseId>/<slug>`. */
  memberKeys?: readonly string[]
  /** True when everybody loads this kit, so it is shown apart and takes no slot unless bound. Absent reads as false. */
  loadsForEveryHero?: boolean
  /** Descriptive tags declared by the kit (for example `programming-language`). */
  tags?: readonly string[]
}

export type HeroSkillKitMoveDirection = 'up' | 'down'

export type HeroSkillKitModel = {
  /** The bound kit ids in precedence order (an earlier kit wins a skill-name clash). Empty means only the core kit loads. */
  value: string[]
  /** The built-in and custom kits. The core kit is never in this list and is not offered for binding. */
  kits: HeroSkillKitOption[]
  /** The read-only core kit that loads before the bound kits. Absent while the kit list has not loaded. */
  coreKit?: HeroSkillKitOption
  /** False until the kit list has loaded. Missing kits are reported only after it loads, so a kit is not reported gone too early. */
  loaded: boolean
  retryLoad?: () => void
  onAdd: (kitId: string) => void
  onRemove: (kitId: string) => void
  onMove: (kitId: string, direction: HeroSkillKitMoveDirection) => void
  /** Opens the Skill Kit management screen to change global loading settings. Absent when there is none to open. */
  onManageKits?: () => void
}

/** A skill as the kit views draw it. The app works out which skills are on. */
export type HeroKitSkill = {
  /** What identifies the skill across kits: two kits that hold it give the same id. */
  id: string
  slug: string
  name: string
  icon?: string
  /** Whether the skill loads: the agent's own choice, else the global switch. */
  active: boolean
  /** The skill base it comes from, when it does not ship with the product. */
  baseName?: string
}

/** One kit as the bay and the library draw it: who it is, where it sits and the skills it brings. */
export type HeroKitEntry = {
  id: string
  name: string
  icon?: string
  builtIn: boolean
  /** A scan Kit: read-only, made by a skill base. */
  scan: boolean
  core: boolean
  /**
   * True when everybody loads the kit (the core kit is always true). Such a kit is shown under its own group with no remove
   * action. It takes a slot only when it is also bound, and the saved binding list is never changed by it.
   */
  global: boolean
  /** 1-based slot among the bound kits; null when the kit is not bound. The core kit has no slot. */
  slot: number | null
  /** How many skills the kit lists. Can exceed skills.length when some members are not installed. */
  total: number
  tags?: readonly string[]
  skills: HeroKitSkill[]
}

/** Every text of the kit bay and the kit library. */
export type HeroKitLabels = {
  title: string
  breakdown: (global: number, custom: number) => string
  summary: (active: number, total: number) => string
  slots: (used: number, max: number) => string
  browse: string
  globalGroup: string
  manageKits: string
  details: (kit: string) => string
  coreBadge: string
  builtInBadge: string
  scanBadge: string
  customBadge: string
  skillsActive: (active: number, total: number) => string
  skillTotal: (total: number) => string
  coreGlobalNote: string
  globalNote: string
  loadedByEveryHero: string
  equipped: string
  unavailableName: string
  unavailable: string
  moveUp: (kit: string) => string
  moveDown: (kit: string) => string
  remove: (kit: string) => string
  equip: (kit: string) => string
  empty: string
  equipShort: string
  removeShort: string
  shelf: string
  searchPlaceholder: string
  noResults: (query: string) => string
  limit: (max: number) => string
  missing: string
  description: string
  libraryTitle: string
  libraryDescription: string
  filterAll: string
  filterEquipped: string
  filterBuiltIn: string
  filterScan: string
  filterCustom: string
  sortLabel: string
  sortDefault: string
  sortNameAsc: string
  sortNameDesc: string
  sortSkillsDesc: string
  sortedTitle: string
  resetFilters: string
  count: (shown: number, total: number) => string
  matchSkill: (skill: string) => string
  selectPrompt: string
  coreSlot: string
  slotLabel: (slot: string) => string
  notEquipped: string
  skillsHeading: string
  kitEmpty: string
  skillEnabled: string
  skillDisabled: string
  source: (base: string) => string
  coveredBy: (kit: string) => string
  close: string
  tags?: Partial<SkillKitTagFilterLabels>
}

export const HERO_KIT_LABELS: HeroKitLabels = {
  title: 'Skill Kits',
  breakdown: (global, custom) => `${global} global + ${custom} custom`,
  summary: (active, total) => `${active} of ${total} skills active`,
  slots: (used, max) => `${used} of ${max} kit slots used`,
  browse: 'Browse kits',
  globalGroup: 'Loaded by every Hero',
  manageKits: 'Manage kits',
  details: (kit) => `Details of ${kit}`,
  coreBadge: 'Always loaded',
  builtInBadge: 'Built-in · Read-only',
  scanBadge: 'Scan Kit',
  customBadge: 'Custom',
  skillsActive: (active, total) => `Skills ${active}/${total} active`,
  skillTotal: (total) => `Skills ${total}`,
  coreGlobalNote: 'The Core Skill Kit always loads for every Hero. It takes no slot and cannot be removed.',
  globalNote: 'Turned on from the Kit page. It loads for every Hero, takes no slot and is not removed here.',
  loadedByEveryHero: 'Loaded by every Hero',
  equipped: 'Equipped',
  unavailableName: 'Unavailable kit',
  unavailable: 'Unavailable, skipped',
  moveUp: (kit) => `Move ${kit} up`,
  moveDown: (kit) => `Move ${kit} down`,
  remove: (kit) => `Remove ${kit}`,
  equip: (kit) => `Equip ${kit}`,
  empty: 'No kit chosen: this agent loads only the Core Skill Kit.',
  equipShort: 'Equip',
  removeShort: 'Remove',
  shelf: 'Kit shelf',
  searchPlaceholder: 'Search kits or skills',
  noResults: (query) => `No kit or skill matches “${query}”.`,
  limit: (max) => `An agent can use up to ${max} kits. Remove one to add another.`,
  missing: 'The kits this agent was bound to were deleted, so only the Core Skill Kit loads. Choose kits to bind it again.',
  description: 'The skill kits this agent loads on its runs, in this order. The Core Skill Kit always loads first. When two kits hold a skill with the same name, the kit listed earlier wins.',
  libraryTitle: 'Kit library',
  libraryDescription: 'Every kit in one place. See what a kit adds, then equip it for this agent.',
  filterAll: 'All',
  filterEquipped: 'Equipped',
  filterBuiltIn: 'Built-in',
  filterScan: 'Scan Kits',
  filterCustom: 'Custom',
  sortLabel: 'Sort kits',
  sortDefault: 'Default groups',
  sortNameAsc: 'Name (A–Z)',
  sortNameDesc: 'Name (Z–A)',
  sortSkillsDesc: 'Most skills',
  sortedTitle: 'All matching kits',
  resetFilters: 'Reset filters',
  count: (shown, total) => `${shown} of ${total} kits`,
  matchSkill: (skill) => `Has skill: ${skill}`,
  selectPrompt: 'Select a kit to see what it adds.',
  coreSlot: 'Core slot',
  slotLabel: (slot) => `Slot ${slot}`,
  notEquipped: 'Not equipped',
  skillsHeading: 'Skills in this kit',
  kitEmpty: 'This kit has no skills available right now.',
  skillEnabled: 'Enabled',
  skillDisabled: 'Disabled',
  source: (base) => `From ${base}`,
  coveredBy: (kit) => `Already loaded from ${kit}`,
  close: 'Close',
}
