import type { ReactNode } from 'react'

type FormSectionProps = {
  id: string
  title: string
  description: string
  children: ReactNode
}

export function FormSection({ id, title, description, children }: FormSectionProps) {
  return (
    <section aria-labelledby={id} className="border-t border-border-subtle pt-8">
      <h2 id={id}>{title}</h2>
      <p className="mt-1 text-text-secondary">{description}</p>
      <div className="mt-4 grid grid-cols-1 gap-x-6 gap-y-5 md:grid-cols-2">{children}</div>
    </section>
  )
}
