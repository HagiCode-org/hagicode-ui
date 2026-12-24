import React, { createContext, useCallback, useContext, useMemo, useState } from 'react'

/**
 * Fold state of one OpenSpec document. A section keeps the reader's choice while its key stays the same across
 * content refreshes. Expand-all and collapse-all clear the individual choices and set the default for every section.
 */

export interface OpenSpecFoldValue {
  isExpanded: (key: string, defaultExpanded: boolean) => boolean
  setExpanded: (key: string, expanded: boolean) => void
  expandAll: () => void
  collapseAll: () => void
}

type BulkState = 'expanded' | 'collapsed' | null

const OpenSpecFoldContext = createContext<OpenSpecFoldValue | null>(null)

export const OpenSpecFoldProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [overrides, setOverrides] = useState<Record<string, boolean>>({})
  const [bulk, setBulk] = useState<BulkState>(null)

  const isExpanded = useCallback(
    (key: string, defaultExpanded: boolean) => {
      if (Object.prototype.hasOwnProperty.call(overrides, key)) {
        return overrides[key]
      }
      if (bulk) {
        return bulk === 'expanded'
      }
      return defaultExpanded
    },
    [overrides, bulk],
  )

  const setExpanded = useCallback((key: string, expanded: boolean) => {
    setOverrides((previous) => ({ ...previous, [key]: expanded }))
  }, [])

  const expandAll = useCallback(() => {
    setOverrides({})
    setBulk('expanded')
  }, [])

  const collapseAll = useCallback(() => {
    setOverrides({})
    setBulk('collapsed')
  }, [])

  const value = useMemo<OpenSpecFoldValue>(() => ({ isExpanded, setExpanded, expandAll, collapseAll }), [isExpanded, setExpanded, expandAll, collapseAll])

  return <OpenSpecFoldContext.Provider value={value}>{children}</OpenSpecFoldContext.Provider>
}

/** Returns the document's fold state, or null when a section is rendered outside a provider. */
export const useOpenSpecFold = (): OpenSpecFoldValue | null => useContext(OpenSpecFoldContext)
