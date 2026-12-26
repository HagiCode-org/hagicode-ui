import { useState } from 'react'
import { Button } from '../button.js'
import { useUiLocale, useUiText } from '../ui-text.js'

/** The quota state of a session, as the server reports it. */
export interface QuotaNotificationState {
  /** `Inactive`, `Active`, `Warning`, `PauseGrace`, `Suspended` or `NotInEffect`. */
  state: string
  profileId?: string | null
  reason?: string | null
  resetAtUtc?: string | null
  pendingNotification?: {
    kind: string
    message: string
    remainingPercent?: number | null
    resetAtUtc?: string | null
  } | null
}

export interface QuotaProfileChoice {
  id: string
  name: string
}

export interface QuotaNotificationCardProps<P extends QuotaProfileChoice = QuotaProfileChoice> {
  quotaState?: QuotaNotificationState | null
  /** The profiles to switch to. The one in use is left out. */
  profiles?: readonly P[]
  /** Called when the profile list opens or closes, for an app that loads the profiles on demand. */
  onPickingProfileChange?: (picking: boolean) => void
  /** The name a profile button shows. Default: `profile.name`. */
  getProfileName?: (profile: P) => string
  /** An override is being applied. */
  busy?: boolean
  onContinueThisWindow?: () => void
  onSwitchProfile?: (profileId: string) => void
  onRemoveProfile?: () => void
}

/**
 * The system-originated quota notice of a session, with the three overrides in place. It never counts as a user correction.
 *
 * Text: `UiTextProvider`; the reset time is formatted in its locale.
 */
export function QuotaNotificationCard<P extends QuotaProfileChoice = QuotaProfileChoice>({
  quotaState,
  profiles = [],
  onPickingProfileChange,
  getProfileName = (profile) => profile.name,
  busy = false,
  onContinueThisWindow,
  onSwitchProfile,
  onRemoveProfile,
}: QuotaNotificationCardProps<P>) {
  const t = useUiText()
  const locale = useUiLocale()
  const [pickingProfile, setPickingProfile] = useState(false)
  const pickProfile = (picking: boolean) => {
    setPickingProfile(picking)
    onPickingProfileChange?.(picking)
  }

  if (!quotaState || (!quotaState.pendingNotification && quotaState.state !== 'PauseGrace' && quotaState.state !== 'Suspended' && quotaState.state !== 'NotInEffect')) {
    return null
  }

  const notice = quotaState.pendingNotification
  const resetAt = notice?.resetAtUtc ?? quotaState.resetAtUtc
  const unsupported = quotaState.state === 'NotInEffect'

  // The wording follows the state; the server's English message is only the fallback for a state not named here.
  const stateCopy =
    quotaState.state === 'Suspended'
      ? {
          title: t('quotaProfile.notice.suspended'),
          body: t('quotaProfile.notice.suspendedBody'),
        }
      : quotaState.state === 'PauseGrace'
        ? {
            title: t('quotaProfile.notice.pauseGrace'),
            body: t('quotaProfile.notice.pauseGraceBody'),
          }
        : unsupported
          ? {
              title: t('quotaProfile.notice.notInEffect'),
              body: t('quotaProfile.notice.notInEffectBody'),
            }
          : notice?.kind === 'warning'
            ? {
                title: t('quotaProfile.notice.warning'),
                body: t('quotaProfile.notice.warningBody'),
              }
            : { title: null, body: notice?.message ?? quotaState.reason ?? '' }

  const readingBits: string[] = []
  if (notice?.remainingPercent != null) {
    readingBits.push(t('quotaProfile.notice.remaining', { remaining: Math.round(notice.remainingPercent) }))
  }
  if (resetAt) {
    const time = new Date(resetAt).toLocaleTimeString(locale, { hour: '2-digit', minute: '2-digit' })
    readingBits.push(t('quotaProfile.notice.resets', { time }))
  }

  const title = [t('quotaProfile.notice.title'), stateCopy.title].filter(Boolean).join(' - ')
  const heading = readingBits.length > 0 ? `${title} (${readingBits.join(', ')})` : title

  // A short window (the 1280x720 floor) folds the card into one row, so the transcript keeps its share of the height.
  return (
    <div
      role="status"
      data-testid="quota-notification-card"
      data-origin="system-quota"
      data-state={quotaState.state}
      className="space-y-2 rounded-md border border-foreground/30 bg-secondary/50 px-3 py-2.5 text-xs [@media(max-height:56rem)]:flex [@media(max-height:56rem)]:flex-wrap [@media(max-height:56rem)]:items-center [@media(max-height:56rem)]:gap-x-3 [@media(max-height:56rem)]:gap-y-1 [@media(max-height:56rem)]:space-y-0 [@media(max-height:56rem)]:py-0.5"
    >
      <div className="flex items-start justify-between gap-2 [@media(max-height:56rem)]:min-w-0 [@media(max-height:56rem)]:flex-[1_1_16rem] [@media(max-height:56rem)]:items-center [@media(max-height:56rem)]:justify-start">
        <p className="font-medium text-foreground [@media(max-height:56rem)]:min-w-0 [@media(max-height:56rem)]:truncate" title={`${heading}. ${stateCopy.body}`}>
          {heading}
        </p>
        <span
          data-testid="quota-notification-origin-badge"
          className="shrink-0 rounded border border-border bg-background px-1.5 py-0.5 text-[0.6875rem] font-medium text-muted-foreground"
        >
          {t('quotaProfile.notice.system')}
        </span>
      </div>

      {/* A named state says the same in its title, so a short window leaves its sentence to screen readers and the tooltip. */}
      <p
        className={
          stateCopy.title
            ? 'text-foreground/90 [@media(max-height:56rem)]:sr-only'
            : 'text-foreground/90 [@media(max-height:56rem)]:min-w-0 [@media(max-height:56rem)]:flex-[1_1_12rem] [@media(max-height:56rem)]:truncate'
        }
        title={stateCopy.body}
      >
        {stateCopy.body}
      </p>

      <div className="flex flex-wrap items-center gap-2">
        {unsupported ? null : (
          <>
            <Button type="button" size="sm" disabled={busy} onClick={onContinueThisWindow} data-testid="quota-override-continue">
              {t('quotaProfile.notice.continue')}
            </Button>
            <Button type="button" variant="outline" size="sm" disabled={busy} onClick={() => pickProfile(!pickingProfile)} data-testid="quota-override-switch">
              {t('quotaProfile.notice.switch')}
            </Button>
          </>
        )}
        <Button type="button" variant="outline" size="sm" disabled={busy} onClick={onRemoveProfile} data-testid="quota-override-remove">
          {t('quotaProfile.notice.remove')}
        </Button>
      </div>

      {pickingProfile && !unsupported ? (
        <div className="flex flex-wrap items-center gap-1.5 pt-1 [@media(max-height:56rem)]:basis-full [@media(max-height:56rem)]:pt-0" data-testid="quota-switch-profile-options">
          {profiles
            .filter((p) => p.id !== quotaState.profileId)
            .map((profile) => (
              <Button
                key={profile.id}
                type="button"
                variant="outline"
                size="sm"
                disabled={busy}
                data-testid={`quota-switch-option-${profile.id}`}
                onClick={() => {
                  pickProfile(false)
                  onSwitchProfile?.(profile.id)
                }}
              >
                {getProfileName(profile)}
              </Button>
            ))}
        </div>
      ) : null}
    </div>
  )
}
