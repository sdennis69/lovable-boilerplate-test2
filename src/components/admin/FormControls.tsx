import type {
  InputHTMLAttributes,
  ReactNode,
  TextareaHTMLAttributes,
} from 'react'

/**
 * Shared form primitives for the admin dashboard.
 * Keep all admin form styling here so CRUD panels stay visually consistent.
 */

export function Field({
  label,
  hint,
  children,
}: {
  label: string
  hint?: string
  children: ReactNode
}) {
  return (
    <label className="block space-y-1">
      <span className="text-sm font-medium">{label}</span>
      {hint && <span className="block text-xs text-muted-foreground">{hint}</span>}
      {children}
    </label>
  )
}

export function TextInput(props: InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      {...props}
      className={
        'w-full rounded border border-border bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-brand ' +
        (props.className ?? '')
      }
    />
  )
}

export function TextArea(props: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      {...props}
      className={
        'w-full rounded border border-border bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-brand ' +
        (props.className ?? '')
      }
    />
  )
}

export function Toggle({
  checked,
  onChange,
  label,
}: {
  checked: boolean
  onChange: (next: boolean) => void
  label: string
}) {
  return (
    <label className="flex cursor-pointer items-center gap-2 text-sm">
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="h-4 w-4 accent-[hsl(var(--brand))]"
      />
      {label}
    </label>
  )
}

export function PrimaryButton({
  children,
  disabled,
  onClick,
  type = 'button',
}: {
  children: ReactNode
  disabled?: boolean
  onClick?: () => void
  type?: 'button' | 'submit'
}) {
  return (
    <button
      type={type}
      disabled={disabled}
      onClick={onClick}
      className="btn-primary disabled:cursor-not-allowed disabled:opacity-50"
    >
      {children}
    </button>
  )
}

export function GhostButton({
  children,
  disabled,
  onClick,
  danger,
}: {
  children: ReactNode
  disabled?: boolean
  onClick?: () => void
  danger?: boolean
}) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className={
        'rounded border px-3 py-1.5 text-sm font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-50 ' +
        (danger
          ? 'border-destructive/40 text-destructive hover:bg-destructive/10'
          : 'border-border text-foreground hover:bg-muted')
      }
    >
      {children}
    </button>
  )
}

export function StatusNote({
  error,
  success,
}: {
  error?: string | null
  success?: string | null
}) {
  if (error) return <p className="text-sm text-destructive">{error}</p>
  if (success) return <p className="text-sm text-success">{success}</p>
  return null
}
