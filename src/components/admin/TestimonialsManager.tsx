import { useEffect, useState } from 'react'
import { supabase } from '../../lib/supabase'
import {
  Field,
  GhostButton,
  PrimaryButton,
  StatusNote,
  TextArea,
  TextInput,
  Toggle,
} from './FormControls'
import type { Testimonial } from '../../lib/supabase'

interface Draft {
  id?: string
  author_name: string
  author_role: string
  quote: string
  rating: number
  sort_order: number
  is_published: boolean
}

const emptyDraft: Draft = {
  author_name: '',
  author_role: '',
  quote: '',
  rating: 5,
  sort_order: 0,
  is_published: true,
}

/** Full CRUD panel for the `testimonials` table. */
export default function TestimonialsManager() {
  const [rows, setRows] = useState<Array<Testimonial>>([])
  const [draft, setDraft] = useState<Draft | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)

  const load = async () => {
    const { data, error: err } = await supabase
      .from('testimonials')
      .select('*')
      .order('sort_order', { ascending: true })
    if (err) setError(err.message)
    else setRows((data ?? []) as Array<Testimonial>)
  }

  useEffect(() => {
    void load()
  }, [])

  const startEdit = (row?: Testimonial) => {
    setError(null)
    setSuccess(null)
    setDraft(
      row
        ? {
            id: row.id,
            author_name: row.author_name,
            author_role: row.author_role ?? '',
            quote: row.quote,
            rating: row.rating ?? 5,
            sort_order: row.sort_order,
            is_published: row.is_published,
          }
        : { ...emptyDraft, sort_order: rows.length },
    )
  }

  const save = async () => {
    if (!draft || !draft.author_name.trim() || !draft.quote.trim()) {
      setError('Author name and quote are required.')
      return
    }
    setBusy(true)
    setError(null)
    const payload = {
      author_name: draft.author_name.trim(),
      author_role: draft.author_role.trim() || null,
      quote: draft.quote.trim(),
      rating: Math.min(5, Math.max(1, Math.round(draft.rating))),
      sort_order: draft.sort_order,
      is_published: draft.is_published,
    }
    const query = draft.id
      ? supabase.from('testimonials').update(payload).eq('id', draft.id)
      : supabase.from('testimonials').insert(payload)
    const { error: err } = await query
    setBusy(false)
    if (err) {
      setError(err.message)
      return
    }
    setSuccess(draft.id ? 'Testimonial updated.' : 'Testimonial added.')
    setDraft(null)
    void load()
  }

  const remove = async (row: Testimonial) => {
    if (
      !window.confirm(
        `Delete the testimonial from "${row.author_name}"? This cannot be undone.`,
      )
    )
      return
    const { error: err } = await supabase
      .from('testimonials')
      .delete()
      .eq('id', row.id)
    if (err) setError(err.message)
    else {
      setSuccess('Testimonial deleted.')
      void load()
    }
  }

  const togglePublished = async (row: Testimonial) => {
    const { error: err } = await supabase
      .from('testimonials')
      .update({ is_published: !row.is_published })
      .eq('id', row.id)
    if (err) setError(err.message)
    else void load()
  }

  return (
    <div className="card space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg">Testimonials</h2>
        {!draft && (
          <PrimaryButton onClick={() => startEdit()}>
            Add testimonial
          </PrimaryButton>
        )}
      </div>
      <StatusNote error={error} success={success} />

      {draft && (
        <div className="space-y-3 rounded border border-border bg-background p-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Author name">
              <TextInput
                value={draft.author_name}
                onChange={(e) =>
                  setDraft({ ...draft, author_name: e.target.value })
                }
                placeholder="Mike R."
              />
            </Field>
            <Field label="Author role" hint="e.g. “Homeowner” or “Office Manager”">
              <TextInput
                value={draft.author_role}
                onChange={(e) =>
                  setDraft({ ...draft, author_role: e.target.value })
                }
                placeholder="Homeowner"
              />
            </Field>
          </div>
          <Field label="Quote">
            <TextArea
              rows={3}
              value={draft.quote}
              onChange={(e) => setDraft({ ...draft, quote: e.target.value })}
              placeholder="They showed up on time and fixed it the same day."
            />
          </Field>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Rating (1–5)">
              <TextInput
                type="number"
                min={1}
                max={5}
                value={draft.rating}
                onChange={(e) =>
                  setDraft({ ...draft, rating: Number(e.target.value) })
                }
              />
            </Field>
            <Field label="Sort order" hint="Lower numbers appear first">
              <TextInput
                type="number"
                value={draft.sort_order}
                onChange={(e) =>
                  setDraft({ ...draft, sort_order: Number(e.target.value) })
                }
              />
            </Field>
          </div>
          <Toggle
            checked={draft.is_published}
            onChange={(v) => setDraft({ ...draft, is_published: v })}
            label="Published (visible on the site)"
          />
          <div className="flex gap-2">
            <PrimaryButton onClick={() => void save()} disabled={busy}>
              {busy ? 'Saving…' : draft.id ? 'Save changes' : 'Add testimonial'}
            </PrimaryButton>
            <GhostButton onClick={() => setDraft(null)}>Cancel</GhostButton>
          </div>
        </div>
      )}

      <ul className="divide-y divide-border">
        {rows.length === 0 && !draft && (
          <li className="py-3 text-sm text-muted-foreground">
            No testimonials yet — click “Add testimonial”.
          </li>
        )}
        {rows.map((row) => (
          <li key={row.id} className="flex items-start gap-3 py-3">
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium">
                {row.author_name}
                {row.author_role && (
                  <span className="ml-1 font-normal text-muted-foreground">
                    — {row.author_role}
                  </span>
                )}
                {!row.is_published && (
                  <span className="ml-2 rounded bg-muted px-1.5 py-0.5 text-xs text-muted-foreground">
                    Draft
                  </span>
                )}
              </p>
              <p className="mt-0.5 line-clamp-2 text-sm text-muted-foreground">
                “{row.quote}”
              </p>
              {row.rating != null && (
                <p className="mt-0.5 text-xs text-accent">
                  {'★'.repeat(row.rating)}
                  {'☆'.repeat(Math.max(0, 5 - row.rating))}
                </p>
              )}
            </div>
            <GhostButton onClick={() => void togglePublished(row)}>
              {row.is_published ? 'Unpublish' : 'Publish'}
            </GhostButton>
            <GhostButton onClick={() => startEdit(row)}>Edit</GhostButton>
            <GhostButton danger onClick={() => void remove(row)}>
              Delete
            </GhostButton>
          </li>
        ))}
      </ul>
    </div>
  )
}
