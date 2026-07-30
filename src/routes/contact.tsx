import { useState } from 'react'
import { createFileRoute } from '@tanstack/react-router'
import { submitContactMessage } from '../lib/supabase'
import type { FormEvent } from 'react'

export const Route = createFileRoute('/contact')({ component: Contact })

type Status = 'idle' | 'sending' | 'sent' | 'error'

function Contact() {
  const [status, setStatus] = useState<Status>('idle')
  const [errorMsg, setErrorMsg] = useState('')

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const form = e.currentTarget
    const data = new FormData(form)

    setStatus('sending')
    try {
      await submitContactMessage({
        name: String(data.get('name') ?? ''),
        email: String(data.get('email') ?? ''),
        phone: String(data.get('phone') ?? '') || null,
        message: String(data.get('message') ?? ''),
      })
      setStatus('sent')
      form.reset()
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Something went wrong')
      setStatus('error')
    }
  }

  return (
    <section className="container-page py-20">
      <div className="mx-auto max-w-xl">
        <h1 className="mb-2 text-4xl">Contact us</h1>
        <p className="mb-8 text-muted-foreground">
          Messages are stored in the <code>contact_messages</code> table in
          Supabase.
        </p>

        <form onSubmit={(e) => void handleSubmit(e)} className="card space-y-4">
          <div>
            <label htmlFor="name" className="mb-1 block text-sm font-medium">
              Name
            </label>
            <input
              id="name"
              name="name"
              required
              className="input"
              placeholder="Jane Smith"
            />
          </div>
          <div>
            <label htmlFor="email" className="mb-1 block text-sm font-medium">
              Email
            </label>
            <input
              id="email"
              name="email"
              type="email"
              required
              className="input"
              placeholder="jane@example.com"
            />
          </div>
          <div>
            <label htmlFor="phone" className="mb-1 block text-sm font-medium">
              Phone <span className="text-muted-foreground">(optional)</span>
            </label>
            <input
              id="phone"
              name="phone"
              type="tel"
              className="input"
              placeholder="+1 555 000 0000"
            />
          </div>
          <div>
            <label htmlFor="message" className="mb-1 block text-sm font-medium">
              Message
            </label>
            <textarea
              id="message"
              name="message"
              required
              rows={5}
              className="input resize-y"
              placeholder="How can we help?"
            />
          </div>

          <button
            type="submit"
            disabled={status === 'sending'}
            className="btn-primary w-full"
          >
            {status === 'sending' ? 'Sending…' : 'Send message'}
          </button>

          {status === 'sent' && (
            <p className="text-center text-sm text-success">
              Thanks! Your message has been received.
            </p>
          )}
          {status === 'error' && (
            <p className="text-center text-sm text-destructive">
              Failed to send: {errorMsg}
            </p>
          )}
        </form>
      </div>
    </section>
  )
}
