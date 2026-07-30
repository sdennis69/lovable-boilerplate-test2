import { useEffect, useState } from 'react'
import { Link, createFileRoute } from '@tanstack/react-router'
import {
  fetchServices,
  fetchTestimonials,
  type Service,
  type Testimonial,
} from '../lib/supabase'

export const Route = createFileRoute('/')({ component: Home })

function Home() {
  const [services, setServices] = useState<Array<Service>>([])
  const [testimonials, setTestimonials] = useState<Array<Testimonial>>([])

  useEffect(() => {
    fetchServices().then(setServices).catch(console.error)
    fetchTestimonials().then(setTestimonials).catch(console.error)
  }, [])

  return (
    <>
      {/* Hero */}
      <section className="bg-surface">
        <div className="container-page flex flex-col items-center gap-6 py-24 text-center">
          <span className="rounded-lg bg-brand-muted px-3 py-1 text-sm font-medium text-brand">
            Welcome to ClientBrand
          </span>
          <h1 className="max-w-2xl text-4xl sm:text-5xl">
            Your headline value proposition goes here
          </h1>
          <p className="max-w-xl text-lg text-muted-foreground">
            A short supporting sentence about what the client does and why
            customers should care.
          </p>
          <div className="flex gap-3">
            <Link to="/contact" className="btn-primary">
              Get in touch
            </Link>
            <Link to="/services" className="btn-outline">
              View services
            </Link>
          </div>
        </div>
      </section>

      {/* Services preview */}
      <section className="container-page py-20">
        <h2 className="mb-8 text-center text-3xl">What we offer</h2>
        {services.length === 0 ? (
          <p className="text-center text-muted-foreground">
            No services yet — add rows to the <code>services</code> table in
            Supabase.
          </p>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {services.slice(0, 3).map((s) => (
              <div key={s.id} className="card">
                {s.image_url && (
                  <img
                    src={s.image_url}
                    alt={s.title}
                    className="mb-4 h-40 w-full rounded object-cover"
                    loading="lazy"
                  />
                )}
                <h3 className="mb-2 text-lg">{s.title}</h3>
                <p className="text-sm text-muted-foreground">{s.description}</p>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Testimonials */}
      <section className="bg-surface">
        <div className="container-page py-20">
          <h2 className="mb-8 text-center text-3xl">What clients say</h2>
          {testimonials.length === 0 ? (
            <p className="text-center text-muted-foreground">
              No testimonials yet — add rows to the <code>testimonials</code>{' '}
              table in Supabase.
            </p>
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {testimonials.slice(0, 3).map((t) => (
                <figure key={t.id} className="card">
                  <blockquote className="mb-4 text-sm italic">
                    &ldquo;{t.quote}&rdquo;
                  </blockquote>
                  <figcaption className="flex items-center gap-3">
                    {t.avatar_url && (
                      <img
                        src={t.avatar_url}
                        alt={t.author_name}
                        className="h-10 w-10 rounded-full object-cover"
                        loading="lazy"
                      />
                    )}
                    <div>
                      <p className="text-sm font-medium">{t.author_name}</p>
                      {t.author_role && (
                        <p className="text-xs text-muted-foreground">
                          {t.author_role}
                        </p>
                      )}
                    </div>
                  </figcaption>
                </figure>
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  )
}
