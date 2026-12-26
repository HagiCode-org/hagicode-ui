/**
 * What a loadout station tells the user at a glance.
 * - `ready`: configured and valid.
 * - `missing`: a required station with nothing equipped yet.
 * - `blocked`: a required station that cannot be configured until an earlier one is.
 * - `locked`: the whole loadout waits for an earlier step.
 * - `empty`: an optional station nobody has filled in; not a problem.
 * - `attention`: configured, but something in it is invalid.
 */
export type LoadoutStationStatus = 'ready' | 'missing' | 'blocked' | 'locked' | 'empty' | 'attention'
