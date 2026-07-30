import {
  HeadContent,
  Link,
  Scripts,
  createRootRoute,
} from '@tanstack/react-router'
import { useAuth } from '../hooks/useAuth'
import appCss from '../styles.css?url'

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: 'utf-8' },
      { name: 'viewport', content: 'width=device-width, initial-scale=1' },
      { title: 'ClientBrand' },
      {
        name: 'description',
        content: 'Client site built on the agency boilerplate',
      },
    ],
    links: [
      { rel: 'stylesheet', href: appCss },
      { rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' },
    ],
  }),
  shellComponent: RootDocument,
})

const NAV_LINKS = [
  { to: '/', label: 'Home' },
  { to: '/about', label: 'About' },
  { to: '/services', label: 'Services' },
  { to: '/contact', label: 'Contact' },
] as const

function Header() {
  const { user, signOut } = useAuth()

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/90 backdrop-blur">
      <div className="container-page flex h-16 items-center justify-between">
        <Link to="/" className="text-lg font-bold text-brand no-underline">
          {/* Swap for the client's logo */}
          ClientBrand
        </Link>

        <nav className="flex items-center gap-1 sm:gap-2">
          {NAV_LINKS.map(({ to, label }) => (
            <Link
              key={to}
              to={to}
              activeOptions={{ exact: to === '/' }}
              className="rounded px-3 py-2 text-sm font-medium text-muted-foreground no-underline transition-colors hover:bg-muted hover:text-foreground"
              activeProps={{
                className:
                  'rounded px-3 py-2 text-sm font-medium no-underline bg-brand-muted text-brand',
              }}
            >
              {label}
            </Link>
          ))}

          {user ? (
            <div className="ml-2 flex items-center gap-2">
              <Link to="/admin" className="btn-primary">
                Admin
              </Link>
              <button onClick={() => void signOut()} className="btn-outline">
                Sign out
              </button>
            </div>
          ) : (
            <Link to="/login" className="btn-outline ml-2">
              Log in
            </Link>
          )}
        </nav>
      </div>
    </header>
  )
}

function Footer() {
  return (
    <footer className="border-t border-border bg-surface">
      <div className="container-page flex flex-col items-center justify-between gap-2 py-8 text-sm text-muted-foreground sm:flex-row">
        <p>© {new Date().getFullYear()} ClientBrand. All rights reserved.</p>
        <p>
          Built by{' '}
          <span className="font-medium text-foreground">Your Agency</span>
        </p>
      </div>
    </footer>
  )
}

function RootDocument({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <HeadContent />
      </head>
      <body>
        <div className="flex min-h-screen flex-col">
          <Header />
          <main className="flex-1">{children}</main>
          <Footer />
        </div>
        <Scripts />
      </body>
    </html>
  )
}
