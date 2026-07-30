import { useEffect, useState } from 'react'
import { supabase } from '../../lib/supabase'
import { Field, PrimaryButton, StatusNote, TextInput } from './FormControls'

/**
 * Business-info editor backed by the `site_settings` key/value table.
 * The standard keys below cover typical local-business needs; adding a new
 * field is as simple as adding an entry to STANDARD_FIELDS.
 */
const STANDARD_FIELDS: Array<{ key: string; label: string; hint?: string }> = [
  { key: 'business_name', label: 'Business name' },
  { key: 'phone', label: 'Phone number', hint: 'Shown in the header and contact page' },
  { key: 'email', label: 'Public email' },
  { key: 'address', label: 'Street address' },
  { key: 'hours', label: 'Business hours', hint: 'e.g. “Mon–Fri 8am–6pm”' },
  { key: 'facebook_url', label: 'Facebook URL' },
  { key: 'instagram_url', label: 'Instagram URL' },
  { key: 'google_maps_url', label: 'Google Maps / review link' },
]

export default function SiteSettingsManager() {
  const [values, setValues] = useState<Record<string, string>>({})
  const [busy, setBusy] = useState(false)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)

  useEffect(() => {
    void supabase
      .from('site_settings')
      .select('key, value')
      .then(({ data, error: err }) => {
        setLoading(false)
        if (err) setError(err.message)
        else
          setValues(
            Object.fromEntries((data ?? []).map((r) => [r.key, r.value])),
          )
      })
  }, [])

  const save = async () => {
    setBusy(true)
    setError(null)
    setSuccess(null)
    const rows = STANDARD_FIELDS.filter(
      (f) => (values[f.key] ?? '') !== '',
    ).map((f) => ({ key: f.key, value: values[f.key] }))
    // Upsert every non-empty standard field in one call.
    const { error: err } = await supabase
      .from('site_settings')
      .upsert(rows, { onConflict: 'key' })
    setBusy(false)
    if (err) setError(err.message)
    else setSuccess('Business info saved.')
  }

  return (
    <div className="card space-y-4">
      <div>
        <h2 className="text-lg">Business info</h2>
        <p className="text-sm text-muted-foreground">
          Contact details and links shown across the site.
        </p>
      </div>
      <StatusNote error={error} success={success} />

      {loading ? (
        <p className="text-sm text-muted-foreground">Loading…</p>
      ) : (
        <div className="space-y-3">
          {STANDARD_FIELDS.map((f) => (
            <Field key={f.key} label={f.label} hint={f.hint}>
              <TextInput
                value={values[f.key] ?? ''}
                onChange={(e) =>
                  setValues({ ...values, [f.key]: e.target.value })
                }
              />
            </Field>
          ))}
          <PrimaryButton onClick={() => void save()} disabled={busy}>
            {busy ? 'Saving…' : 'Save business info'}
          </PrimaryButton>
        </div>
      )}
    </div>
  )
}
