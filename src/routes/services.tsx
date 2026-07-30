import { useEffect, useState } from 'react'
import { createFileRoute } from '@tanstack/react-router'
import { fetchServices, type Service } from '../lib/supabase'

export const Route = createFileRoute('/services')({ component: Services })

function Services() {
  const [services, setServices] = useState<Array<Service>>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetchServices()
      .then(setServices)
      .catch((e: Error) => setError(e.message))
      .finally(() => setLoading(false))
  }, [])

  return (
    <section className="container-page py-20">
      <h1 className="mb-2 text-4xl">Our services</h1>
      <p className="mb-10 text-lg text-muted-foreground">
        Everything below is loaded live from the <code>services</code> table in
        Supabase.
      </p>

      {loading && <p className="text-muted-foreground">Loading services…</p>}
      {error && (
        <p className="text-destructive">
          Could not load services: {error}. Check your Supabase credentials.
        </p>
      )}

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {services.map((s) => (
          <div key={s.id} className="card flex flex-col">
            {s.image_url && (
              <img
                src={s.image_url}
                alt={s.title}
                className="mb-4 h-44 w-full rounded object-cover"
                loading="lazy"
              />
            )}
            <h2 className="mb-2 text-xl">{s.title}</h2>
            <p className="flex-1 text-sm text-muted-foreground">
              {s.description}
            </p>
            {s.price_label && (
              <p className="mt-4 text-sm font-semibold text-brand">
                {s.price_label}
              </p>
            )}
          </div>
        ))}
      </div>

      {!loading && !error && services.length === 0 && (
        <p className="text-muted-foreground">
          No published services found. Add rows to the <code>services</code>{' '}
          table with <code>is_published = true</code>.
        </p>
      )}
    </section>
  )
}
