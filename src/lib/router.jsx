import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'

// Tiny hash router: works on any static host (Embarko, Netlify, GitHub Pages…) with no rewrite rules.
// Supports "#/path?query=1".
const RouterCtx = createContext({ path: '/', query: new URLSearchParams(), go: () => {} })

function current() {
  const h = window.location.hash.replace(/^#/, '') || '/'
  const full = h.startsWith('/') ? h : '/' + h
  const [path, qs = ''] = full.split('?')
  return { path: path || '/', qs }
}

export function RouterProvider({ children }) {
  const [loc, setLoc] = useState(current)
  useEffect(() => {
    const on = () => { setLoc(current()); window.scrollTo(0, 0) }
    window.addEventListener('hashchange', on)
    return () => window.removeEventListener('hashchange', on)
  }, [])
  const go = useCallback((to) => { window.location.hash = to }, [])
  const value = useMemo(() => ({ path: loc.path, query: new URLSearchParams(loc.qs), go }), [loc, go])
  return <RouterCtx.Provider value={value}>{children}</RouterCtx.Provider>
}

export const useRouter = () => useContext(RouterCtx)

export function Link({ to, className = '', children, onClick, ...rest }) {
  return (
    <a href={'#' + to} className={className} onClick={onClick} {...rest}>
      {children}
    </a>
  )
}
