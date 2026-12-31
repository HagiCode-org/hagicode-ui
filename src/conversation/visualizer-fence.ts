/**
 * Reports whether each fence of one language has its closing marker yet. react-markdown renders an unclosed
 * fence the same way as a closed one, so the renderer asks this scanner before it draws a visual or a chart.
 */

// `.` does not match a carriage return, so the info string stops before a trailing `\r` of a CRLF line
const OPENING_FENCE = /^ {0,3}(`{3,}|~{3,})(.*?)\s*$/
const CLOSING_FENCE = /^ {0,3}(`{3,}|~{3,})\s*$/

/**
 * Maps the character offset of each `language` opening line to whether its closing fence has arrived. A closing
 * fence uses the same character and at least the same length as the opening one, so a longer outer fence can hold
 * a shorter inner fence.
 */
export function scanFences(text: string, language: string): Map<number, boolean> {
  const closedByOffset = new Map<number, boolean>()
  let openFence: { marker: string; matchOffset: number | null } | null = null
  let lineOffset = 0

  for (const line of text.split('\n')) {
    if (openFence) {
      const closing = CLOSING_FENCE.exec(line)
      if (closing && closing[1][0] === openFence.marker[0] && closing[1].length >= openFence.marker.length) {
        if (openFence.matchOffset !== null) {
          closedByOffset.set(openFence.matchOffset, true)
        }
        openFence = null
      }
    } else {
      const opening = OPENING_FENCE.exec(line)
      if (opening) {
        const info = opening[2].trim().split(/\s+/)[0]
        openFence = {
          marker: opening[1],
          matchOffset: info === language ? lineOffset : null,
        }
        if (openFence.matchOffset !== null) {
          closedByOffset.set(lineOffset, false)
        }
      }
    }

    lineOffset += line.length + 1
  }

  return closedByOffset
}

export function scanVisualizerFences(text: string): Map<number, boolean> {
  return scanFences(text, 'visualizer')
}
