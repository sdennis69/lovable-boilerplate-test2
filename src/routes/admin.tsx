import { useState } from 'react'
import { createFileRoute } from '@tanstack/react-router'
import { useAuth } from '../hooks/useAuth'
import AuthGuard from '../components/AuthGuard'
import ServicesManager from '../components/admin/ServicesManager'
import TestimonialsManager from '../components/admin/TestimonialsManager'
import SiteSettingsManager from '../components/admin/SiteSettingsManager'
import ContactInbox from '../components/admin/ContactInbox'

export const Route = createFileRoute('/admin')({
  // SSR would render the guard spinner anyway; keep this route client-side.
  ssr: false,
  component: AdminPage,
})

function AdminPage() {
  return (
    <AuthGuard>
      <AdminDashboard />
    </AuthGuard>
  )
}

type Tab = 'services' | 'testimonials' | 'business' | 'inbox'

const TABS: Array<{ id: Tab; label: string }> = [
  { id: 'services', label: 'Services' },
  { id: 'testimonials', label: 'Testimonials' },
  { id: 'business', label: 'Business info' },
  { id: 'inbox', label: 'Inbox' },
]

/**
 * The locked-down client dashboard.
 * Clients can update content (services, testimonials, business info) and read
 * their lead inbox — but can never touch layouts or code. All writes go
 * through Supabase RLS, which requires an authenticated session.
 */
function AdminDashboard() {
  const { user } = useAuth()
  const [tab, setTab] = useState<Tab>('services')

  return (
    <section className="container-page py-16">
      <div className="mb-8">
        <h1 className="text-3xl">Admin dashboard</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Signed in as{' '}
          <span className="font-medium text-foreground">{user?.email}</span>
        </p>
      </div>

      <div className="mb-8 flex flex-wrap gap-2 border-b border-border pb-3">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={
              'rounded px-4 py-2 text-sm font-medium transition-colors ' +
              (tab === t.id
                ? 'bg-brand text-brand-foreground'
                : 'text-muted-foreground hover:bg-muted hover:text-foreground')
            }
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'services' && <ServicesManager />}
      {tab === 'testimonials' && <TestimonialsManager />}
      {tab === 'business' && <SiteSettingsManager />}
      {tab === 'inbox' && <ContactInbox />}
    </section>
  )
}
