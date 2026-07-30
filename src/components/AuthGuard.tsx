import { useEffect } from 'react'
import { useNavigate } from '@tanstack/react-router'
import { useAuth } from '../hooks/useAuth'

/**
 * Route guard for protected areas (e.g. /admin).
 *
 * Usage — wrap the protected route's component:
 *   function AdminPage() {
 *     return (
 *       <AuthGuard>
 *         <AdminDashboard />
 *       </AuthGuard>
 *     )
 *   }
 *
 * Auth state lives client-side (Supabase session in localStorage),
 * so the guard renders a spinner during SSR/session restore, then either
 * redirects anonymous visitors to /login or reveals the protected content.
 */
export default function AuthGuard({
  children,
}: {
  children: React.ReactNode
}) {
  const { user, loading } = useAuth()
  const navigate = useNavigate()

  useEffect(() => {
    if (!loading && !user) {
      void navigate({ to: '/login', replace: true })
    }
  }, [user, loading, navigate])

  if (loading || !user) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <div
          className="h-8 w-8 animate-spin rounded-full border-2 border-brand border-t-transparent"
          role="status"
          aria-label="Checking authentication"
        />
      </div>
    )
  }

  return <>{children}</>
}
