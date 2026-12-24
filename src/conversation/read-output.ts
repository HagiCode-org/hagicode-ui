/**
 * Utility module for parsing Read tool output from tool execution results.
 * Extracts structured output fields (filePath, content, numLines, startLine, totalLines) from raw results.
 */

import { detectLanguage } from './file-language.js'
import { formatStructuredValue } from './tool-format.js'
import { countLines } from './tool-format.js'
import type { ToolResultImage } from './tool-types.js'
import { toDisplayString } from '../display-text.js'

/**
 * Extracted output fields from a Read tool result.
 */
export interface ExtractedReadOutput {
  /** Inline image when the file that was read is an image; set by the caller from the typed output, not parsed here */
  image?: ToolResultImage
  /** Path to the file that was read */
  filePath?: string
  /** Content of the file */
  content?: string
  /** Number of lines returned in this result */
  numLines?: number
  /** Starting line number (1-indexed) */
  startLine?: number
  /** Total number of lines in the file */
  totalLines?: number
  /** Error message if the read failed */
  error?: string
  /** Calculated file size in human-readable format */
  fileSize?: string
  /** Detected programming language */
  language?: string
  /** Raw file size in bytes */
  fileSizeBytes?: number
}

/**
 * Parses a Read tool result and extracts structured output fields.
 * Handles various result formats (string JSON, objects, primitive types).
 *
 * @param result - The raw result from a Read tool execution
 * @param filePath - Optional file path from input (used as fallback)
 * @returns ExtractedReadOutput with parsed fields
 *
 * @example
 * ```ts
 * const result = {
 *   ToolUseResult: {
 *     file: {
 *       filePath: "/path/to/file.ts",
 *       content: "export function foo() {}",
 *       numLines: 10,
 *       startLine: 1,
 *       totalLines: 100
 *     }
 *   }
 * };
 * const parsed = parseReadOutput(result);
 * // { filePath: "/path/to/file.ts", content: "export function foo() {}", numLines: 10, ... }
 * ```
 */
/** Dimensions and byte size a Read payload reports for its file (the file object's fields, never the image data). */
export interface ImageDetails {
  width?: number
  height?: number
  sizeBytes?: number
}

const positiveNumber = (value: unknown): number | undefined => (typeof value === 'number' && Number.isFinite(value) && value > 0 ? value : undefined)

/**
 * Reads the image details of a Read payload given as an object, or as the JSON text of one (with or without the
 * `ToolUseResult` envelope). Used with the typed output's structured payload or its text.
 */
export function readImageDetails(result: unknown): ImageDetails {
  let root: unknown = result
  if (typeof root === 'string') {
    try {
      root = JSON.parse(root)
    } catch {
      return {}
    }
  }
  if (!root || typeof root !== 'object' || Array.isArray(root)) {
    return {}
  }
  const record = root as Record<string, unknown>
  const payload = (record.ToolUseResult && typeof record.ToolUseResult === 'object' ? record.ToolUseResult : record) as Record<string, unknown>
  const file = payload.file && typeof payload.file === 'object' ? (payload.file as Record<string, unknown>) : undefined
  if (!file) {
    return {}
  }
  const dimensions = file.dimensions && typeof file.dimensions === 'object' ? (file.dimensions as Record<string, unknown>) : {}
  return {
    width: positiveNumber(dimensions.displayWidth) ?? positiveNumber(dimensions.originalWidth),
    height: positiveNumber(dimensions.displayHeight) ?? positiveNumber(dimensions.originalHeight),
    sizeBytes: positiveNumber(file.originalSize),
  }
}

export function parseReadOutput(result: unknown, filePath?: string): ExtractedReadOutput {
  const extracted: ExtractedReadOutput = {}

  // Handle null/undefined results
  if (result === null || result === undefined) {
    return { error: 'No result available' }
  }

  // Handle string result - try to parse as JSON
  if (typeof result === 'string') {
    if (result.trim() === '') {
      return { error: 'Empty result' }
    }

    try {
      const parsed = JSON.parse(result)
      return parseStructuredReadOutput(parsed, filePath)
    } catch {
      // Not JSON, treat as plain text content
      extracted.content = result
      extracted.numLines = countLines(result)
      extracted.fileSizeBytes = result.length * 2 // UTF-16: 2 bytes per character
      extracted.fileSize = formatFileSize(extracted.fileSizeBytes)
      if (filePath) {
        extracted.filePath = filePath
        extracted.language = detectLanguage(filePath)
      }
      return extracted
    }
  }

  // Handle object result - extract known fields
  if (typeof result === 'object') {
    return parseStructuredReadOutput(result as Record<string, unknown>, filePath)
  }

  // Handle primitive types (number, boolean, etc.)
  const text = toDisplayString(result)
  return {
    content: text,
    numLines: 1,
    fileSizeBytes: text.length * 2,
    fileSize: formatFileSize(text.length * 2),
  }
}

/**
 * Parses a structured object result from Read tool and extracts known fields.
 * Handles nested structures like ToolUseResult.file, and the same payload without the ToolUseResult envelope.
 *
 * @param obj - The parsed object to extract fields from
 * @param inputFilePath - Optional file path from input (used as fallback)
 * @returns ExtractedReadOutput with extracted fields
 */
