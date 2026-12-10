export function describedBy(id: string, helpText?: string, error?: string) {
  const ids = [helpText ? `${id}-help` : undefined, error ? `${id}-error` : undefined].filter(
    (value): value is string => Boolean(value),
  )
  return ids.length > 0 ? ids.join(' ') : undefined
}

export function controlClassName(invalid: boolean) {
  return [
    'min-h-11 w-full min-w-0 max-w-full rounded-md border bg-surface-control px-3 text-base text-text-primary',
    'hover:border-brand-700 hover:bg-brand-50',
    'focus:bg-surface-control',
    invalid ? 'border-error-accent' : 'border-border-control',
  ].join(' ')
}
