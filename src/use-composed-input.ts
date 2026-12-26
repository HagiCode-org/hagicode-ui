import * as React from 'react'

/**
 * Return type for useComposedInput Hook
 *
 * @remarks
 * This Hook provides state management for IME (Input Method Editor) composition events,
 * which are essential for proper handling of Chinese input methods including mobile speech input.
 *
 * @example
 * ```tsx
 * const { isComposing, isProtected, handleCompositionStart, handleCompositionEnd, cursorPosition } = useComposedInput();
 *
 * <textarea
 *   onCompositionStart={handleCompositionStart}
 *   onCompositionEnd={handleCompositionEnd}
 *   onChange={(e) => {
 *     cursorPosition.current = e.target.selectionStart;
 *     onChange(e);
 *   }}
 * />
 * ```
 */
export interface UseComposedInputReturn {
  /**
   * Whether an IME composition is currently active
   *
   * @remarks
   * This is `true` between `compositionstart` and `compositionend` events.
   * During this period, the user is actively composing text using an input method
   * (e.g., speech input, pinyin, handwriting).
   */
  isComposing: boolean

  /**
   * Whether external value updates should be blocked
   *
   * @remarks
   * This is `true` when `isComposing` is `true`. Use this to prevent external
   * state updates from overriding the user's active input.
   *
   * @example
   * ```tsx
   * useEffect(() => {
   *   if (editable && value !== prevValueRef.current && !isProtected) {
   *     setLocalContent(value); // Only update when not composing
   *     prevValueRef.current = value;
   *   }
   * }, [value, editable, isProtected]);
   * ```
   */
  isProtected: boolean

  /**
   * Handler for compositionstart event
   *
   * @remarks
   * Call this when `compositionstart` event fires on an input element.
   * This marks the beginning of an IME composition session.
   */
  handleCompositionStart: () => void

  /**
   * Handler for compositionend event
   *
   * @remarks
   * Call this when `compositionend` event fires on an input element.
   * This marks the end of an IME composition session.
   */
  handleCompositionEnd: () => void

  /**
   * Mutable ref for storing cursor position
   *
   * @remarks
   * Use this to track and restore cursor position across re-renders.
   * Update this ref in the `onChange` handler and restore cursor position
   * after value updates to prevent cursor jumping.
   */
  cursorPosition: React.MutableRefObject<number>
}

/**
 * Hook for managing IME composition state in text inputs
 *
 * @remarks
 * This Hook provides state management for proper handling of IME (Input Method Editor)
 * composition events, which are essential for Chinese input methods including mobile
 * speech input, pinyin input, and handwriting recognition.
 *
 * ## Problem
 *
 * Without proper composition event handling:
 * - External state updates can interrupt active IME composition
 * - Text can become corrupted or deleted during input
 * - Cursor position can jump unexpectedly
 *
 * ## Solution
 *
 * This Hook provides:
 * - `isComposing` state to track when IME is active
 * - `isProtected` state to block external updates during composition
 * - Event handlers for compositionstart/compositionend
 * - Cursor position tracking for preservation across re-renders
 *
 * ## Usage
 *
 * ```tsx
 * import { useComposedInput } from '@hagicode/ui/use-composed-input';
 *
 * function MyComponent() {
 *   const { isComposing, isProtected, handleCompositionStart, handleCompositionEnd, cursorPosition } = useComposedInput();
 *
 *   return (
 *     <Textarea
 *       onCompositionStart={handleCompositionStart}
 *       onCompositionEnd={handleCompositionEnd}
 *       onChange={(e) => {
 *         cursorPosition.current = e.target.selectionStart;
 *         onChange(e);
 *       }}
 *     />
 *   );
 * }
 * ```
 *
 * @returns Object containing composition state and handlers
 */
export function useComposedInput(): UseComposedInputReturn {
  const [isComposing, setIsComposing] = React.useState(false)
  const cursorPosition = React.useRef(0)

  const handleCompositionStart = React.useCallback(() => {
    setIsComposing(true)
  }, [])

  const handleCompositionEnd = React.useCallback(() => {
    setIsComposing(false)
  }, [])

  // isProtected is derived from isComposing - it's true when composing
  // This is used to block external value updates during composition
  const isProtected = isComposing

  return {
    isComposing,
    isProtected,
    handleCompositionStart,
    handleCompositionEnd,
    cursorPosition,
  }
}
