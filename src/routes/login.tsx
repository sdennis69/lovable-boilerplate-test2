import { useEffect, useState } from 'react'
import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { supabase } from '../lib/supabase'
import { useAuth } from '../hooks/useAuth'
import type { FormEvent } from 'react'

export const Route = createFileRoute('/login')({ component: Login })

function Login() {
  const { user, loading } = useAuth()
  const navigate = useNavigate()

  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Already signed in? Go straight to the admin area.
  useEffect(() => {
    if (!loading && user) {
      void navigate({ to: '/admin', replace: true })
    }
  }, [user, loading, navigate])

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const data = new FormData(e.currentTarget)
    setSubmitting(true)
    setError(null)

    const { error: authError } = await supabase.auth.signInWithPassword({
      email: String(data.get('email') ?? ''),
      password: String(data.get('password') ?? ''),
    })

    setSubmitting(false)
    if (authError) {
      setError(authError.message)
    } else {
      void navigate({ to: '/admin', replace: true })
    }
  }

  return (
    <section className="container-page flex min-h-[70vh] items-center justify-center py-20">
      <div className="w-full max-w-sm">
        <h1 className="mb-2 text-center text-3xl">Admin login</h1>
        <p className="mb-8 text-center text-sm text-muted-foreground">
          Sign in with a Supabase Auth account to access the admin area.
        </p>

        <form onSubmit={(e) => void handleSubmit(e)} className="card space-y-4">
          <div>
            <label htmlFor="email" className="mb-1 block text-sm font-medium">
              Email
            </label>
            <input
              id="email"
              name="email"
              type="email"
              required
              autoComplete="email"
              className="input"
              placeholder="admin@example.com"
            />
          </div>
          <div>
            <label
              htmlFor="password"
              className="mb-1 block text-sm font-medium"
            >
              Password
            </label>
            <input
              id="password"
              name="password"
              type="password"
              required
              autoComplete="current-password"
              className="input"
              placeholder="••••••••"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="btn-primary w-full"
          >
            {submitting ? 'Signing in…' : 'Sign in'}
          </button>

          {error && (
            <p className="text-center text-sm text-destructive">{error}</p>
          )}
        </form>
      </div>
    </section>
  )
}
