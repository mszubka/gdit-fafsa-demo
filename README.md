# FAFSA demonstration

A single-page React form for practicing simplified FAFSA data entry. It checks the information in the browser and then clears it. Nothing is sent to a government agency, stored, or logged.

Use fictional information only. This is an assessment prototype, not an official Federal Student Aid service, and the wordmark is a generated mockup.

Decisions, assumptions, and the record of what was actually tested are in [DECISIONS.md](DECISIONS.md).

## Stack

React 19, Vite 8, TypeScript (strict), Tailwind CSS 4, React Hook Form, Zod, Vitest 5, and Dayjs. Styling uses the tokens in `src/ui/theme/tokens.css`. There is no backend.

## Prerequisites

Node.js `^22.12.0`, `^24.0.0`, or `>=26.0.0`. The commands below were run with Node.js v26.14.0. npm comes with that Node.js release.

## Installation

```bash
npm ci
```

## Commands

| Command | What it does |
|---|---|
| `npm run dev` | Start the Vite development server |
| `npm run build` | Typecheck and build the production assets into `dist/` |
| `npm run preview` | Serve the production build |
| `npm run test` | Run the unit, component, and accessibility tests once |
| `npm run test:watch` | Re-run tests while files change |
| `npm run test:coverage` | Run the tests and print V8 coverage |
| `npm run lint` | Run ESLint, including static JSX accessibility rules |
| `npm run typecheck` | Run the TypeScript project build with no emitted JavaScript |

On December 10, 2026, `typecheck`, `lint`, `test`, `test:coverage`, `build`, and `preview` completed successfully. Coverage was 98.65% statements, 95.77% branches, 100% functions, and 99.61% lines. `test:watch` is the same Vitest runner in watch mode and was not left running.

## Accessibility

The page uses one main heading, a skip link, labeled native controls, fieldsets for the radio groups, and an error summary that receives focus after an invalid submit. Decorative banner art has an empty text alternative. The logo's text alternative is `FAFSA — Free Application for Federal Student Aid`.

Automated checks cover WCAG 2.0 and 2.1 A and AA rules that axe-core can evaluate in jsdom. Those runs found no violations. jsdom cannot measure color contrast, so that rule stays incomplete there and is not treated as a pass. Keyboard behavior is covered with Testing Library user events. Screen reader testing with VoiceOver was not done. These checks do not establish WCAG conformance. See [DECISIONS.md](DECISIONS.md) for the tools, environments, and results.

## Limitations

- The form forgets spouse and parent answers when those questions are hidden. Switching the answer back starts those fields empty.
- Income is accepted from $0 through $999,999,999.99 and is parsed in cents.
- The state list is the 50 states and the District of Columbia.
- The banner's middle slice is sky only, so a wide window shows sky between the left hill and the students.
- At 746px and below, the left banner image is hidden. At 600px and below, the right banner image is hidden as well.
- Safari, Firefox, Edge, and Chrome outside Cursor were not tested. VoiceOver was not run.
- There is no account, save, or real submission. JavaScript is required; the page says so when it is unavailable.
