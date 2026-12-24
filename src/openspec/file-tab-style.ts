/**
 * How an OpenSpec file is placed and marked as a tab. The proposal session tabs and the Project Details OpenSpec tab share this,
 * so a proposal, a design and a tasks file read the same in both: same order, same colour edge.
 */

/** Tab order by file type: proposal, design, tasks, specs, then anything else. */
export const OPEN_SPEC_FILE_TYPE_ORDER: Record<string, number> = {
  proposal: 1,
  design: 2,
  tasks: 3,
  spec: 4,
}

const UNKNOWN_FILE_TYPE_ORDER = 999

export function getOpenSpecFileTypeOrder(fileType: string): number {
  return OPEN_SPEC_FILE_TYPE_ORDER[fileType] || UNKNOWN_FILE_TYPE_ORDER
}

/** The semantic status token drawn as the left edge of a file tab, or undefined when the type has no colour. */
export function getOpenSpecFileTypeColor(fileType: string): string | undefined {
  switch (fileType) {
    case 'proposal':
      return 'var(--status-info)'
    case 'tasks':
      return 'var(--status-success)'
    case 'design':
      return 'var(--status-warning)'
    default:
      return undefined
  }
}
