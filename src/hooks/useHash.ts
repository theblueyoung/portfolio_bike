import { useSyncExternalStore } from 'react'
const sub = (cb: () => void) => { window.addEventListener('hashchange', cb); return () => window.removeEventListener('hashchange', cb) }
export const useHash = () => useSyncExternalStore(sub, () => window.location.hash)
export const go = (h: string) => { window.location.hash = h }
export const clearHash = () => { history.pushState(null, '', window.location.pathname + window.location.search); window.dispatchEvent(new HashChangeEvent('hashchange')) }
