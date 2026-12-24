/** The server operating system, as the path parser needs it. Same union as the web app's ServerPlatformContext. */
export type ServerPlatform = 'windows' | 'macos' | 'linux' | 'unknown'

export type LocalPathSegment = { type: 'text'; value: string } | { type: 'local-path'; rawPath: string; displayText: string; pathKind: 'file' | 'folder' }

export type LocalPathMatch = Extract<LocalPathSegment, { type: 'local-path' }>

export interface LocalPathParseOptions {
  /** Server operating system. Decides which absolute-path family is recognized. */
  platform?: ServerPlatform
}

const KNOWN_RELATIVE_PATH_ROOTS = new Set(['openspec', 'repos', 'specs', 'src', 'docs', 'apps', 'packages', 'indexGenerator', 'web', 'deployment', 'manifests', 'nukeBuild'])

const KNOWN_FILE_BASENAMES = new Set(['proposal.md', 'design.md', 'tasks.md', 'dockerfile', 'makefile', 'readme', 'readme.md', 'license', 'license.md'])

// Candidate bodies stop at whitespace, brackets, quotes, CJK and fullwidth punctuation, curly quotes and the ellipsis.
const LOCAL_PATH_PATTERN =
  /(?:file:\/\/[^\s<>()[\]{}"'`\u3000-\u303F\uFF00-\uFFEF\u2018-\u201F\u2026]+|[A-Za-z]:[\\/][^\s<>()[\]{}"'`\u3000-\u303F\uFF00-\uFFEF\u2018-\u201F\u2026]+|\/[A-Za-z0-9._~-][^\s<>()[\]{}"'`\u3000-\u303F\uFF00-\uFFEF\u2018-\u201F\u2026]*|(?:openspec|repos|specs|src|docs|apps|packages|indexGenerator|web|deployment|manifests|nukeBuild)[\\/][\p{L}\p{N}._~/\\-]+|(?:proposal|design|tasks)\.md)(?:#L\d+(?:-L?\d+)?|(?::\d+){1,2})?/giu
const CJK_PUNCTUATION_PATTERN = /[\u3000-\u303F\uFF00-\uFFEF\u2018-\u201F\u2026]/
const TRAILING_PUNCTUATION = new Set(['.', ',', ';', ':', '!', '?', ')', ']', '}', '>'])
const LINE_SUFFIX_PATTERN = /(?::\d+(?::\d+)?|#L\d+(?:-L?\d+)?)$/
// Markdown link targets arrive with their backslashes percent-encoded, so %5C and %2F count as separators.
const WINDOWS_DRIVE_PATTERN = /^[A-Za-z]:(?:[\\/]|%5C|%2F)/i
const FILE_URL_WINDOWS_DRIVE_PATTERN = /^file:\/\/\/?[A-Za-z]:[\\/]/i
const URL_SCHEME_PATTERN = /^[A-Za-z][A-Za-z\d+.-]*:/

type LocalPathFamily = 'posix' | 'windows' | 'relative'

export function parseConversationLocalPathText(text: string, options: LocalPathParseOptions = {}): LocalPathSegment[] {
  if (!text) {
    return [{ type: 'text', value: text }]
  }

  const platform = options.platform ?? 'unknown'
  const segments: LocalPathSegment[] = []
  let cursor = 0

  for (const match of text.matchAll(LOCAL_PATH_PATTERN)) {
    const candidate = match[0]
    const matchIndex = match.index ?? -1
    if (matchIndex < 0 || !isValidLocalPathBoundary(text, matchIndex, candidate.length)) {
      continue
    }

    const trimmedCandidate = trimTrailingCandidatePunctuation(candidate)
    const localPath = createLocalPathMatch(trimmedCandidate, platform)
    if (!localPath) {
      continue
    }

    const trimmedLength = trimmedCandidate.length
    if (cursor < matchIndex) {
      segments.push({ type: 'text', value: text.slice(cursor, matchIndex) })
    }

    segments.push(localPath)

    cursor = matchIndex + trimmedLength
    if (trimmedLength < candidate.length) {
      segments.push({
        type: 'text',
        value: candidate.slice(trimmedLength),
      })
      cursor = matchIndex + candidate.length
    }
  }

  if (segments.length === 0) {
    return [{ type: 'text', value: text }]
  }

  if (cursor < text.length) {
    segments.push({ type: 'text', value: text.slice(cursor) })
  }

  return mergeAdjacentTextSegments(segments)
}

/** Returns the path when the whole string is exactly one local path, otherwise null. */
export function parseWholeLocalPathText(text: string, options: LocalPathParseOptions = {}): LocalPathMatch | null {
  const segments = parseConversationLocalPathText(text, options)
  const onlySegment = segments[0]
  if (segments.length !== 1 || onlySegment?.type !== 'local-path') {
    return null
  }

  return onlySegment
}

/** Returns the path a Markdown link points at when that target is a local path, otherwise null. */
export function parseLocalPathLinkTarget(href: string | null | undefined, options: LocalPathParseOptions = {}): LocalPathMatch | null {
  const target = href?.trim() ?? ''
  if (!target || target.startsWith('#')) {
    return null
  }

  if (URL_SCHEME_PATTERN.test(target) && !WINDOWS_DRIVE_PATTERN.test(target) && !/^file:/i.test(target)) {
    return null
  }

  // The raw target first: a file URL keeps its escapes for normalizeLocalPathSource. The decoded form
  // covers a relative or drive target whose backslashes Markdown percent-encoded.
  return parseWholeLocalPathText(target, options) ?? parseWholeLocalPathText(safeDecodeUriComponent(target), options)
}

export function isWindowsDrivePath(value?: string | null): boolean {
  return WINDOWS_DRIVE_PATTERN.test(value?.trim() ?? '')
}

export function inferLocalPathKind(rawPath: string): 'file' | 'folder' {
  const normalizedPath = stripFileProtocol(rawPath)
  if (/[\\/]$/.test(normalizedPath)) {
    return 'folder'
  }

  const parts = normalizedPath.split(/[\\/]/).filter(Boolean)
  const basename = (parts.at(-1) ?? normalizedPath).toLowerCase()
  if (KNOWN_FILE_BASENAMES.has(basename) || basename.includes('.')) {
    return 'file'
  }

  return 'folder'
}

function createLocalPathMatch(candidate: string, platform: ServerPlatform): LocalPathMatch | null {
  const pathWithoutSuffix = candidate.replace(LINE_SUFFIX_PATTERN, '')
  if (!isSupportedLocalPathCandidate(pathWithoutSuffix, platform)) {
    return null
  }

  const rawPath = normalizeLocalPathSource(pathWithoutSuffix)
  return {
    type: 'local-path',
    rawPath,
    displayText: candidate,
    pathKind: inferLocalPathKind(rawPath),
  }
}

function mergeAdjacentTextSegments(segments: LocalPathSegment[]): LocalPathSegment[] {
  return segments.reduce<LocalPathSegment[]>((accumulator, segment) => {
    if (segment.type !== 'text') {
      accumulator.push(segment)
      return accumulator
    }

    const previous = accumulator.at(-1)
    if (previous?.type === 'text') {
      previous.value += segment.value
      return accumulator
    }

    accumulator.push(segment)
    return accumulator
  }, [])
}

function trimTrailingCandidatePunctuation(candidate: string): string {
  let endIndex = candidate.length
  while (endIndex > 0 && TRAILING_PUNCTUATION.has(candidate[endIndex - 1] ?? '')) {
    endIndex -= 1
  }

  return candidate.slice(0, endIndex)
}

function isValidLocalPathBoundary(source: string, startIndex: number, length: number): boolean {
  const before = startIndex > 0 ? source[startIndex - 1] : ''
  const after = source[startIndex + length] ?? ''

  const hasValidBefore = !before || /[\s([{>"']/.test(before) || CJK_PUNCTUATION_PATTERN.test(before)
  const hasValidAfter = !after || /[\s)\]}>.,;:!?"']/.test(after) || CJK_PUNCTUATION_PATTERN.test(after)
  return hasValidBefore && hasValidAfter
}

function isSupportedLocalPathCandidate(path: string, platform: ServerPlatform): boolean {
  if (!path || path.startsWith('//') || /^https?:\/\//i.test(path)) {
    return false
  }

  const family = getLocalPathFamily(path)
  if (!isLocalPathFamilyAllowed(family, platform)) {
    return false
  }

  if (family === 'relative') {
    return isKnownRelativePath(path)
  }

  return path.length > 1
}

function getLocalPathFamily(path: string): LocalPathFamily {
  if (FILE_URL_WINDOWS_DRIVE_PATTERN.test(path) || WINDOWS_DRIVE_PATTERN.test(path)) {
    return 'windows'
  }

  if (/^file:\/\//i.test(path) || path.startsWith('/')) {
    return 'posix'
  }

  return 'relative'
}

// Linux and macOS servers print `/`-leading paths; Windows servers print drive paths.
// Relative paths are recognized on every platform, and an unknown platform accepts both families.
function isLocalPathFamilyAllowed(family: LocalPathFamily, platform: ServerPlatform): boolean {
  if (platform === 'unknown' || family === 'relative') {
    return true
  }

  return platform === 'windows' ? family === 'windows' : family === 'posix'
}

function isKnownRelativePath(path: string): boolean {
  const root = path.split(/[\\/]/, 1)[0] ?? ''
  return (path.length > root.length && KNOWN_RELATIVE_PATH_ROOTS.has(root)) || KNOWN_FILE_BASENAMES.has(path.toLowerCase())
}

// A file:// target is sent to the launch API as a file-system path: scheme stripped,
// percent-decoded (a malformed escape keeps the raw text) and `/C:/x` turned into `C:/x`.
function normalizeLocalPathSource(path: string): string {
  if (!/^file:\/\//i.test(path)) {
    return path
  }

  const decoded = safeDecodeUriComponent(path.replace(/^file:\/\//i, ''))
  return decoded.replace(/^\/([A-Za-z]:[\\/])/, '$1')
}

function safeDecodeUriComponent(value: string): string {
  try {
    return decodeURIComponent(value)
  } catch {
    return value
  }
}

function stripFileProtocol(rawPath: string): string {
  return rawPath.replace(/^file:\/\//i, '')
}
