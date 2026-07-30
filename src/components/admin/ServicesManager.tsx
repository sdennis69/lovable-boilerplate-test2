import { useEffect, useState } from 'react'
import { supabase } from '../../lib/supabase'
import { compressAndUpload } from '../../lib/imageCompression'
import {
  Field,
  GhostButton,
  PrimaryButton,
  StatusNote,
  TextArea,
  TextInput,
  Toggle,
} from './FormControls'
import type { Service } from '../../lib/supabase'

interface Draft {
  id?: string
  title: string
  description: string
  price_label: string
  image_url: string
  sort_order: number
  is_published: boolean
}

const emptyDraft: Draft = {
  title: '',
  description: '',
  price_label: '',
  image_url: '',
  sort_order: 0,
  is_published: true,
}

/**
 * Full CRUD panel for the `services` table.
 * Reads ALL rows (published + drafts) — requires an authenticated session per RLS.
 */
export default function ServicesManager() {
  const [rows, setRows] = useState<Array<Service>>([])
  const [draft, setDraft] = useState<Draft | null>(null)
  const [busy, setBusy] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)

  const load = async () => {
    const { data, error: err } = await supabase
      .from('services')
      .select('*')
      .order('sort_order', { ascending: true })
    if (err) setError(err.message)
    else setRows((data ?? []) as Array<Service>)
  }

  useEffect(() => {
    void load()
  }, [])

  const startEdit = (row?: Service) => {
    setError(null)
    setSuccess(null)
    setDraft(
      row
        ? {
            id: row.id,
            title: row.title,
            description: row.description ?? '',
            price_label: row.price_label ?? '',
            image_url: row.image_url ?? '',
            sort_order: row.sort_order,
            is_published: row.is_published,
          }
        : { ...emptyDraft, sort_order: rows.length },
    )
  }

  const save = async () => {
    if (!draft || !draft.title.trim()) {
      setError('Title is required.')
      return
    }
    setBusy(true)
    setError(null)
    const payload = {
      title: draft.title.trim(),
      description: draft.description.trim() || null,
      price_label: draft.price_label.trim() || null,
      image_url: draft.image_url.trim() || null,
      sort_order: draft.sort_order,
      is_published: draft.is_published,
    }
    const query = draft.id
      ? supabase.from('services').update(payload).eq('id', draft.id)
      : supabase.from('services').insert(payload)
    const { error: err } = await query
    setBusy(false)
    if (err) {
      setError(err.message)
      return
    }
    setSuccess(draft.id ? 'Service updated.' : 'Service added.')
    setDraft(null)
    void load()
  }

  const remove = async (row: Service) => {
    if (!window.confirm(`Delete service "${row.title}"? This cannot be undone.`))
      return
    const { error: err } = await supabase
      .from('services')
      .delete()
      .eq('id', row.id)
    if (err) setError(err.message)
    else {
      setSuccess('Service deleted.')
      void load()
    }
  }

  const togglePublished = async (row: Service) => {
    const { error: err } = await supabase
      .from('services')
      .update({ is_published: !row.is_published })
      .eq('id', row.id)
    if (err) setError(err.message)
    else void load()
  }

  const handleImage = async (file: File | undefined) => {
    if (!file || !draft) return
    setUploading(true)
    setError(null)
    try {
      const { publicUrl } = await compressAndUpload(file, 'services')
      setDraft({ ...draft, image_url: publicUrl })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Image upload failed')
    } finally {
      setUploading(false)
    }
  }

  return (
    <div className="card space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg">Services</h2>
        {!draft && (
          <PrimaryButton onClick={() => startEdit()}>Add service</PrimaryButton>
        )}
      </div>
      <StatusNote error={error} success={success} />

      {draft && (
        <div className="space-y-3 rounded border border-border bg-background p-4">
          <Field label="Title">
            <TextInput
              value={draft.title}
              onChange={(e) => setDraft({ ...draft, title: e.target.value })}
              placeholder="Drain Cleaning"
            />
          </Field>
          <Field label="Description">
            <TextArea
              rows={3}
              value={draft.description}
              onChange={(e) =>
                setDraft({ ...draft, description: e.target.value })
              }
              placeholder="Fast, guaranteed drain cleaning for kitchens and baths."
            />
          </Field>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Price label" hint="Shown on the card, e.g. “From $99”">
              <TextInput
                value={draft.price_label}
                onChange={(e) =>
                  setDraft({ ...draft, price_label: e.target.value })
                }
                placeholder="From $99"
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
          <Field
            label="Feature image"
            hint="Compressed to WebP in the browser before upload"
          >
            <input
              type="file"
              accept="image/*"
              disabled={uploading}
              onChange={(e) => void handleImage(e.target.files?.[0])}
              className="block w-full text-sm file:mr-4 file:rounded file:border-0 file:bg-brand file:px-4 file:py-2 file:text-sm file:font-medium file:text-brand-foreground hover:file:bg-brand/90"
            />
          </Field>
          {uploading && (
            <p className="text-sm text-muted-foreground">
              Compressing &amp; uploading…
            </p>
          )}
          {draft.image_url && (
            <img
              src={draft.image_url}
              alt="Service preview"
              className="max-h-32 rounded border border-border"
            />
          )}
          <Toggle
            checked={draft.is_published}
            onChange={(v) => setDraft({ ...draft, is_published: v })}
            label="Published (visible on the site)"
          />
          <div className="flex gap-2">
            <PrimaryButton onClick={() => void save()} disabled={busy}>
              {busy ? 'Saving…' : draft.id ? 'Save changes' : 'Add service'}
            </PrimaryButton>
            <GhostButton onClick={() => setDraft(null)}>Cancel</GhostButton>
          </div>
        </div>
      )}

      <ul className="divide-y divide-border">
        {rows.length === 0 && !draft && (
          <li className="py-3 text-sm text-muted-foreground">
            No services yet — click “Add service”.
          </li>
        )}
        {rows.map((row) => (
          <li key={row.id} className="flex items-center gap-3 py-3">
            {row.image_url ? (
              <img
                src={row.image_url}
                alt=""
                className="h-10 w-10 rounded object-cover"
              />
            ) : (
              <div className="h-10 w-10 rounded bg-muted" />
            )}
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium">
                {row.title}
                {!row.is_published && (
                  <span className="ml-2 rounded bg-muted px-1.5 py-0.5 text-xs text-muted-foreground">
                    Draft
                  </span>
                )}
              </p>
              {row.price_label && (
                <p className="text-xs text-muted-foreground">{row.price_label}</p>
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
