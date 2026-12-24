import { useState } from 'react'
import { describeAgentWorkChange, type AgentWorkMotion } from './agent-work-model.js'

/**
 * The one-shot motion for a status that is being watched. Nothing plays for the status a component mounts
 * with (opening the panel must not replay old news) unless `arrivedLive` says it only just appeared; after
 * that every change of status earns the motion `describeAgentWorkChange` names, and it stays until the next
 * change, so a re-render never restarts it.
 *
 * The state is adjusted while rendering (the documented way to react to a changed prop), not in an effect, so
 * the new status and its motion are committed together and the animation starts with the status.
 */
export const useAgentWorkMotion = (status: string, arrivedLive = false): AgentWorkMotion | null => {
  const [watched, setWatched] = useState<{ status: string; motion: AgentWorkMotion | null }>(() => ({
    status,
    motion: arrivedLive ? describeAgentWorkChange(null, status) : null,
  }))

  if (watched.status !== status) {
    const next = { status, motion: describeAgentWorkChange(watched.status, status) }
    setWatched(next)
    return next.motion
  }
  return watched.motion
}
