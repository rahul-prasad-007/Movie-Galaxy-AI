import { createContext, useContext, useMemo } from 'react'

const SmoothScrollContext = createContext({
  scrollTo: () => {},
})

export function SmoothScrollProvider({ scrollTo, children }) {
  const value = useMemo(() => ({ scrollTo }), [scrollTo])
  return (
    <SmoothScrollContext.Provider value={value}>{children}</SmoothScrollContext.Provider>
  )
}

export function useSmoothScroll() {
  return useContext(SmoothScrollContext)
}