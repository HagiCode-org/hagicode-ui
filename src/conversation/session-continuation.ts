import { createContext, useContext, type ComponentType, type ReactNode } from 'react'

/** One repository of a continuation scope. Structurally identical to the app's mapper type (services/grpc/mappers/sessionContinuation). */
export interface ContinuationScopeRepository {
  path: string
  name: string
  /** True when the server could not find the repository any more. */
  missing: boolean
  /** Owning project of a repository that belongs to another project than the session's. */
  projectId?: string
}

export interface ContinuationScopeVault {
  id: string
  name: string
  missing: boolean
}

/** Structurally identical to the app's mapper type (services/grpc/mappers/sessionContinuation). */
export interface ContinuationScope {
  repositories: ContinuationScopeRepository[]
  vaults: ContinuationScopeVault[]
  /** The session's own project was selected with All: every repository in it. Its project-root row is not listed in `repositories`. */
  allRepositories?: boolean
  /** The session was created with All projects: every other project with all its repositories. Those projects are not listed. */
  allProjects?: boolean
}

/** Where a continuation goes: a new proposal, a new normal session, or a HagiTask preset that accepts continuation text. */
export type ContinuationDestination =
  | { kind: 'proposal' }
  /** `textFieldOutput` is the normal-session preset's marked field when the caller already knows it; the drawer looks it up otherwise. */
  | { kind: 'session'; textFieldOutput?: string }
  | { kind: 'preset'; presetId: string; textFieldOutput?: string }

export type ContinuationTarget = 'proposal' | 'session' | 'preset'

/** What the layout needs to open the chosen drawer. `id` only grows, so a consumer applies each request once. */
export interface ContinuationRequest {
  id: number
  target: ContinuationTarget
  presetId?: string
  textFieldOutput?: string
  projectId: string
  title: string
  text: string
  outcome: 'ready' | 'fallback'
  editScope: ContinuationScope
  referenceScope: ContinuationScope
}

/** The source session's scope, handed to a drawer once. `requestId` is the request it belongs to, so the drawer applies it once. */
export interface ContinuationScopePrefill {
  requestId: number
  editScope: ContinuationScope
  referenceScope: ContinuationScope
}

/** Provided by the main layout: where a finished continuation is handed to. Without it no continuation entry is offered. */
export interface ContinuationRequestSink {
  submit: (request: ContinuationRequest) => void
}

export const ContinuationRequestSinkContext = createContext<ContinuationRequestSink | null>(null)

/**
 * How one `start` ended. `done` handed the summary to the layout (`outcome` is `fallback` when the server sent guidance text instead of a summary); `failed` carries the message to show; `cancelled` means
 * the user stopped it and the summary was thrown away; `ignored` means another request was already running.
 */
export type ContinuationStartResult = { status: 'done'; outcome: 'ready' | 'fallback' } | { status: 'cancelled' } | { status: 'ignored' } | { status: 'failed'; message: string }

/** What an entry (session header, Next Step footer) needs: start a continuation, stop it, and know whether one is running. */
export interface SessionContinuationControl {
  /** Ignored while a request is running. `nextSteps` are the selected Next Step lines, in list order. */
  start: (destination: ContinuationDestination, nextSteps?: readonly string[]) => Promise<ContinuationStartResult>
  /** Aborts the running request, if any. Its summary is dropped: nothing is handed to the layout and no error is shown. */
  cancel: () => void
  loading: boolean
}

/** Provided by the live session panel only, so read-only views of a transcript have no continuation entry. */
export const SessionContinuationContext = createContext<SessionContinuationControl | null>(null)

export function useSessionContinuationControl(): SessionContinuationControl | null {
  return useContext(SessionContinuationContext)
}

export function targetKindOf(destination: ContinuationDestination): 'proposal' | 'session' | 'hagitask' {
  return destination.kind === 'preset' ? 'hagitask' : destination.kind
}

/** Props of the destination dialog the Next Step footer opens. Same shape as the app's `ContinuationDestinationDialog`. */
export interface ContinuationDestinationDialogProps {
  /** The control that opens the dialog. It is rendered as the trigger itself. */
  children: ReactNode
  continuation: SessionContinuationControl
  /** Read when the dialog opens: the Next Step lines selected at that moment. */
  getNextSteps?: () => readonly string[] | undefined
  disabled?: boolean
}

export type ContinuationDestinationDialogComponent = ComponentType<ContinuationDestinationDialogProps>

/**
 * The destination dialog, supplied by the app next to `SessionContinuationContext`. The Next Step footer needs it to
 * offer a continuation: without it the footer is not rendered, so the markdown still works and nothing throws.
 */
export const ContinuationDestinationDialogContext = createContext<ContinuationDestinationDialogComponent | null>(null)

export function useContinuationDestinationDialog(): ContinuationDestinationDialogComponent | null {
  return useContext(ContinuationDestinationDialogContext)
}
