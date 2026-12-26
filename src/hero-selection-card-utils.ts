export type HeroAgentCliModelLabels = {
  primaryLabel?: string
  secondaryLabel?: string
}

export type SummaryResolver = (value?: string | null) => string

export const splitAgentCliModelSummary = (summary?: string | null): HeroAgentCliModelLabels => {
  if (!summary) {
    return {}
  }

  const normalizedSummary = summary.replace(/[／|｜]/g, '/')
  if (!normalizedSummary.includes('/')) {
    return {}
  }

  const parts = normalizedSummary
    .split('/')
    .map((part) => part.trim())
    .filter(Boolean)

  return {
    primaryLabel: parts[0],
    secondaryLabel: parts[1],
  }
}

type ResolveHeroAgentCliModelLabelsInput = {
  primaryLabel?: string | null
  secondaryLabel?: string | null
  summaries?: Array<string | null | undefined>
  resolveText?: SummaryResolver
}

export const resolveHeroAgentCliModelLabels = ({ primaryLabel, secondaryLabel, summaries = [], resolveText }: ResolveHeroAgentCliModelLabelsInput): HeroAgentCliModelLabels => {
  const resolvedPrimary = primaryLabel?.trim()
  const resolvedSecondary = secondaryLabel?.trim()
  let fallbackLabels: HeroAgentCliModelLabels = {}

  for (const summary of summaries) {
    const normalizedSummary = resolveText ? resolveText(summary) : (summary?.trim() ?? '')
    const resolved = splitAgentCliModelSummary(normalizedSummary)
    if (resolved.primaryLabel || resolved.secondaryLabel) {
      fallbackLabels = resolved
      break
    }
  }

  return {
    primaryLabel: resolvedPrimary || fallbackLabels.primaryLabel,
    secondaryLabel: resolvedSecondary || fallbackLabels.secondaryLabel,
  }
}

type ResolveHeroSummaryTextInput = {
  summaries?: Array<string | null | undefined>
  fallbackText?: string | null
  resolveText?: SummaryResolver
}

export const resolveHeroSummaryText = ({ summaries = [], fallbackText, resolveText }: ResolveHeroSummaryTextInput): string => {
  for (const summary of summaries) {
    const normalizedSummary = resolveText ? resolveText(summary) : (summary?.trim() ?? '')
    if (normalizedSummary) {
      return normalizedSummary
    }
  }

  return fallbackText?.trim() ?? ''
}

type ResolveHeroSelectionCardPresentationInput = {
  primaryLabel?: string | null
  secondaryLabel?: string | null
  summaries?: Array<string | null | undefined>
  providerLabel?: string | null
  resolveText?: SummaryResolver
  fallbackVariant?: 'avatar-only' | 'agent-cli-model-pair'
}

export const resolveHeroSelectionCardPresentation = ({
  primaryLabel,
  secondaryLabel,
  summaries = [],
  providerLabel,
  resolveText,
  fallbackVariant = 'avatar-only',
}: ResolveHeroSelectionCardPresentationInput) => {
  const agentCliModelLabels = resolveHeroAgentCliModelLabels({
    primaryLabel,
    secondaryLabel,
    summaries,
    resolveText,
  })
  const summaryText = resolveHeroSummaryText({
    summaries,
    fallbackText: providerLabel,
    resolveText,
  })
  const hasAgentCliModelPair = Boolean(agentCliModelLabels.primaryLabel || agentCliModelLabels.secondaryLabel)

  if (hasAgentCliModelPair) {
    return {
      agentCliModelLabels,
      summaryText,
      variant: 'agent-cli-model-pair' as const,
      subtitle: undefined,
    }
  }

  if (fallbackVariant === 'agent-cli-model-pair') {
    const normalizedProviderLabel = providerLabel?.trim()
    const normalizedSummaryText = summaryText.trim()
    const forcedAgentCliModelLabels = {
      primaryLabel: normalizedProviderLabel || normalizedSummaryText || undefined,
      secondaryLabel: normalizedProviderLabel ? undefined : normalizedSummaryText || undefined,
    }

    if (forcedAgentCliModelLabels.primaryLabel || forcedAgentCliModelLabels.secondaryLabel) {
      return {
        agentCliModelLabels: forcedAgentCliModelLabels,
        summaryText,
        variant: 'agent-cli-model-pair' as const,
        subtitle: undefined,
      }
    }
  }

  return {
    agentCliModelLabels,
    summaryText,
    variant: 'avatar-only' as const,
    subtitle: summaryText || undefined,
  }
}
