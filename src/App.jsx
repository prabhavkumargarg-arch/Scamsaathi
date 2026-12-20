import { Component, lazy, Suspense } from 'react'
import { RouterProvider, useRouter, Link } from './lib/router.jsx'
import { StoreProvider } from './lib/store.jsx'
import Layout from './components/Layout.jsx'
import { EmptyState } from './components/ui.jsx'
import { AlertTriangle, Compass } from 'lucide-react'
import HomePage from './pages/Home.jsx'

const XRay = lazy(() => import('./pages/MessageXRay.jsx'))
const UrlPage = lazy(() => import('./pages/UrlInspector.jsx'))
const Detective = lazy(() => import('./pages/Detective.jsx'))
const Simulator = lazy(() => import('./pages/Simulator.jsx'))
const Academy = lazy(() => import('./pages/Academy.jsx'))
const Help = lazy(() => import('./pages/Help.jsx'))
const Profile = lazy(() => import('./pages/Profile.jsx'))

const ROUTES = {
  '/': HomePage,
  '/xray': XRay,
  '/url': UrlPage,
  '/detective': Detective,
  '/simulator': Simulator,
  '/academy': Academy,
  '/help': Help,
  '/profile': Profile,
}

class Boundary extends Component {
  state = { err: null }
  static getDerivedStateFromError(err) { return { err } }
  componentDidUpdate(prev) { if (prev.resetKey !== this.props.resetKey && this.state.err) this.setState({ err: null }) }
  render() {
    if (this.state.err) {
      return (
        <EmptyState icon={AlertTriangle} title="Something went wrong on this screen"
          body="Your saved progress is safe. Try going back to the dashboard."
          action={<Link to="/" className="btn-primary">Back to dashboard</Link>} />
      )
    }
    return this.props.children
  }
}

function Routes() {
  const { path } = useRouter()
  const base = '/' + (path.split('/')[1] || '')
  const Page = ROUTES[base]
  return (
    <Layout>
      <Boundary resetKey={path}>
        <Suspense fallback={<div className="py-24 text-center text-sm text-slate-500">Loading…</div>}>
          {Page ? <Page /> : (
            <EmptyState icon={Compass} title="Page not found" body={`There is no page at "${path}".`} action={<Link to="/" className="btn-primary">Go home</Link>} />
          )}
        </Suspense>
      </Boundary>
    </Layout>
  )
}

export default function App() {
  return (
    <StoreProvider>
      <RouterProvider>
        <Routes />
      </RouterProvider>
    </StoreProvider>
  )
}
