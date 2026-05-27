import React from 'react'

export interface SurgeSearchProps {
  apiKey: string
  placeholder?: string
  theme?: 'light' | 'dark'
  onSelect?: (result: SurgeResult) => void
}

export interface SurgeResult {
  id: string
  title: string
  url: string
  snippet: string
}

export function SurgeSearch({
  apiKey,
  placeholder = 'Search...',
  theme = 'light',
  onSelect,
}: SurgeSearchProps) {
  // TODO: implement
  return (
    <div data-surge-theme={theme} style={{ fontFamily: 'var(--surge-font, inherit)' }}>
      <input placeholder={placeholder} aria-label="Search" />
    </div>
  )
}
