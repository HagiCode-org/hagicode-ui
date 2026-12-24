/**
 * Upper bound on the characters handed to the DOM for the collapsed preview.
 * It is a safety cap for pathological single-line payloads, not the visible
 * length: the visible length is decided by the width left in the trigger row,
 * where CSS `truncate` places the ellipsis at the real edge.
 */
export const THINKING_PREVIEW_CHAR_CAP = 600

/**
 * The collapsed preview is a single plain-text line, so Markdown markers
 * (`**bold**`, `# heading`, `` `code` ``, list bullets) are removed instead of
 * shown raw. The expanded body renders the same text as Markdown.
 */
export function stripInlineMarkdown(line: string): string {
  return (
    line
      .replace(/^\s{0,3}(?:#{1,6}\s+|>\s?|[-*+]\s+|\d+[.)]\s+)/, '')
      .replace(/(\*\*|__)(.+?)\1/g, '$2')
      .replace(/(^|[^*\w])([*_])(?=\S)(.+?)(?<=\S)\2(?![*\w])/g, '$1$3')
      .replace(/~~(.+?)~~/g, '$1')
      .replace(/`([^`]+)`/g, '$1')
      .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
      // A line left with nothing but marker characters (`****`, `---`) carries no text.
      .replace(/^[\s*_~`>#-]+$/, '')
      .trim()
  )
}

export function getThinkingPreview(content: string): { previewLine: string; lineCount: number } {
  const lines = content.split('\n')
  const firstFilled = lines.find((line) => stripInlineMarkdown(line).length > 0) ?? ''
  return {
    previewLine: stripInlineMarkdown(firstFilled).slice(0, THINKING_PREVIEW_CHAR_CAP),
    lineCount: lines.length,
  }
}
