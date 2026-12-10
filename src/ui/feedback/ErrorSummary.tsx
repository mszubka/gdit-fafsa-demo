import type { Ref } from 'react'

export type ErrorSummaryItem = {
  id: string
  label: string
  message: string
  targetId: string
}

type ErrorSummaryProps = {
  items: readonly ErrorSummaryItem[]
  headingRef: Ref<HTMLHeadingElement>
}

export function ErrorSummary({ items, headingRef }: ErrorSummaryProps) {
  if (items.length === 0) return null
  const heading =
    items.length === 1
      ? 'There is 1 field that needs your attention'
      : `There are ${items.length} fields that need your attention`

  return (
    <div className="rounded-md border border-error-border bg-error-background p-4 text-error-text">
      <h2
        ref={headingRef}
        tabIndex={-1}
        className="text-lg focus:outline focus:outline-2 focus:outline-offset-2 focus:outline-focus"
      >
        {heading}
      </h2>
      <ul className="mt-3 list-disc space-y-2 pl-5">
        {items.map((item) => (
          <li key={item.id}>
            <a
              href={`#${item.targetId}`}
              className="underline"
              onClick={(event) => {
                const target = document.getElementById(item.targetId)
                if (!target) return
                event.preventDefault()
                target.focus()
              }}
            >
              {item.label}: {item.message}
            </a>
          </li>
        ))}
      </ul>
    </div>
  )
}
