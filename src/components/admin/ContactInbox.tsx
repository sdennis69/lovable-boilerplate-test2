import { useEffect, useState } from 'react'
import { supabase } from '../../lib/supabase'
import { GhostButton, StatusNote } from './FormControls'
import type { ContactMessage } from '../../lib/supabase'

/**
 * Contact-form inbox backed by `contact_messages`.
 * RLS: public can only INSERT; reading and deleting require authentication.
 */
export default function ContactInbox() {
  const [messages, setMessages] = useState<Array<ContactMessage>>([])
  const [error, setError] = useState<string | null>(null)

  const load = async () => {
    const { data, error: err } = await supabase
      .from('contact_messages')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(50)
    if (err) setError(err.message)
    else setMessages((data ?? []) as Array<ContactMessage>)
  }

  useEffect(() => {
    void load()
  }, [])

  const remove = async (m: ContactMessage) => {
    if (!m.id) return
    if (!window.confirm(`Delete the message from "${m.name}"?`)) return
    const { error: err } = await supabase
      .from('contact_messages')
      .delete()
      .eq('id', m.id)
    if (err) setError(err.message)
    else void load()
  }

  return (
    <div className="card space-y-4">
      <h2 className="text-lg">Contact messages</h2>
      <StatusNote error={error} />
      {!error && messages.length === 0 && (
        <p className="text-sm text-muted-foreground">No messages yet.</p>
      )}
      <ul className="divide-y divide-border">
        {messages.map((m) => (
          <li key={m.id} className="py-3">
            <div className="flex items-baseline justify-between gap-2">
              <p className="text-sm font-medium">{m.name}</p>
              <p className="text-xs text-muted-foreground">
                {m.created_at && new Date(m.created_at).toLocaleString()}
              </p>
            </div>
            <p className="text-xs text-muted-foreground">
              {m.email}
              {m.phone ? ` · ${m.phone}` : ''}
            </p>
            <p className="mt-1 text-sm">{m.message}</p>
            <div className="mt-2">
              <GhostButton danger onClick={() => void remove(m)}>
                Delete
              </GhostButton>
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}
