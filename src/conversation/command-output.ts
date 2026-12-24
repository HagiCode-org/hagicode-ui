/**
 * Utility module for parsing command output from tool execution results.
 * Extracts structured output fields (stdout, stderr, exitCode, metadata) from raw results.
 */

import { formatStructuredValue } from './tool-format.js'
import { toDisplayString } from '../display-text.js'

/**
 * Extracted output fields from a command execution result.
 */
export interface ExtractedOutput {
  /** Standard output from command execution */
  stdout?: string
  /** Standard error output */
  stderr?: string
  /** Command exit status code (0 = success, non-zero = error) */
  exitCode?: number
  /** Combined output for display when individual fields aren't available */
  combinedOutput?: string
  /** Additional metadata about the command execution */
  metadata?: {
    /** Execution duration in milliseconds */
    duration?: number
    /** Working directory where command was executed */
    workingDirectory?: string
  }
}

/**
 * Parses a command execution result and extracts structured output fields.
 * Handles various result formats (string JSON, objects, primitive types).
 *
 * @param result - The raw result from a tool execution
 * @returns ExtractedOutput with parsed fields
 *
 * @example
 * ```ts
 * const result = { stdout: "Hello", stderr: "", exit_code: 0 };
 * const parsed = parseCommandOutput(result);
 * // { stdout: "Hello", stderr: "", exitCode: 0 }
 * ```
 */
export function parseCommandOutput(result: unknown): ExtractedOutput {
  // Handle null/undefined results
  if (result === null || result === undefined) {
    return { combinedOutput: '' }
  }

  // Handle string result - try to parse as JSON
  if (typeof result === 'string') {
    // Empty string
    if (result.trim() === '') {
      return { combinedOutput: '' }
    }

    try {
      const parsed = JSON.parse(result)
      return parseStructuredOutput(parsed)
    } catch {
      // Not JSON, treat as plain text output
      return { combinedOutput: result, stdout: result }
    }
  }

  // Handle object result - extract known fields
  if (typeof result === 'object') {
    return parseStructuredOutput(result as Record<string, unknown>)
  }

  // Handle primitive types (number, boolean, etc.)
  return { combinedOutput: toDisplayString(result) }
}

/**
 * Parses a structured object result and extracts known output fields.
 * Tries common field name variants for maximum compatibility.
 * Also handles nested structures like ToolUseResult.
 *
 * @param obj - The parsed object to extract fields from
 * @returns ExtractedOutput with extracted fields
 */
function parseStructuredOutput(obj: Record<string, unknown>): ExtractedOutput {
  const extracted: ExtractedOutput = {}

  // First, check for nested ToolUseResult structure (common in this codebase)
  // Structure: { ToolUseResult: { stdout, stderr, exit_code, ... }, ... }
  const toolUseResult = obj.ToolUseResult as Record<string, unknown> | undefined
  const targetObj = toolUseResult && typeof toolUseResult === 'object' ? toolUseResult : obj

  // Try common field name variants for stdout
  extracted.stdout = extractStringField(targetObj, ['stdout', 'output', 'out', 'result', 'data'])

  // Try common field name variants for stderr
  extracted.stderr = extractStringField(targetObj, ['stderr', 'error', 'err', 'error_output'])

  // Try common field name variants for exit code
  extracted.exitCode = extractNumericField(targetObj, ['exit_code', 'exitCode', 'exit', 'status_code', 'statusCode'])

  // Extract metadata fields if present
  const duration = extractNumericField(targetObj, ['duration', 'elapsed', 'execution_time'])
  const workingDirectory = extractStringField(targetObj, ['cwd', 'working_directory', 'workingDirectory', 'path'])

  if (duration !== undefined || workingDirectory !== undefined) {
    extracted.metadata = {
      ...(duration !== undefined && { duration }),
      ...(workingDirectory !== undefined && { workingDirectory }),
    }
  }

  // Set combined output from stdout or entire object
  if (extracted.stdout) {
    extracted.combinedOutput = extracted.stdout
  } else {
    // If no stdout found, use the entire object as combined output
    // Skip internal/meta fields for cleaner display
    const displayObj = Object.entries(targetObj).reduce(
      (acc, [key, value]) => {
        if (
          ![
            'exit_code',
            'exitCode',
            'exit',
            'status_code',
            'statusCode',
            'duration',
            'elapsed',
            'execution_time',
            'cwd',
            'working_directory',
            'workingDirectory',
            'path',
            'start_time',
            'startTime',
            'end_time',
            'endTime',
            'timestamp',
            'time',
            'interrupted',
            'isImage',
            'cache_control',
          ].includes(key)
        ) {
          acc[key] = value
        }
        return acc
      },
      {} as Record<string, unknown>,
    )

    extracted.combinedOutput = Object.keys(displayObj).length > 0 ? JSON.stringify(displayObj, null, 2) : JSON.stringify(targetObj, null, 2)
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
    // Also accept non-string values that can be converted; objects and arrays become formatted JSON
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
 * Parses a tool call's output for display. When the structured payload has neither stdout nor stderr (an exit code
 * alone, as Codex reports it), the readable result text is the stdout, unless that text is a JSON object.
 *
 * @param parseSource - The structured payload, or the result text, the output is parsed from
 * @param readableText - The readable result text of the tool call
 * @returns The extracted output fields
 */
export function parseToolCommandOutput(parseSource: unknown, readableText: string): ExtractedOutput {
  const extracted = parseCommandOutput(parseSource)
  if (extracted.stdout || extracted.stderr || readableText.trim() === '' || isJsonObjectText(readableText)) {
    return extracted
  }
  return { ...extracted, stdout: readableText, combinedOutput: readableText }
}

function isJsonObjectText(text: string): boolean {
  try {
    const parsed: unknown = JSON.parse(text)
    return parsed !== null && typeof parsed === 'object'
  } catch {
    return false
  }
}

/**
 * Checks if an exit code represents success (0) or error (non-zero).
 *
 * @param exitCode - The exit code to check
 * @returns true if exit code indicates success
 */
export function isExitCodeSuccess(exitCode?: number): boolean {
  return exitCode === 0 || exitCode === undefined
}

/**
 * Gets a human-readable status label for an exit code.
 *
 * @param exitCode - The exit code to format
 * @returns Status label string
 */
export function getExitCodeLabel(exitCode?: number): string {
  if (exitCode === undefined) {
    return 'Unknown'
  }
  if (exitCode === 0) {
    return 'Success'
  }
  return `Error (${exitCode})`
}
