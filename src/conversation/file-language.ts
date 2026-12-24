/**
 * Utility for detecting programming languages from file extensions
 */

/**
 * Language mapping from file extension to display name
 * Maps to common syntax highlighter language identifiers
 */
const LANGUAGE_MAP: Record<string, string> = {
  // JavaScript/TypeScript
  js: 'javascript',
  jsx: 'javascript',
  ts: 'typescript',
  tsx: 'typescript',
  mjs: 'javascript',
  cjs: 'javascript',
  mts: 'typescript',
  cts: 'typescript',

  // C# / .NET
  cs: 'csharp',
  vb: 'vbnet',
  fs: 'fsharp',

  // Python
  py: 'python',
  pyi: 'python',
  pyw: 'python',

  // Web
  html: 'html',
  htm: 'html',
  xml: 'xml',
  css: 'css',
  scss: 'scss',
  sass: 'sass',
  less: 'less',

  // Config/Data
  json: 'json',
  jsonc: 'json',
  yaml: 'yaml',
  yml: 'yaml',
  toml: 'toml',
  ini: 'ini',
  conf: 'ini',
  config: 'ini',

  // Shell
  sh: 'bash',
  bash: 'bash',
  zsh: 'bash',
  fish: 'bash',
  ps1: 'powershell',

  // Markdown/Docs
  md: 'markdown',
  mdx: 'markdown',
  rst: 'markdown',

  // Other languages
  go: 'go',
  rs: 'rust',
  java: 'java',
  kt: 'kotlin',
  swift: 'swift',
  rb: 'ruby',
  php: 'php',
  cpp: 'cpp',
  cc: 'cpp',
  cxx: 'cpp',
  h: 'cpp',
  hpp: 'cpp',
  c: 'c',
  sql: 'sql',
  r: 'r',
  dart: 'dart',
  lua: 'lua',
  scala: 'scala',
  groovy: 'groovy',
  pl: 'perl',
  pm: 'perl',

  // Templates
  vue: 'vue',
  svelte: 'svelte',

  // Styles
  styl: 'stylus',

  // Build/config
  gradle: 'groovy',
  dockerfile: 'dockerfile',
}

/**
 * Detect programming language from file path
 * @param filePath - File path to extract extension from
 * @returns Detected language identifier (defaults to 'text')
 */
export function detectLanguage(filePath: string): string {
  if (!filePath) return 'text'

  // Extract extension from path
  const parts = filePath.split('.')
  if (parts.length < 2) return 'text'

  const ext = parts.pop()?.toLowerCase()
  if (!ext) return 'text'

  // Check for special cases (e.g., "Dockerfile" at end)
  // Only the last path segment counts, so 'docker/Dockerfile.dev' is read the same as 'Dockerfile.dev'.
  const fileName = parts[parts.length - 1]?.split(/[\\/]/).pop()?.toLowerCase()
  if (fileName === 'dockerfile' || fileName === 'dockerfile.') {
    return 'dockerfile'
  }

  // Look up in language map
  return LANGUAGE_MAP[ext] || 'text'
}

/**
 * Check if a file extension indicates a binary file
 * @param filePath - File path to check
 * @returns true if the file is likely binary
 */
export function isBinaryFile(filePath: string): boolean {
  if (!filePath) return false

  const ext = filePath.split('.').pop()?.toLowerCase() || ''
  const binaryExtensions = [
    'exe',
    'dll',
    'so',
    'dylib',
    'bin',
    'obj',
    'o',
    'png',
    'jpg',
    'jpeg',
    'gif',
    'bmp',
    'ico',
    'webp',
    'pdf',
    'doc',
    'docx',
    'xls',
    'xlsx',
    'ppt',
    'pptx',
    'zip',
    'tar',
    'gz',
    'rar',
    '7z',
    'mp3',
    'mp4',
    'avi',
    'mov',
    'wav',
    'ttf',
    'otf',
    'woff',
    'woff2',
    'eot',
  ]

  return binaryExtensions.includes(ext)
}

/**
 * Get file icon emoji based on file type
 * @param filePath - File path to get icon for
 * @returns Emoji icon representing the file type
 */
export function getFileIcon(filePath: string): string {
  const ext = filePath.split('.').pop()?.toLowerCase() || ''

  const iconMap: Record<string, string> = {
    js: '📜',
    jsx: '⚛️',
    ts: '📘',
    tsx: '⚛️',
    cs: '💠',
    py: '🐍',
    html: '🌐',
    css: '🎨',
    json: '📋',
    yaml: '📋',
    yml: '📋',
    md: '📝',
    sh: '💻',
    sql: '🗃️',
  }

  return iconMap[ext] || '📄'
}
