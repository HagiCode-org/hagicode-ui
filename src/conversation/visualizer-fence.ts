/**
 * Reports whether each `visualizer` fence in a message has its closing marker yet. react-markdown renders an unclosed
 * fence the same way as a closed one, so the renderer asks this scanner before it draws a frame.
 */

// `.` does not match a carriage return, so the info string stops before a trailing `\r` of a CRLF line
const OPENING_FENCE = /^ {0,3}(`{3,}|~{3,})(.*?)\s*$/
const CLOSING_FENCE = /^ {0,3}(`{3,}|~{3,})\s*$/

/**
 * Maps the character offset of each `visualizer` opening line to whether its closing fence has arrived. A closing
 * fence uses the same character and at least the same length as the opening one, so a longer outer fence can hold
 * a shorter inner fence.
 */
export function scanVisualizerFences(text: string): Map<number, boolean> {
  const closedByOffset = new Map<number, boolean>()
  let openFence: { marker: string; visualizerOffset: number | null } | null = null
  let lineOffset = 0

  for (const line of text.split('\n')) {
    if (openFence) {
      const closing = CLOSING_FENCE.exec(line)
      if (closing && closing[1][0] === openFence.marker[0] && closing[1].length >= openFence.marker.length) {
        if (openFence.visualizerOffset !== null) {
          closedByOffset.set(openFence.visualizerOffset, true)
        }
        openFence = null
      }
    } else {
      const opening = OPENING_FENCE.exec(line)
      if (opening) {
        const language = opening[2].trim().split(/\s+/)[0]
        openFence = {
          marker: opening[1],
          visualizerOffset: language === 'visualizer' ? lineOffset : null,
        }
        if (openFence.visualizerOffset !== null) {
          closedByOffset.set(lineOffset, false)
        }
      }
    }

    lineOffset += line.length + 1
  }

  return closedByOffset
}
