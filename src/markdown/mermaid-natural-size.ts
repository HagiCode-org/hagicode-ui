/**
 * The renderer stretches every diagram to its column, so a few nodes come out huge on a wide screen. This caps the
 * diagram at the width Mermaid laid it out at (the viewBox width). A wider one still shrinks to the column.
 * The enlarged viewer draws its own copy and replaces its style, so it is not capped.
 */
export function capToNaturalWidth(host: Element): void {
  const svg = host.querySelector<SVGSVGElement>('.mermaid-diagram-container > svg')
  if (!svg) return
  const width = Number(svg.getAttribute('viewBox')?.trim().split(/[\s,]+/)[2])
  if (width > 0) svg.style.maxWidth = `${width}px`
}
