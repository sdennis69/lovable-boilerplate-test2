import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/about')({ component: About })

function About() {
  return (
    <section className="container-page py-20">
      <div className="mx-auto max-w-3xl space-y-6">
        <h1 className="text-4xl">About us</h1>
        <p className="text-lg text-muted-foreground">
          Replace this with the client&rsquo;s story: who they are, how long
          they&rsquo;ve been in business, and what makes them different.
        </p>
        <div className="grid gap-6 pt-6 sm:grid-cols-3">
          {[
            { stat: '10+', label: 'Years in business' },
            { stat: '500+', label: 'Happy customers' },
            { stat: '4.9★', label: 'Average rating' },
          ].map(({ stat, label }) => (
            <div key={label} className="card text-center">
              <p className="text-3xl font-bold text-brand">{stat}</p>
              <p className="mt-1 text-sm text-muted-foreground">{label}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