function parseStructuredReadOutput(obj: Record<string, unknown>, inputFilePath?: string): ExtractedReadOutput {
  const extracted: ExtractedReadOutput = {}

  // First, check for nested ToolUseResult.file structure (common in this codebase), then for the same
  // payload delivered without the envelope.
  // Structure: { ToolUseResult: { type, file: { filePath, content, ... } }, ... } or { type, file: { ... } }
  const toolUseResult = obj.ToolUseResult && typeof obj.ToolUseResult === 'object' ? (obj.ToolUseResult as Record<string, unknown>) : undefined
  const fileObj = (toolUseResult?.file ?? obj.file) as Record<string, unknown> | undefined

  // If we have ToolUseResult.file, extract from there
  if (fileObj && typeof fileObj === 'object') {
    extracted.filePath = extractStringField(fileObj, ['filePath', 'path'])
    extracted.content = extractStringField(fileObj, ['content'])
    extracted.numLines = extractNumericField(fileObj, ['numLines'])
    extracted.startLine = extractNumericField(fileObj, ['startLine'])
    extracted.totalLines = extractNumericField(fileObj, ['totalLines'])
  } else {
    // Try to extract fields directly from the result object
    extracted.filePath = extractStringField(obj, ['filePath', 'path', 'file_path'])
    extracted.content = extractStringField(obj, ['content', 'result', 'data'])
    extracted.numLines = extractNumericField(obj, ['numLines', 'num_lines', 'lineCount'])
    extracted.startLine = extractNumericField(obj, ['startLine', 'start_line', 'offset'])
    extracted.totalLines = extractNumericField(obj, ['totalLines', 'total_lines', 'total'])
  }

  // Use input file path as fallback if not found in result
  if (!extracted.filePath && inputFilePath) {
    extracted.filePath = inputFilePath
  }

  // Calculate derived fields
  if (extracted.content) {
    // Calculate line count from content if not provided
    if (!extracted.numLines) {
      extracted.numLines = countLines(extracted.content)
    }

    // Calculate file size
    extracted.fileSizeBytes = extracted.content.length * 2 // UTF-16: 2 bytes per character
    extracted.fileSize = formatFileSize(extracted.fileSizeBytes)
  }

  // Detect language from file path
  if (extracted.filePath) {
    extracted.language = detectLanguage(extracted.filePath)
  }

  // Check for error fields
  const errorKeys = ['error', 'errorMessage', 'error_message', 'Error']
  const error = extractStringField(obj, errorKeys) ?? (toolUseResult ? extractStringField(toolUseResult, errorKeys) : undefined)
  if (error) {
    extracted.error = error
  }

  return extracted
}

/**
 * Extracts a string field from an object, trying multiple possible key names.
 *
 * @param obj - The object to extract from
 * @param possibleKeys - Array of possible key names to try, in order of preference
 * @returns The string value or undefined if none found
 */
function extractStringField(obj: Record<string, unknown>, possibleKeys: string[]): string | undefined {
  for (const key of possibleKeys) {
    const value = obj[key]
    if (typeof value === 'string') {
      return value
    }
    // Also accept non-string values that can be converted
    if (value !== undefined && value !== null) {
      return formatStructuredValue(value)
    }
  }
  return undefined
}

/**
 * Extracts a numeric field from an object, trying multiple possible key names.
 *
 * @param obj - The object to extract from
 * @param possibleKeys - Array of possible key names to try, in order of preference
 * @returns The numeric value or undefined if none found
 */
function extractNumericField(obj: Record<string, unknown>, possibleKeys: string[]): number | undefined {
  for (const key of possibleKeys) {
    const value = obj[key]
    if (typeof value === 'number') {
      return value
    }
    // Also accept string representations of numbers
    if (typeof value === 'string') {
      const parsed = parseInt(value, 10)
      if (!isNaN(parsed)) {
        return parsed
      }
    }
  }
  return undefined
}

/**
 * Formats file size in bytes to human-readable format.
 *
 * @param bytes - File size in bytes
 * @returns Formatted file size string (e.g., "1.5 KB", "2 MB")
 */
function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 B'

  const units = ['B', 'KB', 'MB', 'GB']
  const k = 1024
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  const size = bytes / Math.pow(k, i)

  return `${size.toFixed(i === 0 ? 0 : 1)} ${units[i]}`
}

/**
 * Gets a formatted line range string for display.
 *
 * @param startLine - Starting line number
 * @param numLines - Number of lines
 * @param totalLines - Total lines in file
 * @returns Formatted line range string (e.g., "Lines 1-100/500")
 */
export function formatLineRange(startLine?: number, numLines?: number, totalLines?: number): string | undefined {
  if (startLine === undefined && numLines === undefined) {
    return undefined
  }

  const start = startLine ?? 1
  const end = numLines !== undefined ? start + numLines - 1 : start
  const total = totalLines ?? end

  return `Lines ${start}-${end}/${total}`
}

/**
 * Checks if a read output represents an error state.
 *
 * @param output - The extracted read output
 * @returns true if the output indicates an error
 */
export function isReadError(output: ExtractedReadOutput): boolean {
  return !!output.error
}

/**
 * Gets a human-readable status label for a read operation.
 *
 * @param output - The extracted read output
 * @returns Status label string
 */
export function getReadStatusLabel(output: ExtractedReadOutput): string {
  if (output.error) {
    return `Failed: ${output.error}`
  }
  if (output.content === undefined && !output.image) {
    return 'No content'
  }
  return 'File read successfully'
}
